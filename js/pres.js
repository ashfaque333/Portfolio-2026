/* Studio pop-up presentations: open from the object you click, scroll inside, close with the button, Esc or Back. */
(() => {
  const dlg = document.getElementById('pres');
  if (!dlg) return;
  const sc = dlg.querySelector('.pres__sc');
  const panel = dlg.querySelector('.pres__panel');
  const bar = dlg.querySelector('.pres__prog');
  const lb = dlg.querySelector('.pzlb');
  const lbImg = lb.querySelector('img');
  const arts = [...dlg.querySelectorAll('.pz')];
  const SLUG = { coc: 'coconut', org: 'organiser', kh: 'khenti' };
  const KEY = Object.fromEntries(Object.entries(SLUG).map(([k, v]) => [v, k]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = null, pushed = false, closing = 0;
  let target = 0, mid = 0, pos = 0, raf = 0, last = 0;

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { root: sc, rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  const show = key => {
    arts.forEach(a => {
      const on = a.dataset.p === key;
      a.hidden = !on;
      a.classList.remove('go');
      a.querySelectorAll('.rv.in').forEach(el => el.classList.remove('in'));
      a.querySelectorAll('.gc.flip').forEach(el => el.classList.remove('flip'));
    });
    const a = arts.find(x => x.dataset.p === key);
    cur = key;
    toTop();
    a.querySelectorAll('.rv').forEach(el => io.observe(el));
    setTimeout(() => a.classList.add('go'), reduce ? 0 : 320);
  };

  const open = (key, from) => {
    if (!SLUG[key]) return;
    clearTimeout(closing);
    if (!dlg.open) dlg.showModal();
    // grow the tab out of the object that was clicked
    const pr = panel.getBoundingClientRect();
    if (from) {
      const r = from.getBoundingClientRect();
      panel.style.setProperty('--ox', `${r.left + r.width / 2 - pr.left}px`);
      panel.style.setProperty('--oy', `${r.top + r.height / 2 - pr.top}px`);
    } else { panel.style.setProperty('--ox', '50%'); panel.style.setProperty('--oy', '50%'); }
    show(key);
    document.documentElement.classList.add('pres-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('on')));
    const h = '#' + SLUG[key];
    if (location.hash !== h) { history.pushState({ pres: key }, '', h); pushed = true; }
    dlg.querySelector('.pres__x').focus({ preventScroll: true });
  };

  const finish = () => {
    dlg.classList.remove('on');
    closing = setTimeout(() => {
      dlg.close(); cur = null;
      document.documentElement.classList.remove('pres-lock');
      lb.hidden = true;
      dlg.querySelectorAll('.pz video').forEach(v => v.pause());
      arts.forEach(a => { a.hidden = true; a.classList.remove('go'); });
      toTop();
    }, reduce ? 0 : 600);
  };
  const close = () => {
    if (!cur) return;
    if (pushed && history.state && history.state.pres) { pushed = false; history.back(); }   // popstate finishes it
    else { if (SLUG[cur] && location.hash === '#' + SLUG[cur]) history.replaceState(null, '', location.pathname + location.search); finish(); }
  };
  addEventListener('popstate', () => {
    const k = KEY[location.hash.slice(1)];
    if (k && k !== cur) open(k); else if (!k && cur) { pushed = false; finish(); }
  });

  document.querySelectorAll('[data-pres]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); open(b.dataset.pres, b); }));
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-close]')) { close(); return; }
    const go = e.target.closest('[data-go]');
    if (go) {
      sc.classList.add('swap'); sc.style.opacity = 0;
      setTimeout(() => {
        show(go.dataset.go);
        history.replaceState({ pres: cur }, '', '#' + SLUG[cur]);
        sc.style.opacity = 1;
      }, reduce ? 0 : 300);
      return;
    }
    const gc = e.target.closest('.gc'); if (gc) { gc.classList.toggle('flip'); return; }
    const f = e.target.closest('.pf[data-z], .mod__im');
    if (f) {
      const im = f.querySelector('img');
      lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
      lb.classList.toggle('tall', im.naturalHeight / im.naturalWidth > 1.3 && f.classList.contains('rb'));
      lb.hidden = false; lb.scrollTop = 0;
      return;
    }
    if (e.target.closest('.pzlb')) lb.hidden = true;
  });
  dlg.addEventListener('cancel', e => { e.preventDefault(); if (!lb.hidden) lb.hidden = true; else close(); });

  // stop motion and other films: play only while on screen
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && dlg.open) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { root: sc, threshold: 0.25 });
  dlg.querySelectorAll('.pz video').forEach(v => vio.observe(v));

  // apart / together slider
  dlg.querySelectorAll('.cmp').forEach(c => {
    const inp = c.querySelector('input');
    inp.addEventListener('input', () => c.style.setProperty('--p', inp.value + '%'));
  });

  // always start from the top: also stops any wheel glide still running
  function toTop() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    sc.scrollTop = 0; target = mid = pos = 0; onScroll();
  }

  // progress
  
  function onScroll() {
    const m = sc.scrollHeight - sc.clientHeight;
    bar.style.setProperty('--pg', m > 0 ? (sc.scrollTop / m).toFixed(4) : 0);
  }
  sc.addEventListener('scroll', onScroll, { passive: true });

  // wheel glide, the same feel as the rest of the site
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    const TAU = 200;
    const tick = t => {
      const dt = Math.min(64, t - (last || t)); last = t;
      const k = 1 - Math.exp(-dt / TAU);
      mid += (target - mid) * k; pos += (mid - pos) * k;
      if (Math.abs(target - pos) < .3 && Math.abs(target - mid) < .3) pos = mid = target;
      sc.scrollTop = pos;
      raf = pos !== target ? requestAnimationFrame(tick) : 0;
    };
    sc.addEventListener('wheel', e => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!raf) { pos = mid = target = sc.scrollTop; last = 0; }
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      target = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, target + dy));
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: false });
    ['keydown', 'mousedown', 'touchstart'].forEach(ev => sc.addEventListener(ev, () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } }, { passive: true }));
  }

  // a shared link like studio.html#khenti opens straight into it
  const k0 = KEY[location.hash.slice(1)];
  if (k0) { history.replaceState({ pres: k0 }, '', location.hash); open(k0); }
})();
