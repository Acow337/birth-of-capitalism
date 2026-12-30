/* 第四幕 大洋：世界连成一个市场，以及谁付了代价 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease, fmt }, ink: { shape, hatch, text, tag, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#0f3d47', tint: '#1a5661', mid: '#2f7d88', deep: '#86bfc0', ink: '#e8f4ef', acc: '#f2b63c', acc2: '#ef6a45', lite: '#f7fcfa', face: '#e8f4ef' };
  const { WORLD, CITY, makeMap } = A.maps;
  let map, R = {}, souls;
  const ll = (s) => track(s.split(' ').map((p) => map.xy(...p.split(',').map(Number))));

  CAP.scene({
    id: 'ocean', title: '大洋', pal,
    alt: '新航路连起世界，波托西的白银流向欧洲和中国，约一千两百五十万非洲人被贩运过大西洋',
    beats: [
      { d: 8, year: 1498, cam: [800, 450, 1], m: [760, 1180], text: '1492 年，哥伦布向西开到了美洲。1498 年，达·伽马绕过非洲到了印度。' },
      { d: 10, year: 1545, cam: [800, 460, 1.03], m: [600, 1200, 450, 1038], text: '1545 年，安第斯山上的波托西挖出银矿。1600 年前后，它一座山的产量超过世界其他银矿的总和。下井的多是被强征的原住民。' },
      { d: 10, year: 1571, cam: [800, 450, 1], m: [562, 1240, 450, 1038], text: '我也被熔了，重铸成西班牙银元。银子一路去欧洲，一路经马尼拉到中国，换丝绸和瓷器。世界头一回连成一个市场。' },
      { d: 10.5, year: 1700, cam: [610, 440, 1.42], m: [610, 860, 440], text: '这一段很沉，但不能跳过。种糖、种棉花要人手，欧洲商人从非洲运走了大约 1250 万人。' },
      { d: 10, year: 1750, cam: [610, 440, 1.42], m: [610, 860, 440], text: '约 180 万人死在海上。活下来的人，连同他们的孩子，被当作财产记进账本，和马、和糖写在一起。' },
      { d: 10, year: 1800, cam: [660, 420, 1.3], m: [610, 900, 420], text: '布和枪运去非洲，人运去美洲，糖和棉花运回欧洲。这些利润对工业革命有多重要，史学家至今还在争。' }
    ],
    init() {
      map = makeMap(WORLD, [-124, 150, -47, 66], [22, 74, 1556]);
      R.columbus = ll('-6.9,36.8 -16.5,28.3 -40,25.5 -60,25 -74.5,24');
      R.gama = ll('-9.4,38.4 -19,28 -24.5,14 -24,-4 -20,-20 -4,-32 18,-36.4 33,-32 42.5,-18 43.5,-4 58,7 75,11.2');
      R.north = ll('-66,-19.6 -73,-16.5 -80,-9 -82.5,1 -80.2,7.6'); R.home = ll('-79.4,9.8 -82,17 -85.6,22.4 -80,25.4 -60,33.5 -32,38.5 -8,36.6');
      R.asia = ll('-9.4,38.4 -19,28 -24.5,14 -24,-4 -20,-20 -4,-32 18,-36.4 33,-32 60,-16 82,-2 95,4 104,0 109,9 113.6,21.4');
      R.pac1 = ll('-100,16.6 -112,13.5 -126,12.5'); R.pac2 = ll('152,13 138,13.4 124.5,13.6 119.5,16 114.4,21.6');
      R.goods = ll('-3,51 -14,46 -21,32 -21,17 -13,5 -2,3.4'); R.people = ll('3,3 -12,-2 -30,2 -48,11 -61,15.6'); R.sugar = ll('-66,20.4 -58,31 -36,42.5 -14,48.4 -4,50.6');
      /* 每个点代表 25,000 人，按航线大致比例分配终点 */
      const from = [[-15, 13], [-8, 5], [0, 5], [5, 4.5], [8, 4], [10, -3], [12.6, -8], [13, -13], [38, -16]], fw = [0.06, 0.06, 0.1, 0.16, 0.13, 0.12, 0.24, 0.08, 0.05];
      const to = [[[-38.5, -12], [-43, -22.5], [-35.5, -8]], [[-61, 14], [-77, 18.5], [-72, 19.5], [-59.6, 13.2], [-80, 22.5]], [[-75.5, 10.6], [-68, 11], [-57, 6]], [[-79.8, 32.7], [-76.4, 37]]];
      const tw = [0.45, 0.4, 0.11, 0.04], pick = (w, r) => { let i = 0; while (i < w.length - 1 && r > w[i]) { r -= w[i]; i++; } return i; };
      souls = Array.from({ length: 500 }, (_, i) => { const a = map.xy(...from[pick(fw, hash(i, 1))]), g = to[pick(tw, hash(i, 2))], b = map.xy(...g[Math.floor(hash(i, 3) * g.length)]); const lost = i % 125 < 18; return { a: [a[0] + (hash(i, 4) - 0.5) * 12, a[1] + (hash(i, 5) - 0.5) * 12], b: [b[0] + (hash(i, 6) - 0.5) * 34, b[1] + (hash(i, 7) - 0.5) * 30], h: -26 - hash(i, 8) * 40, at: (i / 500) * 7 + hash(i, 9) * 0.5, lost, stop: 0.3 + hash(i, 10) * 0.45 }; });
    },
    draw(c, s) {
      const P = pal, k = s.clock, on = (i) => s.t >= s.def.starts[i];
      const dark = on(3) ? s.p(3, 0, 1.2) * (1 - (on(5) ? s.p(5, 0, 1.2) : 0)) : 0;
      B.sky(c, s, { fill: mix(P.paper, '#071f26', dark), line: mix(P.tint, '#0d2f38', dark), gap: 15, amp: 5, len: 120, speed: 9 });
      const land = mix('#e9dcb4', '#3a4c4e', dark), seaC = mix(P.paper, '#071f26', dark);
      const mw = 1 - s.win(1, 1, 0.8, 0.8) * (on(1) ? 1 : 0);
      if (mw > 0) { c.save(); c.globalAlpha = mw; map.draw(c, { sea: seaC, land, hatch: mix('#cdbb88', '#2b3b3d', dark), gap: 7, ink: mix('#0b2f38', '#6d8587', dark), coastc: P.deep, lw: 1.8 }); c.restore(); }

      const w0 = s.win(0, 0, 0.1, 0.8);
      if (w0 > 0) {
        c.save(); c.globalAlpha = w0; const a = s.p(0, 0.5, 2.6), b = s.p(0, 3, 4.2);
        B.route(c, R.columbus, a, { color: P.acc2, w: 4.5, dash: [4, 11] }); B.route(c, R.gama, b, { color: P.acc, w: 4.5, dash: [4, 11] });
        const x = R.columbus.at(a), y = R.gama.at(b); A.ship(c, x.x, x.y + 6, 0.5, { t: k, dir: -1, sail: P.lite, trim: P.acc2, flag: P.acc2 }); if (b > 0) A.ship(c, y.x, y.y + 6, 0.5, { t: k + 2, dir: b < 0.12 || (b > 0.25 && b < 0.99) ? 1 : -1, sail: P.lite, trim: P.acc, flag: P.acc });
        const [p1x, p1y] = map.xy(-46, 36.5), [p2x, p2y] = map.xy(66, -14); tag(c, '1492 哥伦布', p1x, p1y, { a: s.p(0, 1.6, 0.6), bg: P.acc2, color: P.lite, size: 27 }); tag(c, '1498 达·伽马', p2x, p2y, { a: s.p(0, 5.4, 0.6), bg: P.acc, color: '#0b2f38', size: 27 }); c.restore();
      }

      const w1 = s.win(1);
      if (on(1) && w1 > 0) {
        c.save(); c.globalAlpha = w1; c.fillStyle = '#d8a566'; c.fillRect(0, 0, 1600, 900); waves(c, 0, 0, 1600, 720, { color: '#c48c4c', gap: 13, amp: 6, len: 210, shift: k * 5 });
        rosette(c, 1240, 170, 92, { n: 16, layers: 7, inner: 0.5, rot: k * 0.05, color: '#a23c1f', lw: 1.6 });
        const ink = '#3b1d10'; const rng2 = new Path2D('M0,720 L140,560 L300,640 L470,520 L640,640 L900,540 L1080,650 L1260,560 L1440,640 L1600,560 L1600,900 L0,900 Z'); shape(c, rng2, { fill: '#c07a45', hatch: '#93532b', gap: 9, angle: 30, stroke: ink, lw: 2.4 });
        const mt = new Path2D('M60,820 Q240,640 400,330 Q470,196 520,190 Q580,196 650,330 Q800,640 1010,820 Z'); shape(c, mt, { fill: '#a5502e', hatch: '#6f2f18', gap: 8, hw: 1.5, angle: 62, stroke: ink, lw: 3.4 });
        c.fillStyle = '#b98352'; c.fillRect(0, 818, 1600, 90); c.fillStyle = hatch(c, '#7e5230', 12, 1.4, -8); c.fillRect(0, 818, 1600, 90); c.lineWidth = 3; c.strokeStyle = ink; c.beginPath(); c.moveTo(0, 818); c.lineTo(1600, 818); c.stroke();
        /* 坑道剖面 */
        const tun = [[260, 740, 560, 0], [340, 640, 470, 1], [390, 540, 330, 2], [440, 440, 200, 3], [474, 350, 110, 4]], sv = CAP.pal; CAP.pal = { ...P, ink, paper: '#d8a566', lite: '#fff6e6', face: '#e9c79a', acc: '#d98a2c', mid: '#a5713d' };
        c.lineCap = 'round'; for (const [x, y, w, i] of tun) { const q = s.p(1, 0.4 + i * 0.35, 0.8); if (q <= 0) continue; c.lineWidth = 58; c.strokeStyle = ink; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * q, y); c.stroke(); c.lineWidth = 50; c.strokeStyle = '#4a2715'; c.stroke(); }
        c.lineWidth = 18; c.strokeStyle = '#4a2715'; c.beginPath(); c.moveTo(525, 350); c.lineTo(525, 740); c.stroke(); c.lineWidth = 2; c.strokeStyle = '#d8a566'; c.beginPath(); for (let y = 356; y < 740; y += 13) { c.moveTo(517, y); c.lineTo(533, y); } c.stroke();
        for (const [x, y, w, i] of tun) { const n = Math.round(w / 92), q = s.p(1, 1 + i * 0.35, 0.6); if (q <= 0) continue; for (let j = 0; j <= n; j++) { const xx = x + 6 + j * (w / Math.max(1, n + 0.2)), dig = Math.max(0, Math.sin(k * 5 + j * 2 + i)), hz = (j + i) % 3; if (hz === 2) { c.fillStyle = '#f3f5f4'; c.beginPath(); for (let g = 0; g < 5; g++) { c.moveTo(xx + g * 6, y + 22); c.arc(xx + g * 6, y + 20 - (g % 2) * 6, 4.5, 0, TAU); } c.fill(); c.lineWidth = 1.2; c.strokeStyle = ink; c.stroke(); } A.person(c, xx, y + 25, { h: 45, dir: j % 2 ? 1 : -1, hat: 'cap', hatc: '#c9402b', c: hz ? '#d8a566' : '#8fb0a0', armF: [140 - dig * 80, 8], hold: A.hold.hammer(1.2 - dig * 0.5), lean: dig * 12, a: q }); } }
        /* 驮银子的羊驼队 */
        for (let i = 0; i < 4; i++) { const x = 1010 + ((k * 34 + i * 160) % 660), y = 846; if (x > 1590) continue; A.sheep(c, x, y, 1.25, { walk: B.step(k, i, 7), c: '#f0dcb8' }); c.lineWidth = 10; c.strokeStyle = ink; c.beginPath(); c.moveTo(x + 24, y - 46); c.lineTo(x + 31, y - 78); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#f0dcb8'; c.stroke(); c.beginPath(); c.ellipse(x + 37, y - 80, 11, 6.5, 0.1, 0, TAU); c.fillStyle = '#f0dcb8'; c.fill(); c.lineWidth = 2; c.strokeStyle = ink; c.stroke(); A.box(c, x - 18, y - 58, 28, 17, '#f3f5f4', 2); }
        /* 两堆银锭 */
        const bar = (x, y, q) => { if (q <= 0) return; c.save(); c.translate(0, (1 - q) * -60); c.globalAlpha *= clamp(q * 2); A.poly(c, [[x - 29, y], [x + 29, y], [x + 22, y - 19], [x - 22, y - 19]], '#eef2f3', 2); A.shade(c, x - 22, y - 19, 14, 19, 0.5, 4); c.restore(); };
        const pile = (x, n, d) => { let i = 0; for (let r = 0; i < n; r++) { for (let q = 0; q < 4 && i < n; q++, i++) bar(x - 93 + q * 62 + (r % 2) * 12, 760 - r * 21, s.p(1, d + i * 0.07, 0.4, 'bounce')); } };
        pile(1120, 32, 3.6); pile(1410, 26, 6); tag(c, '波托西', 1130, 552, { size: 27, bg: ink, color: '#fff6e6', a: s.p(1, 3.4, 0.5) }); tag(c, '全世界其他银矿', 1412, 574, { size: 27, bg: ink, color: '#fff6e6', a: s.p(1, 5.8, 0.5) });
        CAP.pal = sv; c.restore();
      }

      const w2 = s.win(2);
      if (on(2) && w2 > 0) {
        c.save(); c.globalAlpha = w2; const q = [s.p(2, 1.6, 1.1), s.p(2, 2.6, 1.8), s.p(2, 4.2, 2.6), s.p(2, 4.2, 0.8), s.p(2, 4.9, 1)];
        const co = (g, x, y, a, i) => A.coin(g, x, y, 11, { type: 'none', simple: true, flip: k * 5 + i }); [R.north, R.home, R.asia, R.pac1, R.pac2].forEach((r, i) => { B.route(c, r, q[i], { color: '#0b2f38', w: 8 }); B.route(c, r, q[i], { color: P.lite, w: 3, dash: [2, 9], shift: k * 26 }); B.flow(c, r, { n: Math.max(3, Math.round(r.length / 58)), t: k, speed: 52 / r.length, to: q[i], draw: co }); });
        const [cx, cy] = map.xy(...CITY.canton), g = s.p(2, 6.4, 0.7, 'back'); if (g > 0) { A.good(c, 'porcelain', cx + 72, cy - 34, 1.15 * g); A.good(c, 'silk', cx + 76, cy + 28, 1.05 * g); }
        const L = [['potosi', '波托西', 62, 4, 0.8], ['seville', '塞维利亚', -6, -28, 3.6], ['manila', '马尼拉', 6, 38, 5.2], ['canton', '广州', -52, -14, 5.8], ['acapulco', '阿卡普尔科', 6, 36, 4]]; L.forEach(([id, n, dx, dy, d]) => { const [x, y] = map.xy(...CITY[id]), a = s.p(2, d, 0.5); if (a <= 0) return; c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fillStyle = P.acc2; c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#0b2f38'; c.stroke(); c.restore(); tag(c, n, x + dx, y + dy, { size: 24, bg: '#0b2f38', color: P.lite, a }); });
        const m = s.p(2, 0.2, 1.8); B.hero(c, 210, 690, 92, { type: 'real', back: 'penny', flip: lerp(Math.PI * 3, 0, m), shine: B.shine(k) }); tag(c, '我，西班牙银元', 210, 818, { size: 26, a: s.p(2, 1.7, 0.5), bg: P.lite, color: '#0b2f38' }); c.restore();
      }

      /* 贩运：每个点 25,000 人。画面尽量克制 */
      if (on(3) && s.i <= 5) {
        const w = s.i === 5 ? 1 - s.p(5, 0, 1) : 1, t3 = s.since(3); if (w > 0) {
          c.save(); c.globalAlpha = w; let out = 0, dead = 0;
          for (const d of souls) { const u0 = (t3 - 0.6 - d.at) / 2.4; if (u0 <= 0) continue; out++; const u = Math.min(u0, d.lost ? d.stop : 1), e = u * u * (3 - 2 * u) * (d.lost ? 1 : 1), x = lerp(d.a[0], d.b[0], e), y = lerp(d.a[1], d.b[1], e) + Math.sin(e * Math.PI) * d.h; if (d.lost && u0 >= d.stop) { dead++; const f = clamp((u0 - d.stop) * 2); c.globalAlpha = w * lerp(1, on(4) ? 0.95 : 0.4, f); c.fillStyle = mix(P.acc, on(4) ? '#ef6a45' : '#7d989a', f); } else { c.globalAlpha = w; c.fillStyle = P.acc; } c.beginPath(); c.arc(x, y, 3.5, 0, TAU); c.fill(); }
          c.globalAlpha = w; const x0 = s.view.x0 + 46, y0 = s.view.y1 - 92; text(c, on(4) ? '死在海上' : '被贩运的人', x0, y0 - 58, { align: 'left', size: 25, color: '#a9c4c4' }); text(c, on(4) ? '约 1,800,000' : (out > 499 ? '约 ' : '') + fmt(out * 25000), x0, y0 - 10, { align: 'left', size: 58, font: 'num', color: on(4) ? P.acc2 : P.lite }); text(c, '每个点代表 25,000 人', x0, y0 + 40, { align: 'left', size: 20, color: '#8fb0b2' }); c.restore();
        }
      }
      if (s.i === 4 || (s.i === 5 && s.bt < 1)) { const q = s.p(4, 3.4, 1.2, 'out'), o = s.i === 5 ? 1 - s.p(5, 0, 0.8) : 1; if (q > 0) { const rows = ['男一名', '女一名', '孩子一名', '马两匹', '糖四十桶']; c.save(); c.globalAlpha = o; A.paper(c, lerp(1500, 976, q), 452, 250, 400, { fill: '#efe6cc', title: '财产清单', ts: 32, raw: true, ty: 0.11, draw(g) { rows.forEach((r, i) => { A.write(g, r, -88, -82 + i * 58, s.p(4, 4.6 + i * 0.7, 0.6, 'lin'), { size: 31, raw: true }); g.lineWidth = 1.4; g.strokeStyle = 'rgba(33,38,43,.35)'; g.beginPath(); g.moveTo(-96, -58 + i * 58); g.lineTo(96, -58 + i * 58); g.stroke(); }); } }); c.restore(); } }

      if (on(5)) {
        c.save(); c.globalAlpha = s.p(5, 0.3, 1); const q = [s.p(5, 0.8, 1.3), s.p(5, 2.6, 1.3), s.p(5, 4.4, 1.3)], cols = [P.acc2, '#c9d6d2', P.acc];
        [R.goods, R.people, R.sugar].forEach((r, i) => { B.route(c, r, q[i], { color: '#0b2f38', w: 15 }); B.route(c, r, q[i], { color: cols[i], w: 8 }); if (q[i] >= 1) { const e = r.at(1); c.save(); c.translate(e.x, e.y); c.rotate(e.a); A.poly(c, [[20, 0], [-8, -17], [-8, 17]], cols[i], 0); c.restore(); } });
        B.flow(c, R.goods, { n: 3, t: k, speed: 0.13, to: q[0], draw: (g, x, y, a, i) => A.good(g, i % 2 ? 'gun' : 'cloth', x, y, 0.72) }); B.flow(c, R.sugar, { n: 4, t: k, speed: 0.13, to: q[2], draw: (g, x, y, a, i) => { const sv = CAP.pal; CAP.pal = { ...P, ink: '#0b2f38' }; A.good(g, ['sugar', 'cotton', 'tobacco', 'barrel'][i], x, y, 0.8); CAP.pal = sv; } });
        const a = map.xy(-4, 27), b = map.xy(-29, -9.5), d = map.xy(-49, 45); tag(c, '布、枪、铁器', a[0], a[1], { a: s.p(5, 1.8, 0.5), bg: P.acc2, color: P.lite, size: 25 }); tag(c, '人', b[0], b[1], { a: s.p(5, 3.4, 0.5), bg: '#c9d6d2', color: '#0b2f38', size: 27 }); tag(c, '糖、棉花、烟草', d[0], d[1], { a: s.p(5, 5.2, 0.5), bg: P.acc, color: '#0b2f38', size: 25 }); c.restore();
      }
    }
  });
})();
