(function () {
  var D = window.DANI || {};
  var root = document.documentElement;
  var page = document.getElementById("page");
  var rm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var calm = function () { return rm.matches || root.classList.contains("calm"); };
  // нахил картки: змінні йдуть і на батька, щоб снігова шапка нахилялась разом із карткою
  function tiltVar(n, k, v) { n.style.setProperty(k, v); if (n.parentNode) n.parentNode.style.setProperty(k, v); }
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  var isLink = function (s) { return typeof s === "string" && /^https?:\/\//i.test(s.trim()); };
  var isInner = function (s2) { return typeof s2 === "string" && /^anketa\.html\?f=[a-z]+$/.test(s2.trim()); };
  var extLink = function (href, text) {
    var a = el("a", "", text);
    a.href = href.trim(); a.target = "_blank"; a.rel = "noopener";
    return a;
  };

  /* ----- Заголовок: літери та підгонка під ширину екрана ----- */
  var title = document.getElementById("title");
  var words = title.querySelectorAll(".w");
  var n = 0;
  words.forEach(function (w) {
    var text = w.textContent; w.textContent = "";
    text.split("").forEach(function (c) {
      var s = el("span", "ch", c); s.style.setProperty("--i", n++); w.appendChild(s);
    });
  });
  function fit() {
    title.style.fontSize = "";
    var max = title.clientWidth, widest = 0;
    words.forEach(function (w) { widest = Math.max(widest, w.scrollWidth); });
    if (widest > max) {
      var cur = parseFloat(getComputedStyle(title).fontSize);
      title.style.fontSize = Math.floor(cur * max / widest * 0.98) + "px";
    }
  }
  fit();
  window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  /* ----- Трейлер-заставка ----- */
  var intro = document.getElementById("intro");
  var slides = intro.querySelectorAll(".slide");
  var timers = [];
  function finish(fast) {
    timers.forEach(clearTimeout); timers = [];
    root.classList.remove("lock");
    page.classList.add("ready");
    if (fast) { intro.classList.add("gone"); return; }
    intro.classList.add("done");
    timers.push(setTimeout(function () { intro.classList.add("gone"); }, 1100));
  }
  function play() {
    timers.forEach(clearTimeout); timers = [];
    window.scrollTo(0, 0);
    page.classList.remove("ready");
    intro.classList.remove("gone", "done");
    slides.forEach(function (s) { s.classList.remove("on"); });
    root.classList.add("lock");
    void intro.offsetWidth;
    slides.forEach(function (s, i) {
      timers.push(setTimeout(function () { s.classList.add("on"); }, 150 + i * 1350));
    });
    timers.push(setTimeout(function () { finish(false); }, 150 + slides.length * 1350 + 250));
  }
  var seen = false;
  try { seen = sessionStorage.getItem("trailer") === "1"; sessionStorage.setItem("trailer", "1"); } catch (e) {}
  if (calm() || seen) finish(true); else play();
  document.getElementById("skip").addEventListener("click", function () { finish(false); });
  document.getElementById("replay").addEventListener("click", function () { if (!calm()) play(); });

  /* ----- Анкети ----- */
  var cards = document.getElementById("cards");
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var list = (D.ankety || []).filter(function (a) { return a && a.nazva; }).map(function (a) {
    var end = a.do ? new Date(a.do + "T00:00:00") : null;
    if (end && isNaN(end)) end = null;
    return { a: a, end: end, closed: !!(end && end < today) };
  });
  list.sort(function (x, y) { return x.closed - y.closed; });
  if (!list.length) {
    var empty = el("p", "empty", "Зараз відкритих анкет немає. Нові з'являться тут і на нашій сторінці у Facebook.");
    empty.setAttribute("data-r", "up");
    cards.replaceWith(empty);
  } else {
    list.forEach(function (item, i) {
      var a = item.a;
      var wrap = el("div", "card-wrap");
      wrap.setAttribute("data-r", "deal");
      wrap.style.setProperty("--d", (i % 3) * 0.12 + "s");
      var card = el("article", "card" + (item.closed ? " closed" : ""));
      card.appendChild(el("div", "tag-n", "Анкета " + String(i + 1).padStart(2, "0")));
      card.appendChild(el("h3", "", a.nazva));
      if (a.opys) card.appendChild(el("p", "", a.opys));
      var when = "";
      if (item.closed) when = "Завершена";
      else if (item.end) when = "Відкрита до " + item.end.toLocaleDateString("uk-UA", { day: "numeric", month: "long" });
      else if (!isLink(a.posylannia) && !isInner(a.posylannia)) when = "Посилання скоро з'явиться";
      if (when) card.appendChild(el("div", "when", when));
      if (!item.closed && (isLink(a.posylannia) || isInner(a.posylannia))) {
        var b = isInner(a.posylannia) ? el("a", "", "Заповнити анкету") : extLink(a.posylannia, "Пройти анкету");
        if (isInner(a.posylannia)) b.href = a.posylannia.trim();
        b.className = "btn";
        if (!when) b.style.marginTop = "auto";
        card.appendChild(b);
      }
      if (!item.closed) {
        card.addEventListener("pointermove", function (e) {
          if (calm()) return;
          var r = card.getBoundingClientRect();
          tiltVar(card, "--ry", ((e.clientX - r.left) / r.width - 0.5) * 12 + "deg");
          tiltVar(card, "--rx", ((e.clientY - r.top) / r.height - 0.5) * -10 + "deg");
        });
        card.addEventListener("pointerleave", function () {
          tiltVar(card, "--rx", "0deg"); tiltVar(card, "--ry", "0deg");
        });
      }
      wrap.appendChild(card);
      cards.appendChild(wrap);
    });
  }


    /* ----- Де ми ----- */
    var whereAdr = document.getElementById("where-adresa");
    if (D.adresa) whereAdr.textContent = D.adresa;
    if (isLink(D.mapa)) {
      var mp = extLink(D.mapa, "Показати на мапі");
      mp.className = "btn alt";
      document.getElementById("where-actions").appendChild(mp);
    }

    var cols = ["var(--sun)", "var(--mint)", "var(--pink)"];

    /* ----- Команда ----- */
    var team = document.getElementById("team");
    var CREW_ROBYT = ["Допомагає посадам на заходах і в підготовці", "Пропонує ідеї для простору", "Підхоплює справи, на які не вистачає рук"];
    var posts = (D.komanda || []).filter(function (x) { return x && x.imia; });
    var NOFOTO = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9097C9"/><stop offset="1" stop-color="#4A5291"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><circle cx="200" cy="205" r="72" fill="#fff" fill-opacity=".3"/><path d="M52 500c0-120 66-196 148-196s148 76 148 196z" fill="#fff" fill-opacity=".3"/></svg>');
    var crewPeople = (D.uchasnyky || []).filter(function (x) { return x && (x.imia || x.foto); }).map(function (x) {
      return {
        imia: x.imia || "Команда простору",
        bezImeni: !x.imia,
        rol: "",
        korotko: x.korotko || "Допомагає там, де саме зараз потрібні руки.",
        opys: x.opys || ((x.imia ? x.imia + " у команді" : "У команді") + " без закріпленої посади, тому допомагає будь-кому: з підготовкою заходів, зйомкою, ідеями чи зустріччю гостей."),
        robyt: x.robyt || CREW_ROBYT,
        pyshit: x.pyshit || "",
        foto: x.foto || NOFOTO,
        crew: true
      };
    });
    // Спершу учасники з фото, потім силуети; порядок усередині кожної групи як у dani.js
    crewPeople = crewPeople.filter(function (x) { return x.foto !== NOFOTO; }).concat(crewPeople.filter(function (x) { return x.foto === NOFOTO; }));
    var koord = D.koordynator && (D.koordynator.imia || D.koordynator.foto) ? D.koordynator : null;
    var people = (koord ? [koord] : []).concat(posts, crewPeople);
    var leadIdx = koord ? 1 : 0;
    var accents = ["var(--sun)", "var(--mint)", "var(--pink)"];
    var EASE = "cubic-bezier(.2,.8,.2,1)";
    var CAP = '<span class="capl" aria-hidden="true"><span class="snowcap"><svg viewBox="0 0 200 22" preserveAspectRatio="none"><path fill="#fff" d="M0 14C0 7 7 4 13 6c5-6 17-6 22-1 7-5 20-4 24 2 7-5 19-5 23 0 7-6 20-6 25-1 7-5 20-4 24 1 7-5 20-5 24 0 7-6 21-5 25 0 8-4 20-1 20 7 0 3-4 3-6 2-3-1-4 5-8 5s-4-5-8-5h-38c-4 0-4 6-9 6s-4-6-9-6H70c-4 0-4 4-8 4s-4-4-8-4H20c-4 0-5 5-9 5s-4-5-7-5c-3 0-4-1-4-2z"/></svg></span></span>';
    var chars = function (node, text, base) {
      node.textContent = "";
      text.split(" ").forEach(function (word, wi) {
        var w = el("span", "w");
        word.split("").forEach(function (c, ci) {
          var s = el("span", "ch", c); s.style.setProperty("--i", (base || 0) + ci + wi * 4); w.appendChild(s);
        });
        node.appendChild(w);
      });
    };
    var cardsBtn = [];
    var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 4v16M4 12h16"/></svg>';
    function koordCard(x, i) {
      var li = el("li", "koord");
      li.setAttribute("data-r", "up");
      li.style.setProperty("--c", "var(--sun)");
      var b = el("button", "kc");
      b.type = "button";
      b.setAttribute("aria-haspopup", "dialog");
      b.setAttribute("aria-label", x.imia + ", " + x.rol + ". Докладніше");
      var ph = el("span", "kc-ph");
      if (x.foto) { var im = el("img"); im.src = x.foto; im.alt = ""; im.decoding = "async"; ph.appendChild(im); }
      b.appendChild(ph);
      var t = el("span", "kc-txt");
      t.setAttribute("aria-hidden", "true");
      t.appendChild(el("span", "kc-role", x.rol || "Координатор простору"));
      var nm = el("span", "kc-name"); chars(nm, x.imia || ""); t.appendChild(nm);
      if (x.opys || x.korotko) t.appendChild(el("span", "kc-lead", x.opys || x.korotko));
      if ((x.robyt || []).length) {
        var ul = el("span", "kc-list");
        x.robyt.slice(0, 4).forEach(function (r) { ul.appendChild(el("span", "", r)); });
        t.appendChild(ul);
      }
      var more = el("span", "kc-more");
      more.appendChild(el("span", "", "Докладніше"));
      var ic = el("i"); ic.innerHTML = ARROW; more.appendChild(ic);
      t.appendChild(more);
      b.appendChild(t);
      b.addEventListener("click", function () { openPf(i); });
      li.appendChild(b);
      li.insertAdjacentHTML("beforeend", CAP);
      team.appendChild(li);
      cardsBtn.push(b);
    }
    people.forEach(function (x, i) {
      if (x === koord) { koordCard(x, i); return; }
      var j = i - leadIdx;
      var li = el("li", j === 0 ? "lead" : "");
      li.setAttribute("data-r", "pop");
      li.style.setProperty("--d", (j < 5 ? (j % 4) * 0.09 : ((j - 5) % 4) * 0.07) + "s");
      li.style.setProperty("--c", accents[i % 3]);
      var b = el("button", "mc");
      b.type = "button";
      b.setAttribute("aria-haspopup", "dialog");
      b.setAttribute("aria-label", x.imia + ", " + (x.rol || "команда простору") + ". Докладніше");
      var ph = el("span", "mc-ph");
      if (x.foto) { var im = el("img"); im.src = x.foto; im.alt = ""; im.loading = j < 3 ? "eager" : "lazy"; im.decoding = "async"; ph.appendChild(im); }
      b.appendChild(ph);
      if (j === 0 && x.rol) {
        var ring = el("span", "mc-ring");
        ring.setAttribute("aria-hidden", "true");
        ring.innerHTML = '<svg viewBox="0 0 120 120"><defs><path id="ring-lead" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><text><textPath href="#ring-lead"></textPath></text></svg><b>✶</b>';
        ring.querySelector("textPath").textContent = (x.rol + " ✶ повір у себе ✶ ").toUpperCase();
        b.appendChild(ring);
      }
      var plus = el("span", "mc-plus");
      plus.setAttribute("aria-hidden", "true");
      plus.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 4v16M4 12h16"/></svg>';
      b.appendChild(plus);
      var txt = el("span", "mc-txt");
      txt.setAttribute("aria-hidden", "true");
      txt.appendChild(el("span", "mc-role", x.rol || "Команда простору"));
      if (!x.bezImeni) { var nm = el("span", "mc-name"); chars(nm, x.imia); txt.appendChild(nm); }
      if (x.korotko) { var more = el("span", "mc-more"), inner = el("span"); inner.appendChild(el("p", "", x.korotko)); more.appendChild(inner); txt.appendChild(more); }
      b.appendChild(txt);
      b.addEventListener("pointermove", function (e) {
        if (calm() || e.pointerType !== "mouse") return;
        var r = b.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        tiltVar(b, "--ry", ((px - 0.5) * (j === 0 ? 6 : 10)).toFixed(2) + "deg");
        tiltVar(b, "--rx", ((py - 0.5) * (j === 0 ? -5 : -8)).toFixed(2) + "deg");
        b.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
        b.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
      });
      b.addEventListener("pointerleave", function () { tiltVar(b, "--rx", "0deg"); tiltVar(b, "--ry", "0deg"); });
      b.addEventListener("click", function () { openPf(i); });
      li.appendChild(b);
      li.insertAdjacentHTML("beforeend", CAP);
      team.appendChild(li);
      cardsBtn.push(b);
    });
    /* порожні місця, поки команда не зібрана повністю */
    var SILH = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="22" r="12" fill="currentColor"/><path d="M8 60c0-14 11-22 24-22s24 8 24 22z" fill="currentColor"/></svg>';
    var freeSlots = Math.max(0, (+D.mistsia || 0) - people.length);
    for (var k = 0; k < freeSlots; k++) {
      var sl = el("li", "slot");
      sl.setAttribute("data-r", "pop");
      sl.setAttribute("aria-hidden", "true");
      sl.style.setProperty("--d", ((people.length - leadIdx - 5 + k) % 4) * 0.07 + "s");
      var sc = el("div", "slot-card");
      sc.innerHTML = SILH;
      sc.appendChild(el("b", "", "Місце в команді"));
      sc.appendChild(el("span", "", "Фото незабаром"));
      sl.appendChild(sc);
      team.appendChild(sl);
    }
    var joinLi = el("li", "join");
    joinLi.setAttribute("data-r", "pop");
    joinLi.style.setProperty("--d", ".2s");
    var jc = el("div", "join-card");
    var jt = el("div");
    jt.appendChild(el("h3", "", "Хочеш у команду?"));
    jt.appendChild(el("p", "", "Кожна посада може взяти собі помічників. Заповни анкету учасника, і ми напишемо тобі."));
    jc.appendChild(jt);
    var ja = extLink("https://forms.gle/2sr3Dy347TJKtX5o9", "Хочу в команду");
    ja.className = "btn";
    jc.appendChild(ja);
    joinLi.appendChild(jc);
    var afterLead = Math.max(0, people.length - leadIdx - 5) + freeSlots;
    joinLi.style.setProperty("--js", afterLead % 4 ? 12 - (afterLead % 4) * 3 : 12);
    if (afterLead % 2) joinLi.classList.add("half");
    team.appendChild(joinLi);

    /* ----- Профіль людини ----- */
    var pf = document.getElementById("pf");
    var pfIn = document.getElementById("pf-in");
    var pfPh = document.getElementById("pf-ph");
    var pfBg = pf.querySelector(".pf-bg");
    var pfGiant = pf.querySelector(".pf-giant");
    var pfRole = document.getElementById("pf-role");
    var pfName = document.getElementById("pf-name");
    var pfLead = document.getElementById("pf-lead");
    var pfList = document.getElementById("pf-list");
    var pfAsk = document.getElementById("pf-ask");
    var pfBody = document.getElementById("pf-body");
    var pfDots = document.getElementById("pf-dots");
    var curP = -1, busy = false;
    var dots = people.map(function (x, i) {
      var d = el("button", "pf-dot");
      d.type = "button";
      d.setAttribute("aria-label", x.imia);
      if (x.foto) { var im = el("img"); im.src = x.foto; im.alt = ""; im.loading = "lazy"; d.appendChild(im); }
      d.addEventListener("click", function () { goPf(i); });
      pfDots.appendChild(d);
      return d;
    });
    var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M6.5 12.5l3.6 3.6 7.4-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>';
    // Довге ім'я (напр. «Владислав») не переносимо по літерах, а зменшуємо шрифт, щоб слово влізло
    function fitPfName() {
      pfName.style.fontSize = "";
      var w = pfName.clientWidth; if (!w) return;
      var max = 0;
      pfName.querySelectorAll(".w").forEach(function (el) { max = Math.max(max, el.scrollWidth); });
      if (max > w) pfName.style.fontSize = (parseFloat(getComputedStyle(pfName).fontSize) * w / max * 0.97) + "px";
    }
    window.addEventListener("resize", fitPfName);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPfName);
    function fillPf(i) {
      var x = people[i];
      pf.style.setProperty("--pc", accents[i % 3]);
      pfRole.textContent = x.rol || "Команда простору";
      chars(pfName, x.imia);
      pfName.setAttribute("aria-label", x.imia);
      fitPfName(); requestAnimationFrame(fitPfName);
      pfLead.textContent = x.opys || x.korotko || "";
      pfList.textContent = "";
      var list = x.robyt || [];
      pfList.previousElementSibling.hidden = !list.length;
      list.forEach(function (t, k) {
        var li = el("li");
        li.setAttribute("data-a", "");
        li.style.setProperty("--d", (0.62 + k * 0.07).toFixed(2) + "s");
        li.style.setProperty("--d2", (0.95 + k * 0.07).toFixed(2) + "s");
        li.innerHTML = TICK;
        li.appendChild(el("span", "", t));
        pfList.appendChild(li);
      });
      pfAsk.hidden = !x.pyshit;
      pfAsk.querySelector("span").textContent = x.pyshit || "";
      pfAsk.style.setProperty("--d", (0.7 + list.length * 0.07).toFixed(2) + "s");
      pfGiant.textContent = "";
      for (var k = 0; k < 6; k++) pfGiant.appendChild(el("span", "", x.imia));
      dots.forEach(function (d, k) { d.setAttribute("aria-current", k === i ? "true" : "false"); });
      var cd = dots[i];
      if (cd && pfDots.scrollWidth > pfDots.clientWidth) pfDots.scrollTo({ left: pfDots.scrollLeft + cd.getBoundingClientRect().left - pfDots.getBoundingClientRect().left - (pfDots.clientWidth - cd.offsetWidth) / 2, behavior: calm() ? "auto" : "smooth" });
      pfBody.scrollTop = 0; pfIn.scrollTop = 0;
    }
    function photoPf(i, dir, anim) {
      var x = people[i];
      var old = Array.prototype.slice.call(pfPh.querySelectorAll("img"));
      if (!x.foto) { old.forEach(function (o) { o.remove(); }); return; }
      var im = el("img"); im.src = x.foto; im.alt = "";
      pfPh.appendChild(im);
      if (!anim || !im.animate) { old.forEach(function (o) { o.remove(); }); return; }
      im.animate([
        { clipPath: dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", transform: "scale(1.18)" },
        { clipPath: "inset(0 0 0 0)", transform: "scale(1)" }
      ], { duration: 800, easing: "cubic-bezier(.75,0,.2,1)" }).onfinish = function () { old.forEach(function (o) { o.remove(); }); };
      old.forEach(function (o) { o.animate([{ transform: "scale(1)" }, { transform: "translateX(" + (dir * -12) + "%) scale(1.05)" }], { duration: 800, easing: "cubic-bezier(.75,0,.2,1)", fill: "forwards" }); });
    }
    function rectOf(b) { return (b.querySelector(".mc-ph, .kc-ph") || b).getBoundingClientRect(); }
    function radiusTo(r) {
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      return { x: x, y: y, R: Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40 };
    }
    function flip(from, to, reverse, dur) {
      var sx = from.width / to.width, sy = from.height / to.height, tf;
      if (Math.abs(sx / sy - 1) < 0.04) {
        tf = "translate(" + (from.left - to.left) + "px," + (from.top - to.top) + "px) scale(" + sx + "," + sy + ")";
      } else {
        /* інші пропорції (панель координатора): масштаб однаковий по обох осях, фото не розтягується */
        var k = Math.min(sx, sy);
        tf = "translate(" + (from.left + from.width / 2 - to.left - to.width * k / 2) + "px," + (from.top + from.height / 2 - to.top - to.height * k / 2) + "px) scale(" + k + ")";
      }
      var a = { transform: tf, borderRadius: "14px 50px 14px 14px" }, z = { transform: "none", borderRadius: "999px 999px 18px 18px" };
      return pfPh.animate(reverse ? [z, a] : [a, z], { duration: dur, easing: "cubic-bezier(.7,0,.2,1)", fill: "both" });
    }
    function openPf(i) {
      if (busy || !people[i]) return;
      curP = i;
      fillPf(i);
      photoPf(i, 0, false);
      pf.classList.remove("show", "leave", "reset");
      if (pf.showModal) pf.showModal(); else pf.setAttribute("open", "");
      root.classList.add("lock");
      if (calm() || !pf.animate) { pf.classList.add("show"); return; }
      busy = true;
      var from = rectOf(cardsBtn[i]), c = radiusTo(from);
      pfBg.animate([
        { clipPath: "circle(0px at " + c.x + "px " + c.y + "px)" },
        { clipPath: "circle(" + c.R + "px at " + c.x + "px " + c.y + "px)" }
      ], { duration: 800, easing: "cubic-bezier(.65,0,.25,1)" });
      var to = pfPh.getBoundingClientRect();
      flip(from, to, false, 1000).onfinish = function (e) { e.target.cancel(); };
      cardsBtn[i].style.visibility = "hidden";
      setTimeout(function () { pf.classList.add("show"); }, 140);
      setTimeout(function () { busy = false; cardsBtn[i].style.visibility = ""; }, 1000);
    }
    function closePf() {
      if (busy || !pf.open) return;
      var b = cardsBtn[curP];
      var done = function () {
        pf.getAnimations ? pf.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); }) : 0;
        if (pf.close) pf.close(); else pf.removeAttribute("open");
        pf.classList.remove("show", "leave", "reset");
        root.classList.remove("lock");
        b.style.visibility = "";
        busy = false;
        try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); }
      };
      if (calm() || !pf.animate) { done(); return; }
      busy = true;
      pf.classList.remove("show");
      var to = rectOf(b), c = radiusTo(to);
      var vis = to.bottom > 0 && to.top < innerHeight;
      if (vis) flip(to, pfPh.getBoundingClientRect(), true, 750);
      else pfPh.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(.8)" }], { duration: 400, fill: "forwards" });
      pfBg.animate([
        { clipPath: "circle(" + c.R + "px at " + c.x + "px " + c.y + "px)" },
        { clipPath: "circle(0px at " + c.x + "px " + c.y + "px)" }
      ], { duration: 700, delay: 120, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" });
      setTimeout(function () { if (vis) b.style.visibility = "hidden"; }, 0);
      setTimeout(done, 830);
    }
    function goPf(i, dir) {
      var n = people.length;
      i = (i + n) % n;
      if (busy || i === curP) return;
      dir = dir || (i > curP ? 1 : -1);
      if (calm() || !pf.animate) { curP = i; fillPf(i); photoPf(i, dir, false); return; }
      busy = true;
      pf.style.setProperty("--dir", dir);
      pf.classList.remove("show");
      pf.classList.add("leave");
      photoPf(i, dir, true);
      setTimeout(function () {
        curP = i;
        pf.classList.add("reset");
        pf.classList.remove("leave");
        fillPf(i);
        void pf.offsetWidth;
        pf.classList.remove("reset");
        pf.classList.add("show");
        busy = false;
      }, 320);
    }
    document.getElementById("pf-x").addEventListener("click", closePf);
    document.getElementById("pf-prev").addEventListener("click", function () { goPf(curP - 1, -1); });
    document.getElementById("pf-next").addEventListener("click", function () { goPf(curP + 1, 1); });
    pf.addEventListener("cancel", function (e) { e.preventDefault(); closePf(); });
    pf.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); goPf(curP + 1, 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goPf(curP - 1, -1); }
      else if (e.key === "Escape") { e.preventDefault(); closePf(); }
    });
    var sx = 0, sy = 0, st = false;
    pfIn.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse") return; sx = e.clientX; sy = e.clientY; st = true; });
    pfIn.addEventListener("pointerup", function (e) {
      if (!st) return; st = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) goPf(curP + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
    pfIn.addEventListener("pointercancel", function () { st = false; });

  /* ----- Контакти ----- */
  var ct = document.getElementById("contacts");
  ct.textContent = "";
  var colors = ["c1", "c2", "c3", ""], ci = 0;
  var tile = function (cls, label, value, href, ext, note, go) {
    var a = el(href ? "a" : "div", "ctile " + cls);
    if (href) { a.href = href; if (ext) { a.target = "_blank"; a.rel = "noopener"; } }
    a.appendChild(el("small", "", label));
    a.appendChild(el("b", "", value));
    if (note) a.appendChild(el("span", "", note));
    if (go) a.appendChild(el("span", "go", go));
    var w = el("div", cls === "fb" ? "wide" : "");
    w.setAttribute("data-r", "deal"); w.style.setProperty("--d", (ct.children.length % 3) * 0.1 + "s");
    w.appendChild(a); ct.appendChild(w);
  };
  var small = function (label, value, href, ext, note) { tile(colors[ci++ % colors.length], label, value, href, ext, note); };
  if (isLink(D.facebook)) tile("fb", "Facebook", "Наша сторінка у Facebook", D.facebook.trim(), true, "Анонси, фото з подій і найшвидша відповідь на ваше повідомлення.", "Відкрити сторінку");
    var ICO = {
      ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r=".7" fill="currentColor"/></svg>',
      tg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.4 3.6 3 10.7c-.8.3-.8 1.100 0 1.400l4.500 1.500 10.200-6.400c.3-.2.600.200.300.400l-8 7.300-.3 4.100c0 .600.700.900 1.100.500l2.300-2.200 4.600 3.400c.6.4 1.400.1 1.600-.6l3.300-15.100c.2-.9-.6-1.700-1.200-1.400z"/></svg>'
    };
    var social = function (cls, label, value, href, note, go) {
      tile(cls, label, value, href, true, note, go);
      var a = ct.lastChild.firstChild, ic = el("i", "ico");
      ic.setAttribute("aria-hidden", "true"); ic.innerHTML = ICO[cls];
      a.insertBefore(ic, a.firstChild);
    };
    if (isLink(D.instagram)) social("ig", "Instagram", "@povirusebe.space2026", D.instagram.trim(), "Фото, відео та сторіз із життя простору.", "Відкрити Instagram");
    if (isLink(D.telegram)) social("tg", "Telegram", "Наш канал у Telegram", D.telegram.trim(), "Анонси подій і новини простору.", "Приєднатися");
  if (D.email) {
    var mw = el("div", ""); mw.setAttribute("data-r", "deal"); mw.style.setProperty("--d", (ct.children.length % 3) * 0.1 + "s");
    var mt = el("div", "ctile " + colors[ci++ % colors.length]);
    mt.appendChild(el("small", "", "Пошта"));
    var ma = el("a", "mail-a"); ma.href = "mailto:" + D.email; ma.style.color = "inherit"; ma.style.textDecoration = "none";
    var mb = el("b", "mail"); var at = D.email.indexOf("@");
    if (at > 0) { mb.appendChild(document.createTextNode(D.email.slice(0, at + 1))); mb.appendChild(document.createElement("wbr")); mb.appendChild(document.createTextNode(D.email.slice(at + 1))); }
    else mb.textContent = D.email;
    ma.appendChild(mb); mt.appendChild(ma);
    var row = el("div", "row"); row.appendChild(el("span", "", "Для листів і пропозицій."));
    if (navigator.clipboard) {
      var cp = el("button", "copy", "Скопіювати"); cp.type = "button";
      cp.addEventListener("click", function () { navigator.clipboard.writeText(D.email).then(function () { cp.textContent = "Скопійовано ✓"; setTimeout(function () { cp.textContent = "Скопіювати"; }, 1800); }); });
      row.appendChild(cp);
    }
    mt.appendChild(row); mw.appendChild(mt); ct.appendChild(mw);
  }
  if (D.telefon) small("Телефон", D.telefon, "tel:" + D.telefon.replace(/[^\d+]/g, ""), false, "");
  if (D.adresa) small("Адреса", D.adresa, "", false, "");
  if (D.hodyny) small("Коли відкрито", D.hodyny, "", false, "");
  small("Відгуки", "Залишити відгук на сайті", "#vidhuky", false, "Порада чи побажання дійде до команди простору.");
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ----- Документи ----- */
  var docs = document.getElementById("docs");
  (D.dokumenty || []).filter(function (d) { return d && d.nazva && isLink(d.posylannia); }).forEach(function (d, i) {
    var wrap = el("div"); wrap.setAttribute("data-r", "deal"); wrap.style.setProperty("--d", (i % 4) * 0.1 + "s");
    var doc = el("article", "doc");
    if (d.dzherelo) doc.appendChild(el("small", "", d.dzherelo));
    doc.appendChild(el("h4", "", d.nazva));
    if (d.opys) doc.appendChild(el("p", "", d.opys));
    doc.appendChild(extLink(d.posylannia, "Відкрити документ"));
    wrap.appendChild(doc); docs.appendChild(wrap);
  });
  document.querySelectorAll(".tile").forEach(function (t) {
    t.addEventListener("pointerenter", function (e) {
      var r = t.getBoundingClientRect();
      t.style.setProperty("--mx", (e.clientX - r.left) + "px");
      t.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ----- Форма відгуків ----- */
  var form = document.getElementById("fb-form");
  var send = document.getElementById("fb-send");
  var status = document.getElementById("fb-status");
  var mail = (D.email || "").trim();
  // Відгуки приймає наш власний сервер (kapsula.gs, аркуш «Відгуки»). Адмін читає їх в адмінці → «Відгуки».
  var FB_API = String((D.kapsula || {}).adresa || "").trim();
  var mailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail), tableOk = false;
  function deliver() { return Promise.resolve({ success: false, message: "Сервер ще не підключено." }); }
  function confetti() {
    if (calm() || !send.animate) return;
    var r = send.getBoundingClientRect(), colors = ["#2B3FD6", "#FFC93C", "#FF5C8A", "#8FE0C6", "#FFFFFF"];
    for (var i = 0; i < 36; i++) {
      var b = el("span", "bit");
      b.style.left = r.left + r.width / 2 + "px"; b.style.top = r.top + "px";
      b.style.background = colors[i % colors.length];
      document.body.appendChild(b);
      var a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 190;
      b.animate([
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: "translate(" + Math.cos(a) * d + "px," + (Math.sin(a) * d - 120) + "px) rotate(" + (Math.random() * 720 - 360) + "deg)", opacity: 1, offset: .7 },
        { transform: "translate(" + Math.cos(a) * d * 1.1 + "px," + (Math.sin(a) * d + 160) + "px) rotate(720deg)", opacity: 0 }
      ], { duration: 1300 + Math.random() * 600, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = (function (n) { return function () { n.remove(); }; })(b);
    }
  }
  var fbBig = document.getElementById("fb-big"), fbDone = document.getElementById("fb-done"), FACE = { 1: "😕", 2: "😐", 3: "🙂", 4: "😄", 5: "🤩" };
  function fbFace() { var f = FACE[form.nastrii.value] || "💬"; if (fbBig.textContent === f) return; fbBig.textContent = f; fbBig.classList.remove("hop"); void fbBig.offsetWidth; if (!calm()) fbBig.classList.add("hop"); }
  // незавершений відгук не зникне, якщо закрити сторінку
  try { var fbCh = localStorage.getItem("vidhuk-chernetka"); if (fbCh) form.tekst.value = fbCh; } catch (e) {}
  form.addEventListener("input", function () { try { localStorage.setItem("vidhuk-chernetka", form.tekst.value); } catch (e) {} });
  form.addEventListener("change", fbFace);
  document.getElementById("fb-more").addEventListener("click", function () { fbDone.hidden = true; form.hidden = false; status.textContent = ""; form.tekst.focus(); });
  function fbPost(body, sproba) {
    return fetch(FB_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) }).then(function (r) { return r.json(); })
      .catch(function (e) { if (sproba) throw e; return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return fbPost(body, 1); }); });
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form._honey.value) return;
    var text = form.tekst.value.trim();
    if (text.length < 5) { status.textContent = "Напишіть, будь ласка, хоча б кілька слів."; form.tekst.focus(); return; }
    send.disabled = true; status.textContent = "Надсилаємо…";
    var tk = window.AKAUNT && AKAUNT.token ? AKAUNT.token() : "";
    fbPost({ a: "vidhuk", typ: form.typ.value, nastrii: +form.nastrii.value || 0, tekst: text, imia: form.imia.value.trim(), kontakt: form.kontakt.value.trim(), mozhna: form.mozhna.checked, token: tk || undefined, _honey: form._honey.value }).then(function (j) {
      if (!j || !j.ok) { var er = new Error("fail"); er.info = (j && j.message) || ""; throw er; }
      status.textContent = "Надіслано"; confetti();
      if (window.PASHALKY) PASHALKY.znaishov("holos-molodi");
      form.reset(); fbFace(); try { localStorage.removeItem("vidhuk-chernetka"); } catch (x) {}
      form.hidden = true; fbDone.hidden = false; fbDone.focus({ preventScroll: true });
      var t = fbDone.getBoundingClientRect(); if (t.top < 80) fbDone.parentNode.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
    }).catch(function (er) {
      status.textContent = (er && er.info ? er.info + ". " : "Немає зв'язку. Ваш текст збережено, спробуйте ще раз за хвилину. ");
      var a = el("a", "", "Або напишіть листа"); a.href = "mailto:" + mail + "?subject=" + encodeURIComponent("Відгук із сайту") + "&body=" + encodeURIComponent(text); status.appendChild(a);
    }).then(function () { send.disabled = false; });
  });
  // Схвалені відгуки, які автори дозволили показати
  if (FB_API) fetch(FB_API + "?a=vidhuky&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.ok || !j.vidhuky.length) return;
    var w = document.getElementById("fb-list"), ul = w.querySelector("ul");
    j.vidhuky.forEach(function (x) { var li = el("li"); if (FACE[x.nastrii]) li.appendChild(el("i", "", FACE[x.nastrii])); li.appendChild(el("p", "", x.tekst)); li.appendChild(el("b", "", x.imia || "Без підпису")); li.appendChild(document.createTextNode(" ")); li.appendChild(el("small", "", new Date(x.koly).toLocaleDateString("uk-UA", { day: "numeric", month: "long" }))); ul.appendChild(li); });
    w.hidden = false;
  }).catch(function () {});

  /* ----- Спокійний режим: без кольорів і без руху ----- */
  var calmBtn = document.getElementById("calm");
  function setCalm(on) {
    root.classList.toggle("calm", on);
    calmBtn.setAttribute("aria-pressed", on ? "true" : "false");
    try { localStorage.setItem("calm", on ? "1" : "0"); } catch (e) {}
    if (on) { finish(true); hero.style.setProperty("--sy", 0); hero.style.setProperty("--px", 0); hero.style.setProperty("--py", 0); }
    else onScroll();
    syncXmas();
  }
  calmBtn.setAttribute("aria-pressed", root.classList.contains("calm") ? "true" : "false");
  calmBtn.addEventListener("click", function () { setCalm(!root.classList.contains("calm")); });

  /* ----- Різдво: сніг, замети, привітання ----- */
  var xBtn = document.getElementById("xmas");
  var snow = document.getElementById("snow");
  var sctx = snow.getContext("2d");
  var xToast = document.getElementById("xmas-toast");
  var SW = 0, SH = 0, DPR = 1, flakes = [], drift = new Float32Array(0), COL = 6, driftMax = 34, target = 0;
  var sRaf = 0, sLast = 0, wind = 0, windTo = 0, windAt = 0, snowing = false, stopT = 0;
  var mouse = { x: -9999, y: -9999 };
  function sprite(kind) {
    var c = document.createElement("canvas"), s = 64, g = c.getContext("2d");
    c.width = c.height = s;
    g.translate(s / 2, s / 2);
    if (kind === 3) {
      var rg = g.createRadialGradient(0, 0, 0, 0, 0, 26);
      rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(.55, "rgba(255,255,255,.95)"); rg.addColorStop(.75, "rgba(150,165,230,.55)"); rg.addColorStop(1, "rgba(150,165,230,0)");
      g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 26, 0, 6.29); g.fill();
      return c;
    }
    var L = 25, b1 = .36 + kind * .1, b2 = .66 + kind * .05, bl = 6 + kind * 2.2;
    var arms = function (w) {
      for (var k = 0; k < 6; k++) {
        g.save(); g.rotate(k * Math.PI / 3); g.lineWidth = w;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L);
        [b1, b2].forEach(function (p, j) { var y = -L * p, len = j ? bl * .7 : bl; g.moveTo(0, y); g.lineTo(-len * .8, y - len * .8); g.moveTo(0, y); g.lineTo(len * .8, y - len * .8); });
        g.stroke(); g.restore();
      }
    };
    g.lineCap = "round"; g.lineJoin = "round";
    g.strokeStyle = "rgba(70,90,190,.35)"; arms(5.2);
    g.strokeStyle = "#fff"; arms(2.6);
    g.fillStyle = "#fff"; g.beginPath();
    for (var k = 0; k < 6; k++) { var an = k * Math.PI / 3; g.lineTo(Math.sin(an) * 5, -Math.cos(an) * 5); }
    g.closePath(); g.fill();
    return c;
  }
  var sprites = [sprite(0), sprite(1), sprite(2)], dotSp = sprite(3);
  function newFlake(f, top, x, y) {
    f = f || {};
    var z = Math.random(); z = .08 + z * z * .92;
    f.z = z;
    f.c = z > .7 && Math.random() < .6;
    f.r = f.c ? 7 + z * 12 : 1.3 + z * 3.4;
    f.x = x != null ? x : Math.random() * SW;
    f.y = y != null ? y : (top ? -30 - Math.random() * 80 : Math.random() * SH);
    f.vy = 22 + z * 62;
    f.sw = 10 + Math.random() * 28;
    f.ph = Math.random() * 6.28;
    f.fr = .5 + Math.random() * .9;
    f.rot = Math.random() * 6.28;
    f.vr = (Math.random() - .5) * 1.4;
    f.sp = sprites[(Math.random() * 3) | 0];
    f.a = .45 + z * .55;
    f.bx = 0; f.by = 0; f.extra = false;
    return f;
  }
  function sizeSnow() {
    var w = innerWidth, h = innerHeight;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    snow.width = Math.round(w * DPR); snow.height = Math.round(h * DPR);
    if (w !== SW) { drift = new Float32Array(Math.ceil(w / COL) + 2); }
    SW = w; SH = h;
    driftMax = Math.max(18, Math.min(38, h * .05));
    target = Math.round(Math.max(70, Math.min(300, w * h / 6000)));
    while (flakes.length < target) flakes.push(newFlake(null, false));
    if (flakes.length > target) flakes.length = target;
  }
  function deposit(ci, amt) {
    var w = [.2, .55, 1, .55, .2];
    for (var k = -2; k <= 2; k++) {
      var j = ci + k;
      if (j < 0 || j >= drift.length) continue;
      drift[j] = Math.min(driftMax * (.82 + .18 * Math.sin(j * .37)), drift[j] + amt * w[k + 2]);
    }
  }
  function drawDrift() {
    var n = drift.length, top = 0;
    for (var i = 1; i < n - 1; i++) { drift[i] = drift[i] * .92 + (drift[i - 1] + drift[i + 1]) * .04; if (drift[i] > top) top = drift[i]; }
    if (top < .5) return;
    sctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    sctx.globalAlpha = 1;
    sctx.beginPath();
    sctx.moveTo(0, SH);
    sctx.lineTo(0, SH - drift[0]);
    for (var j = 1; j < n; j++) {
      var x0 = (j - 1) * COL, x1 = j * COL;
      sctx.quadraticCurveTo(x0, SH - drift[j - 1], (x0 + x1) / 2, SH - (drift[j - 1] + drift[j]) / 2);
    }
    sctx.lineTo(SW, SH);
    sctx.closePath();
    var gr = sctx.createLinearGradient(0, SH - driftMax, 0, SH);
    gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(1, "#D6DEFB");
    sctx.fillStyle = gr;
    sctx.shadowColor = "rgba(27,37,89,.3)"; sctx.shadowBlur = 14; sctx.shadowOffsetY = -3;
    sctx.fill();
    sctx.shadowColor = "transparent"; sctx.shadowBlur = 0; sctx.shadowOffsetY = 0;
    sctx.strokeStyle = "rgba(43,63,214,.16)"; sctx.lineWidth = 1.5;
    sctx.stroke();
  }
  function frame(t) {
    sRaf = requestAnimationFrame(frame);
    var dt = Math.min(.05, (t - (sLast || t)) / 1000); sLast = t;
    if (t > windAt) { windTo = (Math.random() - .5) * 60; windAt = t + 4000 + Math.random() * 6000; }
    wind += (windTo - wind) * dt * .45;
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, snow.width, snow.height);
    for (var i = flakes.length - 1; i >= 0; i--) {
      var f = flakes[i];
      f.ph += f.fr * dt;
      var mx = f.x - mouse.x, my = f.y - mouse.y, d2 = mx * mx + my * my;
      if (d2 < 16900) {
        var d = Math.sqrt(d2) || 1, k = (1 - d / 130) * 520 * dt * (.4 + f.z);
        f.bx += mx / d * k; f.by += my / d * k * .7;
      }
      var damp = Math.max(0, 1 - dt * 2.4);
      f.bx *= damp; f.by *= damp;
      f.x += (wind * (.35 + f.z) + Math.cos(f.ph) * f.sw * f.fr * .6 + f.bx) * dt;
      f.y += (f.vy + f.by) * dt;
      f.rot += f.vr * dt;
      if (f.x < -40) f.x += SW + 80; else if (f.x > SW + 40) f.x -= SW + 80;
      if (f.y > SH - driftMax - 4 && f.z > .3 && f.by < 30) {
        var ci = Math.floor(f.x / COL);
        if (ci >= 0 && ci < drift.length && f.y >= SH - drift[ci] - f.r * .3) {
          deposit(ci, f.c ? 14 : 5 + f.z * 6);
          if (f.extra || flakes.length > target) { flakes.splice(i, 1); continue; }
          newFlake(f, true); continue;
        }
      }
      if (f.y > SH + 30) {
        if (f.extra || flakes.length > target) { flakes.splice(i, 1); continue; }
        newFlake(f, true); continue;
      }
      var sp = f.c ? f.sp : dotSp, sc = (f.c ? f.r : f.r * 1.25) / 32;
      var cs = Math.cos(f.rot) * sc * DPR, sn = Math.sin(f.rot) * sc * DPR;
      sctx.globalAlpha = f.a;
      sctx.setTransform(cs, sn, -sn, cs, f.x * DPR, f.y * DPR);
      sctx.drawImage(sp, -32, -32);
    }
    drawDrift();
  }
  function startSnow() {
    clearTimeout(stopT);
    if (snowing) return;
    snowing = true;
    sizeSnow();
    flakes.forEach(function (f) { newFlake(f, false); f.y = -Math.random() * SH * .9 + (Math.random() < .35 ? SH * .9 : 0); });
    snow.classList.add("on");
    sLast = 0;
    cancelAnimationFrame(sRaf);
    sRaf = requestAnimationFrame(frame);
  }
  function stopSnow() {
    if (!snowing) return;
    snowing = false;
    snow.classList.remove("on");
    stopT = setTimeout(function () {
      cancelAnimationFrame(sRaf);
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, snow.width, snow.height);
      drift.fill(0);
    }, 1300);
  }
  window.addEventListener("resize", function () { if (snowing) sizeSnow(); });
  window.addEventListener("pointermove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; });
  window.addEventListener("pointerdown", function (e) {
    if (!snowing || (pf && pf.open)) return;
    for (var k = 0; k < 16; k++) {
      var f = newFlake(null, false, e.clientX, e.clientY), an = Math.random() * 6.28, sp = 140 + Math.random() * 260;
      f.bx = Math.cos(an) * sp; f.by = Math.sin(an) * sp - 160; f.extra = true;
      flakes.push(f);
    }
  });
  var toastT = 0;
  function xmasToast() {
    clearTimeout(toastT);
    xToast.classList.add("on");
    toastT = setTimeout(function () { xToast.classList.remove("on"); }, 3600);
  }
  function wantXmas() {
    if (root.classList.contains("calm")) return false;
    return window.TEMA.zaraz() === "rizdvo" && !rm.matches; // тему вибирають у налаштуваннях (nalashtuvannia.js)
  }
  function syncXmas() {
    var on = wantXmas();
    root.classList.toggle("xmas", on);
    xBtn.setAttribute("aria-pressed", on ? "true" : "false");
    if (on) startSnow(); else stopSnow();
    return on;
  }
  [xBtn, calmBtn].forEach(function (b) { b.insertAdjacentHTML("beforeend", CAP); });
  document.querySelectorAll(".card-wrap").forEach(function (w) { w.insertAdjacentHTML("beforeend", CAP); });
  window.addEventListener("tema", syncXmas);
  window.addEventListener("tema-vybir", function (e) { if (e.detail === "rizdvo" && !calm()) xmasToast(); });
  if (syncXmas()) {
    var greeted = false;
    try { greeted = sessionStorage.getItem("xmas-hi") === "1"; sessionStorage.setItem("xmas-hi", "1"); } catch (e) {}
    if (!greeted) (function wait() { if (intro.classList.contains("gone")) setTimeout(xmasToast, 900); else setTimeout(wait, 300); })();
  }

  /* ----- Курсор і «магнітні» кнопки ----- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var cur = document.getElementById("cursor");
    var cx = 0, cy = 0, tx = 0, ty = 0, moving = false;
    var loop = function () {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      cur.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3) requestAnimationFrame(loop); else moving = false;
    };
    window.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      cur.classList.add("on");
      cur.classList.toggle("big", !!(e.target.closest && e.target.closest("a, button, .card, .tile, .doc, .ph, .init, .mc, .join-card, .chips label")));
      if (!moving && !calm()) { moving = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener("pointerleave", function () { cur.classList.remove("on"); });
    document.querySelectorAll(".btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        if (calm()) return;
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left) / r.width - 0.5) * 14 + "px," + ((e.clientY - r.top) / r.height - 0.5) * 10 + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* ----- Капсула часу ----- */
  (function () {
    var sec = document.getElementById("kapsula");
    if (!sec) return;
    var K = D.kapsula || {};
    var NS = "http://www.w3.org/2000/svg";
    var $ = function (id) { return document.getElementById(id); };
    var COLORS = { "Мрія": "#FFC93C", "План": "#8FE0C6", "Лист собі": "#FFB3C8", "Для простору": "#DAF767" };
    var TYPES = ["Мрія", "План", "Лист собі", "Для простору"];
    var NOTE_COLORS = ["#FFFFFF", "#FFC93C", "#8FE0C6", "#FF8870", "#DAF767", "#FFB3C8"];
    var ICONS = {
      "Мрія": "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z",
      "План": "M5 21V4M5 4h11l-2 4 2 4H5",
      "Лист собі": "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
      "Для простору": "M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5",
      "?": "M9.2 9a3 3 0 1 1 4.3 2.7c-.9.5-1.5 1.2-1.5 2.3M12 17.5v.01"
    };

    // Дата з dani.js у київському часі
    function when(s) {
      s = String(s || "").trim();
      if (!s) return NaN;
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += "T00:00";
      if (/T\d{2}:\d{2}$/.test(s)) s += ":00";
      if (!/(Z|[+-]\d{2}:?\d{2})$/i.test(s)) {
        var mo = +s.slice(5, 7);
        s += (mo >= 4 && mo <= 10) ? "+03:00" : "+02:00";
      }
      return new Date(s).getTime();
    }
    var seal = when(K.zakryttia);
    var open = when(K.vidkryttia);
    if (isNaN(seal)) seal = Date.now() + 864e5 * 14;
    if (isNaN(open)) { var od = new Date(seal); od.setFullYear(od.getFullYear() + 1); open = od.getTime(); }
    function fmt(t) { return new Date(t).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Kyiv" }); }
    function fmtShort(t) { return new Date(t).toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Kyiv" }); }
    function fmtDay(t) { return new Date(t).toLocaleDateString("uk-UA", { day: "numeric", month: "long", timeZone: "Europe/Kyiv" }); }
    function pl(n, a, b, c) {
      var m10 = n % 10, m100 = n % 100;
      return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c);
    }

    // ?kapsula=zbir|zakryto|vidkryto: подивитися стан наперед; ?demo: показ із вигаданими листами
    var params = new URLSearchParams(location.search);
    var preview = (params.get("kapsula") || "").toLowerCase();
    if (!/^(zbir|zakryto|vidkryto)$/.test(preview)) preview = "";
    function realStage(now) { return now < seal ? "zbir" : (now < open ? "zakryto" : "vidkryto"); }
    function stageAt(now) { return preview || realStage(now); }

    // Сервер капсули (Google Таблиця). Без нього листи йдуть поштою, а лічильник ведеться в dani.js
    var API = String(K.adresa || "").trim();
    var apiOk = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(API);
    var demo = !apiOk && (params.has("demo") || !!preview);
    var srv = null;

    // Листи цього відвідувача (лише в його браузері)
    var KEY = "kapsula-lysty";
    function mine() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
    function saveMine(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }

    var lysty = Array.isArray(K.lysty) ? K.lysty.filter(function (l) { return l && String(l.tekst || "").trim(); }) : [];
    var base = Math.max(+K.lystiv || 0, lysty.length);
    function total() {
      if (srv) return srv.lysty.length;
      return base + mine().filter(function (l) { return !l.id && (l.base || 0) >= base; }).length;
    }

    /* Записки всередині капсули */
    var SLOTS = [[160, 470, -12], [235, 474, 10], [198, 440, 4], [148, 420, 16], [252, 424, -18], [200, 392, -6],
                 [152, 365, 8], [248, 368, 14], [200, 340, -14], [158, 305, -4], [242, 310, 9], [200, 285, 3]];
    var notesG = $("k-notes");
    function svgEl(tag, attrs) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }
    function note(i, color) {
      var s = SLOTS[i];
      var g = svgEl("g", { "class": "k-note", transform: "translate(" + s[0] + " " + s[1] + ") rotate(" + s[2] + ")" });
      var inner = svgEl("g", {});
      inner.style.setProperty("--t", (4 + (i % 4) * .7) + "s");
      inner.style.setProperty("--dl", (-i * .6) + "s");
      inner.appendChild(svgEl("rect", { x: -22, y: -15, width: 44, height: 30, rx: 4, fill: color }));
      inner.appendChild(svgEl("path", { d: "M-22-15L0 3 22-15", fill: "none", stroke: "#1B2559", "stroke-opacity": ".25", "stroke-width": 2, "stroke-linejoin": "round" }));
      g.appendChild(inner);
      return g;
    }
    function drawNotes(n, fresh) {
      n = Math.min(n, SLOTS.length);
      while (notesG.childNodes.length > n) notesG.removeChild(notesG.lastChild);
      for (var i = notesG.childNodes.length; i < n; i++) {
        var g = note(i, NOTE_COLORS[i % NOTE_COLORS.length]);
        if (fresh && !calm()) g.classList.add("new");
        notesG.appendChild(g);
      }
    }
    (function () {
      var fly = $("k-fly");
      for (var i = 0; i < 6; i++) {
        var outer = svgEl("g", { transform: "translate(" + (170 + (i % 3) * 30) + " 250)" });
        var g = svgEl("g", {});
        g.style.setProperty("--dl", (i * .9) + "s");
        g.style.setProperty("--dx", ((i % 2 ? 1 : -1) * (40 + i * 22)) + "px");
        g.style.setProperty("--r", ((i % 2 ? 1 : -1) * (20 + i * 9)) + "deg");
        g.appendChild(svgEl("rect", { x: -18, y: -12, width: 36, height: 24, rx: 3, fill: NOTE_COLORS[i % NOTE_COLORS.length] }));
        g.appendChild(svgEl("path", { d: "M-18-12L0 2 18-12", fill: "none", stroke: "#1B2559", "stroke-opacity": ".25", "stroke-width": 2 }));
        outer.appendChild(g); fly.appendChild(outer);
      }
    })();

    var shownCount = -1;
    function setCount() {
      var n = total();
      var b = $("k-num");
      b.textContent = n;
      b.style.display = n ? "" : "none";
      var t = pl(n, "лист", "листи", "листів") + " у капсулі";
      if (!n) t = stage === "zbir" ? "Капсула чекає на перший лист" : "Мрії та плани всередині";
      if (stage === "vidkryto") t = n ? pl(n, "лист пролежав", "листи пролежали", "листів пролежали") + " у капсулі рік" : "Капсула пролетіла рік";
      $("k-num-t").textContent = t;
      if (shownCount >= 0 && n > shownCount && !calm()) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
      var grew = shownCount >= 0 && n > shownCount;
      shownCount = n;
      return grew;
    }
    function gulp() {
      if (calm()) return;
      sec.classList.remove("gulp"); void sec.offsetWidth; sec.classList.add("gulp");
      setTimeout(function () { sec.classList.remove("gulp"); }, 950);
    }

    /* Стан і тексти */
    var stage = "";
    var form = $("k-form");
    function writeLead() {
      var lead = $("k-lead"), n = total();
      lead.innerHTML = "";
      if (stage === "zbir") {
        lead.append("Напишіть, про що мрієте і що плануєте зробити за рік: для себе, для простору, для громади. ");
        lead.appendChild(el("b", "", fmt(seal)));
        lead.append(" ми запечатаємо капсулу, а через рік відкриємо її разом і перевіримо, що збулося.");
      } else if (stage === "zakryto") {
        lead.append(n ? "Усередині " + n + " " + pl(n, "лист", "листи", "листів") + " з мріями й планами. Ніхто не прочитає їх до " : "Наші мрії й плани надійно зачинено. Ніхто не прочитає їх до ");
        lead.appendChild(el("b", "", fmt(open)));
        lead.append(": того дня ми відкриємо капсулу разом і побачимо, що вже збулося.");
      } else {
        lead.append("Рік минув. Ось що ми написали ");
        lead.appendChild(el("b", "", fmt(seal)));
        lead.append(". Читайте, згадуйте і перевіряйте, що вдалося втілити.");
      }
    }
    function applyStage(st, animate) {
      stage = st;
      sec.setAttribute("data-stan", st);
      var n = total();
      setCount();
      drawNotes(st === "vidkryto" ? Math.min(n, 4) : n, false);
      $("k-from").textContent = fmtShort(seal);
      $("k-to").textContent = fmtShort(open);
      $("k-to2").textContent = fmt(open);
      $("k-f-open").textContent = fmt(open);
      $("k-stamp-y").textContent = new Date(open).getFullYear();
      $("k-stan").textContent = st === "zbir" ? "Капсула відкрита для листів" : st === "zakryto" ? "Капсулу запечатано" : "Капсулу відкрито";
      $("k-label").textContent = st === "zbir" ? "До запечатування капсули" : "До відкриття капсули";
      writeLead();
      form.hidden = st !== "zbir";
      var closed = $("k-closed");
      closed.hidden = st !== "zakryto";
      closed.textContent = "Капсулу запечатано, нові листи вже не приймаються. Наступну капсулу закладемо разом: стежте за анонсами простору.";
      renderField();
      renderOpen(st === "vidkryto");
      heroText();
      tick();
      if (animate) gulp();
    }

    /* Відлік */
    var timer = $("k-timer");
    var units = { d: timer.querySelector('[data-u="d"]'), h: timer.querySelector('[data-u="h"]'), m: timer.querySelector('[data-u="m"]'), s: timer.querySelector('[data-u="s"]') };
    var prev = {};
    function setUnit(u, str) {
      var b = units[u], old = prev[u] || "";
      if (old === str) return;
      var anim = old && !calm();
      b.innerHTML = "";
      for (var i = 0; i < str.length; i++) {
        var c = el("i", "", str[i]);
        if (anim && (old.length !== str.length || old[i] !== str[i])) c.className = "flip";
        b.appendChild(c);
      }
      prev[u] = str;
    }
    function pad(n) { return n < 10 ? "0" + n : String(n); }
    function tick() {
      var now = Date.now();
      if (!preview && realStage(now) !== stage) { applyStage(realStage(now), true); return; }
      var target = stage === "zbir" ? seal : open;
      var left = Math.max(0, target - now);
      if (preview === "zakryto" && now < seal) left = open - seal;
      if (preview === "zbir" && now >= seal) left = 0;
      var s = Math.floor(left / 1000);
      var d = Math.floor(s / 86400);
      setUnit("d", pad(d)); setUnit("h", pad(Math.floor(s / 3600) % 24)); setUnit("m", pad(Math.floor(s / 60) % 60)); setUnit("s", pad(s % 60));
      $("k-dw").textContent = pl(d, "день", "дні", "днів");
      var p = stage === "zbir" ? 0 : stage === "vidkryto" ? 1 : Math.min(1, Math.max(0, (now - seal) / (open - seal)));
      if (preview === "zakryto" && now < seal) p = 0;
      $("k-line").style.setProperty("--p", p.toFixed(4));
      $("k-pct").textContent = stage === "zbir" ? "Подорож у майбутнє почнеться, щойно капсулу запечатають"
        : stage === "vidkryto" ? "Капсула пролетіла весь рік" : "Капсула пролетіла " + Math.floor(p * 100) + "% шляху";
    }

    /* Таємні кружечки: кожен схвалений лист і кожен лист на перевірці */
    var fieldReady = false;
    function icon(name) {
      var s = svgEl("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" });
      s.appendChild(svgEl("path", { d: ICONS[name] || ICONS["Мрія"], fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }));
      return s;
    }
    function orbTip(l, wait) {
      return wait ? "Новий лист · чекає на перевірку" : (l.typ || "Лист") + " · у капсулі з " + fmtDay(l.koly);
    }
    function renderField() {
      var box = $("k-field");
      box.hidden = !srv || stage === "vidkryto";
      if (box.hidden) return;
      var ul = $("k-orbs");
      var mineIds = {};
      mine().forEach(function (l) { if (l.id) mineIds[l.id] = 1; });
      var have = {};
      ul.querySelectorAll(".kaps-orb").forEach(function (li) { have[li.dataset.id] = li; });
      var items = srv.lysty.map(function (l) { return [l, false]; }).concat(srv.ochikuiut.map(function (l) { return [l, true]; }));
      var seen = {};
      items.forEach(function (it, i) {
        var l = it[0], wait = it[1], id = String(l.id);
        seen[id] = 1;
        var li = have[id];
        if (!li) {
          li = el("li", "kaps-orb");
          li.dataset.id = id;
          li.tabIndex = 0;
          li.style.setProperty("--dl", (-(i * 1.37) % 6).toFixed(2) + "s");
          li.appendChild(el("span", "kaps-orb-in"));
          if (fieldReady && !calm()) li.classList.add("new");
          ul.appendChild(li);
        }
        var key = (wait ? "?" : l.typ) + "|" + (mineIds[id] ? 1 : 0);
        if (li._k !== key) {
          var was = li._k;
          li._k = key;
          li.classList.toggle("wait", wait);
          li.classList.toggle("mine", !!mineIds[id]);
          li.style.setProperty("--c", wait ? "rgba(255,255,255,.5)" : (COLORS[l.typ] || "#FFC93C"));
          var inner = li.firstChild;
          inner.innerHTML = "";
          inner.appendChild(icon(wait ? "?" : l.typ));
          if (was && was.charAt(0) === "?" && !wait && !calm()) { li.classList.remove("approved"); void li.offsetWidth; li.classList.add("approved"); }
        }
        var tip = orbTip(l, wait) + (mineIds[id] ? " · ваш лист" : "");
        li.setAttribute("data-tip", tip);
        li.setAttribute("aria-label", tip);
        li.style.order = wait ? 100000 + i : i;
      });
      Object.keys(have).forEach(function (id) {
        if (seen[id]) return;
        var li = have[id];
        if (calm() || !li.animate) { li.remove(); return; }
        li.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(0)", opacity: 0 }], { duration: 500, easing: "ease-in" }).onfinish = function () { li.remove(); };
      });
      var ok = srv.lysty.length, w = srv.ochikuiut.length;
      ul.classList.toggle("many", ok + w > 40 && ok + w <= 110);
      ul.classList.toggle("lots", ok + w > 110);
      $("k-f-ok").textContent = ok + " " + pl(ok, "лист", "листи", "листів") + " у капсулі";
      $("k-f-wait").textContent = w + " на перевірці";
      $("k-f-wait").hidden = !w;
      $("k-f-empty").hidden = !!(ok || w);
      fieldReady = true;
    }

    /* Відкриті листи */
    var DEMO = [
      { typ: "Мрія", tekst: "Щоб у просторі з'явився свій кінозал, і ми дивилися фільми всією командою.", vid: "Приклад", zbulosia: "так" },
      { typ: "План", tekst: "Провести турнір з настільних ігор для всієї громади.", vid: "Приклад", zbulosia: "частково" },
      { typ: "Лист собі", tekst: "Привіт, я з минулого року! Сподіваюся, ти не злякався і виступив на сцені.", vid: "Приклад", zbulosia: "" }
    ];
    var filter = "";
    function openList() {
      if (Date.now() < open) return [];
      if (srv) return srv.lysty.filter(function (l) { return l.tekst; });
      return lysty;
    }
    function renderOpen(on) {
      var box = $("k-open");
      box.hidden = !on;
      if (!on) return;
      var list = openList();
      var isDemo = !list.length && preview === "vidkryto";
      if (isDemo) list = DEMO;
      $("k-demo").hidden = !isDemo;
      var ul = $("k-letters");
      ul.innerHTML = "";
      var shown = list.filter(function (l) { return !filter || l.typ === filter; });
      shown.forEach(function (l, i) {
        var li = el("li", "kaps-letter");
        li.style.setProperty("--dl", Math.min(i, 12) * .08 + "s");
        li.style.setProperty("--c", COLORS[l.typ] || "#FFC93C");
        li.appendChild(el("small", "", l.typ || "Лист"));
        var z = String(l.zbulosia || "").toLowerCase();
        if (z === "так") li.appendChild(el("span", "kaps-seal yes", "Збулося"));
        else if (z === "частково") li.appendChild(el("span", "kaps-seal part", "Частково"));
        else if (z === "ні") li.appendChild(el("span", "kaps-seal no", "Ще ні"));
        li.appendChild(el("p", "", l.tekst));
        if (l.vid) li.appendChild(el("cite", "", "— " + l.vid));
        ul.appendChild(li);
      });
      if (!shown.length) ul.appendChild(el("li", "kaps-empty", list.length ? "У цій категорії листів немає." : "Команда простору ось-ось викладе листи з капсули. Загляньте трохи згодом!"));
      var done = list.filter(function (l) { return String(l.zbulosia || "").toLowerCase() === "так"; }).length;
      var part = list.filter(function (l) { return String(l.zbulosia || "").toLowerCase() === "частково"; }).length;
      $("k-done").textContent = done + " з " + list.length;
      $("k-done-t").textContent = list.length ? "мрій і планів уже збулося" + (part ? ", ще " + part + " частково" : "") : "листи ось-ось з'являться";
      $("k-stats").style.setProperty("--p", list.length ? ((done + part * .5) / list.length).toFixed(3) : 0);
    }
    $("k-filter").addEventListener("change", function (e) { filter = e.target.value; renderOpen(true); });

    /* Дані з сервера (або показові) */
    function demoData() {
      var now = Date.now(), L = [];
      for (var i = 0; i < 17; i++) L.push({ id: "d" + i, typ: TYPES[(i * 7 + 3) % 4], koly: now - (17 - i) * 36e5 * 9 });
      return { ok: true, lysty: L, ochikuiut: [{ id: "w1", typ: "Мрія", koly: now - 6e5 }, { id: "w2", typ: "План", koly: now - 3e5 }, { id: "w3", typ: "Для простору", koly: now - 1e5 }] };
    }
    function demoTick() {
      if (!srv) { srv = demoData(); return; }
      var r = Math.random();
      if (r < .45 && srv.ochikuiut.length) {
        var x = srv.ochikuiut.shift();
        if (Math.random() < .85) srv.lysty.push({ id: x.id, typ: x.typ, koly: Date.now() });
      } else if (r < .8) {
        srv.ochikuiut.push({ id: "w" + Date.now(), typ: TYPES[Math.floor(Math.random() * 4)], koly: Date.now() });
      }
    }
    function heroText() {
      var t = $("hero-kaps-t"); if (!t) return;
      var n = total();
      if (stage === "zbir") t.textContent = n ? "Капсула часу: уже " + n + " " + pl(n, "лист", "листи", "листів") + ". Напишіть і свій" : "Нове: капсула часу. Напишіть лист у майбутнє";
      else if (stage === "zakryto") { var d = Math.max(1, Math.ceil((open - Date.now()) / 864e5)); t.textContent = "Капсулу часу запечатано: відкриємо через " + d + " " + pl(d, "день", "дні", "днів"); }
      else t.textContent = "Капсулу часу відкрито! Читайте, що ми написали рік тому";
    }
    function onData() {
      heroText();
      var grew = setCount();
      drawNotes(stage === "vidkryto" ? Math.min(total(), 4) : total(), grew);
      if (grew) gulp();
      writeLead();
      renderField();
      if (stage === "vidkryto") renderOpen(true);
    }
    var loading = false;
    function load() {
      if (demo) { demoTick(); onData(); return; }
      if (!apiOk || loading) return;
      loading = true;
      fetch(API + "?a=stan&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.ok && Array.isArray(j.lysty)) { srv = { lysty: j.lysty, ochikuiut: j.ochikuiut || [] }; onData(); }
      }).catch(function () {}).then(function () { loading = false; });
    }
    var near = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { near = en[0].isIntersecting; if (near) load(); }, { rootMargin: "300px 0px" }).observe(sec);
    }
    setInterval(function () { if (near && !document.hidden) load(); }, demo ? 6000 : 15000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden && near) load(); });

    /* Лист летить у капсулу */
    var svg = $("k-svg");
    function flyIn(color, from, done) {
      if (calm() || !document.body.animate) { done(); return; }
      var go = function () {
        var r = svg.getBoundingClientRect();
        var tx = r.left + r.width / 2, ty = r.top + r.height * (250 / 600);
        var f = from.getBoundingClientRect();
        var sx = f.left + f.width / 2, sy = f.top + f.height / 2;
        if (sy > innerHeight || sy < 0) { sx = innerWidth / 2; sy = innerHeight + 40; }
        var env = el("span", "kaps-flyer");
        env.style.setProperty("--c", color);
        env.style.left = sx + "px"; env.style.top = sy + "px";
        document.body.appendChild(env);
        var dx = tx - sx, dy = ty - sy;
        env.animate([
          { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
          { transform: "translate(" + dx * .45 + "px," + (dy * .55 - 140) + "px) scale(1.25) rotate(-14deg)", opacity: 1, offset: .55 },
          { transform: "translate(" + dx + "px," + dy + "px) scale(.3) rotate(10deg)", opacity: .7 }
        ], { duration: 1200, easing: "cubic-bezier(.5,0,.35,1)" }).onfinish = function () { env.remove(); done(); };
      };
      var r = svg.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) { svg.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(go, 800); }
      else go();
    }
    function burst() {
      if (calm() || !document.body.animate) return;
      var r = svg.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height * (250 / 600);
      var colors = ["#DAF767", "#FF8870", "#FFC93C", "#8FE0C6", "#FFFFFF"];
      for (var i = 0; i < 40; i++) {
        var b = el("span", "bit");
        b.style.left = cx + "px"; b.style.top = cy + "px";
        b.style.background = colors[i % colors.length];
        document.body.appendChild(b);
        var a = -Math.PI / 2 + (Math.random() - .5) * 2.4, d = 120 + Math.random() * 220;
        b.animate([
          { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
          { transform: "translate(" + Math.cos(a) * d + "px," + Math.sin(a) * d + "px) rotate(" + (Math.random() * 720 - 360) + "deg)", opacity: 1, offset: .65 },
          { transform: "translate(" + Math.cos(a) * d * 1.15 + "px," + (Math.sin(a) * d + 200) + "px) rotate(720deg)", opacity: 0 }
        ], { duration: 1500 + Math.random() * 700, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = (function (n) { return function () { n.remove(); }; })(b);
      }
    }

    /* Надсилання листа */
    var kSend = $("k-send"), kStatus = $("k-status");
    if (!apiOk && !demo && !mailOk && !tableOk) { kSend.disabled = true; kStatus.textContent = "Капсула запрацює, щойно ми додамо електронну адресу простору."; }
    $("k-note").textContent = apiOk || demo
      ? "Кожен лист спершу читає адмін простору. Схвалений лист з'явиться в капсулі кружечком, а його текст покажемо на сайті лише в день відкриття (крім позначених «лише для мене»)."
      : "Лист отримує лише команда простору. У день відкриття листи покажемо на сайті, крім тих, що позначені «лише для мене».";
    function sendToServer(p) {
      if (demo) {
        return new Promise(function (res) { setTimeout(function () {
          var id = "m" + Date.now();
          if (!srv) srv = demoData();
          srv.ochikuiut.push({ id: id, typ: p.typ, koly: Date.now() });
          res({ ok: true, id: id });
        }, 500); });
      }
      if (window.AKAUNT && window.AKAUNT.token()) p.token = window.AKAUNT.token();
      return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(p) })
        .then(function (r) { return r.json(); });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (stage !== "zbir" || form._honey.value) return;
      if (preview === "zbir" && Date.now() >= seal) { kStatus.textContent = "Це лише попередній перегляд: капсулу вже запечатано."; return; }
      var text = form.tekst.value.trim();
      if (text.length < 5) { kStatus.textContent = "Напишіть хоча б кілька слів своєму майбутньому."; form.tekst.focus(); return; }
      var typ = form.typ.value, imia = form.imia.value.trim(), kontakt = form.kontakt.value.trim(), taiemno = form.taiemno.checked;
      var p = $("k-paper");
      var ok = function (id) {
        var list = mine();
        list.push({ typ: typ, tekst: text, koly: Date.now(), base: base, id: id || "" });
        saveMine(list);
        form.reset();
        p.classList.remove("sent"); void p.offsetWidth; p.classList.add("sent");
        flyIn(COLORS[typ] || "#fff", kSend, function () {
          if (apiOk || demo) {
            gulp(); onData(); load();
            kStatus.textContent = "Лист надіслано! Щойно адмін його перевірить, він засвітиться кружечком у капсулі.";
          } else {
            var grew = setCount(); drawNotes(total(), grew); gulp();
            kStatus.textContent = "Ваш лист у капсулі! Прочитаємо його " + fmt(open);
          }
        });
      };
      var fail = function (info) {
        kStatus.textContent = "Не вдалося надіслати. " + (info ? info + " " : "");
        if (mailOk) {
          var a = el("a", "", "Надішліть лист поштою");
          a.href = "mailto:" + mail + "?subject=" + encodeURIComponent("Капсула часу: " + typ) + "&body=" + encodeURIComponent(text);
          kStatus.appendChild(a);
        }
      };
      kSend.disabled = true; kStatus.textContent = "Кладемо лист у капсулу…";
      if (apiOk || demo) {
        sendToServer({ a: "lyst", typ: typ, tekst: text, imia: imia, kontakt: kontakt, publichno: !taiemno, _honey: form._honey.value })
          .then(function (j) { if (j && j.ok) ok(j.id); else fail(j && j.message); })
          .catch(function () { fail("Перевірте інтернет і спробуйте ще раз."); })
          .then(function () { kSend.disabled = false; });
        return;
      }
      if (!mailOk && !tableOk) { kSend.disabled = false; return; }
      var data = {
        _subject: "Капсула часу: " + typ, _template: "table", _captcha: "false",
        "Що": typ, "Лист": text,
        "Підпис": imia || "не вказано",
        "Куди надіслати через рік": kontakt || "не вказано",
        "Показати на сайті": taiemno ? "ні, лише для автора" : "так"
      };
      deliver("kapsula", data, [["Що", typ], ["Лист", text], ["Підпис", imia], ["Куди надіслати через рік", kontakt], ["Показати на сайті", taiemno ? "ні" : "так"]]).then(function (j) {
        if (!(j && (j.success === true || j.success === "true"))) { var er = new Error("fail"); er.info = (j && j.message) || ""; throw er; }
        ok("");
      }).catch(function (er) {
        var info = (er && er.info) || "";
        if (/activ/i.test(info)) { kStatus.textContent = "Форму ще не підтверджено. На пошту простору надійшов лист від FormSubmit: відкрийте його, натисніть «Activate Form» і надішліть лист ще раз."; return; }
        fail(info ? "Відповідь сервісу: " + info : "");
      }).then(function () { kSend.disabled = false; });
    });

    /* Нахил капсули за курсором */
    var stageBox = sec.querySelector(".kaps-stage");
    stageBox.addEventListener("pointermove", function (e) {
      if (calm() || e.pointerType !== "mouse") return;
      var r = stageBox.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      svg.style.transform = "perspective(900px) rotateY(" + x * 14 + "deg) rotateX(" + -y * 10 + "deg)";
    });
    stageBox.addEventListener("pointerleave", function () { svg.style.transform = ""; });

    if (demo) srv = demoData();
    applyStage(stageAt(Date.now()), false);
    load();
    setInterval(tick, 1000);

    // Святковий феєрверк, коли вперше бачимо відкриту капсулу
    if (stage === "vidkryto" && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { io.disconnect(); setTimeout(burst, 600); }
      }, { threshold: .5 });
      io.observe(svg);
    }
  })();

  /* ----- Поява блоків, зміна кольору фону, активний пункт меню ----- */
  if ("IntersectionObserver" in window) {
    var show = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); show.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    document.querySelectorAll("[data-r]").forEach(function (x) { show.observe(x); });

    var links = document.querySelectorAll(".nav a");
    var theme = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        document.body.setAttribute("data-theme", e.target.getAttribute("data-theme"));
        links.forEach(function (l) { l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-50% 0px -50% 0px" });
    document.querySelectorAll("#page [data-theme]").forEach(function (s) { theme.observe(s); });
  } else {
    document.querySelectorAll("[data-r]").forEach(function (x) { x.classList.add("in"); });
  }

  /* ----- Прокручування: лінія прогресу, паралакс, кроки ----- */
  var hero = document.getElementById("top");
  var steps = document.getElementById("steps");
  var stepEls = steps.querySelectorAll(".step");
  var photos = document.querySelectorAll(".ph");
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var total = document.documentElement.scrollHeight - vh;
    root.style.setProperty("--scroll", total > 0 ? Math.min(1, y / total) : 0);
    if (y < vh * 1.2) hero.style.setProperty("--sy", calm() ? 0 : (y / 10).toFixed(2));
    var r = steps.getBoundingClientRect();
    var p = Math.max(0, Math.min(1, (vh * 0.8 - r.top) / Math.max(r.height, vh * 0.45)));
    steps.style.setProperty("--p", p.toFixed(3));
    stepEls.forEach(function (s, i) { s.classList.toggle("on", p > i / 3 + 0.04); });
    if (!calm()) photos.forEach(function (f) {
      var b = f.getBoundingClientRect();
      f.style.setProperty("--par", ((b.top + b.height / 2 - vh / 2) * -0.06).toFixed(1));
    });
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
  if (true) {
    hero.addEventListener("pointermove", function (e) {
      if (calm()) return;
      hero.style.setProperty("--px", (e.clientX / window.innerWidth - 0.5).toFixed(3));
      hero.style.setProperty("--py", (e.clientY / window.innerHeight - 0.5).toFixed(3));
    });
  }
})();
