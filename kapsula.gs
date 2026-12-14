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

// ДОСЯГНЕННЯ: пасхалки сайту (мають збігатися з dosyagnennia.js), аркуші для знахідок, відвідувачів і прогресу
var PASHALKY = ["dzen", "snizhnyi-vykhor", "do-dna", "myslyvets", "soniachnyi-udar", "zlovy-zirku", "kinoman", "znaiu-vsikh",
  "povir-u-sebe", "ne-terpytsia", "lyst-sobi", "holos-molodi", "konspekt", "taiemne-slovo", "konami", "pikselnyi-detektyv",
  "spidraner", "nichna-sova", "rannia-ptashka", "svii-u-doshku", "sviatkovyi-hist", "vsevydiuche-oko"];
var ARK_VIDVIDUVACHI = "Відвідувачі";
var ARK_ZNAKHIDKY = "Знахідки";
var ARK_PROGRES = "Прогрес досягнень";
var ARK_AKAUNTY = "Акаунти";
var ARK_OS_ZNAKHIDKY = "Особисті знахідки";
var AK_KOLONKY = ["id", "Логін", "Ім'я", "Сіль", "Хеш", "Створено", "Команда", "Особисті досягнення", "Останній вхід", "Токени", "Заблоковано"];

function tablytsia_() {
  return TABLYTSIA ? SpreadsheetApp.openById(TABLYTSIA) : SpreadsheetApp.getActiveSpreadsheet();
}

function ark_(nazva, kolonky) {
  var ss = tablytsia_();
  var sh = ss.getSheetByName(nazva);
  if (!sh) {
    sh = ss.insertSheet(nazva);
    sh.appendRow(kolonky);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, kolonky.length).setFontWeight("bold");
  }
  return sh;
}

function arkush_() {
  var ss = tablytsia_();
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
function doGet(e) {
  var a = e && e.parameter && e.parameter.a;
  if (a === "dos") return json_(dos_());
  if (a === "onlain") return json_(onlain_());
  if (a === "reityng") return json_(reityng_());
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
  if (d.a === "vizyt") return json_(vizyt_(d.prystrii));
  if (d.a === "znahidka") { var zr = znahidka_(d.prystrii, d.id); if (zr.ok && d.token) { var ua = poTokenu_(d.token); if (ua) osZnahidky_(ua.id, [d.id]); } return json_(zr); }
  if (d.a === "reiestratsiia") return json_(reiestratsiia_(d));
  if (d.a === "vhid") return json_(vhid_(d.login, d.parol2));
  if (d.a === "ya") return json_(ya_(d.token));
  if (d.a === "vyhid") return json_(vyhid_(d.token));
  if (d.a === "puls") return json_(puls_(d.token));
  if (d.a === "syncznahidky") { var us = poTokenu_(d.token); if (!us) return json_({ ok: false, message: "Увійдіть ще раз" }); osZnahidky_(us.id, d.ids || []); return json_(ya_(d.token)); }
  if (!PAROL || String(d.parol || "") !== PAROL) { Utilities.sleep(1000); return json_({ ok: false, message: PAROL ? "Неправильний пароль" : "Пароль адміна ще не задано в Apps Script" }); }
  if (d.a === "admin") {
    return json_({ ok: true, zakryttia: ZAKRYTTIA, vidkryttia: VIDKRYTTIA, lysty: riadky_().map(function (l) { delete l.row; return l; }) });
  }
  if (d.a === "status" && STATUSY.indexOf(d.status) >= 0) return json_(zminyty_(d.id, 8, d.status));
  if (d.a === "zbulosia" && ZBULOSIA.indexOf(d.zbulosia) >= 0) return json_(zminyty_(d.id, 9, d.zbulosia));
  if (d.a === "progres") return json_(progres_(d.id, d.znach, d.vidkryto));
  if (d.a === "akaunty") return json_(akauntyAdmin_());
  if (d.a === "zviazaty") return json_(zminytyAk_(d.acc, 7, String(d.komanda || "").slice(0, 60)));
  if (d.a === "osobyste") return json_(osobyste_(d.acc, d.id, d.znach));
  if (d.a === "novyiparol") return json_(novyiParol_(d.acc, d.novyi));
  if (d.a === "blok") return json_(zminytyAk_(d.acc, 11, d.blok ? "так" : ""));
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
    CacheService.getScriptCache().remove("dos");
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
    var avtor = d.token ? poTokenu_(d.token) : null;
    var ksh = arkush_();
    if (ksh.getRange(1, 11).getValue() !== "Акаунт") ksh.getRange(1, 11).setValue("Акаунт").setFontWeight("bold");
    ksh.appendRow([id, new Date(), typ, klitynka_(tekst, 1500), klitynka_(d.imia, 80), klitynka_(d.kontakt, 150), d.publichno === false ? "ні" : "так", "очікує", "", "", avtor ? avtor.id : ""]);
  } finally { lock.releaseLock(); }
  try { lystNaPoshtu_(id, typ, tekst, d.imia, d.kontakt, d.publichno !== false); } catch (x) {}
  return { ok: true, id: id };
}

