// Збирає index.html (головна з блоком «8 напрямків») і services.html (сторінка послуг).
// node tools/build-services-proto.js  — читає tools/home-src.html, js/prices.js, tools/services-texts-*.js. Головну правити в tools/home-src.html: index.html перезаписується.
const fs = require('fs'), path = require('path'); process.chdir(path.join(__dirname, '..'));
const V = Date.now().toString(36);
global.window = {}; eval(fs.readFileSync('js/prices.js', 'utf8'));
const OLD = {}; for (const g of window.PRICES) for (const c of g.cards) OLD[c.title] = c;
const POOL = {}, SLUGOF = {};   // старі картки з описами: беремо звідти, що відповідає новому списку Інни
const OLDSLUG = ['konsultatsiia-dermatoloha', 'dermatoloh-dlia-ditei', 'vydalennia-novoutvoren', 'vnutrishnovohnyshcheva-iniektsiia', 'konsultatsiia-trykholoha', 'mezoterapiia-volossia', 'prohramy-shkira-holovy', 'dohliad-volossia', 'tokio-inkarami',
  'botulinoterapiia', 'biorevitalizatsiia', 'kolahenostymuliatsiia', 'plazmoterapiia', 'blanshynh', 'lipolityky', 'huby', 'vylytsi-pidboriddia', 'volnewmer', 'mikroholkovyi-rf', 'dermapen', 'sudyny-pihmentatsiia', 'co2-shlifuvannia', 'lazerna-epiliatsiia',
  'konsultatsiia-kosmetoloha', 'aquapure', 'chystka', 'pilinhy', 'dohliady', 'endosfera', 'presoterapiia'];
