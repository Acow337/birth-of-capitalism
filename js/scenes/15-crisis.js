/* 第十五幕 危机：气球一个接一个地鼓起来，再一个接一个地破 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease, fmt, fract }, ink: { shape, hatch, text, tag, roundRect, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#431320', tint: '#64202e', mid: '#9a3a49', deep: '#d67a80', ink: '#fdeae6', acc: '#ffb03b', acc2: '#6fd0c4', lite: '#ffffff', face: '#fdeae6', night: '#2a0a13' };
  const COL = ['#ffb03b', '#6fd0c4', '#f0776a', '#c79be0', '#f5d76e', '#7fb2ea', '#ef9ac0', '#a5cf7c', '#ff9466'];
  const HX = [150, 330, 510, 690, 870, 1050, 1230, 1400, 1500], G = 800;

  function home(c, x, y, k, col, a = 0, lit = 1) {
    const P = CAP.pal; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); A.box(c, -42, -58, 84, 58, col, 3); A.shade(c, -42, -58, 30, 58, 0.3, 7); A.poly(c, [[-54, -56], [0, -98], [54, -56]], P.night, 3); A.box(c, -11, -36, 22, 36, P.night, 2.4); for (const d of [-31, 17]) A.box(c, d, -44, 15, 16, lit ? '#ffe7a8' : P.night, 2); c.restore();
  }
  function balloon(c, x, y, r, col) {
    const P = CAP.pal, p = new Path2D(`M${x},${y + r * 1.16} C${x - r * 0.5},${y + r * 0.86} ${x - r},${y + r * 0.42} ${x - r},${y} A${r},${r} 0 0,1 ${x + r},${y} C${x + r},${y + r * 0.42} ${x + r * 0.5},${y + r * 0.86} ${x},${y + r * 1.16} Z`);
    c.fillStyle = col; c.fill(p); c.save(); c.clip(p); c.fillStyle = hatch(c, P.night, 9, 1.4, 60); c.globalAlpha *= 0.3; c.fillRect(x + r * 0.1, y - r, r, r * 2.3); c.restore(); c.lineWidth = 3.4; c.strokeStyle = P.ink; c.stroke(p); c.lineWidth = Math.max(3, r * 0.08); c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r * 0.72, Math.PI * 1.08, Math.PI * 1.38); c.stroke(); A.poly(c, [[x - r * 0.12, y + r * 1.28], [x + r * 0.12, y + r * 1.28], [x, y + r * 1.12]], col, 2.4);
  }
  const lines = (c, x0, y0, x1, y1) => { const P = CAP.pal; c.lineWidth = 2.6; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - 26, y1); c.moveTo(x0, y0); c.lineTo(x1 + 26, y1); c.moveTo(x0, y0); c.lineTo(x1, y1 - 34); c.stroke(); };
  function burst(c, x, y, r, u, col) { const P = CAP.pal; if (u <= 0 || u >= 1) return; c.save(); c.globalAlpha *= 1 - u; c.lineCap = 'round'; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + 0.2, q = r * (0.6 + u * 1.1); c.beginPath(); c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); c.lineTo(x + Math.cos(a) * (q + r * 0.34), y + Math.sin(a) * (q + r * 0.34)); c.lineWidth = 7 * (1 - u) + 2; c.strokeStyle = i % 2 ? P.ink : col; c.stroke(); } c.restore(); }

  /* 道琼斯指数的几个转折点：[年份, 点位] */
  const DOW = [[1924, 95], [1925, 121], [1926, 152], [1927, 166], [1928, 203], [1929, 300], [1929.68, 381.17], [1929.87, 198.69], [1930.3, 294.07], [1930.96, 157], [1931.15, 194], [1931.76, 86], [1932.52, 41.22], [1932.7, 80], [1933.16, 50], [1933.55, 109], [1934.56, 86], [1936.2, 158], [1937.19, 194.4], [1938.25, 98.95], [1938.87, 158], [1940.4, 112], [1942.32, 92.92], [1943.5, 145], [1946.41, 212.5], [1946.77, 163], [1949.45, 161.6], [1951.7, 276], [1953.7, 255.5], [1954.9, 382.74], [1955.6, 460]];
  const cx = (y) => 170 + (y - 1924) / 32 * 1270, cy = (v) => 716 - v / 460 * 520;
  let dow;
  const COOK = [['少管一点', '#7fb2ea'], ['多管一点', '#f0776a'], ['政府先花钱', '#6fd0c4'], ['收紧信用', '#ffb03b']];

  CAP.scene({
    id: 'crisis', title: '危机', pal,
    alt: '拴着气球的房子越飘越高，随后一个个破掉；1929 年股市崩盘与 2008 年雷曼倒闭',
    beats: [
      { d: 11, year: null, cam: [800, 460, 1.03], m: [500, 860, 460, 1100], text: '好年景一久，胆子就大了。先是还得起的人借钱，接着是只还得起利息的人，最后连全指望房价再涨的人，也借到了。' },
      { d: 12, year: null, cam: [800, 450, 1], m: [800, 1080], text: '房价一涨，抵押品更值钱，就能再借；借来的钱又去买房，房价接着涨。人人都说：这次不一样。' },
      { d: 10.5, year: null, cam: [800, 450, 1], m: [500, 900, 450, 1100], text: '总有一天，有人还不上了。银行收了房子往外卖，价钱一跌，隔壁那家也还不上，就这么一个拖一个。' },
      { d: 13, year: 1932, cam: [800, 450, 1], m: [470, 880, 450, 1130], text: '1929 年 9 月到 1932 年 7 月，纽约道琼斯指数跌掉了 89%。爬回原来那个高点，用了整整二十五年。' },
      { d: 12, year: 2008, cam: [800, 450, 1], m: [500, 900, 450, 1090], text: '2008 年 9 月 15 日，雷曼兄弟倒了，账上有六千多亿美元资产。一家倒下，压着下一家，政府只好掏钱去顶。' },
      { d: 11, year: null, cam: [800, 450, 1], m: [800, 1080], text: '病根在哪儿，该吃什么药，经济学家吵了一百年。不过，已经没几个人敢说它不会再来。' }
    ],
    init() { dow = track(DOW.map(([y, v]) => [cx(y), cy(v)]), 1); },
    draw(c, s) {
      const P = CAP.pal, k = s.clock, on = (i) => s.t >= s.def.starts[i], w = s.def.beats.map((_, i) => (on(i) ? s.win(i, i, i ? 0.7 : 0.1, 0.7) : 0));
      B.sky(c, s, { gap: 13, speed: 5 });
      const ground = (y) => { c.fillStyle = '#5d1c2a'; c.fillRect(0, y, 1600, 910 - y); c.fillStyle = hatch(c, P.mid, 17, 1.4, -8); c.fillRect(0, y, 1600, 910 - y); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, y); c.lineTo(1600, y); c.stroke(); };

      /* 0 三种借钱的人 */
      if (w[0] > 0) {
        c.save(); c.globalAlpha = w[0]; ground(G); A.bank(c, 240, G + 2, 1.9, { sign: '贷款', c: '#f7ded8', back: P.tint }); const T = [['还得起本钱和利息', 9, 0], ['只还得起利息', 4, 1], ['全指望房价再涨', 0, 2]];
        T.forEach(([l, n, i]) => { const x = 590 + i * 350, q = s.p(0, 0.8 + i * 2.6, 0.7, 'back'), up = s.p(0, 2.2 + i * 2.6, 2.4, 'io'), hy = G - 40 - up * (200 + i * 46) + Math.sin(k * 1.4 + i) * 7 * up; if (q <= 0) return; c.save(); c.globalAlpha *= clamp(q); const r = (34 + i * 9) * (0.3 + 0.7 * s.p(0, 1.5 + i * 2.6, 1.2)); if (up > 0 || s.since(0) > 1.5 + i * 2.6) { lines(c, x + 30, hy - 190 - r * 1.2 + 40, x + 30, hy - 82); balloon(c, x + 30, hy - 190 - r, r * 1.3, COL[i]); } home(c, x + 30, hy, 1.3, ['#c8693f', '#7a8f5a', '#8a6b9f'][i]); c.save(); c.setLineDash([7, 7]); c.lineWidth = 2.4; c.strokeStyle = P.deep; c.beginPath(); c.moveTo(x + 30, hy); c.lineTo(x - 40, G - 70); c.stroke(); c.restore(); if (n) A.stack(c, x - 122, G + 40, n, { r: 23, gold: true, seed: i + 1 }); A.person(c, x - 62, G + 44, { h: 206, hat: ['tophat', 'cap', 'short'][i], hatc: ['#1f0a10', '#1f0a10', '#7a4a2a'][i], c: COL[i], top: ['coat', 'shirt', 'shirt'][i], legs: P.deep, armF: [116 + Math.sin(k * 3 + i) * 8, 10], armB: i === 2 ? [-34, -50] : [16, 20], ink: P.ink }); c.restore(); tag(c, l, x - 20, 108 + (s.narrow && i === 1 ? 58 : 0), { size: 30, bg: COL[i], color: P.night, a: s.p(0, 1.2 + i * 2.6, 0.5) }); }); c.restore();
      }

      /* 1、2 气球阵 */
      const wa = Math.max(w[1], w[2]);
      if (wa > 0) {
        c.save(); c.globalAlpha = wa; const rise = s.p(1, 0.2, 10, 'lin'), t2 = on(2) ? s.since(2) : -1; ground(G + 12); for (let i = 0; i < 9; i++) A.tower(c, 60 + i * 190, G + 12, 80, 80 + hash(i, 2) * 70, { c: '#571a28', cols: 3, rows: 4, lit: 0.3, litc: '#a8505c' });
        /* 价格线：破一个，跌一截 */
        if (t2 > 0.8) { c.lineJoin = 'round'; c.lineCap = 'round'; const n = clamp((t2 - 0.9) / 6.6) * 9, p = new Path2D(); p.moveTo(110, 118); for (let i = 0; i < n; i++) { const f = Math.min(1, n - i), x = 110 + i * 150, y = 118 + i * 48; p.lineTo(x + 105 * Math.min(1, f * 1.6), y - 12 * Math.min(1, f * 1.6)); if (f > 0.62) p.lineTo(x + 105 + 45 * (f - 0.62) / 0.38, y - 12 + 60 * (f - 0.62) / 0.38); } c.lineWidth = 13; c.strokeStyle = P.night; c.stroke(p); c.lineWidth = 7; c.strokeStyle = P.acc; c.stroke(p); tag(c, '房价', 120, 76, { size: 28, bg: P.acc, color: P.night }); }
        const ORDER = [3, 5, 2, 6, 4, 1, 7, 0, 8];
        for (let i = 0; i < 9; i++) {
          const o = ORDER.indexOf(i), tp = 1.3 + o * 0.62, dt = t2 - tp, alt = 60 + rise * (Math.abs(HX[i] - 800) < 330 ? 150 + hash(i, 4) * 60 : 250 + hash(i, 4) * 170), bob = Math.sin(k * 1.3 + i * 1.7) * 9, z = 0.72 + hash(i, 6) * 0.16, r0 = (28 + rise * 26) * (0.86 + hash(i, 9) * 0.3) * z * 1.15, x = HX[i] + Math.sin(k * 0.7 + i) * 7, col = COL[i]; const hy = G - alt + bob;
          if (dt < 0) { const r = r0 * (1 + (t2 > 0 ? 0.08 * Math.sin(k * 14 + i) * clamp(1 + dt) : 0)); lines(c, x, hy - 150 * z - r * 0.3, x, hy - 64 * z); balloon(c, x, hy - 150 * z - r * 1.4, r * 1.25, col); home(c, x, hy, z, ['#c8693f', '#7a8f5a', '#8a6b9f', '#b8863f', '#5f86a8'][i % 5]); }
          else { const fall = Math.min(G + 8, hy + 720 * dt * dt), land = fall >= G + 8; burst(c, x, hy - 150 * z - r0 * 1.4, r0 * 1.3, dt * 1.7, col); home(c, x, fall, z, land ? '#7a3a44' : ['#c8693f', '#7a8f5a', '#8a6b9f', '#b8863f', '#5f86a8'][i % 5], land ? (hash(i, 3) - 0.5) * 0.7 : dt * (hash(i, 3) - 0.5) * 2.4, land ? 0 : 1); if (land) { const tl = Math.sqrt((G + 8 - hy) / 720), d2 = dt - tl; if (d2 < 0.9) for (let j = 0; j < 7; j++) { const a = Math.PI + j / 6 * Math.PI, q = 40 + d2 * 90; c.save(); c.globalAlpha *= 1 - d2 / 0.9; c.beginPath(); c.arc(x + Math.cos(a) * q, G + 6 + Math.sin(a) * q * 0.5, 13 * (1 - d2 * 0.6), 0, TAU); c.fillStyle = P.deep; c.fill(); c.restore(); } if (d2 > 0.4) tag(c, '拍卖', x, G - 96 * z, { size: 22, bg: P.acc2, color: P.night, a: clamp(d2 - 0.4) }); } }
        }
        /* 循环箭头 */
        if (w[1] > 0 && !on(2) || (on(2) && s.since(2) < 0.7)) { const q = s.p(1, 0.8, 0.8, 'back') * (on(2) ? 1 - s.p(2, 0, 0.6) : 1); if (q > 0) { c.save(); c.translate(800, 176); c.scale(q, q); c.fillStyle = alpha(P.night, 0.72); c.beginPath(); c.ellipse(0, 0, 330, 124, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = P.acc; c.stroke(); const L = [['房价涨', -90, -100], ['抵押更值钱', 160, 26], ['再借一笔', -160, 70]]; for (let i = 0; i < 3; i++) { const a0 = [-1.02, 1.0, 3.42][i], a1 = [-0.42, 2.1, 4.0][i]; const n = 12; c.beginPath(); for (let j = 0; j <= n; j++) { const a = lerp(a0, a1, j / n); c[j ? 'lineTo' : 'moveTo'](Math.cos(a) * 218, Math.sin(a) * 78); } c.lineWidth = 7; c.strokeStyle = P.acc; c.lineCap = 'round'; c.stroke(); const e = a1, ex = Math.cos(e) * 218, ey = Math.sin(e) * 78, dx = -Math.sin(e) * 218, dy = Math.cos(e) * 78, L2 = Math.hypot(dx, dy); arrow(c, ex - dx / L2 * 6, ey - dy / L2 * 6, ex + dx / L2 * 20, ey + dy / L2 * 20, { w: 7, head: 26, color: P.acc }); } const act = Math.floor(k * 0.9) % 3; L.forEach(([l, x, y], i) => { tag(c, l, [0, 190, -190][i], [-76, 18, 18][i], { size: i === act ? 33 : 28, bg: i === act ? P.acc : P.ink, color: P.night }); }); c.restore(); } }
        /* 地上的人 */
        const say = s.p(1, 7.4, 0.6, 'back') * (on(2) ? 1 - s.p(2, 0, 0.5) : 1); for (let i = 0; i < 11; i++) { const run = t2 > 1.5, d = i % 2 ? 1 : -1, x = 110 + i * 138 + (run ? d * Math.max(0, t2 - 1.5) * 120 : 0); if (x < -60 || x > 1660) continue; A.person(c, x, 868, { h: 128, dir: run ? d : (i % 2 ? 1 : -1), hat: ['cap', 'bun', 'tophat', 'long', 'short'][i % 5], hatc: ['#1f0a10', '#7a4a2a', '#1f0a10', '#a8503a', '#4a2418'][i % 5], c: COL[(i * 2) % 9], legs: P.deep, top: i % 3 ? 'shirt' : 'dress', walk: run ? k * 13 + i : null, stride: 1.35, armF: run ? undefined : [140 + Math.sin(k * 6 + i * 2) * 18, 10], armB: run ? undefined : [-130 - Math.sin(k * 5 + i) * 18, -10] }); }
        if (say > 0) { c.save(); c.translate(1150, 660); c.scale(say, say); const b = new Path2D('M-150,-46 Q-150,-62 -134,-62 L134,-62 Q150,-62 150,-46 L150,18 Q150,34 134,34 L-60,34 L-96,74 L-88,34 L-134,34 Q-150,34 -150,18 Z'); shape(c, b, { fill: P.lite, stroke: P.night, lw: 3 }); text(c, '这次不一样！', 0, -12, { size: 40, font: 'song', weight: 900, color: P.night }); c.restore(); } if (t2 > 2.2) tag(c, '还不上了', HX[3] + 150, 470, { size: 34, bg: P.acc, color: P.night, a: s.p(2, 2.2, 0.5) * (1 - s.p(2, 7, 0.8)) }); c.restore();
      }

      /* 3 1929—1954 */
      if (w[3] > 0) {
        c.save(); c.globalAlpha = w[3]; const t = s.since(3), u1 = clamp((t - 0.6) / 1.9), u2 = clamp((t - 2.8) / 3), u3 = clamp((t - 7) / 4.6), yr = u3 > 0 ? lerp(1932.52, 1954.9, u3) : u2 > 0 ? lerp(1929.68, 1932.52, u2) : lerp(1924, 1929.68, u1);
        c.lineWidth = 1.6; c.strokeStyle = P.mid; for (const v of [0, 100, 200, 300, 400]) { c.beginPath(); c.moveTo(170, cy(v)); c.lineTo(1470, cy(v)); c.stroke(); text(c, String(v), 150, cy(v), { size: 23, font: 'num', align: 'right', color: P.deep }); } for (const y of [1925, 1930, 1935, 1940, 1945, 1950, 1955]) { c.beginPath(); c.moveTo(cx(y), cy(0)); c.lineTo(cx(y), cy(0) + 10); c.stroke(); text(c, String(y), cx(y), cy(0) + 32, { size: 23, font: 'num', color: P.deep }); }
        /* 按年份画到 yr */
        const pts = []; for (let i = 0; i < DOW.length; i++) { if (DOW[i][0] <= yr) pts.push([cx(DOW[i][0]), cy(DOW[i][1])]); else { const [a, x] = DOW[i - 1], [b, z] = DOW[i], f = (yr - a) / (b - a); pts.push([cx(yr), cy(lerp(x, z, f))]); break; } } const last = pts[pts.length - 1]; const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); const ar = new Path2D(p); ar.lineTo(last[0], cy(0)); ar.lineTo(pts[0][0], cy(0)); ar.closePath(); c.fillStyle = alpha(P.mid, 0.5); c.fill(ar); c.fillStyle = hatch(c, P.deep, 11, 1.2, 60); c.save(); c.globalAlpha *= 0.4; c.fill(ar); c.restore(); c.lineJoin = 'round'; c.lineWidth = 11; c.strokeStyle = P.night; c.stroke(p); c.lineWidth = 6; c.strokeStyle = P.acc; c.stroke(p);
        A.coin(c, last[0], last[1] - 24, 24, { type: 'dollar', rot: (last[0] - 170) / 24 });
        const pk = s.p(3, 2.4, 0.5, 'back'), bt = s.p(3, 5.9, 0.5, 'back'), bk = s.p(3, 11.4, 0.5, 'back'); if (pk > 0) { c.save(); c.setLineDash([12, 10]); c.lineWidth = 2.6; c.strokeStyle = P.acc2; c.beginPath(); c.moveTo(cx(1929.68), cy(381)); c.lineTo(lerp(cx(1929.68), 1470, pk > 0.9 ? 1 : pk), cy(381)); c.stroke(); c.restore(); tag(c, '1929 年 9 月　381 点', cx(1929.68) + 6, cy(381) - 48, { size: 27, bg: P.ink, color: P.night, a: clamp(pk) }); } if (bt > 0) { c.lineWidth = 2.6; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(cx(1932.52) + 4, cy(41.2) + 3); c.lineTo(cx(1932.5) + 150, cy(41) + 10); c.stroke(); tag(c, '1932 年 7 月　41 点', cx(1932.5) + 262, cy(41) + 10, { size: 27, bg: P.ink, color: P.night, a: clamp(bt) }); c.save(); c.translate(s.fit(cx(1932.6) - 70, 232) + 116, cy(290)); c.scale(bt, bt); text(c, '−89%', 0, 0, { size: 72, font: 'num', color: P.acc, halo: P.paper }); c.restore(); } if (bk > 0) tag(c, '1954 年 11 月　回到原点', cx(1954.9) - 176, cy(382) - 48, { size: 27, bg: P.acc2, color: P.night, a: clamp(bk) });
        /* 排队领汤的人 */
        const lq = s.p(3, 5.6, 1); if (lq > 0) { c.save(); c.globalAlpha *= lq; const n = 17; for (let i = 0; i < n; i++) { const x = cx(1933.2) + i * 47; A.person(c, x, 862, { h: 92, dir: -1, hat: ['cap', 'short', 'cap', 'tophat'][i % 4], hatc: '#1f0a10', c: [P.mid, '#7a4a50', '#8a5a4a'][i % 3], legs: P.deep, top: 'coat', nod: 12, walk: null, sway: 0, armF: [20 + Math.sin(k * 2 + i) * 4, 30], ink: P.ink }); } A.box(c, cx(1932.4) - 74, 800, 66, 62, '#7a4a50', 2.6); text(c, '热汤', cx(1932.4) - 41, 830, { size: 22, font: 'song', weight: 900 }); A.smoke(c, cx(1932.4) - 41, 796, k, { n: 4, r0: 5, r1: 16, rise: 54, wind: 10, color: '#fdeae6', a: 0.6 }); c.restore(); } c.restore();
      }

      /* 4 2008 */
      if (w[4] > 0) {
        c.save(); c.globalAlpha = w[4]; const t = s.since(4); ground(700); for (let i = 0; i < 18; i++) A.tower(c, 20 + i * 94, 700, 74, 90 + hash(i, 5) * 160, { c: '#571a28', cols: 3, rows: 6, lit: 0.25, litc: '#b05a5a' });
        const N = 7, W = 118, H = [470, 440, 455, 420, 435, 410, 430], X0 = 250, GAP = 176, T = [2.4, 3.2, 3.9, 4.5], stop = 4; for (let i = N - 1; i >= 0; i--) { const x = X0 + i * GAP, h = H[i], amax = i < stop - 1 ? 0.42 : i === stop - 1 ? 0.3 : 0, a = i < stop ? amax * ease.bounce(clamp((t - T[i]) / 1.3)) : 0; c.save(); c.translate(x + W / 2, 702); c.rotate(a); c.translate(-W / 2, 0); A.tower(c, 0, 0, W, h, { c: i < stop ? mix('#8a3a48', '#5a2230', clamp((t - T[i]) / 1)) : '#a04a56', cols: 5, rows: 13, lit: i < stop && t > T[i] ? 0.06 : 0.75, litc: '#ffe08a' }); if (i === 0) { A.box(c, -W / 2 - 6, -h - 44, W + 12, 44, P.ink, 3); text(c, '雷曼兄弟', 0, -h - 21, { size: 26, font: 'song', weight: 900, color: P.night, raw: true }); } c.restore(); }
        const g = s.p(4, 5.4, 0.8, 'back'); if (g > 0) { const x = X0 + 4 * GAP - 34; c.save(); c.translate(x + 30, 700); c.rotate(-0.36); c.scale(1, g); A.box(c, -15, -330, 30, 330, P.acc2, 3.4); c.restore(); tag(c, '救市', x + 96, 566, { size: 36, bg: P.acc2, color: P.night, a: clamp(g) }); for (let i = 0; i < 4; i++) A.person(c, x + 60 + i * 44, 726, { h: 118, dir: -1, hat: 'short', hatc: '#4a2418', c: '#4f7fae', top: 'suit', collar: P.lite, legs: P.deep, lean: 14, armF: [96 + Math.sin(k * 6 + i) * 5, 6], armB: [84, 8] }); }
        /* 抱着纸箱出来的人 */
        for (let i = 0; i < 9; i++) { const x = 130 + ((i * 178 + Math.max(0, t - 3) * 84) % 1660); if (t < 3) break; A.person(c, x, 850, { h: 168, hat: ['short', 'long', 'short', 'bun'][i % 4], hatc: ['#4a2418', '#a8503a', '#1f0a10', '#7a4a2a'][i % 4], c: ['#4f6f9f', '#b5503f', '#6f8f7a', '#8a6b9f'][i % 4], top: 'suit', collar: P.lite, legs: P.deep, walk: B.step(k, i, 6), nod: 10, armF: [64, 26], armB: [58, 30], a: clamp((t - 3) * 1.5), hold: (z) => { A.box(z, -4, -14, 26, 20, '#c89a5f', 1.8); z.fillStyle = '#6fa05f'; z.beginPath(); z.arc(5, -19, 5, 0, TAU); z.fill(); z.lineWidth = 1.4; z.stroke(); } }); } text(c, '账上资产 6,390 亿美元', s.fit(X0 - 185, 590) + 295, 112, { size: 44, font: 'song', weight: 900, color: P.acc, a: s.p(4, 0.8, 0.6) }); c.restore();
      }

      /* 5 起起落落 */
      if (w[5] > 0) {
        c.save(); c.globalAlpha = w[5]; const t = s.since(5), sh = k * 74, Y = (x, o = 0) => 500 + Math.sin((x + sh) * 0.0072 + o) * 132 + Math.sin((x + sh) * 0.0031 + o) * 36; for (const [o, col, dy, a] of [[1.3, '#64202e', -40, 0.8], [0, '#8f2f3f', 0, 1]]) { const p = new Path2D(); p.moveTo(-20, 920); for (let x = -20; x <= 1620; x += 16) p.lineTo(x, Y(x, o) + dy); p.lineTo(1620, 920); p.closePath(); c.save(); c.globalAlpha *= a; shape(c, p, { fill: col, hatch: P.deep, gap: 13, hw: 1.1, angle: 0, stroke: P.ink, lw: 3.4 }); c.restore(); }
        const x = 800, dY = (Y(x + 40) - Y(x - 40)) / 80; c.save(); c.translate(x, Y(x) + 26); c.rotate(Math.atan(dY) * 0.8); A.ship(c, 0, 0, 1.5, { t: k, roll: 0, trim: P.acc, flag: P.acc2, sail: '#fdeae6', hull: '#7a4a2a', mark: undefined }); c.restore();
        /* 波峰波谷的标签跟着浪走 */
        for (let i = 0; i < 6; i++) { const xx = (Math.PI / 2 + i * Math.PI) / 0.0072 - (sh % (TAU / 0.0072)); if (xx < 60 || xx > 1540) continue; const top = i % 2 === 1; if (Math.abs(xx - x) < 210 && top) continue; tag(c, top ? '繁荣' : '衰退', xx, Y(xx) + (top ? 66 : 74), { size: 30, bg: top ? P.acc : P.ink, color: P.night }); }
        COOK.forEach(([l, col], i) => { const q = s.p(5, 1 + i * 0.8, 0.6, 'back'); if (q <= 0) return; const X = [170, 450, 1150, 1430][i], y = 200 + Math.sin(k * 1.4 + i * 1.6) * 10; c.save(); c.translate(X, y); c.scale(q, q); c.fillStyle = P.ink; c.beginPath(); c.ellipse(0, 52, 96, 20, 0, 0, TAU); c.fill(); A.box(c, -70, -26, 48, 72, col, 3); A.box(c, -60, -42, 28, 18, P.lite, 3); c.fillStyle = P.lite; c.fillRect(-68, 0, 44, 22); A.person(c, 34, 50, { h: 138, dir: -1, hat: ['wig', 'short', 'bun', 'tophat'][i], hatc: ['#fff', '#4a2418', '#7a4a2a', '#1f0a10'][i], c: '#f4eee8', top: 'coat', legs: P.night, ink: P.night, face: '#fdeae6', armF: [96 + Math.sin(k * 5 + i) * 18, 14] }); c.restore(); tag(c, l, X, y + 104, { size: 29, bg: col, color: P.night, a: clamp(q) }); }); c.restore();
      }
    }
  });
})();