// ---------- ДОСЯГНЕННЯ ----------
// Відвідувачів рахуємо за анонімною міткою пристрою (випадковий код у браузері), без IP і без особистих даних.
function prystriiOk_(p) { return /^[a-z0-9]{12,40}$/.test(String(p || "")); }

function ie_(sh, tekst) {
  return !!sh.getRange("A:A").createTextFinder(tekst).matchEntireCell(true).findNext();
}

function vizyt_(p) {
  if (!prystriiOk_(p)) return { ok: false, message: "Неправильна мітка" };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_VIDVIDUVACHI, ["Пристрій", "Перший візит"]);
    if (!ie_(sh, p)) { sh.appendRow([p, new Date()]); CacheService.getScriptCache().remove("dos"); }
  } finally { lock.releaseLock(); }
  return { ok: true };
}

function znahidka_(p, id) {
  if (!prystriiOk_(p) || PASHALKY.indexOf(id) < 0) return { ok: false, message: "Невідома пасхалка" };
  var cache = CacheService.getScriptCache();
  var k = "z_" + p, n = +(cache.get(k) || 0);
  if (n > 40) return { ok: false, message: "Забагато за годину" };
  cache.put(k, String(n + 1), 3600);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var vid = ark_(ARK_VIDVIDUVACHI, ["Пристрій", "Перший візит"]);
    if (!ie_(vid, p)) vid.appendRow([p, new Date()]);
    var sh = ark_(ARK_ZNAKHIDKY, ["Ключ", "Пасхалка", "Пристрій", "Коли"]);
    var kliuch = p + "|" + id;
    if (!ie_(sh, kliuch)) sh.appendRow([kliuch, id, p, new Date()]);
    cache.remove("dos");
    var vsi = sh.getRange(2, 2, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
    var skilky = vsi.filter(function (r) { return r[0] === id; }).length;
    return { ok: true, n: skilky, pershyi: skilky === 1 };
  } finally { lock.releaseLock(); }
}

function progres_(id, znach, vidkryto) {
  if (!/^[a-z0-9-]{2,40}$/.test(String(id || ""))) return { ok: false, message: "Неправильне досягнення" };
  znach = Math.max(0, Math.min(1e7, Math.round(+znach || 0)));
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_PROGRES, ["Досягнення", "Значення", "Відкрито", "Оновлено"]);
    var f = sh.getRange("A:A").createTextFinder(id).matchEntireCell(true).findNext();
    var row = f ? f.getRow() : sh.getLastRow() + 1;
    var bulo = f ? sh.getRange(row, 3).getValue() : "";
    sh.getRange(row, 1, 1, 4).setValues([[id, znach, vidkryto ? (bulo || new Date()) : "", new Date()]]);
    CacheService.getScriptCache().remove("dos");
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function dos_() {
  var cache = CacheService.getScriptCache();
  var c = cache.get("dos");
  if (c) return JSON.parse(c);
  var ss = tablytsia_();
  var vid = ss.getSheetByName(ARK_VIDVIDUVACHI), zn = ss.getSheetByName(ARK_ZNAKHIDKY), pr = ss.getSheetByName(ARK_PROGRES);
  var znakhidky = {};
  if (zn && zn.getLastRow() > 1) {
    zn.getRange(2, 2, zn.getLastRow() - 1, 3).getValues().forEach(function (r) {
      var id = r[0]; if (!id) return;
      var t = r[2] instanceof Date ? r[2].getTime() : 0;
      var z = znakhidky[id] || (znakhidky[id] = { n: 0, pershyi: t });
      z.n++; if (t && t < z.pershyi) z.pershyi = t;
    });
  }
  var progres = {};
  if (pr && pr.getLastRow() > 1) {
    pr.getRange(2, 1, pr.getLastRow() - 1, 3).getValues().forEach(function (r) {
      if (r[0]) progres[r[0]] = { znach: +r[1] || 0, vidkryto: r[2] instanceof Date ? r[2].getTime() : 0 };
    });
  }
  var lysty = riadky_().filter(function (l) { return l.status === "схвалено"; });
  var o = {
    ok: true, teper: Date.now(),
    vidviduvachiv: vid ? Math.max(vid.getLastRow() - 1, 0) : 0,
    znakhidky: znakhidky, progres: progres,
    kapsula: { schvaleno: lysty.length, zbulosia: lysty.filter(function (l) { return l.zbulosia === "так"; }).length }
  };
  cache.put("dos", JSON.stringify(o), 20);
  return o;
}

