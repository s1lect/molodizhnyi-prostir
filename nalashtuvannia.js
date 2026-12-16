/*
  НАЛАШТУВАННЯ САЙТУ: кнопка з шестернею на кожній сторінці.
    Оформлення — 17 виглядів і «За порою року». Кольори й назви в T нижче, малюнки у sceny.js.
                 Те, що бачать усі за замовчуванням, адмін вибирає в адмінці → «Налаштування».
    Музика     — вісім мелодій, що весь час змінюються. Їх грає сам браузер (Web Audio), тож файлів і чужих авторських прав немає.
    Спокійний режим — без руху.
  Підключається в <head>, щоб кольори теми були ще до появи сторінки.
*/
(function () {
  "use strict";
  var root = document.documentElement;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  var rm = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  function calm() { return rm.matches || root.classList.contains("calm"); }
  if (get("calm") === "1") root.classList.add("calm");

  /* ---------- Теми ---------- */
  // k — кольори: [основний, темніший, акцент, другий, третій, ніч]. Світлі тла й колір тексту рахуються з них самі.
  // Малюнки, частинки й гірлянди — у sceny.js, музика в тон — у PISNI нижче.
  var T = {
    auto:       { n: "За порою року", z: "🗓️", bg: "conic-gradient(from 45deg,#8FE0C6 0 25%,#FFC93C 0 50%,#E8793A 0 75%,#8496FF 0)" },
    zvychaina:  { n: "Звичайне",      z: "✨", bg: "linear-gradient(135deg,#2B3FD6,#4B60F2)" },
    rizdvo:     { n: "Різдво",        z: "❄️", bg: "#2B3FD6", d: "Вертепна зоря над засніженим селом" },
    vesna:      { n: "Весна",         z: "🌸", bg: "#17705A", k: ["#17705A", "#0F5745", "#FFD166", "#8FE0C6", "#F0568C", "#0A3229"], d: "Сад у цвіту й метелики" },
    lito:       { n: "Літо",          z: "☀️", bg: "#0A6FAE", k: ["#0A6FAE", "#053C66", "#FFC93C", "#9BE3DC", "#FF5C8A", "#062B4A"], d: "Море, вітрильник і чайки" },
    osin:       { n: "Осінь",         z: "🍁", bg: "#8F3A1C", k: ["#8F3A1C", "#4A1512", "#FFB83D", "#E3C77B", "#E2542F", "#2B1420"], d: "Золоті пагорби, журавлі летять" },
    ukraina:    { n: "Україна",       z: "💛", bg: "#0057B8", k: ["#0057B8", "#00408A", "#FFD700", "#A9D4F5", "#FF6B7D", "#04234A"], d: "Пшениця гойдається, лелеки в небі" },
    nich:       { n: "Зоряна ніч",    z: "🌙", bg: "#2A1F7A", k: ["#2A1F7A", "#0B0830", "#FFD977", "#B9B4F5", "#FF6FA8", "#0B0830"], d: "Сузір'я оживають від дотику" },
    kosmos:     { n: "Космос",        z: "🚀", bg: "#4A1780", k: ["#4A1780", "#260B42", "#FFB45A", "#7FE7E0", "#FF5FA8", "#12042B"], d: "Ракета, планети й космонавт" },
    okean:      { n: "Підводний світ", z: "🪼", bg: "#055C78", k: ["#055C78", "#052F44", "#FFD45E", "#8CEBDD", "#FF7A6B", "#03223A"], d: "Медузи сяють, рибки тікають від курсора" },
    siaivo:     { n: "Північне сяйво", z: "🌌", bg: "#0C4A55", k: ["#0C4A55", "#05202F", "#A8F5C4", "#8CE6DF", "#E36BFF", "#030C20"], d: "Небо переливається над озером" },
    neon:       { n: "Неонове місто", z: "🌆", bg: "#4A0F73", k: ["#4A0F73", "#17022B", "#FFE14D", "#8DF3F2", "#FF3C96", "#140428"], d: "Вогні, вивіски й захід сонця" },
    soniakhy:   { n: "Соняхи",        z: "🌻", bg: "#14618C", k: ["#14618C", "#22400E", "#FFC21A", "#C5E38F", "#F27A3D", "#0B2E44"], d: "Квіти повертаються за курсором" },
    petrykivka: { n: "Петриківка",    z: "🌺", bg: "#A3142F", k: ["#A3142F", "#5E0A20", "#FFC93C", "#B5DDA4", "#E3243B", "#15121C"], d: "Розпис сам розквітає на лаку" },
    karpaty:    { n: "Карпати",       z: "⛰️", bg: "#3F4785", k: ["#3F4785", "#142F45", "#FFCB6B", "#BFD9CF", "#E8705F", "#12203F"], d: "Світанок, туман і полонина" },
    lis:        { n: "Чарівний ліс",  z: "🍄", bg: "#0F5A49", k: ["#0F5A49", "#041D16", "#E8F06A", "#8AE8BF", "#FF7EB0", "#04211A"], d: "Світлячки й гриби, що сяють" },
    piksel:     { n: "Піксельна гра", z: "👾", bg: "#4B2CA8", k: ["#4B2CA8", "#2B1A5E", "#FFD23F", "#8DEBB5", "#FF4F79", "#1B1145"], d: "Кіт біжить і збирає монетки" },
    sviato:     { n: "Свято",         z: "🎈", bg: "#A51A58", k: ["#A51A58", "#3A0730", "#FFD43B", "#9AE8E0", "#FF6A3D", "#3A0730"], d: "Диско-куля, кульки й танці" }
  };
  // різдвяний вибір зі старої кнопки «Різдво» переносимо в нові налаштування
  if (!get("prostir-tema") && get("xmas")) set("prostir-tema", get("xmas") === "1" ? "rizdvo" : "zvychaina");
  set("xmas", null);
  function pora() {
    var p = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Kyiv" }).split("-"), m = +p[1], d = +p[2];
    if (m === 12 || (m === 1 && d <= 14)) return "rizdvo";
    if (m === 8 && (d === 23 || d === 24)) return "ukraina";
    return m < 3 ? "zvychaina" : m < 6 ? "vesna" : m < 9 ? "lito" : "osin";
  }
  function vybir() { var v = get("prostir-tema"); return T[v] ? v : ""; }          // що вибрала людина ("" — нічого)
  function dlyaVsikh() { var v = get("prostir-tema-vsim"); return T[v] ? v : "auto"; } // що вибрав адмін
  function zaraz() { var v = vybir() || dlyaVsikh(); return v === "auto" ? pora() : v; }
  // суміш двох кольорів: k — скільки від першого
  function mix(a, b, k) { for (var i = 1, s = "#"; i < 7; i += 2) s += ("0" + Math.round(parseInt(a.substr(i, 2), 16) * k + parseInt(b.substr(i, 2), 16) * (1 - k)).toString(16)).slice(-2); return s; }
  function kolory(t) {
    var k = T[t].k; if (!k) return "";
    // :where тримає вагу правила низькою: у спокійному режимі головної діють її власні м'які кольори
    return ":where(html)[data-tema=" + t + "]{--cobalt:" + k[0] + ";--rose:" + k[0] + ";--clay:" + k[1] + ";--sun:" + k[2] + ";--mint:" + k[3] + ";--pink:" + k[4] + ";--night:" + k[5] + ";--ink:" + mix(k[0], "#0E1030", .22) + ";--chalk:" + mix(k[0], "#FFFFFF", .075) + ";--sand:" + mix(k[0], "#FFFFFF", .17) + ";--tlo:" + mix(k[2], mix(k[0], "#FFFFFF", .05), .09) + "}";
  }

  var css = document.createElement("style");
  css.textContent = [
    Object.keys(T).map(kolory).join("\n"),
    'html.calm:not(.je-holovna) *,html.calm:not(.je-holovna) *::before,html.calm:not(.je-holovna) *::after{animation:none!important;transition:none!important}',
    "#tm-c{position:fixed;inset:0;z-index:45;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity 1s}#tm-c.on{opacity:1}",
    ".tm-scena{position:absolute;inset:0;z-index:0;width:100%;height:100%;pointer-events:none;animation:tmz 1.1s ease both}@keyframes tmz{from{opacity:0}}",
    // у сцени своє світило й небо; фігури лишаються на місці невидимими, бо на них тримаються пасхалки
    ".je-scena .sh-sun,.je-scena .sh-mint,.je-scena .sh-wave{visibility:hidden}",
    ".je-scena .title{filter:drop-shadow(0 2px 12px color-mix(in srgb,var(--night) 70%,transparent))}.je-scena .hero-foot p{text-shadow:0 1px 10px rgba(8,10,26,.75)}.je-scena .hero .link-btn{padding:.75rem 1.2rem;border-radius:999px;background:color-mix(in srgb,var(--night) 72%,transparent);color:#fff;text-decoration:none}.je-scena .hero .link-btn:hover{background:var(--night)}",
    ".tm-lyst{margin-top:clamp(2rem,6vw,4rem)!important;margin-bottom:clamp(1.5rem,4vw,2.5rem)!important}.tm-lyst canvas{display:block;width:100%;height:clamp(13rem,30vw,23rem);border-radius:32px;box-shadow:0 30px 60px -36px rgba(13,20,70,.7)}",
    ".tm-g{position:absolute;left:0;right:0;top:100%;height:34px;overflow:hidden;pointer-events:none;background-repeat:repeat-x}",
    ".tm-v{position:absolute;inset:0;background-repeat:repeat-x;background-size:inherit;animation:tmv 1.6s ease-in-out infinite alternate}.tm-v.v1{animation-delay:-1.6s}@keyframes tmv{from{opacity:.1}to{opacity:1}}",
    "body>.tm-g{position:fixed;top:0;z-index:44}",
    "html.calm .tm-g{display:none}",
    ".nl-btn{position:relative;display:grid;place-items:center;flex:none;width:2.65rem;height:2.65rem;padding:0;border:0;border-radius:50%;background:#fff;color:#1B2559;cursor:pointer;box-shadow:0 0 0 1px rgba(27,37,89,.1);transition:transform .3s cubic-bezier(.2,.8,.2,1)}",
    ".nl-btn:hover{transform:translateY(-2px)}.nl-btn>svg{width:1.3rem;height:1.3rem;transition:transform .6s cubic-bezier(.2,.8,.2,1)}.nl-btn:hover>svg{transform:rotate(70deg)}",
    ".nl-btn:focus-visible,.nl :focus-visible{outline:3px solid #DAF767;outline-offset:2px}",
    ".nl-eq{position:absolute;right:-.2rem;bottom:-.2rem;display:none;align-items:flex-end;gap:2px;height:1.05rem;padding:.25rem .28rem;border-radius:99px;background:#DAF767}",
    ".hraie .nl-eq{display:flex}.nl-eq i{width:2px;height:100%;border-radius:2px;background:#1B2559;transform-origin:50% 100%;animation:nleq 1s ease-in-out infinite alternate}.nl-eq i:nth-child(2){animation-delay:-.4s}.nl-eq i:nth-child(3){animation-delay:-.75s}",
    "@keyframes nleq{from{transform:scaleY(.25)}to{transform:scaleY(1)}}",
    ".nl{position:fixed;inset:0;z-index:190;background:rgba(13,20,70,.55);opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s;font-family:'Golos Text','Segoe UI',Arial,sans-serif}",
    ".nl.on{opacity:1;visibility:visible}",
    ".nl-p{position:absolute;right:0;top:0;bottom:0;width:min(27rem,100%);overflow:auto;padding:1.4rem 1.4rem 2rem;background:#0D1446;color:#fff;transform:translateX(102%);transition:transform .5s cubic-bezier(.2,.8,.2,1);box-shadow:-30px 0 60px -30px rgba(0,0,0,.7)}",
    ".nl.on .nl-p{transform:none}",
    ".nl-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.4rem}",
    ".nl h2{margin:0;font-family:Unbounded,'Arial Black',sans-serif;font-size:1.35rem;font-weight:900}",
    ".nl h3{margin:0 0 .8rem;font-family:Unbounded,'Arial Black',sans-serif;font-size:.98rem;font-weight:700}",
    ".nl-x{width:2.7rem;height:2.7rem;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:1.5rem;line-height:1;cursor:pointer}",
    ".nl-s{margin-bottom:1rem;padding:1.2rem;border-radius:22px;background:rgba(255,255,255,.07)}",
    ".nl-s p{margin:.8rem 0 0;font-size:.9rem;opacity:.78;line-height:1.45}",
    ".nl-t{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.9rem .7rem}",
    ".nl-t button{display:grid;align-content:start;gap:.4rem;min-width:0;padding:0;border:0;background:none;color:#fff;font:inherit;font-size:.78rem;line-height:1.2;cursor:pointer;text-align:center}",
    ".nl-t i{display:grid;place-items:center;overflow:hidden;width:100%;aspect-ratio:4/3;border-radius:16px;font-style:normal;font-size:1.6rem;box-shadow:inset 0 0 0 2px rgba(255,255,255,.14);transition:transform .3s cubic-bezier(.3,1.6,.5,1),box-shadow .2s}",
    ".nl-t button:hover i{transform:scale(1.05) rotate(-3deg)}.nl-t button[aria-pressed=true] i{box-shadow:0 0 0 3px #0D1446,0 0 0 6px #DAF767}.nl-t button[aria-pressed=true]{font-weight:700}",
    ".nl-t canvas{display:block;width:100%;height:100%}",
    ".nl-r{display:flex;align-items:center;justify-content:space-between;gap:1rem;width:100%;padding:0;border:0;background:none;color:#fff;font:inherit;text-align:left;cursor:pointer}",
    ".nl-r b{display:block;font-family:Unbounded,'Arial Black',sans-serif;font-size:.98rem}.nl-r small{display:block;margin-top:.25rem;font-size:.88rem;opacity:.75}",
    ".nl-sw{position:relative;flex:none;width:3.3rem;height:1.9rem;border-radius:99px;background:rgba(255,255,255,.22);transition:background .25s}.nl-sw::after{content:'';position:absolute;left:.25rem;top:.25rem;width:1.4rem;height:1.4rem;border-radius:50%;background:#fff;transition:transform .3s cubic-bezier(.3,1.5,.5,1),background .25s}",
    "[aria-checked=true]>.nl-sw{background:#DAF767}[aria-checked=true]>.nl-sw::after{transform:translateX(1.4rem);background:#1B2559}",
    ".nl-m{display:grid;gap:.45rem;margin-top:1rem}.nl-m button{display:flex;align-items:center;gap:.75rem;padding:.65rem .8rem;border:0;border-radius:14px;background:rgba(255,255,255,.07);color:#fff;font:inherit;font-weight:600;text-align:left;cursor:pointer;transition:background .2s}.nl-m button:hover{background:rgba(255,255,255,.14)}.nl-m i{font-style:normal;font-size:1.3rem}.nl-m small{display:block;font-weight:400;font-size:.82rem;opacity:.75}.nl-m button[aria-pressed=true]{background:#DAF767;color:#1B2559}",
    ".nl-v{display:flex;align-items:center;gap:.8rem;margin-top:1rem;font-size:.9rem}.nl-v input{flex:1;accent-color:#DAF767;height:1.8rem;cursor:pointer}",
    ".nl-k div{display:flex;gap:.5rem}.nl-k input{flex:1;min-width:0;padding:.75rem 1rem;border:0;border-radius:14px;background:#fff;color:#1B2559;font:inherit;font-size:1rem}.nl-k button{border:0;border-radius:14px;padding:.75rem 1rem;background:#DAF767;color:#1B2559;font:inherit;font-weight:700;cursor:pointer}",
    "html.calm .nl,html.calm .nl-p{transition:none}",
    "@media (max-width:460px){.shapka .brand small{display:none}.shapka .brand{gap:.45rem;font-size:.92em}.acc-btn .acc-nm,.acc-btn small{display:none}.acc-btn{padding:.3rem!important}}",
    "@media (max-width:560px){.shapka-r .nl-btn,.top .nl-btn{width:2.65rem;height:2.65rem}}"
  ].join("\n");
  document.head.appendChild(css);

  /* Сцени, частинки й гірлянди живуть у sceny.js. Він вантажиться окремо, щоб сторінка з'являлася без затримки */
  var SVII = (document.currentScript && document.currentScript.src) || "nalashtuvannia.js", zavant = null;
  function sceny() {
    if (window.SCENY) return Promise.resolve();
    return zavant || (zavant = new Promise(function (ok, ni) { var s = document.createElement("script"); s.src = SVII.replace("nalashtuvannia.js", "sceny.js"); s.onload = ok; s.onerror = function () { zavant = null; s.remove(); ni(); }; document.head.appendChild(s); }));
  }
  function maliuvaty() { if (window.SCENY) window.SCENY.pokazaty(zaraz(), calm()); }
  function zastosuvaty(tykho) {
    root.setAttribute("data-tema", zaraz());
    if (!document.body) return;
    var th = document.querySelector('meta[name="theme-color"]'), k = T[zaraz()].k; if (th) { if (!th.dataset.b) th.dataset.b = th.content; th.content = k ? k[0] : th.dataset.b; }
    if (window.SCENY) maliuvaty(); else sceny().then(maliuvaty, function () {});
    if (!tykho) try { window.dispatchEvent(new CustomEvent("tema", { detail: zaraz() })); } catch (e) {}
  }
  // нове оформлення розкривається колом від місця дотику
  function perehid(x, y, fn) {
    if (!document.startViewTransition || calm()) return fn();
    var v = document.startViewTransition(fn), r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    v.ready.then(function () { root.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + r + "px at " + x + "px " + y + "px)"] }, { duration: 800, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" }); }).catch(function () {});
  }
  root.setAttribute("data-tema", zaraz());
  function pryvitaty() { window.dispatchEvent(new CustomEvent("tema-vybir", { detail: zaraz() })); }

  /* ---------- Музика ----------
     Кожна мелодія — це пісня з частинами: вступ, куплет, приспів, тиха середина, фінал. У кожній частині свої акорди,
     інструменти й ритм, а коло за колом міняються тональність і сам мотив. Тому музика не ходить по колу.
     l — довжина вісімки в секундах, c — тоніка (MIDI), g — лад, a/b/m — акорди куплету, приспіву й середини (щаблі ладу),
     i — інструменти [мелодія, переливи, бас], u — ударні, s — свінг, r — фоновий шум */
  var LAD = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], lid: [0, 2, 4, 6, 7, 9, 11], hut: [0, 2, 3, 6, 7, 9, 10], mix: [0, 2, 4, 5, 7, 9, 10] };
  var PISNI = {
    nizhna:     { l: .4,  c: 60, g: "maj", a: [0, 5, 3, 4], b: [3, 4, 2, 5], m: [5, 3, 0, 4], i: ["p", "p", "p"] },
    doshch:     { l: .56, c: 57, g: "maj", a: [0, 2, 3, 3], b: [5, 3, 0, 4], m: [3, 2, 1, 4], i: ["ep", "ep", "p"], r: "doshch" },
    ranok:      { l: .25, c: 62, g: "maj", a: [0, 4, 5, 3], b: [3, 0, 4, 4], m: [1, 4, 0, 5], i: ["fl", "kal", "bas"], u: "lehki" },
    lofai:      { l: .37, c: 57, g: "dor", a: [0, 3, 0, 4], b: [5, 4, 3, 0], m: [3, 3, 1, 4], i: ["ep", "ep", "bas"], u: "lofi", s: .14, r: "vinil" },
    zoriana:    { l: .23, c: 57, g: "min", a: [0, 5, 2, 6], b: [3, 5, 0, 6], m: [5, 5, 3, 4], i: ["syn", "arf", "bas"], u: "mjaki" },
    sopilka:    { l: .31, c: 62, g: "hut", a: [0, 0, 6, 0], b: [4, 6, 0, 0], m: [0, 3, 6, 4], i: ["sop", "arf", "bas"], u: "bubon" },
    // у тон оформленню
    t_zvychaina: { l: .28, c: 60, g: "maj", a: [0, 4, 5, 3], b: [3, 4, 0, 5], m: [1, 3, 0, 4], i: ["p", "kal", "bas"], u: "lehki" },
    t_rizdvo:    { l: .29, c: 65, g: "maj", a: [0, 5, 1, 4], b: [3, 4, 2, 5], m: [5, 2, 3, 4], i: ["skr", "arf", "bas"], u: "dzvin" },
    t_vesna:     { l: .27, c: 67, g: "lid", a: [0, 1, 0, 4], b: [5, 1, 4, 0], m: [2, 5, 1, 4], i: ["fl", "arf", "p"], u: "lehki" },
    t_lito:      { l: .25, c: 64, g: "maj", a: [0, 3, 0, 4], b: [5, 3, 0, 4], m: [1, 1, 4, 4], i: ["kal", "kal", "bas"], u: "lehki", r: "more" },
    t_osin:      { l: .36, c: 57, g: "min", a: [0, 3, 6, 2], b: [5, 6, 0, 4], m: [3, 0, 5, 4], i: ["p", "ep", "bas"], u: "lofi", s: .1 },
    t_ukraina:   { l: .33, c: 62, g: "min", a: [0, 6, 2, 4], b: [2, 6, 5, 4], m: [5, 2, 6, 0], i: ["sop", "arf", "bas"], u: "bubon" },
    t_nich:      { l: .42, c: 56, g: "maj", a: [0, 2, 3, 5], b: [3, 4, 5, 0], m: [5, 2, 3, 3], i: ["skr", "p", "p"] },
    t_kosmos:    { l: .22, c: 57, g: "dor", a: [0, 3, 6, 0], b: [5, 6, 3, 4], m: [0, 0, 3, 3], i: ["syn", "arf", "bas"], u: "mjaki" },
    t_okean:     { l: .38, c: 62, g: "lid", a: [0, 1, 4, 1], b: [5, 4, 1, 0], m: [2, 1, 5, 4], i: ["ep", "kal", "p"], r: "more" },
    t_siaivo:    { l: .44, c: 59, g: "dor", a: [0, 6, 3, 0], b: [2, 3, 5, 4], m: [0, 3, 0, 6], i: ["fl", "arf", "p"] },
    t_neon:      { l: .25, c: 57, g: "min", a: [0, 5, 2, 6], b: [5, 6, 0, 0], m: [3, 5, 6, 4], i: ["syn", "syn", "bas"], u: "retro" },
    t_soniakhy:  { l: .26, c: 67, g: "mix", a: [0, 6, 3, 0], b: [3, 0, 6, 4], m: [1, 3, 0, 4], i: ["kal", "arf", "bas"], u: "lehki" },
    t_petrykivka:{ l: .24, c: 64, g: "min", a: [0, 4, 0, 4], b: [2, 6, 3, 4], m: [5, 2, 3, 4], i: ["sop", "kal", "bas"], u: "bubon" },
    t_karpaty:   { l: .32, c: 62, g: "hut", a: [0, 0, 6, 0], b: [4, 6, 0, 0], m: [0, 3, 6, 4], i: ["sop", "arf", "bas"], u: "bubon" },
    t_lis:       { l: .34, c: 61, g: "lid", a: [0, 4, 1, 5], b: [2, 5, 1, 4], m: [5, 1, 0, 1], i: ["skr", "arf", "p"], r: "lis" },
    t_piksel:    { l: .17, c: 60, g: "maj", a: [0, 3, 4, 0], b: [5, 3, 4, 4], m: [1, 4, 2, 5], i: ["pix", "pix", "pixb"], u: "pix" },
    t_sviato:    { l: .24, c: 65, g: "maj", a: [0, 5, 3, 4], b: [3, 4, 5, 0], m: [1, 1, 3, 4], i: ["syn", "kal", "bas"], u: "retro" }
  };
  var MEL = {
    tema: { n: "У тон оформленню", o: "своя мелодія для кожного вигляду сайту", z: "🎨" },
    nizhna: { n: "Ніжне піаніно", o: "тихі акорди й багато повітря", z: "🎹" },
    ranok: { n: "Сонячний ранок", o: "калімба, флейта й легкий ритм", z: "🌤️" },
    lofai: { n: "Вечірній лоу-фай", o: "м'який біт, під нього добре вчитися", z: "🎧" },
    zoriana: { n: "Зоряна подорож", o: "космічні переливи синтезатора", z: "🪐" },
    sopilka: { n: "Сопілка в горах", o: "гуцульський лад і бубон", z: "🏔️" },
    shchedryk: { n: "Музична скринька", o: "«Щедрик», що щокола звучить інакше", z: "🔔" },
    doshch: { n: "Дощ за вікном", o: "м'який дощ і теплі клавіші", z: "🌧️" }
  };
  var AC, gain, rev, timer = 0, nextT = 0, krok = 0, shum = null, hraie = false, chuly = 0, bus = null, graie = "", kroky = [], noiz = null;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function gromkist() { var v = parseFloat(get("prostir-muz-g")); return isNaN(v) ? .5 : Math.max(0, Math.min(1, v)); }
  function melodiia() { var m = get("prostir-muz-m"); return MEL[m] ? m : "tema"; }
  function pisnia() { var m = melodiia(); return m === "tema" ? "t_" + zaraz() : m; }
  function zbudovano() {
    if (AC) return;
    AC = new (window.AudioContext || window.webkitAudioContext)(); lantsiuh();
  }
  function lantsiuh() {
    gain = AC.createGain(); gain.gain.value = 0; var lm = AC.createDynamicsCompressor(); lm.threshold.value = -14; lm.ratio.value = 5; lm.attack.value = .004; lm.release.value = .25; var zh = AC.createGain(); zh.gain.value = .45; gain.connect(lm); lm.connect(zh); zh.connect(AC.destination);
    var len = AC.sampleRate * 3, b = AC.createBuffer(2, len, AC.sampleRate), c, d, i;
    for (c = 0; c < 2; c++) { d = b.getChannelData(c); for (i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    rev = AC.createConvolver(); rev.buffer = b; var rg = AC.createGain(); rg.gain.value = .55; rev.connect(rg); rg.connect(gain);
    noiz = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate); d = noiz.getChannelData(0); for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  // Інструменти: w/w2 — хвилі, k — висота другої, g2 — її гучність, f — фільтр, at — атака, tr — тримає звук, v — вібрато, n — загальна гучність
  var INS = {
    p:    { w: "sine", w2: "sine", k: 2, g2: .16, f: 1700, at: .02, n: 1 },
    skr:  { w: "sine", w2: "sine", k: 4, g2: .22, f: 6500, at: .004, n: .75 },
    pad:  { w: "triangle", w2: "sine", k: 1.004, g2: .6, f: 700, at: 1.6, n: 1 },
    ep:   { w: "sine", w2: "triangle", k: 1.003, g2: .5, f: 1500, at: .008, n: .95 },
    kal:  { w: "sine", w2: "sine", k: 3.01, g2: .2, f: 3800, at: .003, n: .95 },
    arf:  { w: "triangle", w2: "sine", k: 2, g2: .3, f: 2300, at: .004, n: .75 },
    fl:   { w: "sine", w2: "triangle", k: 2, g2: .12, f: 2600, at: .07, tr: 1, v: 5, n: .75 },
    sop:  { w: "triangle", w2: "sine", k: 2, g2: .25, f: 3000, at: .04, tr: 1, v: 5.6, n: .6 },
    syn:  { w: "sawtooth", w2: "sawtooth", k: 1.007, g2: .8, f: 1300, at: .02, tr: 1, n: .34 },
    bas:  { w: "triangle", w2: "sine", k: 1, g2: .9, f: 420, at: .012, n: 1.15 },
    pix:  { w: "square", w2: "square", k: 1.002, g2: .3, f: 3200, at: .003, n: .24 },
    pixb: { w: "triangle", w2: "square", k: 1, g2: .12, f: 1200, at: .003, n: .9 }
  };
  // t може бути й у минулому: тоді нота вступає з того місця, де вона вже звучала б (так мелодія не рветься між сторінками)
  function nota(m, t, v, dov, tembr) {
    var I = INS[tembr] || INS.p, att = I.at, now = AC.currentTime, e = now - t; if (e > dov - .15 && e > 0) return; if (dov < att + .06) dov = att + .06; v *= I.n;
    var f = hz(m), o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), g2 = AC.createGain(), lp = AC.createBiquadFilter(), p = Math.max(t, now), kin = t + dov;
    o.type = I.w; o.frequency.value = f; o2.type = I.w2; o2.frequency.value = f * I.k; g2.gain.value = I.g2; lp.type = "lowpass"; lp.frequency.value = I.f;
    if (I.v && dov > .5) { var vb = AC.createOscillator(), vg = AC.createGain(); vb.frequency.value = I.v; vg.gain.setValueAtTime(0, p); vg.gain.linearRampToValueAtTime(f * .006, p + .45); vb.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency); vb.start(p); vb.stop(kin + .05); }
    g.gain.setValueAtTime(.0001, p);
    if (I.tr) { g.gain.linearRampToValueAtTime(v, Math.max(t + att, p + .02)); if (kin - .22 > Math.max(t + att, p + .02)) g.gain.linearRampToValueAtTime(v * .7, kin - .2); g.gain.linearRampToValueAtTime(.0001, kin); }
    else {
      if (e > att) g.gain.exponentialRampToValueAtTime(Math.max(.0001, v * Math.pow(.0001 / v, (e - att) / (dov - att))), p + .05);
      else g.gain.exponentialRampToValueAtTime(v, Math.max(t + att, p + .02));
      g.gain.exponentialRampToValueAtTime(.0001, kin);
    }
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(bus);
    o.start(p); o2.start(p); o.stop(kin + .05); o2.stop(kin + .05); o.onended = function () { lp.disconnect(); };
  }
  function udar(k, t, v) { // «бум», «тс», «пак», дзвіночок
    if (t < AC.currentTime) return; var g = AC.createGain(); g.connect(bus);
    if (k === "b" || k === "B") { var o = AC.createOscillator(), b = k === "B"; o.frequency.setValueAtTime(b ? 190 : 120, t); o.frequency.exponentialRampToValueAtTime(b ? 88 : 44, t + .12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + (b ? .22 : .3)); o.connect(g); o.start(t); o.stop(t + .32); return; }
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), d = k === "s" ? .16 : k === "d" ? .3 : .055; s.buffer = noiz; f.type = k === "s" ? "bandpass" : "highpass"; f.frequency.value = k === "s" ? 1500 : k === "d" ? 8800 : 6800; f.Q.value = .7;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g); s.start(t); s.stop(t + d + .02);
  }
  var RYTM = { // 8 вісімок такту: b — бочка, B — бубон, s — малий, h — хет, d — дзвіночки
    lehki: ["b", "h", "h", "h", "B", "h", "h", "h"], lofi: ["b", "h", "sh", "h", "h", "bh", "sh", "h"], mjaki: ["b", "", "h", "", "b", "", "h", ""], bubon: ["B", "", "h", "B", "B", "", "Bh", "h"], dzvin: ["d", "", "d", "", "d", "", "d", "d"], retro: ["b", "h", "bs", "h", "b", "h", "bs", "h"], pix: ["b", "h", "s", "h", "b", "b", "s", "h"]
  };
  // «Випадковість», однакова для того самого числа: мелодія жива, але її можна продовжити з будь-якого місця
  function vv(a, b) { var x = Math.sin((a + 1) * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
  // «Щедрик» (М. Леонтович, 1916; народна мелодія, суспільне надбання)
  var SHCH = [[70, 2], [69, 1], [70, 1], [67, 2]], BAS = [55, 53, 51, 50];
  function tryvaie(m, k) { if (m === "shchedryk") return SHCH[k % 4][1] * .27; var P = PISNI[m], s = P.s || 0; return P.l * (k % 2 ? 1 - s : 1 + s); }
  // Частини пісні (по 8 тактів): v — вступ, a — куплет, b — приспів, m — тиха середина, f — фінал
  var FORMA = ["v", "a", "b", "a", "m", "b", "a", "b", "f"], TON = [0, 3, -2, 5, 1, -4, 2];
  var CHAST = { v: { ar: .55, pd: 1 }, a: { ar: 1, bs: 1, ml: .72, ud: .6 }, b: { ar: 1, bs: 1, ml: 1, ud: 1, pd: 1, vy: 7 }, m: { ar: .4, pd: 1, ml: .42, dz: 1 }, f: { ar: .7, pd: 1, bs: 1, ml: .35 } };
  var PERE = [[0, 2, 4, 2, 7, 4, 2, 4], [0, 4, 7, 9, 7, 4, 2, 4], [0, 2, 4, 7, 9, 7, 4, 2], [0, 7, 4, 2, 4, 7, 9, 4]];
  var MOTYV = ["x..x..x.", "x.x...x.", "x...x.xx", "..x.x.x.", "x..x.x..", "x.xx.x..", ".x.x..x."];
  function krokPisnia(t) {
    var P = PISNI[graie], i = krok % 8, takt = krok >> 3, ch = Math.floor(takt / 8), kolo = Math.floor(ch / FORMA.length), im = FORMA[ch % FORMA.length], C = CHAST[im], tk = takt % 8, L = P.l, g = LAD[P.g];
    var ton = P.c + TON[kolo % TON.length], ak = (im === "b" ? P.b : im === "m" || im === "f" ? P.m : P.a)[tk % 4]; if (im === "f" && tk > 5) ak = 0;
    function nt(s) { return ton + g[((s % 7) + 7) % 7] + 12 * Math.floor(s / 7); }
    var z = t + vv(krok, 1) * .012, ins = P.i;
    // м'яке тло й бас
    if (C.pd && !i) [0, 2, 4, 6].forEach(function (d, n) { if (n < 3 || im !== "v") nota(nt(ak + d) - 12, t, .042, L * 8.6, "pad"); });
    if (C.bs) { var bv = ins[2] === "p" ? .16 : .15, oc = P.c > 62 ? 36 : 24; if (!i) nota(nt(ak) - oc + 0, t, bv, L * (P.u ? 3.4 : 8), ins[2]); if (P.u && (i === 4 || (i === 7 && im === "b" && vv(takt, 9) < .6))) nota(nt(ak + (i === 4 && tk % 2 ? 4 : 0)) - oc, t, bv * .75, L * 2.2, ins[2]); }
    // переливи: малюнок міняється щочотири такти
    if (C.ar && vv(krok, 2) < C.ar) { var pr = PERE[Math.floor(vv(ch + kolo * 31, 3 + (tk >> 2)) * PERE.length)]; nota(nt(ak + pr[i]) - (ins[1] === "pix" ? 0 : P.c > 62 ? 12 : 0), z, (.055 + (i % 4 ? 0 : .018) + vv(krok, 4) * .014) * (im === "b" ? .85 : 1), ins[1] === "syn" ? L * 1.4 : ins[1] === "pix" ? L * .9 : Math.max(1.1, L * 5), ins[1]); }
    // мелодія: двотактовий мотив, його повтор зі зміненим кінцем, розвиток і каденція
    if (C.ml) {
      var sim = (im === "a" ? 11 : im === "b" ? 23 : 37) + kolo * 53 + (tk > 3 && im !== "a" ? 5 : 0), pol = tk % 2, r = MOTYV[Math.floor(vv(sim, 5 + pol) * MOTYV.length)], kad = tk === 7;
      if (kad ? i === 0 || (i === 4 && im !== "b") : r[i] === "x" && (C.ml > .6 || vv(krok, 6) < .75)) {
        var sl = i % 4 === 0, st = (sl ? [0, 2, 4, 7] : [1, 2, 4, 5, 6])[Math.floor(vv(sim, 20 + pol * 8 + i + (tk === 3 ? 60 : 0)) * (sl ? 4 : 5))]; if (kad) st = i ? 2 : 4;
        for (var dl = 1; dl < 8 - i && r[i + dl] !== "x"; dl++); var dv = L * (kad ? 4 : Math.min(dl, 4)) * .96, zv = INS[ins[0]].tr ? dv : Math.max(1.6, dv * 2.4), vy = P.c > 62 ? 0 : 12;
        nota(nt(ak + st + (C.vy && vv(sim, 50) < .5 ? 7 : 0) * (P.c > 62 ? 0 : 1)) + (ins[0] === "syn" ? vy - 12 + 12 * (P.c < 60 ? 1 : 0) : vy), z, .105 + vv(krok, 7) * .025, zv, ins[0]);
        if (im === "b" && sl && vv(krok, 8) < .4) nota(nt(ak + st + 2) + vy, z + .02, .04, zv, ins[0]);
      }
    }
    if (C.dz && i % 4 === 2 && vv(krok, 10) < .5) nota(nt(ak + [4, 7, 9, 11][Math.floor(vv(krok, 11) * 4)]) + 12, z, .05, 3.4, "skr");
    // ударні: у куплеті тихіші, перед новою частиною невеликий перехід
    if (P.u && C.ud && !(im === "a" && ch % FORMA.length === 1 && tk < 2)) { var ud = RYTM[P.u][i]; if (tk === 7 && i > 4) ud = P.u === "dzvin" ? "d" : ud + (i === 6 ? "" : "s"); ud.split("").forEach(function (k) { udar(k, t, { b: .34, B: .26, s: .09, h: .028, d: .03 }[k] * (.65 + C.ud * .35) * (.85 + vv(krok, 12) * .3)); }); }
  }
  function krokShch(t) {
    var i = krok % 4, takt = krok >> 2, n = SHCH[i], kolo = Math.floor(takt / 4), r = Math.floor(kolo / 4) % 5, verh = kolo % 4 >= 2 ? 12 : 0, b = BAS[takt % 4], tm = ["skr", "kal", "arf", "skr", "p"][r];
    if (i === 0) { nota(b, t, .13, 2.4, "p"); if (kolo % 2 || r > 1) { nota(b + 12, t, .05, 3, "pad"); nota(b + 19, t, .035, 3, "pad"); } }
    if (r && i === 0) nota([74, 72, 70, 69][takt % 4], t, .06, r === 2 ? 1.4 : 2.2, r === 2 ? "fl" : "skr");
    if (r > 1 && i === 3) nota([79, 77, 75, 74][takt % 4] + (r === 4 ? 12 : 0), t, .045, 2, "kal");
    if (r === 3) { if (i === 0) udar("b", t, .22); udar("d", t, .028); if (i === 3) nota(b - 12, t, .1, .9, "bas"); }
    nota(n[0] + (tm === "p" || r === 2 ? 0 : 12) + verh, t, i ? .07 : .1, 1.9, tm);
  }
  // фоновий шум: дощ, море, нічний ліс або потріскування платівки
  function shumStart(vyd) {
    var sr = AC.sampleRate, len = sr * 6, kr = 6000, b = AC.createBuffer(2, len, sr), V = { doshch: [.3, 1500], more: [.3, 620], lis: [.12, 900], vinil: [.1, 2600] }[vyd];
    for (var c = 0; c < 2; c++) {
      var d = b.getChannelData(c), l = 0, i, k;
      for (i = 0; i < len; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = vyd === "vinil" ? l * .9 + (Math.random() < .00016 ? (Math.random() - .5) * 2.4 : 0) : l * 5 + (vyd === "doshch" && Math.random() < .0012 ? (Math.random() - .5) * .9 : 0); if (vyd === "more") d[i] *= .25 + .75 * Math.pow(Math.sin(i / len * Math.PI), 2); }
      if (vyd === "lis") for (k = 0; k < 9; k++) { var p = Math.random() * len * .85 | 0, f = 3900 + Math.random() * 600; for (i = 0; i < sr * .5 && p + i < len; i++) d[p + i] += Math.sin(i / sr * f * 6.283) * Math.pow(Math.max(0, Math.sin(i / sr * 110)), 3) * Math.sin(i / sr * 6.283) * .16; }
      for (i = 0; i < kr; i++) { k = i / kr; d[i] = d[i] * k + d[len - kr + i] * (1 - k); }
    }
    shum = AC.createBufferSource(); shum.buffer = b; shum.loop = true; shum.loopEnd = (len - kr) / sr;
    var bp = AC.createBiquadFilter(); bp.type = vyd === "more" ? "lowpass" : "bandpass"; bp.frequency.value = V[1]; bp.Q.value = .35; var g = AC.createGain(); g.gain.value = V[0]; shum.connect(bp); bp.connect(g); g.connect(bus); shum.start();
  }
  function plan() {
    if (!hraie || !AC) return;
    if (nextT < AC.currentTime - 12) nextT = AC.currentTime + .08;
    var f = graie === "shchedryk" ? krokShch : krokPisnia;
    // запас на 3 секунди: сторінка може «задуматися» під час завантаження, а музика ні
    while (nextT < AC.currentTime + 3) { kroky.push([krok, nextT]); f(nextT); nextT += tryvaie(graie, krok); krok++; }
    while (kroky.length > 2 && kroky[1][1] < AC.currentTime - 1) kroky.shift();
  }
  // Місце в мелодії живе в цій вкладці: наступна сторінка продовжує з нього
  function zapamiataty() {
    if (!hraie) return; var now = AC.currentTime, z = kroky[0]; kroky.forEach(function (x) { if (x[1] <= now) z = x; }); if (!z) return;
    try { sessionStorage.setItem("prostir-muz-de", JSON.stringify({ m: graie, k: z[0], o: Math.max(0, now - z[1]), t: Date.now(), c: chuly })); } catch (e) {}
  }
  function deBuly() { try { var z = JSON.parse(sessionStorage.getItem("prostir-muz-de")); return z && z.m === pisnia() && z.k >= 0 ? z : null; } catch (e) { return null; } }
  function zvuk(v, s) { if (!AC) return; gain.gain.cancelScheduledValues(AC.currentTime); gain.gain.setTargetAtTime(v, AC.currentTime, s || .5); }
  function muzStart() {
    if (!(window.AudioContext || window.webkitAudioContext)) return Promise.resolve(false);
    zbudovano();
    // браузер дозволяє звук лише після дотику; якщо ще не можна, почнемо з першого дотику
    return Promise.race([AC.resume(), new Promise(function (r) { setTimeout(r, 400); })]).then(function () {
      if (AC.state !== "running") return false;
      if (hraie) return true;
      var z = deBuly(), now = AC.currentTime, mynulo = z ? (Date.now() - z.t) / 1000 : 0, perehid = !!z && mynulo < 4;
      hraie = true; graie = pisnia(); kroky = []; krok = 0; nextT = now + .08;
      bus = AC.createGain(); bus.connect(gain); bus.connect(rev); bus.gain.setValueAtTime(0, now); bus.gain.setTargetAtTime(1, now, perehid ? .04 : .8);
      if (z) {
        chuly = Math.max(chuly, z.c || 0);
        // перехід між сторінками: рахуємо так, ніби музика весь цей час грала; після довшої паузи продовжуємо з того ж місця
        var o = z.o + (perehid ? mynulo : 0); krok = z.k;
        while (o >= tryvaie(graie, krok)) { o -= tryvaie(graie, krok); krok++; }
        nextT = now - o;
        while (krok > 0 && nextT > now - 8) { krok--; nextT -= tryvaie(graie, krok); } // ноти, що ще не затихли
      }
      if (PISNI[graie] && PISNI[graie].r && !shum) shumStart(PISNI[graie].r);
      gain.gain.cancelScheduledValues(now); gain.gain.setValueAtTime(gromkist() * 1.7, now); plan(); clearInterval(timer); timer = setInterval(plan, 300); root.classList.add("hraie"); return true;
    });
  }
  function muzStop() {
    zapamiataty(); hraie = false; clearInterval(timer); root.classList.remove("hraie"); var bs = bus, d = shum; bus = shum = null;
    if (bs) { bs.gain.cancelScheduledValues(AC.currentTime); bs.gain.setTargetAtTime(0, AC.currentTime, .2); }
    setTimeout(function () { try { if (d) d.stop(); if (bs) bs.disconnect(); } catch (e) {} if (AC && !hraie) AC.suspend(); }, 1300);
  }
  // «У тон оформленню»: новий вигляд — нова мелодія
  window.addEventListener("tema", function () { if (hraie && graie !== pisnia()) { muzStop(); setTimeout(function () { if (muzUvimk() && !hraie && !document.hidden) muzStart(); }, 450); } });
  window.addEventListener("pagehide", zapamiataty);
  function muzUvimk() { return get("prostir-muz") === "1"; }
  function muzVidnovyty() {
    muzStart().then(function (ok) {
      if (ok) return;
      function go() { ["pointerdown", "keydown"].forEach(function (n) { document.removeEventListener(n, go, true); }); if (muzUvimk()) muzStart(); }
      ["pointerdown", "keydown"].forEach(function (n) { document.addEventListener(n, go, true); });
    });
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) { if (hraie) muzStop(); } else if (muzUvimk()) muzVidnovyty(); maliuvaty(); });
  setInterval(function () { if (hraie) { chuly++; if (chuly >= 180 && window.PASHALKY) window.PASHALKY.znaishov("meloman"); } }, 1000);

  /* ---------- Панель ---------- */
  var panel, btn, prevF;
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function build() {
    panel = el("div", "nl"); panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true"); panel.setAttribute("aria-label", "Налаштування сайту");
    var p = el("div", "nl-p"), h = el("div", "nl-h"); h.appendChild(el("h2", "", "Налаштування")); var x = el("button", "nl-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Закрити"); x.addEventListener("click", close); h.appendChild(x); p.appendChild(h);
    // оформлення
    var s1 = el("section", "nl-s"); s1.appendChild(el("h3", "", "Оформлення сайту"));
    var g = el("div", "nl-t"), note = el("p");
    function paintT() {
      var cur = vybir() || dlyaVsikh(); g.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.t === cur)); });
      note.textContent = cur === "auto" ? "Зараз «" + T[pora()].n + "». Сайт сам змінюється разом із порою року." : (T[cur].d ? T[cur].d + ". " : "") + "Оформлення запам'ятається на цьому пристрої.";
    }
    Object.keys(T).forEach(function (k) {
      var b = el("button"), i = el("i", "", T[k].z); b.type = "button"; b.dataset.t = k; if (T[k].d) b.title = T[k].d; i.style.background = T[k].bg; b.appendChild(i); b.appendChild(el("span", "", T[k].n));
      b.addEventListener("click", function () {
        var q = b.getBoundingClientRect(); perehid(q.left + q.width / 2, q.top + q.width * .4, function () { set("prostir-tema", k); paintT(); zastosuvaty(); pryvitaty(); });
        var v; try { v = JSON.parse(get("prostir-temy")) || []; } catch (e) { v = []; } if (v.indexOf(k) < 0) { v.push(k); set("prostir-temy", JSON.stringify(v)); }
        if (v.length >= 5 && window.PASHALKY) window.PASHALKY.znaishov("khameleon");
      });
      g.appendChild(b);
    });
    // замість значків — мініатюри самих сцен; малюємо по одній, щоб панель відкривалася миттєво
    sceny().then(function () {
      var cherha = [].slice.call(g.querySelectorAll("button"));
      (function dali() { var b = cherha.shift(); if (!b) return; if (window.SCENY.je(b.dataset.t)) { var c = document.createElement("canvas"), m = window.SCENY.maliuk(c, b.dataset.t, 240, 180); if (m) { var i = b.querySelector("i"); i.textContent = ""; i.appendChild(c); b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !calm()) m.hraty(); }); b.addEventListener("pointerleave", m.stop); } } setTimeout(dali, 30); })();
    }, function () {});
    s1.appendChild(g); s1.appendChild(note); p.appendChild(s1);
    function row(t, o, on, fn) { var b = el("button", "nl-r"), d = el("span"); b.type = "button"; b.setAttribute("role", "switch"); d.appendChild(el("b", "", t)); var sm = el("small", "", o); d.appendChild(sm); b.appendChild(d); b.appendChild(el("i", "nl-sw")); b.setAttribute("aria-checked", String(on)); b.addEventListener("click", function () { var v = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", String(v)); fn(v, sm, b); }); return b; }
    // музика
    var s2 = el("section", "nl-s");
    var mr = row("Музика", "Ніжна мелодія, поки ви на сайті", muzUvimk(), function (v, sm, b) { set("prostir-muz", v ? "1" : "0"); if (v) muzStart().then(function (ok) { if (!ok) { b.setAttribute("aria-checked", "false"); set("prostir-muz", "0"); sm.textContent = "Браузер не дозволив звук. Спробуйте ще раз"; } }); else muzStop(); });
    s2.appendChild(mr);
    var ml = el("div", "nl-m");
    function paintM() { ml.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.m === melodiia())); }); }
    Object.keys(MEL).forEach(function (k) {
      var b = el("button"), t = el("span", "", MEL[k].n); b.type = "button"; b.dataset.m = k; b.appendChild(el("i", "", MEL[k].z)); t.appendChild(el("small", "", MEL[k].o)); b.appendChild(t);
      b.addEventListener("click", function () { set("prostir-muz-m", k); set("prostir-muz", "1"); mr.setAttribute("aria-checked", "true"); paintM(); var buv = hraie; if (buv) muzStop(); setTimeout(muzStart, buv ? 500 : 0); });
      ml.appendChild(b);
    });
    paintM(); s2.appendChild(ml);
    var vl = el("label", "nl-v", "Гучність"), vi = el("input"); vi.type = "range"; vi.min = 0; vi.max = 100; vi.value = Math.round(gromkist() * 100); vi.addEventListener("input", function () { set("prostir-muz-g", vi.value / 100); if (hraie) zvuk(gromkist() * 1.7, .1); }); vl.appendChild(vi); s2.appendChild(vl);
    p.appendChild(s2);
    // спокійний режим
    var s3 = el("section", "nl-s");
    var cr = row("Спокійний режим", "Без анімацій, частинок і миготіння", root.classList.contains("calm"), function (v) {
      var old = document.getElementById("calm");
      if (old) { if (root.classList.contains("calm") !== v) old.click(); } else { root.classList.toggle("calm", v); set("calm", v ? "1" : "0"); }
      zastosuvaty();
    });
    s3.appendChild(cr); p.appendChild(s3);
    // таємне слово (щоб приховані досягнення можна було відкрити й з телефона)
    var s4 = el("form", "nl-s nl-k"); s4.appendChild(el("h3", "", "Таємне слово")); var ki = el("input"), kb = el("button", "", "Перевірити"), kw = el("div"), ks = el("p", "", "Здогадалися? Впишіть слово сюди."); ki.type = "text"; ki.maxLength = 30; ki.autocomplete = "off"; ki.setAttribute("autocapitalize", "off"); ki.placeholder = "Ваша здогадка"; ki.setAttribute("aria-label", "Таємне слово"); kb.type = "submit"; ks.setAttribute("role", "status"); kw.appendChild(ki); kw.appendChild(kb); s4.appendChild(kw); s4.appendChild(ks);
    s4.addEventListener("submit", function (e) { e.preventDefault(); if (!ki.value.trim()) { ki.focus(); return; } var r = window.PASHALKY && PASHALKY.slovo ? PASHALKY.slovo(ki.value) : ""; ks.textContent = r === "ok" ? "Є! Досягнення ваше ✨" : r === "bulo" ? "Це слово ви вже знаєте 😉" : "Ні, не воно. Спробуйте інше."; if (r) ki.value = ""; });
    p.appendChild(s4);
    panel.appendChild(p); panel.addEventListener("pointerdown", function (e) { if (e.target === panel) close(); });
    document.body.appendChild(panel); panel.paint = function () { paintT(); mr.setAttribute("aria-checked", String(muzUvimk())); cr.setAttribute("aria-checked", String(root.classList.contains("calm"))); };
  }
  function key(e) {
    if (e.key === "Escape") { e.stopPropagation(); close(); }
    if (e.key !== "Tab") return;
    var f = panel.querySelectorAll("button,input"), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
  function open() { if (!panel) build(); panel.paint(); prevF = document.activeElement; void panel.offsetWidth; panel.classList.add("on"); document.addEventListener("keydown", key, true); setTimeout(function () { panel.querySelector(".nl-x").focus(); }, 60); }
  function close() { panel.classList.remove("on"); document.removeEventListener("keydown", key, true); if (prevF && prevF.focus) prevF.focus(); }
  // починаємо ще до того, як намалюється сторінка: так пауза між сторінками майже непомітна
  if (muzUvimk() && !document.hidden && !root.hasAttribute("data-bez-nalasht")) muzVidnovyty();

  function mount() {
    if (document.getElementById("snow")) root.classList.add("je-holovna");
    if (!document.documentElement.hasAttribute("data-bez-nalasht")) {
      btn = el("button", "nl-btn"); btn.type = "button"; btn.setAttribute("aria-label", "Налаштування: музика й оформлення"); btn.title = "Музика й оформлення";
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg><span class="nl-eq" aria-hidden="true"><i></i><i></i><i></i></span>';
      btn.addEventListener("click", open);
      var slot = document.getElementById("menu-slot"), top = document.querySelector(".top > .nav") && document.querySelector(".top");
      if (slot) { slot.style.cssText += ";display:inline-flex;gap:.5rem"; slot.insertBefore(btn, slot.firstChild); } else if (top) top.insertBefore(btn, top.querySelector(".mn-btn"));
      else { btn.style.cssText = "position:fixed;right:1rem;bottom:1rem;z-index:60"; document.body.appendChild(btn); }
    }
    zastosuvaty(true);
    // що адмін вибрав для всіх (питаємо сервер не частіше, ніж раз на 10 хвилин)
    var api = String(((window.DANI || {}).kapsula || {}).adresa || "");
    if (/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(api) && Date.now() - (+get("prostir-tema-koly") || 0) > 6e5)
      fetch(api + "?a=nalasht&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok || !T[j.tema]) return; set("prostir-tema-koly", Date.now()); var b = zaraz(); set("prostir-tema-vsim", j.tema); if (zaraz() !== b) zastosuvaty(); }).catch(function () {});
  }
  window.TEMA = { zaraz: zaraz, temy: T, pora: pora, vidkryty: open, vsim: function (k) { set("prostir-tema-vsim", k); set("prostir-tema-koly", Date.now()); zastosuvaty(); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
