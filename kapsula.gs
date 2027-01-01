/*
  КАПСУЛА ЧАСУ: сервер у Google Таблиці.

  Як підключити (один раз, близько 5 хвилин):
  1. Створіть нову Google Таблицю (на пошті простору) і назвіть її «Капсула часу».
  2. Розширення → Apps Script. Видаліть усе з файлу Code.gs і вставте цей код.
  3. Пароль адміна НЕ пишіть у код. Ліворуч шестірня «Налаштування проєкту» → «Властивості скрипта» → додайте рядки:
       PAROL          пароль адміна, від 12 символів
       ADMIN_POSHTY   пошти, яким можна заходити в адмінку через Google, через кому
       TABLYTSIA      id таблиці, лише якщо скрипт створено окремо від неї
  4. Натисніть «Розгорнути» → «Нове розгортання» → тип «Вебзастосунок».
     Виконувати як: «Я». Хто має доступ: «Усі». Натисніть «Розгорнути» і дозвольте доступ.
  5. Скопіюйте адресу вебзастосунку (закінчується на /exec) і вставте її в dani.js → kapsula → adresa.
  Тестові листи: у редакторі оберіть функцію dodatyTestovi і натисніть «Виконати».

  Після будь-якої зміни коду: «Розгорнути» → «Керувати розгортаннями» → олівець → Версія: «Нова версія» → «Розгорнути».
*/

var PAROL = "";                                   // лишайте порожнім: пароль живе у «Властивостях скрипта» (рядок PAROL)
var TABLYTSIA = "";
var TABLYTSIA_TEST = "1JGdLBIYN18TkJHpH6J2XvkF0yrlkCVfOWVS4SzXsoaU";                          // таблиця для тестової копії сайту (запити з env: "test")
var ADMIN_TEST = "https://s1lect.github.io/molodprostir-test/kapsula-admin.html";
var ENV = "live";                               // id таблиці, якщо скрипт створено окремо від неї (з адреси .../spreadsheets/d/ЦЕ/edit)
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
  "spidraner", "nichna-sova", "rannia-ptashka", "svii-u-doshku", "sviatkovyi-hist", "vsevydiuche-oko",
  "vdiachne-sertse", "shchedre-sertse", "idu-na-podiiu", "na-doshtsi", "khto-ia", "knyholiub", "novyi-obraz", "desiat-dniv", "tyzhden-pospil",
  "meloman", "khameleon", "mandrivnyk", "hortach", "foto-pasport", "viialo", "u-maibutnie", "dvanadtsiat", "kamiana-vytrymka", "shchedryk"];
var ARK_VIDVIDUVACHI = "Відвідувачі";
var ARK_ZNAKHIDKY = "Знахідки";
var ARK_PROGRES = "Прогрес досягнень";
var ARK_AKAUNTY = "Акаунти";
var ARK_OS_ZNAKHIDKY = "Особисті знахідки";
var AK_KOLONKY = ["id", "Логін", "Ім'я", "Сіль", "Хеш", "Створено", "Команда", "Особисті досягнення", "Останній вхід", "Токени", "Заблоковано", "Аватар", "Google"];
// Вхід через Google: Client ID з Google Cloud (він публічний, не секрет). Пошту не зберігаємо, лише хеш внутрішнього номера Google.
var GOOGLE_CLIENT_ID = "1005480101298-kle5qqq9j5ptoh6lu6aa0blcnckmhdf9.apps.googleusercontent.com";
// Адміни, які можуть входити в адмінку через Google (пошта лише порівнюється, ніде не зберігається)
// Список береться з властивості ADMIN_POSHTY; цей запасний діє, поки її не задано
var ADMIN_POSHTY = ["povirusebe.space@gmail.com"];
var ARK_PODII = "Події";
var ARK_ZAPYSY = "Записи на події";
var ARK_DOPYSY = "Дописи";
var ARK_SERDECHKA = "Сердечка";
var ARK_BAZHANNIA = "Бажання";
var ARK_DOPOMOHA = "Пропозиції допомоги";
var ARK_TEST = "Тест «Хто ти»";
var ARK_ZAPROSHENNIA = "Запрошення";
var TEST_TYPY = ["iskra", "dusha", "tvorets", "mozok", "opora", "doslidnyk", "kapitan", "holos", "myrotvorets", "tekhnomah", "enerhiia", "mriinyk"];

