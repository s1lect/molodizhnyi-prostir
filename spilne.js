/* Спільні помічники для сторінок сайту: запити до сервера, вікна, дати */
(function () {
  var D = window.DANI || {};
  var API = String((D.kapsula || {}).adresa || "").trim();
  var apiOk = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(API);
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function pl(n, a, b, c) { var m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); }
  function post(body) {
    if (!apiOk) return Promise.resolve({ ok: false, message: "Сервер ще не підключено" });
    var tk = window.AKAUNT && window.AKAUNT.token ? window.AKAUNT.token() : "";
    if (tk && !body.token) body.token = tk;
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) zarahuvaty(body, j); return j; }).catch(function () { return { ok: false, message: "Немає зв'язку. Перевірте інтернет" }; });
  }
  // Завдання сайту, які виконуються, щойно сервер прийняв дію
  function zarahuvaty(b, j) {
    var P = window.PASHALKY; if (!P) return;
    if (b.a === "dopys") P.znaishov(b.typ === "podyaka" ? "vdiachne-sertse" : "na-doshtsi");
    if (b.a === "test") P.znaishov("khto-ia");
    if (b.a === "serdechko" && j.je) {
      var n = 1; try { n = (+localStorage.getItem("prostir-serdechka") || 0) + 1; localStorage.setItem("prostir-serdechka", n); } catch (e) {}
      if (n >= 5) P.znaishov("shchedre-sertse");
    }
  }
  function get(a, extra) {
    if (!apiOk) return Promise.resolve(null);
    return fetch(API + "?a=" + a + (extra || "") + "&t=" + Date.now()).then(function (r) { return r.json(); }).catch(function () { return null; });
  }
  function koly(t, o) { return new Date(t).toLocaleString("uk-UA", Object.assign({ timeZone: "Europe/Kyiv" }, o || { day: "numeric", month: "long" })); }
  function tomu(t) {
    var s = Math.floor((Date.now() - t) / 1000);
    if (s < 60) return "щойно";
    if (s < 3600) { var m = Math.floor(s / 60); return m + " " + pl(m, "хвилину", "хвилини", "хвилин") + " тому"; }
    if (s < 86400) { var h = Math.floor(s / 3600); return h + " " + pl(h, "годину", "години", "годин") + " тому"; }
    var d = Math.floor(s / 86400); if (d < 8) return d + " " + pl(d, "день", "дні", "днів") + " тому";
    return koly(t);
  }
  function modal(title, build) {
    var m = el("div", "mdl"), c = el("div", "mdl-c");
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    var x = el("button", "mdl-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Закрити");
    function close() { m.classList.remove("on"); document.removeEventListener("keydown", k); setTimeout(function () { m.remove(); }, 300); }
    function k(e) { if (e.key === "Escape") close(); }
    x.addEventListener("click", close);
    m.addEventListener("pointerdown", function (e) { if (e.target === m) close(); });
    c.appendChild(x); c.appendChild(el("h2", "", title));
    build(c, close);
    m.appendChild(c); document.body.appendChild(m);
    document.addEventListener("keydown", k);
    requestAnimationFrame(function () { requestAnimationFrame(function () { m.classList.add("on"); }); });
    var f = c.querySelector("input,textarea,select"); if (f) setTimeout(function () { f.focus(); }, 100);
    return close;
  }
  function field(form, label, name, type, opts) {
    opts = opts || {};
    var l = el("label", "field"); l.appendChild(document.createTextNode(label));
    var i = type === "textarea" ? el("textarea") : type === "select" ? el("select") : el("input");
    if (type !== "textarea" && type !== "select") i.type = type || "text";
    i.name = name;
    if (opts.max) i.maxLength = opts.max;
    if (opts.ph) i.placeholder = opts.ph;
    if (opts.req) i.required = true;
    if (opts.options) opts.options.forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; i.appendChild(op); });
    l.appendChild(i);
    if (opts.hint) l.appendChild(el("em", "", opts.hint));
    form.appendChild(l);
    return i;
  }
  function honey(form) { var l = el("label", "hp"); l.setAttribute("aria-hidden", "true"); l.appendChild(document.createTextNode("Не заповнюйте")); var i = el("input"); i.name = "_honey"; i.tabIndex = -1; i.autocomplete = "off"; l.appendChild(i); form.appendChild(l); return i; }
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ((window.IKONKY || {})[n] || "") + "</svg>"; }
  function prystrii() { return window.PASHALKY ? window.PASHALKY.prystrii() : ""; }
  // Адмін на цьому пристрої (увійшов в адмінку паролем або через Google) — показуємо інструменти модерації прямо на сторінках
  function admin() { try { return localStorage.getItem("kapsula-parol") || ""; } catch (e) { return ""; } }
  function adminPost(body) { body.parol = admin(); return post(body).then(function (j) { if (j && !j.ok && /пароль|застарів/i.test(j.message || "")) { try { localStorage.removeItem("kapsula-parol"); } catch (e) {} } return j; }); }
  // Панель адміна на картці допису: змінити, сховати, видалити
  function adminTools(card, x, typ, onChange) {
    if (!admin()) return;
    var bar = el("div", "adm-bar");
    function b(txt, title, fn) { var k = el("button", "adm-b", txt); k.type = "button"; k.title = title; k.setAttribute("aria-label", title); k.addEventListener("click", function (e) { e.stopPropagation(); fn(k); }); bar.appendChild(k); return k; }
    b("✏️", "Змінити допис", function () {
      modal("Змінити допис", function (c, close) {
        var f = el("form"); f.noValidate = true;
        var t = field(f, typ === "podyaka" ? "Текст подяки" : "Текст оголошення", "tekst", "textarea", { max: typ === "podyaka" ? 600 : 1000 }); t.value = x.tekst;
        var k = field(f, typ === "podyaka" ? "Кому" : "Категорія", "kat", "text", { max: 30 }); k.value = x.kat || "";
        var v = field(f, "Підпис", "vid", "text", { max: 60 }); v.value = x.vid || "";
        var ct = typ === "podyaka" ? null : field(f, "Контакт", "kontakt", "text", { max: 120 }); if (ct) ct.value = x.kontakt || "";
        var ft = window.FOTO && typ !== "podyaka" ? window.FOTO.pole({ label: "Фото до оголошення", znach: x.foto, post: adminPost }) : null; if (ft) f.appendChild(ft);
        var sb = el("button", "btn", "Зберегти зміни"); sb.type = "submit"; f.appendChild(sb);
        var st = el("p", "status"); f.appendChild(st);
        f.addEventListener("submit", function (e) {
          e.preventDefault(); sb.disabled = true; st.textContent = "Зберігаю…";
          if (ft && ft.hasAttribute("aria-busy")) { sb.disabled = false; st.textContent = "Зачекайте, фото ще зберігається"; return; }
          var u = { a: "dopysRedahuvaty", foto: ft ? ft.znach() : undefined, id: x.id, tekst: t.value.trim(), kat: k.value.trim(), vid: v.value.trim(), kontakt: ct ? ct.value.trim() : (x.kontakt || "") };
          adminPost(u).then(function (j) {
            sb.disabled = false;
            if (!j || !j.ok) { st.textContent = (j && j.message) || "Не вдалося зберегти"; return; }
            x.tekst = u.tekst; x.kat = u.kat; x.vid = u.vid; x.kontakt = u.kontakt; if (ft) x.foto = u.foto; close(); onChange("edit");
          });
        });
        c.appendChild(f);
      });
    });
    b("🙈", "Сховати з сайту", function (k) {
      k.disabled = true;
      adminPost({ a: "dopysStatus", id: x.id, status: "відхилено" }).then(function (j) { k.disabled = false; if (j && j.ok) { card.classList.add("adm-out"); setTimeout(function () { onChange("hide"); }, 450); } else alert((j && j.message) || "Не вдалося"); });
    });
    var del = b("🗑", "Видалити назавжди", function (k) {
      if (k.dataset.sure !== "1") { k.dataset.sure = "1"; k.textContent = "Точно?"; k.classList.add("sure"); setTimeout(function () { k.dataset.sure = ""; k.textContent = "🗑"; k.classList.remove("sure"); }, 3500); return; }
      k.disabled = true;
      adminPost({ a: "dopysVydalyty", id: x.id }).then(function (j) { if (j && j.ok) { card.classList.add("adm-out"); setTimeout(function () { onChange("delete"); }, 450); } else { k.disabled = false; alert((j && j.message) || "Не вдалося"); } });
    });
    card.appendChild(bar);
  }
  if (admin() && !document.getElementById("adm-css")) {
    var cs = document.createElement("style"); cs.id = "adm-css";
    cs.textContent = ".adm-bar{position:absolute;z-index:3;top:-1.05rem;right:.4rem;display:flex;gap:.3rem;opacity:.2;transition:opacity .3s}" +
      "*:hover>.adm-bar,.adm-bar:focus-within{opacity:1}" +
      ".adm-b{min-width:2.1rem;height:2.1rem;border:0;border-radius:999px;background:#1B2559;color:#fff;font:inherit;font-size:.85rem;font-weight:700;cursor:pointer;box-shadow:0 8px 16px -8px rgba(13,20,70,.7);transition:transform .25s cubic-bezier(.3,1.6,.5,1),background .2s}" +
      ".adm-b:hover{transform:scale(1.12)}.adm-b.sure{background:#FF5C8A;padding:0 .7rem}" +
      ".adm-out{animation:admout .45s cubic-bezier(.4,0,1,1) forwards!important}@keyframes admout{to{opacity:0;transform:scale(.6) rotate(8deg)}}" +
      ".adm-badge{position:fixed;z-index:120;left:1rem;bottom:1rem;display:flex;align-items:center;gap:.5rem;padding:.55rem .95rem;border-radius:999px;background:#1B2559;color:#DAF767;font-weight:800;font-size:.8rem;box-shadow:0 16px 30px -16px rgba(13,20,70,.8);text-decoration:none}";
    document.head.appendChild(cs);
    document.addEventListener("DOMContentLoaded", function () { var bd = el("a", "adm-badge", "🛡 Режим адміна · до адмінки"); bd.href = "kapsula-admin.html"; document.body.appendChild(bd); });
  }
  window.S = { API: API, apiOk: apiOk, el: el, pl: pl, post: post, get: get, koly: koly, tomu: tomu, modal: modal, field: field, honey: honey, ic: ic, prystrii: prystrii, D: D, admin: admin, adminPost: adminPost, adminTools: adminTools };
})();
