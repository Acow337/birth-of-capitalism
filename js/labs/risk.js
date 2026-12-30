/* 实验一：一百枚银币分到几条船上？平均赚的一样，睡得着觉的程度不一样 */
CAP.lab('risk', function (L) {
  'use strict';
  const { u: { clamp, lerp, hash, fract, TAU }, ink: { text, tag, hatch, waves }, art: A } = CAP, P = L.pal;
  const LOSS = 0.2, WIN = 1.5, RUN = 2000;
  let n = 1, hist = [], st = {}, trip = null, seed = 1;
  /* 二项分布，直接算准，不靠碰运气 */
  function solve() {
    const pk = []; let p = Math.pow(LOSS, n); for (let k = 0; k <= n; k++) { pk.push(p); p = p * (n - k) / (k + 1) * (1 - LOSS) / LOSS; }
    hist = pk.map((v, k) => ({ x: 100 * WIN * k / n, p: v }));
    st = { ruin: pk[0], loss: hist.filter((h) => h.x < 100 - 1e-9).reduce((a, h) => a + h.p, 0) };
    const f = (v) => (v >= 0.0995 ? `是 <b>${Math.round(v * 100)}%</b>` : v >= 0.001 ? `是 <b>${(v * 100).toFixed(1)}%</b>` : v >= 1e-6 ? `约有 <b>${(1 / v).toLocaleString('en-US', { maximumSignificantDigits: 2 })} 分之一</b>` : '<b>小到不必去想</b>');
    L.say(`分到 <b>${n}</b> 条船上：平均还是收回 <b>120</b> 枚，血本无归的可能${f(st.ruin)}，亏本的可能${f(st.loss)}。`);
    L.label(`把一百枚银币分到 ${n} 条船上，亏本的可能是百分之 ${(st.loss * 100).toFixed(1)}`);
  }
  const sl = L.slider('分到几条船', { min: 1, max: 40, value: 1, fmt: (v) => v + ' 条', on(v) { n = v; trip = null; solve(); } });
  L.buttons([['出海一趟', () => { seed = Math.floor(performance.now()) % 99991; trip = { t: 0, sunk: Array.from({ length: n }, (_, i) => hash(i, seed) < LOSS) }; }], ['全押一条', () => { sl.value = n = 1; trip = null; solve(); }], ['分到二十条', () => { sl.value = n = 20; trip = null; solve(); }]]);
  L.vhn = 520;
  L.tick = (dt) => { if (trip && trip.t < 4.4) { trip.t += dt; if (trip.t >= 4.4) { const ok = trip.sunk.filter((x) => !x).length, m = Math.round(100 * WIN * ok / n); L.say(`${n} 条船出海，沉了 <b>${n - ok}</b> 条，收回 <b>${m}</b> 枚。${m < 100 ? '亏了' : m > 100 ? '赚了' : '白跑一趟'}。再跑一趟试试？`); } } return true; };
  L.draw = (c) => {
    const W = L.vw, H = L.vh, sea = L.narrow ? 210 : 190, k = L.clock;
    c.fillStyle = P.lite; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(0, 0, W, sea); c.clip(); c.fillStyle = P.tint; c.fillRect(0, 0, W, sea); waves(c, 0, 0, W, sea, { color: P.mid, gap: 12, amp: 5, len: 90, shift: k * 14, lw: 1.2 });
    const cols = n > 20 ? 14 : n > 8 ? 10 : n > 3 ? 4 : n, rows = Math.ceil(n / cols), sc = Math.min(1.1, sea * 0.74 / rows / 92, W * 0.66 / cols / 62);
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), q = i % cols, x0 = 50 + (q + 0.5) * (W * 0.62 / cols) + (r % 2) * 10, y = sea * (r + 0.72) / rows + 4, t = trip ? clamp((trip.t - (i % 7) * 0.08) / 4) : 0, sk = trip && trip.sunk[i], go = sk ? Math.min(t, 0.55) : t, d = sk ? clamp((t - 0.55) / 0.2) : 0;
      if (d >= 1) { c.save(); c.globalAlpha = 0.6; c.lineWidth = 2.4; c.strokeStyle = P.acc; const xx = x0 + 0.55 * (W - x0 + 60) * 0.62; c.beginPath(); c.moveTo(xx - 8, y - 8); c.lineTo(xx + 8, y + 8); c.moveTo(xx + 8, y - 8); c.lineTo(xx - 8, y + 8); c.stroke(); c.restore(); continue; }
      const x = x0 + go * (W - x0 + 60) * (sk ? 0.62 : 1) * (sk ? 1 : 1); c.save(); c.translate(x, y + Math.sin(k * 2 + i) * 2); if (sk && d > 0) { c.beginPath(); c.rect(-80, -120, 160, 122); c.clip(); c.translate(0, d * 60 * sc); c.rotate(d * 0.6); } A.ship(c, 0, 0, 0.5 * sc, { t: k, roll: Math.sin(k * 2 + i) * 0.05, flag: P.acc, sail: P.lite, hull: '#8a5230' }); c.restore();
    }
    c.restore(); c.lineWidth = 2; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, sea); c.lineTo(W, sea); c.stroke();
    /* 结果的分布 */
    const base = H - 46, top = sea + 46, mx = Math.max(...hist.map((h) => h.p)), bw = Math.max(7, Math.min(46, (W - 130) / (n + 1) * 0.82)), X = (v) => 50 + bw / 2 + v / 150 * (W - 100 - bw); text(c, '出海一趟，能收回多少枚？', 50, sea + 24, { size: 19, align: 'left', font: 'song', weight: 900 }); [[P.acc, '亏了'], [P.deep, '赚了']].forEach(([col, w], i) => { const lx = W - 168 + i * 68; c.fillStyle = col; c.fillRect(lx, sea + 16, 15, 15); text(c, w, lx + 21, sea + 24, { size: 16, align: 'left' }); });
    for (const h of hist) { if (h.p < 1e-5) continue; const hh = Math.max(1.5, h.p / mx * (base - top - 26)), x = X(h.x), bad = h.x < 100 - 1e-9; c.fillStyle = bad ? P.acc : P.deep; c.fillRect(x - bw / 2, base - hh, bw, hh); c.lineWidth = 1.6; c.strokeStyle = P.ink; c.strokeRect(x - bw / 2, base - hh, bw, hh); if (h.p > 0.045 && n < 13) text(c, Math.round(h.p * 100) + '%', x, base - hh - 13, { size: 17, font: 'num' }); }
    c.lineWidth = 2; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(40, base); c.lineTo(W - 40, base); c.stroke(); for (const v of [0, 50, 100, 150]) text(c, String(v), X(v), base + 20, { size: 18, font: 'num' });
    c.save(); c.setLineDash([6, 6]); c.beginPath(); c.moveTo(X(120), top - 4); c.lineTo(X(120), base); c.stroke(); c.restore(); text(c, '平均 120', X(120) - 8, top + 2, { size: 17, align: 'right', weight: 700, halo: P.lite });
  };
  solve();
});
