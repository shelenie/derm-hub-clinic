// SEO і GEO: збирає все, що читають Google і ШІ-пошук, з js/prices.js та даних нижче.
// Запуск із папки site:  node tools/build-seo.js
// Запускати після зміни цін, годин, адреси, лікарів або домену.
// Новий домен: поміняти SITE і запустити — адреса оновиться в index.html, robots.txt, sitemap.xml і llms.txt.
const fs = require('fs'), path = require('path');
const SITE = 'https://derm-hub-clinic.vercel.app';

const OG_V = 5;   // версія картинки-прев'ю: збільшити, коли міняємо img/og-uk.jpg
const TITLE = 'Дерматолог, трихолог, косметолог у Борисполі | Derm Hub';
const DESC = 'Derm Hub у Борисполі: консультації дерматолога й трихолога, трихоскопія, діагностика родимок FotoFinder, косметологія. Ціни на сайті.';
const OG_TITLE = 'Derm Hub — дерматологія, трихологія й косметологія в Борисполі';
const OG_DESC = 'Консультації дерматолога й трихолога, діагностика родимок FotoFinder, лазер та ін’єкції. Щодня 10:00–20:00, вул. Шевченка, 37.';
const ABOUT = 'Derm Hub — медичний центр трихології, дерматології, косметології в Борисполі: доказова дерматологія, трихологія, апаратна й ін’єкційна косметологія. Лікує акне, розацеа й випадіння волосся, перевіряє родимки на FotoFinder, проводить трихоскопію. Приймає дорослих і дітей. Має ліцензію МОЗ України на медичну практику.';
const DOCTORS = [
  { name: 'Заєнц Тетяна', role: 'Головний лікар, косметолог, дерматолог, трихолог', img: 'img/doc-tanya.webp' },
  { name: 'Тарабан Анастасія', role: 'Лікар-косметолог, дерматолог, трихолог', img: 'img/doc-anastasia.webp' },
];

const root = path.join(__dirname, '..'), F = f => path.join(root, f), R = f => fs.readFileSync(F(f), 'utf8');
global.window = {}; eval(R('js/prices-v2.js'));

// найменша ціна картки — за тими самими правилами, що й «від …» на сайті (js/redesign.js)
const nums = v => typeof v === 'number' ? [v] : typeof v === 'string' ? (v.match(/\d[\d\s\u00a0]*/g) || []).map(s => +s.replace(/\D/g, '')) : [];
const low = c => {
  if (c.first) return c.first;
  if (c.range) return c.range[0];
  if (c.from != null) return c.from;
  const a = [];
  if (c.matrix) c.matrix.rows.forEach(r => r.slice(2).forEach(v => a.push(...nums(v))));
  (c.groups || []).filter(g => !g.extra).forEach(g => g.rows.forEach(r => a.push(...nums(r.price))));
  return Math.min(...a);
};
const groups = window.PRICES.map(g => ({ tab: g.tab, items: g.cards.map(c => ({ name: c.title, desc: c.short, low: low(c), cur: c.cur === '€' ? 'EUR' : 'UAH', sign: c.cur || 'грн' })) }));
const money = i => `від ${String(i.low).replace(/\B(?=(\d{3})+$)/g, ' ')} ${i.sign}`;

