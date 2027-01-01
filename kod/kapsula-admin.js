(function () {
  var K = (window.DANI || {}).kapsula || {};
  var API = String(K.adresa || "").trim();
  var apiOk = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(API);
  var demo = !apiOk;
  var COLORS = { "Мрія": "#FFC93C", "План": "#8FE0C6", "Лист собі": "#FFB3C8", "Для простору": "#DAF767" };
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function when(t) { return new Date(t).toLocaleString("uk-UA", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" }); }

  var TEST = [
    { typ: "Мрія", tekst: "Хочу, щоб у просторі з'явилася справжня студія подкастів і ми записали хоча б 10 випусків про цікавих людей нашого села.", vid: "Софія" },
    { typ: "План", tekst: "Організувати благодійний ярмарок до Великодня: випічка, вироби своїми руками, а всі гроші на ЗСУ.", vid: "Андрій" },
    { typ: "Лист собі", tekst: "Привіт, я через рік! Сподіваюся, ти таки склав НМТ і не закинув англійську. Я в тебе вірю.", vid: "" },
    { typ: "Для простору", tekst: "Поставте нормальний чайник і пуфики, бо після уроків сидіти на стільцях сумно 😅", vid: "Макс" },
    { typ: "Мрія", tekst: "Поїхати всією командою простору влітку в Карпати.", vid: "Ірина" },
    { typ: "План", tekst: "Навчитися монтувати відео і зняти ролик про наш ліцей.", vid: "Дмитро", kontakt: "dmytro@example.com", publichno: false },
    { typ: "Мрія", tekst: "аааааааааа ааа", vid: "" },
    { typ: "Лист собі", tekst: "Хто це читає, той лох 🤡", vid: "Тест" }
  ];
  var letters = [];
  var tab = "очікує";
  var pass = "";
  function savePass(v) { try { if (v) localStorage.setItem("kapsula-parol", v); else localStorage.removeItem("kapsula-parol"); } catch (e) {} }
  try { pass = localStorage.getItem("kapsula-parol") || sessionStorage.getItem("kapsula-parol") || ""; } catch (e) {}
  // Посилання з листа-сповіщення: #lyst=ID&dia=ok|no. Пароль в адресі не приймаємо
  var h = new URLSearchParams(location.hash.slice(1));
  var focusId = h.get("lyst"), focusDia = h.get("dia");
  var VKL = { media: "med", dopysy: "dop", afisha: "pod", bazhannia: "bzh", dosyagnennia: "dos", uchasnyky: "ak", vidhuky: "vid", partnery: "par", oformlennia: "nal" }[h.get("vkladka")] || "";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);

  function call(body) {
    if (demo) return Promise.resolve(fakeCall(body));
    if (body.parol == null) body.parol = pass;
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); });
  }
  // Міняємо пароль на тимчасовий підписаний вхід: сам пароль у браузері не лишається
  function uviity(p) {
    if (demo || /^g\d\./.test(p)) return Promise.resolve(p);
    return call({ a: "adminVhid", parol: p }).then(function (j) {
      if (j && j.ok && j.sesiia) return j.sesiia;
      if (j && j.message === "Невідома дія") return p; // сервер ще старої версії
      throw new Error((j && j.message) || "Не вдалося увійти");
    });
  }
  function fakeCall(b) {
    if (b.a === "admin") {
      if (!letters.length) letters = TEST.map(function (t, i) { return { id: "test" + (i + 1), koly: Date.now() - (TEST.length - i) * 47 * 6e4, typ: t.typ, tekst: t.tekst, vid: t.vid, kontakt: t.kontakt || "", publichno: t.publichno !== false, status: "очікує", zbulosia: "" }; });
      return { ok: true, lysty: letters };
    }
    var l = letters.filter(function (x) { return x.id === b.id; })[0];
    if (l && b.a === "status") l.status = b.status;
    if (l && b.a === "zbulosia") l.zbulosia = b.zbulosia;
    return { ok: true };
  }

  var VIEWS = ["ohl", "lysty", "dop", "vid", "pod", "med", "bzh", "par", "ak", "dos", "nal"];
  function showLogin(msg) {
$("login").hidden = false; $("adm").classList.add("bez"); $("side").hidden = true; $("switch").hidden = true; VIEWS.forEach(function (v) { $(v === "lysty" ? "app" : v + "-app").hidden = true; });
    $("err").textContent = msg || "";
    $("pass").focus();
  }
  function load(quiet) {
    return call({ a: "admin" }).then(function (j) {
      if (!j || !j.ok) {
        savePass(""); pass = ""; showLogin(j && j.message); return false;
      }
      letters = j.lysty || [];
      $("upd").textContent = "Оновлено о " + new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
      $("login").hidden = true; $("adm").classList.remove("bez"); $("side").hidden = false; $("logout").hidden = demo;
      $("switch").hidden = demo;
      if (!quiet) showView(focusId ? "lysty" : view);
      render(quiet);
      handleFocus();
      return true;
    }).catch(function () { if (!quiet) showLogin("Немає зв'язку з сервером капсули. Перевірте інтернет."); return false; });
  }

  function count(s) { return letters.filter(function (l) { return l.status === s; }).length; }
  function render(quiet) {
    var w = count("очікує"), o = count("схвалено"), n = count("відхилено");
    $("n-wait").textContent = w; $("n-ok").textContent = o; $("n-no").textContent = n;
    $("t-wait").textContent = w; $("t-ok").textContent = o; $("t-no").textContent = n;
    document.title = (w ? "(" + w + ") " : "") + "Адмінка простору";
    $("lys-n").hidden = !w; $("lys-n").textContent = w;
    var ul = $("list");
    var list = letters.filter(function (l) { return !tab || l.status === tab; })
      .sort(function (a, b) { return tab === "очікує" ? a.koly - b.koly : b.koly - a.koly; });
    ul.innerHTML = "";
    list.forEach(function (l) { ul.appendChild(card(l, quiet)); });
    if (!list.length) {
      var e = el("li", "empty");
      e.appendChild(el("b", "", tab === "очікує" ? "Усе перевірено!" : "Тут поки порожньо"));
      e.appendChild(document.createTextNode(tab === "очікує" ? "Нові листи з'являться тут, щойно їх напишуть на сайті." : "Листи з'являться тут після вашого рішення."));
      ul.appendChild(e);
    }
  }
  function svgIcon(d) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d); p.setAttribute("fill", "none"); p.setAttribute("stroke", "currentColor"); p.setAttribute("stroke-width", "2.4"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
    s.appendChild(p); return s;
  }
  function btn(cls, text, icon, fn) {
    var b = el("button", "btn " + cls); b.type = "button";
    if (icon) b.appendChild(svgIcon(icon));
    b.appendChild(document.createTextNode(text));
    b.addEventListener("click", fn);
    return b;
  }
  function card(l, quiet) {
    var li = el("li", "card");
    li.dataset.id = l.id;
    if (quiet) li.style.animation = "none";
    var meta = el("div", "meta");
    var chip = el("span", "chip", l.typ); chip.style.setProperty("--c", COLORS[l.typ] || "#FFC93C");
    meta.appendChild(chip);
    meta.appendChild(el("span", "", when(l.koly)));
    if (!l.publichno) meta.appendChild(el("span", "private", "лише для автора"));
    if (tab === "") meta.appendChild(el("span", "private", l.status));
    li.appendChild(meta);
    li.appendChild(el("p", "txt", l.tekst));
    var who = el("p", "who");
    who.appendChild(document.createTextNode("Підпис: "));
    who.appendChild(el("b", "", l.vid || "без підпису"));
    if (l.kontakt) { who.appendChild(document.createTextNode(" · " + l.kontakt)); }
    li.appendChild(who);
    var acts = el("div", "acts");
    var OK = "M5 12.5l4.5 4.5L19 7.5", NO = "M6 6l12 12M18 6L6 18", BACK = "M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-2";
    if (l.status !== "схвалено") acts.appendChild(btn("btn-ok", l.status === "відхилено" ? "Усе ж додати" : "Додати в капсулу", OK, function () { decide(l, "схвалено", li); }));
    if (l.status !== "відхилено") acts.appendChild(btn("btn-no", "Відхилити", NO, function () { decide(l, "відхилено", li); }));
    if (l.status !== "очікує") acts.appendChild(btn("btn-soft", "На перевірку", BACK, function () { decide(l, "очікує", li); }));
    li.appendChild(acts);
    if (l.status === "схвалено") {
      var zb = el("div", "zb");
      zb.appendChild(el("span", "", "Збулося?"));
      [["", "ще не знаємо"], ["так", "так"], ["частково", "частково"], ["ні", "ні"]].forEach(function (o) {
        var b = el("button", "", o[1]); b.type = "button";
        b.setAttribute("aria-pressed", String((l.zbulosia || "") === o[0]));
        b.addEventListener("click", function () {
          var old = l.zbulosia; l.zbulosia = o[0];
          zb.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          call({ a: "zbulosia", id: l.id, zbulosia: o[0] }).then(function (j) { if (!j || !j.ok) throw 0; })
            .catch(function () { l.zbulosia = old; render(true); toast("Не вдалося зберегти. Спробуйте ще раз."); });
        });
        zb.appendChild(b);
      });
      li.appendChild(zb);
    }
    return li;
  }

  var tTimer;
  function toast(text, undo) {
    $("toast-t").textContent = text;
    $("undo").hidden = !undo; $("undo").textContent = "Скасувати";
    $("undo").onclick = function () { $("toast").classList.remove("on"); if (undo) undo(); };
    $("toast").classList.add("on");
    clearTimeout(tTimer); tTimer = setTimeout(function () { $("toast").classList.remove("on"); }, 5000);
  }
  function setStatus(l, s) {
    var old = l.status; l.status = s;
    return call({ a: "status", id: l.id, status: s }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.message) || ""); })
      .catch(function (e) { l.status = old; render(true); toast("Не вдалося зберегти" + (e && e.message ? ": " + e.message : ". Спробуйте ще раз.")); throw e; });
  }
  function decide(l, s, li) {
    var old = l.status;
    li.classList.add(s === "схвалено" ? "out-ok" : "out-no");
    setTimeout(function () { render(true); }, 450);
    setStatus(l, s).then(function () {
      var msg = s === "схвалено" ? "Лист додано в капсулу ✨" : s === "відхилено" ? "Лист відхилено" : "Лист повернуто на перевірку";
      toast(msg, function () { setStatus(l, old).then(function () { render(true); }, function () {}); render(true); });
    }, function () {});
  }

  function selectTab(s, quiet) {
    tab = s;
    $("tabs").querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.s === s)); });
    render(quiet);
  }
  $("tabs").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    selectTab(b.dataset.s, false);
  });
  function highlight(id) {
    var li = $("list").querySelector('[data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
    if (!li) return;
    li.classList.add("focus");
    li.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(function () { li.classList.remove("focus"); }, 4000);
  }
  function handleFocus() {
    if (!focusId) return;
    var id = focusId, dia = focusDia; focusId = focusDia = null;
    var l = letters.filter(function (x) { return x.id === id; })[0];
    if (!l) { toast("Лист не знайдено: можливо, його вже видалили з таблиці"); return; }
    var target = dia === "ok" ? "схвалено" : dia === "no" ? "відхилено" : "";
    if (target && l.status === "очікує") {
      // Посилання саме нічого не змінює: рішення підтверджує адмін, інакше його міг би підсунути хтось чужий
      selectTab("очікує", true); highlight(id);
      toast(target === "схвалено" ? "Додати цей лист у капсулу?" : "Відхилити цей лист?", function () {
        setStatus(l, target).then(function () { selectTab(target, true); highlight(id); toast(target === "схвалено" ? "Лист додано в капсулу ✨" : "Лист відхилено"); }, function () {});
      });
      $("undo").textContent = target === "схвалено" ? "Так, додати" : "Так, відхилити";
    } else {
      selectTab(l.status, true); highlight(id);
      if (target && l.status !== target) toast("Цей лист уже " + (l.status === "схвалено" ? "у капсулі" : "відхилено") + ". Змінити рішення можна тут");
      else if (target) toast(target === "схвалено" ? "Цей лист уже в капсулі ✨" : "Цей лист уже відхилено");
    }
  }
  // Вхід адміна через Google: дозволені пошти перевіряє сервер
  (function () {
    var GID = String((window.DANI || {}).google_client_id || "").trim();
    if (!GID || demo) return;
    var sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client"; sc.async = true;
    sc.onload = function () {
      google.accounts.id.initialize({ client_id: GID, ux_mode: "popup", callback: function (r) {
        $("err").textContent = "Перевіряю…";
        fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ a: "adminGoogle", idToken: r.credential }) })
          .then(function (x) { return x.json(); }).then(function (j) {
            if (!j || !j.ok) { $("err").textContent = (j && j.message) || "Не вдалося увійти"; return; }
            pass = j.sesiia; $("err").textContent = "";
            load(false).then(function (ok) { if (ok) savePass(pass); });
          }).catch(function () { $("err").textContent = "Немає зв'язку з сервером"; });
      } });
      google.accounts.id.renderButton($("g-admin"), { theme: "filled_black", size: "large", shape: "pill", text: "signin_with", locale: "uk", width: 300 });
      $("g-or").hidden = false;
    };
    document.head.appendChild(sc);
  })();
  $("login").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!$("pass").value) { $("err").textContent = "Введіть пароль або увійдіть через Google"; return; }
    $("go").disabled = true; $("err").textContent = "";
    uviity($("pass").value).then(function (s) {
      pass = s; $("pass").value = "";
      return load(false).then(function (ok) { if (ok) savePass(pass); });
    }).catch(function (x) { $("err").textContent = x instanceof TypeError ? "Немає зв'язку з сервером" : x.message; }).then(function () { $("go").disabled = false; });
  });
  $("logout").addEventListener("click", function () {
    savePass(""); pass = ""; $("pass").value = ""; showLogin("");
  });
  /* ----- Досягнення простору ----- */
  var view = VKL || "ohl", dosLoaded = false;
  function showView(v) {
    view = v;
    $("switch").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.v === v)); });
    VIEWS.forEach(function (x) { $(x === "lysty" ? "app" : x + "-app").hidden = x !== v; });
    window.scrollTo(0, 0);
    var ob = $("switch").querySelector('[aria-selected="true"]'); if (ob && innerWidth <= 900) ob.scrollIntoView({ inline: "center", block: "nearest" });
    if (v === "ohl") loadOh();
    if (v === "par") loadPar();
    if (v === "vid") loadVid();
    if (v === "nal") loadNal();
    if (v === "dos" && !dosLoaded) loadDos();
    if (v === "ak") loadAk();
    if (v === "pod") loadPod();
    if (v === "dop") loadDop();
    if (v === "bzh") loadBzh();
    if (v === "med") loadMed();
  }
  $("switch").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) showView(b.dataset.v); });
  var AD = window.DOSYAGNENNIA || { spysok: [], ryvni: {}, kategorii: {} }, ZN = window.ZNAKY || {};
  var TC = { bronza: ["#E9A46A", "#8A4E24"], sriblo: ["#E6EBF5", "#8F9BB3"], zoloto: ["#FFD84D", "#C9900E"], platyna: ["#9FF3E6", "#4A9FD9"], legenda: ["#DAF767", "#FF8870"] };
  function pl(n, a, b, c) { var m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); }
  function loadDos() {
    $("dos-list").textContent = "Завантажую…";
    fetch(API + "?a=dos&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
      dosLoaded = true; renderDos((j && j.progres) || {});
    }).catch(function () { $("dos-list").textContent = "Не вдалося завантажити. Перевірте інтернет і натисніть «Досягнення» ще раз."; });
  }
  function renderDos(progres) {
    var box = $("dos-list"); box.innerHTML = "";
    Object.keys(AD.kategorii).forEach(function (k) {
      var part = AD.spysok.filter(function (a) { return a.kat === k && a.dzherelo !== "pashalka"; });
      if (!part.length) return;
      box.appendChild(el("h3", "dcat", AD.kategorii[k]));
      var ul = el("ul", "drows");
      part.forEach(function (a) { ul.appendChild(dosRow(a, progres[a.id] || { znach: 0 }, null, (a.dzherelo || "admin") !== "admin")); });
      box.appendChild(ul);
    });
  }
  var DZH = { kapsula: "рахується з капсули", zbulosia: "рахується з капсули", vidviduvachi: "рахується з відвідувачів", komanda: "рахується з команди", pashalky: "рахується з пасхалок", sait: "рахується сайтом", vidkryttia: "рахується від дня відкриття", dni: "рахується від дня відкриття" };
  function dosRow(a, p, saver, auto) {
    var li = el("li", "drow" + (auto ? " auto" : "")), c = TC[a.ryven] || TC.bronza, tsil = a.tsil || 1;
    var ruchne = !!p.ruchne;
    li.style.setProperty("--a", c[0]); li.style.setProperty("--b", c[1]);
    var m = el("div", "dmed" + (a.ikonka ? " img" : "")); if (a.ikonka) m.innerHTML = '<img src="' + a.ikonka + '" alt="" loading="lazy">'; else m.innerHTML = '<svg viewBox="0 0 24 24">' + (ZN[a.znak] || "") + "</svg>"; li.appendChild(m);
    var t = el("div"); t.appendChild(el("b", "", a.nazva)); t.appendChild(el("small", "", a.opys));
    t.appendChild(el("em", "", ((AD.ryvni[a.ryven] || {}).nazva || "") + " · +" + ((AD.ryvni[a.ryven] || {}).baly || 0) + " балів" + (a.sekret ? " · секретне" : "") + (auto ? " · " + (DZH[a.dzherelo] || "автоматичне") : "")));
    li.appendChild(t);
    var ctl = el("div", "dctl"), st = el("span", "st");
    var val = +p.znach || 0, timer;
    function mark() { li.classList.toggle("got", val >= tsil); }
    function save() {
      clearTimeout(timer); st.textContent = "…";
      timer = setTimeout(function () {
        (saver ? saver(val) : call({ a: "progres", id: a.id, znach: val, vidkryto: val >= tsil, ruchne: auto ? ruchne : false })).then(function (j) {
          if (!j || !j.ok) throw new Error((j && j.message) || "");
          st.textContent = auto && !ruchne ? "Знову автоматично ✓" : val >= tsil ? "Відкрито ✨" : "Збережено ✓";
        }).catch(function (e) { st.textContent = "Помилка"; toast("Не вдалося зберегти" + (e && e.message ? ": " + e.message : "")); });
      }, 600);
    }
    if (a.tsil) {
      var minus = el("button", "step", "−"), plus = el("button", "step", "+"), inp = el("input");
      minus.type = plus.type = "button"; minus.setAttribute("aria-label", "Менше"); plus.setAttribute("aria-label", "Більше");
      inp.type = "number"; inp.min = "0"; inp.value = val; inp.setAttribute("aria-label", a.nazva);
      var set = function (v) { val = Math.max(0, Math.round(+v || 0)); inp.value = val; mark(); save(); };
      minus.addEventListener("click", function () { set(val - 1); });
      plus.addEventListener("click", function () { set(val + 1); });
      inp.addEventListener("change", function () { set(inp.value); });
      var u = a.odynytsi || ["", "", ""];
      ctl.appendChild(minus); ctl.appendChild(inp); ctl.appendChild(plus);
      ctl.appendChild(el("span", "st", "з " + tsil + (u[2] ? " " + pl(tsil, u[0], u[1], u[2]) : "")));
    } else {
      var tg = el("button", "tog"); tg.type = "button";
      var paint = function () { tg.setAttribute("aria-pressed", String(val >= 1)); tg.textContent = val >= 1 ? "✓ Відкрито" : "Ще ні"; };
      tg.addEventListener("click", function () { val = val >= 1 ? 0 : 1; paint(); mark(); save(); });
      paint(); ctl.appendChild(tg);
    }
    ctl.appendChild(st);
    if (auto) {
      var rb = el("button", "ruch"); rb.type = "button";
      var paintR = function () { rb.setAttribute("aria-pressed", String(ruchne)); rb.textContent = ruchne ? "✋ Вручну" : "⚙ Авто"; rb.title = ruchne ? "Сайт показує ваше значення. Натисніть, щоб повернути автоматичний підрахунок" : "Натисніть, щоб задати значення вручну"; ctl.classList.toggle("lock", !ruchne); };
      rb.addEventListener("click", function () { ruchne = !ruchne; paintR(); save(); });
      ctl.insertBefore(rb, ctl.firstChild); paintR();
    }
    mark();
    li.appendChild(ctl);
    return li;
  }

  /* ----- Учасники (акаунти) ----- */
  var akList = [], akQ = "";
  var DD = window.DANI || {};
  var TEAM = [].concat(DD.koordynator && DD.koordynator.imia ? [[DD.koordynator.imia, DD.koordynator.rol || "Координатор"]] : [],
    (DD.komanda || []).filter(function (x) { return x && x.imia; }).map(function (x) { return [x.imia, x.rol || "Команда простору"]; }),
    (DD.uchasnyky || []).filter(function (x) { return x && x.imia; }).map(function (x) { return [x.imia, "Команда простору"]; }));
  var GR = [["#DAF767", "#2B3FD6"], ["#FF8870", "#FFC93C"], ["#8FE0C6", "#2B3FD6"], ["#FFC93C", "#FF5C8A"], ["#8496FF", "#DAF767"], ["#FF5C8A", "#8496FF"]];
  function akAv(u) {
    var s = el("span", "ak-av"), h = 0;
    for (var i = 0; i < u.id.length; i++) h = (h * 31 + u.id.charCodeAt(i)) >>> 0;
    var g = GR[h % GR.length]; s.style.background = "linear-gradient(135deg," + g[0] + "," + g[1] + ")";
    s.textContent = (u.imia || u.login).trim().split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
    if (u.onlain) s.appendChild(el("span", "dot"));
    return s;
  }
  function koly(t) { return t ? new Date(t).toLocaleString("uk-UA", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" }) : "ще не заходив(-ла)"; }
  function loadAk() {
    if (demo) { $("ak-list").innerHTML = ""; $("ak-list").appendChild(el("li", "empty", "Учасники з'являться, коли підключено сервер.")); return; }
    $("ak-list").innerHTML = ""; $("ak-list").appendChild(el("li", "empty", "Завантажую…"));
    call({ a: "akaunty" }).then(function (j) { akList = (j && j.spysok) || []; renderAk(); }).catch(function () { $("ak-list").innerHTML = ""; $("ak-list").appendChild(el("li", "empty", "Не вдалося завантажити учасників.")); });
  }
  $("ak-ref").addEventListener("click", loadAk);
  $("ak-q").addEventListener("input", function () { akQ = this.value.trim().toLowerCase(); renderAk(); });
  function renderAk() {
    var ul = $("ak-list"); ul.innerHTML = "";
    var list = akList.filter(function (u) { return !akQ || (u.imia + " " + u.login + " " + u.komanda).toLowerCase().indexOf(akQ) >= 0; })
      .sort(function (p, q) { return (q.onlain - p.onlain) || (!!q.komanda - !!p.komanda) || q.stvoreno - p.stvoreno; });
    if (!list.length) { var e = el("li", "empty"); e.appendChild(el("b", "", akList.length ? "Нікого не знайдено" : "Ще ніхто не зареєструвався")); e.appendChild(document.createTextNode(akList.length ? "" : "Акаунти з'являться тут, щойно учасники створять їх на сайті (кнопка «Увійти» вгорі).")); ul.appendChild(e); return; }
    list.forEach(function (u) { ul.appendChild(akCard(u)); });
  }
  function akCard(u) {
    var li = el("li", "ak" + (u.onlain ? " on" : "") + (u.blok ? " bl" : ""));
    var top = el("div", "ak-top");
    if (window.AKAUNT) { var aw = el("span", "ak-av"); aw.style.width = aw.style.height = "3.2rem"; aw.appendChild(AKAUNT.avatar(u)); if (u.onlain) aw.appendChild(el("span", "dot")); top.appendChild(aw); } else top.appendChild(akAv(u));
    var t = el("div"); t.appendChild(el("b", "", u.imia + (u.blok ? " · заблоковано" : "")));
    t.appendChild(el("small", "", "@" + u.login + " · зареєструвався(-лась) " + koly(u.stvoreno)));
    t.appendChild(el("small", "", u.onlain ? "🟢 Зараз на сайті" : "Востаннє на сайті: " + koly(u.ostannii)));
    top.appendChild(t);
    var sel = el("select"); sel.setAttribute("aria-label", "Хто це з команди");
    var o0 = el("option", "", "Не в команді"); o0.value = ""; sel.appendChild(o0);
    TEAM.forEach(function (m) { var o = el("option", "", m[0] + " — " + m[1]); o.value = m[0]; if (u.komanda === m[0]) o.selected = true; sel.appendChild(o); });
    if (u.komanda && !TEAM.some(function (m) { return m[0] === u.komanda; })) { var ox = el("option", "", u.komanda); ox.value = u.komanda; ox.selected = true; sel.appendChild(ox); }
    sel.addEventListener("change", function () {
      var v = sel.value;
      call({ a: "zviazaty", acc: u.id, komanda: v }).then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.message) || "");
        akList.forEach(function (x) { if (v && x.komanda === v && x.id !== u.id) x.komanda = ""; });
        u.komanda = v; renderAk();
        toast(v ? u.imia + " тепер у команді як " + v + " ✨" : u.imia + " більше не прив'язаний(-а) до команди");
      }).catch(function (e) { toast("Не вдалося зберегти" + (e && e.message ? ": " + e.message : "")); sel.value = u.komanda; });
    });
    top.appendChild(sel);
    li.appendChild(top);
    var det = el("details", "ak-more");
    var personal = (AD.osobysti || []).filter(function (a) { return (a.dzherelo || "admin") === "admin"; });
    var got = personal.filter(function (a) { var p = u.progres[a.id]; return p && p.z >= (a.tsil || 1); }).length;
    det.appendChild(el("summary", "", "Особисті досягнення (" + got + " з " + personal.length + ") і керування акаунтом"));
    var rows = el("ul", "drows");
    personal.forEach(function (a) {
      var p = u.progres[a.id];
      rows.appendChild(dosRow(a, { znach: p ? p.z : 0 }, function (val) {
        return call({ a: "osobyste", acc: u.id, id: a.id, znach: val }).then(function (j) { if (j && j.ok) { if (val) u.progres[a.id] = { z: val, t: (p && p.t) || Date.now() }; else delete u.progres[a.id]; } return j; });
      }));
    });
    det.appendChild(rows);
    var tools = el("div", "ak-tools");
    var np = el("input"); np.type = "text"; np.placeholder = "Новий пароль (від 8 символів)"; np.setAttribute("aria-label", "Новий пароль для " + u.imia);
    var npb = el("button", "ghost", "Скинути пароль"); npb.type = "button";
    npb.addEventListener("click", function () {
      if (np.value.length < 8) { toast("Пароль має бути не коротшим за 8 символів"); np.focus(); return; }
      call({ a: "novyiparol", acc: u.id, novyi: np.value }).then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.message) || "");
        toast("Новий пароль для " + u.imia + " збережено. Передайте його особисто"); np.value = "";
      }).catch(function (e) { toast("Не вдалося" + (e && e.message ? ": " + e.message : "")); });
    });
    var bl = el("button", "ghost", u.blok ? "Розблокувати" : "Заблокувати"); bl.type = "button";
    bl.addEventListener("click", function () {
      call({ a: "blok", acc: u.id, blok: !u.blok }).then(function (j) { if (!j || !j.ok) throw 0; u.blok = !u.blok; renderAk(); toast(u.blok ? "Акаунт заблоковано" : "Акаунт розблоковано"); })
        .catch(function () { toast("Не вдалося зберегти"); });
    });
    tools.appendChild(np); tools.appendChild(npb); tools.appendChild(bl);
    det.appendChild(tools);
    li.appendChild(det);
    return li;
  }


  /* ----- Афіша ----- */
  var KOL = [["sun", "#FFC93C"], ["mint", "#8FE0C6"], ["pink", "#FF5C8A"], ["lime", "#DAF767"], ["coral", "#FF8870"], ["cobalt", "#8496FF"]];
  var KOLMAP = {}; KOL.forEach(function (k) { KOLMAP[k[0]] = k[1]; });
  var podList = [], podEdit = null, podKolir = "sun";
  var pf = $("pod-form"), clr = pf.querySelector(".clr");
  KOL.forEach(function (k) { var b = el("button"); b.type = "button"; b.style.setProperty("--c", k[1]); b.dataset.k = k[0]; b.setAttribute("aria-label", "Колір " + k[0]); b.addEventListener("click", function () { podKolir = k[0]; paintKol(); }); clr.appendChild(b); });
  function paintKol() { clr.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.k === podKolir)); }); }
  function toLocal(t) { if (!t) return ""; var d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); }
  function emptyLi(ul, b, t) { ul.innerHTML = ""; var e = el("li", "empty"); if (b) e.appendChild(el("b", "", b)); if (t) e.appendChild(document.createTextNode(t)); ul.appendChild(e); }
  // Поле «Додати фото» у формі
  function fotoPole(form, label, hint) { var h = form.querySelector("[data-foto]"), f = FOTO.pole({ label: label, hint: hint, post: call }); h.replaceWith(f); return f; }
  function fotoIde(f) { if (f.hasAttribute("aria-busy")) { toast("Зачекайте кілька секунд, фото ще зберігається"); return true; } return false; }
  function fotoIc(ic, ref) { var im = ref ? FOTO.img(ref, "") : null; if (im) { ic.textContent = ""; ic.appendChild(im); } }
  var podFoto = fotoPole(pf, "Фото або афіша події", "Натисніть або перетягніть сюди. Якщо на фото є діти, потрібна згода батьків");
  function openPod(p) {
    if (halIde) { toast("Зачекайте, фото ще зберігаються"); return; } $("hal-form").hidden = true;
    podEdit = p || null; pf.hidden = false; pf.reset();
    $("pod-ft").textContent = p ? "Редагувати подію" : "Нова подія";
    if (p) { pf.nazva.value = p.nazva; pf.pochatok.value = toLocal(p.pochatok); pf.kinets.value = toLocal(p.kinets); pf.mistse.value = p.mistse; pf.mists.value = p.mists || 0; pf.opys.value = p.opys; pf.znak.value = p.znak; pf.publ.checked = p.publ !== false; }
    podFoto.postavyty(p && p.foto); podKolir = (p && p.kolir) || "sun"; paintKol();
    pf.scrollIntoView({ behavior: "smooth", block: "start" }); pf.nazva.focus();
  }
  $("pod-new").addEventListener("click", function () { openPod(null); });
  $("pod-cancel").addEventListener("click", function () { pf.hidden = true; });
  $("pod-ref").addEventListener("click", loadPod);
  pf.addEventListener("submit", function (e) {
    e.preventDefault(); if (fotoIde(podFoto)) return;
    var b = pf.querySelector("[type=submit]"); b.disabled = true;
    var p = { id: podEdit ? podEdit.id : "", nazva: pf.nazva.value.trim(), pochatok: new Date(pf.pochatok.value).getTime(), kinets: pf.kinets.value ? new Date(pf.kinets.value).getTime() : 0,
      mistse: pf.mistse.value.trim(), mists: +pf.mists.value || 0, opys: pf.opys.value.trim(), znak: pf.znak.value.trim(), kolir: podKolir, publ: pf.publ.checked, foto: podFoto.znach() };
    call({ a: "podiia", podiia: p }).then(function (j) {
      b.disabled = false;
      if (!j || !j.ok) throw new Error((j && j.message) || "");
      pf.hidden = true; toast(podEdit ? "Подію оновлено ✓" : "Подію додано в афішу 🎟️"); loadPod();
    }).catch(function (er) { b.disabled = false; toast("Не вдалося зберегти" + (er && er.message ? ": " + er.message : "")); });
  });
  function loadPod() {
    if (demo) { emptyLi($("pod-list"), "", "Афіша запрацює, коли підключено сервер."); return; }
    emptyLi($("pod-list"), "", "Завантажую…");
    call({ a: "podiiAdmin" }).then(function (j) { podList = (j && j.podii) || []; renderPod(); }).catch(function () { emptyLi($("pod-list"), "", "Не вдалося завантажити події."); });
  }
  function renderPod() {
    var ul = $("pod-list"); ul.innerHTML = "";
    if (!podList.length) { emptyLi(ul, "Подій ще немає", "Натисніть «Нова подія», щоб додати першу в афішу."); return; }
    podList.forEach(function (p) {
      var past = (p.kinets || p.pochatok + 2 * 36e5) < Date.now();
      var li = el("li", "xi" + (p.publ === false || past ? " off" : ""));
      var ic = el("span", "ic", p.znak || "🎟️"); ic.style.setProperty("--c", KOLMAP[p.kolir] || "#FFC93C"); fotoIc(ic, p.foto); li.appendChild(ic);
      var t = el("div");
      var bt = el("b"); if (p.publ === false) bt.appendChild(el("span", "tag", "чернетка")); if (past) bt.appendChild(el("span", "tag", "минула")); bt.appendChild(document.createTextNode(p.nazva)); t.appendChild(bt);
      t.appendChild(el("small", "", when(p.pochatok) + (p.mistse ? " · " + p.mistse : "")));
      t.appendChild(el("span", "cnt", "🙋 " + p.pryidut + (p.mists ? " з " + p.mists : "") + " " + pl(p.pryidut, "записався", "записалися", "записалися")));
      li.appendChild(t);
      var ac = el("div", "acts");
      var ed = el("button", "", "Змінити"); ed.type = "button"; ed.addEventListener("click", function () { openPod(p); });
      var dl = el("button", "no", "Видалити"); dl.type = "button";
      dl.addEventListener("click", function () {
        if (dl.dataset.sure !== "1") { dl.dataset.sure = "1"; dl.textContent = "Точно видалити?"; setTimeout(function () { dl.dataset.sure = ""; dl.textContent = "Видалити"; }, 4000); return; }
        call({ a: "podiiaVydalyty", id: p.id }).then(function (j) { if (!j || !j.ok) throw 0; toast("Подію видалено"); loadPod(); }).catch(function () { toast("Не вдалося видалити"); });
      });
      var cp = el("button", "", "Повторити"); cp.type = "button"; cp.title = "Створити таку саму подію з новою датою";
      cp.addEventListener("click", function () { openPod(p); podEdit = null; $("pod-ft").textContent = "Нова подія за зразком"; pf.pochatok.value = pf.kinets.value = ""; pf.publ.checked = true; pf.pochatok.focus(); });
      if (p.pochatok < Date.now() && p.halereia) { var ft = el("button", "ok", p.halereia.length ? "Фото (" + p.halereia.length + ")" : "Фото з події"); ft.type = "button"; ft.addEventListener("click", function () { openHal(p); }); ac.appendChild(ft); }
      ac.appendChild(ed); ac.appendChild(cp); ac.appendChild(dl); li.appendChild(ac);
      ul.appendChild(li);
    });
  }
  // Альбом події: кожна зміна зберігається одразу
  var halP = null, halL = [], halZ = Promise.resolve(), halIde = 0;
  function openHal(p) { if (halIde) { toast("Зачекайте, фото ще зберігаються"); return; } halP = p; halL = p.halereia.slice(); pf.hidden = true; $("hal-form").hidden = false; $("hal-t").textContent = "Фото: " + p.nazva; $("hal-p").value = p.pidsumok || ""; $("hal-s").textContent = ""; drawHal(); $("hal-form").scrollIntoView({ behavior: "smooth", block: "start" }); $("hal-t").focus({ preventScroll: true }); }
  function saveHal() {
    var p = halP, L = halL.slice(), t = $("hal-p").value.trim();
    var r = halZ.then(function () { return call({ a: "halereia", id: p.id, halereia: L, pidsumok: t }); }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.message) || ""); p.halereia = L; p.pidsumok = t; });
    halZ = r.catch(function () {}); return r;
  }
  function pomHal(e) { $("hal-s").textContent = "Не вдалося зберегти" + (e && e.message ? ": " + e.message : ". Перевірте інтернет"); }
  function drawHal() {
    var ul = $("hal-l"); ul.innerHTML = "";
    halL.forEach(function (r, i) {
      var li = el("li"), im = FOTO.img(r, "Фото " + (i + 1)), d = el("div"), a = el("button", "", i ? "Першим" : "Головне"), x = el("button", "no", "Видалити"); a.type = x.type = "button"; a.disabled = !i; if (im) li.appendChild(im);
      a.addEventListener("click", function () { halL.splice(halL.indexOf(r), 1); halL.unshift(r); drawHal(); saveHal().catch(pomHal); });
      x.addEventListener("click", function () { if (x.dataset.sure !== "1") { x.dataset.sure = "1"; x.textContent = "Точно?"; setTimeout(function () { x.dataset.sure = ""; x.textContent = "Видалити"; }, 4000); return; } halL.splice(halL.indexOf(r), 1); drawHal(); saveHal().catch(pomHal); });
      d.appendChild(a); d.appendChild(x); li.appendChild(d); ul.appendChild(li);
    });
  }
  $("hal-i").addEventListener("change", function () {
    var F = [].slice.call(this.files), p = halP, vs = F.length, n = 0, bad = []; this.value = ""; if (!vs) return;
    var mis = 24 - halL.length; if (vs > mis) { F = F.slice(0, Math.max(0, mis)); bad.push("в альбомі вміщається 24 фото"); }
    halIde++; $("hal-ok").disabled = $("hal-i").disabled = true;
    F.reduce(function (z, f) {
      return z.then(function () { $("hal-s").textContent = "Зберігаю фото " + (++n) + " з " + F.length + "…"; return FOTO.zavantazhyty(f, call).then(function (r) { if (halP !== p) return; halL.push(r); drawHal(); return saveHal(); }).catch(function (e) { bad.push(f.name + ": " + ((e && e.message) || "не вдалося")); }); });
    }, Promise.resolve()).then(function () { halIde--; $("hal-ok").disabled = $("hal-i").disabled = false; $("hal-s").textContent = bad.length ? "Не все додано: " + bad.join("; ") : "Фото збережено ✓"; });
  });
  $("hal-ok").addEventListener("click", function () { var b = this; b.disabled = true; saveHal().then(function () { $("hal-form").hidden = true; toast("Альбом збережено. На сайті він з'явиться за хвилину ✓"); renderPod(); }).catch(pomHal).then(function () { b.disabled = false; }); });

  /* ----- Дописи: подяки й оголошення ----- */
  var dopList = [], dopTab = "очікує";
  function loadDop() {
    if (demo) { emptyLi($("dop-list"), "", "Дописи з'являться, коли підключено сервер."); return; }
    emptyLi($("dop-list"), "", "Завантажую…");
    call({ a: "dopysyAdmin" }).then(function (j) { dopList = (j && j.dopysy) || []; renderDop(); }).catch(function () { emptyLi($("dop-list"), "", "Не вдалося завантажити дописи."); });
  }
  function dopBadge() { var n = dopList.filter(function (d) { return d.status === "очікує"; }).length; $("dop-n").hidden = !n; $("dop-n").textContent = n; }
  $("dop-ref").addEventListener("click", loadDop);
  $("dop-tabs").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; dopTab = b.dataset.t; $("dop-tabs").querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); renderDop(); });
  function renderDop() {
    dopBadge();
    var ul = $("dop-list"); ul.innerHTML = "";
    var list = dopList.filter(function (d) { return d.status === dopTab; });
    if (!list.length) { emptyLi(ul, dopTab === "очікує" ? "Усе перевірено ✨" : "Тут порожньо", dopTab === "очікує" ? "Нові подяки й оголошення з'являться тут." : ""); return; }
    list.forEach(function (d) {
      var li = el("li", "xi");
      var ic = el("span", "ic", d.typ === "podyaka" ? "💛" : "📌"); ic.style.setProperty("--c", d.typ === "podyaka" ? "#FFC93C" : "#8FE0C6"); fotoIc(ic, d.foto); li.appendChild(ic);
      var t = el("div");
      var bt = el("b"); bt.appendChild(el("span", "tag", d.typ === "podyaka" ? "Подяка" : "Оголошення")); if (d.kat) bt.appendChild(el("span", "tag", (d.typ === "podyaka" ? "Кому: " : "") + d.kat)); bt.appendChild(document.createTextNode(d.vid || "без підпису")); t.appendChild(bt);
      t.appendChild(el("small", "", when(d.koly) + (d.kontakt ? " · контакт: " + d.kontakt : "") + (d.do ? " · діє до " + new Date(d.do).toLocaleDateString("uk-UA") : "")));
      t.appendChild(el("p", "", d.tekst));
      li.appendChild(t);
      var ac = el("div", "acts");
      function setS(s, msg) {
        var old = d.status; d.status = s; renderDop();
        call({ a: "dopysStatus", id: d.id, status: s }).then(function (j) { if (!j || !j.ok) throw 0; toast(msg, function () { call({ a: "dopysStatus", id: d.id, status: old }).then(function () { d.status = old; renderDop(); }); }); })
          .catch(function () { d.status = old; renderDop(); toast("Не вдалося зберегти"); });
      }
      if (d.status !== "схвалено") { var ok = el("button", "ok", "Показати на сайті"); ok.type = "button"; ok.addEventListener("click", function () { setS("схвалено", d.typ === "podyaka" ? "Подяка на стіні 💛" : "Оголошення на дошці 📌"); }); ac.appendChild(ok); }
      if (d.status !== "відхилено") { var no = el("button", "no", "Відхилити"); no.type = "button"; no.addEventListener("click", function () { setS("відхилено", "Допис відхилено"); }); ac.appendChild(no); }
      if (d.status !== "очікує") { var bk = el("button", "", "На перевірку"); bk.type = "button"; bk.addEventListener("click", function () { setS("очікує", "Повернуто на перевірку"); }); ac.appendChild(bk); }
      var edb = el("button", "", "✏️ Змінити"); edb.type = "button";
      edb.addEventListener("click", function () {
        if (t.querySelector(".ed")) return;
        var f = el("form", "ed");
        var ta = el("textarea"); ta.rows = 4; ta.value = d.tekst; ta.maxLength = d.typ === "podyaka" ? 600 : 1000; f.appendChild(ta);
        var r2 = el("div", "row2");
        var iv = el("input"); iv.placeholder = "Підпис"; iv.value = d.vid; iv.maxLength = 60; r2.appendChild(iv);
        var ik = el("input"); ik.placeholder = d.typ === "podyaka" ? "Кому" : "Категорія"; ik.value = d.kat; ik.maxLength = 30; r2.appendChild(ik);
        f.appendChild(r2);
        var ic = null; if (d.typ !== "podyaka") { ic = el("input"); ic.placeholder = "Контакт"; ic.value = d.kontakt; ic.maxLength = 120; f.appendChild(ic); }
        var df = d.typ === "podyaka" ? null : FOTO.pole({ label: "Фото до оголошення", znach: d.foto, post: call }); if (df) f.appendChild(df);
        var a2 = el("div", "acts2"), sv = el("button", "ok", "Зберегти"), cn = el("button", "", "Скасувати"); sv.type = "submit"; cn.type = "button";
        cn.addEventListener("click", function () { f.remove(); }); a2.appendChild(sv); a2.appendChild(cn); f.appendChild(a2);
        f.addEventListener("submit", function (ev) {
          ev.preventDefault(); if (df && fotoIde(df)) return; sv.disabled = true;
          var upd = { a: "dopysRedahuvaty", foto: df ? df.znach() : undefined, id: d.id, tekst: ta.value.trim(), vid: iv.value.trim(), kat: ik.value.trim(), kontakt: ic ? ic.value.trim() : d.kontakt };
          call(upd).then(function (j) { if (!j || !j.ok) throw new Error((j && j.message) || ""); d.tekst = upd.tekst; d.vid = upd.vid; d.kat = upd.kat; d.kontakt = upd.kontakt; if (df) d.foto = upd.foto; renderDop(); toast("Допис оновлено ✓"); })
            .catch(function (er) { sv.disabled = false; toast("Не вдалося зберегти" + (er && er.message ? ": " + er.message : "")); });
        });
        t.appendChild(f); ta.focus();
      });
      var dlb = el("button", "no", "🗑 Видалити"); dlb.type = "button";
      dlb.addEventListener("click", function () {
        if (dlb.dataset.sure !== "1") { dlb.dataset.sure = "1"; dlb.textContent = "Точно видалити?"; setTimeout(function () { dlb.dataset.sure = ""; dlb.textContent = "🗑 Видалити"; }, 4000); return; }
        li.classList.add("gone");
        call({ a: "dopysVydalyty", id: d.id }).then(function (j) { if (!j || !j.ok) throw 0; dopList = dopList.filter(function (x) { return x.id !== d.id; }); setTimeout(renderDop, 450); toast("Допис видалено назавжди"); })
          .catch(function () { li.classList.remove("gone"); toast("Не вдалося видалити"); });
      });
      ac.appendChild(edb); ac.appendChild(dlb);
      li.appendChild(ac);
      ul.appendChild(li);
    });
  }

  /* ----- Список бажань ----- */
  var bzhList = [], bzhEdit = null, bf = $("bzh-form");
  var bzhFoto = fotoPole(bf, "Фото (необов'язково)", "Наприклад, який саме пуфик потрібен");
  function openBzh(b) {
    bzhEdit = b || null; bf.hidden = false; bf.reset();
    $("bzh-ft").textContent = b ? "Редагувати бажання" : "Нове бажання";
    bzhFoto.postavyty(b && b.foto);
    if (b) { bf.nazva.value = b.nazva; bf.opys.value = b.opys; bf.treba.value = b.treba; bf.ye.value = b.ye; bf.znak.value = b.znak; bf.poriadok.value = b.poriadok; bf.publ.checked = b.publ !== false; }
    bf.scrollIntoView({ behavior: "smooth", block: "start" }); bf.nazva.focus();
  }
  $("bzh-new").addEventListener("click", function () { openBzh(null); });
  $("bzh-cancel").addEventListener("click", function () { bf.hidden = true; });
  $("bzh-ref").addEventListener("click", loadBzh);
  function saveBzh(b) { return call({ a: "bazhannia", bazhannia: b }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.message) || ""); return j; }); }
  bf.addEventListener("submit", function (e) {
    e.preventDefault();
    if (fotoIde(bzhFoto)) return;
    var btn = bf.querySelector("[type=submit]"); btn.disabled = true;
    saveBzh({ id: bzhEdit ? bzhEdit.id : "", nazva: bf.nazva.value.trim(), opys: bf.opys.value.trim(), treba: +bf.treba.value || 1, ye: +bf.ye.value || 0, znak: bf.znak.value.trim(), poriadok: +bf.poriadok.value || 0, publ: bf.publ.checked, foto: bzhFoto.znach() })
      .then(function () { btn.disabled = false; bf.hidden = true; toast(bzhEdit ? "Збережено ✓" : "Бажання додано 🎁"); loadBzh(); })
      .catch(function (er) { btn.disabled = false; toast("Не вдалося зберегти" + (er && er.message ? ": " + er.message : "")); });
  });
  function loadBzh() {
    if (demo) { emptyLi($("bzh-list"), "", "Список запрацює, коли підключено сервер."); return; }
    emptyLi($("bzh-list"), "", "Завантажую…");
    call({ a: "bazhanniaAdmin" }).then(function (j) { bzhList = (j && j.bazhannia) || []; renderBzh(); renderDopom((j && j.dopomoha) || []); }).catch(function () { emptyLi($("bzh-list"), "", "Не вдалося завантажити."); });
  }
  function renderBzh() {
    var ul = $("bzh-list"); ul.innerHTML = "";
    if (!bzhList.length) { emptyLi(ul, "Список порожній", "Додайте те, що потрібно простору: пуфики, проєктор, настільні ігри…"); return; }
    bzhList.forEach(function (b) {
      var li = el("li", "xi" + (b.publ === false ? " off" : ""));
      var ic = el("span", "ic", b.znak || "🎁"); ic.style.setProperty("--c", b.ye >= b.treba ? "#DAF767" : "#FFC93C"); fotoIc(ic, b.foto); li.appendChild(ic);
      var t = el("div");
      var bt = el("b"); if (b.publ === false) bt.appendChild(el("span", "tag", "приховано")); bt.appendChild(document.createTextNode(b.nazva)); t.appendChild(bt);
      if (b.opys) t.appendChild(el("small", "", b.opys));
      var cnt = el("div", "dctl"); cnt.style.marginTop = ".5rem";
      var mi = el("button", "step", "−"), inp = el("input"), pv = el("button", "step", "+"), st = el("span", "st", "є з " + b.treba);
      mi.type = pv.type = "button"; inp.type = "number"; inp.min = "0"; inp.value = b.ye; inp.setAttribute("aria-label", "Скільки вже є: " + b.nazva);
      var tm;
      var setV = function (v) { b.ye = Math.max(0, Math.round(+v || 0)); inp.value = b.ye; st.textContent = "…"; clearTimeout(tm); tm = setTimeout(function () { saveBzh(b).then(function () { st.textContent = b.ye >= b.treba ? "є все! ✨" : "є з " + b.treba; ic.style.setProperty("--c", b.ye >= b.treba ? "#DAF767" : "#FFC93C"); }).catch(function () { st.textContent = "Помилка"; }); }, 600); };
      mi.addEventListener("click", function () { setV(b.ye - 1); }); pv.addEventListener("click", function () { setV(b.ye + 1); }); inp.addEventListener("change", function () { setV(inp.value); });
      cnt.appendChild(mi); cnt.appendChild(inp); cnt.appendChild(pv); cnt.appendChild(st);
      t.appendChild(cnt);
      li.appendChild(t);
      var ac = el("div", "acts");
      var ed = el("button", "", "Змінити"); ed.type = "button"; ed.addEventListener("click", function () { openBzh(b); });
      var dl = el("button", "no", "Видалити"); dl.type = "button";
      dl.addEventListener("click", function () {
        if (dl.dataset.sure !== "1") { dl.dataset.sure = "1"; dl.textContent = "Точно видалити?"; setTimeout(function () { dl.dataset.sure = ""; dl.textContent = "Видалити"; }, 4000); return; }
        call({ a: "bazhanniaVydalyty", id: b.id }).then(function (j) { if (!j || !j.ok) throw 0; toast("Видалено"); loadBzh(); }).catch(function () { toast("Не вдалося видалити"); });
      });
      ac.appendChild(ed); ac.appendChild(dl); li.appendChild(ac);
      ul.appendChild(li);
    });
  }
  function renderDopom(list) {
    var ul = $("dopom-list"); ul.innerHTML = "";
    if (!list.length) { emptyLi(ul, "", "Поки ніхто не відгукнувся. Коли хтось натисне «Я можу допомогти», ви побачите це тут і отримаєте лист."); return; }
    list.forEach(function (d) {
      var li = el("li", "xi"); var ic = el("span", "ic", "🤝"); ic.style.setProperty("--c", "#8FE0C6"); li.appendChild(ic);
      var t = el("div"); t.appendChild(el("b", "", d.imia + " → " + d.shcho)); t.appendChild(el("small", "", when(d.koly) + " · " + d.kontakt)); if (d.povidomlennia) t.appendChild(el("p", "", d.povidomlennia));
      li.appendChild(t); ul.appendChild(li);
    });
  }
  // Лічильник непрочитаних дописів на вкладці
  function pingDop() { if (demo || !pass) return; call({ a: "dopysyAdmin" }).then(function (j) { if (j && j.ok) { dopList = j.dopysy || []; dopBadge(); } }).catch(function () {}); }
  setTimeout(pingDop, 1500);


  /* ----- Медіакуток ----- */
  var medList = [], medEdit = null, medKolir = "cobalt", mf = $("med-form"), mclr = mf.querySelector(".clr");
  KOL.forEach(function (k) { var b = el("button"); b.type = "button"; b.style.setProperty("--c", k[1]); b.dataset.k = k[0]; b.setAttribute("aria-label", "Колір " + k[0]); b.addEventListener("click", function () { medKolir = k[0]; paintMK(); }); mclr.appendChild(b); });
  function paintMK() { mclr.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.k === medKolir)); }); }
  function pv() { $("med-pv").innerHTML = (window.TEKST ? TEKST.render(mf.tekst.value) : "") || '<p style="opacity:.5">Тут буде попередній перегляд</p>'; }
  mf.tekst.addEventListener("input", pv);
  $("med-tb").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var ta = mf.tekst, s0 = ta.selectionStart, s1 = ta.selectionEnd, sel = ta.value.slice(s0, s1), ins;
    var m = b.dataset.m;
    if (m === "b") ins = "**" + (sel || "жирний текст") + "**";
    else if (m === "i") ins = "*" + (sel || "курсив") + "*";
    else if (m === "h") ins = "\n\n## " + (sel || "Підзаголовок") + "\n\n";
    else if (m === "l") ins = "\n- " + (sel || "пункт") + "\n- \n";
    else if (m === "q") ins = "\n\n> " + (sel || "Цитата") + "\n\n";
    else if (m === "a") { var u = prompt("Посилання (https://…)"); if (!u) return; ins = "[" + (sel || "текст посилання") + "](" + u.trim() + ")"; }
    else if (m === "p") { var fi = el("input"); fi.type = "file"; fi.accept = "image/*"; fi.addEventListener("change", function () { fotoVTekst(fi.files[0], s0, s1); }); fi.click(); return; }
    ta.setRangeText(ins, s0, s1, "end"); ta.focus(); pv();
  });
  var medFoto = fotoPole(mf, "Обкладинка статті", "Натисніть або перетягніть сюди. Якщо на фото є діти, потрібна згода батьків");
  // Вставити фото просто в текст: кнопка, перетягування або Ctrl+V
  function fotoVTekst(file, s0, s1) {
    if (!file) return; var ta = mf.tekst, mark = "[фото завантажується " + Math.random().toString(36).slice(2, 6) + "]";
    ta.setRangeText("\n\n" + mark + "\n\n", s0, s1, "end"); pv();
    var sb = mf.querySelector("[type=submit]"); sb.disabled = true; toast("Додаю фото в статтю…");
    FOTO.zavantazhyty(file, call).then(function (r) { ta.value = ta.value.replace(mark, "![](" + r + ")"); pv(); toast("Фото додано ✓ Підпис можна вписати між дужками [ ]"); }, function (x) { ta.value = ta.value.replace(mark, ""); pv(); toast("Не вдалося додати фото" + (x && x.message ? ": " + x.message : "")); }).then(function () { sb.disabled = false; chern(); });
  }
  mf.tekst.addEventListener("dragover", function (e) { e.preventDefault(); });
  mf.tekst.addEventListener("drop", function (e) { var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) { e.preventDefault(); fotoVTekst(f, mf.tekst.selectionStart, mf.tekst.selectionEnd); } });
  mf.tekst.addEventListener("paste", function (e) { var f = e.clipboardData && e.clipboardData.files[0]; if (f && /^image/.test(f.type)) { e.preventDefault(); fotoVTekst(f, mf.tekst.selectionStart, mf.tekst.selectionEnd); } });
  // Чернетка нової статті зберігається на пристрої, щоб текст не зник, якщо закрити вкладку
  function chern() { if (medEdit || mf.hidden) return; try { var o = { nazva: mf.nazva.value, anons: mf.anons.value, rubryka: mf.rubryka.value, avtor: mf.avtor.value, tekst: mf.tekst.value, znak: mf.znak.value }; if (o.nazva || o.tekst) localStorage.setItem("med-chernetka", JSON.stringify(o)); } catch (e) {} }
  function bezChern() { try { localStorage.removeItem("med-chernetka"); } catch (e) {} }
  mf.addEventListener("input", chern);
  function openMed(a) {
    medEdit = a || null; mf.hidden = false; mf.reset();
    $("med-ft").textContent = a ? "Редагувати статтю" : "Нова стаття";
    if (a) { mf.nazva.value = a.nazva; mf.anons.value = a.anons; mf.rubryka.value = a.rubryka; mf.avtor.value = a.avtor; mf.znak.value = a.znak; mf.tekst.value = a.tekst; mf.publ.checked = a.publ !== false; mf.koly.value = toLocal(a.data); }
    medFoto.postavyty(a && a.obkl);
    if (!a) { var ch; try { ch = JSON.parse(localStorage.getItem("med-chernetka")); } catch (e) {} if (ch) { Object.keys(ch).forEach(function (k) { if (mf[k]) mf[k].value = ch[k]; }); toast("Відновлено незбережену чернетку", function () { bezChern(); mf.reset(); pv(); }); $("undo").textContent = "Почати з нуля"; } }
    medKolir = (a && a.kolir) || "cobalt"; paintMK(); pv();
    mf.scrollIntoView({ behavior: "smooth", block: "start" }); mf.nazva.focus();
  }
  $("med-new").addEventListener("click", function () { openMed(null); });
  $("med-cancel").addEventListener("click", function () { mf.hidden = true; });
  $("med-ref").addEventListener("click", loadMed);
  mf.addEventListener("submit", function (e) {
    e.preventDefault();
    if (fotoIde(medFoto)) return;
    var b = mf.querySelector("[type=submit]"); b.disabled = true;
    var st = { id: medEdit ? medEdit.id : "", nazva: mf.nazva.value.trim(), anons: mf.anons.value.trim(), rubryka: mf.rubryka.value.trim(), avtor: mf.avtor.value.trim(), obkl: medFoto.znach(),
      znak: mf.znak.value.trim(), kolir: medKolir, tekst: mf.tekst.value, publ: mf.publ.checked, data: mf.koly.value ? (medEdit && mf.koly.value === toLocal(medEdit.data) ? medEdit.data : new Date(mf.koly.value).getTime()) : 0 };
    call({ a: "stattia", stattia: st }).then(function (j) {
      b.disabled = false; if (!j || !j.ok) throw new Error((j && j.message) || "");
      if (!medEdit) bezChern(); mf.hidden = true; toast(medEdit ? "Статтю оновлено ✓" : st.data > Date.now() && st.publ ? "Заплановано: вийде " + when(st.data) + " ✓" : "Статтю опубліковано 📰"); loadMed();
    }).catch(function (er) { b.disabled = false; toast("Не вдалося зберегти" + (er && er.message ? ": " + er.message : "")); });
  });
  function loadMed() {
    if (demo) { emptyLi($("med-list"), "", "Медіакуток запрацює, коли підключено сервер."); return; }
    emptyLi($("med-list"), "", "Завантажую…");
    call({ a: "stattiAdmin" }).then(function (j) { medList = (j && j.statti) || []; renderMed(); }).catch(function () { emptyLi($("med-list"), "", "Не вдалося завантажити статті."); });
  }
  function renderMed() {
    var ul = $("med-list"); ul.innerHTML = "";
    if (!medList.length) { emptyLi(ul, "Статей ще немає", "Натисніть «Нова стаття», щоб написати першу."); return; }
    medList.forEach(function (a) {
      var li = el("li", "xi" + (a.publ === false ? " off" : ""));
      var ic = el("span", "ic", a.znak || "📰"); ic.style.setProperty("--c", KOLMAP[a.kolir] || "#8496FF"); fotoIc(ic, a.obkl); li.appendChild(ic);
      var t = el("div"); var bt = el("b"); if (a.publ === false) bt.appendChild(el("span", "tag", "чернетка")); if (a.publ !== false && a.data > Date.now()) bt.appendChild(el("span", "tag", "вийде згодом")); if (a.rubryka) bt.appendChild(el("span", "tag", a.rubryka)); bt.appendChild(document.createTextNode(a.nazva)); t.appendChild(bt);
      t.appendChild(el("small", "", when(a.data) + (a.avtor ? " · " + a.avtor : "") + " · " + (window.TEKST ? TEKST.chas(a.tekst) : 1) + " хв читання"));
      li.appendChild(t);
      var ac = el("div", "acts");
      var vw = el("a", "", "Відкрити"); vw.href = "media.html?s=" + a.id; vw.target = "_blank"; vw.style.cssText = "border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:.35rem .8rem;font-size:.85rem;font-weight:600;color:#fff;text-decoration:none";
      var ed = el("button", "", "Змінити"); ed.type = "button"; ed.addEventListener("click", function () { openMed(a); });
      var dl = el("button", "no", "Видалити"); dl.type = "button";
      dl.addEventListener("click", function () {
        if (dl.dataset.sure !== "1") { dl.dataset.sure = "1"; dl.textContent = "Точно видалити?"; setTimeout(function () { dl.dataset.sure = ""; dl.textContent = "Видалити"; }, 4000); return; }
        call({ a: "stattiaVydalyty", id: a.id }).then(function (j) { if (!j || !j.ok) throw 0; toast("Статтю видалено"); loadMed(); }).catch(function () { toast("Не вдалося видалити"); });
      });
      ac.appendChild(vw); ac.appendChild(ed); ac.appendChild(dl); li.appendChild(ac);
      ul.appendChild(li);
    });
  }

  /* ----- Партнери ----- */
  var parEdit = null, rf = $("par-form"), parFoto = fotoPole(rf, "Логотип або фото", "Натисніть або перетягніть сюди");
  function openPar(x) {
    parEdit = x || null; rf.hidden = false; rf.reset(); parFoto.postavyty(x && x.foto); $("par-ft").textContent = x ? "Редагувати партнера" : "Новий партнер";
    if (x) { rf.nazva.value = x.nazva; rf.opys.value = x.opys; rf.posylannia.value = x.posylannia; rf.poriadok.value = x.poriadok; rf.publ.checked = x.publ !== false; }
    rf.scrollIntoView({ behavior: "smooth", block: "start" }); rf.nazva.focus();
  }
  $("par-new").addEventListener("click", function () { openPar(null); });
  $("par-cancel").addEventListener("click", function () { rf.hidden = true; });
  rf.addEventListener("submit", function (e) {
    e.preventDefault(); if (fotoIde(parFoto)) return; var b = rf.querySelector("[type=submit]"); b.disabled = true;
    call({ a: "partner", partner: { id: parEdit ? parEdit.id : "", nazva: rf.nazva.value.trim(), opys: rf.opys.value.trim(), posylannia: rf.posylannia.value.trim(), poriadok: +rf.poriadok.value || 0, publ: rf.publ.checked, foto: parFoto.znach() } })
      .then(function (j) { b.disabled = false; if (!j || !j.ok) throw new Error((j && j.message) || ""); rf.hidden = true; toast(parEdit ? "Збережено ✓" : "Партнера додано 🤝"); loadPar(); })
      .catch(function (er) { b.disabled = false; toast("Не вдалося зберегти" + (er && er.message ? ": " + er.message : "")); });
  });
  function loadPar() {
    var ul = $("par-list"); emptyLi(ul, "", "Завантажую…");
    call({ a: "partneryAdmin" }).then(function (j) {
      if (!j || !j.ok) throw 0; ul.innerHTML = "";
      if (!j.partnery.length) { emptyLi(ul, "Партнерів ще немає", "Додайте першого: назва, логотип і за що дякуєте."); return; }
      j.partnery.forEach(function (x) {
        var li = el("li", "xi" + (x.publ === false ? " off" : "")), ic = el("span", "ic", "🤝"), t = el("div"), bt = el("b"); ic.style.setProperty("--c", "#8FE0C6"); fotoIc(ic, x.foto); li.appendChild(ic);
        if (x.publ === false) bt.appendChild(el("span", "tag", "приховано")); bt.appendChild(document.createTextNode(x.nazva)); t.appendChild(bt); if (x.opys) t.appendChild(el("small", "", x.opys)); li.appendChild(t);
        var ac = el("div", "acts"), ed = el("button", "", "Змінити"), dl = el("button", "no", "Видалити"); ed.type = dl.type = "button"; ed.addEventListener("click", function () { openPar(x); });
        dl.addEventListener("click", function () {
          if (dl.dataset.sure !== "1") { dl.dataset.sure = "1"; dl.textContent = "Точно видалити?"; setTimeout(function () { dl.dataset.sure = ""; dl.textContent = "Видалити"; }, 4000); return; }
          call({ a: "partnerVydalyty", id: x.id }).then(function (q) { if (!q || !q.ok) throw 0; toast("Видалено"); loadPar(); }).catch(function () { toast("Не вдалося видалити"); });
        });
        ac.appendChild(ed); ac.appendChild(dl); li.appendChild(ac); ul.appendChild(li);
      });
    }).catch(function () { emptyLi(ul, "", "Не вдалося завантажити партнерів."); });
  }

  /* ----- Відгуки й пропозиції ----- */
  var vidD = null, vidT = "v", FC = { 1: "😕", 2: "😐", 3: "🙂", 4: "😄", 5: "🤩" };
  function vidNovi() { return vidD ? vidD.vidhuky.concat(vidD.propozytsii).filter(function (x) { return x.status === "нове"; }).length : 0; }
  function vidBadge() { var n = vidNovi(); $("vid-n").hidden = !n; $("vid-n").textContent = n; }
  function getVid() { return call({ a: "zvernennia" }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.message) || ""); vidD = j; vidBadge(); return j; }); }
  function loadVid() { if (!vidD) emptyLi($("vid-list"), "", "Завантажую…"); getVid().then(renderVid).catch(function () { emptyLi($("vid-list"), "", "Не вдалося завантажити. Натисніть «Оновити»."); }); }
  $("vid-ref").addEventListener("click", loadVid);
  $("vid-tabs").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; vidT = b.dataset.t; $("vid-tabs").querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); renderVid(); });
  function renderVid() {
    var ul = $("vid-list"), v = vidT === "v", L = vidD ? (v ? vidD.vidhuky : vidD.propozytsii) : []; ul.innerHTML = "";
    if (!L.length) { emptyLi(ul, v ? "Відгуків ще немає" : "Пропозицій ще немає", v ? "Коли хтось напише на головній, відгук з'явиться тут і прийде на пошту." : "Заповнені анкети «Пропозиція активності» з'являться тут і прийдуть на пошту."); return; }
    L.forEach(function (x) {
      var li = el("li", "xi"), ic = el("span", "ic", v ? FC[x.nastrii] || "💬" : "💡"), t = el("div"), b = el("b"); ic.style.setProperty("--c", x.status === "нове" ? "#FFC93C" : "#E7EAFA"); li.appendChild(ic);
      if (x.status !== "прочитано") b.appendChild(el("span", "tag", x.status));
      var nz = v ? x.imia || "Без підпису" : (x.polia.filter(function (p) { return p[0] === "Назва активності"; })[0] || ["", "Пропозиція"])[1];
      if (v) b.appendChild(el("span", "tag", x.typ)); b.appendChild(document.createTextNode(nz)); t.appendChild(b);
      t.appendChild(el("small", "", when(x.koly) + (v && x.kontakt ? ", контакт: " + x.kontakt : "")));
      if (v) { t.appendChild(el("p", "", x.tekst)); if (!x.mozhna) t.appendChild(el("small", "", "Автор не дозволив показувати на сайті")); }
      else { var dl0 = el("dl", "ank"); x.polia.forEach(function (p) { if (p[0] === "Назва активності" || /Згода/.test(p[0])) return; dl0.appendChild(el("dt", "", p[0])); dl0.appendChild(el("dd", "", p[1])); }); t.appendChild(dl0); }
      li.appendChild(t);
      var ac = el("div", "acts");
      function st(txt, s2, cls) { var k = el("button", cls || "", txt); k.type = "button"; k.addEventListener("click", function () { var old = x.status; x.status = s2; vidBadge(); renderVid(); call({ a: v ? "vidhukStatus" : "anketaStatus", id: x.id, status: s2 }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.message) || ""); toast(s2 === "на сайті" ? "Відгук з'явиться на головній за хвилину ✓" : "Збережено ✓"); }).catch(function (er) { x.status = old; vidBadge(); renderVid(); toast("Не вдалося зберегти" + (er && er.message ? ": " + er.message : "")); }); }); ac.appendChild(k); }
      if (x.status === "нове") st("Прочитано", "прочитано", "ok");
      if (v && x.mozhna && x.status !== "на сайті") st("Показати на сайті", "на сайті");
      if (v && x.status === "на сайті") st("Прибрати із сайту", "прочитано");
      if (!v && x.status === "прочитано") st("Беремо в роботу", "у роботі", "ok");
      if (!v && x.status === "у роботі") st("Втілено!", "втілено", "ok");
      var dl = el("button", "no", "Видалити"); dl.type = "button";
      dl.addEventListener("click", function () {
        if (dl.dataset.sure !== "1") { dl.dataset.sure = "1"; dl.textContent = "Точно видалити?"; setTimeout(function () { dl.dataset.sure = ""; dl.textContent = "Видалити"; }, 4000); return; }
        call({ a: v ? "vidhukVydalyty" : "anketaVydalyty", id: x.id }).then(function (j) { if (!j || !j.ok) throw 0; toast("Видалено"); loadVid(); }).catch(function () { toast("Не вдалося видалити"); });
      });
      ac.appendChild(dl); li.appendChild(ac); ul.appendChild(li);
    });
  }

  /* ----- Оформлення для всіх ----- */
  var TEMY = [
    ["auto", "За порою року", "Саме змінюється", "🗓️", "conic-gradient(from 45deg,#8FE0C6 0 25%,#FFC93C 0 50%,#E8793A 0 75%,#8496FF 0)"],
    ["zvychaina", "Звичайне", "Без прикрас", "✨", "linear-gradient(135deg,#2B3FD6,#4B60F2)"],
    ["rizdvo", "Різдво", "Вертепна зоря над засніженим селом", "❄️", "#2B3FD6"],
    ["vesna", "Весна", "Сад у цвіту й метелики", "🌸", "#17705A"],
    ["lito", "Літо", "Море, вітрильник і чайки", "☀️", "#0A6FAE"],
    ["osin", "Осінь", "Золоті пагорби, журавлі летять", "🍁", "#8F3A1C"],
    ["ukraina", "Україна", "Пшениця гойдається, лелеки в небі", "💛", "#0057B8"],
    ["nich", "Зоряна ніч", "Сузір'я оживають від дотику", "🌙", "#2A1F7A"],
    ["kosmos", "Космос", "Ракета, планети й космонавт", "🚀", "#4A1780"],
    ["okean", "Підводний світ", "Медузи сяють, рибки тікають від курсора", "🪼", "#055C78"],
    ["siaivo", "Північне сяйво", "Небо переливається над озером", "🌌", "#0C4A55"],
    ["neon", "Неонове місто", "Вогні, вивіски й захід сонця", "🌆", "#4A0F73"],
    ["soniakhy", "Соняхи", "Квіти повертаються за курсором", "🌻", "#14618C"],
    ["petrykivka", "Петриківка", "Розпис сам розквітає на лаку", "🌺", "#A3142F"],
    ["karpaty", "Карпати", "Світанок, туман і полонина", "⛰️", "#3F4785"],
    ["lis", "Чарівний ліс", "Світлячки й гриби, що сяють", "🍄", "#0F5A49"],
    ["piksel", "Піксельна гра", "Кіт біжить і збирає монетки", "👾", "#4B2CA8"],
    ["sviato", "Свято", "Диско-куля, кульки й танці", "🎈", "#A51A58"]];
  // мініатюри — справжні сцени з sceny.js; під курсором вони оживають
  function temMini(box) {
    function go() {
      var ch = [].slice.call(box.querySelectorAll("button")), tyk = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      (function dali() { var b = ch.shift(); if (!b) return; if (window.SCENY.je(b.dataset.t)) { var c = document.createElement("canvas"), m = window.SCENY.maliuk(c, b.dataset.t, 400, 300); if (m) { var i = b.querySelector("i"); i.textContent = ""; i.appendChild(c); if (!tyk) { b.addEventListener("pointerenter", m.hraty); b.addEventListener("pointerleave", m.stop); } } } setTimeout(dali, 20); })();
    }
    if (window.SCENY) return go();
    var s = document.createElement("script"); s.src = "sceny.js?v=20261216m"; s.onload = go; document.head.appendChild(s);
  }
  function loadNal() {
    var box = $("tem"); box.innerHTML = "";
    TEMY.forEach(function (t) {
      var b = el("button"), i = el("i", "", t[3]), d = el("span", "", t[1]); b.type = "button"; b.dataset.t = t[0]; b.setAttribute("aria-pressed", "false"); i.style.background = t[4]; d.appendChild(el("small", "", t[2])); b.appendChild(i); b.appendChild(d);
      b.addEventListener("click", function () { call({ a: "nalasht", kliuch: "tema", znach: t[0] }).then(function (j) { if (!j || !j.ok) throw 0; paint(t[0]); try { localStorage.setItem("prostir-tema-vsim", t[0]); localStorage.removeItem("prostir-tema"); } catch (e) {} toast("Оформлення «" + t[1] + "» увімкнено для всіх ✓"); }).catch(function () { toast("Не вдалося зберегти"); }); });
      box.appendChild(b);
    });
    temMini(box);
    function paint(v) { box.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.t === v)); }); }
    fetch(API + "?a=nalasht&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) paint(j.tema); }).catch(function () {});
  }

  /* ----- Огляд ----- */
  var RN = AD.nahoroda || { riven: 10, baly: 2 };
  function loadOh() {
    var h = new Date().getHours(); $("oh-t").textContent = h < 5 ? "Доброї ночі!" : h < 11 ? "Доброго ранку!" : h < 18 ? "Добрий день!" : "Добрий вечір!";
    var box = $("oh"); if (demo) { box.textContent = "Огляд запрацює, коли підключено сервер."; return; }
    function cd(cls, n, t, v) { var b = el(v ? "button" : "div", "oh-c " + cls); if (v) { b.type = "button"; b.addEventListener("click", function () { showView(v); }); } if (n != null) b.appendChild(el("b", "", String(n))); if (t) b.appendChild(el("span", "", t)); return b; }
    function go(D) {
      box.innerHTML = "";
      var lw = count("очікує"), dw = (D.dop || []).filter(function (d) { return d.status === "очікує"; }).length, ak = D.ak || [], on = ak.filter(function (a) { return a.onlain; }).length;
      box.appendChild(cd("n3" + (lw ? " uv" : ""), lw, lw ? pl(lw, "лист чекає", "листи чекають", "листів чекають") + " перевірки" : "листів на перевірці", "lysty"));
      box.appendChild(cd("n3" + (dw ? " uv" : ""), D.dop ? dw : "…", dw ? pl(dw, "допис чекає", "дописи чекають", "дописів чекають") + " перевірки" : "дописів на перевірці", "dop"));
      var vw = vidNovi(); box.appendChild(cd("n3" + (vw ? " uv" : ""), vidD ? vw : "…", vw ? pl(vw, "новий відгук", "нові відгуки", "нових відгуків") : "нових відгуків", "vid"));
      box.appendChild(cd("n3", D.ak ? ak.length : "…", pl(ak.length, "учасник", "учасники", "учасників") + " на сайті" + (on ? ", зараз онлайн " + on : ""), "ak"));
      var nx = (D.pod || []).filter(function (p) { return p.publ !== false && (p.kinets || p.pochatok + 72e5) > Date.now(); }).sort(function (a, b) { return a.pochatok - b.pochatok; })[0];
      var s = cd("sh", null, "Найближча подія", "pod"); s.appendChild(el("strong", "", !D.pod ? "Завантажую…" : nx ? nx.nazva : "Подій поки не заплановано")); if (nx) s.appendChild(el("span", "", when(nx.pochatok) + ", " + pl(nx.pryidut, "записалася", "записалися", "записалося") + " " + nx.pryidut + " " + pl(nx.pryidut, "людина", "людини", "людей"))); box.appendChild(s);
      var q = el("div", "oh-c sv"), g = el("div", "oh-b"); q.appendChild(el("h2", "", "Додати на сайт"));
      [["🎟️", "Подію", "pod", function () { openPod(null); }], ["📰", "Статтю", "med", function () { openMed(null); }], ["🤝", "Партнера", "par", function () { openPar(null); }], ["🎁", "Бажання", "bzh", function () { openBzh(null); }]].forEach(function (x) { var b = el("button"); b.type = "button"; b.appendChild(el("i", "", x[0])); b.appendChild(document.createTextNode(x[1])); b.addEventListener("click", function () { showView(x[2]); x[3](); }); g.appendChild(b); });
      q.appendChild(g); box.appendChild(q);
      // хто досяг 10 рівня: +2 бали в рейтинг учасників
      var rw = el("div", "oh-c vs"); rw.appendChild(el("h2", "", RN.riven + " рівень: +" + RN.baly + " бали в рейтинг"));
      var hto = (D.rei || []).filter(function (u) { if (!window.AKAUNT) return false; var s = AKAUNT.stanOsoby(u); return !s.pochesnyi && s.rivenBaly >= RN.riven; });
      if (!hto.length) rw.appendChild(el("span", "", D.rei ? "Поки ніхто не досяг " + RN.riven + " рівня. Щойно хтось дійде, ви побачите його тут." : "Завантажую…"));
      else {
        rw.appendChild(el("span", "", "Додайте їм " + RN.baly + " бали в таблиці рейтингу і натисніть «Нараховано», щоб не додати двічі."));
        var ul = el("ul", "xlist");
        hto.forEach(function (u) {
          var je = !!(u.progres || {}).reit10, li = el("li", "xi"); li.appendChild(AKAUNT.avatar(u)); var t = el("div"); t.appendChild(el("b", "", u.imia)); t.appendChild(el("small", "", (u.login ? "@" + u.login + ", " : "") + "рівень " + AKAUNT.stanOsoby(u).riven)); li.appendChild(t);
          var ac = el("div", "acts"), b = el("button", je ? "" : "ok", je ? "✓ Нараховано" : "Нараховано +" + RN.baly); b.type = "button";
          b.addEventListener("click", function () { b.disabled = true; call({ a: "osobyste", acc: u.id, id: "reit10", znach: je ? 0 : 1 }).then(function (j) { if (!j || !j.ok) throw 0; u.progres = u.progres || {}; if (je) delete u.progres.reit10; else u.progres.reit10 = { z: 1, t: Date.now() }; go(D); }).catch(function () { b.disabled = false; toast("Не вдалося зберегти"); }); });
          ac.appendChild(b); li.appendChild(ac); ul.appendChild(li);
        }); rw.appendChild(ul);
      }
      var rl = el("a", "", "Відкрити таблицю рейтингу"); rl.href = "https://claude.ai/artifact/TiwCXh4nvn7AmhRAj8Jpzp"; rl.target = "_blank"; rl.rel = "noopener"; rw.appendChild(rl); box.appendChild(rw);
    }
    var D = {}; go(D);
    call({ a: "dopysyAdmin" }).then(function (j) { dopList = D.dop = (j && j.dopysy) || []; dopBadge(); go(D); }).catch(function () {});
    getVid().then(function () { go(D); }).catch(function () {});
    call({ a: "podiiAdmin" }).then(function (j) { podList = D.pod = (j && j.podii) || []; go(D); }).catch(function () {});
    call({ a: "akaunty" }).then(function (j) { akList = D.ak = (j && j.spysok) || []; go(D); }).catch(function () {});
    fetch(API + "?a=reityng&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) { D.rei = (j && j.spysok) || []; go(D); }).catch(function () {});
  }

  $("refresh").addEventListener("click", function () {
    var b = this; b.disabled = true; b.textContent = "Оновлюю…";
    load(true).then(function () { b.disabled = false; b.textContent = "Оновити"; });
  });
  setInterval(function () { if (!$("app").hidden && !document.hidden) load(true); }, 30000);

  if (demo) { $("demo").hidden = false; load(false); }
  else if (pass) uviity(pass).then(function (s) { pass = s; return load(false).then(function (ok) { if (ok) savePass(pass); }); })
    .catch(function (x) { if (x instanceof TypeError) { showLogin("Немає зв'язку з сервером"); return; } savePass(""); pass = ""; showLogin(x.message); });
  else showLogin("");
})();
