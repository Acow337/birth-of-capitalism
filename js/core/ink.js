/* 墨线：排线填充、纽索纹、波纹底、文字。整站的“钞票雕刻”味道都从这里来。 */
(function () {
  'use strict';
  const CAP = window.CAP;
  const { TAU, DEG, clamp, alpha } = CAP.u;

  const FONT = {
    song: '"Songti SC","Noto Serif CJK SC","Source Han Serif SC","Noto Serif SC","STSong","SimSun",serif',
    hei: '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC","Hiragino Sans GB",sans-serif',
    kai: '"Kaiti SC","STKaiti","KaiTi","Noto Serif CJK SC","Songti SC",serif',
    num: '"Didot","Bodoni 72","Bodoni MT","Playfair Display","Georgia","Times New Roman",serif'
  };

  /* —— 排线：画一小块斜线，宽高正好取横向、纵向的周期，铺开就是无缝的。
     不用“画横线再旋转图案”的办法，因为 Safari 画旋转过的图案要慢十倍 —— */
  const tiles = new Map();
  const K = 3;
  function tile(color, gap, w, angle) {
    const key = [color, gap, w, angle].join('|');
    let t = tiles.get(key);
    if (!t) {
      const a = (angle * Math.PI) / 180, sn = Math.abs(Math.sin(a)), cs = Math.abs(Math.cos(a));
      const flat = sn < 0.02, up = cs < 0.02, tw = flat ? 8 : gap / sn, th = up ? 8 : gap / cs;
      const cv = document.createElement('canvas');
      cv.width = Math.max(2, Math.round(tw * K));
      cv.height = Math.max(2, Math.round(th * K));
      const g = cv.getContext('2d');
      g.scale(cv.width / tw, cv.height / th);
      g.fillStyle = g.strokeStyle = color;
      if (flat) g.fillRect(0, 0, tw, w);
      else if (up) g.fillRect(0, 0, w, th);
      else {
        g.lineWidth = w;
        g.beginPath();
        const d = Math.tan(a) > 0 ? 1 : -1;
        for (let i = -3; i <= 3; i++) { g.moveTo(-tw, (i - d) * th); g.lineTo(2 * tw, (i + 2 * d) * th); }
        g.stroke();
      }
      tiles.set(key, (t = { cv, sx: tw / cv.width, sy: th / cv.height }));
    }
    return t;
  }
  const patterns = new WeakMap();
  function hatch(c, color, gap = 7, w = 1.6, angle = -45) {
    let m = patterns.get(c.canvas);
    if (!m) patterns.set(c.canvas, (m = new Map()));
    const key = color + '|' + gap + '|' + w + '|' + angle;
    let p = m.get(key);
    if (!p) {
      const t = tile(color, gap, w, angle);
      p = c.createPattern(t.cv, 'repeat');
      p.setTransform(new DOMMatrix().scale(t.sx, t.sy));
      m.set(key, p);
    }
    return p;
  }

  /* 填充一个形状：底色 + 排线 + 描边 */
  function shape(c, path, o) {
    if (o.fill) { c.fillStyle = o.fill; c.fill(path); }
    if (o.hatch) { c.fillStyle = hatch(c, o.hatch, o.gap || 7, o.hw || 1.4, o.angle === undefined ? -45 : o.angle); c.fill(path); }
    if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.lw || 2; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(path); }
  }

  /* —— 纽索纹（guilloche）：钞票防伪花纹的数学就是几组相位错开的正弦 —— */
  const rosettes = new Map();
  function rosettePath(n, layers, inner, wob) {
    const key = [n, layers, inner, wob].join();
    let p = rosettes.get(key);
    if (!p) {
      p = new Path2D();
      const mid = (1 + inner) / 2, amp = (1 - inner) / 2, N = Math.max(240, n * 26);
      for (let l = 0; l < layers; l++) {
        const ph = (l / layers) * TAU;
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * TAU;
          const r = mid + amp * Math.sin(n * a + ph) * (1 - wob + wob * Math.cos(3 * a));
          const x = Math.cos(a) * r, y = Math.sin(a) * r;
          if (i) p.lineTo(x, y); else p.moveTo(x, y);
        }
      }
      rosettes.set(key, p);
    }
    return p;
  }
  function rosette(c, x, y, r, o = {}) {
    const p = rosettePath(o.n || 12, o.layers || 6, o.inner === undefined ? 0.55 : o.inner, o.wob || 0);
    c.save();
    c.translate(x, y);
    c.rotate(o.rot || 0);
    c.scale(r, r);
    c.lineWidth = (o.lw || 1.2) / r;
    c.strokeStyle = o.color || CAP.pal.mid;
    c.stroke(p);
    c.restore();
  }

  /* —— 波纹底：天空、海面、背景都用它 —— */
  const waveCache = new Map();
  function wavePath(w, h, gap, amp, len, drift) {
    const key = [w, h, gap, amp, len, drift].join();
    let p = waveCache.get(key);
    if (!p) {
      p = new Path2D();
      const step = len / 10;
      for (let y = 0, r = 0; y <= h; y += gap, r++) {
        const ph = r * drift;
        for (let x = -len * 2; x <= w + len; x += step) {
          const yy = y + Math.sin((x / len) * TAU + ph) * amp;
          if (x === -len * 2) p.moveTo(x, yy); else p.lineTo(x, yy);
        }
      }
      waveCache.set(key, p);
    }
    return p;
  }
  function waves(c, x, y, w, h, o = {}) {
    const len = o.len || 160;
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.translate(x + (((o.shift || 0) % len) + len) % len, y);
    c.strokeStyle = o.color || CAP.pal.tint;
    c.lineWidth = o.lw || 1.2;
    c.stroke(wavePath(w, h, o.gap || 12, o.amp === undefined ? 5 : o.amp, len, o.drift === undefined ? 0.35 : o.drift));
    c.restore();
  }

  /* 钞票花边：几股正弦辫子沿边走一圈 */
  function braid(c, x0, y0, x1, y1, amp, o = {}) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const n = Math.max(1, Math.round(L / (o.len || 46))), strands = o.strands || 5, N = n * 14;
    c.beginPath();
    for (let s = 0; s < strands; s++) {
      const ph = (s / strands) * TAU;
      for (let i = 0; i <= N; i++) {
        const t = i / N, a = Math.sin(t * n * TAU + ph) * amp;
        const x = x0 + ux * L * t + nx * a, y = y0 + uy * L * t + ny * a;
        if (i) c.lineTo(x, y); else c.moveTo(x, y);
      }
    }
    c.lineWidth = o.lw || 0.9;
    c.strokeStyle = o.color;
    c.stroke();
  }

  /* —— 文字 —— */
  const fontStr = (size, o = {}) => `${o.weight || 600} ${size}px ${FONT[o.font || 'hei']}`;
  /* minPx 保证在小屏上字也看得清：view.k 是当前“世界单位 → 屏幕像素”的比例，view.soft 让特别小的画面放松一点，免得标签互相压住 */
  function fs(size, minPx = 11.5) {
    const v = CAP.view;
    return v ? Math.max(size, minPx * (v.soft || 1) / v.k) : Math.max(size, minPx);
  }
  function text(c, str, x, y, o = {}) {
    const size = o.raw ? o.size : fs(o.size || 24, o.min), fade = o.a !== undefined;
    if (fade) { if (o.a <= 0) return size; c.save(); c.globalAlpha *= Math.min(1, o.a); }
    c.font = fontStr(size, o);
    c.textAlign = o.align || 'center';
    c.textBaseline = o.base || 'middle';
    const lines = String(str).split('\n'), lh = size * (o.lh || 1.35);
    let yy = y - ((lines.length - 1) * lh) / 2;
    for (const ln of lines) {
      if (o.halo) {
        c.strokeStyle = o.halo;
        c.lineWidth = o.hw || size * 0.28;
        c.lineJoin = 'round';
        c.strokeText(ln, x, yy);
      }
      c.fillStyle = o.color || CAP.pal.ink;
      c.fillText(ln, x, yy);
      yy += lh;
    }
    if (fade) c.restore();
    return size;
  }
  /* 标签只露出一角时，把它推回画框里来；完全在画外的不管。返回要挪的 [dx, dy] */
  function inside(c, x, y, w, h) {
    const v = CAP.view; if (!v || !v.film) return [0, 0];
    const t = c.getTransform(); if (Math.abs(t.b) > 1e-3 || Math.abs(t.c) > 1e-3 || t.a <= 0) return [0, 0];
    const m = v.film * v.dpr, W = v.w * v.dpr, H = v.h * v.dpr;
    const one = (p, len, k, off, max) => { const a = p * k + off, b = a + len * k, L = b - a; let d = a < m ? m - a : b > max - m ? max - m - b : 0; if (!d || L > max - 2 * m) return 0; const seen = clamp((Math.min(b, max - m) - Math.max(a, m)) / L); return d * clamp(seen / 0.3) / k; };
    return [one(x, w, t.a, t.e, W), one(y, h, t.d, t.f, H)];
  }
  /* 字色和底板太接近时，换成这一幕里对比最大的颜色 */
  const channel = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  const lum = (hex) => { const [r, g, b] = CAP.u.rgb(hex); return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b); };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i, picked = new Map();
  function onto(bg, want) {
    if (!HEX.test(bg) || !HEX.test(want)) return want;
    const pal = CAP.pal, key = [bg, want, pal.ink, pal.paper].join();
    let v = picked.get(key);
    if (!v) {
      v = contrast(bg, want) >= 3.3 ? want : [pal.ink, pal.paper, pal.lite, '#ffffff'].filter((x) => HEX.test(x)).reduce((a, b) => (contrast(bg, b) > contrast(bg, a) ? b : a));
      picked.set(key, v);
    }
    return v;
  }
  /* 带底板的标签，像钞票上的小票签 */
  function tag(c, str, x, y, o = {}) {
    const size = fs(o.size || 24, o.min), pal = CAP.pal;
    c.font = fontStr(size, o);
    const lines = String(str).split('\n');
    const w = Math.max(...lines.map((l) => c.measureText(l).width)) + size * (o.pad || 0.9);
    const h = size * (0.7 + 1.28 * lines.length);
    let ax = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
    if (!o.loose) { const d = inside(c, ax, y - h / 2, w, h); ax += d[0]; y += d[1]; }
    c.save();
    if (o.a !== undefined) c.globalAlpha *= clamp(o.a);
    c.beginPath();
    roundRect(c, ax, y - h / 2, w, h, o.r === undefined ? size * 0.22 : o.r);
    c.fillStyle = o.bg || pal.ink;
    c.fill();
    if (o.stroke) { c.lineWidth = o.lw || 2; c.strokeStyle = o.stroke; c.stroke(); }
    text(c, str, ax + w / 2, y + size * 0.04, { ...o, align: 'center', size, raw: true, lh: 1.28, color: onto(o.bg || pal.ink, o.color || pal.paper), halo: null, a: undefined });
    c.restore();
    return { x: ax, y: y - h / 2, w, h };
  }
  function roundRect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  /* 箭头 */
  function arrow(c, x0, y0, x1, y1, o = {}) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), hd = Math.min(o.head || 18, L * 0.6), w = o.w || 6;
    if (L < 1) return;
    c.save();
    c.translate(x0, y0);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, -w / 2);
    c.lineTo(L - hd, -w / 2);
    c.lineTo(L - hd, -hd * 0.7);
    c.lineTo(L, 0);
    c.lineTo(L - hd, hd * 0.7);
    c.lineTo(L - hd, w / 2);
    c.lineTo(0, w / 2);
    c.closePath();
    c.fillStyle = o.color || CAP.pal.ink;
    c.fill();
    c.restore();
  }

  const P2 = (d) => new Path2D(d);

  CAP.ink = { FONT, hatch, shape, rosette, waves, braid, text, tag, fs, roundRect, arrow, P2, fontStr };
})();
