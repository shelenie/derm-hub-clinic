// Збирає index.html (головна з блоком «8 напрямків») і services.html (сторінка послуг).
// node tools/build-services-proto.js  — читає tools/home-src.html, js/prices.js, tools/services-texts-*.js, tools/services-inna.js (найсвіжіше). Головну правити в tools/home-src.html: index.html перезаписується.
const fs = require('fs'), path = require('path'); process.chdir(path.join(__dirname, '..'));
const V = Date.now().toString(36);
global.window = {}; eval(fs.readFileSync('js/prices.js', 'utf8'));
const OLD = {}; for (const g of window.PRICES) for (const c of g.cards) OLD[c.title] = c;
const POOL = {}, SLUGOF = {};   // старі картки з описами: беремо звідти, що відповідає новому списку Інни
const OLDSLUG = ['dermatologist-consultation', 'pediatric-dermatologist', 'dermatoscopy-lesion-removal', 'intralesional-injections', 'trichologist-consultation', 'scalp-mesotherapy', 'scalp-treatment', 'hair-treatment', 'tokio-inkarami',
  'botulinum-therapy', 'biorevitalization', 'collagen-stimulation', 'plasma-therapy', 'blanching', 'lipolytics', 'lip-filler', 'facial-contouring', 'volnewmer', 'microneedling-rf', 'dermapen', 'yellow-laser', 'co2-laser-resurfacing', 'laser-hair-removal',
  'cosmetologist-consultation', 'aquapure', 'facial-cleansing', 'peels', 'facial-care', 'endosphere-therapy', 'pressotherapy'];
[...require('./services-texts-1.js'), ...require('./services-texts-2.js')].flatMap(d => d.cards).forEach((c, i) => { POOL[c.title] = c; SLUGOF[c.title] = OLDSLUG[i]; });
// Структура сайту від 20.12.2026 (Інна, операційна директорка). [назва, короткий опис, картка зі старих текстів або null, ціна «від», slug для нової картки, хто виконує]
// Описи й ціни нових процедур Інна додасть наступним кроком; ціна «від» у цих картках її.
const IN = [
 { id: 'derm', photo: 'img/ph-derm-face-2.webp', pos: '50% 34%', tab: 'Дерматологія', lead: 'Діагностика і лікування шкіри обличчя та тіла у дорослих та дітей, перевірка і видалення утворень.', items: [
  ['Консультація дерматолога', 'Діагностика, призначення лікування, перевірка родимок апаратом FotoFinder', 'Консультація дерматолога', 1200],
  ['Консультація дерматолога для дітей', 'Огляд і лікування шкіри дітей до 14 років', 'Консультація дерматолога для дітей', 1200],
  ['Комплексна консультація', 'Діагностика дерматологічно/косметологічно-трихологічних питань', null, 2100, 'comprehensive-consultation'],
  ['Дерматоскопія та видалення утворень шкіри', 'Видалення радіохвилею та жовтим лазером', 'Видалення новоутворень', 150],
  ['Проколювання вух', 'Пірсинг мочок вух', null, 1300, 'ear-piercing']] },
 { id: 'hair', photo: 'img/ph-trich-doctor.webp', pos: '60% 40%', tab: 'Трихологія', lead: 'Діагностика шкіри голови та волосся на апараті FotoFinder, відновлення та стимуляція.', items: [
  ['Консультація трихолога з трихоскопією', 'Причина випадіння, стан шкіри голови та волосся, план лікування', 'Консультація трихолога з трихоскопією', 1500],
  ['Трихоскопія', 'Діагностика без консультації на апараті FotoFinder', null, 800, 'trichoscopy'],
  ['Комплексна консультація', 'Діагностика дерматологічно/косметологічно-трихологічних питань', null, 2100, 'comprehensive-trichology-consultation'],
  ['Внутрішньовогнищеві ін’єкції', 'Лікування запальних процесів, рубців', 'Внутрішньовогнищева ін’єкція', 2000],
  ['Мезотерапія і плазмотерапія шкіри голови', 'Стимуляція природних процесів відновлення', 'Мезотерапія і плазмотерапія шкіри голови', 3000]] },
 { id: 'device', photo: 'img/ph-volnewmer-mark.webp', pos: '50% 50%', tab: 'Апаратна косметологія', lead: 'Лазер і радіочастоти працюють із судинами, пігментом, щільністю шкіри без ін’єкцій.', items: [
  ['RF-ліфтинг Volnewmer', 'Омолодження шкіри за допомогою монополярної радіочастотної енергії', 'RF-ліфтинг Volnewmer', 300],
  ['Жовтий лазер Asclepion', 'Нетравматичне видалення судинних утворень та пігментації', 'Лікування судин і пігментації', 200],
  ['Мікроголковий RF-ліфтинг', 'Рубці, постакне, пори, розтяжки, пружність шкіри', 'Мікроголковий RF-ліфтинг', 5000],
  ['Шліфування CO2 Medicalazer', 'Лазерне шліфування рубців, постакне, розтяжок, зморшок', 'CO2-шліфування', 1000]] },
 { id: 'inj', photo: 'img/ph-blanshynh-syringe.webp', pos: '50% 35%', tab: 'Ін’єкційна косметологія', lead: 'Якість шкіри, зволоження, зморшки.', items: [
  ['Ботулінотерапія', 'Профілактика заломів, мімічні зморшки, гіпергідроз', 'Ботулінотерапія', 1900],
  ['Біоревіталізація', 'Глибоке зволоження, стимуляція природних процесів відновлення', 'Біоревіталізація і біорепарація', 3800],
  ['Ліполітики', 'Локальні жирові відкладення', 'Ліполітики', 1250],
  ['Плазмотерапія обличчя та DermaPen', 'Стимуляція регенерації', ['Плазмотерапія обличчя', 'Мікроголкова терапія Dermapen'], 2600],
  ['Бланшинг', 'Зморшки, заломи', 'Бланшинг', 6000]] },
 { id: 'shape', photo: 'img/ph-huby-work-2.webp', pos: '50% 30%', tab: 'Контурна пластика', lead: 'Губи, вилиці, підборіддя.', items: [
  ['Контурна пластика губ', 'Об’єм, контур, симетрія', 'Контурна пластика губ', 6000],
  ['Скульптурне моделювання, ліфтинг, філери', 'Корекція рис обличчя, відновлення втрачених об’ємів та створення чітких контурів', 'Моделювання вилиць і підборіддя', 6500]] },
 { id: 'care', photo: 'img/ph-aquapure-work.webp', pos: '50% 45%', tab: 'Доглядові процедури', lead: 'Чиста, зволожена шкіра без ін’єкцій.', items: [
  ['Косметологічна консультація', 'Підбір догляду та призначення схеми косметологічних процедур', 'Консультація косметолога', 1200],
  ['Апаратна чистка AquaPure', 'Делікатне відлущування, очищення пор, зволоження та насичення шкіри активними компонентами', 'Апаратна чистка Aquapure', 3500],
  ['Чистка обличчя та спини', 'Механічна чистка з маскою або пілінгом', 'Чистка обличчя і спини', 1500],
  ['Доглядові процедури та пілінги', 'Догляд за типом та потребами шкіри', ['Пілінги', 'Доглядові процедури й карбокситерапія'], 1000]] },
 { id: 'rehab', photo: 'img/ph-hair-steam.webp', pos: '50% 40%', tab: 'Трихореабілітація', lead: 'Відновлення здоров’я шкіри голови та покращення стану волосся.', items: [
  ['Терапія волосся', 'Зволоження, відновлення, реконструкція, догляд за волоссям', 'Відновлювальний догляд за волоссям', 2000],
  ['Реабілітація шкіри голови', 'Себорея, свербіж, псоріаз, підтримка росту волосся', 'Лікувальні програми для шкіри голови', 3000],
  ['TOKIO INKARAMI', 'Японська реконструкція волосся', 'TOKIO INKARAMI', 2200]] },
 { id: 'body', photo: 'img/ph-endo-thigh.webp', pos: '50% 45%', tab: 'Естетика тіла', lead: 'Апаратний масаж, лазерна епіляція, лімфодренаж.', items: [
  ['Ендосфера-терапія', 'Апаратний масаж тіла й обличчя', 'Ендосфера-терапія', 700],
  ['Пресотерапія', 'Лімфодренаж всього тіла', 'Пресотерапія', 400],
  ['Лазерна епіляція', 'Видалення небажаного волосся за допомогою лазерного випромінювання', 'Лазерна епіляція', 300]] }];
