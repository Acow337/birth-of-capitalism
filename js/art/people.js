/* 小人。画法取自图形统计（Isotype）：没有五官，只靠轮廓、帽子、衣服和动作区分身份。
   约定：脚底在 (x,y)，身高 h，dir=1 朝右。角度从“垂直向下”算起，朝前为正。 */
(function () {
  'use strict';
  const CAP = window.CAP;
  const { TAU, DEG, clamp } = CAP.u;
  const { hatch } = CAP.ink;

  const pt = (x, y, len, deg) => [x + Math.sin(deg * DEG) * len, y + Math.cos(deg * DEG) * len];

  function limb(c, pts, w, color) {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.lineWidth = w;
    c.strokeStyle = color;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  }

  /* 帽子和头发：坐标原点在头心，头半径 9 */
  const HATS = {
    none() {},
    short(c, k) { c.fillStyle = k.hat; c.beginPath(); c.arc(-1, -1.5, 9.6, Math.PI * 0.93, TAU * 0.98); c.quadraticCurveTo(2, -4, -4, -2); c.closePath(); c.fill(); },
    long(c, k) { c.fillStyle = k.hat; c.beginPath(); c.moveTo(7, -5); c.quadraticCurveTo(4, -12, -3, -11); c.quadraticCurveTo(-13, -8, -11, 6); c.lineTo(-9, 15); c.lineTo(-2, 13); c.quadraticCurveTo(-5, 0, 1, -4); c.closePath(); c.fill(); },
    bun(c, k) { HATS.short(c, k); c.beginPath(); c.arc(-9, -5, 4.6, 0, TAU); c.fill(); },
    hood(c, k) { c.fillStyle = k.hat; c.strokeStyle = k.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(7, -7); c.quadraticCurveTo(0, -14, -8, -10); c.lineTo(-17, -4); c.quadraticCurveTo(-11, 0, -10, 9); c.quadraticCurveTo(0, 14, 8, 9); c.quadraticCurveTo(-1, 6, 0, -1); c.quadraticCurveTo(2, -6, 7, -7); c.closePath(); c.fill(); c.stroke(); },
    straw(c, k) { c.fillStyle = k.hat; c.strokeStyle = k.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-17, -3); c.quadraticCurveTo(0, -9, 17, -3); c.quadraticCurveTo(8, -7, 7, -9); c.quadraticCurveTo(5, -16, -1, -16); c.quadraticCurveTo(-7, -16, -8, -8); c.quadraticCurveTo(-9, -6, -17, -3); c.closePath(); c.fill(); c.stroke(); },
    crown(c, k) { HATS.long(c, k); c.fillStyle = k.gold; c.strokeStyle = k.ink; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-9, -6); c.lineTo(-10, -17); c.lineTo(-5, -11); c.lineTo(-1, -18); c.lineTo(3, -11); c.lineTo(8, -17); c.lineTo(8, -6); c.closePath(); c.fill(); c.stroke(); },
    beret(c, k) { c.fillStyle = k.hat; c.strokeStyle = k.ink; c.lineWidth = 1.5; c.beginPath(); c.ellipse(-2, -9, 14, 6, -0.16, 0, TAU); c.fill(); c.stroke(); },
    chaperon(c, k) { c.fillStyle = k.hat; c.strokeStyle = k.ink; c.lineWidth = 1.5; c.beginPath(); c.ellipse(-1, -9, 13, 5.5, -0.08, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-9, -8); c.quadraticCurveTo(-18, 2, -12, 18); c.lineTo(-7, 16); c.quadraticCurveTo(-11, 2, -4, -6); c.closePath(); c.fill(); c.stroke(); },
    dutch(c, k) { HATS.short(c, k); c.fillStyle = k.hat; c.beginPath(); c.moveTo(-18, -6); c.quadraticCurveTo(0, -1, 18, -8); c.lineTo(17, -10); c.quadraticCurveTo(10, -8, 8, -9); c.lineTo(6, -22); c.lineTo(-8, -21); c.lineTo(-9, -8); c.quadraticCurveTo(-14, -8, -18, -6); c.closePath(); c.fill(); c.strokeStyle = k.gold; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, -10); c.lineTo(8, -11.5); c.stroke(); },
    tricorne(c, k) { HATS.short(c, k); c.fillStyle = k.hat; c.beginPath(); c.moveTo(-16, -9); c.quadraticCurveTo(-6, -7, 0, -7); c.quadraticCurveTo(9, -7, 17, -11); c.quadraticCurveTo(8, -20, -1, -18); c.quadraticCurveTo(-9, -19, -16, -9); c.closePath(); c.fill(); },
    tophat(c, k) { HATS.short(c, k); c.fillStyle = k.hat; c.fillRect(-9, -28, 17, 20); c.beginPath(); c.ellipse(-0.5, -8, 14, 3, 0, 0, TAU); c.fill(); c.fillStyle = k.band || k.gold; c.fillRect(-9, -13, 17, 3); },
    cap(c, k) { c.fillStyle = k.hat; c.beginPath(); c.moveTo(-10, -2); c.quadraticCurveTo(-12, -13, -1, -13); c.quadraticCurveTo(9, -12, 10, -4); c.lineTo(15, -3); c.quadraticCurveTo(14, -0.5, 8, -1.5); c.lineTo(-10, -2); c.closePath(); c.fill(); },
    kerchief(c, k) { c.fillStyle = k.hat; c.strokeStyle = k.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(6, -8); c.quadraticCurveTo(-1, -14, -9, -7); c.quadraticCurveTo(-13, 1, -12, 8); c.lineTo(-3, 8); c.quadraticCurveTo(-3, -2, 6, -8); c.closePath(); c.fill(); c.stroke(); },
    bonnet(c, k) { c.fillStyle = k.hat; c.strokeStyle = k.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(4, -10); c.quadraticCurveTo(-8, -16, -12, -3); c.quadraticCurveTo(-13, 7, -4, 9); c.quadraticCurveTo(-3, -1, 4, -10); c.closePath(); c.fill(); c.stroke(); },
    helmet(c, k) { c.fillStyle = k.hat; c.strokeStyle = k.ink; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -2, 11, Math.PI, TAU); c.lineTo(14, -1); c.lineTo(-13, -1); c.closePath(); c.fill(); c.stroke(); },
    wig(c, k) { c.fillStyle = k.lite; c.strokeStyle = k.ink; c.lineWidth = 1.3; c.beginPath(); c.moveTo(7, -6); c.quadraticCurveTo(4, -13, -4, -12); c.quadraticCurveTo(-13, -9, -11, 2); c.quadraticCurveTo(-14, 6, -10, 10); c.quadraticCurveTo(-5, 11, -4, 4); c.quadraticCurveTo(-4, -4, 7, -6); c.closePath(); c.fill(); c.stroke(); }
  };

  /* 上衣：坐标原点在髋部，肩在 y=-29，头心在 y=-41 */
  const TOPS = {
    tunic: (sw) => `M-9,-30 Q0,-33 9,-30 L10,-6 L${13 + sw},15 Q0,18 ${-13 + sw},15 L-10,-6 Z`,
    shirt: () => 'M-10,-30 Q0,-33 10,-30 L9,3 Q0,5 -9,3 Z',
    robe: (sw) => `M-9,-30 Q0,-33 9,-30 L12,-4 L${17 + sw},43 Q0,47 ${-17 + sw},43 L-12,-4 Z`,
    dress: (sw) => `M-8,-30 Q0,-33 8,-30 L7,-7 Q16,8 ${19 + sw},42 Q0,46 ${-19 + sw},42 Q-16,8 -7,-7 Z`,
    coat: (sw) => `M-10,-30 Q0,-33 10,-30 L11,-4 L${10 + sw * 0.4},9 L${3 + sw * 0.4},9 L1,-2 L${-3 + sw},24 L${-15 + sw},24 L-11,-4 Z`,
    suit: () => 'M-11,-30 Q0,-33 11,-30 L10,7 L2,7 L0,1 L-3,7 L-11,7 Z'
  };

  function person(c, x, y, o = {}) {
    const P = CAP.pal, h = o.h || 100, k = h / 100, dir = o.dir || 1;
    const ink = o.ink || P.ink, main = o.c || P.acc, sleeve = o.sleeve || main, legc = o.legs || ink;
    const face = o.face || P.face || P.lite;
    const hk = { hat: o.hatc || ink, ink, gold: o.gold || P.acc, lite: P.lite, band: o.band };
    const ph = o.walk, walking = ph !== undefined && ph !== null;
    const swing = walking ? Math.sin(ph) : 0, stride = o.stride || 1;
    c.save();
    if (o.a !== undefined) c.globalAlpha *= o.a;
    c.translate(x, y);
    c.scale(k * dir, k);
    if (o.tilt) c.rotate(o.tilt * DEG);

    /* 腿 */
    const hipY = -47 + (walking ? Math.abs(Math.cos(ph)) * -1.6 + 1.2 : 0) + (o.drop || 0);
    const longs = o.top === 'robe' || o.top === 'dress';
    const legsPose = o.pose || (walking
      ? [[27 * stride * swing, Math.max(0, Math.cos(ph)) * 44 * stride], [-27 * stride * swing, Math.max(0, -Math.cos(ph)) * 44 * stride]]
      : [[4, 0], [-5, 0]]);
    const leg = (i) => {
      const [a, b] = legsPose[i];
      const hip = [i ? -3 : 3, hipY], kn = pt(hip[0], hip[1], 23, a), an = pt(kn[0], kn[1], 22, a - b);
      const ft = pt(an[0], an[1], 7.5, a - b + 84);
      limb(c, [hip, kn, an], longs ? 5 : 8, i ? legc : legc);
      limb(c, [an, ft], 5, o.shoe || ink);
    };
    leg(1);

    /* 躯干以上：可以整体前倾 */
    c.save();
    c.translate(0, hipY);
    c.rotate((o.lean || 0) * DEG);
    const sh = [0, -27];
    const swingA = walking ? swing * 24 : 0;
    const armB = o.armB || [swingA - 4, 16], armF = o.armF || [-swingA + 4, 18];
    const arm = (a, behind) => {
      const s = [behind ? -3 : 1, sh[1]], el = pt(s[0], s[1], 16, a[0]), hd = pt(el[0], el[1], 15, a[0] + a[1]);
      limb(c, [s, el, hd], 8.6, ink);
      limb(c, [s, el, hd], 6, sleeve);
      c.beginPath();
      c.arc(hd[0], hd[1], 3.6, 0, TAU);
      c.fillStyle = face;
      c.fill();
      c.lineWidth = 1.4;
      c.strokeStyle = ink;
      c.stroke();
      return { x: hd[0], y: hd[1], a: (a[0] + a[1]) * DEG };
    };
    if (o.back) o.back(c);
    const hb = arm(armB, true);
    if (o.holdB) { c.save(); c.translate(hb.x, hb.y); o.holdB(c, hb); c.restore(); }
    c.restore();
    leg(0);
    c.save();
    c.translate(0, hipY);
    c.rotate((o.lean || 0) * DEG);

    const sw = walking ? swing * 2.4 : o.sway || 0;
    const body = new Path2D((TOPS[o.top || 'tunic'])(sw));
    c.fillStyle = main;
    c.fill(body);
    if (o.shade !== false) { c.save(); c.clip(body); c.fillStyle = hatch(c, ink, 3.4, 0.8, -52); c.globalAlpha *= 0.55; c.fillRect(-24, -34, 19, 90); c.restore(); }
    c.lineWidth = 1.8;
    c.strokeStyle = ink;
    c.lineJoin = 'round';
    c.stroke(body);
    if (o.belt) { c.fillStyle = o.belt; c.fillRect(-10.5, -7, 21, 3.4); }
    if (o.apron) {
      const ap = new Path2D(longs ? 'M-4,-22 L8,-22 L10,-6 L14,34 L-3,35 L-4,-6 Z' : 'M-4,-24 L8,-24 L10,-6 L11,13 L-4,14 Z');
      c.fillStyle = o.apron; c.fill(ap); c.lineWidth = 1.3; c.stroke(ap);
    }
    if (o.collar) { c.fillStyle = o.collar; c.beginPath(); c.moveTo(-8, -31); c.quadraticCurveTo(0, -24, 9, -31); c.quadraticCurveTo(0, -36, -8, -31); c.fill(); c.lineWidth = 1.2; c.stroke(); }
    if (o.cloak) { c.fillStyle = o.cloak; const ck = new Path2D(`M-3,-32 Q-12,-31 -13,-20 L${-22 + sw},36 L${-6 + sw},38 Q-8,0 -1,-24 Z`); c.fill(ck); c.lineWidth = 1.6; c.stroke(ck); }

    /* 头 */
    c.save();
    c.translate(1.6, -42.5);
    c.rotate((o.nod || 0) * DEG);
    c.fillStyle = face;
    c.beginPath();
    c.ellipse(0, 0, 8.6, 9.6, 0, 0, TAU);
    c.fill();
    c.lineWidth = 1.8;
    c.strokeStyle = ink;
    c.stroke();
    if (o.beard) { c.fillStyle = o.beard; c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(-5, 18, 4, 17); c.quadraticCurveTo(11, 13, 9, 2); c.quadraticCurveTo(3, 6, -6, 2); c.fill(); c.lineWidth = 1.2; c.stroke(); }
    (HATS[o.hat || 'short'] || HATS.none)(c, hk);
    c.restore();

    const hf = arm(armF, false);
    if (o.hold) { c.save(); c.translate(hf.x, hf.y); o.hold(c, hf); c.restore(); }
    c.restore();
    c.restore();
  }

  /* 统计小人：一个图形代表若干人 */
  const ICON = new Path2D('M0,-100 a10.5,10.5 0 1,0 0.01,0 Z M-13,-76 Q0,-79 13,-76 Q18,-75 18.5,-69 L20,-41 Q20,-37 16.5,-37 Q13.5,-37 13,-41 L12,-62 L11.5,-5 Q11.5,0 6.5,0 Q1.8,0 1.6,-5 L1,-37 L-1,-37 L-1.6,-5 Q-1.8,0 -6.5,0 Q-11.5,0 -11.5,-5 L-12,-62 L-13,-41 Q-13.5,-37 -16.5,-37 Q-20,-37 -20,-41 L-18.5,-69 Q-18,-75 -13,-76 Z');
  function icon(c, x, y, h, color, a) {
    c.save();
    if (a !== undefined) c.globalAlpha *= a;
    c.translate(x, y);
    c.scale(h / 100, h / 100);
    c.fillStyle = color;
    c.fill(ICON);
    c.restore();
  }

  /* —— 手里的家伙 —— */
  const line = (c, x0, y0, x1, y1, w, col) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); };
  const hold = {
    hoe: (r = 0) => (c) => { c.rotate(r); line(c, 0, 20, 0, -38, 2.6, CAP.pal.ink); line(c, 0, -38, 12, -34, 5, CAP.pal.ink); },
    scythe: (r = 0) => (c) => { c.rotate(r); line(c, 0, 26, 0, -34, 2.6, CAP.pal.ink); c.beginPath(); c.moveTo(0, 26); c.quadraticCurveTo(22, 30, 34, 14); c.quadraticCurveTo(20, 22, 0, 22); c.fillStyle = CAP.pal.lite; c.fill(); c.lineWidth = 1.6; c.strokeStyle = CAP.pal.ink; c.stroke(); },
    fork: (r = 0) => (c) => { c.rotate(r); line(c, 0, 34, 0, -36, 2.6, CAP.pal.ink); c.beginPath(); c.moveTo(-6, -50); c.lineTo(-6, -40); c.quadraticCurveTo(0, -33, 6, -40); c.lineTo(6, -50); c.lineWidth = 2.4; c.stroke(); },
    staff: (r = 0) => (c) => { c.rotate(r); line(c, 0, 42, 0, -30, 2.8, CAP.pal.ink); },
    torch: (r = 0, t = 0) => (c) => { c.rotate(r); line(c, 0, 8, 0, -18, 3.4, CAP.pal.ink); c.beginPath(); const f = Math.sin(t * 13) * 2; c.moveTo(-5, -18); c.quadraticCurveTo(-9, -30, f, -40); c.quadraticCurveTo(10, -30, 5, -18); c.closePath(); c.fillStyle = CAP.pal.acc; c.fill(); },
    bag: (col) => (c) => { c.rotate(0); c.beginPath(); c.moveTo(-3, 1); c.quadraticCurveTo(-13, 10, -9, 18); c.quadraticCurveTo(0, 23, 9, 18); c.quadraticCurveTo(13, 10, 3, 1); c.closePath(); c.fillStyle = col || CAP.pal.acc; c.fill(); c.lineWidth = 1.6; c.strokeStyle = CAP.pal.ink; c.stroke(); },
    sack: (col) => (c) => { c.beginPath(); c.moveTo(-4, -4); c.quadraticCurveTo(-22, 4, -18, 24); c.quadraticCurveTo(0, 32, 16, 24); c.quadraticCurveTo(20, 4, 4, -4); c.closePath(); c.fillStyle = col || CAP.pal.lite; c.fill(); c.lineWidth = 1.8; c.strokeStyle = CAP.pal.ink; c.stroke(); },
    paper: (r = 0) => (c) => { c.rotate(r); c.fillStyle = CAP.pal.lite; c.strokeStyle = CAP.pal.ink; c.lineWidth = 1.5; c.beginPath(); c.rect(-2, -14, 18, 22); c.fill(); c.stroke(); c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(1, -9 + i * 4.4); c.lineTo(13, -9 + i * 4.4); } c.stroke(); },
    coin: (type) => (c) => { CAP.art.coin(c, 4, -4, 9, { type, simple: true }); },
    hammer: (r = 0) => (c) => { c.rotate(r); line(c, 0, 8, 0, -16, 3, CAP.pal.ink); line(c, -6, -17, 7, -17, 6.5, CAP.pal.ink); },
    flag: (col, t = 0, r = 0) => (c) => { c.rotate(r); line(c, 0, 26, 0, -58, 2.6, CAP.pal.ink); c.beginPath(); c.moveTo(0, -58); c.quadraticCurveTo(16, -66 + Math.sin(t * 4) * 3, 34, -56 + Math.sin(t * 4 + 1) * 4); c.lineTo(34, -34 + Math.sin(t * 4 + 1) * 4); c.quadraticCurveTo(16, -42 + Math.sin(t * 4) * 3, 0, -34); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 1.6; c.strokeStyle = CAP.pal.ink; c.stroke(); },
    basket: (col) => (c) => { c.beginPath(); c.moveTo(-12, 2); c.lineTo(12, 2); c.lineTo(9, 14); c.lineTo(-9, 14); c.closePath(); c.fillStyle = col || CAP.pal.acc; c.fill(); c.lineWidth = 1.6; c.strokeStyle = CAP.pal.ink; c.stroke(); c.beginPath(); c.arc(0, 2, 10, Math.PI, 0); c.stroke(); },
    quill: () => (c) => { c.rotate(0.5); line(c, 0, 4, 0, -10, 1.6, CAP.pal.ink); c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(8, -16, 2, -28); c.quadraticCurveTo(-4, -18, 0, -6); c.fillStyle = CAP.pal.lite; c.fill(); c.lineWidth = 1.2; c.strokeStyle = CAP.pal.ink; c.stroke(); }
  };

  Object.assign(CAP.art, { person, icon, hold, limb });
})();
