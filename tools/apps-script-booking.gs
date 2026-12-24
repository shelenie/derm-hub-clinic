// Приймає заявки з сайту: пише рядок у Google Таблицю і шле сповіщення в Telegram.
// Як увімкнути:
// 1. Створити Google Таблицю клініки → Розширення → Apps Script → вставити цей файл.
// 2. Project Settings → Script properties: TG_TOKEN (токен бота), TG_CHAT (id чату адміністраторів).
//    Токен живе тільки там, у код і чати його не вставляємо.
// 3. Deploy → New deployment → Web app; Execute as: Me; Who has access: Anyone.
// 4. Адресу …/exec вписати в BOOKING_URL у js/redesign.js.

function doPost(e) {
  var p = (e && e.parameter) || {};
  var cut = function (v) { return String(v || '').slice(0, 500); };
  var phone = cut(p.phone);
  if (phone.replace(/\D/g, '').length < 10) return reply(false);

  var row = [cut(p.name), phone, cut(p.procedures), cut(p.doctors), cut(p.sale), cut(p.visit), cut(p.gift)];
  var who = row[3].split('\n');
  var procs = row[2].split('\n').map(function (v, i) { return v && who[i] && who[i] !== '—' ? v + ' (' + who[i] + ')' : v; }).join('\n');
  var note = [row[0], phone, procs, row[4] ? 'АКЦІЯ. ' + row[4] : '', row[5], row[6] ? 'Подарунковий сертифікат: ' + row[6] : ''];
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var cols = ['Коли', "Ім'я", 'Телефон', 'Процедури', 'Спеціаліст', 'Акція', 'Візит', 'Сертифікат'];
    if (!sheet.getLastRow()) sheet.appendRow(cols);
    else {
      // таблиця зі старою шапкою: вставляємо колонки, яких ще немає, на їхні місця
      var head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      [4, 5].forEach(function (i) {
        if (head.indexOf(cols[i]) < 0) { sheet.insertColumnAfter(i); sheet.getRange(1, i + 1).setValue(cols[i]); }
      });
    }
    // апостроф: щоб «+380…» і текст на «=» не стали формулою
    sheet.appendRow([new Date()].concat(row.map(function (v) { return v ? "'" + v : ''; })));
  } finally {
    lock.releaseLock();
  }

  // заявка вже в таблиці: якщо Telegram не відповів, людині помилку не показуємо
  try {
    var sent = sendTelegram('Нова заявка з сайту\n' + note.filter(String).join('\n'));
    if (!sent.ok) console.error('Telegram: ' + sent.description);
  } catch (err) {
    console.error('Telegram: не вдалося надіслати сповіщення'); // без тексту помилки: у ньому адреса з токеном
  }
  return reply(true);
}

// шле повідомлення в групу. Якщо Telegram перевів групу в супергрупу, ID міняється: запам'ятовуємо новий і шлемо ще раз
function sendTelegram(text) {
  var props = PropertiesService.getScriptProperties();
  var send = function (chat) {
    var res = UrlFetchApp.fetch('https://api.telegram.org/bot' + props.getProperty('TG_TOKEN') + '/sendMessage',
      { method: 'post', payload: { chat_id: chat, text: text }, muteHttpExceptions: true });
    return JSON.parse(res.getContentText());
  };
  var out = send(props.getProperty('TG_CHAT') || '');
  var moved = out.parameters && out.parameters.migrate_to_chat_id;
  if (moved) { props.setProperty('TG_CHAT', String(moved)); out = send(moved); }
  return out;
}

// Перевірка: вибрати функцію testTelegram → «Запустити». У журналі буде або «надіслано», або причина.
function testTelegram() {
  var out = sendTelegram('Перевірка: заявки з сайту приходитимуть сюди.');
  console.log(out.ok ? 'Надіслано. TG_CHAT = ' + PropertiesService.getScriptProperties().getProperty('TG_CHAT') : 'Не надіслано: ' + out.description);
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}

// Разова допомога: показує id чату. Спершу додати бота в групу і написати там /start,
// потім у редакторі вибрати функцію showChatId → Run і глянути Execution log.
function showChatId() {
  var token = PropertiesService.getScriptProperties().getProperty('TG_TOKEN');
  var res = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/getUpdates').getContentText());
  res.result.forEach(function (u) {
    var m = u.message || u.my_chat_member;
    if (m) console.log(m.chat.id + '  ' + (m.chat.title || m.chat.first_name));
  });
}
