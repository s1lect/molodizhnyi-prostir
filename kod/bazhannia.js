(function () {

  var el = S.el, pl = S.pl;
  var COLS = ["#FFC93C", "#8FE0C6", "#FF8FB0", "#DAF767", "#FFB08F", "#B6C2FF"];
  function help(item) {
    S.modal(item ? "Допомогти: " + item.nazva : "Запропонувати допомогу", function (c, close) {
      c.appendChild(el("p", "", "Залиште контакт, і команда простору зв'яжеться з вами. Ваші дані бачить лише команда."));
      var f = el("form"); f.noValidate = true;
      var u = window.AKAUNT && window.AKAUNT.ya && window.AKAUNT.ya();
      var im = S.field(f, "Ваше ім'я", "imia", "text", { max: 80 }); if (u) im.value = u.imia;
      var kt = S.field(f, "Як з вами зв'язатися", "kontakt", "text", { max: 120, ph: "Телефон, Telegram, Instagram чи пошта" });
      var ms = S.field(f, "Повідомлення (необов'язково)", "povidomlennia", "textarea", { max: 1000, ph: item ? "Наприклад: можу передати 2 штуки в суботу" : "Чим хочете допомогти?" });
      var hp = S.honey(f);
      var b = el("button", "btn sun", "Надіслати"); b.type = "submit"; f.appendChild(b);
      var st = el("p", "status"); f.appendChild(st);
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!im.value.trim() || !kt.value.trim()) { st.textContent = "Вкажіть ім'я і контакт"; return; }
        b.disabled = true; st.textContent = "Надсилаємо…";
        S.post({ a: "dopomoha", id: item ? item.id : "", imia: im.value.trim(), kontakt: kt.value.trim(), povidomlennia: ms.value.trim(), _honey: hp.value }).then(function (j) {
          b.disabled = false;
          if (!j || !j.ok) { st.textContent = (j && j.message) || "Не вдалося надіслати"; return; }
          f.innerHTML = ""; f.appendChild(el("p", "sent", "Дякуємо від усього простору! 💛 Ми скоро з вами зв'яжемося."));
          RUH.confetti(); setTimeout(close, 2800);
        });
      });
      c.appendChild(f);
    });
  }
  document.getElementById("other").addEventListener("click", function () { help(null); });
  function render(list) {
    var ul = document.getElementById("list"); ul.innerHTML = "";
    var treba = 0, ye = 0;
    list.forEach(function (x) { treba += x.treba; ye += Math.min(x.ye, x.treba); });
    var p = treba ? ye / treba : 0;
    setTimeout(function () { document.getElementById("ringfg").style.strokeDashoffset = (339.3 * (1 - p)).toFixed(1); }, 60);
    var pc = document.getElementById("pct"), t0 = performance.now(), to = Math.round(p * 100);
    (function s(t) { var k = Math.min(1, (t - t0) / 2200); pc.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))) + "%"; if (k < 1) requestAnimationFrame(s); })(t0);
    var sum = document.getElementById("sum"); sum.innerHTML = "";
    if (list.length) { sum.appendChild(document.createTextNode("Уже зібрали ")); sum.appendChild(el("b", "", ye + " з " + treba)); sum.appendChild(document.createTextNode(" " + pl(treba, "речі", "речей", "речей") + " зі списку. Кожна дрібниця робить простір затишнішим!")); }
    else sum.textContent = "Скоро тут з'явиться список того, що потрібно простору.";
    if (!list.length) { ul.appendChild(el("li", "empty", "Список ще порожній, але допомога завжди доречна. Напишіть нам нижче!")); return; }
    list = list.slice().sort(function (a, b) { return (a.ye >= a.treba) - (b.ye >= b.treba); });
    list.forEach(function (x, i) {
      var done = x.ye >= x.treba;
      var li = el("li"), c = el("article", "gift" + (done ? " done" : ""));
      c.setAttribute("data-ruh", "tilt"); c.setAttribute("data-tilt", ""); c.style.setProperty("--r0", (i % 2 ? 5 : -5) + "deg");
      c.style.setProperty("--c", COLS[i % COLS.length]);
      c.style.setProperty("--p", Math.min(1, x.ye / x.treba).toFixed(3));
      if (done) c.appendChild(el("span", "stamp", "Є! ✓"));
      var fo = x.foto ? FOTO.img(x.foto, x.nazva) : null;
      if (fo) { fo.className = "gift-f ft-zoom"; c.appendChild(fo); } else c.appendChild(el("span", "em", x.znak || "🎁"));
      c.appendChild(el("h3", "", x.nazva));
      c.appendChild(el("p", "", x.opys || ""));
      var bar = el("div", "bar"); bar.appendChild(el("i")); c.appendChild(bar);
      var ln = el("div", "ln"); ln.appendChild(el("span", "", "Є " + Math.min(x.ye, x.treba) + " з " + x.treba)); ln.appendChild(el("span", "", Math.round(Math.min(1, x.ye / x.treba) * 100) + "%")); c.appendChild(ln);
      if (!done) { var b = el("button", "btn", "Я можу допомогти"); b.type = "button"; b.addEventListener("click", function () { help(x); }); c.appendChild(b); }
      else c.appendChild(el("p", "", "Дякуємо всім, хто допоміг 💛"));
      li.appendChild(c); ul.appendChild(li);
    });
  }
  S.get("bazhannia").then(function (j) { render(j && j.ok ? j.bazhannia : []); });

})();
