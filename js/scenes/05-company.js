/* 第五幕 公司：把赌命的航行切成人人买得起的小块 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease, fmt }, ink: { shape, hatch, text, tag, roundRect, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#f9dcb0', tint: '#f1c283', mid: '#dd9142', deep: '#9c5118', ink: '#38190a', acc: '#1f5fa8', acc2: '#c2362b', lite: '#fff5e4' };
  const sea = (c, k, y, col, line, amp = 14, spd = 40) => { const p = new Path2D(); p.moveTo(-20, 920); for (let x = -20; x <= 1620; x += 16) p.lineTo(x, y + Math.sin((x + k * spd) * 0.012) * amp + Math.sin((x - k * spd * 0.6) * 0.027) * amp * 0.4); p.lineTo(1620, 920); p.closePath(); shape(c, p, { fill: col, hatch: line, gap: 9, hw: 1.3, angle: 0, stroke: pal.ink, lw: 2.6 }); };
  const HOUSE = [['step', '#c25a36'], ['bell', '#e8c07a'], ['tri', '#8f4527'], ['step', '#dd9142'], ['bell', '#b4553a'], ['step', '#7d3a22'], ['tri', '#e0a35a'], ['bell', '#c25a36'], ['step', '#eccb8d']];
  const CROWD = [{ hat: 'dutch', c: '#2b2430', top: 'coat', collar: '#fff' }, { hat: 'cap', c: '#1f5fa8', top: 'shirt', apron: '#fff5e4' }, { hat: 'bonnet', hatc: '#fff', c: '#c2362b', top: 'dress', apron: '#fff' }, { hat: 'dutch', c: '#5a3a1e', top: 'coat', collar: '#fff' }, { hat: 'chaperon', hatc: '#1f5fa8', c: '#7d3a22', top: 'robe' }, { hat: 'bonnet', hatc: '#fff', c: '#2f6f6a', top: 'dress' }, { hat: 'beret', c: '#2f6f6a', top: 'coat' }, { hat: 'dutch', c: '#1f5fa8', top: 'coat', collar: '#fff' }];
  const vocMark = (c) => { c.lineWidth = 3.4; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(-11, -12); c.lineTo(0, 12); c.lineTo(11, -12); c.stroke(); c.lineWidth = 2.4; c.beginPath(); c.arc(-8, 3, 5, 0, TAU); c.stroke(); c.beginPath(); c.arc(9, 3, 5, 0.9, TAU - 0.9); c.stroke(); };
  let hop;

  CAP.scene({
    id: 'company', title: '公司', pal,
    alt: '1602 年荷兰东印度公司向所有人发售股份，风险被切碎，股份可以在交易所转手，也带来垄断暴力和泡沫',
    beats: [
      { d: 8.5, year: 1599, cam: [800, 460, 1.04], m: [840, 960], text: '去东印度跑一趟要一两年。船回来，发大财；船沉了，全家破产。这生意像拿命掷硬币。' },
      { d: 8, year: 1602, cam: [800, 490, 1.06], m: [960, 900], text: '1602 年，荷兰人想出一个办法：大伙凑钱，合开一家公司，叫东印度公司，缩写 VOC。' },
      { d: 9, year: 1602, cam: [1080, 560, 1.42], m: [1090, 760, 560], text: '商人来了，木匠来了，连女仆尼尔特根也投了 100 荷兰盾。前后凑了大约 640 万盾。' },
      { d: 10, year: 1603, cam: [800, 450, 1], m: [800, 1240], text: '风险就这样切碎了。钱分在许多条船上，沉一条，每个人只疼一点点。' },
      { d: 9, year: 1611, cam: [800, 450, 1], m: [800, 1080], text: '想退出，也不用等船回来，把股份卖给别人就行。1611 年，阿姆斯特丹盖起了专门的交易所。' },
      { d: 10, year: 1621, cam: [800, 450, 1], m: [800, 1180], text: '公司手里还有枪。1621 年，它为了独占肉豆蔻攻打班达群岛，岛上约一万五千人，最后只剩一千左右。' },
      { d: 9, year: 1637, cam: [800, 450, 1], m: [750, 1120], text: '有了能转手的纸，也就有了泡沫。1637 年 2 月，郁金香的价钱冲上了天，又在几天里摔下来。' }
    ],
    init() { hop = track([[0, 0], [1, 1]]); },
    draw(c, s) {
      const P = pal, k = s.clock, on = (i) => s.t >= s.def.starts[i], w = s.def.beats.map((_, i) => (on(i) ? s.win(i, i, i ? 0.7 : 0.1, 0.7) : 0));
      B.sky(c, s, {});
      const sun = s.i < 3 ? 1 : 1 - s.p(3, 0, 0.6); if (sun > 0) { c.save(); c.globalAlpha = sun; rosette(c, 240, 170, 92, { n: 16, layers: 7, inner: 0.5, rot: k * 0.05, color: P.mid, lw: 1.5 }); rosette(c, 240, 170, 44, { n: 9, layers: 6, inner: 0.3, rot: -k * 0.08, color: P.mid, lw: 1.5 }); c.restore(); }
      if (w[0] > 0) {
        c.save(); c.globalAlpha = w[0]; const storm = s.p(0, 0.6, 2), sink = s.p(0, 5, 3, 'in');
        c.save(); c.globalAlpha *= storm * 0.9; c.fillStyle = '#6d5a68'; c.fillRect(0, 0, 1600, 900); waves(c, 0, 0, 1600, 600, { color: '#8d7886', gap: 12, amp: 9, len: 220, shift: k * 60 }); c.restore();
        for (let i = 0; i < 6; i++) B.cloud(c, B.drift(i * 320, k, 26), 100 + (i % 3) * 52, 1.7, { fill: mix(P.lite, '#4c3d4b', storm), ink: P.ink });
        const fl = Math.max(0, Math.sin(k * 2.3) * Math.sin(k * 7.1) - 0.72) * 3.4 * storm; if (fl > 0) { c.fillStyle = `rgba(255,250,220,${Math.min(0.5, fl * 0.5)})`; c.fillRect(0, 0, 1600, 900); c.lineWidth = 7; c.strokeStyle = '#fff6c8'; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(1120, 180); c.lineTo(1080, 300); c.lineTo(1130, 296); c.lineTo(1070, 440); c.stroke(); }
        sea(c, k, 560, '#7c93a8', '#50708c', 22, 60); const sw = Math.sin(k * 1.5);
        A.ship(c, 930 + Math.sin(k * 0.7) * 20, 640 + sw * 22 + sink * 250, 1.9, { t: k, roll: Math.sin(k * 1.5 + 1) * 11 * storm + sink * 34, still: true, sail: '#fff5e4', trim: P.acc, flag: P.acc2 });
        sea(c, k + 5, 690, '#5b7f9f', '#365a7a', 24, -80); sea(c, k + 9, 800, '#3f6587', '#294a68', 18, 90);
        if (storm > 0) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 110; i++) { const x = (hash(i, 1) * 1800 - k * 330 + 90000) % 1800 - 60, y = (hash(i, 2) * 900 + k * 900) % 900; c.moveTo(x, y); c.lineTo(x - 12 * storm, y + 32 * storm); } c.globalAlpha *= storm; c.stroke(); c.globalAlpha = w[0]; }
        A.poly(c, [[-20, 700], [330, 700], [346, 724], [-20, 724]], '#a5713d', 3); for (const x of [40, 170, 300]) A.box(c, x, 724, 20, 190, '#7d5230', 3); A.person(c, 210, 702, { h: 190, hat: 'dutch', c: '#2b2430', top: 'coat', collar: '#fff', armF: [138 + Math.sin(k * 9) * 3, 34], armB: [130, 40], lean: 4 + sink * 10 });
        const q = s.p(0, 2.2, 0.7, 'back') * (1 - s.p(0, 7.9, 0.4)); if (q > 0) { c.save(); c.translate(s.fit(230, 540) + 270, 250); c.scale(q, q); const f = k * 5 * (1 - s.p(0, 5, 1.4, 'out')); A.coin(c, 0, 0, 74, { type: 'real', back: 'blank', flip: sink > 0 ? 0 : f }); tag(c, '回来：发财', -150, 4, { size: 27, bg: P.acc, color: P.lite, a: 1 - sink * 0.7 }); tag(c, '沉了：破产', 152, 4, { size: 27, bg: P.acc2, color: P.lite }); c.restore(); }
        c.restore();
      }
      const wa = Math.max(w[1], w[2]);
      if (wa > 0) {
        c.save(); c.globalAlpha = wa; B.cloud(c, B.drift(500, k, 7), 130, 1); B.cloud(c, B.drift(1300, k, 5), 210, 0.8);
        for (let i = 0; i < 13; i++) { const [g, col] = HOUSE[i % 9], h = 214 + hash(i, 4) * 96; A.townhouse(c, 60 + i * 126, 640, 122, h, { gable: g, c: col, rows: 3, cols: 3, gh: 70 }); }
        c.fillStyle = '#d9b27c'; c.fillRect(0, 640, 1600, 280); c.fillStyle = hatch(c, P.deep, 17, 1.2, 0); c.fillRect(0, 640, 1600, 280); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 640); c.lineTo(1600, 640); c.stroke();
        /* 认购处 */
        A.box(c, 1130, 344, 330, 62, P.acc); text(c, 'VOC 认购处', 1295, 377, { size: 38, font: 'song', weight: 900, color: P.lite });
        A.box(c, 1160, 706, 270, 18, '#a5713d', 3); A.box(c, 1180, 724, 18, 90, '#7d5230', 2.6); A.box(c, 1392, 724, 18, 90, '#7d5230', 2.6);
        A.person(c, 1372, 812, { h: 196, dir: -1, hat: 'dutch', c: '#2b2430', top: 'coat', collar: '#fff', armF: [66 + Math.sin(k * 8) * 4, 26], hold: A.hold.quill() });
        A.ledger(c, 1286, 686, 118, 50, { lines: false, cover: P.acc2 });
        const step = Math.floor(k / 1.6), f = ease.io(clamp(((k / 1.6) % 1) * 2.2)), maid = on(2);
        for (let i = 0; i < 8; i++) { const j = i + step, x = 1060 - (i + 1 - f) * 128 + 60, moving = f < 1 && f > 0; if (maid && i === 0) continue; A.person(c, x - (maid ? 40 : 0), 812 + (j % 2) * 6, { h: 172 + (j % 3) * 9, ...CROWD[j % 8], walk: moving && !maid ? B.step(k, j, 8) : null, armF: [46, 20], hold: A.hold.bag(P.acc2) }); }
        if (maid) { const e = s.p(2, 0, 1.2); A.person(c, lerp(900, 1092, e), 812, { h: 184, hat: 'bonnet', hatc: '#fff', c: '#2f6f6a', top: 'dress', apron: '#fff', walk: e < 1 ? B.step(k, 0, 7) : null, armF: [e < 1 ? 40 : 76, 10], hold: e < 1 ? A.hold.bag(P.mid) : undefined }); const n = 7 * s.p(2, 1.4, 1.6, 'lin'); A.stack(c, 1200, 706, n, { r: 17 }); tag(c, '女仆 尼尔特根：100 盾', 1010, 552, { size: 25, a: s.p(2, 1.4, 0.5), bg: '#2f6f6a', color: P.lite });
          const v = 6424588 * s.p(2, 3, 4.2, 'out'); if (v > 1) { c.save(); c.globalAlpha *= s.p(2, 2.8, 0.5); A.box(c, 806, 400, 292, 92, P.lite, 3); text(c, '认购总额（荷兰盾）', 952, 422, { size: 19, min: 9 }); text(c, fmt(v), 952, 462, { size: 46, font: 'num', color: P.acc2 }); c.restore(); } }
        c.restore();
      }
      if (w[3] > 0) {
        c.save(); c.globalAlpha = w[3]; c.fillStyle = '#8fb0c4'; c.fillRect(0, 0, 1600, 560); waves(c, 0, 0, 1600, 560, { color: '#6f98b4', gap: 14, amp: 6, len: 120, shift: k * 16 }); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 560); c.lineTo(1600, 560); c.stroke();
        const split = s.p(3, 0.8, 1.6), lost = 6, hit = s.p(3, 4, 1.6, 'in'), home = s.p(3, 6, 1.8);
        for (let i = 0; i < 12; i++) { const gx = 250 + (i % 6) * 214, gy = 214 + Math.floor(i / 6) * 206, x = lerp(800, gx, split), y = lerp(420, gy, split), z = lerp(2, 0.72, split); if (i && split < 0.05) continue; if (i === lost) { if (hit < 1) A.ship(c, x, y, z, { t: k, roll: hit * 50, sink: hit * 60, a: 1 - hit, mark: vocMark, markc: P.acc2, sail: P.lite, trim: P.acc }); if (hit > 0.5) { c.lineWidth = 12; c.strokeStyle = P.acc2; c.lineCap = 'round'; const q = (hit - 0.5) * 2, d = 34 * q; c.beginPath(); c.moveTo(x - d, y - 40 - d); c.lineTo(x + d, y - 40 + d); c.moveTo(x + d, y - 40 - d); c.lineTo(x - d, y - 40 + d); c.stroke(); } } else { A.ship(c, x, y, z, { t: k + i, mark: vocMark, markc: P.acc2, sail: P.lite, trim: P.acc }); if (home > 0) A.stack(c, x + 72, y + 10, 4 * home, { r: 15, gold: true, seed: i }); } }
        for (let i = 0; i < 8; i++) { const x = 156 + i * 184, q = s.p(3, 1.6 + i * 0.1, 0.5, 'back'); A.person(c, x - 34, 838, { h: 170, ...CROWD[i], armF: [88, 6] }); if (q > 0) { c.save(); c.translate(x + 48, 716); c.scale(q, q); for (let j = 0; j < 12; j++) { const a0 = (j / 12) * TAU - Math.PI / 2, a1 = a0 + TAU / 12, bad = j === 2 && hit > 0.6; c.beginPath(); c.moveTo(bad ? Math.cos(a0 + 0.26) * 9 : 0, bad ? Math.sin(a0 + 0.26) * 9 : 0); c.arc(bad ? Math.cos(a0 + 0.26) * 9 : 0, bad ? Math.sin(a0 + 0.26) * 9 : 0, 48, a0, a1); c.closePath(); c.fillStyle = bad ? P.acc2 : home > 0 ? mix('#f3f5f4', '#ffd964', home) : '#f3f5f4'; c.fill(); c.lineWidth = 2; c.strokeStyle = P.ink; c.stroke(); } c.restore(); } }
        tag(c, '每人都持有十二条船的一小份', 800, 606, { size: 28, a: s.p(3, 2.6, 0.6) }); c.restore();
      }
      if (w[4] > 0) {
        c.save(); c.globalAlpha = w[4]; const wall = '#d9905a'; A.box(c, -20, 200, 1640, 460, wall); c.fillStyle = hatch(c, P.deep, 13, 1.1, 0); c.fillRect(-20, 200, 1640, 460);
        A.box(c, 724, 60, 152, 150, wall); A.poly(c, [[714, 62], [800, -6], [886, 62]], P.acc, 3); c.beginPath(); c.arc(800, 128, 42, 0, TAU); c.fillStyle = P.lite; c.fill(); c.lineWidth = 3.4; c.strokeStyle = P.ink; c.stroke(); c.lineWidth = 4.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(800, 128); c.lineTo(800 + Math.cos(k * 0.4) * 20, 128 + Math.sin(k * 0.4) * 20); c.moveTo(800, 128); c.lineTo(800 + Math.cos(k * 2) * 31, 128 + Math.sin(k * 2) * 31); c.stroke();
        for (let i = 0; i < 9; i++) { const x = 20 + i * 180; const p = new Path2D(`M${x},660 L${x},430 Q${x},348 ${x + 64},340 Q${x + 128},348 ${x + 128},430 L${x + 128},660 Z`); shape(c, p, { fill: '#6d3417', stroke: P.ink, lw: 3 }); for (const xx of [x + 12, x + 76]) { A.box(c, xx, 240, 40, 62, P.lite, 2.6); c.beginPath(); c.moveTo(xx + 20, 240); c.lineTo(xx + 20, 302); c.moveTo(xx, 271); c.lineTo(xx + 40, 271); c.lineWidth = 1.6; c.stroke(); } A.box(c, x - 34, 404, 26, 256, P.lite, 2.6); }
        c.fillStyle = '#e8c48c'; c.fillRect(0, 660, 1600, 250); c.fillStyle = hatch(c, P.deep, 26, 1.2, 0); c.fillRect(0, 660, 1600, 250); c.beginPath(); c.moveTo(0, 660); c.lineTo(1600, 660); c.lineWidth = 3; c.stroke();
        const pos = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) pos.push([90 + i * 178 + r * 80, 748 + r * 96, (i + r) % 2 ? -1 : 1, i + r * 9]); pos.forEach(([x, y, d, i]) => A.person(c, x, y, { h: 158 + (i % 3) * 9 + (y > 800 ? 18 : 0), dir: d, ...CROWD[(i * 5) % 8], armF: [98 + Math.sin(k * 4 + i * 2) * 26, 8], armB: [i % 3 ? 20 : 130, 14] }));
        for (let i = 0; i < 9; i++) { const cyc = k / 1.5 + i * 0.37, n = Math.floor(cyc), u = cyc - n, a = pos[Math.floor(hash(n, i) * 18)], b = pos[Math.floor(hash(n + 1, i) * 18)], x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - 130 - Math.sin(u * Math.PI) * 170; A.paper(c, x, y, 54, 40, { rot: Math.sin(u * 8 + i) * 0.4, lines: 2, ltop: 0.55, llw: 1.2, shadow: false, lw: 1.6, title: 'VOC', ts: 14, raw: true, ty: 0.27, tf: 'num' }); }
        c.restore();
      }
      if (w[5] > 0) {
        c.save(); c.globalAlpha = w[5]; c.fillStyle = '#33211a'; c.fillRect(0, 0, 1600, 900); waves(c, 0, 0, 1600, 900, { color: '#4b3226', gap: 14, amp: 5, len: 130, shift: k * 8 }); const lite = '#f3dcb8', sv = CAP.pal; CAP.pal = { ...P, ink: lite, paper: '#33211a' };
        const isl = new Path2D('M170,660 Q300,560 480,566 Q640,470 860,520 Q1060,480 1210,566 Q1370,580 1440,660 Q1100,716 800,712 Q420,716 170,660 Z'); shape(c, isl, { fill: '#5d6b3a', hatch: '#7f8f50', gap: 8, angle: -20, stroke: lite, lw: 2.6 });
        for (let i = 0; i < 11; i++) A.tree(c, 300 + i * 104, 590 - Math.sin(i * 0.95) * 30, 1.1, { t: k, kind: i % 3 === 0 ? 'palm' : 'round', c: '#7f8f50', fruit: '#e6a14a' });
        const sh = s.p(5, 1, 2.4, 'out'); for (let i = 0; i < 3; i++) A.ship(c, lerp(1760, 1290 - i * 170 + i * 20, sh) + 60, 330 - i * 26, 0.8 - i * 0.08, { t: k + i, dir: -1, hull: '#5a3a22', sail: '#d9c7a4', mark: vocMark, markc: P.acc2, trim: P.acc2, flag: P.acc2 });
        const q = s.p(5, 3.4, 3.6, 'lin'), left = 15 - Math.round(14 * q); for (let i = 0; i < 15; i++) { const g = clamp(q * 14 - i); A.icon(c, 240 + i * 80, 800, 104, i >= 14 ? P.lite : mix('#fff5e4', '#7d5a48', g), i >= 14 ? 1 : lerp(1, 0.16, g)); }
        const tx = s.fit(240, 500, 44); text(c, '班达群岛', tx, 134, { align: 'left', size: 44, font: 'song', weight: 900, color: lite }); text(c, `约 ${fmt(left * 1000)} 人`, tx, 206, { align: 'left', size: 54, font: 'song', weight: 900, color: q > 0.05 ? '#ef7a55' : lite }); text(c, '每个图形代表 1,000 人', tx, 846, { align: 'left', size: 21, color: '#c9ab86' }); CAP.pal = sv; c.restore();
      }
      if (w[6] > 0) {
        c.save(); c.globalAlpha = w[6]; c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(210, 130); c.lineTo(210, 760); c.lineTo(1460, 760); c.stroke(); text(c, '价钱', s.fit(164, 80) + 40, 104, { size: 28, font: 'song', weight: 900 }); ['1636 年 11 月', '12 月', '1637 年 1 月', '2 月', '3 月'].forEach((t, i) => text(c, t, i ? 290 + i * 270 : s.fit(195, 190) + 95, 796, { size: 24 }));
        c.strokeStyle = alpha(P.ink, 0.16); c.lineWidth = 1.4; c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(210, 760 - i * 104); c.lineTo(1460, 760 - i * 104); } c.stroke();
        const crv = track([[230, 742], [420, 730], [600, 690], [780, 580], [930, 390], [1040, 226], [1090, 204], [1130, 420], [1190, 640], [1300, 712], [1440, 726]]), up = s.p(6, 0.6, 4.6, 'in'), dn = s.p(6, 5.4, 0.9, 'in'), pk = 0.602, u = dn > 0 ? lerp(pk, 1, dn) : pk * up; B.route(c, crv, u, { color: '#3f7a3a', w: 11 }); const z = crv.at(Math.min(u, pk)), wilt = dn, tip = crv.at(u);
        const L = new Path2D('M0,0 C-60,-30 -100,-110 -84,-170 C-50,-150 -20,-90 0,0 Z'); if (up > 0.4) { const m = crv.at(pk * 0.62); c.save(); c.translate(m.x, m.y); c.rotate(0.5); c.scale(up, up); shape(c, L, { fill: '#6a9a4c', hatch: '#3f7a3a', gap: 6, stroke: P.ink, lw: 2.6 }); c.restore(); }
        c.save(); c.translate(z.x, z.y); c.rotate(lerp(0, 1.5, wilt)); c.scale(0.5 + up * 0.8, 0.5 + up * 0.8); for (const [r, col, sx] of [[-0.42, '#d9443a', 1], [0.42, '#d9443a', -1], [0, '#ee6a4c', 1]]) { c.save(); c.rotate(r); const pt = new Path2D('M0,6 C-46,-8 -44,-78 0,-112 C44,-78 46,-8 0,6 Z'); shape(c, pt, { fill: col, stroke: P.ink, lw: 2.6 }); c.strokeStyle = '#fff5e4'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(-12, -50, 0, -98); c.moveTo(-9, -8); c.quadraticCurveTo(-26, -46, -14, -78); c.moveTo(9, -8); c.quadraticCurveTo(26, -46, 14, -78); c.stroke(); c.restore(); } c.restore();
        if (dn > 0) for (let i = 0; i < 9; i++) { const a = s.since(6, 5.5 + i * 0.13); if (a < 0) continue; const x = 1080 + Math.sin(a * 2 + i) * 60 + (i - 4) * 38, y = Math.min(752, 230 + a * a * 120 + a * 60); c.save(); c.translate(x, y); c.rotate(a * 2 + i); c.beginPath(); c.ellipse(0, 0, 25, 13, 0, 0, TAU); c.fillStyle = i % 2 ? '#d9443a' : '#ee6a4c'; c.fill(); c.lineWidth = 2; c.strokeStyle = P.ink; c.stroke(); c.restore(); }
        for (let i = 0; i < 5; i++) A.person(c, 812 + i * 66, 758, { h: 150 + (i % 2) * 12, dir: 1, ...CROWD[(i * 3 + 1) % 8], armF: [dn > 0.5 ? 30 : 128 + Math.sin(k * 6 + i) * 10, dn > 0.5 ? 60 : 6], armB: [dn > 0.5 ? 20 : 120, 10], lean: dn > 0.5 ? 12 : 4 });
        c.restore();
      }
    }
  });
})();
