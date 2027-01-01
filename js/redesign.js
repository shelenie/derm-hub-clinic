// тестові режими для діагностики: ?seq=0 — хіро без покадрової анімації, ?glass=0 — без ефекту розмитого скла
const QS = new URLSearchParams(location.search);

// КРОКИ ДОГЛЯДУ пірамідою, як у референсі: у кожному поверсі назва й короткий опис, номер активного кроку розгортається в плашку з частотою.
// Будується зі сходинок у розмітці (вони ж — запасний варіант без JS і за ?steps=stairs)
(() => {
  if (QS.get('steps') === 'stairs') return;
  const sec = document.getElementById('care-plan'), ab = sec && sec.querySelector('.ab-pyr'), cpa = ab && ab.querySelector('.cpa'); if (!cpa) return;
  document.documentElement.classList.add('v-pyr');
  const D = [...cpa.querySelectorAll('.cpa-step')].map(s => ({ n: s.querySelector('.cpa-n').textContent, ic: s.querySelector('.cpa-ic').outerHTML, b: s.querySelector('b').textContent, d: s.querySelector('.cpa-body > span').textContent, f: s.querySelector('em').textContent }));
  const N = D.length, W = 1000, H = 800, G = 8;
  const geo = k => { const t = H * (N - 1 - k) / N + (k < N - 1 ? G / 2 : 0), b = H * (N - k) / N - (k ? G / 2 : 0), m = (t + b) / 2; return { t, b, m }; };
  const pts = (y, w) => [W / 2 - w / 2, y, W / 2 + w / 2, y];
  const svg = D.map((_, k) => { const { t, b } = geo(k), wt = t / H * W, wb = b / H * W, [x1, , x2] = pts(t, wt), [x3, , x4] = pts(b, wb);
    return `<polygon class="pyr-p" data-k="${k}" points="${x3},${b} ${x1},${t} ${x2},${t} ${x4},${b}" vector-effect="non-scaling-stroke"/>`; }).join('');
  const tiers = D.map((s, k) => { const { t, b, m } = geo(k); return `<button type="button" class="pyr-t${k === N - 1 ? ' top' : ''}" data-k="${k}" data-n="${+s.n}" style="--k:${k};top:${t / H * 100}%;height:${(b - t) / H * 100}%;--w:${m / H}" aria-label="${s.n}. ${s.b}: ${s.d}. ${s.f}">${s.ic}<b>${s.b}</b>${k === N - 1 ? '' : `<span class="pyr-d">${s.d}</span>`}</button>`; }).join('');
  const badges = D.map((s, k) => { const { m } = geo(k), r = k % 2, x = 50 + (r ? 1 : -1) * m / H * 50;
    const sp = s.f.search(/[:,]/), f1 = sp > 0 ? s.f.slice(0, sp) : s.f, f2 = sp > 0 ? s.f.slice(sp) : '';   // «Щодня: ранок і вечір» можна розділити на дві плашки
    return `<i class="pyr-b ${r ? 'r' : 'l'}" data-k="${k}" data-x="${x}" style="--k:${k};--x:${x}%;top:${m / H * 100}%" aria-hidden="true"><span class="pb-n">${+s.n}</span><span class="pb-f"><span><span class="f1">${f1}</span><span class="f2">${f2}</span></span></span></i>` +
      (f2 ? `<i class="pyr-b2 ${r ? 'l' : 'r'}" data-k="${k}" style="--k:${k};--x:${100 - x}%;top:${m / H * 100}%" aria-hidden="true"><span class="pb-f"><span><span class="ft">${f2.replace(/^[:,]\s*/, '')}</span></span></span></i>` : ''); }).join('');
  const pyr = document.createElement('div'); pyr.className = 'pyr';
  pyr.innerHTML = `<div class="pyr-fig"><svg class="pyr-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${svg}</svg>${tiers}${badges}</div><ol class="pyr-l">${D.map((s, k) => `<li data-k="${k}"><i aria-hidden="true">${+s.n}</i><div><b>${s.b}</b><span>${s.d}</span><em>${s.f}</em></div></li>`).join('')}</ol>`;   // .pyr-l — телефон: у поверхах лише номери, описи списком нижче
  ab.append(pyr);
  const fig = pyr.firstChild;
  // на комп'ютері вершина піраміди стоїть на рівні заголовка «Кроки догляду»
  const h2 = sec.querySelector('.h-l'), copy = sec.querySelector('.pyr-copy');
  const align = () => { if (innerWidth < 901 || !h2) { pyr.style.paddingTop = ''; return; }
    const cs = getComputedStyle(h2), fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || fs * 1.1;
    pyr.style.paddingTop = Math.max(0, h2.getBoundingClientRect().top - copy.getBoundingClientRect().top + (lh - fs) / 2 + fs * .12).toFixed(1) + 'px'; };
  // плашка з частотою розгортається назовні, до краю екрана. Не влазить — ділимо її на дві (з номером і навпроти, на тому самому рівні);
  // не влазять і вони (телефон) — плашка розгортається всередину, поверх краю поверху
  const side = () => { const L = 14, R = document.documentElement.clientWidth - 14, f = fig.getBoundingClientRect();
    fig.querySelectorAll('.pyr-b').forEach(b => { const x = f.left + f.width * b.dataset.x / 100, half = b.offsetHeight / 2, r = b.classList.contains('r');
      const room = r ? R - x - half : x - half - L, room2 = r ? (f.right - (x - f.left)) - half - L : R - (f.right - (x - f.left)) - half;
      const full = b.querySelector('.f1').offsetWidth + b.querySelector('.f2').offsetWidth + 28, m = fig.querySelector(`.pyr-b2[data-k="${b.dataset.k}"]`);
      const p1 = b.querySelector('.f1').offsetWidth + 28, p2 = m ? m.querySelector('.ft').offsetWidth + 36 : 1e9;
      const split = full > room && p1 <= room && p2 <= room2;
      b.classList.toggle('split', split); m && m.classList.toggle('split', split); b.classList.toggle('flip', full > room && !split); }); };
  const lay = () => { align(); side(); };
  lay(); addEventListener('resize', lay); document.fonts && document.fonts.ready.then(lay);
  let cur = -1, timer = 0, hold = false;
  const set = k => { if (k === cur) return; cur = k; pyr.querySelectorAll('[data-k]').forEach(e => e.classList.toggle('on', +e.dataset.k === k)); };
  const auto = () => { clearTimeout(timer); if (!hold) timer = setTimeout(() => { set((cur + 1) % N); auto(); }, 2800); };
  fig.querySelectorAll('.pyr-t').forEach(t => { const k = +t.dataset.k;
    t.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hold = true; clearTimeout(timer); set(k); } });
    t.addEventListener('click', () => { hold = true; clearTimeout(timer); set(k); }); t.addEventListener('focus', () => { hold = true; clearTimeout(timer); set(k); }); });
  fig.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hold = false; auto(); } });
  set(0);
  const go = () => { sec.classList.add('cp-in'); fig.classList.add('in'); setTimeout(() => { fig.classList.add('done'); side(); }, 1600); auto(); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { sec.classList.add('cp-in'); fig.classList.add('in', 'done'); return; }
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { setTimeout(go, 200); o.disconnect(); } }), { threshold: .3 }).observe(fig);
})();

// ціни не розриваються: «від 1 900 грн» / «from UAH 1 900» — пробіли всередині ціни стають нерозривними (і в тексті, який з'являється пізніше)
(() => {
  const NB = '\u00A0', fix = s => s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1' + NB).replace(/(^|[\s(])(від|from|UAH|грн) (?=\d)/g, '$1$2' + NB).replace(/(\d) (?=(грн|UAH)\b)/g, '$1' + NB);
  const walk = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!/\d/.test(n.data)) continue; const v = fix(n.data); if (v !== n.data) n.data = v; } };
  walk(document.body);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) walk(n); else if (n.nodeType === 3 && /\d/.test(n.data)) { const v = fix(n.data); if (v !== n.data) n.data = v; } }))).observe(document.body, { childList: true, subtree: true });
})();
if (QS.get('glass') === '0') document.documentElement.classList.add('noglass');
if (QS.get('seq') === '0') { document.documentElement.classList.add('noseq'); const c = document.querySelector('canvas.hero-canvas'); if (c) c.remove(); }
// Емблема як вивіска на фасаді: білий диск, DERM HUB дідонним серифом в один рядок,
// по колу гротеском «your beauty is health •» без розриву (textLength = довжина кола).
// Пропорції зняті з фото вивіски: ширина слова ≈ 50% діаметра, висота літер по колу ≈ 0,6 висоти великих літер слова.
// data-word — ширина слова як частка діаметра (для маленьких емблем трохи більша, щоб читалось).
function drawEmblems() {
  const cv = document.createElement('canvas').getContext('2d');
  document.querySelectorAll('.emblem').forEach((el, i) => {
    const s = +el.dataset.size || 150;
    if (el.dataset.variant === 'red') return drawRed(el, s, i);
    const wordW = s * (+el.dataset.word || 0.5);
    cv.font = '500 100px "Playfair Display"';
    const wordFs = 100 * wordW / cv.measureText('DERM HUB').width;   // кегль слова під потрібну ширину
    const capH = wordFs * 0.708;                                       // висота великих літер Playfair
    const ringFs = Math.max(capH * 0.6 / 0.72, 3.2) * (+el.dataset.ring || 1);                   // висхідні Montserrat ≈ 0,72 кегля
    const r = s / 2 - s * 0.045 - ringFs * 0.72;                       // базова лінія напису по колу
    const len = (2 * Math.PI * r).toFixed(1);
    // скільки разів уміщується слоган зі звичайним трекінгом (як на вивісці — щільно, без великих проміжків)
    const unit = 'your beauty is health\u00A0·\u00A0';
    cv.font = `500 ${ringFs}px Montserrat`;
    const unitW = cv.measureText(unit).width + unit.length * ringFs * 0.06;
    const reps = Math.max(1, Math.round(len / unitW));
    const id = 'ring' + i;
    el.style.width = el.style.height = s + 'px';
    el.innerHTML =
      `<svg viewBox="0 0 ${s} ${s}" aria-hidden="true"><defs><path id="${id}" d="M${s/2},${s/2} m-${r},0 a${r},${r} 0 1,1 ${2*r},0 a${r},${r} 0 1,1 -${2*r},0"/></defs>` +
      `<text style="font-family:Montserrat,sans-serif;font-size:${ringFs.toFixed(2)}px;font-weight:500;fill:#2B2A29"><textPath href="#${id}" textLength="${len}" lengthAdjust="spacing">${unit.replace("·", "<tspan font-weight=\"600\">·</tspan>").repeat(reps)}</textPath></text></svg>` +
      `<span class="word" style="font-size:${wordFs.toFixed(2)}px">DERM HUB</span>`;
  });
}
// червона версія, як аватар в Instagram: червоний диск, DERM / HUB гротеском у два рядки, білий напис по колу
function drawRed(el, s, i) {
  const cv = document.createElement('canvas').getContext('2d');
  cv.font = '600 100px Montserrat';
  const wordFs = 100 * (s * 0.5) / cv.measureText('DERM').width;
  const ringFs = Math.max(s * 0.062, 3);
  const r = s / 2 - s * 0.05 - ringFs * 0.72;
  const len = (2 * Math.PI * r).toFixed(1);
  const unit = 'your beauty is health\u00A0·\u00A0';
  cv.font = `400 ${ringFs}px Montserrat`;
  const reps = Math.max(1, Math.round(len / (cv.measureText(unit).width + unit.length * ringFs * 0.06)));
  const id = 'ringr' + i;
  el.style.width = el.style.height = s + 'px';
  el.classList.add('red');
  el.innerHTML =
    `<svg viewBox="0 0 ${s} ${s}" aria-hidden="true"><defs><path id="${id}" d="M${s/2},${s/2} m-${r},0 a${r},${r} 0 1,1 ${2*r},0 a${r},${r} 0 1,1 -${2*r},0"/></defs>` +
    `<text style="font-family:Montserrat,sans-serif;font-size:${ringFs.toFixed(2)}px;font-weight:400;fill:#fff"><textPath href="#${id}" textLength="${len}" lengthAdjust="spacing">${unit.replace("·", "<tspan font-weight=\"600\">·</tspan>").repeat(reps)}</textPath></text></svg>` +
    `<span class="word" style="font-size:${wordFs.toFixed(2)}px">DERM<br>HUB</span>`;
}
Promise.all([document.fonts.load('500 20px "Playfair Display"'), document.fonts.load('600 20px Montserrat')]).then(drawEmblems, drawEmblems);


