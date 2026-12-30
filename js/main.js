/* 把页面接起来：给每一幕上墨色、写台词、挂实验、管目录和顶栏，然后开机放映 */
(function () {
  'use strict';
  const CAP = window.CAP, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const { braid, rosette } = CAP.ink, root = document.documentElement, P = CAP.player;

  /* 花边：做成能横向平铺的小图 */
  function braidTile(col, bg) {
    const L = 42, H = 12, c = document.createElement('canvas'), k = 2; c.width = L * k; c.height = H * k; const g = c.getContext('2d'); g.scale(k, k); g.fillStyle = bg; g.fillRect(0, 0, L, H); braid(g, -L, H / 2, L * 2, H / 2, H * 0.34, { color: col, len: L, strands: 4, lw: 1 }); return `url(${c.toDataURL()})`;
  }
  const acts = $$('.act');
  acts.forEach((sec) => {
    const def = CAP.scenes[sec.dataset.scene]; if (!def) return; const p = def.pal;
    for (const k of ['paper', 'tint', 'mid', 'deep', 'ink', 'acc', 'lite']) sec.style.setProperty('--' + k, p[k]);
    sec.style.setProperty('--braid', braidTile(p.ink, p.tint));
    /* 深底的幕，实验卡片也用深底 */
    if (p.night) { sec.style.setProperty('--lite', p.night); sec.style.setProperty('--thumb', p.night); }
    $('.script ol', sec).innerHTML = def.beats.map((b) => `<li>${b.text}</li>`).join('');
  });

  /* 实验一开页就装好（走近才会动），这样页面高度从头到尾不变，目录跳转才落得准 */
  $$('[data-lab]').forEach((el) => CAP.mountLab(el, CAP.labs[el.dataset.lab], CAP.scenes[el.closest('.act').dataset.scene].pal));

  /* 隔页上的团花 */
  $$('.part canvas').forEach((cv, i) => {
    const S = 560, k = Math.min(window.devicePixelRatio || 1, 2); cv.width = cv.height = S * k; const g = cv.getContext('2d'); g.scale(k, k); const n = [22, 15, 26, 18][i];
    rosette(g, S / 2, S / 2, S * 0.48, { n, layers: 9, inner: 0.62, color: '#2f7a6b', rot: 0, lw: 1.1 }); rosette(g, S / 2, S / 2, S * 0.29, { n: n - 5, layers: 8, inner: 0.4, color: '#5f9d8c', rot: 0.2, lw: 1.1 }); rosette(g, S / 2, S / 2, S * 0.105, { n: 9, layers: 6, inner: 0.2, color: '#f2c14e', rot: 0, lw: 1.2 });
  });

  /* —— 目录 —— */
  const toc = $('#toc'), menu = $('.menu'); let back = null;
  const openToc = (b) => { toc.hidden = !b; menu.setAttribute('aria-expanded', b); document.body.style.overflow = b ? 'hidden' : ''; if (b) { back = document.activeElement; $('.close', toc).focus(); const on = $('a.on', toc); if (on) on.scrollIntoView({ block: 'center' }); } else if (back) back.focus({ preventScroll: true }); };
  menu.onclick = () => openToc(toc.hidden);
  toc.addEventListener('click', (e) => { if (e.target === toc || e.target.closest('.close') || e.target.closest('a')) { if (e.target.closest('a')) back = null; openToc(false); } });
  document.addEventListener('keydown', (e) => {
    if (toc.hidden) return; if (e.key === 'Escape') { openToc(false); return; }
    if (e.key === 'Tab') { const f = $$('a, button', toc), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });

  /* —— 顶栏跟着当前这一幕换色 —— */
  const ticks = $$('.ticks a'), now = $('.now'), theme = $('meta[name="theme-color"]'); let cur = -2;
  function mark() {
    const y = innerHeight * 0.42; let i = -1, col = null; for (let j = 0; j < acts.length; j++) { const r = acts[j].getBoundingClientRect(); if (r.top <= y) i = j; if (r.top <= 64 && r.bottom > 64) col = CAP.scenes[acts[j].dataset.scene].pal; }
    const key = col ? col.paper : ''; if (mark.key !== key) { mark.key = key; const bg = col ? col.paper : '#0e3b36'; root.style.setProperty('--bar-bg', bg); root.style.setProperty('--bar-ink', col ? col.ink : '#eaf3e6'); root.style.setProperty('--bar-acc', col ? col.acc : '#ff6a3d'); theme.content = bg; }
    if (i === cur) return; cur = i; now.textContent = i < 0 ? '' : `第 ${i + 1} 幕　${CAP.scenes[acts[i].dataset.scene].title}`;
    ticks.forEach((t, j) => { t.classList.toggle('on', j === i); t.firstChild.style.transform = `scaleX(${j < i ? 1 : 0})`; }); $$('#toc li li a').forEach((a) => a.classList.toggle('on', i >= 0 && a.hash === '#' + acts[i].id));
  }
  let queued = false; const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; mark(); }); } };
  addEventListener('scroll', later, { passive: true }); addEventListener('resize', later);
  (CAP.extras = CAP.extras || []).push(() => { const f = P.state.active; if (f && ticks[cur] && acts[cur] === f.el) ticks[cur].firstChild.style.transform = `scaleX(${Math.min(1, f.t / f.def.total)})`; });

  /* —— 连播 —— */
  const goFilm = (f) => f && f.el.querySelector('.film').scrollIntoView({ behavior: P.reduced ? 'auto' : 'smooth', block: 'center' });
  $$('.chain').forEach((b) => (b.onclick = () => { P.state.chain = !P.state.chain; P.syncButtons(); CAP.toast(P.state.chain ? '连播：放完一幕，自动翻到下一幕' : '连播关了'); if (P.state.chain && !(P.state.active && P.state.active.playing)) { const f = P.state.active || P.films[Math.max(0, cur)]; goFilm(f); if (f === P.state.active) f.play(); } }));
  $('.chain-go').onclick = () => { P.state.chain = true; P.syncButtons(); goFilm(P.films[0]); };
  $$('.top .voice').forEach((b) => (b.onclick = () => CAP.audio.setVoice(!CAP.audio.voice)));
  $$('.top .sound').forEach((b) => (b.onclick = () => CAP.audio.setSound(!CAP.audio.sound)));

  CAP.initHero($('.hero'));
  P.goFilm = goFilm;
  P.start();
  mark();
  /* 带着 #某一幕 打开时，等字幕区量好高度再对一次位 */
  const goal = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (goal) requestAnimationFrame(() => requestAnimationFrame(() => goal.scrollIntoView({ behavior: 'instant' })));
})();
