/* 第十二幕 利润：同一堆钱，三副眼镜看出三样东西 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease, fmt, fract }, ink: { shape, hatch, text, tag, roundRect, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#fbe49a', tint: '#f1cd62', mid: '#d99a16', deep: '#96620a', ink: '#3a2503', acc: '#2d4fa8', acc2: '#c23b3b', lite: '#fffbea', green: '#2f8a6a' };
  const WOOD = '#a5673f';
  const SH = [['布料和纽扣', 35, '#4f7fae'], ['机器、房租、水电', 20, '#8a6b9f'], ['工钱', 30, '#2f8a6a'], ['剩下的', 15, '#c23b3b']];
  const BX = [250, 610, 970, 1340];
  const GRP = []; SH.forEach(([, n], g) => { for (let j = 0; j < n; j++) GRP.push([g, j]); });
  const LENS = [['马克思', '#c23b3b'], ['新古典经济学', '#2d4fa8'], ['熊彼特', '#2f8a6a']];

  /* 一副大眼镜压在画面上：两片镜片是两块取景框 */
  const L1 = new Path2D(), L2 = new Path2D();
  roundRect(L1, 66, 122, 706, 690, 150); roundRect(L2, 828, 122, 706, 690, 150);
  function glasses(c, i, q, body) {
    const P = CAP.pal, [name, col] = LENS[i], y = (1 - q) * -900; if (q <= 0) return;
    c.save(); c.translate(0, y);
    for (const [k, L] of [[0, L1], [1, L2]]) { c.save(); c.clip(L); c.fillStyle = mix(col, P.lite, 0.84); c.fillRect(0, 100, 1600, 740); c.fillStyle = hatch(c, mix(col, P.lite, 0.66), 15, 1.3, 30); c.fillRect(0, 100, 1600, 740); body(c, k); c.restore(); }
    c.lineJoin = 'round'; for (const [w, k] of [[34, P.ink], [24, col]]) { c.lineWidth = w; c.strokeStyle = k; c.stroke(L1); c.stroke(L2); c.beginPath(); c.moveTo(772, 330); c.quadraticCurveTo(800, 292, 828, 330); c.stroke(); c.beginPath(); c.moveTo(66, 300); c.lineTo(-30, 262); c.moveTo(1534, 300); c.lineTo(1640, 262); c.stroke(); }
    c.lineWidth = 3; c.strokeStyle = alpha('#ffffff', 0.55); for (const x of [66, 828]) { c.beginPath(); c.moveTo(x + 58, 330); c.quadraticCurveTo(x + 58, 190, x + 190, 172); c.stroke(); }
    tag(c, name, 800, 82, { size: 40, bg: col }); c.restore();
  }
  /* 眼镜小图标 */
  function specs(c, x, y, k, col, a = 0) {
    const P = CAP.pal; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); for (const [w, q] of [[13, P.ink], [7.5, col]]) { c.lineWidth = w; c.strokeStyle = q; c.beginPath(); roundRect(c, -78, -28, 66, 56, 20); c.stroke(); c.beginPath(); roundRect(c, 12, -28, 66, 56, 20); c.stroke(); c.beginPath(); c.moveTo(-12, -8); c.quadraticCurveTo(0, -20, 12, -8); c.moveTo(-78, -12); c.lineTo(-96, -20); c.moveTo(78, -12); c.lineTo(96, -20); c.stroke(); } c.save(); c.globalAlpha *= 0.4; c.fillStyle = col; c.beginPath(); roundRect(c, -78, -28, 66, 56, 20); roundRect(c, 12, -28, 66, 56, 20); c.fill(); c.restore(); c.restore();
  }
  /* 缝纫机 */
  function sewing(c, x, y, k, t) {
    const P = CAP.pal; c.save(); c.translate(x, y); c.scale(k, k); A.box(c, -92, -84, 184, 13, WOOD, 3); for (const d of [-78, 66]) A.box(c, d, -71, 12, 71, WOOD, 2.6); const n = Math.abs(Math.sin(t * 13)) * 10; shape(c, new Path2D('M-62,-84 L-62,-150 Q-60,-168 -40,-168 L48,-168 L66,-150 L66,-84 L44,-84 L40,-138 L-34,-138 L-38,-84 Z'), { fill: P.ink, stroke: P.ink, lw: 3 }); c.lineWidth = 4; c.strokeStyle = '#b9c3cf'; c.beginPath(); c.moveTo(-50, -106 + n); c.lineTo(-50, -86 + n * 0.4); c.stroke(); c.save(); c.translate(78, -140); c.rotate(t * 9); c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.fillStyle = P.mid; c.fill(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke(); c.beginPath(); c.moveTo(-20, 0); c.lineTo(20, 0); c.moveTo(0, -20); c.lineTo(0, 20); c.stroke(); c.restore(); c.fillStyle = P.mid; c.fillRect(-20, -160, 46, 6); c.restore();
  }
  function hourglass(c, x, y, k, u) {
    const P = CAP.pal; c.save(); c.translate(x, y); c.scale(k, k); const g = new Path2D('M-44,-78 L44,-78 Q44,-30 8,0 Q44,30 44,78 L-44,78 Q-44,30 -8,0 Q-44,-30 -44,-78 Z'); c.fillStyle = P.lite; c.fill(g); c.save(); c.clip(g); c.fillStyle = P.mid; c.fillRect(-50, lerp(-62, 0, u), 100, -lerp(-62, 0, u)); const h = u * 62; c.beginPath(); c.moveTo(-60, 80); c.lineTo(60, 80); c.lineTo(48, 80 - h * 0.5); c.quadraticCurveTo(0, 80 - h * 1.35, -48, 80 - h * 0.5); c.closePath(); c.fill(); if (u < 1) c.fillRect(-1.8, 0, 3.6, 80); c.restore(); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke(g); A.box(c, -56, -92, 112, 15, WOOD, 3.4); A.box(c, -56, 77, 112, 15, WOOD, 3.4); c.restore();
  }
  function die(c, x, y, r, a, n) { const P = CAP.pal; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); roundRect(c, -r, -r, r * 2, r * 2, r * 0.3); c.fillStyle = P.lite; c.fill(); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke(); const D = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }[n]; c.fillStyle = P.acc2; for (const [u, v] of D) { c.beginPath(); c.arc(u * r * 0.5, v * r * 0.5, r * 0.15, 0, TAU); c.fill(); } c.restore(); }
  function bulb(c, x, y, k, on) { const P = CAP.pal; c.save(); c.translate(x, y); c.scale(k, k); if (on) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 52, -34 + Math.sin(a) * 52); c.lineTo(Math.cos(a) * (66 + on * 12), -34 + Math.sin(a) * (66 + on * 12)); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = P.mid; c.stroke(); } shape(c, new Path2D('M-16,14 Q-16,-2 -28,-14 A38,38 0 1,1 28,-14 Q16,-2 16,14 Z'), { fill: on ? '#ffe26a' : P.lite, stroke: P.ink, lw: 4 }); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(-9, 12); c.lineTo(-10, -22); c.lineTo(-3, -30); c.lineTo(3, -22); c.lineTo(10, -30); c.lineTo(9, 12); c.stroke(); A.box(c, -15, 14, 30, 20, '#9aa3ad', 3); c.beginPath(); c.moveTo(-15, 22); c.lineTo(15, 19); c.stroke(); c.restore(); }

  CAP.scene({
    id: 'profit', title: '利润', pal,
    alt: '一件衬衫的一百块钱被分成四份，最后十五块利润透过三副眼镜看出三种解释',
    beats: [
      { d: 11, year: null, cam: [800, 450, 1], m: [562, 900, 450, 1038], text: '打个比方，一件衬衫卖 100 块。布料拿走 35，机器、房租和水电拿走 20，工钱拿走 30，剩下 15 归老板。这 15 凭什么？' },
      { d: 13, year: null, cam: [800, 450, 1], m: [420, 760, 450, 1180], text: '第一副眼镜是马克思的。工人干半天，就挣回了自己的工钱；剩下半天照样干，做出来的全归厂主。利润，是没付钱的劳动。' },
      { d: 12.5, year: null, cam: [800, 450, 1], m: [420, 760, 450, 1180], text: '第二副是新古典经济学的。机器也出了力；厂主先垫了钱，要等，还可能血本无归。利润，是给这些的报酬。' },
      { d: 12.5, year: null, cam: [800, 450, 1], m: [420, 760, 450, 1180], text: '第三副是熊彼特的。有人先做出了新东西，一时没人能比，多赚一大笔；等别人学会了，这笔钱就慢慢没了。利润，是抢先一步的奖金。' },
      { d: 11.5, year: null, cam: [800, 450, 1], m: [800, 1080], text: '三副眼镜，看的是同一堆钱。戴上哪一副，常常就决定了你觉得工资该不该涨，税该不该加。' }
    ],
    draw(c, s) {
      const P = CAP.pal, k = s.clock, on = (i) => s.t >= s.def.starts[i], w = s.def.beats.map((_, i) => (on(i) ? s.win(i, i, i ? 0.7 : 0.1, 0.7) : 0));
      B.sky(c, s, { gap: 13, speed: 5 });
      const floor = (y = 780) => { c.fillStyle = '#ecbd57'; c.fillRect(0, y, 1600, 910 - y); c.fillStyle = hatch(c, P.deep, 18, 1.4, -8); c.fillRect(0, y, 1600, 910 - y); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, y); c.lineTo(1600, y); c.stroke(); };

      /* 0 一百枚硬币，分给四家 */
      if (w[0] > 0) {
        c.save(); c.globalAlpha = w[0]; floor(748);
        c.save(); c.translate(280, 250); rosette(c, 0, 0, 176, { n: 20, layers: 5, inner: 0.8, color: P.mid, rot: k * 0.05, lw: 1.6 }); A.good(c, 'shirt', 0, 6, 4.4, P.acc); c.translate(118, -70); c.rotate(0.16 + Math.sin(k * 2) * 0.05); A.poly(c, [[-14, -36], [130, -36], [130, 36], [-14, 36], [-44, 0]], P.lite, 4); text(c, '100 块', 52, 2, { size: 36, font: 'song', weight: 900, color: P.acc2 }); c.restore();
        const T0 = [1.4, 3.4, 5, 7], gx = 560, gy = 96;
        BX.forEach((x, g) => { const q = s.p(0, T0[g] - 0.6, 0.5, 'back'); if (!q) return; c.save(); c.translate(x, 748); c.scale(1, q);
          if (g === 0) { for (let i = 0; i < 3; i++) A.good(c, 'cloth', 92 + (i % 2) * 24, -24 - i * 34, 1.1, [P.acc, P.acc2, P.lite][i]); A.person(c, 20, 40, { h: 190, hat: 'bun', hatc: '#5a2f1a', top: 'dress', c: '#4f7fae', armF: [66, 30] }); }
          if (g === 1) { sewing(c, 64, 30, 1.25, k); }
          if (g === 2) { A.person(c, 20, 42, { h: 190, hat: 'cap', c: P.green, top: 'shirt', apron: P.lite, armF: [60 + Math.sin(k * 5) * 20, 16] }); A.person(c, 92, 34, { h: 182, hat: 'kerchief', hatc: P.lite, c: P.acc2, top: 'dress', armF: [60 + Math.sin(k * 5 + 2) * 20, 16] }); }
          if (g === 3) { A.person(c, 62, 42, { h: 216, hat: 'short', hatc: '#3a2503', c: '#3f3a56', top: 'suit', collar: P.lite, armF: [44, 70], armB: [-30, -60] }); }
          c.restore(); const m = Math.floor(clamp((s.since(0) - T0[g]) / 0.05 / SH[g][1]) * SH[g][1]); c.save(); c.globalAlpha *= clamp(q); tag(c, SH[g][0], x + 20, 834, { size: 27, bg: SH[g][2] }); text(c, String(m), x - 78, 474, { size: 70, font: 'num', color: SH[g][2] }); c.restore(); });
        for (let i = 0; i < 100; i++) { const [g, j] = GRP[i], u = ease.io(clamp((s.since(0) - T0[g] - j * 0.03) / 0.8)), x0 = gx + (i % 20) * 41, y0 = gy + Math.floor(i / 20) * 46, x1 = BX[g] - 128 + (j % 5) * 24, y1 = 732 - Math.floor(j / 5) * 24; A.coin(c, lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(u * Math.PI) * 60, lerp(18, 12.5, u), { type: 'none', simple: true, gold: g === 3 && u > 0.5 }); }
        const q = s.p(0, 8.8, 0.6, 'back'); if (q > 0) { c.save(); c.translate(1404, 430); c.scale(q, q); c.rotate(Math.sin(k * 3) * 0.08); text(c, '?', 0, 0, { size: 170, font: 'num', color: P.acc2, halo: P.paper }); c.restore(); } c.restore();
      }

      /* 1 马克思 */
      const g1 = s.p(1, 0.1, 1, 'out') * (on(2) ? 1 : 1), g2 = s.p(2, 0.1, 1, 'out'), g3 = s.p(3, 0.1, 1, 'out');
      if (w[1] > 0 || (on(1) && !on(2))) {
        c.save(); c.globalAlpha = w[1]; const t = clamp((s.since(1) - 1.6) / 9.6), col = LENS[0][1];
        glasses(c, 0, g1, (z, side) => {
          if (side === 0) {
            text(z, '工作十二小时', 420, 196, { size: 38, font: 'song', weight: 900 }); const x = 420, y = 480, R = 224; z.beginPath(); z.arc(x, y, R + 16, 0, TAU); z.fillStyle = WOOD; z.fill(); z.lineWidth = 4; z.strokeStyle = P.ink; z.stroke(); z.beginPath(); z.arc(x, y, R, 0, TAU); z.fillStyle = P.lite; z.fill(); z.stroke();
            const a0 = -Math.PI / 2, a1 = a0 + t * TAU, mid = a0 + Math.PI; const sec = (f, e, cl, h) => { if (e <= f) return; const p = new Path2D(); p.moveTo(x, y); p.arc(x, y, R - 12, f, e); p.closePath(); shape(z, p, { fill: cl, hatch: h, gap: 9, hw: 1.3, angle: 40, stroke: P.ink, lw: 2.6 }); }; sec(a0, Math.min(a1, mid), '#a9d3bd', P.green); sec(mid, a1, '#ee9a92', col);
            for (let i = 0; i < 12; i++) { const a = a0 + i / 12 * TAU; z.beginPath(); z.moveTo(x + Math.cos(a) * (R - 30), y + Math.sin(a) * (R - 30)); z.lineTo(x + Math.cos(a) * (R - 6), y + Math.sin(a) * (R - 6)); z.lineWidth = i % 3 ? 4 : 8; z.stroke(); }
            z.lineCap = 'round'; z.lineWidth = 12; z.strokeStyle = P.ink; z.beginPath(); z.moveTo(x, y); z.lineTo(x + Math.cos(a1) * R * 0.76, y + Math.sin(a1) * R * 0.76); z.stroke(); z.beginPath(); z.arc(x, y, 15, 0, TAU); z.fillStyle = P.ink; z.fill();
            tag(z, '挣回工钱', x + 108, y - 6, { size: 30, bg: P.green, a: clamp((t - 0.28) * 6) }); tag(z, '白干', x - 108, y - 6, { size: 34, bg: col, a: clamp((t - 0.72) * 6) }); text(z, '（示意）', x, 762, { size: 22 });
          } else {
            const n = t * 12, hit = Math.abs(Math.sin(k * 7)); z.fillStyle = mix(P.mid, P.lite, 0.2); z.fillRect(828, 740, 720, 90); z.lineWidth = 3; z.strokeStyle = P.ink; z.beginPath(); z.moveTo(828, 740); z.lineTo(1540, 740); z.stroke(); sewing(z, 1018, 744, 1.36, k); A.person(z, 904, 780, { h: 300, hat: 'cap', c: P.green, top: 'shirt', apron: P.lite, lean: 10, armF: [64 + hit * 10, 16], armB: [52 - hit * 8, 24] });
            [['抵了工钱', P.green, 372], ['归厂主', col, 640]].forEach(([l, cl, y], r) => { A.box(z, 1196, y, 300, 14, WOOD, 3); tag(z, l, 1346, y - 118, { size: 28, bg: cl }); for (let i = 0; i < 6; i++) { const id = r * 6 + i, u = clamp((n - id - 0.35) / 0.65); if (u <= 0) continue; const e = ease.io(u), tx = 1224 + i * 48, ty = y - 36; A.good(z, 'shirt', lerp(1040, tx, e), lerp(590, ty, e) - Math.sin(e * Math.PI) * 60, 0.86, r ? '#e58a80' : '#8cc6aa'); } });
          }
        }); c.restore();
      }

      /* 2 新古典 */
      if (w[2] > 0) {
        c.save(); c.globalAlpha = w[2]; const col = LENS[1][1], t = s.since(2);
        glasses(c, 1, g2, (z, side) => {
          if (side === 0) {
            text(z, '机器也出了力', 420, 190, { size: 38, font: 'song', weight: 900 }); for (const y of [470, 762]) { z.lineWidth = 4; z.strokeStyle = P.ink; z.beginPath(); z.moveTo(110, y); z.lineTo(730, y); z.stroke(); }
            A.person(z, 200, 470, { h: 196, hat: 'bonnet', hatc: P.lite, top: 'dress', c: P.acc2, armF: [70 + Math.sin(k * 3) * 20, 40], hold: (g) => { g.lineWidth = 1.6; g.strokeStyle = P.ink; g.beginPath(); g.moveTo(0, 0); g.lineTo(12, -8); g.stroke(); } }); text(z, '只用手', 340, 262, { size: 25 }); if (t > 2.2) A.good(z, 'shirt', 380, 426, 1.5 * s.p(2, 2.2, 0.4, 'back'), P.acc);
            sewing(z, 316, 764, 1.24, k * 1.4); A.person(z, 210, 780, { h: 220, hat: 'bonnet', hatc: P.lite, top: 'dress', c: P.acc2, lean: 8, armF: [66, 16], armB: [52, 24] }); text(z, '用上机器', 330, 536, { size: 25 }); for (let i = 0; i < 12; i++) { const q = s.p(2, 2.6 + i * 0.32, 0.35, 'back'); if (q > 0) A.good(z, 'shirt', 474 + (i % 4) * 66, 724 - Math.floor(i / 4) * 66, 1.05 * q, P.acc); }
          } else {
            const q1 = s.p(2, 4.6, 0.6, 'back'), q2 = s.p(2, 6.6, 0.6, 'back'); if (q1 > 0) { z.save(); z.translate(1010, 0); hourglass(z, 0, 430, 1.32 * q1, clamp((t - 5) / 6.5)); tag(z, '要等', 0, 614, { size: 32, bg: col, a: q1 }); text(z, '今天垫钱，明年回本', 0, 668, { size: 24, font: 'kai', a: q1 }); z.restore(); }
            if (q2 > 0) { const r = t - 6.6, roll = Math.max(0, 1 - r / 2.4), n = roll > 0 ? 1 + Math.floor(r * 13) % 6 : 1; z.save(); z.translate(1350, 0); die(z, Math.sin(r * 6) * 26 * roll, 420 - Math.abs(Math.sin(r * 7)) * 90 * roll, 68 * q2, roll * r * 5 + 0.12, n); tag(z, '有风险', 0, 614, { size: 32, bg: P.acc2, a: q2 }); text(z, '也许一分钱都回不来', 0, 668, { size: 24, font: 'kai', a: q2 }); z.restore(); }
          }
        }); c.restore();
      }

      /* 3 熊彼特 */
      if (w[3] > 0) {
        c.save(); c.globalAlpha = w[3]; const col = LENS[2][1], t = s.since(3), nI = Math.floor(clamp((t - 5) / 5.6) * 7);
        glasses(c, 2, g3, (z, side) => {
          if (side === 0) {
             const p = new Path2D('M66,812 L200,560 L300,600 L420,360 L520,520 L600,470 L772,812 Z'); shape(z, p, { fill: '#8cc6aa', hatch: col, gap: 10, hw: 1.3, angle: 60, stroke: P.ink, lw: 4 }); const b = s.p(3, 1.4, 0.6, 'back'); bulb(z, 452, 262 - (1 - b) * 80, 0.98 * b, 0.6 + 0.4 * Math.sin(k * 5)); A.person(z, 404, 372, { h: 168, hat: 'short', hatc: '#5a2f1a', c: P.acc2, top: 'coat', collar: P.lite, armF: [142, 8], armB: [-120 - Math.sin(k * 6) * 14, -10] });
            for (let i = 0; i < 7; i++) { const go = clamp((t - 4.6 - i * 0.55) / 4.6), x = lerp([110, 720, 90, 740, 150, 690, 120][i], [330, 520, 292, 560, 246, 604, 214][i], go), yy = x < 420 ? (x < 200 ? lerp(812, 560, (x - 66) / 134) : x < 300 ? lerp(560, 600, (x - 200) / 100) : lerp(600, 360, (x - 300) / 120)) : (x < 520 ? lerp(360, 520, (x - 420) / 100) : x < 600 ? lerp(520, 470, (x - 520) / 80) : lerp(470, 812, (x - 600) / 172)); if (go > 0) A.person(z, x, yy + 8, { h: 112, dir: x < 420 ? 1 : -1, hat: ['cap', 'tophat', 'short', 'cap', 'tophat', 'short', 'cap'][i], c: [P.acc, '#7a4a86', P.mid, P.acc2, '#3f6d74', P.acc, '#7a4a86'][i], top: 'shirt', walk: go < 1 ? k * 8 + i : null, lean: go < 1 ? 16 : 0, armF: go < 1 ? undefined : [130 + Math.sin(k * 5 + i) * 16, 10] }); } text(z, '先做出来的人', 420, 716, { size: 38, font: 'song', weight: 900, halo: '#8cc6aa' });
          } else {
            text(z, '多赚的那一笔', 1180, 190, { size: 38, font: 'song', weight: 900 }); const x0 = 900, y0 = 660, W = 560, H = 390, u = clamp((t - 1.4) / 9.6), f = (v) => v < 0.12 ? ease.out(v / 0.12) : Math.max(0.05, Math.exp(-Math.max(0, v - 0.32) * 4.6)); z.lineWidth = 4; z.strokeStyle = P.ink; z.beginPath(); z.moveTo(x0, y0 - H - 14); z.lineTo(x0, y0); z.lineTo(x0 + W + 10, y0); z.stroke();
            const p = new Path2D(); p.moveTo(x0, y0); for (let i = 0; i <= 80; i++) { const v = i / 80 * u; p.lineTo(x0 + v * W, y0 - f(v) * H); } p.lineTo(x0 + u * W, y0); p.closePath(); shape(z, p, { fill: '#f2c14e', hatch: P.deep, gap: 9, hw: 1.2, angle: 60, stroke: P.ink, lw: 4 }); if (u > 0.02) { A.coin(z, x0 + u * W, y0 - f(u) * H, 24, { type: 'yuan', gold: true }); }
            text(z, '时间', x0 + W - 20, y0 + 34, { size: 24, font: 'song', weight: 900 }); for (let i = 0; i <= nI; i++) A.factory(z, x0 + 40 + i * 70, 782, 0.32, { t: k, c: i ? ['#4f7fae', '#8a6b9f', '#c8693f', '#5a7a86'][i % 4] : P.acc2, roof: P.ink, chim: P.deep, smoke: P.mid, floors: 2, cols: 3 }); tag(z, nI ? `跟上来 ${nI} 家` : '独一家', 1360, 300, { size: 28, bg: nI ? P.ink : col });
          }
        }); c.restore();
      }

      /* 4 同一堆钱 */
      if (w[4] > 0) {
        c.save(); c.globalAlpha = w[4]; floor(780); const t = s.since(4), m = t < 1 ? -1 : Math.floor((t - 1) / 3.2) % 3, f = t < 1 ? 0 : clamp(((t - 1) % 3.2) / 0.5) * clamp((3.2 - ((t - 1) % 3.2)) / 0.4); const col = m < 0 ? P.mid : LENS[m][1];
        A.box(c, 560, 610, 480, 22, WOOD, 4); A.box(c, 590, 632, 22, 190, WOOD, 3.4); A.box(c, 988, 632, 22, 190, WOOD, 3.4); rosette(c, 800, 500, 190, { n: 20, layers: 6, inner: 0.72, color: col, rot: k * 0.1, lw: 1.8 }); for (let i = 0; i < 5; i++) A.stack(c, 672 + i * 64, 608, 3, { r: 28, gold: true, seed: i + 3 });
        text(c, '15', 800, 486, { size: 100, font: 'num', color: P.ink, halo: P.paper }); if (m >= 0) { c.save(); c.globalAlpha *= clamp((f - 0.6) / 0.4); tag(c, ['没付钱的劳动', '机器、等待和风险的报酬', '抢先一步的奖金'][m], 800, 250, { size: 40, bg: col }); c.restore(); }
        /* 三副眼镜在桌边排开，轮流飞到前面 */
        for (let i = 0; i < 3; i++) { const u = m === i ? f : 0, x = lerp(500 + i * 300, 800, u), y = lerp(150, 368, u); specs(c, x, y - Math.sin(k * 2 + i) * 4, lerp(1, 1.45, u), LENS[i][1], (1 - u) * (i - 1) * 0.12); }
        const C = [[150, 'cap', 'shirt', P.green, '涨工资'], [330, 'bun', 'dress', P.acc2, '加税'], [1270, 'tophat', 'coat', '#3f3a56', '减税'], [1450, 'short', 'suit', P.acc, '多办厂']]; C.forEach(([x, hat, top, cl, l], i) => { const d = x < 800 ? 1 : -1, y = 838, up = Math.sin(k * 4 + i * 1.7) * 6; A.person(c, x, y, { h: 256, dir: d, hat, hatc: hat === 'bun' ? '#5a2f1a' : P.ink, top, c: cl, armF: [150 + up * 0.7, 6], armB: [16, 40], nod: Math.sin(k * 3 + i) * 5 }); const hx = x + d * 38, hy = y - 262 + up; c.lineWidth = 8; c.strokeStyle = WOOD; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy + 6); c.lineTo(hx, hy - 60); c.stroke(); A.box(c, hx - 82, hy - 144, 164, 86, P.lite, 4); text(c, l, hx, hy - 100, { size: 38, font: 'song', weight: 900, color: cl }); });
        c.restore();
      }
    }
  });
  CAP.art.bulb = bulb;
})();
