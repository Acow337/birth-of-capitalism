/* 各幕共用的布景：天空、云、太阳、沿路径流动的东西、一排人。 */
(function () {
  'use strict';
  const CAP = window.CAP;
  const { TAU, clamp, lerp, fract, hash, alpha, mix, track } = CAP.u;
  const { waves, rosette, hatch, P2 } = CAP.ink;
  const A = CAP.art;

  /* 天空：底色 + 缓慢流动的波纹 + 纽索纹太阳 */
  function sky(c, s, o = {}) {
    const P = CAP.pal;
    c.fillStyle = o.fill || P.paper;
    c.fillRect(0, 0, 1600, 900);
    waves(c, 0, 0, 1600, o.h || 900, { color: o.line || P.tint, gap: o.gap || 13, amp: o.amp || 5, len: o.len || 180, drift: o.drift || 0.3, lw: o.lw || 1.3, shift: s.clock * (o.speed === undefined ? 6 : o.speed) });
    if (o.sun) {
      const [x, y, r] = o.sun;
      c.beginPath(); c.arc(x, y, r * 0.98, 0, TAU); c.fillStyle = o.sunFill || P.paper; c.fill();
      rosette(c, x, y, r, { n: 16, layers: 7, inner: 0.5, rot: s.clock * 0.05, color: o.sunColor || P.acc, lw: 1.5 });
      rosette(c, x, y, r * 0.47, { n: 9, layers: 6, inner: 0.3, rot: -s.clock * 0.08, color: o.sunColor || P.acc, lw: 1.5 });
    }
  }
  const CL = P2('M-60,14 Q-78,12 -72,-4 Q-66,-18 -48,-14 Q-42,-36 -16,-32 Q2,-48 22,-30 Q44,-34 48,-14 Q72,-16 72,2 Q72,15 56,14 Z');
  function cloud(c, x, y, k, o = {}) {
    const P = CAP.pal;
    c.save(); c.translate(x, y); c.scale(k, k);
    if (o.a !== undefined) c.globalAlpha *= o.a;
    c.fillStyle = o.fill || P.lite; c.fill(CL);
    c.save(); c.clip(CL); c.fillStyle = hatch(c, o.ink || P.ink, 6, 1, 0); c.globalAlpha *= 0.42; c.fillRect(-90, -4, 180, 30); c.restore();
    c.lineWidth = 2; c.strokeStyle = o.ink || P.ink; c.lineJoin = 'round'; c.stroke(CL);
    c.restore();
  }
  /* 横着飘、出界再从另一头进来 */
  const drift = (base, clock, speed, span = 1900, off = 150) => ((((base + clock * speed) % span) + span) % span) - off;

  /* 一串东西沿路径走 */
  function flow(c, tr, o) {
    const n = o.n || 6, to = o.to === undefined ? 1 : o.to;
    for (let i = 0; i < n; i++) {
      const u = fract(o.t * (o.speed || 0.16) + i / n + (o.off || 0));
      if (u > to) continue;
      const q = tr.at(u), a = Math.min(clamp(u * 9), clamp((1 - u) * 9)) * (o.a === undefined ? 1 : o.a);
      if (a <= 0.01) continue;
      c.save(); c.globalAlpha *= a; o.draw(c, q.x, q.y, q.a, i, u); c.restore();
    }
  }
  /* 虚线路径，可以逐渐画出 */
  function route(c, tr, p, o = {}) {
    if (p <= 0) return;
    c.save(); c.beginPath(); tr.trace(c, 0, clamp(p));
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (o.under) { c.lineWidth = (o.w || 4) + 5; c.strokeStyle = o.under; c.stroke(); }
    if (o.dash) c.setLineDash(o.dash);
    if (o.shift) c.lineDashOffset = -o.shift;
    c.lineWidth = o.w || 4; c.strokeStyle = o.color || CAP.pal.ink; c.stroke(); c.restore();
  }
  /* 走路相位：速度越快步子越密 */
  const step = (clock, i = 0, k = 7) => clock * k + i * 1.9;

  /* 主角登场：滚动的银币，带影子 */
  function hero(c, x, y, r, o = {}) {
    c.save();
    if (o.shadow !== false) { c.globalAlpha *= 0.28; c.fillStyle = CAP.pal.ink; c.beginPath(); c.ellipse(x, y + r * 1.04, r * 0.9, r * 0.13, 0, 0, TAU); c.fill(); c.globalAlpha /= 0.28; }
    A.coin(c, x, y, r, o);
    c.restore();
  }
  /* 高光每隔几秒扫一次 */
  const shine = (clock, every = 4.5, len = 0.9) => { const m = clock % every; return m < len ? m / len : 0; };

  CAP.set = { sky, cloud, drift, flow, route, step, hero, shine };
})();