// ПОСЛУГИ І ЦІНИ — малюємо з js/prices.js
(function renderServices() {
  const tabsEl = document.getElementById('svcTabs'), panelsEl = document.getElementById('svcPanels');
  if (!tabsEl || !panelsEl || !window.PRICES) return;   // на сторінці послуг меню готове в розмітці
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const fmt = n => n.toLocaleString('uk-UA').replace(/\s/g, ' ');
  const CUR = 'грн', FROM = 'від'; const nums = p => p == null ? [] : typeof p === 'number' ? [p] : (String(p).replace(/(\d)\s(\d)/g, '$1$2').match(/\d+/g) || []).map(Number);
  const price = (p, cur = CUR) => p == null ? '<span class="na">—</span>' : `${typeof p === 'number' ? fmt(p) : esc(p)}&nbsp;${cur}`;
  const allNums = c => [...(c.matrix ? c.matrix.rows.flatMap(r => r.slice(2).flatMap(nums)) : []), ...(c.groups || []).filter(g => !g.extra).flatMap(g => g.rows.flatMap(r => nums(r.price)))];
  const span = c => {
    const ns = allNums(c);
    const lo = c.range ? c.range[0] : c.from ?? Math.min(...ns);
    const hi = c.range ? c.range[1] : c.from ? null : Math.max(...ns);
    return { lo, hi };
  };
  const detail = c => {
    const { lo, hi } = span(c);
    let body = '';
    if (c.matrix) {
      body = `<div class="d-matrix"><table><thead><tr><th>${esc(c.matrix.head || 'Консультація')}</th>${c.matrix.cols.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>` +
        c.matrix.rows.map(r => `<tr><td>${esc(r[0])}${r[1] ? `<small>${esc(r[1])}</small>` : ''}</td>${r.slice(2).map(p => p == null ? '<td><span class="na">—</span></td>' : `<td>${typeof p === 'number' ? fmt(p) : esc(p).replace(/\d+/, d => fmt(+d))}&nbsp;${CUR}</td>`).join('')}</tr>`).join('') +
        `</tbody></table></div>`;
    }
    if (c.groups) {
      body += `<div class="d-cols${c.cols3 ? ' c3' : ''}">` + c.groups.map(g =>
        `<div class="${g.wide ? 'wide' : ''}"><h4>${esc(g.h)}</h4>${g.sub ? `<p class="d-sub">${esc(g.sub)}</p>` : ''}<ul class="pr">` +
        g.rows.map(r => `<li><span>${esc(r.name)}${r.note ? `<small>${esc(r.note)}</small>` : ''}</span><b>${price(r.price, c.cur)}</b></li>`).join('') +
        `</ul></div>`).join('') + `</div>`;
      if (c.matrix) body = body.replace('<div class="d-cols', '<div class="d-cols d-after');
    }
    const ab = c.about;
    const media = !ab || ab.gal ? '' : ab.video ? `<video class="d-media" src="${ab.video}" poster="${ab.photo}" muted loop autoplay playsinline aria-hidden="true"></video>` :
      (ab.photo || c.ph) ? `<img class="d-media${(ab.photo || '').includes('/ba-') ? ' ba-full' : ''}" src="${ab.photo || c.ph}" alt=""${ab.pos ? ` style="object-position:${ab.pos}"` : ''}>` : '';
    const about = ab ? `<div class="d-about${media ? ' has-photo' : ''}">${media}<div class="d-about-t">${ab.text ? `<p>${esc(ab.text)}</p>` : ''}` +
      (ab.list ? `${ab.title ? `<h4>${esc(ab.title)}</h4>` : ''}<ul class="d-list">${ab.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') +
      (ab.foot ? `<p class="d-about-f">${esc(ab.foot)}</p>` : '') + `</div></div>` : '';
    // під цінами: як проходить, результат, догляд після, протипоказання
    const val = v => Array.isArray(v) ? `<ul>${v.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(v)}</p>`;
    const sect = a => (a.steps ? `<h4>${esc(a.stepsTitle || 'Як проходить')}</h4><ol class="d-steps">${a.steps.map(([h, t]) => `<li><b>${esc(h)}</b><p>${esc(t)}</p></li>`).join('')}</ol>` : '') +
      `<div class="d-facts">${[...(a.facts || []), ['Результат', a.result], [a.afterTitle || 'Після процедури', a.after]].filter(x => x[1]).map(([h, t]) => `<div><h4>${esc(h)}</h4>${val(t)}</div>`).join('')}` +
      `${a.no ? `<div><h4>Протипоказання</h4>${val(a.no)}<p class="d-no">${esc(a.noFoot || 'Повний перелік уточнить лікар.')}</p></div>` : ''}</div>`;
    // more — друга процедура в тій самій картці (плазмотерапія і DermaPen)
    const m = ab && ab.more;
    const how = ab && (ab.steps || ab.facts) ? `<div class="d-how">${sect(ab)}</div>` +
      (m ? `<div class="d-how d-more"><h4 class="d-more-h">${esc(m.h)}</h4><p>${esc(m.text)}</p><h5>${esc(m.title)}</h5><ul class="d-list">${m.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${sect(m)}</div>` : '') +
      (ab.qa ? `<div class="d-how d-how-qa"><div class="d-qa"><h4>Часті питання</h4>${ab.qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div>` : '') : '';
    const notes = (c.notes || []).map(n => `<li>${esc(n)}</li>`).join('');
    return `<div class="d-head"><div><span class="cat">${esc(c.cat)}</span><h3>${esc(c.title)}</h3></div>` +
      `<div class="d-range">${hi && hi !== lo ? `${fmt(lo)} – ${fmt(hi)}` : `${FROM} ${fmt(lo)}`}&nbsp;${c.cur || CUR}</div></div>` + about + body + how +
      `<div class="d-foot">${notes ? `<ul class="d-notes">${notes}</ul>` : '<span></span>'}<a class="btn btn-red btn-arrow" href="#booking" data-svc="${esc(c.title)}"><span>Записатися<span class="d-what">: ${esc(c.title.toLowerCase())}</span></span><i class="arw" aria-hidden="true"></i></a></div>`;
  };
  tabsEl.innerHTML = PRICES.map((t, i) =>
    `<button type="button" role="tab" class="tab${i ? '' : ' on'}" data-tab="${t.id}" aria-selected="${!i}"><span>${esc(t.tab)}</span></button>`).join('');
  panelsEl.innerHTML = PRICES.map((t, i) => {
    const rest = (3 - t.cards.length % 3) % 3 || 3;   // ряди по 3 картки; підказка займає рівно те, що лишилось
    const nb = s => s.replace(/(^|\s)([зЗвВуУіІйЙаАоОїЇ]|та)\s/g, '$1$2\u00a0');
    const cards = t.cards.map((c, j) => {
      const lo = c.first || span(c).lo;
      return `<article class="svc" data-i="${j}" role="button" tabindex="0" aria-expanded="false"><div><span class="cat">${esc(c.cat)}</span><h3>${nb(esc(c.title)).replace('Внутрішньовог', 'Внутрішньо&shy;вог')}</h3><p>${nb(esc(c.short))}</p></div>` +
        `<div class="foot"><span class="price"><small>${FROM}</small>${fmt(lo)}&nbsp;${c.cur || CUR}</span><span class="svc-x" aria-hidden="true"></span></div>${(c.ph || c.about && c.about.photo) ? `<span class="svc-ph" aria-hidden="true"><img src="${c.ph || c.about.photo}" alt="" loading="lazy" decoding="async"${!c.ph && c.about.pos ? ` style="object-position:${c.about.pos}"` : ''}></span>` : ''}</article>`;
    }).join('');
    const filler = !rest ? '' : `<a class="svc svc-cta${rest > 1 ? ' wide' : ''}" style="--fc:${rest};--fc2:${t.cards.length % 2 ? 1 : 2}" href="#booking" data-svc="Ще не знаю, потрібна порада лікаря"><img class="cta-doc" src="img/cta-${t.cta || t.id}.webp" style="object-position:${({care:'50% 12%',inj:'50% 30%',laser:'30% 35%',derm:'70% 50%',hair:'50% 50%',body:'50% 50%'})[t.cta || t.id] || '50% 50%'}" alt="" loading="lazy" decoding="async"><span class="cat">Не знаєте, що обрати?</span><div class="cta-txt"><h3>Підкажемо процедуру</h3><p>Назву послуги знати не обов’язково. Залиште номер:<span class="cta-l2"> передзвонимо й порадимо, з&nbsp;чого почати.</span></p></div><span class="btn btn-red btn-arrow">Залишити заявку<i class="arw" aria-hidden="true"></i></span></a>`;
    return `<div class="panel${i ? '' : ' on'}" data-panel="${t.id}">` +
      cards + filler + `<div class="svc-detail" aria-live="polite"></div></div>`;
  }).join('');
  const modal = document.createElement('dialog'); modal.className = 'svc-modal';
  modal.innerHTML = '<div class="sm-bar"><span class="cat"></span><button type="button" class="pol-x" aria-label="Закрити"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="svc-detail"></div>';
  document.body.append(modal);
  modal.addEventListener('close', () => { if (modal.open) return; document.documentElement.classList.remove('modal-open'); modal.querySelector('.svc-detail').innerHTML = ''; });
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.pol-x, a[href="#booking"]')) modal.close(); });
  const openModal = (html, cat, title, eq) => {
    const inner = modal.querySelector('.svc-detail'); modal.classList.toggle('eq', eq);
    inner.innerHTML = html; modal.querySelector('.sm-bar .cat').textContent = cat; modal.setAttribute('aria-label', title);
    if (!modal.open) modal.showModal(); inner.scrollTop = 0; document.documentElement.classList.add('modal-open');
  };
  // обладнання: вікно «що це, як проходить, скільки коштує»; рядок ціни веде в прайс
  const find = title => { for (const t of PRICES) { const i = t.cards.findIndex(c => c.title === title); if (i >= 0) return { t, i, c: t.cards[i] }; } };
  document.querySelectorAll('#equipment [data-eq]').forEach(tile => {
    const q = (window.EQUIP || {})[tile.dataset.eq]; if (!q) return;
    const name = tile.querySelector('h3').textContent.replace(/\u00AD/g, '').replace(/\s+/g, ' '), ab = find(q.svc[0]).c.about || {}, im = tile.querySelector('img');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tile-go'; b.setAttribute('aria-label', 'Детальніше: ' + (q.title || name)); b.innerHTML = '<i class="arw" aria-hidden="true"></i>';
    tile.append(b);
    b.addEventListener('click', () => {
      const list = q.list || ab.list, src = q.photo || (im ? im.getAttribute('src') : ab.photo), pos = q.photo ? q.pos : im ? im.style.objectPosition : ab.pos;
      const at = pos ? ` style="object-position:${pos}"` : '';
      openModal(`<div class="eq-g">${q.video ? `<video class="eq-ph" src="${q.video}" poster="${src}" autoplay muted loop playsinline controls controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback></video>` : q.gal && q.gal.length > 1 ? eqGal(q.gal, src, pos) : `<img class="eq-ph" src="${src}" alt=""${at}>`}<div class="eq-t"><h3>${esc(q.title || name)}</h3>` +
        q.parts.map(([h, t]) => `<h4>${esc(h)}</h4><p>${esc(t)}</p>`).join('') +
        (list ? `<h4>${esc(q.listTitle || 'Для чого')}</h4><ul class="d-list">${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') +
        '<h4>Ціни</h4>' + q.svc.map(s => { const c = find(s).c; return `<button type="button" class="eq-row" data-price="${esc(s)}"><span>${esc(s)}</span><b>${FROM} ${fmt(c.first || span(c).lo)}&nbsp;${c.cur || CUR}</b><small class="eq-all">усі ціни</small><i class="arw" aria-hidden="true"></i></button>`; }).join('') +
        `<a class="btn btn-red btn-arrow" href="#booking" data-svc="${esc(q.svc[0])}"><span>Записатися</span><i class="arw" aria-hidden="true"></i></a></div></div>`, tile.querySelector('.tag').textContent, q.title || name, true);
      const rn = modal.querySelector('.eq-gal .rail-nav'); if (rn) navRing(rn, 1 / modal._eq.g.length);   // кола навколо стрілок — одразу
    });
  });
  // фото апарата у вікні: стрілки, палець, клавіші ← →
  const eqGal = (gal, src, pos) => {
    const g = [[src, '', pos], ...gal.filter(x => x[0] !== src)]; modal._eq = { g, i: 0 };
    return `<div class="eq-gal"><img class="eq-ph" src="${src}" alt=""${pos ? ` style="object-position:${pos}"` : ''}><div class="rail-nav"><button type="button" class="rbtn" data-eqd="-1" aria-label="Попереднє фото" disabled><i class="arw arw-l" aria-hidden="true"></i></button><button type="button" class="rbtn" data-eqd="1" aria-label="Наступне фото"><i class="arw" aria-hidden="true"></i></button></div></div>`;
  };
  const eqGo = d => {
    const s = modal._eq, box = modal.querySelector('.eq-gal'); if (!s || !box || !s.g[s.i + d]) return;
    s.i += d; const [f, name, p] = s.g[s.i], im = box.querySelector('img'), [a, b] = box.querySelectorAll('.rbtn');
    im.src = f; im.alt = name; im.style.objectPosition = p || ''; a.disabled = !s.i; b.disabled = s.i === s.g.length - 1; navRing(box.querySelector('.rail-nav'), (s.i + 1) / s.g.length);
    const n = s.g[s.i + 1]; if (n) new Image().src = n[0];
  };
  modal.addEventListener('click', e => { const b = e.target.closest('[data-eqd]'); if (b) eqGo(+b.dataset.eqd); });
  modal.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && modal.querySelector('.eq-gal')) { e.preventDefault(); eqGo(d); } });
  let ex = null, ey = 0;
  modal.addEventListener('touchstart', e => { ex = e.target.closest('.eq-gal') && e.touches.length === 1 ? e.touches[0].clientX : null; ey = e.touches[0].clientY; }, { passive: true });
  modal.addEventListener('touchend', e => { if (ex === null) return; const t = e.changedTouches[0], dx = t.clientX - ex, dy = t.clientY - ey; ex = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) eqGo(dx < 0 ? 1 : -1); }, { passive: true });
  modal.addEventListener('click', e => {
    const r = e.target.closest('.eq-row'); if (!r) return;
    const f = find(r.dataset.price), phone = innerWidth <= 700;
    if (!phone) modal.close();
    document.querySelector(`.tab[data-tab="${f.t.id}"]`).click();
    const card = panelsEl.querySelector(`.panel[data-panel="${f.t.id}"] .svc[data-i="${f.i}"]`);
    if (phone || !card.classList.contains('open')) card.click();
    if (phone) return;
    // вікно, закриваючись, повертає фокус на плитку обладнання й прокручує до неї — тому самі ведемо до послуги й підсвічуємо її
    requestAnimationFrame(() => { card.focus({ preventScroll: true });
      scrollTo({ top: card.getBoundingClientRect().top + scrollY - Math.min(140, innerHeight * .16), behavior: 'smooth' });
      card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash'); setTimeout(() => card.classList.remove('flash'), 2400); });
  });
  // рядок прайсу — як питання в FAQ: клік по всьому рядку розгортає прайс одразу під ним, повторний клік згортає
  panelsEl.addEventListener('keydown', e => { const c = e.target.closest('article.svc'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); c.click(); } });
  panelsEl.addEventListener('click', e => {
    const card = e.target.closest('article.svc'); if (!card) return;
    const panel = card.closest('.panel'), box = panel.querySelector('.svc-detail');
    const data = PRICES.find(t => t.id === panel.dataset.panel).cards[+card.dataset.i];
    if (innerWidth <= 700 && modal.showModal) {   // телефон: окреме вікно, щоб не губити місце на сторінці
      openModal(detail(data), data.cat, data.title, false); return;
    }
    const wasOpen = card.classList.contains('open'), y0 = card.getBoundingClientRect().top;
    panel.querySelectorAll('.svc.open').forEach(c => { c.classList.remove('open'); c.setAttribute('aria-expanded', 'false'); });
    box.classList.remove('on');
    if (!wasOpen) {
      card.classList.add('open'); card.setAttribute('aria-expanded', 'true');
      card.after(box); box.innerHTML = detail(data); void box.offsetWidth; box.classList.add('on');
    }
    scrollBy(0, card.getBoundingClientRect().top - y0);   // рядок лишається там, де по ньому клікнули, навіть коли вище згорнувся інший
  });
})();

// прайс: фото при наведенні рівно на два рядки — центр на нижній лінії рядка; під останнім рядком лишаємо для нього місце
(() => {
  const P = document.getElementById('svcPanels'); if (!P || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const fit = () => P.querySelectorAll('.panel').forEach(panel => {
    const rows = [...panel.querySelectorAll('article.svc')], cta = panel.querySelector('.svc-cta'), wide = innerWidth > 900 && panel.classList.contains('on');
    if (!wide) return;
    // фото на два рядки (на вузьких екранах — на півтора); ширина — трохи менша за висоту (не квадрат); лівий край — на лінії 4-ї колонки, як і кнопка «Залишити заявку»
    rows.forEach((r, i) => { const ph = r.querySelector('.svc-ph'); if (!ph) return;
      const h = r.offsetHeight, n = rows[i + 1], up = !n && rows[i - 1], o = up || n;   // останній рядок — фото вгору, щоб не закривати «Залишити заявку»
      const g = parseFloat(getComputedStyle(r).columnGap) || 0, col = (r.clientWidth - 11 * g) / 12, room = 3 * col + 2 * g - 40;
      const two = h + (o ? o.offsetHeight : h), k = (room - 48) / two < .72 ? .5 : 1;   // на вузьких екранах фото на два рядки надто видовжене — тоді півтора
      const H = h + k * (two - h), w = Math.min(Math.round(H * .85), Math.round(room - 48));
      Object.assign(ph.style, { height: Math.round(H) + 'px', width: w + 'px', left: Math.round(9 * (col + g)) + 'px', top: up ? Math.round(h - H) + 'px' : '' });
      ph.style.setProperty('--rh', Math.round(up ? H - h : h) + 'px'); });
  });
  fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit);
  P.addEventListener('pointerenter', fit); P.addEventListener('click', () => requestAnimationFrame(fit));
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => requestAnimationFrame(fit)));
})();

// вкладки послуг
document.querySelectorAll('.tab').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tab').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
  const row = b.parentElement; if (row.scrollWidth > row.clientWidth + 4) row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  document.querySelectorAll('.panel').forEach(p => { const on = p.dataset.panel === b.dataset.tab; p.classList.toggle('on', on);
    if (!on) {   // інший напрям — розгорнутий опис у попередньому згортаємо
      p.querySelectorAll('.svc.open').forEach(c => { c.classList.remove('open'); c.setAttribute('aria-expanded', 'false'); });
      p.querySelector('.svc-detail')?.classList.remove('on'); } });
  tabsNav();
});
// стрілки біля напрямів перемикають сам напрям: підкреслення й крапка переходять на сусідній
function tabsNav() {
  if (document.querySelector('.sp-nav')) return;   // сторінка послуг: там стрілки гортають сам рядок (tools/services-page.js)
  const n = document.querySelector('.tabs-nav'), tabs = [...document.querySelectorAll('.tab')]; if (!n || !tabs.length) return;
  const i = tabs.findIndex(x => x.classList.contains('on')), [prev, next] = n.querySelectorAll('.rbtn');
  prev.disabled = i < 1; next.disabled = i >= tabs.length - 1; navRing(n, (i + 1) / tabs.length);
  if (!n._on) { n._on = 1; prev.onclick = () => { const k = tabs.findIndex(x => x.classList.contains('on')); if (k > 0) tabs[k - 1].click(); }; next.onclick = () => { const k = tabs.findIndex(x => x.classList.contains('on')); if (k < tabs.length - 1) tabs[k + 1].click(); }; }
}
tabsNav();
{ const row = document.getElementById('svcTabs');
  if (row) { const f = () => { row.classList.toggle('fl', row.scrollLeft > 4); row.classList.toggle('fr', row.scrollLeft < row.scrollWidth - row.clientWidth - 4); };
    row.addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f(); } }

// ФОРМА-ЗАЯВКА: кілька процедур, до кожної — свій бажаний спеціаліст; точний час узгоджує адміністратор.
// Хто що виконує — поле who у js/prices.js
const form = document.getElementById('bookForm');
const PEOPLE = { tanya: 'Заєнц Тетяна', nastya: 'Тарабан Анастасія',
  oksana: 'Лелюк Оксана', lida: 'Цапок Лідія', alina: 'Оленич Аліна' };
