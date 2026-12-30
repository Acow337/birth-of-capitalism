/* 互动实验的公用工具：版面、滑块、按钮、画布。每个实验只管自己的算法和画法。 */
(function () {
  'use strict';
  const CAP = window.CAP;
  const { clamp } = CAP.u;
  let uid = 0;

  function mount(root, build, pal) {
    const id = 'lab' + ++uid;
    root.innerHTML = '<div class="lab-view"><canvas role="img"></canvas></div><div class="lab-side"><div class="lab-ctl"></div><p class="lab-out" aria-live="polite"></p></div>';
    const cv = root.querySelector('canvas'), view = root.querySelector('.lab-view'), side = root.querySelector('.lab-ctl'), out = root.querySelector('.lab-out');
    const g = cv.getContext('2d');
    const L = {
      pal, root, w: 0, h: 0, clock: 0, live: false,
      /* 滑块：fmt 把数值写成人看的话 */
      slider(label, o) {
        const el = document.createElement('label');
        el.className = 'sl';
        el.innerHTML = `<span class="sl-k">${label}</span><output class="sl-v"></output><input type="range" min="${o.min}" max="${o.max}" step="${o.step || 1}" value="${o.value}">`;
        const inp = el.querySelector('input'), v = el.querySelector('output');
        const show = () => { v.textContent = o.fmt ? o.fmt(+inp.value) : inp.value; inp.style.setProperty('--p', ((+inp.value - o.min) / (o.max - o.min) * 100).toFixed(1) + '%'); inp.setAttribute('aria-valuetext', v.textContent); };
        inp.id = `${id}-${side.children.length}`;
        inp.addEventListener('input', () => { show(); o.on(+inp.value); L.paint(); });
        side.append(el); show();
        return { get value() { return +inp.value; }, set value(x) { inp.value = clamp(x, o.min, o.max); show(); }, el };
      },
      buttons(list) {
        const el = document.createElement('div'); el.className = 'btns';
        const made = list.map(([label, on, toggle]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = label; if (toggle) b.setAttribute('aria-pressed', 'false'); b.onclick = () => { on(b); L.paint(); }; el.append(b); return b; });
        side.append(el); return made;
      },
      say(html) { if (out.innerHTML !== html) out.innerHTML = html; },
      label(t) { cv.setAttribute('aria-label', t); },
      paint() {
        if (!L.w) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(L.w * dpr), H = Math.round(L.h * dpr);
        if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        const prev = CAP.pal, pv = CAP.view;
        CAP.pal = pal;
        /* 画布按 800 宽的虚拟坐标画，再整体缩放 */
        const k = L.w / L.vw; CAP.view = { k, x0: 0, y0: 0, x1: L.vw, y1: L.vh, w: L.w, h: L.h };
        g.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); g.clearRect(0, 0, L.vw, L.vh); g.globalAlpha = 1;
        g.save(); try { L.draw(g, L); } finally { g.restore(); CAP.pal = prev; CAP.view = pv; }
      },
      vw: 800, vh: 460, draw() {}, tick: null
    };
    const size = () => { const r = view.getBoundingClientRect(); L.w = r.width; const nar = r.width < 520; L.vw = nar ? 520 : 800; L.vh = nar ? (L.vhn || 430) : (L.vhw || 460); L.narrow = nar; L.h = r.width * L.vh / L.vw; cv.style.height = L.h + 'px'; L.paint(); };
    build(L);
    new ResizeObserver(size).observe(view);
    new IntersectionObserver((es) => { L.live = es[0].isIntersecting; }, { rootMargin: '80px' }).observe(root);
    (CAP.extras = CAP.extras || []).push((dt) => { if (!L.live || document.hidden) return; L.clock += dt; if (L.tick && L.tick(dt)) L.paint(); });
    size();
    return L;
  }
  CAP.mountLab = mount;
})();
