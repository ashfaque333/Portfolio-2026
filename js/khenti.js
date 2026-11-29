/* The Game of Khenti as a full page: the studio presentation, with the project nav on top */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dlg = $('#pres'), bar = $('.pres__prog', dlg), lb = $('.pzlb', dlg), lbImg = $('img', lb);

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.rv', dlg).forEach(el => io.observe(el));

  // reading progress
  const prog = () => { const m = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--pg', m > 0 ? (scrollY / m).toFixed(4) : 0); };
  addEventListener('scroll', prog, { passive: true }); prog();

  // god cards flip, images open large
  dlg.addEventListener('click', e => {
    const gc = e.target.closest('.gc'); if (gc) { gc.classList.toggle('flip'); return; }
    const f = e.target.closest('.pf[data-z], .mod__im');
    if (f) {
      const im = $('img', f); lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
      lb.classList.toggle('tall', im.naturalHeight / im.naturalWidth > 1.3); lb.hidden = false; lb.scrollTop = 0;
      document.documentElement.style.overflow = 'hidden'; return;
    }
    if (e.target.closest('.pzlb')) { lb.hidden = true; document.documentElement.style.overflow = ''; }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) { lb.hidden = true; document.documentElement.style.overflow = ''; } });

  // films play only while on screen
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }), { threshold: 0.25 });
  $$('video', dlg).forEach(v => vio.observe(v));
  $$('.cmp', dlg).forEach(c => { const inp = $('input', c); inp.addEventListener('input', () => c.style.setProperty('--p', inp.value + '%')); });

  // project tags under the cursor
  const tip = $('#tip'), tk = $('.tip__k', tip), tt = $('.tip__t', tip), ts = $('.tip__s', tip);
  $$('.dash [data-tip]').forEach(a => {
    a.addEventListener('mouseenter', () => { tk.textContent = a.dataset.tipK || ''; tt.textContent = a.dataset.tip; ts.textContent = a.dataset.tipS || ''; tip.classList.toggle('tip--l', a.getBoundingClientRect().right < innerWidth / 2); tip.classList.add('on'); });
    a.addEventListener('mouseleave', () => tip.classList.remove('on'));
    a.addEventListener('mousemove', e => { const h = tip.offsetWidth / 2 + 12; tip.style.left = Math.min(Math.max(e.clientX, h), innerWidth - h) + 'px'; tip.style.top = e.clientY + 'px'; });
  });

  // smooth wheel glide, like the rest of the site
  let glide = y => scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    let target = scrollY, mid = scrollY, pos = scrollY, raf = 0, last = 0; const TAU = 200;
    const tick = t => { const dt = Math.min(64, t - (last || t)); last = t; const k = 1 - Math.exp(-dt / TAU); mid += (target - mid) * k; pos += (mid - pos) * k;
      if (Math.abs(target - pos) < .3 && Math.abs(target - mid) < .3) pos = mid = target; scrollTo(0, pos); raf = pos !== target ? requestAnimationFrame(tick) : 0; };
    addEventListener('wheel', e => { if (e.ctrlKey || !lb.hidden || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault();
      if (!raf) { pos = mid = target = scrollY; last = 0; }
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      target = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, target + dy)); if (!raf) raf = requestAnimationFrame(tick); }, { passive: false });
    ['keydown', 'mousedown', 'touchstart'].forEach(ev => addEventListener(ev, () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } }, { passive: true }));
    glide = y => { if (!raf) { pos = mid = scrollY; last = 0; } target = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, y)); if (!raf) raf = requestAnimationFrame(tick); };
  }
  const top = $('#toTop'); if (top) top.addEventListener('click', e => { e.preventDefault(); glide(0); });

  // Back goes where the visitor came from
  try { if (sessionStorage.getItem('from') === 'all') { const b = $('#backBtn'); if (b) b.href = 'projects.html'; } } catch (e) {}
})();
