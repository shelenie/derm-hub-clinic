  // меню, форма, футер і політика працюють із redesign.js, як на головній
  const html = document.documentElement;

  // вікно процедури: у кожної своя адреса (#slug), тому посилання можна надіслати, а «Назад» закриває вікно
  const by = {}; PRICES.forEach(d => d.cards.forEach(c => by[c.slug] = c));
  const modal = document.createElement('dialog'); modal.className = 'svc-modal sp-modal';
  modal.innerHTML = '<div class="sm-bar"><span class="cat"></span><button type="button" class="pol-x" aria-label="Закрити"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="svc-detail"></div>';
  document.body.append(modal);
  const inner = modal.querySelector('.svc-detail'); let pushed = false;
  const sync = () => {
    const c = by[location.hash.slice(1)];
    if (!c) { if (modal.open) modal.close(); return; }
    inner.innerHTML = detail(c); modal.querySelector(':scope > .d-foot')?.remove(); modal.append(inner.querySelector('.d-foot')); modal.querySelector('.cat').textContent = c.cat; modal.setAttribute('aria-label', c.title);
    if (!modal.open) modal.showModal(); inner.scrollTop = 0; html.classList.add('modal-open');
  };
  modal.addEventListener('close', () => {
    html.classList.remove('modal-open'); inner.innerHTML = '';
    if (!by[location.hash.slice(1)]) return;
    if (pushed) history.back(); else history.replaceState(null, '', location.pathname + location.search);
    pushed = false;
  });
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.pol-x, a[href="#booking"]')) modal.close(); });
  document.querySelectorAll('.sp-c').forEach(a => a.addEventListener('click', () => { pushed = true; }));
  addEventListener('hashchange', sync);
  const first = by[location.hash.slice(1)] && document.querySelector(`.sp-c[data-slug="${location.hash.slice(1)}"]`);
  if (first) first.scrollIntoView({ block: 'center', behavior: 'instant' });
  sync();

  // поява карток: піднімаються одна за одною, коли до них догортали
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { const t = e.target; t.style.setProperty('--d', i * 110 + 'ms'); t.classList.replace('wait', 'in'); io.unobserve(t); }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.sp-c, .sp-ph, .sp-st').forEach(a => { a.classList.add('wait'); io.observe(a); });
  }

  // відео на першому екрані й у заявці грають, лише поки їх видно
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const vio = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => { if (isIntersecting) v.play().catch(() => {}); else v.pause(); }));
    document.querySelectorAll('.sp-vid video, .bk-v video').forEach(v => vio.observe(v));
  }

  // меню напрямків: вигляд, стрілки й перетягування — з redesign.js, як на головній; тут лише стежимо, який напрямок на екрані
  const row = document.getElementById("svcTabs"), links = [...row.children], secs = links.map(a => document.getElementById(a.dataset.tab));
  let goal = null;   // поки сторінка їде до вибраного напрямку, проміжні не підсвічуємо
  const spy = () => {
    if (goal) { if (Math.abs(goal.getBoundingClientRect().top - parseFloat(getComputedStyle(html).scrollPaddingTop) - 16) > 4) return; goal = null; }   // 16 — scroll-margin-top у .sp-dir
    const y = innerHeight * .35; let n = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= y) n = i; });
    if (links[n].classList.contains("on")) return;
    links.forEach((a, i) => a.classList.toggle("on", i === n));
    row.scrollTo({ left: links[n].offsetLeft - (row.clientWidth - links[n].offsetWidth) / 2, behavior: "smooth" });
  };
  // стрілки гортають рядок назв, сторінка стоїть на місці; перейти до напрямку — клік по назві
  const nav = document.querySelector(".sp-nav .tabs-nav"), [prev, next] = nav.querySelectorAll(".rbtn"), EDGE = 32;   // 32 — згасання краю
  const edges = () => {
    const max = row.scrollWidth - row.clientWidth, x = row.scrollLeft; nav.classList.toggle("none", max < 4);
    prev.disabled = x < 4; next.disabled = x > max - 4; navRing(nav, (x + row.clientWidth) / row.scrollWidth);
  };
  const turn = d => {
    const R = row.getBoundingClientRect(), max = row.scrollWidth - row.clientWidth, box = links.map(a => a.getBoundingClientRect());
    // перша назва, яка не вмістилась; довшу за рядок удруге не беремо, інакше застрягнемо на ній
    const cut = d > 0 ? box.find(b => b.right > R.right - EDGE && b.left > R.left + EDGE + 4) : box.findLast(b => b.left < R.left + EDGE && b.right < R.right - EDGE - 4);
    let x = !cut ? (d > 0 ? max : 0) : row.scrollLeft + (d > 0 ? cut.left - R.left - EDGE : cut.right - R.right + EDGE);
    if (max - x < 60) x = max; if (x < 60) x = 0;
    row.scrollTo({ left: x, behavior: "smooth" });
  };
  prev.setAttribute("aria-label", "Гортати назад"); next.setAttribute("aria-label", "Гортати далі");
  prev.onclick = () => turn(-1); next.onclick = () => turn(1);
  row.addEventListener("scroll", edges, { passive: true }); addEventListener("resize", edges); document.fonts.ready.then(edges); edges();
  const free = () => { goal = null; };
  links.forEach((a, i) => a.addEventListener("click", () => { goal = secs[i]; }));
  ["wheel", "touchmove", "keydown", "pointerdown"].forEach(t => addEventListener(t, free, { passive: true }));
  addEventListener("scroll", spy, { passive: true }); addEventListener("resize", spy); spy();
