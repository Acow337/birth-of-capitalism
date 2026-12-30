/* 地方：房子、城堡、工厂、银行、树和烟。原点都在地面中点。 */
(function () {
  'use strict';
  const CAP = window.CAP;
  const { TAU, DEG, clamp, lerp, alpha, mix, hash, fract } = CAP.u;
  const { hatch, shape, P2, roundRect, text } = CAP.ink;

  const box = (c, x, y, w, h, fill, lw = 2.4) => { c.beginPath(); c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } c.lineWidth = lw; c.strokeStyle = CAP.pal.ink; c.lineJoin = 'round'; c.stroke(); };
  const poly = (c, pts, fill, lw = 2.4) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = CAP.pal.ink; c.lineJoin = 'round'; c.stroke(); } };
  const shade = (c, x, y, w, h, a = 0.35, gap = 6, ang = -45) => { c.save(); c.globalAlpha *= a; c.fillStyle = hatch(c, CAP.pal.ink, gap, 1.3, ang); c.fillRect(x, y, w, h); c.restore(); };
  const at = (c, x, y, s, fn, flip) => { c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); fn(c); c.restore(); };

  /* 烟：一串由小变大的圆，雕刻味的弧线勾边 */
  function smoke(c, x, y, t, o = {}) {
    const n = o.n || 7, sp = o.speed || 0.12, rise = o.rise || 170, wind = o.wind === undefined ? 70 : o.wind, r0 = o.r0 || 7, r1 = o.r1 || 34, amt = o.amt === undefined ? 1 : o.amt;
    if (amt <= 0.01) return;
    c.save();
    const base = c.globalAlpha;
    for (let i = 0; i < n; i++) {
      const p = fract(t * sp + i / n + (o.seed || 0)), q = Math.pow(p, 0.8);
      const xx = x + wind * p * p + Math.sin(p * 7 + i * 2 + (o.seed || 0) * 9) * 9 * p, yy = y - rise * q, r = lerp(r0, r1, q);
      const a = clamp(p * 8) * (1 - p) * (o.a || 0.85) * amt;
      c.globalAlpha = base * a;
      c.beginPath(); c.arc(xx, yy, r, 0, TAU); c.fillStyle = o.color || CAP.pal.mid; c.fill();
      if (o.line !== false) {
        c.lineWidth = 1.5; c.strokeStyle = o.lc || CAP.pal.ink; c.beginPath();
        c.arc(xx, yy, r, 0.3, 2.5); c.moveTo(xx + Math.cos(0.5) * r * 0.66, yy + Math.sin(0.5) * r * 0.66); c.arc(xx, yy, r * 0.66, 0.5, 2.1); c.stroke();
      }
    }
    c.restore();
  }

  function tree(c, x, y, s, o = {}) {
    const P = CAP.pal, sw = Math.sin((o.t || 0) * 1.3 + x * 0.01) * 1.6;
    at(c, x, y, s, () => {
      const leaf = o.c || P.deep;
      if (o.kind === 'pine') {
        c.fillStyle = P.ink; c.fillRect(-3, -14, 6, 14);
        for (let i = 0; i < 3; i++) poly(c, [[-24 + i * 5, -12 - i * 20], [24 - i * 5, -12 - i * 20], [sw * (i + 1) * 0.4, -52 - i * 20]], leaf, 2);
        return;
      }
      if (o.kind === 'palm') {
        c.lineWidth = 7; c.strokeStyle = P.ink; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -44, 4 + sw, -88); c.stroke();
        for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.44; c.beginPath(); c.moveTo(4 + sw, -88); c.quadraticCurveTo(4 + sw + Math.cos(a) * 26, -88 + Math.sin(a) * 34, 4 + sw + Math.cos(a) * 46, -88 + Math.sin(a) * 22 + 14); c.quadraticCurveTo(4 + sw + Math.cos(a) * 22, -88 + Math.sin(a) * 22, 4 + sw, -88); c.fillStyle = leaf; c.fill(); c.lineWidth = 1.6; c.stroke(); }
        return;
      }
      c.fillStyle = P.ink; c.beginPath(); c.moveTo(-4, 0); c.lineTo(-3, -34); c.lineTo(3, -34); c.lineTo(5, 0); c.fill();
      const p = P2('M-30,-44 Q-38,-62 -22,-72 Q-20,-92 2,-92 Q22,-94 26,-74 Q40,-64 32,-46 Q22,-30 0,-32 Q-22,-28 -30,-44 Z');
      c.save(); c.translate(sw, 0); c.fillStyle = leaf; c.fill(p);
      c.save(); c.clip(p); c.fillStyle = hatch(c, P.ink, 5, 1.2, -45); c.globalAlpha *= 0.5; c.beginPath(); c.arc(-10, -78, 46, 0, TAU); c.rect(60, -120, -120, 110); c.fill('evenodd'); c.restore();
      c.lineWidth = 2.2; c.strokeStyle = P.ink; c.stroke(p);
      if (o.fruit) { c.fillStyle = o.fruit; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-22 + hash(i, 4) * 46, -80 + hash(i, 8) * 40, 3.2, 0, TAU); c.fill(); } }
      c.restore();
    });
  }

  function cottage(c, x, y, s, o = {}) {
    const P = CAP.pal;
    at(c, x, y, s, () => {
      if (o.smoke !== false && o.t !== undefined) smoke(c, 26, -86, o.t, { n: 5, r0: 3, r1: 15, rise: 80, wind: 32, color: P.lite, seed: x * 0.013, a: 0.8 });
      box(c, 20, -84, 11, 26, P.mid);
      box(c, -40, -42, 80, 42, o.wall || P.lite);
      c.lineWidth = 2.4; c.beginPath(); c.moveTo(-14, -42); c.lineTo(-14, 0); c.moveTo(14, -42); c.lineTo(14, 0); c.moveTo(-40, -42); c.lineTo(-14, 0); c.moveTo(40, -42); c.lineTo(14, 0); c.stroke();
      c.fillStyle = P.ink; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-8, -24); c.quadraticCurveTo(0, -31, 8, -24); c.lineTo(8, 0); c.fill();
      const roof = P2('M-50,-38 L-28,-78 Q0,-84 28,-78 L50,-38 Q0,-46 -50,-38 Z');
      shape(c, roof, { fill: o.roof || P.acc, hatch: P.ink, gap: 6, hw: 1, angle: 80, stroke: P.ink, lw: 2.4 });
      if (o.lit) { c.fillStyle = o.lit; c.fillRect(19, -30, 12, 12); c.strokeRect(19, -30, 12, 12); }
    }, o.flip);
  }

  function castle(c, x, y, s, o = {}) {
    const P = CAP.pal, st = o.c || P.mid;
    at(c, x, y, s, () => {
      const cren = (x0, y0, w, n, d = 9) => { const g = w / (n * 2 - 1); const pts = [[x0, y0 + 14]]; for (let i = 0; i < n; i++) { pts.push([x0 + i * 2 * g, y0 + 14], [x0 + i * 2 * g, y0], [x0 + (i * 2 + 1) * g, y0]); if (i < n - 1) pts.push([x0 + (i * 2 + 1) * g, y0 + d]); if (i < n - 1) pts.push([x0 + (i * 2 + 2) * g, y0 + d]); } pts.push([x0 + w, y0 + 14]); poly(c, pts, st); };
      box(c, -110, -84, 220, 84, st); shade(c, -110, -84, 220, 84, 0.25, 9);
      cren(-110, -98, 220, 9);
      for (const [tx, w, h] of [[-128, 52, 142], [76, 52, 142], [-32, 64, 196]]) { box(c, tx, -h, w, h, st); shade(c, tx, -h, w * 0.42, h, 0.45, 6); cren(tx - 5, -h - 14, w + 10, 4); c.fillStyle = P.ink; c.fillRect(tx + w / 2 - 3, -h + 26, 6, 18); c.fillRect(tx + w / 2 - 3, -h + 66, 6, 18); }
      c.fillStyle = P.ink; c.beginPath(); c.moveTo(-18, 0); c.lineTo(-18, -34); c.quadraticCurveTo(0, -58, 18, -34); c.lineTo(18, 0); c.fill();
      c.lineWidth = 3; c.beginPath(); c.moveTo(0, -210); c.lineTo(0, -262); c.stroke();
      const f = (o.t || 0) * 3, fl = new Path2D(); fl.moveTo(0, -262); fl.quadraticCurveTo(18, -270 + Math.sin(f) * 5, 44, -256 + Math.sin(f + 1) * 6); fl.lineTo(30, -246 + Math.sin(f + 1) * 4); fl.lineTo(44, -234 + Math.sin(f + 1) * 6); fl.quadraticCurveTo(18, -246 + Math.sin(f) * 5, 0, -238); fl.closePath();
      shape(c, fl, { fill: o.flag || P.acc2, stroke: P.ink, lw: 2.2 });
    });
  }

  function church(c, x, y, s, o = {}) {
    const P = CAP.pal;
    at(c, x, y, s, () => {
      box(c, -20, -50, 92, 50, o.wall || P.lite); shade(c, -20, -50, 92, 50, 0.22, 8);
      poly(c, [[-26, -48], [-4, -82], [60, -82], [80, -48]], o.roof || P.deep); shade(c, -10, -80, 74, 30, 0.35, 5, 70);
      box(c, -48, -96, 34, 96, o.wall || P.lite); shade(c, -48, -96, 13, 96, 0.45, 5);
      poly(c, [[-53, -94], [-31, -166], [-9, -94]], o.roof || P.deep);
      c.lineWidth = 3.4; c.beginPath(); c.moveTo(-31, -188); c.lineTo(-31, -164); c.moveTo(-39, -180); c.lineTo(-23, -180); c.stroke();
      c.fillStyle = P.ink;
      for (const xx of [4, 28, 52]) { c.beginPath(); c.moveTo(xx - 5, -12); c.lineTo(xx - 5, -30); c.quadraticCurveTo(xx, -40, xx + 5, -30); c.lineTo(xx + 5, -12); c.fill(); }
      c.beginPath(); c.arc(-31, -76, 6, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-38, 0); c.lineTo(-38, -22); c.quadraticCurveTo(-31, -32, -24, -22); c.lineTo(-24, 0); c.fill();
    }, o.flip);
  }

  function windmill(c, x, y, s, o = {}) {
    const P = CAP.pal;
    at(c, x, y, s, () => {
      poly(c, [[-26, 0], [-16, -86], [16, -86], [26, 0]], o.wall || P.lite); c.save(); c.beginPath(); c.moveTo(-26, 0); c.lineTo(-16, -86); c.lineTo(0, -86); c.lineTo(-4, 0); c.clip(); shade(c, -30, -90, 40, 90, 0.4, 6); c.restore();
      poly(c, [[-20, -84], [0, -108], [20, -84]], o.roof || P.acc2 || P.deep);
      c.fillStyle = P.ink; c.fillRect(-6, -20, 12, 20); c.fillRect(-4, -58, 8, 10);
      c.save(); c.translate(0, -88); c.rotate((o.t || 0) * (o.spin === undefined ? 0.8 : o.spin) + 0.3);
      for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -66); c.stroke(); box(c, 2, -64, 13, 48, P.lite, 1.8); c.lineWidth = 1.1; c.beginPath(); for (let k = 1; k < 6; k++) { c.moveTo(2, -64 + k * 8); c.lineTo(15, -64 + k * 8); } c.stroke(); }
      c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fillStyle = P.ink; c.fill(); c.restore();
    });
  }

  /* 临街房子：gable = step | bell | flat | tri */
  function townhouse(c, x, y, w, h, o = {}) {
    const P = CAP.pal, fill = o.c || P.mid, g = o.gable || 'step', top = o.gh || w * 0.55;
    c.save(); c.translate(x, y);
    c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -h);
    if (g === 'step') { const n = 4; for (let i = 0; i < n; i++) { c.lineTo(-w / 2 + (w * 0.42 * i) / n, -h - (top * (i + 1)) / n); c.lineTo(-w / 2 + (w * 0.42 * (i + 1)) / n, -h - (top * (i + 1)) / n); } for (let i = n - 1; i >= 0; i--) { c.lineTo(w / 2 - (w * 0.42 * (i + 1)) / n, -h - (top * (i + 1)) / n); c.lineTo(w / 2 - (w * 0.42 * i) / n, -h - (top * (i + 1)) / n); } }
    else if (g === 'bell') { c.bezierCurveTo(-w * 0.44, -h - top * 0.5, -w * 0.16, -h - top * 0.3, -w * 0.16, -h - top); c.quadraticCurveTo(0, -h - top * 1.3, w * 0.16, -h - top); c.bezierCurveTo(w * 0.16, -h - top * 0.3, w * 0.44, -h - top * 0.5, w / 2, -h); }
    else if (g === 'tri') c.lineTo(0, -h - top);
    c.lineTo(w / 2, -h); c.lineTo(w / 2, 0); c.closePath();
    c.fillStyle = fill; c.fill(); c.lineWidth = o.lw || 2.4; c.strokeStyle = P.ink; c.lineJoin = 'round'; c.stroke();
    shade(c, -w / 2, -h, w * 0.3, h, 0.3, 6);
    const cols = o.cols || 3, rows = o.rows || 3, gw = w / cols, gh = (h - (o.door === false ? 0 : 34)) / rows;
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
      const xx = -w / 2 + gw * (i + 0.5), yy = -h + gh * (r + 0.5) + 2, lit = o.lit && hash(r * 7 + i, x) < o.lit;
      c.fillStyle = lit ? o.litc || P.acc : o.win || P.lite; c.beginPath(); c.rect(xx - gw * 0.24, yy - gh * 0.3, gw * 0.48, gh * 0.6); c.fill(); c.lineWidth = 1.6; c.stroke();
      c.lineWidth = 1; c.beginPath(); c.moveTo(xx, yy - gh * 0.3); c.lineTo(xx, yy + gh * 0.3); c.moveTo(xx - gw * 0.24, yy); c.lineTo(xx + gw * 0.24, yy); c.stroke();
    }
    if (g !== 'flat' && o.attic !== false) { c.fillStyle = P.ink; c.beginPath(); c.arc(0, -h - top * 0.34, w * 0.08, 0, TAU); c.fill(); }
    if (o.door !== false) { c.fillStyle = o.doorc || P.ink; c.fillRect(-w * 0.12, -30, w * 0.24, 30); }
    c.restore();
  }

  /* 工厂：多层厂房 + 烟囱 */
  function factory(c, x, y, s, o = {}) {
    const P = CAP.pal, wall = o.c || P.mid, fl = o.floors || 4, cols = o.cols || 7, W = cols * 24 + 14, H = fl * 32 + 10;
    at(c, x, y, s, () => {
      const cx = W / 2 + 22, ch = o.ch || H + 70;
      if (o.t !== undefined && o.amt !== 0) smoke(c, cx, -ch - 4, o.t, { n: o.n || 7, r0: 9, r1: 42, rise: 170, wind: 110, color: o.smoke || P.mid, seed: o.seed || x * 0.007, amt: o.amt });
      poly(c, [[cx - 14, 0], [cx - 9, -ch], [cx + 9, -ch], [cx + 14, 0]], o.chim || P.acc2 || P.deep); shade(c, cx - 13, -ch, 11, ch, 0.45, 5);
      box(c, cx - 12, -ch - 6, 24, 9, o.chim || P.acc2 || P.deep);
      box(c, -W / 2, -H, W, H, wall); shade(c, -W / 2, -H, 40, H, 0.35, 6);
      if (o.saw) { for (let i = 0; i < cols / 2; i++) poly(c, [[-W / 2 + i * 48, -H], [-W / 2 + i * 48, -H - 26], [-W / 2 + Math.min(W, (i + 1) * 48), -H]], wall); }
      else poly(c, [[-W / 2 - 6, -H], [-W / 2 + 20, -H - 26], [W / 2 - 20, -H - 26], [W / 2 + 6, -H]], o.roof || P.deep);
      for (let r = 0; r < fl; r++) for (let i = 0; i < cols; i++) {
        const lit = hash(r * 13 + i, (o.seed || 0) + 5) < (o.lit === undefined ? 0.6 : o.lit);
        c.fillStyle = lit ? o.litc || P.acc : P.lite; c.beginPath(); c.rect(-W / 2 + 14 + i * 24, -H + 12 + r * 32, 13, 18); c.fill(); c.lineWidth = 1.5; c.stroke();
      }
      c.fillStyle = P.ink; c.fillRect(-10, -24, 20, 24);
    }, o.flip);
  }

  /* 银行：山花 + 柱子 */
  function bank(c, x, y, s, o = {}) {
    const P = CAP.pal, w = o.c || P.lite;
    at(c, x, y, s, () => {
      box(c, -92, -8, 184, 8, w); box(c, -84, -16, 168, 8, w);
      box(c, -74, -92, 148, 76, o.back || P.tint); shade(c, -74, -92, 148, 76, 0.3, 6);
      if (o.door !== false) { c.fillStyle = P.ink; const d = o.shut === undefined ? 1 : 1 - o.shut; c.fillRect(-13, -58, 26, 42); if (o.shut) { c.fillStyle = P.mid; c.fillRect(-13, -58, 26, 42 * o.shut); c.lineWidth = 1; c.strokeStyle = P.ink; c.beginPath(); for (let i = 0; i < 8 * o.shut; i++) { c.moveTo(-13, -58 + i * 5.4); c.lineTo(13, -58 + i * 5.4); } c.stroke(); } }
      for (const xx of [-66, -40, 26, 52]) { box(c, xx, -88, 14, 72, w); shade(c, xx, -88, 5, 72, 0.6, 3, 90); box(c, xx - 3, -92, 20, 6, w, 1.8); }
      box(c, -84, -104, 168, 13, w);
      poly(c, [[-90, -104], [0, -146], [90, -104]], w); poly(c, [[-62, -109], [0, -138], [62, -109]], P.tint, 1.6);
      if (o.sign) text(c, o.sign, 0, -117, { size: o.signs || 17, font: 'song', weight: 900, raw: true });
    });
  }

  function tower(c, x, y, w, h, o = {}) {
    const P = CAP.pal; c.save(); c.translate(x, y);
    box(c, -w / 2, -h, w, h, o.c || P.deep); shade(c, -w / 2, -h, w * 0.34, h, 0.35, 6);
    const cols = o.cols || 4, rows = o.rows || Math.round(h / 18), gw = w / cols, gh = h / rows;
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { c.fillStyle = hash(r * 11 + i, x) < (o.lit === undefined ? 0.5 : o.lit) ? o.litc || P.acc2 || P.acc : alpha(P.lite, 0.5); c.fillRect(-w / 2 + gw * i + gw * 0.24, -h + gh * r + gh * 0.26, gw * 0.52, gh * 0.48); }
    if (o.spire) { c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, -h); c.lineTo(0, -h - o.spire); c.stroke(); }
    c.restore();
  }

  /* 市场摊位 */
  function stall(c, x, y, s, o = {}) {
    const P = CAP.pal, a = o.c || P.acc, b = o.c2 || P.lite;
    at(c, x, y, s, () => {
      c.lineWidth = 4; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(-58, 0); c.lineTo(-58, -92); c.moveTo(58, 0); c.lineTo(58, -92); c.stroke();
      box(c, -64, -34, 128, 34, o.table || P.mid); shade(c, -64, -34, 128, 34, 0.3, 7);
      const n = 8, w = 140 / n;
      for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(-70 + i * w + 8 - (i / n) * 16 + 0, -118); c.lineTo(-70 + (i + 1) * w + 8 - ((i + 1) / n) * 16, -118); c.lineTo(-74 + (i + 1) * (148 / n), -84); c.arc(-74 + (i + 0.5) * (148 / n), -84, 74 / n, 0, Math.PI); c.closePath(); c.fillStyle = i % 2 ? a : b; c.fill(); c.lineWidth = 2; c.strokeStyle = P.ink; c.stroke(); }
      if (o.draw) o.draw(c);
    });
  }

  /* 起伏的山坡：返回地面高度函数，方便把东西放上去 */
  function hills(c, x0, x1, base, amp, o = {}) {
    const f = (x) => base + Math.sin(x * (o.f || 0.004) + (o.ph || 0)) * amp + Math.sin(x * (o.f || 0.004) * 2.3 + (o.ph || 0) * 1.7) * amp * 0.35;
    const p = new Path2D(); p.moveTo(x0, o.bottom || 1400);
    for (let x = x0; x <= x1; x += 20) p.lineTo(x, f(x));
    p.lineTo(x1, o.bottom || 1400); p.closePath();
    shape(c, p, { fill: o.fill || CAP.pal.tint, hatch: o.hatch, gap: o.gap, hw: o.hw, angle: o.angle, stroke: o.stroke, lw: o.lw || 2.4 });
    return f;
  }

  Object.assign(CAP.art, { box, poly, shade, at, smoke, tree, cottage, castle, church, windmill, townhouse, factory, bank, tower, stall, hills });
})();
