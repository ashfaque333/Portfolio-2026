/* More projects: cards rise in as they come into view */
(() => {
  const els = document.querySelectorAll('.more .rv');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
  els.forEach(e => io.observe(e));
})();

/* Skill filter: chips show only the projects that use that skill; ?skill=motion links straight to a filter */
(() => {
  const chips = [...document.querySelectorAll('.mp__chip')], items = [...document.querySelectorAll('.mp__i[data-tags]')];
  if (!chips.length) return;
  chips.forEach(c => { const f = c.dataset.f, n = f === 'all' ? items.length : items.filter(i => i.dataset.tags.split(' ').includes(f)).length; c.querySelector('i').textContent = n; });
  const apply = (f, push) => {
    chips.forEach(c => { const on = c.dataset.f === f; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    items.forEach(i => {
      const show = f === 'all' || i.dataset.tags.split(' ').includes(f);
      i.classList.toggle('is-out', !show); i.classList.remove('is-pop'); i.style.order = (f !== 'all' && i.dataset['o' + f[0].toUpperCase() + f.slice(1)]) || '';
      if (show) { i.classList.add('in'); void i.offsetWidth; i.classList.add('is-pop'); }
    });
    if (push) { const u = new URL(location.href); f === 'all' ? u.searchParams.delete('skill') : u.searchParams.set('skill', f); history.replaceState(null, '', u); }
  };
  chips.forEach(c => c.addEventListener('click', () => apply(c.dataset.f, true)));
  const q = new URLSearchParams(location.search).get('skill');
  if (q && chips.some(c => c.dataset.f === q)) apply(q, false);
})();