const DOCTORS = ['tanya', 'nastya'];
const OTHER = 'Ще не знаю, потрібна порада лікаря';
const GIFT = 'Подарунковий сертифікат', GIFT_SUMS = [2000, 3000, 4000, 5000, 10000], GIFT_KINDS = ['Електронний', 'Паперовий'];
const pick = document.getElementById('pick'), pickBtn = pick.querySelector('.dd-btn'), pickList = document.getElementById('pickList'), picked = document.getElementById('picked');
const whoOf = {}; PRICES.forEach(t => t.cards.forEach(c => whoOf[c.title] = c.who || DOCTORS)); whoOf[OTHER] = []; whoOf[GIFT] = [];
// кого підкаже адміністратор, коли в процедури ніхто не вказаний (who порожній): у трихореабілітації й на «Естетиці тіла» спеціаліста, решта — лікаря
const BY_SPEC = new Set(PRICES.filter(t => t.tab === 'Трихореабілітація' || t.tab === 'Естетика тіла').flatMap(t => t.cards.map(c => c.title)));
let prefer = '';   // лікар, до якого натиснули «+» у картці
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
[['', [OTHER, GIFT]], ...PRICES.map(t => [t.tab, t.cards.map(c => c.title)])].forEach(([tab, titles]) => {
  if (tab) pickList.append(el('p', 'dd-h', tab));
  titles.filter(v => !pickList.querySelector('input[value="' + v.replace(/"/g, '') + '"]')).forEach(v => { const l = el('label', 'dd-opt'), i = el('input'); i.type = 'checkbox'; i.value = v; l.append(i, el('span', '', v)); pickList.append(l); });
});
const pickDone = el('button', 'dd-done', 'Готово'); pickDone.type = 'button'; pickList.append(pickDone);
const boxes = [...pickList.querySelectorAll('input')];
const pickOpen = on => { pick.classList.toggle('open', on); pickBtn.setAttribute('aria-expanded', on); };
pickBtn.onclick = () => pickOpen(!pick.classList.contains('open'));
pickDone.onclick = () => { pickOpen(false); pickBtn.focus(); };
pick.onkeydown = e => { if (e.key === 'Escape') { pickOpen(false); pickBtn.focus(); } };
// подарунковий сертифікат: один вибір на двох — секція #gift і рядок у заявці показують те саме
const gift = { sum: 3000, kind: GIFT_KINDS[0] }, giftSec = document.getElementById('gift');
const uah = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0грн';
const setGift = o => {
  Object.assign(gift, o);
  if (giftSec) {
    giftSec.querySelectorAll('[name=giftSum]').forEach(i => { i.checked = +i.value === gift.sum; });
    giftSec.querySelectorAll('[name=giftKind]').forEach(i => { i.checked = i.value === gift.kind; });
    const out = document.getElementById('giftSum'), t = uah(gift.sum);
    if (out.textContent !== t) { out.textContent = t; if (out.animate) out.animate([{ opacity: 0 }, { opacity: 1 }], 350); }
  }
  picked.querySelectorAll('.picked-gift select').forEach(x => { const v = String(gift[x.dataset.k]); if (x.value !== v) { x.value = v; x.dispatchEvent(new Event('change')); } });
};
if (giftSec) giftSec.addEventListener('change', e => setGift(e.target.name === 'giftSum' ? { sum: +e.target.value } : { kind: e.target.value }));
const pickText = () => {
  const n = [...picked.children].filter(x => x.dataset.v !== GIFT).length;   // сертифікат не процедура: лікаря й кількість візитів не стосується
  pickBtn.firstChild.textContent = picked.children.length ? 'Додати ще' : 'Оберіть зі списку';
  // лікар, обраний через «+» у картці: видно в полі «Спеціаліст», прибирається хрестиком
  const sp = document.querySelector('#specHint .spec-p'); sp.replaceChildren(); sp.classList.toggle('on', !!prefer);
  if (prefer) { const x = el('button', 'picked-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Прибрати лікаря: ' + PEOPLE[prefer]); x.onclick = () => { prefer = ''; pickText(); }; sp.append(el('span', '', PEOPLE[prefer]), x); }
  else sp.textContent = 'Спершу оберіть процедуру';
  // обрано лікаря — у списку лише ті процедури, які він проводить (і «Ще не знаю»); заголовки груп без процедур ховаємо
  boxes.forEach(b => { b.closest('.dd-opt').hidden = !!prefer && b.value !== OTHER && b.value !== GIFT && !whoOf[b.value].includes(prefer); });
  pickList.querySelectorAll('.dd-h:not(.dd-h-sale)').forEach(h => { let n = h.nextElementSibling, any = false; while (n && n.classList.contains('dd-opt')) { if (!n.hidden) any = true; n = n.nextElementSibling; } h.hidden = !any; });
  document.getElementById('visitMode').hidden = n < 2;
  document.getElementById('specHint').hidden = picked.children.length > 0;
  syncOffers();
};
// пункти групи «Акції»: позначений той, що стоїть у заявці; обрано лікаря — лише його процедури
function syncOffers() {
  pickList.querySelectorAll('input[data-offer]').forEach(i => {
    i.checked = [...picked.children].some(li => li.dataset.v === i.dataset.offer && li.dataset.sale === i.dataset.sale);
    i.closest('.dd-opt').hidden = !!prefer && !whoOf[i.dataset.offer].includes(prefer);
  });
  const h = pickList.querySelector('.dd-h-sale'); if (h) h.hidden = ![...pickList.querySelectorAll('input[data-offer]')].some(i => !i.closest('.dd-opt').hidden);
}
const setPick = (v, on) => {
  const box = boxes.find(b => b.value === v); if (!box) return;
  box.checked = on;
  const row = [...picked.children].find(r => r.dataset.v === v);
  if (!on) { if (row) row.remove(); }
  else if (!row) {
    const li = el('li'), x = el('button', 'picked-x', '×'); li.dataset.v = v; x.type = 'button'; x.setAttribute('aria-label', 'Прибрати: ' + v); x.onclick = () => setPick(v, false);
    li.append(el('b', '', v));
    if (v === GIFT) {
      const w = el('div', 'picked-gift');
      [['sum', 'Номінал', GIFT_SUMS.map(n => [uah(n), n])], ['kind', 'Формат', GIFT_KINDS.map(k => [k, k])]].forEach(([key, label, opts]) => {
        const s = el('select'); s.dataset.k = key; s.setAttribute('aria-label', label + ' сертифіката'); opts.forEach(([t, x]) => s.add(new Option(t, x))); s.value = gift[key];
        w.append(s); makeDD(s); s.addEventListener('change', () => { const x = key === 'sum' ? +s.value : s.value; if (gift[key] !== x) setGift({ [key]: x }); });
      });
      li.className = 'is-gift'; li.append(w);
    } else if (whoOf[v].length) {
      const s = el('select'); s.setAttribute('aria-label', 'Спеціаліст: ' + v);
      s.add(new Option('Порадить адміністратор', ''));
      whoOf[v].forEach(p => s.add(new Option(PEOPLE[p], p)));
      if (whoOf[v].includes(prefer)) s.value = prefer;
      li.append(s); makeDD(s);
    } else li.append(el('span', 'picked-n', (BY_SPEC.has(v) ? 'Спеціаліста' : 'Лікаря') + ' підкаже адміністратор'));
    li.append(x); picked.append(li);
  }
  pickText();
};
pickList.onchange = e => {
  const i = e.target, svc = i.dataset.offer;
  if (!svc) return setPick(i.value, i.checked);
  const on = i.checked; setPick(svc, on); if (on) markSale(svc, i.dataset.sale, i.dataset.saleShort);
};
// запис саме на акцію: позначка в рядку заявки; прибрали процедуру — зникла й акція
const markSale = (v, full, short) => {
  const li = [...picked.children].find(r => r.dataset.v === v); if (!li) return;
  li.dataset.sale = full;
  const b = li.querySelector('b'); b.querySelector('.picked-sale')?.remove(); b.append(el('small', 'picked-sale', 'Акція: ' + short));
  syncOffers();
};
// що саме за акцією — одним рядком з content/promo.json
const saleData = d => { const t = v => String(v || '').replace(/\*\*/g, '').trim(), join = a => a.map(t).filter(Boolean).join(', ');
  return { sale: join([d.text, d.price, d.note, d.badge]), saleShort: join([d.text, d.price]) }; };
// «Часті питання»: клік будь-де поза відкритим питанням згортає його
document.addEventListener('click', e => { document.querySelectorAll('.d-qa details[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }); });
// «+» на послузі чи лікарі → одразу у форму
document.addEventListener('click', e => {
  const s = e.target.closest('[data-svc]'), d = e.target.closest('[data-doc]');
  if (s) setPick(s.dataset.svc, true);
  if (s && s.dataset.sale) markSale(s.dataset.svc, s.dataset.sale, s.dataset.saleShort);
  if (d) { prefer = Object.keys(PEOPLE).find(k => PEOPLE[k] === d.dataset.doc) || ''; if (prefer) [...picked.children].forEach(li => { if (li.dataset.v !== OTHER && li.dataset.v !== GIFT && !whoOf[li.dataset.v].includes(prefer)) setPick(li.dataset.v, false); }); pickText(); }
});
// один візит / різні дні
const setOn = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-checked', on); };
const modes = [...document.querySelectorAll('#visitMode .slot')];
modes.forEach(b => b.onclick = () => modes.forEach(x => setOn(x, x === b)));
// телефон: +380 уже стоїть. Нуль після нього прибираємо, «097…» з автозаповнення перетворюємо; інший код країни («+48…») не чіпаємо
const fixPhone = v => {
  if (v.lastIndexOf('+') > 0) v = v.slice(v.lastIndexOf('+'));   // свій номер із «+» набрали чи вставили після +380
  if (v.startsWith('+380')) return '+380' + v.slice(4).replace(/\D/g, '').replace(/^380(?=\d{9})/, '').replace(/^0+/, '').slice(0, 9);
  const d = v.replace(/\D/g, '');
  if (d.startsWith('0') && !v.startsWith('+')) return '+380' + d.slice(1, 10);
  return /^380\d{9}$/.test(v) ? '+' + v : v;
};
const tidyPhone = () => { const v = fixPhone(form.phone.value); if (v !== form.phone.value) form.phone.value = v; };
form.phone.addEventListener('input', tidyPhone); form.phone.addEventListener('change', tidyPhone);
form.phone.addEventListener('blur', () => { if (form.phone.value.replace(/\D/g, '') === '') form.phone.value = '+380'; });
form.onsubmit = e => {
  e.preventDefault();
  const err = form.querySelector('.form-err');
  const bad = !picked.children.length ? [pickBtn, 'Оберіть процедуру, сертифікат або «Ще не знаю»']
    : form.phone.value.replace(/\D/g, '').length < (form.phone.value.startsWith('+380') ? 12 : 10) ? [form.phone, 'Вкажіть номер телефону']
    : !form.consent.checked ? [form.consent, 'Потрібна згода на обробку даних'] : null;
  clearErr(err);
  if (bad) { showErr(err, bad[0], bad[1]); bad[0].focus(); return; }
  send(err);
};
// підказка стоїть одразу під полем, якого бракує, і зникає, щойно людина щось виправила
const showErr = (err, field, text) => {
  const host = field && field.closest('.agree, .field');
  if (host) { host.append(err); field.setAttribute('aria-invalid', 'true'); } else form.querySelector('[type=submit]').before(err);
  err.textContent = text; err.hidden = false;
};
const clearErr = err => { err.hidden = true; form.querySelectorAll('[aria-invalid]').forEach(n => n.removeAttribute('aria-invalid')); };
const dropErr = () => { const err = form.querySelector('.form-err'); if (err && !err.hidden) clearErr(err); };
form.addEventListener('input', dropErr); form.addEventListener('change', dropErr);
new MutationObserver(dropErr).observe(document.getElementById('picked'), { childList: true });
// заявка → Google Таблиця + Telegram через Apps Script (tools/apps-script-booking.gs). Поки адреса порожня — демо.
const BOOKING_URL = 'https://script.google.com/macros/s/AKfycbzv2zbvZ57WCnq7g_lOZwvU7sY3F6dbLbIs4bhbd94wFUVxE3C3Wd7mG68UHvG7kS6RQw/exec';
// після відправки: замість полів — «Дякуємо», а за кілька секунд повертається чиста форма
function showDone(label) {
  const box = el('div', 'form-done'), mark = el('span', 'fd-mark'); box.setAttribute('role', 'status'); box.tabIndex = -1;
  mark.setAttribute('aria-hidden', 'true'); mark.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  box.append(mark); form.append(box); form.classList.add('sent');
  setTimeout(() => box.append(el('p', 'fd-h', 'Дякуємо'), el('p', 'fd-s', 'Заявку надіслано')), 60);   // текст зʼявляється вже в живій зоні: його озвучить читач екрана
  box.focus({ preventScroll: true }); mark.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  setTimeout(() => {
    [...picked.children].forEach(li => setPick(li.dataset.v, false));
    form.reset(); prefer = ''; setGift({ sum: 3000, kind: GIFT_KINDS[0] }); if (modes[0]) modes[0].click(); pickText();
    const btn = form.querySelector('[type=submit]'); btn.disabled = false; label.textContent = 'Надіслати заявку';
    form.classList.remove('sent'); box.remove();
  }, 6000);
}
async function send(err) {
  const btn = form.querySelector('[type=submit]'), label = btn.querySelector('.bt');
  if (!BOOKING_URL) { label.textContent = 'Заявку надіслано ✓ (демо)'; return; }
  const procs = [...picked.children].filter(li => li.dataset.v !== GIFT);
  const data = new URLSearchParams({
    name: form.elements.name.value.trim(), phone: form.phone.value.trim(),
    procedures: procs.map(li => li.dataset.v).join('\n'),
    doctors: procs.some(li => li.querySelector('select')?.value) ? procs.map(li => PEOPLE[li.querySelector('select')?.value] || '—').join('\n') : '',   // рядок у рядок із процедурами
    sale: procs.filter(li => li.dataset.sale).map(li => li.dataset.v + ': ' + li.dataset.sale).join('\n'),
    visit: procs.length > 1 ? document.querySelector('#visitMode .slot.on').textContent : '',
    gift: picked.children.length > procs.length ? uah(gift.sum) + ', ' + gift.kind.toLowerCase() : ''
  });
  btn.disabled = true; label.textContent = 'Надсилаємо…';
  try {
    const r = await (await fetch(BOOKING_URL, { method: 'POST', body: data })).json();
    if (!r.ok) throw new Error();
    showDone(label);
  } catch (e) {
    btn.disabled = false; label.textContent = 'Надіслати заявку';
    showErr(err, null, 'Не вдалося надіслати. Зателефонуйте нам: +380 68 606 52 69');
  }
}

// підписи зон: точки задані в пікселях фото (data-px/py) і перераховуються під object-fit:cover
const heroImg = document.querySelector('.hero-frame>canvas, .hero-frame>img');
const isSeq = heroImg && heroImg.tagName === 'CANVAS';
const SEQ_W = 1600, SEQ_H = 892, SEQ_N = 91, SEQ_OY = 0.82;   // SEQ_OY — як object-position по вертикалі   // кадри img/hero-seq/f001…f091.webp (кожен кадр відео 24 fps): прокрутка закінчується на повній усмішці
const cos = [...document.querySelectorAll('.co')];
let heroK = 0;
function placeCallouts() {
  if (!heroImg || !(isSeq || heroImg.naturalWidth)) return;
  const fr = heroImg.parentElement, f = { width: fr.clientWidth, left: 0, top: 0 }, r = { left: heroImg.offsetLeft, top: heroImg.offsetTop, width: heroImg.offsetWidth, height: heroImg.offsetHeight };   // без transform анімації
  const W = 2000, H = isSeq ? 2000 * SEQ_H / SEQ_W : 2000 * heroImg.naturalHeight / heroImg.naturalWidth;   // точки задані в просторі шириною 2000
  const k = Math.max(r.width / W, r.height / H); heroK = k;
  const ox = (r.left - f.left) + (r.width - W * k) * 0.52, oy = (r.top - f.top) + (r.height - H * k) * (isSeq ? SEQ_OY : 0.30);   // як object-position:52% 30%
  const end = Math.min(ox + 1470 * k, f.width - 250);
  heroImg.parentElement.style.setProperty('--gw', innerWidth > 900 ? (ox + 1045 * k) + 'px' : '34%');   // край скла — одразу лівіше носа                     // лінії закінчуються за волоссям, підпис не вилазить
  cos.forEach(c => {
    const x = ox + c.dataset.px * k, y = oy + c.dataset.py * k;
    c.style.left = x + 'px'; c.style.top = y + 'px'; const lb = c.querySelector('.lb'), wp = document.querySelector('.wrap'), gp = wp ? parseFloat(getComputedStyle(wp).paddingLeft) : 48, lim = lb ? f.width - gp - 12 - lb.offsetWidth : end; const cw = Math.max(Math.min(end, lim) - x, 40); c.style.width = cw + 'px'; if (lb) { const ov = x + cw + 12 + lb.offsetWidth - (f.width - gp); lb.style.marginLeft = ov > 0 ? -ov + 'px' : ''; }   // підпис не вилазить за правий край (вузькі ноутбуки)
    c.classList.add('placed'); c.classList.toggle('out', x > f.width - 16 || x < 16);   // точка за краєм кадру (вузький екран) — зону пропускаємо
  });
  // точки, через які проходить лінія зони, — щоб ховати їх, поки ця зона активна
  cos.forEach(c => { const x = parseFloat(c.style.left), y = parseFloat(c.style.top), w = parseFloat(c.style.width); c._over = cos.filter(o => o !== c && Math.abs(parseFloat(o.style.top) - y) < 16 && parseFloat(o.style.left) > x + 8 && parseFloat(o.style.left) < x + w + 8); });
}
if (heroImg) { if (isSeq) { placeCallouts(); } else { heroImg.complete ? placeCallouts() : heroImg.addEventListener('load', placeCallouts); } addEventListener('resize', placeCallouts); if (document.fonts) document.fonts.ready.then(() => { placeCallouts(); setHead(); }); }
// лічильник зон у склі синхронно з точками на обличчі
const hgNum = document.querySelector('.hg-num'), hgName = document.querySelector('.hg-name'), hgDots = [...document.querySelectorAll('.hg-dots i')];
let k = 0;
const tick = () => {
  for (let n = 0; n < cos.length && cos[k].classList.contains('out'); n++) k = (k + 1) % cos.length;
  cos.forEach((c, j) => c.classList.toggle('on', j === k));
  const hid = (cos[k] && cos[k]._over) || []; cos.forEach(c => c.classList.toggle('dim', hid.includes(c)));
  if (hgNum) { hgNum.textContent = String(k + 1).padStart(2, '0'); hgName.textContent = cos[k].querySelector('b').textContent; hgDots.forEach((d, j) => d.classList.toggle('on', j === k)); }
  k = (k + 1) % cos.length;
};
let timer;
const run = (delay = 2800) => { if (isSeq) return; clearInterval(timer); clearTimeout(timer); timer = setTimeout(() => { tick(); timer = setInterval(tick, 2800); }, delay); };
cos.forEach((c, i) => {
  const go = () => { k = i; tick(); run(6000); };   // показати зону одразу і дати час прочитати
  c.querySelector('.pt').addEventListener('click', go);
  c.querySelector('.pt').addEventListener('mouseenter', go);
});
let zoneReady = false;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (isSeq) { if (calm) setTimeout(() => { zoneReady = true; }, 1600); } else setTimeout(() => { tick(); run(); }, 1600);

// поява секцій
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('.gift-t, .gift-v, .gift-i, h1.h-l, .sp-dh, .sp-hh').forEach(el => el.classList.add('reveal'));   // ті самі плавні появи, що й в інших заголовків
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// мобільне меню
const head = document.querySelector('.head'), burger = document.querySelector('.burger');
if (burger) {
  // поки меню відкрите — сайт під ним затемнений, не гортається й не клікається (дотик по затемненню закриває меню)
  const dim = document.createElement('div'); dim.className = 'menu-dim'; document.body.appendChild(dim);
  const setMenu = o => { head.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); document.documentElement.classList.toggle('menu-open', o); };
  burger.onclick = () => setMenu(!head.classList.contains('open'));
  dim.addEventListener('click', () => setMenu(false));
  document.querySelectorAll('.mnav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
}
// шапка: прозора поверх хіро → скляна «пілюля» після хіро
const heroFrame = document.querySelector('.hero-frame');
const browPt = document.querySelector('.co .pt');
const setHead = () => {
  let solid = !heroFrame || (innerWidth <= 900 ? scrollY > 8 : heroFrame.getBoundingClientRect().top < -4);   // десктоп: щойно кадр хіро почав їхати вгору — шапці потрібне скло, інакше текст хіро під нею   // планшет/телефон: шапка відокремлюється одразу з початком скролу
  if (heroFrame && browPt && browPt.offsetParent && innerWidth <= 900) { /* лише планшет/телефон; на десктопі шапка прозора, поки видно хіро */ const b = browPt.getBoundingClientRect(), hb = head.getBoundingClientRect().bottom; solid = b.top < hb + 24; }
  head.classList.toggle('solid', solid);
  head.classList.toggle('glass', solid);
  // над хіро меню не заходить на скляну панель: якщо не вміщується правіше за неї — ущільнюємо меню (бургер — лише на телефоні й вертикальному планшеті)
  const nav = head.querySelector('.navline'), hg = document.querySelector('.hero-glass');
  head.classList.remove('nav-t1', 'nav-t2');
  if (nav && hg && innerWidth > 900 && !solid) {
    const over = () => nav.getBoundingClientRect().left < hg.getBoundingClientRect().right + 24;
    for (const c of ['nav-t1', 'nav-t2']) { if (!over()) break; head.classList.add(c); }
  }
  // після хіро: скрол вниз — шапка ховається, скрол вгору — з'являється
  const y = scrollY, d = y - lastY, past = y > (heroFrame ? heroFrame.parentElement.offsetHeight : innerHeight * .6);
  if (!past || head.classList.contains('open') || document.activeElement && head.contains(document.activeElement)) head.classList.remove('hide');
  else if (d > 6) head.classList.add('hide');
  else if (d < -6) head.classList.remove('hide');
  if (Math.abs(d) > 6 || !past) lastY = y;
};
let lastY = scrollY;
addEventListener('scroll', setHead, { passive: true });
const toTop = document.querySelector('.to-top');
if (toTop) { const bw = document.querySelector('.bigword'); const t = () => toTop.classList.toggle('on', document.getElementById('top').getBoundingClientRect().bottom < innerHeight * .3 && !(innerWidth <= 700 && bw && bw.getBoundingClientRect().top < innerHeight - 8)); addEventListener('scroll', t, { passive: true }); t(); } addEventListener('resize', setHead); setHead();

// стрічка напрямів → відкриває потрібну вкладку прайсу
document.querySelectorAll('[data-go]').forEach(a => a.addEventListener('click', () => {
  const t = document.querySelector('.tab[data-tab="' + a.dataset.go + '"]'); if (t) t.click();
}));

// стрілки гортання: тонке коло, на «Далі» коло заповнюється — скільки вже прогорнуто (p від 0 до 1)
function navRing(nav, p) {
  if (!nav) return;
  if (!nav._bar) { [...nav.querySelectorAll('.rbtn')].forEach((b, i) => b.insertAdjacentHTML('afterbegin', `<svg class="ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23.25"/>${i ? '<circle class="bar" cx="24" cy="24" r="23.25" pathLength="1"/>' : ''}</svg>`)); nav._bar = nav.querySelector('.bar'); }
  if (nav._bar) nav._bar.style.strokeDashoffset = 1 - Math.min(1, Math.max(0, p));
}

// перетягування мишею — одне для всіх горизонтальних рядків (на дотик працює нативний скрол)
function dragScroll(r) {
  let x0 = 0, s0 = 0, down = false, moved = false, lx = 0, lt = 0, vel = 0, glide = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const to = x => r.scrollTo({ left: x, behavior: 'instant' });
  const stop = () => { cancelAnimationFrame(glide); glide = 0; };
  r.classList.add('can-drag');
  r.addEventListener('pointerdown', e => { stop(); if (e.pointerType !== 'mouse' || e.button) return; down = true; moved = false; x0 = lx = e.clientX; lt = e.timeStamp; vel = 0; s0 = r.scrollLeft; });
  r.addEventListener('wheel', stop, { passive: true });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0, dt = e.timeStamp - lt; if (dt > 0) { vel = .7 * ((lx - e.clientX) / dt) + .3 * vel; lx = e.clientX; lt = e.timeStamp; } if (Math.abs(dx) > 5) { moved = true; r.classList.add('drag'); } if (moved) to(s0 - dx); });
  addEventListener('pointerup', e => { if (!down) return; down = false; setTimeout(() => { r.classList.remove('drag'); moved = false; }, 0);   // відпустили за межами рядка — наступний клік не губиться
    if (!moved || calm.matches || e.timeStamp - lt > 80) return;   // мишу зупинили перед тим, як відпустити, — накату немає
    let pos = r.scrollLeft, v = Math.max(-2, Math.min(2, vel)), t = performance.now();   // накат по інерції: швидкість плавно гасне, без дотягування до картки
    const tick = now => { const dt = Math.min(48, Math.max(0, now - t)); t = now; pos += v * dt; v *= Math.exp(-dt / 220); const max = r.scrollWidth - r.clientWidth; to(Math.max(0, Math.min(max, pos))); glide = Math.abs(v) > .02 && pos > 0 && pos < max ? requestAnimationFrame(tick) : 0; };
    glide = requestAnimationFrame(tick); });
  r.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  r.addEventListener('dragstart', e => e.preventDefault());
}

// каруселі: стрілки, перетягування мишею
document.querySelectorAll('.rail-wrap').forEach(w => {
  const r = w.querySelector('.rail'), prev = w.querySelector('[data-prev]'), next = w.querySelector('[data-next]');
  const upd = () => {
    const max = r.scrollWidth - r.clientWidth;
    if (!w._go) { if (prev) prev.disabled = r.scrollLeft < 4; if (next) next.disabled = r.scrollLeft > max - 4; }
    // картки, що виходять за правий край, м'яко тануть (сильніше — що далі за край)
    const rr = r.getBoundingClientRect().right, fade = Math.min(Math.max(innerWidth * .09, 70), 200);
    dimRail(r, r.closest('.dirs') ? 1 : .35);
    if (!w._go) navRing(w.querySelector('.rail-nav'), r.scrollWidth > r.clientWidth ? (r.scrollLeft + r.clientWidth) / r.scrollWidth : 1);
  };
  const step = () => Math.max(r.clientWidth * .75, 280);
  const go = d => w._go ? w._go(d) : r.scrollBy({ left: d * step() });
  prev && prev.addEventListener('click', () => go(-1));
  next && next.addEventListener('click', () => go(1));
  r.addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd); addEventListener('load', upd); upd();
  r.querySelectorAll('img').forEach(im => im.complete || im.addEventListener('load', upd));
  if (window.ResizeObserver) { const ro = new ResizeObserver(upd); ro.observe(r); [...r.children].forEach(ch => ro.observe(ch)); }
  w._upd = upd;
  r.addEventListener('animationend', upd); r.addEventListener('transitionend', upd);   // під час появи картки зсунуті — стрілки перераховуємо після
  dragScroll(r);
});
// інші горизонтальні рядки, які теж гортаються мишею: лікарі й вкладки «Послуги і ціни»
['.team', '#svcTabs'].forEach(s => { const el = document.querySelector(s); el && dragScroll(el); });

// фільтр результатів
document.querySelectorAll('.chips').forEach(ch => ch.addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  ch.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b));
  const w = ch.closest('.rail-wrap'), r = w.querySelector('.rail'), f = b.dataset.f;
  r.querySelectorAll(':scope > [data-cat]').forEach(it => it.hidden = !(f === 'all' || it.dataset.cat === f));
  r.scrollTo({ left: 0, behavior: 'instant' }); w._upd && w._upd();
}));

