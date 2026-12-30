/* 第十三幕 竞争：灯越来越亮、越来越便宜，也有人被留在黑影里 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease, fmt, fract }, ink: { shape, hatch, text, tag, roundRect, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#142c6e', tint: '#24459a', mid: '#4a6cc9', deep: '#93abec', ink: '#e9eeff', acc: '#ffcf3f', acc2: '#ff6b57', lite: '#ffffff', face: '#f4f1e6', night: '#0c1c4c' };
  const FX = [215, 595, 975, 1355], FC = ['#a8503f', '#2f8f86', '#7a5ab0', '#b8772f'], G = 650, U = 29;

  const glow = (c, x, y, r, a = 0.6, col = '255,214,110') => { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const candle = (c, x, y, h, t, lit = 1) => { const f = Math.sin(t * 9) * 2.4; if (lit) glow(c, x, y - h - 18, 120 * lit, 0.55); c.fillStyle = '#fbf3dc'; c.fillRect(x - 12, y - h, 24, h); c.lineWidth = 3; c.strokeStyle = CAP.pal.ink; c.strokeRect(x - 12, y - h, 24, h); c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y - h - 8); c.stroke(); if (lit) { c.beginPath(); c.moveTo(x - 9, y - h - 8); c.quadraticCurveTo(x - 13, y - h - 26, x + f, y - h - 44); c.quadraticCurveTo(x + 14, y - h - 26, x + 9, y - h - 8); c.closePath(); c.fillStyle = '#ffcf3f'; c.fill(); c.stroke(); } else A.smoke(c, x, y - h - 10, t, { n: 5, r0: 4, r1: 16, rise: 110, wind: 24, color: '#93abec', a: 0.7 }); };
  function streetlamp(c, x, y, k, lit) { c.save(); c.translate(x, y); c.scale(k, k); if (lit) glow(c, 0, -210, 130 * lit, 0.5); c.lineWidth = 8; c.strokeStyle = CAP.pal.ink; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -176); c.stroke(); A.poly(c, [[-18, -176], [18, -176], [26, -226], [-26, -226]], lit ? '#ffe08a' : '#31447f', 3); A.poly(c, [[-32, -226], [32, -226], [0, -250]], '#31447f', 3); c.restore(); }
  function cfl(c, x, y, k, on) { c.save(); c.translate(x, y); c.scale(k, k); if (on) glow(c, 0, -60, 210, 0.75, '255,244,200'); c.lineCap = 'round'; for (const [w, q] of [[22, CAP.pal.ink], [15, on ? '#fffbe0' : '#c9d2ea']]) { c.lineWidth = w; c.strokeStyle = q; c.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, a = u * TAU * 3.1, xx = Math.cos(a) * 34, yy = -20 - u * 92 + Math.sin(a) * 9; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } A.box(c, -27, -12, 54, 34, '#f1f4fb', 3); A.box(c, -17, 22, 34, 26, '#9aa7c7', 3); c.restore(); }
  /* 灯具厂：楼顶一只大灯 */
  function works(c, i, o) {
    const x = FX[i], P = CAP.pal; c.save(); c.translate(x - 58, G);
    A.factory(c, 0, 0, 0.98 * (o.z || 1), { t: o.t, floors: 3 + (o.extra || 0), cols: 4, c: o.col || FC[i], roof: '#26376d', chim: '#26376d', smoke: '#93abec', lit: o.shut ? 0 : 0.9, litc: '#ffd66e', seed: i * 0.23, amt: o.shut ? 0 : 1 });
    c.restore(); if (o.shut) { for (const a of [-0.5, 0.5]) { c.save(); c.translate(x - 58, G - 62); c.rotate(a); A.box(c, -86, -9, 172, 18, '#a06a3c', 2.6); c.restore(); } }
  }
  const COST = (i, s) => { const n = [[2, 2.2], [1, 1.4], [2, 3.6], null][i]; return n ? lerp(8, 5.6, s.p(n[0], n[1], 0.9)) : 8; };
  const PRICE = (s) => lerp(10, 6.4, s.p(2, 4, 4.2, 'io'));

  CAP.scene({
    id: 'competition', title: '竞争', pal,
    alt: '四家灯具厂竞争：一家换了新机器，别家跟进，价格下跌，最后一家倒闭被收购；照明越来越便宜，蜡烛匠和马车夫失去了生计',
    beats: [
      { d: 9.5, year: null, cam: [800, 480, 1.04], m: [600, 860, 480, 1000], text: '一条街上开着四家灯具厂。灯都卖一样的价钱，成本也差不多，四家都过得去。' },
      { d: 10, year: null, cam: [800, 480, 1.04], m: [600, 860, 480], text: '有一家借钱换了新机器，成本一下子降了三成。价钱照旧，它一盏灯赚的，顶得上别家两盏还多。' },
      { d: 11, year: null, cam: [800, 480, 1.04], m: [600, 860, 480, 1000], text: '别家坐不住了，赶紧跟着换。大家抢生意，价钱一路往下掉。新机器带来的好处，最后落到了买灯的人手里。' },
      { d: 10.5, year: null, cam: [800, 480, 1.04], m: [1100, 860, 480], text: '跟不上的那家关了门，厂房让对手买走。留下来的一家比一家大，下一轮又得接着跑。' },
      { d: 13, year: null, cam: [800, 450, 1], m: [420, 800, 450, 1190], text: '把日子拉长了看：换来一只灯泡亮一小时的光，1800 年得干五个多小时的活，到 1992 年，不到半秒。' },
      { d: 11.5, year: null, cam: [800, 450, 1], m: [562, 900, 450, 720], text: '熊彼特把这叫作“创造性毁灭”。被毁掉的，也包括做蜡烛的人、赶马车的人，和他们练了一辈子的手艺。' }
    ],
    draw(c, s) {
      const P = CAP.pal, k = s.clock, on = (i) => s.t >= s.def.starts[i], w = s.def.beats.map((_, i) => (on(i) ? s.win(i, i, i ? 0.7 : 0.1, 0.7) : 0));
      B.sky(c, s, { gap: 13, speed: 4 }); for (let i = 0; i < 80; i++) { c.beginPath(); c.arc(hash(i, 1) * 1600, hash(i, 2) * 330, 1.2 + hash(i, 3) * 1.6, 0, TAU); c.fillStyle = P.ink; c.save(); c.globalAlpha *= 0.4 + 0.5 * Math.sin(k * 2 + i) ** 2; c.fill(); c.restore(); }

      const st = on(4) ? s.win(0, 3, 0.1, 0.7) : 1;
      if (st > 0) {
        c.save(); c.globalAlpha = st; for (let i = 0; i < 16; i++) A.tower(c, 30 + i * 106, G, 88, 100 + hash(i, 6) * 130, { c: '#1c367f', cols: 3, rows: 4, lit: 0.35, litc: '#6f86cf' });
        c.fillStyle = '#1b2f6c'; c.fillRect(0, G, 1600, 260); c.fillStyle = hatch(c, '#32509f', 17, 1.4, 0); c.fillRect(0, G, 1600, 260); c.lineWidth = 3.4; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, G); c.lineTo(1600, G); c.stroke();
        /* 挂在天上的市价 */
        { const pr = PRICE(s); c.save(); c.translate(800, 176); glow(c, 0, 0, 210, 0.3, '255,244,200'); rosette(c, 0, 0, 118, { n: 20, layers: 5, inner: 0.8, color: P.mid, rot: k * 0.05, lw: 1.6 }); A.coin(c, 0, 0, 92, { type: 'blank', shine: B.shine(k) }); text(c, '市价', 0, -34, { size: 24, font: 'song', weight: 900, color: P.night }); text(c, pr.toFixed(1), 0, 12, { size: 58, font: 'num', color: pr < 9.9 ? '#b8402f' : P.night }); c.restore(); }
        const price = PRICE(s), shut = s.p(3, 0.8, 0.5) > 0.5, buy = s.p(3, 4.4, 1), py = G - 14 - price * U - 90;
        FX.forEach((x, i) => {
          const sold = i === 3 && buy > 0.5; works(c, i, { t: k, shut: i === 3 && shut && !sold, col: sold ? FC[1] : undefined, extra: i === 1 && buy > 0.5 ? 1 : 0, z: sold ? lerp(1.12, 1, clamp((buy - 0.5) * 2)) : 1 });
          const sg = sold ? 1 : i, dark = i === 3 && shut && !sold; c.save(); c.translate(x - 58, G - 178 - (i === 1 && buy > 0.5 ? 34 : 0)); if (!dark) glow(c, 0, -32, 92, 0.5); c.scale(0.62, 0.62); const o = CAP.pal; CAP.pal = { ...P, ink: P.ink, mid: '#ffcf3f', lite: dark ? '#31447f' : '#fff3c4' }; A.bulb(c, 0, 0, 1, dark ? 0 : 0.5 + 0.3 * Math.sin(k * 3 + i)); CAP.pal = o; c.restore();
          /* 成本 / 利润柱 */
          const cost = COST(i, s), bx = x + 76, by = G - 14, h = cost * U, top = price * U; if (!(i === 3 && shut)) { A.box(c, bx, by - h, 54, h, '#31447f', 3); A.shade(c, bx, by - h, 54, h, 0.35, 8, -45); if (top > h) { A.box(c, bx, by - top, 54, top - h, P.acc, 3); A.shade(c, bx, by - top, 54, top - h, 0.25, 7, 45); } else { c.save(); c.globalAlpha *= 0.6 + 0.4 * Math.sin(k * 6); A.box(c, bx - 4, by - h, 62, h - top, P.acc2, 3); c.restore(); } text(c, '成本', bx + 27, by - h / 2, { size: 21, weight: 700 }); const m = price - cost; tag(c, m >= 0 ? `赚 ${m.toFixed(1)}` : `亏 ${(-m).toFixed(1)}`, bx + 27, by - Math.max(top, h) - 58, { size: 24, bg: m >= 0 ? P.acc : P.acc2, color: P.night }); }
          if (i === 3 && shut && !sold) tag(c, '关门', x - 58, G - 100, { size: 30, bg: P.acc2, color: P.night }); if (sold) tag(c, '分厂', x + 90, G - 90, { size: 28, bg: FC[1], color: P.lite, a: clamp((buy - 0.5) * 2) });
          /* 新机器：齿轮光环 */
          const nw = i === 1 ? s.p(1, 0.9, 0.6, 'back') : i === 0 ? s.p(2, 1.7, 0.6, 'back') : i === 2 ? s.p(2, 3.1, 0.6, 'back') : 0; if (nw > 0) { c.save(); c.translate(x - 96, G + 34); c.scale(nw, nw); c.save(); c.scale(0.95, 0.95); A.goods.gear(c, 1, P.acc, k * 2); c.restore(); tag(c, '新机器', 76, 0, { size: 24, bg: P.acc, color: P.night }); c.restore(); }
        });
        c.save(); c.setLineDash([16, 12]); c.lineWidth = 4; c.strokeStyle = P.ink; const ly = G - 14 - price * U; c.beginPath(); c.moveTo(40, ly); c.lineTo(1560, ly); c.stroke(); c.restore(); 
        /* 买灯的人越来越多 */
        const n = Math.round(lerp(4, 13, s.p(2, 4, 4.5, 'lin'))); for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1, x = (((i * 263 + k * 48 * d) % 1720) + 1720) % 1720 - 60, y = 822 + (i % 3) * 14; const o = CAP.pal; glow(c, x + d * 34, y - 58, 60, 0.45); A.person(c, x, y, { h: 112, dir: d, hat: ['cap', 'bun', 'tophat', 'long', 'bonnet'][i % 5], hatc: ['#0c1c4c', '#5a2f1a', '#0c1c4c', '#7a3a2a', '#ffffff'][i % 5], c: ['#d0654f', '#3fa89c', '#8d6fd0', '#d79a3f', '#5f86e0'][i % 5], legs: '#b9c6ee', top: i % 3 ? 'coat' : 'dress', walk: B.step(k, i, 7), armF: [70, 20], hold: (z) => { z.fillStyle = '#ffe08a'; z.beginPath(); z.arc(5, 8, 8, 0, TAU); z.fill(); z.lineWidth = 1.6; z.strokeStyle = P.ink; z.stroke(); } }); CAP.pal = o; } c.restore();
      }

      /* 4 一小时的光 */
      if (w[4] > 0) {
        c.save(); c.globalAlpha = w[4]; c.fillStyle = '#0c1c4c'; c.fillRect(0, 0, 1600, 900); waves(c, 0, 0, 1600, 900, { color: '#17306f', gap: 13, amp: 5, shift: k * 4 }); const t = s.since(4), u = clamp((t - 1) / 5.4), h = u * 5.37, q2 = s.p(4, 7.2, 0.6, 'back');
        c.fillStyle = '#17306f'; c.fillRect(0, 770, 1600, 140); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 770); c.lineTo(1600, 770); c.stroke(); glow(c, 330, 560, 330, 0.34);
        /* 左：1800 */
        text(c, '1800', 250, 122, { size: 76, font: 'num', align: 'center' }); A.box(c, 450, 640, 130, 16, '#a06a3c', 3); A.box(c, 464, 656, 14, 130, '#a06a3c', 3); A.box(c, 554, 656, 14, 130, '#a06a3c', 3); candle(c, 510, 640, 86, k, 1);
        const hit = Math.abs(Math.sin(k * 5)); A.person(c, 236, 800, { h: 290, hat: 'cap', hatc: '#31447f', c: '#8a6b4a', top: 'shirt', legs: '#b9c6ee', lean: 10 + hit * 6, armF: [74 + hit * 70, 10], armB: [70 + hit * 60, 12], hold: A.hold.hammer(1.3) }); A.box(c, 324, 706, 92, 66, '#5a6fa8', 3); A.box(c, 308, 684, 124, 24, '#8d9cd0', 3);
        c.save(); c.translate(702, 330); c.beginPath(); c.arc(0, 0, 146, 0, TAU); c.fillStyle = '#fbf6e2'; c.fill(); c.lineWidth = 7; c.strokeStyle = P.acc; c.stroke(); const a0 = -Math.PI / 2; const sec = new Path2D(); sec.moveTo(0, 0); sec.arc(0, 0, 134, a0, a0 + h / 12 * TAU); sec.closePath(); shape(c, sec, { fill: '#f5b14c', hatch: '#a5641a', gap: 8, hw: 1.2, angle: 40, stroke: '#0c1c4c', lw: 2.4 }); c.strokeStyle = '#0c1c4c'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.lineWidth = i % 3 ? 3 : 6; c.beginPath(); c.moveTo(Math.cos(a) * 124, Math.sin(a) * 124); c.lineTo(Math.cos(a) * 138, Math.sin(a) * 138); c.stroke(); } c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a0 + h / 12 * TAU) * 74, Math.sin(a0 + h / 12 * TAU) * 74); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a0 + h * TAU) * 112, Math.sin(a0 + h * TAU) * 112); c.stroke(); c.restore(); text(c, `${Math.floor(h)} 小时 ${String(Math.floor(h % 1 * 60)).padStart(2, '0')} 分`, 712, 536, { size: 42, font: 'song', weight: 900, color: P.acc }); text(c, '（要干这么久的活）', 712, 582, { size: 22 });
        /* 右：1992 */
        c.save(); c.setLineDash([12, 12]); c.lineWidth = 3; c.strokeStyle = P.mid; c.beginPath(); c.moveTo(868, 60); c.lineTo(868, 760); c.stroke(); c.restore(); text(c, '1992', 1230, 122, { size: 76, font: 'num', a: clamp(q2 * 1.5) }); if (q2 > 0) { const lit = s.p(4, 7.9, 0.12); if (lit > 0) glow(c, 1230, 330, 620, 0.5 * lit, '255,244,200'); cfl(c, 1230, 388, 1.6 * q2, lit > 0); A.person(c, 1040, 800, { h: 290, dir: 1, hat: 'long', hatc: '#7a3a2a', c: P.acc2, top: 'dress', armF: [lit > 0 ? 150 : 120, 10], legs: '#b9c6ee' }); text(c, '0.43 秒', 1230, 560, { size: 78, font: 'song', weight: 900, color: P.acc, a: lit }); text(c, '眨一下眼就挣到了', 1230, 624, { size: 26, a: s.p(4, 8.6, 0.5) }); }
        c.restore();
      }

      /* 5 被留在黑影里的人 */
      if (w[5] > 0) {
        c.save(); c.globalAlpha = w[5]; const f = s.p(5, 1, 7, 'lin'); glow(c, 1200, 560, 760, 0.42, '255,226,140'); for (let i = 0; i < 15; i++) { const x = 720 + i * 66; A.tower(c, x, 690, 60, 150 + hash(i, 8) * 280, { c: ['#24459a', '#2f55b0', '#1f3d8f'][i % 3], cols: 3, rows: 8, lit: 0.95, litc: '#ffe08a' }); }
        c.fillStyle = '#17306f'; c.fillRect(0, 690, 1600, 220); c.fillStyle = hatch(c, '#2a4a9c', 17, 1.4, 0); c.fillRect(0, 690, 1600, 220); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 690); c.lineTo(1600, 690); c.stroke(); for (let i = 0; i < 4; i++) streetlamp(c, 760 + i * 230, 704, 0.9, 1);
        for (let i = 0; i < 4; i++) { const x = ((i * 250 + k * 120) % 1000) + 800, fa = clamp((x - 800) / 90); c.save(); c.globalAlpha *= fa; glow(c, x + 96, 752, 70, 0.5); A.car(c, x, 780, 1.2, { kind: i % 2 ? 'T' : 'truck', dist: k * 120, c: ['#d0654f', '#3fa89c', '#8d6fd0', '#d79a3f'][i] }); c.restore(); }
        /* 蜡烛铺 */
        A.box(c, 90, 400, 330, 300, '#3a3f66', 4); A.poly(c, [[60, 402], [140, 300], [370, 300], [450, 402]], '#2a2f55', 4); c.save(); c.translate(256, 356); c.rotate(f > 0.35 ? 0.2 + Math.sin(k * 2.2) * 0.05 : 0); A.box(c, -110, -26, 220, 54, '#a06a3c', 3); text(c, '蜡烛铺', 0, 2, { size: 34, font: 'song', weight: 900, color: P.lite }); c.restore(); A.box(c, 120, 470, 110, 110, f > 0.4 ? '#141a3c' : '#ffd66e', 3); A.box(c, 280, 500, 100, 200, '#241f3f', 3); if (f > 0.4) { c.save(); c.translate(330, 590); c.rotate(-0.07); A.box(c, -44, -22, 88, 44, P.lite, 2.6); text(c, '停业', 0, 1, { size: 28, font: 'song', weight: 900, color: '#b3261e' }); c.restore(); }
        A.person(c, 480, 838, { h: 250, dir: 1, hat: 'cap', hatc: '#31447f', c: '#7a6a5a', top: 'shirt', apron: '#cfc9b8', legs: '#8d9cc8', armF: [66, 26], armB: [14, 18], nod: 12, hold: (z) => { z.save(); z.translate(6, 2); z.scale(0.42, 0.42); candle(z, 0, 0, 62, k, f < 0.55 ? 1 : 0); z.restore(); } });
        /* 赶车人和远去的马 */
        const hx = lerp(330, 170, f); A.horse(c, hx - 60, 852, 1.75, { walk: k * 5, dir: -1, c: '#6a5a4a' }); A.person(c, 650, 846, { h: 250, dir: -1, hat: 'tophat', hatc: '#0c1c4c', band: '#8d9cc8', c: '#4a4f7a', top: 'coat', legs: '#8d9cc8', armF: [58, 14], armB: [10, 20], nod: 14, hold: (z) => { z.lineWidth = 2.4; z.strokeStyle = '#a06a3c'; z.beginPath(); z.moveTo(0, 0); z.quadraticCurveTo(16, 26, 4, 44); z.quadraticCurveTo(-6, 54, 8, 58); z.stroke(); } });
        c.restore();
      }
    }
  });
})();
