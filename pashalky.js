/*
  ПАСХАЛКИ САЙТУ: приховані досягнення і спливашка «Досягнення розблоковано».
  Підключається після dani.js, dosyagnennia.js і dosyagnennia-znaky.js.
  Кожен браузер отримує анонімну мітку (випадковий код), щоб рахувати знахідки й відвідувачів без IP і без реєстрації.
*/
(function () {
  var D = window.DANI || {};
  var A = window.DOSYAGNENNIA || { spysok: [], ryvni: {} };
  var Z = window.ZNAKY || {};
  var API = String((D.kapsula || {}).adresa || "").trim();
  var apiOk = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(API);
  var byId = {};
  A.spysok.forEach(function (a) { byId[a.id] = a; });

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var dev = get("prostir-id");
  if (!dev || !/^[a-z0-9]{12,40}$/.test(dev)) {
    dev = "";
    for (var i = 0; i < 20; i++) dev += "abcdefghijklmnopqrstuvwxyz0123456789".charAt(Math.floor(Math.random() * 36));
    set("prostir-id", dev);
  }
  function mine() { try { return JSON.parse(get("prostir-znahidky")) || []; } catch (e) { return []; } }
  function post(body) {
    if (!apiOk) return Promise.resolve(null);
    body.prystrii = dev;
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).catch(function () { return null; });
  }
  // Відвідувач рахується один раз на пристрій
  if (apiOk && get("prostir-vizyt") !== "1") post({ a: "vizyt" }).then(function (j) { if (j && j.ok) set("prostir-vizyt", "1"); });
  // Знахідки, які не дійшли до сервера (не було інтернету), надсилаємо ще раз
  (function () {
    var wait; try { wait = JSON.parse(get("prostir-nadislaty")) || []; } catch (e) { wait = []; }
    if (!wait.length || !apiOk) return;
    set("prostir-nadislaty", "[]");
    wait.forEach(function (id) { report(id); });
  })();
  function report(id) {
    var tk = window.AKAUNT && window.AKAUNT.token ? window.AKAUNT.token() : "";
    return post({ a: "znahidka", id: id, token: tk || undefined }).then(function (j) {
      if (!j || !j.ok) {
        var w; try { w = JSON.parse(get("prostir-nadislaty")) || []; } catch (e) { w = []; }
        if (w.indexOf(id) < 0) { w.push(id); set("prostir-nadislaty", JSON.stringify(w)); }
      }
      return j;
    });
  }

  /* ----- Спливашка ----- */
  var css = document.createElement("style");
  css.textContent =
    ".ach-toasts{position:fixed;right:1rem;bottom:1rem;z-index:120;display:grid;gap:.7rem;width:min(23rem,calc(100vw - 2rem));pointer-events:none}" +
    ".ach-t{pointer-events:auto;display:grid;grid-template-columns:auto 1fr;gap:.9rem;align-items:center;padding:.9rem 1rem;border-radius:18px;background:#0D1446;color:#fff;text-decoration:none;" +
    "font-family:'Golos Text','Segoe UI',Arial,sans-serif;box-shadow:0 24px 50px -16px rgba(0,0,0,.6),0 0 0 1px rgba(218,247,103,.4) inset;transform:translateX(120%);opacity:0;" +
    "transition:transform .7s cubic-bezier(.2,.8,.2,1),opacity .5s ease;position:relative;overflow:hidden}" +
    ".ach-t.on{transform:none;opacity:1}" +
    ".ach-t::after{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.18) 45%,transparent 60%);transform:translateX(-100%);animation:achShine 1.6s .5s ease}" +
    "@keyframes achShine{to{transform:translateX(100%)}}" +
    ".ach-m{width:3.4rem;height:3.4rem;border-radius:50%;display:grid;place-items:center;background:conic-gradient(from 210deg,var(--a),var(--b),var(--a));box-shadow:0 0 22px var(--g)}" +
    ".ach-m span{width:2.7rem;height:2.7rem;border-radius:50%;display:grid;place-items:center;background:#141C5C;color:var(--a)}" +
    ".ach-m svg{width:1.4rem;height:1.4rem;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    ".ach-m.img{width:3.8rem;height:3.8rem;border-radius:28%;padding:3px;flex:none}.ach-m.img img{width:100%;height:100%;border-radius:25%;object-fit:cover;display:block}" +
    ".ach-t small{display:block;font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#DAF767}" +
    ".ach-t b{display:block;font-family:Unbounded,'Arial Black',sans-serif;font-size:.98rem;line-height:1.25;margin:.15rem 0}" +
    ".ach-t i{display:block;font-style:normal;font-size:.82rem;opacity:.8}" +
    "@media (prefers-reduced-motion:reduce){.ach-t{transition:none}.ach-t::after{display:none}}" +
    "html.calm .ach-t{transition:none}html.calm .ach-t::after{display:none}";
  document.head.appendChild(css);
  var box;
  var TIERS = {
    bronza: ["#E9A46A", "#8A4E24", "rgba(233,164,106,.5)"], sriblo: ["#E6EBF5", "#8F9BB3", "rgba(230,235,245,.45)"],
    zoloto: ["#FFD84D", "#C9900E", "rgba(255,216,77,.55)"], platyna: ["#9FF3E6", "#4A9FD9", "rgba(159,243,230,.55)"],
    legenda: ["#DAF767", "#FF8870", "rgba(218,247,103,.6)"]
  };
  function pl(n, a, b, c) { var m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); }
  function toast(a) {
    if (!box) { box = document.createElement("div"); box.className = "ach-toasts"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
    var t = document.createElement("a");
    t.className = "ach-t"; t.href = "dosyagnennia.html#" + a.id;
    var c = TIERS[a.ryven] || TIERS.bronza;
    t.style.setProperty("--a", c[0]); t.style.setProperty("--b", c[1]); t.style.setProperty("--g", c[2]);
    var baly = (A.ryvni[a.ryven] || {}).baly || 0;
    t.innerHTML = (a.ikonka ? '<div class="ach-m img"><img src="' + a.ikonka + '" alt=""></div>' : '<div class="ach-m"><span><svg viewBox="0 0 24 24">' + (Z[a.znak] || Z.trophy || "") + '</svg></span></div>') +
      '<div><small>Досягнення розблоковано</small><b></b><i>+' + baly + ' ' + pl(baly, "бал", "бали", "балів") + (window.AKAUNT && window.AKAUNT.ya && window.AKAUNT.ya() ? ' вам і простору' : ' для простору') + '</i></div>';
    t.querySelector("b").textContent = a.nazva;
    box.appendChild(t);
    requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add("on"); }); });
    setTimeout(function () { t.classList.remove("on"); setTimeout(function () { t.remove(); }, 800); }, 7000);
    return t.querySelector("i");
  }

  /* ----- Знайшов! ----- */
  function znaishov(id) {
    var a = byId[id];
    if (!a) return;
    var list = mine();
    if (list.indexOf(id) >= 0) return;
    list.push(id);
    set("prostir-znahidky", JSON.stringify(list));
    var line = toast(a);
    report(id).then(function (j) {
      if (!j || !j.ok) return;
      line.textContent = j.pershyi ? "Ви знайшли першим! Досягнення відкрито для всього простору" : (+j.n > 0 ? "Ви вже " + j.n + "-й, хто це знайшов" : "Знахідку зараховано ✨");
    });
    try { window.dispatchEvent(new CustomEvent("pashalka", { detail: id })); } catch (e) {}
    if (id !== "vsevydiuche-oko" && list.filter(function (x) { return x !== "vsevydiuche-oko"; }).length >= 10) setTimeout(function () { znaishov("vsevydiuche-oko"); }, 1200);
  }
  window.PASHALKY = { znaishov: znaishov, mine: mine, prystrii: function () { return dev; },
    toast: function (a, text) { var line = toast(a); if (text) line.textContent = text; },
    toastText: function (text, title) {
      var line = toast({ nazva: title || "Готово!", ryven: "zoloto", znak: "trophy", id: "" });
      line.textContent = text;
      var sm = line.parentNode.querySelector("small"); if (sm) sm.textContent = "Молодіжний простір";
      line.closest("a").removeAttribute("href");
    } };

  /* ----- Час і дні ----- */
  var now = new Date(), h = now.getHours();
  var kyiv = now.toLocaleDateString("en-CA", { timeZone: "Europe/Kyiv" });
  setTimeout(function () {
    if (h >= 0 && h < 4) znaishov("nichna-sova");
    if (h >= 5 && h < 7) znaishov("rannia-ptashka");
    if (/-(12-25|12-31|01-01|08-24)$/.test(kyiv)) znaishov("sviatkovyi-hist");
    var days; try { days = JSON.parse(get("prostir-dni")) || []; } catch (e) { days = []; }
    if (days.indexOf(kyiv) < 0) { days.push(kyiv); set("prostir-dni", JSON.stringify(days.slice(-30))); }
    if (days.length >= 3) znaishov("svii-u-doshku");
    if (days.length >= 10) znaishov("desiat-dniv");
    var pospil = 1, dd = new Date(kyiv + "T12:00:00Z");
    while (pospil < 7) { dd.setUTCDate(dd.getUTCDate() - 1); if (days.indexOf(dd.toISOString().slice(0, 10)) < 0) break; pospil++; }
    if (pospil >= 7) znaishov("tyzhden-pospil");
    // Мандрівник: 10 різних сторінок
    var st = location.pathname.split("/").pop() || "index.html", bachyv; try { bachyv = JSON.parse(get("prostir-storinky")) || []; } catch (e) { bachyv = []; }
    if (bachyv.indexOf(st) < 0) { bachyv.push(st); set("prostir-storinky", JSON.stringify(bachyv)); }
    if (bachyv.length >= 10) znaishov("mandrivnyk");
  }, 2500);
  // 12:12 за київським часом
  function poludne() { if (!document.hidden && new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" }) === "12:12") znaishov("dvanadtsiat"); }
  setTimeout(poludne, 2500); setInterval(poludne, 15000);
  // Кам'яна витримка: хвилина без жодного руху
  var tysha = Date.now();
  ["pointermove", "pointerdown", "keydown", "scroll", "touchstart", "wheel", "focus"].forEach(function (n) { window.addEventListener(n, function () { tysha = Date.now(); }, { passive: true, capture: true }); });
  document.addEventListener("visibilitychange", function () { tysha = Date.now(); });
  var tyshaT = setInterval(function () { if (document.hidden) { tysha = Date.now(); return; } if (Date.now() - tysha >= 60000) { clearInterval(tyshaT); znaishov("kamiana-vytrymka"); } }, 2000);

  /* ----- Клавіатура: таємне слово і Konami ----- */
  // Таємні слова: з клавіатури або з поля «Таємне слово» в налаштуваннях (так можна й на телефоні)
  function slovo(t) {
    t = String(t || "").toLowerCase().replace(/[\s.!,«»"']/g, "");
    var id = t === "повір" || t === "povir" ? "taiemne-slovo" : t === "щедрик" || t === "shchedryk" ? "shchedryk" : "";
    if (!id) return "";
    var bulo = mine().indexOf(id) >= 0; znaishov(id); return bulo ? "bulo" : "ok";
  }
  window.PASHALKY.slovo = slovo;
  // Код Konami пальцем: ↑ ↑ ↓ ↓ ← → ← → і два дотики
  var ruky = [], RK = "UUDDLRLRtt", t0 = null;
  document.addEventListener("touchstart", function (e) { t0 = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY, Date.now()] : null; }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (!t0) return; var c = e.changedTouches[0], x = c.clientX - t0[0], y = c.clientY - t0[1], ax = Math.abs(x), ay = Math.abs(y); t0 = null;
    ruky.push(Math.max(ax, ay) < 14 ? "t" : Math.max(ax, ay) < 28 ? "?" : ax > ay ? (x < 0 ? "L" : "R") : (y < 0 ? "U" : "D")); ruky = ruky.slice(-10);
    if (ruky.join("") === RK) znaishov("konami");
  }, { passive: true });
  var typed = "", kon = [], KON = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "KeyB", "KeyA"];
  document.addEventListener("keydown", function (e) {
    var tg = e.target && e.target.tagName;
    if (tg === "INPUT" || tg === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
    typed = (typed + (e.key || "").toLowerCase()).slice(-12);
    if (/повір$|povir$|gjdsh$/.test(typed)) znaishov("taiemne-slovo");
    if (/щедрик$|shchedryk$|otlhbr$/.test(typed)) znaishov("shchedryk");
    kon.push(e.code); kon = kon.slice(-10);
    if (kon.join() === KON.join()) znaishov("konami");
  });
  document.addEventListener("copy", function () {
    var s = String(window.getSelection ? window.getSelection() : "");
    if (s.trim().length >= 10) znaishov("konspekt");
  });

  /* ----- Головна сторінка ----- */
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    if (/dosyagnennia\.html$/.test(location.pathname)) setTimeout(function () { znaishov("myslyvets"); }, 1500);
    var root = document.documentElement;
    // Дзен
    if (root.classList.contains("calm")) setTimeout(function () { znaishov("dzen"); }, 2000);
    new MutationObserver(function () { if (root.classList.contains("calm")) znaishov("dzen"); }).observe(root, { attributes: true, attributeFilter: ["class"] });

    // Клацання: по точці всередині елемента (навіть якщо зверху лежить прозорий шар)
    function inside(el, x, y, pad) {
      if (!el) return false;
      var r = el.getBoundingClientRect(); pad = pad || 0;
      return r.width && x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
    }
    function inCircle(el, x, y) {
      if (!el) return false;
      var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, rad = Math.min(r.width, r.height) / 2;
      return r.width && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= rad * rad;
    }
    var sun = document.querySelector(".sh-sun i"), star = document.querySelector(".sh-star"), giant = document.querySelector("footer .giant");
    var capsule = document.getElementById("k-svg"), snow = document.getElementById("snow");
    var counts = {};
    function streak(key, need, ms) {
      var c = counts[key] || (counts[key] = []), t = Date.now();
      c.push(t); while (c.length && t - c[0] > ms) c.shift();
      return c.length >= need;
    }
    var snowClicks = 0;
    document.addEventListener("pointerdown", function (e) {
      var x = e.clientX, y = e.clientY;
      if (inCircle(sun, x, y) && streak("sun", 7, 6000)) znaishov("soniachnyi-udar");
      if (inside(star, x, y, 6)) znaishov("zlovy-zirku");
      if (inside(giant, x, y) && streak("giant", 3, 3000)) znaishov("povir-u-sebe");
      if (inside(capsule, x, y) && streak("kaps", 5, 5000)) znaishov("ne-terpytsia");
      var sn2 = document.getElementById("tm-c"); // сніг на інших сторінках
      if (((snow && snow.classList.contains("on")) || (sn2 && sn2.classList.contains("on") && root.getAttribute("data-tema") === "rizdvo")) && ++snowClicks >= 30) znaishov("snizhnyi-vykhor");
    }, true);

    // Кіноман: трейлер дограв до кінця без «Пропустити»
    var intro = document.getElementById("intro"), skipped = false;
    if (intro) {
      document.addEventListener("click", function (e) { if (e.target && e.target.closest && e.target.closest("#skip")) skipped = true; }, true);
      var started = !intro.classList.contains("gone");
      new MutationObserver(function () {
        if (!intro.classList.contains("done") && !intro.classList.contains("gone")) { started = true; skipped = false; }
        else if (intro.classList.contains("done") && started && !skipped) { started = false; znaishov("kinoman"); }
      }).observe(intro, { attributes: true, attributeFilter: ["class"] });
    }

    // Знаю всіх в обличчя: відкрито профіль кожного
    var pfName = document.getElementById("pf-name");
    if (pfName) {
      var seen = {};
      new MutationObserver(function () {
        var n = pfName.textContent.trim(); if (!n) return;
        seen[n] = 1;
        var all = document.querySelectorAll('[aria-label$="Докладніше"]').length;
        if (all && Object.keys(seen).length >= all) znaishov("znaiu-vsikh");
      }).observe(pfName, { childList: true, characterData: true, subtree: true });
    }

    // Лист у капсулу і відгук
    function watch(id, re, ach) {
      var el = document.getElementById(id);
      if (el) new MutationObserver(function () { if (re.test(el.textContent)) znaishov(ach); }).observe(el, { childList: true, characterData: true, subtree: true });
    }
    watch("k-status", /Лист надіслано|Ваш лист у капсулі/, "lyst-sobi");
    watch("fb-status", /^Надіслано/, "holos-molodi");

    // До самого дна і спідранер
    var foot = document.querySelector("footer"), topAt = 0, jumped = 0;
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('a[href^="#"]')) jumped = Date.now(); }, true);
    window.addEventListener("scroll", function () { if (window.scrollY < 80) topAt = Date.now(); }, { passive: true });
    if (foot && "IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        znaishov("do-dna");
        var t = Date.now();
        if (topAt && t - topAt < 4000 && t - jumped > 5000 && document.documentElement.scrollHeight > innerHeight * 4) znaishov("spidraner");
      }, { threshold: .3 }).observe(foot);
    }

    // Крихітна зірочка внизу сайту
    var fw = document.querySelector("footer .wrap");
    if (fw) {
      var dot = document.createElement("button");
      dot.type = "button"; dot.className = "egg-dot"; dot.setAttribute("aria-label", "Маленька зірочка");
      dot.textContent = "✦";
      var st = document.createElement("style");
      st.textContent = ".egg-dot{background:none;border:0;padding:0 .2rem;margin-left:.4rem;font-size:.55rem;line-height:1;color:inherit;opacity:.22;cursor:pointer;vertical-align:middle;transition:opacity .3s,transform .5s}" +
        ".egg-dot:hover{opacity:.6}.egg-dot.found{opacity:1;color:#DAF767;transform:scale(2) rotate(180deg)}";
      document.head.appendChild(st);
      dot.addEventListener("click", function () { dot.classList.add("found"); znaishov("pikselnyi-detektyv"); });
      fw.appendChild(dot);
    }
  });
})();
