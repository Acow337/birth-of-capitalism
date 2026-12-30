/* 实验三：你来定一杯咖啡的价钱 */
CAP.lab('price', function (L) {
  'use strict';
  const { u: { clamp, lerp, hash, TAU }, ink: { text, tag, hatch }, art: A } = CAP, P = L.pal;
  let p = 12, frost = 0, auto = false, cap = false; const CAPP = 5;
  const D = (x) => clamp(66 - 3.4 * x, 0, 66), S = (x) => clamp((5.4 * x - 4) * lerp(1, 0.46, frost), 0, 66);
  const eq = () => { let a = 0, b = 20; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (D(m) > S(m)) a = m; else b = m; } return (a + b) / 2; };
  function say() {
    const d = Math.round(D(p)), s = Math.round(S(p)), g = d - s; const lead = cap ? `政府规定最多卖 <b>${CAPP}</b> 块。` : ''; L.say(`${lead}一杯 <b>${p.toFixed(1)}</b> 块：想买的 <b>${d}</b> 人，肯卖的 <b>${s}</b> 杯。` + (g > 1 ? `<b>${g}</b> 个人空手回去，排队的人会催着价钱往上走。` : g < -1 ? `剩下 <b>${-g}</b> 杯没人要，卖的人只好降价。` : '刚好卖完，价钱停在这里。')); L.label(`价格 ${p.toFixed(1)}，需求 ${d}，供给 ${s}`);
  }
  const sl = L.slider('你定的价', { min: 1, max: 19, step: 0.1, value: 12, fmt: (v) => v.toFixed(1) + ' 块', on(v) { p = cap ? Math.min(v, CAPP) : v; if (cap) sl.value = p; auto = false; bA.setAttribute('aria-pressed', false); say(); } });
  const [bA, bF, bC] = L.buttons([['让价格自己找', (b) => { auto = !auto; b.setAttribute('aria-pressed', auto); }, 1], ['下一场霜冻', (b) => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); L.ft = on ? 1 : 0; }, 1], ['不许超过 5 块', (b) => { cap = !cap; b.setAttribute('aria-pressed', cap); if (cap && p > CAPP) { p = CAPP; sl.value = p; } say(); }, 1]]);
  L.ft = 0; let pt = 0;
  L.tick = (dt) => { let ch = false; if (Math.abs(frost - L.ft) > 0.002) { frost += Math.sign(L.ft - frost) * Math.min(dt * 0.9, Math.abs(L.ft - frost)); ch = true; } if (auto) { const g = D(p) - S(p); let v = p + clamp(g * 0.09, -5, 5) * dt; if (cap) v = Math.min(v, CAPP); if (Math.abs(v - p) > 0.0005) { p = v; sl.value = p; ch = true; } } if (ch) say(); return true; };
  L.vhw = 500; L.vhn = 624;
  L.draw = (c) => {
    const W = L.vw, H = L.vh, k = L.clock, n = L.narrow, gx0 = 54, gx1 = n ? W - 24 : 420, gy0 = 44, gy1 = n ? 300 : H - 48, X = (q) => lerp(gx0, gx1, q / 66), Yv = (v) => lerp(gy1, gy0, v / 20); c.fillStyle = P.lite; c.fillRect(0, 0, W, H);
    c.lineWidth = 2; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(gx0, gy0 - 14); c.lineTo(gx0, gy1); c.lineTo(gx1 + 8, gy1); c.stroke(); text(c, '价钱', gx0 - 6, gy0 - 28, { size: 17, weight: 700 }); text(c, '杯数', gx1 - 12, gy1 + 22, { size: 17, weight: 700 }); for (const v of [5, 10, 15]) text(c, String(v), gx0 - 16, Yv(v), { size: 16, font: 'num' });
    const line = (f, col, w) => { c.beginPath(); let st = false; for (let v = 0.4; v <= 19.6; v += 0.2) { const q = f(v); if (q <= 0.2 || q >= 65.9) continue; c[st ? 'lineTo' : 'moveTo'](X(q), Yv(v)); st = true; } c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    const d = D(p), s = S(p); c.fillStyle = d > s ? 'rgba(214,72,44,.22)' : 'rgba(60,120,190,.2)'; c.fillRect(Math.min(X(d), X(s)), Yv(p) - 9, Math.abs(X(d) - X(s)), 18); line(D, P.acc, 5); line(S, P.deep, 5); text(c, '想买的', X(D(2.4)) - 2, Yv(2.4) - 20, { size: 18, weight: 700, color: P.acc, halo: P.lite, align: 'right' }); text(c, '肯卖的', X(S(3.3)) + 16, Yv(3.3) + 10, { size: 18, weight: 700, color: P.deep, halo: P.lite, align: 'left' });
    c.save(); c.setLineDash([7, 6]); c.lineWidth = 2; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(gx0, Yv(p)); c.lineTo(gx1, Yv(p)); c.stroke(); c.restore(); for (const [q, col] of [[d, P.acc], [s, P.deep]]) { c.beginPath(); c.arc(X(q), Yv(p), 8, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = P.lite; c.stroke(); } if (cap) { c.lineWidth = 5; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(gx0, Yv(CAPP)); c.lineTo(gx1, Yv(CAPP)); c.stroke(); tag(c, '限价', gx1 - 30, Yv(CAPP) - 20, { size: 16, bg: P.ink, color: P.lite }); }
    /* 右边是店面：杯子和排队的人 */
    const ox = n ? 20 : 452, ow = n ? W - 40 : W - 472, oy = n ? 330 : 30, cups = Math.round(s), ppl = Math.round(d), sold = Math.min(cups, ppl); c.fillStyle = P.tint; c.fillRect(ox, oy, ow, n ? 118 : 178); c.lineWidth = 2; c.strokeStyle = P.ink; c.strokeRect(ox, oy, ow, n ? 118 : 178); const cc = n ? 22 : 13, cr = n ? 3 : 6, cw = ow / cc, chh = (n ? 118 : 178) / cr; for (let i = 0; i < Math.min(cups, cc * cr); i++) A.good(c, 'cup', ox + (i % cc + 0.5) * cw, oy + (Math.floor(i / cc) + 0.56) * chh, n ? 0.36 : 0.4, i < sold ? P.acc : '#ffffff', i < sold ? 1 : 0.75); text(c, `摆出来 ${cups} 杯` + (cups > ppl ? `，剩下 ${cups - ppl} 杯` : '，全卖光'), ox + 2, oy - 14, { size: 17, align: 'left', weight: 700 });
    const py = oy + (n ? 152 : 222), pr = n ? 3 : 5, pc = Math.ceil(66 / pr), pw = ow / pc, ph = n ? 44 : 46; for (let i = 0; i < ppl; i++) { const got = i < sold; A.icon(c, ox + (i % pc + 0.5) * pw, py + (Math.floor(i / pc) + 1) * ph - 2 + (got ? 0 : Math.abs(Math.sin(k * 6 + i)) * -5), ph * 0.86, got ? P.deep : P.acc); } text(c, `来了 ${ppl} 人` + (ppl > cups ? `，红色的 ${ppl - cups} 人买不到` : '，都买到了'), ox + 2, py - 16, { size: 17, align: 'left', weight: 700 });
    /* 霜 */
    if (frost > 0.02) { c.save(); c.globalAlpha = frost; c.strokeStyle = '#7fb6d8'; c.lineWidth = 1.6; for (let i = 0; i < 26; i++) { const x = hash(i, 1) * W, y = (hash(i, 2) * H + k * (18 + hash(i, 3) * 26)) % H, r = 4 + hash(i, 4) * 5; c.beginPath(); for (let j = 0; j < 3; j++) { const a = j * Math.PI / 3 + k * 0.4; c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke(); } c.restore(); }
  };
  say();
});