// ---------- ЗАХИСТ ----------
var SESIIA_DNIV = 7;        // скільки днів діє вхід в адмінку
var TOKEN_DNIV = 90;        // скільки днів без відвідин діє вхід учасника
var SPROB_ADMINA = 10;      // неправильних паролів адміна за 15 хвилин на всіх
var RAUNDIV = 500;          // кроків хешування пароля учасника
var ARK_ZHURNAL = "Журнал адміна";
function vlast_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ""; }
function parolAdmina_() { return vlast_("PAROL") || PAROL; }
function adminPoshty_() {
  var v = vlast_("ADMIN_POSHTY");
  return (v ? v.split(/[\s,;]+/) : ADMIN_POSHTY).map(function (x) { return String(x).trim().toLowerCase(); }).filter(String);
}
function vypadkovo_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ""); }
// Секретні ключі створюються самі під час першого запуску й живуть лише у властивостях скрипта.
// SEKRET підписує входи адмінів. PEREC домішується до паролів: без нього хеші з таблиці нічого не дають.
// PEREC не видаляйте: паролі учасників перестануть підходити.
function kliuch_(nazva) {
  var v = vlast_(nazva);
  if (v) return v;
  var lock = LockService.getUserLock();
  lock.waitLock(10000);
  try {
    v = vlast_(nazva);
    if (!v) { v = vypadkovo_(); PropertiesService.getScriptProperties().setProperty(nazva, v); }
    return v;
  } finally { lock.releaseLock(); }
}
// Запустіть у редакторі, якщо хтось чужий міг потрапити в адмінку: усі входи адмінів одразу перестануть діяти
function vykynutyVsikhAdminiv() { PropertiesService.getScriptProperties().setProperty("SEKRET", vypadkovo_()); }
// Порівняння за сталий час
function rivni_(a, b) {
  a = sha_(String(a)); b = sha_(String(b));
  var x = 0; for (var i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
function maie_(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
// Сповіщення на пошту: не більше 30 за годину, і завжди лишаємо запас листів для нагадувань про події
function mozhnaLyst_() {
  try { return MailApp.getRemainingDailyQuota() > 25 && !zabahato_("lysty_h", 30, 3600); } catch (x) { return false; }
}
// Хто, коли й що змінив в адмінці
var DII_BEZ_ZHURNALU = ["admin", "zvernennia", "partneryAdmin", "dopysyAdmin", "podiiAdmin", "stattiAdmin", "bazhanniaAdmin", "akaunty"];
function zhurnal_(hto, dia, shcho) {
  try {
    var sh = ark_(ARK_ZHURNAL, ["Коли", "Хто", "Дія", "Що"]);
    sh.appendRow([new Date(), klitynka_(hto, 120), klitynka_(dia, 40), klitynka_(shcho, 120)]);
    if (sh.getLastRow() > 3000) sh.deleteRows(2, 1000);
  } catch (x) {}
}

function tablytsia_() {
  var id = ENV === "test" ? TABLYTSIA_TEST : (TABLYTSIA || vlast_("TABLYTSIA"));
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}
// Кеш з окремим простором імен для живого сайту й тестової копії
function C_() {
  var c = CacheService.getScriptCache(), p = ENV + ":";
  return {
    get: function (k) { return c.get(p + k); },
    put: function (k, v, t) { c.put(p + k, v, t); },
    remove: function (k) { c.remove(p + k); },
    getAll: function (ks) { var r = c.getAll(ks.map(function (k) { return p + k; })), o = {}; ks.forEach(function (k) { if (r[p + k] != null) o[k] = r[p + k]; }); return o; }
  };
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
  // номер телефону з нулем попереду теж лишаємо текстом, інакше таблиця відкине нуль
  return /^([=+\-@]|0\d)/.test(s) ? "'" + s : s;
}

// Публічний стан: скільки листів і якого типу. Тексти видно тільки після відкриття.
function doGet(e) {
  try { return chytaty_(e); } catch (x) { console.error(x); return json_({ ok: false, message: "Сервер зайнятий, спробуйте ще раз" }); }
}
function chytaty_(e) {
  ENV = e && e.parameter && e.parameter.env === "test" ? "test" : "live";
  var a = e && e.parameter && e.parameter.a;
  if (a === "foto") return json_(foto_(e.parameter.id));
  if (a === "pasport") return json_(pasport_(e.parameter.u));
  if (a === "vidhuky") return json_(vidhuky_());
  if (a === "nalasht") return json_(nalasht_());
  if (a === "partnery") return json_(partnery_());
  if (a === "podii") return json_(podii_());
  if (a === "dopysy") return json_(dopysy_(e.parameter.typ));
  if (a === "bazhannia") return json_(bazhannia_());
  if (a === "test") return json_(testStat_(e.parameter.r));
  if (a === "statti") return json_(statti_());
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
  try { return pysaty_(e); } catch (x) { console.error(x); return json_({ ok: false, message: "Сервер зайнятий, спробуйте ще раз" }); }
}
function pysaty_(e) {
  var d = null, tilo = String((e && e.postData && e.postData.contents) || "");
  if (tilo.length > 500000) return json_({ ok: false, message: "Запит завеликий" });
  try { d = JSON.parse(tilo); } catch (x) {}
  if (!d || typeof d !== "object" || Array.isArray(d)) return json_({ ok: false, message: "Неправильний запит" });
  ENV = d.env === "test" ? "test" : "live";
  if (d.a === "vidhuk") return json_(novyiVidhuk_(d));
  if (d.a === "anketa") return json_(novaAnketa_(d));
  if (d.a === "pryidu") return json_(pryidu_(d));
  if (d.a === "dopys") return json_(novyiDopys_(d));
  if (d.a === "serdechko") return json_(serdechko_(d.prystrii, d.id));
  if (d.a === "dopomoha") return json_(dopomoha_(d));
  if (d.a === "avatar") return json_(avatar_(d.token, d.avatar));
  if (d.a === "google") return json_(google_(d));
  if (d.a === "adminGoogle") return json_(adminGoogle_(d.idToken));
  if (d.a === "adminVhid") return json_(adminVhid_(d.parol));
  if (d.a === "imia") return json_(zminytyImia_(d.token, d.imia));
  if (d.a === "test") return json_(testRezultat_(d));
  if (d.a === "zaproshennia") return json_(zaproshennia_(d));
  if (d.a === "lyst") return json_(novyi_(d));
  if (d.a === "vizyt") return json_(vizyt_(d.prystrii));
  if (d.a === "znahidka") { var zr = znahidka_(d.prystrii, d.id); if (zr.ok && d.token) { var ua = poTokenu_(d.token); if (ua) osZnahidky_(ua.id, [d.id]); } return json_(zr); }
  if (d.a === "reiestratsiia") return json_(reiestratsiia_(d));
  if (d.a === "vhid") return json_(vhid_(d.login, d.parol2));
  if (d.a === "ya") return json_(ya_(d.token));
  if (d.a === "vyhid") return json_(vyhid_(d.token));
  if (d.a === "puls") return json_(puls_(d.token));
  if (d.a === "syncznahidky") { var us = poTokenu_(d.token); if (!us) return json_({ ok: false, message: "Увійдіть ще раз" }); osZnahidky_(us.id, d.ids || []); return json_(ya_(d.token)); }
  // Далі лише для адмінів. Приймаємо тільки підписаний вхід; сам пароль підходить лише до дії adminVhid.
  var hto = adminOk_(d.parol);
  if (!hto) return json_({ ok: false, message: "Вхід застарів, увійдіть ще раз" });
  if (DII_BEZ_ZHURNALU.indexOf(d.a) < 0) zhurnal_(hto, d.a, [d.id, d.acc, d.status, d.kliuch, d.znach].filter(function (x) { return x != null && x !== ""; }).join(" "));
  if (d.a === "admin") {
    return json_({ ok: true, zakryttia: ZAKRYTTIA, vidkryttia: VIDKRYTTIA, lysty: riadky_().map(function (l) { delete l.row; return l; }) });
  }
  if (d.a === "status" && STATUSY.indexOf(d.status) >= 0) return json_(zminyty_(d.id, 8, d.status));
  if (d.a === "zbulosia" && ZBULOSIA.indexOf(d.zbulosia) >= 0) return json_(zminyty_(d.id, 9, d.zbulosia));
  if (d.a === "progres") return json_(progres_(d.id, d.znach, d.vidkryto, d.ruchne));
  if (d.a === "zvernennia") return json_({ ok: true, vidhuky: vidhukyAll_(), propozytsii: anketyAll_() });
  if (d.a === "vidhukStatus") return json_(zvStatus_(ARK_VIDHUKY, 3, VIDH_STATUSY, d.id, d.status));
  if (d.a === "anketaStatus") return json_(zvStatus_(ARK_PROPOZYTSII, 3, ANK_STATUSY, d.id, d.status));
  if (d.a === "vidhukVydalyty") { var vv = vydalytyRiadok_(ARK_VIDHUKY, d.id); C_().remove("vidhuky"); return json_(vv); }
  if (d.a === "anketaVydalyty") return json_(vydalytyRiadok_(ARK_PROPOZYTSII, d.id));
  if (d.a === "foto") return json_(zberehtyFoto_(d.dani));
  if (d.a === "nalasht") return json_(zberehtyNalasht_(d.kliuch, d.znach));
  if (d.a === "partneryAdmin") return json_({ ok: true, partnery: partneryAll_() });
  if (d.a === "partner") return json_(zberehtyPartnera_(d.partner));
  if (d.a === "partnerVydalyty") { var pv = vydalytyRiadok_(ARK_PARTNERY, d.id); C_().remove("partnery"); return json_(pv); }
  if (d.a === "podiia") return json_(zberehtyPodiiu_(d.podiia));
  if (d.a === "halereia") return json_(zberehtyHalereiu_(d));
  if (d.a === "nahadaty") return json_(nahadaty_());
  if (d.a === "podiiaVydalyty") return json_(vydalytyPodiiu_(d.id));
  if (d.a === "dopysyAdmin") return json_(dopysyAdmin_());
  if (d.a === "dopysStatus") return json_(dopysStatus_(d.id, d.status));
  if (d.a === "dopysRedahuvaty") return json_(dopysRedahuvaty_(d));
  if (d.a === "dopysVydalyty") { var dv = vydalytyRiadok_(ARK_DOPYSY, d.id); C_().remove("dop_podyaka"); C_().remove("dop_ogoloshennia"); return json_(dv); }
  if (d.a === "bazhannia") return json_(zberehtyBazhannia_(d.bazhannia));
  if (d.a === "bazhanniaVydalyty") return json_(vydalytyRiadok_(ARK_BAZHANNIA, d.id));
  if (d.a === "podiiAdmin") return json_(podiiAdmin_());
  if (d.a === "stattiAdmin") return json_({ ok: true, statti: stattiAll_() });
  if (d.a === "stattia") return json_(zberehtyStattiu_(d.stattia));
  if (d.a === "stattiaVydalyty") { var rr = vydalytyRiadok_(ARK_STATTI, d.id); C_().remove("statti"); return json_(rr); }
  if (d.a === "bazhanniaAdmin") return json_(bazhanniaAdmin_());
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
    C_().remove("dos");
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function novyi_(d) {
  if (d._honey) return { ok: true, id: "x" };
  if (Date.now() >= new Date(ZAKRYTTIA).getTime()) return { ok: false, message: "Капсулу вже запечатано" };
  var tekst = String(d.tekst || "").trim();
  if (tekst.length < 5) return { ok: false, message: "Лист закороткий" };
  // не більше 40 листів за хвилину на всіх, щоб ніхто не засипав капсулу
  var cache = C_();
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
  if (mozhnaLyst_()) try { lystNaPoshtu_(id, typ, tekst, d.imia, d.kontakt, d.publichno !== false); } catch (x) {}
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
  if (zabahato_("viz_h", 60)) return { ok: true };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_VIDVIDUVACHI, ["Пристрій", "Перший візит"]);
    if (!ie_(sh, p)) { sh.appendRow([p, new Date()]); C_().remove("dos"); }
  } finally { lock.releaseLock(); }
  return { ok: true };
}

function znahidka_(p, id) {
  if (!prystriiOk_(p) || PASHALKY.indexOf(id) < 0) return { ok: false, message: "Невідома пасхалка" };
  var cache = C_();
  var k = "z_" + p, n = +(cache.get(k) || 0);
  if (n > 40 || zabahato_("znah_h", 120)) return { ok: false, message: "Забагато знахідок одразу, спробуйте за хвилину" };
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

function progres_(id, znach, vidkryto, ruchne) {
  if (!/^[a-z0-9-]{2,40}$/.test(String(id || ""))) return { ok: false, message: "Неправильне досягнення" };
  znach = Math.max(0, Math.min(1e7, Math.round(+znach || 0)));
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_PROGRES, ["Досягнення", "Значення", "Відкрито", "Оновлено", "Вручну"]);
    if (sh.getRange(1, 5).getValue() !== "Вручну") sh.getRange(1, 5).setValue("Вручну").setFontWeight("bold");
    var f = sh.getRange("A:A").createTextFinder(id).matchEntireCell(true).findNext();
    var row = f ? f.getRow() : sh.getLastRow() + 1;
    var bulo = f ? sh.getRange(row, 3).getValue() : "";
    sh.getRange(row, 1, 1, 5).setValues([[id, znach, vidkryto ? (bulo || new Date()) : "", new Date(), ruchne ? "так" : ""]]);
    C_().remove("dos");
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function dos_() {
  var cache = C_();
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
    pr.getRange(2, 1, pr.getLastRow() - 1, Math.max(3, Math.min(5, pr.getLastColumn()))).getValues().forEach(function (r) {
      if (r[0]) progres[r[0]] = { znach: +r[1] || 0, vidkryto: r[2] instanceof Date ? r[2].getTime() : 0, ruchne: r[4] === "так" };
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
function hashParol_(sil, parol) { var h = sil + "|" + parol; for (var i = 0; i < 40; i++) h = sha_(h + sil); return h; }
// Новий хеш: HMAC-SHA256 із секретним ключем, якого немає в таблиці, багато кроків
function hashParol2_(sil, parol) {
  var U = Utilities, k = kliuch_("PEREC") + "|" + sil, h = k + "|" + parol;
  for (var i = 0; i < RAUNDIV; i++) h = hex_(U.computeHmacSha256Signature(h + "|" + parol, k, U.Charset.UTF_8));
  return "v2:" + h;
}
function parolOk_(a, parol) { return rivni_(a.hesh, a.hesh.indexOf("v2:") === 0 ? hashParol2_(a.sil, parol) : hashParol_(a.sil, parol)); }
function akRow_(r, i) {
  var progres = {}; try { progres = JSON.parse(r[7] || "{}"); } catch (x) {}
  var tokeny = []; try { tokeny = JSON.parse(r[9] || "[]"); } catch (x) {}
  return { row: i + 2, id: String(r[0]), login: String(r[1]), imia: String(r[2]), sil: String(r[3]), hesh: String(r[4]),
    stvoreno: r[5] instanceof Date ? r[5].getTime() : 0, komanda: String(r[6] || ""), progres: progres,
    ostannii: r[8] instanceof Date ? r[8].getTime() : 0, tokeny: tokeny, blok: String(r[10]) === "так", avatar: avatarParse_(r[11]), google: String(r[12] || "") };
}
function akaunty_() {
  var sh = ark_(ARK_AKAUNTY, AK_KOLONKY);
  if (sh.getLastRow() < 2) return [];
  var w = Math.min(AK_KOLONKY.length, Math.max(sh.getLastColumn(), 11));
  return sh.getRange(2, 1, sh.getLastRow() - 1, w).getValues().map(function (r, i) { while (r.length < AK_KOLONKY.length) r.push(""); return akRow_(r, i); }).filter(function (a) { return a.id; });
}
function poTokenu_(token) {
  token = String(token || "");
  if (token.length < 30) return null;
  var h = sha_(token);
  var sh = ark_(ARK_AKAUNTY, AK_KOLONKY);
  var f = sh.getRange("J:J").createTextFinder(h).findNext();
  if (!f) return null;
  var r0 = sh.getRange(f.getRow(), 1, 1, Math.min(AK_KOLONKY.length, Math.max(sh.getLastColumn(), 11))).getValues()[0]; while (r0.length < AK_KOLONKY.length) r0.push("");
  var a = akRow_(r0, f.getRow() - 2);
  if (a.ostannii && Date.now() - a.ostannii > TOKEN_DNIV * 864e5) return null;
  return a.blok || a.tokeny.indexOf(h) < 0 ? null : a;
}
function avatarParse_(v) { try { var o = JSON.parse(v || "null"); return o && typeof o === "object" ? o : null; } catch (x) { return null; } }
// Логін бачать лише сам учасник і адмін: у рейтингу й паспорті його немає, щоб ніхто не підбирав паролі
function publichnyi_(a, svii) {
  var o = { id: a.id, imia: a.imia, komanda: a.komanda, stvoreno: a.stvoreno, progres: a.progres, avatar: a.avatar };
  if (svii) { o.login = a.login; o.google = !!a.google; }
  return o;
}
// Паспорт за посиланням: id учасника або логін зі старих QR-кодів
function pasport_(u) {
  u = String(u || "").trim().toLowerCase();
  if (!/^[a-z0-9_.]{3,20}$/.test(u) || zabahato_("pasp_h", 60)) return { ok: false };
  var a = akaunty_().filter(function (x) { return !x.blok && (x.id === u || x.login === u); })[0];
  if (!a) return { ok: false };
  var o = yaDani_(a); delete o.login; delete o.google;
  return { ok: true, uchasnyk: o };
}
function avatar_(token, av) {
  var a = poTokenu_(token);
  if (!a) return { ok: false, message: "Увійдіть ще раз" };
  av = av || {};
  var clean = { z: String(av.z || "").slice(0, 24), t: Math.max(0, Math.min(20, +av.t || 0)), f: Math.max(0, Math.min(5, +av.f || 0)), e: String(av.e || "").slice(0, 8) };
  ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, 12).setValue(JSON.stringify(clean));
  C_().remove("reityng");
  a.avatar = clean;
  return { ok: true, ya: yaDani_(a) };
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
  if (parol.length < 8 || parol.length > 200) return { ok: false, message: "Пароль: щонайменше 8 символів" };
  if (parol.toLowerCase().indexOf(login) >= 0 || /^(.)\1+$/.test(parol) || /^(12345678|123456789|1234567890|qwertyui|qwerty123|password|password1|11223344)$/i.test(parol)) return { ok: false, message: "Такий пароль легко вгадати, придумайте інший" };
  var cache = C_(), n = +(cache.get("reg") || 0);
  if (n > 30) return { ok: false, message: "Забагато реєстрацій, спробуйте за кілька хвилин" };
  cache.put("reg", String(n + 1), 600);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_AKAUNTY, AK_KOLONKY);
    if (sh.getLastRow() > 1 && sh.getRange(2, 2, sh.getLastRow() - 1, 1).createTextFinder(login).matchEntireCell(true).findNext()) return { ok: false, message: "Такий логін уже зайнятий" };
    var id = Utilities.getUuid().replace(/-/g, "").slice(0, 10), sil = Utilities.getUuid().replace(/-/g, "");
    var av = d.avatar ? JSON.stringify({ z: String(d.avatar.z || "").slice(0, 24), t: +d.avatar.t || 0, f: +d.avatar.f || 0, e: String(d.avatar.e || "").slice(0, 8) }) : "";
    if (sh.getRange(1, 12).getValue() !== "Аватар") sh.getRange(1, 12).setValue("Аватар").setFontWeight("bold");
    sh.appendRow([id, login, klitynka_(imia, 30), sil, hashParol2_(sil, parol), new Date(), "", "{}", "", "[]", "", av]);
    var rr = sh.getRange(sh.getLastRow(), 1, 1, AK_KOLONKY.length).getValues()[0];
    var a = akRow_(rr, sh.getLastRow() - 2);
    var t = novyiToken_(a);
    if (d.ids) osZnahidky_(id, d.ids);
    cache.remove("reityng");
    return { ok: true, token: t, ya: yaDani_(a) };
  } finally { lock.releaseLock(); }
}
// Лічильник спроб під замком: true, якщо ліміт вичерпано
function sprobaZaihva_(k, max, sek) {
  var c = CacheService.getScriptCache(), lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { var n = +(c.get("sp:" + ENV + k) || 0); if (n >= max) return true; c.put("sp:" + ENV + k, String(n + 1), sek); return false; }
  finally { lock.releaseLock(); }
}
function vhid_(login, parol) {
  login = String(login || "").trim().toLowerCase();
  parol = String(parol || "").slice(0, 200);
  if (!/^[a-z0-9_.]{3,20}$/.test(login)) return { ok: false, message: "Неправильний логін або пароль" };
  // спробу рахуємо до перевірки, щоб паралельні запити не обходили ліміт
  var k = "l_" + login;
  if (sprobaZaihva_(k, 8, 600) || zabahato_("vhid_h", 60)) return { ok: false, message: "Забагато спроб. Зачекайте 10 хвилин" };
  var a = akaunty_().filter(function (x) { return x.login === login; })[0];
  // для неіснуючого логіна рахуємо хеш так само довго, щоб за часом відповіді не вгадали логіни
  if (!a) hashParol2_("nemaie", parol);
  if (!a || !parolOk_(a, parol)) { Utilities.sleep(700); return { ok: false, message: "Неправильний логін або пароль" }; }
  if (a.blok) return { ok: false, message: "Акаунт заблоковано. Зверніться до команди простору" };
  CacheService.getScriptCache().remove("sp:" + ENV + k);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    // старий хеш після вдалого входу замінюємо на новий
    if (a.hesh.indexOf("v2:") !== 0) { var sil = vypadkovo_().slice(0, 32); ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, 4, 1, 2).setValues([[sil, hashParol2_(sil, parol)]]); }
    return { ok: true, token: novyiToken_(a), ya: yaDani_(a) };
  } finally { lock.releaseLock(); }
}
function yaDani_(a) {
  var o = publichnyi_(a, true);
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
  C_().remove("on_" + a.id);
  return { ok: true };
}
function puls_(token) {
  var a = poTokenu_(token);
  if (!a) return { ok: false, message: "Увійдіть ще раз" };
  var cache = C_();
  cache.put("on_" + a.id, String(Date.now()), 150);
  if (!cache.get("seen_" + a.id)) { cache.put("seen_" + a.id, "1", 900); ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, 9).setValue(new Date()); }
  return { ok: true };
}
function osZnahidky_(acc, ids) {
  ids = (ids || []).filter(function (id) { return PASHALKY.indexOf(id) >= 0; }).slice(0, 60);
  if (!ids.length) return;
  var sh = ark_(ARK_OS_ZNAKHIDKY, ["Ключ", "Акаунт", "Пасхалка", "Коли"]);
  ids.forEach(function (id) {
    var k = acc + "|" + id;
    if (!ie_(sh, k)) sh.appendRow([k, acc, id, new Date()]);
  });
  C_().remove("reityng");
}
function osZnahidkyAk_(acc) {
  var sh = ark_(ARK_OS_ZNAKHIDKY, ["Ключ", "Акаунт", "Пасхалка", "Коли"]);
  return sh.getRange("B:B").createTextFinder(acc).matchEntireCell(true).findAll().map(function (c) { return String(sh.getRange(c.getRow(), 3).getValue()); });
}
function onlainIds_(list) {
  var cache = C_();
  var got = cache.getAll(list.map(function (a) { return "on_" + a.id; }));
  return list.filter(function (a) { return got["on_" + a.id]; }).map(function (a) { return a.id; });
}
function onlain_() {
  var cache = C_();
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
  var cache = C_();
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
    var o = publichnyi_(a, true); o.ostannii = a.ostannii; o.blok = a.blok; o.onlain = on.indexOf(a.id) >= 0; return o;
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
    var cache = C_(); cache.remove("linked"); cache.remove("reityng");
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
    C_().remove("reityng");
    return { ok: true };
  } finally { lock.releaseLock(); }
}
function novyiParol_(acc, novyi) {
  novyi = String(novyi || "");
  if (novyi.length < 8 || novyi.length > 200) return { ok: false, message: "Пароль: щонайменше 8 символів" };
  var a = znaitAk_(acc);
  if (!a) return { ok: false, message: "Акаунт не знайдено" };
  var sil = Utilities.getUuid().replace(/-/g, "");
  ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, 4, 1, 2).setValues([[sil, hashParol2_(sil, novyi)]]);
  ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, 10).setValue("[]");
  return { ok: true };
}

