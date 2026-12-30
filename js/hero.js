/* 封面：一枚硬币在八百年的刻度盘中间翻面，每翻一次换一个时代的样子 */
(function () {
  'use strict';
  const CAP = window.CAP;
  const { u: { clamp, lerp, ease, TAU, alpha, fract }, ink: { rosette, waves, braid, text, FONT } } = CAP;
  const P = { paper: '#0e3b36', tint: '#15493f', mid: '#2f7a6b', deep: '#8fc9b4', ink: '#eaf3e6', acc: '#ff6a3d', acc2: '#f2c14e', lite: '#ffffff', night: '#08231f', gold: '#f2c14e' };
  /* 样式、名字、时间、刻度盘上的年份、是不是金的 */
  const ERA = [['penny', '银便士', '1200 年', 1200], ['florin', '金弗罗林', '1252 年', 1252, 1], ['real', '西班牙银元', '十六世纪', 1570], ['voc', '东印度公司的股本', '1602 年', 1602], ['pound', '英镑', '1694 年，英格兰银行开张', 1694], ['dollar', '美元', '1792 年', 1792], ['yuan', '人民币', '1948 年', 1948], ['digital', '屏幕上的一串数字', '今天', 2026]];
  const HOLD = 2.6, FLIP = 0.8;

  function init(sec) {
    const cv = sec.querySelector('canvas'), c = cv.getContext('2d'), still = CAP.player.reduced;
    let w = 0, h = 0, dpr = 1, bg = null, t = 0, clock = 0, idx = 0, on = true, px = 0, py = 0, mx = 0, my = 0;
    const box = sec.querySelector('.hero-in'); let tt = 0;
    const tall = matchMedia('(max-width: 859px) and (max-aspect-ratio: 5/4)');
    const geo = () => { const nar = tall.matches, low = h < 560, R = nar ? Math.max(36, Math.min(w * 0.2, ((tt - 150) / 2 - 14) / 1.73)) : Math.min(w * 0.129, (h - (low ? 214 : 232)) / 3.5), out = R * 1.73 + 14; return { nar, R, out, x: nar ? w / 2 : w * 0.716, y: (nar ? 84 : low ? 74 : 92) + out }; };
    const angle = (y) => -Math.PI * 0.5 + 0.2 + (y - 1200) / 830 * (TAU - 0.4);
    function layout() {
      const r = sec.getBoundingClientRect(); w = r.width; h = r.height; tt = box ? box.offsetTop : h * 0.5; dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; const g = bg.getContext('2d'); g.scale(dpr, dpr); const save = CAP.pal; CAP.pal = P; CAP.view = { k: 1, x0: 0, y0: 0, x1: w, y1: h, w, h };
      g.fillStyle = P.paper; g.fillRect(0, 0, w, h); waves(g, 0, 0, w, h, { color: P.tint, gap: 9, amp: 6, len: 170, drift: 0.32, lw: 1.1 }); const { x, y, R, nar } = geo();
      rosette(g, x, y, R * (nar ? 2.5 : 2.9), { n: 40, layers: 7, inner: 0.78, color: '#1d5a4e', rot: 0, lw: 1 }); if (!nar) { rosette(g, w * 0.06, h * 0.96, h * 0.34, { n: 26, layers: 8, inner: 0.45, color: '#1d5a4e', rot: 0.4, lw: 1 }); rosette(g, w * 0.3, h * 0.02, h * 0.2, { n: 18, layers: 8, inner: 0.4, color: '#1a5449', rot: 0, lw: 1 }); }
      const m = nar ? 9 : 16, q = m + 9, o = { color: alpha(P.deep, 0.75), len: m * 2.7, strands: 4, lw: 0.8 }; braid(g, q, q, w - q, q, m * 0.34, o); braid(g, q, h - q, w - q, h - q, m * 0.34, o); braid(g, q, q, q, h - q, m * 0.34, o); braid(g, w - q, q, w - q, h - q, m * 0.34, o); g.strokeStyle = P.deep; g.lineWidth = 1; g.strokeRect(q + m * 0.62, q + m * 0.62, w - 2 * q - m * 1.24, h - 2 * q - m * 1.24);
      /* 微缩文字，真钞票上也有 */
      g.font = `600 6.5px ${FONT.hei}`; g.fillStyle = alpha(P.deep, 0.7); g.textBaseline = 'middle'; const s = '一枚银币的八百年·', sw = g.measureText(s).width; for (let i = 0; (i + 1) * sw < w - 2 * q - 34; i++) { g.fillText(s, q + 20 + i * sw, q + m * 0.62 + 7); g.fillText(s, q + 20 + i * sw, h - q - m * 0.62 - 7); }
      /* 刻度盘 */
      const D = R * 1.44; g.strokeStyle = P.deep; for (let yr = 1200; yr <= 2030; yr += 10) { const a = angle(yr), big = yr % 100 === 0, l = big ? R * 0.13 : R * 0.06; g.lineWidth = big ? 2 : 1; g.beginPath(); g.moveTo(x + Math.cos(a) * D, y + Math.sin(a) * D); g.lineTo(x + Math.cos(a) * (D + l), y + Math.sin(a) * (D + l)); g.stroke(); if (big) text(g, String(yr), x + Math.cos(a) * (D + R * 0.29), y + Math.sin(a) * (D + R * 0.29), { size: Math.max(11, R * 0.105), font: 'num', color: P.ink, raw: true }); } g.lineWidth = 1; g.beginPath(); g.arc(x, y, D, angle(1200), angle(2030)); g.stroke();
      CAP.pal = save; draw();
    }
    function draw() {
      if (!w) return; const save = CAP.pal, sv = CAP.view; CAP.pal = P; CAP.view = { k: 1, x0: 0, y0: 0, x1: w, y1: h, w, h }; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); const { x, y, R, out } = geo(), a = ERA[idx], b = ERA[(idx + 1) % ERA.length], f = clamp((t - HOLD) / FLIP), e = ease.io(f), ox = mx * R * 0.05, oy = my * R * 0.05;
      rosette(c, x, y, R * 1.33, { n: 24, layers: 6, inner: 0.84, color: P.mid, rot: clock * 0.06, lw: 1.3 }); const back = idx === ERA.length - 1, yr = lerp(a[3], b[3], back ? ease.io(f) : e), an = angle(yr), D = R * 1.44; c.save(); c.translate(x + Math.cos(an) * (D - 4), y + Math.sin(an) * (D - 4)); c.rotate(an); c.fillStyle = P.acc; c.beginPath(); c.moveTo(R * 0.03, 0); c.lineTo(-R * 0.13, -R * 0.066); c.lineTo(-R * 0.13, R * 0.066); c.closePath(); c.fill(); c.restore(); c.strokeStyle = P.acc; c.lineWidth = 3; c.beginPath(); c.arc(x, y, D, angle(1200), an); c.stroke();
      const up = Math.sin(f * Math.PI) * R * 0.34; c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.ellipse(x + ox * 1.6 + R * 0.05, y + R * 0.07 + oy, R * (1 - up / R * 0.24), R * (1 - up / R * 0.24), 0, 0, TAU); c.fill(); CAP.art.coin(c, x + ox, y - up + oy, R, { type: f < 0.5 ? a[0] : b[0], back: f < 0.5 ? a[0] : b[0], gold: !!(f < 0.5 ? a[4] : b[4]), flip: f < 0.5 ? e * Math.PI : (e - 1) * Math.PI, shine: fract(clock * 0.21) * 1.6 - 0.3, rot: Math.sin(clock * 0.5) * 0.03 });
      const cur = f < 0.5 ? a : b, fade = Math.abs(1 - f * 2), ly = y + out + clamp(R * 0.13, 16, 26); text(c, cur[1], x, ly, { size: clamp(R * 0.17, 18, 28), font: 'song', weight: 900, color: P.ink, raw: true, a: f ? fade : 1 }); text(c, cur[2], x, ly + clamp(R * 0.19, 21, 34), { size: clamp(R * 0.105, 13, 17), color: P.deep, raw: true, a: f ? fade : 1 }); CAP.pal = save; CAP.view = sv;
    }
    new ResizeObserver(layout).observe(sec);
    new IntersectionObserver((es) => { on = es[0].isIntersecting; }).observe(sec);
    sec.addEventListener('pointermove', (e) => { px = e.clientX / w * 2 - 1; py = e.clientY / h * 2 - 1; });
    cv.addEventListener('click', () => { if (t < HOLD) t = HOLD; });
    CAP.hero = { tick(dt) { if (!on || document.hidden || !w) return; if (still) { if (t < HOLD) return; t = 0; idx = (idx + 1) % ERA.length; draw(); return; } clock += dt; t += dt; mx += (px - mx) * Math.min(1, dt * 4); my += (py - my) * Math.min(1, dt * 4); if (t >= HOLD + FLIP) { t = 0; idx = (idx + 1) % ERA.length; } draw(); } };
  }
  CAP.initHero = init;
})();