// відгуки: скрін заповнює картку по ширині, якщо влазить по висоті
const fitRv = () => document.querySelectorAll('.rv-shot img').forEach(im => {
  if (!im.naturalWidth) return;
  const box = im.parentElement, bw = box.clientWidth - 32, bh = box.clientHeight - 32;
  im.classList.toggle('wide', im.naturalHeight / im.naturalWidth * bw <= bh);
});
document.querySelectorAll('.rv-shot img').forEach(im => im.complete ? fitRv() : im.addEventListener('load', fitRv));
addEventListener('resize', fitRv);

// політика конфіденційності та умови користування — поп-апи
['privacy', 'terms'].forEach(id => {
  const pol = document.getElementById(id);
  if (!pol) return;
  document.querySelectorAll('[data-' + id + ']').forEach(a => a.addEventListener('click', e => { e.preventDefault(); pol.showModal ? pol.showModal() : pol.setAttribute('open', ''); document.documentElement.classList.add('modal-open'); }));
  const close = () => { pol.close ? pol.close() : pol.removeAttribute('open'); document.documentElement.classList.remove('modal-open'); };
  pol.querySelector('[data-close]').addEventListener('click', close);
  pol.addEventListener('click', e => { if (e.target === pol) close(); });
  pol.addEventListener('close', () => document.documentElement.classList.remove('modal-open'));
});

// плашка cookie. Для України вимкнена: лічильники (коли впишемо номери) вмикаються без запитань.
// Щоб питати згоду (напр., реклама на ЄС) — COOKIE_BANNER = true і поправити розділ 7 політики.
// Переглянути вигляд: ?cookies в адресі.
const COOKIE_BANNER = false;
const GA_ID = '';         // Google Analytics, вигляду G-XXXXXXXXXX
const PIXEL_ID = '';      // Meta Pixel, лише цифри
(() => {
  const KEY = 'dh-consent-1';   // додаємо новий вид трекінгу — міняємо номер, і згоду спитає ще раз
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const script = src => { const t = document.createElement('script'); t.async = true; t.src = src; document.head.append(t); };
  let loaded = false;
  const load = () => {
    if (loaded) return; loaded = true;
    if (GA_ID) {
      window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date()); gtag('config', GA_ID); script('https://www.googletagmanager.com/gtag/js?id=' + GA_ID);
    }
    if (PIXEL_ID) {
      const q = window.fbq = function () { q.callMethod ? q.callMethod.apply(q, arguments) : q.queue.push(arguments); };
      window._fbq = q; q.push = q; q.loaded = true; q.version = '2.0'; q.queue = [];
      q('init', PIXEL_ID); q('track', 'PageView'); script('https://connect.facebook.net/en_US/fbevents.js');
    }
  };
  const bar = document.createElement('aside'); bar.className = 'cookie'; bar.setAttribute('aria-label', 'Cookies'); bar.hidden = true;
  bar.innerHTML = '<p>Ми можемо використовувати cookies для статистики відвідувань і реклами. <a href="#privacy">Докладніше</a></p><div><button type="button" class="ck-yes" data-yes>Приймаю</button><button type="button" class="ck-no" data-no>Відхилити</button></div>';
  document.body.append(bar);
  const choose = v => { const was = read(); try { localStorage.setItem(KEY, v); } catch (e) {} bar.hidden = true; if (v === 'yes') load(); else if (was === 'yes') location.reload(); };
  bar.querySelector('[data-yes]').onclick = () => choose('yes');
  bar.querySelector('[data-no]').onclick = () => choose('no');
  bar.querySelector('a').onclick = e => { e.preventDefault(); document.querySelector('[data-privacy]').click(); };
  if (COOKIE_BANNER) document.querySelectorAll('[data-cookies]').forEach(a => { a.hidden = false; a.onclick = e => { e.preventDefault(); bar.hidden = false; }; });
  if (!COOKIE_BANNER || read() === 'yes') load();
  if ((COOKIE_BANNER && !read()) || /[?&]cookies\b/.test(location.search)) bar.hidden = false;
})();

// відео: без «Зберегти відео як…» у контекстному меню
document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('video,.reel,.offer-m')) e.preventDefault(); });

// банер над меню: вміст у content/promo.json. ?promo показує його, навіть якщо вимкнений чи закритий (для перегляду)
const PROMO = fetch('/content/promo.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({}));
const PROMO_URL = /^(https:\/\/|\/(?!\/)|#)/, PROMO_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const say = v => String(v || '').trim(), kyivToday = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' });
const promoDate = u => `Діє до ${u.slice(8, 10)}.${u.slice(5, 7)}`;
// чинні акції (content/promo.json → offers) — окрема група в списку форми, перед напрямками
PROMO.then(({ offers }) => {
  const live = (offers || []).filter(d => d && d.enabled !== false && say(d.price) && !(say(d.until) && kyivToday() > say(d.until).slice(0, 10)) && whoOf[say(d.service)]);
  if (!live.length) return;
  pickList.querySelector('.dd-h').before(el('p', 'dd-h dd-h-sale', 'Акції'), ...live.map(d => {
    const l = el('label', 'dd-opt'), i = el('input'), s = saleData(d); i.type = 'checkbox'; i.dataset.offer = say(d.service); Object.assign(i.dataset, s);
    l.append(i, el('span', '', say(d.service) + ': ' + s.saleShort)); return l;
  }));
  syncOffers();
});
const promoLink = (a, url) => { a.href = url; if (/^https/.test(url)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; };
(async () => {
  const d = (await PROMO).banner; if (!d) return;
  const root = document.documentElement, force = QS.has('promo');
  const lead = say(d.lead), text = say(d.text), linkText = say(d.linkText), until = say(d.until).slice(0, 10), url = say(d.customLink) || say(d.link);
  const today = kyivToday(), key = [lead, text, linkText, url].join('|');   // дата «до» включно, за київським часом
  let closed = ''; try { closed = localStorage.getItem('dh-promo'); } catch {}
  if (!(lead || text) || !force && (!d.enabled || until && today > until || closed === key)) return;
  const bar = document.createElement('aside'), p = document.createElement('p'); bar.className = 'promo'; bar.setAttribute('aria-label', 'Пропозиція');
  if (lead) { const b = document.createElement('b'); b.textContent = lead; p.append(b, ' '); }
  p.append(text, ' ');
  if (linkText && PROMO_URL.test(url)) { const a = promoLink(document.createElement('a'), url); a.textContent = linkText; p.append(a); }
  const x = document.createElement('button'); x.type = 'button'; x.className = 'promo-x'; x.setAttribute('aria-label', 'Закрити пропозицію');
  x.innerHTML = PROMO_X;
  bar.append(p, x); (document.querySelector('.hero') || document.body).prepend(bar);
  let h = 0; const top = () => { const pin = h > 0 && getComputedStyle(bar).position === 'sticky'; root.classList.toggle('promo-pin', pin); root.classList.toggle('promo-top', !pin && scrollY < h); if (pin) root.style.setProperty('--promo-b', Math.max(0, bar.getBoundingClientRect().bottom) + 'px'); };
  const size = () => { const n = bar.offsetHeight; if (n === h) return; h = n; root.style.setProperty('--promo', h + 'px'); root.classList.toggle('has-promo', h > 0); top(); dispatchEvent(new Event('resize')); };
  size(); const ro = new ResizeObserver(size); ro.observe(bar); addEventListener('scroll', top, { passive: true });
  x.onclick = () => { try { localStorage.setItem('dh-promo', key); } catch {} ro.disconnect(); bar.style.display = 'none'; size(); bar.remove(); };
})();

// спливаюче вікно: content/promo.json, розділ popup (редагується в Pages CMS, поля — у .pages.yml). media — фото або відео будь-якого формату, нічого не обрізаємо.
// layout: media-left | media-right | media-top | media-bottom — медіа й текст із кнопкою; media — лише медіа, воно саме є кнопкою; text — лише текст; auto — горизонтальне зверху, решта зліва.
// перегляд: ?popup; на localhost ще &layout=…, &media=/img/файл, &badge=−10% — приміряти інший варіант
(async () => {
  const d = (await PROMO).popup; if (!d) return;
  const force = QS.has('popup'); if (!force && !/^\/(index(\.html)?)?$/.test(location.pathname)) return;   // вікно лише на головній
  const test = k => location.hostname === 'localhost' && QS.get(k) || '';
  const [src, still, service, title, text, price, note, badge, linkText] = [test('media') || d.media, test('media') ? '' : d.poster, d.service, d.title, d.text, d.price, d.note, test('badge') || d.badge, d.linkText].map(say);
  let layout = test('layout') || say(d.layout) || 'auto'; if (layout === 'media' && !src) layout = 'text';
  const until = say(d.until).slice(0, 10), url = say(d.customLink) || say(d.link), key = [layout, src, title, text, price, note, badge, url].join('|');
  let seen = {}; try { seen = JSON.parse(localStorage.getItem('dh-popup')) || {}; } catch {}
  if (layout === 'media' ? !src : !(title || text || price)) return;
  if (!force && (!d.enabled || until && kyivToday() > until || seen.key === key && Date.now() - seen.at < 3 * 864e5)) return;   // закрив — три дні не турбуємо; нова пропозиція показується одразу
  const mk = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };
  const rich = (c, x) => { const p = mk('p', c); x.split('**').forEach((s, i) => p.append(i % 2 ? mk('b', '', s) : s)); return p; };   // **слова** — жирним
  const box = mk('dialog', 'offer'), x = mk('button', 'pol-x'); x.type = 'button'; x.setAttribute('aria-label', 'Закрити'); x.innerHTML = PROMO_X;
  box.tabIndex = -1; box.setAttribute('aria-label', [title, price].filter(Boolean).join(', ') || 'Пропозиція');
  const link = PROMO_URL.test(url), book = a => { if (service && url === '#booking') { a.dataset.svc = service; if (say(d.price)) Object.assign(a.dataset, saleData(d)); } return a; };   // service — процедура одразу стає в заявку
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, isVid = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src), solo = layout === 'media';
  let med = null, wrap = null;
  if (src && layout !== 'text') {
    med = mk(isVid ? 'video' : 'img'); wrap = link ? book(promoLink(mk('a', 'offer-m'), url)) : mk('div', 'offer-m');
    if (link && solo) wrap.setAttribute('aria-label', [title, linkText || 'Записатися'].filter(Boolean).join('. '));
    else if (link) { wrap.tabIndex = -1; wrap.setAttribute('aria-hidden', 'true'); }
    if (isVid) { med.muted = med.playsInline = true; med.preload = 'auto'; med.onended = () => setTimeout(() => { if (box.open) med.play().catch(() => {}); }, 3000); }   // останній кадр стоїть 3 с, щоб дочитати
    else med.alt = '';
    wrap.append(med); box.append(wrap);
  }
  const words = () => {
    const t = mk('div', 'offer-t'), tags = mk('div', 'offer-tags');
    if (badge) tags.append(mk('span', 'offer-b', badge));
    if (until) t.append(mk('p', 'eyebrow', promoDate(until)));
    if (title) t.append(mk('h2', '', title));
    if (text) t.append(rich('offer-d', text));
    if (price) t.append(mk('p', 'offer-c', price));
    if (note) t.append(rich('offer-n', note));
    const foot = mk('div', 'offer-go');   // низ вікна: плашки й кнопка
    if (tags.children.length) foot.append(tags);
    if (link && linkText) { const a = book(promoLink(mk('a', 'btn btn-red btn-arrow', linkText), url)), i = mk('i', 'arw'); i.setAttribute('aria-hidden', 'true'); a.append(i); foot.append(a); }
    if (foot.children.length) t.append(foot);
    x.before(t);
  };
  box.append(x); if (!solo) words(); document.body.append(box);
  const place = r => { const l = layout === 'auto' ? (r > 1.25 ? 'media-top' : 'media-left') : layout; box.classList.add('is-' + (med ? l : 'text')); };
  x.onclick = () => box.close();
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('a')) box.close(); });
  // за атрибутом open, а не за подією close: подія може запізнитися, і закриття не запам'ятається
  new MutationObserver(() => { if (box.open) return; document.documentElement.classList.remove('modal-open'); try { localStorage.setItem('dh-popup', JSON.stringify({ key, at: Date.now() })); } catch {} box.remove(); }).observe(box, { attributes: true, attributeFilter: ['open'] });
  // не перебиваємо: чекаємо, якщо відкрите інше вікно чи меню або людина вже біля заявки
  const busy = () => { const b = document.getElementById('booking'), r = b && b.getBoundingClientRect(); return document.hidden || document.querySelector('dialog[open],.head.open') || r && r.top < innerHeight * .8 && r.bottom > 0; };
  // відео не запустилось (енергозбереження на iPhone забороняє автозапуск) або не завантажилось: стоїть кадр із poster, без нього — вікно з текстом
  const toText = () => { if (!(title || text || price)) return false; wrap.remove(); med = null; box.className = 'offer'; if (solo) words(); place(1); return true; };
  const toStill = async () => {
    if (!med || !isVid || med.tagName === 'IMG') return;
    const i = mk('img'); i.alt = ''; i.src = still;
    try { if (!still) throw 0; await i.decode(); med.replaceWith(i); med = i; box.style.setProperty('--r', (i.naturalWidth / i.naturalHeight).toFixed(4)); }
    catch { if (!toText()) med.controls = true; }
  };
  const show = () => {
    if (busy()) return setTimeout(show, 3000);
    box.showModal(); box.focus(); document.documentElement.classList.add('modal-open');   // фокус на саме вікно, щоб браузер не обводив фото чи кнопку лінією
    if (!isVid || !med || med.tagName === 'IMG') return;
    if (calm) { med.currentTime = Math.max(0, med.duration - .1) || 0; return; }
    if (test('noplay')) return toStill();   // localhost: ?popup&noplay=1 — приміряти без автозапуску
    med.play().catch(e => { if (e.name !== 'AbortError') toStill(); });
    // є звук — показуємо одну кнопку, щоб його ввімкнути
    med.addEventListener('timeupdate', function chk() {
      if (med.currentTime < .4) return; med.removeEventListener('timeupdate', chk);
      if (!(med.webkitAudioDecodedByteCount || med.mozHasAudio || med.audioTracks && med.audioTracks.length)) return;
      const m = mk('button', 'offer-v'); m.type = 'button'; const say2 = () => { m.textContent = med.muted ? 'Увімкнути звук' : 'Вимкнути звук'; }; say2();
      m.onclick = () => { med.muted = !med.muted; say2(); }; box.append(m);
    });
  };
  // медіа вантажимо не одразу, щоб не гальмувати сторінку; не завантажилось — лишається вікно з текстом
  setTimeout(async () => {
    let r = 1;
    if (med) try {
      await new Promise((ok, no) => { med[isVid ? 'onloadedmetadata' : 'onload'] = ok; med.onerror = no; setTimeout(no, 8000); med.src = src; });
      r = (med.videoWidth || med.naturalWidth) / (med.videoHeight || med.naturalHeight); if (!r) throw 0;
      box.style.setProperty('--r', r.toFixed(4));
    } catch { if (isVid) await toStill(); if (!med || med.tagName !== 'IMG' || !isVid) { if (med && !toText()) return box.remove(); r = 0; } else r = med.naturalWidth / med.naturalHeight; }
    if (r) place(r);
    if (r && isVid && med.tagName === 'VIDEO') await new Promise(ok => { if (med.readyState > 2) return ok(); med.addEventListener('canplay', ok, { once: true }); setTimeout(() => { if (still) med.poster = still; ok(); }, 3000); });   // не показуємо порожнє вікно, доки немає першого кадру
    setTimeout(show, force ? 100 : 3000);
  }, force ? 100 : 4000);
})();

