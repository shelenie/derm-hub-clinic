// збирає .pages.yml (поля для Pages CMS). Список процедур береться з прайсу: після зміни послуг запустити node tools/build-cms.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
global.window = {}; require(path.join(root, 'js/prices-v2.js'));
const cards = window.PRICES.flatMap(d => d.cards), q = JSON.stringify;
const opt = (value, label) => `            - { value: ${q(value)}, label: ${q(label)} }`;
const select = (name, label, list, extra = '') => `      - name: ${name}\n        label: ${q(label)}\n        type: select\n${extra}        options:\n          values:\n${list.map(([v, l]) => opt(v, l)).join('\n')}`;
const field = (name, label, type, desc) => `      - name: ${name}\n        label: ${q(label)}\n        type: ${type}${desc ? `\n        description: ${q(desc)}` : ''}`;
const links = [['#booking', 'Заявка на запис'], ...cards.map(c => ['/services.html#' + c.slug, c.title])];
const indent = s => s.replace(/^/gm, '    ');
const banner = [
  field('enabled', 'Показувати смужку', 'boolean'),
  field('lead', 'Жирні слова на початку', 'string'),
  field('text', 'Текст', 'string', 'Коротко: на телефоні вміщається два рядки.'),
  field('linkText', 'Напис посилання', 'string'),
  select('link', 'Куди веде', links),
  field('customLink', 'Інше посилання', 'string', 'Повна адреса з https://. Якщо заповнено, «Куди веде» не враховується.'),
  `      - name: until\n        label: "Показувати до (включно)"\n        type: date`,
];
const popup = [
  field('enabled', 'Показувати вікно', 'boolean'),
  select('layout', 'Як розташувати', [['media', 'Лише фото або відео (натискають на нього)'], ['media-left', 'Фото/відео зліва, текст і кнопка справа'], ['media-right', 'Фото/відео справа, текст і кнопка зліва'], ['media-top', 'Фото/відео зверху, текст і кнопка знизу'], ['media-bottom', 'Текст і кнопка зверху, фото/відео знизу'], ['text', 'Лише текст і кнопка'], ['auto', 'Підібрати самому']]),
  `      - name: media\n        label: "Фото або відео"\n        type: file\n        description: "Будь-який формат кадру. Фото: JPG, PNG, WebP. Відео: MP4."\n        options:\n          extensions: [jpg, jpeg, png, webp, mp4]\n      - name: poster\n        label: "Кадр для відео"\n        type: image\n        description: "Потрібен лише для відео: його бачать, коли телефон в енергозбереженні й не запускає відео. Найкраще кадр, де видно весь текст. Порожньо — покажемо заголовок, ціну й кнопку."`,
  field('title', 'Заголовок', 'string'),
  field('text', 'Опис під заголовком', 'text', 'Щоб виділити слова жирним, поставте дві зірочки з обох боків: **у подарунок**.'),
  field('price', 'Ціна', 'string', 'Наприклад: 650 грн або від 300 €.'),
  field('note', 'Рядок під ціною', 'text', 'Бонус або умова.'),
  field('badge', 'Плашка', 'string', 'Наприклад: −10% або +15 хв у подарунок. Порожньо — без плашки.'),
  `      - name: until\n        label: "Акція діє до (включно)"\n        type: date\n        description: "Показується окремою плашкою. Після цієї дати вікно вимикається саме."`,
  field('linkText', 'Напис на кнопці', 'string'),
  select('link', 'Куди веде', links),
  field('customLink', 'Інше посилання', 'string', 'Повна адреса з https://. Якщо заповнено, «Куди веде» не враховується.'),
  select('service', 'Процедура, яка сама додається в заявку', cards.map(c => [c.title, c.title])),
];
const offers = [
  field('enabled', 'Акція діє', 'boolean'),
  select('service', 'Процедура', cards.map(c => [c.title, c.title])),
  field('text', 'Тривалість або склад', 'string', 'Наприклад: 45 хвилин.'),
  field('price', 'Ціна за акцією', 'string', 'Обовʼязково: без ціни акція не показується.'),
  field('note', 'Рядок поруч із ціною', 'text', 'Подарунок або умова. Жирним: **у подарунок**.'),
  field('badge', 'Додатковий рядок', 'string', 'Наприклад: −10%. Можна залишити порожнім.'),
  `      - name: until\n        label: "Акція діє до (включно)"\n        type: date\n        description: "Після цієї дати акція зникає сама."`,
];
fs.writeFileSync(path.join(root, '.pages.yml'), `# згенеровано: node tools/build-cms.js
media:
  input: img/promo
  output: /img/promo
  rename: true
  maxsize: 8MB
  extensions: [jpg, jpeg, png, webp, mp4]
content:
  - name: promo
    label: "Пропозиції на сайті"
    type: file
    path: content/promo.json
    format: json
    fields:
      - name: offers
        label: "Акції в прайсі"
        type: object
        list: true
        fields:
${indent(offers.join('\n'))}
      - name: popup
        label: "Спливаюче вікно"
        type: object
        fields:
${indent(popup.join('\n'))}
      - name: banner
        label: "Смужка над меню"
        type: object
        fields:
${indent(banner.join('\n'))}
`);
console.log('.pages.yml: процедур', cards.length);
