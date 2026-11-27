/* Naddu's Fried Chicken project page: dashboard nav, pieces of every sheet rising in, pinned photo rows,
   sheet 34 counters, bottom section nav, smooth wheel glide. */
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

  // back goes to the page you came from when it is on this site
  $('#backBtn').addEventListener('click', e => {
    try { if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); } } catch (err) {}
  });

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

  /* ---------- pieces rise in as they come on screen; pieces on one row go together ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  $$('.sh, .copied').forEach(sh => {
    const items = $$(':scope > .rv, :scope .copied__pair > .rv', sh);
    items.forEach(el => { const t = parseFloat(el.style.top) || 0; el.style.setProperty('--d', (Math.min(items.filter(o => (parseFloat(o.style.top) || 0) < t - 1).length, 4) * 0) + 's'); });
    items.forEach(el => io.observe(el));
  });
  // pieces side by side on the same row follow each other a touch
  $$('.sh').forEach(sh => {
    const items = $$(':scope > .rv', sh).sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left));
    const rowsOf = new Map();
    items.forEach(el => { const key = Math.round((parseFloat(el.style.top) || 0) / 3); const n = rowsOf.get(key) || 0; rowsOf.set(key, n + 1); el.style.setProperty('--d', Math.min(n, 5) * 0.09 + 's'); });
  });
  $$('.copied .rv').forEach((el, i) => el.style.setProperty('--d', [0, .05, .15, .25, .1][i % 5] + 's'));
  $$('.sh--zoom').forEach(el => io.observe(el));
  const stamp = $('.copied__stamp');
  if (stamp) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { stamp.classList.add('in'); o.disconnect(); } }), { rootMargin: '0px 0px -15% 0px' }).observe(stamp);

  /* ---------- animated sheets play only while on screen ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (v.dataset.src && !v.src) { v.src = v.dataset.src; } v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '200px 0px' });
  $$('.vid').forEach(v => vio.observe(v));

  /* ---------- sheet 34: numbers count up in the Spot Normal digits ---------- */
  const G = {"0":{"d":"M10.25 31.53C10.09 31.51 9.56 31.40 9.08 31.29C8.60 31.18 8.00 31.05 7.75 31.00C7.02 30.86 5.52 29.97 4.77 29.23C4.03 28.51 3.28 27.41 3.01 26.66C2.90 26.37 2.71 25.93 2.57 25.70C2.18 25.00 2.09 24.64 1.96 23.20C1.88 22.44 1.75 21.42 1.65 20.93C1.49 20.15 1.47 19.67 1.44 17.04C1.41 14.29 1.42 13.98 1.57 13.25C1.66 12.81 1.80 11.90 1.87 11.21C2.08 9.25 2.13 8.99 2.44 8.28C2.60 7.92 2.80 7.37 2.88 7.08C3.08 6.35 3.25 6.03 3.91 5.13C4.63 4.15 5.41 3.48 6.36 2.99C6.78 2.78 7.35 2.48 7.63 2.34C8.09 2.10 8.25 2.06 9.22 1.99C9.81 1.95 10.65 1.89 11.08 1.85C11.52 1.82 12.14 1.82 12.46 1.85C12.78 1.89 13.60 1.95 14.28 1.99L15.52 2.06L16.66 2.63C17.76 3.18 17.82 3.23 18.79 4.20C19.72 5.13 19.84 5.29 20.35 6.25C20.86 7.20 20.92 7.37 21.00 8.05C21.11 8.94 21.14 9.08 21.60 10.42L21.96 11.46L21.96 16.79C21.96 22.62 21.96 22.53 21.46 23.67C21.30 24.04 21.12 24.66 21.04 25.10C20.89 25.98 20.78 26.25 20.35 26.95C20.17 27.23 19.94 27.65 19.83 27.87C19.58 28.39 18.52 29.48 17.96 29.79C17.73 29.92 17.26 30.20 16.92 30.43C16.27 30.84 16.20 30.86 13.54 31.47C13.08 31.57 11.05 31.61 10.25 31.53ZM12.34 22.71C12.47 22.64 12.67 22.42 12.77 22.23L12.96 21.88L12.98 16.84C13.00 12.45 12.99 11.76 12.87 11.36C12.53 10.18 11.41 9.83 11.00 10.77C10.61 11.68 10.57 12.18 10.60 16.93C10.63 21.89 10.64 21.99 11.21 22.56C11.52 22.87 11.92 22.92 12.34 22.71Z","a":2,"b":22},"1":{"d":"M11.02 30.84C10.45 30.65 10.06 30.26 9.72 29.59L9.46 29.05L9.41 22.88C9.37 17.20 9.36 16.67 9.22 16.25C8.99 15.55 8.80 15.23 8.43 14.89C7.70 14.24 7.06 14.10 6.03 14.37C5.02 14.63 4.47 14.48 3.72 13.73C3.34 13.35 3.24 13.18 3.04 12.58C2.92 12.19 2.66 11.52 2.47 11.08C2.19 10.42 2.13 10.18 2.10 9.58C2.06 8.71 2.17 8.43 2.92 7.63C3.57 6.94 6.77 4.79 8.29 4.02C8.47 3.93 8.80 3.69 9.02 3.50C9.51 3.07 10.75 2.39 11.40 2.19C11.79 2.07 12.22 2.05 13.75 2.05C15.93 2.04 16.06 2.07 16.98 2.70C17.67 3.17 17.95 3.50 18.08 4.01C18.14 4.21 18.16 8.53 18.15 16.72L18.12 29.12L17.93 29.61C17.69 30.20 17.41 30.54 16.97 30.77C16.64 30.95 16.53 30.96 14.04 30.98C11.70 31.00 11.42 30.98 11.02 30.84Z","a":2,"b":18},"2":{"d":"M2.62 30.88C2.29 30.74 2.02 30.40 1.91 29.98C1.86 29.77 1.83 28.58 1.85 26.64C1.88 23.04 1.81 23.31 3.16 21.89C3.64 21.38 4.32 20.62 4.66 20.21C5.00 19.80 5.81 18.91 6.45 18.25C7.10 17.58 8.11 16.49 8.69 15.83C9.65 14.75 9.81 14.52 10.25 13.62C10.78 12.53 10.86 12.24 10.74 11.65C10.63 11.12 10.08 10.51 9.48 10.25C9.12 10.09 8.89 10.05 8.17 10.05C7.11 10.04 5.69 10.20 4.80 10.43C4.02 10.63 3.63 10.59 2.93 10.24C2.06 9.81 2.05 9.79 1.97 7.04C1.88 4.05 1.89 3.97 2.07 3.60C2.23 3.31 2.75 2.92 3.01 2.92C3.07 2.91 3.44 2.78 3.83 2.62C4.22 2.45 4.71 2.26 4.92 2.19C5.70 1.94 10.62 1.78 12.62 1.94C13.89 2.05 14.28 2.15 14.76 2.47C15.00 2.63 15.50 2.91 15.89 3.09C17.44 3.80 18.57 4.92 18.93 6.11C19.01 6.39 19.28 7.01 19.52 7.49L19.96 8.35L19.96 10.44L19.96 12.54L19.37 14.34C18.50 16.97 18.26 17.35 15.95 19.64C14.97 20.61 14.13 21.50 14.08 21.62C13.97 21.93 13.98 22.14 14.13 22.46C14.37 22.96 14.64 23.03 16.62 23.03C18.62 23.04 18.87 23.10 19.43 23.73C19.93 24.29 19.96 24.44 19.96 27.04L19.96 29.38L19.72 29.85C19.47 30.37 19.11 30.70 18.60 30.88C18.14 31.05 3.00 31.05 2.62 30.88Z","a":2,"b":20},"3":{"d":"M7.08 31.53C6.92 31.51 6.38 31.39 5.88 31.28C5.34 31.15 4.52 31.04 3.92 31.00C3.22 30.96 2.79 30.90 2.62 30.81C2.30 30.64 1.90 30.20 1.65 29.73C1.47 29.39 1.46 29.27 1.43 27.17C1.40 24.74 1.44 24.51 1.93 23.73C2.39 23.01 2.21 23.04 6.42 23.04C9.84 23.04 10.15 23.03 10.43 22.89C10.99 22.61 11.15 21.87 10.77 21.34C10.69 21.22 10.39 21.01 10.12 20.88L9.62 20.62L7.50 20.58C5.52 20.54 5.35 20.52 4.95 20.35C4.43 20.12 4.08 19.77 3.80 19.21C3.44 18.49 3.40 18.13 3.43 16.44C3.47 14.99 3.49 14.83 3.69 14.31C3.98 13.57 4.19 13.29 4.61 13.06C4.93 12.90 5.12 12.88 7.00 12.82C9.40 12.76 9.72 12.68 10.32 12.08C10.87 11.53 10.53 10.77 9.51 10.27C9.09 10.07 8.96 10.04 8.17 10.05C6.76 10.05 4.43 10.23 3.74 10.38C2.96 10.55 2.59 10.50 2.28 10.16C1.89 9.76 1.85 9.50 1.84 7.75C1.84 6.63 1.79 5.90 1.70 5.38C1.57 4.69 1.57 4.61 1.70 4.21C1.90 3.57 2.35 3.11 3.22 2.65C3.63 2.44 4.11 2.22 4.29 2.17C4.75 2.04 7.43 1.88 9.00 1.88C10.95 1.88 13.65 2.05 14.08 2.19C14.29 2.26 14.78 2.45 15.17 2.61C15.56 2.76 16.05 2.96 16.26 3.03C16.92 3.27 18.55 4.78 18.91 5.50C19.00 5.66 19.26 6.39 19.51 7.12L19.95 8.46L19.96 10.00C19.96 11.01 19.92 11.69 19.85 11.97C19.65 12.72 18.92 14.53 18.60 15.04C18.12 15.81 18.15 16.04 18.91 17.38C19.97 19.23 19.92 19.09 20.01 20.43C20.07 21.19 20.07 22.39 20.02 23.72L19.95 25.81L19.67 26.34C19.52 26.64 19.21 27.24 18.98 27.69C18.35 28.92 17.71 29.57 16.40 30.27C15.51 30.75 15.26 30.85 14.46 31.00C13.95 31.10 13.24 31.26 12.88 31.35C12.29 31.50 11.91 31.53 9.79 31.54C8.46 31.56 7.24 31.55 7.08 31.53Z","a":2,"b":20},"4":{"d":"M13.09 30.88C12.38 30.65 12.19 30.33 12.01 29.01C11.92 28.36 11.79 28.10 11.38 27.80C11.16 27.63 11.03 27.62 6.97 27.58C2.98 27.54 2.78 27.53 2.51 27.38C2.35 27.28 2.15 27.06 2.05 26.88C1.88 26.55 1.88 26.43 1.88 23.38C1.88 21.63 1.92 19.57 1.98 18.79C2.07 17.48 2.10 17.30 2.42 16.38C2.89 15.01 3.00 14.49 3.00 13.67C3.00 12.70 3.11 12.08 3.54 10.65C3.84 9.67 3.93 9.20 4.00 8.37C4.06 7.62 4.19 6.90 4.45 5.89C4.65 5.10 4.89 4.13 4.99 3.72C5.19 2.85 5.44 2.47 5.99 2.22C6.36 2.05 6.47 2.04 10.12 2.04C13.87 2.04 13.88 2.04 14.26 2.23C14.84 2.52 14.96 2.82 14.95 3.96C14.95 4.76 14.92 4.95 14.72 5.46C14.24 6.68 14.09 7.15 13.96 7.91C13.86 8.48 13.72 8.91 13.46 9.46C13.15 10.09 13.07 10.35 13.00 11.01C12.93 11.66 12.85 11.91 12.54 12.55C12.24 13.17 12.14 13.51 12.00 14.33C11.87 15.11 11.74 15.56 11.46 16.22C11.02 17.23 10.91 17.88 11.11 18.35C11.34 18.90 11.89 18.96 12.29 18.49C12.55 18.18 12.71 17.64 12.87 16.52C13.11 14.92 13.40 14.57 14.79 14.20C15.29 14.07 15.71 14.05 17.79 14.04C20.06 14.04 20.23 14.05 20.49 14.21C21.04 14.53 21.12 14.83 21.17 16.71L21.21 18.39L21.57 19.12C22.19 20.38 22.17 20.20 22.17 23.50C22.17 26.79 22.19 26.62 21.59 27.84C21.31 28.42 21.24 28.68 21.16 29.33C21.07 30.18 20.94 30.50 20.56 30.78C20.33 30.95 20.23 30.96 16.89 30.97C14.17 30.99 13.38 30.97 13.09 30.88Z","a":2,"b":22},"5":{"d":"M8.38 31.33C7.69 31.20 6.64 31.05 6.04 31.01C4.89 30.92 4.75 30.88 3.46 30.33C2.40 29.88 2.28 29.80 2.08 29.41C1.88 29.02 1.88 28.82 1.97 26.42C2.05 24.56 2.05 24.54 2.30 24.09C2.77 23.22 3.44 22.94 4.91 23.03C5.39 23.05 6.18 23.15 6.65 23.25C7.14 23.34 7.84 23.42 8.26 23.42C8.67 23.42 9.30 23.48 9.65 23.56C10.64 23.79 11.35 23.76 11.95 23.46C12.57 23.15 12.79 22.86 12.79 22.38C12.79 21.94 12.56 21.65 12.00 21.39C11.65 21.22 11.45 21.21 8.29 21.16C4.80 21.10 3.32 21.00 2.91 20.79C2.39 20.52 2.40 20.63 2.41 16.56C2.42 13.09 2.43 12.82 2.60 12.20C2.76 11.60 2.78 11.22 2.83 7.75C2.86 5.44 2.92 3.86 2.97 3.70C3.24 2.95 3.73 2.44 4.43 2.20C4.85 2.05 5.24 2.04 11.79 2.04C17.36 2.04 18.78 2.06 19.10 2.15C19.63 2.31 20.51 3.06 20.76 3.56C20.96 3.95 20.96 4.00 20.96 6.67C20.96 9.57 20.93 9.77 20.53 10.31C20.41 10.46 20.17 10.67 19.97 10.77C19.63 10.96 19.59 10.96 15.17 11.00C12.71 11.02 10.64 11.07 10.56 11.11C10.33 11.23 10.15 11.64 10.21 11.92C10.28 12.24 10.62 12.50 10.97 12.50C11.13 12.50 11.51 12.41 11.81 12.30C12.67 12.00 13.06 11.97 13.98 12.13C15.06 12.31 17.67 13.04 18.18 13.29C19.81 14.11 20.46 14.88 21.10 16.70C21.93 19.06 22.00 19.44 22.00 21.54C21.99 23.10 21.91 23.88 21.66 24.56C21.56 24.82 21.32 25.52 21.12 26.11C20.44 28.11 19.35 29.46 17.62 30.40C16.91 30.80 16.56 30.93 16.00 31.04C15.61 31.12 15.03 31.26 14.71 31.35C14.19 31.51 13.87 31.53 11.88 31.55C9.69 31.57 9.59 31.57 8.38 31.33Z","a":2,"b":22},"6":{"d":"M10.17 31.47C8.27 31.01 7.69 30.81 7.08 30.42C6.74 30.20 6.27 29.92 6.04 29.79C5.51 29.49 4.51 28.49 4.21 27.96C4.08 27.73 3.80 27.26 3.58 26.92C3.36 26.57 3.13 26.12 3.08 25.92C3.02 25.71 2.79 25.14 2.57 24.65C2.12 23.70 2.14 23.75 1.91 21.12C1.80 19.88 1.85 13.62 1.98 11.59L2.07 10.31L2.49 9.47C2.76 8.92 2.94 8.43 3.00 8.06C3.07 7.67 3.20 7.35 3.42 6.98C3.60 6.69 3.88 6.21 4.04 5.92C4.69 4.72 5.90 3.59 7.14 3.02C7.41 2.90 7.81 2.68 8.04 2.54C8.65 2.16 8.92 2.08 10.12 1.97C11.47 1.85 12.76 1.85 15.12 1.98C17.10 2.09 17.30 2.12 18.30 2.49C18.66 2.62 19.27 2.81 19.65 2.92C20.52 3.15 20.86 3.43 20.98 4.04C21.03 4.31 21.04 5.25 21.01 6.62C20.96 8.59 20.94 8.83 20.78 9.18C20.58 9.62 20.17 9.93 19.59 10.08C19.33 10.15 19.00 10.15 18.34 10.09C17.86 10.04 16.18 9.99 14.62 9.98C11.44 9.96 11.58 9.93 10.94 10.59C10.30 11.24 10.17 11.91 10.63 12.09C10.77 12.14 11.05 12.14 11.43 12.08C11.80 12.02 12.83 12.00 14.16 12.02C16.55 12.06 16.53 12.06 17.93 12.78C18.87 13.26 19.10 13.45 19.99 14.46C20.81 15.40 20.93 15.59 21.08 16.25C21.14 16.50 21.33 17.02 21.51 17.40C21.69 17.78 21.88 18.30 21.93 18.55C21.98 18.83 22.00 20.13 21.99 21.84L21.96 24.65L21.52 25.51C21.28 25.99 21.01 26.62 20.92 26.92C20.72 27.57 20.21 28.27 19.24 29.22C18.31 30.12 17.04 30.84 16.00 31.04C15.61 31.12 15.03 31.26 14.71 31.35C14.22 31.50 13.84 31.53 12.38 31.55C11.12 31.57 10.50 31.55 10.17 31.47ZM12.76 23.58C13.27 23.32 13.73 22.86 13.88 22.45C14.06 21.99 14.01 21.14 13.77 20.69C13.49 20.15 13.20 20.04 12.00 20.04C11.10 20.04 10.92 20.07 10.67 20.21C10.28 20.44 10.08 20.84 10.08 21.42C10.08 22.05 10.37 22.60 11.04 23.24C11.55 23.73 11.59 23.75 12.00 23.75C12.26 23.75 12.55 23.69 12.76 23.58Z","a":2,"b":22},"7":{"d":"M11.33 31.14C11.31 31.12 10.75 31.06 10.09 31.01C9.02 30.93 8.78 30.88 7.80 30.55C7.20 30.34 6.47 30.13 6.18 30.08C5.53 29.95 5.10 29.65 4.85 29.14C4.54 28.52 4.54 28.31 4.87 27.10C5.08 26.31 5.27 25.81 5.54 25.35C5.79 24.91 5.95 24.51 6.04 24.07C6.19 23.30 6.20 23.27 6.55 22.54C6.71 22.22 6.91 21.68 7.01 21.33C7.10 20.99 7.32 20.45 7.50 20.12C7.71 19.75 7.88 19.27 7.99 18.78C8.11 18.23 8.26 17.83 8.53 17.36C8.74 17.00 8.98 16.42 9.08 16.06C9.17 15.71 9.39 15.09 9.57 14.69C9.97 13.81 10.20 12.91 10.13 12.54C10.07 12.23 9.82 11.88 9.56 11.73C9.43 11.65 8.57 11.61 6.50 11.58L3.62 11.54L3.05 11.25C2.72 11.09 2.39 10.84 2.26 10.68L2.04 10.39L2.02 7.13C2.00 4.30 2.01 3.83 2.13 3.52C2.29 3.11 2.95 2.47 3.50 2.22C3.87 2.04 3.94 2.04 10.75 2.04C16.28 2.04 17.70 2.06 18.00 2.15C18.49 2.30 19.43 3.24 19.74 3.90L19.96 4.38L19.96 8.02L19.96 11.66L19.53 12.49C19.25 13.03 19.05 13.55 18.96 13.94C18.81 14.70 18.80 14.72 18.41 15.54C18.24 15.91 18.04 16.51 17.97 16.88C17.89 17.24 17.70 17.80 17.54 18.12C17.17 18.88 17.10 19.08 16.95 19.78C16.88 20.10 16.68 20.71 16.50 21.14C16.32 21.56 16.09 22.18 16.00 22.52C15.91 22.85 15.69 23.41 15.51 23.75C15.28 24.19 15.13 24.64 15.01 25.25C14.89 25.86 14.74 26.31 14.51 26.75C14.30 27.16 14.12 27.66 14.01 28.20C13.88 28.83 13.75 29.17 13.49 29.60C12.94 30.50 12.71 30.80 12.41 30.94C12.11 31.08 11.40 31.21 11.33 31.14Z","a":2,"b":20},"8":{"d":"M9.42 31.53C9.30 31.51 8.89 31.40 8.50 31.29C8.11 31.18 7.45 31.05 7.04 31.00C6.36 30.92 6.21 30.86 5.34 30.39C4.62 30.00 4.24 29.73 3.76 29.25C2.91 28.42 2.27 27.56 2.13 27.04C2.07 26.81 1.89 26.19 1.74 25.67C1.49 24.78 1.46 24.60 1.44 23.25C1.41 22.11 1.44 21.69 1.54 21.33C1.61 21.08 1.78 20.44 1.92 19.92C2.19 18.90 2.32 18.65 3.09 17.71C3.80 16.83 3.92 16.61 3.92 16.11C3.92 15.76 3.87 15.62 3.62 15.28C3.04 14.48 2.66 13.86 2.35 13.25L2.04 12.63L2.04 9.92L2.04 7.21L2.27 6.75C3.09 5.10 3.75 4.22 4.67 3.54C5.06 3.26 6.99 2.29 7.45 2.15C7.87 2.03 10.11 1.88 11.50 1.88C13.03 1.89 15.97 2.04 16.21 2.13C16.30 2.16 16.90 2.41 17.54 2.68C18.51 3.08 18.80 3.25 19.24 3.64C20.15 4.46 20.82 5.30 20.97 5.83C21.04 6.08 21.19 6.57 21.30 6.91C21.41 7.25 21.56 7.99 21.64 8.56C21.76 9.47 21.76 9.76 21.67 10.82C21.61 11.58 21.51 12.23 21.40 12.54C21.31 12.82 21.14 13.33 21.04 13.69C20.80 14.45 20.75 14.55 20.33 15.10C19.96 15.59 19.79 16.12 19.86 16.56C19.89 16.73 20.07 17.10 20.26 17.37C21.16 18.66 21.73 19.57 21.84 19.88C21.93 20.14 21.96 20.81 21.96 23.00L21.96 25.80L21.68 26.34C21.52 26.63 21.21 27.23 20.99 27.66C20.48 28.66 19.71 29.47 18.92 29.85C18.62 29.99 18.13 30.27 17.83 30.47C17.37 30.78 17.14 30.86 16.33 31.03C15.81 31.15 15.21 31.30 15.00 31.39C14.67 31.52 14.31 31.54 12.12 31.55C10.75 31.56 9.53 31.55 9.42 31.53ZM12.69 23.69C12.91 23.47 12.95 23.34 13.03 22.72C13.16 21.67 13.02 20.66 12.71 20.33C12.07 19.66 11.01 20.09 10.41 21.26C10.05 21.96 10.22 23.07 10.77 23.57C11.31 24.06 12.25 24.12 12.69 23.69ZM12.47 12.71C12.79 12.50 12.94 12.10 12.98 11.37C13.03 10.50 12.86 9.89 12.48 9.52C11.61 8.68 10.62 9.48 10.63 11.00C10.63 12.42 11.57 13.30 12.47 12.71Z","a":2,"b":22},"9":{"d":"M9.08 31.53C8.92 31.51 8.38 31.40 7.88 31.28C7.36 31.16 6.47 31.04 5.83 31.00C5.21 30.96 4.59 30.89 4.46 30.85C3.70 30.62 2.99 30.06 2.62 29.40L2.38 28.96L2.40 27.38C2.43 25.63 2.47 25.34 2.84 24.45C3.14 23.73 3.54 23.29 4.02 23.16C4.55 23.01 5.68 23.05 6.67 23.24C7.39 23.39 7.86 23.42 9.42 23.42C11.59 23.42 12.08 23.32 12.67 22.76C13.20 22.26 13.22 21.55 12.73 21.25C12.37 21.03 11.98 21.04 11.19 21.28C10.05 21.63 10.17 21.64 7.92 21.21C7.53 21.13 6.93 21.02 6.60 20.96C6.12 20.87 5.83 20.74 5.21 20.36C4.08 19.68 3.25 18.80 2.59 17.62C2.10 16.74 2.08 16.68 2.00 15.83C1.95 15.35 1.80 14.57 1.66 14.09C1.44 13.31 1.42 13.11 1.42 12.00C1.42 10.89 1.44 10.69 1.66 9.91C1.80 9.43 1.95 8.65 1.99 8.16C2.04 7.68 2.12 7.18 2.16 7.05C2.31 6.67 3.22 5.23 3.56 4.86C4.12 4.24 5.47 3.13 5.80 3.01C5.98 2.95 6.52 2.72 7.01 2.49C7.86 2.10 7.93 2.08 9.05 1.98C10.48 1.85 11.99 1.85 13.61 1.97C14.75 2.06 14.90 2.09 15.36 2.34C15.65 2.49 16.24 2.79 16.68 3.02C18.26 3.82 18.99 4.65 20.28 7.12C20.83 8.17 20.92 8.39 21.00 9.01C21.05 9.39 21.17 9.91 21.25 10.16C21.34 10.42 21.53 11.11 21.68 11.71L21.96 12.79L21.96 16.62L21.96 20.46L21.68 21.42C21.53 21.94 21.33 22.59 21.24 22.85C21.16 23.11 21.05 23.67 21.00 24.10C20.94 24.67 20.85 24.99 20.68 25.33C20.55 25.59 20.24 26.19 19.99 26.67C19.03 28.52 18.42 29.21 17.03 29.99C16.72 30.16 16.24 30.44 15.97 30.61C15.64 30.81 15.31 30.93 14.90 31.00C14.57 31.06 14.04 31.20 13.71 31.32C13.16 31.52 13.02 31.53 11.25 31.55C10.22 31.56 9.24 31.55 9.08 31.53ZM12.38 13.40C12.69 13.19 12.86 12.99 13.06 12.60C13.37 12.00 13.39 11.71 13.20 11.10C12.54 9.07 9.88 9.43 9.69 11.58C9.65 11.99 9.68 12.11 9.93 12.58C10.31 13.32 10.81 13.67 11.50 13.67C11.90 13.67 12.05 13.62 12.38 13.40Z","a":2,"b":22}};
  const drawNum = (svg, v, digits) => {
    const s = String(v).padStart(digits, '0').split('');
    let x = 0, paths = '';
    s.forEach(c => { const g = G[c]; paths += `<path transform="translate(${(x - g.a).toFixed(2)} 0)" d="${g.d}"/>`; x += (g.b - g.a) + 1.6; });
    svg.setAttribute('viewBox', `0 3 ${x - 1.6} 30`); svg.setAttribute('preserveAspectRatio', 'xMinYMid meet');
    svg.innerHTML = paths;
  };
  $$('.num').forEach(n => {
    const svg = $('.num__run', n), end = +n.dataset.v;
    drawNum(svg, 0, 2);
    new IntersectionObserver((es, o) => es.forEach(e => {
      if (!e.isIntersecting) return; o.disconnect();
      if (reduce) return;
      n.classList.add('run');
      const t0 = performance.now() + 350, dur = 1500;
      const step = t => {
        const p = clamp((t - t0) / dur, 0, 1), k = 1 - Math.pow(1 - p, 3);
        drawNum(svg, Math.round(end * k), 2);
        if (p < 1) requestAnimationFrame(step); else n.classList.remove('run');
      };
      requestAnimationFrame(step);
    }), { rootMargin: '0px 0px -12% 0px' }).observe(n);
  });
  $$('.tab').forEach(t => io.observe(t));

  /* ---------- pinned photo rows: vertical scroll moves them sideways ---------- */
  const rows = $$('.hz').map(hz => ({ hz, pin: $('.hz__pin', hz), track: $('.hz__track', hz), dist: 0, on: false }));
  const measureRows = () => rows.forEach(r => {
    r.on = !reduce; r.hz.classList.toggle('hz--native', !r.on);
    if (!r.on) { r.hz.style.height = ''; r.track.style.transform = ''; return; }
    r.dist = Math.max(0, r.track.scrollWidth - root.clientWidth);
    r.hz.style.height = (r.pin.offsetHeight + r.dist + (innerHeight - navH() - r.pin.offsetHeight) * 0) + 'px';
  });
  const updateRows = () => rows.forEach(r => {
    if (!r.on) return;
    const top = parseFloat(getComputedStyle(r.pin).top) || navH();
    const p = clamp((top - r.hz.getBoundingClientRect().top) / (r.dist || 1), 0, 1);
    r.track.style.transform = `translate3d(${(-p * r.dist).toFixed(1)}px,0,0)`;
  });
  const rowAt = y => rows.find(r => { if (!r.on) return false; const b = r.pin.getBoundingClientRect(), h = r.hz.getBoundingClientRect(); return h.top < b.top + 1 && h.bottom > b.bottom - 1 && y >= b.top && y <= b.bottom; });
  addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !rowAt(e.clientY)) return;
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

  /* ---------- bottom section nav ---------- */
  const snav = $('#snav'), sTrack = $('#snavTrack');
  const secs = []; const seen = new Set();
  $$('[data-nav]').forEach(el => { const n = el.dataset.nav; if (seen.has(n)) return; seen.add(n); secs.push({ n, el }); });
  let cur = -1;
  const jumpTo = i => { i = clamp(i, 0, secs.length - 1); glide(i === 0 ? 0 : secs[i].el.getBoundingClientRect().top + scrollY - navH() + 1); };
  secs.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.n; b.addEventListener('click', () => jumpTo(i)); sTrack.appendChild(b); s.b = b; });
  $('.snav__ar--l').addEventListener('click', () => jumpTo(cur - 1));
  $('.snav__ar--r').addEventListener('click', () => jumpTo(cur + 1));
  const setCur = i => {
    if (i === cur) return; cur = i;
    secs.forEach((s, k) => {
      const d = Math.abs(k - i);
      s.b.classList.toggle('is-on', d === 0);
      s.b.style.setProperty('--o', [1, .5, .22, .07][Math.min(d, 3)]);
      s.b.style.setProperty('--s', [1.1, .94, .88, .84][Math.min(d, 3)]);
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

  let ticking = false;
  const frame = () => { ticking = false; updateRows(); updateSnav(); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  const measure = () => { setVw(); measureRows(); cur = -1; frame(); };
  addEventListener('resize', measure); addEventListener('load', measure);
  $$('.hz img').forEach(im => im.complete || im.addEventListener('load', measure, { once: true }));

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
  measure();
  $('#toTop').addEventListener('click', e => { e.preventDefault(); glide(0); });
})();