// Карусель у вікні процедури замість одного фото: рілси (вертикальні, відкриваються зі звуком) і фото, порядок = порядок показу.
// Рядок рілса: [обкладинка, відео, підпис для читача екрана]; рядок фото: [фото, '', підпис]
const GAL = {
  // справжніх фото самих процедур ще немає: кабінети й препарати зі зйомок центру замість стоку (01.01.2027)
  'pediatric-dermatologist': [
    ['img/ph-centre-5836.webp', '', 'Кабінет лікаря'],
    ['img/ph-derm-face-2.webp', '', 'Огляд дерматоскопом'],
    ['img/ph-centre-5771.webp', '', 'Кабінет лікаря з апаратами'],
  ],
  'ear-piercing': [
    ['img/ph-centre-5474.webp', '', 'Кабінет косметології'],
    ['img/ph-centre-5466.webp', '', 'Кушетка в кабінеті'],
    ['img/ph-centre-5478.webp', '', 'Кабінет косметології'],
  ],
  'intralesional-injections': [
    ['img/ph-blanshynh-syringe.webp', '', 'Шприц із препаратом'],
    ['img/ph-trich-doctor.webp', '', 'Огляд шкіри голови'],
  ],
  'scalp-mesotherapy': [
    ['img/ph-plazma-tube2.webp', '', 'Пробірка з плазмою'],
    ['img/ph-trich-doctor.webp', '', 'Огляд шкіри голови'],
    ['img/ph-blanshynh-syringe.webp', '', 'Шприц із препаратом'],
  ],
  'botulinum-therapy': [
    ['img/derm-face-2-poster.webp', 'img/derm-face-2.mp4', 'Точки на обличчі'],
    ['img/ph-blanshynh-syringe.webp', '', 'Шприц із препаратом'],
  ],
  'biorevitalization': [
    ['img/serum-poster.webp', 'img/serum.mp4', 'Крапля сироватки'],
    ['img/ph-blanshynh-syringe.webp', '', 'Шприц із препаратом'],
  ],
  'lipolytics': [
    ['img/ph-blanshynh-syringe.webp', '', 'Шприц із препаратом'],
  ],
  'facial-contouring': [
    ['img/ph-huby-work-2.webp', '', 'Введення філера'],
    ['img/ph-blanshynh-syringe.webp', '', 'Шприц із препаратом'],
  ],
  'cosmetologist-consultation': [
    ['img/ph-centre-5771.webp', '', 'Кабінет лікаря з апаратами'],
    ['img/ph-centre-5836.webp', '', 'Кабінет лікаря'],
  ],
  'aquapure': [
    ['img/reel-aquapure-1.webp', 'img/reel-aquapure-1.mp4', 'Етапи чистки AquaPure'],
    ['img/ph-aquapure-work.webp', '', 'Лікар проводить чистку AquaPure'],
    ['img/reel-aquapure-2.webp', 'img/reel-aquapure-2.mp4', 'Насадки AquaPure в роботі'],
    ['img/ph-aquapure-p6360.webp', '', 'Чистка обличчя на AquaPure'],
    ['img/ph-aquapure-p6373.webp', '', 'Чистка обличчя на AquaPure'],
    ['img/ph-aquapure-p6371.webp', '', 'Чистка обличчя на AquaPure'],
  ],
  'yellow-laser': [
    ['img/reel-yellow-2.webp', 'img/reel-yellow-2.mp4', 'Як працює жовтий лазер'],
    ['img/ph-yellow-2.webp', '', 'Лазер працює по обличчю'],
    ['img/reel-yellow-1.webp', 'img/reel-yellow-1.mp4', 'Розповідь про жовтий лазер Asclepion'],
    ['img/ph-yellow-close.webp', '', 'Жовте світло лазера на шкірі обличчя'],
    ['img/reel-yellow-3.webp', 'img/reel-yellow-3.mp4', 'Що можна усунути жовтим лазером'],
    ['img/ph-yellow-p6450.webp', '', 'Лікар працює жовтим лазером'],
  ],
  'microneedling-rf': [
    ['img/reel-rf-1.webp', 'img/reel-rf-1.mp4', 'Що таке мікроголковий RF-ліфтинг'],
    ['img/ph-rf-needles.webp', '', 'Насадка з мікроголками'],
    ['img/reel-rf-2.webp', 'img/reel-rf-2.mp4', 'Як проходить процедура'],
    ['img/reel-rf-3.webp', 'img/reel-rf-3.mp4', 'Лікар відповідає на запитання про RF-ліфтинг'],
    ['img/ph-rf-work.webp', '', 'Обробка зони навколо очей'],
    ['img/reel-rf-4.webp', 'img/reel-rf-4.mp4', 'Як мікроголки працюють у шкірі'],
  ],
  'dermatoscopy-lesion-removal': [
    ['img/reel-derm-1.webp', 'img/reel-derm-1.mp4', 'Діагностика й видалення папілом'],
    ['img/ph-derm-face-2.webp', '', 'Огляд обличчя дерматоскопом'],
    ['img/ph-derm-work.webp', '', 'Лікар працює з утворенням на шиї'],
  ],
  'dermatologist-consultation': [
    ['img/reel-derm-1.webp', 'img/reel-derm-1.mp4', 'Діагностика й видалення папілом'],
    ['img/ph-derm-face-2.webp', '', 'Огляд обличчя дерматоскопом'],
  ],
  'volnewmer': [
    ['img/reel-volnewmer-1.webp', 'img/reel-volnewmer-1.mp4', 'Лікар проводить RF-ліфтинг Volnewmer'],
    ['img/ph-volnewmer-work1.webp', '', 'Лікар працює на апараті Volnewmer'],
    ['img/reel-volnewmer-2.webp', 'img/reel-volnewmer-2.mp4', 'Як проходить RF-ліфтинг Volnewmer'],
    ['img/ph-volnewmer-work3.webp', '', 'Процедура Volnewmer у кабінеті'],
    ['img/reel-volnewmer-3.webp', 'img/reel-volnewmer-3.mp4', 'Обробка обличчя на Volnewmer'],
    ['img/ph-volnewmer-work2.webp', '', 'RF-ліфтинг обличчя'],
    ['img/ph-volnewmer-work4.webp', '', 'Лікар працює на апараті Volnewmer'],
  ],
  'co2-laser-resurfacing': [
    ['img/ph-co2-5941.webp', '', 'Лазер CO2 Medicalaser у кабінеті'],
  ],
  'pressotherapy': [
    ['img/presso-spa.webp', '', 'Сеанс пресотерапії'],
    ['img/ph-presso-6160.webp', '', 'Апарат і костюм для пресотерапії'],
    ['img/ph-presso-6166.webp', '', 'Апарат для пресотерапії зблизька'],
  ],
  'trichologist-consultation': [
    ['img/reel-trich-1.webp', 'img/reel-trich-1.mp4', 'Трихоскопія на FotoFinder'],
    ['img/ph-trich-device.webp', '', 'Огляд шкіри голови камерою FotoFinder'],
    ['img/reel-trich-2.webp', 'img/reel-trich-2.mp4', 'Як проходить консультація трихолога'],
    ['img/ph-trich-explain.webp', '', 'Лікар показує результат на екрані'],
    ['img/ph-trich-doctor.webp', '', 'Лікар оглядає шкіру голови'],
    ['img/ph-trich-close.webp', '', 'Трихоскопія зблизька'],
    ['img/ph-trich-monitor.webp', '', 'Волосся під збільшенням на моніторі'],
    ['img/ph-trich-exam.webp', '', 'Трихоскопія в кабінеті'],
  ],
  'plasma-therapy': [
    ['img/reel-plazma-1.webp', 'img/reel-plazma-1.mp4', 'Лікар розповідає про плазмотерапію'],
    ['img/ph-plazma-tube2.webp', '', 'Пробірка з плазмою'],
    ['img/reel-plazma-2.webp', 'img/reel-plazma-2.mp4', 'Як проходить плазмотерапія'],
    ['img/ph-plazma-work2.webp', '', 'Введення плазми'],
  ],
  'blanching': [
    ['img/reel-blanshynh-1.webp', 'img/reel-blanshynh-1.mp4', 'Як проходить бланшинг'],
    ['img/ph-blanshynh-syringe.webp', '', 'Препарат для бланшингу'],
  ],
  'lip-filler': [
    ['img/reel-huby-1.webp', 'img/reel-huby-1.mp4', 'Як проходить контурна пластика губ'],
    ['img/ph-huby-work-2.webp', '', 'Введення філера в губи'],
  ],
  'facial-cleansing': [
    ['img/reel-chystka-1.webp', 'img/reel-chystka-1.mp4', 'Що дає чистка обличчя'],
    ['img/ph-chystka-clean.webp', '', 'Очищення шкіри'],
    ['img/reel-chystka-2.webp', 'img/reel-chystka-2.mp4', 'Етапи чистки обличчя'],
    ['img/ph-chystka-work.webp', '', 'Лікар проводить чистку'],
  ],
  'peels': [
    ['img/reel-pilinhy-1.webp', 'img/reel-pilinhy-1.mp4', 'Карбокситерапія крок за кроком'],
    ['img/ph-pilinhy-mask.webp', '', 'Нанесення маски'],
    ['img/reel-pilinhy-3.webp', 'img/reel-pilinhy-3.mp4', 'Лікар розповідає про ретиноловий пілінг'],
    ['img/reel-pilinhy-2.webp', 'img/reel-pilinhy-2.mp4', 'Догляд для обличчя'],
  ],
  'tokio-inkarami': [
    ['img/reel-tokio-1.webp', 'img/reel-tokio-1.mp4', 'Відновлення Tokio Inkarami крок за кроком'],
    ['img/ph-tokio-line.webp', '', 'Засоби Tokio Inkarami'],
    ['img/reel-tokio-2.webp', 'img/reel-tokio-2.mp4', 'Tokio Inkarami в Derm Hub'],
    ['img/ph-tokio-result.webp', '', 'Волосся після процедури'],
    ['img/ph-tokio-shelf.webp', '', 'Лінійка Tokio Inkarami в залі'],
  ],
  'hair-treatment': [
    ['img/reel-hair-1.webp', 'img/reel-hair-1.mp4', 'Догляд за волоссям і результат'],
    ['img/ph-hair-comb.webp', '', 'Розчісування волосся після догляду'],
    ['img/ph-hair-salon.webp', '', 'Сушіння волосся'],
    ['img/ph-hair-dryer.webp', '', 'Сушіння феном зі щіткою'],
    ['img/ph-hair-dry.webp', '', 'Спеціалістка сушить волосся'],
    ['img/ph-hair-shine.webp', '', 'Волосся після процедури'],
  ],
  'scalp-treatment': [
    ['img/ph-scalp-steam.webp', '', 'Парова процедура'],
    ['img/ph-hair-wash2.webp', '', 'Миття й масаж шкіри голови'],
    ['img/reel-hair-2.webp', 'img/reel-hair-2.mp4', 'Догляд за волоссям по етапах'],
    ['img/ph-hair-towel.webp', '', 'Догляд після миття'],
    ['img/ph-hair-mirror.webp', '', 'Парова процедура в залі'],
    ['img/ph-hair-p6178.webp', '', 'Робота з волоссям'],
    ['img/ph-hair-chair.webp', '', 'Робота з волоссям у кріслі'],
  ],
  'endosphere-therapy': [
    ['img/reel-endosfera-1.webp', 'img/reel-endosfera-1.mp4', 'Що таке ендосфера-терапія'],
    ['img/ph-endo-thigh.webp', '', 'Ендосфера-терапія стегон'],
    ['img/reel-endosfera-2.webp', 'img/reel-endosfera-2.mp4', 'Маніпула з мікросферами в роботі'],
    ['img/ph-endo-hip.webp', '', 'Робота маніпулою по стегну'],
    ['img/reel-endosfera-3.webp', 'img/reel-endosfera-3.mp4', 'Як проходить ендосфера-терапія'],
    ['img/ph-endo-close.webp', '', 'Маніпула зблизька'],
    ['img/reel-endosfera-4.webp', 'img/reel-endosfera-4.mp4', 'Ендосфера-терапія ніг і сідниць'],
    ['img/ph-endo-arm.webp', '', 'Ендосфера-терапія рук'],
    ['img/ph-endo-face.webp', '', 'Ендосфера-терапія шийної зони'],
    ['img/ph-endo-back.webp', '', 'Ендосфера-терапія ніг'],
  ],
  'laser-hair-removal': [
    ['img/reel-epil-1.webp', 'img/reel-epil-1.mp4', 'Як проходить лазерна епіляція'],
    ['img/ph-epil-tattoo.webp', '', 'Лазерна епіляція рук'],
    ['img/reel-epil-3.webp', 'img/reel-epil-3.mp4', 'Лазерна епіляція різних зон'],
    ['img/ph-epil-leg.webp', '', 'Лазерна епіляція ніг'],
    ['img/reel-epil-2.webp', 'img/reel-epil-2.mp4', 'Бритва, віск і лазер: порівняння'],
    ['img/ph-epil-work.webp', '', 'Спеціалістка працює лазером'],
    ['img/reel-epil-4.webp', 'img/reel-epil-4.mp4', 'Лазерна епіляція в Derm Hub'],
    ['img/ph-epil-face.webp', '', 'Лазерна епіляція обличчя'],
    ['img/ph-epil-p6343.webp', '', 'Лазерна епіляція ніг'],
    ['img/ph-epil-p6388.webp', '', 'Спеціалістка працює лазером'],
  ],
  'trichoscopy': [
    ['img/ph-trich-talk.webp', '', 'Трихоскопія на апараті FotoFinder'],
    ['img/ph-trich-device.webp', '', 'Камера FotoFinder на шкірі голови'],
    ['img/ph-trich-monitor.webp', '', 'Волосся під збільшенням на моніторі'],
    ['img/ph-trich-close.webp', '', 'Трихоскопія зблизька'],
    ['img/ph-trich-screen2.webp', '', 'Лікар показує результат на екрані'],
    ['img/ph-trich-exam.webp', '', 'Огляд шкіри голови'],
  ],
  'comprehensive-consultation': [
    ['img/reel-derm-1.webp', 'img/reel-derm-1.mp4', 'Огляд у дерматолога'],
    ['img/ph-trich-doctor.webp', '', 'Огляд шкіри голови'],
    ['img/reel-trich-1.webp', 'img/reel-trich-1.mp4', 'Трихоскопія на FotoFinder'],
    ['img/ph-derm-face-2.webp', '', 'Огляд обличчя дерматоскопом'],
    ['img/ph-trich-explain.webp', '', 'Лікар показує результат на екрані'],
    ['img/ph-trich-monitor.webp', '', 'Волосся під збільшенням на моніторі'],
  ],
  'comprehensive-trichology-consultation': [
    ['img/reel-trich-1.webp', 'img/reel-trich-1.mp4', 'Трихоскопія на FotoFinder'],
    ['img/ph-trich-explain.webp', '', 'Лікар показує результат на екрані'],
    ['img/reel-derm-1.webp', 'img/reel-derm-1.mp4', 'Огляд у дерматолога'],
    ['img/ph-trich-doctor.webp', '', 'Огляд шкіри голови'],
    ['img/ph-trich-monitor.webp', '', 'Волосся під збільшенням на моніторі'],
    ['img/ph-derm-face-2.webp', '', 'Огляд обличчя дерматоскопом'],
  ],
};
// Фото апаратів: лише у вікнах «Обладнання» на головній. У картках послуг (GAL) — самі процедури (рішення Олени 01.01.2027)
const EQ_GAL = {
  'fotofinder': [
    ['img/ph-trich-screen2.webp', '', 'Лікар показує результат на екрані'],
    ['img/ph-trich-monitor.webp', '', 'Волосся під збільшенням на моніторі'],
    ['img/ph-derm-face-2.webp', '', 'Огляд обличчя камерою FotoFinder'],
    ['img/ph-trich-device.webp', '', 'Камера FotoFinder на шкірі голови'],
    ['img/ph-trich-exam.webp', '', 'Огляд шкіри голови'],
    ['img/ph-trich-close.webp', '', 'Трихоскопія зблизька'],
    ['img/ph-trich-p6421.webp', '', 'Огляд шкіри голови камерою'],
    ['img/ph-trich-talk.webp', '', 'Трихоскопія на FotoFinder'],
    ['img/ph-trich-explain.webp', '', 'Лікар пояснює результат'],
  ],
  'volnewmer': [
    ['img/ph-volnewmer-5902.webp', '', 'Апарат Volnewmer'],
    ['img/ph-volnewmer-5892.webp', '', 'Екран і маніпули Volnewmer'],
    ['img/ph-volnewmer-5891.webp', '', 'Насадка Volnewmer зблизька'],
    ['img/ph-volnewmer-5888.webp', '', 'Апарат Volnewmer'],
    ['img/ph-volnewmer-5894.webp', '', 'Апарат Volnewmer'],
  ],
  'yellow': [
    ['img/ph-yellow-5865.webp', '', 'Жовтий лазер Asclepion у кабінеті'],
    ['img/ph-yellow-5867.webp', '', 'Захисні окуляри для роботи з лазером'],
    ['img/ph-yellow-5878.webp', '', 'Лазер Asclepion QuadroStar PRO зблизька'],
    ['img/ph-yellow-5864.webp', '', 'Жовтий лазер Asclepion QuadroStar PRO'],
    ['img/ph-yellow-5866.webp', '', 'Жовтий лазер Asclepion QuadroStar PRO'],
    ['img/ph-yellow-5869.webp', '', 'Жовтий лазер Asclepion QuadroStar PRO'],
    ['img/ph-yellow-5874.webp', '', 'Жовтий лазер Asclepion QuadroStar PRO'],
    ['img/ph-yellow-5880.webp', '', 'Жовтий лазер Asclepion QuadroStar PRO'],
  ],
  'epilation': [
    ['img/ph-epil-6159.webp', '', 'Апарат FENIX для лазерної епіляції'],
    ['img/ph-epil-6149.webp', '', 'Маніпула лазера'],
    ['img/ph-epil-6139.webp', '', 'Апарат FENIX для лазерної епіляції'],
    ['img/ph-epil-6142.webp', '', 'Апарат FENIX для лазерної епіляції'],
    ['img/ph-epil-6146.webp', '', 'Апарат FENIX для лазерної епіляції'],
    ['img/ph-epil-6152.webp', '', 'Апарат FENIX для лазерної епіляції'],
  ],
  'co2': [
    ['img/ph-co2-5941.webp', '', 'Лазер CO2 Medicalaser у кабінеті'],
    ['img/ph-co2-5935.webp', '', 'Маніпула CO2 лазера'],
    ['img/ph-co2-5939.webp', '', 'Екран лазера Medicalaser'],
    ['img/ph-co2-5929.webp', '', 'Лазер CO2 Medicalaser'],
  ],
  'rf': [
    ['img/ph-rf-5910.webp', '', 'Апарат для мікроголкового RF-ліфтингу в кабінеті'],
    ['img/ph-rf-device.webp', '', 'Апарат для RF-ліфтингу'],
    ['img/ph-rf-5918.webp', '', 'Маніпула апарата зблизька'],
    ['img/ph-rf-5914.webp', '', 'Апарат для мікроголкового RF-ліфтингу'],
    ['img/ph-rf-5919.webp', '', 'Апарат для мікроголкового RF-ліфтингу'],
    ['img/ph-rf-5922.webp', '', 'Апарат для мікроголкового RF-ліфтингу'],
  ],
  'endo': [
    ['img/ph-endo-6119.webp', '', 'Апарат для ендосфера-терапії'],
    ['img/ph-endo-6127.webp', '', 'Мікросфери маніпули зблизька'],
    ['img/ph-endo-6133.webp', '', 'Маніпула апарата'],
    ['img/ph-endo-6116.webp', '', 'Апарат для ендосфера-терапії'],
    ['img/ph-endo-6121.webp', '', 'Апарат для ендосфера-терапії'],
    ['img/ph-endo-6128.webp', '', 'Апарат для ендосфера-терапії'],
    ['img/ph-endo-6132.webp', '', 'Апарат для ендосфера-терапії'],
    ['img/ph-endo-6136.webp', '', 'Апарат для ендосфера-терапії'],
  ],
  'presso': [
    ['img/ph-presso-6160.webp', '', 'Апарат і костюм для пресотерапії'],
    ['img/ph-presso-6166.webp', '', 'Апарат для пресотерапії зблизька'],
    ['img/ph-presso-6167.webp', '', 'Апарат для пресотерапії'],
    ['img/ph-presso-6170.webp', '', 'Апарат для пресотерапії'],
    ['img/ph-presso-6175.webp', '', 'Апарат для пресотерапії'],
    ['img/ph-presso-6176.webp', '', 'Апарат для пресотерапії'],
  ],
  'aquapure': [
    ['img/ph-aquapure-6225.webp', '', 'Апарат AquaPure'],
    ['img/ph-aquapure-device.webp', '', 'Апарат AquaPure з розчинами', '50% 15%'],
    ['img/ph-aquapure-heads.webp', '', 'Насадки апарата AquaPure'],
    ['img/ph-aquapure-bottles.webp', '', 'Розчини для чистки AquaPure'],
    ['img/ph-aquapure-6220.webp', '', 'Насадки AquaPure зблизька'],
    ['img/ph-aquapure-6217.webp', '', 'Змінні насадки AquaPure'],
    ['img/ph-aquapure-6195.webp', '', 'Апарат AquaPure'],
    ['img/ph-aquapure-6201.webp', '', 'Апарат AquaPure'],
    ['img/ph-aquapure-6206.webp', '', 'Апарат AquaPure'],
    ['img/ph-aquapure-6207.webp', '', 'Апарат AquaPure'],
    ['img/ph-aquapure-6210.webp', '', 'Апарат AquaPure'],
    ['img/ph-aquapure-6212.webp', '', 'Апарат AquaPure'],
    ['img/ph-aquapure-6213.webp', '', 'Апарат AquaPure'],
    ['img/ph-aquapure-6218.webp', '', 'Апарат AquaPure'],
    ['img/ph-aquapure-6229.webp', '', 'Апарат AquaPure'],
  ],
  'tricho': [
    ['img/ph-scalp-6260.webp', '', 'Зона миття й догляду за шкірою голови'],
    ['img/ph-centre-6269.webp', '', 'Зона миття й догляду за шкірою голови'],
    ['img/ph-centre-6282.webp', '', 'Зона миття й догляду за шкірою голови'],
    ['img/ph-centre-6288.webp', '', 'Зона миття й догляду за шкірою голови'],
    ['img/ph-centre-6232.webp', '', 'Зал для догляду за волоссям'],
    ['img/ph-centre-6243.webp', '', 'Зал для догляду за волоссям'],
    ['img/ph-centre-6253.webp', '', 'Зал для догляду за волоссям'],
    ['img/ph-centre-6262.webp', '', 'Зал для догляду за волоссям'],
    ['img/ph-centre-6264.webp', '', 'Зал для догляду за волоссям'],
    ['img/ph-centre-6290.webp', '', 'Зал для догляду за волоссям'],
    ['img/ph-centre-6293.webp', '', 'Зал для догляду за волоссям'],
    ['img/ph-centre-6294.webp', '', 'Зал для догляду за волоссям'],
  ],
  'inj': [
    ['img/ph-blanshynh-syringe.webp', '', 'Підготовка до ін’єкції'],
    ['img/plasma.webp', '', 'Пробірки з плазмою', '46% 50%'],
    ['img/serum-poster.webp', '', 'Крапля сироватки', '60% 50%'],
    ['img/derm-face.jpg', '', 'Розмітка точок на обличчі'],
    ['img/ph-huby-smile2.webp', '', 'Контурна пластика губ'],
    ['img/f-eyeinj.jpg', '', 'Ін’єкція в зоні очей'],
    ['img/ph-plazma-tube.webp', '', 'Пробірка для плазмотерапії'],
    ['img/cta-inj.webp', '', 'Ін’єкційна косметологія'],
    ['img/f-mona.jpg', '', 'Розмітка обличчя'],
    ['img/f-statue.webp', '', 'Контур губ'],
  ],
};
// Карусель є в кожній картці. Кадр можна записати рядком [заставка або фото, відео або '', підпис, кадрування] чи просто шляхом до файлу: 'img/x.webp', 'img/x.mp4'.
// Немає кадрів у GAL — береться тимчасове фото зі старих текстів, немає й його — фото напрямку. Порожньої картки не буває.
const isVid = f => /\.(mp4|webm|mov)$/i.test(f || '');
const galOf = (slug, title, ab, ph, dirPh) => {
  const g = GAL[slug] && GAL[slug].length ? GAL[slug] : ab.photo || ab.video ? [[ab.photo || '', ab.video || '', title, ab.pos]] : [ph || dirPh];
  return g.map(x => { const [img, video, name, pos] = typeof x === 'string' ? (isVid(x) ? ['', x] : [x, '']) : x; return [img || '', video || '', name || title, ...pos ? [pos] : []]; });
};
// Старі адреси процедур (трансліт): посилання, які вже комусь надіслали, ведуть на нові
const OLD_SLUG = {
 "konsultatsiia-dermatoloha": "dermatologist-consultation",
 "dermatoloh-dlia-ditei": "pediatric-dermatologist",
 "kompleksna-konsultatsiia-trykholoha": "comprehensive-trichology-consultation",
 "kompleksna-konsultatsiia": "comprehensive-consultation",
 "vydalennia-novoutvoren": "dermatoscopy-lesion-removal",
 "prokoliuvannia-vukh": "ear-piercing",
 "konsultatsiia-trykholoha": "trichologist-consultation",
 "trykhoskopiia": "trichoscopy",
 "vnutrishnovohnyshcheva-iniektsiia": "intralesional-injections",
 "mezoterapiia-volossia": "scalp-mesotherapy",
 "sudyny-pihmentatsiia": "yellow-laser",
 "mikroholkovyi-rf": "microneedling-rf",
 "co2-shlifuvannia": "co2-laser-resurfacing",
 "botulinoterapiia": "botulinum-therapy",
 "biorevitalizatsiia": "biorevitalization",
 "lipolityky": "lipolytics",
 "plazmoterapiia": "plasma-therapy",
 "blanshynh": "blanching",
 "huby": "lip-filler",
 "vylytsi-pidboriddia": "facial-contouring",
 "konsultatsiia-kosmetoloha": "cosmetologist-consultation",
 "chystka": "facial-cleansing",
 "pilinhy": "peels",
 "dohliad-volossia": "hair-treatment",
 "prohramy-shkira-holovy": "scalp-treatment",
 "endosfera": "endosphere-therapy",
 "presoterapiia": "pressotherapy",
 "lazerna-epiliatsiia": "laser-hair-removal",
 "kolahenostymuliatsiia": "collagen-stimulation",
 "dohliady": "facial-care"
};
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
  if (c.fresh) { (NEW_OF[c.title] = NEW_OF[c.title] || []).push(c.title); return { cat: d.tab, slug: c.slug, title: c.title, who: c.who, from: c.price, short: c.short, about: { text: c.short + '.', gal: galOf(c.slug, c.title, {}, null, META[i][1]) } }; }
  const src = Array.isArray(c.from[0]) ? c.from : [c.from], o = OLD[src[0][0]], split = src.length > 1 || src[0][1];
  (NEW_OF[src[0][0]] = NEW_OF[src[0][0]] || []).push(c.title);
  const groups = src.flatMap(([t, f]) => (OLD[t].groups || []).map(g => ({ ...g, rows: g.rows.filter(f || (() => true)) })).filter(g => g.rows.length));
  if (c.title === "Колагеностимуляція") groups.at(-1).h = "Біостимулятор";
  const { about: ab, title, short, cat, svc, ...rest } = o; for (const x of ['first', 'range', 'from', ...split ? ['cols3', 'matrix'] : []]) delete rest[x];
  return { ...rest, cat: d.tab, slug: c.slug, title: c.title, from: c.price, short: c.short, ...(groups.length ? { groups } : {}),
    about: { text: c.text, title: c.title2 || 'З чим допомагає', list: c.list, foot: c.foot, steps: c.steps, result: c.result, afterTitle: c.after2, after: c.after, no: c.no, qa: c.qa, gal: galOf(c.slug, c.title, ab || {}, o.ph, META[i][1]) } };
}) }));
const cards = PR.flatMap(d => d.cards);
// кабінет трихореабілітації й тіло — спеціалісти, усе інше — лікарі (рішення Олени, 24.12.2026)
const SPEC = ['oksana', 'lida', 'alina'];
for (const d of PR) if (d.tab === 'Трихореабілітація' || d.tab === 'Естетика тіла') for (const c of d.cards) c.who = (c.who || []).filter(k => SPEC.includes(k));
// пресотерапію проводять Лідія й Аліна (Олена, 24.12.2026)
for (const c of cards) if (c.title === 'Пресотерапія') c.who = ['lida', 'alina'];
// описи й ціни від Інни поверх старих
for (const [slug, n] of Object.entries(require('./services-inna.js'))) {
  const c = cards.find(x => x.slug === slug); if (!c) throw 'services-inna: ' + slug;
  if (n.matrix) c.matrix = n.matrix; if (n.groups) c.groups = n.groups;
  for (const [a, h] of Object.entries(n.heads || {})) { const g = c.groups.find(x => x.h === a); if (!g) throw 'heads ' + a; g.h = h; }
  Object.assign(c.about, n.about);
}
const EQ = JSON.parse(JSON.stringify(window.EQUIP || {})); for (const q of Object.values(EQ)) q.svc = q.svc.flatMap(t => { if (!NEW_OF[t]) throw 'EQUIP ' + t; return NEW_OF[t]; });
for (const [k, g] of Object.entries(EQ_GAL)) EQ[k].gal = g.map(([img, , name, pos]) => [img, name, ...pos ? [pos] : []]);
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
// фото, що зʼявляються при наведенні на напрямок (решта напрямків беруть фото з DIRS)
const HOME_PH = { derm: ['img/ph-derm-face-2.webp', '50% 40%'], device: ['img/ph-yellow-2.webp', '50% 40%'], shape: ['img/ph-huby-work-2.webp', '50% 60%'], care: ['img/ph-aquapure-work.webp', '50% 60%'], hair: ['img/tile-hair.webp', '50% 50%'], inj: ['img/tile-inj-2.webp', '56% 50%'], rehab: ['img/ph-hair-steam.webp', '50% 35%'], body: ['img/ph-endo-thigh.webp', '50% 40%'] };
const block = `<section class="wrap screen dr-sec" id="services">
  <div class="sec-head reveal">
    <div><h2 class="h-l">Послуги <span class="it">і ціни</span></h2><p class="dr-hint">Оберіть напрямок, щоб побачити процедури</p></div>
    <a class="btn btn-red btn-arrow dr-all" href="services.html">Усі послуги і ціни${ARW}</a>
  </div>
  <div class="dr">
${PR.map((d, i) => `    <div class="dr-row" data-dir="${d.id}">
      <span class="dr-ph" aria-hidden="true"><img src="${(HOME_PH[d.id] || [d.photo])[0]}" alt="" loading="lazy" decoding="async" style="object-position:${(HOME_PH[d.id] || [0, d.pos])[1]}"></span>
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
  [/Від домашніх ритуалів до процедур у(?:\s|&nbsp;)центрі\.\s*(?:<br>)?\s*Лікар складає план: що і(?:\s|&nbsp;)як часто робити саме вам\./, 'Лікар підбирає домашній догляд і\u00a0процедури та пише, що і\u00a0як часто робити.'],
]) { if (!a.test(h)) throw 'текст ' + a; h = h.replace(a, b); }
const ITALIC = 'all';   // 'few' — курсив лише на першому екрані й у заявці; 'all' — як було
h = h.replace('<html ', `<html data-it="${ITALIC}" `);
const s0 = h.indexOf('<section class="wrap screen" id="services">'), s1 = h.indexOf('</section>', s0) + 10;
const POP = { 'RF Volnewmer': 'volnewmer', 'Консультація дерматолога': 'dermatologist-consultation', 'Консультація трихолога': 'trichologist-consultation', 'Чистки і Aquapure': 'aquapure', 'Ботулінотерапія': 'botulinum-therapy', 'Контурна пластика губ': 'lip-filler' };
let home = h.slice(0, s0) + block + '<div hidden><div id="svcTabs"></div><div id="svcPanels"></div></div>' + h.slice(s1);
home = home.replace(/<a class="dir" href="#services" data-go="(\w+)">(.*?<b>)([^<]*)(<\/b>)/g, (m, g, a, t, e) => `<a class="dir" href="services.html#${POP[t] || g}">${a}${t}${e}`);
home = home.replace(/(<link rel="stylesheet" href="css\/global\.css)[^"]*("[^>]*>)/, `$1?v=${V}$2\n<link rel="stylesheet" href="css/services.css?v=${V}">`)
  .replace(/js\/prices\.js\?v=\d+/, 'js/prices-v2.js?v=' + V).replace(/(<script src="js\/redesign\.js[^>]*><\/script>)/, `$1\n<script src="js/home-dirs.js?v=${V}" defer></script>`);
fs.writeFileSync('index.html', home);

// 2. СТОРІНКА ПОСЛУГ
const cut = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0) throw 'cut ' + a; return h.slice(i, j + b.length); };
const home$ = s => s.replace(/href="#(equipment|doctors|reviews|about|results|care-plan)"/g, 'href="/#$1"').replace(/href="#services"/g, 'href="#top"').replace(/(<a class="brand" href=")#top"/g, '$1/#top"');
const headTag = h.slice(0, h.indexOf('</head>')).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, '').replace(/<title>.*?<\/title>/, '<title>Послуги і ціни | Derm Hub, Бориспіль</title>')
  .replace(/(<link rel="canonical" href="[^"]*)"/, '$1services.html"').replace(/(<link rel="stylesheet" href="css\/global\.css[^>]*>)/, `$1\n<link rel="stylesheet" href="css/services.css?v=${V}">`);
// фото в порожніх місцях сітки: [файл, після якої картки, кадр, ширина]. Не ставити впритул до темної картки (праворуч чи під нею), можна по діагоналі. Замінити фото центру можна тут
const SHOT = { derm: ['img/ph-derm-face-2.webp', 4, '50% 40%', ''], hair: ['img/tile-hair.webp', 2, '50% 50%', ''], device: ['img/ph-yellow-close.webp', 4, '50% 58%', 'w2'], inj: ['img/tile-inj-2.webp', 3, '50% 40%', ''], shape: ['img/ph-huby-work-2.webp', 1, '50% 60%', 'odd'], care: ['img/ph-aquapure-work.webp', 4, '50% 72%', 'w2'] };
const shot = id => { const s = SHOT[id]; return `<span class="sp-ph ${s[3]}" aria-hidden="true"><img src="${s[0]}" alt="" loading="lazy" decoding="async" style="object-position:${s[2]}"></span>`; };
// «Як підібрати процедуру»: тексти кроків на перевірці в центру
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
  <div class="sp-vid" aria-hidden="true">${['face', 'hair', 'body'].map(n => `<video src="img/top-${n}.mp4" poster="img/top-${n}.webp" muted loop playsinline preload="metadata"></video>`).join('')}</div></div>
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
${cut('<dialog class="policy" id="terms"', '</dialog>')}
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
const det = part("  const esc = s =>", '  tabsEl.innerHTML = PRICES.map');
fs.writeFileSync('js/services.js', `// Згенеровано tools/build-services-proto.js (логіка сторінки: tools/services-page.js)\n(() => {\n${det}\n  const OLD_SLUG = ${JSON.stringify(OLD_SLUG)};\n${fs.readFileSync('tools/services-page.js', 'utf8')}\n})();\n`);
console.log('напрямків', PR.length, 'процедур', cards.length); for (const k of Object.keys(GAL)) { if (!cards.some(c => c.slug === k)) throw 'GAL ' + k; for (const f of GAL[k].flatMap(r => typeof r === 'string' ? [r] : r.slice(0, 2))) if (f && !fs.existsSync(f)) throw 'нема файлу ' + f; }
for (const c of cards) console.log(' ', c.title, price(c));