// відеовідгуки: короткий уривок без звуку крутиться, лише поки плитка на екрані; клік відкриває повне відео з початку
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData) || !window.IntersectionObserver) return;
  const seen = new Set(), modal = document.getElementById('reel');
  const sync = v => { if (seen.has(v) && !(modal && modal.open)) v.play().catch(() => {}); else v.pause(); };
  const io = new IntersectionObserver(list => list.forEach(x => {
    const v = x.target.querySelector(':scope > video');
    if (x.isIntersecting) { if (!v.src) v.src = v.dataset.src; seen.add(v); } else seen.delete(v);
    sync(v);
  }), { threshold: .5 });
  document.querySelectorAll('.rw-v [data-reel*="img/rv-"]').forEach(b => {
    const tile = b.closest('.rw-v'), img = tile.querySelector('img'), v = document.createElement('video');
    v.muted = v.loop = v.playsInline = true; v.preload = 'none'; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.dataset.src = b.dataset.reel.replace(/\.mp4.*$/, '-prev.mp4?v=2'); v.style.objectPosition = img.style.objectPosition;
    v.onplaying = () => v.classList.add('on');
    img.after(v); io.observe(tile);
  });
  if (modal) new MutationObserver(() => seen.forEach(sync)).observe(modal, { attributes: true, attributeFilter: ['open'] });
})();

// хіро на скролі: поки прокручується розпірка, кадри відео перемотуються, точки йдуть за обличчям
// трек носа по кадрах відео (24 fps, у просторі 2000 px)
const FX=[0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,-1,-1,-1,-1,-2,-2,-2,-2,-2,-2,-1,-1,-1,0,0,0,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6,6,5,5,5,5,4,4,4,4,4,4,4,4,5,6,7,8,8,9,10,11,12,13,13,14,14,14,14,14,13,13,13,12,11,10,10,9,8,8,7,7,7,6,6,5,5,5,5,5,4,4,4,4,4,5,5,5,5,5,6,6,7,7,7,7,7,7,7,7,7,7,6,6,5,5,4,4,3,3,2,2,1,0,0,-1,-1,-2,-2,-2,-3,-3,-3,-3,-3,-3,-3,-4,-4,-4,-4,-4,-4,-4,-4,-4,-4,-4,-3,-3,-3,-3,-2,-2,-2,-2,-1,-1,-1,-1,0,0];
const FY=[0,0,0,-1,-1,-2,-2,-2,-1,-1,-1,-1,0,0,1,2,3,4,5,7,8,10,12,13,15,17,19,21,23,26,28,30,33,35,38,40,43,46,48,51,53,55,57,59,61,63,65,67,69,71,73,74,76,77,78,80,81,82,83,84,84,85,86,86,86,87,87,87,87,87,87,87,88,88,88,89,90,90,91,92,93,93,94,95,95,96,97,97,98,98,98,98,98,98,98,98,98,97,96,95,94,93,91,90,88,86,83,81,78,76,73,70,67,63,60,56,53,49,45,41,37,32,28,24,20,16,12,9,5,2,-2,-5,-9,-12,-15,-18,-21,-23,-26,-28,-30,-32,-34,-35,-36,-37,-37,-37,-37,-37,-37,-36,-36,-35,-34,-33,-32,-30,-29,-28,-27,-25,-24,-23,-22,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-8,-7,-6,-5,-4,-3,-2,-1,-1,0,0,0];
const coWrap = document.querySelector('.callouts');
if (isSeq) {
  const cv = heroImg, ctx = cv.getContext('2d'), spacer = document.querySelector('.hero-spacer');
  const frames = Array.from({ length: SEQ_N }, () => { const im = new Image(); im.decoding = 'async'; return im; });
  const src = i => 'img/hero-seq/f' + String(i + 1).padStart(3, '0') + '.webp';
  // кадри вантажимо лише на комп'ютері; на планшеті й телефоні — статичне фото (img.hero-mob)
  let seqLoaded = false;
  const loadFrames = () => { if (seqLoaded || innerWidth <= 900) return; seqLoaded = true; frames[SEQ_N - 1].src = src(SEQ_N - 1); frames.forEach((im, i) => { if (i < SEQ_N - 1) im.src = src(i); }); };
  loadFrames(); addEventListener('resize', loadFrames);
  // вступ: усмішка → закриті очі без прокрутки; далі кадри керуються прокруткою
  let intro = !calm && scrollY < 5, introT0 = 0;
  if (heroFrame && !zoneReady) heroFrame.classList.add('zones-wait');
  if (!intro && !calm) zoneReady = true;   // сторінку відкрили вже прогорнутою — вступ не потрібен
  const INTRO_MS = 3000, introWait = performance.now();
  let cur = intro ? SEQ_N - 1 : 0, drawn = -1, needSize = true, lastZone = -1;
  let lbShift = 0, lbEl = null, auto = null;   // auto — самостійне чергування зон, поки сторінку не гортають
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); drawn = -1; };
  addEventListener('resize', () => { needSize = true; });
  // без ImageBitmap: браузер сам керує пам'яттю розпакованих кадрів; сусідні кадри лише «прогріваємо» (decode)
  const ok = im => im && im.complete && im.naturalWidth;
  const warm = [], WIN = 6;
  const keep = c => { for (let i = Math.max(0, Math.floor(c) - WIN), e = Math.min(SEQ_N - 1, Math.ceil(c) + WIN); i <= e; i++) if (!warm[i] && ok(frames[i])) { warm[i] = 1; if (frames[i].decode) frames[i].decode().catch(() => {}); } };
  const blit = (im, a) => { const s = Math.max(cv.width / SEQ_W, cv.height / SEQ_H), w = SEQ_W * s, h = SEQ_H * s; ctx.globalAlpha = a; ctx.drawImage(im, (cv.width - w) * 0.52, (cv.height - h) * SEQ_OY, w, h); ctx.globalAlpha = 1; };
  // кадр «між» сусідніми: нижній повністю, верхній з прозорістю — рух без ривків
  const drawMix = c => { const a = Math.floor(c), b = Math.min(a + 1, SEQ_N - 1), t = c - a; if (!ok(frames[a]) || (t > .01 && !ok(frames[b]))) return false; blit(frames[a], 1); if (t > .01) blit(frames[b], t); return true; };
  const draw = i => {
    let im = frames[i];
    if (!im.complete || !im.naturalWidth) { for (let d = 1; d < SEQ_N; d++) { const a = frames[i - d], b = frames[i + d]; if (a && a.complete && a.naturalWidth) { im = a; break; } if (b && b.complete && b.naturalWidth) { im = b; break; } } }
    if (!im.complete || !im.naturalWidth) return false;
    const s = Math.max(cv.width / SEQ_W, cv.height / SEQ_H), w = SEQ_W * s, h = SEQ_H * s;
    ctx.drawImage(im, (cv.width - w) * 0.52, (cv.height - h) * SEQ_OY, w, h);
    return im === frames[i];
  };
  const heroEnd = () => heroFrame ? heroFrame.parentElement.offsetHeight : 0;
  const loop = () => {
    if (!intro && scrollY > heroEnd() + 50) { requestAnimationFrame(loop); return; }   // хіро вже за екраном — нічого не малюємо
    if (needSize) { size(); needSize = false; }
    const p = spacer ? Math.min(Math.max(scrollY / Math.max(spacer.offsetHeight, 1), 0), 1) : 0;
    const target = p * (SEQ_N - 1);
    if (intro) {
      const el = performance.now() - introWait, ready = frames.every(ok) || el > 4000;   // вступ — лише коли всі кадри вже декодовані: без підвантажень посеред руху
      if (ready && !introT0) { introT0 = performance.now() + 400; }   // зони — одразу разом з відео   // пів секунди посмішки
      if (introT0) { const t = Math.min(Math.max((performance.now() - introT0) / INTRO_MS, 0), 1); const e = t - Math.sin(2 * Math.PI * t) / (2 * Math.PI) * 0.35; cur = (SEQ_N - 1) * (1 - e); if (t >= 1) { intro = false; zoneReady = true; } }
      if (scrollY > 5) { intro = false; zoneReady = true; }   // почали гортати — віддаємо кадри прокрутці
    } else {
      cur += (target - cur) * 0.14;   // м'яке доганяння — без ривків від коліщатка
      if (Math.abs(target - cur) < 0.005) cur = target;
    }
    if (zoneReady) heroFrame.classList.toggle('zones-wait', cur > 1.5);   // точки — лише коли очі заплющені й кадр стоїть; прокрутка рушить відео — точки ховаються   // точки — лише коли очі заплющені й кадр зупинився
    const i = Math.round(cur);
    keep(cur);
    // зони обличчя перемикаються від прокрутки: усі зони на всю довжину
    if (!intro && zoneReady) { if (scrollY < 5) { if (!auto) auto = setTimeout(() => { tick(); auto = setInterval(tick, 2800); }, 250); } else if (auto) { clearInterval(auto); auto = null; lastZone = -1; } }   // до прокрутки зони чергуються самі; з прокруткою — знову з першої
    if (zoneReady && !auto) { const z = Math.min(cos.length - 1, Math.floor(p * cos.length)); if (z !== lastZone) { lastZone = z; k = z; tick(); } }
    if (Math.abs(cur - drawn) > .004) { if (drawMix(cur)) drawn = cur; else if (draw(i)) drawn = i; }
    if (coWrap && heroK) {
      const f = Math.min(cur, FY.length - 1), a = Math.floor(f), b = Math.min(a + 1, FY.length - 1), t = f - a;
      coWrap.style.translate = ((FX[a] + (FX[b] - FX[a]) * t) * heroK).toFixed(1) + 'px ' + ((FY[a] + (FY[b] - FY[a]) * t) * heroK).toFixed(1) + 'px';
    }
    requestAnimationFrame(loop);
  };
  frames[0].onload = () => { drawn = -1; };
  requestAnimationFrame(loop);
}

// фон «Про центр»: варіант з адреси ?about=warm|interior|wood (тимчасово, для вибору)

// поява карток: кожна секція — свій ефект; ті, що з'являються разом, — по черзі
{
  const groups = [['.dirs .dir', 'appear'], ['#results .ba', 'slide'], ['#reviews .rw', 'fade'], ['#equipment .tile', 'blur'], ['#about .ab3-t > *', 'fade'], ['#about .ab3-f li', 'fade'], ['#about .ab3-cols > div', 'fade'], ['#bookForm, .foot-card, .foot-main .map', 'fade']];
  const aio = new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((e, n) => { e.target.style.setProperty('--ad', Math.min(n, 7) * 110 + 'ms'); e.target.classList.add('anim-in'); aio.unobserve(e.target);
        // картки в горизонтальній стрічці: з'являються всі разом, інакше сусідня картка, якої видно лише край, лишається прозорою
        if (e.target.matches('.dirs .dir')) document.querySelectorAll('.dirs .dir:not(.anim-in)').forEach((d, k) => { d.style.setProperty('--ad', Math.min(n + k + 1, 7) * 110 + 'ms'); d.classList.add('anim-in'); aio.unobserve(d); }); });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  groups.forEach(([sel, type]) => document.querySelectorAll(sel).forEach(el => { el.dataset.anim = type; aio.observe(el); }));
}

