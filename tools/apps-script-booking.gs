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

  var row = [cut(p.name), phone, cut(p.procedures), cut(p.visit)];
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (!sheet.getLastRow()) sheet.appendRow(['Коли', "Ім'я", 'Телефон', 'Процедури', 'Візит']);
    // апостроф: щоб «+380…» і текст на «=» не стали формулою
    sheet.appendRow([new Date()].concat(row.map(function (v) { return v ? "'" + v : ''; })));
  } finally {
    lock.releaseLock();
  }

  // заявка вже в таблиці: якщо Telegram не відповів, людині помилку не показуємо
  try {
    var props = PropertiesService.getScriptProperties();
    UrlFetchApp.fetch('https://api.telegram.org/bot' + props.getProperty('TG_TOKEN') + '/sendMessage', {
      method: 'post',
      payload: {
        chat_id: props.getProperty('TG_CHAT'),
        text: 'Нова заявка з сайту\n' + row.filter(String).join('\n')
      }
    });
  } catch (err) {
    console.error('Telegram: не вдалося надіслати сповіщення'); // без тексту помилки: у ньому адреса з токеном
  }
  return reply(true);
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
