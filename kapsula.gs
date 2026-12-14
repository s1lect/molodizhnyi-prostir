/*
  КАПСУЛА ЧАСУ: сервер у Google Таблиці.

  Як підключити (один раз, близько 5 хвилин):
  1. Створіть нову Google Таблицю (на пошті простору) і назвіть її «Капсула часу».
  2. Розширення → Apps Script. Видаліть усе з файлу Code.gs і вставте цей код.
  3. Нижче впишіть свій пароль адміна в PAROL (його ніде на сайті не видно).
  4. Натисніть «Розгорнути» → «Нове розгортання» → тип «Вебзастосунок».
     Виконувати як: «Я». Хто має доступ: «Усі». Натисніть «Розгорнути» і дозвольте доступ.
  5. Скопіюйте адресу вебзастосунку (закінчується на /exec) і вставте її в dani.js → kapsula → adresa.
  Тестові листи: у редакторі оберіть функцію dodatyTestovi і натисніть «Виконати».

  Після будь-якої зміни коду: «Розгорнути» → «Керувати розгортаннями» → олівець → Версія: «Нова версія» → «Розгорнути».
*/

var PAROL = "";                                   // пароль адміна, наприклад "zirka-2027-kapsula"
var TABLYTSIA = "";                               // id таблиці, якщо скрипт створено окремо від неї (з адреси .../spreadsheets/d/ЦЕ/edit)
var ZAKRYTTIA = "2026-12-31T23:59:00+02:00";      // коли капсулу запечатують (має збігатися з dani.js)
var VIDKRYTTIA = "2027-12-31T23:59:00+02:00";     // коли відкривають
var POSHTA = "";                                  // куди слати сповіщення про нові листи; "" = власнику таблиці
var ADMIN = "https://molodprostir.com.ua/kapsula-admin.html";

var ARKUSH = "Капсула";
var KOLONKY = ["id", "Надіслано", "Що", "Лист", "Підпис", "Контакт", "Показувати на сайті", "Статус", "Збулося", "Рішення"];
var TYPY = ["Мрія", "План", "Лист собі", "Для простору"];
var STATUSY = ["очікує", "схвалено", "відхилено"];
var ZBULOSIA = ["", "так", "частково", "ні"];

function arkush_() {
  var ss = TABLYTSIA ? SpreadsheetApp.openById(TABLYTSIA) : SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(ARKUSH);
  if (!sh) {
    sh = ss.insertSheet(ARKUSH);
    sh.appendRow(KOLONKY);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, KOLONKY.length).setFontWeight("bold");
    sh.setColumnWidth(4, 420);
  }
  return sh;
}

function riadky_() {
  var v = arkush_().getDataRange().getValues();
  v.shift();
  return v.map(function (r, i) {
    var t = r[1] instanceof Date ? r[1].getTime() : new Date(r[1]).getTime();
    return {
      row: i + 2, id: String(r[0]), koly: t || 0, typ: String(r[2]), tekst: String(r[3]), vid: String(r[4]),
      kontakt: String(r[5]), publichno: String(r[6]) !== "ні", status: String(r[7] || "очікує"), zbulosia: String(r[8] || "")
    };
  }).filter(function (l) { return l.id; });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Безпечний текст для клітинки: не дає перетворити лист на формулу
function klitynka_(s, max) {
  s = String(s || "").trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

// Публічний стан: скільки листів і якого типу. Тексти видно тільки після відкриття.
function doGet() {
  var vidkryto = Date.now() >= new Date(VIDKRYTTIA).getTime();
  var all = riadky_();
  return json_({
    ok: true, zakryttia: ZAKRYTTIA, vidkryttia: VIDKRYTTIA, teper: Date.now(),
    lysty: all.filter(function (l) { return l.status === "схвалено"; }).map(function (l) {
      var o = { id: l.id, typ: l.typ, koly: l.koly };
      if (vidkryto) { o.publichno = l.publichno; if (l.publichno) { o.tekst = l.tekst; o.vid = l.vid; o.zbulosia = l.zbulosia; } }
      return o;
    }),
    ochikuiut: all.filter(function (l) { return l.status === "очікує"; }).map(function (l) { return { id: l.id, typ: l.typ, koly: l.koly }; })
  });
}

function doPost(e) {
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, message: "Неправильний запит" }); }
  if (d.a === "lyst") return json_(novyi_(d));
  if (!PAROL || String(d.parol || "") !== PAROL) { Utilities.sleep(1000); return json_({ ok: false, message: PAROL ? "Неправильний пароль" : "Пароль адміна ще не задано в Apps Script" }); }
  if (d.a === "admin") {
    return json_({ ok: true, zakryttia: ZAKRYTTIA, vidkryttia: VIDKRYTTIA, lysty: riadky_().map(function (l) { delete l.row; return l; }) });
  }
  if (d.a === "status" && STATUSY.indexOf(d.status) >= 0) return json_(zminyty_(d.id, 8, d.status));
  if (d.a === "zbulosia" && ZBULOSIA.indexOf(d.zbulosia) >= 0) return json_(zminyty_(d.id, 9, d.zbulosia));
  return json_({ ok: false, message: "Невідома дія" });
}