// відгуки: розкласти картки по колонках; на планшеті й телефоні — одна стрічка
{ const box = document.querySelector('.rw');
  if (box) {
    const items = [...box.children]; let now = 0;
    // місця всіх карток задала Олена; q0…q11 — текстові відгуки по порядку в розмітці
    const PLAN = { 4: ['q0 endo q1 t05 q10', 'q2 q3 photo q4 aquapure', 'laser q5 t04 q6 q11', 'q7 hair q8 rf q9'],
                   3: ['q0 endo q1 t05 q10 t04 q6', 'q2 q3 photo q4 aquapure q5 q9', 'laser q7 hair q8 rf q11'] };
    const best = n => PLAN[n].map(c => c.split(' ').map(k => items.findIndex(it => it.dataset.slot === k)).filter(i => i >= 0));
    const sec = box.closest('section');
    const lay = () => {
      const n = innerWidth <= 900 ? 1 : innerWidth < 1120 ? 3 : 4;   // 4 колонки від 1120px
      if (n === now) return;
      now = n; box.classList.remove('set');
      const cols = Array.from({ length: n }, () => Object.assign(document.createElement('div'), { className: 'rw-col' }));
      if (n === 1) box.replaceChildren(...items); else { box.replaceChildren(...cols); cols[0].append(...items); }
      // ховаємо хвіст, лише коли в тексті понад 6 рядків (у стрічці — понад 9)
      items.forEach(it => { const q = it.querySelector('blockquote'); if (!q) return; const o = it.matches('.open');
        it.classList.remove('long'); it.classList.toggle('long', o || q.offsetHeight > parseFloat(getComputedStyle(q).lineHeight) * (n > 1 ? 6.5 : 9.5)); });
      if (n > 1) { best(n).forEach((ids, c) => cols[c].append(...ids.map(i => items[i]))); box.classList.add('set'); }
    };
    lay(); addEventListener('resize', lay); document.fonts.ready.then(() => { now = 0; lay(); });
    // «Читати далі» розкриває текст у самій картці
    box.addEventListener('click', e => { const b = e.target.closest('.rw-more'); if (!b) return;
      const o = b.closest('.rw-c').classList.toggle('open'); b.textContent = o ? 'Згорнути' : 'Читати далі'; b.setAttribute('aria-expanded', o); });
    // уся секція: спершу видно приблизно екран відгуків, решта під білим розмиттям
    const all = sec.querySelector('.rw-all button');
    if (all) all.onclick = () => { const o = sec.classList.toggle('all'); all.setAttribute('aria-expanded', o);
      all.firstChild.textContent = o ? 'Згорнути відгуки' : 'Показати всі відгуки'; all.querySelector('.arw').className = 'arw ' + (o ? 'arw-u' : 'arw-d');
      if (!o) sec.scrollIntoView({ behavior: 'smooth' }); };
  }
}

// вікно з відеовідгуком — як перегляд відео в послугах: хрестик, клік повз відео або Esc; стрілками гортаємо інші відгуки
if (document.getElementById('reel')) { const root = document.documentElement, reel = document.getElementById('reel');   // на сторінці послуг відеовідгуків немає
  const v = reel.querySelector('video'), pic = reel.querySelector('img'), [prev, next] = reel.querySelectorAll('.rbtn'); let set = [], at = 0, loop = false;
  // поки відео вантажиться, стоїть його ж перший кадр (а не фото з картки) — перемикання без стрибка; кадри всього ряду підвантажуються при відкритті
  const first = s => s.replace('.mp4', '-first.webp');
  const show = i => {
    const { src, img, name } = set[i];   // src — відео, img — фото (data-pics у картці центру: після відео гортаються фото)
    at = i; v.pause(); reel.classList.toggle('is-pic', !!img); reel.style.setProperty('--ar', loop ? 1.5 : .5625);
    if (img) { v.removeAttribute('src'); v.load(); pic.src = img; pic.alt = name; } else { v.poster = first(src); v.src = src; v.muted = false; }
    [1, 2].forEach(d => { const n = set[i + d]; if (n && n.img) new Image().src = n.img; });
    if (loop && set.at(i - 1).img) new Image().src = set.at(i - 1).img;
    prev.disabled = !loop && !i; next.disabled = !loop && i === set.length - 1; navRing(reel, (i + 1) / set.length);
    reel.setAttribute('aria-label', name);
    if (!reel.open) { reel.showModal(); root.classList.add('modal-open'); }
    if (!img) v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  };
  const to = d => loop ? (at + d + set.length) % set.length : at + d;   // фото центру йдуть по колу: з першого «назад» — на останнє
  const go = d => { if (set[to(d)]) show(to(d)); };
  prev.onclick = () => go(-1); next.onclick = () => go(1);
  // гортання пальцем і мишею, як у вікні на «Послугах»
  let sx = null, sy = 0;
  reel.addEventListener('touchstart', e => { const t = e.touches[0]; sx = e.touches.length === 1 ? t.clientX : null; sy = t.clientY; }, { passive: true });
  reel.addEventListener('touchend', e => { if (sx === null) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1); }, { passive: true });
  let mx = null, moved = false; const slide = x => [v, pic].forEach(n => { n.style.transform = x ? `translateX(${x}px)` : ''; });
  reel.addEventListener('pointerdown', e => { moved = false; if (e.pointerType !== 'mouse' || e.button || e.target.closest('button')) return; if (e.target === v && e.clientY > v.getBoundingClientRect().bottom - 80) return; mx = e.clientX; });   // смугу керування відео не чіпаємо
  addEventListener('pointermove', e => { if (mx === null) return; const dx = e.clientX - mx; if (!moved && Math.abs(dx) < 6) return; moved = true; reel.classList.add('drag'); slide(dx * (set[to(dx < 0 ? 1 : -1)] ? .6 : .15)); });
  const drop = e => { if (mx === null) return; const dx = e.clientX - mx; mx = null; reel.classList.remove('drag'); slide(0); if (e.type === 'pointerup' && Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  reel.addEventListener('click', e => { if (moved) { moved = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  reel.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(d); } }, true);
  reel.addEventListener('click', e => {   // клік повз кадр закриває вікно, а промах поруч зі стрілкою (до 60 px) гортає
    if (e.target.closest('.pol-x')) return reel.close();
    if (e.target !== reel) return;
    const near = [...reel.querySelectorAll('.rbtn')].findIndex(b => { const r = b.getBoundingClientRect(); return r.width && e.clientX > r.left - 60 && e.clientX < r.right + 60 && e.clientY > r.top - 60 && e.clientY < r.bottom + 60; });
    if (near < 0) reel.close(); else go(near ? 1 : -1);
  });
  reel.addEventListener('close', () => { root.classList.remove('modal-open'); v.pause(); v.removeAttribute('src'); v.load(); });
  document.querySelectorAll('[data-reel]').forEach(b => b.addEventListener('click', () => {
    const btns = [...b.closest('.rw, .team').querySelectorAll('[data-reel]')].sort((x, y) => { const p = x.getBoundingClientRect(), q = y.getBoundingClientRect(); return p.top - q.top || p.left - q.left; });   // порядок як на екрані: зверху вниз
    loop = !!b.dataset.pics;   // картка центру гортається окремо, відео спеціалістів — окремо
    set = btns.filter(x => loop ? x === b : !x.dataset.pics).flatMap(x => [{ b: x, src: x.dataset.reel, name: x.getAttribute('aria-label') }, ...(x.dataset.pics || '').split(';').filter(Boolean).map(p => { const [img, name] = p.split('|'); return { img, name }; })]);
    set.forEach(x => { if (x.src) new Image().src = first(x.src); });
    show(set.findIndex(x => x.b === b));
  }));
  // картка лікаря: клік по фото відкриває її відео (після перетягування клік гасить dragScroll)
  document.querySelectorAll('.team .doc').forEach(d => { const b = d.querySelector('[data-reel]'), p = d.querySelector('.plus'); d.addEventListener('click', e => { if (e.target.closest('a,button')) return; const to = (e.target.closest('.plate') && p) || b; if (to) to.click(); }); });
}

// Хіро на телефоні й планшеті: відео (на комп'ютері — кадри на канвасі, відео не вантажиться).
// Як на сайті Velmar (перевірено на iPhone): джерело підставляє скрипт, muted ще й властивістю, load() + play(),
// повтор на canplay, у режимі енергозбереження — запуск на перший дотик (touchend/click), доки не заграє
{ const v = document.querySelector('video.hero-mob');
  let mode = '';   // яке відео стоїть: land / mob; при зміні ширини (поворот, DevTools) — перепідставляємо
  const setup = () => { if (!v || !(innerWidth <= 900 || document.documentElement.classList.contains('noseq'))) return;
    const land = innerWidth > 640, m = land ? 'land' : 'mob'; if (m === mode) return; const first = !mode; mode = m;
    v.querySelectorAll('source').forEach(x => x.remove());   // планшет (і вертикально, і горизонтально) — горизонтальне відео, як кадри на комп'ютері (обличчя праворуч, велике)
    const src = land ? 'img/hero-face.mp4' : innerWidth <= 640 ? 'img/hero-mob.mp4' : 'img/hero-mob-hd.mp4';
    v.classList.toggle('land', land); v.poster = land ? 'img/hero-poster.jpg' : 'img/hero-mob-poster.jpg';
    const s = document.createElement('source'); s.src = innerWidth <= 640 ? src + '#t=0.8' : src; s.type = 'video/mp4'; v.appendChild(s);   // телефон: старт з 0,8 с фрагментом у src, без окремої перемотки
    v.muted = true; v.defaultMuted = true; v.setAttribute('autoplay', ''); v.setAttribute('playsinline', '');
    v.addEventListener('canplay', () => { if (v.paused && !v.ended && !v.dataset.held) v.play().catch(() => {}); }, { once: true });
    v.preload = 'auto'; v.load();
    v.play().catch(() => {});
    if (!first) return;
    const kick = () => { if (v.paused && !v.ended && !v.dataset.held) v.play().catch(() => {}); };
    const unkick = () => { document.removeEventListener('touchend', kick); document.removeEventListener('click', kick); };
    document.addEventListener('touchend', kick, { passive: true }); document.addEventListener('click', kick);
    v.addEventListener('playing', unkick, { once: true });
  };
  setup(); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(setup, 150); });
}

// паралакс нижче відгуків: фон запису повільніший за текст, DERM HUB виїжджає знизу
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const book = document.querySelector('.booking'), big = document.querySelector('.bigword');
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));
  let queued = false;
  const par = () => {
    queued = false;
    const H = innerHeight;
    if (book) { const r = book.getBoundingClientRect(); if (r.bottom > -100 && r.top < H + 100) book.style.setProperty('--py', (cl(r.top / H, -1.2, 1.2) * -150).toFixed(1) + 'px'); }
    if (big) { const r = big.getBoundingClientRect(), top0 = r.top - (big._by || 0) * r.height / 100; const hv = r.height + Math.min(0, parseFloat(getComputedStyle(big).marginBottom) || 0), k = cl((H - top0) / (hv * 0.95), 0, 1); big._by = (1 - k) * 55; big.style.setProperty('--by', big._by.toFixed(1) + '%'); }   // hv — видима висота: низ рядка ховається під край футера
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(par); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); par();
}

// курсор у стилі точок зон із хіро (лише для миші)
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const cur = document.createElement('div'); cur.className = 'cur off'; cur.setAttribute('aria-hidden', 'true'); document.body.appendChild(cur);
  document.documentElement.classList.add('has-cur');
  // вікна (dialog) відкриваються над усією сторінкою — курсор щоразу піднімаємо над ними
  if (cur.showPopover) {
    cur.popover = 'manual';
    const lift = () => { if (cur.matches(':popover-open')) cur.hidePopover(); cur.showPopover(); }; lift();
    new MutationObserver(m => { if (m.some(x => x.target.open)) lift(); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  }
  const HOT = 'a,button,select,label,summary,[role=button],.co .pt,.tab,.slot,#svcPanels .svc,.doc:has(.doc-play) .plate';
  const TXT = 'input:not([type=checkbox]):not([type=radio]),textarea';
  let hot = null, inv = false;   // на червоних кнопках курсор білий, інакше зливається
  // зовнішнє коло доганяє точку: точка завжди під мишею, коло підтягується з легкою затримкою й центрується на ній
  let mx = 0, my = 0, rx = null, ry = 0, raf = 0;
  const tick = () => { const k = cur.classList.contains('drag') ? 1 : .2; rx += (mx - rx) * k; ry += (my - ry) * k;
    if (Math.abs(mx - rx) < .15 && Math.abs(my - ry) < .15) { rx = mx; ry = my; raf = 0; } else raf = requestAnimationFrame(tick);
    cur.style.transform = `translate(${rx}px,${ry}px)`; cur.style.setProperty('--dx', (mx - rx).toFixed(1) + 'px'); cur.style.setProperty('--dy', (my - ry).toFixed(1) + 'px'); };
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY; if (rx === null) { rx = mx; ry = my; } if (!raf) raf = requestAnimationFrame(tick);
    const t = e.target.closest ? e.target : null;
    cur.classList.toggle('off', !!(t && t.closest(TXT)));
    const h = t && t.closest(HOT);
    if (h !== hot) { hot = h; const c = h && getComputedStyle(h).backgroundColor.match(/[\d.]+/g); inv = !!(c && +c[0] > 150 && +c[1] < 90 && +c[2] < 90 && (c[3] === undefined || +c[3] > .5)); }
    cur.classList.toggle('inv', inv);
    cur.classList.toggle('act', !!h); cur.classList.toggle('nav', !!(t && t.closest('.rbtn')));   // над стрілками гортання курсор стає маленькою червоною крапкою
  }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.add('off'));
  document.addEventListener('pointerenter', () => cur.classList.remove('off'));
}






// карта в «Контактах»: власний векторний стиль на тайлах OpenFreeMap (без ключа) у кольорах сайту, з червоним піном; SVG — запасний варіант
(() => {
  const box = document.querySelector('.map'); if (!box) return;
  const LL = [30.9524525, 50.3566422], V = '4.7.1';
  const C = { bg: '#E7DFD6', res: '#E3DAD0', green: '#D6D2C3', water: '#9C8F85', bld: '#D8CCC0', bldLine: '#CBBDB0',
    minor: '#FFFFFF', major: '#FFFFFF', majorCase: '#C9BAAD', trunk: '#7A6D66', rail: '#A79A90',
    txt: '#6B5F58', txtMain: '#2A2321', halo: '#E7DFD6', poi: '#4A3F3A' };
  const NAME = ['coalesce', ['get', 'name:uk'], ['get', 'name']];
  const F = ['Noto Sans Regular'], FB = ['Noto Sans Bold'], src = 'omt';
  const cls = (...c) => ['match', ['get', 'class'], c, true, false];
  const W = (a, b, c) => ['interpolate', ['exponential', 1.5], ['zoom'], 12, a, 15, b, 18, c];
  const line = (id, f, color, w, extra = {}) => ({ id, type: 'line', source: src, 'source-layer': 'transportation', filter: f, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': w, ...extra } });
  const POI = cls('park', 'school', 'college', 'place_of_worship', 'town_hall', 'railway', 'bus', 'library', 'stadium', 'sports_centre', 'cafe', 'monument', 'attraction', 'museum', 'theatre', 'cinema');
  const style = {
    version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: { [src]: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': C.bg } },
      { id: 'res', type: 'fill', source: src, 'source-layer': 'landuse', filter: cls('residential', 'suburb', 'neighbourhood'), paint: { 'fill-color': C.res } },
      { id: 'green', type: 'fill', source: src, 'source-layer': 'landcover', filter: cls('grass', 'wood', 'farmland'), paint: { 'fill-color': C.green, 'fill-opacity': .8 } },
      { id: 'park', type: 'fill', source: src, 'source-layer': 'park', paint: { 'fill-color': C.green } },
      { id: 'water', type: 'fill', source: src, 'source-layer': 'water', paint: { 'fill-color': C.water } },
      { id: 'waterway', type: 'line', source: src, 'source-layer': 'waterway', paint: { 'line-color': C.water, 'line-width': 1.6 } },
      { id: 'bld', type: 'fill', source: src, 'source-layer': 'building', minzoom: 14, paint: { 'fill-color': C.bld, 'fill-outline-color': C.bldLine } },
      line('minor', cls('minor', 'service'), C.minor, W(.5, 3.2, 14)),
      line('major-case', cls('secondary', 'tertiary'), C.majorCase, W(2, 8, 26)),
      line('major', cls('secondary', 'tertiary'), C.major, W(1.2, 6, 22)),
      line('trunk', cls('primary', 'trunk', 'motorway'), C.trunk, W(2, 6, 20)),
      line('rail', cls('rail', 'transit'), C.rail, 1.4, { 'line-dasharray': [3, 2] }),
      { id: 'road-name', type: 'symbol', source: src, 'source-layer': 'transportation_name', minzoom: 13.5,
        layout: { 'symbol-placement': 'line', 'text-field': NAME, 'text-font': F, 'text-size': ['interpolate', ['linear'], ['zoom'], 14, 10.5, 17, 13], 'text-letter-spacing': .04 },
        paint: { 'text-color': C.txt, 'text-halo-color': C.halo, 'text-halo-width': 1.6 } },
      { id: 'poi-dot', type: 'circle', source: src, 'source-layer': 'poi', minzoom: 14.5, filter: ['all', ['has', 'name'], POI],
        paint: { 'circle-radius': 3.2, 'circle-color': C.poi, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.4, 'circle-opacity': .75 } },
      { id: 'poi', type: 'symbol', source: src, 'source-layer': 'poi', minzoom: 14.5, filter: ['all', ['has', 'name'], POI],
        layout: { 'text-field': NAME, 'text-font': F, 'text-size': 11.5, 'text-max-width': 8, 'text-anchor': 'left', 'text-offset': [.9, 0], 'text-justify': 'left' },
        paint: { 'text-color': C.poi, 'text-halo-color': C.halo, 'text-halo-width': 1.6 } },
      { id: 'place', type: 'symbol', source: src, 'source-layer': 'place', filter: cls('suburb', 'neighbourhood', 'quarter', 'town', 'city', 'village'),
        layout: { 'text-field': NAME, 'text-font': FB, 'text-size': ['match', ['get', 'class'], ['city', 'town'], 16, 12], 'text-transform': 'uppercase', 'text-letter-spacing': .14 },
        paint: { 'text-color': C.txtMain, 'text-halo-color': C.halo, 'text-halo-width': 2, 'text-opacity': .8 } }
    ]
  };
  const load = () => new Promise((ok, no) => {
    if (window.maplibregl) return ok();
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `js/vendor/maplibre-gl.css?v=${V}`; document.head.appendChild(l);
    const s = document.createElement('script'); s.src = `js/vendor/maplibre-gl.js?v=${V}`; s.onload = ok; s.onerror = no; document.head.appendChild(s);
  });
  const init = () => load().then(() => {
    const el = document.createElement('div'); el.className = 'map-gl'; el.setAttribute('aria-hidden', 'true'); box.prepend(el);
    const m = new maplibregl.Map({ container: el, style, center: [LL[0] + .0008, LL[1] - .0012], zoom: 14.9, interactive: false, attributionControl: false, fadeDuration: 0 });
    box._gl = m;
    const pin = document.createElement('div'); pin.className = 'map-pin'; pin.innerHTML = '<i></i><b></b><span>Derm Hub</span>';
    new maplibregl.Marker({ element: pin, anchor: 'center' }).setLngLat(LL).addTo(m);
    m.once('idle', () => box.classList.add('gl-on')); m.once('load', () => setTimeout(() => box.classList.add('gl-on'), 1500));
  }).catch(e => console.warn('map:', e));
  if (!('IntersectionObserver' in window)) return init();
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); init(); } }, { rootMargin: '800px 0px' });
  io.observe(box);
})();




