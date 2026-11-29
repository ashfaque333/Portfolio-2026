/* Ishanya 26 project page. Dashboard nav, hero film, reveals, counters, bottom section nav, smooth wheel glide, the film loads on click, lightbox. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const navH = () => $('#dash').offsetHeight;

  const setVw = () => root.style.setProperty('--vw', root.clientWidth + 'px');
  setVw(); addEventListener('resize', setVw);

  /* reveals */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  const groups = new Map();
  $$('.rv').forEach(el => { const p = el.parentElement, i = groups.get(p) || 0; groups.set(p, i + 1); el.style.setProperty('--d', Math.min(i, 6) * 0.07 + 's'); io.observe(el); });

  /* counters: the numbers are Mikrobe digit images, swapped as they count up */
  const DIG = 'assets/projects/ishanya/t/';
  const setNum = (el, v) => {
    const txt = String(v) + (el.dataset.suf || ''), imgs = [...el.children];
    while (imgs.length < txt.length) { const i = document.createElement('img'); i.alt = ''; el.appendChild(i); imgs.push(i); }
    imgs.forEach((im, k) => { if (k >= txt.length) { im.remove(); return; } const c = txt[k] === '+' ? 'plus' : txt[k]; const src = DIG + c + '-ink.webp'; if (!im.src.endsWith(src)) im.src = src; });
  };
  const io3 = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io3.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count);
    if (reduce) return;
    const t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1400), k = 1 - Math.pow(1 - p, 3); setNum(el, Math.round(to * k)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => { io3.observe(el); if (!reduce) setNum(el, 0); });
  '0123456789'.split('').concat('plus', 'K').forEach(c => { const i = new Image(); i.src = DIG + c + '-ink.webp'; });

  /* THE END fills with colour as it scrolls up the screen */
  const theEnd = $('.theend');
  const paintEnd = () => { if (!theEnd) return; const r = theEnd.getBoundingClientRect(), h = innerHeight; theEnd.style.setProperty('--f', reduce ? 1 : (() => { const a = h * 0.95 - r.top, left = Math.max(0, document.documentElement.scrollHeight - h - scrollY); return a <= 0 ? 0 : Math.min(1, Math.max(a / (a + left), a / (h * 0.45))); })().toFixed(3)); };
  addEventListener('scroll', paintEnd, { passive: true }); addEventListener('resize', paintEnd); paintEnd();

  /* project tags under the cursor */
  const tip = $('#tip'), tipK = $('.tip__k', tip), tipT = $('.tip__t', tip), tipS = $('.tip__s', tip);
  $$('.dash [data-tip]').forEach(a => {
    a.addEventListener('mouseenter', () => { tipK.textContent = a.dataset.tipK || ''; tipT.textContent = a.dataset.tip; tipS.textContent = a.dataset.tipS || ''; tip.classList.toggle('tip--l', a.getBoundingClientRect().right < innerWidth / 2); tip.classList.add('on'); });
    a.addEventListener('mouseleave', () => tip.classList.remove('on'));
    a.addEventListener('mousemove', e => { const h = tip.offsetWidth / 2 + 12; tip.style.left = Math.min(Math.max(e.clientX, h), innerWidth - h) + 'px'; tip.style.top = e.clientY + 'px'; });
  });

  /* hero film plays only while on screen */
  const hv = $('.hero__v');
  if (hv) {
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { if (!hv.src) { hv.src = hv.dataset.src; } if (!reduce) hv.play().catch(() => {}); } else hv.pause();
    }), { threshold: 0.1 }).observe(hv);
  }

  /* the theme film loads YouTube only when asked (and says so if there is no connection) */
  $$('.yt').forEach(y => y.querySelector('button').addEventListener('click', () => {
    if (!navigator.onLine) { y.classList.add('off'); return; }
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${y.dataset.id}?autoplay=1&rel=0`;
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'; f.allowFullscreen = true; f.title = 'The Seek';
    y.appendChild(f);
  }));

  /* bottom section nav */
  const snav = $('#snav'), sTrack = $('#snavTrack');
  const secs = []; const seen = new Set();
  $$('[data-nav]').forEach(el => { const n = el.dataset.nav; if (seen.has(n)) return; seen.add(n); secs.push({ n, el }); });
  let cur = -1, glide;
  const jumpTo = i => { i = clamp(i, 0, secs.length - 1); glide(i === 0 ? 0 : secs[i].el.getBoundingClientRect().top + scrollY - navH() - 30); };
  secs.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.n; b.addEventListener('click', () => jumpTo(i)); sTrack.appendChild(b); s.b = b; });
  $('.snav__ar--l').addEventListener('click', () => jumpTo(cur - 1));
  $('.snav__ar--r').addEventListener('click', () => jumpTo(cur + 1));
  const setCur = i => {
    if (i === cur) return; cur = i;
    secs.forEach((s, k) => { const d = Math.abs(k - i); s.b.classList.toggle('is-on', d === 0); s.b.style.setProperty('--o', [1, .5, .22, .07][Math.min(d, 3)]); s.b.style.setProperty('--s', [1.14, .94, .88, .84][Math.min(d, 3)]); s.b.tabIndex = d <= 2 ? 0 : -1; });
    const b = secs[i].b; sTrack.style.transform = `translateX(${-(b.offsetLeft + b.offsetWidth / 2)}px)`;
  };
  const updateSnav = () => {
    const max = root.scrollHeight - innerHeight;
    snav.style.setProperty('--sp', max > 0 ? (scrollY / max).toFixed(4) : 0);
    snav.classList.toggle('on', scrollY > innerHeight * 0.4);
    const line = navH() + (innerHeight - navH()) * 0.35;
    let i = 0; secs.forEach((s, k) => { if (s.el.getBoundingClientRect().top <= line) i = k; });
    setCur(i);
  };
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; updateSnav(); }); } }, { passive: true });
  addEventListener('resize', () => { cur = -1; updateSnav(); });
  addEventListener('load', () => { cur = -1; updateSnav(); });

  /* smooth wheel glide, like the rest of the site */
  const lb = $('#lb'), lbImg = $('img', lb);
  glide = y => scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  if (!reduce && fine) {
    const TAU = 200; let target = scrollY, mid = scrollY, pos = scrollY, raf = 0, last = 0;
    const maxY = () => root.scrollHeight - innerHeight;
    const halt = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
    const tick = t => {
      const dt = Math.min(64, t - (last || t)); last = t; const k = 1 - Math.exp(-dt / TAU);
      mid += (target - mid) * k; pos += (mid - pos) * k;
      if (Math.abs(target - pos) < 0.3 && Math.abs(target - mid) < 0.3) pos = mid = target;
      scrollTo(0, pos); raf = pos !== target ? requestAnimationFrame(tick) : 0;
    };
    addEventListener('wheel', e => {
      if (e.defaultPrevented || e.ctrlKey || !lb.hidden || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!raf) { pos = mid = target = scrollY; last = 0; }
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      target = clamp(target + dy, 0, maxY()); if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: false });
    ['keydown', 'mousedown', 'touchstart'].forEach(ev => addEventListener(ev, halt, { passive: true }));
    glide = y => { if (!raf) { pos = mid = scrollY; last = 0; } target = clamp(y, 0, maxY()); if (!raf) raf = requestAnimationFrame(tick); };
  }
  $('#toTop')?.addEventListener('click', e => { e.preventDefault(); glide(0); });

  /* lightbox */
  const close = () => { lb.hidden = true; lbImg.removeAttribute('src'); };
  document.addEventListener('click', e => {
    const img = e.target.closest('[data-zoom]');
    if (img && lb.hidden) { lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lb.hidden = false; return; }
    if (!lb.hidden && (e.target === lb || e.target.closest('.lb__x') || e.target === lbImg)) close();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });


  /* date reveal film: plays with sound when scrolled to (muted if the browser blocks sound), pauses when scrolled away */
  const dv = $('.drv');
  if (dv && 'IntersectionObserver' in window) {
    const snd = $('.drv__snd');
    let userPaused = false, auto = false;
    dv.addEventListener('pause', () => { if (!auto) userPaused = true; });
    dv.addEventListener('play', () => { userPaused = false; });
    const go = () => { dv.muted = false; dv.play().then(() => { snd.hidden = true; }).catch(() => { dv.muted = true; dv.play().catch(() => {}); snd.hidden = false; }); };
    snd.addEventListener('click', () => { dv.muted = false; snd.hidden = true; dv.play().catch(() => {}); });
    dv.addEventListener('volumechange', () => { if (!dv.muted) snd.hidden = true; });
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { if (!userPaused && dv.paused) go(); }
      else if (!dv.paused) { auto = true; dv.muted = true; dv.pause(); setTimeout(() => { auto = false; }, 0); snd.hidden = true; }
    }), { threshold: .6 }).observe(dv);
  }

  /* back goes to the projects page if that is where we came from */
  try { if (sessionStorage.getItem('from') === 'all') { const b = $('#backBtn'); if (b) b.href = 'projects.html'; } } catch (e) {}
})();
