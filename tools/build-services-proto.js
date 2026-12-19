// Збирає index.html (головна з блоком «8 напрямків») і services.html (сторінка послуг).
// node tools/build-services-proto.js  — читає tools/home-src.html, js/prices.js, tools/services-texts-*.js. Головну правити в tools/home-src.html: index.html перезаписується.
const fs = require('fs'), path = require('path'); process.chdir(path.join(__dirname, '..'));
const V = Date.now().toString(36);
global.window = {}; eval(fs.readFileSync('js/prices.js', 'utf8'));
const OLD = {}; for (const g of window.PRICES) for (const c of g.cards) OLD[c.title] = c;
const DIRS = [...require('./services-texts-1.js'), ...require('./services-texts-2.js')];
const META = [   // id, фото напрямку, кадрування
  ['derm', 'img/derm-face.jpg', '50% 34%'], ['hair', 'img/tricho-scope.webp', '60% 40%'], ['inj', 'img/f-eyeinj.jpg', '50% 35%'], ['shape', 'img/f-lips.jpg', '50% 30%'],
  ['device', 'img/dermapen.webp', '60% 50%'], ['laser', 'img/laser-legs2.webp', '40% 50%'], ['care', 'img/f-gloves.webp', '50% 45%'], ['body', 'img/presso-spa.webp', '50% 45%']];
const SLUG = ['konsultatsiia-dermatoloha', 'dermatoloh-dlia-ditei', 'vydalennia-novoutvoren', 'vnutrishnovohnyshcheva-iniektsiia', 'konsultatsiia-trykholoha', 'mezoterapiia-volossia', 'prohramy-shkira-holovy', 'dohliad-volossia', 'tokio-inkarami',
  'botulinoterapiia', 'biorevitalizatsiia', 'kolahenostymuliatsiia', 'plazmoterapiia', 'blanshynh', 'lipolityky', 'huby', 'vylytsi-pidboriddia', 'volnewmer', 'mikroholkovyi-rf', 'dermapen', 'sudyny-pihmentatsiia', 'co2-shlifuvannia', 'lazerna-epiliatsiia',
  'konsultatsiia-kosmetoloha', 'aquapure', 'chystka', 'pilinhy', 'dohliady', 'endosfera', 'presoterapiia'];
// «від» без додаткового пілінгу за 500 грн
const FIRST = { "Лікувальні програми для шкіри голови": 3000, "Відновлювальний догляд за волоссям": 2000 };
let k = 0; const NEW_OF = {};
const PR = DIRS.map((d, i) => ({ id: META[i][0], cta: { device: 'laser', shape: 'inj' }[META[i][0]], tab: d.tab, lead: d.lead, photo: META[i][1], pos: META[i][2], cards: d.cards.map(c => {
  const src = Array.isArray(c.from[0]) ? c.from : [c.from], o = OLD[src[0][0]], split = src.length > 1 || src[0][1];
  (NEW_OF[src[0][0]] = NEW_OF[src[0][0]] || []).push(c.title);
  const groups = src.flatMap(([t, f]) => (OLD[t].groups || []).map(g => ({ ...g, rows: g.rows.filter(f || (() => true)) })).filter(g => g.rows.length));
  if (c.title === "Колагеностимуляція") groups.at(-1).h = "Біостимулятор";
  const { about: ab, title, short, cat, svc, ...rest } = o; if (split) for (const x of ['first', 'range', 'from', 'cols3', 'matrix']) delete rest[x];
  return { ...rest, cat: d.tab, slug: SLUG[k++], title: c.title, ...FIRST[c.title] && { first: FIRST[c.title] }, short: c.short, ...(groups.length ? { groups } : {}),
    about: { text: c.text, title: c.title2 || 'З чим допомагає', list: c.list, foot: c.foot, steps: c.steps, result: c.result, afterTitle: c.after2, after: c.after, no: c.no, qa: c.qa, photo: ab.photo, pos: ab.pos, video: ab.video } };
}) }));
if (k !== SLUG.length) throw 'slug ' + k;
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
// фото в порожніх місцях сітки: [файл, після якої картки, кадр, ширина]. Замінити фото клініки можна тут
const SHOT = { derm: ['img/derm-face.jpg', 1, '50% 37%', 'w2'], hair: ['img/tricho-scope.webp', 2, '60% 40%', ''], shape: ['img/f-lips.jpg', 1, '50% 47%', 'odd'], care: ['img/f-gloves.webp', 3, '40% 45%', ''], body: ['img/presso-spa.webp', 2, '50% 55%', 'odd'] };
const shot = id => { const s = SHOT[id]; return `<span class="sp-ph ${s[3]}" aria-hidden="true"><img src="${s[0]}" alt="" loading="lazy" decoding="async" style="object-position:${s[2]}"></span>`; };
// «Як підібрати процедуру»: тексти кроків на перевірці в клініки
const HOW = [['Заявка', 'Залиште номер або напишіть у Telegram чи Viber. Адміністратор підкаже спеціаліста й підбере час.'],
  ['Огляд', 'Лікар оглядає шкіру або волосся, розпитує про здоров’я, ліки й процедури, які ви вже робили.'],
  ['План і ціна', 'Лікар пояснює, що вам підійде, скільки сеансів потрібно і скільки це коштує.'],
  ['Процедура', 'Проводимо в зручний для вас день. Після неї розповідаємо, як доглядати за шкірою вдома.']];
