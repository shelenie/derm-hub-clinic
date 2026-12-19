// Головна: 8 напрямків рядками, відкритий лише один
(() => {
  const rows = [...document.querySelectorAll('.dr-row')];
  const set = (r, o) => { r.classList.toggle('open', o); r.querySelector('.dr-btn').setAttribute('aria-expanded', o); r.querySelector('.dr-body').inert = !o; };
  rows.forEach(r => r.querySelector('.dr-btn').addEventListener('click', () => { const o = !r.classList.contains('open'); rows.forEach(x => set(x, x === r && o)); }));
  // поява: рядки піднімаються один за одним, лінія під кожним домальовується
  const dr = document.querySelector(".dr");
  if (dr && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    dr.classList.add("anim");
    const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { e.target.style.setProperty("--d", i * 130 + "ms"); e.target.classList.add("in"); io.unobserve(e.target); }), { rootMargin: "0px 0px -14% 0px" });
    rows.forEach(r => io.observe(r));
  }
  // ціна у вікні обладнання веде на сторінку послуг
  const slug = {}; PRICES.forEach(d => d.cards.forEach(c => slug[c.title] = c.slug));
  document.addEventListener('click', e => { const b = e.target.closest('.eq-row'); if (b && slug[b.dataset.price]) { e.stopImmediatePropagation(); location.href = 'services.html#' + slug[b.dataset.price]; } }, true);
})();
