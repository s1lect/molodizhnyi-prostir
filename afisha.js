/*
  АФІША ПОДІЙ: квитки, які можна «відірвати» (запис «Я прийду»), таймер до найближчої події,
  лічильник тих, хто йде, і додавання в календар. Події додає адмін: kapsula-admin.html → «Афіша».
  Використання: <div data-afisha="1"></div> (лише найближча) або <div data-afisha="vsi"></div> (усі).
*/
(function () {
  var D = window.DANI || {};
  var API = String((D.kapsula || {}).adresa || "").trim();
  var apiOk = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(API);
  var COL = { sun: "#FFC93C", mint: "#8FE0C6", pink: "#FF8FB0", lime: "#DAF767", coral: "#FF8870", cobalt: "#8496FF" };
  function pl(n, a, b, c) { var m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function get(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var TZ = { timeZone: "Europe/Kyiv" };
  function fmt(t, o) { return new Date(t).toLocaleString("uk-UA", Object.assign({}, TZ, o)); }

  var css = document.createElement("style");
  css.textContent = [
    ".tk-list{display:grid;gap:1.4rem}",
    ".tk{--c:#FFC93C;position:relative;display:grid;grid-template-columns:minmax(0,1fr) 13rem;filter:drop-shadow(0 26px 34px rgba(13,20,70,.28));color:#1B2559;font-family:'Golos Text','Segoe UI',Arial,sans-serif}",
    ".tk-main,.tk-stub{position:relative;background:#FFFDF6}",
    ".tk-main{display:grid;grid-template-columns:auto 1fr;gap:1.4rem;padding:1.5rem 1.6rem;border-radius:24px 0 0 24px;-webkit-mask:radial-gradient(circle at 100% 0,transparent 14px,#000 14.5px) top right/51% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 14px,#000 14.5px) bottom right/51% 51% no-repeat,linear-gradient(#000,#000) left/50% 100% no-repeat;mask:radial-gradient(circle at 100% 0,transparent 14px,#000 14.5px) top right/51% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 14px,#000 14.5px) bottom right/51% 51% no-repeat,linear-gradient(#000,#000) left/50% 100% no-repeat}",
    ".tk-stub{display:grid;place-items:center;align-content:center;gap:.7rem;padding:1.4rem 1rem;border-radius:0 24px 24px 0;background:var(--c);text-align:center;transform-origin:0 0;transition:transform .9s cubic-bezier(.5,-0.4,.3,1),opacity .7s ease .2s;-webkit-mask:radial-gradient(circle at 0 0,transparent 14px,#000 14.5px) top left/51% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 14px,#000 14.5px) bottom left/51% 51% no-repeat,linear-gradient(#000,#000) right/50% 100% no-repeat;mask:radial-gradient(circle at 0 0,transparent 14px,#000 14.5px) top left/51% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 14px,#000 14.5px) bottom left/51% 51% no-repeat,linear-gradient(#000,#000) right/50% 100% no-repeat}",
    ".tk-stub::before{content:'';position:absolute;left:0;top:18px;bottom:18px;border-left:3px dashed rgba(27,37,89,.3)}",
    ".tk-date{display:grid;place-items:center;align-content:center;width:6.2rem;min-height:6.6rem;padding:.6rem;border-radius:18px;background:var(--c);text-align:center;position:relative}",
    ".tk-date b{display:block;font-family:Unbounded,'Arial Black',sans-serif;font-size:2.4rem;line-height:1;font-weight:900}",
    ".tk-date span{display:block;font-weight:700;font-size:.82rem;text-transform:uppercase;letter-spacing:.06em;margin-top:.2rem}",
    ".tk-date small{display:block;font-size:.78rem;opacity:.75}",
    ".tk-date em{position:absolute;top:-.7rem;right:-.7rem;font-style:normal;font-size:1.6rem;filter:drop-shadow(0 4px 6px rgba(0,0,0,.2))}",
    ".tk-k{display:inline-flex;align-items:center;gap:.4rem;font-size:.75rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;opacity:.6}",
    ".tk h3{font-family:Unbounded,'Arial Black',sans-serif;font-size:clamp(1.15rem,2.4vw,1.6rem);line-height:1.15;margin:.35rem 0 .5rem}",
    ".tk-meta{display:flex;flex-wrap:wrap;gap:.3rem 1rem;font-size:.92rem;font-weight:500}",
    ".tk-meta span{display:inline-flex;align-items:center;gap:.35rem}",
    ".tk-meta svg{width:1rem;height:1rem;opacity:.6}",
    ".tk p.tk-o{margin:.7rem 0 0;font-size:.95rem;opacity:.85;white-space:pre-line}",
    ".tk-go{display:flex;align-items:center;gap:.6rem;margin-top:.9rem;font-size:.88rem;font-weight:600}",
    ".tk-av{display:flex}",
    ".tk-av .acc-av{width:1.9rem;height:1.9rem;font-size:.6rem;margin-left:-.45rem;box-shadow:0 0 0 2px #FFFDF6}",
    ".tk-av .acc-av:first-child{margin-left:0}",
    ".tk-cd{display:flex;gap:.4rem;margin-top:1rem}",
    ".tk-cd div{min-width:3.6rem;padding:.45rem .5rem;border-radius:12px;background:#1B2559;color:#fff;text-align:center}",
    ".tk-cd b{display:block;font-family:Unbounded,'Arial Black',sans-serif;font-size:1.2rem;line-height:1.1;font-variant-numeric:tabular-nums}",
    ".tk-cd small{font-size:.62rem;text-transform:uppercase;letter-spacing:.08em;opacity:.7}",
    ".tk-n{font-family:Unbounded,'Arial Black',sans-serif;font-size:2.2rem;line-height:1;font-weight:900}",
    ".tk-nl{font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.75}",
    ".tk-btn{border:0;border-radius:999px;padding:.85rem 1.2rem;font:inherit;font-weight:800;background:#1B2559;color:#fff;cursor:pointer;transition:transform .2s}",
    ".tk-btn:hover{transform:scale(1.05)}.tk-btn:disabled{opacity:.6;cursor:wait}",
    ".tk-sm{border:0;background:none;font:inherit;font-size:.8rem;font-weight:600;text-decoration:underline;cursor:pointer;color:#1B2559;opacity:.75}",
    ".tk.torn .tk-stub{transform:translate(18px,26px) rotate(14deg);opacity:0;pointer-events:none}",
    ".tk-mine{position:absolute;right:0;top:0;bottom:0;width:13rem;display:none;place-items:center;align-content:center;gap:.4rem;text-align:center;padding:1rem;border:3px dashed rgba(27,37,89,.25);border-left:0;border-radius:0 24px 24px 0;background:rgba(255,253,246,.6)}",
    ".tk.torn .tk-mine{display:grid}",
    ".tk-mine b{font-family:Unbounded,'Arial Black',sans-serif;font-size:1rem}",
    ".tk-mine span{font-size:.82rem;opacity:.75}",
    ".tk.past{filter:grayscale(.85) drop-shadow(0 18px 24px rgba(13,20,70,.18));opacity:.75}",
    ".tk.past .tk-stub{--c:#DCE3FB}",
    ".tk-ics{display:inline-flex;align-items:center;gap:.35rem;margin-top:.8rem;margin-right:.8rem;font-size:.85rem;font-weight:600;background:none;border:0;padding:0;color:#1B2559;cursor:pointer;text-decoration:underline;text-underline-offset:.2em}",
    ".tk-ics svg{width:1.05rem;height:1.05rem;flex:none}",
    ".tk-empty{padding:2.2rem 1.6rem;border-radius:24px;background:rgba(255,255,255,.85);color:#1B2559;text-align:center}",
    ".tk-empty b{display:block;font-family:Unbounded,'Arial Black',sans-serif;font-size:1.2rem;margin-bottom:.4rem}",
    "@media (max-width:720px){",
    ".tk{grid-template-columns:1fr}",
    ".tk-main{grid-template-columns:1fr;border-radius:24px 24px 0 0;padding:1.3rem;-webkit-mask:radial-gradient(circle at 0 100%,transparent 14px,#000 14.5px) bottom left/51% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 14px,#000 14.5px) bottom right/51% 51% no-repeat,linear-gradient(#000,#000) top/100% 50% no-repeat;mask:radial-gradient(circle at 0 100%,transparent 14px,#000 14.5px) bottom left/51% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 14px,#000 14.5px) bottom right/51% 51% no-repeat,linear-gradient(#000,#000) top/100% 50% no-repeat}",
    ".tk-date{width:auto;min-height:0;grid-template-columns:auto auto auto;justify-content:start;gap:.7rem;padding:.7rem 1rem}",
    ".tk-date b{font-size:1.9rem}.tk-date span,.tk-date small{margin:0}",
    ".tk-stub{border-radius:0 0 24px 24px;grid-template-columns:auto auto;justify-content:space-between;align-items:center;text-align:left;padding:1.1rem 1.3rem;transform-origin:100% 0;-webkit-mask:radial-gradient(circle at 0 0,transparent 14px,#000 14.5px) top left/51% 51% no-repeat,radial-gradient(circle at 100% 0,transparent 14px,#000 14.5px) top right/51% 51% no-repeat,linear-gradient(#000,#000) bottom/100% 50% no-repeat;mask:radial-gradient(circle at 0 0,transparent 14px,#000 14.5px) top left/51% 51% no-repeat,radial-gradient(circle at 100% 0,transparent 14px,#000 14.5px) top right/51% 51% no-repeat,linear-gradient(#000,#000) bottom/100% 50% no-repeat}",
    ".tk-stub::before{left:18px;right:18px;top:0;bottom:auto;border-left:0;border-top:3px dashed rgba(27,37,89,.3)}",
    ".tk.torn .tk-stub{transform:translate(10px,30px) rotate(-8deg)}",
    ".tk-mine{position:relative;width:auto;border:3px dashed rgba(27,37,89,.25);border-top:0;border-radius:0 0 24px 24px;grid-template-columns:auto;padding:1rem}",
    ".tk.torn{grid-template-rows:auto auto}",
    ".tk.torn .tk-stub{position:absolute;left:0;right:0;bottom:0}",
    "}",
    "@media (prefers-reduced-motion:reduce){.tk-stub{transition:none}}"
  ].join("\n");
  document.head.appendChild(css);
  var IC = window.IKONKY || {};
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || "") + "</svg>"; }

  var data = null, hosts = [], loading = null;
  function load() {
    if (!apiOk) return Promise.resolve(null);
    if (loading) return loading;
    loading = fetch(API + "?a=podii&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) { loading = null; if (j && j.ok) data = j; renderAll(); return j; })
      .catch(function () { loading = null; renderAll(); });
    return loading;
  }
  function prystrii() { return window.PASHALKY ? window.PASHALKY.prystrii() : ""; }
  function ics(p) {
    function dt(t) { return new Date(t).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
    var end = p.kinets || p.pochatok + 2 * 36e5;
    var body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Povir u sebe//UA", "BEGIN:VEVENT", "UID:" + p.id + "@molodprostir.com.ua", "DTSTAMP:" + dt(Date.now()),
      "DTSTART:" + dt(p.pochatok), "DTEND:" + dt(end), "SUMMARY:" + p.nazva.replace(/[,;]/g, " "), "LOCATION:" + (p.mistse || "Молодіжний простір «Повір у себе»").replace(/[,;]/g, " "),
      "DESCRIPTION:" + (p.opys || "").replace(/\n/g, "\\n").replace(/[,;]/g, " "), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = el("a"); a.href = URL.createObjectURL(new Blob([body], { type: "text/calendar" })); a.download = "podiia-" + p.id + ".ics";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function countdown(box, t) {
    var cells = [["днів", 86400], ["год", 3600], ["хв", 60], ["сек", 1]].map(function (u) {
      var d = el("div"); var b = el("b"); d.appendChild(b); d.appendChild(el("small", "", u[0])); box.appendChild(d); return [b, u[1]];
    });
    function tick() {
      var s = Math.max(0, Math.floor((t - Date.now()) / 1000));
      var v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
      cells.forEach(function (c, i) { c[0].textContent = i ? (v[i] < 10 ? "0" : "") + v[i] : v[i]; });
      if (s <= 0) box.innerHTML = "<div style='min-width:auto;padding:.45rem .9rem'><b style='font-size:1rem'>Уже почалося!</b></div>";
    }
    tick(); var iv = setInterval(function () { if (!box.isConnected) clearInterval(iv); else tick(); }, 1000);
  }
  function ticket(p, nearest) {
    var mine = get("prostir-kvytky");
    var past = (p.kinets || p.pochatok + 3 * 36e5) < Date.now();
    var t = el("article", "tk" + (past ? " past" : "") + (mine[p.id] && !past ? " torn" : ""));
    if (!t.dataset.ruh) { t.setAttribute("data-ruh", "tilt"); t.style.setProperty("--r0", (p.id.charCodeAt(0) % 2 ? 4 : -4) + "deg"); }
    t.id = "podiia-" + p.id;
    t.style.setProperty("--c", COL[p.kolir] || COL.sun);
    var m = el("div", "tk-main");
    var dt = el("div", "tk-date");
    dt.appendChild(el("b", "", fmt(p.pochatok, { day: "numeric" })));
    dt.appendChild(el("span", "", fmt(p.pochatok, { month: "short" }).replace(".", "")));
    dt.appendChild(el("small", "", fmt(p.pochatok, { weekday: "short" }) + " · " + fmt(p.pochatok, { hour: "2-digit", minute: "2-digit" })));
    if (p.znak) dt.appendChild(el("em", "", p.znak));
    m.appendChild(dt);
    var body = el("div");
    body.appendChild(el("span", "tk-k", past ? "Відбулося" : nearest ? "Найближча подія" : "Квиток на подію"));
    body.appendChild(el("h3", "", p.nazva));
    var meta = el("div", "tk-meta");
    var when = el("span"); when.innerHTML = ic("clock"); when.appendChild(document.createTextNode(fmt(p.pochatok, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + (p.kinets ? "–" + fmt(p.kinets, { hour: "2-digit", minute: "2-digit" }) : "")));
    meta.appendChild(when);
    if (p.mistse) { var wh = el("span"); wh.innerHTML = ic("map-pin"); wh.appendChild(document.createTextNode(p.mistse)); meta.appendChild(wh); }
    body.appendChild(meta);
    if (p.opys) body.appendChild(el("p", "tk-o", p.opys));
    if (nearest && !past) { var cd = el("div", "tk-cd"); countdown(cd, p.pochatok); body.appendChild(cd); }
    var go = el("div", "tk-go");
    if ((p.hto || []).length && window.AKAUNT) { var av = el("div", "tk-av"); p.hto.slice(0, 6).forEach(function (u) { av.appendChild(window.AKAUNT.avatar(u)); }); go.appendChild(av); }
    var gt = el("span", "", past ? "Було " + p.pryidut + " " + pl(p.pryidut, "учасник", "учасники", "учасників") : p.pryidut ? "Уже йдуть " + p.pryidut + " " + pl(p.pryidut, "людина", "людини", "людей") + (p.mists ? " з " + p.mists : "") : "Будьте першим, хто запишеться!");
    go.appendChild(gt); body.appendChild(go);
    if (!past) {
      var cal = el("button", "tk-ics"); cal.type = "button"; cal.innerHTML = ic("calendar"); cal.appendChild(document.createTextNode("Додати в календар"));
      cal.addEventListener("click", function () { ics(p); }); body.appendChild(cal);
    }
    m.appendChild(body);
    t.appendChild(m);
    var stub = el("div", "tk-stub");
    var nWrap = el("div"); nWrap.appendChild(el("div", "tk-n", String(p.pryidut || 0))); nWrap.appendChild(el("div", "tk-nl", past ? "були" : pl(p.pryidut || 0, "йде", "йдуть", "йдуть")));
    stub.appendChild(nWrap);
    if (!past) {
      var full = p.mists && p.pryidut >= p.mists;
      var b = el("button", "tk-btn", full ? "Місць немає" : "Я прийду!"); b.type = "button"; b.disabled = !!full;
      b.addEventListener("click", function () { rsvp(p, t, false, b); });
      stub.appendChild(b);
    }
    t.appendChild(stub);
    if (!past) {
      var mn = el("div", "tk-mine");
      mn.appendChild(el("b", "", "Ви йдете ✓"));
      mn.appendChild(el("span", "", mine[p.id] ? "Ваш квиток №" + mine[p.id] : ""));
      var cancel = el("button", "tk-sm", "Скасувати"); cancel.type = "button";
      cancel.addEventListener("click", function () { rsvp(p, t, true, cancel); });
      mn.appendChild(cancel);
      t.appendChild(mn);
    }
    return t;
  }
  function rsvp(p, t, ni, btn) {
    if (!apiOk) return;
    btn.disabled = true;
    var token = window.AKAUNT && window.AKAUNT.token ? window.AKAUNT.token() : "";
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ a: "pryidu", id: p.id, prystrii: prystrii(), token: token || undefined, ni: !!ni }) })
      .then(function (r) { return r.json(); }).then(function (j) {
        btn.disabled = false;
        if (!j || !j.ok) { alertBox(t, (j && j.message) || "Не вдалося. Спробуйте ще раз"); return; }
        var mine = get("prostir-kvytky");
        if (ni) delete mine[p.id]; else mine[p.id] = j.pryidut;
        set("prostir-kvytky", mine);
        p.pryidut = j.pryidut;
        if (!ni) {
          t.querySelector(".tk-mine span").textContent = "Ваш квиток №" + j.pryidut;
          t.classList.add("torn");
          if (window.PASHALKY && window.PASHALKY.toastText) window.PASHALKY.toastText("Квиток ваш! Чекаємо на «" + p.nazva + "»");
        } else t.classList.remove("torn");
        setTimeout(function () { data = null; load(); }, ni ? 50 : 1100);
      }).catch(function () { btn.disabled = false; alertBox(t, "Немає зв'язку. Спробуйте ще раз"); });
  }
  function alertBox(t, msg) {
    var s = t.querySelector(".tk-al") || el("p", "tk-al"); s.textContent = msg;
    s.style.cssText = "margin:.6rem 0 0;font-weight:600;color:#C9364F";
    t.querySelector(".tk-main > div:last-child").appendChild(s);
  }
  function renderAll() { hosts.forEach(render); }
  function render(h) {
    var mode = h.getAttribute("data-afisha");
    h.innerHTML = "";
    if (!data) { h.appendChild(el("p", "loading", apiOk ? "Завантажуємо афішу…" : "Афіша скоро з'явиться.")); return; }
    var now = Date.now();
    var up = data.podii.filter(function (p) { return (p.kinets || p.pochatok + 3 * 36e5) >= now; });
    var past = data.podii.filter(function (p) { return (p.kinets || p.pochatok + 3 * 36e5) < now; }).reverse();
    var list = el("div", "tk-list");
    if (mode === "1") {
      if (up[0]) list.appendChild(ticket(up[0], true));
      else { var e = el("div", "tk-empty"); e.appendChild(el("b", "", "Нові події вже готуються")); e.appendChild(document.createTextNode("Слідкуйте за анонсами в Instagram і Telegram простору.")); list.appendChild(e); }
      h.appendChild(list); return;
    }
    if (!up.length) { var e2 = el("div", "tk-empty"); e2.appendChild(el("b", "", "Поки немає запланованих подій")); e2.appendChild(document.createTextNode("Маєте ідею? Запропонуйте її через анкету на головній!")); list.appendChild(e2); }
    up.forEach(function (p, i) { list.appendChild(ticket(p, i === 0)); });
    h.appendChild(list);
    if (past.length && mode === "vsi") {
      var hh = el("h2", "tk-past-h", "Минулі події"); hh.style.cssText = "margin:3rem 0 1.2rem;font-size:clamp(1.3rem,3vw,1.9rem)";
      h.appendChild(hh);
      var pl2 = el("div", "tk-list"); past.slice(0, 12).forEach(function (p) { pl2.appendChild(ticket(p, false)); }); h.appendChild(pl2);
    }
    if (location.hash.indexOf("#podiia-") === 0) { var tg = document.getElementById(location.hash.slice(1)); if (tg) setTimeout(function () { tg.scrollIntoView({ block: "center" }); }, 200); }
  }
  function init() {
    hosts = [].slice.call(document.querySelectorAll("[data-afisha]"));
    if (!hosts.length) return;
    renderAll(); load();
    setInterval(function () { if (!document.hidden) { load(); } }, 60000);
  }
  window.AFISHA = { load: load };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
