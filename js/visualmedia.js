/* Visual Media project page: dashboard nav, cut pieces rising in, quiet looping films with a sound button,
   3D models, a chapter nav that fills as you read, smooth wheel glide. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // the nav is drawn on a 1440 grid like the home page; --vw is the width without the scrollbar
  const setVw = () => root.style.setProperty('--vw', root.clientWidth + 'px');
  setVw(); addEventListener('resize', setVw);

  // back always goes to the project board on the truck (plain link in the page)

  // project tag under the cursor for previous and next
  const tip = $('#tip'), tipK = $('.tip__k', tip), tipT = $('.tip__t', tip), tipS = $('.tip__s', tip);
  $$('.dash [data-tip]').forEach(a => {
    a.addEventListener('mouseenter', () => { tipK.textContent = a.dataset.tipK || ''; tipT.textContent = a.dataset.tip; tipS.textContent = a.dataset.tipS || ''; tip.classList.toggle('tip--l', a.getBoundingClientRect().right < innerWidth / 2); tip.classList.add('on'); });
    a.addEventListener('mouseleave', () => tip.classList.remove('on'));
    a.addEventListener('mousemove', e => {
      const h = tip.offsetWidth / 2 + 12, x = Math.min(Math.max(e.clientX, h), innerWidth - h);
      tip.style.left = x + 'px'; tip.style.top = e.clientY + 'px';
    });
  });

  const navH = () => $('#dash').offsetHeight;

  /* ---------- pieces rise in as they come on screen; pieces on one row follow each other ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  $$('.sh').forEach(sh => {
    const items = $$(':scope > .rv', sh).sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left));
    const rowsOf = new Map();
    items.forEach(el => { const key = Math.round((parseFloat(el.style.top) || 0) / 3); const n = rowsOf.get(key) || 0; rowsOf.set(key, n + 1); el.style.setProperty('--d', Math.min(n, 5) * 0.09 + 's'); io.observe(el); });
  });
  $$('.sh--zoom, .row--zoom, .film.rv, .m3d.rv, .yt-wrap.rv').forEach(el => io.observe(el));

  /* ---------- looping sheets and quiet films play only while on screen ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (v.dataset.src && !v.src) v.src = v.dataset.src; if (!v.dataset.manual) v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  }), { rootMargin: '150px 0px' });
  $$('video[data-auto]').forEach(v => vio.observe(v));
  // fetch the start of each film a screen before it arrives, so it plays without waiting
  const pre = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const v = e.target; if (v.dataset.src && !v.src) { v.preload = 'auto'; v.src = v.dataset.src; } pre.unobserve(v); } }), { rootMargin: '900px 0px' });
  $$('video[data-auto]').forEach(v => pre.observe(v));

  /* ---------- films with sound: play at 75% when you reach them, fade out as you scroll away ---------- */
  const MAXV = 0.75;
  const films = $$('video[data-sound]').map(v => ({ v, f: v.closest('.film'), b: $('.snd', v.closest('.film')), userMuted: false, vol: 0 }));
  const canVol = (() => { try { const t = document.createElement('video'); t.volume = 0.5; return Math.abs(t.volume - 0.5) < 0.01; } catch (e) { return false; } })();
  let blocked = false, fraf = 0;
  const seen = el => { const r = el.getBoundingClientRect(), top = Math.max(r.top, navH()), bot = Math.min(r.bottom, innerHeight); return clamp((bot - top) / Math.max(1, Math.min(r.height, innerHeight - navH())), 0, 1); };
  const setBtn = o => { const on = !o.userMuted && !o.v.muted; o.b.setAttribute('aria-pressed', on ? 'false' : 'true'); $('span', o.b).textContent = on ? 'Mute' : 'Unmute'; o.b.setAttribute('aria-label', (on ? 'Mute ' : 'Unmute ') + o.v.getAttribute('aria-label')); };
  const ftick = () => {
    fraf = 0;
    // only the film most on screen speaks
    let best = null, bs = 0.35;
    films.forEach(o => { const sv = seen(o.f); o.sv = sv; if (sv > bs && !o.v.paused) { bs = sv; best = o; } });
    let moving = false;
    films.forEach(o => {
      const t = (o === best && !o.userMuted) ? MAXV * Math.pow(o.sv, 1.2) : 0;
      o.vol += (t - o.vol) * 0.14; if (Math.abs(t - o.vol) < 0.004) o.vol = t; else moving = true;
      if (canVol) { if (o.vol > 0.001 && !blocked) o.v.muted = false; if (canVol) o.v.volume = clamp(o.vol, 0, 1); if (o.vol <= 0.001) o.v.muted = true; }
      else o.v.muted = blocked || o.userMuted || o !== best;          // iPhones: on or off
      setBtn(o);
    });
    if (moving) fraf = requestAnimationFrame(ftick);
  };
  const fkick = () => { if (!fraf) fraf = requestAnimationFrame(ftick); };
  addEventListener('scroll', fkick, { passive: true }); addEventListener('resize', fkick);
  films.forEach(o => {
    o.v.addEventListener('play', () => {
      // try sound; browsers that block sound until the visitor interacts keep it muted until the first click or key
      if (!o.userMuted && !blocked) { o.v.muted = false; if (canVol) o.v.volume = 0; const p = o.v.play(); if (p && p.catch) p.catch(() => { blocked = true; o.v.muted = true; o.v.play().catch(() => {}); fkick(); }); }
      fkick();
    });
    o.b.addEventListener('click', e => {
      e.stopPropagation(); blocked = false;
      o.userMuted = !(o.userMuted || (o.v.muted && o.vol < 0.01)) ? true : false;
      if (!o.userMuted) { o.v.muted = false; if (o.v.paused) o.v.play().catch(() => {}); }
      fkick(); setBtn(o);
    });
  });
  const wake = () => { if (blocked) { blocked = false; fkick(); } };
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, wake, { passive: true }));

  // click a film: full screen with the normal controls
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  $$('.film--inset video').forEach(v => {
    v.addEventListener('click', () => {
      if (fsEl() === v) return;
      const o = films.find(x => x.v === v); if (o) { o.userMuted = false; blocked = false; }
      v.controls = true; v.muted = false; if (canVol) v.volume = MAXV;
      if (v.requestFullscreen) v.requestFullscreen().catch(() => { v.controls = false; });
      else if (v.webkitRequestFullscreen) v.webkitRequestFullscreen();
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
      if (v.paused) v.play().catch(() => {});
    });
  });
  const onFs = () => { $$('.film--inset video').forEach(v => { v.controls = fsEl() === v; }); fkick(); };
  document.addEventListener('fullscreenchange', onFs); document.addEventListener('webkitfullscreenchange', onFs);
  $$('.film--inset video').forEach(v => v.addEventListener('webkitendfullscreen', () => { v.controls = false; fkick(); }));

  // long films: a play button, then the normal controls; other films stop when one starts
  $$('.film--click').forEach(f => {
    const v = $('video', f), btn = $('.play', f);
    btn.addEventListener('click', () => {
      $$('video').forEach(o => { if (o !== v && !o.muted) o.pause(); });
      if (v.dataset.src && !v.src) v.src = v.dataset.src;
      f.classList.add('playing'); v.controls = true; v.muted = false; v.play().catch(() => {});
    });
  });
  // YouTube: a still until clicked, then the player
  $$('.yt').forEach(y => y.addEventListener('click', () => {
    if ($('iframe', y)) return;
    $$('video').forEach(o => { if (!o.muted) o.pause(); });
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${y.dataset.id}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'; f.allowFullscreen = true; f.title = y.dataset.title || 'Video';
    y.appendChild(f); y.classList.add('playing');
  }));
  const ytCmd = (y, func, args = []) => { const f = $('iframe', y); if (f) f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*'); };
  const ytio = new IntersectionObserver(es => es.forEach(e => {
    const y = e.target; if (!$('iframe', y)) return;
    if (e.intersectionRatio < 0.2) { ytCmd(y, 'mute'); y.dataset.quiet = '1'; }
    else if (y.dataset.quiet === '1') { ytCmd(y, 'setVolume', [75]); ytCmd(y, 'unMute'); y.dataset.quiet = ''; }
  }), { threshold: [0, 0.2, 0.5] });
  $$('.yt').forEach(y => ytio.observe(y));

  /* ---------- 3D models: the viewer script loads only when a model is near ---------- */
  const m3d = $$('.m3d');
  if (m3d.length) {
    let loaded = false;
    const load = () => {
      if (loaded) return; loaded = true;
      const s = document.createElement('script'); s.type = 'module'; s.src = 'js/vendor/model-viewer.min.js';
      s.onload = () => customElements.whenDefined('model-viewer').then(() => {
        const MV = customElements.get('model-viewer');
        MV.meshoptDecoderLocation = 'js/vendor/meshopt_decoder.js'; MV.dracoDecoderLocation = 'js/vendor/draco/';
        // decoders are set before any model asks for them, then the models start loading
        m3d.forEach(m => { const mv = $('model-viewer', m); if (mv.dataset.src && !mv.getAttribute('src')) mv.setAttribute('src', mv.dataset.src); });
      });
      document.head.appendChild(s);
    };
    // set the decoder path before any model asks for it
    window.ModelViewerElement = Object.assign(window.ModelViewerElement || {}, { meshoptDecoderLocation: 'js/vendor/meshopt_decoder.js' });
    const mio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { load(); mio.disconnect(); } }), { rootMargin: '1400px 0px' });
    m3d.forEach(m => {
      const mv = $('model-viewer', m);
      $$('.m3d__zoom button', m).forEach(b => b.addEventListener('click', () => {
        if (!mv.getCameraOrbit) return;
        m.classList.add('used'); mv.autoRotate = false;
        const o = mv.getCameraOrbit();
        if (b.dataset.z === 'reset') { mv.cameraOrbit = mv.getAttribute('camera-orbit'); mv.fieldOfView = 'auto'; mv.autoRotate = true; return; }
        const k = b.dataset.z === 'in' ? 0.8 : 1.25;
        mv.cameraOrbit = `${o.theta}rad ${o.phi}rad ${o.radius * k}m`;
      }));
    });
    m3d.forEach(m => { mio.observe(m); const mv = $('model-viewer', m); ['pointerdown', 'touchstart'].forEach(ev => mv.addEventListener(ev, () => m.classList.add('used'), { once: true, passive: true })); });
  }

  /* ---------- chapter nav: five chapters, each fills as you read it ---------- */
  const snav = $('#snav');
  const chs = $$('[data-ch]').map(el => ({ el, n: el.dataset.chN, t: el.dataset.ch }));
  chs.forEach((c, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ch';
    b.innerHTML = `<span class="ch__n">${c.n}</span><span class="ch__t">${c.t}</span><span class="ch__bar"><i></i></span>`;
    b.setAttribute('aria-label', `Go to ${c.t}`);
    b.addEventListener('click', () => glide(c.el.getBoundingClientRect().top + scrollY - navH() + 1));
    snav.appendChild(b); c.b = b;
  });
  const updateSnav = () => {
    snav.classList.toggle('on', scrollY > innerHeight * 0.5);
    const line = navH() + (innerHeight - navH()) * 0.4;
    let cur = -1;
    chs.forEach((c, i) => {
      const top = c.el.getBoundingClientRect().top + scrollY;
      const next = i + 1 < chs.length ? chs[i + 1].el.getBoundingClientRect().top + scrollY : $('.end').getBoundingClientRect().top + scrollY;
      const p = clamp((scrollY + line - top) / (next - top), 0, 1);
      c.b.style.setProperty('--p', p.toFixed(3));
      c.b.classList.toggle('done', p >= 1);
      if (p > 0 && p < 1) cur = i;
    });
    chs.forEach((c, i) => { c.b.classList.toggle('is-on', i === cur); if (i === cur) c.b.setAttribute('aria-current', 'true'); else c.b.removeAttribute('aria-current'); });
  };

  let ticking = false;
  const frame = () => { ticking = false; updateSnav(); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', () => { setVw(); frame(); }); addEventListener('load', frame);

  // smooth wheel glide (same feel as the rest of the site)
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
      if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!raf) { pos = mid = target = scrollY; last = 0; }
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      target = clamp(target + dy, 0, maxY());
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: false });
    ['keydown', 'mousedown', 'touchstart'].forEach(ev => addEventListener(ev, halt, { passive: true }));
    glide = y => { if (!raf) { pos = mid = scrollY; last = 0; } target = clamp(y, 0, maxY()); if (!raf) raf = requestAnimationFrame(tick); };
  }
  frame();
  $('#toTop').addEventListener('click', e => { e.preventDefault(); glide(0); });
})();
