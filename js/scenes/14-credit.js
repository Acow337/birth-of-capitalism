/* 第十四幕 信用：借明天的钱，造今天的厂 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease, fmt, fract }, ink: { shape, hatch, text, tag, roundRect, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#eedaef', tint: '#ddbbe0', mid: '#b06cb5', deep: '#74337f', ink: '#32103c', acc: '#1d8f7a', acc2: '#e5872a', lite: '#fff9ff', gold: '#f0b93a' };
  const WOOD = '#a5673f';
  /* 存款一圈圈转：每家银行收到上一家借出去的钱 */
  const DEP = []; for (let i = 0, v = 100; i < 40; i++, v *= 0.9) DEP.push(v);
  const FALL = [[150, 250], [410, 330], [670, 410], [930, 490], [1190, 570], [1430, 650]];

  function teller(c, x, y, k, sign, shut) {
    const P = CAP.pal; A.bank(c, x, y, k, { sign, shut });
  }

  CAP.scene({
    id: 'credit', title: '信用', pal,
    alt: '银行留一成、借九成，存款越转越多；现代银行在批贷款时敲出存款；所有人同时取钱时，银行关上了门',
    beats: [
      { d: 11, year: null, cam: [800, 460, 1.03], m: [800, 1120], text: '有人存进来 100 块。银行不会让它躺着睡觉：留下 10 块备着，剩下 90 块，借给想买烤炉的面包师。' },
      { d: 13, year: null, cam: [800, 450, 1], m: [420, 800, 450, 1180], text: '面包师把 90 块花掉，收钱的人又存进另一家银行；再留一成，再借出去。一圈圈转下来，账上的存款快到一千块。' },
      { d: 12.5, year: 2014, cam: [800, 450, 1], m: [800, 1080], text: '课本是这么讲的，如今的银行更干脆：批下一笔贷款，就在你账户里敲出同样大的一个数。英格兰银行自己写过，多数的钱就是这么来的。' },
      { d: 11.5, year: null, cam: [800, 460, 1.02], m: [470, 860, 460, 1130], text: '信用像座桥，把明天的钱搬到今天。厂子先盖起来，往后做出的东西再一点点还账。' },
      { d: 12, year: null, cam: [800, 460, 1.03], m: [1080, 900, 460, 640], text: '可这座桥是拿信任搭的。哪天大家一起跑来取钱，柜子里根本没有那么多我。' }
    ],
    draw(c, s) {
      const P = CAP.pal, k = s.clock, on = (i) => s.t >= s.def.starts[i], w = s.def.beats.map((_, i) => (on(i) ? s.win(i, i, i ? 0.7 : 0.1, 0.7) : 0));
      B.sky(c, s, { gap: 13, speed: 5 });
      const floor = (y, col = '#cf9fd2') => { c.fillStyle = col; c.fillRect(0, y, 1600, 910 - y); c.fillStyle = hatch(c, P.deep, 18, 1.4, 0); c.fillRect(0, y, 1600, 910 - y); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, y); c.lineTo(1600, y); c.stroke(); };

      /* 0 银行剖面 */
      if (w[0] > 0) {
        c.save(); c.globalAlpha = w[0]; const t = s.since(0); floor(790); A.poly(c, [[390, 210], [800, 70], [1210, 210]], P.lite, 4.4); text(c, '银 行', 800, 164, { size: 54, font: 'song', weight: 900 }); A.box(c, 390, 208, 820, 34, P.lite, 4); A.box(c, 420, 242, 760, 548, '#f7e6f5', 4); c.fillStyle = hatch(c, '#e3c3e4', 14, 1.2, 0); c.fillRect(422, 244, 756, 544); for (const x of [432, 1124]) { A.box(c, x, 242, 44, 548, P.lite, 3.6); A.shade(c, x, 242, 18, 548, 0.3, 6, 90); }
        /* 金库：十块留着 */
        A.box(c, 560, 300, 480, 270, '#8d99a8', 4); A.box(c, 584, 324, 432, 222, '#33243a', 4); c.lineWidth = 2; c.strokeStyle = '#8d99a8'; c.beginPath(); c.moveTo(728, 324); c.lineTo(728, 546); c.stroke(); text(c, '留下', 656, 354, { size: 28, color: P.lite, weight: 700 }); text(c, '借出', 872, 354, { size: 28, color: P.lite, weight: 700 });
        const N = 100; for (let i = 0; i < N; i++) { const keep = i < 10, t0 = 1.2 + i * 0.018, u = ease.io(clamp((t - t0) / 1.1)), vx = keep ? 612 + (i % 5) * 22 : 746 + ((i - 10) % 13) * 21, vy = keep ? 522 - Math.floor(i / 5) * 24 : 530 - Math.floor((i - 10) / 13) * 21; let x = lerp(330 + (i % 5) * 9, vx, u), y = lerp(610 - Math.floor(i / 5) * 4, vy, u) - Math.sin(u * Math.PI) * 80; if (!keep) { const v = ease.io(clamp((t - 5 - (i - 10) * 0.018) / 1.2)); x = lerp(x, 1306 + ((i - 10) % 6) * 13, v); y = lerp(y, 640 - Math.floor((i - 10) / 6) * 5, v) - Math.sin(v * Math.PI) * 120; if (v >= 1 && t > 8.6) continue; } A.coin(c, x, y, 10, { type: 'none', simple: true }); }
        tag(c, '10', 656, 616, { size: 40, bg: P.deep, a: s.p(0, 3.4, 0.5) }); tag(c, '90', 872, 616, { size: 40, bg: P.acc2, a: s.p(0, 3.4, 0.5), color: P.ink });
        A.person(c, 262, 836, { h: 270, hat: 'bonnet', hatc: P.lite, top: 'dress', c: P.acc, armF: [t < 2.6 ? 74 : 30, 16] }); if (t < 2.4) A.good(c, 'cloth', 318, 640, 0.01); A.box(c, 420, 640, 92, 14, WOOD, 3); A.person(c, 772, 792, { h: 210, dir: -1, hat: 'short', hatc: '#4a2a1a', c: P.deep, top: 'suit', collar: P.lite, armF: [70 + Math.sin(k * 5) * 10, 16] }); A.box(c, 632, 690, 84, 100, WOOD, 3.4);
        const bk = s.p(0, 4.4, 1.2, 'out'), done = t > 8.4; if (bk > 0) { A.person(c, lerp(1700, 1420, bk), 838, { h: 268, dir: -1, hat: 'cap', hatc: P.lite, c: P.acc2, top: 'shirt', apron: P.lite, walk: bk < 1 ? k * 8 : null, armF: done ? [120, 12] : [70, 14] }); if (done) { const q = s.p(0, 8.5, 0.6, 'back'); c.save(); c.translate(1290, 838); c.scale(q, q); const o = new Path2D('M-86,0 L-86,-96 Q-86,-164 0,-164 Q86,-164 86,-96 L86,0 Z'); shape(c, o, { fill: '#c8693f', hatch: P.ink, gap: 10, hw: 1.2, angle: 0, stroke: P.ink, lw: 4 }); c.beginPath(); c.moveTo(-46, 0); c.lineTo(-46, -54); c.quadraticCurveTo(-46, -96, 0, -96); c.quadraticCurveTo(46, -96, 46, -54); c.lineTo(46, 0); c.closePath(); c.fillStyle = '#2a1020'; c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { const f = Math.sin(k * 9 + i * 2) * 8; A.poly(c, [[-38 + i * 19, 0], [-28 + i * 19, -36 - f], [-18 + i * 19, 0]], i % 2 ? P.gold : P.acc2, 2); } A.good(c, 'bread', 0, -44, 0.9); c.restore(); } } c.restore();
      }

      /* 1 一圈圈往下转 */
      if (w[1] > 0) {
        c.save(); c.globalAlpha = w[1]; const t = s.since(1), rounds = clamp((t - 1) / 9.8) * 40, n = Math.floor(rounds); let sum = 0; for (let i = 0; i <= Math.min(39, n); i++) sum += DEP[i] * (i === n ? clamp(rounds - n) * 1 : 1); if (rounds >= 40) sum = 1000;
        const st = new Path2D('M-20,920 L-20,300 L280,300 L280,380 L540,380 L540,460 L800,460 L800,540 L1060,540 L1060,620 L1320,620 L1320,700 L1620,700 L1620,920 Z'); shape(c, st, { fill: '#cf9fd2', hatch: P.deep, gap: 14, hw: 1.3, angle: 20, stroke: P.ink, lw: 4 });
        FALL.forEach(([x, y], i) => { const q = s.p(1, 0.2 + i * 0.75, 0.6, 'back'); if (q <= 0) return; const v = DEP[i]; c.save(); c.translate(x, y + 50); c.scale(q, q); teller(c, 0, 0, 0.84, i < 5 ? '银行' : '……'); c.restore(); const cn = Math.round(v / 10), sh = s.p(1, 0.7 + i * 0.75, 0.5); if (sh > 0 && i < 5) { text(c, v < 100 && v % 1 ? v.toFixed(1) : String(Math.round(v)), x, y + 112, { size: 44, font: 'num', color: P.deep, halo: '#cf9fd2', a: sh }); } if (i < 5) { const a = [x + 74, y + 24], b = [FALL[i + 1][0] - 74, FALL[i + 1][1] + 14], tr = track([a, [lerp(a[0], b[0], 0.5), a[1] - 46], b]), p = s.p(1, 0.9 + i * 0.75, 0.6); if (p > 0) { B.route(c, tr, p, { w: 7, color: P.acc2, under: P.ink }); B.flow(c, tr, { n: 3, t: k, speed: 0.5, to: p, draw: (z, X, Y) => A.coin(z, X, Y - 12, 15, { type: 'none', simple: true }) }); } } void cn; });
        A.box(c, 1010, 110, 500, 260, P.lite, 4); text(c, '账上的存款，加起来', 1260, 158, { size: 32, font: 'song', weight: 900 }); text(c, fmt(Math.round(sum)), 1260, 236, { size: 98, font: 'num', color: P.acc }); c.fillStyle = P.tint; c.fillRect(1050, 322, 420, 22); c.fillStyle = P.acc; c.fillRect(1050, 322, 420 * sum / 1000, 22); c.fillStyle = P.acc2; c.fillRect(1050, 322, 42, 22); c.lineWidth = 3; c.strokeStyle = P.ink; c.strokeRect(1050, 322, 420, 22); text(c, `第 ${Math.min(40, n + 1)} 圈`, 1460, 302, { size: 22, align: 'right' }); text(c, '最初只有 100', 1050, 302, { size: 22, align: 'left', color: '#a85a10', weight: 700 }); c.restore();
      }

      /* 2 敲出来的钱 */
      if (w[2] > 0) {
        c.save(); c.globalAlpha = w[2]; const t = s.since(2), p = s.p(2, 2.2, 2.6, 'lin'), amt = '200,000'; floor(790); A.box(c, 420, 120, 760, 460, '#3a2440', 5); A.box(c, 444, 144, 712, 412, '#f7f0fb', 3); A.poly(c, [[740, 580], [860, 580], [900, 680], [700, 680]], '#8d99a8', 4); A.box(c, 150, 680, 1300, 24, WOOD, 4); for (const x of [190, 1390]) A.box(c, x, 704, 26, 140, WOOD, 3.6);
        text(c, '你的房贷申请', 800, 190, { size: 36, font: 'song', weight: 900 }); c.lineWidth = 3; c.strokeStyle = P.mid; c.beginPath(); c.moveTo(800, 236); c.lineTo(800, 530); c.moveTo(470, 232); c.lineTo(1130, 232); c.stroke(); const typed = amt.slice(0, Math.ceil(amt.length * p)); text(c, '你欠银行', 632, 282, { size: 30, weight: 700, color: '#a85a12' }); text(c, '你的存款', 968, 282, { size: 30, weight: 700, color: P.acc }); if (p > 0) { text(c, typed, 632, 364, { size: 64, font: 'num', color: '#a85a10' }); text(c, typed, 968, 364, { size: 64, font: 'num', color: P.acc }); } if (p < 1 && Math.sin(k * 9) > 0) for (const x of [632, 968]) { c.fillStyle = P.ink; c.fillRect(x + typed.length * 15 + 8, 338, 5, 52); }
        const ok = s.p(2, 5.2, 0.35, 'lin'); if (ok > 0) { c.save(); c.translate(800, 464); c.rotate(-0.09); const z = lerp(2.2, 1, ease.out(ok)); c.scale(z, z); c.globalAlpha *= ok; c.lineWidth = 7; c.strokeStyle = P.acc; c.beginPath(); roundRect(c, -150, -44, 300, 88, 12); c.stroke(); text(c, '贷款批准', 0, 2, { size: 52, font: 'song', weight: 900, color: P.acc }); c.restore(); }
        A.box(c, 640, 640, 320, 42, '#d9cfe2', 4); for (let i = 0; i < 26; i++) { const dn = Math.floor(k * 9) % 26 === i && p > 0 && p < 1; c.fillStyle = dn ? P.acc2 : P.lite; c.fillRect(652 + (i % 13) * 23.4, 648 + Math.floor(i / 13) * 15 + (dn ? 2 : 0), 19, 11); }
        A.person(c, 560, 850, { h: 330, hat: 'short', hatc: '#4a2a1a', c: P.deep, top: 'suit', collar: P.lite, lean: 6, armF: [78 + (p > 0 && p < 1 ? Math.sin(k * 22) * 6 : 0), 12], armB: [70 + (p > 0 && p < 1 ? Math.cos(k * 20) * 6 : 0), 16] }); A.person(c, 1300, 850, { h: 320, dir: -1, hat: 'long', hatc: '#7a3a2a', c: P.acc, top: 'dress', armF: ok > 0 ? [148 + Math.sin(k * 7) * 10, 10] : [54, 60], armB: ok > 0 ? [-130, -14] : [16, 20] });
        /* 我碎成数字 */
        const d = s.p(2, 6, 2.6); c.save(); c.translate(262, 330); rosette(c, 0, 0, 128, { n: 20, layers: 5, inner: 0.8, color: P.mid, rot: k * 0.06, lw: 1.5 }); if (d < 1) { c.save(); c.globalAlpha *= 1 - d; A.coin(c, 0, 0, 92, { type: 'pound', shine: B.shine(k) }); c.restore(); } if (d > 0) for (let i = 0; i < 44; i++) { const a = hash(i, 1) * TAU, r = Math.sqrt(hash(i, 2)) * 84, u = clamp(d * 1.6 - hash(i, 3) * 0.6); c.save(); c.globalAlpha *= u; text(c, String(Math.floor(hash(i, Math.floor(k * 3 + i)) * 10)), Math.cos(a) * r, Math.sin(a) * r, { size: 25, font: 'num', color: i % 3 ? P.deep : P.acc, raw: true }); c.restore(); } c.restore(); if (d > 0.5) tag(c, '我，一串数字', 262, 492, { size: 27, bg: P.deep, a: (d - 0.5) * 2 }); c.restore();
      }

      /* 3 明天与今天之间的桥 */
      const bridge = (gone) => {
        const x0 = 520, x1 = 1080, y = 566; const sag = (u) => y - Math.sin(u * Math.PI) * 74; c.lineWidth = 9; c.strokeStyle = P.ink; for (const e of [-1, 1]) A.poly(c, [[e < 0 ? x0 - 30 : x1 - 12, 390], [e < 0 ? x0 + 12 : x1 + 30, 390], [e < 0 ? x0 + 12 : x1 + 30, 640], [e < 0 ? x0 - 30 : x1 - 12, 640]], WOOD, 4); c.lineWidth = 6; c.beginPath(); c.moveTo(x0 - 10, 400); c.quadraticCurveTo(800, 590, x1 + 10, 400); c.stroke(); for (let i = 0; i < 24; i++) { const u = (i + 0.5) / 24, x = lerp(x0, x1, u), f = clamp(gone * 2.6 - Math.abs(u - 0.5) * 3.2 - hash(i, 2) * 0.4), yy = sag(u) + f * f * 620; if (f <= 0) { const cy = 400 + (590 - 400) * 2 * u * (1 - u); c.lineWidth = 2.2; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(x, cy); c.lineTo(x, yy); c.stroke(); } c.save(); c.translate(x, yy); c.rotate(Math.cos(u * Math.PI) * -0.36 + f * (hash(i, 5) - 0.5) * 9); A.box(c, -12.5, -7, 25, 15, i % 2 ? '#b87a4c' : WOOD, 2.6); c.restore(); } return sag;
      };
      const wb = Math.max(w[3], 0);
      if (wb > 0) {
        c.save(); c.globalAlpha = wb; const t = s.since(3); c.fillStyle = '#c9a3e0'; c.fillRect(0, 700, 1600, 210); waves(c, 0, 700, 1600, 200, { color: P.mid, gap: 14, amp: 6, len: 120, shift: k * 26 }); A.poly(c, [[-20, 566], [532, 566], [500, 640], [470, 920], [-20, 920]], '#cf9fd2', 4); A.shade(c, -20, 568, 520, 350, 0.24, 13, 20); A.poly(c, [[1068, 566], [1620, 566], [1620, 920], [1130, 920], [1100, 640]], '#f3d9a8', 4); A.shade(c, 1130, 568, 490, 350, 0.2, 13, -20);
        const sag = bridge(0); tag(c, '今天', 190, 506 - 330, { size: 40, bg: P.deep }); tag(c, '明天', 1340, 176, { size: 40, bg: P.acc2, color: P.ink }); rosette(c, 1340, 330, 74, { n: 16, layers: 7, inner: 0.5, color: P.acc2, rot: k * 0.05, lw: 1.6 });
        const b = s.p(3, 2.2, 4.2, 'lin'); c.save(); c.beginPath(); c.rect(0, 566 - 330 * b, 520, 330 * b + 2); c.clip(); A.factory(c, 260, 566, 1.34, { t: k, floors: 3, cols: 5, c: '#8f5f9e', roof: P.ink, chim: P.deep, smoke: P.mid, litc: P.gold, amt: b >= 1 ? 1 : 0 }); c.restore(); if (b < 1) { const y = 566 - 330 * b; c.lineWidth = 4; c.strokeStyle = WOOD; c.beginPath(); for (const x of [110, 200, 300, 390, 470]) { c.moveTo(x, 566); c.lineTo(x, 250); } for (let i = 0; i < 5; i++) { c.moveTo(100, 540 - i * 66); c.lineTo(480, 540 - i * 66); } c.stroke(); for (let i = 0; i < 3; i++) A.person(c, 150 + i * 120, Math.max(280, y + 4), { h: 88, dir: i % 2 ? -1 : 1, hat: 'cap', c: [P.acc, P.acc2, P.deep][i], top: 'shirt', armF: [80 + Math.sin(k * 8 + i) * 34, 12], hold: A.hold.hammer(1.2) }); }
        for (let i = 0; i < 7; i++) { const u = fract(i / 7 - k * 0.11), x = lerp(520, 1080, u), a = clamp(u * 8) * clamp((1 - u) * 8); if (t > 6.6 && i % 2) { const v = fract(i / 7 + k * 0.11), X = lerp(520, 1080, v), aa = clamp(v * 8) * clamp((1 - v) * 8); c.save(); c.globalAlpha *= aa; c.translate(X, sag(v) - 10); A.good(c, ['shirt', 'cloth', 'bale'][i % 3], 0, -24, 1.1, P.acc); c.restore(); continue; } c.save(); c.globalAlpha *= a; A.coin(c, x, sag(u) - 32, 25, { type: 'M', gold: true, rot: -k * 1.5 + i }); c.restore(); }
        for (let i = 0; i < 4; i++) A.person(c, 1190 + i * 100, 590 + (i % 2) * 12, { h: 170, dir: -1, hat: ['bun', 'cap', 'long', 'short'][i], hatc: ['#4a2a1a', P.ink, '#7a3a2a', '#2a1a1a'][i], c: [P.acc2, P.acc, P.deep, '#4f7fae'][i], top: i % 2 ? 'shirt' : 'dress', armF: [100 + Math.sin(k * 4 + i) * 16, 10], a: 0.55 }); tag(c, t < 6.6 ? '先借来用' : '再慢慢还', 800, 330, { size: 34, bg: t < 6.6 ? P.acc2 : P.acc, color: t < 6.6 ? P.ink : P.lite, a: s.p(3, 1.2, 0.5) }); c.restore();
      }

      /* 4 挤兑 */
      if (w[4] > 0) {
        c.save(); c.globalAlpha = w[4]; const t = s.since(4), dark = s.p(4, 0.5, 5); c.fillStyle = alpha('#32103c', 0.32 * dark); c.fillRect(0, 0, 1600, 900); for (let i = 0; i < 5; i++) B.cloud(c, B.drift(i * 390, k, 9), 90 + (i % 3) * 44, 1.1 + (i % 2) * 0.4, { fill: mix(P.lite, P.deep, dark * 0.75) }); floor(760, mix('#cf9fd2', '#8a5a94', dark));
        const shut = s.p(4, 7, 0.7, 'bounce'); A.bank(c, 1230, 762, 2.5, { sign: '银行' }); if (shut > 0) { A.box(c, 1230 - 62, 762 - 158, 124, 158 * shut, '#6d6a78', 4); c.lineWidth = 2.4; c.strokeStyle = P.ink; c.beginPath(); for (let i = 1; i < 10 * shut; i++) { c.moveTo(1168, 604 + i * 15.6); c.lineTo(1292, 604 + i * 15.6); } c.stroke(); if (shut > 0.95) tag(c, '今日停兑', 1230, 676, { size: 34, bg: P.acc2, color: P.ink }); }
        /* 取钱的人从街那头涌来 */
        const n = 24; for (let i = 0; i < n; i++) { const row = i % 3, tx = 1090 - Math.floor(i / 3) * 112 - row * 34, go = clamp((t - 0.2 - i * 0.2) / 2.2), x = lerp(tx - 1300, tx, ease.out(go)), run = go < 1, y = 800 + row * 26, an = shut > 0.5; A.person(c, x, y, { h: 176 + hash(i, 1) * 26, hat: ['cap', 'bonnet', 'tophat', 'bun', 'short', 'kerchief', 'long'][i % 7], hatc: [P.ink, P.lite, P.ink, '#4a2a1a', '#2a1a1a', P.acc2, '#7a3a2a'][i % 7], c: [P.acc, P.acc2, P.deep, '#4f7fae', '#b5503f', '#7a8f5a', '#8a6b9f'][i % 7], top: i % 3 === 1 ? 'dress' : i % 4 ? 'shirt' : 'coat', walk: run ? k * 13 + i : null, stride: 1.4, lean: run ? 14 : 4, armF: run ? undefined : [an ? 140 + Math.sin(k * 9 + i * 2) * 22 : 78 + Math.sin(k * 4 + i) * 14, 12], armB: run ? undefined : [an ? 120 + Math.cos(k * 8 + i) * 22 : 20, 14], hold: i % 2 ? A.hold.paper(0) : undefined }); }
        /* 柜子里 */
        const q = s.p(4, 2, 0.6, 'back'); if (q > 0) { c.save(); c.translate(s.fit(140, 580) + 290, 290); c.scale(q, q); A.box(c, -290, -150, 580, 300, P.lite, 4.4); text(c, '大家以为有的', -250, -104, { size: 28, font: 'song', weight: 900, align: 'left' }); text(c, '柜子里真有的', -250, 38, { size: 28, font: 'song', weight: 900, align: 'left' }); for (let i = 0; i < 40; i++) { c.save(); c.globalAlpha *= 0.55; c.setLineDash([4, 4]); c.beginPath(); c.arc(-238 + (i % 20) * 25, -58 + Math.floor(i / 20) * 26, 11, 0, TAU); c.lineWidth = 2; c.strokeStyle = P.deep; c.stroke(); c.restore(); } const lf = Math.max(0, 4 - Math.floor(clamp((t - 3) / 4) * 5)); for (let i = 0; i < lf; i++) A.coin(c, -238 + i * 25, 88, 11, { type: 'none', simple: true }); if (!lf) text(c, '空了', -210, 90, { size: 36, font: 'song', weight: 900, color: '#a85a12' }); c.restore(); } c.restore();
      }
    }
  });
})();
