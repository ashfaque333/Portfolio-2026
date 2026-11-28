/* More projects: cards rise in as they come into view */
(() => {
  const els = document.querySelectorAll('.more .rv');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
  els.forEach(e => io.observe(e));
})();
