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
    var sent = sendTelegram(message(row));
    if (!sent.ok) console.error('Telegram: ' + sent.description);
  } catch (err) {
    console.error('Telegram: не вдалося надіслати сповіщення'); // без тексту помилки: у ньому адреса з токеном
  }
  return reply(true);
}

// повідомлення адміністраторам: хто, телефон, кожна процедура окремо зі своїм виконавцем і акцією
var DOCTORS = /Заєнц|Тарабан/;
function message(row) {
  var esc = function (v) { return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var name = row[0], phone = row[1], who = row[3].split('\n'), sales = row[4].split('\n'), visit = row[5], gift = row[6];
  var out = ['🔔 <b>Нова заявка з сайту</b>', '', '👤 ' + esc(name || 'Без імені'), '📞 ' + esc(phone)];
  row[2].split('\n').filter(String).forEach(function (proc, i) {
    out.push('', '▪️ <b>' + esc(proc) + '</b>');
    if (who[i] && who[i] !== '—') out.push((DOCTORS.test(who[i]) ? 'Лікар: ' : 'Спеціаліст: ') + esc(who[i]));
    sales.forEach(function (s) { if (s.indexOf(proc + ': ') === 0) out.push('🔥 Акція: ' + esc(s.slice(proc.length + 2))); });
  });
  if (visit) out.push('', '🗓 ' + esc(visit));
  if (gift) out.push('', '🎁 <b>Подарунковий сертифікат</b>', esc(gift));
  return out.join('\n');
}

// шле повідомлення в групу. Якщо Telegram перевів групу в супергрупу, ID міняється: запам'ятовуємо новий і шлемо ще раз
function sendTelegram(text) {
  var props = PropertiesService.getScriptProperties();
  var send = function (chat) {
    var res = UrlFetchApp.fetch('https://api.telegram.org/bot' + props.getProperty('TG_TOKEN') + '/sendMessage',
      { method: 'post', payload: { chat_id: chat, text: text, parse_mode: 'HTML' }, muteHttpExceptions: true });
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