// ---------- АФІША ----------
var POD_KOLONKY = ["id", "Назва", "Початок", "Кінець", "Місце", "Опис", "Значок", "Колір", "Місць", "Опубліковано", "Створено", "Фото", "Галерея", "Як це було"];
var ZAP_KOLONKY = ["Ключ", "Подія", "Пристрій", "Акаунт", "Коли", "Пошта для нагадування", "Нагадано"];
var HAL_MAX = 24;
function podiiAll_() {
  var sh = ark_(ARK_PODII, POD_KOLONKY);
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, POD_KOLONKY.length).getValues().map(function (r, i) {
    return { halereia: halereia_(r[12]), pidsumok: String(r[13] || ""), row: i + 2, id: String(r[0]), nazva: String(r[1]), pochatok: r[2] instanceof Date ? r[2].getTime() : 0, kinets: r[3] instanceof Date ? r[3].getTime() : 0,
      mistse: String(r[4]), opys: String(r[5]), znak: String(r[6]), kolir: String(r[7]), mists: +r[8] || 0, publ: String(r[9]) !== "ні", foto: fotoRef_(r[11]) };
  }).filter(function (p) { return p.id; });
}
// Галерея події: посилання «foto:ID» через пробіл
function halereia_(v) {
  return (Array.isArray(v) ? v : String(v || "").split(/\s+/)).map(fotoRef_).filter(function (x, i, a) { return x && a.indexOf(x) === i; }).slice(0, HAL_MAX);
}
function zberehtyHalereiu_(d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var p = podiiAll_().filter(function (x) { return x.id === String(d.id); })[0];
    if (!p) return { ok: false, message: "Подію не знайдено" };
    var sh = ark_(ARK_PODII, POD_KOLONKY);
    shapky_(sh, POD_KOLONKY, 12);
    var h = halereia_(d.halereia);
    // прибрані з галереї фото видаляємо назовсім (обкладинку події лишаємо)
    vydalytyFoto_(p.halereia.filter(function (x) { return h.indexOf(x) < 0 && x !== p.foto; }));
    sh.getRange(p.row, 13, 1, 2).setValues([[h.join(" "), klitynka_(d.pidsumok, 1500)]]);
    C_().remove("podii");
    return { ok: true, halereia: h };
  } finally { lock.releaseLock(); }
}
function vydalytyFoto_(refs) {
  var sh = tablytsia_().getSheetByName(ARK_FOTO); if (!sh) return;
  refs.forEach(function (x) {
    var m = String(x).match(/^foto:([a-f0-9]{12})$/); if (!m) return;
    var f = sh.getRange("A:A").createTextFinder(m[1]).matchEntireCell(true).findNext();
    if (f && f.getRow() > 1) sh.deleteRow(f.getRow());
    C_().remove("f_" + m[1]);
  });
}
function vydalytyPodiiu_(id) {
  var p = podiiAll_().filter(function (x) { return x.id === String(id); })[0], r = vydalytyRiadok_(ARK_PODII, id);
  if (r.ok && p) vydalytyFoto_(p.halereia.filter(function (x) { return x !== p.foto; }));
  return r;
}
function shapky_(sh, kol, vid) {
  for (var i = vid; i < kol.length; i++) if (sh.getRange(1, i + 1).getValue() !== kol[i]) sh.getRange(1, i + 1).setValue(kol[i]).setFontWeight("bold");
}
function zapysy_() {
  var sh = ark_(ARK_ZAPYSY, ZAP_KOLONKY), o = {};
  if (sh.getLastRow() > 1) sh.getRange(2, 2, sh.getLastRow() - 1, 3).getValues().forEach(function (r) { if (r[0]) (o[r[0]] = o[r[0]] || []).push(String(r[2] || "")); });
  return o;
}
function podii_() {
  var c = C_().get("podii");
  if (c) return JSON.parse(c);
  var z = zapysy_();
  var akIds = {};
  Object.keys(z).forEach(function (k) { z[k].forEach(function (a) { if (a) akIds[a] = 1; }); });
  var imena = {};
  if (Object.keys(akIds).length) akaunty_().forEach(function (a) { if (akIds[a.id]) imena[a.id] = { imia: a.imia, avatar: a.avatar, id: a.id }; });
  var o = { ok: true, teper: Date.now(), nahaduiemo: true, podii: podiiAll_().filter(function (p) { return p.publ; }).map(function (p) {
    var list = z[p.id] || [];
    delete p.row;
    p.pryidut = list.length;
    p.hto = list.filter(function (a) { return a && imena[a]; }).slice(0, 12).map(function (a) { return imena[a]; });
    return p;
  }).sort(function (a, b) { return a.pochatok - b.pochatok; }) };
  C_().put("podii", JSON.stringify(o), 20);
  return o;
}
function pryidu_(d) {
  if (!prystriiOk_(d.prystrii)) return { ok: false, message: "Неправильна мітка" };
  if (zabahato_("pryidu_h", 60)) return { ok: false, message: "Забагато запитів, спробуйте за хвилину" };
  var p = podiiAll_().filter(function (x) { return x.id === String(d.id) && x.publ; })[0];
  if (!p) return { ok: false, message: "Подію не знайдено" };
  // пошта необов'язкова: лише щоб нагадати про цю подію; після події її стирає nahaduvannia()
  var zPosht = d.poshta != null && !d.ni, poshta = String(d.poshta || "").trim().toLowerCase();
  if (zPosht && poshta && !/^[a-z0-9._%+\-]{1,64}@[a-z0-9.\-]{1,120}\.[a-z]{2,15}$/.test(poshta)) return { ok: false, message: "Перевірте адресу пошти" };
  if (zPosht && poshta && (zabahato_("nahad_h", 15) || zabahato_("nahad_d", 150, 21600))) return { ok: false, message: "Забагато запитів, спробуйте за хвилину" };
  var ak = d.token ? poTokenu_(d.token) : null;
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_ZAPYSY, ZAP_KOLONKY);
    var k = p.id + "|" + d.prystrii;
    var f = sh.getRange("A:A").createTextFinder(k).matchEntireCell(true).findNext();
    if (d.ni) { if (f) sh.deleteRow(f.getRow()); }
    else {
      var z = zapysy_()[p.id] || [];
      if (!f && p.mists && z.length >= p.mists) return { ok: false, message: "Усі місця вже зайняті" };
      if (!f) sh.appendRow([k, p.id, d.prystrii, ak ? ak.id : "", new Date()]);
      else if (ak) sh.getRange(f.getRow(), 4).setValue(ak.id);
      if (zPosht) {
        var rz = f ? f.getRow() : sh.getLastRow();
        shapky_(sh, ZAP_KOLONKY, 5);
        // одна адреса на одну подію лише раз, щоб нікого не засипати листами
        if (poshta) sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues().forEach(function (r, i) { if (i + 2 !== rz && String(r[1]) === p.id && String(r[5]) === poshta) sh.getRange(i + 2, 6, 1, 2).setValues([["", ""]]); });
        sh.getRange(rz, 6, 1, 2).setValues([[klitynka_(poshta, 190), ""]]);
      }
    }
    C_().remove("podii");
    return { ok: true, pryidut: (zapysy_()[p.id] || []).length, nahadaiemo: !!(zPosht && poshta) };
  } finally { lock.releaseLock(); }
}
// ---------- НАГАДУВАННЯ ПРО ПОДІЮ ----------
// Запускається тригером щогодини (Apps Script → Тригери → nahaduvannia). За день до події надсилає лист тим, хто залишив пошту,
// а після події стирає їхні адреси.
function nahaduvannia() { ENV = "live"; return nahadaty_(); }
function nahadaty_() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return { ok: false, message: "Зайнято" };
  var n = 0;
  try {
    var sh = ark_(ARK_ZAPYSY, ZAP_KOLONKY), teper = Date.now(), hod = +Utilities.formatDate(new Date(), "Europe/Kyiv", "H"), P = {};
    if (sh.getLastRow() < 2) return { ok: true, nadislano: 0 };
    podiiAll_().forEach(function (p) { P[p.id] = p; });
    shapky_(sh, ZAP_KOLONKY, 5);
    sh.getRange(2, 1, sh.getLastRow() - 1, ZAP_KOLONKY.length).getValues().forEach(function (r, i) {
      var poshta = String(r[5] || ""), p = P[r[1]], row = i + 2;
      if (!poshta) return;
      if (!p || p.pochatok < teper) { sh.getRange(row, 6, 1, 2).setValues([["", p ? r[6] : ""]]); return; }
      // у «Нагадано» лежить час початку події: якщо її перенесли, нагадаємо ще раз
      if (!p.publ || String(r[6]) === "t" + p.pochatok || p.pochatok - teper > 28 * 36e5 || hod < 9 || hod > 20) return;
      if (MailApp.getRemainingDailyQuota() < 10) return;
      try { lystNahadaty_(poshta, p); n++; } catch (x) { return; }
      sh.getRange(row, 7).setValue("t" + p.pochatok);
    });
  } finally { lock.releaseLock(); }
  return { ok: true, nadislano: n };
}
function html_(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }).replace(/\n/g, "<br>"); }
function koly_(t) {
  var d = new Date(t), M = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"], f = function (x, q) { return Utilities.formatDate(x, "Europe/Kyiv", q); };
  var den = f(d, "yyyy-MM-dd"), kolyDen = den === f(new Date(), "yyyy-MM-dd") ? "Сьогодні" : den === f(new Date(Date.now() + 864e5), "yyyy-MM-dd") ? "Завтра" : "";
  return { den: kolyDen, data: f(d, "d") + " " + M[+f(d, "M") - 1], hod: f(d, "HH:mm") };
}
function lystNahadaty_(poshta, p) {
  var k = koly_(p.pochatok), L = "https://molodprostir.com.ua/afisha.html#podiia-" + p.id, kk = (k.den ? k.den + ", " : "") + k.data + " о " + k.hod;
  MailApp.sendEmail({
    to: poshta, name: "Молодіжний простір «Повір у себе»", replyTo: POSHTA || Session.getEffectiveUser().getEmail(),
    subject: (ENV === "test" ? "[ТЕСТ] " : "") + (k.den || k.data) + " о " + k.hod + ": " + p.nazva,
    body: "Вітаємо!\n\nВи записалися на подію «" + p.nazva + "» і просили нагадати.\n\nКоли: " + kk + "\nДе: " + (p.mistse || "Молодіжний простір «Повір у себе»") + (p.opys ? "\n\n" + p.opys : "") +
      "\n\nЯкщо плани змінилися, скасуйте запис, щоб місце дісталося комусь іншому: " + L + "\n\nЦе єдиний лист про цю подію. Після неї ми зітремо вашу адресу. Якщо ви не записувалися, просто не зважайте на нього.",
    htmlBody: '<div style="margin:0;padding:24px 12px;background:#EEF1FB;font-family:Arial,sans-serif;color:#1B2559"><div style="max-width:520px;margin:0 auto;background:#fff;border-radius:22px;overflow:hidden">' +
      '<div style="background:#2B3FD6;color:#fff;padding:26px 28px"><div style="font-size:15px">Нагадуємо про подію</div><div style="font-size:27px;line-height:1.2;font-weight:bold;margin-top:8px">' + html_((p.znak ? p.znak + " " : "") + p.nazva) + '</div></div>' +
      '<div style="background:#FFC93C;padding:16px 28px;font-size:20px;font-weight:bold">' + html_(kk) + '</div><div style="padding:22px 28px;font-size:16px;line-height:1.55"><p style="margin:0 0 14px"><b>Де:</b> ' + html_(p.mistse || "Молодіжний простір «Повір у себе»") + '</p>' + (p.opys ? '<p style="margin:0 0 18px">' + html_(p.opys) + '</p>' : "") +
      '<p style="margin:0 0 20px"><a href="' + L + '" style="display:inline-block;background:#1B2559;color:#fff;text-decoration:none;font-weight:bold;padding:13px 22px;border-radius:99px">Мій квиток</a></p><p style="margin:0;font-size:14px;color:#4A5384">Плани змінилися? Скасуйте запис на сторінці квитка, щоб місце дісталося комусь іншому. Це єдиний лист про цю подію, після неї ми зітремо вашу адресу. Якщо ви не записувалися, просто не зважайте на нього.</p></div></div></div>'
  });
}

