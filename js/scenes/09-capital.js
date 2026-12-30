/* 第九幕 钱生钱：同样是我，走两条不同的路，就有两个名字 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease, fmt, fract }, ink: { shape, hatch, text, tag, roundRect, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#fbdcd8', tint: '#f3bcb8', mid: '#de7470', deep: '#a82f38', ink: '#4a0b18', acc: '#1c7d74', acc2: '#e9a322', lite: '#fff8f4', face: '#fff8f4' };
  const FLOOR = 770;
  const ground = (c, P) => { c.fillStyle = '#eda59d'; c.fillRect(0, FLOOR, 1600, 140); c.fillStyle = hatch(c, P.deep, 18, 1.4, -8); c.fillRect(0, FLOOR, 1600, 140); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, FLOOR); c.lineTo(1600, FLOOR); c.stroke(); };
  /* 流程图里的一格 */
  function node(c, x, y, r, col, q, draw, label) {
    if (q <= 0) return; c.save(); c.translate(x, y); c.scale(q, q); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = CAP.pal.ink; c.stroke(); draw(c); if (label) tag(c, label, 0, r + 24, { size: 26, bg: CAP.pal.ink, color: CAP.pal.lite }); c.restore();
  }
  const YEARS = 50, RATE = 0.1;

  CAP.scene({
    id: 'capital', title: '钱生钱', pal,
    alt: '钱从买东西的中介，变成以更多的钱为终点的资本；工人和工厂主签下雇佣合同；利润再投入，圈子越滚越大',
    beats: [
      { d: 10, year: null, cam: [800, 470, 1.05], m: [800, 1080], text: '市集上，织工卖掉一匹布，转身拿钱买面包。货换成钱，钱又换成货，我只是过一下手。' },
      { d: 10, year: null, cam: [800, 460, 1.03], m: [800, 1080], text: '还有一种走法是反的：先掏钱，买进货，再卖出去，换回钱。要是一百变一百，谁肯白忙一场？' },
      { d: 9.5, year: null, cam: [800, 450, 1], m: [800, 1080], text: '所以终点非比起点多不可。多出来的那一截叫利润。走上这条路的钱，换了个名字：资本。' },
      { d: 11.5, year: null, cam: [800, 460, 1.02], m: [800, 1120], text: '光有钱还不够，得有人干活。一边的人有厂房和机器，另一边的人只有时间和力气。两边签下字，就叫雇佣劳动。' },
      { d: 12, year: null, cam: [800, 450, 1], m: [562, 1120, 450, 1038], text: '赚来的钱可以花掉，也可以再投进去。每年一成，全投回去，五十年后一百块就成了一万一千七百多。这叫积累。' },
      { d: 10, year: null, cam: [800, 450, 1], m: [800, 1040], text: '不肯投的人，会被肯投的人甩在后面。跑得慢就要掉下去，想不想发财，反倒由不得自己了。' }
    ],
    draw(c, s) {
      const P = CAP.pal, k = s.clock, on = (i) => s.t >= s.def.starts[i], w = s.def.beats.map((_, i) => (on(i) ? s.win(i, i, i ? 0.7 : 0.1, 0.7) : 0));
      B.sky(c, s, { gap: 13, speed: 5 });

      /* 0 货 → 钱 → 货 */
      if (w[0] > 0) {
        c.save(); c.globalAlpha = w[0]; ground(c, P);
        A.stall(c, 330, FLOOR, 1.5, { c: P.acc, c2: P.lite, table: '#a5673f', draw: (g) => { for (let i = 0; i < 4; i++) A.good(g, 'cloth', -66 + i * 44, -14, 0.8, [P.deep, P.acc2, '#5b7fb5', P.acc][i]); } });
        A.stall(c, 1290, FLOOR, 1.5, { c: P.acc2, c2: P.lite, table: '#a5673f', draw: (g) => { for (let i = 0; i < 4; i++) A.good(g, 'bread', -62 + i * 42, -12, 0.8); } });
        const a = s.p(0, 1, 1.6), b = s.p(0, 3.2, 2.2), d = s.p(0, 6, 1.4), wx = lerp(610, 1000, b);
        A.person(c, 470, FLOOR + 44, { h: 220, hat: 'chaperon', hatc: P.deep, top: 'robe', c: '#7a4a86', armF: [86 - a * 30, 10] }); /* 布商 */
        A.person(c, 1160, FLOOR + 44, { h: 216, dir: -1, hat: 'bonnet', hatc: P.lite, top: 'dress', c: P.acc2, apron: P.lite, armF: [40 + d * 46, 14] }); /* 面包师 */
        const walking = b > 0.02 && b < 0.98; A.person(c, wx, FLOOR + 50, { h: 214, dir: b > 0.02 ? 1 : -1, hat: 'cap', c: '#5b7fb5', top: 'shirt', apron: '#e9d9c0', walk: walking ? B.step(k, 0, 9) : null, armF: walking ? undefined : [78, 12], hold: b > 0.02 && d < 0.5 ? A.hold.coin('penny') : d >= 0.5 ? (g) => A.good(g, 'bread', 6, 0, 0.8) : undefined });
        const cx = lerp(590, 486, a); if (a < 1) { c.save(); c.translate(cx, 640 - Math.sin(a * Math.PI) * 50); A.good(c, 'cloth', 0, 0, 1.25, P.deep); c.restore(); } if (a > 0.1 && b < 0.05) A.coin(c, lerp(500, 578, a), 616 - Math.sin(a * Math.PI) * 60, 20, { type: 'penny', simple: true });
        /* 上方的示意 */
        const N = [[470, 'cloth', '货', 0.6], [800, 'coin', '钱', 2.2], [1130, 'bread', '货', 5.6]]; N.forEach(([x, g, l, t0], i) => node(c, x, 200, 74, i === 1 ? mix(P.acc2, P.lite, 0.55) : P.lite, s.p(0, t0, 0.55, 'back'), (z) => { if (g === 'coin') A.coin(z, 0, 0, 44, { type: 'penny', flip: Math.sin(k * 1.4) * 0.5 }); else A.good(z, g, 0, 0, 1.7, P.deep); }, l));
        for (const [i, t0] of [[0, 1.6], [1, 5]]) { const q = s.p(0, t0, 0.6); if (q > 0) arrow(c, 562 + i * 330, 200, 562 + i * 330 + 146 * q, 200, { w: 9, head: 28, color: P.ink }); }
        c.restore();
      }

      /* 1、2 钱 → 货 → 更多的钱 */
      const wl = Math.max(w[1], w[2]);
      if (wl > 0) {
        c.save(); c.globalAlpha = wl; ground(c, P); const two = on(2), g2 = s.p(2, 0.8, 1.2);
        const st = two ? s.since(2) + 4 : s.since(1), u = clamp((st - 1) / 6), cyc = two ? fract((s.since(2) - 1.6) * 0.16) : u;
        /* 圆环 */
        const cx = 800, cy = 350, rx = 430, ry = 176; c.save(); c.setLineDash([22, 18]); c.lineDashOffset = -k * 36; c.lineWidth = 8; c.strokeStyle = two ? P.acc2 : P.mid; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.stroke(); c.restore();
        for (const a of [-Math.PI * 0.55, Math.PI * 0.42]) { const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, dx = -Math.sin(a) * rx, dy = Math.cos(a) * ry, L = Math.hypot(dx, dy); arrow(c, x - dx / L * 20, y - dy / L * 20, x + dx / L * 26, y + dy / L * 26, { w: 10, head: 34, color: two ? '#c9820e' : P.deep }); }
        node(c, cx - rx, cy, 104, mix(P.acc2, P.lite, 0.6), s.p(1, 0.3, 0.6, 'back'), (z) => { A.coin(z, 0, -8, 62, { type: 'blank', flip: 0, shine: two ? B.shine(k) : 0 }); text(z, '100', 0, -6, { size: 42, font: 'num' }); }, '钱');
        node(c, cx, cy - ry, 84, P.lite, s.p(1, 1.6, 0.6, 'back'), (z) => { A.good(z, 'bale', -26, 8, 1.2); A.good(z, 'cloth', 26, 20, 1.2, P.acc); }, '货');
        const more = 100 + (two ? 10 * g2 : 0), pr = s.p(1, 3.4, 0.6, 'back'); node(c, cx + rx, cy, 104 + 16 * g2, mix(P.acc2, P.lite, 0.6 - 0.4 * g2), pr, (z) => { if (g2 > 0) rosette(z, 0, -8, 96, { n: 18, layers: 6, inner: 0.74, color: P.deep, rot: k * 0.2, lw: 1.6 }); A.coin(z, 0, -8, 62 + g2 * 8, { type: 'blank', gold: g2 > 0.5, shine: two ? B.shine(k + 2) : 0 }); text(z, String(Math.round(more)), 0, -6, { size: 42 + 4 * g2, font: 'num' }); }, two ? '更多的钱' : '钱');
        /* 商人推着小车绕圈 */
        const th = Math.PI + cyc * TAU * (two ? 1 : 0.5), mx = cx + Math.cos(th) * rx * (two ? 1 : 1), my = cy + Math.sin(th) * ry; if (st > 1) { c.save(); c.translate(mx, my); if (Math.abs(Math.cos(th)) < 0.93) { A.good(c, th % TAU > Math.PI * 1.5 || !two ? 'bale' : 'cloth', 0, 0, 1, P.acc); } c.restore(); }
        /* 地面上的商人 */
        const shrug = !two ? s.p(1, 5.6, 0.7) : 1 - s.p(2, 0.5, 0.6), joy = two ? s.p(2, 1.6, 0.6) : 0; A.person(c, 800, FLOOR + 62, { h: 268, hat: 'tophat', top: 'coat', c: '#5a3a5e', band: P.acc2, collar: P.lite, armF: joy > 0 ? [lerp(58, 132, joy), lerp(78, 20, joy) + Math.sin(k * 6) * 8] : [lerp(10, 58, shrug), lerp(18, 78, shrug)], armB: joy > 0 ? [lerp(-58, -132, joy), -20 - Math.sin(k * 6) * 8] : [lerp(-8, -58, shrug), lerp(18, -78, shrug)], nod: shrug ? Math.sin(k * 5) * 8 : 0 });
        if (!two && shrug > 0) { const q = s.p(1, 5.9, 0.5, 'back'); c.save(); c.translate(1010, 560); c.scale(q, q); const b = new Path2D('M-120,-44 Q-120,-62 -102,-62 L150,-62 Q168,-62 168,-44 L168,22 Q168,40 150,40 L-72,40 L-104,72 L-98,40 Q-120,40 -120,22 Z'); shape(c, b, { fill: P.lite, stroke: P.ink, lw: 3 }); text(c, '那我图什么？', 24, -10, { size: 36, font: 'song', weight: 900 }); c.restore(); }
        if (two) { const q = s.p(2, 2, 0.6, 'back'); if (q > 0) { c.save(); c.translate(1230, 560); c.scale(q, q); c.lineWidth = 3; c.strokeStyle = P.ink; tag(c, '多出来的 10', 0, -8, { size: 32, bg: P.acc2, color: P.ink }); c.restore(); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(1230, 530); c.lineTo(1230, 466); c.stroke(); } const q2 = s.p(2, 5, 0.35, 'lin'); if (q2 > 0) { c.save(); c.translate(370, 640); c.rotate(-0.12); const z = lerp(2.4, 1, ease.out(q2)); c.scale(z, z); c.globalAlpha *= q2; c.lineWidth = 8; c.strokeStyle = P.deep; c.beginPath(); roundRect(c, -128, -62, 256, 124, 14); c.stroke(); c.lineWidth = 2.6; c.beginPath(); roundRect(c, -116, -50, 232, 100, 8); c.stroke(); text(c, '资 本', 0, 4, { size: 72, font: 'song', weight: 900, color: P.deep }); c.restore(); } }
        c.restore();
      }

      /* 3 两种人与一份合同 */
      if (w[3] > 0) {
        c.save(); c.globalAlpha = w[3]; c.fillStyle = '#f3c4a8'; c.fillRect(0, 0, 640, FLOOR); c.fillStyle = hatch(c, '#e39f80', 13, 1.3, 40); c.fillRect(0, 0, 640, FLOOR); c.fillStyle = '#c8dcd6'; c.fillRect(960, 0, 640, FLOOR); c.fillStyle = hatch(c, '#a3c4bc', 13, 1.3, -40); c.fillRect(960, 0, 640, FLOOR); ground(c, P);
        A.factory(c, 250, FLOOR, 1.32, { t: k, floors: 3, cols: 5, c: '#b8573f', roof: P.ink, chim: P.deep, smoke: P.mid, litc: P.acc2 }); c.save(); c.translate(470, FLOOR + 2); A.loom(c, 0, 0, 1.4, k, { cloth: P.acc }); c.restore();
        for (let i = 0; i < 3; i++) A.stack(c, 70 + i * 54, 846, 4 + i * 2, { r: 24, gold: true, seed: i + 2 });
        /* 右边：一排工人，每人头顶只有一只钟 */
        const W = [['cap', 'shirt', '#5b7fb5'], ['bonnet', 'dress', P.deep], ['cap', 'shirt', P.acc], ['kerchief', 'dress', '#8a5a86'], ['cap', 'shirt', '#a5673f']]; W.forEach(([hat, top, col], i) => { const x = 1130 + i * 92, y = 806 + (i % 2) * 34, h = 206; A.person(c, x, y, { h, dir: -1, hat, hatc: hat === 'cap' ? P.ink : P.lite, top, c: col, armF: [20 + (i === 0 ? s.p(3, 5.2, 0.6) * 60 : 0), 18], armB: [148 + Math.sin(k * 2 + i) * 6, 6] }); const q = s.p(3, 1.4 + i * 0.2, 0.5, 'back'); if (q > 0) { const Y = y - h - 74; c.save(); c.translate(x + 14, Y); c.scale(q, q); c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fillStyle = P.lite; c.fill(); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke(); c.lineWidth = 3; c.beginPath(); for (let j = 0; j < 12; j++) { const a = j / 12 * TAU; c.moveTo(Math.cos(a) * 29, Math.sin(a) * 29); c.lineTo(Math.cos(a) * 33, Math.sin(a) * 33); } c.stroke(); const ha = k * 0.5 + i; c.lineWidth = 4.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ha) * 15, Math.sin(ha) * 15); c.moveTo(0, 0); c.lineTo(Math.cos(ha * 12) * 24, Math.sin(ha * 12) * 24); c.stroke(); c.restore(); } });
        A.person(c, 590, 838, { h: 250, hat: 'tophat', top: 'coat', c: '#5a3a5e', band: P.acc2, collar: P.lite, armF: [70 + s.p(3, 5.2, 0.6) * 10, 14] });
        const q = s.p(3, 3.4, 0.8, 'back'); if (q > 0) { A.paper(c, 862, 392, 330 * q + 1, 380 * q + 1, { title: q > 0.9 ? '雇佣合同' : '', ts: 44, ty: 0.14, lines: 0, draw(z) { if (q < 0.9) return; const L = [['每天', '十二小时'], ['工钱', '每周一付'], ['产品', '归厂主']]; L.forEach(([a, b], i) => { const p = s.p(3, 4.3 + i * 0.35, 0.5, 'lin'); A.write(z, a, -124, -66 + i * 46, p, { size: 30 }); if (p > 0.4) { z.save(); z.globalAlpha *= clamp((p - 0.4) * 2); text(z, b, 124, -66 + i * 46, { size: 28, font: 'kai', align: 'right', color: '#21262b' }); z.restore(); } z.lineWidth = 1.2; z.strokeStyle = 'rgba(33,38,43,.35)'; z.beginPath(); z.moveTo(-124, -42 + i * 46); z.lineTo(124, -42 + i * 46); z.stroke(); }); /* 签名 */ const sg = (x, t0, col, f) => { const p = s.p(3, t0, 0.9, 'lin'); if (p <= 0) return; z.lineWidth = 4; z.lineCap = 'round'; z.strokeStyle = col; z.beginPath(); for (let j = 0; j <= 30 * p; j++) { const u = j / 30, X = x + u * 88, Y = 118 + Math.sin(u * f) * 18 * (1 - u * 0.4); j ? z.lineTo(X, Y) : z.moveTo(X, Y); } z.stroke(); }; sg(-126, 5.8, P.deep, 26); sg(38, 6.9, P.acc, 20); z.lineWidth = 1.6; z.strokeStyle = '#21262b'; z.beginPath(); z.moveTo(-130, 146); z.lineTo(-30, 146); z.moveTo(32, 146); z.lineTo(132, 146); z.stroke(); } }); }
        tag(c, '有厂房和机器', 300, 150, { size: 34, a: s.p(3, 0.6, 0.5), bg: P.deep }); tag(c, '有时间和力气', 1260, 150, { size: 34, a: s.p(3, 1.2, 0.5), bg: P.acc }); c.restore();
      }

      /* 4 花掉与再投入 */
      if (w[4] > 0) {
        c.save(); c.globalAlpha = w[4]; const yr = s.p(4, 1, 8.6, 'lin') * YEARS, Y = Math.floor(yr), v = 100 * Math.pow(1 + RATE, Y); const HB = 470;
        c.fillStyle = '#f6cdbd'; c.fillRect(0, HB, 1600, 440); c.fillStyle = hatch(c, '#eab19c', 13, 1.3, -30); c.fillRect(0, HB, 1600, 440); c.lineWidth = 4; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, HB); c.lineTo(1600, HB); c.moveTo(0, 834); c.lineTo(1600, 834); c.stroke();
        /* 上排：全花掉 */
        A.factory(c, 250, HB, 0.86, { t: k, floors: 2, cols: 4, c: '#b8573f', roof: P.ink, chim: P.deep, smoke: P.mid, litc: P.acc2 }); A.box(c, 640, 366, 560, 18, '#a5673f', 3); for (const x of [664, 1160]) A.box(c, x, 384, 16, 86, '#a5673f', 3); const F = ['bread', 'cup', 'bread', 'cup', 'bread']; F.forEach((f, i) => A.good(c, f, 700 + i * 110, 344, 1, P.acc)); for (let i = 0; i < 4; i++) A.person(c, 590 + i * 220, HB + 2, { h: 176, dir: i % 2 ? -1 : 1, hat: ['tophat', 'bonnet', 'tophat', 'bun'][i], hatc: ['#4a0b18', P.lite, '#4a0b18', '#6a3a1a'][i], top: i % 2 ? 'dress' : 'coat', c: ['#5a3a5e', P.acc, '#2f5f86', P.acc2][i], armF: [96 + Math.sin(k * 3 + i * 2) * 26, 28], hold: i % 2 ? undefined : (g) => A.good(g, 'cup', 4, -4, 0.62, P.acc2) });
        text(c, '赚多少，花多少', s.fit(66, 330), 96, { size: 34, font: 'song', weight: 900, align: 'left' }); text(c, '100', 1420, 330, { size: 92, font: 'num', align: 'center' }); text(c, `第 ${Y} 年`, 1420, 392, { size: 26 });
        /* 下排：再投入，厂房越来越多 */
        const n = Math.floor(1 + Math.log(v / 100) / Math.log(118) * 21.99); for (let i = 0; i < n; i++) { const row = i % 2, col = Math.floor(i / 2), born = clamp((Math.log(v / 100) / Math.log(118) * 21.99 + 1 - i) * 1.4), x = 110 + col * 101 + row * 40, yy = 800 + row * 34 - 0; if (x > 1240) continue; c.save(); c.translate(x, yy); const z = ease.back(born); c.scale(z, z); A.factory(c, 0, 0, 0.62 + row * 0.08, { t: k, floors: 2 + (i % 3), cols: 3, c: ['#1c7d74', '#c8693f', '#7a4a86', '#2f5f86'][i % 4], roof: P.ink, chim: P.deep, smoke: P.mid, seed: i * 0.13, litc: P.acc2 }); c.restore(); }
        text(c, '赚多少，投多少', s.fit(66, 330), 532, { size: 34, font: 'song', weight: 900, align: 'left', halo: '#f6cdbd' }); const Z = 1 + 0.06 * Math.sin(k * 6) * (Y < YEARS ? 1 : 0); c.save(); c.translate(1420, 680); c.scale(Z, Z); text(c, fmt(v), 0, 0, { size: v > 9999 ? 78 : 92, font: 'num', color: P.deep }); c.restore(); text(c, `第 ${Y} 年`, 1420, 746, { size: 26 }); c.restore();
      }

      /* 5 滚轮 */
      if (w[5] > 0) {
        c.save(); c.globalAlpha = w[5]; const cx = 800, cy = 452, R = 356, rot = k * 0.9, sp = 1 + s.p(5, 1, 7) * 0.7; ground(c, P); for (const d of [-1, 1]) A.poly(c, [[cx + d * 26, cy], [cx + d * 250, 850], [cx + d * 300, 850], [cx + d * 62, cy - 10]], '#a5673f', 4);
        c.save(); c.translate(cx, cy); c.rotate(rot); c.beginPath(); c.arc(0, 0, R + 34, 0, TAU); c.arc(0, 0, R - 6, 0, TAU, true); c.fillStyle = '#ffd964'; c.fill('evenodd'); c.lineWidth = 5; c.strokeStyle = P.ink; c.beginPath(); c.arc(0, 0, R + 34, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, R - 6, 0, TAU); c.stroke(); c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 96; i++) { const a = i / 96 * TAU; c.moveTo(Math.cos(a) * (R + 25), Math.sin(a) * (R + 25)); c.lineTo(Math.cos(a) * (R + 32), Math.sin(a) * (R + 32)); } c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.save(); c.rotate(a); text(c, i % 2 ? '再投入' : '利润', 0, -R - 9, { size: 23, raw: true, font: 'song', weight: 900 }); c.restore(); } c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.moveTo(0, 0); c.lineTo(Math.cos(a) * (R - 6), Math.sin(a) * (R - 6)); } c.globalAlpha *= 0.28; c.stroke(); c.restore(); c.beginPath(); c.arc(cx, cy, 24, 0, TAU); c.fillStyle = P.deep; c.fill(); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke();
        /* 跑者：慢的那位渐渐被带上去，掉下来 */
        const RUN = [['tophat', '#5a3a5e', -0.08, 1], ['tophat', '#2f5f86', 0.2, 1.15], ['tophat', P.acc, 0.48, 1.05]]; RUN.forEach(([hat, col, a0, m], i) => { const a = Math.PI / 2 - a0 + 0.02 * Math.sin(k * 2 + i), x = cx + Math.cos(a) * (R - 8), y = cy + Math.sin(a) * (R - 8); c.save(); c.translate(x, y); c.rotate(a - Math.PI / 2); A.person(c, 0, 0, { h: 196, hat, c: col, top: 'coat', band: P.acc2, collar: P.lite, walk: k * 11 * m * sp + i, stride: 1.5, lean: 16 }); c.restore(); });
        const f = s.p(5, 3, 2.6, 'in'), drop = s.p(5, 5.6, 1.2, 'in'); { const a = Math.PI / 2 + 0.4 + f * 1.1, x = cx + Math.cos(a) * (R - 8), y = cy + Math.sin(a) * (R - 8) + drop * 330; c.save(); c.translate(lerp(x, cx - 250, drop), Math.min(y, cy + R - 12)); c.rotate(lerp(a - Math.PI / 2, 1.5, drop)); A.person(c, 0, 0, { h: 190, hat: drop > 0 ? 'short' : 'tophat', c: '#a5673f', top: 'coat', collar: P.lite, walk: drop > 0.9 ? null : k * 7 + 2, stride: 1.1, lean: lerp(10, -10, f), armF: f > 0.1 ? [150, 20] : undefined, armB: f > 0.1 ? [-130, 20] : undefined }); c.restore(); if (drop > 0) { c.save(); c.translate(lerp(cx - 330, cx - 420, drop), lerp(430, 806, drop)); c.rotate(-drop * 5); c.fillStyle = P.ink; c.fillRect(-20, -44, 40, 44); c.fillRect(-32, -4, 64, 7); c.fillStyle = P.acc2; c.fillRect(-20, -14, 40, 7); c.restore(); } }
        tag(c, '停下就出局', 800, 250, { size: 34, a: s.p(5, 6.4, 0.6), bg: P.deep }); c.restore();
      }
    }
  });
})();
