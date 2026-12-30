/* 机器：横梁蒸汽机（连杆按真实几何求解）、手摇纺车、走锭纺纱机、织机、印刷机。 */
(function () {
  'use strict';
  const CAP = window.CAP;
  const { TAU, clamp, lerp, alpha, mix, fract } = CAP.u;
  const { hatch, shape, P2, text } = CAP.ink;
  const { box, poly, at, smoke, wheel } = CAP.art;

  /* 两圆交点，取靠上的那个：用来求横梁端点 */
  function meet(ax, ay, ra, bx, by, rb) {
    const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy), a = (ra * ra - rb * rb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - a * a));
    const mx = ax + (a * dx) / d, my = ay + (a * dy) / d;
    const p1 = [mx + (h * dy) / d, my - (h * dx) / d], p2 = [mx - (h * dy) / d, my + (h * dx) / d];
    return p1[1] < p2[1] ? p1 : p2;
  }

  /* 瓦特式横梁机。原点：地面，立柱正下方。crank 为曲柄角 */
  function beamEngine(c, x, y, s, crank, o = {}) {
    const P = CAP.pal, ink = P.ink, fire = o.fire === undefined ? 1 : o.fire, t = o.t || 0;
    at(c, x, y, s, () => {
      const px = 0, py = -330, L = 175, fx = 190, fy = -124, r = 50, rod = 206;
      const cx = fx + Math.cos(crank) * r, cy = fy + Math.sin(crank) * r;
      const [ex, ey] = meet(px, py, L, cx, cy, rod);
      const lx = 2 * px - ex, ly = 2 * py - ey;            /* 横梁另一端 */
      const cylX = -168, cylT = -188, cylB = -66, stroke = clamp((ly - (py - 60)) / 120);
      const pistonY = lerp(cylT + 14, cylB - 14, stroke);

      /* 锅炉 */
      const bx = -400;
      box(c, bx - 78, -84, 156, 84, P.mid); c.save(); c.globalAlpha *= 0.4; c.fillStyle = hatch(c, ink, 9, 1.4, 0); c.fillRect(bx - 78, -84, 156, 84); c.restore();
      const dome = P2(`M${bx - 72},-84 Q${bx - 80},-176 ${bx},-180 Q${bx + 80},-176 ${bx + 72},-84 Z`); shape(c, dome, { fill: o.boiler || P.acc2, stroke: ink, lw: 3 });
      c.save(); c.clip(dome); c.globalAlpha *= 0.45; c.fillStyle = hatch(c, ink, 6, 1.3, 90); c.fillRect(bx - 80, -190, 60, 120); c.restore();
      c.beginPath(); c.moveTo(bx - 34, 0); c.lineTo(bx - 34, -40); c.quadraticCurveTo(bx, -66, bx + 34, -40); c.lineTo(bx + 34, 0); c.closePath(); c.fillStyle = ink; c.fill();
      if (fire > 0) for (let i = 0; i < 5; i++) { const f = Math.sin(t * 11 + i * 1.9) * 5, hx = bx - 24 + i * 12, hh = (22 + Math.sin(t * 7 + i) * 7) * fire; c.beginPath(); c.moveTo(hx - 7, -2); c.quadraticCurveTo(hx - 9, -hh * 0.6, hx + f, -hh); c.quadraticCurveTo(hx + 9, -hh * 0.6, hx + 7, -2); c.closePath(); c.fillStyle = i % 2 ? P.acc : '#ffd36b'; c.fill(); }
      /* 蒸汽管 */
      c.lineWidth = 15; c.strokeStyle = ink; c.lineJoin = 'round'; c.beginPath(); c.moveTo(bx, -178); c.lineTo(bx, -214); c.lineTo(cylX - 46, -214); c.lineTo(cylX - 46, -176); c.lineTo(cylX - 30, -176); c.stroke();
      c.lineWidth = 9; c.strokeStyle = P.lite; c.stroke();
      if (fire > 0) { c.save(); c.setLineDash([10, 16]); c.lineDashOffset = -t * 46; c.lineWidth = 4; c.strokeStyle = P.acc; c.stroke(); c.restore(); }

      /* 汽缸（剖开看活塞） */
      box(c, cylX - 34, cylT, 68, cylB - cylT, P.lite, 3);
      c.fillStyle = alpha(P.acc, 0.75 * fire); if (fire > 0) c.fillRect(cylX - 31, pistonY + 10, 62, cylB - pistonY - 12);
      c.fillStyle = hatch(c, ink, 5, 1.2, 60); c.fillRect(cylX - 46, cylT - 6, 12, cylB - cylT + 12); c.fillRect(cylX + 34, cylT - 6, 12, cylB - cylT + 12); c.lineWidth = 2.4; c.strokeStyle = ink; c.strokeRect(cylX - 46, cylT - 6, 12, cylB - cylT + 12); c.strokeRect(cylX + 34, cylT - 6, 12, cylB - cylT + 12);
      box(c, cylX - 30, pistonY - 8, 60, 17, ink, 2);
      box(c, cylX - 54, cylB, 108, 12, P.mid);
      /* 分离冷凝器 */
      box(c, cylX - 40, -40, 50, 40, o.cond || P.mid, 3); c.save(); c.globalAlpha *= 0.6; c.fillStyle = hatch(c, ink, 6, 1.4, 0); c.fillRect(cylX - 40, -40, 50, 40); c.restore();
      c.lineWidth = 11; c.strokeStyle = ink; c.beginPath(); c.moveTo(cylX - 15, -54); c.lineTo(cylX - 15, -40); c.stroke();

      /* 飞轮 */
      c.save(); c.translate(fx, fy); c.rotate(crank); c.lineWidth = 15; c.strokeStyle = ink; c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.stroke(); c.lineWidth = 9; c.strokeStyle = o.fly || P.acc; c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.stroke(); c.lineWidth = 7; c.strokeStyle = ink; c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 106, Math.sin(a) * 106); } c.stroke(); c.restore();
      box(c, fx - 34, -124, 68, 124, P.mid); c.save(); c.globalAlpha *= 0.35; c.fillStyle = hatch(c, ink, 7, 1.3, -45); c.fillRect(fx - 34, -124, 68, 124); c.restore();
      /* 立柱 */
      poly(c, [[-24, 0], [-13, -322], [13, -322], [24, 0]], P.lite, 3); c.save(); c.globalAlpha *= 0.5; c.fillStyle = hatch(c, ink, 5, 1.2, 90); c.beginPath(); c.moveTo(-24, 0); c.lineTo(-13, -322); c.lineTo(-3, -322); c.lineTo(-8, 0); c.fill(); c.restore();
      box(c, -40, -14, 80, 14, P.mid); box(c, -22, -330, 44, 12, P.mid);
      /* 活塞杆与连杆 */
      c.lineCap = 'round'; c.lineWidth = 8; c.strokeStyle = ink; c.beginPath(); c.moveTo(lx, ly); c.lineTo(cylX, Math.min(cylT - 24, ly + 60)); c.lineTo(cylX, pistonY); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = P.lite; c.stroke();
      c.lineWidth = 13; c.strokeStyle = ink; c.beginPath(); c.moveTo(ex, ey); c.lineTo(cx, cy); c.stroke(); c.lineWidth = 7; c.strokeStyle = P.lite; c.stroke();
      /* 横梁 */
      const a = Math.atan2(ey - py, ex - px); c.save(); c.translate(px, py); c.rotate(a);
      const bm = P2(`M${-L - 16},0 Q${-L * 0.4},-32 0,-34 Q${L * 0.4},-32 ${L + 16},0 Q${L * 0.4},24 0,26 Q${-L * 0.4},24 ${-L - 16},0 Z`); shape(c, bm, { fill: o.beam || P.acc2, hatch: ink, gap: 7, hw: 1, angle: 0, stroke: ink, lw: 3.4 }); c.restore();
      for (const [qx, qy, qr] of [[px, py, 10], [lx, ly, 8], [ex, ey, 8], [cx, cy, 8]]) { c.beginPath(); c.arc(qx, qy, qr, 0, TAU); c.fillStyle = P.lite; c.fill(); c.lineWidth = 3; c.strokeStyle = ink; c.stroke(); }
      c.beginPath(); c.arc(fx, fy, 13, 0, TAU); c.fillStyle = ink; c.fill();
      /* 离心调速器 */
      const gx = 74, gy = -190, sp = 24 + 4 * Math.sin(crank * 0.5); c.lineWidth = 4; c.beginPath(); c.moveTo(gx, -40); c.lineTo(gx, gy - 24); c.stroke(); const w = Math.cos(crank * 2.4);
      for (const q of [-1, 1]) { const qx = gx + q * w * sp; c.lineWidth = 3; c.beginPath(); c.moveTo(gx, gy - 20); c.lineTo(qx, gy + 12); c.lineTo(gx, gy + 34); c.stroke(); c.beginPath(); c.arc(qx, gy + 12, 7.5, 0, TAU); c.fillStyle = P.acc; c.fill(); c.lineWidth = 2; c.stroke(); }
    });
  }

  /* 手摇纺车：spin 为轮子角度，yarn 0..1 为线团大小 */
  function spinningWheel(c, x, y, s, spin, yarn) {
    const P = CAP.pal, ink = P.ink;
    at(c, x, y, s, () => {
      c.lineWidth = 6; c.strokeStyle = ink; c.lineCap = 'round'; c.beginPath(); c.moveTo(-92, -34); c.lineTo(86, -44); c.moveTo(-80, -34); c.lineTo(-90, 0); c.moveTo(-40, -36); c.lineTo(-34, 0); c.moveTo(74, -42); c.lineTo(84, 0); c.moveTo(-56, -36); c.lineTo(-56, -84); c.stroke();
      wheel(c, -56, -84, 58, spin, 10, 6);
      c.lineWidth = 1.6; c.strokeStyle = P.acc; c.beginPath(); c.moveTo(-56, -142); c.lineTo(62, -84); c.moveTo(-56, -26); c.lineTo(62, -76); c.stroke();
      c.lineWidth = 4; c.strokeStyle = ink; c.beginPath(); c.moveTo(64, -44); c.lineTo(64, -92); c.stroke();
      c.beginPath(); c.ellipse(64, -80, 8 + yarn * 9, 10 + yarn * 6, 0, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 2; c.stroke(); c.lineWidth = 1; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(56, -80 + i * 4); c.lineTo(72, -78 + i * 4); } c.stroke();
    });
  }

  /* 走锭纺纱机：车架来回走，纱锭飞转 */
  function mule(c, x, y, s, t, o = {}) {
    const P = CAP.pal, ink = P.ink, n = o.n || 14, travel = (Math.sin(t * 1.5) * 0.5 + 0.5) * 34, W = n * 15 + 20;
    at(c, x, y, s, () => {
      box(c, -W / 2, -62, W, 9, P.mid, 2); box(c, -W / 2, -62, 8, 62, P.deep, 2); box(c, W / 2 - 8, -62, 8, 62, P.deep, 2);
      for (let i = 0; i < n; i++) { const xx = -W / 2 + 18 + i * 15; c.beginPath(); c.ellipse(xx, -70, 5.4, 9, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = ink; c.stroke(); }
      const cy = -34 + travel * 0.55;
      c.lineWidth = 1; c.strokeStyle = alpha(P.lite, 0.95); c.beginPath(); for (let i = 0; i < n; i++) { const xx = -W / 2 + 18 + i * 15; c.moveTo(xx, -60); c.lineTo(xx + 2, cy - 10); } c.stroke();
      for (let i = 0; i < n; i++) { const xx = -W / 2 + 20 + i * 15; c.lineWidth = 2.4; c.strokeStyle = ink; c.beginPath(); c.moveTo(xx, cy); c.lineTo(xx, cy - 14); c.stroke(); c.fillStyle = Math.sin(t * 40 + i) > 0 ? P.acc : P.lite; c.fillRect(xx - 3, cy - 9, 6, 7); c.lineWidth = 1.2; c.strokeRect(xx - 3, cy - 9, 6, 7); }
      box(c, -W / 2 + 6, cy, W - 12, 9, o.c || P.acc2, 2);
      c.fillStyle = ink; for (const xx of [-W / 2 + 26, W / 2 - 26]) { c.beginPath(); c.arc(xx, cy + 13, 5, 0, TAU); c.fill(); }
    });
  }

  /* 动力织机 */
  function loom(c, x, y, s, t, o = {}) {
    const P = CAP.pal, ink = P.ink, sh = fract(t * 1.6), up = Math.sin(t * 1.6 * TAU) * 5;
    at(c, x, y, s, () => {
      box(c, -48, -74, 8, 74, P.deep, 2); box(c, 40, -74, 8, 74, P.deep, 2); box(c, -52, -82, 104, 10, P.deep, 2);
      c.lineWidth = 1; c.strokeStyle = P.lite; c.beginPath(); for (let i = 0; i < 16; i++) { c.moveTo(-36 + i * 4.8, -60 + (i % 2 ? up : -up)); c.lineTo(-36 + i * 4.8, -30); } c.stroke();
      c.fillStyle = o.cloth || P.acc; c.fillRect(-38, -30, 76, 16); c.lineWidth = 2; c.strokeStyle = ink; c.strokeRect(-38, -30, 76, 16);
      const sx = sh < 0.5 ? lerp(-34, 34, sh * 2) : lerp(34, -34, sh * 2 - 1); c.beginPath(); c.ellipse(sx, -42, 9, 3.6, 0, 0, TAU); c.fillStyle = P.acc2 || ink; c.fill(); c.lineWidth = 1.4; c.stroke();
      c.beginPath(); c.arc(0, -10, 10, 0, TAU); c.fillStyle = o.cloth || P.acc; c.fill(); c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(0, -10, 4, t * 4, t * 4 + 4.5); c.stroke();
    });
  }

  function press(c, x, y, s, t, o = {}) {
    const P = CAP.pal, ink = P.ink, d = Math.max(0, Math.sin(t * 2)) * 20;
    at(c, x, y, s, () => {
      box(c, -70, -190, 16, 190, o.wood || '#a5713d', 3); box(c, 54, -190, 16, 190, o.wood || '#a5713d', 3); box(c, -80, -204, 160, 18, o.wood || '#a5713d', 3); box(c, -64, -128, 128, 14, o.wood || '#a5713d', 3);
      box(c, -10, -186, 20, 92 + d, P.lite, 2.4); c.lineWidth = 2; c.strokeStyle = ink; c.beginPath(); for (let i = 0; i < 7; i++) { c.moveTo(-10, -180 + i * 9 + (d % 9)); c.lineTo(10, -174 + i * 9 + (d % 9)); } c.stroke();
      c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -112 + d * 0.4); c.lineTo(Math.cos(d * 0.05) * 74, -106 + d * 0.8); c.stroke();
      box(c, -48, -94 + d, 96, 14, ink, 2); box(c, -84, -54, 168, 16, P.mid, 3); box(c, -46, -62, 92, 8, '#fff', 1.6);
      box(c, -62, -38, 14, 38, o.wood || '#a5713d', 3); box(c, 48, -38, 14, 38, o.wood || '#a5713d', 3);
    });
  }

  Object.assign(CAP.art, { beamEngine, spinningWheel, mule, loom, press });
})();
