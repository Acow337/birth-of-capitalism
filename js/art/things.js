/* 物件：硬币、账本、票据、货物。硬币是全片主角，每个时代换一副面孔。 */
(function () {
  'use strict';
  const CAP = window.CAP;
  const { TAU, DEG, clamp, lerp, alpha, mix, hash } = CAP.u;
  const { hatch, text, P2, FONT, roundRect } = CAP.ink;

  const SILVER = { face: '#f3f5f4', shade: '#b9c2c6', edge: '#8d999f', ink: '#20292d' };
  const GOLD = { face: '#ffd964', shade: '#dfa227', edge: '#a8730f', ink: '#3c2503' };

  /* 币面图案：都画在半径为 1 的圆里 */
  const FACE = {
    /* 中世纪便士：长十字与四角的小圆珠 */
    penny(c) {
      c.lineWidth = 0.13; c.beginPath(); c.moveTo(0, -0.93); c.lineTo(0, 0.93); c.moveTo(-0.93, 0); c.lineTo(0.93, 0); c.stroke();
      c.beginPath(); c.arc(0, 0, 0.6, 0, TAU); c.lineWidth = 0.035; c.stroke();
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (const [px, py] of [[0.2, 0.2], [0.38, 0.18], [0.18, 0.38]]) { c.beginPath(); c.arc(px * sx, py * sy, 0.065, 0, TAU); c.fill(); }
    },
    /* 国王正面像 */
    king(c) {
      c.beginPath(); c.ellipse(0, 0.1, 0.24, 0.32, 0, 0, TAU); c.lineWidth = 0.05; c.stroke();
      c.fill(P2('M-0.3,-0.16 L-0.36,-0.52 L-0.17,-0.32 L0,-0.58 L0.17,-0.32 L0.36,-0.52 L0.3,-0.16 Z'));
      for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 0.38, 0.05, 0.1, 0, TAU); c.arc(s * 0.4, 0.26, 0.1, 0, TAU); c.fill(); c.beginPath(); c.arc(s * 0.09, 0.06, 0.035, 0, TAU); c.fill(); }
      c.beginPath(); c.moveTo(-0.09, 0.26); c.lineTo(0.09, 0.26); c.stroke();
    },
    /* 弗罗林：百合花 */
    florin(c) {
      c.fill(P2('M0,-0.68 C0.2,-0.42 0.2,-0.14 0.07,0.14 L-0.07,0.14 C-0.2,-0.14 -0.2,-0.42 0,-0.68 Z'));
      for (const s of [1, -1]) { c.save(); c.scale(s, 1); c.fill(P2('M0.11,0.12 C0.18,-0.2 0.44,-0.46 0.6,-0.26 C0.7,-0.08 0.56,0.06 0.46,-0.02 C0.52,-0.14 0.36,-0.14 0.26,0.12 Z M0.06,0.24 C0.12,0.42 0.28,0.52 0.36,0.42 C0.32,0.6 0.1,0.56 0.02,0.34 Z')); c.restore(); }
      c.fillRect(-0.3, 0.15, 0.6, 0.085);
      c.fill(P2('M-0.06,0.23 L0.06,0.23 L0.05,0.66 L0,0.74 L-0.05,0.66 Z'));
    },
    /* 西班牙银元：赫拉克勒斯双柱与海浪 */
    real(c) {
      for (const s of [-1, 1]) { c.fillRect(s * 0.4 - 0.07, -0.42, 0.14, 0.74); c.fillRect(s * 0.4 - 0.12, -0.48, 0.24, 0.08); c.fillRect(s * 0.4 - 0.12, 0.3, 0.24, 0.07); c.fill(P2(`M${s * 0.4 - 0.1},-0.5 l0,-0.13 l0.05,0.06 l0.05,-0.1 l0.05,0.1 l0.05,-0.06 l0,0.13 Z`)); }
      c.lineWidth = 0.05;
      for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = -0.62; x <= 0.62; x += 0.04) { const y = 0.44 + i * 0.1 + Math.sin(x * 16 + i) * 0.03; if (Math.hypot(x, y) > 0.82) continue; if (x === -0.62) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); }
      glyph(c, '8', 0, -0.05, 0.62);
    },
    voc(c) {
      c.lineWidth = 0.12; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(-0.44, -0.5); c.lineTo(0, 0.52); c.lineTo(0.44, -0.5); c.stroke();
      c.lineWidth = 0.085; c.beginPath(); c.arc(-0.3, 0.08, 0.2, 0, TAU); c.stroke(); c.beginPath(); c.arc(0.32, 0.08, 0.2, 0.9, TAU - 0.9); c.stroke();
    },
    pound(c) { glyph(c, '£', 0, 0.02, 1.25); },
    dollar(c) { glyph(c, '$', 0, 0.02, 1.2); },
    yuan(c) { glyph(c, '¥', 0, 0.02, 1.15); },
    M(c) { glyph(c, 'M', 0, 0.03, 1.0); },
    digital(c) {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (hash(i * 7 + j, 3) > 0.42 && Math.hypot(i - 2.5, j - 2.5) < 3.2) c.fillRect(-0.55 + i * 0.19, -0.55 + j * 0.19, 0.14, 0.14);
    },
    blank() {}
  };
  function glyph(c, ch, x, y, size) {
    c.save(); c.translate(x, y); c.scale(0.01, 0.01);
    c.font = `700 ${size * 100}px ${FONT.num}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 0, 0); c.restore();
  }

  function coin(c, x, y, r, o = {}) {
    const m = o.gold ? GOLD : SILVER, flip = o.flip || 0, cosF = Math.cos(flip), w = Math.max(0.035, Math.abs(cosF));
    const thick = r * 0.17 * Math.abs(Math.sin(flip)) * (Math.sin(flip) * cosF > 0 ? -1 : 1);
    c.save();
    c.translate(x, y);
    if (o.rot) c.rotate(o.rot);
    if (o.a !== undefined) c.globalAlpha *= o.a;
    /* 币边 */
    if (Math.abs(thick) > 0.3) {
      c.fillStyle = m.edge;
      c.beginPath();
      c.ellipse(thick, 0, r * w, r, 0, 0, TAU);
      c.rect(Math.min(0, thick), -r, Math.abs(thick), 0);
      c.fill();
      c.fillRect(Math.min(0, thick), -r, Math.abs(thick), r * 2);
      c.lineWidth = Math.max(1, r * 0.05); c.strokeStyle = m.ink;
      c.beginPath(); c.ellipse(thick, 0, r * w, r, 0, 0, TAU); c.stroke();
      c.beginPath(); c.moveTo(0, -r); c.lineTo(thick, -r); c.moveTo(0, r); c.lineTo(thick, r); c.stroke();
      if (r > 20) { c.lineWidth = Math.max(0.6, r * 0.018); c.globalAlpha *= 0.6; c.beginPath(); for (let i = -9; i <= 9; i++) { const yy = Math.sin(i / 9 * 1.45) * r; const xx = Math.cos(i / 9 * 1.45) * r * w * Math.sign(thick); c.moveTo(xx, yy); c.lineTo(xx + thick, yy); } c.stroke(); c.globalAlpha /= 0.6; }
    }
    c.scale(w * r, r);
    c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fillStyle = m.face; c.fill();
    c.save();
    c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.clip();
    c.beginPath(); c.arc(-0.22, -0.26, 1.06, 0, TAU); c.rect(1.4, -1.4, -2.8, 2.8);
    c.fillStyle = m.shade; c.globalAlpha *= 0.75; c.fill('evenodd');
    c.restore();
    c.strokeStyle = m.ink; c.lineWidth = o.simple ? 0.16 : 0.075;
    c.beginPath(); c.arc(0, 0, 0.965, 0, TAU); c.stroke();
    c.fillStyle = m.ink; c.lineCap = 'butt';
    const type = cosF < 0 && o.back ? o.back : o.type || 'penny';
    if (!o.simple) {
      c.lineWidth = 0.022; c.beginPath(); c.arc(0, 0, 0.8, 0, TAU); c.stroke();
      if (r > 26) {
        c.beginPath();
        const n = r > 90 ? 64 : 36;
        for (let i = 0; i < n; i++) { const a = (i / n) * TAU; c.moveTo(Math.cos(a) * 0.9 + 0.02, Math.sin(a) * 0.9); c.arc(Math.cos(a) * 0.9, Math.sin(a) * 0.9, r > 90 ? 0.018 : 0.028, 0, TAU); }
        c.fill();
      }
      c.save(); c.scale(0.8, 0.8); (FACE[type] || FACE.blank)(c); c.restore();
    } else if (type !== 'none') { c.save(); c.scale(0.86, 0.86); (type === 'penny' ? (k) => { k.lineWidth = 0.17; k.beginPath(); k.moveTo(0, -0.7); k.lineTo(0, 0.7); k.moveTo(-0.7, 0); k.lineTo(0.7, 0); k.stroke(); } : FACE[type] || FACE.blank)(c); c.restore(); }
    /* 高光扫过 */
    if (o.shine) {
      const s = o.shine * 3.4 - 1.7;
      c.save(); c.beginPath(); c.arc(0, 0, 0.96, 0, TAU); c.clip(); c.rotate(-0.5); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(s, -1.6, 0.26, 3.2); c.fillRect(s + 0.36, -1.6, 0.08, 3.2); c.restore();
    }
    c.restore();
  }

  /* 一摞硬币，侧面看 */
  function stack(c, x, y, n, o = {}) {
    const r = o.r || 20, t = o.t || r * 0.42, m = o.gold ? GOLD : SILVER, ry = r * 0.3;
    const full = Math.floor(n), rest = n - full;
    c.save();
    c.lineWidth = o.lw || 1.6;
    c.strokeStyle = m.ink;
    for (let i = 0; i < full + (rest > 0.02 ? 1 : 0); i++) {
      const last = i >= full, dy = last ? (1 - rest) * -46 : 0;
      const yy = y - i * t + dy, xx = x + (hash(i, o.seed || 1) - 0.5) * r * 0.16;
      if (last) c.globalAlpha *= clamp(rest * 3);
      c.beginPath(); c.ellipse(xx, yy, r, ry, 0, 0, Math.PI); c.lineTo(xx - r, yy - t); c.ellipse(xx, yy - t, r, ry, 0, Math.PI, TAU, true); c.closePath();
      c.fillStyle = m.shade; c.fill(); c.stroke();
      c.beginPath(); c.ellipse(xx, yy - t, r, ry, 0, 0, TAU); c.fillStyle = m.face; c.fill(); c.stroke();
    }
    c.restore();
    return y - full * t;
  }

  /* 摊开的账本；rows: [{l:'文字', r:'文字', p:0..1}] 分左右两页 */
  function ledger(c, x, y, w, h, o = {}) {
    const P = CAP.pal, page = o.page || '#fbfaf3', ink = o.ink || '#21262b';
    c.save();
    c.translate(x, y);
    c.fillStyle = o.cover || P.acc2 || P.deep;
    c.beginPath(); roundRect(c, -w / 2 - 16, -h / 2 - 10, w + 32, h + 26, 10); c.fill();
    c.lineWidth = 3; c.strokeStyle = P.ink === '#fff' ? ink : o.edge || ink; c.stroke();
    for (const s of [-1, 1]) {
      for (let k = 2; k >= 0; k--) {
        const pg = new Path2D();
        pg.moveTo(0, -h / 2 + 8 - k * 0); pg.quadraticCurveTo(s * w * 0.22, -h / 2 - 10 + k * 3, s * (w / 2 + k * 3), -h / 2 + k * 4);
        pg.lineTo(s * (w / 2 + k * 3), h / 2 + k * 4); pg.quadraticCurveTo(s * w * 0.22, h / 2 - 10 + k * 4, 0, h / 2 + 8 + k * 2); pg.closePath();
        c.fillStyle = k ? '#dcd9cb' : page; c.fill(pg); c.lineWidth = 1.6; c.strokeStyle = ink; c.stroke(pg);
        if (!k) { c.save(); c.clip(pg); const g = c.createLinearGradient(0, 0, s * w * 0.12, 0); g.addColorStop(0, 'rgba(30,30,30,.30)'); g.addColorStop(1, 'rgba(30,30,30,0)'); c.fillStyle = g; c.fillRect(s < 0 ? -w * 0.12 : 0, -h, w * 0.12, h * 2); c.restore(); }
      }
    }
    if (o.lines !== false) {
      c.strokeStyle = alpha(ink, 0.18); c.lineWidth = 1.2; c.beginPath();
      const n = o.nl || 9, top = -h / 2 + (o.top || 74), gap = (h - (o.top || 74) - 26) / n;
      for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { c.moveTo(s * 26, top + i * gap); c.lineTo(s * (w / 2 - 22), top + i * gap); }
      c.stroke();
      c.strokeStyle = 'rgba(194,57,43,.45)'; c.beginPath();
      for (const s of [-1, 1]) { const xx = s < 0 ? -w * 0.13 : w / 2 - w * 0.13; c.moveTo(xx, -h / 2 + 50); c.lineTo(xx, h / 2 - 16); }
      c.stroke();
    }
    if (o.draw) o.draw(c, { w, h, ink });
    c.restore();
  }
  /* 逐字写出的文字 */
  function write(c, str, x, y, p, o = {}) {
    if (p <= 0) return;
    const n = Math.ceil(str.length * clamp(p));
    text(c, str.slice(0, n), x, y, { align: 'left', font: 'kai', color: '#21262b', ...o });
  }

  /* 汇票、告示、股票：一张纸 */
  function paper(c, x, y, w, h, o = {}) {
    const ink = o.ink || '#21262b';
    c.save();
    c.translate(x, y);
    c.rotate(o.rot || 0);
    if (o.sx) c.scale(o.sx, 1);
    const b = o.bend || 0;
    const p = new Path2D(`M${-w / 2},${-h / 2} Q0,${-h / 2 + b} ${w / 2},${-h / 2} L${w / 2},${h / 2} Q0,${h / 2 + b} ${-w / 2},${h / 2} Z`);
    if (o.shadow !== false) { c.save(); c.translate(w * 0.03 + 3, h * 0.03 + 4); c.fillStyle = 'rgba(0,0,0,.18)'; c.fill(p); c.restore(); }
    c.fillStyle = o.fill || '#fbf8ea'; c.fill(p);
    c.lineWidth = o.lw || 2; c.strokeStyle = ink; c.stroke(p);
    if (o.frame) { c.lineWidth = 1; c.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12); }
    if (o.lines) {
      c.strokeStyle = alpha(ink, 0.6); c.lineWidth = o.llw || 1.6; c.beginPath();
      const top = -h / 2 + h * (o.ltop || 0.3), g = (h * (0.86 - (o.ltop || 0.3))) / o.lines, L = w * 0.76, q = o.p === undefined ? 1 : o.p;
      for (let i = 0; i < o.lines; i++) { const f = clamp(q * o.lines - i) * (i === o.lines - 1 ? 0.55 : 1); if (f > 0) { c.moveTo(-L / 2, top + i * g); for (let k = 1; k <= 12 * f; k++) c.lineTo(-L / 2 + (L / 12) * k, top + i * g + Math.sin(k * 2.1 + i) * 1.1); } }
      c.stroke();
    }
    if (o.title) text(c, o.title, 0, -h / 2 + h * (o.ty || 0.17), { size: o.ts || h * 0.13, font: o.tf || 'song', weight: 900, color: o.tc || ink, raw: o.raw });
    if (o.seal) seal(c, w * 0.3, h * 0.33, Math.min(w, h) * 0.13 * o.seal, o.sealc);
    if (o.draw) o.draw(c);
    c.restore();
  }
  function seal(c, x, y, r, col = '#b5261e') {
    c.save();
    c.translate(x, y);
    const p = new Path2D();
    for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, q = r * (1 + 0.09 * Math.sin(a * 7) + 0.05 * Math.sin(a * 3)); if (i) p.lineTo(Math.cos(a) * q, Math.sin(a) * q); else p.moveTo(q, 0); }
    p.closePath();
    c.fillStyle = col; c.fill(p); c.lineWidth = r * 0.1; c.strokeStyle = mix(col, '#000000', 0.5); c.stroke(p);
    c.beginPath(); c.arc(0, 0, r * 0.66, 0, TAU); c.lineWidth = r * 0.08; c.stroke();
    c.restore();
  }

  /* —— 货物 —— */
  const st = (c, p, fill, lw = 2, ink) => { c.fillStyle = fill; c.fill(p); c.lineWidth = lw; c.strokeStyle = ink || CAP.pal.ink; c.lineJoin = 'round'; c.stroke(p); };
  const goods = {
    cloth(c, s, col) { st(c, P2('M-26,-14 Q0,-24 26,-14 L26,14 Q0,24 -26,14 Z'), col || CAP.pal.acc); c.beginPath(); c.ellipse(26, 0, 6, 14, 0, 0, TAU); c.fillStyle = CAP.pal.lite; c.fill(); c.stroke(); c.beginPath(); c.arc(26, 0, 3, 0, TAU); c.stroke(); c.lineWidth = 1; c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(-26, i * 8); c.quadraticCurveTo(0, i * 8 - 6, 19, i * 8); } c.stroke(); },
    bread(c) { st(c, P2('M-26,12 Q-32,-14 0,-16 Q32,-14 26,12 Q0,18 -26,12 Z'), '#d9a05b'); c.lineWidth = 2.4; c.beginPath(); for (const i of [-12, 0, 12]) { c.moveTo(i - 5, -10); c.lineTo(i + 3, 0); } c.stroke(); },
    cotton(c) { for (const [x, y] of [[-10, 0], [10, 0], [0, -11], [0, 7]]) { c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 2; c.strokeStyle = CAP.pal.ink; c.stroke(); } c.beginPath(); c.arc(0, -1, 10, 0, TAU); c.fillStyle = '#fff'; c.fill(); st(c, P2('M-14,14 Q0,26 14,14 Q0,17 -14,14 Z'), '#6b7f3a'); },
    bale(c) { st(c, P2('M-26,-18 L26,-18 L26,18 L-26,18 Z'), '#f2efe4'); c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -18); c.lineTo(-12, 18); c.moveTo(12, -18); c.lineTo(12, 18); c.moveTo(-26, 0); c.lineTo(26, 0); c.stroke(); },
    barrel(c, s, col) { st(c, P2('M-15,-20 L15,-20 Q23,0 15,20 L-15,20 Q-23,0 -15,-20 Z'), col || '#b07a42'); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-18, -10); c.lineTo(18, -10); c.moveTo(-18, 10); c.lineTo(18, 10); c.stroke(); },
    sugar(c) { st(c, P2('M-14,20 L-6,-18 Q0,-26 6,-18 L14,20 Q0,25 -14,20 Z'), '#ffffff'); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-10, 5); c.lineTo(9, 5); c.stroke(); },
    gun(c) { st(c, P2('M-34,8 L-30,-1 L-12,-5 L34,-7 L34,-3 L-8,1 L-18,6 L-24,14 Z'), '#6d5a48'); },
    tobacco(c) { st(c, P2('M0,22 C-22,8 -20,-16 0,-24 C20,-16 22,8 0,22 Z'), '#a8a04a'); c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 20); c.lineTo(0, -20); for (const i of [-10, -1, 8]) { c.moveTo(0, i + 4); c.lineTo(-10, i - 4); c.moveTo(0, i + 4); c.lineTo(10, i - 4); } c.stroke(); },
    porcelain(c) { st(c, P2('M-8,-24 L8,-24 L6,-14 Q24,-4 16,14 Q12,22 8,24 L-8,24 Q-12,22 -16,14 Q-24,-4 -6,-14 Z'), '#ffffff'); c.strokeStyle = '#2a62b5'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-14, 6); c.quadraticCurveTo(-6, -8, 0, 4); c.quadraticCurveTo(6, 14, 14, 2); c.stroke(); },
    silk(c) { st(c, P2('M-26,-8 Q-10,-24 6,-10 Q20,0 28,-12 L26,12 Q12,24 -4,12 Q-16,4 -28,16 Z'), '#d8527c'); c.lineWidth = 1.3; c.beginPath(); c.moveTo(-24, 4); c.quadraticCurveTo(-8, -10, 6, 2); c.quadraticCurveTo(16, 10, 26, 0); c.stroke(); },
    coal(c) { st(c, P2('M-22,14 L-18,-6 L-6,-16 L10,-13 L22,0 L20,14 L4,18 Z'), '#2b2b30'); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-14, -2); c.lineTo(-3, -9); c.lineTo(5, 0); c.moveTo(8, 8); c.lineTo(16, 2); c.stroke(); },
    wheat(c) { c.strokeStyle = CAP.pal.ink; c.lineWidth = 2; c.beginPath(); for (const a of [-0.35, -0.12, 0.12, 0.35]) { c.moveTo(0, 22); c.lineTo(Math.sin(a) * 40, 22 - Math.cos(a) * 40); } c.stroke(); for (const a of [-0.35, -0.12, 0.12, 0.35]) for (let i = 0; i < 4; i++) { const d = 24 + i * 7; c.beginPath(); c.ellipse(Math.sin(a) * d, 22 - Math.cos(a) * d, 3.4, 5.4, a, 0, TAU); c.fillStyle = CAP.pal.acc; c.fill(); c.lineWidth = 1.2; c.stroke(); } c.fillStyle = CAP.pal.acc2 || CAP.pal.ink; c.fillRect(-6, 6, 12, 5); },
    shirt(c, s, col) { st(c, P2('M-12,-24 L-34,-14 L-28,4 L-19,0 L-19,28 L19,28 L19,0 L28,4 L34,-14 L12,-24 Q0,-14 -12,-24 Z'), col || CAP.pal.lite); c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -17); c.lineTo(0, 28); c.stroke(); for (const y of [-6, 4, 14, 23]) { c.beginPath(); c.arc(4, y, 1.4, 0, TAU); c.fillStyle = CAP.pal.ink; c.fill(); } },
    gear(c, s, col, rot = 0) { c.save(); c.rotate(rot); c.beginPath(); const n = 10; for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * TAU, r = i % 4 < 2 ? 26 : 20; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = col || CAP.pal.mid; c.fill(); c.lineWidth = 2; c.strokeStyle = CAP.pal.ink; c.stroke(); c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fillStyle = CAP.pal.paper; c.fill(); c.stroke(); c.restore(); },
    pin(c) { c.lineWidth = 2; c.strokeStyle = CAP.pal.ink; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 14); c.stroke(); c.beginPath(); c.arc(0, -13, 3.6, 0, TAU); c.fillStyle = CAP.pal.acc; c.fill(); c.lineWidth = 1.2; c.stroke(); },
    cup(c, s, col, t = 0) { st(c, P2('M-18,-10 L18,-10 Q17,16 4,18 L-4,18 Q-17,16 -18,-10 Z'), CAP.pal.lite); c.beginPath(); c.arc(20, 0, 7, -1.4, 1.5); c.lineWidth = 3; c.stroke(); c.beginPath(); c.ellipse(0, -10, 18, 4.6, 0, 0, TAU); c.fillStyle = col || '#4a2a16'; c.fill(); c.lineWidth = 2; c.stroke(); c.lineWidth = 1.8; c.beginPath(); for (const i of [-6, 4]) { c.moveTo(i, -18); c.quadraticCurveTo(i + 6 * Math.sin(t * 2), -26, i, -34); } c.stroke(); },
    house(c, s, col) { st(c, P2('M-24,-2 L0,-24 L24,-2 L24,22 L-24,22 Z'), col || CAP.pal.lite); st(c, P2('M-30,0 L0,-28 L30,0 L24,3 L0,-19 L-24,3 Z'), CAP.pal.acc2 || CAP.pal.acc); c.fillStyle = CAP.pal.ink; c.fillRect(-6, 6, 12, 16); }
  };
  function good(c, kind, x, y, s = 1, col, a) {
    c.save(); c.translate(x, y); c.scale(s, s); if (a !== undefined) c.globalAlpha *= a;
    c.lineCap = 'round';
    goods[kind](c, s, col, a); c.restore();
  }

  /* 箱子：open 0..1 */
  function chest(c, x, y, s, open, o = {}) {
    const P = CAP.pal, ink = P.ink;
    c.save(); c.translate(x, y); c.scale(s, s);
    const wood = o.wood || '#a5713d', iron = o.iron || ink;
    /* 盖子 */
    c.save(); c.translate(0, -52);
    const k = Math.cos(open * 1.9), up = Math.sin(open * 1.9);
    if (k > 0) { c.beginPath(); c.moveTo(-64, 0); c.lineTo(-64, -12 * k - 30 * up); c.quadraticCurveTo(0, -44 * k - 46 * up, 64, -12 * k - 30 * up); c.lineTo(64, 0); c.closePath(); c.fillStyle = wood; c.fill(); c.lineWidth = 3; c.strokeStyle = ink; c.stroke(); }
    else { c.beginPath(); c.rect(-64, -34 * up, 128, 34 * up); c.fillStyle = mix(wood, '#000000', 0.45); c.fill(); c.lineWidth = 3; c.strokeStyle = ink; c.stroke(); }
    c.restore();
    if (open > 0.4 && o.inside) o.inside(c);
    c.beginPath(); c.rect(-64, -52, 128, 52); c.fillStyle = wood; c.fill(); c.lineWidth = 3; c.strokeStyle = ink; c.stroke();
    c.fillStyle = hatch(c, ink, 9, 1.2, 0); c.globalAlpha *= 0.5; c.fillRect(-64, -52, 128, 52); c.globalAlpha /= 0.5;
    c.fillStyle = iron; for (const xx of [-46, 34]) c.fillRect(xx, -52, 12, 52);
    c.beginPath(); c.arc(0, -36, 9, 0, TAU); c.fillStyle = '#e0a72e'; c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -37, 2.6, 0, TAU); c.fillStyle = ink; c.fill(); c.fillRect(-1.4, -37, 2.8, 8);
    c.restore();
  }

  Object.assign(CAP.art, { coin, stack, ledger, write, paper, seal, good, goods, chest, SILVER, GOLD, glyph });
})();
