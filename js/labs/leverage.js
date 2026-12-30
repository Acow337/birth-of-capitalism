/* 实验五：借来的钱垒成塔，自己的钱只是最底下那一层 */
CAP.lab('leverage', function (L) {
  'use strict';
  const { u: { clamp, lerp, hash, TAU, ease }, ink: { text, tag, hatch }, art: A } = CAP, P = L.pal;
  let lev = 5, ch = 10, dead = 0, wob = 0;
  const eq = () => 10 + lev * 10 * ch / 100;
  function say() { const e = eq(), r = (e - 10) / 10 * 100; L.say(`你有 10 万，借 <b>${(lev - 1) * 10}</b> 万，买下 <b>${lev * 10}</b> 万的房子。房价${ch >= 0 ? '涨' : '跌'} <b>${Math.abs(ch)}%</b>，` + (e <= 0 ? `你的 10 万<b>全没了</b>${e < -0.05 ? `，还倒欠 <b>${(-e).toFixed(1)}</b> 万` : ''}。` : `你的本钱变成 <b>${e.toFixed(1)}</b> 万，${r >= 0 ? '赚' : '亏'}了 <b>${Math.abs(r).toFixed(0)}%</b>。`) + (lev > 1 ? `按这个借法，跌 <b>${(100 / lev).toFixed(lev > 9 ? 1 : 0)}%</b> 就清零。` : '没借钱，跌多少就亏多少。')); L.label(`杠杆 ${lev} 倍，本钱剩 ${e.toFixed(1)} 万`); }
  L.slider('买几倍于本钱的房子', { min: 1, max: 20, value: 5, fmt: (v) => v + ' 倍', on(v) { lev = v; wob = 1; say(); } });
  const s2 = L.slider('房价变动', { min: -30, max: 30, value: 10, fmt: (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%', on(v) { ch = v; wob = 1; say(); } });
  L.buttons([['好年景 +10%', () => { ch = 10; s2.value = 10; wob = 1; say(); }], ['打个喷嚏 −5%', () => { ch = -5; s2.value = -5; wob = 1; say(); }], ['大跌 −20%', () => { ch = -20; s2.value = -20; wob = 1; say(); }]]);
  L.tick = (dt) => { const d = eq() <= 0 ? 1 : 0; dead = d ? Math.min(1, dead + dt * 0.9) : 0; wob = Math.max(0, wob - dt * 0.7); return true; };
  L.vhw = 480; L.vhn = 500;
  L.draw = (c) => {
    const W = L.vw, H = L.vh, n = L.narrow, k = L.clock, G = H - 46, cx = n ? 150 : 236, bh = Math.min(30, (G - 90) / 21), e = eq(); c.fillStyle = P.night || P.paper; c.fillRect(0, 0, W, H); c.fillStyle = hatch(c, P.mid, 14, 1.1, -8); c.save(); c.globalAlpha = 0.5; c.fillRect(0, G, W, 60); c.restore(); c.lineWidth = 2; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, G); c.lineTo(W, G); c.stroke();
    /* 塔 */
    const lean = Math.sin(k * 7) * 0.02 * wob * lev / 5; for (let i = 0; i < lev; i++) { const y = G - (i + 1) * bh, own = i === 0, f = dead > 0 ? clamp(dead * 1.6 - i * 0.015) : 0; const fx = f * f * (hash(i, 1) - 0.5) * (n ? 150 : 300), fy = Math.min(G - bh - y, f * f * 700), rot = f * (hash(i, 2) - 0.5) * 5; const w = own ? 120 : 108 - (i % 3) * 5; c.save(); c.translate(cx + Math.sin(lean * i) * i * 22 + fx, y + bh / 2 + fy); c.rotate(rot + lean * i * 0.12); c.fillStyle = own ? (e > 0 ? P.acc2 : '#7a4048') : P.acc; c.fillRect(-w / 2, -bh / 2, w, bh - 2); c.save(); c.globalAlpha *= 0.3; c.fillStyle = hatch(c, P.night, 7, 1.3, 45); c.fillRect(-w / 2, -bh / 2, w, bh - 2); c.restore(); c.lineWidth = 2; c.strokeStyle = P.ink; c.strokeRect(-w / 2, -bh / 2, w, bh - 2); if (bh > 17) text(c, own ? '自己的' : '借的', 0, -1, { size: Math.min(17, bh * 0.68), weight: 700, color: P.night, raw: false }); c.restore(); }
    if (!dead) { const ty = G - lev * bh + 4; c.save(); c.translate(cx + Math.sin(lean * lev) * lev * 22, ty); const z = 0.62 * (1 + ch / 100); c.scale(z, z); A.box(c, -52, -66, 104, 64, '#c8693f', 3); A.poly(c, [[-66, -64], [0, -112], [66, -64]], '#8a2f2a', 3); A.box(c, -13, -42, 26, 40, P.night, 2.4); for (const d of [-39, 21]) A.box(c, d, -50, 18, 18, '#ffe7a8', 2); c.restore(); } else tag(c, '清零', cx, G - 130, { size: 30, bg: P.acc, color: P.night, a: dead });
    /* 本钱的变化 */
    const bx = n ? 330 : 470, bw = n ? 70 : 96, zero = G - 6, sc = n ? 5.2 : 6; const bar = (x, v, l, col) => { const h = clamp(v, 0, 62) * sc; c.fillStyle = col; c.fillRect(x, zero - h, bw, h); c.lineWidth = 2; c.strokeStyle = P.ink; c.strokeRect(x, zero - h, bw, h); text(c, (v < 0 ? '−' : '') + Math.abs(v).toFixed(v > 62 ? 0 : 1) + ' 万' + (v > 62 ? ' ↑' : ''), x + bw / 2, zero - h - 20, { size: 25, font: 'num', color: v <= 0 ? P.acc : P.ink }); text(c, l, x + bw / 2, zero + 26, { size: 17 }); }; bar(bx, 10, '原来的本钱', P.acc2); bar(bx + bw + 24, e, '现在的本钱', e >= 10 ? P.acc : '#f0776a'); if (!n) { c.save(); c.setLineDash([6, 6]); c.lineWidth = 1.6; c.strokeStyle = P.deep; c.beginPath(); c.moveTo(bx, zero - 10 * sc); c.lineTo(bx + bw * 2 + 40, zero - 10 * sc); c.stroke(); c.restore(); }
  };
  say();
});
