/* Logos, Type and Marks: a wall of logos; each opens its story in a popup tab with arrows to the next */
(() => {
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer: fine)').matches;
  const setVw = () => root.style.setProperty('--vw', root.clientWidth + 'px'); setVw(); addEventListener('resize', setVw);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .05 });
  $$('.rv').forEach(el => io.observe(el));

  // project tags under the cursor
  const tip = $('#tip'), tk = $('.tip__k', tip), tt = $('.tip__t', tip), ts = $('.tip__s', tip);
  $$('.dash [data-tip]').forEach(a => {
    a.addEventListener('mouseenter', () => { tk.textContent = a.dataset.tipK || ''; tt.textContent = a.dataset.tip; ts.textContent = a.dataset.tipS || ''; tip.classList.toggle('tip--l', a.getBoundingClientRect().right < innerWidth / 2); tip.classList.add('on'); });
    a.addEventListener('mouseleave', () => tip.classList.remove('on'));
    a.addEventListener('mousemove', e => { const h = tip.offsetWidth / 2 + 12; tip.style.left = clamp(e.clientX, h, innerWidth - h) + 'px'; tip.style.top = e.clientY + 'px'; });
  });

  // the nav TV shows the logo that is open, or the one under the cursor
  const marks = $$('.tvl img'); let shown = 'faque';
  const showMark = k => { if (k === shown) return; shown = k; marks.forEach(m => m.classList.toggle('on', m.dataset.k === k)); };

  // popup tab
  const pop = $('#pop'), panel = $('.pop__panel', pop), sc = $('#popSc'), arts = $$('.pz', pop), keys = arts.map(a => a.dataset.k);
  const lb = $('#lb'), lbi = $('img', lb);
  let cur = null, pushed = false, closing = 0;
  const show = k => { arts.forEach(a => { a.hidden = a.dataset.k !== k; }); cur = k; if (raf) { cancelAnimationFrame(raf); raf = 0; } sc.scrollTop = 0; tgt = mid = pos = 0; showMark(k); };
  const open = (k, from) => {
    if (!keys.includes(k)) return;
    clearTimeout(closing);
    if (!pop.open) pop.showModal();
    const pr = panel.getBoundingClientRect();
    if (from) { const r = from.getBoundingClientRect(); panel.style.setProperty('--ox', `${r.left + r.width / 2 - pr.left}px`); panel.style.setProperty('--oy', `${r.top + r.height / 2 - pr.top}px`); }
    show(k); root.classList.add('pop-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => pop.classList.add('on')));
    if (location.hash !== '#' + k) { history.pushState({ lf: k }, '', '#' + k); pushed = true; }
  };
  const finish = () => { pop.classList.remove('on'); lb.hidden = true; closing = setTimeout(() => { pop.close(); cur = null; root.classList.remove('pop-lock'); showMark('faque'); }, reduce ? 0 : 450); };
  const close = () => { if (!cur) return; if (pushed && history.state && history.state.lf) { pushed = false; history.back(); } else { history.replaceState(null, '', location.pathname + location.search); finish(); } };
  const step = d => {
    const k = keys[(keys.indexOf(cur) + d + keys.length) % keys.length];
    sc.classList.add('swap'); sc.style.opacity = 0;
    setTimeout(() => { show(k); history.replaceState({ lf: k }, '', '#' + k); sc.style.opacity = 1; }, reduce ? 0 : 230);
  };
  addEventListener('popstate', () => { const k = location.hash.slice(1); if (keys.includes(k)) { if (k !== cur) open(k); } else if (cur) { pushed = false; finish(); } });
  $$('.lg').forEach(b => {
    b.addEventListener('click', () => open(b.dataset.open, b));
    b.addEventListener('mouseenter', () => { if (!cur) showMark(b.dataset.open); root.style.setProperty('--wall', `color-mix(in srgb, ${b.style.getPropertyValue('--c')} 32%, #140c07)`); });
    b.addEventListener('focus', () => { if (!cur) showMark(b.dataset.open); });
  });
  $('.lgs').addEventListener('mouseleave', () => { if (!cur) showMark('faque'); root.style.removeProperty('--wall'); });
  pop.addEventListener('click', e => {
    if (!lb.hidden) { lb.hidden = true; return; }
    if (e.target === pop || e.target.closest('[data-close]')) { close(); return; }
    const s = e.target.closest('[data-step]'); if (s) { step(+s.dataset.step); return; }
    const g = e.target.closest('[data-go]'); if (g) { step(keys.indexOf(g.dataset.go) - keys.indexOf(cur)); return; }
    const im = e.target.closest('[data-zoom]'); if (im) { lbi.src = im.currentSrc || im.src; lbi.alt = im.alt; lb.hidden = false; }
  });
  pop.addEventListener('cancel', e => { e.preventDefault(); if (!lb.hidden) lb.hidden = true; else close(); });
  addEventListener('keydown', e => { if (!cur || !lb.hidden) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });

  // smooth wheel glide inside the tab
  let tgt = 0, mid = 0, pos = 0, raf = 0, last = 0;
  if (!reduce && fine) {
    const TAU = 200;
    const tick = t => { const dt = Math.min(64, t - (last || t)); last = t; const k = 1 - Math.exp(-dt / TAU); mid += (tgt - mid) * k; pos += (mid - pos) * k;
      if (Math.abs(tgt - pos) < .3 && Math.abs(tgt - mid) < .3) pos = mid = tgt; sc.scrollTop = pos; raf = pos !== tgt ? requestAnimationFrame(tick) : 0; };
    sc.addEventListener('wheel', e => { if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault();
      if (!raf) { pos = mid = tgt = sc.scrollTop; last = 0; }
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      tgt = clamp(tgt + dy, 0, sc.scrollHeight - sc.clientHeight); if (!raf) raf = requestAnimationFrame(tick); }, { passive: false });
    ['keydown', 'mousedown', 'touchstart'].forEach(ev => sc.addEventListener(ev, () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } }, { passive: true }));
  }

  // smooth wheel glide on the wall of logos, the same feel as the other pages
  let pageGlide = y => scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  if (!reduce && fine) {
    let t2 = scrollY, m2 = scrollY, p2 = scrollY, r2 = 0, l2 = 0; const TAU = 200;
    const maxY = () => root.scrollHeight - innerHeight;
    const tick2 = t => { const dt = Math.min(64, t - (l2 || t)); l2 = t; const k = 1 - Math.exp(-dt / TAU); m2 += (t2 - m2) * k; p2 += (m2 - p2) * k;
      if (Math.abs(t2 - p2) < .3 && Math.abs(t2 - m2) < .3) p2 = m2 = t2; scrollTo(0, p2); r2 = p2 !== t2 ? requestAnimationFrame(tick2) : 0; };
    addEventListener('wheel', e => { if (cur || pop.open || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault();
      if (!r2) { p2 = m2 = t2 = scrollY; l2 = 0; }
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      t2 = clamp(t2 + dy, 0, maxY()); if (!r2) r2 = requestAnimationFrame(tick2); }, { passive: false });
    ['keydown', 'mousedown', 'touchstart'].forEach(ev => addEventListener(ev, () => { if (r2) { cancelAnimationFrame(r2); r2 = 0; } }, { passive: true }));
    pageGlide = y => { if (!r2) { p2 = m2 = scrollY; l2 = 0; } t2 = clamp(y, 0, maxY()); if (!r2) r2 = requestAnimationFrame(tick2); };
  }
  $('#toTop').addEventListener('click', e => { e.preventDefault(); pageGlide(0); });

  // a project on Behance opens in a new tab; this tab moves on to All Projects
  $$('.dash a[target="_blank"]').forEach(a => a.addEventListener('click', () => setTimeout(() => { try { sessionStorage.setItem('from', 'all'); } catch (e) {} location.href = 'projects.html'; }, 200)));
  try { if (sessionStorage.getItem('from') === 'all') { const b = $('#backBtn'); if (b) b.href = 'projects.html'; } } catch (e) {}

  // a shared link like logofolio.html#spirit opens straight into it
  const k0 = location.hash.slice(1); if (keys.includes(k0)) { history.replaceState({ lf: k0 }, '', '#' + k0); open(k0); }
})();
