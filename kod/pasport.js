(function () {

  var el = S.el, AK = window.AKAUNT, A = window.DOSYAGNENNIA;
  var box = document.getElementById("ps");
  var TIER = { bronza: ["#E9A46A", "#8A4E24"], sriblo: ["#E6EBF5", "#8F9BB3"], zoloto: ["#FFD84D", "#C9900E"], platyna: ["#9FF3E6", "#4A9FD9"], legenda: ["#DAF767", "#FF8870"] };
  var TYPY = { iskra: "Іскра", dusha: "Душа компанії", tvorets: "Творець", mozok: "Мозок операції", opora: "Опора", doslidnyk: "Дослідник",
    kapitan: "Капітан", holos: "Голос простору", myrotvorets: "Миротворець", tekhnomah: "Техномаг", enerhiia: "Енерджайзер", mriinyk: "Мрійник" };
  var LOGO = document.querySelector(".brand svg").outerHTML;
  var GOLD = LOGO.replace(/<rect[^>]*>/, "").replace(/fill="#[0-9A-Fa-f]{6}"/g, 'fill="#FFC93C"').replace("<svg", '<svg class="lg"');
  var NA_STORINCI = 12; // скільки штампів на одній сторінці паспорта
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mob = window.matchMedia("(max-width: 820px)");
  var q = new URLSearchParams(location.search).get("u");
  function dt(t) { return t ? new Date(t).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" }) : "—"; }
  function head(title, sub) { var h = el("div", "ps-head"); h.innerHTML = "<h1 data-split>" + title + "</h1>"; if (sub) h.appendChild(el("p", "", sub)); return h; }
  function nomer(u) { return "ПС-" + String(u.id || "").slice(0, 6).toUpperCase(); }
  function link(u) { return location.origin + location.pathname + "?u=" + encodeURIComponent(u.id); }
  function qr(text) { var c = window.qrcode(0, "M"); c.addData(text); c.make(); return c; }
  function qrSvg(text) {
    var c = qr(text), n = c.getModuleCount(), d = "";
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (c.isDark(y, x)) d += "M" + x + " " + y + "h1v1h-1z";
    return '<svg viewBox="0 0 ' + n + " " + n + '" shape-rendering="crispEdges" role="img" aria-label="QR-код паспорта"><path fill="#1B2559" d="' + d + '"/></svg>';
  }
  // гільйош: тонка сітка-розетка, як на справжніх документах
  function rosPath(R, k, m) { var d = "", N = 2600; for (var i = 0; i <= N; i++) { var a = i / N * Math.PI * 2 * m, r = R * (.62 + .38 * Math.cos(a * k / m)); d += (i ? "L" : "M") + (r * Math.cos(a)).toFixed(1) + " " + (r * Math.sin(a)).toFixed(1); } return d + "Z"; }
  var ROS = [rosPath(100, 61, 9), rosPath(100, 47, 8)];
  function ros(css, i, c) { return '<svg class="ros" viewBox="-102 -102 204 204" aria-hidden="true" style="' + css + '"><path d="' + ROS[i] + '" fill="none" stroke="' + c + '" stroke-width=".3"/></svg>'; }
  function empty() {
    box.innerHTML = "";
    var e = el("div", "ps-empty");
    e.innerHTML = '<div class="cover">' + LOGO + "<span>Паспорт<br>учасника</span></div>";
    e.appendChild(el("h2", "", "Отримайте свій паспорт"));
    e.appendChild(el("p", "", "Паспорт учасника простору: ваше фото або аватар, звання, рівень і штампи за кожне здобуте досягнення. Увійдіть або зареєструйтеся (можна через Google), і паспорт з'явиться тут."));
    var b = el("button", "btn sun", "Увійти або зареєструватися"); b.type = "button"; b.addEventListener("click", function () { AK.open(); });
    e.appendChild(b); box.appendChild(e);
  }

  /* ----- Сторінки паспорта ----- */
  function typOf(own) { if (!own) return ""; try { var t = localStorage.getItem("prostir-khto"); return TYPY[t] ? t : ""; } catch (e) { return ""; } }
  function pgId(u, own, st) {
    var p = el("div", "pg"), o = AK.osoba(u);
    p.innerHTML = ros("width:34rem;right:-15rem;top:-9rem", 0, "rgba(43,63,214,.2)") + ros("width:24rem;left:-11rem;bottom:-6rem", 1, "rgba(255,92,138,.24)");
    p.insertAdjacentHTML("beforeend", '<div class="pg-top"><span>Паспорт учасника<br>простору «Повір у себе»</span>' + LOGO + "</div>");
    var id = el("div", "ps-id"), ph = el("div", "ps-photo");
    if (o && o.foto) { var im = el("img"); im.src = o.foto; im.alt = "Фото: " + u.imia; ph.appendChild(im); } else ph.appendChild(AK.avatar(u));
    ph.appendChild(el("span", "ps-holo")); id.appendChild(ph);
    var fs = el("div");
    function f(lbl, val, cls) { var d = el("div", "f" + (cls ? " " + cls : "")); d.appendChild(el("small", "", lbl)); d.appendChild(el("b", "", val)); fs.appendChild(d); }
    f("Ім'я в просторі", u.imia, "big");
    if (o) f(o.rol ? "Команда простору" : "Роль", o.rol || "Команда простору", "rol");
    f("Номер паспорта", nomer(u));
    f("Учасник з", dt(u.stvoreno));
    var rk = el("div", "f"); rk.appendChild(el("small", "", "Звання")); rk.appendChild(el("span", "ps-rank", "★ " + st.zvannia)); fs.appendChild(rk);
    id.appendChild(fs); p.appendChild(id);
    var lv = el("div", "ps-lv");
    lv.innerHTML = '<div class="row"><span>Рівень ' + st.riven + "</span><span>" + st.baly + " " + S.pl(st.baly, "бал", "бали", "балів") + '</span></div><div class="ps-bar"><i style="width:' + Math.round(st.p * 100) + '%"></i></div>';
    lv.appendChild(el("small", "", st.do ? "До звання «" + AK.zvannia(st.riven + 1) + "» ще " + (st.do - st.baly) + " " + S.pl(st.do - st.baly, "бал", "бали", "балів") : st.pochesnyi ? "Почесний рівень простору" : "Найвище звання простору!"));
    p.appendChild(lv);
    var typ = typOf(own);
    if (own) {
      var tl = el("a", "ps-type"); tl.href = "khto-ty.html";
      if (typ) tl.innerHTML = '<img src="img/khto-ty/' + typ + '.jpg" alt=""><span>Тип у просторі<b>' + TYPY[typ] + "</b></span>";
      else tl.innerHTML = '<span style="font-size:1.8rem">❓</span><span>Тип у просторі<b>Пройти тест «Хто ти?»</b></span>';
      p.appendChild(tl);
    }
    if (o && o.foto) { var g = el("img", "ps-gh"); g.src = o.foto; g.alt = ""; p.appendChild(g); }
    var nm = (u.imia || "").toUpperCase().replace(/[^A-ZА-ЯІЇЄҐ0-9]/g, "<");
    function line(s) { return (s + "<".repeat(44)).slice(0, 44); }
    p.appendChild(el("div", "mrz", line("P<UKRPOVIR<U<SEBE<<" + nm) + "\n" + line("ПС" + String(u.id || "").toUpperCase().slice(0, 9) + "<<" + new Date(u.stvoreno || Date.now()).toISOString().slice(2, 10).replace(/-/g, "") + "<<ПОВІРУСЕБЕ")));
    return p;
  }
  function pgStamps(list, k, st, n) {
    var p = el("div", "pg");
    p.innerHTML = ros("width:32rem;left:50%;top:50%;translate:-50% -50%", k % 2, ["rgba(43,63,214,.16)", "rgba(255,136,112,.28)", "rgba(60,180,140,.25)", "rgba(255,92,138,.2)"][k % 4]);
    var h = el("div", "st-h"); h.appendChild(el("h2", "", k ? "Штампи" : "Штампи досягнень")); h.appendChild(el("span", "", st.got + " з " + st.vsogo)); p.appendChild(h);
    var g = el("div", "stamps"), info = el("div", "st-i");
    info.setAttribute("aria-live", "polite");
    info.textContent = "Натисніть на штамп, щоб дізнатися, за що його дають.";
    list.forEach(function (x, i) {
      var a = x.a, c = TIER[a.ryven] || TIER.bronza, hid = a.sekret && !x.s.got, name = hid ? "Секретне" : a.nazva;
      var b = el("button", "sp " + (x.s.got ? "on" : "off")); b.type = "button"; b.setAttribute("aria-pressed", "false");
      var s = el("span", "stamp " + (x.s.got ? "on" : "off"));
      s.style.setProperty("--rot", (((i * 37 + k * 11) % 23) - 11) + "deg"); s.style.setProperty("--d", (i * 60) + "ms");
      s.style.setProperty("--a", c[0]); s.style.setProperty("--b", c[1]);
      if (x.s.got) { var im = el("img"); im.src = a.ikonka; im.alt = ""; s.appendChild(im); } else s.textContent = "?";
      b.appendChild(s); b.appendChild(el("span", "", name));
      b.addEventListener("click", function () {
        g.querySelectorAll(".sp").forEach(function (z) { z.setAttribute("aria-pressed", String(z === b)); });
        info.innerHTML = "";
        info.appendChild(el("b", "", name + (x.s.got ? " ✓" : "")));
        var baly = (A.ryvni[a.ryven] || {}).baly || 0;
        info.appendChild(document.createTextNode((hid ? (a.pidkazka || "Знайдіть його самі, підказок не буде.") : a.opys) + " " + (!x.s.got && x.s.tsil > 1 ? "Зараз " + x.s.v + " з " + x.s.tsil + ". " : "") + "+" + baly + " " + S.pl(baly, "бал", "бали", "балів")));
      });
      g.appendChild(b);
    });
    p.appendChild(g); p.appendChild(info);
    foot(p, n);
    return p;
  }
  function foot(p, n) { var f = el("div", "pg-n"); f.appendChild(el("span", "", "Повір у себе")); f.appendChild(el("span", "", String(n))); p.appendChild(f); }
  function pgEnd(u, own, n) {
    var p = el("div", "pg end"); p.innerHTML = ros("width:40rem;left:50%;top:50%;translate:-50% -50%", 0, "rgba(255,255,255,.16)");
    p.appendChild(el("h2", "", own ? "Покажіть свій паспорт друзям" : "Паспорт: " + u.imia));
    var w = el("div", "qr"); w.innerHTML = qrSvg(link(u)); p.appendChild(w);
    p.appendChild(el("p", "", "Наведіть камеру телефона на код, і відкриється цей паспорт."));
    foot(p, n); return p;
  }
  function pgCover() { var p = el("div", "pg cover"); p.innerHTML = ros("width:44rem;left:50%;top:50%;translate:-50% -50%", 1, "rgba(255,201,60,.3)") + GOLD + "<b>Паспорт<br>учасника</b><span>Молодіжний простір<br>«Повір у себе»</span>"; return p; }
  function pages(u, own, st) {
    var got = st.spysok.filter(function (x) { return x.s.got; }), rest = st.spysok.filter(function (x) { return !x.s.got; });
    var all = got.concat(rest), out = [pgId(u, own, st)];
    for (var i = 0; i < all.length; i += NA_STORINCI) out.push(pgStamps(all.slice(i, i + NA_STORINCI), i / NA_STORINCI, st, out.length + 1));
    if (out.length % 2 === 0) { var b = el("div", "pg blank"); b.innerHTML = ros("width:32rem;left:50%;top:50%;translate:-50% -50%", 1, "rgba(43,63,214,.4)"); b.appendChild(el("p", "", "Ця сторінка чекає на нові штампи")); out.push(b); }
    out.push(pgEnd(u, own, out.length + 1));
    return out;
  }

  /* ----- Гортання ----- */
  var cur = 0, opened = false, sig = "";
  function book(pgs, own) {
    var wrap = el("div"), stage = el("div", "stage"), sp = el("div", "spread"), L = el("div", "slot left"), R = el("div", "slot right");
    sp.appendChild(L); sp.appendChild(R); stage.appendChild(sp); wrap.appendChild(stage);
    var nav = el("div", "nav"), prev = el("button"), next = el("button"), lab = el("span");
    prev.type = next.type = "button"; prev.setAttribute("aria-label", "Попередня сторінка"); next.setAttribute("aria-label", "Наступна сторінка");
    prev.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>';
    next.innerHTML = prev.innerHTML.replace("m15 5-7 7 7 7", "m9 5 7 7-7 7");
    lab.setAttribute("aria-live", "polite");
    nav.appendChild(prev); nav.appendChild(lab); nav.appendChild(next); wrap.appendChild(nav);
    var busy = false;
    function step() { return mob.matches ? 1 : 2; }
    function put(slot, p) { if (p) slot.replaceChildren(p); else slot.replaceChildren(); }
    function show() {
      cur = Math.max(0, Math.min(pgs.length - 1, cur)); if (!mob.matches) cur -= cur % 2;
      put(R, null); put(L, pgs[cur]); if (!mob.matches) put(R, pgs[cur + 1]);
      label();
    }
    function label() {
      if (own && opened && cur + step() >= pgs.length && window.PASHALKY) PASHALKY.znaishov("hortach");
      lab.textContent = mob.matches ? "Сторінка " + (cur + 1) + " з " + pgs.length : "Сторінки " + (cur + 1) + "–" + (cur + 2) + " з " + pgs.length;
      prev.disabled = cur <= 0; next.disabled = cur + step() >= pgs.length;
    }
    function face(cls, side, p) { var f = el("div", "face " + cls + " " + side); var c = p.cloneNode(true); c.classList.remove("fresh"); f.appendChild(c); return f; }
    function leaf(fw, front, back, done) {
      var lf = el("div", "leaf " + (fw ? "fw" : "bk")); lf.setAttribute("aria-hidden", "true"); lf.inert = true;
      lf.appendChild(face("a", mob.matches ? "left" : fw ? "right" : "left", front)); if (back) lf.appendChild(face("b", fw ? "left" : "right", back));
      stage.appendChild(lf);
      var kf = mob.matches ? (fw ? ["rotateY(0deg)", "rotateY(-100deg)"] : ["rotateY(-100deg)", "rotateY(0deg)"]) : ["rotateY(0deg)", "rotateY(" + (fw ? -180 : 180) + "deg)"];
      var an = lf.animate([{ transform: kf[0] }, { transform: kf[1] }], { duration: mob.matches ? 520 : 900, easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards" });
      busy = true;
      an.onfinish = function () { busy = false; done(); lf.remove(); };
    }
    function go(dir) {
      var n = cur + dir * step(); if (busy || n < 0 || n >= pgs.length) return;
      if (calm || !stage.animate) { cur = n; show(); return; }
      var o = cur; cur = n;
      if (mob.matches) {
        if (dir > 0) { var fr = pgs[o]; leaf(true, fr, null, function () {}); put(L, pgs[n]); }
        else leaf(false, pgs[n], null, function () { put(L, pgs[n]); });
      } else if (dir > 0) { leaf(true, pgs[o + 1], pgs[n], function () { put(L, pgs[n]); }); put(R, pgs[n + 1]); }
      else { leaf(false, pgs[o], pgs[n + 1], function () { put(R, pgs[n + 1]); }); put(L, pgs[n]); }
      label();
    }
    prev.addEventListener("click", function () { go(-1); }); next.addEventListener("click", function () { go(1); });
    var x0 = null, y0 = 0;
    stage.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1); });
    function key(e) {
      if (!wrap.isConnected) { document.removeEventListener("keydown", key); return; }
      if (e.target.closest && e.target.closest("input,textarea,select,[role=dialog]") || document.querySelector("[role=dialog]")) return;
      if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1);
    }
    document.addEventListener("keydown", key);
    if (mob.addEventListener) mob.addEventListener("change", function () { if (wrap.isConnected) show(); });
    show();
    if (!opened && !calm && stage.animate) {
      // перше відкриття: обкладинка розгортається
      var cov = pgCover();
      pgs[1].classList.add("fresh"); setTimeout(function () { pgs[1].classList.remove("fresh"); }, 2600);
      if (mob.matches) leaf(true, cov, null, function () {});
      else { put(L, null); leaf(true, cov, pgs[0], function () { put(L, pgs[0]); }); }
      stage.querySelector(".leaf").getAnimations().forEach(function (a) { a.effect.updateTiming({ delay: 650, duration: 1150, fill: "both" }); });
    }
    opened = true;
    return wrap;
  }

  /* ----- Паспорт картинкою ----- */
  function load(src) { return new Promise(function (r) { var i = new Image(); i.onload = function () { r(i); }; i.onerror = function () { r(null); }; i.src = src; }); }
  function kartynka(u) {
    var st = AK.stanOsoby(u), o = AK.osoba(u), W = 1080, H = 1350;
    var got = st.spysok.filter(function (x) { return x.s.got; }), first = got.slice(0, got.length > 5 ? 4 : 5);
    var fonts = document.fonts ? Promise.all(["900 60px Unbounded", "700 30px Unbounded", "500 28px 'Golos Text'", "700 28px 'Golos Text'"].map(function (f) { return document.fonts.load(f, "Аaї1"); })).catch(function () {}) : Promise.resolve();
    return Promise.all([fonts, load("data:image/svg+xml;charset=utf-8," + encodeURIComponent(LOGO.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"'))), o && o.foto ? load(o.foto) : null].concat(first.map(function (x) { return load(x.a.ikonka); }))).then(function (r) {
      var c = el("canvas"); c.width = W; c.height = H; var g = c.getContext("2d");
      function rr(x, y, w, h, q) { g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + w, y, x + w, y + h, q); g.arcTo(x + w, y + h, x, y + h, q); g.arcTo(x, y + h, x, y, q); g.arcTo(x, y, x + w, y, q); g.closePath(); }
      function t(s, x, y, f, col, max) { g.font = f; g.fillStyle = col; if (max) { var z = +f.match(/(\d+)px/)[1]; while (g.measureText(s).width > max && z > 16) { z--; g.font = f.replace(/\d+px/, z + "px"); } } g.fillText(s, x, y); }
      var D7 = "700 ", UB = "px Unbounded, 'Arial Black', sans-serif", GT = "px 'Golos Text', Arial, sans-serif", INK = "#1B2559";
      function glow(x, y, q, col) { var gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(13,20,70,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
      g.fillStyle = "#0D1446"; g.fillRect(0, 0, W, H); glow(980, 60, 760, "rgba(43,63,214,.9)"); glow(60, 1330, 620, "rgba(255,92,138,.5)");
      if (r[1]) g.drawImage(r[1], 60, 54, 96, 96);
      t("Повір у себе", 180, 100, D7 + 36 + UB, "#fff"); t("молодіжний простір", 180, 138, "500 " + 27 + GT, "rgba(255,255,255,.75)");
      g.save(); g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 60; g.shadowOffsetY = 26; g.fillStyle = "#FBF8EE"; rr(60, 190, 960, 1070, 40); g.fill(); g.restore();
      g.save(); rr(60, 190, 960, 1070, 40); g.clip(); g.lineWidth = .35;
      [[0, 900, 330, 4.2, "rgba(43,63,214,.16)"], [1, 130, 1130, 3.2, "rgba(255,92,138,.2)"]].forEach(function (z) { g.save(); g.translate(z[1], z[2]); g.scale(z[3], z[3]); g.strokeStyle = z[4]; g.stroke(new Path2D(ROS[z[0]])); g.restore(); });
      g.restore();
      t("Паспорт учасника простору", 110, 262, D7 + 30 + UB, "#2B3FD6");
      var px = 110, py = 304, pw = 344, ph = 430;
      g.fillStyle = "#fff"; rr(px - 8, py - 8, pw + 16, ph + 16, 28); g.fill(); g.strokeStyle = "rgba(27,37,89,.18)"; g.lineWidth = 2; g.stroke();
      g.save(); rr(px, py, pw, ph, 22); g.clip();
      if (r[2]) { var k = Math.max(pw / r[2].width, ph / r[2].height), iw = r[2].width * k, ih = r[2].height * k; g.drawImage(r[2], px + (pw - iw) / 2, py + (ph - ih) / 2, iw, ih); }
      else {
        var cs = AK.avatar(u).style.getPropertyValue("--g").match(/#[0-9A-Fa-f]{6}/g), gr = g.createLinearGradient(px, py, px + pw, py + ph); gr.addColorStop(0, cs[0]); gr.addColorStop(1, cs[1]); g.fillStyle = gr; g.fillRect(px, py, pw, ph);
        g.textAlign = "center"; g.textBaseline = "middle"; var tx = AK.avatar(u).textContent; t(tx, px + pw / 2, py + ph / 2, u.avatar && u.avatar.e ? "180px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif" : "900 120" + UB, INK); g.textAlign = "left"; g.textBaseline = "alphabetic";
      }
      g.restore();
      var x = 500, y = 336, gray = "rgba(27,37,89,.62)";
      t("Ім'я в просторі", x, y, "500 25" + GT, gray); t(u.imia, x, y + 58, "900 54" + UB, INK, 480); y += 112;
      if (o) { t(o.rol ? "Команда простору" : "Роль", x, y, "500 25" + GT, gray); var rl = o.rol || "Команда простору", fz = 30; g.font = D7 + fz + UB; while (g.measureText(rl).width > 430 && fz > 16) { fz--; g.font = D7 + fz + UB; } g.fillStyle = "#2B3FD6"; rr(x, y + 16, g.measureText(rl).width + 44, 58, 14); g.fill(); t(rl, x + 22, y + 45 + fz * .36, D7 + fz + UB, "#fff"); y += 120; }
      t("Номер паспорта", x, y, "500 25" + GT, gray); t(nomer(u), x, y + 38, D7 + 30 + UB, INK); y += 86;
      t("Учасник з", x, y, "500 25" + GT, gray); t(dt(u.stvoreno), x, y + 38, D7 + 28 + UB, INK, 480);
      // рівень
      g.fillStyle = "#E7EAFA"; rr(110, 782, 860, 136, 26); g.fill();
      t("★ " + st.zvannia + ", рівень " + st.riven, 142, 834, D7 + 30 + UB, INK, 560);
      g.textAlign = "right"; t(st.baly + " " + S.pl(st.baly, "бал", "бали", "балів"), 938, 834, "700 30" + GT, INK); g.textAlign = "left";
      g.fillStyle = "rgba(27,37,89,.14)"; rr(142, 862, 796, 22, 11); g.fill();
      var bg = g.createLinearGradient(142, 0, 938, 0); bg.addColorStop(0, "#FFC93C"); bg.addColorStop(1, "#FF5C8A"); g.fillStyle = bg; rr(142, 862, Math.max(22, 796 * st.p), 22, 11); g.fill();
      // штампи
      t("Штампи: " + st.got + " з " + st.vsogo, 110, 984, D7 + 28 + UB, INK);
      first.forEach(function (s, i) {
        var cx = 168 + i * 122, cy = 1080, col = TIER[s.a.ryven] || TIER.bronza, lg = g.createLinearGradient(cx - 54, cy - 54, cx + 54, cy + 54); lg.addColorStop(0, col[0]); lg.addColorStop(1, col[1]);
        g.save(); g.translate(cx, cy); g.rotate((((i * 37) % 23) - 11) * Math.PI / 180); g.fillStyle = lg; g.beginPath(); g.arc(0, 0, 55, 0, 7); g.fill();
        if (r[3 + i]) { g.beginPath(); g.arc(0, 0, 48, 0, 7); g.clip(); g.drawImage(r[3 + i], -48, -48, 96, 96); } g.restore();
      });
      if (got.length > 5) { g.strokeStyle = "rgba(27,37,89,.35)"; g.lineWidth = 3; g.setLineDash([8, 8]); g.beginPath(); g.arc(168 + 4 * 122, 1080, 52, 0, 7); g.stroke(); g.setLineDash([]); g.textAlign = "center"; t("+" + (got.length - 4), 168 + 4 * 122, 1090, D7 + 28 + UB, INK); g.textAlign = "left"; }
      t("molodprostir.com.ua", 110, 1206, "700 30" + GT, "#2B3FD6");
      // QR
      var code = qr(link(u)), n = code.getModuleCount(), cell = Math.floor(210 / n), sz = cell * n, qx = 970 - sz - 18, qy = 966;
      g.fillStyle = "#fff"; rr(qx - 18, qy - 18, sz + 36, sz + 36, 20); g.fill(); g.fillStyle = INK;
      for (var b = 0; b < n; b++) for (var a = 0; a < n; a++) if (code.isDark(b, a)) g.fillRect(qx + a * cell, qy + b * cell, cell, cell);
      g.textAlign = "center"; t("Відкрити паспорт", qx + sz / 2, qy + sz + 50, "500 22" + GT, gray); g.textAlign = "left";
      t("Простір, де ідеї молоді стають справами", 60, 1312, "500 26" + GT, "rgba(255,255,255,.85)");
      return new Promise(function (res) { c.toBlob(res, "image/png"); });
    });
  }
  function shot(u, btn, msg) {
    btn.disabled = true; msg.textContent = "Готую картинку…";
    kartynka(u).then(function (blob) {
      btn.disabled = false; msg.textContent = "";
      if (window.PASHALKY) PASHALKY.znaishov("foto-pasport");
      var name = "pasport-" + u.id + ".png", url = URL.createObjectURL(blob), file = null;
      try { file = new File([blob], name, { type: "image/png" }); } catch (e) {}
      S.modal("Паспорт як картинка", function (c) {
        var im = el("img", "shot"); im.src = url; im.alt = "Паспорт учасника: " + u.imia; c.appendChild(im);
        var r = el("div", "shot-b"), d = el("a", "btn sun", "Завантажити"); d.href = url; d.download = name; r.appendChild(d);
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { var s = el("button", "btn", "Надіслати друзям"); s.type = "button"; s.addEventListener("click", function () { navigator.share({ files: [file], title: "Паспорт учасника «Повір у себе»" }).catch(function () {}); }); r.appendChild(s); }
        c.appendChild(r);
      });
    }).catch(function () { btn.disabled = false; msg.textContent = "Не вдалося зробити картинку. Спробуйте ще раз"; });
  }

  function render(u, own) {
    var s2 = JSON.stringify([u, own, typOf(own)]); if (s2 === sig && box.querySelector(".stage")) return; sig = s2;
    var st = AK.stanOsoby(u);
    var kids = [];
    if (box.querySelector(".stage")) kids.push(box.querySelector(".ps-head")); else kids.push(head(own ? "Мій <em>паспорт</em>" : "Паспорт <em>учасника</em>", own ? "Кожне досягнення ставить у паспорт новий штамп. Гортайте сторінки й збирайте всі!" : ""));
    kids.push(book(pages(u, own, st), own));
    var acts = el("div", "ps-acts"), msg = el("p", "ps-msg"); msg.setAttribute("role", "status");
    if (own) {
      var ph = el("button", "btn sun", "Зберегти як фото"); ph.type = "button"; ph.addEventListener("click", function () { shot(u, ph, msg); });
      var sh2 = el("button", "btn ghost", "Поділитися посиланням"); sh2.type = "button";
      sh2.addEventListener("click", function () {
        if (navigator.share) navigator.share({ title: "Мій паспорт учасника «Повір у себе»", url: link(u) }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(link(u)).then(function () { msg.textContent = "Посилання скопійовано ✓"; });
      });
      var av = el("button", "btn ghost", "Змінити аватарку"); av.type = "button"; av.addEventListener("click", function () { AK.zminytyAvatar(); });
      var al = el("a", "btn ghost", "Усі досягнення"); al.href = "dosyagnennia.html#profil";
      [ph, sh2, av, al].forEach(function (b) { acts.appendChild(b); });
    } else { var me = el("a", "btn sun", "Отримати свій паспорт"); me.href = "pasport.html"; acts.appendChild(me); }
    kids.push(acts, msg);
    box.replaceChildren.apply(box, kids);
  }
  function go() {
    if (q) {
      box.innerHTML = '<p class="loading">Шукаю паспорт…</p>';
      var k = q.toLowerCase();
      S.get("pasport", "&u=" + encodeURIComponent(k)).then(function (p) {
        if (p && p.uchasnyk) return p.uchasnyk;
        return S.get("reityng").then(function (j) { return j && j.spysok && j.spysok.filter(function (x) { return x.id === k || x.login === k; })[0]; });
      }).then(function (u) {
        if (u) render(u, AK.ya() && AK.ya().id === u.id); else { box.innerHTML = ""; box.appendChild(head("Паспорт <em>не знайдено</em>", "Можливо, учасник змінив логін.")); }
      });
      return;
    }
    var u = AK.ya();
    if (u) render(u, true); else empty();
  }
  go();
  AK.onChange(function () { if (!q) go(); });

})();
