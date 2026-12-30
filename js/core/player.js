/* 放映机：每一幕由若干“拍”（beat）组成，每拍有台词、年份、时长和镜头。
   画面是时间的纯函数 draw(c, s)，所以可以随意拖动、暂停、重放。 */
(function () {
  'use strict';
  const CAP = window.CAP;
  const { clamp, lerp, ease, alpha, wrap } = CAP.u;
  const W = 1600, H = 900;

  /* 由一幕的定义算出时间轴 */
  function prepare(def) {
    if (def.starts) return def;
    def.starts = [];
    let t = 0;
    for (const b of def.beats) { def.starts.push(t); t += b.d; }
    def.total = t;
    if (def.init) def.init(def);
    return def;
  }

  /* 给 draw 用的时间工具 */
  function makeState(def, t, clock) {
    const st = def.starts, n = st.length;
    let i = n - 1;
    while (i > 0 && t < st[i]) i--;
    const s = {
      t, clock, i, bt: t - st[i], def,
      /* 第 b 拍开始后 delay 秒起、历时 dur 秒的进度 0..1 */
      p(b, delay = 0, dur = 1, e = 'io') { return ease[e](clamp((t - st[b] - delay) / dur)); },
      /* 线性进度：贯穿第 a 拍到第 b 拍结尾 */
      span(a, b = a) { const end = b + 1 < n ? st[b + 1] : def.total; return clamp((t - st[a]) / (end - st[a])); },
      /* 第 b 拍开始至今的秒数，可以为负 */
      since(b, delay = 0) { return t - st[b] - delay; },
      /* 从第 a 拍淡入、到第 b 拍结束时淡出 */
      win(a, b = a, fin = 0.7, fout = 0.6) {
        const x = clamp((t - st[a]) / fin), end = b + 1 < n ? st[b + 1] : Infinity;
        return Math.min(a === 0 ? 1 : x, clamp((end - t + fout) / fout));
      }
    };
    return s;
  }

  /* 镜头：宽屏用 cam:[cx,cy,zoom]；窄屏用 m:[cx, 可见范围, cy, 横移终点]，900 上下就是整幅画高 */
  function camera(def, s, aspect) {
    const narrow = clamp((1.62 - aspect) / 0.32);
    const get = (b) => {
      const c = b.cam || [800, 450, 1], m = b.m || [c[0], 900, 450];
      /* m 的第四个数是横移终点：竖屏装不下整幅画时，镜头在这一拍里慢慢摇过去 */
      const px = m[3] === undefined ? m[0] : lerp(m[0], m[3], b === def.beats[s.i] ? ease.io(clamp((s.bt - 1) / (b.d - 2))) : 1);
      const dk = [c[0], c[1], W / c[2]], mb = [px, Math.min(m[1] / 0.93, H) * aspect, m[2] === undefined ? 450 : m[2]];
      return [lerp(dk[0], mb[0], narrow), lerp(dk[1], mb[2], narrow), lerp(dk[2], mb[1], narrow)];
    };
    const cur = get(def.beats[s.i]);
    if (s.i === 0) return cur;
    const prev = get(def.beats[s.i - 1]), k = ease.io(clamp(s.bt / 1.5));
    return cur.map((v, j) => lerp(prev[j], v, k));
  }

  /* 把一幕画到 canvas 上。cssW/cssH 是显示尺寸 */
  function render(canvas, def, t, clock, cssW, cssH, dpr) {
    prepare(def);
    const c = canvas.getContext('2d');
    CAP.pal = def.pal;
    const s = makeState(def, t, clock), aspect = cssW / cssH; s.narrow = aspect < 1.45;
    const [cx, cy, vw] = camera(def, s, aspect);
    /* 可见宽度 vw；画面更窄时保证高度不超出世界 */
    let k = cssW / vw;
    if (cssH / k > H) k = cssH / H;
    const halfW = cssW / k / 2, halfH = cssH / k / 2;
    const x = clamp(cx, Math.min(halfW, W / 2), Math.max(W - halfW, W / 2)), y = clamp(cy, Math.min(halfH, H / 2), Math.max(H - halfH, H / 2));
    CAP.view = { k, x0: x - halfW, x1: x + halfW, y0: y - halfH, y1: y + halfH, w: cssW, h: cssH, dpr, soft: clamp(cssW / (s.narrow ? 390 : 800), 0.8, 1), film: (cssW < 620 ? 9 : 17) + 5 };
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.fillStyle = def.pal.paper;
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.setTransform(dpr * k, 0, 0, dpr * k, dpr * (cssW / 2 - x * k), dpr * (cssH / 2 - y * k));
    s.view = CAP.view;
    /* 窄屏上让一张宽 w 的卡片留在画面里：给出左边缘 */
    s.fit = (x, w2, m = 34) => { if (!s.narrow) return x; const a = CAP.view.x0 + m, b = CAP.view.x1 - m - w2; return b < a ? (a + b) / 2 : clamp(x, a, b); };
    /* 窄屏上把横跨 [a, b] 的整块东西缩到装得下，以 cy 为中心 */
    s.squeeze = (a, b, cy = 450, m = 34) => { if (!s.narrow) return 1; const z = Math.min(1, (CAP.view.x1 - CAP.view.x0 - 2 * m) / (b - a)); c.translate((CAP.view.x0 + CAP.view.x1) / 2, cy); c.scale(z, z); c.translate(-(a + b) / 2, -cy); return z; };
    c.save();
    def.draw(c, s);
    c.restore();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    frame(c, def, s, cssW, cssH);
    return s;
  }

  /* 钞票边框：花边、面额、年份编号 */
  const frames = new WeakMap();
  function frame(c, def, s, w, h) {
    const P = def.pal, m = w < 620 ? 9 : 17, dpr = c.getTransform().a, key = [w, h, dpr, def.id].join();
    let f = frames.get(c.canvas);
    if (!f || f.key !== key) {
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
      const g = cv.getContext('2d');
      g.scale(dpr, dpr);
      g.fillStyle = P.paper;
      g.beginPath(); g.rect(0, 0, w, h); g.rect(m, m, w - 2 * m, h - 2 * m); g.fill('evenodd');
      const col = alpha(P.ink, 0.62), a = m * 0.3, o = { color: col, len: m * 2.6, strands: 4, lw: 0.75 }, q = m / 2;
      CAP.ink.braid(g, q, q, w - q, q, a, o); CAP.ink.braid(g, q, h - q, w - q, h - q, a, o);
      CAP.ink.braid(g, q, q, q, h - q, a, o); CAP.ink.braid(g, w - q, q, w - q, h - q, a, o);
      g.strokeStyle = P.ink; g.lineWidth = 1.6; g.strokeRect(m, m, w - 2 * m, h - 2 * m); g.lineWidth = 0.8; g.strokeRect(1, 1, w - 2, h - 2);
      frames.set(c.canvas, (f = { key, cv }));
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(f.cv, 0, 0); c.restore();
    /* 年份编号 */
    const yr = yearAt(def, s);
    if (yr !== null) {
      const size = w < 620 ? 19 : 30, x = w - m - (w < 620 ? 9 : 16), y = m + (w < 620 ? 8 : 13);
      c.font = `700 ${size}px ${CAP.ink.FONT.num}`; c.textAlign = 'right'; c.textBaseline = 'alphabetic';
      const tw = c.measureText(yr).width;
      c.fillStyle = P.paper; c.globalAlpha = 0.9; c.fillRect(x - tw - 10, y - 5, tw + 18, size + 8); c.globalAlpha = 1;
      c.strokeStyle = P.ink; c.lineWidth = 1; c.strokeRect(x - tw - 10, y - 5, tw + 18, size + 8);
      /* 按数字的真实高度居中：各家浏览器对“顶部对齐”的理解不一样 */
      const g0 = c.measureText('0'); c.fillStyle = P.ink; c.fillText(yr, x, y - 1 + size / 2 + (g0.actualBoundingBoxAscent - g0.actualBoundingBoxDescent) / 2);
    }
  }
  function yearAt(def, s) {
    const b = def.beats[s.i];
    if (b.year === undefined || b.year === null) return null;
    if (typeof b.year === 'string') return b.year;
    const prev = s.i ? def.beats[s.i - 1].year : b.year;
    return String(Math.round(typeof prev === 'number' ? lerp(prev, b.year, ease.out(clamp(s.bt / 1.6))) : b.year));
  }

  /* —— 播放控制 —— */
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h4.4v15H6zM13.6 4.5H18v15h-4.4z"/></svg>',
    again: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1.6L6.6 6.4 12 11V7.6a5.4 5.4 0 1 1-5.2 6.9H4.1A8 8 0 1 0 12 5z"/></svg>',
    full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v2.4H6.4V10H4zM14 4h6v6h-2.4V6.4H14zM4 14h2.4v3.6H10V20H4zM17.6 14H20v6h-6v-2.4h3.6z"/></svg>'
  };
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const films = [];
  const S = { rate: 1, chain: false, active: null, reduced };

  class Film {
    constructor(section, def) {
      this.def = prepare(def); this.el = section; this.t = 0; this.clock = 0; this.playing = false; this.held = false; this.near = false; this.ratio = 0; this.shown = -1; this.touched = false;
      const st = section.querySelector('.stage'); this.box = section.querySelector('.film');
      this.stage = st;
      st.innerHTML = `<canvas role="img" aria-label="${def.title}：${def.alt || ''}"></canvas><button class="big" type="button" aria-label="播放${def.title}">${ICON.play}</button><a class="next" href="#" hidden></a>`;
      this.canvas = st.querySelector('canvas'); this.big = st.querySelector('.big'); this.nextEl = st.querySelector('.next');
      this.cap = section.querySelector('.cap');
      this.ctl = section.querySelector('.ctl');
      this.ctl.innerHTML = `<button class="ib pp" type="button" aria-label="播放">${ICON.play}</button><div class="bar" role="group" aria-label="跳到某一句">${def.beats.map((b, i) => `<button type="button" class="seg" style="flex:${b.d}" data-i="${i}" aria-label="第 ${i + 1} 句"><i></i></button>`).join('')}</div><button class="tb rate" type="button" aria-label="播放速度">1×</button><button class="tb voice" type="button" aria-pressed="false">旁白</button><button class="tb sound" type="button" aria-pressed="false">声音</button><button class="ib fs" type="button" aria-label="全屏">${ICON.full}</button>`;
      this.segs = [...this.ctl.querySelectorAll('.seg i')];
      this.pp = this.ctl.querySelector('.pp');
      this.pp.onclick = () => { this.touched = true; this.toggle(); };
      this.big.onclick = () => { this.touched = true; this.toggle(); };
      this.canvas.onclick = () => { this.touched = true; this.toggle(); };
      this.ctl.querySelectorAll('.seg').forEach((b) => (b.onclick = () => { this.touched = true; this.seek(+b.dataset.i); }));
      this.ctl.querySelector('.rate').onclick = () => { const r = [1, 1.5, 2, 0.75]; S.rate = r[(r.indexOf(S.rate) + 1) % r.length]; syncButtons(); };
      this.ctl.querySelector('.voice').onclick = () => CAP.audio.setVoice(!CAP.audio.voice);
      this.ctl.querySelector('.sound').onclick = () => CAP.audio.setSound(!CAP.audio.sound);
      this.ctl.querySelector('.fs').onclick = () => fullscreen(section.querySelector('.film'));
      new ResizeObserver(() => this.resize()).observe(st);
    }
    resize() {
      const r = this.stage.getBoundingClientRect();
      this.w = Math.round(r.width); this.h = Math.round(r.height);
      if (this.w && this.fitw !== this.w) this.fit();
      if (this.near && this.w && this.h) this.alloc();
    }
    /* 字幕区按这一幕最长的一句留高，换句时下面的东西不会跳 */
    fit() {
      this.fitw = this.w; const now = this.cap.innerHTML; let h = 0; this.cap.style.minHeight = '0';
      for (const b of this.def.beats) { this.cap.innerHTML = `<p>${wrap(b.text)}</p>`; h = Math.max(h, this.cap.offsetHeight); }
      this.cap.innerHTML = now; this.cap.style.minHeight = h + 'px';
    }
    alloc() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(this.w * this.dpr), h = Math.round(this.h * this.dpr);
      if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
      this.paint();
    }
    /* 离得远的幕释放画布，省内存 */
    setNear(v) {
      if (v === this.near) return;
      this.near = v;
      if (v) this.resize(); else { this.canvas.width = this.canvas.height = 1; }
    }
    paint() {
      if (!this.near || !this.w || !this.h) return;
      const t = this.t === 0 && !this.playing && !this.touched ? this.poster() : this.t;
      const s = render(this.canvas, this.def, t, this.clock, this.w, this.h, this.dpr);
      const i = this.t === 0 && !this.touched ? 0 : s.i;
      if (i !== this.shown) { this.shown = i; this.caption(i); }
      this.segs.forEach((el, j) => { const a = this.def.starts[j], p = clamp((this.t - a) / this.def.beats[j].d); el.style.transform = `scaleX(${p})`; });
    }
    poster() { return S.reduced ? this.def.beats[0].d * 0.96 : 0; }
    caption(i) {
      const b = this.def.beats[i];
      this.cap.innerHTML = `<p>${wrap(b.text)}</p>`;
      if (this.playing) CAP.audio.beat(this, i);
    }
    tick(dt) {
      this.clock += dt;
      if (!this.playing) return;
      const { starts, beats, total } = this.def;
      let i = beats.length - 1; while (i > 0 && this.t < starts[i]) i--;
      const end = starts[i] + beats[i].d, nt = this.t + dt * S.rate;
      /* 旁白没念完就停在这一拍的结尾等一等，画面里的环境动画照常 */
      if (CAP.audio.voice && CAP.audio.speaking && nt >= end - 0.02) { this.t = end - 0.02; return; }
      this.t = Math.min(nt, total);
      if (this.t >= total) this.finish();
    }
    play() { if (this.t >= this.def.total) this.t = 0; films.forEach((f) => f !== this && f.pause()); this.playing = true; this.held = false; this.stage.classList.remove('done'); this.nextEl.hidden = true; const i = this.shown; if (i >= 0) CAP.audio.beat(this, i); CAP.audio.scene(this.def); this.sync(); }
    pause() { if (!this.playing) return; this.playing = false; CAP.audio.hush(); this.sync(); }
    toggle() { if (this.playing) { this.held = true; this.pause(); } else this.play(); this.paint(); }
    seek(i) { this.t = this.def.starts[i] + (S.reduced ? this.def.beats[i].d * 0.96 : 0.001); this.shown = -1; this.stage.classList.remove('done'); this.nextEl.hidden = true; if (!this.playing && !S.reduced) this.play(); else this.paint(); }
    finish() {
      this.playing = false; this.held = true;
      const i = films.indexOf(this), nx = films[i + 1];
      if (nx) { this.nextEl.hidden = false; this.nextEl.href = '#' + nx.def.id; this.nextEl.textContent = '下一幕：' + nx.def.title; }
      this.stage.classList.add('done'); this.sync();
      if (nx && S.chain) setTimeout(() => { if (S.chain && S.active === this && !this.playing) CAP.player.goFilm(nx); }, 1600);
    }
    sync() {
      const done = this.t >= this.def.total;
      this.pp.innerHTML = this.playing ? ICON.pause : done ? ICON.again : ICON.play;
      this.pp.setAttribute('aria-label', this.playing ? '暂停' : done ? '重播' : '播放');
      this.big.innerHTML = done ? ICON.again : ICON.play;
      this.stage.classList.toggle('paused', !this.playing);
    }
  }

  function fullscreen(el) {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => el.classList.toggle('fill'));
    else el.classList.toggle('fill');
  }
  function syncButtons() {
    document.querySelectorAll('.rate').forEach((b) => (b.textContent = S.rate + '×'));
    document.querySelectorAll('.voice').forEach((b) => b.setAttribute('aria-pressed', CAP.audio.voice));
    document.querySelectorAll('.sound').forEach((b) => b.setAttribute('aria-pressed', CAP.audio.sound));
    document.querySelectorAll('.chain').forEach((b) => b.setAttribute('aria-pressed', S.chain));
  }

  /* 主循环：只推进并绘制当前这一幕 */
  let last = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const f = S.active;
    if (f && f.near && !document.hidden) { if (!S.reduced || f.playing) { f.tick(dt); f.paint(); } }
    if (CAP.hero) CAP.hero.tick(dt);
    if (CAP.extras) CAP.extras.forEach((x) => x(dt));
    requestAnimationFrame(loop);
  }

  function start() {
    document.querySelectorAll('section[data-scene]').forEach((sec) => {
      const def = CAP.scenes[sec.dataset.scene];
      if (def) films.push(new Film(sec, def));
    });
    const nearIO = new IntersectionObserver((es) => es.forEach((e) => { const f = films.find((x) => x.stage === e.target); f.setNear(e.isIntersecting); }), { rootMargin: '90% 0px' });
    /* 画面连同台词露出六成以上才开演，免得头几句没人看见 */
    const seenIO = new IntersectionObserver((es) => {
      es.forEach((e) => { const f = films.find((x) => x.box === e.target); f.ratio = e.isIntersecting ? e.intersectionRect.height / Math.min(e.boundingClientRect.height, innerHeight - 61) : 0; });
      const best = films.reduce((a, b) => (b.ratio > (a ? a.ratio : 0.6) ? b : a), null);
      if (best !== S.active) {
        if (S.active && S.active.playing) S.active.pause();
        S.active = best;
        if (best && !S.reduced && !best.held && best.t < best.def.total) best.play();
        document.dispatchEvent(new CustomEvent('cap:active', { detail: best }));
      }
    }, { rootMargin: '-61px 0px 0px', threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    films.forEach((f) => { nearIO.observe(f.stage); seenIO.observe(f.box); f.sync(); });
    syncButtons();
    document.addEventListener('keydown', (e) => {
      const tag = e.target.tagName, toc = document.getElementById('toc');
      if (/^(BUTTON|A|SUMMARY)$/.test(tag) && e.key === ' ') return;
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(tag) || e.metaKey || e.ctrlKey || e.altKey || (toc && !toc.hidden)) return;
      const f = S.active; if (!f) return;
      const i = f.shown < 0 ? 0 : f.shown;
      if (e.key === ' ') { e.preventDefault(); f.touched = true; f.toggle(); }
      else if (e.key === 'ArrowRight') { f.touched = true; f.seek(Math.min(i + 1, f.def.beats.length - 1)); }
      else if (e.key === 'ArrowLeft') { f.touched = true; f.seek(Math.max(i - 1, 0)); }
      else if (e.code === 'KeyF') fullscreen(f.el.querySelector('.film'));
    });
    document.addEventListener('visibilitychange', () => { const f = S.active; if (document.hidden) CAP.audio.hush(); else if (f && f.playing) { CAP.audio.scene(f.def); CAP.audio.beat(f, Math.max(0, f.shown)); } });
    requestAnimationFrame(loop);
  }

  CAP.player = { render, prepare, start, films, state: S, syncButtons, reduced, W, H };
})();