function zberehtyPodiiu_(p) {
  p = p || {};
  var nazva = String(p.nazva || "").trim();
  if (!nazva || !p.pochatok) return { ok: false, message: "Потрібні назва і дата" };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_PODII, POD_KOLONKY);
    var id = p.id || Utilities.getUuid().replace(/-/g, "").slice(0, 8);
    var f = p.id ? sh.getRange("A:A").createTextFinder(p.id).matchEntireCell(true).findNext() : null;
    var row = f ? f.getRow() : sh.getLastRow() + 1;
    var st = f ? sh.getRange(row, 13, 1, 2).getValues()[0] : ["", ""]; // галерею змінює окрема дія
    sh.getRange(row, 1, 1, POD_KOLONKY.length).setValues([[id, klitynka_(nazva, 120), new Date(+p.pochatok), p.kinets ? new Date(+p.kinets) : "", klitynka_(p.mistse, 120),
      klitynka_(p.opys, 2000), String(p.znak || "").slice(0, 30), String(p.kolir || "").slice(0, 12), +p.mists || "", p.publ === false ? "ні" : "так", f ? sh.getRange(row, 11).getValue() : new Date(), fotoRef_(p.foto), st[0], klitynka_(st[1], 1500)]]);
    shapky_(sh, POD_KOLONKY, 11);
    C_().remove("podii");
    return { ok: true, id: id };
  } finally { lock.releaseLock(); }
}
function podiiAdmin_() {
  var z = zapysy_();
  return { ok: true, podii: podiiAll_().map(function (p) { delete p.row; p.pryidut = (z[p.id] || []).length; return p; }).sort(function (a, b) { return b.pochatok - a.pochatok; }) };
}
function bazhanniaAdmin_() {
  var sh = ark_(ARK_DOPOMOHA, ["Коли", "Бажання", "Ім'я", "Контакт", "Повідомлення"]), dop = [];
  if (sh.getLastRow() > 1) dop = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues().map(function (r) {
    return { koly: r[0] instanceof Date ? r[0].getTime() : 0, shcho: String(r[1]), imia: String(r[2]), kontakt: String(r[3]), povidomlennia: String(r[4]) };
  }).reverse().slice(0, 50);
  return { ok: true, bazhannia: bazhanniaAll_(), dopomoha: dop };
}
function vydalytyRiadok_(arkush, id) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = tablytsia_().getSheetByName(arkush);
    if (!sh) return { ok: false, message: "Не знайдено" };
    var f = sh.getRange("A:A").createTextFinder(String(id)).matchEntireCell(true).findNext();
    if (!f || f.getRow() < 2) return { ok: false, message: "Не знайдено" };
    sh.deleteRow(f.getRow());
    C_().remove("podii"); C_().remove("bazhannia");
    return { ok: true };
  } finally { lock.releaseLock(); }
}

