// Головна: 8 напрямків рядками, відкритий лише один
(() => {
  const rows = [...document.querySelectorAll('.dr-row')];
  const set = (r, o) => { r.classList.toggle('open', o); r.querySelector('.dr-btn').setAttribute('aria-expanded', o); r.querySelector('.dr-body').inert = !o; };
  rows.forEach(r => r.querySelector('.dr-btn').addEventListener('click', () => { const o = !r.classList.contains('open'); rows.forEach(x => set(x, x === r && o)); }));
  // опис напрямку розбивається на рядки (як splitLines на еталоні), щоб рядки виростали знизу вгору
  const mq = matchMedia("(min-width:901px) and (hover:hover)");
  const split = p => {
    const text = p.dataset.text || (p.dataset.text = p.textContent.trim());
    p.classList.remove("dr-split"); p.textContent = "";
    if (!mq.matches) { p.textContent = text; return; }
    const ws = text.split(/\s+/).map(w => { const s = document.createElement("span"); s.textContent = w; s.style.display = "inline-block"; p.append(s, " "); return s; });
    const lines = []; let top = null;
    ws.forEach(s => { if (top === null || Math.abs(s.offsetTop - top) > 4) { lines.push([]); top = s.offsetTop; } lines.at(-1).push(s.textContent); });
    p.textContent = "";
    lines.forEach((l, i) => { const o = document.createElement("span"), n = document.createElement("span"); o.className = "l"; n.textContent = l.join(" ") + " "; n.style.setProperty("--i", i); o.append(n); p.append(o); });
    p.classList.add("dr-split");
  };
  const ls = [...document.querySelectorAll(".dr-l")], run = () => ls.forEach(split);
  run(); document.fonts.ready.then(run); let vw = innerWidth; addEventListener("resize", () => { if (innerWidth !== vw) { vw = innerWidth; run(); } });
  // картка в «Популярних процедурах» відкриває свій напрямок у списку нижче
  document.querySelectorAll(".dir[data-go]").forEach(a => a.addEventListener("click", () => { const b = document.querySelector('.dr-btn[aria-controls="dr-' + a.dataset.go + '"]'); const r = b && b.closest(".dr-row"); if (r && !r.classList.contains("open")) setTimeout(() => b.click(), 350); }));
  // клік поза блоком напрямків закриває відкритий напрямок (крім вікон, що відкриваються з нього)
  document.addEventListener("click", e => { if (e.target.closest(".dr, dialog, .cur")) return; if (document.querySelector("dialog[open]")) return; rows.forEach(x => set(x, false)); });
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

// наш курсор над стрічками «До і після» та «Лікарі» перетворюється на плашку «Тягніть» (стилі .cur.drag у services.css)
(() => {
  const cur = document.querySelector(".cur"); if (!cur) return;
  const Z = ".res-row, .team";
  // стан плашки перераховуємо не лише при русі миші, а й при скролі, коли під курсором їде інша секція
  let px = -1, py = -1, raf = 0;
  const upd = () => { raf = 0; if (px < 0) return; const t = document.elementFromPoint(px, py); cur.classList.toggle("drag", !!(t && t.closest(Z) && !t.closest("a,button"))); };
  const ask = () => { if (!raf) raf = requestAnimationFrame(upd); };
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; px = e.clientX; py = e.clientY; ask(); }, { passive: true });
  addEventListener("scroll", ask, { passive: true, capture: true });
  addEventListener("wheel", ask, { passive: true });
  document.addEventListener("pointerleave", () => { px = py = -1; cur.classList.remove("drag", "press"); });
  addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && cur.classList.contains("drag")) cur.classList.add("press"); });
  addEventListener("pointerup", () => cur.classList.remove("press"));
})();