function zminyty_(id, col, value) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var l = riadky_().filter(function (x) { return x.id === String(id); })[0];
    if (!l) return { ok: false, message: "Лист не знайдено" };
    var sh = arkush_();
    sh.getRange(l.row, col).setValue(value);
    sh.getRange(l.row, 10).setValue(new Date());
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function novyi_(d) {
  if (d._honey) return { ok: true, id: "x" };
  if (Date.now() >= new Date(ZAKRYTTIA).getTime()) return { ok: false, message: "Капсулу вже запечатано" };
  var tekst = String(d.tekst || "").trim();
  if (tekst.length < 5) return { ok: false, message: "Лист закороткий" };
  // не більше 40 листів за хвилину на всіх, щоб ніхто не засипав капсулу
  var cache = CacheService.getScriptCache();
  var n = +(cache.get("hvylyna") || 0);
  if (n > 40) return { ok: false, message: "Забагато листів за хвилину, спробуйте трохи згодом" };
  cache.put("hvylyna", String(n + 1), 60);
  var typ = TYPY.indexOf(d.typ) >= 0 ? d.typ : "Мрія";
  var id = Utilities.getUuid().replace(/-/g, "").slice(0, 10);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    arkush_().appendRow([id, new Date(), typ, klitynka_(tekst, 1500), klitynka_(d.imia, 80), klitynka_(d.kontakt, 150), d.publichno === false ? "ні" : "так", "очікує", "", ""]);
  } finally { lock.releaseLock(); }
  try {
    MailApp.sendEmail(POSHTA || Session.getEffectiveUser().getEmail(), "Капсула часу: новий лист чекає перевірки",
      typ + ":\n\n" + tekst + "\n\nПідпис: " + (d.imia || "без підпису") + "\n\nСхвалити або відхилити: " + ADMIN);
  } catch (x) {}
  return { ok: true, id: id };
}

// Додає тестові листи зі статусом «очікує», щоб спробувати перевірку
function dodatyTestovi() {
  var sh = arkush_();
  TESTOVI.forEach(function (t, i) {
    sh.appendRow(["test" + (i + 1), new Date(), t.typ, t.tekst, t.vid, t.kontakt || "", t.publichno === false ? "ні" : "так", "очікує", "", ""]);
  });
}

var TESTOVI = [
  { typ: "Мрія", tekst: "Хочу, щоб у просторі з'явилася справжня студія подкастів і ми записали хоча б 10 випусків про цікавих людей нашого села.", vid: "Софія" },
  { typ: "План", tekst: "Організувати благодійний ярмарок до Великодня: випічка, вироби своїми руками, а всі гроші на ЗСУ.", vid: "Андрій" },
  { typ: "Лист собі", tekst: "Привіт, я через рік! Сподіваюся, ти таки склав НМТ і не закинув англійську. Я в тебе вірю.", vid: "" },
  { typ: "Для простору", tekst: "Поставте нормальний чайник і пуфики, бо після уроків сидіти на стільцях сумно 😅", vid: "Макс" },
  { typ: "Мрія", tekst: "Поїхати всією командою простору влітку в Карпати.", vid: "Ірина" },
  { typ: "План", tekst: "Навчитися монтувати відео і зняти ролик про наш ліцей.", vid: "Дмитро", kontakt: "dmytro@example.com", publichno: false },
  { typ: "Мрія", tekst: "аааааааааа ааа", vid: "" },
  { typ: "Лист собі", tekst: "Хто це читає, той лох 🤡", vid: "Тест" }
];