const id = SITE + '/#clinic';
const ld = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'Derm Hub', inLanguage: 'uk', publisher: { '@id': id } },
  { '@type': 'MedicalClinic', '@id': id, name: 'Derm Hub', url: SITE + '/', description: ABOUT,
    logo: SITE + '/img/favicon-512.png', image: `${SITE}/img/og-uk.jpg?v=${OG_V}`,
    telephone: '+380686065269', priceRange: 'від 150 грн', currenciesAccepted: 'UAH',
    address: { '@type': 'PostalAddress', streetAddress: 'вул. Шевченка, 37', addressLocality: 'Бориспіль', addressRegion: 'Київська область', postalCode: '08300', addressCountry: 'UA' },
    geo: { '@type': 'GeoCoordinates', latitude: 50.3566422, longitude: 30.9524525 },
    areaServed: { '@type': 'City', name: 'Бориспіль' },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '10:00', closes: '20:00' }],
    medicalSpecialty: 'https://schema.org/Dermatology',
    knowsAbout: ['Дерматологія', 'Трихологія', 'Косметологія', 'Акне', 'Розацеа', 'Випадіння волосся', 'Алопеція', 'Трихоскопія', 'Діагностика родимок FotoFinder'],
    employee: DOCTORS.map((_, i) => ({ '@id': `${SITE}/#doctor-${i + 1}` })),
    sameAs: ['https://www.instagram.com/derm_hub/', 'https://t.me/Doctors_AppointmentDERM_HUB'],
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Послуги і ціни', itemListElement: groups.map(g => ({ '@type': 'OfferCatalog', name: g.tab, itemListElement: g.items.map(i => ({ '@type': 'Offer', priceSpecification: { '@type': 'PriceSpecification', minPrice: i.low, priceCurrency: i.cur }, itemOffered: { '@type': 'Service', name: i.name, description: i.desc } })) })) } },
  ...DOCTORS.map((d, i) => ({ '@type': 'Person', '@id': `${SITE}/#doctor-${i + 1}`, name: d.name, jobTitle: d.role, image: `${SITE}/${d.img}`, worksFor: { '@id': id } })),
] };

let h = R('tools/home-src.html');
const set = (re, to) => { const n = (h.match(new RegExp(re.source, 'g')) || []).length; if (n !== 1) throw new Error(`Знайдено ${n} замість 1: ${re}`); h = h.replace(re, () => to); };
const meta = (a, v, c) => set(new RegExp(`<meta ${a}="${v}" content="[^"]*">`), `<meta ${a}="${v}" content="${c}">`);
set(/<title>[^<]*<\/title>/, `<title>${TITLE}</title>`);
meta('name', 'description', DESC);
set(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}/">`);
meta('property', 'og:title', OG_TITLE); meta('property', 'og:description', OG_DESC); meta('property', 'og:url', SITE + '/');
meta('property', 'og:image', `${SITE}/img/og-uk.jpg?v=${OG_V}`); meta('name', 'twitter:image', `${SITE}/img/og-uk.jpg?v=${OG_V}`);
set(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
// прайс текстом — для роботів і браузерів без JavaScript (на сторінці його малює js/redesign.js)
set(/<noscript id="seoPrices">[\s\S]*?<\/noscript>/, `<noscript id="seoPrices">${groups.map(g => `<h3>${g.tab}</h3><ul>${g.items.map(i => `<li>${i.name}: ${money(i)}. ${i.desc}</li>`).join('')}</ul>`).join('')}</noscript>`);
fs.writeFileSync(F('tools/home-src.html'), h);

fs.writeFileSync(F('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(F('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n  <url><loc>${SITE}/services.html</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`);
fs.writeFileSync(F('llms.txt'), `# Derm Hub\n\n> ${ABOUT}\n\n## Контакти\n\n- Адреса: вул. Шевченка, 37, Бориспіль, Київська область\n- Графік: щодня 10:00–20:00\n- Телефон: +380 68 606 52 69\n- Telegram: https://t.me/Doctors_AppointmentDERM_HUB\n- Instagram: https://www.instagram.com/derm_hub/\n- Сайт: ${SITE}/\n\n## Лікарі\n\n${DOCTORS.map(d => `- ${d.name}: ${d.role.toLowerCase()}`).join('\n')}\n\n## Послуги і ціни\n${groups.map(g => `\n### ${g.tab}\n\n${g.items.map(i => `- ${i.name}: ${money(i)}. ${i.desc}`).join('\n')}`).join('\n')}\n`);
console.log('Готово:', SITE, '| послуг', groups.reduce((n, g) => n + g.items.length, 0), '| назва', TITLE.length, 'опис', DESC.length);