// ---------- АКАУНТИ ----------
// Зберігаємо лише логін, ім'я на сайті і хеш пароля (із сіллю). Пошти й телефона не просимо.
function hex_(bytes) { return bytes.map(function (b) { return ("0" + (b & 255).toString(16)).slice(-2); }).join(""); }
function sha_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function hashParol_(sil, parol) { var h = sil + "|" + parol; for (var i = 0; i < 300; i++) h = sha_(h + sil); return h; }
function akRow_(r, i) {
  var progres = {}; try { progres = JSON.parse(r[7] || "{}"); } catch (x) {}
  var tokeny = []; try { tokeny = JSON.parse(r[9] || "[]"); } catch (x) {}
  return { row: i + 2, id: String(r[0]), login: String(r[1]), imia: String(r[2]), sil: String(r[3]), hesh: String(r[4]),
    stvoreno: r[5] instanceof Date ? r[5].getTime() : 0, komanda: String(r[6] || ""), progres: progres,
    ostannii: r[8] instanceof Date ? r[8].getTime() : 0, tokeny: tokeny, blok: String(r[10]) === "так" };
}
function akaunty_() {
  var sh = ark_(ARK_AKAUNTY, AK_KOLONKY);
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, AK_KOLONKY.length).getValues().map(akRow_).filter(function (a) { return a.id; });
}
function poTokenu_(token) {
  token = String(token || "");
  if (token.length < 30) return null;
  var h = sha_(token);
  var sh = ark_(ARK_AKAUNTY, AK_KOLONKY);
  var f = sh.getRange("J:J").createTextFinder(h).findNext();
  if (!f) return null;
  var a = akRow_(sh.getRange(f.getRow(), 1, 1, AK_KOLONKY.length).getValues()[0], f.getRow() - 2);
  return a.blok || a.tokeny.indexOf(h) < 0 ? null : a;
}
function publichnyi_(a) {
  return { id: a.id, login: a.login, imia: a.imia, komanda: a.komanda, stvoreno: a.stvoreno, progres: a.progres };
}
function novyiToken_(a) {
  var t = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  var tokeny = [sha_(t)].concat(a.tokeny).slice(0, 6);
  var sh = ark_(ARK_AKAUNTY, AK_KOLONKY);
  sh.getRange(a.row, 9, 1, 2).setValues([[new Date(), JSON.stringify(tokeny)]]);
  return t;
}
function reiestratsiia_(d) {
  var login = String(d.login || "").trim().toLowerCase(), imia = String(d.imia || "").trim().replace(/\s+/g, " ");
  var parol = String(d.parol2 || "");
  if (!/^[a-z0-9_.]{3,20}$/.test(login)) return { ok: false, message: "Логін: 3–20 латинських літер, цифр, крапок чи «_»" };
  if (imia.length < 2 || imia.length > 30) return { ok: false, message: "Ім'я на сайті: від 2 до 30 символів" };
  if (parol.length < 6) return { ok: false, message: "Пароль має бути не коротшим за 6 символів" };
  var cache = CacheService.getScriptCache(), n = +(cache.get("reg") || 0);
  if (n > 30) return { ok: false, message: "Забагато реєстрацій, спробуйте за кілька хвилин" };
  cache.put("reg", String(n + 1), 600);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_AKAUNTY, AK_KOLONKY);
    if (sh.getLastRow() > 1 && sh.getRange(2, 2, sh.getLastRow() - 1, 1).createTextFinder(login).matchEntireCell(true).findNext()) return { ok: false, message: "Такий логін уже зайнятий" };
    var id = Utilities.getUuid().replace(/-/g, "").slice(0, 10), sil = Utilities.getUuid().replace(/-/g, "");
    sh.appendRow([id, login, klitynka_(imia, 30), sil, hashParol_(sil, parol), new Date(), "", "{}", "", "[]", ""]);
    var a = akRow_(sh.getRange(sh.getLastRow(), 1, 1, AK_KOLONKY.length).getValues()[0], sh.getLastRow() - 2);
    var t = novyiToken_(a);
    if (d.ids) osZnahidky_(id, d.ids);
    cache.remove("reityng");
    return { ok: true, token: t, ya: yaDani_(a) };
  } finally { lock.releaseLock(); }
}
function vhid_(login, parol) {
  login = String(login || "").trim().toLowerCase();
  var cache = CacheService.getScriptCache(), k = "l_" + login, n = +(cache.get(k) || 0);
  if (n >= 8) return { ok: false, message: "Забагато спроб. Зачекайте 10 хвилин" };
  var a = akaunty_().filter(function (x) { return x.login === login; })[0];
  if (!a || a.hesh !== hashParol_(a.sil, String(parol || ""))) { cache.put(k, String(n + 1), 600); Utilities.sleep(700); return { ok: false, message: "Неправильний логін або пароль" }; }
  if (a.blok) return { ok: false, message: "Акаунт заблоковано. Зверніться до команди простору" };
  cache.remove(k);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { return { ok: true, token: novyiToken_(a), ya: yaDani_(a) }; } finally { lock.releaseLock(); }
}
function yaDani_(a) {
  var o = publichnyi_(a);
  o.znahidky = osZnahidkyAk_(a.id);
  o.lyst = arkush_().getRange("K:K").createTextFinder(a.id).matchEntireCell(true).findAll().some(function (c) { return arkush_().getRange(c.getRow(), 8).getValue() === "схвалено"; });
  return o;
}
function ya_(token) {
  var a = poTokenu_(token);
  if (!a) return { ok: false, message: "Увійдіть ще раз" };
  return { ok: true, ya: yaDani_(a) };
}
function vyhid_(token) {
  var a = poTokenu_(token);
  if (!a) return { ok: true };
  var h = sha_(String(token));
  ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, 10).setValue(JSON.stringify(a.tokeny.filter(function (x) { return x !== h; })));
  CacheService.getScriptCache().remove("on_" + a.id);
  return { ok: true };
}
function puls_(token) {
  var a = poTokenu_(token);
  if (!a) return { ok: false, message: "Увійдіть ще раз" };
  var cache = CacheService.getScriptCache();
  cache.put("on_" + a.id, String(Date.now()), 150);
  if (!cache.get("seen_" + a.id)) { cache.put("seen_" + a.id, "1", 900); ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, 9).setValue(new Date()); }
  return { ok: true };
}
function osZnahidky_(acc, ids) {
  ids = (ids || []).filter(function (id) { return PASHALKY.indexOf(id) >= 0; }).slice(0, 30);
  if (!ids.length) return;
  var sh = ark_(ARK_OS_ZNAKHIDKY, ["Ключ", "Акаунт", "Пасхалка", "Коли"]);
  ids.forEach(function (id) {
    var k = acc + "|" + id;
    if (!ie_(sh, k)) sh.appendRow([k, acc, id, new Date()]);
  });
  CacheService.getScriptCache().remove("reityng");
}
function osZnahidkyAk_(acc) {
  var sh = ark_(ARK_OS_ZNAKHIDKY, ["Ключ", "Акаунт", "Пасхалка", "Коли"]);
  return sh.getRange("B:B").createTextFinder(acc).matchEntireCell(true).findAll().map(function (c) { return String(sh.getRange(c.getRow(), 3).getValue()); });
}
function onlainIds_(list) {
  var cache = CacheService.getScriptCache();
  var got = cache.getAll(list.map(function (a) { return "on_" + a.id; }));
  return list.filter(function (a) { return got["on_" + a.id]; }).map(function (a) { return a.id; });
}
function onlain_() {
  var cache = CacheService.getScriptCache();
  var linked = cache.get("linked");
  linked = linked ? JSON.parse(linked) : null;
  if (!linked) {
    linked = akaunty_().filter(function (a) { return a.komanda && !a.blok; }).map(function (a) { return { id: a.id, komanda: a.komanda }; });
    cache.put("linked", JSON.stringify(linked), 300);
  }
  var on = onlainIds_(linked);
  return { ok: true, onlain: linked.filter(function (a) { return on.indexOf(a.id) >= 0; }).map(function (a) { return a.komanda; }) };
}
function reityng_() {
  var cache = CacheService.getScriptCache();
  var c = cache.get("reityng"), lysty;
  var spysok;
  if (c) spysok = JSON.parse(c);
  else {
    var zn = {}, sh = ark_(ARK_OS_ZNAKHIDKY, ["Ключ", "Акаунт", "Пасхалка", "Коли"]);
    if (sh.getLastRow() > 1) sh.getRange(2, 2, sh.getLastRow() - 1, 2).getValues().forEach(function (r) { (zn[r[0]] = zn[r[0]] || []).push(String(r[1])); });
    var kap = arkush_(), shvaleni = {};
    if (kap.getLastRow() > 1 && kap.getLastColumn() >= 11) kap.getRange(2, 8, kap.getLastRow() - 1, 4).getValues().forEach(function (r) { if (r[0] === "схвалено" && r[3]) shvaleni[r[3]] = 1; });
    spysok = akaunty_().filter(function (a) { return !a.blok; }).map(function (a) {
      var o = publichnyi_(a); o.znahidky = zn[a.id] || []; o.lyst = !!shvaleni[a.id]; return o;
    });
    cache.put("reityng", JSON.stringify(spysok), 30);
  }
  var on = onlainIds_(spysok);
  spysok.forEach(function (a) { a.onlain = on.indexOf(a.id) >= 0; });
  return { ok: true, spysok: spysok };
}
// Адмін
function akauntyAdmin_() {
  var list = akaunty_();
  var on = onlainIds_(list);
  return { ok: true, spysok: list.map(function (a) {
    var o = publichnyi_(a); o.ostannii = a.ostannii; o.blok = a.blok; o.onlain = on.indexOf(a.id) >= 0; return o;
  }) };
}
function znaitAk_(acc) { return akaunty_().filter(function (a) { return a.id === String(acc); })[0]; }
function zminytyAk_(acc, col, value) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var a = znaitAk_(acc);
    if (!a) return { ok: false, message: "Акаунт не знайдено" };
    if (col === 7 && value) {
      // одна людина з команди — один акаунт
      akaunty_().forEach(function (b) { if (b.komanda === value && b.id !== a.id) ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(b.row, 7).setValue(""); });
    }
    ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, col).setValue(value);
    var cache = CacheService.getScriptCache(); cache.remove("linked"); cache.remove("reityng");
    return { ok: true };
  } finally { lock.releaseLock(); }
}
function osobyste_(acc, id, znach) {
  if (!/^[a-z0-9-]{2,40}$/.test(String(id || ""))) return { ok: false, message: "Неправильне досягнення" };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var a = znaitAk_(acc);
    if (!a) return { ok: false, message: "Акаунт не знайдено" };
    znach = Math.max(0, Math.min(100000, Math.round(+znach || 0)));
    if (znach) a.progres[id] = { z: znach, t: (a.progres[id] && a.progres[id].t) || Date.now() }; else delete a.progres[id];
    ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, 8).setValue(JSON.stringify(a.progres));
    CacheService.getScriptCache().remove("reityng");
    return { ok: true };
  } finally { lock.releaseLock(); }
}
function novyiParol_(acc, novyi) {
  novyi = String(novyi || "");
  if (novyi.length < 6) return { ok: false, message: "Пароль має бути не коротшим за 6 символів" };
  var a = znaitAk_(acc);
  if (!a) return { ok: false, message: "Акаунт не знайдено" };
  var sil = Utilities.getUuid().replace(/-/g, "");
  ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, 4, 1, 2).setValues([[sil, hashParol_(sil, novyi)]]);
  ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, 10).setValue("[]");
  return { ok: true };
}

