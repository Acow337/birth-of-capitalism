/* 实验二：每年赚来的钱，花掉还是投回去？ */
CAP.lab('compound', function (L) {
  'use strict';
  const { u: { clamp, lerp, fmt }, ink: { text, tag, hatch }, art: A } = CAP, P = L.pal, Y = 50;
  let r = 10, q = 100, show = Y, run = false, S = [];
  function solve() {
    S = [{ k: 100, spent: 0 }]; for (let i = 1; i <= Y; i++) { const p = S[i - 1].k * r / 100; S.push({ k: S[i - 1].k + p * q / 100, spent: S[i - 1].spent + p * (1 - q / 100) }); }
    say();
  }
  function say() { const e = S[Math.round(show)]; L.say(`从 100 块起步，每年赚 <b>${r}%</b>，赚来的投回 <b>${q}%</b>。第 <b>${Math.round(show)}</b> 年，本钱是 <b>${fmt(e.k)}</b>，一路花掉了 <b>${fmt(e.spent)}</b>。`); L.label(`第 ${Math.round(show)} 年本钱 ${fmt(e.k)} 块`); }
  L.slider('每年赚多少', { min: 1, max: 20, value: 10, fmt: (v) => v + '%', on(v) { r = v; show = Y; run = false; solve(); } });
  L.slider('赚来的投回多少', { min: 0, max: 100, step: 5, value: 100, fmt: (v) => v + '%', on(v) { q = v; show = Y; run = false; solve(); } });
  L.buttons([['从头放一遍', () => { show = 0; run = true; }]]);
  L.tick = (dt) => { if (run) { show = Math.min(Y, show + dt * 11); say(); if (show >= Y) run = false; } return run; };
  L.vhn = 470;
  L.draw = (c) => {
    const W = L.vw, H = L.vh, base = H - 52, x0 = 78, x1 = W - 30, top = 60; c.fillStyle = P.lite; c.fillRect(0, 0, W, H); const max = Math.max(220, S[Y].k, S[Y].spent), Yv = (v) => base - v / max * (base - top), X = (i) => lerp(x0 + 14, x1 - 14, i / Y), step = [50, 100, 500, 1000, 5000, 10000, 50000, 100000, 200000, 500000].find((z) => max / z <= 5) || 1e6;
    c.lineWidth = 1; c.strokeStyle = P.tint; for (let v = 0; v <= max; v += step) { c.beginPath(); c.moveTo(x0, Yv(v)); c.lineTo(x1, Yv(v)); c.stroke(); text(c, fmt(v), x0 - 10, Yv(v), { size: 16, font: 'num', align: 'right' }); }
    /* 每一根柱子是一摞硬币 */
    const n = L.narrow ? 11 : 26, bw = (x1 - x0) / n * 0.66; for (let i = 0; i < n; i++) { const y = Math.round(i / (n - 1) * Y); if (y > show + 0.01) continue; const k = S[y].k, h = base - Yv(k), ch = 7, x = X(y); c.save(); c.beginPath(); c.rect(x - bw / 2 - 2, 0, bw + 4, base + 1); c.clip(); const m = Math.max(1, Math.round(h / ch)); for (let j = 0; j < m; j++) { c.fillStyle = j % 2 ? P.gold || '#e9b53a' : '#f7d976'; c.beginPath(); c.ellipse(x, base - j * ch - 3, bw / 2, 5, 0, 0, Math.PI * 2); c.fill(); c.lineWidth = 1.1; c.strokeStyle = P.ink; c.stroke(); } c.restore(); }
    /* 花掉的钱：一条线 */
    c.beginPath(); for (let i = 0; i <= show; i++) c[i ? 'lineTo' : 'moveTo'](X(i), Yv(S[i].spent)); c.lineWidth = 5; c.strokeStyle = P.lite; c.stroke(); c.lineWidth = 3; c.strokeStyle = P.acc; c.stroke(); c.lineWidth = 2; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(x0, base); c.lineTo(x1, base); c.stroke(); for (let y = 0; y <= Y; y += 10) text(c, y ? '第 ' + y + ' 年' : '起步', X(y), base + 24, { size: 16 });
    text(c, '硬币摞 = 本钱', x0 + 10, 28, { size: 18, align: 'left', weight: 700 }); c.fillStyle = P.acc; c.fillRect(x0 + 152, 26, 30, 4); text(c, '累计花掉的', x0 + 192, 28, { size: 18, align: 'left', weight: 700 });
  };
  solve();
});
