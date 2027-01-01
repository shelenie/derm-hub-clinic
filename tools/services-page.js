  // меню, форма, футер і політика працюють із redesign.js, як на головній
  const html = document.documentElement;

  // вікно процедури: у кожної своя адреса (#slug), тому посилання можна надіслати, а «Назад» закриває вікно
  const by = {}; PRICES.forEach(d => d.cards.forEach(c => by[c.slug] = c));
  const fixOld = () => { const n = OLD_SLUG[location.hash.slice(1)]; if (n) history.replaceState(null, '', '#' + n); }; fixOld();   // старі адреси → нові
  const modal = document.createElement('dialog'); modal.className = 'svc-modal sp-modal';
  modal.innerHTML = '<div class="sm-bar"><span class="cat"></span><button type="button" class="pol-x" aria-label="Закрити"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="svc-detail"></div>';
  document.body.append(modal);
  const inner = modal.querySelector('.svc-detail'); let pushed = false;
  // карусель рілсів і фото (about.gal): стрілки з колом і перетягування ті самі, що на головній; натиснули — відкривається повний розмір
  const view = document.createElement('dialog'); view.className = 'reel gal-view'; view.setAttribute('aria-label', 'Перегляд');
  view.innerHTML = '<video playsinline controls controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback loop preload="none"></video><img alt="" draggable="false"><button type="button" class="pol-x" aria-label="Закрити"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
    '<button type="button" class="rbtn gv-p" aria-label="Попереднє"><i class="arw arw-l" aria-hidden="true"></i></button><button type="button" class="rbtn gv-n" aria-label="Наступне"><i class="arw" aria-hidden="true"></i></button>';
  document.body.append(view);
  const [vid, pic, , vPrev, vNext] = view.children; let set = [], ars = [], at = 0;
  view.addEventListener('click', e => {   // клік повз кадр закриває вікно, а промах поруч зі стрілкою (до 60 px) гортає
    if (e.target.closest('.pol-x')) return view.close();
    if (e.target !== view) return;
    const near = [...view.querySelectorAll('.rbtn')].findIndex(b => { const r = b.getBoundingClientRect(); return r.width && e.clientX > r.left - 60 && e.clientX < r.right + 60 && e.clientY > r.top - 60 && e.clientY < r.bottom + 60; });
    if (near < 0) view.close(); else go(near ? 1 : -1);
  });
  // звук зупиняємо за атрибутом open, а не за подією close: подія може запізнитися, коли вкладка не у фокусі
  new MutationObserver(() => { if (!view.open) { vid.pause(); vid.removeAttribute('src'); vid.load(); } }).observe(view, { attributes: true, attributeFilter: ['open'] });
  const show = i => {
    at = i; const [img, video, name] = set[i];
    vid.pause(); view.classList.toggle('is-pic', !video); view.setAttribute('aria-label', name);
    if (video) { vid.style.setProperty("--va", ars[i].toFixed(4)); if (img) vid.poster = img; else vid.removeAttribute('poster'); vid.src = video; vid.muted = false; } else { vid.removeAttribute('src'); vid.load(); pic.src = img; pic.alt = name; }
    vPrev.disabled = !i; vNext.disabled = i === set.length - 1; navRing(view, (i + 1) / set.length);
    if (!view.open) view.showModal();
    if (video) vid.play().catch(() => {});
  };
  const go = d => { if (set[at + d]) show(at + d); };
  vPrev.onclick = () => go(-1); vNext.onclick = () => go(1);
  view.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); go(d); } }, true);
  let sx = null, sy = 0;   // на телефоні гортаємо пальцем
  view.addEventListener('touchstart', e => { const t = e.touches[0]; sx = e.touches.length === 1 ? t.clientX : null; sy = t.clientY; }, { passive: true });
  view.addEventListener('touchend', e => { if (sx === null) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1); }, { passive: true });
  // мишкою кадр тягнеться за курсором; після 60 px вмикається наступний. Смугу керування відео не чіпаємо
  let mx = null, moved = false; const slide = x => [vid, pic].forEach(n => { n.style.transform = x ? `translateX(${x}px)` : ''; });
  view.addEventListener('pointerdown', e => {
    moved = false; if (e.pointerType !== 'mouse' || e.button || e.target.closest('button')) return;
    if (e.target === vid && e.clientY > vid.getBoundingClientRect().bottom - 80) return;
    mx = e.clientX;
  });
  addEventListener('pointermove', e => { if (mx === null) return; const dx = e.clientX - mx; if (!moved && Math.abs(dx) < 6) return; moved = true; view.classList.add('drag'); slide(dx * (set[at + (dx < 0 ? 1 : -1)] ? .6 : .15)); });
  const drop = e => { if (mx === null) return; const dx = e.clientX - mx; mx = null; view.classList.remove('drag'); slide(0); if (e.type === 'pointerup' && Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  view.addEventListener('click', e => { if (moved) { moved = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  const gallery = c => {
    const g = c.about && c.about.gal, box = inner.querySelector('.d-about'); if (!g || !box) return;
    box.classList.add('has-gal');
    box.insertAdjacentHTML('afterbegin', `<div class="gal"><div class="rail-nav"><button type="button" class="rbtn" aria-label="Назад"><i class="arw arw-l" aria-hidden="true"></i></button><button type="button" class="rbtn" aria-label="Далі"><i class="arw" aria-hidden="true"></i></button></div>` +
      `<div class="rail">${g.map(([img, video, name, pos]) => `<button type="button" class="gal-i${video ? ' v' : ''}" aria-label="${video ? 'Дивитися відео' : 'Відкрити фото'}: ${esc(name)}">${img ? `<img src="${img}" alt="" decoding="async"${pos ? ` style="object-position:${pos}"` : ''}>` : `<video src="${video}#t=0.5" muted playsinline preload="metadata" tabindex="-1"></video>`}${video ? '<i class="rw-play" aria-hidden="true"></i>' : ''}</button>`).join('')}</div></div>`);
    const nav = box.querySelector('.rail-nav'), r = box.querySelector('.rail'), [prev, next] = nav.children, items = [...r.children];
    const upd = () => {
      if (!r.clientWidth) return;   // вікно ще не відкрилося: міряти нічого
      const max = r.scrollWidth - r.clientWidth;
      nav.classList.toggle('none', max < 4); r.classList.toggle('fit', max < 4); prev.disabled = r.scrollLeft < 4; next.disabled = r.scrollLeft > max - 4;
      navRing(nav, r.scrollWidth ? (r.scrollLeft + r.clientWidth) / r.scrollWidth : 1); dimRail(r, .35);
    };
    const step = () => { const k = r.children; return k[Math.min(2, k.length - 1)].offsetLeft - k[0].offsetLeft; };   // два кадри за раз
    prev.onclick = () => r.scrollBy({ left: -step() }); next.onclick = () => r.scrollBy({ left: step() });
    r.addEventListener('scroll', upd, { passive: true }); new ResizeObserver(upd).observe(r);
    // формат картки — за самим файлом: вертикальне фото 3:4, вертикальне відео 9:16, горизонтальне ширше. Файл не відкрився — картку прибираємо
    const ar = items.map((_, k) => g[k][1] ? 9 / 16 : 2 / 3);
    items.forEach((n, k) => {
      const m = n.querySelector('img, video'), fit = () => { const w = m.naturalWidth || m.videoWidth, h = m.naturalHeight || m.videoHeight; if (!w) return; ar[k] = w / h; n.classList.toggle('wide', w > h * 1.15); upd(); };
      m.addEventListener(m.matches('img') ? 'load' : 'loadedmetadata', fit); if (m.complete || m.readyState > 0) fit();
      m.addEventListener('error', () => { n.remove(); upd(); });
    });
    dragScroll(r); items.forEach((b, i) => b.onclick = () => {
      const live = items.map((n, k) => k).filter(k => items[k].isConnected);
      set = live.map(k => g[k]); ars = live.map(k => ar[k]); view.classList.toggle('one', set.length < 2); view.style.setProperty('--ar', Math.max(...live.map(k => ar[k]))); show(live.indexOf(i));
    });
  };
  // акція з content/promo.json (поля спливаючого вікна): позначка в прайсі й блок у процедурі; після дати «до» зникає сама
  // акції (content/promo.json → offers): їх може бути кілька, зокрема кілька на одну процедуру
  let sales = [];
  const saleBlock = () => {
    const head = inner.querySelector('.d-head'); if (!head || inner.querySelector('.d-sale')) return;
    head.after(...sales.filter(s => s.slug === location.hash.slice(1)).map(({ title, d }) => {
      const mk = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; };
      const box = mk('div', 'd-sale'), top = mk('div', 'ds-h'), l = mk('div', 'ds-l'), r = mk('div', 'ds-r');
      const add = (to, cls, text) => { if (!say(text)) return; const p = mk('p', cls); say(text).split('**').forEach((s, i) => p.append(i % 2 ? mk('b', '', s) : s)); to.append(p); };
      top.append(mk('span', 'ds-tag', 'Акція')); add(top, 'eyebrow', say(d.until) && promoDate(say(d.until)));
      add(l, 'ds-t', d.text); add(l, 'ds-c', d.price); add(r, 'ds-n', d.note); add(r, 'ds-n', d.badge);
      const go = mk('a', 'btn btn-red btn-arrow ds-go'), arw = mk('i', 'arw');
      go.href = '#booking'; go.dataset.svc = title; Object.assign(go.dataset, saleData(d));
      arw.setAttribute('aria-hidden', 'true'); go.append(mk('span', '', 'Записатися'), arw);
      box.append(top, l, r, go);
      return box;
    }));
  };
  PROMO.then(({ offers }) => {
    (offers || []).forEach(d => {
      if (!d || d.enabled === false || !say(d.price) || say(d.until) && kyivToday() > say(d.until).slice(0, 10)) return;
      const c = Object.values(by).find(c => c.title === say(d.service)); if (c) sales.push({ title: c.title, slug: c.slug, d });
    });
    new Set(sales.map(s => s.slug)).forEach(slug => document.querySelectorAll(`.sp-c[data-slug="${slug}"]`).forEach(a => { const s = document.createElement('span'); s.className = 'sp-sale'; s.textContent = 'Акція'; a.classList.add('has-sale'); a.prepend(s); }));
    saleBlock();
  });
  const sync = () => {
    fixOld();
    const c = by[location.hash.slice(1)];
    if (!c) { if (modal.open) modal.close(); return; }
    inner.innerHTML = detail(c); gallery(c); saleBlock(); modal.querySelector(':scope > .d-foot')?.remove(); modal.append(inner.querySelector('.d-foot')); modal.querySelector('.cat').textContent = c.cat; modal.setAttribute('aria-label', c.title);
    if (!modal.open) modal.showModal(); inner.scrollTop = 0; html.classList.add('modal-open');
  };
  modal.addEventListener('close', () => {
    if (modal.open) return;   // подія запізнилася, а вже відкрито іншу процедуру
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

  // відео на першому екрані грає, лише поки його видно
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const vio = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => { if (isIntersecting) v.play().catch(() => {}); else v.pause(); }));
    document.querySelectorAll('.sp-vid video').forEach(v => vio.observe(v));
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
