/* 第一幕 庄园：市场出现之前，人和土地靠习惯捆在一起 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease }, ink: { shape, hatch, text, tag, roundRect, arrow, rosette }, art: A, set: B } = CAP;
  const pal = { paper: '#dfe9cf', tint: '#c3d5a7', mid: '#8cab6a', deep: '#4c7146', ink: '#17301d', acc: '#d6921a', acc2: '#b33f25', lite: '#f6faeb' };
  const FAM = ['#d6921a', '#b33f25', '#4f86a3', '#6f8f4e'];
  /* 条田：远端 y=505，近端 y=900 */
  const OWN = [0, 2, 3, 1, 0, 3, 2, 0, 1, 3, 2, 0, 3, 1, 2];
  const N = 15, far = (i) => 150 + i * 62, near = (i) => -160 + i * 112;
  const strip = (i, a = 0, b = 1) => { const f = (v, y) => lerp(far(v), near(v), (y - 505) / 395); const y0 = lerp(505, 900, a), y1 = lerp(505, 900, b); const p = new Path2D(); p.moveTo(f(i, y0), y0); p.lineTo(f(i + 1, y0), y0); p.lineTo(f(i + 1, y1), y1); p.lineTo(f(i, y1), y1); p.closePath(); return p; };
  const fx = (i, y) => lerp(far(i), near(i), (y - 505) / 395);
  let strips, toCastle, toChurch, toMill, toHome;

  CAP.scene({
    id: 'manor', title: '庄园', pal,
    alt: '一座英格兰庄园：城堡、教堂、村舍和交错的条田，农民在领主的地里干活，粮食流向领主和教会，银币躺在箱子里',
    beats: [
      { d: 8.5, year: 1200, cam: [800, 450, 1], m: [900, 960], text: '我是一枚银便士，生在 1200 年的英格兰。这是一座庄园，几百口人，吃的穿的几乎都自己做。' },
      { d: 9, year: 1210, cam: [720, 520, 1.14], m: [620, 900], text: '地分成长条，各家交错着种。地不归农民所有，农民也不能说走就走。人和地靠习惯捆在一起。' },
      { d: 9, year: 1220, cam: [640, 450, 1.08], m: [560, 940], text: '种地要还的不只是租子，还有劳役。一周里有两三天，得先去领主的地里干活。' },
      { d: 9, year: 1240, cam: [700, 440, 1.06], m: [600, 940], text: '收成也要分。领主拿一份，教会拿十分之一，磨面还得用领主的磨，再交一份。' },
      { d: 9, year: 1260, cam: [1290, 570, 1.86], m: [1300, 620, 560], text: '城里的手艺人也不能随便竞争。谁能开店、收几个徒弟、卖什么价，行会说了算。' },
      { d: 9, year: 1300, cam: [800, 450, 1], m: [800, 900], text: '所以我大多数时候躺在箱子里。钱早就有，买卖也早就有，可是钱还没学会自己生钱。' }
    ],
    init() {
      strips = Array.from({ length: N }, (_, i) => strip(i));
      toCastle = track([[600, 640], [520, 470], [330, 330]]);
      toChurch = track([[640, 640], [640, 520], [566, 400]]);
      toMill = track([[720, 640], [860, 560], [905, 420]]);
      toHome = track([[680, 640], [720, 560], [740, 455]]);
    },
    draw(c, s) {
      const P = pal, k = s.clock;
      B.sky(c, s, { sun: [1130, 175, 92], h: 520 });
      B.cloud(c, B.drift(200, k, 9), 120, 1.05); B.cloud(c, B.drift(900, k, 6), 215, 0.75); B.cloud(c, B.drift(1500, k, 7.5), 90, 0.85);
      A.hills(c, 0, 1600, 430, 26, { fill: P.tint, stroke: P.ink, f: 0.005, ph: 1.2, hatch: P.mid, gap: 9, angle: 12 });
      /* 城堡的小山 */
      const hill = new Path2D('M20,520 Q150,392 292,388 Q440,392 560,520 Z'); shape(c, hill, { fill: P.mid, hatch: P.deep, gap: 8, hw: 1.2, angle: 30, stroke: P.ink, lw: 2.6 });
      A.castle(c, 292, 396, 0.98, { t: k });
      A.tree(c, 90, 494, 0.8, { t: k }); A.tree(c, 480, 480, 0.7, { t: k }); A.tree(c, 1010, 470, 0.9, { t: k, kind: 'pine' }); A.tree(c, 1055, 476, 0.7, { t: k, kind: 'pine' });
      A.windmill(c, 905, 482, 1.02, { t: k });
      A.church(c, 566, 484, 0.86);
      [[672, 486, 0.72, 0], [744, 500, 0.86, 1], [826, 490, 0.76, 2]].forEach(([x, y, z, f]) => A.cottage(c, x, y, z, { t: k, roof: mix('#d6921a', FAM[f], s.p(1, 0.6, 1.2)) }));

      /* 条田 */
      const own = s.p(1, 0.8, 1.6) * (1 - s.p(3, 0, 1)), lordly = s.p(2, 0.4, 1) * (1 - s.p(3, 0, 1)), ripe = s.p(3, 0, 2.2), cut = s.p(3, 3.5, 4);
      for (let i = 0; i < N; i++) {
        const base = i % 3 === 0 ? P.mid : i % 3 === 1 ? P.tint : '#a9c386';
        let col = mix(base, '#e0a93a', ripe * (i % 3 === 2 ? 0.55 : 0.95));
        const fam = FAM[OWN[i]], on = clamp(own * 3 - (i / N) * 2);
        col = mix(col, fam, on * 0.62);
        if (i < 5) col = mix(col, P.acc2, lordly * 0.72);
        shape(c, strips[i], { fill: col, hatch: P.ink, gap: 11, hw: 1, angle: -62 + i * 2.2, stroke: P.ink, lw: 2 });
        /* 麦穗 */
        if (ripe > 0.1) { c.strokeStyle = P.ink; c.lineWidth = 1.6; for (let r = 0; r < 9; r++) { const y = 540 + r * 40, x = fx(i + 0.5, y), h = (8 + r * 2.3) * ripe * (hash(i * 9 + r) < cut ? 0.25 : 1), sw = Math.sin(k * 2 + i + r) * 2; c.beginPath(); for (const d of [-0.22, 0, 0.22]) { c.moveTo(x + d * 60, y); c.lineTo(x + d * 60 + sw, y - h); } c.stroke(); } }
      }

      /* 犁地 */
      const px = 560 + ((k * 13) % 460), py = 650, pa = 1 - s.p(3, 0, 1.4);
      if (pa > 0) { c.save(); c.globalAlpha = pa; A.ox(c, px + 118, py - 6, 0.86, { walk: B.step(k, 0, 3.4), c: '#8f5d31' }); A.ox(c, px + 96, py + 8, 0.92, { walk: B.step(k, 1, 3.4) }); A.plough(c, px - 14, py + 8, 0.8); A.person(c, px - 52, py + 12, { h: 88, hat: 'hood', hatc: P.deep, c: P.lite, walk: B.step(k, 0, 5), armF: [58, 14], armB: [48, 20], lean: 9 }); c.restore(); }
      /* 播种的人 */
      const sx = 930 - ((k * 11) % 300);
      A.person(c, sx, 742, { h: 100, dir: -1, hat: 'kerchief', hatc: P.lite, top: 'dress', c: '#4f86a3', apron: P.lite, walk: B.step(k, 2, 5), armF: [40 + Math.sin(k * 3) * 46, 18], holdB: A.hold.basket(P.acc) });

      /* 服劳役：一队人走向领主的地 */
      const go = s.p(2, 0.6, 4, 'lin'), wk = s.win(2, 2, 0.5, 0.8);
      if (s.t > s.def.starts[2] && wk > 0) {
        c.save(); c.globalAlpha = wk;
        for (let i = 0; i < 5; i++) { const x = lerp(860 + i * 58, 150 + i * 92, go), y = 700 + (i % 2) * 58, walking = go < 1; A.person(c, x, y, { h: 104, dir: walking ? -1 : i % 2 ? 1 : -1, hat: ['hood', 'straw', 'kerchief', 'hood', 'straw'][i], hatc: [P.mid, P.acc, P.lite, '#4f86a3', P.acc][i], top: i === 2 ? 'dress' : 'tunic', c: [P.lite, FAM[3], FAM[0], P.lite, FAM[2]][i], walk: walking ? B.step(k, i, 6.5) : null, lean: walking ? 3 : 16 + Math.sin(k * 3.6 + i) * 9, armF: walking ? [24, 24] : [50 + Math.sin(k * 3.6 + i) * 34, 22], armB: walking ? undefined : [40 + Math.sin(k * 3.6 + i) * 34, 30], hold: A.hold.hoe(walking ? 0.3 : 0.9) }); }
        /* 一周七天 */
        const days = '一二三四五六日';
        for (let i = 0; i < 7; i++) {
          const q = s.p(2, 0.3 + i * 0.12, 0.5, 'back'), lord = i < 3, f = lord ? s.p(2, 2.2 + i * 0.45, 0.5) : 0, x = 420 + i * 88, y = s.narrow ? 178 : 118;
          c.save(); c.translate(x, y); c.scale(q, q * Math.abs(Math.cos(f * Math.PI))); c.beginPath(); roundRect(c, -38, -46, 76, 92, 8); c.fillStyle = f > 0.5 ? P.acc2 : i === 6 ? P.deep : P.lite; c.fill(); c.lineWidth = 2.6; c.strokeStyle = P.ink; c.stroke();
          const fg = f > 0.5 || i === 6 ? P.lite : P.ink; text(c, days[i], 0, -14, { size: 36, font: 'song', weight: 900, color: fg, raw: true }); text(c, f > 0.5 ? '领主' : i === 6 ? '教堂' : '自家', 0, 25, { size: 20, color: fg, raw: true }); c.restore();
        }
        tag(c, '领主的地', 262, 560, { a: s.p(2, 1.6, 0.6), bg: P.acc2, color: P.lite, size: 26 });
        c.restore();
      }

      /* 分粮：四条线 */
      const fl = s.win(3, 3, 0.8, 0.6);
      if (s.t > s.def.starts[3] && fl > 0) {
        c.save(); c.globalAlpha = fl;
        const rows = [[toCastle, '领主：一份', 330, 250, 0.4, P.acc2], [toChurch, '教会：十分之一', 566, 292, 1.6, P.deep], [toMill, '磨坊：再一份', 930, 318, 2.8, P.deep], [toHome, '剩下的：全家过冬', 764, 398, 4.2, P.ink]];
        rows.forEach(([tr, label, x, y, d, col], i) => {
          const q = s.p(3, d, 1.1); if (q <= 0) return;
          B.route(c, tr, q, { color: col, w: 4, dash: [4, 11], under: alpha(P.lite, 0.7) });
          B.flow(c, tr, { n: i === 0 ? 7 : i === 1 ? 4 : 3, t: k, speed: 0.22, to: q, draw: (g, x1, y1) => A.good(g, 'wheat', x1, y1, 0.85) });
          tag(c, label, x, y, { a: s.p(3, d + 0.6, 0.5), bg: col, color: P.lite, size: 24 });
        });
        for (let i = 0; i < 4; i++) A.person(c, 520 + i * 110, 760 + (i % 2) * 36, { h: 108, dir: i % 2 ? -1 : 1, hat: i % 2 ? 'kerchief' : 'straw', hatc: i % 2 ? P.lite : P.acc, c: FAM[i], top: i % 2 ? 'dress' : 'tunic', lean: 12 + Math.sin(k * 3 + i) * 6, armF: [58 + Math.sin(k * 3 + i) * 30, 12], hold: i % 2 ? A.hold.sack() : A.hold.scythe(0.5) });
        c.restore();
      }

      /* 右边的城镇 */
      drawTown(c, s, k);

      /* 主角滚进来 */
      const inx = s.p(0, 0.5, 2.6, 'out'), out = s.p(1, 0, 1.2, 'in');
      if (out < 1) B.hero(c, lerp(-140, 1180, inx) + out * 700, 690, 88, { type: 'penny', back: 'king', rot: lerp(-14.2, 0, inx) + out * 8, flip: inx >= 1 ? Math.max(0, s.bt - 4.2) * 1.4 * (1 - out) : 0, shine: B.shine(k) });
      if (s.i === 0) tag(c, '银便士', 1180, 822, { a: s.p(0, 3, 0.6) * (1 - s.p(0, 7.8, 0.5)), size: 26 });

      /* 箱子 */
      const ci = s.p(5, 0.5, 1.5);
      if (ci > 0) {
        c.save(); c.beginPath(); c.arc(lerp(292, 800, ci), lerp(330, 450, ci), 372 * ci, 0, TAU); c.clip();
        c.fillStyle = '#2b3b2c'; c.fillRect(0, 0, 1600, 900);
        c.strokeStyle = alpha('#dfe9cf', 0.2); c.lineWidth = 2.5; c.beginPath(); for (let r = 0; r < 9; r++) for (let q = 0; q < 9; q++) { const x = 400 + q * 104 + (r % 2) * 52, y = 60 + r * 74; c.rect(x, y, 104, 74); } c.stroke();
        c.fillStyle = '#5a4527'; c.fillRect(0, 690, 1600, 300); c.fillStyle = hatch(c, '#1b150b', 16, 2, 0); c.fillRect(0, 690, 1600, 300);
        const g = c.createRadialGradient(800, 380, 40, 800, 430, 380); g.addColorStop(0, 'rgba(255,226,150,.42)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
        const shut = s.p(5, 5.2, 2.2);
        A.chest(c, 800, 716, 3.5, 0.95 * (1 - shut), { wood: '#9a6633', inside(q) { for (let i = 0; i < 26; i++) { const x = -52 + hash(i, 1) * 104, y = -50 - hash(i, 2) * 9; A.coin(q, x, y, 7, { type: 'penny', simple: true, flip: hash(i, 3) * 1.2, rot: hash(i, 4) * 3 }); } A.coin(q, 0, -61, 15, { type: 'penny', rot: -0.22 + Math.sin(k * 1.2) * 0.05, shine: B.shine(k, 3) }); } });
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 6; i++) { const a = 0.1 + i * 0.26; c.moveTo(520, 150); c.lineTo(520 + Math.cos(a) * 170, 150 + Math.sin(a) * 170); } for (let r = 40; r < 170; r += 34) { for (let i = 0; i < 5; i++) { const a = 0.1 + i * 0.26, b = a + 0.26; c.moveTo(520 + Math.cos(a) * r, 150 + Math.sin(a) * r); c.quadraticCurveTo(520 + Math.cos((a + b) / 2) * r * 0.9, 150 + Math.sin((a + b) / 2) * r * 0.9, 520 + Math.cos(b) * r, 150 + Math.sin(b) * r); } } c.stroke();
        c.restore();
        c.beginPath(); c.arc(lerp(292, 800, ci), lerp(330, 450, ci), 372 * ci, 0, TAU); c.lineWidth = 9; c.strokeStyle = P.lite; c.stroke(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke();
        rosette(c, lerp(292, 800, ci), lerp(330, 450, ci), 408 * ci, { n: 60, layers: 5, inner: 0.93, color: P.ink, lw: 1.2, rot: k * 0.02 });
      }
    }
  });

  /* 城镇与行会 */
  function drawTown(c, s, k) {
    const P = pal, gy = 640;
    const g = new Path2D(`M1010,900 L1040,${gy - 30} Q1300,${gy - 60} 1600,${gy - 34} L1600,900 Z`); shape(c, g, { fill: '#cdbf8f', hatch: P.ink, gap: 13, hw: 0.9, angle: 8, stroke: P.ink, lw: 2.4 });
    /* 城墙 */
    A.box(c, 1090, 520, 540, 90, P.mid); A.shade(c, 1090, 520, 540, 90, 0.35, 8);
    for (let i = 0; i < 14; i++) A.box(c, 1090 + i * 40, 506, 22, 16, P.mid, 2);
    const hs = [[1130, 108, 128, 'tri', P.lite, 'boot'], [1238, 104, 152, 'step', P.acc, 'bread'], [1346, 108, 132, 'tri', P.lite, 'cloth'], [1456, 106, 160, 'step', '#b9695a', 'hammer'], [1560, 100, 126, 'tri', P.acc, 'boot']];
    hs.forEach(([x, w, h, gb, col, sign], i) => {
      A.townhouse(c, x, gy, w, h, { gable: gb, c: col, cols: 2, rows: 2, gh: 54 });
      const sw = Math.sin(k * 1.6 + i) * 0.09; c.save(); c.translate(x + w * 0.32, gy - 62); c.lineWidth = 3.4; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(-14, -6); c.lineTo(18, -6); c.stroke(); c.rotate(sw); c.beginPath(); roundRect(c, -15, 0, 34, 30, 4); c.fillStyle = P.lite; c.fill(); c.lineWidth = 2; c.stroke(); c.translate(2, 15);
      if (sign === 'bread') A.good(c, 'bread', 0, 0, 0.42); else if (sign === 'cloth') A.good(c, 'cloth', 0, 0, 0.42); else if (sign === 'hammer') { c.lineCap = 'round'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 9); c.lineTo(0, -7); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(-6, -7); c.lineTo(6, -7); c.stroke(); } else { c.fillStyle = '#8a5a30'; c.fill(new Path2D('M-5,-10 L4,-10 L4,2 L11,5 L11,10 L-5,10 Z')); c.lineWidth = 1.5; c.stroke(new Path2D('M-5,-10 L4,-10 L4,2 L11,5 L11,10 L-5,10 Z')); } c.restore();
    });
    /* 师傅和徒弟 */
    const q = s.win(4, 4, 0.8, 0.8), ham = Math.max(0, Math.sin(k * 5));
    A.person(c, 1200, 716, { h: 88, hat: 'cap', c: P.acc2, top: 'shirt', apron: P.lite, armF: [128 - ham * 74, 12], hold: A.hold.hammer(1.4 - ham * 0.5), lean: 4 });
    A.box(c, 1222, 688, 44, 10, P.deep); A.box(c, 1232, 698, 24, 20, P.deep); if (ham < 0.15) { c.strokeStyle = P.acc; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < 5; i++) { const a = -2.7 + i * 0.5; c.moveTo(1244 + Math.cos(a) * 8, 684 + Math.sin(a) * 8); c.lineTo(1244 + Math.cos(a) * 21, 684 + Math.sin(a) * 21); } c.stroke(); }
    A.person(c, 1300, 720, { h: 66, dir: -1, hat: 'short', c: P.mid, armF: [40, 30], hold: A.hold.basket(P.acc) }); A.person(c, 1338, 724, { h: 68, dir: -1, hat: 'hood', hatc: '#4f86a3', c: '#4f86a3', armF: [30 + Math.sin(k * 2) * 8, 40] });
    A.person(c, 1540, 722, { h: 90, dir: -1, hat: 'chaperon', hatc: P.acc2, c: P.deep, top: 'robe', armF: [66, 22], hold: A.hold.staff(0) });
    if (s.t > s.def.starts[4] && q > 0) A.paper(c, 1432, 506, 172 * s.p(4, 0.8, 0.8, 'back') + 1, 206, { title: '行会规矩', ts: 25, raw: true, ty: 0.13, a: q, draw(g) { const L = ['学徒做满七年', '每店徒弟限额', '价钱大家一样', '夜里不许开工']; L.forEach((t, i) => { const w = s.p(4, 1.6 + i * 0.9, 0.7, 'lin'); g.save(); g.scale(Math.min(1, s.p(4, 0.8, 0.8)), 1); A.write(g, t, -66, -46 + i * 31, w, { size: 20, raw: true }); g.restore(); }); }, draw2: 0 });
    if (s.i === 4) A.seal(c, 1500, 596, 23 * s.p(4, 5.4, 0.4, 'back') + 0.01);
  }
})();