// ---------- СТІНА ПОДЯК І ДОШКА ОГОЛОШЕНЬ ----------
var DOP_KOLONKY = ["id", "Тип", "Текст", "Підпис", "Акаунт", "Контакт", "Категорія", "Статус", "Створено", "Діє до", "Фото"];
var DOP_TYPY = { podyaka: "Подяка", ogoloshennia: "Оголошення" };
function dopysyAll_() {
  var sh = ark_(ARK_DOPYSY, DOP_KOLONKY);
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, DOP_KOLONKY.length).getValues().map(function (r, i) {
    return { row: i + 2, id: String(r[0]), typ: String(r[1]), tekst: String(r[2]), vid: String(r[3]), akaunt: String(r[4]), kontakt: String(r[5]),
      kat: String(r[6]), status: String(r[7] || "очікує"), koly: r[8] instanceof Date ? r[8].getTime() : 0, do: r[9] instanceof Date ? r[9].getTime() : 0, foto: fotoRef_(r[10]) };
  }).filter(function (x) { return x.id; });
}
function serdechka_() {
  var sh = ark_(ARK_SERDECHKA, ["Ключ", "Допис", "Пристрій"]), o = {};
  if (sh.getLastRow() > 1) sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().forEach(function (r) { o[r[0]] = (o[r[0]] || 0) + 1; });
  return o;
}
function dopysy_(typ) {
  typ = maie_(DOP_TYPY, typ) ? typ : "podyaka";
  var c = C_().get("dop_" + typ);
  if (c) return JSON.parse(c);
  var sv = serdechka_(), now = Date.now();
  var o = { ok: true, dopysy: dopysyAll_().filter(function (x) { return x.typ === typ && x.status === "схвалено" && (!x.do || x.do > now); }).map(function (x) {
    return { id: x.id, tekst: x.tekst, vid: x.vid, kat: x.kat, koly: x.koly, do: x.do, kontakt: typ === "ogoloshennia" ? x.kontakt : "", foto: x.foto, serdechka: sv[x.id] || 0 };
  }).sort(function (a, b) { return b.koly - a.koly; }) };
  C_().put("dop_" + typ, JSON.stringify(o), 20);
  return o;
}
function novyiDopys_(d) {
  var typ = typeof d.typ === "string" && maie_(DOP_TYPY, d.typ) ? d.typ : "";
  if (!typ) return { ok: false, message: "Невідомий тип" };
  if (d._honey) return { ok: true, id: "x" };
  var tekst = String(d.tekst || "").trim();
  if (tekst.length < 5) return { ok: false, message: "Напишіть трохи більше" };
  var cache = C_(), n = +(cache.get("dop_h") || 0);
  if (n > 40) return { ok: false, message: "Забагато дописів за хвилину, спробуйте згодом" };
  cache.put("dop_h", String(n + 1), 60);
  var ak = d.token ? poTokenu_(d.token) : null;
  var id = Utilities.getUuid().replace(/-/g, "").slice(0, 10);
  var dni = Math.max(1, Math.min(60, +d.dni || 30));
  ark_(ARK_DOPYSY, DOP_KOLONKY).appendRow([id, typ, klitynka_(tekst, typ === "podyaka" ? 600 : 1000), klitynka_(d.imia || (ak && ak.imia) || "", 60), ak ? ak.id : "",
    klitynka_(d.kontakt, 120), klitynka_(d.kat, 30), "очікує", new Date(), typ === "ogoloshennia" ? new Date(Date.now() + dni * 864e5) : ""]);
  if (mozhnaLyst_()) try {
    var vhid = (ENV === "test" ? ADMIN_TEST : ADMIN) + "#vkladka=dopysy";
    MailApp.sendEmail({ to: POSHTA || Session.getEffectiveUser().getEmail(), name: "Молодіжний простір",
      subject: (ENV === "test" ? "[ТЕСТ] " : "") + (typ === "podyaka" ? "Нова подяка" : "Нове оголошення") + " чекає перевірки",
      body: tekst + "\n\nПідпис: " + (d.imia || "без підпису") + "\n\nПереглянути й схвалити: " + vhid });
  } catch (x) {}
  return { ok: true, id: id };
}
function serdechko_(p, id) {
  if (!prystriiOk_(p) || !/^[a-z0-9-]{1,24}$/i.test(String(id || ""))) return { ok: false };
  if (zabahato_("serd_h", 120)) return { ok: false, message: "Забагато сердечок за хвилину" };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_SERDECHKA, ["Ключ", "Допис", "Пристрій"]), k = id + "|" + p;
    var f = sh.getRange("A:A").createTextFinder(k).matchEntireCell(true).findNext();
    if (f) sh.deleteRow(f.getRow()); else sh.appendRow([klitynka_(k, 80), klitynka_(id, 24), p]);
    C_().remove("dop_podyaka"); C_().remove("dop_ogoloshennia");
    return { ok: true, je: !f, n: serdechka_()[id] || 0 };
  } finally { lock.releaseLock(); }
}
function dopysyAdmin_() {
  return { ok: true, dopysy: dopysyAll_().map(function (x) { delete x.row; return x; }).sort(function (a, b) { return b.koly - a.koly; }) };
}
function dopysStatus_(id, status) {
  if (STATUSY.indexOf(status) < 0) return { ok: false, message: "Невідомий статус" };
  var x = dopysyAll_().filter(function (q) { return q.id === String(id); })[0];
  if (!x) return { ok: false, message: "Не знайдено" };
  ark_(ARK_DOPYSY, DOP_KOLONKY).getRange(x.row, 8).setValue(status);
  C_().remove("dop_podyaka"); C_().remove("dop_ogoloshennia");
  return { ok: true };
}

