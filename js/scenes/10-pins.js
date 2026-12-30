/* 第十幕 分工：一根针拆成十八道工序 */
(function () {
  'use strict';
  const { u: { clamp, lerp, mix, alpha, hash, track, TAU, ease, fmt, fract }, ink: { shape, hatch, text, tag, roundRect, rosette, waves, arrow }, art: A, set: B } = CAP;
  const pal = { paper: '#d9e4f1', tint: '#bacce3', mid: '#6a8fbf', deep: '#2f578e', ink: '#0f2647', acc: '#f0762b', acc2: '#c63d57', lite: '#fbfdff', gold: '#eab13c' };
  const WOOD = '#a06a3c', IRON = '#8d99a8';
  const JOB = ['抽丝', '拉直', '截断', '磨尖', '磨顶', '绕针头', '切针头', '装针头', '镀白', '别上纸'];
  const X = (i) => 140 + i * 145;
  let map, legs;

  /* 一根针在流水线上的样子：stage 对应做完了第几道 */
  function pinAt(c, x, y, L, st) {
    const P = CAP.pal; c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    const body = st >= 9 ? '#f4f7fb' : '#dba24a', len = st >= 3 ? L : L * 1.25;
    c.beginPath(); if (st < 2) { for (let i = 0; i <= 14; i++) { const u = i / 14, X0 = (u - 0.5) * len, Y0 = Math.sin(u * 13) * (st < 1 ? 9 : 7); i ? c.lineTo(X0, Y0) : c.moveTo(X0, Y0); } } else { c.moveTo(-len / 2, 0); c.lineTo(len / 2, 0); }
    c.lineWidth = L * 0.095; c.strokeStyle = P.ink; c.stroke(); c.lineWidth = L * 0.055; c.strokeStyle = body; c.stroke();
    if (st >= 4) { c.beginPath(); c.moveTo(len / 2 - 2, -L * 0.047); c.lineTo(len / 2 + L * 0.17, 0); c.lineTo(len / 2 - 2, L * 0.047); c.closePath(); c.fillStyle = body; c.fill(); c.lineWidth = 2; c.strokeStyle = P.ink; c.stroke(); }
    if (st >= 8) { c.beginPath(); c.arc(-len / 2, 0, L * 0.105, 0, TAU); c.fillStyle = body; c.fill(); c.lineWidth = 2.4; c.strokeStyle = P.ink; c.stroke(); }
    c.restore();
  }
  function wheel(c, x, y, r, k, sparks = 1) {
    const P = CAP.pal; A.box(c, x - r * 0.24, y, r * 0.48, r * 1.3, WOOD, 2.4); c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#b9c3cf'; c.fill(); c.fillStyle = hatch(c, P.ink, 6, 1, 30); c.save(); c.globalAlpha *= 0.4; c.rotate(k * 9); c.fill(); c.restore(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.2, 0, TAU); c.fillStyle = P.ink; c.fill(); c.restore();
    for (let i = 0; i < 9 * sparks; i++) { const u = fract(k * 2.2 + i / 9), a = -0.5 - hash(i, 3) * 1.5, d = u * r * 2.1; c.beginPath(); c.moveTo(x - r * 0.8 - Math.cos(a) * d * 0.9, y - r * 0.5 + Math.sin(a) * d + u * u * 40); c.lineTo(x - r * 0.8 - Math.cos(a) * (d + 9) * 0.9, y - r * 0.5 + Math.sin(a) * (d + 9) + u * u * 46); c.lineWidth = 2.6; c.strokeStyle = i % 2 ? P.acc : P.gold; c.globalAlpha = Math.min(c.globalAlpha, 1); c.save(); c.globalAlpha *= 1 - u; c.stroke(); c.restore(); }
  }
  /* 十个工位上的家伙 */
  const TOOL = [
    (c, k) => { for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0, -34, 32 - i * 5, 34 - i * 5, 0, 0, TAU); c.lineWidth = 5; c.strokeStyle = pal.ink; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#dba24a'; c.stroke(); } },
    (c, k) => { for (const [x, y, d] of [[-14, -16, 1], [14, -16, 1], [0, -40, -1]]) { c.save(); c.translate(x, y); c.rotate(k * 5 * d); c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fillStyle = IRON; c.fill(); c.lineWidth = 2.6; c.strokeStyle = pal.ink; c.stroke(); c.beginPath(); c.moveTo(-13, 0); c.lineTo(13, 0); c.stroke(); c.restore(); } },
    (c, k) => { const o = 0.16 + 0.34 * Math.abs(Math.sin(k * 5)); for (const d of [-1, 1]) { c.save(); c.translate(0, -20); c.rotate(d * o); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = pal.ink; c.beginPath(); c.moveTo(-30, 0); c.lineTo(32, 0); c.stroke(); c.lineWidth = 4.6; c.strokeStyle = IRON; c.stroke(); c.restore(); } },
    (c, k) => wheel(c, 4, -28, 27, k), (c, k) => wheel(c, 4, -22, 20, k),
    (c, k) => { A.box(c, -20, -50, 40, 50, WOOD, 2.6); c.lineWidth = 3; c.strokeStyle = '#dba24a'; for (let i = 0; i < 7; i++) { const x = -15 + i * 5; c.beginPath(); c.moveTo(x, -50); c.lineTo(x + 2, 0); c.stroke(); } c.save(); c.translate(0, -58); c.rotate(k * 7); c.lineWidth = 4; c.strokeStyle = pal.ink; c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.stroke(); c.restore(); },
    (c, k) => { const y = -34 - 26 * Math.abs(Math.sin(k * 6)); A.box(c, -28, -10, 56, 10, WOOD, 2.6); A.poly(c, [[-22, y], [22, y], [22, y + 16], [-22, y + 26]], '#dfe6ee', 2.6); c.lineWidth = 6; c.strokeStyle = pal.ink; c.beginPath(); c.moveTo(0, y); c.lineTo(0, y - 16); c.stroke(); },
    (c, k) => { A.box(c, -20, -20, 40, 20, IRON, 2.6); const a = -0.9 * Math.abs(Math.sin(k * 7)); c.save(); c.translate(-34, -24); c.rotate(a); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = WOOD; c.beginPath(); c.moveTo(0, 0); c.lineTo(36, -4); c.stroke(); A.box(c, 28, -18, 15, 27, pal.ink, 2); c.restore(); },
    (c, k) => { for (let i = 0; i < 4; i++) { const f = Math.sin(k * 9 + i * 2) * 5; A.poly(c, [[-22 + i * 13, 0], [-16 + i * 13, -18 - f], [-10 + i * 13, 0]], i % 2 ? pal.gold : pal.acc, 1.6); } A.poly(c, [[-32, -50], [32, -50], [25, -12], [-25, -12]], pal.ink, 2.4); A.smoke(c, 0, -52, k, { n: 4, r0: 6, r1: 18, rise: 60, wind: 14, color: '#ffffff', a: 0.8 }); },
    (c, k) => { A.paper(c, 0, -34, 58, 66, { shadow: false, draw(z) { for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) { if (r * 6 + q > (k * 4) % 26) continue; z.lineWidth = 2; z.strokeStyle = '#5f6d7d'; z.beginPath(); z.moveTo(-21 + q * 8.4, -22 + r * 14); z.lineTo(-21 + q * 8.4, -13 + r * 14); z.stroke(); z.beginPath(); z.arc(-21 + q * 8.4, -23 + r * 14, 2, 0, TAU); z.fillStyle = pal.ink; z.fill(); } } }); }
  ];
  const WHO = [['cap', '#7a5a3a'], ['bonnet', '#c63d57'], ['cap', '#2f578e'], ['kerchief', '#3f8f7a'], ['cap', '#8a5a86'], ['bonnet', '#5b7fb5'], ['cap', '#b8763a'], ['cap', '#c63d57'], ['kerchief', '#2f578e'], ['bonnet', '#3f8f7a']];

  CAP.scene({
    id: 'pins', title: '分工', pal,
    alt: '一个人一天做不出二十根针，十个人分工一天能做四万八千根；分工今天已经铺满全球',
    beats: [
      { d: 9.5, year: 1776, cam: [800, 470, 1.06], m: [800, 1080], text: '一根针有多难做？斯密说，没学过的人使劲干一天，也许一根都做不出，二十根是肯定不行的。' },
      { d: 11.5, year: 1776, cam: [800, 500, 1.02], m: [470, 860, 500, 1130], text: '他去看过一家小作坊。做针被拆成大约十八道工序：抽丝，拉直，截断，磨尖，装头，镀白，连把针别到纸上都算一门手艺。' },
      { d: 10, year: 1776, cam: [800, 450, 1], m: [562, 1120, 450, 1038], text: '十个人分着干，一天能出四万八千根。平均到每个人头上，是四千八百根。' },
      { d: 12, year: 1776, cam: [800, 450, 1], m: [430, 720, 450, 1190], text: '快在三处：手练熟了；不用来回换家伙；还有人想出省力的法子。斯密讲过，有个小工为了溜出去玩，拿绳子让阀门自己开关。' },
      { d: 11, year: 1776, cam: [800, 450, 1], m: [680, 900, 450, 720], text: '代价他也写了：一辈子只做一两个动作的人，用不着动脑子，慢慢就不会动脑子了。' },
      { d: 12, year: 2025, cam: [800, 450, 1], m: [562, 900, 450, 1038], text: '今天一件衬衫，棉花可能长在美国，纱在越南纺，布在中国织，到孟加拉国缝好，再挂进欧洲的商店。分工能分多细，要看市场有多大。' }
    ],
    init() {
      map = A.maps.makeMap(A.maps.WORLD, [-128, 158, -42, 72], [20, 60, 1560]);
      const P = { us: map.xy(-98, 33), vn: map.xy(106, 20), cn: map.xy(114, 30), bd: map.xy(90, 23.6), de: map.xy(9, 50) };
      const arc = (a, b, h) => track([a, [lerp(a[0], b[0], 0.25), lerp(a[1], b[1], 0.25) - h * 0.75], [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) - h], [lerp(a[0], b[0], 0.75), lerp(a[1], b[1], 0.75) - h * 0.75], b]);
      legs = { P, t: [arc(P.us, P.vn, -250), arc(P.vn, P.cn, 40), arc(P.cn, P.bd, 70), arc(P.bd, P.de, 130)] };
    },
    draw(c, s) {
      const P = CAP.pal, k = s.clock, on = (i) => s.t >= s.def.starts[i], w = s.def.beats.map((_, i) => (on(i) ? s.win(i, i, i ? 0.7 : 0.1, 0.7) : 0));
      B.sky(c, s, { gap: 13, speed: 5 });
      const room = (wall, line) => { c.fillStyle = wall; c.fillRect(0, 0, 1600, 780); c.fillStyle = hatch(c, line, 16, 1.2, 0); c.fillRect(0, 0, 1600, 780); c.fillStyle = '#7f93ad'; c.fillRect(0, 780, 1600, 130); c.fillStyle = hatch(c, P.ink, 20, 1.6, 0); c.fillRect(0, 780, 1600, 130); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(0, 780); c.lineTo(1600, 780); c.stroke(); };

      if (w[0] > 0) {
        c.save(); c.globalAlpha = w[0]; room('#cfdcec', '#b7c9e0');
        /* 窗：从天亮到天黑 */
        const day = s.p(0, 0.5, 8.4, 'lin'); c.save(); c.beginPath(); c.rect(1000, 130, 330, 250); c.clip(); c.fillStyle = mix(mix('#bfe0f2', '#f6b877', clamp(day * 2 - 0.6)), '#1d2a55', clamp(day * 3 - 1.9)); c.fillRect(1000, 130, 330, 250); const sa = Math.PI * (1 + day); c.beginPath(); c.arc(1165 + Math.cos(sa) * 150, 400 + Math.sin(sa) * 210, 32, 0, TAU); c.fillStyle = '#ffd36b'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = P.ink; c.stroke(); c.restore(); c.lineWidth = 11; c.strokeStyle = WOOD; c.strokeRect(1000, 130, 330, 250); c.lineWidth = 6; c.beginPath(); c.moveTo(1165, 130); c.lineTo(1165, 380); c.stroke();
        /* 长凳和四样家伙 */
        A.box(c, 190, 660, 1000, 24, WOOD, 3.4); for (const x of [220, 690, 1140]) A.box(c, x, 684, 22, 130, WOOD, 3); const ST = [300, 540, 790, 1040]; [0, 2, 3, 7].forEach((t, i) => { c.save(); c.translate(ST[i], 660); c.scale(1.5, 1.5); TOOL[t](c, i === Math.floor((k * 0.55) % 4) ? k : 0.2); c.restore(); });
        /* 忙得团团转 */
        const cy = (k * 0.55) % 4, a = Math.floor(cy), f = cy - a, b = (a + 1) % 4, mv = clamp((f - 0.62) / 0.38), x = lerp(ST[a], ST[b], ease.io(mv)) - 76, go = mv > 0 && mv < 1, d = b < a ? -1 : 1; A.person(c, x, 846, { h: 266, dir: go ? d : 1, hat: 'cap', c: P.deep, top: 'shirt', apron: '#e9d9c0', walk: go ? k * 13 : null, stride: 1.3, lean: go ? 10 : 8, armF: go ? undefined : [70 + Math.sin(k * 11) * 16, 16], armB: go ? undefined : [54, 20] }); if (!go) for (let i = 0; i < 3; i++) { const u = fract(k * 1.3 + i / 3); c.save(); c.globalAlpha *= 1 - u; c.beginPath(); const px = x + 34 + i * 12, py = 588 - 26 - u * 34; c.moveTo(px, py - 11); c.quadraticCurveTo(px + 9, py + 5, px, py + 7); c.quadraticCurveTo(px - 9, py + 5, px, py - 11); c.fillStyle = P.mid; c.fill(); c.lineWidth = 1.6; c.strokeStyle = P.ink; c.stroke(); c.restore(); }
        /* 垫子上的唯一一根针 */
        const q = s.p(0, 6.4, 0.7, 'back'); c.translate(s.fit(140, 470) - 140, 0); A.box(c, 140, 128, 470, 230, P.lite, 3.4); text(c, '今天做成', 375, 176, { size: 32, font: 'song', weight: 900 }); if (q > 0) { c.save(); c.translate(300, 268); c.scale(q, q); rosette(c, 0, 0, 62, { n: 14, layers: 4, inner: 0.7, color: P.acc, rot: k * 0.3 }); c.rotate(-0.3); pinAt(c, 0, 0, 104, 9); c.restore(); text(c, '1 根', 480, 270, { size: 54, font: 'num', color: P.acc2, a: q }); } else text(c, '0 根', 375, 262, { size: 50, font: 'num', color: P.mid }); c.restore();
      }

      if (w[1] > 0) {
        c.save(); c.globalAlpha = w[1]; room('#d6e2f0', '#bfd0e4');
        for (let i = 0; i < 5; i++) { A.box(c, 90 + i * 310, 96, 190, 150, '#b9dcee', 3); c.beginPath(); c.moveTo(185 + i * 310, 96); c.lineTo(185 + i * 310, 246); c.moveTo(90 + i * 310, 171); c.lineTo(280 + i * 310, 171); c.lineWidth = 2.4; c.stroke(); }
        JOB.forEach((n, i) => { const h = 306, busy = Math.sin(k * (4 + (i % 3)) + i); A.person(c, X(i) - 46, 836, { h, hat: WHO[i][0], hatc: WHO[i][0] === 'cap' ? P.ink : P.lite, c: WHO[i][1], top: 'shirt', apron: '#efe2cc', lean: 9 + busy * 3, armF: [66 + busy * 14, 22], armB: [50 - busy * 12, 26] }); });
        A.box(c, 20, 700, 1560, 22, WOOD, 3.4); A.box(c, 30, 722, 1540, 104, '#c08a55', 3.4); A.shade(c, 30, 722, 1540, 92, 0.18, 9, 0);
        JOB.forEach((n, i) => { c.save(); c.translate(X(i) + 30, 700); c.scale(1.36, 1.36); TOOL[i](c, k + i); c.restore(); const q = s.p(1, 0.7 + i * 0.62, 0.45, 'back'); if (q > 0) { c.save(); c.translate(X(i) - 20, 448); c.scale(q, q); tag(c, n, 0, 0, { size: 30, bg: i % 2 ? P.deep : P.acc2 }); c.restore(); } });
        c.fillStyle = '#e9d9c0'; c.fillRect(44, 742, 1512, 52); c.lineWidth = 2.6; c.strokeStyle = P.ink; c.strokeRect(44, 742, 1512, 52); c.save(); c.beginPath(); c.rect(44, 742, 1512, 52); c.clip(); for (let i = 0; i < 12; i++) { const x = ((i * 132 + k * 62) % 1584) + 10, st = clamp(Math.floor((x - 60) / 150) + 1, 0, 10); pinAt(c, x, 768, 78, st); } c.restore();
        tag(c, '一共大约十八道', 800, 330, { size: 36, bg: P.ink, a: s.p(1, 7.4, 0.6) }); c.restore();
      }

      if (w[2] > 0) {
        c.save(); c.globalAlpha = w[2]; const cols = 100, rows = 48, x0 = 448, y0 = 176, sx = 10.6, sy = 11.1, n = Math.floor(4800 * s.p(2, 1.6, 5.4, 'io'));
        A.box(c, 60, 140, 330, 660, P.lite, 3.4); A.box(c, 424, 140, 1102, 660, P.lite, 3.4); text(c, '一个人单干', 225, 186, { size: 32, font: 'song', weight: 900 });
        const pins = (m, ox, oy, cl) => { c.beginPath(); for (let i = 0; i < m; i++) { const x = ox + (i % cl) * sx, y = oy + Math.floor(i / cl) * sy; c.moveTo(x, y); c.lineTo(x, y + 8.4); } c.lineWidth = 1.7; c.lineCap = 'butt'; c.strokeStyle = P.deep; c.stroke(); c.beginPath(); for (let i = 0; i < m; i++) { const x = ox + (i % cl) * sx, y = oy + Math.floor(i / cl) * sy; c.rect(x - 1.9, y - 1.6, 3.8, 3.2); } c.fillStyle = P.acc; c.fill(); };
        pins(Math.floor(20 * s.p(2, 0.4, 0.8)), 172, 262, 10); text(c, '不到 20 根', 225, 338, { size: 38, font: 'song', weight: 900, color: P.acc2 }); A.person(c, 225, 770, { h: 330, hat: 'cap', c: P.deep, top: 'shirt', apron: '#e9d9c0', armF: [30, 90], armB: [-20, -60], nod: Math.sin(k * 2) * 8 });
        pins(n, x0, 252, cols); c.save(); c.translate(0, 0); text(c, '十个人分工，平均每人', 452, 192, { size: 32, font: 'song', weight: 900, align: 'left' }); text(c, `${fmt(n)} 根`, 1500, 192, { size: 58, font: 'num', align: 'right', color: P.acc2 }); c.restore(); c.restore();
      }

      if (w[3] > 0) {
        c.save(); c.globalAlpha = w[3]; const T = [['手练熟了', '#f6d9c4'], ['不用换家伙', '#cfe3d8'], ['想出省力的法子', '#e3d6ee']]; T.forEach(([t, col], i) => {
          const q = s.p(3, 0.3 + i * 1.7, 0.7, 'out'); if (q <= 0) return; const x = 58 + i * 500, W = 484; c.save(); c.translate(0, (1 - q) * 500); A.box(c, x, 128, W, 676, col, 4); c.save(); c.beginPath(); c.rect(x + 2, 130, W - 4, 672); c.clip(); c.fillStyle = hatch(c, mix(col, P.ink, 0.18), 13, 1.2, 0); c.fillRect(x, 128, W, 510); c.fillStyle = mix(col, P.ink, 0.25); c.fillRect(x, 700, W, 110); c.lineWidth = 3; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(x, 700); c.lineTo(x + W, 700); c.stroke();
          if (i === 0) { A.box(c, x + 210, 590, 240, 20, WOOD, 3); A.box(c, x + 236, 610, 18, 110, WOOD, 3); A.box(c, x + 410, 610, 18, 110, WOOD, 3); A.box(c, x + 300, 560, 74, 30, IRON, 3); const hit = Math.abs(Math.sin(k * 9)), sw = [64, 84, 104, 124]; sw.forEach((a, j) => { c.save(); c.globalAlpha *= 0.2; A.person(c, x + 160, 748, { h: 380, hat: 'cap', c: P.acc2, top: 'shirt', armF: [a, 10], hold: A.hold.hammer(1.5), a: 0 }); c.restore(); }); A.person(c, x + 160, 748, { h: 380, hat: 'cap', c: P.acc2, top: 'shirt', apron: '#efe2cc', lean: 6, armF: [62 + hit * 62, 10], armB: [64, 10], hold: A.hold.hammer(1.5) }); if (hit < 0.3) for (let j = 0; j < 6; j++) { const a = -Math.PI * (0.15 + 0.14 * j); c.beginPath(); c.moveTo(x + 336 + Math.cos(a) * 26, 552 + Math.sin(a) * 26); c.lineTo(x + 336 + Math.cos(a) * 48, 552 + Math.sin(a) * 48); c.lineWidth = 5; c.strokeStyle = P.acc; c.stroke(); } text(c, `一天 ${fmt(800 + Math.min(1500, Math.floor(s.since(3) * 230)))} 枚`, x + 242, 296, { size: 44, font: 'song', weight: 900, color: P.acc2 }); text(c, '练熟了的小伙子打钉子', x + 242, 246, { size: 26, font: 'kai' }); }
          if (i === 1) { const st = [x + 110, x + 370]; for (const [j, tx] of st.entries()) { A.box(c, tx - 56, 590, 112, 18, WOOD, 3); A.box(c, tx - 44, 608, 14, 110, WOOD, 3); A.box(c, tx + 30, 608, 14, 110, WOOD, 3); c.save(); c.translate(tx, 590); c.scale(1.4, 1.4); TOOL[j ? 7 : 3](c, k); c.restore(); } const u = fract(k * 0.25), go = Math.abs(u * 2 - 1), px = lerp(x + 120, x + 360, go); c.save(); c.globalAlpha *= 0.42; A.person(c, px, 772, { h: 300, dir: u < 0.5 ? -1 : 1, hat: 'cap', c: P.mid, top: 'shirt', walk: k * 9, hold: A.hold.hammer(0.6) }); c.restore(); c.save(); c.setLineDash([14, 12]); c.lineWidth = 5; c.strokeStyle = P.deep; c.beginPath(); c.moveTo(x + 120, 512); c.quadraticCurveTo(x + 240, 400, x + 360, 512); c.stroke(); c.restore(); text(c, '走一趟，丢一会儿工夫', x + 242, 258, { size: 28, font: 'kai' }); const z = s.p(3, 4.4, 0.5, 'back'); if (z > 0) { c.save(); c.translate(x + 240, 452); c.scale(z, z); c.lineWidth = 17; c.lineCap = 'round'; c.strokeStyle = P.lite; c.beginPath(); c.moveTo(-32, -32); c.lineTo(32, 32); c.moveTo(32, -32); c.lineTo(-32, 32); c.stroke(); c.lineWidth = 10; c.strokeStyle = P.acc2; c.stroke(); c.restore(); } }
          if (i === 2) { A.beamEngine(c, x + 262, 700, 0.72, k * 2, { t: k, boiler: '#c5562c', beam: P.deep, fly: P.gold, fire: true }); const by = 700 - 250 * 0.72 * 1.42 + Math.sin(k * 2) * 24, vy = 612 + Math.sin(k * 2) * 10; c.beginPath(); c.moveTo(x + 176, by - 6); c.quadraticCurveTo(x + 96, 520, x + 122, vy); c.lineWidth = 4; c.strokeStyle = P.acc2; c.stroke(); A.person(c, x + 392, 778, { h: 178, hat: 'cap', c: P.acc, top: 'shirt', drop: -Math.abs(Math.sin(k * 5)) * 7, armF: [128 + Math.sin(k * 5) * 22, 12], armB: [-110 - Math.sin(k * 5) * 18, -12] }); text(c, '绳子一拴，阀门自己开关', x + 242, 258, { size: 28, font: 'kai' }); const jy = Math.abs(Math.sin(k * 3.1)); c.beginPath(); c.arc(x + 446, 668 - jy * 150, 18, 0, TAU); c.fillStyle = P.acc2; c.fill(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke(); }
          c.restore(); text(c, `${i + 1}`, x + 42, 184, { size: 58, font: 'num', color: P.acc2 }); text(c, t, x + 78, 186, { size: 38, font: 'song', weight: 900, align: 'left' }); c.restore();
        }); c.restore();
      }

      if (w[4] > 0) {
        c.save(); c.globalAlpha = w[4]; const f = s.p(4, 1.5, 7.5, 'lin'), wall = mix('#f4dfc4', '#c3cad3', f); room(wall, mix(wall, P.ink, 0.12)); const days = Math.floor(1 + Math.pow(f, 2.2) * 9999);
        A.box(c, 1130, 560, 330, 22, mix(WOOD, '#8d949d', f), 3.4); A.box(c, 1160, 582, 20, 230, mix(WOOD, '#8d949d', f), 3); A.box(c, 1410, 582, 20, 230, mix(WOOD, '#8d949d', f), 3); wheel(c, 1240, 500, 58, k);
        const m = Math.sin(k * 5) * 5; A.person(c, 1040, 840, { h: 460, hat: 'cap', hatc: mix(P.ink, '#6b7480', f * 0.7), c: mix(P.acc2, '#8b939d', f), top: 'shirt', apron: mix('#efe2cc', '#cfd3d8', f), lean: 8 + f * 6, nod: f * 16, armF: [72 + m * 0.5, 14], armB: [58 + m * 0.5, 22] }); c.save(); c.translate(1168 + m, 478); c.rotate(-0.06); pinAt(c, 0, 0, 58, 4); c.restore();
        /* 脑袋里的东西一样样变没 */
        c.save(); c.beginPath(); c.ellipse(520, 340, 400, 226, 0, 0, TAU); c.fillStyle = P.lite; c.fill(); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke(); for (const [x, y, r] of [[890, 430, 26], [944, 440, 15]]) { c.beginPath(); c.ellipse(x, y, r * 1.2, r, 0, 0, TAU); c.fill(); c.stroke(); } c.beginPath(); c.ellipse(520, 340, 396, 222, 0, 0, TAU); c.clip(); const IT = [[300, 300, (z) => A.ship(z, 0, 40, 0.62, { t: k, trim: P.acc2 })], [470, 250, (z) => { A.tree(z, 0, 46, 0.9, { t: k }); }], [640, 280, (z) => A.ledger(z, 0, 0, 130, 80, { nl: 4, top: 14 })], [360, 440, (z) => { A.person(z, -26, 50, { h: 92, hat: 'bonnet', hatc: P.lite, top: 'dress', c: P.acc }); A.person(z, 22, 50, { h: 62, hat: 'cap', c: P.deep, armF: [120, 10] }); }], [560, 450, (z) => A.good(z, 'house', 0, 0, 1.8)], [740, 410, (z) => { rosette(z, 0, 0, 46, { n: 14, layers: 6, inner: 0.4, color: P.acc, rot: k * 0.2 }); }]]; IT.forEach(([x, y, d], i) => { const v = 1 - clamp((f - 0.1 - i * 0.125) / 0.12); if (v <= 0) return; c.save(); c.globalAlpha *= v; c.translate(x, y + (1 - v) * 30); c.scale(lerp(0.7, 1, v), lerp(0.7, 1, v)); d(c); c.restore(); }); const z = clamp((f - 0.72) / 0.2); if (z > 0) { c.save(); c.globalAlpha *= z; c.translate(520, 340); c.rotate(-0.35); pinAt(c, 0, 0, 130, 5); c.restore(); } c.restore(); c.save(); c.lineWidth = 4; c.strokeStyle = P.ink; c.beginPath(); c.ellipse(520, 340, 400, 226, 0, 0, TAU); c.stroke(); c.restore();
        A.box(c, 400, 640, 240, 132, P.lite, 3.4); A.box(c, 400, 640, 240, 38, P.acc2, 3.4); text(c, '上工', 520, 660, { size: 25, color: P.lite, weight: 700 }); text(c, `第 ${fmt(days)} 天`, 520, 728, { size: 38, font: 'song', weight: 900 }); c.restore();
      }

      if (w[5] > 0) {
        c.save(); c.globalAlpha = w[5]; map.draw(c, { sea: '#bcd3ea', land: '#f3e7c8', hatch: '#dcc992', gap: 8, ink: P.ink, lw: 2 }); const L = legs, N = [['us', '棉花 · 美国', 'cotton', -8, 74], ['vn', '纺纱 · 越南', 'cloth', 126, 66], ['cn', '织布 · 中国', 'cloth', 110, -62], ['bd', '缝制 · 孟加拉国', 'shirt', -40, 86], ['de', '出售 · 欧洲', 'shirt', -20, -72]];
        L.t.forEach((tr, i) => { const q = s.p(5, 1.6 + i * 1.7, 1.5); if (q <= 0) return; B.route(c, tr, q, { w: 7, color: [P.acc, P.acc2, P.deep, '#1f8f7a'][i], under: P.lite }); B.flow(c, tr, { n: i === 0 ? 5 : i === 3 ? 4 : 2, t: k, speed: i === 0 || i === 3 ? 0.13 : 0.3, to: q, draw: (z, x, y) => A.good(z, ['cotton', 'cloth', 'cloth', 'shirt'][i], x, y, i % 3 ? 0.62 : 0.9, [undefined, '#f3f5f8', '#5b7fb5', '#5b7fb5'][i]) }); });
        N.forEach(([id, n, g, dx, dy], i) => { const q = s.p(5, 0.5 + i * 1.7, 0.5, 'back'); if (q <= 0) return; const [x, y] = L.P[id]; c.beginPath(); c.arc(x, y, 11 * q, 0, TAU); c.fillStyle = P.acc2; c.fill(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke(); c.save(); c.translate(x + dx, y + dy); c.scale(q, q); tag(c, n, 0, 0, { size: 27, bg: P.ink }); c.restore(); });
        /* 衬衫一件件长出来 */
        const q = s.p(5, 1, 0.7, 'back'); if (q > 0) { c.save(); c.translate(s.fit(68, 336) + 168, 640); c.scale(q, q); rosette(c, 0, 0, 168, { n: 20, layers: 5, inner: 0.84, color: P.deep, rot: k * 0.06, lw: 1.6 }); c.beginPath(); c.arc(0, 0, 140, 0, TAU); c.fillStyle = P.lite; c.fill(); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke(); const u = [s.p(5, 1.8, 0.8), s.p(5, 3.6, 0.8), s.p(5, 5.3, 0.8), s.p(5, 7, 0.8)]; c.lineJoin = 'round';
          const body = new Path2D('M-46,-62 L-20,-76 Q0,-60 20,-76 L46,-62 L50,78 L-50,78 Z'), sl = new Path2D('M-46,-62 L-100,-6 L-72,24 L-48,-4 Z'), sr = new Path2D('M46,-62 L100,-6 L72,24 L48,-4 Z'); c.save(); c.setLineDash([9, 8]); c.lineWidth = 2.6; c.strokeStyle = P.mid; for (const p of [body, sl, sr]) c.stroke(p); c.restore();
          c.save(); c.beginPath(); c.rect(-120, 90 - 190 * u[1], 240, 200); c.clip(); shape(c, body, { fill: '#8fb0dc', hatch: P.deep, gap: 9, hw: 1.2, angle: 90, stroke: P.ink, lw: 3 }); c.restore(); for (const [p, d] of [[sl, -1], [sr, 1]]) { c.save(); c.translate(d * 60 * (1 - u[2]), 0); c.globalAlpha *= u[2]; shape(c, p, { fill: '#8fb0dc', hatch: P.deep, gap: 9, hw: 1.2, angle: 60 * d, stroke: P.ink, lw: 3 }); c.restore(); }
          if (u[3] > 0) { c.save(); c.globalAlpha *= u[3]; A.poly(c, [[-20, -76], [0, -56], [-14, -40], [-32, -68]], P.lite, 2.6); A.poly(c, [[20, -76], [0, -56], [14, -40], [32, -68]], P.lite, 2.6); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(0, -34 + i * 23, 4.6, 0, TAU); c.fillStyle = P.acc; c.fill(); c.lineWidth = 1.8; c.strokeStyle = P.ink; c.stroke(); } c.restore(); }
          for (let i = 0; i < 6; i++) { const v = clamp(u[0] * 6 - i) * (1 - u[1]); if (v > 0) { c.save(); c.globalAlpha *= v; A.good(c, 'cotton', -44 + (i % 3) * 44, -20 + Math.floor(i / 3) * 56, 1.1); c.restore(); } } c.restore(); }
        tag(c, '示意', 1476, 832, { size: 22, bg: P.deep }); c.restore();
      }
    }
  });
})();
