/* 会动的东西：船、牲口、火车、车。 */
(function () {
  'use strict';
  const CAP = window.CAP;
  const { TAU, DEG, clamp, lerp, alpha, mix, hash } = CAP.u;
  const { hatch, shape, P2, waves } = CAP.ink;
  const { at, box, poly, smoke } = CAP.art;

  /* 帆船：水线在 y=0，船头朝右 */
  function ship(c, x, y, s, o = {}) {
    const P = CAP.pal, t = o.t || 0, bob = o.still ? 0 : Math.sin(t * 1.4 + x * 0.01) * 3, roll = (o.still ? 0 : Math.sin(t * 1.1 + x * 0.02) * 1.6) + (o.roll || 0);
    c.save();
    c.translate(x, y + bob * s + (o.sink || 0));
    c.scale(o.dir === -1 ? -s : s, s);
    c.rotate(roll * DEG);
    if (o.a !== undefined) c.globalAlpha *= o.a;
    const ink = P.ink, sail = o.sail || P.lite, hull = o.hull || '#8a5a30', bl = 10 + Math.sin(t * 1.7) * 3;
    /* 桅杆与帆 */
    const mast = (mx, h, w, rows) => {
      c.lineWidth = 4; c.strokeStyle = ink; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx, -24); c.lineTo(mx, -h); c.stroke();
      let y0 = -h + 10; const each = (h - 50) / rows;
      for (let i = 0; i < rows; i++) {
        const w0 = w * (0.72 + (0.28 * i) / Math.max(1, rows - 1 || 1)), w1 = w0 * 1.12, y1 = y0 + each - 5;
        const p = new Path2D(); p.moveTo(mx - w0 / 2, y0); p.lineTo(mx + w0 / 2, y0); p.quadraticCurveTo(mx + w1 / 2 + bl * 1.5, (y0 + y1) / 2, mx + w1 / 2, y1); p.quadraticCurveTo(mx + bl * 0.6, y1 - 7, mx - w1 / 2, y1); p.quadraticCurveTo(mx - w1 / 2 + bl * 0.8, (y0 + y1) / 2, mx - w0 / 2, y0); p.closePath();
        c.fillStyle = sail; c.fill(p);
        c.save(); c.clip(p); c.globalAlpha *= 0.4; c.fillStyle = hatch(c, ink, 5, 1, 90); c.fillRect(mx - w1 / 2, y0, w1 * 0.36, each); c.restore();
        c.lineWidth = 2; c.stroke(p); c.lineWidth = 3.4; c.beginPath(); c.moveTo(mx - w0 / 2 - 3, y0); c.lineTo(mx + w0 / 2 + 3, y0); c.stroke();
        if (o.mark && i === rows - 1 && mx === 0) { c.save(); c.translate(mx + bl * 0.4, (y0 + y1) / 2); c.fillStyle = o.markc || P.acc; c.strokeStyle = c.fillStyle; o.mark(c); c.restore(); }
        y0 += each;
      }
      const f = t * 5 + mx; const fl = new Path2D(); fl.moveTo(mx, -h); fl.quadraticCurveTo(mx + 11, -h - 5 + Math.sin(f) * 3, mx + 24, -h + Math.sin(f + 1) * 4); fl.lineTo(mx + 24, -h + 9 + Math.sin(f + 1) * 4); fl.quadraticCurveTo(mx + 11, -h + 6 + Math.sin(f) * 3, mx, -h + 10); fl.closePath();
      c.fillStyle = o.flag || P.acc; c.fill(fl); c.lineWidth = 1.4; c.stroke(fl);
    };
    c.lineWidth = 1.4; c.strokeStyle = ink; c.beginPath(); c.moveTo(96, -40); c.lineTo(0, -164); c.moveTo(-92, -56); c.lineTo(0, -164); c.moveTo(96, -40); c.lineTo(50, -128); c.moveTo(-92, -56); c.lineTo(-54, -122); c.stroke();
    mast(-54, 126, 46, 2); mast(50, 132, 50, 2); mast(0, 168, 66, 3);
    c.lineWidth = 4; c.beginPath(); c.moveTo(90, -34); c.lineTo(126, -52); c.stroke();
    /* 船身 */
    const hp = P2('M-102,-62 L-98,-24 Q-92,16 -58,20 L56,20 Q86,14 104,-34 L80,-29 Q22,-24 -40,-30 L-44,-45 L-70,-49 L-73,-64 Z');
    c.fillStyle = hull; c.fill(hp);
    c.save(); c.clip(hp); c.globalAlpha *= 0.55; c.fillStyle = hatch(c, ink, 7, 1.3, 2); c.fillRect(-110, -70, 220, 100); c.restore();
    c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(hp);
    c.fillStyle = o.trim || P.acc; c.beginPath(); c.moveTo(-98, -26); c.lineTo(-40, -20); c.quadraticCurveTo(26, -13, 97, -22); c.lineTo(94, -15); c.quadraticCurveTo(26, -6, -40, -13); c.lineTo(-97, -18); c.closePath(); c.fill(); c.lineWidth = 1.5; c.stroke();
    c.fillStyle = ink; for (let i = 0; i < 7; i++) { c.beginPath(); c.rect(-70 + i * 21, -8, 7, 6); c.fill(); }
    c.fillStyle = P.lite; for (let i = 0; i < 3; i++) { c.beginPath(); c.rect(-94 + i * 8, -50, 5, 8); c.fill(); c.lineWidth = 1.2; c.stroke(); }
    c.restore();
  }

  /* 小船、轮船、集装箱船 */
  function steamer(c, x, y, s, o = {}) {
    const P = CAP.pal, t = o.t || 0;
    c.save(); c.translate(x, y + Math.sin(t + x * 0.01) * 2 * s); c.scale(o.dir === -1 ? -s : s, s);
    if (o.kind === 'box') {
      const cols = [P.acc, P.acc2 || P.mid, P.mid, P.lite];
      for (let i = 0; i < 9; i++) for (let j = 0; j < 3 - (i === 0 || i === 8 ? 1 : 0); j++) { c.beginPath(); c.rect(-86 + i * 19, -46 - j * 13, 18, 12); c.fillStyle = cols[Math.floor(hash(i * 5 + j, 2) * 4)]; c.fill(); c.lineWidth = 1.5; c.strokeStyle = P.ink; c.stroke(); }
      box(c, -116, -84, 22, 52, P.lite, 2); c.fillStyle = P.ink; c.fillRect(-114, -78, 18, 5);
      poly(c, [[-124, -34], [112, -34], [98, 12], [-112, 12]], P.deep);
    } else {
      smoke(c, -4, -84, t, { n: 6, r0: 5, r1: 22, rise: 80, wind: -90, color: P.mid });
      box(c, -12, -84, 17, 44, P.acc); box(c, -52, -52, 92, 20, P.lite); c.fillStyle = P.ink; for (let i = 0; i < 6; i++) c.fillRect(-46 + i * 15, -46, 7, 7);
      poly(c, [[-92, -34], [98, -38], [80, 12], [-78, 12]], P.deep);
    }
    c.restore();
  }

  /* —— 牲口 —— */
  function legs4(c, xs, y, len, ph, w, col, amp = 0.5) {
    c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
    xs.forEach((lx, i) => { const a = ph === undefined || ph === null ? 0 : Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.9 : 0)) * amp; const kx = lx + Math.sin(a) * len * 0.5, ky = y + len * 0.5; const b = a > 0 ? a * 0.3 : a * 1.5; c.beginPath(); c.moveTo(lx, y); c.lineTo(kx, ky); c.lineTo(kx + Math.sin(b) * len * 0.5, ky + Math.cos(b) * len * 0.5); c.stroke(); });
  }
  const WOOL = P2('M-24,-22 Q-32,-30 -23,-37 Q-22,-47 -10,-44 Q-3,-52 7,-45 Q18,-49 21,-39 Q31,-35 25,-26 Q28,-15 16,-15 Q8,-8 -2,-14 Q-12,-8 -18,-15 Q-29,-14 -24,-22 Z');
  function sheep(c, x, y, s, o = {}) {
    const P = CAP.pal;
    at(c, x, y, s, () => {
      legs4(c, [-14, -8, 10, 16], -17, 17, o.walk, 4, P.ink, 0.45);
      c.fillStyle = o.c || P.lite; c.fill(WOOL); c.lineWidth = 2; c.strokeStyle = P.ink; c.lineJoin = 'round'; c.stroke(WOOL);
      c.lineWidth = 1.2; c.beginPath(); for (const [cx, cy] of [[-10, -32], [2, -36], [12, -30], [-2, -24]]) { c.moveTo(cx + 5, cy); c.arc(cx, cy, 5, 0, 2.6); } c.stroke();
      const e = o.eat || 0;
      c.save(); c.translate(23, -34 + e * 14); c.rotate(0.3 + e * 0.8); c.beginPath(); c.ellipse(5, 2, 10, 6.4, 0.3, 0, TAU); c.fillStyle = P.ink; c.fill(); c.beginPath(); c.ellipse(-3, -2, 6, 2.6, -0.7, 0, TAU); c.fill(); c.restore();
    }, o.dir === -1);
  }
  const OXB = P2('M-50,-58 Q-58,-44 -52,-34 Q-44,-24 -20,-25 Q6,-20 30,-26 Q44,-30 50,-40 Q58,-34 66,-31 Q75,-29 77,-36 Q79,-42 72,-50 Q68,-59 58,-61 Q46,-66 34,-68 Q24,-72 12,-64 Q-20,-61 -50,-58 Z');
  function ox(c, x, y, s, o = {}) {
    const P = CAP.pal, col = o.c || '#a5713d';
    at(c, x, y, s, () => {
      legs4(c, [-40, -32, 26, 34], -30, 30, o.walk, 7.5, P.ink, 0.36);
      c.lineWidth = 3; c.strokeStyle = P.ink; c.lineCap = 'round'; c.beginPath(); c.moveTo(-50, -56); c.quadraticCurveTo(-62, -44, -57, -24); c.stroke(); c.beginPath(); c.arc(-57, -21, 3.4, 0, TAU); c.fillStyle = P.ink; c.fill();
      c.fillStyle = col; c.fill(OXB); c.save(); c.clip(OXB); c.globalAlpha *= 0.45; c.fillStyle = hatch(c, P.ink, 5, 1.2, 40); c.beginPath(); c.ellipse(0, -22, 62, 17, 0, 0, TAU); c.fill(); c.restore(); c.lineWidth = 2.4; c.strokeStyle = P.ink; c.lineJoin = 'round'; c.stroke(OXB);
      c.lineWidth = 6.5; c.beginPath(); c.moveTo(59, -60); c.quadraticCurveTo(64, -76, 77, -74); c.stroke(); c.lineWidth = 3; c.strokeStyle = P.lite; c.stroke();
      c.beginPath(); c.ellipse(51, -57, 7, 3, 0.6, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 1.6; c.strokeStyle = P.ink; c.stroke();
      c.fillStyle = P.ink; c.beginPath(); c.arc(65, -48, 2, 0, TAU); c.fill(); c.beginPath(); c.arc(74, -37, 1.5, 0, TAU); c.fill();
    }, o.dir === -1);
  }
  const HRS = P2('M-46,-62 Q-54,-44 -42,-36 Q-10,-30 26,-36 Q38,-40 40,-54 L52,-76 L66,-70 Q75,-69 75,-76 L70,-87 Q62,-99 53,-101 L51,-108 L46,-100 Q34,-92 30,-72 Q24,-64 -8,-63 Q-36,-68 -46,-62 Z');
  function horse(c, x, y, s, o = {}) {
    const P = CAP.pal, col = o.c || '#7d5230';
    at(c, x, y, s, () => {
      legs4(c, [-38, -30, 26, 34], -40, 40, o.walk, 6.5, P.ink, 0.55);
      c.lineWidth = 7; c.strokeStyle = P.ink; c.lineCap = 'round'; c.beginPath(); c.moveTo(-46, -58); c.quadraticCurveTo(-62, -48, -58, -22); c.stroke();
      c.fillStyle = col; c.fill(HRS); c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(HRS);
      c.lineWidth = 6; c.beginPath(); c.moveTo(47, -100); c.quadraticCurveTo(33, -90, 29, -70); c.stroke();
      c.fillStyle = P.ink; c.beginPath(); c.arc(60, -87, 1.8, 0, TAU); c.fill();
    }, o.dir === -1);
  }

  const wheel = (c, x, y, r, rot, n = 8, w = 3) => { c.save(); c.translate(x, y); c.rotate(rot); c.lineWidth = w; c.strokeStyle = CAP.pal.ink; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = CAP.pal.lite; c.globalAlpha *= 0.99; c.fill(); c.stroke(); c.lineWidth = w * 0.6; c.beginPath(); for (let i = 0; i < n; i++) { c.moveTo(0, 0); c.lineTo(Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r); } c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.2, 0, TAU); c.fillStyle = CAP.pal.ink; c.fill(); c.restore(); };

  function cart(c, x, y, s, o = {}) {
    const P = CAP.pal, d = o.dist || 0;
    at(c, x, y, s, () => {
      c.lineWidth = 4; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(46, -34); c.lineTo(104, -40); c.stroke();
      if (o.load) { c.save(); c.translate(0, -46); o.load(c); c.restore(); }
      poly(c, [[-56, -50], [52, -50], [46, -26], [-50, -26]], o.c || '#a5713d');
      wheel(c, 0, -20, 20, d / 20);
    }, o.dir === -1);
  }
  function plough(c, x, y, s) {
    const P = CAP.pal;
    at(c, x, y, s, () => { c.lineWidth = 5; c.strokeStyle = P.ink; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, -30); c.lineTo(0, -16); c.lineTo(-34, -42); c.stroke(); poly(c, [[-4, -16], [22, -18], [6, 6], [-12, 4]], P.mid, 2); });
  }

  /* 蒸汽机车，车头朝右；dist 决定轮子转多少 */
  function loco(c, x, y, s, o = {}) {
    const P = CAP.pal, d = o.dist || 0, t = o.t || 0;
    at(c, x, y, s, () => {
      smoke(c, 62, -108, t, { n: 9, r0: 7, r1: 34, rise: 90, wind: -260, speed: 0.3, color: o.smoke || P.lite, a: 0.9 });
      box(c, 54, -104, 16, 40, P.ink); poly(c, [[48, -112], [76, -112], [70, -100], [54, -100]], P.ink);
      const b = new Path2D(); b.rect(-30, -70, 104, 36); c.fillStyle = o.c || P.acc; c.fill(b); c.save(); c.globalAlpha *= 0.5; c.fillStyle = hatch(c, P.ink, 5, 1.2, 0); c.fillRect(-30, -52, 104, 18); c.restore(); c.lineWidth = 2.6; c.strokeStyle = P.ink; c.stroke(b);
      c.fillStyle = P.acc2 || P.lite; for (const xx of [-6, 18, 42]) { c.fillRect(xx, -70, 5, 36); }
      c.beginPath(); c.arc(8, -74, 9, Math.PI, 0); c.fillStyle = P.acc2 || P.mid; c.fill(); c.stroke();
      box(c, -70, -98, 42, 64, P.deep); box(c, -62, -90, 22, 20, P.lite, 2); box(c, -76, -104, 54, 8, P.ink);
      box(c, -76, -36, 156, 10, P.ink);
      wheel(c, -48, -22, 22, d / 22); wheel(c, 4, -22, 22, d / 22); wheel(c, 52, -14, 14, d / 14, 6);
      const a = d / 22; c.lineWidth = 5; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(-48 + Math.cos(a) * 12, -22 + Math.sin(a) * 12); c.lineTo(4 + Math.cos(a) * 12, -22 + Math.sin(a) * 12); c.lineTo(58, -30); c.stroke();
      poly(c, [[80, -28], [98, -4], [78, -4]], P.ink, 0);
    });
  }
  function wagon(c, x, y, s, o = {}) {
    const P = CAP.pal, d = o.dist || 0;
    at(c, x, y, s, () => {
      if (o.load) { c.save(); c.translate(0, -52); o.load(c); c.restore(); }
      box(c, -62, -56, 124, 34, o.c || P.mid); c.save(); c.globalAlpha *= 0.4; c.fillStyle = hatch(c, P.ink, 12, 1.3, 90); c.fillRect(-62, -56, 124, 34); c.restore();
      c.lineWidth = 5; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(-76, -26); c.lineTo(76, -26); c.stroke();
      wheel(c, -38, -13, 13, d / 13, 6); wheel(c, 38, -13, 13, d / 13, 6);
    });
  }
  function carriage(c, x, y, s, o = {}) {
    const P = CAP.pal, d = o.dist || 0;
    at(c, x, y, s, () => {
      c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(44, -30); c.lineTo(100, -40); c.stroke();
      const b = P2('M-48,-84 L30,-84 L30,-56 L48,-52 L40,-28 Q0,-18 -40,-28 L-50,-56 Z'); shape(c, b, { fill: o.c || P.acc2 || P.acc, stroke: P.ink, lw: 2.6 });
      box(c, -34, -76, 24, 22, P.lite, 2); box(c, 2, -76, 20, 22, P.lite, 2);
      wheel(c, -34, -20, 20, d / 20); wheel(c, 32, -15, 15, d / 15);
    });
  }
  function car(c, x, y, s, o = {}) {
    const P = CAP.pal, d = o.dist || 0;
    at(c, x, y, s, () => {
      if (o.kind === 'T') { box(c, -50, -52, 88, 24, P.ink, 2); box(c, -46, -86, 56, 6, P.ink, 2); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(-42, -84); c.lineTo(-42, -50); c.moveTo(8, -84); c.lineTo(14, -50); c.stroke(); box(c, 20, -46, 34, 18, P.ink, 2); c.beginPath(); c.arc(56, -40, 5, 0, TAU); c.fillStyle = P.acc; c.fill(); c.stroke(); }
      else if (o.kind === 'truck') { box(c, -78, -74, 104, 50, o.c || P.lite); poly(c, [[30, -60], [56, -60], [70, -40], [72, -22], [30, -22]], P.acc); poly(c, [[38, -54], [53, -54], [62, -40], [38, -40]], P.lite, 1.8); }
      else { const b = P2('M-66,-20 L-64,-38 L-42,-42 L-24,-62 L20,-62 L40,-42 L62,-36 L66,-20 Z'); shape(c, b, { fill: o.c || P.acc, stroke: P.ink, lw: 2.6 }); poly(c, [[-32, -43], [-20, -56], [-3, -56], [-3, -43]], P.lite, 1.8); poly(c, [[4, -43], [4, -56], [17, -56], [30, -43]], P.lite, 1.8); }
      const r = o.kind === 'T' ? 17 : 14, wx = o.kind === 'truck' ? [-52, 50] : [-38, 38];
      for (const xx of wx) wheel(c, xx, -r, r, d / r, o.kind === 'T' ? 10 : 5, o.kind === 'T' ? 3 : 5);
    });
  }

  Object.assign(CAP.art, { ship, steamer, sheep, ox, horse, cart, plough, loco, wagon, carriage, car, wheel });
})();
