(function () {

  var el = S.el, pl = S.pl;
  var COLS = ["#FFE27A", "#B9F0DD", "#FFC6D6", "#E9FF9A", "#FFD1C4", "#D6DEFF"];
  var all = [], sort = "new", first = true;
  document.getElementById("write").innerHTML = S.ic("heart") + "<span>Написати подяку</span>";
  function liked() { try { return JSON.parse(localStorage.getItem("prostir-serdechka")) || {}; } catch (e) { return {}; } }
  function note(x, i, mine) {
    var n = el("article", "note"); n.dataset.key = x.id;
    n.style.setProperty("--c", COLS[(x.id.charCodeAt(0) + x.id.charCodeAt(1)) % COLS.length]);
    var r = ((x.id.charCodeAt(2) % 7) - 3) * .7; n.style.setProperty("--r", r + "deg"); n.style.setProperty("--r0", (r * 4) + "deg");
    n.setAttribute("data-ruh", "tilt"); n.setAttribute("data-tilt", "");
    if (x.kat) n.appendChild(el("span", "to", "Для: " + x.kat));
    n.appendChild(el("p", "", x.tekst));
    var ft = el("div", "ft"), who = el("div");
    who.appendChild(el("cite", "", x.vid ? "— " + x.vid : "— анонімно"));
    who.appendChild(el("time", "", S.tomu(x.koly)));
    ft.appendChild(who);
    var h = el("button", "hrt" + (mine[x.id] ? " on" : "")); h.type = "button";
    h.setAttribute("aria-label", "Підтримати сердечком");
    h.innerHTML = S.ic("heart") + "<span>" + (x.serdechka || "") + "</span>";
    h.addEventListener("click", function (e) {
      var was = h.classList.contains("on");
      h.classList.remove("pop"); void h.offsetWidth; h.classList.add("pop");
      if (!was && window.RUH) RUH.burst(e.clientX, e.clientY, { emoji: ["💖", "💛", "💗", "✨"], n: 14 });
      h.classList.toggle("on", !was); x.serdechka = Math.max(0, (x.serdechka || 0) + (was ? -1 : 1)); h.querySelector("span").textContent = x.serdechka || ""; totals();
      S.post({ a: "serdechko", id: x.id, prystrii: S.prystrii() }).then(function (j) {
        if (!j || !j.ok) return;
        var m = liked(); if (j.je) m[x.id] = 1; else delete m[x.id];
        try { localStorage.setItem("prostir-serdechka", JSON.stringify(m)); } catch (e2) {}
        h.classList.toggle("on", j.je); x.serdechka = j.n || 0; h.querySelector("span").textContent = j.n || ""; totals();
      });
    });
    ft.appendChild(h); n.appendChild(ft);
    S.adminTools(n, x, "podyaka", function (kind) {
      if (kind === "edit") { var nn = note(x, i, liked()); nn.classList.add("in"); n.replaceWith(nn); return; }
      all = all.filter(function (q) { return q.id !== x.id; }); first = false; render(); topNote();
    });
    return n;
  }
  function totals() {
    var hs = all.reduce(function (a, x) { return a + (x.serdechka || 0); }, 0);
    if (first) { RUH.count(document.getElementById("n1"), all.length); RUH.count(document.getElementById("n2"), hs); }
    else { document.getElementById("n1").textContent = all.length; document.getElementById("n2").textContent = hs; }
  }
  function topNote() {
    var box = document.getElementById("topbox"); box.innerHTML = "";
    var t = all.slice().sort(function (a, b) { return (b.serdechka || 0) - (a.serdechka || 0); })[0];
    if (!t || !t.serdechka) return;
    var c = el("div", "top"); c.setAttribute("data-ruh", "zoom"); c.setAttribute("data-tilt", "");
    c.appendChild(el("span", "crown", "💖"));
    var tx = el("div"); tx.appendChild(el("small", "", "Найтепліша подяка · " + t.serdechka + " " + pl(t.serdechka, "сердечко", "сердечка", "сердечок")));
    tx.appendChild(el("p", "q", "«" + t.tekst + "»")); tx.appendChild(el("cite", "", (t.vid ? "— " + t.vid : "— анонімно") + (t.kat ? " · для: " + t.kat : "")));
    c.appendChild(tx); box.appendChild(c);
  }
  // Два приклади показують, як виглядає подяка. Зникають самі, щойно на стіні буде 3 справжні
  var PRYKLADY = [
    { id: "ca0", kat: "команди простору", tekst: "Дякую за теплий прийом! Прийшов уперше і нікого не знав, а додому йшов уже з новими друзями 💛" },
    { id: "bc5", kat: "волонтерів", tekst: "Дякую, що після свята лишилися прибирати разом з нами. З вами навіть це було весело!" }
  ];
  function pryklady() {
    var b = document.getElementById("ex");
    if (all.length >= 3) { b.innerHTML = ""; return; }
    if (b.childNodes.length) return;
    b.appendChild(el("p", "ex-h", "Ось два приклади, як виглядатиме ваша подяка. Справжні з'являться тут після перевірки."));
    var g = el("div", "ex");
    PRYKLADY.forEach(function (x, i) {
      var n = el("article", "note"); n.style.setProperty("--c", ["#FFE27A", "#B9F0DD"][i]); n.style.setProperty("--r", [-1.6, 1.4][i] + "deg");
      n.setAttribute("data-ruh", "tilt");
      n.appendChild(el("span", "ex-b", "Приклад")); n.appendChild(el("span", "to", "Для: " + x.kat)); n.appendChild(el("p", "", x.tekst));
      var ft = el("div", "ft"), w = el("div"); w.appendChild(el("cite", "", "— ваш підпис")); w.appendChild(el("time", "", "або анонімно")); ft.appendChild(w);
      var h = el("button", "hrt"); h.type = "button"; h.setAttribute("aria-label", "Спробувати сердечко на прикладі"); h.innerHTML = S.ic("heart");
      h.addEventListener("click", function (e) { h.classList.remove("pop"); void h.offsetWidth; h.classList.add("pop"); if (h.classList.toggle("on")) RUH.burst(e.clientX, e.clientY, { emoji: ["💖", "💛", "💗", "✨"], n: 14 }); });
      ft.appendChild(h); n.appendChild(ft); g.appendChild(n);
    });
    var y = el("button", "ex-you"); y.type = "button"; y.innerHTML = S.ic("heart"); y.appendChild(el("b", "", "А тут буде ваша подяка")); y.appendChild(el("span", "", "Натисніть, щоб написати"));
    y.addEventListener("click", function () { document.getElementById("write").click(); });
    g.appendChild(y); b.appendChild(g); RUH.scan && RUH.scan(b);
  }
  function render() {
    pryklady();
    var w = document.getElementById("wall");
    totals();
    if (!all.length) { w.innerHTML = ""; first = false; return; }
    w.style.columns = "";
    var mine = liked();
    var list = all.slice().sort(sort === "hot" ? function (a, b) { return (b.serdechka || 0) - (a.serdechka || 0) || b.koly - a.koly; } : function (a, b) { return b.koly - a.koly; });
    RUH.flip(w, function () {
      var keep = {}; Array.prototype.forEach.call(w.children, function (c) { if (c.dataset.key) keep[c.dataset.key] = c; });
      w.innerHTML = "";
      list.forEach(function (x, i) { w.appendChild(keep[x.id] || note(x, i, mine)); });
    });
    if (first) topNote();
    first = false;
  }
  document.getElementById("sort").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; sort = b.dataset.s;
    this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    render();
  });
  function load() { S.get("dopysy", "&typ=podyaka").then(function (j) { if (j && j.ok) { all = j.dopysy || []; render(); } else if (!S.apiOk) { all = []; render(); } }); }
  load(); setInterval(function () { if (!document.hidden) load(); }, 60000);
  document.getElementById("write").addEventListener("click", function () {
    S.modal("Ваша подяка 💌", function (c, close) {
      c.appendChild(el("p", "", "Подяка з'явиться на стіні після перевірки адміном."));
      var f = el("form"); f.noValidate = true;
      var tomu = S.field(f, "Кому дякуєте", "kat", "text", { max: 30, ph: "Наприклад: пані Олені, команді простору" });
      var t = S.field(f, "Ваша подяка", "tekst", "textarea", { max: 600, ph: "Дякую за…" });
      var u = window.AKAUNT && window.AKAUNT.ya && window.AKAUNT.ya();
      var vid = S.field(f, "Підпис (необов'язково)", "imia", "text", { max: 60, ph: "Ім'я або залиште порожнім" });
      if (u) vid.value = u.imia;
      var hp = S.honey(f);
      var b = el("button", "btn pink", "Надіслати подяку"); b.type = "submit"; f.appendChild(b);
      var st = el("p", "status"); f.appendChild(st);
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        if (t.value.trim().length < 5) { st.textContent = "Напишіть хоча б кілька слів"; t.focus(); return; }
        b.disabled = true; st.textContent = "Надсилаємо…";
        S.post({ a: "dopys", typ: "podyaka", tekst: t.value.trim(), imia: vid.value.trim(), kat: tomu.value.trim(), _honey: hp.value }).then(function (j) {
          b.disabled = false;
          if (!j || !j.ok) { st.textContent = (j && j.message) || "Не вдалося надіслати"; return; }
          f.innerHTML = ""; f.appendChild(el("p", "sent", "Дякуємо! 💌 Подяка з'явиться на стіні, щойно адмін її перегляне."));
          RUH.confetti(); setTimeout(close, 2600);
        });
      });
      c.appendChild(f);
    });
  });

})();
