/* 1236 Frames of Bisorjon Bela */
(() => {
  const root = document.documentElement; root.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const setVw = () => root.style.setProperty('--vw', root.clientWidth + 'px'); setVw();
  const navH = () => $('#dash').offsetHeight;

  // reveal, count up
  const countUp = el => { const to = +el.dataset.to, t0 = performance.now(), d = 1600;
    const step = t => { const k = clamp((t - t0) / d, 0, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e).toLocaleString('en-IN'); if (k < 1) requestAnimationFrame(step); };
    reduce ? (el.textContent = to.toLocaleString('en-IN')) : requestAnimationFrame(step); };
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); $$('.count', e.target).forEach(countUp); if (e.target.classList.contains('count')) countUp(e.target); io.unobserve(e.target); }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('.rv').forEach(el => io.observe(el));
  const qio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in-view', e.isIntersecting)), { threshold: .2 });
  $$('.quote').forEach(q => qio.observe(q));

  // tags under the cursor on the nav
  const tip = $('#tip'), tk = $('.tip__k', tip), tt = $('.tip__t', tip), ts = $('.tip__s', tip);
  $$('.dash [data-tip]').forEach(a => {
    a.addEventListener('mouseenter', () => { tk.textContent = a.dataset.tipK || ''; tt.textContent = a.dataset.tip; ts.textContent = a.dataset.tipS || ''; tip.classList.toggle('tip--l', a.getBoundingClientRect().right < innerWidth / 2); tip.classList.add('on'); });
    a.addEventListener('mouseleave', () => tip.classList.remove('on'));
    a.addEventListener('mousemove', e => { const h = tip.offsetWidth / 2 + 12; tip.style.left = clamp(e.clientX, h, innerWidth - h) + 'px'; tip.style.top = e.clientY + 'px'; });
  });


  // hero: the film from two seconds in (after its title), with the frame counter following it
  const hVid = $('#heroVid'), hN = $('#heroN');
  if (hVid) {
    if (reduce) hVid.removeAttribute('autoplay'); else hVid.play().catch(() => {});
    new IntersectionObserver(es => { if (reduce) return; es[0].isIntersecting ? hVid.play().catch(() => {}) : hVid.pause(); }).observe($('.hero'));
    const hTick = () => { hN.textContent = String(Math.floor((2 + hVid.currentTime) * 5) + 1).padStart(4, '0'); requestAnimationFrame(hTick); };
    requestAnimationFrame(hTick);
  }

  // the wall: all 1,236 photographs, filling in as you scroll; hover for the time, click to open
  const wall = $('#wall'), WT = window.BI_TIMES || [];
  if (wall && WT.length) {
    const A = 'assets/projects/bisorjon/', NT = WT.length;
    const pm = t => { const [h, m, s] = t.split(':').map(Number); return `${h - 12}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} PM`; };
    const bg = (el, k) => { const s = Math.floor(k / 100), i = k % 100; el.style.backgroundImage = `url(${A}wall/${String(s).padStart(2, '0')}.webp?v=2)`; el.style.backgroundPosition = `${(i % 10) * 100 / 9}% ${Math.floor(i / 10) * 100 / 9}%`; };
    const frag = document.createDocumentFragment(), tiles = [];
    for (let k = 0; k < NT; k++) { const t = document.createElement('i'); t.dataset.k = k; frag.appendChild(t); tiles.push(t); }
    wall.appendChild(frag);
    // sprite sheets load only when the wall comes near
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { tiles.forEach((t, k) => bg(t, k)); io.disconnect(); } }, { rootMargin: '800px 0px' });
    io.observe(wall);
    let shown = 0;
    const wallUpdate = () => {
      const r = wall.getBoundingClientRect(), vh = innerHeight;
      const p = reduce ? 1 : clamp((vh * 0.9 - r.top) / (r.height + vh * 0.25), 0, 1);
      const n = Math.round(p * NT);
      if (n > shown) for (let k = shown; k < n; k++) tiles[k].classList.add('on');
      else if (n < shown) for (let k = n; k < shown; k++) tiles[k].classList.remove('on');
      shown = n;
    };
    addEventListener('scroll', wallUpdate, { passive: true }); addEventListener('resize', wallUpdate); wallUpdate();
    // hover card
    const card = document.createElement('div'); card.className = 'wcard'; card.innerHTML = '<span class="wcard__img"></span><b></b><em></em>'; document.body.appendChild(card);
    const cImg = $('.wcard__img', card), cT = $('b', card), cN = $('em', card);
    wall.addEventListener('mousemove', e => {
      const t = e.target.closest('i'); if (!t) { card.classList.remove('on'); return; }
      const k = +t.dataset.k; bg(cImg, k); cT.textContent = pm(WT[k]); cN.textContent = `Frame ${String(k + 1).padStart(4, '0')} of ${NT}`;
      const w = card.offsetWidth, h = card.offsetHeight;
      card.style.left = clamp(e.clientX - w / 2, 10, innerWidth - w - 10) + 'px';
      card.style.top = (e.clientY - h - 18 < navH() + 8 ? e.clientY + 22 : e.clientY - h - 18) + 'px';
      card.classList.add('on');
    });
    wall.addEventListener('mouseleave', () => card.classList.remove('on'));
    // viewer: a larger copy of each frame, the small one shows first while it loads
    const lb = document.createElement('div'); lb.className = 'wlb'; lb.hidden = true;
    lb.innerHTML = `<div class="wlb__in"><div class="wlb__pic"></div><div class="wlb__bar"><button type="button" class="wlb__b" data-d="-1" aria-label="Previous photograph">&larr;</button><span class="wlb__t"></span><button type="button" class="wlb__b" data-d="1" aria-label="Next photograph">&rarr;</button></div></div><button type="button" class="wlb__x" aria-label="Close">Close &times;</button>`;
    document.body.appendChild(lb);
    const lp = $('.wlb__pic', lb), lt = $('.wlb__t', lb); let lk = 0;
    const show = k => {
      lk = clamp(k, 0, NT - 1); const s = Math.floor(lk / 16), i = lk % 16;
      lp.style.backgroundImage = `url(${A}wm/${String(s).padStart(2, '0')}.webp?v=2), url(${A}wall/${String(Math.floor(lk / 100)).padStart(2, '0')}.webp)`;
      lp.style.backgroundSize = '400% 400%, 1000% 1000%';
      lp.style.backgroundPosition = `${(i % 4) * 100 / 3}% ${Math.floor(i / 4) * 100 / 3}%, ${(lk % 100 % 10) * 100 / 9}% ${Math.floor(lk % 100 / 10) * 100 / 9}%`;
      lt.innerHTML = `<b>${pm(WT[lk])}</b> Frame ${String(lk + 1).padStart(4, '0')} of ${NT}`;
    };
    const close = () => { lb.hidden = true; document.documentElement.classList.remove('bk-lock'); };
    wall.addEventListener('click', e => { const t = e.target.closest('i'); if (!t) return; card.classList.remove('on'); show(+t.dataset.k); lb.hidden = false; document.documentElement.classList.add('bk-lock'); });
    $$('.wlb__b', lb).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); show(lk + +b.dataset.d); }));
    lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.wlb__x')) close(); });
    addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(lk + 1); if (e.key === 'ArrowLeft') show(lk - 1); });
  }

  // the evening: scroll moves the clock through the real capture times and the sky into night
  const ev = $('.ev'), evImgs = $$('.ev__img'), evCaps = $$('.ev__cap'), evTime = $('#evTime'), hh = $('.ev__clock .hh'), mm = $('.ev__clock .mm');
  let evCur = 0;
  const evUpdate = () => {
    const r = ev.getBoundingClientRect(), total = r.height - (innerHeight - navH());
    const p = clamp((navH() - r.top) / total, 0, 1);
    ev.style.setProperty('--p', p.toFixed(4));
    // the clock runs between the real capture times of the nine photographs
    const T = evCaps.map(c => { const [h, m] = c.dataset.t.split(':').map(Number); return h * 60 + m; });
    const x = p * T.length - 0.5, k = clamp(Math.floor(x), 0, T.length - 1), f = clamp(x - k, 0, 1);
    const mins = Math.round(k + 1 < T.length ? T[k] + (T[k + 1] - T[k]) * f : T[k]), h = Math.floor(mins / 60), m = mins % 60;
    evTime.textContent = `${h - 12}:${String(m).padStart(2, '0')} PM`;
    hh.style.transform = `rotate(${((h % 12) + m / 60) * 30}deg)`; mm.style.transform = `rotate(${m * 6}deg)`;
    const i = Math.min(evImgs.length - 1, Math.floor(p * evImgs.length));
    if (i !== evCur) { evImgs[evCur].classList.remove('on'); evCaps[evCur].classList.remove('on'); evImgs[i].classList.add('on'); evCaps[i].classList.add('on'); evCur = i; }
  };

  // filmstrip slides with the scroll
  const strip = $('#strip ul'), stripBox = $('#strip');
  const stripUpdate = () => { const r = stripBox.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const k = (innerHeight - r.top) / (innerHeight + r.height); strip.style.transform = `translateX(${-k * (strip.scrollWidth / 2)}px)`; };

  // the film: plays with sound when it comes into view, pauses when you scroll away
  const film = $('#film'), fVid = $('#filmVid'), fPlay = $('#filmPlay');
  let userPaused = false, autoPausing = false;
  const sndBtn = document.createElement('button'); sndBtn.type = 'button'; sndBtn.className = 'film__snd'; sndBtn.hidden = true; sndBtn.textContent = 'Tap for sound';
  $('.film__screen', film).appendChild(sndBtn);
  sndBtn.addEventListener('click', () => { fVid.muted = false; sndBtn.hidden = true; fVid.play().catch(() => {}); });
  const start = () => {
    fVid.preload = 'auto'; fVid.muted = false;
    fVid.play().then(() => { sndBtn.hidden = true; }).catch(() => { fVid.muted = true; sndBtn.hidden = false; fVid.play().catch(() => {}); });
  };
  fPlay.addEventListener('click', () => { userPaused = false; start(); });
  fVid.addEventListener('play', () => film.classList.add('is-playing'));
  fVid.addEventListener('pause', () => { film.classList.remove('is-playing'); if (!autoPausing) userPaused = true; autoPausing = false; });
  fVid.addEventListener('volumechange', () => { if (!fVid.muted) sndBtn.hidden = true; });
  new IntersectionObserver(es => {
    const e = es[0];
    if (e.intersectionRatio >= 0.55) { if (fVid.paused && !userPaused && !reduce) start(); }
    else if (!fVid.paused) { autoPausing = true; fVid.pause(); }
  }, { threshold: [0, 0.55] }).observe(film);


  // the live archive, loaded on request
  $('#archLoad').addEventListener('click', () => { $('#arch').innerHTML = '<iframe src="https://beyond-the-frames-drab.vercel.app/" title="Beyond the Frames, the interactive archive" loading="lazy"></iframe>'; });

  // compare table: hover a column
  const tbl = $('.tbl'); $$('.tr > span', tbl).forEach(c => { const n = [...c.parentNode.children].indexOf(c); if (!n) return; c.addEventListener('mouseenter', () => tbl.dataset.c = n); }); tbl.addEventListener('mouseleave', () => delete tbl.dataset.c);

  // lightbox
  const lb = $('#lb'), lbi = $('img', lb);
  document.addEventListener('click', e => { const im = e.target.closest('[data-zoom]'); if (!im) return; lbi.src = im.currentSrc || im.src; lb.hidden = false; });
  lb.addEventListener('click', () => { lb.hidden = true; }); addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

  // bottom bar
  const snav = $('#snav'); const chs = $$('[data-ch]').map(el => ({ el, n: el.dataset.chN, t: el.dataset.ch }));
  let glide = y => scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  chs.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ch'; b.innerHTML = `<span class="ch__n">${c.n}</span><span class="ch__t">${c.t}</span><span class="ch__bar"><i></i></span>`; b.setAttribute('aria-label', 'Go to ' + c.t); b.addEventListener('click', () => glide(c.el.getBoundingClientRect().top + scrollY - navH() + 1)); snav.appendChild(b); c.b = b; });
  const endTop = () => $('.quote').getBoundingClientRect().top + scrollY;
  const navUpdate = () => {
    snav.classList.toggle('on', scrollY > innerHeight * .6);
    const line = navH() + (innerHeight - navH()) * .4; let cur = -1;
    chs.forEach((c, i) => { const top = c.el.getBoundingClientRect().top + scrollY, next = i + 1 < chs.length ? chs[i + 1].el.getBoundingClientRect().top + scrollY : endTop();
      const p = clamp((scrollY + line - top) / (next - top), 0, 1); c.b.style.setProperty('--p', p.toFixed(3)); if (p > 0 && p < 1) cur = i; });
    chs.forEach((c, i) => c.b.classList.toggle('is-on', i === cur));
  };
  let tick = false;
  const onScroll = () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; evUpdate(); stripUpdate(); navUpdate(); }); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', () => { setVw(); onScroll(); }); addEventListener('load', onScroll); onScroll();

  // smooth wheel glide, like the rest of the site
  if (!reduce && fine) {
    let t2 = scrollY, m2 = scrollY, p2 = scrollY, r2 = 0, l2 = 0; const TAU = 200, maxY = () => root.scrollHeight - innerHeight;
    const tk2 = t => { const dt = Math.min(64, t - (l2 || t)); l2 = t; const k = 1 - Math.exp(-dt / TAU); m2 += (t2 - m2) * k; p2 += (m2 - p2) * k; if (Math.abs(t2 - p2) < .3 && Math.abs(t2 - m2) < .3) p2 = m2 = t2; scrollTo(0, p2); r2 = p2 !== t2 ? requestAnimationFrame(tk2) : 0; };
    addEventListener('wheel', e => { if (e.ctrlKey || !lb.hidden || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.target.closest('iframe, .snav')) return; e.preventDefault(); if (!r2) { p2 = m2 = t2 = scrollY; l2 = 0; }
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY; t2 = clamp(t2 + dy, 0, maxY()); if (!r2) r2 = requestAnimationFrame(tk2); }, { passive: false });
    ['keydown', 'mousedown', 'touchstart'].forEach(ev => addEventListener(ev, () => { if (r2) { cancelAnimationFrame(r2); r2 = 0; } }, { passive: true }));
    glide = y => { if (!r2) { p2 = m2 = scrollY; l2 = 0; } t2 = clamp(y, 0, maxY()); if (!r2) r2 = requestAnimationFrame(tk2); };
  }
  $('#toTop').addEventListener('click', e => { e.preventDefault(); glide(0); });
  try { if (sessionStorage.getItem('from') === 'all') { const b = $('#backBtn'); if (b) b.href = 'projects.html'; } } catch (e) {}
})();
