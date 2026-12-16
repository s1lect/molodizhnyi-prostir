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
    ".tk-main{display:grid;grid-template-columns:9.5rem minmax(0,1fr);border-radius:24px 0 0 24px;overflow:hidden;-webkit-mask:radial-gradient(circle at 100% 0,transparent 14px,#000 14.5px) top right/51% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 14px,#000 14.5px) bottom right/51% 51% no-repeat,linear-gradient(#000,#000) left/50% 100% no-repeat;mask:radial-gradient(circle at 100% 0,transparent 14px,#000 14.5px) top right/51% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 14px,#000 14.5px) bottom right/51% 51% no-repeat,linear-gradient(#000,#000) left/50% 100% no-repeat}",
    ".tk-stub{display:grid;place-items:center;align-content:center;gap:.7rem;padding:1.4rem 1rem;border-radius:0 24px 24px 0;background:var(--c);text-align:center;transform-origin:0 0;transition:transform .9s cubic-bezier(.5,-0.4,.3,1),opacity .7s ease .2s;-webkit-mask:radial-gradient(circle at 0 0,transparent 14px,#000 14.5px) top left/51% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 14px,#000 14.5px) bottom left/51% 51% no-repeat,linear-gradient(#000,#000) right/50% 100% no-repeat;mask:radial-gradient(circle at 0 0,transparent 14px,#000 14.5px) top left/51% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 14px,#000 14.5px) bottom left/51% 51% no-repeat,linear-gradient(#000,#000) right/50% 100% no-repeat}",
    ".tk-stub::before{content:'';position:absolute;left:0;top:18px;bottom:18px;border-left:3px dashed rgba(27,37,89,.3)}",
    ".tk-date{position:relative;display:grid;place-items:center;align-content:center;padding:1.2rem .8rem;background:repeating-conic-gradient(from 0deg at 50% 115%,rgba(255,255,255,.3) 0 7deg,transparent 7deg 14deg),var(--c);text-align:center;overflow:hidden}",
    ".tk-date b{display:block;font-family:Unbounded,'Arial Black',sans-serif;font-size:3.6rem;line-height:1;font-weight:900;letter-spacing:-.04em}",
    ".tk-date span{display:block;font-family:Unbounded,'Arial Black',sans-serif;font-weight:700;font-size:.92rem;margin-top:.3rem}",
    ".tk-date small{display:block;margin-top:.7rem;padding:.25rem .7rem;border-radius:999px;background:#1B2559;color:#fff;font-size:.82rem;font-weight:700;white-space:nowrap}",
    ".tk-body{position:relative;padding:1.6rem 1.8rem;min-width:0}",
    ".tk-body>*{position:relative}",
    ".tk-body>.tk-z{position:absolute;right:1.1rem;top:1rem;font-size:3.4rem;line-height:1;rotate:10deg;filter:drop-shadow(0 8px 10px rgba(27,37,89,.25));transition:rotate .5s cubic-bezier(.3,1.8,.5,1),scale .5s}",
    ".tk:hover .tk-z{rotate:-8deg;scale:1.12}",
    ".tk.zn h3{padding-right:4.2rem}",
    ".tk-f{display:block;width:100%;height:13rem;object-fit:cover;border-radius:16px;margin-bottom:1.1rem}.tk.big .tk-f{height:clamp(14rem,30vw,22rem)}.tk.past .tk-f{height:9rem}",
    ".tk.z-foto h3{padding-right:0!important}.tk.z-foto .tk-z{display:none}",
    ".tk-bar{width:8.6rem;height:2rem;background:repeating-linear-gradient(90deg,#1B2559 0 2px,transparent 2px 5px,#1B2559 5px 6px,transparent 6px 8px,#1B2559 8px 12px,transparent 12px 14px);opacity:.8}",
    /* найближча подія: великий кольоровий квиток */
    ".tk.big .tk-main{grid-template-columns:14rem minmax(0,1fr);background:#fff}",
    ".tk.big .tk-date b{font-size:6.4rem}.tk.big .tk-date span{font-size:1.35rem}.tk.big .tk-date small{font-size:.98rem;padding:.35rem .9rem}",
    ".tk.big .tk-body{padding:2.2rem 2.2rem 2rem}",
    ".tk.big h3{font-size:clamp(1.5rem,3.1vw,2.35rem);font-weight:900;line-height:1.1;margin:.5rem 0 .8rem}",
    ".tk.big.zn h3{padding-right:6rem}.tk.big .tk-z{font-size:5.4rem}",
    ".tk.big .tk-n{font-size:3.4rem}.tk.big .tk-btn{font-size:1.08rem;padding:1.05rem 1.5rem}",
    ".tk.big .tk-cd div{min-width:4.4rem;padding:.6rem}.tk.big .tk-cd b{font-size:1.6rem}",
    ".tk-k{display:inline-flex;align-items:center;gap:.4rem;font-size:.88rem;font-weight:700;color:#2B3FD6}",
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
    ".tk-cd small{font-size:.76rem;opacity:.8}",
    ".tk-n{font-family:Unbounded,'Arial Black',sans-serif;font-size:2.2rem;line-height:1;font-weight:900}",
    ".tk-nl{font-size:.92rem;font-weight:700;margin-top:.25rem}",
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
    ".tk.blank .tk-main{background:#fff}.tk.blank .tk-date b{font-size:7rem}",
    ".tk.blank .tk-stub{align-content:center}.tk.blank .tk-stub b{font-family:Unbounded,'Arial Black',sans-serif;font-size:1.15rem;line-height:1.25}",
    ".tk-nh{margin-top:1.1rem;padding:1rem 1.1rem;border-radius:18px;background:#EEF1FB}.tk-nh div{display:flex;align-items:flex-end;gap:.6rem}.tk-nh label{flex:1;min-width:0;display:grid;gap:.4rem;font-weight:700}.tk-nh input{width:100%;min-width:0;padding:.8rem 1rem;border:2px solid transparent;border-radius:14px;background:#fff;color:#1B2559;font:inherit;font-size:1rem;font-weight:500}.tk-nh input:focus{outline:0;border-color:#2B3FD6}.tk-nh p{margin:.5rem 0 0;font-size:.88rem}.tk-nh p:empty{display:none}.tk-nh b{margin-right:.8rem}.tk.big .tk-nh .tk-btn{font-size:1rem;padding:.85rem 1.2rem}",
    ".tk-ga{display:inline-block;margin-top:1rem;text-decoration:none}.tk.past.z-hal{filter:drop-shadow(0 18px 24px rgba(13,20,70,.2));opacity:1}",
    "@media (max-width:420px){.tk-nh div{flex-direction:column;align-items:stretch}}",
    ".tk-acts{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.4rem}.tk-acts a{text-decoration:none;display:inline-block}",
    ".tk-acts a.alt{background:#E7EAFA;color:#1B2559}",
    "@media (max-width:1000px) and (min-width:721px){.tk.big .tk-main{grid-template-columns:10rem minmax(0,1fr)}.tk.big .tk-date b{font-size:4.4rem}}",
    "@media (max-width:720px){",
    ".tk-body,.tk.big .tk-body{padding:1.3rem 1.3rem 1.5rem}.tk.big .tk-main{grid-template-columns:1fr}",
    ".tk.zn h3{padding-right:3.4rem}.tk.big.zn h3{padding-right:4.4rem}.tk.big .tk-z{font-size:3.8rem}.tk-z{font-size:2.9rem!important}",
    ".tk.big .tk-cd div{min-width:0;flex:1;padding:.5rem .2rem}.tk.big .tk-cd b{font-size:1.25rem}.tk-bar{display:none}",
    ".tk{grid-template-columns:1fr}",
    ".tk-main{grid-template-columns:1fr;border-radius:24px 24px 0 0;-webkit-mask:radial-gradient(circle at 0 100%,transparent 14px,#000 14.5px) bottom left/51% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 14px,#000 14.5px) bottom right/51% 51% no-repeat,linear-gradient(#000,#000) top/100% 50% no-repeat;mask:radial-gradient(circle at 0 100%,transparent 14px,#000 14.5px) bottom left/51% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 14px,#000 14.5px) bottom right/51% 51% no-repeat,linear-gradient(#000,#000) top/100% 50% no-repeat}",
    ".tk-date{grid-template-columns:auto auto 1fr;justify-items:start;align-items:center;gap:.7rem;padding:.9rem 1.3rem}",
    ".tk-date b,.tk.big .tk-date b,.tk.blank .tk-date b{font-size:2.9rem}.tk.big .tk-date span{font-size:1.15rem}.tk-date span,.tk-date small{margin:0!important}.tk-date small{justify-self:end}",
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

  var data = null, hosts = [], loading = null, sig = null;
  function load() {
    if (!apiOk) return Promise.resolve(null);
    if (loading) return loading;
    loading = fetch(API + "?a=podii&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) { loading = null; 
      // афіша оновлюється щохвилини: перемальовуємо, лише коли щось змінилося
      if (j && j.ok) { var z = JSON.stringify(j.podii); data = j; if (z === sig) return j; sig = z; }
      renderAll(); try { window.dispatchEvent(new CustomEvent("afisha")); } catch (e) {}
      return j; })
      .catch(function () { loading = null; renderAll(); });
    return loading;
  }
  function prystrii() { return window.PASHALKY ? window.PASHALKY.prystrii() : ""; }
  function ics(p) {
    function dt(t) { return new Date(t).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
    var end = p.kinets || p.pochatok + 2 * 36e5;
    var body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Povir u sebe//UA", "BEGIN:VEVENT", "UID:" + p.id + "@molodprostir.com.ua", "DTSTAMP:" + dt(Date.now()),
      "DTSTART:" + dt(p.pochatok), "DTEND:" + dt(end), "SUMMARY:" + p.nazva.replace(/[,;]/g, " "), "LOCATION:" + (p.mistse || "Молодіжний простір «Повір у себе»").replace(/[,;]/g, " "),
      "DESCRIPTION:" + (p.opys || "").replace(/\n/g, "\\n").replace(/[,;]/g, " "), "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Завтра подія", "TRIGGER:-P1D", "END:VALARM", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Скоро подія", "TRIGGER:-PT2H", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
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
    var t = el("article", "tk" + (past ? " past" : "") + (nearest && !past ? " big" : "") + (p.znak ? " zn" : "") + (mine[p.id] && !past ? " torn" : ""));
    if (!t.dataset.ruh) { t.setAttribute("data-ruh", "tilt"); t.style.setProperty("--r0", (p.id.charCodeAt(0) % 2 ? 4 : -4) + "deg"); }
    t.id = "podiia-" + p.id;
    t.style.setProperty("--c", COL[p.kolir] || COL.sun);
    var m = el("div", "tk-main");
    var dt = el("div", "tk-date");
    dt.appendChild(el("b", "", fmt(p.pochatok, { day: "numeric" })));
    dt.appendChild(el("span", "", fmt(p.pochatok, { day: "numeric", month: "long" }).replace(/^\d+\s*/, "")));
    dt.appendChild(el("small", "", fmt(p.pochatok, { weekday: "short" }) + ", " + fmt(p.pochatok, { hour: "2-digit", minute: "2-digit" })));
    m.appendChild(dt);
    var body = el("div", "tk-body");
    if (p.znak) { var zn = el("span", "tk-z", p.znak); zn.setAttribute("aria-hidden", "true"); body.appendChild(zn); }
    var fo = p.foto && window.FOTO ? window.FOTO.img(p.foto, p.nazva) : null;
    if (fo) { fo.className = "tk-f ft-zoom"; body.insertBefore(fo, body.firstChild); t.classList.add("z-foto"); }
    body.appendChild(el("span", "tk-k", past ? "Відбулося" : nearest ? "Найближча подія" : "Квиток на подію"));
    body.appendChild(el("h3", "", p.nazva));
    var meta = el("div", "tk-meta");
    var when = el("span"); when.innerHTML = ic("clock"); when.appendChild(document.createTextNode(fmt(p.pochatok, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + (p.kinets ? "–" + fmt(p.kinets, { hour: "2-digit", minute: "2-digit" }) : "")));
    meta.appendChild(when);
    if (p.mistse) { var wh = el("span"); wh.innerHTML = ic("map-pin"); wh.appendChild(document.createTextNode(p.mistse)); meta.appendChild(wh); }
    body.appendChild(meta);
    if (past && p.pidsumok) body.appendChild(el("p", "tk-o", p.pidsumok)); else if (p.opys) body.appendChild(el("p", "tk-o", p.opys));
    if (nearest && !past) { var cd = el("div", "tk-cd"); countdown(cd, p.pochatok); body.appendChild(cd); }
    var go = el("div", "tk-go");
    if ((p.hto || []).length && window.AKAUNT) { var av = el("div", "tk-av"); p.hto.slice(0, 6).forEach(function (u) { av.appendChild(window.AKAUNT.avatar(u)); }); go.appendChild(av); }
    var gt = el("span", "", past ? (p.pryidut ? "Записалося " + p.pryidut + " " + pl(p.pryidut, "людина", "людини", "людей") : "") : p.pryidut ? "Уже йдуть " + p.pryidut + " " + pl(p.pryidut, "людина", "людини", "людей") + (p.mists ? " з " + p.mists : "") : "Будьте першим, хто запишеться!");
    go.appendChild(gt); body.appendChild(go);
    if (!past) {
      var cal = el("button", "tk-ics"); cal.type = "button"; cal.innerHTML = ic("calendar"); cal.appendChild(document.createTextNode("Додати в календар"));
      cal.addEventListener("click", function () { ics(p); }); body.appendChild(cal);
    }
    if (!past && mine[p.id] && data && data.nahaduiemo && p.pochatok - Date.now() > 3 * 36e5) body.appendChild(nahadaty(p));
    if (past && (p.halereia || []).length) { var ga = el("a", "tk-btn tk-ga", "Дивитися фото (" + p.halereia.length + ")"); ga.href = "halereia.html#podiia-" + p.id; body.appendChild(ga); t.classList.add("z-hal"); }
    m.appendChild(body);
    t.appendChild(m);
    var stub = el("div", "tk-stub");
    var nWrap = el("div"); nWrap.appendChild(el("div", "tk-n", String(p.pryidut || 0))); nWrap.appendChild(el("div", "tk-nl", past ? pl(p.pryidut || 0, "запис", "записи", "записів") : pl(p.pryidut || 0, "йде", "йдуть", "йдуть")));
    if (!past || p.pryidut) stub.appendChild(nWrap); else stub.appendChild(el("b", "", "Відбулося"));
    if (!past) {
      var full = p.mists && p.pryidut >= p.mists;
      var b = el("button", "tk-btn", full ? "Місць немає" : "Я прийду!"); b.type = "button"; b.disabled = !!full;
      b.addEventListener("click", function () { rsvp(p, t, false, b); });
      stub.appendChild(b);
    }
    stub.appendChild(el("span", "tk-bar"));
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
  // Лист-нагадування за день. Пошта потрібна лише для цього, після події сервер її стирає
  function nahadaty(p) {
    var f = el("form", "tk-nh"), N = get("prostir-nahaduvannia"); f.noValidate = true;
    if (N[p.id]) {
      f.appendChild(el("b", "", "Нагадаємо листом за день до події ✓")); var z = el("button", "tk-sm", "Не нагадувати"); z.type = "button"; f.appendChild(z);
      z.addEventListener("click", function () { z.disabled = true; nadishly(""); }); var s0 = el("p"); s0.setAttribute("role", "status"); f.appendChild(s0); return f;
    }
    var l = el("label", "", "Нагадати листом за день?"), r = el("div"), i = el("input"), b = el("button", "tk-btn", "Нагадати"), s = el("p", "", "Адресу зітремо після події."); i.type = "email"; i.name = "poshta"; i.autocomplete = "email"; i.maxLength = 180; i.placeholder = "Ваша пошта"; b.type = "submit"; s.setAttribute("role", "status");
    l.appendChild(i); r.appendChild(l); r.appendChild(b); f.appendChild(r); f.appendChild(s);
    i.addEventListener("input", function () { s.textContent = "Адресу зітремо після події."; });
    f.addEventListener("submit", function (e) { e.preventDefault(); var v = i.value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) { s.textContent = "Перевірте адресу: має бути схожа на imia@gmail.com"; i.focus(); return; } b.disabled = true; s.textContent = "Зберігаємо…"; nadishly(v); });
    function nadishly(v) {
      var token = window.AKAUNT && window.AKAUNT.token ? window.AKAUNT.token() : "", st = f.querySelector("p");
      fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ a: "pryidu", id: p.id, prystrii: prystrii(), token: token || undefined, poshta: v }) }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok || (v && !j.nahadaiemo)) throw new Error((j && j.message) || "Не вдалося. Спробуйте ще раз");
        var N = get("prostir-nahaduvannia"); if (v) N[p.id] = 1; else delete N[p.id]; set("prostir-nahaduvannia", N); f.replaceWith(nahadaty(p));
      }).catch(function (er) { f.querySelectorAll("button").forEach(function (x) { x.disabled = false; }); st.textContent = er && er.message && er.name !== "TypeError" ? er.message : "Немає зв'язку. Спробуйте ще раз"; });
    }
    return f;
  }
  // Поки подій немає: незаповнений квиток із запрошенням запропонувати свою
  function blank() {
    var t = el("article", "tk big blank zn"); t.setAttribute("data-ruh", "tilt"); t.style.setProperty("--r0", "-3deg"); t.style.setProperty("--c", COL.sun);
    var m = el("div", "tk-main"), d = el("div", "tk-date"); d.appendChild(el("b", "", "?")); d.appendChild(el("span", "", "скоро")); m.appendChild(d);
    var b = el("div", "tk-body"), z = el("span", "tk-z", "🎟️"); z.setAttribute("aria-hidden", "true"); b.appendChild(z);
    b.appendChild(el("h3", "", "Цей квиток ще порожній"));
    b.appendChild(el("p", "tk-o", "Запланованих подій поки немає. Запропонуйте свою: лекцію, майстер-клас, кіновечір чи будь-що, на що самі прийшли б із друзями."));
    var a = el("div", "tk-acts"), l = el("a", "tk-btn", "Запропонувати подію"); l.href = "anketa.html?f=propozytsiia"; a.appendChild(l);
    if (D.telegram) { var g = el("a", "tk-btn alt", "Анонси в Telegram"); g.href = D.telegram; g.target = "_blank"; g.rel = "noopener"; a.appendChild(g); }
    b.appendChild(a); m.appendChild(b); t.appendChild(m);
    var s = el("div", "tk-stub"); s.appendChild(el("b", "", "Місце для вашої ідеї")); s.appendChild(el("span", "tk-bar")); t.appendChild(s);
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
        if (ni) { var nh = get("prostir-nahaduvannia"); delete nh[p.id]; set("prostir-nahaduvannia", nh); }
        if (ni) delete mine[p.id]; else mine[p.id] = j.pryidut;
        set("prostir-kvytky", mine);
        p.pryidut = j.pryidut;
        if (!ni) {
          t.querySelector(".tk-mine span").textContent = "Ваш квиток №" + j.pryidut;
          t.classList.add("torn");
          if (window.PASHALKY) window.PASHALKY.znaishov("idu-na-podiiu");
          if (window.PASHALKY && window.PASHALKY.toastText) window.PASHALKY.toastText("Квиток ваш! Чекаємо на «" + p.nazva + "»");
        } else t.classList.remove("torn");
        setTimeout(function () { data = null; load(); }, ni ? 50 : 1100);
      }).catch(function () { btn.disabled = false; alertBox(t, "Немає зв'язку. Спробуйте ще раз"); });
  }
  function alertBox(t, msg) {
    var s = t.querySelector(".tk-al") || el("p", "tk-al"); s.textContent = msg;
    s.style.cssText = "margin:.6rem 0 0;font-weight:600;color:#C9364F";
    t.querySelector(".tk-body").appendChild(s);
  }
  function renderAll() { hosts.forEach(render); }
  function render(h) {
    var ae = document.activeElement; if (ae && ae.tagName === "INPUT" && h.contains(ae)) { ae.addEventListener("blur", function () { setTimeout(function () { render(h); }, 400); }, { once: true }); return; } // не заважаємо, поки людина пише
    draw(h); if (window.RUH) window.RUH.scan(h); else h.querySelectorAll("[data-ruh]").forEach(function (x) { x.classList.add("in"); }); }
  function draw(h) {
    var mode = h.getAttribute("data-afisha");
    h.innerHTML = "";
    if (!data) { h.appendChild(el("p", "loading", apiOk ? "Завантажуємо афішу…" : "Афіша скоро з'явиться.")); return; }
    var now = Date.now();
    var up = data.podii.filter(function (p) { return (p.kinets || p.pochatok + 3 * 36e5) >= now; });
    var past = data.podii.filter(function (p) { return (p.kinets || p.pochatok + 3 * 36e5) < now; }).reverse();
    var list = el("div", "tk-list");
    if (mode === "1") {
      if (up[0]) list.appendChild(ticket(up[0], true));
      else list.appendChild(blank());
      h.appendChild(list); return;
    }
    if (!up.length) list.appendChild(blank());
    up.forEach(function (p, i) { list.appendChild(ticket(p, i === 0)); });
    h.appendChild(list);
    if (past.length && mode === "vsi") {
      var hh = el("h2", "tk-past-h", "Минулі події"); hh.style.cssText = "margin:3rem 0 1.2rem;font-size:clamp(1.3rem,3vw,1.9rem)";
      h.appendChild(hh);
      var pl2 = el("div", "tk-list"); past.slice(0, 12).forEach(function (p) { pl2.appendChild(ticket(p, false)); }); h.appendChild(pl2);
    }
    if (location.hash.indexOf("#podiia-") === 0) { var tg = document.getElementById(location.hash.slice(1)); if (tg) setTimeout(function () { tg.scrollIntoView({ block: "center" }); }, 200); }
  }
  // Події для Google: назва, дата й місце можуть показуватися просто в пошуку
  function dlyaGoogle() {
    if (!document.querySelector('[data-afisha="vsi"]')) return;
    var j = document.getElementById("ld-podii"); if (j) j.remove();
    var L = (data.podii || []).filter(function (p) { return (p.kinets || p.pochatok) > Date.now(); }); if (!L.length) return;
    j = document.createElement("script"); j.type = "application/ld+json"; j.id = "ld-podii";
    j.textContent = JSON.stringify(L.map(function (p) { return { "@context": "https://schema.org", "@type": "Event", name: p.nazva, startDate: new Date(p.pochatok).toISOString(), endDate: new Date(p.kinets || p.pochatok + 72e5).toISOString(), eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: p.mistse || "Молодіжний простір «Повір у себе»", address: { "@type": "PostalAddress", addressLocality: "Степанівка", addressCountry: "UA" } }, description: p.opys || p.nazva, image: ["https://molodprostir.com.ua/img/og-logo.jpg"], isAccessibleForFree: true,
      organizer: { "@type": "Organization", name: "Молодіжний простір «Повір у себе»", url: "https://molodprostir.com.ua/" } }; }));
    document.head.appendChild(j);
  }
  window.addEventListener("afisha", dlyaGoogle);
  function init() {
    hosts = [].slice.call(document.querySelectorAll("[data-afisha]"));
    if (!hosts.length) return;
    renderAll(); load();
    setInterval(function () { if (!document.hidden) { load(); } }, 60000);
  }
  window.AFISHA = { load: load, data: function () { return data; }, kolory: COL };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
