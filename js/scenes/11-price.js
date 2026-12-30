/* 第十一幕 价格：没有人下命令，价钱自己会说话 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease, fmt, fract }, ink: { shape, hatch, text, tag, roundRect, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#d6ecdf', tint: '#b5dcc8', mid: '#55a688', deep: '#1f6f57', ink: '#0a3327', acc: '#d8402f', acc2: '#6b3f22', lite: '#fbfffb', gold: '#e9b53c' };
  const WOOD = '#a06a3c';
  let map, spots;

  /* 价格怎么试出来的：时间 → 价格 */
  const PT = [[0, 20], [1, 20], [2.1, 30], [4.4, 30], [5.4, 10], [7.6, 10], [8.4, 24], [9.2, 17], [9.9, 21.5], [10.5, 20], [99, 20]];
  function priceAt(t) { for (let i = 1; i < PT.length; i++) if (t < PT[i][0]) { const [a, x] = PT[i - 1], [b, y] = PT[i]; return lerp(x, y, ease.io(clamp((t - a) / (b - a)))); } return 20; }
  const supply = (p) => (p - 7.5) * 0.4, demand = (p) => (32.5 - p) * 0.4;

  function cup(c, x, y, k, col = '#fbfffb', liq = '#6b3f22', t = 0) {
    c.save(); c.translate(x, y); c.scale(k, k); c.lineWidth = 3; c.strokeStyle = CAP.pal.ink; c.lineJoin = 'round'; c.beginPath(); c.arc(25, -13, 11, -1.4, 1.5); c.stroke(); c.beginPath(); c.moveTo(-26, -28); c.lineTo(26, -28); c.quadraticCurveTo(24, 6, 10, 8); c.lineTo(-10, 8); c.quadraticCurveTo(-24, 6, -26, -28); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, -28, 26, 7, 0, 0, TAU); c.fillStyle = liq; c.fill(); c.stroke();
    c.lineWidth = 2.4; c.lineCap = 'round'; for (const d of [-9, 5]) { c.beginPath(); for (let i = 0; i <= 8; i++) { const yy = -40 - i * 4.4, xx = d + Math.sin(i * 0.8 - t * 4 + d) * 4; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.save(); c.globalAlpha *= 0.55; c.stroke(); c.restore(); } c.restore();
  }
  /* 咖啡树：f=0 健康，f=1 冻死 */
  function bush(c, x, y, k, f, i) {
    const P = CAP.pal; c.save(); c.translate(x, y); c.scale(k, k * lerp(1, 0.9, f)); c.lineWidth = 5; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -22); c.stroke();
    const p = new Path2D('M-34,-20 Q-46,-44 -26,-58 Q-24,-84 0,-84 Q26,-84 27,-58 Q46,-44 34,-20 Q0,-8 -34,-20 Z'); shape(c, p, { fill: mix('#3f8a4f', '#6d5a45', f), hatch: mix('#1f5a35', '#3b2d20', f), gap: 6, hw: 1.2, angle: 40, stroke: P.ink, lw: 2.6 });
    for (let j = 0; j < 7; j++) { const a = hash(j, i), b = hash(j + 9, i); c.beginPath(); c.arc(-24 + a * 48, -28 - b * 44, 4.6, 0, TAU); c.fillStyle = f > 0.5 ? '#2b2018' : P.acc; c.fill(); }
    if (f > 0.05) { c.save(); c.globalAlpha *= f; c.strokeStyle = '#eef8ff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-27, -57); c.quadraticCurveTo(-23, -82, 0, -82); c.quadraticCurveTo(24, -82, 26, -58); c.stroke(); c.restore(); } c.restore();
  }
  function flake(c, x, y, r, a, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= a; c.lineCap = 'round'; c.lineWidth = Math.max(1.6, r * 0.09); c.strokeStyle = '#eef8ff'; c.beginPath(); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU, u = Math.cos(q), v = Math.sin(q); c.moveTo(0, 0); c.lineTo(u * r, v * r); for (const d of [0.45, 0.7]) for (const e of [-0.9, 0.9]) { c.moveTo(u * r * d, v * r * d); c.lineTo(u * r * d + Math.cos(q + e) * r * 0.28, v * r * d + Math.sin(q + e) * r * 0.28); } } c.stroke(); c.restore(); }
  /* 看不见的手：虚线轮廓 */
  function hand(c, x, y, k, g) {
    const P = CAP.pal; c.save(); c.translate(x, y); c.scale(k, k);
    const F = [[[-58, 30], [-78, 92], [-60, 142 - g * 14]], [[-22, 44], [-32, 118], [-14, 166 - g * 16]], [[16, 44], [14, 116], [24, 160 - g * 16]], [[50, 32], [58, 92], [56, 136 - g * 14]]], T = [[-70, -16], [-124, 30], [-104, 88 - g * 6]];
    const body = new Path2D('M-64,-260 L64,-260 L70,-60 Q92,0 66,48 Q0,74 -62,46 Q-92,0 -70,-60 Z');
    const st = (w, col) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = col; for (const [p, m, q] of [...F, T]) { c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(m[0], m[1], q[0], q[1]); c.stroke(); } };
    c.save(); c.globalAlpha *= 0.9; st(43, P.ink); c.lineWidth = 7; c.strokeStyle = P.ink; c.stroke(body); st(36, P.lite); c.fillStyle = P.lite; c.fill(body); c.restore();
    c.save(); c.clip(body); c.fillStyle = hatch(c, P.mid, 9, 1.4, 60); c.globalAlpha *= 0.6; c.fillRect(-100, -270, 200, 360); c.restore();
    c.fillStyle = P.deep; c.beginPath(); c.rect(-82, -290, 164, 84); c.fill(); c.lineWidth = 5; c.strokeStyle = P.ink; c.stroke(); c.restore();
  }

  CAP.scene({
    id: 'price', title: '价格', pal,
    alt: '咖啡的价格来回试探，停在刚好卖完的地方；巴西一场霜冻让价格翻倍，全世界的人各自改了主意',
    beats: [
      { d: 9.5, year: null, cam: [800, 460, 1.04], m: [800, 1100], text: '一座城市明天要喝多少杯咖啡？没有总指挥，没有人下命令，可一早起来总有得喝。这是谁安排的？' },
      { d: 12, year: null, cam: [800, 450, 1], m: [640, 900, 450, 1080], text: '价定高了，货堆着没人要；价定低了，一转眼抢个精光。来回试几次，停在差不多刚好卖完的地方。' },
      { d: 10, year: 1975, cam: [800, 460, 1.02], m: [800, 1100], text: '1975 年 7 月 18 日，巴西南部下了一场大霜。一夜之间，成片成片的咖啡树冻死了。' },
      { d: 11, year: 1977, cam: [800, 450, 1], m: [562, 900, 450, 672], text: '新树要三四年才结果。咖啡一少，两年里价格翻了一倍。用不着谁打电话，消息全写在价签上。' },
      { d: 11, year: 1977, cam: [800, 450, 1], m: [420, 780, 450, 1180], text: '这头，有人改喝茶，有人少喝一杯；那头，别国的农民看见价钱，忙着多种几棵。谁也没有跟谁商量。' },
      { d: 11, year: null, cam: [800, 450, 1], m: [800, 900, 450, 1010], text: '后来的人借斯密一句话，管它叫“看不见的手”。这只手很勤快，不过它只听得见掏得出钱的人。' }
    ],
    init() {
      map = A.maps.makeMap(A.maps.WORLD, [-128, 158, -46, 70], [20, 50, 1560]);
      const g = (a, b) => map.xy(a, b), o = g(-50, -24); spots = { o, to: [['纽约', g(-74, 41), 140], ['伦敦', g(0, 51.5), 190], ['东京', g(139.7, 35.7), 250], ['内罗毕', g(37, -1), 110], ['波哥大', g(-74, 4.6), 50]].map(([n, p, h]) => ({ n, p, t: track([o, [lerp(o[0], p[0], 0.3), lerp(o[1], p[1], 0.3) - h * 0.8], [lerp(o[0], p[0], 0.65), lerp(o[1], p[1], 0.65) - h * 0.9], p]) })) };
    },
    draw(c, s) {
      const P = CAP.pal, k = s.clock, on = (i) => s.t >= s.def.starts[i], w = s.def.beats.map((_, i) => (on(i) ? s.win(i, i, i ? 0.7 : 0.1, 0.7) : 0));
      B.sky(c, s, { gap: 13, speed: 5 });

      /* 0 空着的指挥台 */
      if (w[0] > 0) {
        c.save(); c.globalAlpha = w[0]; rosette(c, 260, 180, 86, { n: 16, layers: 7, inner: 0.5, color: P.gold, rot: k * 0.05, lw: 1.6 });
        for (let i = 0; i < 15; i++) A.tower(c, 40 + i * 112, 560, 84, 120 + hash(i, 4) * 190, { c: [P.tint, '#a9d3bf', '#c4e4d4'][i % 3], cols: 3, rows: 5 + (i % 3), lit: 0.3, litc: P.lite });
        c.fillStyle = '#a9cfbd'; c.fillRect(0, 560, 1600, 350); c.fillStyle = hatch(c, P.mid, 18, 1.4, 0); c.fillRect(0, 560, 1600, 350); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 560); c.lineTo(1600, 560); c.stroke();
        /* 两条马路 */
        for (const [y, d] of [[628, 1], [846, -1]]) { c.fillStyle = '#7da394'; c.fillRect(0, y - 26, 1600, 48); c.lineWidth = 2.6; c.strokeRect(-5, y - 26, 1610, 48); c.save(); c.setLineDash([36, 28]); c.lineWidth = 3; c.strokeStyle = P.lite; c.beginPath(); c.moveTo(0, y - 2); c.lineTo(1600, y - 2); c.stroke(); c.restore(); for (let i = 0; i < 4; i++) { const x = (((i * 470 + k * 105 * d) % 1880) + 1880) % 1880 - 140; A.car(c, x, y + 12, 1.02, { kind: i % 2 ? 'T' : 'truck', dir: d, dist: k * 105, c: [P.acc, P.deep, P.gold, '#3f6fa8'][i] }); } }
        /* 三处摊子各忙各的 */
        for (const [x, n, i] of [[230, '烘豆', 0], [1370, '咖啡馆', 1]]) { A.stall(c, x, 776, 1.36, { c: i ? P.acc : P.acc2, c2: P.lite, table: WOOD, draw: (g) => { if (i) for (let j = 0; j < 4; j++) cup(g, -60 + j * 40, 2, 0.5, undefined, undefined, k + j); else { for (let j = 0; j < 3; j++) { g.beginPath(); g.ellipse(-50 + j * 50, -8, 22, 16, 0, 0, TAU); g.fillStyle = '#c9a56b'; g.fill(); g.lineWidth = 2; g.strokeStyle = P.ink; g.stroke(); g.fillStyle = P.acc2; g.beginPath(); g.ellipse(-50 + j * 50, -18, 14, 5, 0, 0, TAU); g.fill(); } } } }); A.person(c, x + (i ? -130 : 130), 796, { h: 150, dir: i ? 1 : -1, hat: i ? 'bun' : 'cap', c: i ? P.deep : P.gold, top: i ? 'dress' : 'shirt', apron: P.lite, armF: [70 + Math.sin(k * 4) * 18, 16] }); tag(c, n, x, 534, { size: 27, bg: P.ink }); }
        for (let i = 0; i < 7; i++) { const d = i % 2 ? 1 : -1, x = (((i * 233 + k * 46 * d) % 1700) + 1700) % 1700 - 50; if (Math.abs(x - 800) < 150) continue; A.person(c, x, 760, { h: 124, dir: d, hat: ['short', 'long', 'bun', 'cap'][i % 4], hatc: ['#3a2a1a', '#6a3a1a', '#1a1a1a', P.acc][i % 4], c: [P.acc, '#3f6fa8', P.gold, P.deep][i % 4], top: i % 3 ? 'shirt' : 'dress', walk: B.step(k, i, 7), armF: [84, 40], hold: (g) => cup(g, 8, 4, 0.3, P.lite, P.acc2, k + i) }); }
        const q = s.p(0, 1.6, 0.7, 'back'); A.poly(c, [[660, 790], [940, 790], [908, 700], [692, 700]], P.acc, 4); A.shade(c, 670, 700, 260, 90, 0.25, 8, 0); A.box(c, 716, 612, 168, 90, P.lite, 4); text(c, '总指挥', 800, 656, { size: 38, font: 'song', weight: 900 }); if (q > 0) { c.save(); c.translate(800, 500); c.scale(q, q); c.save(); c.setLineDash([12, 10]); c.lineDashOffset = -k * 14; c.lineWidth = 4; c.strokeStyle = P.ink; c.beginPath(); c.arc(0, -34, 38, 0, TAU); c.moveTo(-74, 100); c.quadraticCurveTo(-70, 14, 0, 12); c.quadraticCurveTo(70, 14, 74, 100); c.stroke(); c.restore(); text(c, '?', 0, -32, { size: 56, font: 'num', color: P.acc, halo: P.lite }); c.restore(); tag(c, '空缺', 924, 446, { size: 30, bg: P.acc, a: s.p(0, 2.8, 0.5) }); } c.restore();
      }

      /* 1 试价钱 */
      if (w[1] > 0) {
        c.save(); c.globalAlpha = w[1]; const t = s.since(1), p = priceAt(t), sup = supply(p), dem = demand(p), G = 806;
        c.fillStyle = '#a9cfbd'; c.fillRect(0, G - 30, 1600, 140); c.fillStyle = hatch(c, P.mid, 16, 1.4, 0); c.fillRect(0, G - 30, 1600, 140); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, G - 30); c.lineTo(1600, G - 30); c.stroke();
        A.stall(c, 400, G - 12, 2.2, { c: P.acc2, c2: P.lite, table: WOOD, draw: (g) => { const n = Math.min(4, Math.max(0, Math.round(sup - dem + 2))); for (let j = 0; j < n; j++) A.good(g, 'bale', -58 + j * 38, -16, 0.62); } });
        A.person(c, 400, G - 60, { h: 0.01, a: 0 });
        /* 堆着卖不掉的货 */
        const left = Math.max(0, (sup - dem) * 1.7); for (let i = 0; i < Math.floor(left); i++) { const col = i % 3, row = Math.floor(i / 3); c.save(); c.translate(94 + col * 62, G - 6 - row * 50); A.good(c, 'bale', 0, -22, 1.12); c.restore(); } if (left > 3) { for (let i = 0; i < 3; i++) { c.lineWidth = 2; c.strokeStyle = P.ink; c.globalAlpha = w[1] * 0.6; c.beginPath(); c.arc(90 + i * 60, 470 - i * 14 + Math.sin(k * 2 + i) * 8, 4, 0, TAU); c.fillStyle = P.ink; c.fill(); c.globalAlpha = w[1]; } }
        A.person(c, 580, G + 22, { h: 262, dir: left > 3 ? -1 : 1, hat: 'cap', c: P.deep, top: 'shirt', apron: P.lite, armF: left > 3 ? [150, -40] : [62 + Math.sin(k * 6) * 10, 20], armB: left > 3 ? [20, 60] : [40, 30], nod: left > 3 ? 12 : 0 });
        /* 排队的人数跟着价钱变 */
        const n = 9; for (let i = 0; i < n; i++) { const v = clamp(dem - i + 0.5); if (v <= 0.02) continue; const x = 700 + i * 84 + (1 - v) * 500, C = [P.acc, '#3f6fa8', P.gold, '#8a5a86', P.deep, P.acc2, '#3f8f8a', '#c96a3a', '#5a6fa8'][i]; A.person(c, x, G + 32 + (i % 2) * 8, { h: 206 + hash(i, 2) * 26, dir: -1, hat: ['long', 'cap', 'bun', 'tophat', 'short', 'bonnet', 'cap', 'long', 'short'][i], hatc: ['#5a2f1a', P.ink, '#2a1a10', P.ink, '#3a2a1a', P.lite, P.deep, '#1a1a1a', '#7a4a2a'][i], c: C, top: i % 3 === 0 ? 'dress' : 'shirt', walk: v < 0.95 ? k * 9 + i : null, armF: p < 13 ? [120 + Math.sin(k * 8 + i * 2) * 30, 12] : [54, 40], hold: A.hold.coin('dollar'), a: v }); }
        /* 价牌 */
        c.save(); c.translate(400, 244); c.rotate(Math.sin(k * 2) * 0.03); A.poly(c, [[-150, -76], [110, -76], [164, 0], [110, 76], [-150, 76]], P.lite, 4.4); c.beginPath(); c.arc(112, 0, 11, 0, TAU); c.fillStyle = P.paper; c.fill(); c.stroke(); text(c, `${Math.round(p)} 元`, -26, 4, { size: 76, font: 'song', weight: 900, color: p > 24 ? P.acc : p < 15 ? '#2f62a8' : P.deep }); c.restore();
        /* 供需图 */
        const x0 = 1010, y0 = 516, W = 470, H = 356, px = (q) => x0 + q / 10.5 * W, py = (v) => y0 - (v - 4) / 32 * H; A.box(c, x0 - 70, y0 - H - 46, W + 110, H + 112, P.lite, 3.6); c.lineWidth = 3.4; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(x0, y0 - H - 8); c.lineTo(x0, y0); c.lineTo(x0 + W + 8, y0); c.stroke(); text(c, '价格', x0 - 34, y0 - H + 4, { size: 24, font: 'song', weight: 900 }); text(c, '数量', x0 + W - 14, y0 + 34, { size: 24, font: 'song', weight: 900 });
        c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = P.acc2; c.beginPath(); c.moveTo(px(supply(8.6)), py(8.6)); c.lineTo(px(supply(32)), py(32)); c.stroke(); c.strokeStyle = '#2f62a8'; c.beginPath(); c.moveTo(px(demand(31.4)), py(31.4)); c.lineTo(px(demand(8.2)), py(8.2)); c.stroke(); text(c, '想卖', px(supply(31)) - 2, py(33.6) - 2, { size: 26, font: 'song', weight: 900, color: P.acc2 }); text(c, '想买', px(demand(9)) - 2, py(12.6), { size: 26, font: 'song', weight: 900, color: '#2f62a8' });
        const yy = py(p), a = px(Math.max(0, dem)), b = px(Math.max(0, sup)); c.save(); c.setLineDash([12, 9]); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0 + W, yy); c.stroke(); c.restore(); if (Math.abs(a - b) > 8) { c.lineWidth = 12; c.strokeStyle = p > 20 ? P.acc : P.gold; c.beginPath(); c.moveTo(a, yy); c.lineTo(b, yy); c.stroke(); if (Math.abs(a - b) > 90) tag(c, p > 20 ? '卖不掉' : '不够卖', (a + b) / 2, yy + (p > 20 ? -36 : 38), { size: 27, bg: p > 20 ? P.acc : P.deep }); } for (const x of [a, b]) { c.beginPath(); c.arc(x, yy, 10, 0, TAU); c.fillStyle = P.lite; c.fill(); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke(); } const done = s.p(1, 10.6, 0.5, 'back'); if (done > 0) { c.save(); c.translate(px(5), py(20) - 62); c.scale(done, done); tag(c, '刚好', 0, 0, { size: 32, bg: P.deep }); c.restore(); } c.restore();
      }

      /* 2 霜冻之夜 */
      if (w[2] > 0) {
        c.save(); c.globalAlpha = w[2]; const f = s.p(2, 1.4, 6.6, 'lin'), sky = mix('#24406b', '#14264a', f); c.fillStyle = sky; c.fillRect(0, 0, 1600, 900); waves(c, 0, 0, 1600, 560, { color: mix(sky, '#ffffff', 0.12), gap: 13, amp: 4, shift: k * 4 }); for (let i = 0; i < 70; i++) { c.beginPath(); c.arc(hash(i, 1) * 1600, hash(i, 2) * 420, 1.4 + hash(i, 3) * 1.8, 0, TAU); c.fillStyle = '#eef8ff'; c.save(); c.globalAlpha *= 0.5 + 0.5 * Math.sin(k * 2 + i); c.fill(); c.restore(); } c.beginPath(); c.arc(1180, 170, 62, 0, TAU); c.fillStyle = '#f4f1dc'; c.fill(); rosette(c, 1180, 170, 100, { n: 18, layers: 5, inner: 0.7, color: '#8fb0d8', rot: k * 0.05 });
        const old = CAP.pal; CAP.pal = { ...P, ink: '#0b1a33' }; A.hills(c, 0, 1600, 470, 40, { fill: mix('#2f6a4a', '#5c6a72', f), stroke: '#0b1a33', hatch: mix('#1f4f3a', '#3e4b57', f), gap: 9, angle: 14, f: 0.004 }); c.fillStyle = mix('#4a7a4a', '#7f8c8f', f); c.fillRect(0, 548, 1600, 360); for (let r = 0; r < 6; r++) { const y = 566 + r * r * 9 + r * 16, z = 0.52 + r * 0.17, gap = 96 * z + 8; c.lineWidth = 2; c.strokeStyle = '#0b1a33'; for (let i = -1; i < 1700 / gap; i++) { const x = i * gap + (r % 2) * gap * 0.5, front = clamp((f * 2300 - x - 60 - hash(i, r) * 260) / 240); bush(c, x, y + 26 * z, z, front, i * 7 + r); } } CAP.pal = old;
        /* 霜从左往右爬 */
        for (let i = 0; i < 46; i++) { const x = hash(i, 5) * 1640, y = 60 + hash(i, 6) * 760, v = clamp((f * 2100 - x) / 200) * (0.5 + 0.5 * hash(i, 9)); if (v > 0) flake(c, x + Math.sin(k * 0.7 + i) * 10, y + ((k * 18 + i * 40) % 60), 14 + hash(i, 7) * 26, v * 0.9, k * 0.2 + i); }
        c.save(); c.translate(96, 160); A.box(c, 0, 0, 46, 250, P.lite, 3.4); const m = lerp(170, 24, f); c.fillStyle = f > 0.55 ? '#3f7fd0' : P.acc; c.fillRect(17, 230 - m, 12, m); c.beginPath(); c.arc(23, 254, 26, 0, TAU); c.fill(); c.lineWidth = 3.4; c.strokeStyle = P.ink; c.stroke(); c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(34, 30 + i * 22); c.lineTo(46, 30 + i * 22); } c.stroke(); text(c, '0℃', 82, 142, { size: 27, font: 'num', color: P.lite, raw: true }); c.lineWidth = 3; c.strokeStyle = P.lite; c.beginPath(); c.moveTo(46, 142); c.lineTo(58, 142); c.stroke(); c.restore();
        A.person(c, 1260, 862, { h: 250, dir: -1, hat: 'straw', hatc: P.gold, c: P.acc, top: 'shirt', face: '#fbfffb', ink: '#0b1a33', armF: [lerp(94, 120, f), 20], armB: [20 + f * 110, 20 + f * 40], hold: (g) => { g.save(); const gl = g.createRadialGradient(0, 14, 2, 0, 14, 60); gl.addColorStop(0, 'rgba(255,214,110,.85)'); gl.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 14, 60, 0, TAU); g.fill(); g.fillStyle = '#ffd66e'; g.fillRect(-6, 6, 12, 16); g.lineWidth = 2; g.strokeStyle = '#0b1a33'; g.strokeRect(-6, 6, 12, 16); g.restore(); } }); c.restore();
      }

      /* 3 价格像电报 */
      if (w[3] > 0) {
        c.save(); c.globalAlpha = w[3]; map.draw(c, { sea: '#b8dccc', land: '#f4ecc9', hatch: '#dccf97', gap: 8, ink: P.ink, lw: 2 }); const [ox, oy] = spots.o, t = s.since(3); for (let i = 0; i < 4; i++) { const u = fract(t * 0.32 + i / 4); c.save(); c.globalAlpha *= (1 - u) * 0.8; c.lineWidth = 7 * (1 - u) + 2; c.strokeStyle = P.acc; c.beginPath(); c.arc(ox, oy, 30 + u * 420, 0, TAU); c.stroke(); c.restore(); }
        const v = Math.round(lerp(100, 205, s.p(3, 1, 6, 'io'))); spots.to.forEach(({ n, p, t: tr }, i) => { const q = s.p(3, 0.8 + i * 0.35, 1.3); if (q <= 0) return; B.route(c, tr, q, { w: 4.6, color: P.acc2, dash: [14, 11], shift: k * 40 }); B.flow(c, tr, { n: 2, t: k, speed: 0.3, to: q, draw: (z, x, y, a) => { z.translate(x, y); A.poly(z, [[-25, -15], [15, -15], [27, 0], [15, 15], [-25, 15]], P.lite, 2.6); text(z, '↑', -4, 0, { size: 26, color: P.acc, weight: 700, raw: true }); } }); const z = s.p(3, 2 + i * 0.35, 0.5, 'back'); if (z > 0) { c.save(); c.translate(p[0], p[1]); c.scale(z, z); c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fillStyle = P.deep; c.fill(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke(); tag(c, n, 0, i === 4 ? -38 : 36, { size: 25, bg: P.ink }); c.restore(); } });
        c.save(); c.translate(ox, oy); flake(c, 0, 0, 32, 1, k * 0.4); c.restore(); tag(c, '巴西', ox + 78, oy + 12, { size: 27, bg: P.acc });
        c.save(); c.translate(s.fit(50, 236) - 50, 0); A.box(c, 50, 470, 236, 350, P.lite, 4); text(c, '咖啡价格', 168, 512, { size: 32, font: 'song', weight: 900 }); text(c, String(v), 168, 584, { size: 84, font: 'num', color: P.acc }); text(c, '霜冻前 = 100', 168, 644, { size: 21 }); text(c, '（示意）', 168, 672, { size: 19 }); c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, pr = u * s.p(3, 1, 6, 'lin'), y = 800 - ease.io(pr) * 92 - Math.sin(pr * 22) * 5; if (u > 0.001) c.lineTo(72 + pr * 192, y); else c.moveTo(72, y); } c.lineWidth = 5; c.strokeStyle = P.acc; c.lineJoin = 'round'; c.stroke(); c.restore(); c.restore();
      }

      /* 4 这头和那头 */
      if (w[4] > 0) {
        c.save(); c.globalAlpha = w[4]; c.save(); c.beginPath(); c.rect(0, 0, 800, 900); c.clip(); c.fillStyle = '#f1dcc2'; c.fillRect(0, 0, 800, 900); c.fillStyle = hatch(c, '#e0c3a0', 15, 1.3, 90); c.fillRect(0, 0, 800, 720); c.fillStyle = '#b98a5f'; c.fillRect(0, 720, 800, 190); c.fillStyle = hatch(c, P.acc2, 18, 1.5, 0); c.fillRect(0, 720, 800, 190); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 720); c.lineTo(800, 720); c.stroke();
        A.box(c, 90, 120, 560, 190, '#2b4a3f', 4); const cr = s.p(4, 0.8, 0.8); text(c, '咖啡', 170, 170, { size: 38, font: 'kai', color: '#fbfffb' }); text(c, '4 元', 330, 170, { size: 38, font: 'kai', color: '#fbfffb' }); if (cr > 0) { c.lineWidth = 6; c.strokeStyle = P.acc; c.beginPath(); c.moveTo(286, 174); c.lineTo(286 + 90 * cr, 166); c.stroke(); } text(c, '8 元', 480, 170, { size: 48, font: 'kai', color: '#ffd66e', a: s.p(4, 1.5, 0.5) }); text(c, '红茶', 170, 254, { size: 38, font: 'kai', color: '#fbfffb' }); text(c, '3 元', 330, 254, { size: 38, font: 'kai', color: '#fbfffb' });
        A.box(c, 60, 560, 640, 26, WOOD, 3.6); A.box(c, 76, 586, 608, 190, '#c79a68', 3.6); A.shade(c, 76, 586, 608, 190, 0.2, 9, 90); const D = [[150, 'long', '#5a2f1a', P.acc, 'dress', 2.4], [340, 'short', '#2a1a10', '#3f6fa8', 'shirt', 3.6], [590, 'bun', '#8a5a2a', P.gold, 'dress', 99]]; D.forEach(([x, hat, hc, col, top, t0], i) => { const sw = s.p(4, t0, 0.7); A.person(c, x, 846, { h: 330, hat, hatc: hc, c: col, top, dir: i === 2 ? -1 : 1, armF: [72 - Math.sin(sw * Math.PI) * 26, 24] }); const liq = i === 2 ? P.acc2 : sw > 0.5 ? '#c96a2a' : P.acc2; cup(c, x + (i === 2 ? -70 : 74), 552 - Math.sin(sw * Math.PI) * 60, 0.95, sw > 0.5 ? '#ffe9c9' : P.lite, liq, k + i); if (sw > 0.6 && i < 2) tag(c, '改喝茶', x + 40, 420, { size: 27, bg: P.deep, a: (sw - 0.6) * 2.5 }); }); tag(c, '少喝一杯', 596, 420, { size: 27, bg: P.acc2, a: s.p(4, 4.8, 0.5) }); c.restore();
        c.save(); c.beginPath(); c.rect(800, 0, 800, 900); c.clip(); c.fillStyle = '#cfe9f2'; c.fillRect(800, 0, 800, 900); waves(c, 800, 0, 800, 500, { color: '#aed6e6', gap: 13, amp: 5, shift: k * 5 }); rosette(c, 1000, 160, 82, { n: 16, layers: 7, inner: 0.5, color: P.gold, rot: k * 0.05, lw: 1.6 }); A.hills(c, 800, 1600, 430, 60, { fill: '#8fc79a', stroke: P.ink, hatch: P.mid, gap: 9, angle: 30, f: 0.006, ph: 2 }); c.fillStyle = '#b98a5f'; c.fillRect(800, 560, 800, 350); c.fillStyle = hatch(c, P.acc2, 20, 1.6, -6); c.fillRect(800, 560, 800, 350); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(800, 560); c.lineTo(1600, 560); c.stroke();
        for (let i = 0; i < 15; i++) { const row = Math.floor(i / 5), q = s.p(4, 1 + i * 0.44, 0.7, 'back'), x = 890 + (i % 5) * 122 + row * 24, y = 640 + row * 92; if (q > 0) bush(c, x, y, (0.62 + row * 0.16) * q, 0, i); } const cur = Math.max(0, Math.min(14, Math.floor((s.since(4) - 1) / 0.44))), cx = 890 + (cur % 5) * 122 + Math.floor(cur / 5) * 24; A.person(c, cx - 62, 700 + Math.floor(cur / 5) * 70, { h: 214, dir: 1, hat: 'straw', hatc: P.gold, c: '#c96a3a', top: 'shirt', lean: 22, armF: [40 + Math.sin(k * 7) * 26, 16], hold: A.hold.hoe(2.6) }); A.person(c, 1530, 846, { h: 236, dir: -1, hat: 'kerchief', hatc: P.acc, c: P.deep, top: 'dress', armF: [120, 14], hold: (g) => { A.poly(g, [[-22, -30], [14, -30], [26, -16], [14, -2], [-22, -2]], P.lite, 1.8); text(g, '↑', -3, -16, { size: 22, color: P.acc, weight: 700, raw: true }); } }); c.restore(); c.lineWidth = 6; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(800, 0); c.lineTo(800, 900); c.stroke(); c.restore();
      }

      /* 5 看不见的手 */
      if (w[5] > 0) {
        c.save(); c.globalAlpha = w[5]; c.fillStyle = '#a9cfbd'; c.fillRect(0, 720, 1600, 190); c.fillStyle = hatch(c, P.mid, 18, 1.4, 0); c.fillRect(0, 720, 1600, 190); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 720); c.lineTo(1600, 720); c.stroke();
        const n = 5, t = Math.max(0, s.since(5) - 0.6), cyc = t * 0.62, idx = Math.floor(cyc) % n, f = fract(cyc), X = (i) => 190 + i * 210, hx = f < 0.3 ? lerp(X((idx + n - 1) % n), X(idx), ease.io(f / 0.3)) : X(idx), dip = f < 0.3 ? 0 : Math.sin(clamp((f - 0.3) / 0.7) * Math.PI), G = ['cup', 'shirt', 'bread', 'house', 'cloth'];
        rosette(c, 640, 210, 250, { n: 22, layers: 5, inner: 0.76, color: P.mid, rot: k * 0.04, lw: 1.4 });
        const C = [[P.acc, 'long', 'dress'], ['#3f6fa8', 'tophat', 'coat'], [P.gold, 'bun', 'dress'], [P.deep, 'cap', 'shirt'], ['#8a5a86', 'short', 'suit']]; for (let i = 0; i < n; i++) { const got = cyc > i + 0.75, up = 138 + Math.sin(k * 4 + i) * 9; A.person(c, X(i), 840, { h: 252, hat: C[i][1], hatc: ['#5a2f1a', P.ink, '#2a1a10', P.ink, '#3a2a1a'][i], c: C[i][0], top: C[i][2], armF: got ? [66, 40] : [up, 12], armB: got ? [130, 14] : [14, 18], hold: got ? undefined : A.hold.coin('dollar'), holdB: got ? A.hold.coin('dollar') : undefined }); if (got) A.good(c, G[i], X(i) + 62, 664, 1.15, C[i][0]); }
        if (t > 0) { const y = 214 + dip * 236; hand(c, hx, y, 0.98, 1 - clamp((f - 0.62) * 8)); if (f < 0.66) A.good(c, G[idx], hx - 4, y + 176, 1.15, C[idx][0]); }
        const q = s.p(5, 5.2, 1); c.save(); c.globalAlpha *= clamp(q + 0.25); c.beginPath(); c.moveTo(1320, 60); c.lineTo(1480, 60); c.lineTo(1540, 842); c.lineTo(1250, 842); c.closePath(); const g = c.createLinearGradient(0, 60, 0, 842); g.addColorStop(0, alpha(P.lite, 0)); g.addColorStop(1, alpha(P.lite, 0.75 * q)); c.fillStyle = g; c.fill(); c.restore(); A.person(c, 1400, 840, { h: 236, dir: -1, hat: 'kerchief', hatc: '#8a9a92', c: '#7f8f88', top: 'dress', armF: [142 + Math.sin(k * 5) * 14, 10], armB: [130 - Math.sin(k * 5) * 14, 12] }); A.person(c, 1476, 846, { h: 140, dir: -1, hat: 'short', hatc: '#4a5a52', c: '#94a39c', top: 'shirt', armF: [60, 10] }); if (q > 0) { tag(c, '想买，没有钱', 1406, 536, { size: 28, bg: P.ink, a: q }); } c.restore();
      }
    }
  });
})();