// ---------- СПИСОК БАЖАНЬ ----------
var BAZH_KOLONKY = ["id", "Назва", "Опис", "Потрібно", "Вже є", "Значок", "Порядок", "Показувати", "Фото"];
function bazhanniaAll_() {
  var sh = ark_(ARK_BAZHANNIA, BAZH_KOLONKY);
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, BAZH_KOLONKY.length).getValues().map(function (r) {
    return { id: String(r[0]), nazva: String(r[1]), opys: String(r[2]), treba: +r[3] || 1, ye: +r[4] || 0, znak: String(r[5]), poriadok: +r[6] || 0, publ: String(r[7]) !== "ні", foto: fotoRef_(r[8]) };
  }).filter(function (x) { return x.id; }).sort(function (a, b) { return a.poriadok - b.poriadok; });
}
function bazhannia_() {
  var c = C_().get("bazhannia");
  if (c) return JSON.parse(c);
  var o = { ok: true, bazhannia: bazhanniaAll_().filter(function (x) { return x.publ; }) };
  C_().put("bazhannia", JSON.stringify(o), 30);
  return o;
}
function zberehtyBazhannia_(b) {
  b = b || {};
  if (!String(b.nazva || "").trim()) return { ok: false, message: "Потрібна назва" };
  var sh = ark_(ARK_BAZHANNIA, BAZH_KOLONKY);
  var id = b.id || Utilities.getUuid().replace(/-/g, "").slice(0, 8);
  var f = b.id ? sh.getRange("A:A").createTextFinder(b.id).matchEntireCell(true).findNext() : null;
  var row = f ? f.getRow() : sh.getLastRow() + 1;
  sh.getRange(row, 1, 1, BAZH_KOLONKY.length).setValues([[id, klitynka_(b.nazva, 100), klitynka_(b.opys, 400), Math.max(1, +b.treba || 1), Math.max(0, +b.ye || 0), String(b.znak || "").slice(0, 30), +b.poriadok || 0, b.publ === false ? "ні" : "так", fotoRef_(b.foto)]]);
  shapka_(sh, BAZH_KOLONKY);
  C_().remove("bazhannia");
  return { ok: true, id: id };
}
function dopomoha_(d) {
  if (d._honey) return { ok: true };
  var imia = String(d.imia || "").trim(), kontakt = String(d.kontakt || "").trim();
  if (!imia || !kontakt) return { ok: false, message: "Вкажіть ім'я і як з вами зв'язатися" };
  var cache = C_(), n = +(cache.get("dopom") || 0);
  if (n > 30) return { ok: false, message: "Спробуйте трохи згодом" };
  cache.put("dopom", String(n + 1), 60);
  var b = bazhanniaAll_().filter(function (x) { return x.id === String(d.id); })[0];
  ark_(ARK_DOPOMOHA, ["Коли", "Бажання", "Ім'я", "Контакт", "Повідомлення"]).appendRow([new Date(), b ? b.nazva : "Загальна допомога", klitynka_(imia, 80), klitynka_(kontakt, 120), klitynka_(d.povidomlennia, 1000)]);
  if (mozhnaLyst_()) try {
    MailApp.sendEmail({ to: POSHTA || Session.getEffectiveUser().getEmail(), name: "Молодіжний простір",
      subject: (ENV === "test" ? "[ТЕСТ] " : "") + "Хтось хоче допомогти простору: " + (b ? b.nazva : "загальна допомога"),
      body: "Що: " + (b ? b.nazva : "загальна допомога") + "\nХто: " + imia.slice(0, 80) + "\nЯк зв'язатися: " + kontakt.slice(0, 120) + "\n\n" + String(d.povidomlennia || "").slice(0, 1000) });
  } catch (x) {}
  return { ok: true };
}

// Лист-сповіщення адміну: текст листа, кнопки «Додати» і «Відхилити» (рішення підтверджується в адмінці), посилання на адмінку. Пароля в листі немає
function lystNaPoshtu_(id, typ, tekst, imia, kontakt, publichno) {
  var vhid = (ENV === "test" ? ADMIN_TEST : ADMIN);
  var dia = function (d) { return vhid + "#lyst=" + encodeURIComponent(id) + "&dia=" + d; };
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
    '<p style="margin:22px 0 4px;font-size:13px;color:#C9CEF0">Усі листи: <a href="' + vhid + '" style="color:#DAF767">відкрити адмінку</a></p>' +
    '<p style="margin:0;font-size:13px;color:#C9CEF0">Якщо вхід застарів, адмінка попросить увійти ще раз. Пароль ми ніколи не надсилаємо листом.</p>' +
    '</div></div>';
  var tekstLysta = typ + ":\n\n" + tekst + "\n\nПідпис: " + (imia || "без підпису") +
    "\n\nДодати в капсулу: " + dia("ok") + "\nВідхилити: " + dia("no") +
    "\n\nАдмінка: " + vhid;
  MailApp.sendEmail({ to: POSHTA || Session.getEffectiveUser().getEmail(), subject: (ENV === "test" ? "[ТЕСТ] " : "") + "Капсула часу: новий лист чекає перевірки", body: tekstLysta, htmlBody: html, name: "Капсула часу" });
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


// ---------- ТЕСТ «ХТО ТИ В ПРОСТОРІ?» І ЗАПРОШЕННЯ ----------
// Результати тесту рахуються по пристрою (без імен), запрошення: хто чиїм посиланням прийшов на сайт.
function testRezultat_(d) {
  if (!prystriiOk_(d.prystrii) || TEST_TYPY.indexOf(d.typ) < 0) return { ok: false };
  if (zabahato_("test_h", 60)) return testStat_(d.prystrii);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_TEST, ["Пристрій", "Результат", "Коли"]);
    var f = sh.getRange("A:A").createTextFinder(d.prystrii).matchEntireCell(true).findNext();
    if (f) sh.getRange(f.getRow(), 2, 1, 2).setValues([[d.typ, new Date()]]);
    else sh.appendRow([d.prystrii, d.typ, new Date()]);
    C_().remove("teststat");
  } finally { lock.releaseLock(); }
  return testStat_(d.prystrii);
}
function zaproshennia_(d) {
  var r = String(d.r || ""), p = String(d.prystrii || "");
  if (!prystriiOk_(r) || !prystriiOk_(p) || r === p || zabahato_("zapr_h", 40)) return { ok: false };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_ZAPROSHENNIA, ["Ключ", "Хто запросив", "Новий гість", "Коли"]);
    var k = r + "|" + p;
    var f = sh.getRange("A:A").createTextFinder(k).matchEntireCell(true).findNext();
    if (!f) {
      // гість, який уже когось запрошував, сам не рахується як новий
      var vzhe = sh.getRange("B:B").createTextFinder(p).matchEntireCell(true).findNext();
      if (vzhe) return { ok: true, novyi: false };
      sh.appendRow([k, r, p, new Date()]);
    }
    return { ok: true, novyi: !f };
  } finally { lock.releaseLock(); }
}
function testStat_(r) {
  var c = C_().get("teststat"), base;
  if (c) base = JSON.parse(c);
  else {
    var sh = ark_(ARK_TEST, ["Пристрій", "Результат", "Коли"]), typy = {}, vsogo = 0;
    TEST_TYPY.forEach(function (t) { typy[t] = 0; });
    if (sh.getLastRow() > 1) sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().forEach(function (x) { if (typy[x[0]] != null) { typy[x[0]]++; vsogo++; } });
    base = { typy: typy, vsogo: vsogo };
    C_().put("teststat", JSON.stringify(base), 60);
  }
  var o = { ok: true, typy: base.typy, vsogo: base.vsogo, pryvely: 0 };
  if (prystriiOk_(r)) {
    var z = ark_(ARK_ZAPROSHENNIA, ["Ключ", "Хто запросив", "Новий гість", "Коли"]);
    if (z.getLastRow() > 1) o.pryvely = z.getRange(2, 2, z.getLastRow() - 1, 1).getValues().filter(function (x) { return x[0] === r; }).length;
  }
  return o;
}


// ---------- ВХІД ЧЕРЕЗ GOOGLE ----------
function google_(d) {
  var tok = String(d.idToken || "");
  if (!GOOGLE_CLIENT_ID) return { ok: false, message: "Вхід через Google ще не налаштовано" };
  if (tok.length < 100) return { ok: false, message: "Google не передав дані входу" };
  var p = googleToken_(tok);
  if (!p) return { ok: false, message: "Google не підтвердив вхід. Спробуйте ще раз" };
  var gh = sha_("google|" + p.sub + "|povir-u-sebe");
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_AKAUNTY, AK_KOLONKY);
    if (sh.getRange(1, 13).getValue() !== "Google") sh.getRange(1, 13).setValue("Google").setFontWeight("bold");
    var f = sh.getLastRow() > 1 ? sh.getRange(2, 13, sh.getLastRow() - 1, 1).createTextFinder(gh).matchEntireCell(true).findNext() : null;
    if (f) {
      var r0 = sh.getRange(f.getRow(), 1, 1, AK_KOLONKY.length).getValues()[0];
      var a = akRow_(r0, f.getRow() - 2);
      if (a.blok) return { ok: false, message: "Акаунт заблоковано. Зверніться до команди простору" };
      if (d.ids) osZnahidky_(a.id, d.ids);
      return { ok: true, token: novyiToken_(a), ya: yaDani_(a) };
    }
    // уже є акаунт з паролем — прив'язуємо до нього Google
    var me = d.token ? poTokenu_(d.token) : null;
    if (me) {
      sh.getRange(me.row, 13).setValue(gh);
      return { ok: true, token: d.token, ya: yaDani_(me), pryviazano: true };
    }
    var cache = C_(), n = +(cache.get("reg") || 0);
    if (n > 30) return { ok: false, message: "Забагато реєстрацій, спробуйте за кілька хвилин" };
    cache.put("reg", String(n + 1), 600);
    var id = Utilities.getUuid().replace(/-/g, "").slice(0, 10), sil = Utilities.getUuid().replace(/-/g, "");
    var login = "g" + gh.slice(0, 7);
    var imia = String(p.given_name || p.name || "Учасник").trim().slice(0, 30) || "Учасник";
    sh.appendRow([id, login, klitynka_(imia, 30), sil, hashParol2_(sil, vypadkovo_()), new Date(), "", "{}", "", "[]", "", "", gh]);
    var a2 = akRow_(sh.getRange(sh.getLastRow(), 1, 1, AK_KOLONKY.length).getValues()[0], sh.getLastRow() - 2);
    var t = novyiToken_(a2);
    if (d.ids) osZnahidky_(id, d.ids);
    cache.remove("reityng");
    return { ok: true, token: t, ya: yaDani_(a2), novyi: true };
  } finally { lock.releaseLock(); }
}

function zminytyImia_(token, imia) {
  var a = poTokenu_(token);
  if (!a) return { ok: false, message: "Увійдіть ще раз" };
  imia = String(imia || "").trim().replace(/\s+/g, " ");
  if (imia.length < 2 || imia.length > 30) return { ok: false, message: "Ім'я на сайті: від 2 до 30 символів" };
  ark_(ARK_AKAUNTY, AK_KOLONKY).getRange(a.row, 3).setValue(klitynka_(imia, 30));
  a.imia = imia; C_().remove("reityng");
  return { ok: true, ya: yaDani_(a) };
}