// телефон: відгуки й лікарі — як «До/після»: картка, що виходить за правий край, видна частково й м'яко притемнена
['.team', '.rw'].forEach(sel => {
  const r = document.querySelector(sel); if (!r) return;
  const upd = () => {
    const kids = [...r.children];
    if (innerWidth > 700) { kids.forEach(ch => ch.style.opacity = ''); return; }
    dimRail(r, .35);
  };
  r.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); addEventListener('load', upd); upd();
});

// стрілки до рядків, що гортаються: напрями послуг; лікарі й відгуки на телефоні
document.querySelectorAll('.rail-nav[data-rail]:not(.tabs-nav)').forEach(n => {
  const r = document.querySelector(n.dataset.rail), [prev, next] = n.children; if (!r) return;
  const upd = () => { n.classList.toggle('none', r.scrollWidth <= r.clientWidth + 4); prev.disabled = r.scrollLeft < 4; next.disabled = r.scrollLeft > r.scrollWidth - r.clientWidth - 4; navRing(n, r.scrollWidth > r.clientWidth ? (r.scrollLeft + r.clientWidth) / r.scrollWidth : 1); };
  prev.onclick = () => r.scrollBy({ left: -r.clientWidth * .8, behavior: 'smooth' }); next.onclick = () => r.scrollBy({ left: r.clientWidth * .8, behavior: 'smooth' });
  r.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); addEventListener('load', upd); upd();
});

// телефон: хіро — дівчина відкриває очі, посміхається, заплющує очі й завмирає; тоді по черзі з'являються плашки з лініями до зон.
// Від найменшого дотику чи прокрутки — «оживає» знову
(() => {
  const fr = document.querySelector('.hero-frame'), vid = fr && fr.querySelector('.hero-mob'); if (!fr || !vid) return;
  const mq = matchMedia('(max-width:640px)'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const START = .8, STOP = 6.8, RATE = 1.35;   // секунди відео: старт перед відкриттям очей, зупинка — очі щойно заплющились
  const setLoop = () => { vid.loop = !mq.matches; }; setLoop(); mq.addEventListener('change', setLoop);
  const items = [...document.querySelectorAll('.callouts .co .lb')].map(l => [(l.querySelector('b') || {}).textContent || '', (l.querySelector('span') || {}).textContent || '']).filter(x => x[0]);
  if (still) return;
  // зони на кадрі із заплющеними очима — data-mx/my у index.html (частки ширини/висоти відео)
  const PT = [...document.querySelectorAll('.callouts .co')].map(c => [+c.dataset.mx, +c.dataset.my]);
  const NS = 'http://www.w3.org/2000/svg';
  const box = document.createElement('div'); box.className = 'hero-tags'; box.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS(NS, 'svg'); box.appendChild(svg); fr.appendChild(box);
  let i = 0, lastT = 0, y0 = 0, frozen = false;
  const clear = () => { box.querySelectorAll('.htag').forEach(el => { el.classList.remove('in'); el.classList.add('out'); setTimeout(() => el.remove(), 800); }); svg.querySelectorAll('path').forEach(p => { p.classList.remove('in'); setTimeout(() => p.remove(), 800); }); };
  const render = () => {
    if (!mq.matches || !frozen || !items.length || document.hidden || scrollY > innerHeight * .8 || Date.now() - lastT < 2000) return;
    // смуга для підпису: між шапкою і текстом (текст Hero тепер унизу над кнопками)
    const hd = document.querySelector('.head'), eb = fr.querySelector('.hero-glass .eyebrow'); if (!eb) return;
    const F = fr.getBoundingClientRect(), V = vid.getBoundingClientRect();
    const top = (hd ? hd.getBoundingClientRect().bottom : F.top + 70) - F.top + 14, bot = eb.getBoundingClientRect().top - F.top - 18;
    if (bot - top < 70) return;
    let n, px, py, ok = false;
    for (let t = 0; t < items.length && !ok; t++) { n = i++ % items.length; const p = PT[n] || PT[0]; px = V.left - F.left + p[0] * V.width; py = V.top - F.top + p[1] * V.height; ok = py >= top - 8 && py <= bot + 8; }
    if (!ok) return;
    const [b, sp] = items[n];
    lastT = Date.now();
    const el = document.createElement('div'); el.className = 'htag'; el.innerHTML = '<b></b><span></span>';
    el.firstChild.textContent = b; el.lastChild.textContent = sp; box.appendChild(el);
    const w = el.offsetWidth, h = el.offsetHeight;
    const x = 20;   // лівий край плашки — по полю сітки el.style.left = x + 'px';
    const y = Math.round(Math.min(Math.max(py - h / 2 - 30, top), bot - h)); el.style.top = y + 'px';
    const x1 = x + w, y1 = y + h / 2 + 6, len = Math.hypot(px - x1, py - y1);
    const ln = document.createElementNS(NS, 'path'); ln.setAttribute('d', 'M' + px + ' ' + py + ' L' + x1 + ' ' + y1);
    ln.style.strokeDasharray = len; ln.style.strokeDashoffset = len; svg.appendChild(ln);
    requestAnimationFrame(() => requestAnimationFrame(() => { ln.classList.add('in'); ln.style.strokeDashoffset = 0; }));
    setTimeout(() => el.classList.add('in'), 650);
    setTimeout(() => { el.classList.remove('in'); el.classList.add('out'); ln.classList.remove('in'); setTimeout(() => { el.remove(); ln.remove(); }, 800); }, 2700);
  };
  setInterval(render, 2600);
  const freeze = () => { vid.dataset.held = 1; vid.pause(); frozen = true; y0 = scrollY; setTimeout(render, 150); };
  const watch = () => { if (!mq.matches || frozen) return; if (vid.currentTime >= STOP) freeze(); else if (!vid.paused) requestAnimationFrame(watch); };
  vid.addEventListener('play', () => { delete vid.dataset.held; if (!mq.matches) return; vid.playbackRate = RATE; frozen = false; clear(); requestAnimationFrame(watch); });
  vid.addEventListener('ended', () => { if (mq.matches && !frozen) freeze(); });
  const wake = () => { if (!mq.matches || !(frozen || vid.paused)) return; frozen = false; clear(); if (vid.readyState >= 2) vid.currentTime = START; vid.play().catch(() => {}); };   // перемотка лише коли є дані — інакше iPhone «підвисає»
  addEventListener('scroll', () => { if (Math.abs(scrollY - y0) > 2) wake(); }, { passive: true });
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && mq.matches && (frozen || vid.paused)) wake(); }), { threshold: .3 }).observe(fr);
  addEventListener('touchstart', wake, { passive: true });
  addEventListener('pointerdown', wake, { passive: true });
})();



// каруселі: картки, що виходять за правий чи лівий край, м'яко притемнені (однаково з обох боків)
function dimRail(r, minO) {
  const R = r.getBoundingClientRect(), fade = Math.min(Math.max(innerWidth * .09, 70), 200);
  [...r.children].forEach(ch => { const b = ch.getBoundingClientRect(); if (!b.width) return; let o = 1;
    if (b.right > R.right + 2) o = (R.right - fade - b.left) / Math.max(b.width - fade, 1) * .7 + .3;
    else if (b.left < R.left + parseFloat(getComputedStyle(r).paddingLeft) - 2) o = (b.right - fade - R.left - parseFloat(getComputedStyle(r).paddingLeft)) / Math.max(b.width - fade, 1) * .7 + .3;
    o = Math.max(minO, Math.min(1, o)); ch.style.opacity = o < .999 ? o.toFixed(2) : ''; });
}

// популярні процедури (комп'ютер; на планшеті й телефоні — свайп і стрілки): секція прилипає, а ряд карток їде вліво при вертикальному скролі —
// translateX від 0 до -(ширина ряду - ширина вікна); довжина прокрутки залежить від кількості карток.
// hold — пауза на початку й у кінці (~2 прокрутки коліщатком): секція стоїть, щоб її встигли роздивитись
{ const sec = document.querySelector('.dirs'), stage = sec && sec.querySelector('.dirs-stage'), pin = stage && stage.querySelector('.dirs-pin'),
    row = pin && pin.querySelector('.dirs-row'), prev = pin && pin.querySelector('[data-prev]'), next = pin && pin.querySelector('[data-next]');
  if (row) {
    const mq = matchMedia('(min-width:701px) and (hover:hover)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
    let on = false, dist = 0, top = 0, hold = 0, queued = false;
    const head = () => (document.querySelector('.head') || {}).offsetHeight || 0;
    const move = () => {
      queued = false; if (!on) return;
      const card = row.children[1].offsetLeft - row.children[0].offsetLeft, max = Math.round(dist / card);   // їде цілими картками — вони завжди стоять у сітці
      const n = Math.min(max, Math.max(0, Math.round((top - stage.getBoundingClientRect().top - hold) / card)));
      row.style.transform = 'translate3d(' + (n === max ? -dist : -n * card) + 'px,0,0)';
      prev.disabled = n < 1; next.disabled = n >= max; navRing(next.parentElement, (n + 1) / (max + 1));
    };
    // стрілка прокручує сторінку рівно на одну картку: ряд їде разом зі скролом
    const go = d => {
      const card = row.children[1].offsetLeft - row.children[0].offsetLeft, y0 = stage.getBoundingClientRect().top + scrollY - top + hold;
      const at = Math.min(dist, Math.max(0, scrollY - y0)), to = Math.min(dist, Math.max(0, (d > 0 ? Math.floor(at / card + .05) + 1 : Math.ceil(at / card - .05) - 1) * card));
      scrollTo({ top: y0 + to, behavior: 'smooth' });
    };
    const setup = () => {
      on = mq.matches && !calm.matches; sec.classList.toggle('hx', on); sec._go = on ? go : null;
      if (!on) { stage.style.height = ''; pin.style.top = ''; row.style.transform = ''; return; }
      row.style.transform = '';
      const last = row.lastElementChild, cs = getComputedStyle(row);
      dist = Math.max(0, last.offsetLeft + last.offsetWidth - row.children[0].offsetLeft - (row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)));
      const hh = head(), ph = pin.offsetHeight;
      top = Math.max(hh, Math.round((innerHeight - ph + hh) / 2));
      pin.style.top = top + 'px';
      hold = Math.round(Math.min(320, Math.max(200, innerHeight * .28)));
      stage.style.height = (ph + dist + hold * 2) + 'px';
      move();
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(move); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', setup); addEventListener('load', setup);
    mq.addEventListener('change', setup); calm.addEventListener('change', setup);
    setup();
  }
}

/* Футер: DERM HUB рівно на ширину контейнера — по видимих краях літер (без бічних відступів гліфів) */
(() => {
  const w = document.querySelector('.footer .bigword'); if (!w) return;
  const cx = document.createElement('canvas').getContext('2d'); if (!('letterSpacing' in cx)) return;
  const txt = w.textContent.trim();
  const ink = () => { const cs = getComputedStyle(w); cx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; const px = v => v === 'normal' ? '0px' : v; cx.letterSpacing = px(cs.letterSpacing); cx.wordSpacing = px(cs.wordSpacing); const m = cx.measureText(txt); return { l: -m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, fs: parseFloat(cs.fontSize), up: m.actualBoundingBoxAscent, dn: m.actualBoundingBoxDescent }; };
  const fit = () => {
    w.style.fontSize = ''; w.style.left = ''; w.style.position = 'relative'; w.style.marginTop = w.style.marginBottom = ''; w.style.scale = ''; w.style.translate = 'none';   // міряємо без паралаксу
    const edge = getComputedStyle(w).getPropertyValue('--bw-edge').trim() === '1';   // 1 — слово на всю ширину вікна, від краю до краю
    const W = edge ? document.documentElement.clientWidth : w.parentElement.clientWidth - parseFloat(getComputedStyle(w.parentElement).paddingLeft) - parseFloat(getComputedStyle(w.parentElement).paddingRight);
    for (let i = 0; i < 3; i++) { const k = ink(); w.style.fontSize = (k.fs * W / (k.r - k.l)) + 'px'; }
    const g = document.createRange(); g.selectNodeContents(w); const t = g.getBoundingClientRect(), k = ink();
    const cs = getComputedStyle(w.parentElement); const cl = edge ? 0 : w.parentElement.getBoundingClientRect().left + parseFloat(cs.paddingLeft);
    w.style.left = (cl - (t.left + k.l)) + 'px';
    // низ літер — рівно по низу футера (тобто по низу вікна, коли сторінку догорнуто)
    const pb = document.createElement('i'); pb.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; w.append(pb);
    const base = pb.getBoundingClientRect().top; pb.remove();
    const cs2 = getComputedStyle(w), top = w.getBoundingClientRect().top, gap = w.closest('.footer').getBoundingClientRect().bottom - base;   // базова лінія = низ футера: літери стоять на краю вікна без зазору
    w.style.marginBottom = (parseFloat(cs2.marginBottom) - gap) + 'px';
    // --bw-y: витягнути літери вгору (1 — без змін). Від рядка над написом до верху літер — завжди --sp-3xl
    const y = parseFloat(cs2.getPropertyValue('--bw-y')) || 1;
    w.style.translate = '';
    if (y !== 1) { w.style.transformOrigin = '50% ' + (base - top) + 'px'; w.style.scale = '1 ' + y; }
    const prev = w.previousElementSibling, G = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sp-3xl')) || 64;
    if (prev) { const capTop = base - k.up * y; w.style.marginTop = (parseFloat(cs2.marginTop) + prev.getBoundingClientRect().bottom + G - capTop) + 'px'; }
  };
  let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(fit, 120); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit); fit();
})();

/* Футер: літери DERM HUB гнуться від курсора, як трава, і гойдаються назад. Низ літер стоїть на місці.
   У спокої видно звичайний текст; на час руху поверх нього лежить canvas із тими самими літерами.
   Підкрутити: PUSH — сила нахилу, SPRING — швидкість гойдання, CALM — як швидко заспокоюється */
(() => {
  const w = document.querySelector('.footer .bigword');
  if (!w || matchMedia('(prefers-reduced-motion: reduce)').matches || !('letterSpacing' in CanvasRenderingContext2D.prototype)) return;
  const PUSH = .6, KICK = .5, SPRING = 70, CALM = 2.6, LIMIT = .42;
  const txt = w.textContent.trim(), cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.className = 'bw-cv'; cv.setAttribute('aria-hidden', 'true');
  let g = null, mouse = null, px = null, run = false, last = 0;
  const build = () => {
    const cs = getComputedStyle(w), D = Math.min(2, devicePixelRatio || 1), sy = parseFloat((cs.scale || '').split(' ')[1]) || 1, spc = v => v === 'normal' ? '0px' : v;
    const x = document.createElement('canvas').getContext('2d');
    x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; x.letterSpacing = spc(cs.letterSpacing); x.wordSpacing = spc(cs.wordSpacing);
    const all = x.measureText(txt), H = all.actualBoundingBoxAscent * sy, W = all.actualBoundingBoxRight + all.actualBoundingBoxLeft, P = Math.ceil(H * LIMIT), dn = 8;
    const pr = document.createElement('i'); pr.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; w.prepend(pr);
    const a = pr.getBoundingClientRect(), b = w.getBoundingClientRect(), ox = a.left - b.left, base = (a.top - b.top) / sy; pr.remove();
    const h = Math.ceil(H) + dn * 2, L = [];
    [...txt].forEach((ch, i) => {
      if (ch === ' ') return;
      const m = x.measureText(ch), l = m.actualBoundingBoxLeft, lw = m.actualBoundingBoxRight + l, at = x.measureText(txt.slice(0, i + 1)).width - m.width;
      const im = document.createElement('canvas'); im.width = Math.ceil((lw + 8) * D); im.height = h * D;
      const q = im.getContext('2d'); q.scale(D, D); q.translate(4 + l, h - dn); q.scale(1, sy); q.font = x.font; q.fillStyle = cs.color; q.fillText(ch, 0, 0);
      L.push({ im, x: at - l - 4, cx: at - l + lw / 2, w: lw, a: 0, v: 0 });
    });
    cv.width = (W + 2 * P) * D; cv.height = h * D;
    cv.style.cssText = `width:${cv.width / D}px;height:${h / sy}px;left:${ox - P}px;top:${base - (h - dn) / sy}px`;
    g = { L, H, W, P, D, h, dn };
  };
  const draw = () => {
    const { L, H, P, D, h, dn } = g; c.clearRect(0, 0, cv.width, cv.height);
    for (const l of L) for (let y = 0; y < l.im.height; y += 2) {
      const t = Math.max(0, (h - dn - y / D) / H), n = Math.min(2, l.im.height - y);
      c.drawImage(l.im, 0, y, l.im.width, n, (P + l.x + l.a * t * t) * D, y, l.im.width, n);
    }
  };
  const stop = () => { run = false; w.classList.remove('bw-on'); cv.remove(); if (g) g.L.forEach(l => l.a = l.v = 0); };
  const tick = now => {
    if (!run || !g) return;
    let dt = Math.min(.05, (now - last) / 1000), e = 0; last = now;
    for (; dt > 0; dt -= 1 / 240) {
      const s = Math.min(dt, 1 / 240);
      for (const l of g.L) {
        const d = mouse == null ? 0 : (l.cx - mouse) / (g.W * .075);
        l.v += ((PUSH * g.H * d * Math.exp(-d * d) - l.a) * SPRING - l.v * CALM) * s; l.a += l.v * s;
        if (Math.abs(l.a) > LIMIT * g.H) { l.a = LIMIT * g.H * Math.sign(l.a); l.v *= -.2; }
      }
    }
    for (const l of g.L) e += Math.abs(l.v) + Math.abs(l.a);
    if (e < 1 && mouse == null) return stop();
    draw(); requestAnimationFrame(tick);
  };
  const start = () => { if (run) return; if (!g) build(); run = true; last = performance.now(); w.append(cv); draw(); w.classList.add('bw-on'); requestAnimationFrame(tick); };
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const leave = () => { mouse = px = null; };
    addEventListener('pointermove', e => {
      const r = w.getBoundingClientRect(); if (e.clientY < r.top - 60 || r.top > innerHeight) return leave();
      if (!g) build();
      const top = cv.isConnected ? cv.getBoundingClientRect().top : r.bottom - g.H * 1.4; if (e.clientY < top - 40) return leave();
      start(); const x = e.clientX - cv.getBoundingClientRect().left - g.P, dx = px == null ? 0 : Math.max(-60, Math.min(60, x - px)); mouse = px = x;
      for (const l of g.L) { const q = Math.abs(x - l.cx) / (l.w * .5 + 20); if (q < 1) l.v += dx * KICK * (g.H / 60) * (1 - q * .5); }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
  } else {
    // без миші: один легкий порив, коли напис з'явився на екрані
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); document.fonts.ready.then(() => { start(); g.L.forEach((l, i) => setTimeout(() => { l.v += g.H * 1.6; }, i * 70)); }); }, { threshold: .6 });
    io.observe(w);
  }
  addEventListener('resize', () => { stop(); g = null; });
})();

