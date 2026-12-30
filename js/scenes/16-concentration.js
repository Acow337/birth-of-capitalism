/* 第十六幕 集中：公平的硬币，也会扔出一座塔。圆的面积就是财富，全部由模拟算出来 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease, fmt, fract, rng }, ink: { shape, hatch, text, tag, roundRect, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#d6eeee', tint: '#b2dcde', mid: '#4da6ab', deep: '#1c6b73', ink: '#08343b', acc: '#d98c12', acc2: '#c2394b', lite: '#f8ffff', gold: '#f2c14e' };
  const N = 100, X0 = 96, Y0 = 116, CELL = 68;
  const px = (i) => X0 + (i % 10 + 0.5) * CELL, py = (i) => Y0 + (Math.floor(i / 10) + 0.5) * CELL;
  const R = (v) => 24 * Math.sqrt(v / 100);

  /* 庭院拍卖模型：两两配对，赌注是较穷一方家当的两成，再按税率抽税平分 */
  function run(w, rounds, tax, rand, marks) {
    const out = [w.slice()], v = w.slice(); let next = 1;
    for (let r = 1; r <= rounds; r++) {
      const id = v.map((_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [id[i], id[j]] = [id[j], id[i]]; }
      for (let i = 0; i < N; i += 2) { const a = id[i], b = id[i + 1], d = 0.2 * Math.min(v[a], v[b]); if (rand() < 0.5) { v[a] += d; v[b] -= d; } else { v[a] -= d; v[b] += d; } }
      if (tax) { let pot = 0; for (let i = 0; i < N; i++) { pot += v[i] * tax; v[i] *= 1 - tax; } for (let i = 0; i < N; i++) v[i] += pot / N; }
      if (r === marks[next]) { out.push(v.slice()); next++; }
    }
    return out;
  }
  const M1 = [0, 1, 2, 4, 7, 11, 16, 23, 32, 45, 62, 85, 115, 155, 210, 280, 370, 480, 620, 800], M2 = [0, 2, 5, 9, 14, 20, 28, 38, 50, 65, 85, 110, 140, 180, 230];
  let S1, S2;
  const top = (v, n) => { const a = v.slice().sort((x, y) => y - x); let t = 0; for (let i = 0; i < n; i++) t += a[i]; return t / 10000; };
  const low = (v, n) => { const a = v.slice().sort((x, y) => x - y); let t = 0; for (let i = 0; i < n; i++) t += a[i]; return t / 10000; };
  /* 在两个快照之间插值 */
  function sample(S, M, u) { const x = clamp(u) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(x)), f = x - i; return { v: S[i].map((a, j) => lerp(a, S[i + 1][j], f)), r: Math.round(lerp(M[i], M[i + 1], f)) }; }

  function board(c, k, v, o = {}) {
    const P = CAP.pal; A.box(c, X0 - 22, Y0 - 22, CELL * 10 + 44, CELL * 10 + 44, P.lite, 4); c.save(); c.beginPath(); c.rect(X0 - 20, Y0 - 20, CELL * 10 + 40, CELL * 10 + 40); c.clip();
    const id = v.map((_, i) => i).sort((a, b) => v[b] - v[a]); id.forEach((i, rank) => {
      const r = R(v[i]), big = r > 60, lo = r - 14, x = clamp(px(i), X0 + lo, X0 + CELL * 10 - lo), y = clamp(py(i), Y0 + lo, Y0 + CELL * 10 - lo); if (r > 5) { if (big) { c.save(); c.globalAlpha *= 0.95; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = P.gold; c.fill(); rosette(c, x, y, r * 0.97, { n: 24, layers: 7, inner: 0.62, color: P.acc, rot: k * 0.06, lw: 1.6 }); c.lineWidth = 5; c.strokeStyle = P.ink; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore(); } else A.coin(c, x, y, r, { type: r > 14 ? 'M' : 'none', simple: true, gold: rank < 10 }); } else { c.beginPath(); c.arc(x, y, Math.max(1.6, r), 0, TAU); c.fillStyle = P.deep; c.fill(); }
      if (r < 13 || big) A.icon(c, x, y + (big ? 34 : 18), big ? 68 : 36, big ? P.ink : alpha(P.deep, lerp(0.35, 0.8, clamp(r / 13))));
    });
    if (o.over) o.over(c); c.restore();
  }
  function shares(c, x, y, a, b, na, nb) {
    const P = CAP.pal; [[na, a, P.acc, 'A'], [nb, b, P.deep, 'B']].forEach(([l, v, col], i) => { const yy = y + i * 150; text(c, l, x, yy, { size: 30, font: 'song', weight: 900, align: 'left' }); text(c, `${v < 0.095 && v > 0.0005 ? (v * 100).toFixed(1) : Math.round(v * 100)}%`, x + 560, yy - 4, { size: 56, font: 'num', align: 'right', color: i ? P.deep : '#a96505' }); c.fillStyle = P.lite; c.fillRect(x, yy + 32, 560, 34); c.save(); c.beginPath(); c.rect(x, yy + 32, 560 * v, 34); c.clip(); c.fillStyle = col; c.fillRect(x, yy + 32, 560, 34); c.fillStyle = hatch(c, P.ink, 8, 1.2, 45); c.globalAlpha *= 0.3; c.fillRect(x, yy + 32, 560, 34); c.restore(); c.lineWidth = 3.4; c.strokeStyle = P.ink; c.strokeRect(x, yy + 32, 560, 34); });
  }

  CAP.scene({
    id: 'concentration', title: '集中', pal,
    alt: '一百个人公平地扔硬币赌钱，财富自己聚到少数人手里；加一点税再平分，集中就停在某个地方',
    beats: [
      { d: 11, year: null, cam: [800, 450, 1], m: [434, 800, 456, 1180], text: '来做个实验：一百个人，每人一百块。两两配对扔硬币，赌注是穷的那一位家当的两成。规则绝对公平。' },
      { d: 12, year: null, cam: [800, 450, 1], m: [434, 800, 456, 1180], text: '几百轮以后，钱自己聚到了少数人手里，大多数人见了底。没有人作弊，赢的人也不比谁聪明，只是手气好。' },
      { d: 12, year: null, cam: [800, 450, 1], m: [430, 820, 450, 1180], text: '雪球就是这么滚的。身家一万的人，输掉八块不痛不痒；只有四十块的人，输掉同样的八块，就去了两成。' },
      { d: 12.5, year: 2025, cam: [800, 450, 1], m: [562, 900, 450, 1038], text: '真实世界当然复杂得多。不过摊开来看，最富的一成人握着全球四分之三的财富，最穷的那一半人，加起来只有百分之二。' },
      { d: 12.5, year: null, cam: [800, 450, 1], m: [434, 800, 456, 1180], text: '给实验添一条规矩：每轮抽一点税，平分给所有人。雪球就停在某个大小，不再往上滚。抽多抽少，没有公式，得靠大家商量。' }
    ],
    init() { const rd = rng(29); S1 = run(Array(N).fill(100), 800, 0, rd, M1); S2 = run(S1[S1.length - 1], 230, 0.02, rng(5), M2); },
    draw(c, s) {
      const P = CAP.pal, k = s.clock, on = (i) => s.t >= s.def.starts[i], w = s.def.beats.map((_, i) => (on(i) ? s.win(i, i, i ? 0.7 : 0.1, 0.7) : 0));
      B.sky(c, s, { gap: 13, speed: 5 });
      const lab = on(4) ? w[4] : Math.max(w[0], w[1]);
      if (lab > 0) {
        c.save(); c.globalAlpha = lab; let S; if (on(4)) S = sample(S2, M2, s.p(4, 2.2, 8, 'lin')); else if (on(1)) S = sample(S1, M1, s.p(1, 0.6, 9.4, 'lin')); else S = { v: S1[0], r: 0 };
        if (!on(1)) { /* 第一轮：看清楚一次扔硬币 */ const u = s.p(0, 7.6, 1); S = { v: S1[0].map((a, j) => lerp(a, S1[1][j], u)), r: u > 0.5 ? 1 : 0 }; } else if (!on(4) && s.since(1) < 0.6) S = { v: S1[0].map((a, j) => S1[1][j]), r: 1 };
        board(c, k, S.v, { over(z) {
          if (on(1)) return; const q = s.p(0, 3.2, 0.8) * (1 - s.p(0, 9.6, 0.8)); if (q <= 0) return; for (let i = 0; i < N; i += 2) { const x0 = px(i), y0 = py(i), x1 = px(i + 1); z.save(); z.globalAlpha *= q; z.lineWidth = 6; z.lineCap = 'round'; z.strokeStyle = P.acc2; z.beginPath(); z.moveTo(x0, y0 + 27); z.lineTo(x1, y0 + 27); z.stroke(); const t = clamp((s.since(0) - 4.6 - (i % 10) * 0.08 - Math.floor(i / 10) * 0.12) / 1.6); if (t > 0) { const yy = y0 - 4 - Math.sin(t * Math.PI) * 30; A.coin(z, (x0 + x1) / 2, yy, 14, { type: 'M', simple: true, gold: true, flip: t < 1 ? t * 22 : 0 }); } z.restore(); }
        } });
        const ax = 866; if (!on(1)) { text(c, '每人一百块', ax, 170, { size: 52, font: 'song', weight: 900, align: 'left' }); const L = ['两两配对', '扔一枚公平的硬币', '赌注：较穷那位家当的两成']; L.forEach((l, i) => { const q = s.p(0, 1.8 + i * 1.7, 0.6, 'out'); if (q > 0) { c.save(); c.globalAlpha *= q; c.translate((1 - q) * 60, 0); c.beginPath(); c.arc(ax + 28, 280 + i * 86, 27, 0, TAU); c.fillStyle = P.deep; c.fill(); text(c, String(i + 1), ax + 28, 281 + i * 86, { size: 30, font: 'num', color: P.lite }); text(c, l, ax + 76, 280 + i * 86, { size: 34, align: 'left', weight: 700 }); c.restore(); } });
          const q = s.p(0, 5, 0.6); if (q > 0) { c.save(); c.globalAlpha *= q; const t = clamp((s.since(0) - 5.2) / 1.9), yy = 640 - Math.sin(t * Math.PI) * 120; for (const [x, d, col, a] of [[960, 1, P.acc2, '100'], [1360, -1, P.deep, '100']]) { A.person(c, x, 806, { h: 210, dir: d, hat: d > 0 ? 'cap' : 'bun', hatc: d > 0 ? P.ink : '#7a4a2a', c: col, top: d > 0 ? 'shirt' : 'dress', armF: [96, 20], nod: t > 0 && t < 1 ? -10 : 0 }); text(c, t < 1 ? a : d > 0 ? '120' : '80', x - d * 86, 700, { size: 54, font: 'num', color: t < 1 ? P.ink : d > 0 ? '#a96505' : P.acc2 }); } A.coin(c, 1160, yy, 50, { type: 'M', back: 'blank', gold: true, flip: t < 1 ? t * 26 : 0 }); c.restore(); }
        } else {
          text(c, on(4) ? '抽税再平分' : '第', ax, 150, { size: 40, font: 'song', weight: 900, align: 'left' }); if (!on(4)) { text(c, fmt(S.r), ax + 54, 146, { size: 76, font: 'num', align: 'left', color: P.acc2 }); text(c, '轮', ax + 78 + String(fmt(S.r)).length * 38, 150, { size: 40, font: 'song', weight: 900, align: 'left' }); }
          shares(c, ax, 268, top(S.v, 10), low(S.v, 50), '最富的 10 个人，占', '最穷的 50 个人，占');
          if (on(4)) { const q = s.p(4, 0.8, 1.4, 'io'); A.box(c, ax, 610, 560, 22, P.lite, 3.4); c.fillStyle = P.acc2; c.fillRect(ax + 2, 612, 556 * q * 0.4, 18); c.save(); c.translate(ax + 560 * q * 0.4, 621); c.beginPath(); c.arc(0, 0, 25, 0, TAU); c.fillStyle = P.acc2; c.fill(); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke(); c.restore(); text(c, `每轮税率 ${Math.round(q * 2)}%`, ax, 572, { size: 30, font: 'song', weight: 900, align: 'left' }); const G = ['cap', 'bun', 'tophat', 'long', 'short', 'kerchief', 'cap']; for (let i = 0; i < 7; i++) A.person(c, ax + 40 + i * 80, 810, { h: 128, dir: i < 4 ? 1 : -1, hat: G[i], hatc: [P.ink, '#7a4a2a', P.ink, '#a8503a', '#2a1a1a', P.acc2, P.deep][i], c: [P.acc2, P.deep, P.ink, P.acc, '#5f7fb0', '#7a8f5a', '#8a6b9f'][i], top: i % 3 === 1 ? 'dress' : 'shirt', armF: [100 + Math.sin(k * 4 + i * 1.9) * 34, 16], nod: Math.sin(k * 3 + i) * 6 }); }
          else { const li = S.v.map((a, i) => i).sort((a, b) => S.v[b] - S.v[a])[0]; tag(c, `最富的一位：${fmt(Math.round(S.v[li]))} 块`, ax, 612, { size: 32, align: 'left', bg: P.acc, color: P.ink }); const poor = S.v.filter((v) => v < 10).length; tag(c, `家当不到十块的：${poor} 人`, ax, 690, { size: 32, align: 'left', bg: P.deep }); text(c, '圆的大小 = 家当多少，结果由模拟算出', ax, 770, { size: 23, align: 'left' }); }
        } c.restore();
      }

      /* 2 两只雪球 */
      if (w[2] > 0) {
        c.save(); c.globalAlpha = w[2]; const u = s.p(2, 1, 9.6, 'lin'); for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((hash(i, 1) * 1700 + k * 14) % 1700 - 50, (hash(i, 2) * 900 + k * 36) % 900, 3 + hash(i, 3) * 4, 0, TAU); c.fillStyle = P.lite; c.fill(); }
        const slope = (x0, y0, x1, y1, col) => { const p = new Path2D(`M${x0},${y0} L${x1},${y1} L${x1},920 L${x0},920 Z`); shape(c, p, { fill: P.lite, hatch: col, gap: 13, hw: 1.2, angle: 22, stroke: P.ink, lw: 4 }); }; slope(-20, 330, 1010, 770, P.tint); slope(1010, 510, 1620, 770, P.tint); c.lineWidth = 4; c.beginPath(); c.moveTo(1010, 510); c.lineTo(1010, 770); c.stroke();
        const ball = (x, y, r, rot, g) => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = g ? P.gold : '#ffffff'; c.fill(); if (r > 26) rosette(c, 0, 0, r * 0.96, { n: 22, layers: 6, inner: 0.5, color: g ? P.acc : P.mid, rot: 0, lw: 1.6 }); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke(); c.restore(); };
        { const x = lerp(170, 770, ease.io(u)), r = lerp(66, 158, ease.io(u)), y = lerp(330, 770, (x + 20) / 1030); ball(x + r * 0.39, y - r * 0.92, r, u * 9, true); A.person(c, x - r * 0.5 - 70, lerp(330, 770, (x - r * 0.5 - 50) / 1030) + 4, { h: 156, hat: 'tophat', c: P.acc2, top: 'coat', collar: P.lite, lean: 14, walk: u < 1 ? k * 7 : null, armF: [84, 6], armB: [78, 8] }); const dn = s.p(2, 5.6, 0.5); text(c, dn < 0.5 ? '10,000' : '9,992', x + r * 0.39, y - r * 0.92, { size: 46, font: 'num', halo: P.gold }); }
        { const x = lerp(1130, 1300, ease.io(clamp(u * 1.3))), r = lerp(40, 35.8, s.p(2, 5.6, 0.8)), y = lerp(510, 770, (x - 1010) / 610); ball(x + 16, y - r * 0.9, r, u * 6, false); A.person(c, x - 62, lerp(510, 770, (x - 62 - 1010) / 610) + 4, { h: 150, hat: 'cap', c: P.deep, top: 'shirt', lean: 12, walk: u < 0.77 ? k * 7 : null, armF: [84, 6], armB: [78, 8] }); text(c, s.p(2, 5.6, 0.5) < 0.5 ? '40' : '32', x + 16, y - r * 0.9, { size: 36, font: 'num', halo: '#ffffff' }); }
        const q = s.p(2, 5.6, 0.6, 'back'); if (q > 0) for (const [x, y, a, b, col] of [[520, 160, '输掉 8 块', '−0.08%', P.deep], [1300, 330, '输掉 8 块', '−20%', P.acc2]]) { c.save(); c.translate(s.fit(x - 165, 330) + 165, y); c.scale(q, q); A.box(c, -165, -66, 330, 132, P.lite, 4); text(c, a, 0, -34, { size: 28 }); text(c, b, 0, 22, { size: 66, font: 'num', color: col }); c.restore(); } c.restore();
      }

      /* 3 真实世界：一百个人，一百枚硬币 */
      if (w[3] > 0) {
        c.save(); c.globalAlpha = w[3]; const t = s.since(3), GR = [[10, 75, '最富的 10 人', '75 枚', 300, P.acc], [40, 23, '中间的 40 人', '23 枚', 800, P.mid], [50, 2, '最穷的 50 人', '2 枚', 1270, P.acc2]]; text(c, '全世界的财富，折成一百枚硬币', s.narrow ? CAP.view.x0 + 370 : 800, 96, { size: 40, font: 'song', weight: 900 }); c.fillStyle = '#a9d5d7'; c.fillRect(0, 556, 1600, 350); c.fillStyle = hatch(c, P.mid, 17, 1.4, 0); c.fillRect(0, 556, 1600, 350); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 556); c.lineTo(1600, 556); c.stroke(); let cn = 0;
        GR.forEach(([n, m, l, v, x, col], g) => { const q = s.p(3, 0.5 + g * 0.5, 0.7); if (q <= 0) return; const cols = [5, 10, 10][g], sp = [60, 42, 46][g]; for (let i = 0; i < n; i++) { const xx = x + (i % cols - (cols - 1) / 2) * sp, yy = [672, 640, 628][g] + Math.floor(i / cols) * [94, 44, 36][g]; A.icon(c, xx, yy, [84, 58, 48][g], g === 0 ? P.ink : g === 1 ? P.deep : '#5f8f92', q); } const T0 = 2 + [0, 3.4, 5.4][g]; const per = [10, 8, 2][g]; for (let i = 0; i < m; i++) { const u = clamp((t - T0 - i * 0.04) / 0.8); cn++; if (u <= 0) continue; const row = Math.floor(i / per), tx = x + (i % per - (Math.min(per, m) - 1) / 2) * 43, ty = 524 - row * 43; A.coin(c, tx, lerp(-60, ty, ease.bounce(u)), 20, { type: 'none', simple: true, gold: true }); } const a = s.p(3, T0 + 1.4, 0.6, 'back'); tag(c, l, x, 818, { size: 30, bg: col === P.mid ? P.deep : col === P.acc ? P.ink : P.acc2, a: q }); if (a > 0) { c.save(); c.translate(x + (g === 0 ? 268 : g === 1 ? 0 : 0), g === 0 ? 216 : g === 1 ? 352 : 440); c.scale(a, a); text(c, v, 0, 0, { size: 58, font: 'song', weight: 900, color: g === 0 ? '#a96505' : g === 1 ? P.deep : P.acc2, halo: P.paper }); c.restore(); } }); void cn; c.restore();
      }
    }
  });
})();