// Лист-сповіщення адміну: текст листа, кнопки «Додати» і «Відхилити», посилання на адмінку й пароль
function lystNaPoshtu_(id, typ, tekst, imia, kontakt, publichno) {
  var vhid = ADMIN + "#parol=" + encodeURIComponent(PAROL);
  var dia = function (d) { return vhid + "&lyst=" + encodeURIComponent(id) + "&dia=" + d; };
  var esc = function (s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var kolir = { "Мрія": "#FFC93C", "План": "#8FE0C6", "Лист собі": "#FFB3C8", "Для простору": "#DAF767" }[typ] || "#FFC93C";
  var knopka = function (href, text, bg, fg) {
    return '<a href="' + href + '" style="display:inline-block;background:' + bg + ';color:' + fg + ';text-decoration:none;font-weight:bold;font-size:15px;padding:13px 22px;border-radius:99px;margin:6px 8px 0 0">' + text + '</a>';
  };
  var html =
    '<div style="background:#E9ECF8;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">' +
    '<div style="max-width:560px;margin:0 auto;background:#0D1446;border-radius:22px;padding:28px 26px;color:#ffffff">' +
    '<p style="margin:0 0 6px;color:#DAF767;font-weight:bold;letter-spacing:1px;font-size:12px;text-transform:uppercase">Капсула часу · новий лист</p>' +
    '<h2 style="margin:0 0 18px;font-size:22px;line-height:1.3;color:#ffffff">Чекає на вашу перевірку</h2>' +
    '<div style="background:#FFFCF3;color:#1B2559;border-radius:16px;padding:18px 20px">' +
    '<span style="display:inline-block;background:' + kolir + ';color:#1B2559;border-radius:99px;padding:3px 11px;font-size:12px;font-weight:bold">' + esc(typ) + '</span>' +
    '<p style="font-size:18px;line-height:1.45;margin:12px 0;color:#22307A;white-space:pre-line">' + esc(tekst) + '</p>' +
    '<p style="margin:0;color:#5A6290;font-size:13px">Підпис: <b style="color:#1B2559">' + esc(imia || "без підпису") + '</b>' +
    (kontakt ? ' · ' + esc(kontakt) : '') + (publichno ? '' : ' · <b>лише для автора</b>') + '</p></div>' +
    '<div style="margin-top:18px">' + knopka(dia("ok"), "✓ Додати в капсулу", "#DAF767", "#1B2559") + knopka(dia("no"), "✕ Відхилити", "#FF8870", "#1B2559") + '</div>' +
    '<p style="margin:22px 0 4px;font-size:13px;color:#C9CEF0">Усі листи: <a href="' + vhid + '" style="color:#DAF767">відкрити адмінку</a> (вхід без пароля)</p>' +
    '<p style="margin:0;font-size:13px;color:#C9CEF0">Пароль адміна: <b style="color:#ffffff">' + esc(PAROL) + '</b></p>' +
    '</div></div>';
  var tekstLysta = typ + ":\n\n" + tekst + "\n\nПідпис: " + (imia || "без підпису") +
    "\n\nДодати в капсулу: " + dia("ok") + "\nВідхилити: " + dia("no") +
    "\n\nАдмінка: " + vhid + "\nПароль адміна: " + PAROL;
  MailApp.sendEmail({ to: POSHTA || Session.getEffectiveUser().getEmail(), subject: "Капсула часу: новий лист чекає перевірки", body: tekstLysta, htmlBody: html, name: "Капсула часу" });
}

// Надсилає тестове сповіщення, щоб подивитися, як виглядає лист (у таблицю нічого не додає)
function testoveSpovishchennia() {
  lystNaPoshtu_("test-lyst", "Мрія", "Це тестове сповіщення: так виглядатиме лист, коли хтось напише в капсулу.", "Капсула", "", true);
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
