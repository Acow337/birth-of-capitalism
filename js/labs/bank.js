/* 实验四：留多少、借多少、来多少人取钱 */
CAP.lab('bank', function (L) {
  'use strict';
  const { u: { clamp, lerp, hash, fmt, TAU }, ink: { text, tag, hatch }, art: A } = CAP, P = L.pal;
  let keep = 10, run = 5, sh = 1, fail = 0;
  const total = () => 100 / (keep / 100);
  function say() { const T = total(), ok = run <= keep; L.say(`最初的 100 块，留 <b>${keep}%</b>、借出其余，一圈圈转下来，账上存款最多到 <b>${fmt(T)}</b> 块。这时有 <b>${run}%</b> 的存款同时要取，` + (ok ? '银行付得起，没人注意到什么。' : '柜子里的现钱不够。<b>银行关门</b>，后面的人什么也拿不到。')); L.label(`存款 ${fmt(T)}，${ok ? '撑得住' : '挤兑倒闭'}`); }
  L.slider('银行留多少现钱', { min: 2, max: 50, value: 10, fmt: (v) => v + '%', on(v) { keep = v; say(); } });
  L.slider('同时来取钱的', { min: 0, max: 60, value: 5, fmt: (v) => v + '%', on(v) { run = v; say(); } });
  L.buttons([['谣言传开了', () => { L.rum = 1; }], ['平常的一天', () => { L.rum = 2; }]]);
  L.tick = (dt) => { const T = total(); let ch = false; if (Math.abs(sh - T) > 0.4) { sh += (T - sh) * Math.min(1, dt * 5); ch = true; } if (L.rum) { const to = L.rum === 1 ? 60 : 5; run = Math.abs(run - to) < 1 ? to : run + Math.sign(to - run) * Math.max(1, Math.round(dt * 40)); const inp = L.root.querySelectorAll('input')[1]; inp.value = run; inp.dispatchEvent(new Event('input')); if (run === to) L.rum = 0; ch = true; } const f = run > keep ? 1 : 0; if (Math.abs(fail - f) > 0.01) { fail += (f - fail) * Math.min(1, dt * 7); ch = true; } else fail = f; return true; };
  L.vhw = 490; L.vhn = 560;
  L.draw = (c) => {
    const W = L.vw, H = L.vh, n = L.narrow, k = L.clock; c.fillStyle = P.lite; c.fillRect(0, 0, W, H); const T = total();
    /* 每一圈的存款 */
    const gx = 26, gw = n ? W - 52 : 440, gy = n ? 236 : 262, gh = n ? 176 : 200, m = n ? 14 : 18; text(c, '每借一圈，多出来的存款', gx, 26, { size: 18, align: 'left', weight: 900, font: 'song' }); for (let i = 0; i < m; i++) { const v = 100 * Math.pow(1 - keep / 100, i), h = v / 100 * gh, w = gw / m, x = gx + i * w; c.fillStyle = i ? P.mid : P.acc2; c.fillRect(x + 2, gy - h, w - 4, h); c.fillStyle = hatch(c, P.ink, 6, 1, 45); c.save(); c.globalAlpha = 0.28; c.fillRect(x + 2, gy - h, w - 4, h); c.restore(); c.fillStyle = P.deep; c.fillRect(x + 2, gy - h * keep / 100, w - 4, h * keep / 100); c.lineWidth = 1.6; c.strokeStyle = P.ink; c.strokeRect(x + 2, gy - h, w - 4, h); if (i < 5 || (i % 3 === 2 && v > 1)) text(c, String(Math.round(v)), x + w / 2, gy - h - 11, { size: 16, font: 'num' }); } c.fillStyle = P.deep; c.fillRect(gx, gy + 14, 16, 16); text(c, '留在柜子里的', gx + 24, gy + 23, { size: 16, align: 'left' }); c.fillStyle = P.mid; c.fillRect(gx + 150, gy + 14, 16, 16); text(c, '借出去的', gx + 174, gy + 23, { size: 16, align: 'left' });
    /* 总数 */
    const bx = n ? 26 : 30, by = n ? 288 : 324, bw = n ? W - 52 : 430; text(c, '账上存款合计', bx, by + 10, { size: 18, align: 'left', weight: 900, font: 'song' }); text(c, fmt(sh), bx + bw, by + 6, { size: 44, font: 'num', align: 'right', color: P.deep }); c.fillStyle = P.tint; c.fillRect(bx, by + 34, bw, 26); c.fillStyle = P.mid; c.fillRect(bx, by + 34, bw * clamp(sh / 5000), 26); c.fillStyle = P.acc2; c.fillRect(bx, by + 34, bw * 100 / 5000, 26); c.lineWidth = 2; c.strokeStyle = P.ink; c.strokeRect(bx, by + 34, bw, 26); if (!n) text(c, '橙色 = 最初真的存进来的 100 块', bx, by + 82, { size: 16, align: 'left' });
    /* 银行和队伍 */
    const ox = n ? 390 : 640, oy = n ? H - 34 : 268, z = n ? 0.9 : 1.6; A.bank(c, ox, oy, z, { sign: '银行', shut: fail }); if (fail > 0.6) tag(c, '关门', ox, oy - 26 * z - 8, { size: n ? 18 : 24, bg: P.acc2, color: P.ink }); const N = n ? 18 : 40, come = Math.round(run / 60 * N); for (let i = 0; i < come; i++) { const x = n ? 300 - (i % 9) * 31 : 496 + (i % 10) * 31, y = n ? H - 56 + Math.floor(i / 9) * 36 : 322 + Math.floor(i / 10) * 38; const paid = i < Math.round(keep / 60 * N); A.icon(c, x, y + (paid ? 0 : Math.abs(Math.sin(k * 7 + i)) * -5) + 4, 36, paid ? P.deep : P.acc2); } if (!n) text(c, !come ? '今天没人来' : fail > 0.5 ? '紫色拿到了钱，橙色没拿到' : '来取的人都拿到了', 640, come > 30 ? 470 : 322 + Math.max(1, Math.ceil(come / 10)) * 38, { size: 16 });
  };
  say();
});
