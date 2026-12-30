/* 第三幕 账本与汇票：钱第一次不用搬动也能赶路 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease }, ink: { shape, hatch, text, tag, roundRect, arrow, rosette, waves }, art: A, set: B } = CAP;
  const pal = { paper: '#d2e6ea', tint: '#aaced6', mid: '#5b9bab', deep: '#23657a', ink: '#0b2b3c', acc: '#e0a11b', acc2: '#c9432b', lite: '#f3fafb' };
  const { EUROPE, CITY, makeMap } = A.maps;
  let map, road, bill, sky0;
  const ROOF = '#c8613f', WALL = ['#f1d9a8', '#e8c48c', '#f5e6c8', '#dfb27a'];

  /* 佛罗伦萨：老桥、领主宫、钟楼，圆顶随年份盖起来 */
  function florence(c, s, k, dome) {
    const P = pal;
    A.hills(c, 0, 1600, 470, 40, { fill: '#a9c9b4', stroke: P.ink, f: 0.0042, ph: 0.4, hatch: '#6f9f8b', gap: 9, angle: 18 });
    for (let i = 0; i < 26; i++) A.tree(c, 20 + i * 64, 478 + Math.sin(i * 1.9) * 24, 0.42, { kind: 'pine', c: '#3f7a66', t: k });
    const house = (x, y, w, h, i) => { A.box(c, x - w / 2, y - h, w, h, WALL[i % 4], 2.2); A.shade(c, x - w / 2, y - h, w * 0.3, h, 0.3, 6); A.poly(c, [[x - w / 2 - 6, y - h], [x - w / 2 + w * 0.26, y - h - 20], [x + w / 2 - w * 0.26, y - h - 20], [x + w / 2 + 6, y - h]], ROOF, 2.2); c.fillStyle = P.ink; for (let r = 0; r < Math.floor(h / 34); r++) for (let q = 0; q < Math.floor(w / 26); q++) c.fillRect(x - w / 2 + 11 + q * 26, y - h + 12 + r * 34, 7, 13); };
    for (let i = 0; i < 20; i++) house(30 + i * 82, 600, 84, 74 + hash(i, 3) * 58, i);
    /* 大教堂 */
    c.save(); c.translate(1010, 600);
    A.box(c, -190, -150, 210, 150, '#f5efe2'); c.fillStyle = '#4d8a72'; for (let i = 0; i < 7; i++) c.fillRect(-182 + i * 29, -144, 5, 144); c.fillRect(-190, -98, 210, 5); c.fillStyle = P.ink; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-160 + i * 50, -72, 11, 0, TAU); c.fill(); }
    A.poly(c, [[-200, -148], [-176, -182], [10, -182], [24, -148]], ROOF); A.box(c, 0, -204, 172, 204, '#f5efe2'); c.fillStyle = '#4d8a72'; for (let i = 0; i < 6; i++) c.fillRect(10 + i * 30, -198, 5, 198); c.fillStyle = P.ink; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(36 + i * 50, -170, 12, 0, TAU); c.fill(); }
    c.save(); c.beginPath(); c.rect(-40, -204 - 190 * dome, 260, 190 * dome + 2); c.clip(); const d = new Path2D('M-4,-204 Q4,-318 86,-356 Q168,-318 176,-204 Z'); shape(c, d, { fill: ROOF, hatch: P.ink, gap: 7, hw: 0.9, angle: 0, stroke: P.ink, lw: 3 }); c.lineWidth = 5; c.strokeStyle = P.lite; c.beginPath(); for (const a of [-0.55, 0, 0.55]) { c.moveTo(86, -356); c.quadraticCurveTo(86 + a * 130, -300, 86 + a * 126, -204); } c.stroke(); A.box(c, 74, -386, 24, 34, P.lite, 2.4); A.poly(c, [[70, -384], [86, -410], [102, -384]], P.lite, 2.4); c.restore();
    if (dome > 0 && dome < 1) { const y = -204 - 176 * dome; c.lineWidth = 3; c.strokeStyle = '#8a5a30'; c.beginPath(); c.moveTo(30, y); c.lineTo(142, y); c.moveTo(86, y); c.lineTo(86, y - 60); c.lineTo(134, y - 60 + Math.sin(k) * 3); c.moveTo(134, y - 60); c.lineTo(134, y - 24); c.stroke(); A.box(c, 126, y - 24, 16, 12, P.lite, 2); }
    /* 乔托钟楼 */
    A.box(c, -258, -326, 50, 326, '#f5efe2'); c.fillStyle = '#4d8a72'; for (let i = 1; i < 6; i++) c.fillRect(-258, -326 + i * 56, 50, 6); c.fillStyle = '#d58d7a'; c.fillRect(-252, -320, 5, 320); c.fillRect(-219, -320, 5, 320); c.fillStyle = P.ink; for (let i = 0; i < 4; i++) c.fillRect(-239, -300 + i * 56, 12, 28); A.box(c, -264, -334, 62, 12, '#f5efe2'); c.restore();
    /* 领主宫 */
    c.save(); c.translate(540, 600); A.box(c, -76, -196, 152, 196, '#c49a63'); A.shade(c, -76, -196, 152, 196, 0.35, 7, 0); for (let i = 0; i < 6; i++) A.box(c, -84 + i * 29, -220, 18, 26, '#c49a63', 2); A.box(c, -84, -200, 168, 12, '#c49a63', 2.2); A.box(c, -14, -352, 36, 156, '#c49a63'); A.box(c, -20, -372, 48, 26, '#c49a63'); A.poly(c, [[-12, -372], [4, -404], [20, -372]], ROOF, 2.2); c.fillStyle = P.ink; for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) c.fillRect(-60 + i * 34, -160 + r * 58, 13, 26); c.beginPath(); c.arc(4, -330, 9, 0, TAU); c.fillStyle = P.lite; c.fill(); c.lineWidth = 2; c.strokeStyle = P.ink; c.stroke(); c.restore();
    /* 阿诺河与老桥 */
    c.fillStyle = '#78b6bf'; c.fillRect(0, 600, 1600, 300); waves(c, 0, 612, 1600, 290, { color: P.lite, gap: 17, amp: 5, len: 130, shift: k * 14 }); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 600); c.lineTo(1600, 600); c.stroke();
    const br = new Path2D('M-20,760 L-20,656 L1620,656 L1620,760 L1520,760 Q1300,664 1080,760 L1020,760 Q800,664 580,760 L520,760 Q300,664 80,760 Z'); shape(c, br, { fill: '#cda56d', hatch: P.ink, gap: 12, hw: 0.9, angle: 0, stroke: P.ink, lw: 3 }); for (const x of [30, 550, 1050, 1570]) A.box(c, x - 42, 740, 84, 170, '#cda56d', 3);
    for (let i = 0; i < 19; i++) { const x = 20 + i * 86, h = 48 + hash(i, 9) * 26; if (i > 7 && i < 11) continue; A.box(c, x - 40, 656 - h, 80, h, WALL[(i + 1) % 4], 2.2); A.poly(c, [[x - 46, 656 - h], [x - 40, 642 - h], [x + 40, 642 - h], [x + 46, 656 - h]], ROOF, 2); c.fillStyle = P.ink; c.fillRect(x - 24, 668 - h, 11, 15); c.fillRect(x + 10, 668 - h, 11, 15); }
  }

  CAP.scene({
    id: 'ledger', title: '账本与汇票', pal,
    alt: '佛罗伦萨的银行家用汇票代替搬运金币，把利息藏进汇率，用复式记账算清每一笔',
    beats: [
      { d: 8.5, year: 1397, cam: [800, 470, 1.02], m: [800, 980], text: '我搬到了佛罗伦萨。这里的金币叫弗罗林，全欧洲都认。1397 年，美第奇家在这儿开了银行。' },
      { d: 8, year: 1400, cam: [800, 560, 1.2], m: [700, 960], text: '生意越做越远。可是带着一箱金子翻山越岭，等于请强盗吃饭。' },
      { d: 10, year: 1410, cam: [800, 450, 1], m: [820, 1180], text: '于是有了汇票。在佛罗伦萨交钱，拿走一张纸；到了布鲁日，凭纸取钱。金子没动，钱已经到了。' },
      { d: 11, year: 1441, cam: [800, 450, 1], m: [640, 1240, 450, 1038], text: '教会不许放贷取利，利息就换了张脸。1441 年有一笔：去时一杜卡特换 54½ 格罗特，回来只要 51½，差的 3 格罗特就是它。' },
      { d: 11, year: 1460, cam: [800, 450, 1], m: [800, 1240], text: '钱多了就得记清楚。复式记账让每一笔都写两遍，一遍记去处，一遍记来路，两边必须相等。' },
      { d: 9.5, year: 1494, cam: [800, 460, 1.03], m: [620, 900, 450, 880], text: '1494 年，修士帕乔利把这套办法印成了书。从此翻开账本就知道赚了还是亏了。生意长出了眼睛。' }
    ],
    init() {
      map = makeMap(EUROPE, [-9, 25, 38.6, 56], [120, -20, 1360]);
      road = track([[-60, 770], [240, 742], [520, 700], [800, 716], [1080, 690], [1380, 716], [1700, 700]]);
      const a = map.xy(...CITY.florence), b = map.xy(...CITY.bruges);
      bill = track([a, [lerp(a[0], b[0], 0.2) + 130, lerp(a[1], b[1], 0.3)], [lerp(a[0], b[0], 0.6) + 120, lerp(a[1], b[1], 0.72)], b]);
    },
    draw(c, s) {
      const P = pal, k = s.clock;
      B.sky(c, s, { h: 900 });
      const w0 = s.win(0, 0, 0.1, 0.8), w1 = s.win(1), w2 = s.win(2), w3 = s.win(3), w4 = s.win(4), w5 = s.win(5), on = (i) => s.t >= s.def.starts[i];
      const sunA = Math.max(w0, s.i < 2 ? 1 - s.p(1, 0, 0.8) : 0, on(5) ? w5 : 0);
      if (sunA > 0) { c.save(); c.globalAlpha = sunA; rosette(c, 250, 150, 84, { n: 16, layers: 7, inner: 0.5, rot: k * 0.05, color: P.acc, lw: 1.5 }); rosette(c, 250, 150, 40, { n: 9, layers: 6, inner: 0.3, rot: -k * 0.08, color: P.acc, lw: 1.5 }); c.restore(); }
      if (w0 > 0) {
        c.save(); c.globalAlpha = w0; B.cloud(c, B.drift(700, k, 8), 130, 1); B.cloud(c, B.drift(1400, k, 6), 220, 0.8); florence(c, s, k, 0);
        const a = s.p(0, 0.6, 1.8, 'out'), b = s.p(0, 1.4, 1.8, 'out');
        B.hero(c, lerp(-140, 620, a), 700, 96, { type: 'penny', rot: lerp(-11, -0.1, a), shine: B.shine(k) }); B.hero(c, lerp(1760, 960, b), 700, 96, { gold: true, type: 'florin', rot: lerp(11, 0.1, b), shine: B.shine(k + 2) });
        tag(c, '我', 620, 832, { size: 28, a: s.p(0, 2.6, 0.5) }); tag(c, '金弗罗林', 960, 832, { size: 28, a: s.p(0, 3.2, 0.5), bg: P.acc, color: P.ink }); c.restore();
      }
      if (on(1) && w1 > 0) {
        c.save(); c.globalAlpha = w1; c.fillStyle = P.paper; c.fillRect(0, 0, 1600, 900); waves(c, 0, 0, 1600, 560, { color: P.tint, gap: 13, amp: 5, shift: k * 6 });
        for (const [off, y, col, seed, amp] of [[0, 470, '#9cc3cd', 3, 230], [70, 560, '#6fa3b0', 8, 170]]) { const pts = [[-40, 900]]; for (let i = 0; i <= 14; i++) pts.push([-40 + i * 122 + off * 0.3, y - (i % 2 ? amp * (0.6 + hash(i, seed) * 0.6) : 10)]); pts.push([1700, 900]); A.poly(c, pts, col, 2.6); for (let i = 1; i <= 14; i += 2) { const [x, yy] = pts[i + 1]; A.poly(c, [[x, yy], [x - 26, yy + 44], [x - 8, yy + 34], [x + 4, yy + 50], [x + 16, yy + 34], [x + 28, yy + 46]], P.lite, 2); } c.fillStyle = hatch(c, P.ink, 10, 1, -58); c.save(); c.globalAlpha *= 0.3; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.fill(); c.restore(); }
        const g = new Path2D(); g.moveTo(-20, 900); road.pts.forEach(([x, y]) => g.lineTo(x, y - 26)); g.lineTo(1700, 900); g.closePath(); shape(c, g, { fill: '#8fb58a', hatch: '#5f8f72', gap: 11, angle: 20, stroke: P.ink, lw: 2.6 });
        c.lineWidth = 50; c.strokeStyle = P.ink; c.beginPath(); road.trace(c, 0, 1); c.stroke(); c.lineWidth = 45; c.strokeStyle = '#e6d6ab'; c.stroke();
        const go = lerp(0.1, 0.6, s.span(1)), stop = s.p(1, 4.6, 0.4), u = Math.min(go, 0.42), z = road.at(u), y = z.y, wk = go < 0.42;
        A.horse(c, z.x, y, 1.15, { walk: wk ? B.step(k, 0, 6) : null }); c.save(); c.translate(z.x - 8, y - 72); A.chest(c, 0, 0, 0.56, 0, {}); c.restore(); A.person(c, z.x - 130, y + 6, { h: 148, hat: 'chaperon', hatc: P.acc2, c: P.deep, top: 'robe', walk: wk ? B.step(k, 0, 6) : null, armF: stop > 0.5 ? [140, 20] : [50, 20], armB: stop > 0.5 ? [150, 10] : undefined, hold: stop > 0.5 ? undefined : A.hold.staff(0) }); A.person(c, z.x + 118, y - 2, { h: 140, hat: 'cap', c: '#6f9f8b', walk: wk ? B.step(k, 2, 6) : null, armB: [-60, 10], armF: stop > 0.5 ? [150, 0] : [20, 20], lean: stop * -10 });
        const pop = s.p(1, 4.2, 0.5, 'back'); [[1010, 0], [1150, 1], [1290, 2], [330, 3]].forEach(([x, i]) => { const yy = road.at(x / 1760 + 0.034).y; if (pop > 0) { const f = x > 800 ? -1 : 1; A.person(c, x + f * pop * 34, yy + 10 + (1 - pop) * 40, { h: 146, dir: f, hat: 'hood', hatc: P.ink, c: ['#5c3b45', '#3f4d5c', '#5c4a30', '#5c3b45'][i], armF: [92, 6], hold: (q) => { q.rotate(1.5); q.lineWidth = 5; q.strokeStyle = P.lite; q.beginPath(); q.moveTo(0, 0); q.lineTo(0, 42); q.stroke(); q.lineWidth = 2; q.strokeStyle = P.ink; q.strokeRect(-3, 2, 6, 42); }, a: clamp(pop) }); } A.tree(c, x, yy + 34, 1.5, { t: k, c: '#3f7a66' }); });
        c.restore();
      }
      if (on(2) && w2 > 0) {
        c.save(); c.globalAlpha = w2; map.draw(c, { sea: P.paper, land: '#e4ecd2', hatch: '#c3d2ae', ink: P.ink });
        for (const [id, nm, dx, dy] of [['rome', '罗马', 0, 34], ['venice', '威尼斯', 66, -10], ['milan', '米兰', -44, 22], ['geneva', '日内瓦', -56, 0], ['lyon', '里昂', -44, 8], ['avignon', '阿维尼翁', -72, 0], ['london', '伦敦', -48, -12], ['pisa', '比萨', -40, 14]]) { const [x, y] = map.xy(...CITY[id]); c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fillStyle = P.acc2; c.fill(); c.lineWidth = 2; c.strokeStyle = P.ink; c.stroke(); text(c, nm, x + dx, y + dy, { size: 22, halo: '#e4ecd2', color: P.ink }); }
        const u = s.p(2, 3.2, 3), F = bill.at(0), G = bill.at(1); B.route(c, bill, 1, { color: P.acc2, w: 5, dash: [5, 13], shift: k * 20, under: alpha(P.lite, 0.8) });
        const nz = s.narrow, desk = (x, y, who, side, on2) => { c.save(); c.translate(nz ? (x > 800 ? 1200 : 400) : x, y); if (nz) c.scale(0.74, 0.74); c.beginPath(); c.arc(0, 0, 168, 0, TAU); c.fillStyle = P.lite; c.fill(); c.save(); c.clip(); waves(c, -170, -170, 340, 340, { color: P.tint, gap: 12, amp: 4 }); c.fillStyle = '#cda56d'; c.fillRect(-170, 96, 340, 90); A.person(c, -72, 128, { h: 168, hat: 'chaperon', hatc: who.h, c: who.c, top: 'robe', armF: [70, 14] }); A.person(c, 78, 128, { h: 168, dir: -1, hat: 'beret', hatc: P.ink, c: P.deep, top: 'robe', collar: P.lite, armF: [70, 14] }); A.box(c, -34, 52, 68, 78, '#a5713d'); on2(); c.restore(); c.lineWidth = 9; c.strokeStyle = P.lite; c.stroke(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke(); rosette(c, 0, 0, 186, { n: 36, layers: 5, inner: 0.9, color: P.deep, lw: 1.2 }); c.restore(); };
        c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(F.x, F.y); c.lineTo(s.narrow ? 1070 : 1150, s.narrow ? 605 : 580); c.moveTo(G.x, G.y); c.lineTo(s.narrow ? 530 : 466, s.narrow ? 240 : 226); c.stroke();
        const give = s.p(2, 0.8, 1.4), take = s.p(2, 6.6, 1.2);
        desk(1300, 640, { h: P.acc2, c: P.acc2 }, 1, () => { A.stack(c, 2, 52, 1 + 6 * give, { r: 22, gold: true }); if (give > 0 && give < 1) A.coin(c, lerp(-40, 0, give), 0, 14, { gold: true, simple: true, type: 'none', flip: k * 8 }); if (s.bt > 2.2 && u <= 0) A.paper(c, 30, 16, 40, 48, { lines: 4, llw: 1.4, rot: 0.1 }); });
        desk(300, 250, { h: P.acc2, c: P.acc2 }, -1, () => { A.stack(c, 2, 52, 7 * take, { r: 22, gold: true, seed: 4 }); if (u >= 1) A.paper(c, 30, 14, 40, 48, { lines: 4, llw: 1.4, rot: 0.1 }); });
        tag(c, '佛罗伦萨：交钱', nz ? 1200 : 1300, nz ? 806 : 836, { size: 28 }); tag(c, '布鲁日：取钱', nz ? 400 : 300, nz ? 416 : 446, { size: 28 });
        for (const [z, dx] of [[F, 0], [G, 0]]) { c.beginPath(); c.arc(z.x, z.y, 12, 0, TAU); c.fillStyle = P.acc; c.fill(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke(); }
        if (u > 0 && u < 1) { const z = bill.at(u); A.paper(c, z.x, z.y, 128, 88, { rot: Math.sin(k * 3) * 0.12 - 0.1, bend: Math.sin(k * 6) * 12, lines: 3, ltop: 0.5, title: '汇票', ts: 27, raw: true, ty: 0.24, seal: 1.3 }); }
        c.restore();
      }
      if (on(3) && w3 > 0) {
        c.save(); c.globalAlpha = w3; const g = 730, u = 9.4;
        A.church(c, 210, 730, 2.4, { wall: P.lite, roof: P.deep }); tag(c, '放贷取利是罪', 236, 782, { size: 28, a: s.p(3, 0.5, 0.6), bg: P.acc2, color: P.lite });
        c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(60, g); c.lineTo(1540, g); c.stroke();
        const bar = (x, v, d, col, t1, t2) => { const q = s.p(3, d, 1.3), h = v * u * q; A.box(c, x - 88, g - h, 176, h, col, 3); A.shade(c, x - 88, g - h, 60, h, 0.4, 7); if (q > 0.95) text(c, t2, x, g - h + 46, { size: 50, font: 'num', weight: 700, color: v > 52 ? P.lite : P.ink }); tag(c, t1, x, 782, { size: 27, a: s.p(3, d, 0.6) }); };
        bar(690, 54.5, 1.2, P.mid, '威尼斯：换出去', '54½'); bar(1010, 51.5, 3.4, P.tint, '布鲁日：换回来', '51½');
        const gap = s.p(3, 5.4, 0.9, 'back'); if (gap > 0) { const y0 = g - 54.5 * u, y1 = g - 51.5 * u; c.setLineDash([9, 8]); c.lineWidth = 3; c.strokeStyle = P.acc2; c.beginPath(); c.moveTo(780, y0); c.lineTo(1330, y0); c.moveTo(1100, y1); c.lineTo(1330, y1); c.stroke(); c.setLineDash([]); c.fillStyle = P.acc2; c.fillRect(922, y0, 176, (y1 - y0) * clamp(gap));
          const x = 1350, y = 400, mk = s.p(3, 7.4, 1.1); c.save(); c.translate(x, y + 60); c.scale(gap, gap); rosette(c, 0, 0, 150, { n: 14, layers: 7, inner: 0.72, color: P.acc2, rot: k * 0.06 }); A.coin(c, 0, 0, 98, { type: 'blank' }); text(c, mk > 0.35 ? '利息' : '', 0, 2, { size: 50, font: 'song', weight: 900, color: P.ink, raw: true });
          c.translate(lerp(0, -128, mk), lerp(-4, -138, mk)); c.rotate(-0.42 * mk); const m = new Path2D('M-92,-30 Q-50,-50 0,-26 Q50,-50 92,-30 Q98,26 52,30 Q18,32 0,8 Q-18,32 -52,30 Q-98,26 -92,-30 Z M-62,-12 Q-42,-24 -22,-6 Q-42,8 -62,-12 Z M62,-12 Q42,-24 22,-6 Q42,8 62,-12 Z'); c.fillStyle = P.acc2; c.fill(m, 'evenodd'); c.lineWidth = 3.4; c.strokeStyle = P.ink; c.stroke(m); c.fillStyle = P.acc; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(i * 16, -50 - (9 - i * i) * 2.4, 6, 17, i * 0.2, 0, TAU); c.fill(); c.lineWidth = 1.6; c.stroke(); } c.restore(); tag(c, mk > 0.35 ? '面具底下是利息' : '差 3 格罗特，叫“汇率”', x, y + 250, { size: 28, a: clamp(gap), bg: P.acc, color: P.ink }); }
        c.restore();
      }
      if (on(4) && w4 > 0) {
        c.save(); c.globalAlpha = w4; s.squeeze(180, 1420, 500); const op = s.p(4, 0, 1.1, 'back');
        const rows = [['现金', '股本', 300, 1.3], ['羊毛', '现金', 120, 3.4], ['布鲁日欠款', '卖出羊毛', 150, 5.5]];
        let L = 0; const sums = rows.map((r) => r[2] * s.p(4, r[3] + 1.2, 0.5, 'lin')), tot = sums.reduce((a, b) => a + b, 0), tilt = rows.reduce((a, r) => a + (s.p(4, r[3], 0.7, 'out') - s.p(4, r[3] + 0.9, 0.7, 'elastic')) * 0.16, 0);
        /* 天平 */
        c.save(); c.translate(800, 92); c.lineWidth = 9; c.strokeStyle = P.ink; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 96); c.stroke(); c.rotate(-tilt); c.lineWidth = 8; c.beginPath(); c.moveTo(-330, 0); c.lineTo(330, 0); c.stroke(); for (const d of [-1, 1]) { c.save(); c.translate(d * 330, 0); c.rotate(tilt); c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(-52, 66); c.moveTo(0, 0); c.lineTo(52, 66); c.stroke(); A.stack(c, 0, 66, tot / 95, { r: 28, gold: true, seed: 5 + d }); c.beginPath(); c.moveTo(-64, 64); c.quadraticCurveTo(0, 104, 64, 64); c.closePath(); c.fillStyle = P.acc; c.fill(); c.lineWidth = 3; c.stroke(); c.restore(); } c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fillStyle = P.acc2; c.fill(); c.lineWidth = 3; c.stroke(); c.restore();
        A.ledger(c, 800, 540, 1240 * op + 1, 600, { cover: P.acc2, top: 128, nl: 6, draw(g, z) {
          if (op < 0.95) return; text(g, '借', -330, -226, { size: 46, font: 'song', weight: 900, color: '#21262b', raw: true }); text(g, '贷', 330, -226, { size: 46, font: 'song', weight: 900, color: '#21262b', raw: true }); text(g, '（钱去了哪儿）', -210, -222, { size: 24, color: '#4b555c', raw: true }); text(g, '（钱从哪儿来）', 450, -222, { size: 24, color: '#4b555c', raw: true });
          rows.forEach(([a, b, v, d], i) => { const y = -146 + i * 75; A.write(g, a, -560, y, s.p(4, d, 0.7, 'lin'), { size: 40, raw: true }); A.write(g, String(v), -170, y, s.p(4, d + 0.4, 0.4, 'lin'), { size: 44, font: 'num', raw: true }); A.write(g, b, 60, y, s.p(4, d + 0.9, 0.7, 'lin'), { size: 40, raw: true }); A.write(g, String(v), 452, y, s.p(4, d + 1.3, 0.4, 'lin'), { size: 44, font: 'num', raw: true }); if (s.p(4, d + 1.6, 0.4) > 0) { g.save(); g.globalAlpha *= s.p(4, d + 1.6, 0.4) * 0.8; g.setLineDash([6, 8]); g.lineWidth = 2.4; g.strokeStyle = P.acc2; g.beginPath(); g.moveTo(-80, y); g.lineTo(46, y); g.stroke(); g.restore(); } });
          const f = s.p(4, 8, 0.8); if (f > 0) { g.save(); g.globalAlpha *= f; g.lineWidth = 3; g.strokeStyle = '#21262b'; for (const x of [-560, 60]) { g.beginPath(); g.moveTo(x, 104); g.lineTo(x + 500, 104); g.moveTo(x, 111); g.lineTo(x + 500, 111); g.stroke(); } text(g, '合计', -520, 160, { size: 40, font: 'song', weight: 900, color: '#21262b', raw: true }); text(g, '570', -140, 160, { size: 56, font: 'num', color: P.acc2, raw: true }); text(g, '合计', 100, 160, { size: 40, font: 'song', weight: 900, color: '#21262b', raw: true }); text(g, '570', 482, 160, { size: 56, font: 'num', color: P.acc2, raw: true }); g.restore(); } } });
        c.restore();
      }
      if (on(5) && w5 > 0) {
        c.save(); c.globalAlpha = w5; c.save(); c.globalAlpha *= 0.32; florence(c, s, k, s.p(5, 0, 3)); c.restore(); c.fillStyle = '#8a6a48'; c.fillRect(0, 772, 1600, 130); c.fillStyle = hatch(c, P.ink, 15, 1.6, 0); c.fillRect(0, 772, 1600, 130); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 772); c.lineTo(1600, 772); c.stroke();
        A.press(c, 330, 800, 2.1, k); const pull = Math.max(0, Math.sin(k * 2)); A.person(c, 560, 812, { h: 214, dir: -1, hat: 'cap', c: P.acc2, top: 'shirt', apron: P.lite, armF: [84 + pull * 16, 6], armB: [78 + pull * 16, 10], lean: -6 + pull * 12 });
        const fly = track([[420, 560], [620, 330], [860, 350], [1010, 640]]); B.flow(c, fly, { n: 6, t: k, speed: 0.16, draw: (g, x, y, a, i, u) => A.paper(g, x, y, 84, 104, { rot: Math.sin(u * 7 + i) * 0.35, bend: Math.sin(k * 5 + i) * 9, lines: 6, ltop: 0.18, llw: 1.4 }) });
        for (let i = 0; i < 8; i++) { const q = s.p(5, 1.4 + i * 0.55, 0.45, 'bounce'); if (q <= 0) continue; A.box(c, 930 + hash(i, 2) * 12, 742 - i * 34 - (1 - q) * 120, 170, 34, i % 2 ? P.acc2 : P.deep, 2.6); c.fillStyle = P.lite; c.fillRect(934 + hash(i, 2) * 12, 748 - i * 34 - (1 - q) * 120, 10, 22); }
        A.person(c, 1390, 812, { h: 226, dir: -1, hat: 'none', c: '#9b8a72', top: 'robe', belt: P.lite, armF: [104 + Math.sin(k * 2) * 5, 6] });
        const pf = s.p(5, 4.6, 0.9, 'back'); if (pf > 0) { c.save(); c.translate(s.fit(1000, 372, 10) + 186, 250); c.scale(pf, pf); rosette(c, 0, 0, 186, { n: 18, layers: 8, inner: 0.74, color: P.acc2, rot: k * 0.05, lw: 1.6 }); c.beginPath(); c.arc(0, 0, 134, 0, TAU); c.fillStyle = P.lite; c.fill(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke(); text(c, '利润', 0, -34, { size: 50, font: 'song', weight: 900, raw: true }); text(c, '150 − 120 = 30', 0, 34, { size: 37, font: 'num', color: P.acc2, raw: true }); c.restore(); }
        c.restore();
      }
    }
  });
})();