[...require('./services-texts-1.js'), ...require('./services-texts-2.js')].flatMap(d => d.cards).forEach((c, i) => { POOL[c.title] = c; SLUGOF[c.title] = OLDSLUG[i]; });
// Структура сайту від 20.12.2026 (Інна, операційна директорка). [назва, короткий опис, картка зі старих текстів або null, ціна «від», slug для нової картки, хто виконує]
// Описи й ціни нових процедур Інна додасть наступним кроком; ціна «від» у цих картках її.
const IN = [
 { id: 'derm', photo: 'img/derm-face.jpg', pos: '50% 34%', tab: 'Дерматологія', lead: 'Діагностика і лікування шкіри обличчя та тіла у дорослих та дітей, перевірка і видалення утворень.', items: [
  ['Консультація дерматолога', 'Діагностика, призначення лікування, перевірка родимок апаратом FotoFinder', 'Консультація дерматолога', 1200],
  ['Консультація дерматолога для дітей', 'Огляд і лікування шкіри дітей до 14 років', 'Консультація дерматолога для дітей', 1200],
  ['Комплексна консультація', 'Діагностика дерматологічно/косметологічно-трихологічних питань', null, 2100, 'kompleksna-konsultatsiia'],
  ['Дерматоскопія та видалення утворень шкіри', 'Видалення радіохвилею та жовтим лазером', 'Видалення новоутворень', 150],
  ['Проколювання вух', 'Пірсинг мочок вух', null, 1300, 'prokoliuvannia-vukh']] },
 { id: 'hair', photo: 'img/tricho-scope.webp', pos: '60% 40%', tab: 'Трихологія', lead: 'Діагностика шкіри голови та волосся на апараті FotoFinder, відновлення та стимуляція.', items: [
  ['Консультація трихолога з трихоскопією', 'Причина випадіння, стан шкіри голови та волосся, план лікування', 'Консультація трихолога з трихоскопією', 1500],
  ['Трихоскопія', 'Діагностика без консультації на апараті FotoFinder', null, 800, 'trykhoskopiia'],
  ['Комплексна консультація', 'Діагностика дерматологічно/косметологічно-трихологічних питань', null, 2100, 'kompleksna-konsultatsiia-trykholoha'],
  ['Внутрішньовогнищеві ін’єкції', 'Лікування запальних процесів, рубців', 'Внутрішньовогнищева ін’єкція', 2000],
  ['Мезотерапія і плазмотерапія шкіри голови', 'Стимуляція природних процесів відновлення', 'Мезотерапія і плазмотерапія шкіри голови', 3000]] },
 { id: 'device', photo: 'img/dermapen.webp', pos: '60% 50%', tab: 'Апаратна косметологія', lead: 'Лазер і радіочастоти працюють із судинами, пігментом, щільністю шкіри без ін’єкцій.', items: [
  ['RF-ліфтинг Volnewmer', 'Омолодження шкіри за допомогою монополярної радіочастотної енергії', 'RF-ліфтинг Volnewmer', 300],
  ['Жовтий лазер Asclepion', 'Нетравматичне видалення судинних утворень та пігментації', 'Лікування судин і пігментації', 200],
  ['Мікроголковий RF-ліфтинг', 'Рубці, постакне, пори, розтяжки, пружність шкіри', 'Мікроголковий RF-ліфтинг', 5000],
  ['Шліфування CO2 Medicalazer', 'Лазерне шліфування рубців, постакне, розтяжок, зморшок', 'CO2-шліфування', 1000]] },
 { id: 'inj', photo: 'img/f-eyeinj.jpg', pos: '50% 35%', tab: 'Ін’єкційна косметологія', lead: 'Якість шкіри, зволоження, зморшки.', items: [
  ['Ботулінотерапія', 'Профілактика заломів, мімічні зморшки, гіпергідроз', 'Ботулінотерапія', 1900],
  ['Біоревіталізація', 'Глибоке зволоження, стимуляція природних процесів відновлення', 'Біоревіталізація і біорепарація', 3800],
  ['Ліполітики', 'Локальні жирові відкладення', 'Ліполітики', 1250],
  ['Плазмотерапія обличчя та DermaPen', 'Стимуляція регенерації', ['Плазмотерапія обличчя', 'Мікроголкова терапія Dermapen'], 2600],
  ['Бланшинг', 'Зморшки, заломи', 'Бланшинг', 6000]] },
 { id: 'shape', photo: 'img/f-lips.jpg', pos: '50% 30%', tab: 'Контурна пластика', lead: 'Губи, вилиці, підборіддя.', items: [
  ['Контурна пластика губ', 'Об’єм, контур, симетрія', 'Контурна пластика губ', 6000],
  ['Скульптурне моделювання, ліфтинг, філери', 'Корекція рис обличчя, відновлення втрачених об’ємів та створення чітких контурів', 'Моделювання вилиць і підборіддя', 6500]] },
 { id: 'care', photo: 'img/f-gloves.webp', pos: '50% 45%', tab: 'Доглядові процедури', lead: 'Чиста, зволожена шкіра без ін’єкцій.', items: [
  ['Косметологічна консультація', 'Підбір догляду та призначення схеми косметологічних процедур', 'Консультація косметолога', 1200],
  ['Апаратна чистка AquaPure', 'Делікатне відлущування, очищення пор, зволоження та насичення шкіри активними компонентами', 'Апаратна чистка Aquapure', 3500],
  ['Чистка обличчя та спини', 'Механічна чистка з маскою або пілінгом', 'Чистка обличчя і спини', 1500],
  ['Доглядові процедури та пілінги', 'Догляд за типом та потребами шкіри', ['Пілінги', 'Доглядові процедури й карбокситерапія'], 1000]] },
 { id: 'rehab', photo: 'img/cta-hair.webp', pos: '50% 40%', tab: 'Трихореабілітація', lead: 'Відновлення здоров’я шкіри голови та покращення стану волосся.', items: [
  ['Терапія волосся', 'Зволоження, відновлення, реконструкція, догляд за волоссям', 'Відновлювальний догляд за волоссям', 2000],
  ['Реабілітація шкіри голови', 'Себорея, свербіж, псоріаз, підтримка росту волосся', 'Лікувальні програми для шкіри голови', 3000],
  ['TOKIO INKARAMI', 'Японська реконструкція волосся', 'TOKIO INKARAMI', 2200]] },
 { id: 'body', photo: 'img/presso-spa.webp', pos: '50% 45%', tab: 'Естетика тіла', lead: 'Апаратний масаж, лазерна епіляція, лімфодренаж.', items: [
  ['Ендосфера-терапія', 'Апаратний масаж тіла й обличчя', 'Ендосфера-терапія', 700],
  ['Пресотерапія', 'Лімфодренаж всього тіла', 'Пресотерапія', 400],
  ['Лазерна епіляція', 'Видалення небажаного волосся за допомогою лазерного випромінювання', 'Лазерна епіляція', 300]] }];
