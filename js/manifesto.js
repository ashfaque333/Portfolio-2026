/* The Indian Imagination page: nav (grid width, project tags, back), hero film, reveals, counting numbers, scroll fill, wheel glide */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setVw = () => root.style.setProperty('--vw', root.clientWidth + 'px');
  setVw(); addEventListener('resize', setVw);

  // opened from All Projects? then Back returns there
  try { if (sessionStorage.getItem('from') === 'all') { const b = $('#backBtn'); if (b) b.href = 'projects.html'; const e = $('#endAll'); if (e) e.href = 'projects.html'; } } catch (e) {}

  // project tag under the cursor for previous and next
  const tip = $('#tip'), tk = $('.tip__k', tip), tt = $('.tip__t', tip), ts = $('.tip__s', tip);
  $$('.dash [data-tip]').forEach(a => {
    a.addEventListener('mouseenter', () => { tk.textContent = a.dataset.tipK || ''; tt.textContent = a.dataset.tip; ts.textContent = a.dataset.tipS || ''; tip.classList.toggle('tip--l', a.getBoundingClientRect().right < innerWidth / 2); tip.classList.add('on'); });
    a.addEventListener('mouseleave', () => tip.classList.remove('on'));
    a.addEventListener('mousemove', e => { const h = tip.offsetWidth / 2 + 12; tip.style.left = Math.min(Math.max(e.clientX, h), innerWidth - h) + 'px'; tip.style.top = e.clientY + 'px'; });
  });

  // hero film plays only while on screen
  const v = $('.mhero__v');
  if (v) new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); })).observe(v);

  const count = b => {
    const end = parseFloat(b.dataset.count), dec = (b.dataset.count.split('.')[1] || '').length, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - k, 3); b.textContent = (end * e).toFixed(dec); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
    const b = e.target.querySelector('[data-count]'); if (b && !reduce) count(b);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  $$('.man .rv').forEach(e => io.observe(e));

  // scroll fill: titles and orange Bevan words fill from black to orange as they scroll up the screen
  const fills = $$('.man .fill');
  let fr = 0;
  const paint = () => { fr = 0; const h = innerHeight; fills.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < -50 || r.top > h + 50) return; const f = reduce ? 1 : Math.max(0, Math.min(1, (h * 0.9 - r.top) / (h * 0.42))); el.style.setProperty('--f', `calc(${(f * 100).toFixed(1)}% + ${(f * 1.8).toFixed(3)}em)`); }); };
  addEventListener('scroll', () => { if (!fr) fr = requestAnimationFrame(paint); }, { passive: true });
  addEventListener('resize', paint); paint();

  // smooth wheel glide (same feel as the rest of the site)
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let glide = y => scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    const TAU = 200;
    let target = scrollY, mid = scrollY, pos = scrollY, raf = 0, last = 0;
    const maxY = () => root.scrollHeight - innerHeight;
    const halt = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
    const tick = t => {
      const dt = Math.min(64, t - (last || t)); last = t;
      const k = 1 - Math.exp(-dt / TAU);
      mid += (target - mid) * k; pos += (mid - pos) * k;
      if (Math.abs(target - pos) < 0.3 && Math.abs(target - mid) < 0.3) pos = mid = target;
      scrollTo(0, pos);
      raf = pos !== target ? requestAnimationFrame(tick) : 0;
    };
    addEventListener('wheel', e => {
      if (e.defaultPrevented || e.ctrlKey || root.classList.contains('bk-lock') || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!raf) { pos = mid = target = scrollY; last = 0; }
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      target = clamp(target + dy, 0, maxY());
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: false });
    ['keydown', 'mousedown', 'touchstart'].forEach(ev => addEventListener(ev, halt, { passive: true }));
    glide = y => { if (!raf) { pos = mid = scrollY; last = 0; } target = clamp(y, 0, maxY()); if (!raf) raf = requestAnimationFrame(tick); };
  }
  const top = $('#toTop'); if (top) top.addEventListener('click', e => { e.preventDefault(); glide(0); });
})();