const how = `<section class="wrap sp-how" id="how">
  <div class="sp-hh"><h2 class="h-l">Як підібрати <span class="it">процедуру</span></h2><p>${nb('Назву процедури знати не треба. Розкажіть, що турбує, а лікар порадить, з чого почати.')}</p></div>
  <ol class="sp-st">${HOW.map(([t, p], i) => `<li style="--i:${i}"><i aria-hidden="true"></i><h3>${nb(t)}</h3><p>${nb(p)}</p></li>`).join('')}</ol>
  <div class="sp-note"><h3>${nb('Чому в цінах стоїть «від»')}</h3><p>${nb('Вартість залежить від зони, препарату й кількості сеансів. Точну суму лікар назве після огляду, ще до початку процедури.')}</p></div>
</section>`;
// заявка: 'new' — три колонки з вертикальним кадром; 'home' — така сама, як на головній
const BOOK = 'new';
const formHtml = cut('<form class="form glass-dark" id="bookForm"', '</form>');
const book = BOOK === 'home' ? home$(cut('<section class="booking', '</section>')) : `<section class="booking bk wrap" id="booking">
  <div class="bk-t"><h2>Записатися <span class="it">на візит</span></h2>
    <p>${nb('Залиште заявку, і адміністратор зв’яжеться з вами, щоб узгодити час. Або напишіть одразу, якщо так зручніше.')}</p>
    <ul class="bk-l"><li><a href="https://t.me/Doctors_AppointmentDERM_HUB" target="_blank" rel="noopener noreferrer">Telegram${ARW}</a></li><li><a href="viber://chat?number=%2B380686065269">Viber${ARW}</a></li><li><a href="tel:+380686065269">+380 68 606 52 69${ARW}</a></li></ul></div>
  <div class="bk-f">${formHtml}</div>
  <div class="bk-v" aria-hidden="true"><video src="img/booking-video-m.mp4" poster="img/booking-poster.webp" muted loop playsinline preload="none"></video></div>
</section>`;
const page = `${headTag}<script src="js/sp-view.js?v=${V}"></script>
</head>
<body class="sp">
${home$(cut('<header class="head"', '</header>'))}
<main>
<section class="wrap sp-top" id="top">
  <div class="sp-h"><div class="sp-ht"><nav class="sp-bc" aria-label="Шлях"><a href="/">Головна</a><span>Послуги і ціни</span></nav>
  <h1 class="h-l">Послуги <span class="it">і ціни</span></h1>
  <p>Натисніть на процедуру, щоб побачити опис і повний прайс. Якщо не знаєте, що обрати, почніть із консультації.</p>
  <a class="btn btn-red btn-arrow" href="#booking">Записатися на консультацію${ARW}</a></div>
  <div class="sp-vid"><video src="img/serum.mp4" poster="img/serum-poster.webp" muted loop playsinline preload="metadata" aria-hidden="true"></video></div></div>
</section>
<div class="sp-list">
<nav class="sp-nav" aria-label="Напрямки"><div class="wrap"><div class="tabs" id="svcTabs">${PR.map((d, i) => `<a class="tab${i ? '' : ' on'}" data-tab="${d.id}" href="#${d.id}"><span>${esc(d.tab)}</span></a>`).join('')}</div>${cut('<div class="rail-nav tabs-nav"', '</div>')}</div></nav>
${PR.map((d, i) => `<section class="wrap sp-dir" id="${d.id}">
  <div class="sp-dh"><span class="sp-n">${two(i + 1)}</span><h2>${nb(d.tab)}</h2><p>${nb(d.lead)}</p></div>
  <div class="sp-g">${d.cards.map((c, k) => `<a class="sp-c${/^Консультація (дерматолога$|трихолога|косметолога)/.test(c.title) ? ' dk' : ''}" href="#${c.slug}" data-slug="${c.slug}"><h3>${nb(c.title)}</h3><p>${nb(c.short)}</p><span class="sp-f"><span class="price"><small>від</small>${price(c).replace(/^від\u00a0/, '')}</span>${ARW}</span></a>${SHOT[d.id] && SHOT[d.id][1] === k + 1 ? shot(d.id) : ''}`).join('')}</div>
</section>`).join('\n')}
</div>
${how}
${book}
</main>
${home$(cut('<footer', '</footer>'))}
${cut('<dialog class="policy"', '</dialog>')}
${cut('<a class="to-top"', '</a>')}
<div class="sp-view" role="group" aria-label="Версія сторінки"><button type="button" data-v="photo" aria-pressed="true">З фото</button><button type="button" data-v="plain" aria-pressed="false">Без фото</button></div>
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
