/* 第八幕 合流：没有诞生日，只有几条河慢慢汇到一处 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, fract }, ink: { shape, hatch, text, tag, roundRect, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#dcdcf2', tint: '#bfbfe6', mid: '#8787c9', deep: '#47479a', ink: '#1b1b4b', acc: '#e2563b', acc2: '#1f9a8a', lite: '#fbfbff', gold: '#eab13c' };
  const RIV = ['#5f76c9', '#d9a23a', '#2f9fa3', '#a65aa8', '#54546f', '#d8684c'];
  const NAME = ['没有土地的工人', '能转手的资本', '连成片的市场', '受保护的产权', '蒸汽和煤', '赚钱是正经事'];
  const SX = [150, 420, 690, 930, 1190, 1450];
  let riv;
  const WORD = 'CAPITALISME';
  const THEORY = [
    ['韦伯', '信仰教人勤俭', '#c9b6e6'], ['马克思', '圈地加殖民', '#f0b7a6'], ['彭慕兰', '煤和新大陆', '#a9d8d0'],
    ['诺斯', '产权和制度', '#f0d592'], ['艾伦', '工钱贵、煤便宜', '#b3c4ee'], ['', '还缺一块？', '#ffffff']
  ];

  /* 拼图块：四边的凸凹用 1 / -1 / 0 表示 */
  function piece(w, h, [t, r, b, l]) {
    const p = new Path2D(), k = 34;
    p.moveTo(0, 0);
    if (t) { p.lineTo(w / 2 - 22, 0); p.bezierCurveTo(w / 2 - 14, -t * 6, w / 2 - k, -t * 44, w / 2, -t * 44); p.bezierCurveTo(w / 2 + k, -t * 44, w / 2 + 14, -t * 6, w / 2 + 22, 0); } p.lineTo(w, 0);
    if (r) { p.lineTo(w, h / 2 - 22); p.bezierCurveTo(w + r * 6, h / 2 - 14, w + r * 44, h / 2 - k, w + r * 44, h / 2); p.bezierCurveTo(w + r * 44, h / 2 + k, w + r * 6, h / 2 + 14, w, h / 2 + 22); } p.lineTo(w, h);
    if (b) { p.lineTo(w / 2 + 22, h); p.bezierCurveTo(w / 2 + 14, h + b * 6, w / 2 + k, h + b * 44, w / 2, h + b * 44); p.bezierCurveTo(w / 2 - k, h + b * 44, w / 2 - 14, h + b * 6, w / 2 - 22, h); } p.lineTo(0, h);
    if (l) { p.lineTo(0, h / 2 + 22); p.bezierCurveTo(-l * 6, h / 2 + 14, -l * 44, h / 2 + k, -l * 44, h / 2); p.bezierCurveTo(-l * 44, h / 2 - k, -l * 6, h / 2 - 14, 0, h / 2 - 22); }
    p.closePath(); return p;
  }
  const PW = 330, PH = 262, SHP = [];
  for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) SHP.push(piece(PW, PH, [r ? 1 : 0, q < 2 ? (q + r) % 2 ? -1 : 1 : 0, r ? 0 : -1, q ? (q - 1 + r) % 2 ? 1 : -1 : 0]));
  const PIC = [
    (c) => { A.church && A.church(c, -20, 62, 0.92, { wall: '#fbfbff', roof: pal.deep }); },
    (c, k) => { for (let i = 0; i < 5; i++) { c.fillStyle = pal.ink; c.fillRect(-86 + i * 42, 6, 7, 52); } c.fillRect(-92, 16, 184, 6); c.fillRect(-92, 38, 184, 6); A.sheep(c, 6, 58, 1.35, { walk: null, eat: 0.5 + Math.sin(k * 2) * 0.5 }); },
    (c) => { A.good(c, 'coal', -58, 34, 1.7); A.good(c, 'coal', -18, 44, 1.5); A.ship(c, 58, 58, 0.36, { t: 0, still: true, trim: pal.acc2 }); },
    (c) => { A.paper(c, 0, 8, 118, 108, { title: '地契', ts: 26, lines: 3, ltop: 0.42, seal: 1.4 }); },
    (c) => { A.stack(c, -48, 60, 6, { r: 30, gold: true }); A.good(c, 'coal', 44, 46, 1.4); arrow(c, 4, 26, 4, -22, { w: 7, head: 20, color: pal.acc }); },
    (c, k) => { text(c, '?', 0, 14, { size: 130 + Math.sin(k * 2) * 5, font: 'num', color: pal.mid }); }
  ];

  function cog(c, x, y, r, n, rot, fill, P, icon) {
    const p = new Path2D(), b = TAU / n, r1 = r + 20;
    for (let i = 0; i < n; i++) { const a = i * b; for (const [da, q] of [[0, r], [b * 0.14, r1], [b * 0.44, r1], [b * 0.58, r]]) p[i || da ? 'lineTo' : 'moveTo'](Math.cos(a + da) * q, Math.sin(a + da) * q); }
    p.closePath(); c.save(); c.translate(x, y); c.save(); c.rotate(rot); shape(c, p, { fill, hatch: mix(fill, P.ink, 0.35), gap: 8, hw: 1.2, angle: 40, stroke: P.ink, lw: 4 }); c.restore();
    c.beginPath(); c.arc(0, 0, r * 0.64, 0, TAU); c.fillStyle = P.lite; c.fill(); c.lineWidth = 3.4; c.strokeStyle = P.ink; c.stroke(); icon(c); c.restore();
  }

  CAP.scene({
    id: 'confluence', title: '合流', pal,
    alt: '六条不同颜色的河汇成一股，推动地球转动；人们争论资本主义为什么在那时那里出现',
    beats: [
      { d: 9, year: '?', cam: [800, 470, 1.06], m: [800, 1040], text: '资本主义没有生日。想给它插蜡烛的人，到今天也没说定是哪一年。' },
      { d: 12.5, year: '?', cam: [800, 450, 1], m: [420, 900, 450, 1180], text: '它更像几条河汇到一起：没有土地的工人，能转手的资本，连成片的市场，受保护的产权，蒸汽和煤，还有一个新念头，赚钱是正经事。' },
      { d: 10, year: 1776, cam: [800, 460, 1.04], m: [562, 1060, 450, 934], text: '1776 年，亚当·斯密出版《国富论》，等于给这台机器写了第一本说明书。书里从头到尾没有“资本主义”这个词。' },
      { d: 9.5, year: 1850, cam: [800, 470, 1.05], m: [800, 1080], text: '这个词要到 1850 年才有了今天的意思。最先把它叫开的，是批评它的人。' },
      { d: 12.5, year: '?', cam: [800, 450, 1], m: [800, 1100], text: '为什么是那时、那里？信仰，圈地，殖民地，煤，制度，工钱……每个学派都带来一块拼图，到今天还在争。' },
      { d: 9, year: null, cam: [800, 450, 1], m: [800, 1080], text: '答案多半不止一个。能确定的是，几股水合到一处以后，整个世界都被推着转了起来。' }
    ],
    init() {
      const pts = [
        [[150, 290], [165, 420], [290, 540], [460, 630], [640, 700]], [[420, 290], [398, 390], [480, 500], [620, 580], [720, 660]], [[690, 290], [724, 380], [690, 470], [752, 560], [786, 660]],
        [[930, 290], [888, 380], [926, 470], [850, 560], [814, 660]], [[1190, 290], [1214, 390], [1120, 500], [980, 580], [880, 660]], [[1450, 290], [1436, 420], [1310, 540], [1140, 630], [960, 700]]
      ];
      riv = pts.map((p, i) => { const x = 800 + (i - 2.5) * 30; return track([...p, [x, 790], [x, 960]]); });
    },
    draw(c, s) {
      const P = CAP.pal, k = s.clock, on = (i) => s.t >= s.def.starts[i], w = s.def.beats.map((_, i) => (on(i) ? s.win(i, i, i ? 0.7 : 0.1, 0.7) : 0));
      B.sky(c, s, { gap: 13, speed: 5 });

      if (w[0] > 0) {
        c.save(); c.globalAlpha = w[0];
        c.fillStyle = '#b9a4d6'; c.fillRect(0, 760, 1600, 150); c.fillStyle = hatch(c, P.deep, 20, 1.5, 0); c.fillRect(0, 760, 1600, 150); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 760); c.lineTo(1600, 760); c.stroke();
        /* 彩旗 */
        for (let j = 0; j < 2; j++) { c.beginPath(); c.moveTo(-20, 70 + j * 30); c.quadraticCurveTo(800, 250 + j * 40, 1620, 70 + j * 30); c.lineWidth = 3; c.stroke(); for (let i = 1; i < 22; i++) { const u = i / 22, x = -20 + u * 1640, y = 70 + j * 30 + (180 + j * 10) * 2 * u * (1 - u), f = Math.sin(k * 3 + i + j) * 4; A.poly(c, [[x - 20, y], [x + 20, y], [x + f, y + 44]], RIV[(i + j * 2) % 6], 2); } }
        /* 日历：一页页撕下来 */
        const X = 800, Y = 330; for (let i = 0; i < 7; i++) { const u = fract(k * 0.34 + i / 7), a = Math.min(1, (1 - u) * 4) * Math.min(1, u * 8), dx = (hash(i, 4) - 0.5) * 1100 * u, dy = 40 + 480 * u * u - 150 * u; A.paper(c, X + dx, Y + dy, 150, 130, { rot: u * (hash(i, 7) - 0.5) * 7, title: String(1200 + Math.floor(hash(i, Math.floor(k * 0.34 + i / 7)) * 650)), ts: 46, tf: 'num', ty: 0.56, raw: true, fill: '#fbfbff', a }); }
        A.box(c, X - 150, Y - 130, 300, 290, P.lite, 4); A.box(c, X - 150, Y - 130, 300, 64, P.acc, 4); text(c, '诞生日', X, Y - 98, { size: 34, font: 'song', weight: 900, color: P.lite }); const yy = 1200 + Math.floor((k * 97) % 650); text(c, String(yy), X, Y + 30, { size: 104, font: 'num' }); text(c, '？', X, Y + 122, { size: 40, font: 'song', weight: 900, color: P.acc }); for (const d of [-70, 70]) { c.lineWidth = 7; c.strokeStyle = P.ink; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + d, Y - 150); c.lineTo(X + d, Y - 116); c.stroke(); }
        /* 蛋糕 */
        A.box(c, 560, 640, 480, 20, '#8a6b4a', 3); A.box(c, 590, 660, 18, 140, '#8a6b4a', 3); A.box(c, 992, 660, 18, 140, '#8a6b4a', 3);
        for (const [cx, cy, cw, ch, col] of [[800, 640, 260, 66, '#f7d9e4'], [800, 574, 180, 50, '#fff3f6']]) { A.box(c, cx - cw / 2, cy - ch, cw, ch, col, 3); c.beginPath(); for (let i = 0; i < cw / 26; i++) { const x = cx - cw / 2 + i * 26; c.moveTo(x, cy - ch); c.quadraticCurveTo(x + 13, cy - ch + 28, x + 26, cy - ch); } c.fillStyle = P.acc; c.fill(); c.lineWidth = 2; c.stroke(); }
        /* 各个时代的人都举着蜡烛，不知道该往哪儿插 */
        const G = [[150, 'hood', 'tunic', '#7a8f5a', '1200'], [300, 'chaperon', 'robe', '#b8443a', '1494'], [450, 'dutch', 'coat', '#2f4a7a', '1602'], [1150, 'wig', 'coat', '#7a5aa0', '1776'], [1300, 'cap', 'shirt', '#3f8f8a', '1833'], [1450, 'tophat', 'coat', '#3a3a5a', '1850']];
        G.forEach(([x, hat, top, col, y], i) => { const d = x < 800 ? 1 : -1, up = 128 + Math.sin(k * 2.2 + i * 1.3) * 12, ap = s.p(0, 0.3 + i * 0.22, 0.6, 'back'); if (ap <= 0) return; c.save(); c.translate(x, 812); c.scale(1, ap); A.person(c, 0, 0, { h: 214, dir: d, hat, hatc: i === 4 ? P.ink : i === 1 ? '#7a2a3a' : i === 0 ? '#5c6f3f' : P.ink, top, c: col, nod: Math.sin(k * 1.6 + i) * 6, armF: [up, 10], hold: (g) => { g.fillStyle = P.lite; g.strokeStyle = P.ink; g.lineWidth = 1.4; g.fillRect(-2.6, -20, 5.2, 24); g.strokeRect(-2.6, -20, 5.2, 24); const f = Math.sin(k * 11 + i) * 1.3; g.beginPath(); g.moveTo(-3.4, -21); g.quadraticCurveTo(-4.4, -28, f, -35); g.quadraticCurveTo(4.6, -28, 3.4, -21); g.closePath(); g.fillStyle = P.gold; g.fill(); g.stroke(); } }); c.restore(); tag(c, y + '？', x + d * 34, 496, { size: 26, bg: RIV[i], a: ap }); });
        c.restore();
      }

      if (w[1] > 0) {
        c.save(); c.globalAlpha = w[1];
        for (let i = 0; i < 26; i++) { const x = hash(i, 1) * 1600, y = 330 + hash(i, 2) * 520; if (Math.abs(x - 800) < 160 && y > 560) continue; c.globalAlpha = w[1] * 0.5; c.lineWidth = 2; c.strokeStyle = P.mid; for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(x, y, 40 + j * 20, 14 + j * 8, 0, 0, TAU); c.stroke(); } } c.globalAlpha = w[1];
        for (const i of [0, 5, 1, 4, 2, 3]) {
          const g = s.p(1, 0.9 + i * 1.25, 3, 'io'); if (g <= 0) continue; const r = riv[i];
          c.lineCap = 'butt'; c.lineJoin = 'round'; c.beginPath(); r.trace(c, 0, g); c.lineWidth = 37; c.strokeStyle = P.ink; c.stroke(); c.lineWidth = 31; c.strokeStyle = RIV[i]; c.stroke();
          c.save(); c.setLineDash([34, 26]); c.lineDashOffset = -k * 90 - i * 17; c.lineWidth = 2.6; c.strokeStyle = mix(RIV[i], '#ffffff', 0.62); c.stroke(); c.restore();
          B.flow(c, r, { n: 5, t: k, speed: 0.085, to: g, draw: (z, x, y) => { if (i === 0) A.icon(z, x, y + 17, 36, P.lite); else if (i === 1) A.coin(z, x, y, 15, { type: 'M', gold: true, simple: true }); else if (i === 2) A.ship(z, x, y + 13, 0.2, { still: true, trim: P.acc }); else if (i === 3) A.paper(z, x, y, 24, 28, { lines: 3, ltop: 0.25, shadow: false, lw: 1.4 }); else if (i === 4) A.good(z, 'coal', x, y, 0.62); else { z.fillStyle = P.lite; z.beginPath(); z.arc(x, y - 3, 11, 0, TAU); z.fill(); z.lineWidth = 2; z.strokeStyle = P.ink; z.stroke(); z.fillStyle = P.ink; z.fillRect(x - 5, y + 8, 10, 6); } } });
        }
        SX.forEach((x, i) => {
          const q = s.p(1, 0.3 + i * 1.25, 0.6, 'back'); if (q <= 0) return; c.save(); c.translate(x, 232); c.scale(q, q);
          rosette(c, 0, 0, 104, { n: 18, layers: 5, inner: 0.8, color: RIV[i], rot: k * 0.06, lw: 1.5 }); c.beginPath(); c.arc(0, 0, 84, 0, TAU); c.fillStyle = P.lite; c.fill(); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke(); c.save(); c.beginPath(); c.arc(0, 0, 82, 0, TAU); c.clip(); c.fillStyle = mix(RIV[i], '#ffffff', 0.62); c.fillRect(-90, 48, 180, 50);
          if (i === 0) { A.person(c, -28, 62, { h: 112, hat: 'straw', hatc: P.gold, c: '#7a5a3a', walk: B.step(k, 0, 5), back: (g) => { g.beginPath(); g.ellipse(-15, -14, 10, 14, 0.2, 0, TAU); g.fillStyle = P.gold; g.fill(); g.lineWidth = 1.6; g.strokeStyle = P.ink; g.stroke(); } }); A.person(c, 22, 62, { h: 104, hat: 'bonnet', hatc: P.lite, top: 'dress', c: P.acc, walk: B.step(k, 1, 5) }); A.person(c, 56, 62, { h: 62, hat: 'cap', c: '#5f76c9', walk: B.step(k, 2, 6) }); }
          if (i === 1) { A.stack(c, -34, 58, 5, { r: 30, gold: true }); A.stack(c, 30, 62, 3 + 2 * (0.5 + 0.5 * Math.sin(k)), { r: 30, gold: true, seed: 3 }); }
          if (i === 2) { waves(c, -90, 34, 180, 60, { color: '#2f9fa3', gap: 9, amp: 4, len: 50, shift: k * 20 }); A.ship(c, 0, 48, 0.5, { t: k, trim: P.acc, flag: P.acc }); }
          if (i === 3) A.paper(c, 0, 0, 100, 112, { title: '地契', ts: 24, lines: 4, ltop: 0.4, seal: 1.5, rot: -0.06 });
          if (i === 4) A.beamEngine(c, 14, 62, 0.21, k * 2.4, { t: k, boiler: '#c5562c', beam: '#c5562c', fly: P.gold });
          if (i === 5) { A.person(c, -20, 64, { h: 118, hat: 'dutch', top: 'coat', c: '#33335a', collar: P.lite, armF: [70, 20], hold: A.hold.paper(-0.3) }); const hy = -46 + Math.sin(k * 1.7) * 4; rosette(c, 40, hy, 30, { n: 12, layers: 4, inner: 0.6, color: P.acc, rot: k * 0.4 }); A.coin(c, 40, hy, 18, { type: 'M', gold: true, simple: true }); }
          c.restore(); tag(c, NAME[i], 0, 104 + (s.narrow && i % 2 ? 58 : 0), { size: 25, bg: RIV[i] }); c.restore();
        });
        c.restore();
      }

      if (w[2] > 0) {
        c.save(); c.globalAlpha = w[2];
        c.fillStyle = '#c8b9de'; c.fillRect(0, 780, 1600, 130); c.fillStyle = hatch(c, P.deep, 18, 1.4, 0); c.fillRect(0, 780, 1600, 130); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 780); c.lineTo(1600, 780); c.stroke();
        A.ledger(c, 944, 470, 980, 580, { cover: '#6b4aa0', lines: false, draw(g, { w: W, h: H, ink }) {
          text(g, '国富论', -W / 4, -H / 2 + 62, { size: 50, font: 'song', weight: 900, color: ink }); text(g, '第一章 论分工', -W / 4, -H / 2 + 112, { size: 24, font: 'kai', color: ink });
          text(g, '一顿饭从哪儿来', W / 4, -H / 2 + 62, { size: 34, font: 'song', weight: 900, color: ink });
          /* 左页：扣针分解图 */
          const q = s.p(2, 1.2, 1.4); g.save(); g.translate(-W / 4, 40); g.rotate(-0.42); g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(-150, 0); g.lineTo(-150 + 300 * q, 0); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#c7ccd8'; g.stroke(); if (q > 0.98) { A.poly(g, [[150, -4.5], [186, 0], [150, 4.5]], '#c7ccd8', 2.4); g.beginPath(); g.arc(-162, 0, 17, 0, TAU); g.fillStyle = '#eab13c'; g.fill(); g.lineWidth = 3; g.strokeStyle = ink; g.stroke(); } g.restore();
          const lb = [['针头', -174, 154, -92, 196, 2.6], ['针身', -W / 4 + 8, 40, -110, 96, 3.1], ['针尖', -84, -36, -150, -96, 3.6]]; lb.forEach(([n, x, y, tx, ty, d], i) => { const a = s.p(2, d, 0.5); if (!a) return; const X = i === 0 ? -W / 4 - 148 : i === 1 ? -W / 4 + 20 : -W / 4 + 158, Y = i === 0 ? 106 : i === 1 ? 34 : -30, TX = i === 0 ? -W / 4 - 96 : i === 1 ? -W / 4 + 110 : -W / 4 + 60, TY = i === 0 ? 186 : i === 1 ? 110 : -84; g.save(); g.globalAlpha *= a; g.lineWidth = 2; g.strokeStyle = ink; g.beginPath(); g.moveTo(X, Y); g.lineTo(TX, TY); g.stroke(); tag(g, n, TX, TY, { size: 24, bg: ink, color: '#fff' }); g.restore(); });
          /* 右页：屠夫、酿酒师、面包师各顾各的，凑成一顿饭 */
          const M = [['屠夫', '#c2443a', -150], ['酿酒师', '#c98a2a', 0], ['面包师', '#4f7fae', 150]]; M.forEach(([n, col, dx], i) => { const a = s.p(2, 3.4 + i * 0.6, 0.6, 'back'); if (a <= 0) return; const x = W / 4 + dx; g.save(); g.translate(x, 34); g.scale(a, a); A.person(g, 0, 0, { h: 150, hat: ['cap', 'short', 'bonnet'][i], hatc: ['#fff', '#5a3a22', '#fff'][i], c: col, top: i === 2 ? 'dress' : 'shirt', apron: '#fbfaf3', armF: [64 + Math.sin(k * 3 + i) * 12, 20], ink }); g.restore(); text(g, n, x, 62, { size: 23, font: 'song', weight: 900, color: ink }); arrow(g, x, 84, lerp(x, W / 4, 0.55), 150, { w: 4, head: 15, color: ink }); });
          const d = s.p(2, 5.6, 0.6, 'back'); if (d > 0) { g.save(); g.translate(W / 4, 206); g.scale(d, d); g.beginPath(); g.ellipse(0, 6, 104, 26, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = ink; g.stroke(); A.good(g, 'bread', -36, -8, 1.1); g.beginPath(); g.ellipse(34, -4, 30, 16, -0.1, 0, TAU); g.fillStyle = '#c2443a'; g.fill(); g.stroke(); g.restore(); }
        } });
        A.box(c, 150, 640, 260, 18, '#8a6b4a', 3); A.box(c, 166, 658, 16, 150, '#8a6b4a', 3); A.box(c, 378, 658, 16, 150, '#8a6b4a', 3); A.paper(c, 320, 632, 110, 14, { shadow: false }); A.person(c, 178, 812, { h: 330, hat: 'wig', top: 'coat', c: '#7a5aa0', legs: '#fbfbff', collar: P.lite, lean: 7, armF: [74 + Math.sin(k * 5) * 4, 14 + Math.sin(k * 5 + 1) * 6], hold: A.hold.quill() }); A.stack(c, 370, 640, 3, { r: 22 });
        c.restore();
      }

      if (w[3] > 0) {
        c.save(); c.globalAlpha = w[3];
        c.fillStyle = '#c9b7c9'; c.fillRect(0, 110, 1600, 640); c.fillStyle = hatch(c, '#a78fae', 34, 2, 0); c.fillRect(0, 110, 1600, 640); c.save(); c.globalAlpha *= 0.5; c.fillStyle = hatch(c, '#a78fae', 58, 2, 90); c.fillRect(0, 110, 1600, 640); c.restore();
        c.fillStyle = '#8f86a8'; c.fillRect(0, 750, 1600, 160); c.fillStyle = hatch(c, P.ink, 24, 1.8, 18); c.fillRect(0, 750, 1600, 160); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 750); c.lineTo(1600, 750); c.moveTo(0, 110); c.lineTo(1600, 110); c.stroke();
        for (const x of [110, 1392]) { c.fillStyle = '#5d4d6d'; c.fillRect(x, 330, 110, 170); c.lineWidth = 4; c.strokeRect(x, 330, 110, 170); c.beginPath(); c.moveTo(x + 55, 330); c.lineTo(x + 55, 500); c.moveTo(x, 415); c.lineTo(x + 110, 415); c.stroke(); for (const d of [-1, 1]) A.box(c, d < 0 ? x - 52 : x + 110, 326, 52, 178, P.acc2, 3); }
        /* 工人把词一个字母一个字母贴上去 */
        const n = WORD.length, t = s.since(3) - 0.5, per = 0.42, gap = s.narrow ? 94 : 100, gx = 800 - gap * 5; for (let i = 0; i < n; i++) { const q = clamp((t - i * per) / 0.35); if (q <= 0) continue; const x = gx + i * gap, y = 250 + (hash(i, 2) - 0.5) * 10; A.paper(c, x, y, gap - 8, 132, { rot: (hash(i, 5) - 0.5) * 0.09 + (1 - q) * 0.5, fill: i % 2 ? '#fbf3dc' : '#fbfbff', title: WORD[i], ts: 104, tf: 'num', ty: 0.56, raw: true, tc: i % 3 === 0 ? P.acc : P.ink }); }
        const lx = gx + clamp(t / (n * per)) * (n - 1) * gap; c.save(); c.translate(lx, 0); c.lineWidth = 9; c.strokeStyle = '#8a6b4a'; c.lineCap = 'round'; c.beginPath(); c.moveTo(-46, 806); c.lineTo(-14, 330); c.moveTo(46, 806); c.lineTo(20, 330); for (let i = 0; i < 9; i++) { const u = i / 9; c.moveTo(lerp(-46, -14, u), 806 - u * 476); c.lineTo(lerp(46, 20, u), 806 - u * 476); } c.stroke(); const done = t > n * per; A.person(c, -6, 560, { h: 200, hat: 'cap', hatc: P.ink, c: '#5f76c9', top: 'shirt', apron: '#fbfbff', armF: done ? [30, 20] : [146 + Math.sin(k * 14) * 10, 10], armB: [120, 20], hold: (g) => { g.rotate(3.0); g.fillStyle = '#8a6b4a'; g.fillRect(-2, -18, 4, 18); g.fillStyle = P.lite; g.fillRect(-9, -26, 18, 10); g.lineWidth = 1.4; g.strokeStyle = P.ink; g.strokeRect(-9, -26, 18, 10); } }); c.restore();
        /* 街上的人各有各的反应 */
        const C = [[330, 'cap', 'shirt', '#7a5a3a', 1], [470, 'bonnet', 'dress', P.acc, 1], [640, 'cap', 'shirt', '#3f8f8a', 1], [1010, 'kerchief', 'dress', '#5f76c9', -1], [1150, 'tophat', 'coat', '#33335a', -1], [1290, 'cap', 'shirt', '#8a4a5a', -1]]; C.forEach(([x, hat, top, col, d], i) => A.person(c, x, 846, { h: 196 + hash(i, 3) * 14, dir: d, hat, hatc: hat === 'bonnet' ? P.lite : P.ink, top, c: col, nod: -12, armF: i === 4 ? [30, 90] : [122 + Math.sin(k * 5 + i * 2) * 22, 16], armB: i === 4 ? [20, 80] : [16, 20] }));
        const M = [['1850', '路易·布朗'], ['1861', '蒲鲁东'], ['1867', '马克思《资本论》']]; M.forEach(([y, nm], i) => { const q = s.p(3, 4.8 + i * 0.9, 0.5, 'back'); if (q > 0) { c.save(); c.translate([400, 740, 1060][i], s.narrow && i === 1 ? 478 : 404); c.scale(q, q); tag(c, `${y}　${nm}`, 0, 0, { size: 28, bg: P.ink, color: P.lite }); c.restore(); } });
        c.restore();
      }

      if (w[4] > 0) {
        c.save(); c.globalAlpha = w[4]; const X = 800 - PW * 1.5, Y = 122; A.box(c, X - 26, Y - 26, PW * 3 + 52, PH * 2 + 52, mix(P.mid, P.paper, 0.35), 4); A.shade(c, X - 26, Y - 26, PW * 3 + 52, PH * 2 + 52, 0.2, 9, -30);
        const FROM = [[-900, -200], [0, -700], [900, -200], [-900, 300], [0, 700], [900, 300]];
        THEORY.forEach(([nm, why, col], i) => {
          const q = s.p(4, 0.8 + i * 1.5, 1.1, 'out'); if (q <= 0) return; const x = X + (i % 3) * PW, y = Y + Math.floor(i / 3) * PH, e = 1 - q, last = i === 5, wob = last ? Math.sin(k * 2.4) * 0.03 : 0;
          c.save(); c.translate(x + FROM[i][0] * e, y + FROM[i][1] * e); c.translate(PW / 2, PH / 2); c.rotate(e * (i % 2 ? 0.8 : -0.8) + wob); if (last) c.translate(16, 14); c.translate(-PW / 2, -PH / 2); if (q < 1 || last) { c.save(); c.translate(8, 10); c.fillStyle = 'rgba(27,27,75,.25)'; c.fill(SHP[i]); c.restore(); } shape(c, SHP[i], { fill: col, hatch: mix(col, P.ink, 0.22), gap: 9, hw: 1.1, angle: 20 + i * 24, stroke: P.ink, lw: 3.4 });
          c.save(); c.translate(PW / 2, PH / 2 - 62); PIC[i](c, k); c.restore(); if (nm) text(c, nm, PW / 2, PH - 96, { size: 30, font: 'song', weight: 900, halo: col }); text(c, why, PW / 2, PH - 63, { size: 23, halo: col }); c.restore();
        });
        const Q = [['wig', 'coat', '#7a5aa0'], ['tophat', 'coat', '#33335a'], ['short', 'suit', '#3f8f8a'], ['bun', 'dress', '#c2443a'], ['short', 'suit', '#7a5a3a'], ['long', 'suit', '#5f76c9']]; Q.forEach(([hat, top, col], i) => A.person(c, 260 + i * 216, 862, { h: 150, dir: i % 2 ? -1 : 1, hat, hatc: ['', P.ink, '#4a3222', '#2a1a1a', '#888', '#6a3a1a'][i] || P.lite, top, c: col, armF: [84 + Math.sin(k * 5 + i * 1.7) * 30, 24], armB: [30, 40], nod: Math.sin(k * 3 + i) * 7 }));
        c.restore();
      }

      if (w[5] > 0) {
        c.save(); c.globalAlpha = w[5]; const cx = 760, cy = 520, R = 240, rot = k * 0.35, g = s.p(5, 0.2, 2.2);
        for (let i = 0; i < 6; i++) { const r = R + 52 + i * 31, L0 = cx + 60, L1 = r * Math.PI / 2, L2 = 950 - cy, tot = L0 + L1 + L2, len = g * tot; c.beginPath(); c.moveTo(-60, cy - r); c.lineTo(-60 + Math.min(len, L0), cy - r); if (len > L0) c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.min(1, (len - L0) / L1) * Math.PI / 2); if (len > L0 + L1) c.lineTo(cx + r, cy + (len - L0 - L1)); c.lineWidth = 36; c.strokeStyle = P.ink; c.stroke(); c.lineWidth = 31; c.strokeStyle = RIV[5 - i]; c.stroke(); c.save(); c.setLineDash([44, 34]); c.lineDashOffset = -k * 170 - i * 23; c.lineWidth = 3; c.strokeStyle = mix(RIV[5 - i], '#ffffff', 0.62); c.stroke(); c.restore(); }
        /* 被带动的小齿轮 */
        cog(c, cx - 398, cy + 118, 112, 14, -rot * 2.2, RIV[1], P, (z) => A.factory(z, 0, 34, 0.32, { t: k, c: '#7a5a50', roof: P.ink, chim: P.acc, smoke: P.mid }));
        cog(c, cx - 566, cy - 40, 84, 11, rot * 3, RIV[2], P, (z) => A.good(z, 'cloth', 0, 2, 1.1, P.acc));
        cog(c, cx + 580, cy - 96, 104, 13, -rot * 2.5, RIV[5], P, (z) => { A.stack(z, 0, 26, 4, { r: 24, gold: true }); });
        cog(c, cx + 694, cy + 92, 96, 12, rot * 2.7, RIV[3], P, (z) => { A.good(z, 'house', 0, 4, 1.2); });
        c.save(); c.translate(cx, cy); c.rotate(rot); const p = new Path2D(), n = 28; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = TAU / n, r0 = R + 8, r1 = R + 34; for (const [aa, r] of [[a, r0], [a + b * 0.16, r1], [a + b * 0.46, r1], [a + b * 0.62, r0]]) p[i || aa > a ? 'lineTo' : 'moveTo'](Math.cos(aa) * r, Math.sin(aa) * r); } p.closePath(); shape(c, p, { fill: P.gold, hatch: '#a9731a', gap: 8, hw: 1.2, angle: 40, stroke: P.ink, lw: 4 }); c.restore();
        c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fillStyle = '#9fc7e6'; c.fill(); c.save(); c.clip(); waves(c, cx - R, cy - R, R * 2, R * 2, { color: '#7fb0d8', gap: 11, amp: 4 }); const W = 1240, sh = (k * 60) % W; for (const d of [-W, 0]) { c.save(); c.translate(sh + d, 0); globe.draw(c, { sea: null, land: '#f2e6bd', hatch: '#c9b06a', gap: 8, ink: P.ink, lw: 2.4 }); c.restore(); } const sg = c.createRadialGradient(cx - 80, cy - 90, 60, cx, cy, R); sg.addColorStop(0, 'rgba(27,27,75,0)'); sg.addColorStop(0.7, 'rgba(27,27,75,.06)'); sg.addColorStop(1, 'rgba(27,27,75,.42)'); c.fillStyle = sg; c.fillRect(cx - R, cy - R, R * 2, R * 2); c.restore(); c.lineWidth = 6; c.strokeStyle = P.ink; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
        c.restore();
      }
    }
  });
  const globe = A.maps.makeMap(A.maps.WORLD, [-170, 190, -60, 80], [140, 250, 1240]);
})();
