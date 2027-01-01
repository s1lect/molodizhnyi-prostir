(function () {
  var D = window.DANI || {}, A = window.DOSYAGNENNIA, Z = window.ZNAKY || {};
  var API = String((D.kapsula || {}).adresa || "").trim();
  var apiOk = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(API);
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function pl(n, a, b, c) { var m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); }
  function found(n) { return pl(n, "Знайшла ", "Знайшли ", "Знайшли ") + num(n) + " " + pl(n, "людина", "людини", "людей"); }
  function num(n) { return Math.round(n).toLocaleString("uk-UA"); }
  function day(t) { return new Date(t).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Kyiv" }); }
  var TIERS = {
    bronza: ["#E9A46A", "#8A4E24", "rgba(233,164,106,.55)"], sriblo: ["#E6EBF5", "#8F9BB3", "rgba(230,235,245,.45)"],
    zoloto: ["#FFD84D", "#C9900E", "rgba(255,216,77,.6)"], platyna: ["#9FF3E6", "#4A9FD9", "rgba(159,243,230,.55)"],
    legenda: ["#DAF767", "#FF8870", "rgba(218,247,103,.65)"]
  };
  var ORDER = ["bronza", "sriblo", "zoloto", "platyna", "legenda"];
  var CATS = Object.keys(A.kategorii);
  var data = null; // з сервера
  var mine = function () { return window.PASHALKY ? window.PASHALKY.mine() : []; };

  /* Рівні */
  ORDER.forEach(function (k) {
    var r = A.ryvni[k], c = TIERS[k], t = el("span", "tier");
    t.style.setProperty("--a", c[0]); t.style.setProperty("--b", c[1]); t.style.setProperty("--g", c[2]);
    t.appendChild(el("i")); t.appendChild(el("b", "", r.nazva)); t.appendChild(el("span", "", "+" + r.baly));
    $("tiers").appendChild(t);
  });

  /* Стан кожного досягнення */
  function state(a) {
    var src = a.dzherelo || "admin", tsil = a.tsil || 1, v = 0, date = 0, extra = {};
    var start = new Date(String(D.prostir_z || "").replace(/^(\d{4}-\d{2}-\d{2})$/, "$1T00:00") + (/[zZ]|[+-]\d\d:?\d\d$/.test(D.prostir_z || "") ? "" : ":00+02:00")).getTime();
    if (src === "sait") v = 1;
    else if (src === "vidkryttia") { v = start && Date.now() >= start ? 1 : 0; date = start; }
    else if (src === "dni") { v = start ? Math.max(0, Math.floor((Date.now() - start) / 864e5)) : 0; if (v >= tsil) date = start + tsil * 864e5; }
    else if (src === "komanda") { tsil = +D.mistsia || 14; v = (D.komanda || []).length + (D.koordynator ? 1 : 0); }
    else if (!data) v = 0;
    else if (src === "admin") { var p = data.progres[a.id]; if (p) { v = p.znach; date = p.vidkryto; } }
    else if (src === "kapsula") v = data.kapsula.schvaleno;
    else if (src === "zbulosia") v = data.kapsula.zbulosia;
    else if (src === "vidviduvachi") v = data.vidviduvachiv;
    else if (src === "pashalky") v = A.spysok.filter(function (x) { return x.dzherelo === "pashalka" && data.znakhidky[x.id]; }).length;
    else if (src === "pashalka") { var z = data.znakhidky[a.id]; if (z) { v = 1; date = z.pershyi; extra.n = z.n; } }
    var got = v >= tsil;
    if (src === "admin" && !a.tsil && data && data.progres[a.id]) got = !!data.progres[a.id].vidkryto || v >= 1;
    // Адмін вручну відмітив досягнення (навіть автоматичне)
    var man = data && data.progres[a.id];
    if (man && man.ruchne && src !== "pashalka") { v = man.znach; date = man.vidkryto || date; got = !!man.vidkryto || v >= tsil; }
    var you = src === "pashalka" && mine().indexOf(a.id) >= 0;
    if (src === "pashalka" && you && !got) { got = true; extra.n = extra.n || 1; }
    return { v: Math.min(v, tsil), raw: v, tsil: tsil, got: got, date: date, n: extra.n || 0, you: you, p: Math.min(1, v / tsil) };
  }

  function medal(a, s, big) {
    var c = TIERS[a.ryven] || TIERS.bronza;
    var showSecret = a.sekret && !s.got;
    var m = el("div", "med" + (a.ikonka && !showSecret ? " img" + (a.ryven === "legenda" ? " leg-f" : "") : a.ryven === "legenda" ? " leg" : ""));
    if (a.ikonka && !showSecret) { var img = el("img"); img.src = a.ikonka; img.alt = ""; img.loading = "lazy"; img.decoding = "async"; m.appendChild(img); }
    else m.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true">' + (showSecret ? Z.lock : (Z[a.znak] || Z.trophy)) + "</svg>");
    if (s.got) m.insertAdjacentHTML("beforeend", '<span class="tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>');
    return m;
  }
  function colorize(node, a) {
    var c = TIERS[a.ryven] || TIERS.bronza;
    node.style.setProperty("--a", c[0]); node.style.setProperty("--b", c[1]); node.style.setProperty("--g", c[2]);
  }
  function rarity(s) {
    if (!data || !data.vidviduvachiv) return "";
    var pct = Math.max(s.n, 1) / Math.max(data.vidviduvachiv, 1) * 100;
    return (pct < 1 ? "менше 1" : Math.round(pct)) + "% гостей";
  }

  function card(a, i, prev, sOv) {
    var s = sOv || state(a), r = A.ryvni[a.ryven] || {};
    var li = el("li", "ach " + (s.got ? "got" : "lock"));
    li.id = a.id;
    li.style.setProperty("--dl", Math.min(i, 14) * .03 + "s");
    if (prev && s.got && prev[a.id] === false) li.classList.add("fresh");
    colorize(li, a);
    li.appendChild(medal(a, s));
    var body = el("div");
    var secret = a.sekret && !s.got;
    var head = el("div", "ach-h");
    head.appendChild(el("h3", "", secret ? "Секретне досягнення" : a.nazva));
    body.appendChild(head);
    if (secret) body.appendChild(el("p", "hint", a.pidkazka ? "Підказка: " + a.pidkazka : "Деталі відкриються, щойно хтось його здобуде."));
    else body.appendChild(el("p", "", a.opys));
    var pts = el("div", "pts"); pts.appendChild(el("b", "", "+" + r.baly)); pts.appendChild(el("span", "", r.nazva));
    head.appendChild(pts);
    if (a.tsil || (a.dzherelo === "komanda" && !s.osobyste)) {
      var pr = el("div", "prog"), bar = el("div", "bar"), bi = el("i");
      bar.appendChild(bi); bi.style.setProperty("--p", s.p.toFixed(3)); pr.appendChild(bar);
      var u = a.odynytsi || ["", "", ""];
      var sm = el("small"); sm.appendChild(el("span", "", num(s.raw) + " / " + num(s.tsil) + (u[2] ? " " + pl(s.tsil, u[0], u[1], u[2]) : ""))); sm.appendChild(el("span", "", Math.floor(s.p * 100) + "%"));
      pr.appendChild(sm); body.appendChild(pr);
    }
    var meta = el("div", "meta");
    if (s.osobyste) {
      if (s.got && s.date) meta.appendChild(el("span", "you", "✓ Отримано " + day(s.date)));
      else if (s.got) meta.appendChild(el("span", "you", "✓ Отримано"));
    } else if (a.dzherelo === "pashalka") {
      if (s.got) {
        meta.appendChild(el("span", "", found(s.n)));
        var rr = rarity(s); if (rr) meta.appendChild(el("span", "rar", rr));
        if (s.date) meta.appendChild(el("span", "", "Уперше " + day(s.date)));
      } else meta.appendChild(el("span", "", "Ще ніхто не знайшов. Станьте першим!"));
      if (s.you) meta.appendChild(el("span", "you", "✓ Ви знайшли"));
    } else if (s.got && s.date) meta.appendChild(el("span", "", "Відкрито " + day(s.date)));
    else if (s.got) meta.appendChild(el("span", "", "Відкрито"));
    if (meta.childNodes.length) body.appendChild(meta);
    li.appendChild(body);
    return li;
  }

  /* Фільтри */
  var fCat = "", fStan = "", fSort = "kat", last = null;
  (function () {
    var b = el("button", "chip", "Усі"); b.type = "button"; b.dataset.v = ""; b.setAttribute("aria-pressed", "true"); $("f-cat").appendChild(b);
    CATS.forEach(function (k) { var c = el("button", "chip", A.kategorii[k]); c.type = "button"; c.dataset.v = k; c.setAttribute("aria-pressed", "false"); c.appendChild(el("i", "", "")); $("f-cat").appendChild(c); });
  })();
  function group(id, fn) {
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      $(id).querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      fn(b.dataset.v); render();
    });
  }
  group("f-cat", function (v) { fCat = v; });
  group("f-stan", function (v) { fStan = v; });
  $("f-sort").addEventListener("change", function () { fSort = this.value; render(); });

  function render() {
    var prev = last; last = {};
    var all = A.spysok.map(function (a) { var s = state(a); last[a.id] = s.got; return { a: a, s: s }; });
    // підсумки
    var pts = 0, max = 0, got = 0, eggs = 0, eggsAll = 0;
    all.forEach(function (x) { var b = A.ryvni[x.a.ryven].baly; max += b; if (x.s.got) { pts += b; got++; } if (x.a.dzherelo === "pashalka") { eggsAll++; if (x.s.got) eggs++; } });
    countTo($("s-pts"), pts);
    $("s-max").textContent = "з " + num(max) + " можливих";
    $("s-bar").style.setProperty("--p", (got / all.length).toFixed(3));
    $("s-open").textContent = "Відкрито " + got + " з " + all.length;
    $("s-pct").textContent = Math.round(got / all.length * 100) + "%";
    $("s-egg").textContent = eggs + " / " + eggsAll;
    $("s-mine").textContent = mine().length;
    $("s-vis").textContent = data ? num(data.vidviduvachiv) : "—";
    $("f-cat").querySelectorAll("button[data-v]").forEach(function (b) {
      if (!b.dataset.v) return;
      var inCat = all.filter(function (x) { return x.a.kat === b.dataset.v; });
      b.querySelector("i").textContent = inCat.filter(function (x) { return x.s.got; }).length + "/" + inCat.length;
    });
    // найрідкісніші
    var rare = all.filter(function (x) { return x.a.dzherelo === "pashalka" && x.s.got && x.s.n; }).sort(function (p, q) { return p.s.n - q.s.n; }).slice(0, 3);
    $("rare").hidden = !rare.length || !data;
    var rr = $("rare-row"); rr.innerHTML = "";
    rare.forEach(function (x) {
      var c = el("a", "rare-card lg"); c.href = "#" + x.a.id; colorize(c, x.a);
      c.appendChild(medal(x.a, x.s)); c.appendChild(el("b", "", x.a.nazva));
      c.appendChild(el("span", "", found(x.s.n) + " · " + rarity(x.s)));
      if (x.s.you) c.appendChild(el("em", "", "Ви серед них"));
      rr.appendChild(c);
    });
    // список
    var list = all.filter(function (x) {
      if (fCat && x.a.kat !== fCat) return false;
      if (fStan === "got" && !x.s.got) return false;
      if (fStan === "lock" && x.s.got) return false;
      if (fStan === "mine" && !x.s.you) return false;
      return true;
    });
    var ri = function (x) { return ORDER.indexOf(x.a.ryven); };
    if (fSort === "ryven") list.sort(function (p, q) { return ri(p) - ri(q); });
    if (fSort === "ryven-") list.sort(function (p, q) { return ri(q) - ri(p); });
    if (fSort === "rar") list.sort(function (p, q) { return (p.s.got ? p.s.n || 1e9 : 2e9) - (q.s.got ? q.s.n || 1e9 : 2e9) || ri(q) - ri(p); });
    if (fSort === "blyz") list.sort(function (p, q) { return (p.s.got ? 2 : 1 - p.s.p) - (q.s.got ? 2 : 1 - q.s.p); });
    var box = $("list"); box.innerHTML = "";
    if (!list.length) { var e = el("div", "grid"); e.appendChild(el("p", "empty", fStan === "mine" ? "Ви ще не знайшли жодної пасхалки. Вони сховані на головній сторінці сайту!" : "Тут поки порожньо.")); box.appendChild(e); return; }
    if (fSort === "kat") {
      CATS.forEach(function (k) {
        var part = list.filter(function (x) { return x.a.kat === k; }); if (!part.length) return;
        var h = el("h3", "cat-title", A.kategorii[k] + " "); h.appendChild(el("span", "", part.filter(function (x) { return x.s.got; }).length + " з " + part.length)); box.appendChild(h);
        var ul = el("ul", "grid"); part.forEach(function (x, i) { ul.appendChild(card(x.a, i, prev)); }); box.appendChild(ul);
      });
    } else {
      var ul = el("ul", "grid"); ul.style.marginTop = "1rem"; list.forEach(function (x, i) { ul.appendChild(card(x.a, i, prev)); }); box.appendChild(ul);
    }
  }
  var shown = 0;
  function countTo(node, to) {
    var from = shown; shown = to;
    if (from === to || !window.requestAnimationFrame || matchMedia("(prefers-reduced-motion: reduce)").matches) { node.textContent = num(to); return; }
    var t0 = performance.now(), dur = 1400;
    (function step(t) { var k = Math.min(1, (t - t0) / dur); k = 1 - Math.pow(1 - k, 3); node.textContent = num(from + (to - from) * k); if (k < 1) requestAnimationFrame(step); })(t0);
  }

  /* Дані з сервера, оновлення наживо */
  function load() {
    if (!apiOk) return;
    fetch(API + "?a=dos&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) return;
      var changed = JSON.stringify(j.znakhidky) + JSON.stringify(j.progres) + j.vidviduvachiv + JSON.stringify(j.kapsula);
      data = j; $("s-live").hidden = false;
      if (changed !== load._k) { load._k = changed; render(); }
      jump();
    }).catch(function () {});
  }
  /* Вкладки: простір, профіль, рейтинг */
  var view = "prostir";
  function showView(v, scroll) {
    if (["prostir", "profil", "reityng"].indexOf(v) < 0) v = "prostir";
    view = v;
    $("views").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.v === v)); });
    $("v-prostir").hidden = v !== "prostir"; $("v-profil").hidden = v !== "profil"; $("v-reityng").hidden = v !== "reityng";
    if (v === "profil") renderProfil();
    if (v === "reityng") loadReityng();
    if (scroll) $("views").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $("views").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    history.replaceState(null, "", b.dataset.v === "prostir" ? location.pathname : "#" + b.dataset.v);
    showView(b.dataset.v, false);
  });
  window.addEventListener("hashchange", function () { var h = location.hash.slice(1); if (h === "profil" || h === "reityng") showView(h, true); });
  var AK = window.AKAUNT;
  var LG = '<svg class="lg" viewBox="-14 -14 128 128" aria-hidden="true"><path d="M0 47V19A19 19 0 0 1 19 0H47V18H24A6 6 0 0 0 18 24V47Z" fill="#DAF767"/><path d="M0 47V19A19 19 0 0 1 19 0H47V18H24A6 6 0 0 0 18 24V47Z" fill="#FF8870" transform="rotate(90 50 50)"/><path d="M0 47V19A19 19 0 0 1 19 0H47V18H24A6 6 0 0 0 18 24V47Z" fill="#DAF767" transform="rotate(180 50 50)"/><path d="M0 47V19A19 19 0 0 1 19 0H47V18H24A6 6 0 0 0 18 24V47Z" fill="#DAF767" transform="rotate(270 50 50)"/></svg>';
  var rankCache = null;
  function renderProfil() {
    var box = $("v-profil"); box.innerHTML = "";
    var u = AK && AK.ya();
    if (!AK || !AK.apiOk) { box.appendChild(el("p", "loading", "Акаунти ще не підключені.")); return; }
    if (!u) {
      var c = el("div", "cta"); c.insertAdjacentHTML("beforeend", LG);
      c.appendChild(el("h2", "", "Ваші особисті досягнення"));
      c.appendChild(el("p", "", "Створіть акаунт, щоб збирати особисті досягнення, бали й рівні. Пасхалки, які ви вже знайшли на цьому пристрої, одразу зарахуються вам."));
      var bs = el("div", "btns");
      var r = el("button", "bt", "Створити акаунт"); r.type = "button"; r.addEventListener("click", function () { AK.open("reiestratsiia"); });
      var l = el("button", "bt ghost", "У мене вже є акаунт"); l.type = "button"; l.addEventListener("click", function () { AK.open("vhid"); });
      bs.appendChild(r); bs.appendChild(l); c.appendChild(bs);
      var pk = el("ul", "perks"); ["Особисті бали й рівні", A.osobysti.length + " особистих досягнень", A.spysok.filter(function (x) { return x.dzherelo === "pashalka"; }).length + " пасхалок і завдань на сайті", "Місце в рейтингу простору"].forEach(function (t) { pk.appendChild(el("li", "", t)); });
      c.appendChild(pk);
      box.appendChild(c);
      return;
    }
    if (!rankCache && apiOk && !renderProfil._r) {
      renderProfil._r = 1;
      fetch(API + "?a=reityng&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) { renderReityng(j.spysok || []); if (view === "profil") renderProfil(); } }).catch(function () {});
    }
    var st = AK.stanOsoby(u);
    var pr = el("div", "prof");
    var ring = el("div", "ring"); ring.style.setProperty("--p", st.p.toFixed(3));
    ring.appendChild(AK.avatar(u)); ring.appendChild(el("span", "lvl", "Рівень " + st.riven + (st.pochesnyi ? "" : " · " + st.zvannia)));
    pr.appendChild(ring);
    var t = el("div"); t.appendChild(el("h2", "", u.imia)); t.appendChild(el("p", "lg-n", "@" + u.login + (u.stvoreno ? " · з нами з " + day(u.stvoreno) : "")));
    if (u.komanda) t.appendChild(el("span", "tm", "✓ " + AK.posada(u)));
    var cha = el("button", "ch-av", "🎨 Змінити аватарку"); cha.type = "button"; cha.addEventListener("click", function () { AK.zminytyAvatar(); }); t.appendChild(cha);
    pr.appendChild(t);
    var mine = st.spysok.filter(function (x) { return x.a.dzherelo === "pashalka" && x.s.got; }).length;
    var ps = el("div", "pstats");
    [["big", num(st.baly), pl(st.baly, "бал", "бали", "балів")], ["", st.got + " / " + st.vsogo, "досягнень"], ["", mine + " / " + A.spysok.filter(function (x) { return x.dzherelo === "pashalka"; }).length, "пасхалок знайдено"], ["", st.pochesnyi ? "★" : rankCache && rankCache[u.id] ? "#" + rankCache[u.id] : "—", st.pochesnyi ? "поза рейтингом" : "місце в рейтингу"]].forEach(function (x) {
      var d = el("div", x[0]); d.appendChild(el("b", "", x[1])); d.appendChild(el("span", "", x[2])); ps.appendChild(d);
    });
    pr.appendChild(ps);
    var nx = el("div", "nxt"), bar = el("div", "bar"), bi = el("i"); bi.style.setProperty("--p", st.p.toFixed(3)); bar.appendChild(bi); nx.appendChild(bar);
    var bt = el("div", "bar-t"); bt.appendChild(el("span", "", "Рівень " + st.riven + " · " + st.zvannia)); bt.appendChild(el("span", "", st.do ? "до звання «" + AK.zvannia(st.riven + 1) + "»: ще " + (st.do - st.baly) + " " + pl(st.do - st.baly, "бал", "бали", "балів") : st.pochesnyi ? "Почесний рівень" : "Найвище звання!"));
    nx.appendChild(bt); pr.appendChild(nx);
    box.appendChild(pr);
    box.appendChild(zavdannia(st));
    var lad = el("section", "ladder"); lad.appendChild(el("h3", "", "Шкала звань"));
    var lu = el("ol", "lad");
    (A.rivni || []).forEach(function (thr, i) {
      var li = el("li", (i + 1 < st.rivenBaly || (st.pochesnyi && i + 1 === st.rivenBaly) ? "done" : "") + (!st.pochesnyi && i + 1 === st.riven ? " cur done" : ""));
      li.appendChild(el("i", "", String(i + 1))); li.appendChild(el("b", "", AK.ZVANNIA[i] || "")); li.appendChild(el("span", "", num(thr) + " " + pl(thr, "бал", "бали", "балів")));
      lu.appendChild(li);
    });
    if (st.pochesnyi) { var lp = el("li", "cur done po"); lp.appendChild(el("i", "", String(st.riven))); lp.appendChild(el("b", "", st.zvannia)); lp.appendChild(el("span", "", "почесний")); lu.appendChild(lp); }
    lad.appendChild(lu); box.appendChild(lad);
    setTimeout(function () { var c = lu.querySelector(".cur"); if (c) lu.scrollLeft = c.offsetLeft - lu.clientWidth / 2 + c.clientWidth / 2; }, 50);
    [["Особисті досягнення", st.spysok.filter(function (x) { return x.a.dzherelo !== "pashalka"; })], ["Пасхалки, знайдені вами", st.spysok.filter(function (x) { return x.a.dzherelo === "pashalka"; })]].forEach(function (g) {
      var h = el("h3", "cat-title", g[0] + " "); h.appendChild(el("span", "", g[1].filter(function (x) { return x.s.got; }).length + " з " + g[1].length)); box.appendChild(h);
      var ul = el("ul", "grid");
      g[1].sort(function (p, q) { return (q.s.got - p.s.got) || (ORDER.indexOf(p.a.ryven) - ORDER.indexOf(q.a.ryven)); }).forEach(function (x, i) { ul.appendChild(card(x.a, i, null, x.s)); });
      box.appendChild(ul);
    });
  }
  // Нагорода за 10 рівень і найближчі завдання
  function zavdannia(st) {
    var N = A.nahoroda || { riven: 10, baly: 2 }, w = el("section", "zv"), je = st.rivenBaly >= N.riven;
    var r = el("div", "zv-r" + (je ? " je" : "")); r.appendChild(el("b", "zv-n", "+" + N.baly));
    var t = el("div"); t.appendChild(el("h3", "", je ? "Нагорода ваша!" : N.riven + " рівень = +" + N.baly + " бали в рейтингу"));
    var zal = Math.max(0, (A.rivni[N.riven - 1] || 0) - st.baly);
    t.appendChild(el("p", "", je ? "Ви досягли " + N.riven + " рівня. Команда додасть вам " + N.baly + " бали в рейтинг учасників простору." : "Досягніть " + N.riven + " рівня на сайті й отримайте +" + N.baly + " бали в рейтингу учасників простору. Лишилося " + num(zal) + " " + pl(zal, "бал", "бали", "балів") + "."));
    var b = el("div", "bar"), i = el("i"); i.style.setProperty("--p", Math.min(1, st.baly / (A.rivni[N.riven - 1] || 1)).toFixed(3)); b.appendChild(i); t.appendChild(b); r.appendChild(t); if (!st.pochesnyi) w.appendChild(r);
    var L = st.spysok.filter(function (x) { return !x.s.got && !x.a.sekret && x.a.dzherelo !== "riven" && x.a.dzherelo !== "dni-akaunta" && x.a.dzherelo !== "komanda"; })
      .sort(function (p, q) { return (!!q.a.de - !!p.a.de) || q.s.p - p.s.p || ORDER.indexOf(p.a.ryven) - ORDER.indexOf(q.a.ryven); }).slice(0, 6);
    if (L.length) {
      w.appendChild(el("h3", "zv-h", "Що зробити далі"));
      var ul = el("ul", "zv-l");
      L.forEach(function (x) {
        var li = el("li"), a = el(x.a.de ? "a" : "div"); if (x.a.de) a.href = x.a.de;
        var im = el("img"); im.src = x.a.ikonka; im.alt = ""; im.loading = "lazy"; a.appendChild(im);
        var d = el("div"); d.appendChild(el("b", "", x.a.nazva)); d.appendChild(el("span", "", x.a.opys + (x.s.tsil > 1 ? " Зараз " + x.s.v + " з " + x.s.tsil + "." : ""))); a.appendChild(d);
        a.appendChild(el("em", "", "+" + ((A.ryvni[x.a.ryven] || {}).baly || 0))); li.appendChild(a); ul.appendChild(li);
      });
      w.appendChild(ul);
      var h = st.spysok.filter(function (x) { return !x.s.got && x.a.sekret; }).length;
      if (h) w.appendChild(el("p", "zv-s", "І ще " + h + " " + pl(h, "приховане досягнення", "приховані досягнення", "прихованих досягнень") + " чекає, поки ви їх знайдете."));
    }
    return w;
  }
  function loadReityng() {
    var box = $("v-reityng");
    if (!box.childNodes.length) box.appendChild(el("p", "loading", "Завантажуємо рейтинг…"));
    if (!apiOk) return;
    fetch(API + "?a=reityng&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) return;
      renderReityng(j.spysok || []);
    }).catch(function () { box.innerHTML = ""; box.appendChild(el("p", "loading", "Не вдалося завантажити рейтинг. Перевірте інтернет.")); });
  }
  var MED = { 1: ["#FFD84D", "#C9900E"], 2: ["#E6EBF5", "#8F9BB3"], 3: ["#E9A46A", "#8A4E24"] };
  function renderReityng(list) {
    var me = AK && AK.ya();
    var usi = list.map(function (u) { return { u: u, st: AK.stanOsoby(u) }; });
    // координатор не змагається: у списку він останній і без номера
    var poza = usi.filter(function (r) { return r.st.pochesnyi; });
    var rows = usi.filter(function (r) { return !r.st.pochesnyi; })
      .sort(function (p, q) { return q.st.baly - p.st.baly || q.st.got - p.st.got || p.u.stvoreno - q.u.stvoreno; });
    rankCache = {}; rows.forEach(function (r, i) { rankCache[r.u.id] = i + 1; });
    var box = $("v-reityng"); box.innerHTML = "";
    if (!rows.length) {
      var c = el("div", "cta"); c.insertAdjacentHTML("beforeend", LG); c.appendChild(el("h2", "", "Рейтинг ще порожній"));
      c.appendChild(el("p", "", "Створіть акаунт першим, і ваше ім'я відкриє рейтинг простору!"));
      if (AK && !me) { var b = el("button", "bt", "Створити акаунт"); b.type = "button"; b.addEventListener("click", function () { AK.open("reiestratsiia"); }); c.appendChild(b); }
      box.appendChild(c); return;
    }
    function av(u) { var w = el("span", "avw"); w.appendChild(AK.avatar(u)); if (u.onlain) { var d = el("span", "dot"); d.title = "Зараз на сайті"; w.appendChild(d); } return w; }
    var pod = el("div", "podium");
    [1, 0, 2].forEach(function (k) {
      var r = rows[k]; if (!r) { pod.appendChild(el("div")); return; }
      var p = el("div", "pod p" + (k + 1)); var c = MED[k + 1];
      var plc = el("span", "pl", String(k + 1)); plc.style.background = "linear-gradient(150deg," + c[0] + "," + c[1] + ")"; p.appendChild(plc);
      p.appendChild(av(r.u)); p.appendChild(el("b", "", r.u.imia));
      p.appendChild(el("span", "sub2", r.st.zvannia + " · рівень " + r.st.riven));
      p.appendChild(el("strong", "", num(r.st.baly)));
      pod.appendChild(p);
    });
    box.appendChild(pod);
    var ul = el("ul", "lb");
    rows.concat(poza).forEach(function (r, i) {
      var li = el("li", me && me.id === r.u.id ? "me" : "");
      li.appendChild(el("span", "n", r.st.pochesnyi ? "" : String(i + 1)));
      li.appendChild(av(r.u));
      var t = el("div"); t.appendChild(el("b", "", r.u.imia + (me && me.id === r.u.id ? " (ви)" : "")));
      var sm = el("small", "", r.st.zvannia + " · рівень " + r.st.riven + " · " + r.st.got + " з " + r.st.vsogo + " досягнень");
      if (r.u.komanda) { sm.appendChild(document.createTextNode(" · ")); sm.appendChild(el("span", "t", AK.posada(r.u))); }
      t.appendChild(sm); li.appendChild(t);
      var pt = el("div", "pt", num(r.st.baly)); pt.appendChild(el("span", "", pl(r.st.baly, "бал", "бали", "балів"))); li.appendChild(pt);
      ul.appendChild(li);
    });
    box.appendChild(ul);
    box.appendChild(el("p", "lb-note", "Зелена крапка — людина зараз на сайті. Рейтинг оновлюється кожні пів хвилини."));
  }
  if (AK) AK.onChange(function () { if (view === "profil") renderProfil(); if (view === "reityng") loadReityng(); });
  setInterval(function () { if (!document.hidden && view === "reityng") loadReityng(); }, 30000);
  (function () { var h = location.hash.slice(1); if (h === "profil" || h === "reityng") showView(h, true); })();

  render();
  load();
  setInterval(function () { if (!document.hidden) load(); }, 20000);
  window.addEventListener("pashalka", function () { setTimeout(function () { load._k = ""; load(); render(); }, 1500); });
  var want = location.hash.slice(1);
  function jump() {
    if (!want) return;
    var t = document.getElementById(want); want = "";
    if (t) { t.scrollIntoView({ block: "center" }); t.classList.add("hl"); }
  }
  setTimeout(jump, apiOk ? 2500 : 300);
})();
