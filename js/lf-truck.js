/* truck nav on the logo page: mobile menu + things that swing from the bar (from js/main.js) */
(() => {
  if (!document.documentElement.classList.contains('via-truck')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Back: return to the exact spot on the truck
  const tb = document.querySelector('.tback');
  if (tb) tb.addEventListener('click', e => {
    e.preventDefault();
    try { sessionStorage.setItem('truckBack', '1'); } catch (er) {}
    let fromHome = false; try { const r = new URL(document.referrer); fromHome = r.origin === location.origin && /^\/(index(\.html)?)?$/.test(r.pathname); } catch (er) {}
    if (fromHome && history.length > 1) { const lf = history.state && history.state.lf; history.go(lf ? -2 : -1); } else location.href = 'index.html';
  });
  const nav = document.getElementById('nav'), toggle = document.querySelector('.nav__toggle');
  if (toggle && nav) {
    const set = open => { nav.classList.toggle('is-open', open); toggle.setAttribute('aria-expanded', String(open)); };
    toggle.addEventListener('click', () => set(!nav.classList.contains('is-open')));
    nav.addEventListener('click', e => { if (e.target.closest('.nav__links a')) set(false); });
  }
  /* ---- 6. things that hang from the nav bar (lemon + chilli, gold tassels, the blue fringe) ----
     Each one hangs from a fixed point and swings like a damped pendulum when the cursor / a finger sweeps through it.
     K = stiffness, C = damping, MAX = biggest angle (rad), push = how hard a sweep shoves it. */
  const swing = [];
  const add = (el, hit, o) => swing.push(Object.assign({ el, hit, a: 0, w: 0, lx: null, lt: 0, on: false }, o));
  document.querySelectorAll('.nimbu').forEach(el => add(el, el, { K: 22, C: 0.7, MAX: 0.36, push: 0.4 }));
  document.querySelectorAll('.tassel').forEach(el => add(el.querySelector('.ts'), el, { K: 30, C: 1.1, MAX: 0.5, push: 0.55 }));
  const fringe = document.querySelector('.fringe');
  const strips = [];
  if (fringe && !reduce) {
    for (let i = 0; i < 180; i++) { const e = document.createElement('i'); e.style.setProperty('--i', i); fringe.appendChild(e); const o = { K: 40, C: 1.2, MAX: 0.7, push: 1 }; add(e, null, o); strips.push(swing[swing.length - 1]); }
    fringe.classList.add('live');
  }
  if (swing.length && !reduce) {
    let raf = 0, last = 0;
    const tick = t => {
      const dt = Math.min((t - last) / 1000 || 0.016, 0.033); last = t;
      let moving = false;
      for (const s of swing) {
        if (!s.on) continue;
        s.w += (-s.K * s.a - s.C * s.w) * dt;         // damped pendulum
        s.a += s.w * dt;
        if (s.a > s.MAX) { s.a = s.MAX; s.w *= -0.3; } else if (s.a < -s.MAX) { s.a = -s.MAX; s.w *= -0.3; }
        if (Math.abs(s.a) < 0.0006 && Math.abs(s.w) < 0.004) { s.a = s.w = 0; s.on = false; }
        else moving = true;
        s.el.style.rotate = (s.a * 57.2958).toFixed(3) + 'deg';
      }
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const shove = (s, amt) => { s.w += amt; s.on = true; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const speed = (s, e) => {                          // px/s the cursor sweeps sideways (moving right swings the bottom right)
      const now = performance.now(); let vx = 0;
      if (s.lx !== null && now > s.lt) vx = (e.clientX - s.lx) / (now - s.lt) * 1000;
      s.lx = e.clientX; s.lt = now; return Math.max(-2.6, Math.min(2.6, vx * -0.0022));
    };
    swing.forEach(s => {
      if (!s.hit) return;
      s.hit.addEventListener('pointermove', e => { const p = speed(s, e); if (Math.abs(p) > 0.03) shove(s, p * s.push); });
      s.hit.addEventListener('pointerleave', () => { s.lx = null; });
      s.hit.addEventListener('pointerenter', e => { s.lx = e.clientX; s.lt = performance.now(); });
    });
    if (strips.length) {
      const st = { lx: null, lt: 0 };
      fringe.addEventListener('pointermove', e => {
        const p = speed(st, e); if (Math.abs(p) < 0.03) return;
        const r = fringe.getBoundingClientRect(), c = (e.clientX - r.left) / r.width * strips.length;
        for (let d = -4; d <= 4; d++) { const s = strips[Math.round(c) + d]; if (s) shove(s, p * s.push * Math.exp(-d * d / 6) * 0.8); }
      });
      fringe.addEventListener('pointerleave', () => { st.lx = null; });
      fringe.addEventListener('pointerenter', e => { st.lx = e.clientX; st.lt = performance.now(); });
    }
  }
})();
