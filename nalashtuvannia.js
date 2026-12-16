/*
  НАЛАШТУВАННЯ САЙТУ: кнопка з шестернею на кожній сторінці.
    Оформлення — за порою року, Різдво, весна, літо, осінь, Україна, зоряна ніч або звичайне.
                 Те, що бачать усі за замовчуванням, адмін вибирає в адмінці → «Налаштування».
    Музика     — три ніжні мелодії. Їх грає сам браузер (Web Audio), тож файлів і чужих авторських прав немає.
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
  var T = {
    auto:      { n: "За порою року", z: "🗓️", bg: "conic-gradient(from 45deg,#8FE0C6 0 25%,#FFC93C 0 50%,#E8793A 0 75%,#8496FF 0)" },
    zvychaina: { n: "Звичайне",      z: "✨", bg: "linear-gradient(135deg,#2B3FD6,#4B60F2)" },
    rizdvo:    { n: "Різдво",        z: "❄️", bg: "linear-gradient(135deg,#1B2FB0,#8496FF)" },
    vesna:     { n: "Весна",         z: "🌸", bg: "linear-gradient(135deg,#17805F,#FFB3C8)" },
    lito:      { n: "Літо",          z: "☀️", bg: "linear-gradient(135deg,#0877B8,#FFC93C)" },
    osin:      { n: "Осінь",         z: "🍁", bg: "linear-gradient(135deg,#93381A,#FFB347)" },
    ukraina:   { n: "Україна",       z: "💛", bg: "linear-gradient(180deg,#0057B8 50%,#FFD700 50%)" },
    nich:      { n: "Зоряна ніч",    z: "🌙", bg: "linear-gradient(135deg,#140F4A,#5A3FC0)" }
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

  var css = document.createElement("style");
  css.textContent = [
    'html[data-tema="vesna"]{--cobalt:#17705A;--rose:#17705A;--clay:#0F5745;--sun:#FFD166;--pink:#F0568C}',
    'html[data-tema="lito"]{--cobalt:#0A6FAE;--rose:#0A6FAE;--clay:#07527F}',
    'html[data-tema="osin"]{--cobalt:#8F3A1C;--rose:#8F3A1C;--clay:#6E2A12;--sun:#FFB83D;--mint:#E3C77B;--pink:#D9482B;--night:#2B1420}',
    'html[data-tema="ukraina"]{--cobalt:#0057B8;--rose:#0057B8;--clay:#00408A;--sun:#FFD700}',
    'html[data-tema="nich"]{--cobalt:#2A1F7A;--rose:#2A1F7A;--clay:#1C1458;--night:#0B0830}',
    'html.calm:not(.je-holovna) *,html.calm:not(.je-holovna) *::before,html.calm:not(.je-holovna) *::after{animation:none!important;transition:none!important}',
    "#tm-c{position:fixed;inset:0;z-index:45;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity 1s}#tm-c.on{opacity:1}",
    ".tm-g{position:absolute;left:0;right:0;top:100%;height:30px;overflow:hidden;pointer-events:none;background-repeat:repeat-x;background-size:240px 30px}",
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
    ".nl-t{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.7rem .55rem}",
    ".nl-t button{display:grid;align-content:start;gap:.4rem;min-width:0;padding:0;border:0;background:none;color:#fff;font:inherit;font-size:.78rem;line-height:1.2;cursor:pointer;text-align:center}",
    ".nl-t i{display:grid;place-items:center;width:100%;aspect-ratio:1;border-radius:18px;font-style:normal;font-size:1.6rem;box-shadow:inset 0 0 0 2px rgba(255,255,255,.14);transition:transform .3s cubic-bezier(.3,1.6,.5,1),box-shadow .2s}",
    ".nl-t button:hover i{transform:scale(1.05) rotate(-3deg)}.nl-t button[aria-pressed=true] i{box-shadow:0 0 0 3px #0D1446,0 0 0 6px #DAF767}.nl-t button[aria-pressed=true]{font-weight:700}",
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

  /* ---------- Частинки теми (сніг, пелюстки, листя…) ---------- */
  var cv, cx, W = 0, H = 0, DPR = 1, list = [], raf = 0, last = 0, wind = 0, kind = "", SP = {};
  var VYD = { rizdvo: ["snih"], vesna: ["pel", "pel", "pel2"], lito: ["isk"], osin: ["lyst", "lyst2", "lyst3"], ukraina: ["zh", "bl", "ser"], nich: ["zir"] };
  var SKILKY = { rizdvo: 90, vesna: 34, lito: 26, osin: 30, ukraina: 30, nich: 60 };
  function sprite(k) {
    if (SP[k]) return SP[k];
    var c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = 64; g.translate(32, 32);
    function grad(a, b) { var r = g.createLinearGradient(-20, -20, 20, 20); r.addColorStop(0, a); r.addColorStop(1, b); return r; }
    if (k === "snih") { var r = g.createRadialGradient(0, 0, 0, 0, 0, 26); r.addColorStop(0, "#fff"); r.addColorStop(.6, "rgba(255,255,255,.95)"); r.addColorStop(.78, "rgba(150,165,230,.5)"); r.addColorStop(1, "rgba(150,165,230,0)"); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill(); }
    else if (k === "pel" || k === "pel2") { g.fillStyle = k === "pel" ? grad("#FFE3EC", "#FF9DBC") : grad("#fff", "#FFC6D6"); g.beginPath(); g.moveTo(0, 24); g.bezierCurveTo(-26, 8, -20, -22, -5, -24); g.lineTo(0, -17); g.lineTo(5, -24); g.bezierCurveTo(20, -22, 26, 8, 0, 24); g.fill(); }
    else if (k.indexOf("lyst") === 0) { var q = { lyst: ["#FFB83D", "#E0661C"], lyst2: ["#E8552B", "#A32A14"], lyst3: ["#F6D25A", "#C98A16"] }[k]; g.fillStyle = grad(q[0], q[1]); g.beginPath(); g.moveTo(0, -27); g.bezierCurveTo(22, -14, 20, 12, 0, 22); g.bezierCurveTo(-20, 12, -22, -14, 0, -27); g.fill(); g.strokeStyle = "rgba(80,25,5,.4)"; g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -18); g.lineTo(0, 29); for (var i = -8; i < 14; i += 8) { g.moveTo(0, i + 4); g.lineTo(9, i - 4); g.moveTo(0, i + 4); g.lineTo(-9, i - 4); } g.stroke(); }
    else if (k === "zh" || k === "bl") { g.fillStyle = k === "zh" ? grad("#FFE45C", "#FFC400") : grad("#4C9BF0", "#0057B8"); g.beginPath(); g.moveTo(-16, -8); g.quadraticCurveTo(0, -16, 16, -8); g.lineTo(16, 8); g.quadraticCurveTo(0, 0, -16, 8); g.fill(); }
    else if (k === "ser") { g.fillStyle = grad("#FFE45C", "#FFB800"); g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-34, -4, -18, -28, 0, -12); g.bezierCurveTo(18, -28, 34, -4, 0, 20); g.fill(); }
    else { var w = k === "isk" ? ["rgba(255,236,150,1)", "rgba(255,201,60,.5)", "rgba(255,201,60,0)"] : ["#fff", "rgba(190,200,255,.5)", "rgba(150,160,255,0)"], z = g.createRadialGradient(0, 0, 0, 0, 0, 30); z.addColorStop(0, w[0]); z.addColorStop(.18, w[0]); z.addColorStop(.36, w[1]); z.addColorStop(1, w[2]); g.fillStyle = z; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); }
    return (SP[k] = c);
  }
  function nova(f, vsiudy) {
    var v = VYD[kind], z = .35 + Math.random() * .65, b = kind === "rizdvo" ? 5 : kind === "nich" ? 7 : kind === "lito" ? 16 : 20;
    f.k = v[Math.random() * v.length | 0]; f.z = z; f.r = b * (.45 + z * .6); f.x = Math.random() * W; f.ph = Math.random() * 6.3; f.fr = .5 + Math.random(); f.rot = Math.random() * 6.3; f.vr = (Math.random() - .5) * 1.6;
    f.vy = kind === "lito" ? -(8 + z * 16) : kind === "nich" ? 0 : (kind === "rizdvo" ? 24 : 18) + z * 34;
    f.y = vsiudy || kind === "nich" ? Math.random() * H : f.vy < 0 ? H + 30 : -30; return f;
  }
  function size() { W = innerWidth; H = innerHeight; DPR = Math.min(1.5, window.devicePixelRatio || 1); cv.width = W * DPR; cv.height = H * DPR; }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    wind = Math.sin(t / 5200) * 22 + Math.sin(t / 1900) * 8;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
    list.forEach(function (f) {
      f.ph += f.fr * dt;
      if (kind !== "nich") { f.x += (wind * f.z + Math.cos(f.ph) * 22 * f.fr) * dt; f.y += f.vy * dt; f.rot += f.vr * dt; if (f.x < -40) f.x += W + 80; else if (f.x > W + 40) f.x -= W + 80; if (f.y > H + 40 || f.y < -50) nova(f); }
      var mer = kind === "nich" || kind === "lito" ? .3 + .7 * Math.abs(Math.sin(f.ph)) : 1, sc = f.r / 32 * DPR, flip = /pel|lyst|zh|bl/.test(f.k) ? .35 + .65 * Math.abs(Math.cos(f.ph * 1.3)) : 1;
      var c = Math.cos(f.rot) * sc, s = Math.sin(f.rot) * sc;
      cx.globalAlpha = (.45 + f.z * .5) * mer; cx.setTransform(c * flip, s * flip, -s, c, f.x * DPR, f.y * DPR); cx.drawImage(sprite(f.k), -32, -32);
    });
  }
  function chastynky() {
    var want = calm() || document.hidden ? "" : zaraz();
    // на головній сніг малює її власний рушій (із заметами)
    if (want === "rizdvo" && document.getElementById("snow")) want = "";
    if (!VYD[want]) want = "";
    if (want === kind && (!want || raf)) return;
    kind = want; cancelAnimationFrame(raf); raf = 0;
    if (!want) { if (cv) { cv.classList.remove("on"); if (cx) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); } } return; }
    if (!cv) { cv = document.createElement("canvas"); cv.id = "tm-c"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv); cx = cv.getContext("2d"); window.addEventListener("resize", function () { if (kind) size(); }); }
    size(); list = []; var n = Math.round(SKILKY[want] * Math.min(1, Math.max(.4, W / 1300))); while (n--) list.push(nova({}, true));
    last = 0; cv.classList.add("on"); raf = requestAnimationFrame(frame);
  }
  /* Гірлянда під шапкою */
  function girlianda() {
    document.querySelectorAll(".tm-g").forEach(function (x) { x.remove(); });
    var t = zaraz(), el = "", i, x, y;
    function yy(x) { return 3 + 9 * Math.sin((x % 120) / 120 * Math.PI); }
    var nyt = '<path d="M0 3Q60 21 120 3T240 3" fill="none" stroke="' + (t === "rizdvo" ? "#1E6B4A" : "rgba(27,37,89,.45)") + '" stroke-width="2"/>';
    nyt = nyt.replace("T240 3", "Q180 21 240 3");
    if (t === "rizdvo") for (i = 0, el = nyt; i < 8; i++) { x = 15 + i * 30; y = yy(x); el += '<rect x="' + (x - 2.5) + '" y="' + y + '" width="5" height="4" fill="#1E6B4A"/><ellipse cx="' + x + '" cy="' + (y + 9) + '" rx="4.4" ry="6" fill="' + ["#FFC93C", "#FF5C8A", "#8FE0C6", "#DAF767"][i % 4] + '"/>'; }
    else if (t === "ukraina") for (i = 0, el = nyt; i < 10; i++) { x = 12 + i * 24; y = yy(x); el += '<path d="M' + (x - 8) + " " + y + "h16l-8 14z\" fill=\"" + (i % 2 ? "#FFD700" : "#0057B8") + '" stroke="#fff" stroke-width=".8"/>'; }
    else if (t === "vesna") for (i = 0, el = nyt.replace("rgba(27,37,89,.45)", "#3E9B6E"); i < 6; i++) { x = 20 + i * 40; y = yy(x) + 3; for (var k = 0; k < 5; k++) el += '<circle cx="' + (x + 4.6 * Math.cos(k * 1.257)) + '" cy="' + (y + 4.6 * Math.sin(k * 1.257)) + '" r="3.6" fill="' + (i % 2 ? "#FFB3C8" : "#fff") + '"/>'; el += '<circle cx="' + x + '" cy="' + y + '" r="2.6" fill="#FFC93C"/>'; }
    else if (t === "osin") for (i = 0, el = nyt.replace("rgba(27,37,89,.45)", "#8A4E24"); i < 8; i++) { x = 15 + i * 30; y = yy(x); el += '<path transform="rotate(' + (i % 2 ? 18 : -18) + " " + x + " " + y + ')" d="M' + x + " " + y + "c7 4 6 12 0 16c-6-4-7-12 0-16z\" fill=\"" + ["#E8552B", "#FFB83D", "#C98A16"][i % 3] + '"/>'; }
    if (!el) return;
    var g = document.createElement("div"); g.className = "tm-g"; g.setAttribute("aria-hidden", "true");
    g.style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="30">' + el + "</svg>") + '")';
    var sh = document.querySelector(".shapka"); (sh || document.body).appendChild(g);
  }
  function zastosuvaty(tykho) {
    root.setAttribute("data-tema", zaraz());
    if (!document.body) return;
    chastynky(); girlianda();
    if (!tykho) try { window.dispatchEvent(new CustomEvent("tema", { detail: zaraz() })); } catch (e) {}
  }
  root.setAttribute("data-tema", zaraz());
  function pryvitaty() { window.dispatchEvent(new CustomEvent("tema-vybir", { detail: zaraz() })); }

  /* ---------- Музика ---------- */
  var MEL = {
    nizhna: { n: "Ніжне піаніно", o: "тихі акорди й багато повітря", z: "🎹" },
    shchedryk: { n: "Музична скринька", o: "«Щедрик» у неквапному темпі", z: "🔔" },
    doshch: { n: "Дощ за вікном", o: "м'який дощ і теплі звуки", z: "🌧️" }
  };
  var AC, gain, rev, timer = 0, nextT = 0, krok = 0, dosh = null, hraie = false, chuly = 0, bus = null, graie = "", kroky = [];
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function gromkist() { var v = parseFloat(get("prostir-muz-g")); return isNaN(v) ? .5 : Math.max(0, Math.min(1, v)); }
  function melodiia() { var m = get("prostir-muz-m"); return MEL[m] ? m : "nizhna"; }
  function zbudovano() {
    if (AC) return;
    AC = new (window.AudioContext || window.webkitAudioContext)();
    gain = AC.createGain(); gain.gain.value = 0; gain.connect(AC.destination);
    var len = AC.sampleRate * 3, b = AC.createBuffer(2, len, AC.sampleRate);
    for (var c = 0; c < 2; c++) { var d = b.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    rev = AC.createConvolver(); rev.buffer = b; var rg = AC.createGain(); rg.gain.value = .55; rev.connect(rg); rg.connect(gain);
  }
  // t може бути й у минулому: тоді нота вступає з того місця, де вона вже звучала б (так мелодія не рветься між сторінками)
  function nota(m, t, v, dov, tembr) {
    var skr = tembr === "skr", pad = tembr === "pad", att = pad ? 1.6 : skr ? .004 : .02, now = AC.currentTime, e = now - t; if (e > dov - .15) return;
    var f = hz(m), o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), g2 = AC.createGain(), lp = AC.createBiquadFilter(), p = Math.max(t, now);
    o.type = pad ? "triangle" : "sine"; o.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * (skr ? 4 : pad ? 1.004 : 2); g2.gain.value = skr ? .22 : pad ? .6 : .16;
    lp.type = "lowpass"; lp.frequency.value = skr ? 6500 : pad ? 700 : 1700;
    g.gain.setValueAtTime(.0001, p);
    if (e > att) g.gain.exponentialRampToValueAtTime(Math.max(.0001, v * Math.pow(.0001 / v, (e - att) / (dov - att))), p + .05);
    else g.gain.exponentialRampToValueAtTime(v, Math.max(t + att, p + .02));
    g.gain.exponentialRampToValueAtTime(.0001, t + dov);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(bus);
    o.start(p); o2.start(p); o.stop(t + dov + .05); o2.stop(t + dov + .05);
  }
  // «Випадковість», однакова для того самого кроку: мелодія жива, але її можна продовжити з будь-якого місця
  function vyp(k) { var x = Math.sin((krok + 1) * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }
  function tryvaie(m, k) { return m === "doshch" ? 3.6 : m === "shchedryk" ? SHCH[k % 4][1] * .27 : .46; }
  // Ніжне піаніно: Cmaj9 – Am9 – Fmaj9 – G6, мелодія щоразу трохи інша
  var AK = [[48, 55, 64, 67, 71, 74], [45, 52, 60, 64, 67, 71], [41, 48, 57, 60, 64, 67], [43, 50, 59, 62, 64, 69]];
  function krokNizhna(t) {
    var i = krok % 8, a = AK[(krok >> 3) % 4], d = .46;
    if (i === 0) { nota(a[0], t, .2, 5, "p"); nota(a[0] + 12, t, .06, 6, "pad"); }
    nota(a[[1, 2, 3, 4, 3, 2, 4, 5][i]], t + vyp(1) * .02, .085 + vyp(2) * .03, 3, "p");
    if ((i === 0 || i === 3 || i === 6) && vyp(3) < .62) nota([76, 79, 81, 83, 84, 86, 88][vyp(4) * 7 | 0], t + .01, .09, 3.6, "p");
    return d;
  }
  // «Щедрик» (М. Леонтович, 1916; народна мелодія, суспільне надбання)
  var SHCH = [[70, 2], [69, 1], [70, 1], [67, 2]], BAS = [55, 53, 51, 50];
  function krokShch(t) {
    var i = krok % 4, takt = krok >> 2, n = SHCH[i], d = .27, kolo = Math.floor(takt / 4) % 4, verh = kolo >= 2 ? 12 : 0;
    if (i === 0) { nota(BAS[takt % 4], t, .13, 2.4, "p"); if (kolo % 2) nota(BAS[takt % 4] + 12, t, .05, 3, "pad"); }
    if (Math.floor(takt / 16) % 2 && i === 0) nota([74, 72, 70, 69][takt % 4], t, .06, 2.2, "skr");
    nota(n[0] + 12 + verh, t, i ? .07 : .1, 1.9, "skr");
    return n[1] * d;
  }
  function krokDoshch(t) {
    var a = AK[(krok >> 1) % 4], i = krok % 2;
    if (!i) [a[1], a[2], a[3]].forEach(function (m) { nota(m, t, .07, 9, "pad"); });
    if (vyp(5) < .7) nota(a[2 + (vyp(6) * 4 | 0)] + 12, t + vyp(7) * 1.5, .06, 4, "p");
    return 3.6;
  }
  function doshchStart() {
    var len = AC.sampleRate * 4, b = AC.createBuffer(2, len, AC.sampleRate);
    for (var c = 0; c < 2; c++) { var d = b.getChannelData(c), l = 0; for (var i = 0; i < len; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = l * 5 + (Math.random() < .0012 ? (Math.random() - .5) * .9 : 0); } for (i = 0; i < 4000; i++) { var k = i / 4000; d[i] = d[i] * k + d[len - 4000 + i] * (1 - k); } }
    dosh = AC.createBufferSource(); dosh.buffer = b; dosh.loop = true; dosh.loopEnd = (len - 4000) / AC.sampleRate;
    var bp = AC.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1500; bp.Q.value = .35; var g = AC.createGain(); g.gain.value = .3; dosh.connect(bp); bp.connect(g); g.connect(bus); dosh.start();
  }
  function plan() {
    if (!hraie || !AC) return;
    if (nextT < AC.currentTime - 12) nextT = AC.currentTime + .08;
    var f = { nizhna: krokNizhna, shchedryk: krokShch, doshch: krokDoshch }[graie];
    // запас на 3 секунди: сторінка може «задуматися» під час завантаження, а музика ні
    while (nextT < AC.currentTime + 3) { kroky.push([krok, nextT]); f(nextT); nextT += tryvaie(graie, krok); krok++; }
    while (kroky.length > 2 && kroky[1][1] < AC.currentTime - 1) kroky.shift();
  }
  // Місце в мелодії живе в цій вкладці: наступна сторінка продовжує з нього
  function zapamiataty() {
    if (!hraie) return; var now = AC.currentTime, z = kroky[0]; kroky.forEach(function (x) { if (x[1] <= now) z = x; }); if (!z) return;
    try { sessionStorage.setItem("prostir-muz-de", JSON.stringify({ m: graie, k: z[0], o: Math.max(0, now - z[1]), t: Date.now(), c: chuly })); } catch (e) {}
  }
  function deBuly() { try { var z = JSON.parse(sessionStorage.getItem("prostir-muz-de")); return z && z.m === melodiia() && z.k >= 0 ? z : null; } catch (e) { return null; } }
  function zvuk(v, s) { if (!AC) return; gain.gain.cancelScheduledValues(AC.currentTime); gain.gain.setTargetAtTime(v, AC.currentTime, s || .5); }
  function muzStart() {
    if (!(window.AudioContext || window.webkitAudioContext)) return Promise.resolve(false);
    zbudovano();
    // браузер дозволяє звук лише після дотику; якщо ще не можна, почнемо з першого дотику
    return Promise.race([AC.resume(), new Promise(function (r) { setTimeout(r, 400); })]).then(function () {
      if (AC.state !== "running") return false;
      if (hraie) return true;
      var z = deBuly(), now = AC.currentTime, mynulo = z ? (Date.now() - z.t) / 1000 : 0, perehid = !!z && mynulo < 4;
      hraie = true; graie = melodiia(); kroky = []; krok = 0; nextT = now + .08;
      bus = AC.createGain(); bus.connect(gain); bus.connect(rev); bus.gain.setValueAtTime(0, now); bus.gain.setTargetAtTime(1, now, perehid ? .04 : .8);
      if (z) {
        chuly = Math.max(chuly, z.c || 0);
        // перехід між сторінками: рахуємо так, ніби музика весь цей час грала; після довшої паузи продовжуємо з того ж місця
        var o = z.o + (perehid ? mynulo : 0); krok = z.k;
        while (o >= tryvaie(graie, krok)) { o -= tryvaie(graie, krok); krok++; }
        nextT = now - o;
        while (krok > 0 && nextT > now - 8) { krok--; nextT -= tryvaie(graie, krok); } // ноти, що ще не затихли
      }
      if (graie === "doshch" && !dosh) doshchStart();
      gain.gain.cancelScheduledValues(now); gain.gain.setValueAtTime(gromkist() * 1.7, now); plan(); clearInterval(timer); timer = setInterval(plan, 300); root.classList.add("hraie"); return true;
    });
  }
  function muzStop() {
    zapamiataty(); hraie = false; clearInterval(timer); root.classList.remove("hraie"); var bs = bus, d = dosh; bus = dosh = null;
    if (bs) { bs.gain.cancelScheduledValues(AC.currentTime); bs.gain.setTargetAtTime(0, AC.currentTime, .2); }
    setTimeout(function () { try { if (d) d.stop(); if (bs) bs.disconnect(); } catch (e) {} if (AC && !hraie) AC.suspend(); }, 1300);
  }
  window.addEventListener("pagehide", zapamiataty);
  function muzUvimk() { return get("prostir-muz") === "1"; }
  function muzVidnovyty() {
    muzStart().then(function (ok) {
      if (ok) return;
      function go() { ["pointerdown", "keydown"].forEach(function (n) { document.removeEventListener(n, go, true); }); if (muzUvimk()) muzStart(); }
      ["pointerdown", "keydown"].forEach(function (n) { document.addEventListener(n, go, true); });
    });
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) { if (hraie) muzStop(); } else if (muzUvimk()) muzVidnovyty(); chastynky(); });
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
      note.textContent = cur === "auto" ? "Зараз «" + T[pora()].n + "». Сайт сам змінюється разом із порою року." : "Оформлення запам'ятається на цьому пристрої.";
    }
    Object.keys(T).forEach(function (k) {
      var b = el("button"), i = el("i", "", T[k].z); b.type = "button"; b.dataset.t = k; i.style.background = T[k].bg; b.appendChild(i); b.appendChild(el("span", "", T[k].n));
      b.addEventListener("click", function () {
        set("prostir-tema", k); paintT(); zastosuvaty(); pryvitaty();
        var v; try { v = JSON.parse(get("prostir-temy")) || []; } catch (e) { v = []; } if (v.indexOf(k) < 0) { v.push(k); set("prostir-temy", JSON.stringify(v)); }
        if (v.length >= 5 && window.PASHALKY) window.PASHALKY.znaishov("khameleon");
      });
      g.appendChild(b);
    });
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
    var cr = row("Спокійний режим", "Без анімацій, снігу й миготіння", root.classList.contains("calm"), function (v) {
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