const USED = new Set(), NEWPRICE = {};
const DIRS = IN.map(d => ({ tab: d.tab, lead: d.lead, cards: d.items.map(([title, short, src, price, slug, who]) => {
  const srcs = src == null ? [] : [].concat(src); srcs.forEach(t => { if (!POOL[t]) throw 'нема в текстах: ' + t; USED.add(t); });
  const base = srcs.length ? { ...POOL[srcs[0]], from: srcs.length > 1 ? srcs.flatMap(t => (Array.isArray(POOL[t].from[0]) ? POOL[t].from : [POOL[t].from])) : POOL[srcs[0]].from } : { fresh: true, slug, who: who || [] };
  NEWPRICE[title + '|' + (slug || SLUGOF[srcs[0]])] = price;
  return { ...base, title, short, price, ...srcs.length && { slug: SLUGOF[srcs[0]] } };
}) }));
console.log('Не потрапило в новий список:', Object.keys(POOL).filter(t => !USED.has(t)).join('; '));
const META = IN.map(d => [d.id, d.photo, d.pos]);
const NEW_OF = {};
const PR = DIRS.map((d, i) => ({ id: META[i][0], cta: { shape: 'inj' }[META[i][0]], tab: d.tab, lead: d.lead, photo: META[i][1], pos: META[i][2], cards: d.cards.map(c => {
  if (c.fresh) { (NEW_OF[c.title] = NEW_OF[c.title] || []).push(c.title); return { cat: d.tab, slug: c.slug, title: c.title, who: c.who, from: c.price, short: c.short }; }
  const src = Array.isArray(c.from[0]) ? c.from : [c.from], o = OLD[src[0][0]], split = src.length > 1 || src[0][1];
  (NEW_OF[src[0][0]] = NEW_OF[src[0][0]] || []).push(c.title);
  const groups = src.flatMap(([t, f]) => (OLD[t].groups || []).map(g => ({ ...g, rows: g.rows.filter(f || (() => true)) })).filter(g => g.rows.length));
  if (c.title === "Колагеностимуляція") groups.at(-1).h = "Біостимулятор";
  const { about: ab, title, short, cat, svc, ...rest } = o; for (const x of ['first', 'range', 'from', ...split ? ['cols3', 'matrix'] : []]) delete rest[x];
  return { ...rest, cat: d.tab, slug: c.slug, title: c.title, from: c.price, short: c.short, ...(groups.length ? { groups } : {}),
    about: { text: c.text, title: c.title2 || 'З чим допомагає', list: c.list, foot: c.foot, steps: c.steps, result: c.result, afterTitle: c.after2, after: c.after, no: c.no, qa: c.qa, photo: ab.photo, pos: ab.pos, video: ab.video } };
}) }));
const cards = PR.flatMap(d => d.cards);
const EQ = JSON.parse(JSON.stringify(window.EQUIP || {})); for (const q of Object.values(EQ)) q.svc = q.svc.flatMap(t => { if (!NEW_OF[t]) throw 'EQUIP ' + t; return NEW_OF[t]; });
fs.writeFileSync('js/prices-v2.js', '// Згенеровано tools/build-services-proto.js\nwindow.PRICES = ' + JSON.stringify(PR, null, 1) + ';\nwindow.EQUIP = ' + JSON.stringify(EQ, null, 1) + ';\n');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const nb = s => esc(s).replace(/ZQ II/g, "ZQ\u00a0II").replace(/(^|\s)([зЗвВуУіІйЙаАоО]|та|на|до|не|по|із|зі|під)\s/g, '$1$2\u00a0').replace('Внутрішньовог', 'Внутрішньо&shy;вог').replace('Колагеностим', 'Колагено&shy;стим');
const fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const nums = p => p == null ? [] : typeof p === 'number' ? [p] : (String(p).replace(/(\d)\s(\d)/g, '$1$2').match(/\d+/g) || []).map(Number);
const from = c => { if (c.first) return c.first; if (c.range) return c.range[0]; if (c.from) return c.from; return Math.min(...(c.matrix ? c.matrix.rows.flatMap(r => r.slice(2).flatMap(nums)) : []), ...(c.groups || []).filter(g => !g.extra).flatMap(g => g.rows.flatMap(r => nums(r.price)))); };
const price = c => `від\u00a0${fmt(from(c))}\u00a0${c.cur || 'грн'}`;
const two = n => String(n).padStart(2, '0');
const ARW = '<i class="arw" aria-hidden="true"></i>';