// ---------- МЕДІАКУТОК ----------
var ARK_STATTI = "Статті";
var ST_KOLONKY = ["id", "Заголовок", "Анонс", "Обкладинка", "Текст", "Автор", "Рубрика", "Опубліковано", "Дата", "Значок", "Колір"];
function stattiAll_() {
  var sh = ark_(ARK_STATTI, ST_KOLONKY);
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, ST_KOLONKY.length).getValues().map(function (r) {
    return { id: String(r[0]), nazva: String(r[1]), anons: String(r[2]), obkl: String(r[3]), tekst: String(r[4]), avtor: String(r[5]), rubryka: String(r[6]),
      publ: String(r[7]) !== "ні", data: r[8] instanceof Date ? r[8].getTime() : 0, znak: String(r[9] || ""), kolir: String(r[10] || "") };
  }).filter(function (x) { return x.id; }).sort(function (a, b) { return b.data - a.data; });
}
function statti_() {
  var c = C_().get("statti");
  if (c) return JSON.parse(c);
  var o = { ok: true, statti: stattiAll_().filter(function (x) { return x.publ && x.data <= Date.now() + 6e4; }) };
  var js = JSON.stringify(o);
  if (js.length < 90000) C_().put("statti", js, 60);
  return o;
}
function zberehtyStattiu_(b) {
  b = b || {};
  var nazva = String(b.nazva || "").trim();
  if (!nazva) return { ok: false, message: "Потрібен заголовок" };
  var obkl = String(b.obkl || "").trim();
  if (obkl && !fotoRef_(obkl)) return { ok: false, message: "Посилання на обкладинку має починатися з https://" };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_STATTI, ST_KOLONKY);
    var id = b.id || Utilities.getUuid().replace(/-/g, "").slice(0, 8);
    var f = b.id ? sh.getRange("A:A").createTextFinder(b.id).matchEntireCell(true).findNext() : null;
    var row = f ? f.getRow() : sh.getLastRow() + 1;
    sh.getRange(row, 1, 1, ST_KOLONKY.length).setValues([[id, klitynka_(nazva, 160), klitynka_(b.anons, 400), obkl.slice(0, 500), (function (t) { return /^[=+@]/.test(t) ? "'" + t : t; })(String(b.tekst || "").slice(0, 40000)),
      klitynka_(b.avtor, 60), klitynka_(b.rubryka, 40), b.publ === false ? "ні" : "так", b.data ? new Date(+b.data) : new Date(), String(b.znak || "").slice(0, 8), String(b.kolir || "").slice(0, 12)]]);
    C_().remove("statti");
    return { ok: true, id: id };
  } finally { lock.releaseLock(); }
}

// Перевірка токена Google: повертає дані лише якщо він виданий саме для нашого сайту і ще дійсний
function googleToken_(tok) {
  tok = String(tok || "");
  if (!GOOGLE_CLIENT_ID || tok.length < 100) return null;
  var r = UrlFetchApp.fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(tok), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return null;
  var p = JSON.parse(r.getContentText());
  if (p.aud !== GOOGLE_CLIENT_ID || ["accounts.google.com", "https://accounts.google.com"].indexOf(p.iss) < 0 || +p.exp * 1000 < Date.now()) return null;
  return p;
}
// Вхід адміна: «g2.хто.термін.підпис». Підпис робиться випадковим ключем SEKRET, а не паролем.
function pidpys_(t) { return hex_(Utilities.computeHmacSha256Signature(t, kliuch_("SEKRET"))); }
function sesiia_(hto) {
  var body = Utilities.base64EncodeWebSafe(hto, Utilities.Charset.UTF_8) + "." + (Date.now() + SESIIA_DNIV * 864e5);
  return "g2." + body + "." + pidpys_(body);
}
function adminVhid_(parol) {
  var P = parolAdmina_(), k = "adm_sproby";
  if (!P) return { ok: false, message: "Пароль адміна ще не задано: Apps Script → Налаштування проєкту → Властивості скрипта → PAROL" };
  // ліміт спільний для живого сайту й тестової копії
  var env = ENV; ENV = "live";
  try {
    if (sprobaZaihva_(k, SPROB_ADMINA, 900)) return { ok: false, message: "Забагато спроб. Зачекайте 15 хвилин або увійдіть через Google" };
    if (!rivni_(parol, P)) { Utilities.sleep(1000); zhurnal_("невідомо", "неправильний пароль", ""); return { ok: false, message: "Неправильний пароль" }; }
    CacheService.getScriptCache().remove("sp:" + ENV + k);
  } finally { ENV = env; }
  zhurnal_("пароль", "вхід", "");
  return { ok: true, sesiia: sesiia_("parol") };
}
function adminGoogle_(tok) {
  if (zabahato_("admg_h", 30)) return { ok: false, message: "Забагато спроб, зачекайте хвилину" };
  var p = googleToken_(tok);
  if (!p) return { ok: false, message: "Google не підтвердив вхід" };
  var email = String(p.email || "").toLowerCase();
  if (String(p.email_verified) !== "true" || adminPoshty_().indexOf(email) < 0) return { ok: false, message: "Ця пошта не має доступу до адмінки" };
  zhurnal_(email, "вхід", "Google");
  return { ok: true, sesiia: sesiia_(email), email: email };
}
// Повертає, хто це, або "" якщо вхід недійсний
function adminOk_(s) {
  var m = String(s || "").match(/^g2\.([A-Za-z0-9_=-]{2,400})\.(\d{13})\.([0-9a-f]{64})$/);
  if (!m || +m[2] < Date.now() || !rivni_(pidpys_(m[1] + "." + m[2]), m[3])) return "";
  var hto = Utilities.newBlob(Utilities.base64DecodeWebSafe(m[1])).getDataAsString().toLowerCase();
  if (hto === "parol") return parolAdmina_() ? hto : "";
  return adminPoshty_().indexOf(hto) >= 0 ? hto : "";
}
function dopysRedahuvaty_(d) {
  var x = dopysyAll_().filter(function (q) { return q.id === String(d.id); })[0];
  if (!x) return { ok: false, message: "Не знайдено" };
  var tekst = String(d.tekst || "").trim();
  if (tekst.length < 2) return { ok: false, message: "Текст не може бути порожнім" };
  var sh = ark_(ARK_DOPYSY, DOP_KOLONKY);
  sh.getRange(x.row, 3, 1, 1).setValue(klitynka_(tekst, x.typ === "podyaka" ? 600 : 1000));
  sh.getRange(x.row, 4).setValue(klitynka_(d.vid, 60));
  sh.getRange(x.row, 6, 1, 2).setValues([[klitynka_(d.kontakt, 120), klitynka_(d.kat, 30)]]);
  if (d.foto != null) { sh.getRange(x.row, 11).setValue(fotoRef_(d.foto)); shapka_(sh, DOP_KOLONKY); }
  C_().remove("dop_podyaka"); C_().remove("dop_ogoloshennia");
  return { ok: true };
}

// ---------- ФОТО ----------
// Фото зберігаються прямо в таблиці (аркуш «Фото»), частинами по 45 000 знаків, бо в клітинку більше не вміщається.
// Додає їх лише адмін. На сайті фото позначається як «foto:ID».
var ARK_FOTO = "Фото";
var FOTO_CH = 45000, FOTO_MAX = 8;
function fotoRef_(v) {
  v = String(v || "").trim();
  return /^foto:[a-f0-9]{12}$/.test(v) || /^https:\/\/[^\s"'<>]{4,480}$/.test(v) ? v : "";
}
// Дописує назви нових колонок у вже наявний аркуш
function shapka_(sh, kol) {
  var i = kol.length;
  if (sh.getRange(1, i).getValue() !== kol[i - 1]) sh.getRange(1, i).setValue(kol[i - 1]).setFontWeight("bold");
}
function zberehtyFoto_(dani) {
  dani = String(dani || "");
  if (!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(dani)) return { ok: false, message: "Це не схоже на фото" };
  if (dani.length > FOTO_CH * FOTO_MAX) return { ok: false, message: "Фото завелике" };
  var id = Utilities.getUuid().replace(/-/g, "").slice(0, 12), ch = [];
  for (var i = 0; i < FOTO_MAX; i++) ch.push(dani.slice(i * FOTO_CH, (i + 1) * FOTO_CH));
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    // «.» на початку кожної частини: щоб таблиця не сприйняла її за число чи формулу
    ark_(ARK_FOTO, ["id", "Додано", "1", "2", "3", "4", "5", "6", "7", "8"]).appendRow([id, new Date()].concat(ch.map(function (c) { return c ? "." + c : ""; })));
  } finally { lock.releaseLock(); }
  return { ok: true, foto: "foto:" + id };
}
function foto_(id) {
  id = String(id || "");
  if (!/^[a-f0-9]{12}$/.test(id)) return { ok: false };
  var cache = C_(), n = +(cache.get("f_" + id) || 0), ch = [], i;
  if (n) {
    var ks = []; for (i = 0; i < n; i++) ks.push("f_" + id + "_" + i);
    var got = cache.getAll(ks);
    ch = ks.map(function (k) { return got[k]; });
    if (ch.every(function (c) { return c; })) return { ok: true, dani: ch.join("") };
  }
  var sh = tablytsia_().getSheetByName(ARK_FOTO);
  var f = sh && sh.getRange("A:A").createTextFinder(id).matchEntireCell(true).findNext();
  if (!f) return { ok: false };
  ch = sh.getRange(f.getRow(), 3, 1, FOTO_MAX).getValues()[0].map(function (c) { return String(c).slice(1); }).filter(function (c) { return c; });
  try { ch.forEach(function (c, j) { cache.put("f_" + id + "_" + j, c, 21600); }); cache.put("f_" + id, String(ch.length), 21000); } catch (x) {}
  return { ok: true, dani: ch.join("") };
}

