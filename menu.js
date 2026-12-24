/*
  ВЕЛИКЕ МЕНЮ САЙТУ: кнопка «Меню» і панель з усіма розділами та сторінками.
  На головній кнопка додається у верхню панель, на інших сторінках — у #menu-slot.
*/
(function () {
  var I = {"moon":"<path d=\"M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z\" />","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />","map-pin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /><circle cx=\"12\" cy=\"10\" r=\"3\" />","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /><path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /><circle cx=\"9\" cy=\"7\" r=\"4\" />","scroll":"<path d=\"M19 17V5a2 2 0 0 0-2-2H4\" /><path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" />","clipboard-list":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /><path d=\"M12 11h4\" /><path d=\"M12 16h4\" /><path d=\"M8 11h.01\" /><path d=\"M8 16h.01\" />","phone":"<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\" />","ticket":"<path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\" /><path d=\"M13 5v2\" /><path d=\"M13 17v2\" /><path d=\"M13 11v2\" />","hourglass":"<path d=\"M5 22h14\" /><path d=\"M5 2h14\" /><path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\" /><path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\" />","trophy":"<path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\" /><path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\" /><path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\" /><path d=\"M4 22h16\" /><path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\" /><path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\" />","chart-bar":"<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /><path d=\"M7 16h8\" /><path d=\"M7 11h12\" /><path d=\"M7 6h3\" />","heart-handshake":"<path d=\"M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762\" />","megaphone":"<path d=\"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z\" /><path d=\"M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14\" /><path d=\"M8 6v8\" />","gift":"<path d=\"M12 7v14\" /><path d=\"M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\" /><path d=\"M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5\" /><rect x=\"3\" y=\"7\" width=\"18\" height=\"4\" rx=\"1\" />","handshake":"<path d=\"m11 17 2 2a1 1 0 1 0 3-3\" /><path d=\"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4\" /><path d=\"m21 3 1 11h-2\" /><path d=\"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3\" /><path d=\"M3 4h8\" />","rotate-3d":"<path d=\"m15.194 13.707 3.814 1.86-1.86 3.814\" /><path d=\"M16.472 7.528A5 10 0 1 0 13 21.798\" /><path d=\"M21.798 11A10 5 0 1 0 19 15.57\" />","map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\" /><path d=\"M15 5.764v15\" /><path d=\"M9 3.236v15\" />","newspaper":"<path d=\"M15 18h-5\" /><path d=\"M18 14h-8\" /><path d=\"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2\" /><rect width=\"8\" height=\"4\" x=\"10\" y=\"6\" rx=\"1\" />","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /><path d=\"M20 2v4\" /><path d=\"M22 4h-4\" /><circle cx=\"4\" cy=\"20\" r=\"2\" />","menu":"<path d=\"M4 5h16\" /><path d=\"M4 12h16\" /><path d=\"M4 19h16\" />","x":"<path d=\"M18 6 6 18\" /><path d=\"m6 6 12 12\" />","calendar":"<path d=\"M8 2v3\" /><path d=\"M16 2v3\" /><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /><path d=\"M3 9h18\" />","clock":"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 6v6l4 2\" />","heart":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" />","plus":"<path d=\"M5 12h14\" /><path d=\"M12 5v14\" />","arrow-right":"<path d=\"M5 12h14\" /><path d=\"m12 5 7 7-7 7\" />","check":"<path d=\"M20 6 9 17l-5-5\" />","share-2":"<circle cx=\"18\" cy=\"5\" r=\"3\" /><circle cx=\"6\" cy=\"12\" r=\"3\" /><circle cx=\"18\" cy=\"19\" r=\"3\" /><line x1=\"8.59\" x2=\"15.42\" y1=\"13.51\" y2=\"17.49\" /><line x1=\"15.41\" x2=\"8.59\" y1=\"6.51\" y2=\"10.49\" />","qr-code":"<rect width=\"5\" height=\"5\" x=\"3\" y=\"3\" rx=\"1\" /><rect width=\"5\" height=\"5\" x=\"16\" y=\"3\" rx=\"1\" /><rect width=\"5\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" /><path d=\"M21 16h-3a2 2 0 0 0-2 2v3\" /><path d=\"M21 21v.01\" /><path d=\"M12 7v3a2 2 0 0 1-2 2H7\" /><path d=\"M3 12h.01\" /><path d=\"M12 3h.01\" /><path d=\"M12 16v.01\" /><path d=\"M16 12h1\" /><path d=\"M21 12v.01\" /><path d=\"M12 21v-1\" />","image":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" /><circle cx=\"9\" cy=\"9\" r=\"2\" /><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" />"};
  window.IKONKY = I;
  function svg(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || "") + "</svg>"; }
  var onIndex = !!document.getElementById("pro");
  function a(hash) { return onIndex ? hash : "index.html" + hash; }
  var GROUPS = [
    { t: "Простір", c: "#FFC93C", items: [
      ["Про нас", a("#pro"), "house"], ["Де ми", a("#licei"), "map-pin"], ["Команда", a("#komanda"), "users"],
      ["Правила", a("#pravyla"), "scroll"], ["Анкети", a("#ankety"), "clipboard-list"], ["Контакти", a("#kontakty"), "phone"]] },
    { t: "Життя простору", c: "#8FE0C6", items: [
      ["Різдвяний вертеп", "vertep.html", "sparkles"], ["Афіша подій", "afisha.html", "ticket"], ["Фото з подій", "halereia.html", "image"], ["Капсула часу", a("#kapsula"), "hourglass"],
      ["Досягнення", "dosyagnennia.html", "trophy"], ["Рейтинг учасників", "dosyagnennia.html#reityng", "chart-bar"],
      ["Тест «Хто ти в просторі?»", "khto-ty.html", "sparkles"], ["Паспорт учасника", "pasport.html", "scroll"]] },
    { t: "Громада", c: "#FF8FB0", items: [
      ["Стіна подяк", "stina.html", "heart-handshake"], ["Дошка оголошень Степанівки", "doshka.html", "megaphone"],
      ["Список бажань простору", "bazhannia.html", "gift"], ["Партнерам", "partnery.html", "handshake"]] },
    { t: "Відкривай", c: "#DAF767", items: [
      ["Медіакуток", "media.html", "newspaper"],
      ["Віртуальна екскурсія", "ekskursiia.html", "rotate-3d", 1]] }
  ];
  var css = document.createElement("style");
  css.textContent = [
    ".mn-btn{display:inline-flex;align-items:center;gap:.5rem;font:inherit;font-size:.95rem;font-weight:600;color:#fff;cursor:pointer;padding:.35rem 1rem .35rem .35rem;border-radius:999px;background:#1B2559;border:0;white-space:nowrap;transition:transform .3s cubic-bezier(.2,.8,.2,1)}",
    ".mn-btn:hover{transform:translateY(-2px)}",
    ".mn-btn i{display:grid;place-items:center;width:1.95rem;height:1.95rem;border-radius:50%;background:#DAF767;color:#1B2559}",
    ".mn-btn svg{width:1.1rem;height:1.1rem}",
    ".mn{position:fixed;inset:0;z-index:180;overflow:auto;background:#0D1446;color:#fff;font-family:'Golos Text','Segoe UI',Arial,sans-serif;clip-path:circle(0% at calc(100% - 3rem) 2.5rem);transition:clip-path .6s cubic-bezier(.7,0,.2,1);visibility:hidden}",
    ".mn.on{clip-path:circle(150% at calc(100% - 3rem) 2.5rem);visibility:visible}",
    ".mn-in{max-width:74rem;margin:0 auto;padding:1.2rem 1.25rem 3rem}",
    ".mn-top{display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1.6rem}",
    ".mn-top b{font-family:Unbounded,'Arial Black',sans-serif;font-size:1.1rem}",
    ".mn-x{width:2.8rem;height:2.8rem;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;display:grid;place-items:center}",
    ".mn-x svg{width:1.3rem;height:1.3rem}",
    ".mn-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.4rem}",
    ".mn-g h3{font-family:Unbounded,'Arial Black',sans-serif;font-size:.85rem;letter-spacing:.06em;text-transform:uppercase;margin:0 0 .8rem;color:var(--c)}",
    ".mn-g ul{list-style:none;margin:0;padding:0;display:grid;gap:.45rem}",
    ".mn-g a,.mn-g span.soon{display:flex;align-items:center;gap:.75rem;padding:.7rem .8rem;border-radius:16px;text-decoration:none;color:#fff;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);font-weight:500;transition:background .25s,transform .3s cubic-bezier(.2,.8,.2,1);opacity:0;transform:translateY(12px)}",
    ".mn.on .mn-g a,.mn.on .mn-g span.soon{opacity:1;transform:none;transition:opacity .5s ease var(--d),transform .6s cubic-bezier(.2,.8,.2,1) var(--d),background .25s}",
    ".mn-g a:hover{background:rgba(255,255,255,.14)}",
    ".mn-g a i,.mn-g span.soon i{display:grid;place-items:center;width:2.2rem;height:2.2rem;flex:none;border-radius:12px;background:var(--c);color:#1B2559}",
    ".mn-g a svg,.mn-g span.soon svg{width:1.15rem;height:1.15rem}",
    ".mn-g span.soon{opacity:.55!important;cursor:default}",
    ".mn-g small{margin-left:auto;font-size:.68rem;font-weight:700;padding:.15rem .5rem;border-radius:999px;background:rgba(218,247,103,.18);color:#DAF767;white-space:nowrap}",
    "@media (max-width:900px){.mn-g{grid-template-columns:1fr 1fr}}",
    "@media (max-width:560px){.mn-g{grid-template-columns:1fr}.mn-btn span{display:none}.mn-btn{padding:.35rem}}",
    "@media (prefers-reduced-motion:reduce){.mn{transition:none}.mn-g a,.mn-g span.soon{transition:none!important}}"
  ].join("\n");
  document.head.appendChild(css);
  var panel, btn;
  function build() {
    panel = document.createElement("nav"); panel.className = "mn"; panel.setAttribute("aria-label", "Усі розділи сайту"); panel.hidden = true;
    var inner = document.createElement("div"); inner.className = "mn-in";
    var top = document.createElement("div"); top.className = "mn-top";
    top.innerHTML = '<b>Повір у себе · меню</b>';
    var x = document.createElement("button"); x.type = "button"; x.className = "mn-x"; x.setAttribute("aria-label", "Закрити меню"); x.innerHTML = svg("x");
    x.addEventListener("click", close); top.appendChild(x); inner.appendChild(top);
    var g = document.createElement("div"); g.className = "mn-g";
    var k = 0;
    GROUPS.forEach(function (gr) {
      var col = document.createElement("div"); col.style.setProperty("--c", gr.c);
      var h = document.createElement("h3"); h.textContent = gr.t; col.appendChild(h);
      var ul = document.createElement("ul");
      gr.items.forEach(function (it) {
        var li = document.createElement("li");
        var el = document.createElement(it[3] && !it[1] ? "span" : "a");
        if (it[3] && !it[1]) el.className = "soon"; else el.href = it[1];
        el.style.setProperty("--d", (0.12 + (k++) * 0.025) + "s");
        el.innerHTML = "<i>" + svg(it[2]) + "</i>";
        el.appendChild(document.createTextNode(it[0]));
        if (it[3]) { var s = document.createElement("small"); s.textContent = "скоро"; el.appendChild(s); }
        if (el.tagName === "A") el.addEventListener("click", function () { setTimeout(close, 50); });
        li.appendChild(el); ul.appendChild(li);
      });
      col.appendChild(ul); g.appendChild(col);
    });
    inner.appendChild(g); panel.appendChild(inner);
    document.body.appendChild(panel);
  }
  function open() { if (!panel) build(); panel.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { panel.classList.add("on"); }); }); document.documentElement.style.overflow = "hidden"; document.addEventListener("keydown", esc); btn.setAttribute("aria-expanded", "true"); }
  function close() { if (!panel) return; panel.classList.remove("on"); document.documentElement.style.overflow = ""; document.removeEventListener("keydown", esc); btn.setAttribute("aria-expanded", "false"); setTimeout(function () { if (!panel.classList.contains("on")) panel.hidden = true; }, 650); btn.focus(); }
  function esc(e) { if (e.key === "Escape") close(); }
  function mount() {
    btn = document.createElement("button"); btn.type = "button"; btn.className = "mn-btn"; btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = "<i>" + svg("menu") + "</i><span>Меню</span>";
    btn.addEventListener("click", open);
    var slot = document.getElementById("menu-slot"), top = document.querySelector(".top");
    if (slot) slot.appendChild(btn); else if (top) top.appendChild(btn); else { btn.style.cssText = "position:fixed;top:1rem;right:1rem;z-index:60"; document.body.appendChild(btn); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