// 1. БЛОК ДЛЯ ГОЛОВНОЇ
const block = `<section class="wrap screen dr-sec" id="services">
  <div class="sec-head reveal">
    <div><h2 class="h-l">Послуги <span class="it">і ціни</span></h2><p class="dr-hint">Оберіть напрямок, щоб побачити процедури</p></div>
    <a class="btn btn-red btn-arrow dr-all" href="services.html">Усі послуги і ціни${ARW}</a>
  </div>
  <div class="dr">
${PR.map((d, i) => `    <div class="dr-row" data-dir="${d.id}">
      <span class="dr-ph" aria-hidden="true"><img src="${d.photo}" alt="" loading="lazy" decoding="async" style="object-position:${d.pos}"></span>
      <h3><button type="button" class="dr-btn" aria-expanded="false" aria-controls="dr-${d.id}"><span class="dr-n">${two(i + 1)}</span><span class="dr-t">${nb(d.tab)}</span><span class="dr-l">${nb(d.lead)}</span><span class="dr-x" aria-hidden="true"></span></button></h3>
      <div class="dr-body" id="dr-${d.id}" inert><div><div class="dr-in">
        <ul>${d.cards.map(c => `<li><a href="services.html#${c.slug}"><span>${nb(c.title)}</span><b>${price(c)}</b></a></li>`).join('')}</ul>
        <a class="btn btn-red btn-sm btn-arrow" href="services.html#${d.id}">Описи і ціни${ARW}</a>
      </div></div></div>
    </div>`).join('\n')}
  </div>
</section>
`;
let h = fs.readFileSync('tools/home-src.html', 'utf8').replace(/\r\n/g, '\n');
// правки 19.12 за списком ознак ШІ
for (const [a, b] of [
  [/FotoFinder перевіряє родимки, лазер прибирає\s*<br>\s*судинки, а Volnewmer робить шкіру пружнішою\./, 'Родимки перевіряємо на FotoFinder, <br>судинки прибираємо жовтим лазером Asclepion.'],
  [/Від домашніх ритуалів до процедур у(?:\s|&nbsp;)клініці\.\s*(?:<br>)?\s*Лікар складає план: що і(?:\s|&nbsp;)як часто робити саме вам\./, 'Лікар підбирає домашній догляд і\u00a0процедури та пише, що і\u00a0як часто робити.'],
]) { if (!a.test(h)) throw 'текст ' + a; h = h.replace(a, b); }
const ITALIC = 'all';   // 'few' — курсив лише на першому екрані й у заявці; 'all' — як було
h = h.replace('<html ', `<html data-it="${ITALIC}" `);
const s0 = h.indexOf('<section class="wrap screen" id="services">'), s1 = h.indexOf('</section>', s0) + 10;
const NOIDX = '<meta name="robots" content="noindex">\n';
const POP = { 'RF Volnewmer': 'volnewmer', 'Консультація дерматолога': 'konsultatsiia-dermatoloha', 'Консультація трихолога': 'konsultatsiia-trykholoha', 'Чистки і Aquapure': 'aquapure', 'Ботулінотерапія': 'botulinoterapiia', 'Контурна пластика губ': 'huby' };
let home = h.slice(0, s0) + block + '<div hidden><div id="svcTabs"></div><div id="svcPanels"></div></div>' + h.slice(s1);
home = home.replace(/<a class="dir" href="#services" data-go="(\w+)">(.*?<b>)([^<]*)(<\/b>)/g, (m, g, a, t, e) => `<a class="dir" href="services.html#${POP[t] || g}">${a}${t}${e}`);
home = home.replace(/(<link rel="stylesheet" href="css\/global\.css)[^"]*("[^>]*>)/, `$1?v=${V}$2\n<link rel="stylesheet" href="css/services.css?v=${V}">`)
  .replace(/js\/prices\.js\?v=\d+/, 'js/prices-v2.js?v=' + V).replace(/(<script src="js\/redesign\.js[^>]*><\/script>)/, `$1\n<script src="js/home-dirs.js?v=${V}" defer></script>`);
fs.writeFileSync('index.html', home);

// 2. СТОРІНКА ПОСЛУГ
const cut = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0) throw 'cut ' + a; return h.slice(i, j + b.length); };
const home$ = s => s.replace(/href="#(equipment|doctors|reviews|about|results|care-plan)"/g, 'href="/#$1"').replace(/href="#services"/g, 'href="#top"').replace(/(<a class="brand" href=")#top"/g, '$1/#top"');
const headTag = h.slice(0, h.indexOf('</head>')).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, '').replace(/<title>.*?<\/title>/, '<title>Послуги і ціни | Derm Hub, Бориспіль</title>')
  .replace(/(<link rel="canonical" href="[^"]*)"/, NOIDX + '$1services.html"').replace(/(<link rel="stylesheet" href="css\/global\.css[^>]*>)/, `$1\n<link rel="stylesheet" href="css/services.css?v=${V}">`);
// фото в порожніх місцях сітки: [файл, після якої картки, кадр, ширина]. Не ставити впритул до темної картки (праворуч чи під нею), можна по діагоналі. Замінити фото клініки можна тут
const SHOT = { derm: ['img/f-duo.webp', 5, '50% 31%', ''], hair: ['img/tricho-scope.webp', 2, '60% 40%', ''], device: ['img/dermapen.webp', 4, '60% 50%', 'w2'], inj: ['img/f-eyeinj.jpg', 5, '50% 35%', ''], shape: ['img/f-lips.jpg', 1, '50% 47%', 'odd'], care: ['img/f-gloves.webp', 4, '40% 45%', 'w2'] };
const shot = id => { const s = SHOT[id]; return `<span class="sp-ph ${s[3]}" aria-hidden="true"><img src="${s[0]}" alt="" loading="lazy" decoding="async" style="object-position:${s[2]}"></span>`; };
// «Як підібрати процедуру»: тексти кроків на перевірці в клініки
const HOW = [['Запис', 'Залиште заявку або напишіть у Telegram чи Viber. Адміністратор підкаже, до якого спеціаліста вам краще.'],
  ['Огляд', 'Лікар оглядає шкіру або волосся, розпитує про здоров’я, ліки й попередні процедури, перевіряє протипоказання.'],
  ['План лікування', 'Лікар пояснює, що вам підійде, якого результату чекати і скільки сеансів потрібно.'],
  ['Процедура', 'Проводимо її в зручний для вас день і розповідаємо, як потім доглядати за шкірою вдома.']];
const how = `<section class="wrap sp-how" id="how">
  <div class="sp-hh"><h2 class="h-l">Як підібрати <span class="it">процедуру</span></h2><p>${nb('Знати назву процедури не обов’язково. Розкажіть, що вас турбує, а лікар порадить, з чого почати.')}</p></div>
  <ol class="sp-st">${HOW.map(([t, p], i) => `<li style="--i:${i}"><i aria-hidden="true"></i><h3>${nb(t)}</h3><p>${nb(p)}</p></li>`).join('')}</ol>
  <div class="sp-note"><h3>${nb('Процедуру, апарат і препарат підбирає лікар')}</h3><p>${nb('Ту саму проблему можна лікувати по-різному: лазером, ін’єкціями або доглядом. Що спрацює саме у вас, видно тільки на огляді. Лікар врахує стан шкіри, ваше здоров’я й побажання, а тоді призначить лікування або потрібну процедуру.')}</p></div>
</section>`;
const page = `${headTag}
</head>
<body class="sp">
${home$(cut('<header class="head"', '</header>'))}
<main>
<section class="wrap sp-top" id="top">
  <div class="sp-h"><div class="sp-ht"><nav class="sp-bc" aria-label="Шлях"><a href="/">Головна</a><span>Послуги і ціни</span></nav>
  <h1 class="h-l">Послуги <span class="it">і ціни</span></h1>
  <p>Натисніть на процедуру, щоб побачити опис і повний прайс. Якщо не знаєте, що обрати, почніть із консультації.</p>
  <a class="btn btn-red btn-arrow" href="#booking">Записатися на візит${ARW}</a></div>
  <div class="sp-vid"><video src="img/serum.mp4" poster="img/serum-poster.webp" muted loop playsinline preload="metadata" aria-hidden="true"></video></div></div>
</section>
<div class="sp-list">
<nav class="sp-nav" aria-label="Напрямки"><div class="wrap"><div class="tabs" id="svcTabs">${PR.map((d, i) => `<a class="tab${i ? '' : ' on'}" data-tab="${d.id}" href="#${d.id}"><span>${esc(d.tab)}</span></a>`).join('')}</div>${cut('<div class="rail-nav tabs-nav"', '</div>')}</div></nav>
${PR.map((d, i) => `<section class="wrap sp-dir" id="${d.id}">
  <div class="sp-dh"><span class="sp-n">${two(i + 1)}</span><h2>${nb(d.tab)}</h2><p>${nb(d.lead)}</p></div>
  <div class="sp-g">${d.cards.map((c, k) => `<a class="sp-c${/^(Консультація (дерматолога$|трихолога)|Косметологічна консультація)/.test(c.title) ? ' dk' : ''}" href="#${c.slug}" data-slug="${c.slug}"><h3>${nb(c.title)}</h3><p>${nb(c.short)}</p><span class="sp-f"><span class="price"><small>від</small>${price(c).replace(/^від\u00a0/, '')}</span>${ARW}</span></a>${SHOT[d.id] && SHOT[d.id][1] === k + 1 ? shot(d.id) : ''}`).join('')}</div>
</section>`).join('\n')}
</div>
${how}
${home$(cut('<section class="booking', '</section>'))}
</main>
${home$(cut('<footer', '</footer>'))}
${cut('<dialog class="policy"', '</dialog>')}
${cut('<a class="to-top"', '</a>')}
<script src="js/prices-v2.js?v=${V}" defer></script>
<script src="js/redesign.js?v=${V}" defer></script>
<script src="js/services.js?v=${V}" defer></script>
</body></html>
`;
fs.writeFileSync('services.html', page.replace(/css\/global\.css\?v=\w+/, 'css/global.css?v=' + V));

// 3. JS СТОРІНКИ: спільні частини беремо з redesign.js, щоб вікно процедури було таке саме
const R = fs.readFileSync('js/redesign.js', 'utf8').replace(/\r\n/g, '\n');
const part = (a, b) => { const i = R.indexOf(a), j = R.indexOf(b, i); if (i < 0 || j < 0) throw 'part ' + a; return R.slice(i, j); };
let det = part("  const esc = s =>", '  tabsEl.innerHTML = PRICES.map');
const A = "Повний перелік уточнить лікар.</p></div>` : ''}</div></div>` : '';"; if (!det.includes(A)) throw 'how';
det = det.replace(A, "Повний перелік уточнить лікар.</p></div>` : ''}</div>${ab.qa ? `<div class=\"d-qa\"><h4>Часті питання</h4>${ab.qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>` : ''}</div>` : '';");
fs.writeFileSync('js/services.js', `// Згенеровано tools/build-services-proto.js (логіка сторінки: tools/services-page.js)\n(() => {\n${det}\n${fs.readFileSync('tools/services-page.js', 'utf8')}\n})();\n`);
console.log('напрямків', PR.length, 'процедур', cards.length); for (const c of cards) console.log(' ', c.title, price(c));