// ---------- ПАРТНЕРИ ----------
var ARK_PARTNERY = "Партнери";
var PART_KOLONKY = ["id", "Назва", "Опис", "Посилання", "Порядок", "Показувати", "Фото"];
function partneryAll_() {
  var sh = ark_(ARK_PARTNERY, PART_KOLONKY);
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, PART_KOLONKY.length).getValues().map(function (r) {
    return { id: String(r[0]), nazva: String(r[1]), opys: String(r[2]), posylannia: String(r[3]), poriadok: +r[4] || 0, publ: String(r[5]) !== "ні", foto: fotoRef_(r[6]) };
  }).filter(function (x) { return x.id; }).sort(function (a, b) { return a.poriadok - b.poriadok; });
}
function partnery_() {
  var c = C_().get("partnery");
  if (c) return JSON.parse(c);
  var o = { ok: true, partnery: partneryAll_().filter(function (x) { return x.publ; }) };
  C_().put("partnery", JSON.stringify(o), 60);
  return o;
}
function zberehtyPartnera_(b) {
  b = b || {};
  if (!String(b.nazva || "").trim()) return { ok: false, message: "Потрібна назва" };
  var pos = String(b.posylannia || "").trim();
  if (pos && !/^https:\/\/[^\s"'<>]+$/.test(pos)) return { ok: false, message: "Посилання має починатися з https://" };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ark_(ARK_PARTNERY, PART_KOLONKY);
    var id = b.id || Utilities.getUuid().replace(/-/g, "").slice(0, 8);
    var f = b.id ? sh.getRange("A:A").createTextFinder(b.id).matchEntireCell(true).findNext() : null;
    var row = f ? f.getRow() : sh.getLastRow() + 1;
    sh.getRange(row, 1, 1, PART_KOLONKY.length).setValues([[id, klitynka_(b.nazva, 100), klitynka_(b.opys, 400), pos.slice(0, 300), +b.poriadok || 0, b.publ === false ? "ні" : "так", fotoRef_(b.foto)]]);
    C_().remove("partnery");
    return { ok: true, id: id };
  } finally { lock.releaseLock(); }
}

// ---------- НАЛАШТУВАННЯ САЙТУ ----------
// Оформлення, яке бачать усі, хто не вибрав собі інше
var ARK_NALASHT = "Налаштування";
var TEMY = ["auto", "zvychaina", "rizdvo", "vesna", "lito", "osin", "ukraina", "nich", "kosmos", "okean", "siaivo", "neon", "soniakhy", "petrykivka", "karpaty", "lis", "piksel", "sviato"];
function nalasht_() {
  var c = C_().get("nalasht");
  if (c) return JSON.parse(c);
  var sh = tablytsia_().getSheetByName(ARK_NALASHT), o = { ok: true, tema: "auto" };
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) { if (r[0] === "tema" && TEMY.indexOf(r[1]) >= 0) o.tema = r[1]; });
  C_().put("nalasht", JSON.stringify(o), 300);
  return o;
}
function zberehtyNalasht_(k, v) {
  if (k !== "tema" || TEMY.indexOf(v) < 0) return { ok: false, message: "Невідоме налаштування" };
  var sh = ark_(ARK_NALASHT, ["Ключ", "Значення"]);
  var f = sh.getRange("A:A").createTextFinder(k).matchEntireCell(true).findNext();
  sh.getRange(f ? f.getRow() : sh.getLastRow() + 1, 1, 1, 2).setValues([[k, v]]);
  C_().remove("nalasht");
  return { ok: true };
}

// ---------- ВІДГУКИ Й ПРОПОЗИЦІЇ АКТИВНОСТЕЙ ----------
// Форма «Скажіть, що думаєте» на головній і анкета «Пропозиція активності» (anketa.html).
var ARK_VIDHUKY = "Відгуки", ARK_PROPOZYTSII = "Пропозиції активностей";
var VIDH_KOLONKY = ["id", "Коли", "Статус", "Тип", "Настрій", "Повідомлення", "Ім'я", "Контакт", "Можна показати", "Акаунт"];
var VIDH_TYPY = ["Відгук", "Порада", "Побажання"];
var VIDH_STATUSY = ["нове", "прочитано", "на сайті"], ANK_STATUSY = ["нове", "прочитано", "у роботі", "втілено"];
function zabahato_(k, max, sek) {
  var c = C_(), n = +(c.get(k) || 0); if (n >= max) return true;
  c.put(k, String(n + 1), sek || 60); return false;
}
function zvIstLyst_(tema, riadky) {
  if (mozhnaLyst_()) try {
    MailApp.sendEmail({ to: POSHTA || Session.getEffectiveUser().getEmail(), name: "Молодіжний простір", subject: (ENV === "test" ? "[ТЕСТ] " : "") + tema,
      body: riadky.filter(function (r) { return r[1]; }).map(function (r) { return r[0] + ": " + r[1]; }).join("\n") + "\n\nУсі відгуки й пропозиції: " + (ENV === "test" ? ADMIN_TEST : ADMIN) + "#vkladka=vidhuky" });
  } catch (x) {}
}
function novyiVidhuk_(d) {
  if (d._honey) return { ok: true };
  var tekst = String(d.tekst || "").trim();
  if (tekst.length < 5) return { ok: false, message: "Напишіть, будь ласка, хоча б кілька слів" };
  if (zabahato_("vidh_h", 40)) return { ok: false, message: "Забагато повідомлень за хвилину, спробуйте трохи згодом" };
  var ak = d.token ? poTokenu_(d.token) : null, typ = VIDH_TYPY.indexOf(d.typ) >= 0 ? d.typ : "Відгук", nastrii = Math.max(0, Math.min(5, Math.round(+d.nastrii || 0)));
  var id = Utilities.getUuid().replace(/-/g, "").slice(0, 10);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    ark_(ARK_VIDHUKY, VIDH_KOLONKY).appendRow([id, new Date(), "нове", typ, nastrii || "", klitynka_(tekst, 3000), klitynka_(d.imia, 60), klitynka_(d.kontakt, 150), d.mozhna ? "так" : "ні", ak ? ak.id : ""]);
  } finally { lock.releaseLock(); }
  zvIstLyst_("Новий відгук із сайту: " + typ, [["Тип", typ], ["Настрій", nastrii ? nastrii + " з 5" : ""], ["Повідомлення", tekst], ["Ім'я", d.imia], ["Контакт", d.kontakt], ["Можна показати на сайті", d.mozhna ? "так" : "ні"]]);
  return { ok: true, id: id };
}
function vidhukyAll_() {
  var sh = ark_(ARK_VIDHUKY, VIDH_KOLONKY);
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, VIDH_KOLONKY.length).getValues().map(function (r) {
    return { id: String(r[0]), koly: r[1] instanceof Date ? r[1].getTime() : 0, status: String(r[2] || "нове"), typ: String(r[3]), nastrii: +r[4] || 0, tekst: String(r[5]), imia: String(r[6]), kontakt: String(r[7]), mozhna: String(r[8]) === "так" };
  }).filter(function (x) { return x.id; }).sort(function (a, b) { return b.koly - a.koly; });
}
// На сайті видно лише ті відгуки, які автор дозволив показати, а адмін схвалив. Контакт не віддаємо ніколи.
function vidhuky_() {
  var c = C_().get("vidhuky"); if (c) return JSON.parse(c);
  var o = { ok: true, vidhuky: vidhukyAll_().filter(function (x) { return x.status === "на сайті" && x.mozhna; }).slice(0, 12).map(function (x) { return { id: x.id, koly: x.koly, typ: x.typ, nastrii: x.nastrii, tekst: x.tekst.slice(0, 600), imia: x.imia }; }) };
  C_().put("vidhuky", JSON.stringify(o), 60);
  return o;
}
function zvStatus_(arkush, kol, dozvoleni, id, status) {
  if (dozvoleni.indexOf(status) < 0) return { ok: false, message: "Невідомий статус" };
  var sh = tablytsia_().getSheetByName(arkush), f = sh && sh.getRange("A:A").createTextFinder(String(id || "-")).matchEntireCell(true).findNext();
  if (!f || f.getRow() < 2) return { ok: false, message: "Не знайдено" };
  if (status === "на сайті" && String(sh.getRange(f.getRow(), 9).getValue()) !== "так") return { ok: false, message: "Автор не дозволив показувати цей відгук" };
  sh.getRange(f.getRow(), kol).setValue(status); C_().remove("vidhuky");
  return { ok: true };
}
// Анкета: кожне запитання стає окремою колонкою. Нові запитання додаються в кінець таблиці.
// Якщо змінюєте запитання в kod/anketa.js, допишіть їх і сюди: відповіді на незнайомі запитання не записуються
var ANK_PYTANNIA = ["Ім'я та прізвище", "Хто ви для громади?", "Номер телефону", "Електронна адреса", "Назва активності", "До якого напряму вона належить?", "Що саме ви пропонуєте?", "Для кого ця активність?", "Що вона дасть молоді або громаді?", "Коли це варто провести?", "У якому форматі?", "Що для цього потрібно?", "Чи готові ви долучитися до організації?", "Згода на обробку персональних даних"];
function novaAnketa_(d) {
  if (d._honey) return { ok: true };
  if (d.forma !== "propozytsiia") return { ok: false, message: "Невідома анкета" };
  var polia = Array.isArray(d.polia) ? d.polia.slice(0, 40) : [];
  if (polia.filter(function (p) { return p && String(p[1] || "").trim(); }).length < 3) return { ok: false, message: "Анкета порожня" };
  if (zabahato_("ank_h", 30)) return { ok: false, message: "Забагато анкет за хвилину, спробуйте трохи згодом" };
  var id = Utilities.getUuid().replace(/-/g, "").slice(0, 10), lock = LockService.getScriptLock(), riadky = [];
  lock.waitLock(20000);
  try {
    var sh = ark_(ARK_PROPOZYTSII, ["id", "Коли", "Статус"]), sha = sh.getRange(1, 1, 1, Math.max(3, sh.getLastColumn())).getValues()[0].map(String), r = [id, new Date(), "нове"];
    polia.forEach(function (p) {
      var k = String((p && p[0]) || "").trim().slice(0, 150), i; if (!k || ANK_PYTANNIA.indexOf(k) < 0) return;
      i = sha.indexOf(k);
      if (i < 0) { if (sha.length >= 26) return; i = sha.length; sha.push(k); sh.getRange(1, i + 1).setValue(klitynka_(k, 150)).setFontWeight("bold"); }
      r[i] = klitynka_(p[1], 3000); riadky.push([k, String(p[1] || "").slice(0, 3000)]);
    });
    for (var j = 0; j < r.length; j++) if (r[j] == null) r[j] = "";
    sh.appendRow(r);
  } finally { lock.releaseLock(); }
  zvIstLyst_("Нова пропозиція активності із сайту", riadky);
  return { ok: true, id: id };
}
function anketyAll_() {
  var sh = ark_(ARK_PROPOZYTSII, ["id", "Коли", "Статус"]);
  if (sh.getLastRow() < 2) return [];
  var v = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getValues(), sha = v.shift().map(String);
  return v.filter(function (r) { return r[0]; }).map(function (r) {
    var p = []; for (var i = 3; i < sha.length; i++) if (String(r[i]).trim()) p.push([sha[i], String(r[i])]);
    return { id: String(r[0]), koly: r[1] instanceof Date ? r[1].getTime() : 0, status: String(r[2] || "нове"), polia: p };
  }).sort(function (a, b) { return b.koly - a.koly; });
}
