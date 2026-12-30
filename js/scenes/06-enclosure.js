/* 第六幕 圈地：先得有一群除了力气什么都没有的人 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease, fmt }, ink: { shape, hatch, text, tag, roundRect, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#ebe9b4', tint: '#d5d683', mid: '#a3ab4d', deep: '#66722a', ink: '#282d0d', acc: '#b9512f', acc2: '#3f7f92', lite: '#fcfbe8' };
  /* 斜着看的大地：u 横向 0..1，v 纵深 0(远)..1(近) */
  const G = (u, v) => { const y = lerp(330, 900, v), w = lerp(1180, 1980, v); return [800 + (u - 0.5) * w, y]; };
  const quad = (u0, v0, u1, v1) => { const p = new Path2D(); [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].forEach(([u, v], i) => { const [x, y] = G(u, v); if (i) p.lineTo(x, y); else p.moveTo(x, y); }); p.closePath(); return p; };
  let strips, flock, walkRoad;
  const HEDGE = [[0.03, 0.02, 0.33, 0.44], [0.33, 0.02, 0.62, 0.44], [0.62, 0.02, 0.97, 0.44], [0.03, 0.44, 0.33, 0.98], [0.33, 0.44, 0.62, 0.98], [0.62, 0.44, 0.97, 0.98]];
  const FAMILY = [{ h: 150, hat: 'straw', hatc: '#d2a13c', c: '#8a6b3c', top: 'tunic' }, { h: 140, hat: 'kerchief', hatc: '#fcfbe8', c: '#b9512f', top: 'dress', apron: '#fcfbe8' }, { h: 92, hat: 'short', c: '#3f7f92', top: 'tunic' }, { h: 78, hat: 'bonnet', hatc: '#fcfbe8', c: '#a3ab4d', top: 'dress' }];

  function hedge(c, a, b, q) { if (q <= 0) return; const [x0, y0] = G(...a), [x1, y1] = G(...b), L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.round(L / 19)); for (let i = 0; i <= n * q; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n), r = lerp(7, 15, (y - 330) / 570); c.beginPath(); c.arc(x, y - r * 0.6, r * (0.9 + hash(i, x0) * 0.35), 0, TAU); c.fillStyle = i % 2 ? '#4f6a24' : '#5f7d2e'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = pal.ink; c.stroke(); } }

  /* 茅屋先画到离屏画布上，再一口一口擦掉屋顶 */
  let cv = null;
  function eatenHouse(c, hx, hy, bite, P) {
    if (!cv) { cv = document.createElement('canvas'); cv.width = 1000; cv.height = 840; }
    const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1000, 840); g.setTransform(2, 0, 0, 2, 500, 800);
    A.cottage(g, 0, 0, 2.7, { roof: '#cfa647', smoke: false });
    if (bite) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); for (let i = 0; i < bite; i++) { const x = 136 - i * 46, y = -176 + (i % 2) * 14; g.moveTo(x + 44, y); g.arc(x, y, 44, 0, TAU); g.moveTo(x + 30, y + 42); g.arc(x, y + 42, 30, 0, TAU); } g.fill(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = P.ink; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < bite; i++) { const x = 92 - i * 44; g.moveTo(x, -113); g.lineTo(x - 12, -150 - (i % 2) * 14); } g.stroke(); }
    c.drawImage(cv, hx - 250, hy - 400, 500, 420);
  }

  CAP.scene({
    id: 'enclosure', title: '圈地', pal,
    alt: '英格兰的公地被树篱围成私产，羊群取代条田，失去土地的家庭沿路走向冒烟的城市',
    beats: [
      { d: 8.5, year: 1500, cam: [800, 470, 1.02], m: [760, 980], text: '回到英格兰。羊毛在海外卖得好价钱，地主们一算账：种粮食不如养羊，养人更不如养羊。' },
      { d: 8.5, year: 1516, cam: [800, 500, 1.1], m: [840, 940], text: '1516 年，托马斯·莫尔写道：你们的羊从前那么温顺，如今又贪又凶，连人都吃掉了。' },
      { d: 10, year: 1800, cam: [800, 450, 1], m: [800, 1100], text: '公地围上树篱，变成私产。从 1604 到 1914 年，议会通过了五千两百多项圈地法案，圈走英格兰五分之一的土地。' },
      { d: 9.5, year: 1810, cam: [800, 480, 1.05], m: [800, 1080], text: '新农场打的粮食更多，养活了更多的人。可从前靠公地放一头牛、拾一捆柴的人家，断了生路。' },
      { d: 9, year: 1815, cam: [800, 500, 1.08], m: [760, 960], text: '他们自由了，有两层意思：不再属于哪个领主，也不再拥有哪块土地。' },
      { d: 9.5, year: 1820, cam: [920, 530, 1.26], m: [1010, 900], text: '剩下能卖的，只有一双手。路的尽头是冒烟的城市，那里正缺人。' }
    ],
    init() {
      strips = []; const F = [[0.03, 0.02, 0.33, 0.44, 7, 1], [0.33, 0.02, 0.62, 0.44, 7, 0], [0.03, 0.44, 0.33, 0.98, 7, 0], [0.62, 0.44, 0.97, 0.98, 8, 1]];
      F.forEach(([u0, v0, u1, v1, n, dir], f) => { for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; strips.push({ p: dir ? quad(lerp(u0, u1, a), v0, lerp(u0, u1, b), v1) : quad(u0, lerp(v0, v1, a), u1, lerp(v0, v1, b)), c: i % 3, u: (u0 + u1) / 2, v: lerp(v0, v1, (a + b) / 2), dir, i: i + f * 8 }); } });
      flock = Array.from({ length: 64 }, (_, i) => { const v = 0.06 + hash(i, 2) * 0.88, u = 0.06 + hash(i, 1) * 0.88; return { u, v, i }; }).sort((a, b) => a.v - b.v);
      walkRoad = track([[-120, 850], [220, 820], [560, 770], [760, 690], [700, 610], [820, 560], [1010, 545], [1180, 520], [1290, 500]]);
    },
    draw(c, s) {
      const P = pal, k = s.clock, on = (i) => s.t >= s.def.starts[i];
      B.sky(c, s, { h: 400 });
      const land = 1 - (on(5) ? s.p(5, 0, 1.2) : 0);
      if (land > 0) {
        c.save(); c.globalAlpha = land;
        rosette(c, 1240, 150, 80, { n: 16, layers: 7, inner: 0.5, rot: k * 0.05, color: '#d2a13c', lw: 1.5 }); B.cloud(c, B.drift(300, k, 7), 110, 1); B.cloud(c, B.drift(1050, k, 5), 170, 0.8);
        A.hills(c, 0, 1600, 316, 20, { fill: P.tint, stroke: P.ink, hatch: P.mid, gap: 9, angle: 14, f: 0.006 }); c.fillStyle = '#c3ca70'; c.fillRect(0, 330, 1600, 580); c.lineWidth = 2.4; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 330); c.lineTo(1600, 330); c.stroke();
        const front = on(1) ? s.p(1, 0, 7.4, 'lin') * 1.25 : -1, hed = on(2) ? 1 : 0, farm = on(3) ? s.p(3, 0.2, 1.8) : 0;
        /* 公地 */
        shape(c, quad(0.62, 0.02, 0.97, 0.44), { fill: '#8fae52', hatch: '#5f7d2e', gap: 9, angle: 60, stroke: P.ink, lw: 2 }); shape(c, quad(0.33, 0.44, 0.62, 0.98), { fill: '#a7bd60', hatch: '#6f8a35', gap: 10, angle: -30, stroke: P.ink, lw: 2 });
        const col = ['#d9c25a', '#b9bf58', '#c79a4a'];
        for (const z of strips) { const eaten = clamp((front - (z.u * 0.75 + hash(z.i, 6) * 0.25)) * 6); let f = mix(col[z.c], '#a9c065', eaten); if (farm > 0) f = mix(f, z.u < 0.33 && z.v < 0.44 ? '#e2b93f' : z.u > 0.62 ? '#7fa048' : '#c98f43', farm); shape(c, z.p, { fill: f, hatch: eaten > 0.5 && farm < 0.5 ? '#7f9a3e' : P.deep, gap: farm > 0.5 ? 6 : 9, hw: 1, angle: z.dir ? 84 : 4, stroke: eaten > 0.5 ? null : P.ink, lw: 1.8 }); }
        /* 路 */
        c.lineWidth = 34; c.strokeStyle = P.ink; c.lineCap = 'butt'; c.beginPath(); c.moveTo(...G(0.02, 0.44)); c.lineTo(...G(0.98, 0.44)); c.stroke(); c.lineWidth = 29; c.strokeStyle = '#e8d9a0'; c.stroke();
        /* 公地上的树和牛 */
        for (let i = 0; i < 9; i++) { const [x, y] = G(0.66 + (i % 5) * 0.064, 0.1 + Math.floor(i / 5) * 0.14); A.tree(c, x, y, 0.72, { t: k, c: '#5f7d2e' }); }
        const cowA = on(3) ? 1 - s.p(3, 2.4, 1) : 1; if (cowA > 0) { c.save(); c.globalAlpha *= cowA; const [x, y] = G(0.45, 0.76); A.ox(c, x + Math.sin(k * 0.3) * 16, y, 1.05, { walk: B.step(k, 0, 1.6), c: '#f1e6d0' }); const [x2, y2] = G(0.54, 0.6); A.ox(c, x2, y2, 0.8, { c: '#a5713d', dir: -1 }); c.restore(); }
        /* 树篱 */
        if (hed) HEDGE.forEach(([u0, v0, u1, v1], i) => { const d = 0.5 + i * 0.5; hedge(c, [u0, v0], [u1, v0], s.p(2, d, 1.2)); hedge(c, [u0, v0], [u0, v1], s.p(2, d + 0.3, 1.2)); hedge(c, [u1, v0], [u1, v1], s.p(2, d + 0.6, 1.2)); if (v1 > 0.9) hedge(c, [u0, v1], [u1, v1], s.p(2, d + 0.6, 1.2)); });
        /* 村子 */
        const gone = on(2) ? s.p(2, 1, 3) : 0; [[0.12, 0.47], [0.2, 0.5], [0.29, 0.47], [0.4, 0.5], [0.5, 0.47]].forEach(([u, v], i) => { const [x, y] = G(u, v), a = i === 1 ? 1 : 1 - clamp(gone * 2 - i * 0.2); if (a > 0) { c.save(); c.globalAlpha *= a; A.cottage(c, x, y, 0.92, { t: k, roof: '#cfa647', smoke: a > 0.9 }); c.restore(); } });
        const [chx, chy] = G(0.6, 0.47); A.church(c, chx, chy, 0.8, { wall: P.lite, roof: P.acc2 });
        /* 羊群越来越多 */
        const cnt = on(1) ? lerp(9, 64, s.p(1, 0, 6, 'lin')) : 5 + 4 * s.p(0, 2, 4, 'lin'), thin = on(3) ? 1 - s.p(3, 0, 1.4) * 0.72 : 1;
        flock.forEach((f) => { if (s.i === 4 && f.v > 0.6 && f.u < 0.5) return; const rank = Math.floor(hash(f.i, 11) * 64), n = cnt * thin; if (rank > n) return; const inn = clamp(n - rank), [x, y] = G(f.u + Math.sin(k * 0.2 + f.i) * 0.012, f.v), sz = lerp(0.62, 1.4, f.v) * (0.5 + inn * 0.5), eat = Math.sin(k * 1.4 + f.i * 2.2) > -0.2 ? 0.85 + Math.sin(k * 9 + f.i) * 0.12 : 0.1; A.sheep(c, x, y, sz, { dir: hash(f.i, 5) < 0.5 ? -1 : 1, eat }); });

        if (s.i === 0) { const q = s.p(0, 1.4, 0.8, 'back'), t0 = s.p(0, 2.2, 5, 'lin'); if (q > 0) { c.save(); c.translate(s.fit(190, 460) + 230, 190); c.scale(q, q); A.box(c, -230, -110, 460, 190, P.lite, 3); text(c, '卖羊毛', -196, -72, { align: 'left', size: 28, font: 'song', weight: 900, color: P.acc, raw: true }); text(c, '收租粮', -196, 38, { align: 'left', size: 28, font: 'song', weight: 900, color: P.deep, raw: true }); A.good(c, 'bale', -62, -66, 0.95); A.good(c, 'wheat', -62, 42, 0.95); for (let i = 0; i < 6; i++) { const a = clamp(t0 * 6 - i); if (a > 0) A.coin(c, -4 + i * 38, -66 - (1 - a) * 30, 18, { type: 'penny', simple: true, a }); } for (let i = 0; i < 2; i++) A.coin(c, -4 + i * 38, 42, 18, { type: 'penny', simple: true }); c.restore(); } A.person(c, 1300, 800, { h: 210, dir: -1, hat: 'tricorne', c: P.acc, top: 'coat', legs: P.lite, armF: [70, 40], hold: A.hold.paper(0.1) }); }

        /* 巨羊吃屋顶 */
        if (on(1) && s.i === 1) { const a = s.p(1, 0.8, 1.6, 'out') - s.p(1, 7.7, 0.8, 'in'); const bite = Math.floor(s.p(1, 2.6, 4.4, 'lin') * 5), chew = Math.abs(Math.sin(k * 5)); if (a > 0.01) { const hx = 720, hy = 790; eatenHouse(c, hx, hy, bite, P); c.save(); c.translate(lerp(1900, 1165, a) - bite * 20, 866); A.sheep(c, 0, 0, 8.2, { dir: -1, eat: 0.04 + chew * 0.12, walk: a < 0.99 ? B.step(k, 0, 6) : null }); c.restore(); A.person(c, 500, 852, { h: 150, dir: -1, hat: 'straw', hatc: '#d2a13c', c: '#8a6b3c', walk: B.step(k, 0, 11), armF: [130, 10], armB: [140, 10], lean: 10 }); } }

        if (on(2) && s.i === 2) {
          for (let i = 0; i < 6; i++) { const q = s.p(2, 1.2 + i * 0.6, 0.45, 'bounce'); if (q <= 0) continue; const h = HEDGE[i], [x, y] = G((h[0] + h[2]) / 2, (h[1] + h[3]) / 2); A.paper(c, x, y - 20 - (1 - q) * 420, 128, 84, { title: '法案', ts: 28, raw: true, ty: 0.32, lines: 2, ltop: 0.6, seal: 1.2, rot: (hash(i, 3) - 0.5) * 0.3 }); }
          const n = 5200 * s.p(2, 1.2, 5.6, 'out'); c.save(); c.translate(s.fit(62, 500) - 62, 0); A.box(c, 62, 62, 500, 158, P.lite, 3); text(c, '圈地法案', 92, 104, { align: 'left', size: 27, font: 'song', weight: 900 }); text(c, `${fmt(n)} 多项`, 92, 170, { align: 'left', size: 54, font: 'num', color: P.acc }); for (let i = 0; i < 5; i++) { c.beginPath(); c.rect(372 + i * 33, 142, 28, 46); c.fillStyle = i === 0 ? mix('#fcfbe8', P.acc, s.p(2, 6, 0.8)) : '#d5d683'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = P.ink; c.stroke(); } text(c, '英格兰五分之一', 452, 104, { size: s.narrow ? 27 : 23, raw: true }); c.restore();
        }
        if (on(3) && s.i === 3) {
          const [fx, fy] = G(0.2, 0.72); const g = s.p(3, 0.8, 1, 'back'); if (g > 0) { A.townhouse(c, fx, fy, 178 * g, 132 * g, { gable: 'tri', c: '#c9683f', cols: 4, rows: 2, gh: 62 * g, attic: false }); A.stack(c, fx + 150, fy, 9 * s.p(3, 1.6, 2), { r: 24, gold: true }); }
          const dr = s.p(3, 1.6, 7, 'lin'), hx = lerp(1160, 1450, dr); A.horse(c, hx, 640, 1.2, { walk: B.step(k, 0, 6) }); A.box(c, hx - 168, 594, 92, 34, P.acc, 3); A.wheel(c, hx - 122, 622, 26, k * 2.2); for (let i = 0; i < 4; i++) { c.fillStyle = P.ink; c.beginPath(); c.arc(hx - 160 + i * 25, 652 + (k * 60 + i * 9) % 18, 2.8, 0, TAU); c.fill(); } A.person(c, hx - 212, 656, { h: 128, hat: 'tricorne', c: P.acc2, top: 'coat', walk: B.step(k, 1, 6), armF: [60, 10] });
          const f = s.p(3, 2.2, 1.4); if (f > 0) { const [x0, y0] = G(0.33, 0.8), [x1, y1] = G(0.62, 0.8); c.lineWidth = 6; c.strokeStyle = P.ink; const n = 15; c.beginPath(); for (let i = 0; i <= n * f; i++) { const x = lerp(x0, x1, i / n); c.moveTo(x, y0 - 4); c.lineTo(x, y0 - 74); } c.moveTo(x0, y0 - 58); c.lineTo(lerp(x0, x1, f), y0 - 58); c.moveTo(x0, y0 - 26); c.lineTo(lerp(x0, x1, f), y0 - 26); c.stroke(); if (f > 0.9) tag(c, '私产 勿入', x0 + 118, y0 - 106, { size: 32, bg: P.acc, color: P.lite }); }
          FAMILY.forEach((o, i) => A.person(c, 780 + i * 72, 858, { ...o, h: o.h * 1.0, dir: 1, armF: [i ? 14 : 34, 20], a: s.p(3, 4, 0.8), nod: 10 }));
        }
        if (on(4) && s.i === 4) {
          const go = s.p(4, 0, 2.4, 'out'); FAMILY.forEach((o, i) => A.person(c, lerp(180, 560, go) + i * -98 + (i > 1 ? 40 : 0), 800, { ...o, h: o.h * 1.5, dir: 1, walk: go < 0.98 ? B.step(k, i, 6) : null, hold: i === 0 ? A.hold.staff(0.1) : undefined, back: i === 0 ? (g) => { g.save(); g.translate(-12, -22); g.scale(0.9, 0.9); A.hold.sack('#c79a4a')(g); g.restore(); } : undefined }));
          const px = 900; c.lineWidth = 16; c.strokeStyle = P.ink; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, 806); c.lineTo(px, 470); c.stroke(); c.lineWidth = 10; c.strokeStyle = '#a5713d'; c.stroke(); A.poly(c, [[px - 14, 486], [px + 170, 486], [px + 206, 516], [px + 170, 546], [px - 14, 546]], P.lite, 3); text(c, '城里 做工', px + 82, 517, { size: 34, font: 'song', weight: 900 }); A.poly(c, [[px + 14, 566], [px - 150, 566], [px - 184, 594], [px - 150, 622], [px + 14, 622]], P.tint, 3); text(c, '老家', px - 70, 595, { size: 30, font: 'song', weight: 900 });
          tag(c, '不属于哪个领主', 1290, s.narrow ? 300 : 440, { size: 33, a: s.p(4, 2.6, 0.6), bg: P.acc2, color: P.lite }); tag(c, '也没有哪块土地', 1290, s.narrow ? 384 : 520, { size: 33, a: s.p(4, 4.6, 0.6), bg: P.acc, color: P.lite });
        }
        c.restore();
      }
      if (on(5)) {
        const a = s.p(5, 0, 1.2); c.save(); c.globalAlpha = a; c.fillStyle = '#d9c9a0'; c.fillRect(0, 0, 1600, 900); waves(c, 0, 0, 1600, 540, { color: '#bba673', gap: 12, amp: 6, shift: k * 12 }); const soot = c.createLinearGradient(900, 0, 1600, 0); soot.addColorStop(0, 'rgba(60,50,40,0)'); soot.addColorStop(1, 'rgba(60,50,40,.42)'); c.fillStyle = soot; c.fillRect(0, 0, 1600, 540);
        for (let i = 0; i < 7; i++) A.factory(c, 1000 + i * 92, 508 + (i % 2) * 12, 0.56 + (i % 3) * 0.17, { t: k, c: ['#8c6a4a', '#7d5a42', '#a07a52'][i % 3], roof: '#5a4632', smoke: '#6d6252', seed: i * 0.17, litc: '#f2b63c', chim: P.acc, cols: 5, floors: 3 + (i % 2) });
        A.hills(c, 0, 1600, 520, 16, { fill: '#b9b25e', stroke: P.ink, hatch: '#8a8a3c', gap: 9, angle: 12, f: 0.004, ph: 0.8 });
        const z = walkRoad, half = (y) => lerp(5, 62, clamp((y - 500) / 350)); const L = [], Rr = []; z.pts.forEach(([x, y]) => { L.push([x, y - half(y) * 0.42]); Rr.unshift([x, y + half(y) * 0.6]); }); A.poly(c, [...L, ...Rr], '#eadcae', 2.6);
        for (let i = 25; i >= 0; i--) { const u = (k * 0.022 + i / 26) % 1, q = z.at(u * 0.97), h = lerp(14, 176, clamp((q.y - 500) / 350)), o = FAMILY[i % 4]; A.person(c, q.x, q.y + (i % 3 - 1) * h * 0.09, { ...o, h: h * (o.h / 150), dir: q.a > 1.7 || q.a < -1.7 ? -1 : 1, walk: B.step(k, i, 6.4), lean: 6, a: clamp(u * 12) * clamp((1 - u) * 8), back: i % 4 === 0 ? (g) => { g.save(); g.translate(-12, -22); g.scale(0.85, 0.85); A.hold.sack('#c79a4a')(g); g.restore(); } : undefined }); }
        c.restore();
      }
    }
  });
})();
