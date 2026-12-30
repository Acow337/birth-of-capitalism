/* 工具箱：数学、缓动、颜色、随机数、路径采样。所有模块挂在全局 CAP 上，不需要打包工具，双击 index.html 就能运行。 */
(function () {
  'use strict';
  const CAP = (window.CAP = window.CAP || {});
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const map = (v, a, b, c, d) => c + (d - c) * clamp((v - a) / (b - a));
  const fract = (v) => v - Math.floor(v);
  const smooth = (t) => t * t * (3 - 2 * t);

  const ease = {
    lin: (t) => t,
    io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    back: (t) => t <= 0 ? 0 : 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
    bounce: (t) => {
      const n = 7.5625, d = 2.75;
      if (t < 1 / d) return n * t * t;
      if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
      if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
      return n * (t -= 2.625 / d) * t + 0.984375;
    },
    elastic: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1)
  };

  /* 可复现的随机数：同一个种子永远给出同一幕画面 */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* 按编号取固定的伪随机值，适合给一群东西各自一点差别 */
  const hash = (n, s = 0) => {
    const x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  /* —— 颜色 —— */
  const rgbCache = new Map();
  function rgb(hex) {
    let v = rgbCache.get(hex);
    if (!v) {
      let h = hex.slice(1);
      if (h.length === 3) h = h.replace(/./g, '$&$&');
      v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
      rgbCache.set(hex, v);
    }
    return v;
  }
  const alpha = (hex, a) => {
    const c = rgb(hex);
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  };
  const toHex = (n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
  const mix = (a, b, t) => {
    const x = rgb(a), y = rgb(b);
    return '#' + toHex(lerp(x[0], y[0], t)) + toHex(lerp(x[1], y[1], t)) + toHex(lerp(x[2], y[2], t));
  };

  /* —— 路径 —— */
  /* 把控制点连成平滑曲线（Catmull-Rom） */
  function spline(path, pts, closed) {
    const n = pts.length;
    const at = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
    path.moveTo(pts[0][0], pts[0][1]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      path.bezierCurveTo(
        p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
        p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6,
        p2[0], p2[1]
      );
    }
    if (closed) path.closePath();
    return path;
  }
  /* 把曲线采样成等距点，之后可以用 0..1 取位置和方向 */
  function track(pts, steps = 24) {
    const out = [];
    const at = (i) => pts[clamp(i, 0, pts.length - 1)];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      for (let k = 0; k < steps; k++) {
        const t = k / steps, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(pts[pts.length - 1].slice());
    const len = [0];
    for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    const total = len[len.length - 1];
    function find(u) {
      const d = clamp(u) * total;
      let lo = 0, hi = len.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= d) lo = m; else hi = m; }
      return [lo, hi, (d - len[lo]) / (len[hi] - len[lo] || 1)];
    }
    return {
      pts: out, length: total,
      at(u) {
        const [a, b, k] = find(u);
        return { x: lerp(out[a][0], out[b][0], k), y: lerp(out[a][1], out[b][1], k), a: Math.atan2(out[b][1] - out[a][1], out[b][0] - out[a][0]) };
      },
      /* 画出 from..to 这一段 */
      trace(c, from = 0, to = 1) {
        if (to <= from) return;
        const [a0, , ] = find(from), [b0] = find(to);
        const s = this.at(from), e = this.at(to);
        c.moveTo(s.x, s.y);
        for (let i = a0 + 1; i <= b0; i++) c.lineTo(out[i][0], out[i][1]);
        c.lineTo(e.x, e.y);
      }
    };
  }

  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  /* 在标点后面放一个可以换行的位置，台词就按意群折行，各家浏览器表现一致 */
  const wrap = (s) => s.replace(/([，。；：！？、]+[”’）》]*)(?=[^”’）》，。；：！？、])/g, '$1<wbr>');

  CAP.u = { TAU, DEG, clamp, lerp, map, fract, smooth, ease, rng, hash, rgb, alpha, mix, spline, track, fmt, wrap };
  CAP.scenes = {};
  CAP.labs = {};
  CAP.art = {};
  CAP.scene = (def) => { CAP.scenes[def.id] = def; };
  CAP.lab = (id, build) => { CAP.labs[id] = build; };
})();
