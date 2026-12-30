/* 实验六：一百个人扔硬币，你来定赌注和税率 */
CAP.lab('coins', function (L) {
  'use strict';
  const { u: { clamp, lerp, fmt, rng }, ink: { text, tag, hatch }, art: A } = CAP, P = L.pal, N = 100;
  let v, r, tax = 0, bet = 20, on = false, G = [], acc = 0, rand;
  const gini = () => { const a = [...v].sort((x, y) => x - y); let s = 0, t = 0; a.forEach((x, i) => { s += x * (2 * (i + 1) - N - 1); t += x; }); return s / (N * t); };
  function reset() { v = Array(N).fill(100); r = 0; G = [0]; rand = rng(Math.floor(Math.random() * 1e6) + 1); say(); }
  function step() { const id = v.map((_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [id[i], id[j]] = [id[j], id[i]]; } for (let i = 0; i < N; i += 2) { const a = id[i], b = id[i + 1], d = bet / 100 * Math.min(v[a], v[b]); if (rand() < 0.5) { v[a] += d; v[b] -= d; } else { v[a] -= d; v[b] += d; } } if (tax) { const pot = v.reduce((s, x) => s + x, 0) * tax / 100; for (let i = 0; i < N; i++) v[i] = v[i] * (1 - tax / 100) + pot / N; } r++; G.push(gini()); if (G.length > 1200) { G = G.filter((_, i) => i % 2 === 0); L.sk = (L.sk || 1) * 2; } }
  function say() { const a = [...v].sort((x, y) => y - x), s = a.reduce((x, y) => x + y, 0), t10 = a.slice(0, 10).reduce((x, y) => x + y, 0) / s, b50 = a.slice(50).reduce((x, y) => x + y, 0) / s, f = (x) => (x < 0.0995 && x > 0.0005 ? (x * 100).toFixed(1) : Math.round(x * 100)) + '%'; L.say(`第 <b>${fmt(r)}</b> 轮。最富的 10 个人握着 <b>${f(t10)}</b>，最穷的 50 个人合起来 <b>${f(b50)}</b>。基尼系数 <b>${(r ? gini() : 0).toFixed(2)}</b>（0 是人人一样，1 是一人独占）。`); L.label(`第 ${r} 轮，最富十人占 ${f(t10)}`); }
  const go = (b) => { on = !on; bGo.textContent = on ? '暂停' : '接着扔'; };
  L.slider('赌注占较穷者家当', { min: 5, max: 50, step: 5, value: 20, fmt: (x) => x + '%', on(x) { bet = x; } });
  L.slider('每轮抽税再平分', { min: 0, max: 10, step: 0.5, value: 0, fmt: (x) => (x ? x + '%' : '不抽'), on(x) { tax = x; } });
  const [bGo] = L.buttons([['开始扔', go], ['扔一轮', () => { step(); say(); }], ['重来', () => { on = false; bGo.textContent = '开始扔'; L.sk = 1; reset(); }]]);
  let since = 0;
  L.tick = (dt) => { if (!on) return false; acc += dt * lerp(6, 60, clamp(r / 200)); let k = 0; while (acc >= 1 && k < 8) { step(); acc--; k++; } acc = Math.min(acc, 1); since += dt; if (since > 0.25) { since = 0; say(); } return true; };
  L.vhw = 480; L.vhn = 520;
  L.draw = (c) => {
    const W = L.vw, H = L.vh, n = L.narrow; c.fillStyle = P.lite; c.fillRect(0, 0, W, H); const a = [...v].sort((x, y) => x - y), x0 = 24, x1 = W - 24, base = n ? 300 : 300, top = 48, mx = Math.max(320, a[N - 1]), bw = (x1 - x0) / N; text(c, '一百个人，从穷到富排开，柱子是家当', x0, 24, { size: 18, align: 'left', font: 'song', weight: 900 });
    a.forEach((x, i) => { const h = Math.max(1, x / mx * (base - top)), col = i >= 90 ? P.acc : i < 50 ? P.deep : P.mid; c.fillStyle = col; c.fillRect(x0 + i * bw + 0.6, base - h, bw - 1.2, h); }); c.lineWidth = 2; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(x0, base); c.lineTo(x1, base); c.stroke(); { const y = base - 100 / mx * (base - top); c.save(); c.setLineDash([5, 5]); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore(); text(c, '起点：每人 100', x0 + 2, y - 11, { size: 16, align: 'left', halo: P.lite }); } text(c, fmt(a[N - 1]), x1, base - a[N - 1] / mx * (base - top) - 13, { size: 19, font: 'num', align: 'right' });
    [['最穷的 50 人', 0, 50, P.deep], ['中间 40 人', 50, 90, P.mid], ['最富 10 人', 90, 100, P.acc]].forEach(([l, i, j, col]) => { c.fillStyle = col; c.fillRect(x0 + i * bw, base + 8, (j - i) * bw - 3, 6); text(c, l, x0 + (i + j) / 2 * bw - (j === 100 ? 8 : 0), base + 30, { size: 16 }); });
    /* 基尼曲线 */
    const gy0 = base + 62, gy1 = H - 22, gx0 = x0 + 34; c.fillStyle = P.tint; c.fillRect(gx0, gy0, x1 - gx0, gy1 - gy0); c.lineWidth = 1.4; c.strokeStyle = P.ink; c.strokeRect(gx0, gy0, x1 - gx0, gy1 - gy0); text(c, '1', gx0 - 12, gy0 + 6, { size: 16, font: 'num' }); text(c, '0', gx0 - 12, gy1 - 6, { size: 16, font: 'num' }); const m = Math.max(120, G.length); c.beginPath(); G.forEach((g, i) => { const x = lerp(gx0, x1, i / m), y = lerp(gy1, gy0, g); c[i ? 'lineTo' : 'moveTo'](x, y); }); c.lineWidth = 3.4; c.strokeStyle = P.acc2; c.lineJoin = 'round'; c.stroke(); text(c, '基尼系数的走势', gx0 + 10, gy0 + 16, { size: 16, align: 'left', weight: 700 });
  };
  reset();
});