/* Hero (≥901): лічильник зон — праворуч на відео, лівий край на колонці сітки (найправіша, де вміщується найдовша назва), по центру висоти кнопок */
(() => {
  const z = document.querySelector('.hg-body .hg-zone'), cta = document.querySelector('.hg-body .hero-cta'), fr = document.querySelector('.hero-frame'), wp = document.querySelector('.wrap'), nm = document.querySelector('.hg-name');
  if (!z || !cta || !fr) return;
  const probe = document.createElement('i'); probe.style.cssText = 'position:absolute;visibility:hidden;width:var(--gut);height:0'; document.body.appendChild(probe);
  const names = [...document.querySelectorAll('.co .lb b')].map(b => b.textContent).concat('Судини і пігментація');   // найдовша назва
  const put = () => {
    if (innerWidth <= 900) { z.style.left = z.style.top = ''; return; }
    const op = z.offsetParent; if (!op) return;
    const W = fr.clientWidth, pad = wp ? parseFloat(getComputedStyle(wp).paddingLeft) : 48, gut = probe.offsetWidth, col = (W - 2 * pad - 11 * gut) / 12;
    // лічильник: однакова ширина — від колонки до правого поля сітки; береться найправіша колонка, де найдовша назва ще вміщується в один рядок
    // (для цього назва трохи стискається: спершу трекінг, далі кегль, не менше 10px — однаково для всіх назв)
    const keep = nm ? nm.textContent : '', colX = i => pad + i * (col + gut);
    const STEPS = innerWidth > 1180 ? [[12, .12]] : [[12, .12], [12, .1], [12, .08], [11.5, .08], [11, .06], [10.5, .06], [10, .06]];   // капс-мітка: трекінг не менше +6%
    let cw = 0; const fits = w => { if (!nm) return true; for (const [fs, ls] of STEPS) { nm.style.fontSize = fs + 'px'; nm.style.letterSpacing = ls + 'em'; let m = 0; names.forEach(n => { nm.textContent = n; m = Math.max(m, z.offsetWidth); }); if (m <= w) { cw = m; return true; } } return false; };
    z.style.width = ''; let ic = 11; while (ic > 0 && !fits(W - pad - colX(ic))) ic--;
    if (nm) nm.textContent = keep; z.style.width = Math.ceil(cw) + 'px';   // ширина — по найдовшій назві, однакова для всіх зон
    // плашки: найправіша колонка, де вміщується найширша плашка, але правіше за всі точки
    const lbs = [...document.querySelectorAll('.co .lb')];
    const lbW = Math.max(0, ...lbs.map(l => l.offsetWidth));
    const ptX = Math.max(0, ...[...document.querySelectorAll('.co')].map(c => parseFloat(c.style.left) || 0)) + 28;
    let il = 11; while (il > 0 && colX(il) + lbW > W - pad) il--;
    if (colX(il) < ptX) { il = 0; while (il < 11 && colX(il) < ptX) il++; }
    window.__heroLaneX = Math.min(colX(il), W - pad - lbW);   // плашка не переноситься: якщо колонка затісна — зсуваємо лівіше
    const o = op.getBoundingClientRect(), f = fr.getBoundingClientRect(), c = (cta.lastElementChild || cta).getBoundingClientRect();
    z.style.right = ''; z.style.left = (f.left + W - pad - Math.ceil(cw) - o.left) + 'px';   // правий край — по правому полю сітки (як перемикач мов)
    z.style.top = (c.top + c.height / 2 - z.offsetHeight / 2 - o.top) + 'px';
  };
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(put, 80); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(put); put();
})();

/* Hero: підпис активної зони не перекриває текст, кнопки, шапку й лічильник — інакше ховаємо підпис */
(() => {
  const fr = document.querySelector('.hero-frame'); if (!fr) return;
  const obs = () => [...document.querySelectorAll('.hg-body .eyebrow, .hg-body h1, .hg-body .lead, .hg-body .hero-cta, .hg-body .hg-zone, .head')].filter(e => e.offsetParent || getComputedStyle(e).position === 'fixed' || getComputedStyle(e).position === 'sticky').map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
  const hit = (a, b) => a.left < b.right + 8 && a.right > b.left - 8 && a.top < b.bottom + 8 && a.bottom > b.top - 8;
  const check = () => {
    const c = document.querySelector('.co.on'); document.querySelectorAll('.co.lb-off').forEach(x => x !== c && x.classList.remove('lb-off'));
    if (!c) return; const lb = c.querySelector('.lb'); if (!lb) return;
    const r = lb.getBoundingClientRect(); c.classList.toggle('lb-off', obs().some(o => hit(r, o)));
  };
  setInterval(() => { if (fr.getBoundingClientRect().bottom > 0) check(); }, 250);
})();

/* Hero: плашка активної зони — у «смузі» на відео: лівий край по колонці сітки (як лічильник; на телефоні — по полю),
   по висоті між шапкою і лічильником / текстом. Лінія від точки до найближчого краю плашки, за потреби під нахилом. */
(() => {
  const fr = document.querySelector('.hero-frame'); if (!fr) return;
  const head = document.querySelector('.head'), zone = document.querySelector('.hg-body .hg-zone'), wp = document.querySelector('.wrap');
  const firstText = () => document.querySelector('.hg-body .eyebrow');
  const step = () => {
    requestAnimationFrame(step);
    const f = fr.getBoundingClientRect(); if (f.bottom < 0 || f.top > innerHeight) return;
    const c = document.querySelector('.co.on'); if (!c) return;
    const lb = c.querySelector('.lb'), ln = c.querySelector('.ln'), pt = c.querySelector('.pt'); if (!lb || !ln || !pt) return;
    const p = pt.getBoundingClientRect(), px = p.left + p.width / 2, py = p.top + p.height / 2;
    const pad = wp ? parseFloat(getComputedStyle(wp).paddingLeft) : 20, desk = innerWidth > 900;
    const w = lb.offsetWidth, h = lb.offsetHeight;
    let top = (head ? head.getBoundingClientRect().bottom : f.top) + 10, bot;
    if (desk) { const z = zone && zone.getBoundingClientRect(); bot = z && z.height ? z.top - 16 : f.bottom - 140; }
    else { const t = firstText(); bot = t && t.getBoundingClientRect().height ? t.getBoundingClientRect().top - 16 : f.bottom - 200; }
    let lx = desk ? Math.min(Math.max(f.left + (window.__heroLaneX || (f.width - pad - w)), px + 24), f.right - 12 - w) : f.left + pad;
    const flip = desk && lx < px + 24;   // праворуч від точки плашка не вміщується — розкриваємо її ліворуч, на обличчя
    if (flip) lx = px - 24 - w;
    const ly = Math.max(top, Math.min(py - h / 2, bot - h));
    // лінія — в середину ближчого краю плашки (з зазором 6px)
    const dx = (flip ? lx + w + 6 : lx - 6) - px, dy = ly + h / 2 - py, len = Math.max(0, Math.hypot(dx, dy));
    lb.style.marginLeft = ''; lb.style.left = (lx - px) + 'px'; lb.style.top = (ly - py) + 'px';
    c.style.setProperty('--len', len.toFixed(1) + 'px'); c.style.setProperty('--ang', Math.atan2(dy, dx).toFixed(4) + 'rad');
  };
  requestAnimationFrame(step);
})();


// телефон: висота хіро фіксується за першою висотою екрана й не змінюється, коли Safari ховає/показує панель (лише при зміні ширини — поворот)
{ let w0 = 0; const lock = () => { if (innerWidth === w0) return; w0 = innerWidth; document.documentElement.style.setProperty('--vh0', innerHeight + 'px'); };
  lock(); addEventListener('resize', lock); }



// Відео в секціях (процедури, «Про центр», запис) — як на сайті Velmar: preload=none у HTML;
// на телефоні — лише легкий mp4; за 800px до появи вантажимо й пробуємо грати, поза екраном — пауза;
// Safari відхиляє play() для відео поза екраном — повторюємо, коли блок справді видно; повтор на canplay;
// у режимі енергозбереження — запуск на дотик (touchend), якщо блок у кадрі
(() => {
  const mobile = matchMedia('(max-width:640px)').matches;
  const LIGHT = { 'ab-video': 'img/about-video-m.mp4', 'book-bg': 'img/booking-video-m.mp4' };
  const play = v => { const r = v.play(); if (r && r.catch) r.catch(() => {}); };
  document.querySelectorAll('video.dir-video, video.ab-video, video.book-bg').forEach(v => {
    const box = v.parentElement;
    v.muted = true; v.defaultMuted = true; v.setAttribute('playsinline', '');
    const light = mobile && LIGHT[[...v.classList].find(c => LIGHT[c])];
    if (light) { v.querySelectorAll('source').forEach(s => s.remove()); const s = document.createElement('source'); s.src = light; s.type = 'video/mp4'; v.appendChild(s); v.preload = 'auto'; v.load(); }
    v.addEventListener('canplay', () => { const r = box.getBoundingClientRect(); if (v.paused && r.top < innerHeight && r.bottom > 0) play(v); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { v.preload = 'auto'; play(v); } else v.pause(); }), { rootMargin: '800px 0px' }).observe(box);
      new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting && v.paused) play(v); }), { threshold: [.05, .3, .6] }).observe(box);
    } else play(v);
    document.addEventListener('touchend', () => { const r = box.getBoundingClientRect(); if (v.paused && r.top < innerHeight && r.bottom > 0) play(v); }, { passive: true });
    // ще спроба, коли блок закінчив анімацію появи (до того він майже прозорий)
    const host = box.closest('.reveal, [data-anim]') || box;
    host.addEventListener('transitionend', () => { const r = box.getBoundingClientRect(); if (v.paused && r.top < innerHeight && r.bottom > 0) play(v); });
  });
})();

// Заставка під відео: доки відео не грає, воно майже прозоре (0.01, не 0 — інакше iOS не запускає), під ним видно постер;
// коли спрацювала подія playing — відео видно повністю, заставку прибираємо
document.querySelectorAll('video.hero-mob, video.dir-video, video.ab-video, video.book-bg').forEach(v => {
  const done = () => { v.classList.add('is-playing'); if (v._cover) { v._cover.remove(); v._cover = null; } };
  if (!v.paused && v.readyState > 2) return done();
  if (v.poster) { const im = new Image(); im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.decoding = 'async';
    im.className = [...v.classList].filter(c => c !== 'is-playing').join(' ') + ' v-cover'; im.style.cssText = v.style.cssText; im.src = v.poster; v.before(im); v._cover = im; }
  v.addEventListener('playing', done);
});

// Свій дропдаун у формі запису (лише миша/тачпад; на телефоні лишається системний вибір — там він зручніший).
// Справжній <select> лишається у формі (значення й подія change — як раніше), список — у стилі сайту, з клавіатурою
function makeDD(sel) {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const box = document.createElement('div'); box.className = 'dd';
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dd-btn'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span></span><i aria-hidden="true"></i>';
  const list = document.createElement('ul'); list.className = 'dd-list'; list.setAttribute('role', 'listbox'); if (sel.getAttribute('aria-label')) btn.setAttribute('aria-label', sel.getAttribute('aria-label'));
  sel.before(box); box.append(btn, list, sel); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  let hl = -1;
  const build = () => { list.innerHTML = ''; [...sel.options].forEach((o, i) => { const li = document.createElement('li'); li.setAttribute('role', 'option'); li.textContent = o.textContent; li.setAttribute('aria-selected', i === sel.selectedIndex); li.onclick = e => { e.preventDefault(); pick(i); }; /* список у <label>: без preventDefault клік доходить до кнопки й відкриває список знову */ li.onmousemove = () => mark(i); list.appendChild(li); }); btn.firstChild.textContent = sel.options[sel.selectedIndex].textContent; };
  const mark = i => { hl = i; [...list.children].forEach((li, k) => li.classList.toggle('hl', k === i)); const li = list.children[i]; if (li) li.scrollIntoView({ block: 'nearest' }); };
  const open = () => { document.querySelectorAll('.dd.open').forEach(d => d !== box && d.dispatchEvent(new Event('dd-close'))); box.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); mark(sel.selectedIndex); };
  const close = () => { box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
  const pick = i => { box.classList.add('closing'); close(); sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); btn.focus(); requestAnimationFrame(() => requestAnimationFrame(() => box.classList.remove('closing'))); };
  box.addEventListener('dd-close', close);
  btn.onclick = () => box.classList.contains('open') ? close() : open();
  btn.onkeydown = e => {
    const n = sel.options.length, isOpen = box.classList.contains('open');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!isOpen) return open(); mark((hl + (e.key === 'ArrowDown' ? 1 : n - 1)) % n); }
    else if ((e.key === 'Enter' || e.key === ' ') && isOpen) { e.preventDefault(); pick(hl); }
    else if (e.key === 'Escape' || e.key === 'Tab') close();
  };
  sel.addEventListener('change', build);
  build();
}
// клік повз список — закрити
document.addEventListener('click', e => {
  document.querySelectorAll('.dd.open').forEach(d => { if (!d.contains(e.target)) d === pick ? pickOpen(false) : d.dispatchEvent(new Event('dd-close')); });
});
pickText();


// Відгуки: стрілки гортання — у рядку заголовка, як у «До і після» (на комп'ютері вони сховані)
{ const n = document.querySelector('#reviews .rail-nav-m'), h = document.querySelector('#reviews .sec-head'); if (n && h) h.append(n); }

// Прайс (комп'ютер і планшет): усі рядки й смуга «Підкажемо процедуру» — однакової висоти, по найвищому рядку з усіх вкладок
{ const box = document.getElementById('svcPanels');
  if (box) { const eq = () => {
      box.style.removeProperty('--row-h'); if (innerWidth <= 640) return;
      const ps = [...box.querySelectorAll('.panel')], was = ps.map(p => p.classList.contains('on')); let m = 0;
      ps.forEach(p => { p.classList.add('on'); p.querySelectorAll('article.svc:not(.svc-cta), .svc-cta').forEach(a => { m = Math.max(m, a.offsetHeight); }); });
      ps.forEach((p, i) => p.classList.toggle('on', was[i]));
      box.style.setProperty('--row-h', m + 'px'); };
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(eq, 150); });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(eq); eq(); } }

// Контакти: «Відкрити карту» на карті — такої самої ширини, як «Записатися» і «Маршрут» у картці
{ const src = document.querySelector('.foot-card .btns .btn'), dst = document.querySelector('.map-open .btn');
  if (src && dst) { const sync = () => { dst.style.width = ''; dst.style.width = src.getBoundingClientRect().width + 'px'; };
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(sync, 150); });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(sync); sync(); } }

// наш курсор над стрічками «До і після», «Лікарі» та каруселлю процедури перетворюється на плашку «Тягніть» (стилі .cur.drag у services.css)
(() => {
  const cur = document.querySelector(".cur"); if (!cur) return;
  const Z = ".res-row, .team", G = ".gal .rail:not(.fit)";   // G: карусель у вікні процедури, там плашка стоїть і над самими кадрами
  // стан плашки перераховуємо не лише при русі миші, а й при скролі, коли під курсором їде інша секція
  let px = -1, py = -1, raf = 0;
  const upd = () => { raf = 0; if (px < 0) return; const t = document.elementFromPoint(px, py); cur.classList.toggle("drag", !!(t && (t.closest(G) || t.closest(Z) && !t.closest("a,button,.doc:has(.doc-play) .plate")))); };
  const ask = () => { if (!raf) raf = requestAnimationFrame(upd); };
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; px = e.clientX; py = e.clientY; ask(); }, { passive: true });
  addEventListener("scroll", ask, { passive: true, capture: true });
  addEventListener("wheel", ask, { passive: true }); addEventListener("click", ask);
  document.addEventListener("pointerleave", () => { px = py = -1; cur.classList.remove("drag", "press"); });
  addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && cur.classList.contains("drag")) cur.classList.add("press"); });
  addEventListener("pointerup", () => cur.classList.remove("press"));
})();
