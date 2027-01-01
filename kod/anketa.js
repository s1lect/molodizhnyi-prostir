(function () {
  var D = window.DANI || {};
  var root = document.documentElement;

  /* Реєстрація учасника тепер проходить у Google Формі. Старі посилання на неї перенаправляються туди. */
  var REYESTRATSIIA = "https://forms.gle/2sr3Dy347TJKtX5o9";
  if (/[?&]f=reyestratsiia(&|$)/.test(location.search)) { location.replace(REYESTRATSIIA); return; }
  var NAPRIAMY = ["Волонтерство", "Культура і творчість", "Спорт та активний відпочинок", "Молодіжні проєкти", "Тренінги й неформальна освіта", "Медіа та соціальні мережі", "Екологічні ініціативи", "Профорієнтація", "Настільні ігри та спілкування"];
  var ZHODA = "Надаю згоду на обробку зазначених у цій анкеті персональних даних виключно для організації роботи молодіжного простору «Повір у себе».";

  /* ====== Запитання обох анкет. Тексти можна змінювати тут. ====== */
  var FORMS = {
    propozytsiia: {
      title: "Пропозиція", accent: "активності для простору",
      lead: "Для всіх мешканців громади. Розкажіть, яку подію, гурток чи проєкт варто провести у молодіжному просторі.",
      subject: function (v) { return "Пропозиція активності: " + v.nazva; },
      done: "Дякуємо за ідею! Команда простору розгляне її та зв'яжеться з вами.",
      steps: [
        { title: "Хто пропонує", hint: "Щоб ми могли уточнити деталі й розповісти, що вирішили.", fields: [
          { name: "imia", label: "Ім'я та прізвище", type: "text", req: true, auto: "name" },
          { name: "khto", label: "Хто ви для громади?", type: "radio", req: true, other: true, options: ["Учень/учениця", "Студент/студентка", "Батько або мати", "Педагог", "Мешканець громади", "Представник організації"] },
          { name: "telefon", label: "Номер телефону", type: "tel", req: true, auto: "tel" },
          { name: "poshta", label: "Електронна адреса", type: "email", auto: "email" }
        ] },
        { title: "Ваша ідея", hint: "Опишіть так, щоб її зрозуміла людина, яка чує про неї вперше.", fields: [
          { name: "nazva", label: "Назва активності", type: "text", req: true, help: "Наприклад: вечір настільних ігор, толока, майстер-клас із відеомонтажу." },
          { name: "napriam", label: "До якого напряму вона належить?", type: "checks", req: true, other: true, help: "Можна обрати кілька.", options: NAPRIAMY },
          { name: "opys", label: "Що саме ви пропонуєте?", type: "textarea", req: true },
          { name: "dlia_koho", label: "Для кого ця активність?", type: "checks", req: true, options: ["Молодь 14–17 років", "Молодь 18–24 роки", "Молодь 25–35 років", "Уся громада"] },
          { name: "koryst", label: "Що вона дасть молоді або громаді?", type: "textarea" }
        ] },
        { title: "Як це зробити", hint: "Приблизно, без точних розрахунків.", fields: [
          { name: "koly", label: "Коли це варто провести?", type: "text", help: "Дата, місяць або пора року." },
          { name: "format", label: "У якому форматі?", type: "radio", req: true, options: ["Очно у просторі", "Дистанційно", "У змішаному форматі", "Поза ліцеєм, у громаді"] },
          { name: "potriby", label: "Що для цього потрібно?", type: "checks", other: true, help: "Можна обрати кілька.", options: ["Приміщення", "Техніка", "Матеріали", "Кошти", "Волонтери", "Запрошений фахівець"] },
          { name: "uchast", label: "Чи готові ви долучитися до організації?", type: "radio", req: true, options: ["Так, можу провести сам або сама", "Так, допоможу команді", "Ні, лише пропоную ідею"] },
          { name: "zhoda_dani", label: "Згода на обробку персональних даних", type: "consent", req: true, text: ZHODA }
        ] }
      ]
    }
  };

  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  var calm = function () { return root.classList.contains("calm") || window.matchMedia("(prefers-reduced-motion: reduce)").matches; };

  var calmBtn = document.getElementById("calm");
  calmBtn.setAttribute("aria-pressed", root.classList.contains("calm") ? "true" : "false");
  calmBtn.addEventListener("click", function () {
    var on = !root.classList.contains("calm");
    root.classList.toggle("calm", on);
    calmBtn.setAttribute("aria-pressed", on ? "true" : "false");
    try { localStorage.setItem("calm", on ? "1" : "0"); } catch (e) {}
  });

  var key = (new URLSearchParams(location.search).get("f") || "").toLowerCase();
  var F = Object.prototype.hasOwnProperty.call(FORMS, key) ? FORMS[key] : null;
  if (!F) { document.getElementById("pick").classList.add("on"); return; }

  document.title = F.title + " " + F.accent + ". Молодіжний простір «Повір у себе»";
  var h1 = document.getElementById("f-title");
  h1.textContent = F.title + " ";
  h1.appendChild(el("span", "", F.accent));
  document.getElementById("f-lead").textContent = F.lead;
  document.getElementById("wizard").hidden = false;

  var form = document.getElementById("form");
  var stepsBox = document.getElementById("steps");
  var dots = document.getElementById("dots");
  var next = document.getElementById("next");
  var back = document.getElementById("back");
  var status = document.getElementById("status");
  var uid = 0;

  /* ----- Побудова полів ----- */
  function buildField(f, n) {
    var id = "q" + (++uid);
    var group = f.type === "radio" || f.type === "checks";
    var box = el(group ? "fieldset" : "div", "f");
    box.style.setProperty("--n", n);
    box.dataset.name = f.name;
    var lab = el(group ? "legend" : "label", "", f.label);
    if (!group && f.type !== "consent" && f.type !== "docs") lab.htmlFor = id;
    if (f.req) { var star = el("span", "req", " *"); star.setAttribute("aria-hidden", "true"); lab.appendChild(star); }
    if (f.help) lab.appendChild(el("span", "help", f.help));
    if (f.type !== "consent") box.appendChild(lab);

    if (f.type === "text" || f.type === "tel" || f.type === "email") {
      var inp = el("input"); inp.type = f.type; inp.id = id; inp.name = f.name; inp.maxLength = 200;
      if (f.auto) inp.autocomplete = f.auto;
      if (f.req) inp.setAttribute("aria-required", "true");
      box.appendChild(inp);
    } else if (f.type === "textarea") {
      var ta = el("textarea"); ta.id = id; ta.name = f.name; ta.maxLength = 3000;
      if (f.req) ta.setAttribute("aria-required", "true");
      box.appendChild(ta);
    } else if (group) {
      var opts = el("div", "opts");
      var list = f.options.slice(); if (f.other) list.push("Інше");
      list.forEach(function (o) {
        var l = el("label", "opt"); var i = el("input");
        i.type = f.type === "radio" ? "radio" : "checkbox"; i.name = f.name; i.value = o;
        l.appendChild(i); l.appendChild(el("span", "", o)); opts.appendChild(l);
      });
      box.appendChild(opts);
      if (f.other) {
        var ot = el("input", "other"); ot.type = "text"; ot.name = f.name + "_inshe"; ot.maxLength = 200; ot.hidden = true;
        ot.setAttribute("aria-label", "Уточніть свій варіант"); ot.placeholder = "Уточніть свій варіант";
        box.appendChild(ot);
        opts.addEventListener("change", function () {
          var on = !!opts.querySelector('input[value="Інше"]:checked');
          ot.hidden = !on; if (on) ot.focus();
        });
      }
    } else if (f.type === "file") {
var fl = el("label", "file"); var fi = el("input");
fi.type = "file"; fi.id = id; fi.name = f.name; fi.multiple = true; fi.accept = "image/*,.pdf,.doc,.docx";
if (f.req) fi.setAttribute("aria-required", "true");
var pt = el("span", "pick-txt", "Обрати файл"); var nm = el("span", "names", "Файл ще не обрано");
fl.appendChild(fi); fl.appendChild(pt); fl.appendChild(nm); box.appendChild(fl);
fi.addEventListener("change", function () {
var names = Array.prototype.map.call(fi.files, function (x) { return x.name; });
fl.classList.toggle("has", names.length > 0);
pt.textContent = names.length ? "Замінити файл" : "Обрати файл";
nm.textContent = names.length ? names.join(", ") : "Файл ще не обрано";
});
} else if (f.type === "docs") {
var dl = el("div", "docs");
f.items.forEach(function (it) {
var a = el("a", "doc-link"); a.href = it.href; a.setAttribute("download", "");
a.appendChild(el("b", "", "DOCX"));
var sp = el("span", "", it.title); sp.appendChild(el("small", "", it.note)); a.appendChild(sp);
dl.appendChild(a);
});
box.appendChild(dl);
} else if (f.type === "consent") {
      var head = el("div", "", f.label); head.style.fontWeight = "600"; head.style.marginBottom = ".5rem";
      if (f.req) { var st = el("span", "req", " *"); st.setAttribute("aria-hidden", "true"); head.appendChild(st); }
      box.appendChild(head);
      var c = el("label", "consent"); var cb = el("input"); cb.type = "checkbox"; cb.name = f.name; cb.value = "Так";
      c.appendChild(cb); c.appendChild(el("span", "", f.text)); box.appendChild(c);
    }
    var err = el("div", "err"); err.id = id + "e"; err.setAttribute("role", "alert"); box.appendChild(err);
    box.addEventListener("input", function () { box.classList.remove("bad"); });
    box.addEventListener("change", function () { box.classList.remove("bad"); });
    return box;
  }

  F.steps.forEach(function (s, i) {
    var sec = el("section", "step");
    var h = el("h2", "", s.title); h.tabIndex = -1; sec.appendChild(h);
    if (s.hint) sec.appendChild(el("p", "hint", s.hint));
    s.fields.forEach(function (f, n) { sec.appendChild(buildField(f, n)); });
    stepsBox.appendChild(sec); s.node = sec;
    var d = el("li", "", s.title); dots.appendChild(d); s.dot = d;
  });

  /* ----- Читання відповідей ----- */
  function valueOf(f) {
if (f.type === "docs") return "";
if (f.type === "file") return Array.prototype.map.call(form[f.name].files, function (x) { return x.name; }).join(", ");
    if (f.type === "radio") {
      var r = form.querySelector('input[name="' + f.name + '"]:checked');
      if (!r) return "";
      return r.value === "Інше" ? "Інше: " + form[f.name + "_inshe"].value.trim() : r.value;
    }
    if (f.type === "checks") {
      return Array.prototype.map.call(form.querySelectorAll('input[name="' + f.name + '"]:checked'), function (c) {
        return c.value === "Інше" ? "Інше: " + form[f.name + "_inshe"].value.trim() : c.value;
      }).join("; ");
    }
    if (f.type === "consent") return form[f.name].checked ? "Так" : "";
    return form[f.name].value.trim();
  }
  function values() { var v = {}; F.steps.forEach(function (s) { s.fields.forEach(function (f) { v[f.name] = valueOf(f); }); }); return v; }
  function active() { var v = values(); return F.steps.filter(function (s) { return !s.when || s.when(v); }); }

  function check(step) {
    var first = null;
    step.fields.forEach(function (f) {
      var box = step.node.querySelector('[data-name="' + f.name + '"]');
      var val = valueOf(f), msg = "";
      if (f.req && !val) msg = f.type === "file" ? "Прикріпіть фото або скан підписаної згоди." : f.type === "consent" ? "Без цієї згоди ми не можемо прийняти анкету." : (f.type === "radio" || f.type === "checks") ? "Оберіть варіант." : "Заповніть це поле.";
      else if (val && f.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val)) msg = "Перевірте адресу: у ній має бути знак @ і крапка.";
      else if (val && f.type === "tel" && !/^\+?[0-9][0-9 ()\-]{8,17}$/.test(val)) msg = "Вкажіть номер цифрами, наприклад +380 67 123 45 67.";
      else if (f.type === "file" && Array.prototype.some.call(form[f.name].files, function (x) { return !/^image\/|pdf|word|officedocument/.test(x.type) && !/\.(jpe?g|png|heic|heif|webp|pdf|docx?)$/i.test(x.name); })) msg = "Прикріпіть фото, скан або PDF.";
else if (f.type === "file" && filesSize() > LIMIT) msg = "Файли завеликі: разом вони мають бути до 10 МБ. Зменште фото або зробіть один PDF.";
else if (/Інше: (;|$)/.test(val + ";")) msg = "Уточніть свій варіант у полі «Інше».";
      box.classList.toggle("bad", !!msg);
      box.querySelector(".err").textContent = msg;
      if (msg && !first) first = box;
    });
    if (first) { var t = first.querySelector("input, textarea"); if (t) t.focus(); }
    return !first;
  }

  /* ----- Перехід між кроками ----- */
  var cur = F.steps[0];
  function show(step, dir) {
    var act = active(), idx = act.indexOf(step);
    F.steps.forEach(function (s) {
      s.node.classList.remove("on", "back");
      s.dot.hidden = act.indexOf(s) < 0;
      s.dot.classList.toggle("done", act.indexOf(s) > -1 && act.indexOf(s) < idx);
      s.dot.classList.toggle("now", s === step);
    });
    void step.node.offsetWidth;
    step.node.classList.add("on"); if (dir < 0) step.node.classList.add("back");
    cur = step;
    document.getElementById("bar").style.setProperty("--p", (idx + 1) / act.length);
    document.getElementById("count").textContent = "Крок " + (idx + 1) + " з " + act.length;
    document.getElementById("side").style.setProperty("--s", idx);
    back.hidden = idx === 0;
    next.textContent = idx === act.length - 1 ? "Надіслати анкету" : "Далі";
    status.textContent = "";
    if (dir) { step.node.querySelector("h2").focus({ preventScroll: true }); document.querySelector(".main").scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" }); }
  }
  show(cur, 0);
if (new URLSearchParams(location.search).get("nadislano") === "1") {
document.getElementById("wizard").hidden = true;
document.getElementById("done-text").textContent = F.done;
document.getElementById("done").classList.add("on");
F.steps.forEach(function (s) { s.dot.classList.remove("now"); if (!s.dot.hidden) s.dot.classList.add("done"); });
try { history.replaceState(null, "", location.pathname + "?f=" + key); } catch (e) {}
}

  back.addEventListener("click", function () { var a = active(), i = a.indexOf(cur); if (i > 0) show(a[i - 1], -1); });

  function confetti() {
    if (calm() || !document.body.animate) return;
    var colors = ["#2B3FD6", "#FFC93C", "#FF5C8A", "#8FE0C6", "#FFFFFF"];
    for (var i = 0; i < 60; i++) {
      var b = el("span", "bit");
      b.style.left = window.innerWidth * (0.55 + Math.random() * 0.2) + "px"; b.style.top = window.innerHeight * 0.45 + "px";
      b.style.background = colors[i % colors.length];
      document.body.appendChild(b);
      var a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 320;
      b.animate([
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: "translate(" + Math.cos(a) * d + "px," + (Math.sin(a) * d - 160) + "px) rotate(" + (Math.random() * 720 - 360) + "deg)", opacity: 1, offset: .7 },
        { transform: "translate(" + Math.cos(a) * d * 1.1 + "px," + (Math.sin(a) * d + 220) + "px) rotate(720deg)", opacity: 0 }
      ], { duration: 1500 + Math.random() * 800, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = (function (n) { return function () { n.remove(); }; })(b);
    }
  }

  var mail = (D.email || "").trim();
  var mailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail);

  // Анкету приймає наш власний сервер (kapsula.gs, аркуш «Пропозиції активностей»). Адмін бачить її в адмінці → «Відгуки».
  var API = String((D.kapsula || {}).adresa || "").trim();
  function deliver(forma, polia, sproba) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ a: "anketa", forma: forma, polia: polia, _honey: form._honey.value }) }).then(function (r) { return r.json(); })
      .catch(function (e) { if (sproba) throw e; return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return deliver(forma, polia, 1); }); });
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!check(cur)) return;
    var act = active(), i = act.indexOf(cur);
    if (i < act.length - 1) { show(act[i + 1], 1); return; }
    if (form._honey.value) return;
    var v = values();
    next.disabled = true; status.textContent = "Надсилаємо…";
    var polia = [];
    F.steps.forEach(function (st) { var on = act.indexOf(st) > -1; st.fields.forEach(function (f) { if (f.type !== "docs") polia.push([f.label, on ? v[f.name] : ""]); }); });
    deliver(key, polia).then(function (j) {
      if (!j || !j.ok) { var er = new Error("fail"); er.info = (j && j.message) || ""; throw er; }
      document.getElementById("wizard").hidden = true;
      document.getElementById("done-text").textContent = F.done;
      document.getElementById("done").classList.add("on");
      F.steps.forEach(function (s) { s.dot.classList.remove("now"); if (!s.dot.hidden) s.dot.classList.add("done"); });
      confetti();
    }).catch(function (er) {
      var info = (er && er.info) || "";
      next.disabled = false;
      status.textContent = "Не вдалося надіслати. " + (info ? info + ". " : "Перевірте інтернет і спробуйте ще раз, відповіді збережено на цій сторінці. ") + "Або напишіть на " + mail + ".";
    });
  });
})();
