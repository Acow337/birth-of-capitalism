/* 第二幕 黑死病：人少了，劳动力第一次有了价钱 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, spline }, ink: { shape, hatch, text, tag, roundRect, arrow, rosette, waves }, art: A, set: B } = CAP;
  const pal = { paper: '#2b2036', tint: '#43335a', mid: '#6d5688', deep: '#a48cbd', ink: '#f0e8f6', acc: '#e0503a', acc2: '#e2b45c', lite: '#fbf7ff', face: '#efe4f6' };
  /* 图形统计的小人在深底上用浅色墨，衣服用中间色 */
  const { EUROPE, CITY, makeMap } = A.maps;
  let map, route, seeds, elbe, east, west;
  const SEED = [['caffa', 1346.9], ['constantinople', 1347.5], ['messina', 1347.8], [[29.9, 31.2], 1347.85], ['marseille', 1347.95], ['genoa', 1348.0], ['venice', 1348.05], ['florence', 1348.2], ['barcelona', 1348.3], ['rome', 1348.4], [[-0.6, 44.8], 1348.45], [[-2.5, 50.6], 1348.5], ['paris', 1348.55], [[-6.3, 53.3], 1348.7], ['lisbon', 1348.7], ['london', 1348.85], ['seville', 1348.9], [[-1.1, 53.9], 1349.3], ['vienna', 1349.35], [[8.7, 50.1], 1349.45], ['bergen', 1349.6], [[19, 47.5], 1349.6], [[23, 40.6], 1348.2], [[18.6, 54.3], 1350], [[12.4, 55.6], 1350.1], ['lubeck', 1350.0], [[-3.2, 55.9], 1350], [[18, 59.3], 1350.5], [[33, 39], 1348.6], [[26, 45], 1349.6], [[24.1, 56.9], 1351]];
  const LABEL = [['messina', '墨西拿 1347', 40, 40], ['paris', '巴黎 1348', -86, 22], ['london', '伦敦 1348', -92, -12], ['bergen', '卑尔根 1349', -104, 0], ['lubeck', '吕贝克 1350', 78, -26], ['constantinople', '君士坦丁堡 1347', 60, 36]];

  function rat(c, x, y, k, ph) { c.save(); c.translate(x, y); c.scale(k, Math.abs(k)); c.strokeStyle = pal.ink; c.fillStyle = pal.ink; c.lineCap = 'round'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -5); c.quadraticCurveTo(-26, -12 + Math.sin(ph) * 3, -36, -4); c.stroke(); c.beginPath(); c.moveTo(-15, -1); c.quadraticCurveTo(-13, -15, 2, -13); c.quadraticCurveTo(14, -12, 20, -4); c.quadraticCurveTo(16, 0, -15, -1); c.fill(); c.beginPath(); c.arc(6, -13, 4, 0, TAU); c.fill(); c.lineWidth = 2.4; c.beginPath(); for (const [lx, o] of [[-9, 0], [8, 2]]) { c.moveTo(lx, -2); c.lineTo(lx + Math.sin(ph + o) * 5, 4); } c.stroke(); c.restore(); }
  function bubble(c, str, x, y, q, side) { if (q <= 0) return; c.save(); c.translate(x, y); c.scale(q, q); c.beginPath(); roundRect(c, -92, -42, 184, 70, 14); c.fillStyle = pal.lite; c.fill(); c.beginPath(); c.moveTo(side * 30, 24); c.lineTo(side * 62, 58); c.lineTo(side * 64, 22); c.closePath(); c.fill(); text(c, str, 0, -6, { size: 34, font: 'song', weight: 900, color: '#2b2036', raw: true }); c.restore(); }

  CAP.scene({
    id: 'plague', title: '黑死病', pal,
    alt: '黑死病从黑海沿海路传遍欧洲，人口减少近半，活下来的劳动者工钱上涨，议会立法压工资，农民起义',
    beats: [
      { d: 8.5, year: 1347, cam: [860, 520, 1.12], m: [980, 900], text: '1347 年秋天，几条商船从黑海开进西西里的墨西拿港。船上带着瘟疫。' },
      { d: 8.5, year: 1351, cam: [780, 440, 1], m: [640, 900], text: '第二年它到了巴黎和伦敦，再一年到了挪威。四年工夫，差不多走遍了整个欧洲。' },
      { d: 8, year: 1351, cam: [800, 450, 1], m: [800, 1180], text: '英格兰死了大约四到六成的人。有的村子从此没了名字。' },
      { d: 9.5, year: 1351, cam: [800, 580, 1.3], m: [800, 1180, 480], text: '活下来的人发现，地还是那么多，干活的却少了一半。这回轮到领主们抢人了。' },
      { d: 9, year: 1351, cam: [800, 450, 1], m: [800, 940], text: '国王急忙下令：工钱照瘟疫以前算，谁也不许乱跑。1351 年，议会把它写成了《劳工法令》。' },
      { d: 9, year: 1381, cam: [800, 480, 1.04], m: [760, 980], text: '压不住。人照样跑，工钱照样涨，1381 年农民还打进了伦敦。起义败了，可农奴制再也没缓过来。' },
      { d: 9.5, year: 1500, cam: [800, 450, 1], m: [760, 1000], text: '同一场瘟疫，东欧的领主却把农民捆得更紧。历史没有写好的剧本，要看两边谁的力气大。' }
    ],
    init() {
      map = makeMap(EUROPE, [-13, 41, 33.6, 61.4], [150, 18, 1300]);
      route = track([[35.4, 44.6], [32.4, 43.4], [29.3, 41.5], [28, 40.7], [25.9, 39.9], [24.6, 37.6], [22.4, 35.9], [18.6, 36.8], [15.8, 37.8]].map((p) => map.xy(p[0], p[1])));
      seeds = SEED.map(([k, y]) => { const [x, yy] = map.xy(...(typeof k === 'string' ? CITY[k] : k)); return { x, y: yy, at: y }; });
      const L = [[9.6, 56.6], [10.4, 54], [11.4, 53], [12.6, 51.8], [14.4, 50.5], [16.2, 48.6], [16.4, 47], [14, 45.4]].map((p) => map.xy(p[0], p[1]));
      elbe = track(L);
      const xy = (p) => map.xy(p[0], p[1]);
      east = new Path2D(); spline(east, L, false); for (const q of [[18.5, 45.2], [24, 44.4], [28.5, 45.4], [31, 46.6], [36, 47.4], [62, 47], [62, 64], [20.6, 64], [17, 55.6], [12.5, 54.4]]) east.lineTo(...xy(q)); east.closePath();
      west = new Path2D(); spline(west, L, false); for (const q of [[13.6, 45.6], [15.5, 43.6], [18.9, 40.6], [18.6, 36.3], [12, 36.4], [11.6, 37.8], [8, 38.4], [0, 37.2], [-5.6, 35.95], [-14, 35.9], [-14, 60], [0, 60], [7.6, 57.4]]) west.lineTo(...xy(q)); west.closePath();
    },
    draw(c, s) {
      const P = pal, k = s.clock;
      B.sky(c, s, { line: '#3a2c4b', gap: 11, amp: 4, speed: 3 });
      const mapA = Math.max(1 - s.p(2, 0, 1), s.p(6, 0, 1.2));
      const q = s.t < s.def.starts[1] ? lerp(1346.9, 1347.95, s.span(0)) : lerp(1347.95, 1351.8, s.p(1, 0, 7.4, 'lin'));

      if (mapA > 0) {
        c.save(); c.globalAlpha = mapA;
        map.draw(c, { sea: P.paper, land: '#4b3a63', hatch: '#5b4878', ink: P.ink, lw: 1.8 });
        /* 疫区：许多圆的并集，裁进陆地 */
        if (s.i < 6) {
          c.save(); c.clip(map.land, 'evenodd'); const bl = new Path2D();
          seeds.forEach((d, i) => { const r = Math.max(0, (q - d.at) * 132); if (r <= 0) return; const n = 30; for (let j = 0; j <= n; j++) { const a = (j / n) * TAU, rr = Math.min(r, 520) * (1 + 0.1 * Math.sin(a * 5 + i * 2 + k * 0.5) + 0.06 * Math.sin(a * 9 - i + k * 0.3)); const x = d.x + Math.cos(a) * rr, y = d.y + Math.sin(a) * rr; if (j) bl.lineTo(x, y); else bl.moveTo(x, y); } bl.closePath(); });
          c.lineWidth = 9; c.strokeStyle = P.lite; c.stroke(bl); c.fillStyle = '#a8322a'; c.fill(bl); c.fillStyle = hatch(c, '#e8705c', 6, 1.5, 40); c.fill(bl); c.restore();
          c.lineWidth = 1.8; c.strokeStyle = P.ink; c.stroke(map.land);
          LABEL.forEach(([id, str, dx, dy]) => { const yr = +str.slice(-4), z = seeds.find((d, i) => SEED[i][0] === id), a = clamp((q - z.at) * 6); if (a <= 0) return; c.beginPath(); c.arc(z.x, z.y, 7, 0, TAU); c.fillStyle = P.acc2; c.globalAlpha = mapA * a; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#2b2036'; c.stroke(); tag(c, str, z.x + dx, z.y + dy, { size: 23, bg: P.lite, color: '#2b2036', a }); c.globalAlpha = mapA; });
          const sp = s.p(0, 0.4, 5.4, 'lin'); B.route(c, route, sp, { color: P.acc2, w: 3.5, dash: [3, 10] });
          const z = route.at(sp); if (s.i < 2) A.ship(c, z.x, z.y + 6, 0.42, { t: k, dir: -1, hull: '#7a4a2c', sail: '#cfc3dd', flag: P.acc, trim: P.acc });
        }
        c.restore();
        /* 港口特写：老鼠下船 */
        const l = Math.min(s.p(0, 5.2, 0.9, 'back'), 1 - s.p(1, 0.2, 0.7));
        if (l > 0.01) {
          c.save(); c.translate(1196, 600); c.scale(l, l); c.beginPath(); c.arc(0, 0, 212, 0, TAU); c.save(); c.clip(); c.fillStyle = '#51406a'; c.fillRect(-220, -220, 440, 440); waves(c, -220, -220, 440, 300, { color: '#64507f', gap: 12, amp: 4, shift: k * 5 });
          c.fillStyle = '#3a4a6d'; c.fillRect(-220, 74, 440, 160); waves(c, -220, 80, 440, 150, { color: '#7088b0', gap: 14, amp: 5, len: 90, shift: k * 14 });
          A.ship(c, -76, 96, 1.16, { t: k, hull: '#7a4a2c', sail: '#d8cde4', flag: P.acc, trim: P.acc }); c.fillStyle = '#8a6b4a'; c.fillRect(66, 62, 180, 170); c.fillStyle = hatch(c, '#2b2036', 14, 2, 0); c.fillRect(66, 62, 180, 170); c.lineWidth = 3; c.strokeStyle = P.ink; c.strokeRect(66, 62, 180, 170);
          c.beginPath(); c.moveTo(16, 48); c.quadraticCurveTo(44, 74, 78, 62); c.stroke(); for (let i = 0; i < 5; i++) { const u = (k * 0.3 + i * 0.2) % 1, x = u < 0.4 ? lerp(16, 78, u / 0.4) : lerp(78, 240, (u - 0.4) / 0.6), y = u < 0.4 ? lerp(46, 60, u / 0.4) + Math.sin(u / 0.4 * Math.PI) * 8 : 58; rat(c, x, y, 0.95, k * 18 + i); }
          c.restore(); c.lineWidth = 8; c.strokeStyle = P.lite; c.stroke(); c.lineWidth = 2; c.strokeStyle = P.paper; c.stroke(); c.restore();
        }
      }

      /* 一百个人 */
      const hw = s.win(2, 2, 0.8, 0.6);
      if (s.t >= s.def.starts[2] && hw > 0) {
        c.save(); c.globalAlpha = hw;
        for (let i = 0; i < 100; i++) {
          const nar = s.narrow, x = nar ? 332 + (i % 10) * 104 : 196 + (i % 20) * 63.6, y = nar ? 250 + Math.floor(i / 10) * 66 : 278 + Math.floor(i / 20) * 122, die = hash(i, 21) < 0.5, d = die ? s.p(2, 1.6 + hash(i, 5) * 3.2, 0.8) : 0, inn = s.p(2, 0.1 + (i % 20) * 0.03, 0.4);
          if (d < 1) A.icon(c, x, y + d * 14, nar ? 60 : 100, die ? mix(P.lite, P.acc, clamp(d * 3)) : P.lite, inn * (1 - d));
          if (d > 0) { c.save(); c.globalAlpha *= d; c.strokeStyle = P.mid; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 52); c.lineTo(x, y - 6); c.moveTo(x - 14, y - 36); c.lineTo(x + 14, y - 36); c.stroke(); c.restore(); }
        }
        const dead = Math.round(50 * s.p(2, 1.6, 4, 'lin')); text(c, '每 100 个英格兰人里', s.narrow ? 290 : 188, 108, { align: 'left', size: 36, font: 'song', weight: 900 }); text(c, `死去约 ${dead} 人`, s.narrow ? 1100 : 1290, 108, { align: 'right', size: 46, font: 'song', weight: 900, color: P.acc });
        c.restore();
      }

      /* 抢人 */
      const bw = s.win(3, 4, 0.8, 0.7);
      if (s.t >= s.def.starts[3] && bw > 0) {
        c.save(); c.globalAlpha = bw;
        A.hills(c, 0, 1600, 640, 18, { fill: '#3d2e52', stroke: P.ink, hatch: '#574373', gap: 10, angle: 10 });
        c.fillStyle = '#4b3a63'; c.fillRect(0, 770, 1600, 140); c.fillStyle = hatch(c, '#6d5688', 12, 1.4, -8); c.fillRect(0, 770, 1600, 140); c.lineWidth = 2.6; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 770); c.lineTo(1600, 770); c.stroke();
        A.castle(c, 150, 652, 0.62, { t: k, c: P.mid, flag: P.acc }); A.castle(c, 1450, 648, 0.62, { t: k, c: P.mid, flag: P.acc2 }); [[430, 640], [560, 650], [1040, 652], [1180, 640]].forEach(([x, y], i) => { A.cottage(c, x, y, 0.72, { roof: '#6d5688', wall: '#574373', smoke: false }); c.strokeStyle = P.deep; c.lineWidth = 2.4; c.beginPath(); for (let j = 0; j < 7; j++) { c.moveTo(x - 40 + j * 13, y); c.quadraticCurveTo(x - 42 + j * 13, y - 14, x - 46 + j * 13 + hash(j, i) * 8, y - 24); } c.stroke(); });
        const bt = s.since(3), law = s.p(4, 0.2, 0.9, 'in');
        const bids = [0, 1.6, 3.1, 4.6, 6.1], n = bids.filter((b) => bt > b).length, L = Math.ceil(n / 2), R = Math.floor(n / 2);
        const right = n % 2 === 0 && bt > 1, look = s.i === 4 ? 1 : right ? 1 : -1;
        A.person(c, 330, 806, { h: 236, hat: 'crown', hatc: '#8a6b9f', gold: P.acc2, c: '#8f3a34', top: 'robe', cloak: '#5a4a86', collar: P.lite, armF: [62 + Math.sin(k * 5) * (n % 2 ? 7 : 1), 24], hold: A.hold.bag(P.acc2), lean: n % 2 ? 7 : 0 });
        A.person(c, 1270, 806, { h: 236, dir: -1, hat: 'chaperon', hatc: P.acc2, c: '#3f6d74', top: 'robe', cloak: '#6d4a3a', collar: P.lite, armF: [62 + Math.sin(k * 5) * (n % 2 ? 1 : 7), 24], hold: A.hold.bag(P.acc2), lean: n % 2 ? 0 : 7 });
        A.person(c, 800, 806, { h: 232, dir: look, hat: 'hood', hatc: '#7d9a6a', c: '#7d9a6a', belt: P.acc2, armF: [24, 40], holdB: A.hold.hoe(0.1) });
        if (law < 0.9) { const st = [2, 2, 3, 3, 4]; for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, age = bt - bids[i], a = Math.min(clamp(age / 0.35), i === n - 1 ? 1 : clamp(1 - (age - 1.5) / 0.4)); const p = CAP.u.ease.back(clamp(age / 0.4)); if (a > 0) { c.save(); c.globalAlpha *= a * (1 - law); bubble(c, `${['两', '两个半', '三', '三个半', '四'][i]}便士！`, 800 + side * 292, 500, p, side); c.restore(); } } }
        A.stack(c, 590, 806, 1.5 + L * 2 * clamp((bt - 0.2)), { r: 34, seed: 2 }); A.stack(c, 1010, 806, 1.5 + R * 2.6, { r: 34, seed: 3 });
        tag(c, '一天的工钱', 800, 512, { a: s.p(3, 0.8, 0.6) * (1 - law), bg: P.acc2, color: '#2b2036', size: 26 });

        /* 法令压在工钱上，硬币从两边挤出来 */
        if (s.i >= 4) {
          const press = Math.sin(clamp((s.bt - 1.1) / 7) * 34) * 5 * (s.bt > 1.1 ? 1 : 0), y = lerp(-240, 300, CAP.u.ease.bounce(clamp(s.bt / 1.2))) + press;
          A.paper(c, 800, y, 620, 400, { fill: '#f6ecd2', title: '劳工法令', ts: 58, raw: true, ty: 0.2, tc: '#2b2036', draw(g) { [['工钱照瘟疫以前算', 2], ['做完合同不许走', 3.3], ['乞丐不给施舍', 4.6]].forEach(([t, d], i) => A.write(g, '· ' + t, -222, -34 + i * 58, s.p(4, d, 1, 'lin'), { size: 38, raw: true, color: '#2b2036' })); text(g, '1351', 222, -140, { size: 40, font: 'num', raw: true, color: '#2b2036' }); } });
          A.seal(c, 1040, y + 138, 44 * s.p(4, 6, 0.4, 'back') + 0.01);
          for (let i = 0; i < 22; i++) { const born = 1.4 + i * 0.32, a = s.bt - born; if (a < 0 || a > 2.6) continue; const dr = i % 2 ? 1 : -1, x = 800 + dr * (300 + a * (150 + hash(i, 1) * 130)), yy = 500 - Math.sin(clamp(a / 1.1) * Math.PI) * 60 + a * a * 58; A.coin(c, x, Math.min(yy, 812), 21, { type: 'penny', simple: true, flip: a * 7, rot: a * dr * 3 }); }
        }
        c.restore();
      }

      /* 1381 起义 */
      const rw = s.win(5, 5, 0.8, 0.7);
      if (s.t >= s.def.starts[5] && rw > 0) {
        c.save(); c.globalAlpha = rw; c.fillStyle = '#5a1f22'; c.fillRect(0, 0, 1600, 900); waves(c, 0, 0, 1600, 700, { color: '#8a3029', gap: 13, amp: 7, len: 200, shift: k * 20 });
        A.hills(c, 0, 1600, 640, 12, { fill: '#3d2333', stroke: P.ink, hatch: '#6b3a48', gap: 9, angle: 14 });
        A.castle(c, 1330, 650, 1.5, { t: k, c: '#6d5688', flag: P.acc2 }); A.smoke(c, 1270, 400, k, { color: '#7a3b34', r0: 14, r1: 60, rise: 260, wind: 120, n: 9 }); for (let i = 0; i < 6; i++) { const x = 1190 + i * 52, f = Math.sin(k * 9 + i * 2) * 7; c.beginPath(); c.moveTo(x - 14, 652); c.quadraticCurveTo(x - 18, 610, x + f, 584 - (i % 3) * 18); c.quadraticCurveTo(x + 20, 616, x + 14, 652); c.fillStyle = i % 2 ? P.acc2 : P.acc; c.fill(); }
        c.fillStyle = '#4b2a3a'; c.fillRect(0, 770, 1600, 140); c.fillStyle = hatch(c, '#7d4a58', 12, 1.4, -8); c.fillRect(0, 770, 1600, 140);
        for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const j = r * 9 + i, x = lerp(-420, 130, s.p(5, 0, 5, 'out')) + i * 104 + r * 46, y = 742 + r * 96, o = [A.hold.torch(0.1, k + j), A.hold.fork(0.1), A.hold.flag(P.acc, k + j, 0.06), A.hold.scythe(2.9), A.hold.fork(-0.1)][j % 5]; A.person(c, x, y, { h: 158 + r * 18, hat: ['hood', 'straw', 'kerchief', 'hood', 'cap'][j % 5], hatc: ['#7d9a6a', P.acc2, P.lite, '#8a6b9f', '#a8583f'][j % 5], top: j % 5 === 2 ? 'dress' : 'tunic', c: ['#8f7a4a', '#7d9a6a', '#8a6b9f', '#a8583f', '#4f86a3'][j % 5], walk: B.step(k, j, 6), armF: [146 + Math.sin(k * 5 + j) * 9, 8], hold: o, lean: 5 }); }
        /* 断开的绳索 */
        const cut = s.p(5, 5, 0.5, 'out'); c.lineWidth = 15; c.lineCap = 'round'; const rope = (x0, x1, sgn) => { const g = (x) => 150 + Math.sin((x / 1600) * Math.PI) * 64; for (const [w, col] of [[17, '#2b1620'], [11, '#caa66a']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, x = lerp(x0, x1, u), dd = cut * u * u * 260, y = g(x) + dd; const xx = x - sgn * cut * u * 130; if (i) c.lineTo(xx, y); else c.moveTo(xx, y); } c.stroke(); } }; rope(-20, 800, 1); rope(1620, 800, -1);
        if (cut > 0 && cut < 1) for (let i = 0; i < 10; i++) { const a = i * 0.63; c.lineWidth = 5; c.strokeStyle = P.lite; c.beginPath(); c.moveTo(800 + Math.cos(a) * 60 * cut, 214 + Math.sin(a) * 60 * cut); c.lineTo(800 + Math.cos(a) * 130 * cut, 214 + Math.sin(a) * 130 * cut); c.stroke(); }
        tag(c, '农奴的义务', 800, lerp(258, 330, cut), { size: 30, a: s.p(5, 1, 0.6) * (1 - s.p(5, 5.4, 0.6)), bg: P.lite, color: '#2b2036' });
        c.restore();
      }

      /* 东西分岔 */
      if (s.i === 6) {
        const q6 = s.p(6, 1.2, 1.4), w = s.p(6, 2, 1.2);
        c.save(); c.save(); c.clip(map.land, 'evenodd'); c.save(); c.globalAlpha = w; c.fillStyle = '#7d9a6a'; c.fill(west); c.fillStyle = hatch(c, '#a9c492', 8, 1.4, -45); c.fill(west); c.globalAlpha = s.p(6, 3.8, 1.2); c.fillStyle = '#8c352c'; c.fill(east); c.fillStyle = hatch(c, '#d0665a', 6, 1.8, 45); c.fill(east); c.restore(); c.restore();
        c.lineWidth = 1.8; c.strokeStyle = P.ink; c.stroke(map.land); B.route(c, elbe, q6, { color: P.acc2, w: 7, dash: [16, 12], under: '#2b2036' });
        const [wx, wy] = map.xy(1.4, 46.6), [ex, ey] = map.xy(26, 51.6);
        A.person(c, wx, wy + 56, { h: 170, hat: 'straw', hatc: P.acc2, c: P.lite, legs: P.ink, face: P.lite, armF: [150, 10], armB: [150, 10], a: w }); c.save(); c.globalAlpha = w; c.lineWidth = 7; c.strokeStyle = '#caa66a'; c.lineCap = 'round'; c.beginPath(); c.moveTo(wx - 92, wy + 60); c.quadraticCurveTo(wx - 60, wy + 44, wx - 34, wy + 58); c.moveTo(wx + 34, wy + 58); c.quadraticCurveTo(wx + 60, wy + 74, wx + 94, wy + 56); c.stroke(); c.restore();
        const e = s.p(6, 3.8, 1.2); A.person(c, ex, ey + 66, { h: 170, hat: 'hood', hatc: P.lite, c: P.lite, face: P.lite, lean: 13, armF: [18, 20], a: e }); c.save(); c.globalAlpha = e; const tight = 5 + Math.sin(k * 3) * 2; for (let i = 0; i < 4; i++) { for (const [lw, col] of [[11, '#2b1620'], [6.5, '#caa66a']]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.ellipse(ex + 4 + (3 - i) * 4, ey - 62 + i * 25, 27 + tight * 0.4, 8, 0.12, 0, TAU); c.stroke(); } } c.restore();
        tag(c, '西边：慢慢松绑', wx, wy + 104, { size: 30, a: w, bg: '#dfe9cf', color: '#17301d' }); tag(c, '东边：越捆越紧', ex + 10, ey + 114, { size: 30, a: e, bg: P.acc, color: P.lite }); const m = elbe.at(0.32); tag(c, '易北河一线', m.x - 6, m.y - 118, { size: 24, a: q6, bg: P.acc2, color: '#2b2036' });
        c.restore();
      }
    }
  });
})();
