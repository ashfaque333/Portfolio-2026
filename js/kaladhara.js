/* Kala Dhara project page. Dashboard nav, hero film with sound, bottom section nav, smooth wheel glide,
   pinned horizontal rows, scroll stepped senses, identity colouring, location zoom map, reveals, lightbox. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const navH = () => $('#dash').offsetHeight;

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  const groups = new Map();
  $$('.rv').forEach(el => { const p = el.parentElement, i = groups.get(p) || 0; groups.set(p, i + 1); el.style.setProperty('--d', Math.min(i, 6) * 0.07 + 's'); io.observe(el); });

  /* ---------- counters ---------- */
  const io3 = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io3.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suf || '';
    if (reduce) return;
    const t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1400), k = 1 - Math.pow(1 - p, 3); el.textContent = (to * k).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => io3.observe(el));

  /* ---------- the nav is drawn on a 1440 grid like the home page; --vw is the width without the scrollbar ---------- */
  const setVw = () => document.documentElement.style.setProperty('--vw', document.documentElement.clientWidth + 'px');
  setVw(); addEventListener('resize', setVw);

  /* ---------- dashboard: back + project tooltips ---------- */
  const tip = $('#tip'), tipK = $('.tip__k', tip), tipT = $('.tip__t', tip), tipS = $('.tip__s', tip);
  $$('.dash [data-tip]').forEach(a => {
    a.addEventListener('mouseenter', () => { tipK.textContent = a.dataset.tipK || ''; tipT.textContent = a.dataset.tip; tipS.textContent = a.dataset.tipS || ''; tip.classList.toggle('tip--l', a.getBoundingClientRect().right < innerWidth / 2); tip.classList.add('on'); });
    a.addEventListener('mouseleave', () => tip.classList.remove('on'));
    a.addEventListener('mousemove', e => {
      const h = tip.offsetWidth / 2 + 12, x = Math.min(Math.max(e.clientX, h), innerWidth - h);   /* centred under the cursor, kept on screen */
      tip.style.left = x + 'px'; tip.style.top = e.clientY + 'px';
    });
  });

  /* ---------- hero film: loops with sound at 60%; the volume follows how much of the film is on screen ---------- */
  const film = $('#heroFilm'), snd = $('#snd'), MAXV = 0.6;
  let userMuted = false, vol = 0, raf = 0;
  film.loop = true;
  // iPhones ignore .volume, so there the film simply mutes once it is mostly off screen
  const canVol = (() => { try { film.volume = 0.5; const ok = Math.abs(film.volume - 0.5) < 0.01; film.volume = 0; return ok; } catch (e) { return false; } })();
  const setBtn = () => { const on = !userMuted && !film.muted; snd.dataset.state = on ? 'on' : 'muted'; snd.setAttribute('aria-label', on ? 'Mute' : 'Unmute'); };
  const filmSeen = () => { const r = film.getBoundingClientRect(), top = Math.max(r.top, navH()), bot = Math.min(r.bottom, innerHeight); return clamp((bot - top) / Math.max(1, r.height), 0, 1); };
  const target = () => userMuted ? 0 : MAXV * Math.pow(filmSeen(), 1.4);
  const tick = () => {
    const t = target(); vol += (t - vol) * 0.12; if (Math.abs(t - vol) < 0.004) vol = t;
    if (canVol) film.volume = clamp(vol, 0, 1);
    else if (!userMuted && film.dataset.blocked !== '1') film.muted = filmSeen() < 0.25;
    raf = vol !== t ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
  const start = () => {
    film.muted = false; vol = 0; if (canVol) film.volume = 0;
    const p = film.play();
    if (p && p.catch) p.catch(() => { film.dataset.blocked = '1'; film.muted = true; film.play().catch(() => {}); setBtn(); });
    kick(); setBtn();
  };
  // browsers that block sound until the visitor interacts: the first click, tap or key turns it on
  const wake = () => { if (film.dataset.blocked === '1') { film.dataset.blocked = ''; if (!userMuted) { film.muted = false; kick(); setBtn(); } } };
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, wake, { once: true, passive: true }));
  snd.addEventListener('click', e => {
    e.stopPropagation(); film.dataset.blocked = '';
    userMuted = !(userMuted || film.muted) ? true : false;
    film.muted = userMuted; if (film.paused) film.play().catch(() => {}); kick(); setBtn();
  });
  // keep playing while any of it is visible (so it can fade), pause once it is fully out of view
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { if (film.paused) film.play().catch(() => {}); kick(); } else film.pause(); }), { threshold: 0 }).observe(film);
  start();

  /* ---------- other videos play only while on screen ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
  }), { threshold: 0.35 });
  $$('video[data-autoplay]').forEach(v => vio.observe(v));

  /* ---------- pinned horizontal rows (ideas film roll, nine rasas) ---------- */
  const rows = $$('.hz').map(hz => ({ hz, track: $('.hz__track', hz), pin: $('.hz__pin', hz), dist: 0, dots: $$('.hz__dots i', hz), panels: $$('.panel:not(.panel--intro):not(.panel--map):not(.panel--end)', hz) }));
  const wide = () => innerWidth > 760 && innerHeight > 520 && !reduce;
  // rows move with vertical scrolling on every screen size (phones too), so nobody has to guess that they swipe
  const measureRows = () => rows.forEach(r => {
    const on = !reduce; r.on = on; r.hz.classList.toggle('hz--native', !on);
    if (!on) { r.hz.style.height = ''; r.track.style.transform = ''; return; }
    r.dist = Math.max(0, r.track.scrollWidth - innerWidth);
    r.hz.style.height = (r.pin.offsetHeight + r.dist) + 'px';
  });
  const updateRows = () => rows.forEach(r => {
    if (!r.on) return;
    // measured live from the row's own position, so it only starts moving once the row is pinned
    const p = clamp((navH() - r.hz.getBoundingClientRect().top) / (r.dist || 1), 0, 1);
    r.track.style.transform = `translate3d(${(-p * r.dist).toFixed(1)}px,0,0)`;
    if (r.dots.length) {
      let best = -1, bd = 1e9;
      r.panels.forEach((el, i) => { const b = el.getBoundingClientRect(); const d = Math.abs(b.left + b.width / 2 - innerWidth / 2); if (d < bd) { bd = d; best = i; } });
      r.dots.forEach((d, i) => d.classList.toggle('is-on', i === best && bd < innerWidth * 0.4));
    }
  });

  // a sideways trackpad gesture or a sideways swipe over a pinned row moves it as well (by scrolling the page)
  const rowAt = y => rows.find(r => { if (!r.on) return false; const b = r.hz.getBoundingClientRect(); return b.top <= navH() + 2 && b.bottom >= innerHeight - 2 && y >= b.top; });
  addEventListener('wheel', e => {
    if (root.classList.contains('ths-lock') || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !rowAt(e.clientY)) return;
    e.preventDefault(); scrollBy(0, e.deltaX * (e.deltaMode === 1 ? 32 : 1));
  }, { passive: false });
  let tx = 0, ty = 0, tRow = null, tAxis = '';
  addEventListener('touchstart', e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; tRow = rowAt(t.clientY); tAxis = ''; }, { passive: true });
  addEventListener('touchmove', e => {
    if (!tRow) return;
    const t = e.touches[0], dx = t.clientX - tx, dy = t.clientY - ty;
    if (!tAxis && Math.abs(dx) + Math.abs(dy) > 8) tAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (tAxis !== 'x') return;
    e.preventDefault(); scrollBy(0, -dx * 1.2); tx = t.clientX; ty = t.clientY;
  }, { passive: false });

  /* ---------- senses, stepped by scroll ---------- */
  const ss = $('#sstep'), sTabs = $$('.senses__tabs button'), sPanes = $$('.sense'), sBar = $('.sstep__bar');
  let sIdx = 0, ssOn = true;
  const pickSense = i => {
    if (i === sIdx) return; sIdx = i;
    sTabs.forEach((b, k) => b.setAttribute('aria-selected', k === i));
    sPanes.forEach((p, k) => p.classList.toggle('is-on', k === i));
  };
  const measureSenses = () => { ssOn = wide(); ss.classList.toggle('sstep--native', !ssOn); };
  const updateSenses = () => {
    if (!ssOn) return;
    const r = ss.getBoundingClientRect(), pinH = $('.sstep__pin', ss).offsetHeight;
    const p = clamp((navH() - r.top) / (r.height - pinH), 0, 0.9999);
    sBar.style.setProperty('--p', ((p * sPanes.length) % 1 + Math.floor(p * sPanes.length)) / sPanes.length);
    pickSense(Math.floor(p * sPanes.length));
  };
  sTabs.forEach((b, i) => b.addEventListener('click', () => {
    if (!ssOn) { sIdx = -1; pickSense(i); return; }
    const r = ss.getBoundingClientRect(), pinH = $('.sstep__pin', ss).offsetHeight;
    const y = scrollY + r.top - navH() + (i + 0.5) / sPanes.length * (r.height - pinH);
    glide(y);
  }));

  /* ---------- identity: ka turns red, then dha yellow, then the mark appears ---------- */
  const eq = $('#eq');
  const updateEq = () => {
    const r = eq.getBoundingClientRect(), c = (r.top + r.height / 2) / innerHeight;
    eq.classList.toggle('s1', c < 0.78); eq.classList.toggle('s2', c < 0.62); eq.classList.toggle('s3', c < 0.48);
  };

  /* ---------- bottom section nav ---------- */
  const snav = $('#snav'), sTrack = $('#snavTrack');
  const secs = []; const seen = new Set();
  $$('[data-nav]').forEach(el => { const n = el.dataset.nav; if (seen.has(n)) return; seen.add(n); secs.push({ n, el }); });
  secs.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.n; b.addEventListener('click', () => jumpTo(i)); sTrack.appendChild(b); s.b = b; });
  let cur = -1;
  const jumpTo = i => { i = clamp(i, 0, secs.length - 1); const el = secs[i].el; glide(i === 0 ? 0 : el.getBoundingClientRect().top + scrollY - navH() + 1); };
  $('.snav__ar--l').addEventListener('click', () => jumpTo(cur - 1));
  $('.snav__ar--r').addEventListener('click', () => jumpTo(cur + 1));
  const setCur = i => {
    if (i === cur) return; cur = i;
    secs.forEach((s, k) => {
      const d = Math.abs(k - i);
      s.b.classList.toggle('is-on', d === 0);
      s.b.style.setProperty('--o', [1, .5, .22, .07][Math.min(d, 3)]);
      s.b.style.setProperty('--s', [1.14, .94, .88, .84][Math.min(d, 3)]);
      s.b.tabIndex = d <= 2 ? 0 : -1;
    });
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

  /* ---------- scroll loop ---------- */
  let ticking = false;
  const frame = () => { ticking = false; updateRows(); updateSenses(); updateEq(); updateSnav(); };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  const measure = () => { measureRows(); measureSenses(); cur = -1; frame(); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  measure();
  $$('.hz img').forEach(im => im.complete || im.addEventListener('load', measure, { once: true }));

  /* ---------- smooth wheel glide (same feel as the rest of the site) ---------- */
  let glide = y => scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  if (!reduce && fine) {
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
      if (e.defaultPrevented || e.ctrlKey || !$('#lb').hidden || root.classList.contains('ths-lock')) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!raf) { pos = mid = target = scrollY; last = 0; }
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      target = clamp(target + dy, 0, maxY());
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: false });
    ['keydown', 'mousedown', 'touchstart'].forEach(ev => addEventListener(ev, halt, { passive: true }));
    glide = y => { if (!raf) { pos = mid = scrollY; last = 0; } target = clamp(y, 0, maxY()); if (!raf) raf = requestAnimationFrame(tick); };
  }

  $('#toTop')?.addEventListener('click', e => { e.preventDefault(); glide(0); });


  /* ---------- wayfinding: the signs take turns on the board ---------- */
  const way = $('#way');
  if (way) {
    const img = $('.way__img', way), nm = $('.way__name', way), no = $('.way__no b', way), bs = $$('.way__strip button', way);
    let wi = 0, timer = 0, kick1 = 0, seenWay = false, held = false;
    const show = i => {
      wi = (i + bs.length) % bs.length; const b = bs[wi];
      bs.forEach((x, k) => x.classList.toggle('on', k === wi));
      img.classList.add('swap');
      setTimeout(() => { img.src = $('img', b).src; img.alt = b.dataset.name + ' sign'; nm.textContent = b.dataset.name; no.textContent = String(wi + 1).padStart(2, '0'); img.classList.remove('swap'); }, 180);
    };
    const run = () => { clearInterval(timer); clearTimeout(kick1); if (seenWay && !held && !reduce) { kick1 = setTimeout(() => { show(wi + 1); timer = setInterval(() => show(wi + 1), 1200); }, 600); } };
    bs.forEach((b, i) => { b.addEventListener('click', () => { show(i); held = true; run(); setTimeout(() => { held = false; run(); }, 6000); }); });
    new IntersectionObserver(es => es.forEach(e => { if (seenWay === e.isIntersecting) return; seenWay = e.isIntersecting; run(); }), { threshold: 0.05 }).observe(way);   // starts as soon as it comes on screen
    bs[0].classList.add('on');
  }

  /* ---------- location map: India, Kerala, Kannur, Pinarayi ---------- */
  const geo = $('#geo'), gm = $('#geoMap');
  fetch('assets/projects/kaladhara/locate.svg').then(r => r.text()).then(txt => {
    gm.innerHTML = txt;
    const svg = $('svg', gm); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    const label = document.createElement('div'); label.className = 'geo__label'; gm.appendChild(label);
    const pin = document.createElement('div'); pin.className = 'geo__pin'; pin.innerHTML = '<b>Pinarayi</b><span>The Site</span>'; gm.appendChild(pin);
    const site = $('#site', svg), sx = +site.dataset.x, sy = +site.dataset.y;
    const kannur = $('#kannur', svg), kd = $('#kdists', svg), kerala = $('#kerala path', svg); const local = $('#local', svg);
    const steps = $$('.geo__steps li', geo);
    const AR = 1.6;
    const fit = (cx, cy, w, h, pad) => { w *= pad; h *= pad; if (w / h < AR) w = h * AR; else h = w / AR; return [cx, cy, w]; };
    const V = [fit(828, -233, 292, 332, 1.08), fit(761.4, -106.1, 25.5, 45.8, 1.25), fit(755.5, -120.7, 7.6, 6.4, 1.35), fit(sx, sy - .004, .2, .2, 1)];
    const names = ['India', 'Kerala', 'Kannur', 'Pinarayi'];
    let v = V[0].slice(), raf = 0;
    const draw = () => {
      const [cx, cy, w] = v, h = w / AR; svg.setAttribute('viewBox', `${cx - w / 2} ${cy - h / 2} ${w} ${h}`);
      // pin position in % of the box
      pin.style.left = ((sx - (cx - w / 2)) / w * 100) + '%'; pin.style.top = ((sy - .016 - (cy - h / 2)) / h * 100) + '%';   // just above the site outline
      const z = V[0][2] / w; kd.style.opacity = clamp((z - 3) / 3, 0, 1); kannur.style.opacity = clamp((z - 6) / 6, 0, 1);
      // close in, the rivers and backwaters (Kerala, but no district) read as water and the other districts as land
      if (local) local.setAttribute('opacity', clamp((1.3 - w) / 0.9, 0, 1).toFixed(3));   // the real river, streams and roads around the site (OpenStreetMap)
      const close = z > 14; kerala.style.fill = close ? '#3f7fb0' : ''; kd.style.fill = close ? '#3a332e' : 'none';
    };
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const tween = (a, b, ms) => new Promise(res => {
      const t0 = performance.now();
      const f = t => { const k = ease(clamp((t - t0) / ms, 0, 1));
        v = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.exp(Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * k)];
        draw(); if (k < 1) raf = requestAnimationFrame(f); else res(); };
      raf = requestAnimationFrame(f);
    });
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const stepTo = i => { label.textContent = names[i]; steps.forEach((s, k) => s.classList.toggle('on', k === i)); };
    // plays once the map is properly on screen, holds on the site for 3 seconds, then plays again while it stays in view
    let running = false, inView = false, again = 0;
    const play = async () => {
      if (running) return; running = true; clearTimeout(again); geo.classList.remove('done'); pin.classList.remove('on');
      v = V[0].slice(); draw(); stepTo(0); await wait(1100);
      for (let i = 1; i < 4; i++) { await tween(V[i - 1], V[i], reduce ? 1 : 1900); stepTo(i); await wait(i < 3 ? 900 : 0); }
      pin.classList.add('on'); label.textContent = ''; geo.classList.add('done'); running = false;
      if (!reduce) again = setTimeout(() => { if (inView) play(); }, 3000);
    };
    draw(); stepTo(0);
    new IntersectionObserver(es => es.forEach(e => {
      inView = e.intersectionRatio >= 0.8 || e.intersectionRect.height >= innerHeight * 0.7;   // also works when the map is taller than the screen
      if (inView && !running && !geo.classList.contains('done')) play();               // first arrival
      else if (inView && !running && geo.classList.contains('done')) { clearTimeout(again); again = setTimeout(() => { if (inView) play(); }, 3000); }   // coming back to it
    }), { threshold: [0, 0.3, 0.5, 0.65, 0.8, 1] }).observe(gm);
    $('#geoReplay').addEventListener('click', play);
  }).catch(() => {});

  /* ---------- lightbox ---------- */
  const lb = $('#lb'), lbImg = $('img', lb);
  const close = () => { lb.hidden = true; lbImg.removeAttribute('src'); };
  document.addEventListener('click', e => {
    const img = e.target.closest && e.target.closest('img[data-zoom]');
    if (img) { lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lb.hidden = false; return; }
    if (!lb.hidden && (e.target === lb || e.target.closest('.lb__x') || e.target === lbImg)) close();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });

  /* ---------- original thesis sheets: open in a tab over the page ---------- */
  const ths = $('#ths'), thsBtn = $('#thsOpen');
  if (ths && thsBtn && ths.showModal) {
    const sc = $('.ths__sc', ths), prog = $('.ths__prog', ths);
    const shut = () => { ths.classList.remove('on'); setTimeout(() => { if (ths.open) ths.close(); root.classList.remove('ths-lock'); }, reduce ? 0 : 380); };
    thsBtn.addEventListener('click', e => { e.preventDefault(); sc.scrollTop = 0; prog.style.setProperty('--pg', 0); ths.showModal(); root.classList.add('ths-lock'); requestAnimationFrame(() => requestAnimationFrame(() => ths.classList.add('on'))); });
    ths.addEventListener('click', e => { if (e.target === ths || e.target.closest('[data-ths-close]')) shut(); });
    ths.addEventListener('cancel', e => { e.preventDefault(); shut(); });
    sc.addEventListener('scroll', () => { const m = sc.scrollHeight - sc.clientHeight; prog.style.setProperty('--pg', m > 0 ? sc.scrollTop / m : 0); }, { passive: true });
  }
})();
