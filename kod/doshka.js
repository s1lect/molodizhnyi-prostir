(function () {

  var el = S.el;
  var KAT = [["Шукаю", "#2B3FD6"], ["Пропоную", "#1E9C72"], ["Подія", "#FF5C8A"], ["Загубив / знайшов", "#E08A00"], ["Віддам", "#7A4BD6"], ["Інше", "#5A6290"]];
  var COL = {}; KAT.forEach(function (k) { COL[k[0]] = k[1]; });
  var EM = { "Шукаю": "🔎", "Пропоную": "🙌", "Подія": "🎉", "Загубив / знайшов": "🗝️", "Віддам": "🎁", "Інше": "📌" };
  var all = [], cur = "", q = "", firstR = true;
  document.getElementById("add").innerHTML = S.ic("plus") + "<span>Додати оголошення</span>";
  var f = document.getElementById("f");
  function cats() {
    f.innerHTML = "";
    [["", "Усі", "#1B2559"]].concat(KAT).forEach(function (k) {
      var b = el("button", "cat"); b.type = "button"; b.setAttribute("aria-pressed", String(k[0] === cur)); b.style.setProperty("--pc", k[2] || k[1]);
      var n = all.filter(function (x) { return !k[0] || x.kat === k[0]; }).length;
      b.appendChild(el("span", "", String(n))); b.appendChild(el("b", "", (k[0] ? (EM[k[0]] || "") + " " : "✦ ") + (k[0] ? k[0] : "Усі")));
      b.addEventListener("click", function () { cur = k[0]; f.querySelectorAll(".cat").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); render(); });
      f.appendChild(b);
    });
  }
  document.getElementById("q").addEventListener("input", function () { q = this.value.trim().toLowerCase(); render(); });
  function card(x) {
    var a = el("article", "ad"); a.dataset.key = x.id;
    a.style.setProperty("--pin", COL[x.kat] || "#5A6290");
    a.style.setProperty("--r", ((x.id.charCodeAt(1) % 5) - 2) * .8 + "deg");
    if (firstR) a.setAttribute("data-ruh", "swing");
    a.setAttribute("data-tilt", "");
    a.appendChild(el("span", "tag", (EM[x.kat] || "📌") + " " + (x.kat || "Інше")));
    var fo = x.foto ? FOTO.img(x.foto, "") : null; if (fo) { fo.className = "ad-f ft-zoom"; a.appendChild(fo); }
    a.appendChild(el("p", "", x.tekst));
    var mt = el("div", "mt"); mt.appendChild(el("span", "", (x.vid || "Мешканець громади") + " · " + S.tomu(x.koly)));
    if (x.do) mt.appendChild(el("span", "", "до " + S.koly(x.do)));
    a.appendChild(mt);
    if (x.kontakt) {
      a.appendChild(el("div", "tabs-h", "✂ відірвіть контакт"));
      var tb = el("div", "tabs");
      for (var i = 0; i < 6; i++) {
        var b = el("button", "", x.kontakt); b.type = "button"; b.title = "Скопіювати контакт";
        b.addEventListener("click", function (e) {
          var me = e.currentTarget; me.classList.add("torn");
          if (navigator.clipboard) navigator.clipboard.writeText(x.kontakt).catch(function () {});
          if (window.PASHALKY && PASHALKY.toastText) PASHALKY.toastText("Контакт скопійовано: " + x.kontakt, "✂ Відірвано!");
        });
        tb.appendChild(b);
      }
      a.appendChild(tb);
    }
    S.adminTools(a, x, "ogoloshennia", function (kind) {
      if (kind === "edit") { var na = card(x); na.classList.add("in"); a.replaceWith(na); return; }
      all = all.filter(function (q) { return q.id !== x.id; }); render();
    });
    return a;
  }
  function render() {
    var p = document.getElementById("pins");
    cats();
    var list = all.filter(function (x) { return (!cur || x.kat === cur) && (!q || (x.tekst + " " + (x.vid || "") + " " + (x.kat || "")).toLowerCase().indexOf(q) >= 0); });
    if (!list.length) { p.style.columns = "auto"; p.innerHTML = ""; var e = el("div", "empty"); e.appendChild(el("b", "", all.length ? "Нічого не знайшлося" : "Дошка чекає на перше оголошення 📌")); e.appendChild(el("p", "", all.length ? "Спробуйте іншу категорію чи слово." : "Додайте своє, щоб громада дізналася.")); p.appendChild(e); firstR = false; return; }
    p.style.columns = "";
    RUH.flip(p, function () {
      var keep = {}; Array.prototype.forEach.call(p.children, function (c) { if (c.dataset.key) keep[c.dataset.key] = c; });
      p.innerHTML = "";
      list.forEach(function (x) { p.appendChild(keep[x.id] || card(x)); });
    });
    firstR = false;
  }
  function load() { S.get("dopysy", "&typ=ogoloshennia").then(function (j) { if (j && j.ok) { all = j.dopysy || []; render(); } else if (!S.apiOk) { all = []; render(); } }); }
  load(); setInterval(function () { if (!document.hidden) load(); }, 60000);
  document.getElementById("add").addEventListener("click", function () {
    S.modal("Нове оголошення", function (c, close) {
      var fm = el("form"); fm.noValidate = true;
      var fs = el("fieldset", "chips"); fs.appendChild(el("legend", "", "Що це за оголошення?"));
      KAT.forEach(function (k, i) { var l = el("label"), r = el("input"); r.type = "radio"; r.name = "kat"; r.value = k[0]; if (!i) r.checked = true; l.appendChild(r); l.appendChild(el("span", "", k[0])); fs.appendChild(l); });
      fm.appendChild(fs);
      var t = S.field(fm, "Текст оголошення", "tekst", "textarea", { max: 1000, ph: "Коротко й зрозуміло: що, де, коли" });
      var u = window.AKAUNT && window.AKAUNT.ya && window.AKAUNT.ya();
      var vid = S.field(fm, "Ваше ім'я", "imia", "text", { max: 60 }); if (u) vid.value = u.imia;
      var kt = S.field(fm, "Як з вами зв'язатися", "kontakt", "text", { max: 120, ph: "Телефон, Telegram чи Instagram", hint: "Цей контакт побачать усі відвідувачі сайту" });
      var dni = S.field(fm, "Скільки висітиме", "dni", "select", { options: [["7", "Тиждень"], ["14", "Два тижні"], ["30", "Місяць"]] }); dni.value = "14";
      var ch = el("label", "chk"), cb = el("input"); cb.type = "checkbox"; ch.appendChild(cb); ch.appendChild(el("span", "", "Я погоджуюся, що текст і контакт будуть видні всім на сайті")); fm.appendChild(ch);
      var hp = S.honey(fm);
      var b = el("button", "btn", "Надіслати на перевірку"); b.type = "submit"; fm.appendChild(b);
      var st = el("p", "status"); fm.appendChild(st);
      fm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (t.value.trim().length < 10) { st.textContent = "Опишіть трохи детальніше"; t.focus(); return; }
        if (!kt.value.trim()) { st.textContent = "Вкажіть, як з вами зв'язатися"; kt.focus(); return; }
        if (!cb.checked) { st.textContent = "Поставте позначку згоди"; return; }
        b.disabled = true; st.textContent = "Надсилаємо…";
        S.post({ a: "dopys", typ: "ogoloshennia", tekst: t.value.trim(), imia: vid.value.trim(), kontakt: kt.value.trim(), kat: fm.kat.value, dni: +dni.value, _honey: hp.value }).then(function (j) {
          b.disabled = false;
          if (!j || !j.ok) { st.textContent = (j && j.message) || "Не вдалося надіслати"; return; }
          fm.innerHTML = ""; fm.appendChild(el("p", "sent", "Готово! 📌 Оголошення з'явиться на дошці після перевірки адміном."));
          RUH.confetti(); setTimeout(close, 2600);
        });
      });
      c.appendChild(fm);
    });
  });

})();
