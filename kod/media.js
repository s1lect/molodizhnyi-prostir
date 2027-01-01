(function () {

  var el = S.el, T = window.TEKST, box = document.getElementById("m");
  var KOL = { sun: "#FFC93C", mint: "#8FE0C6", pink: "#FF5C8A", lime: "#DAF767", coral: "#FF8870", cobalt: "#2B3FD6" };
  var all = [], rub = "", podii = [];
  function dt(t) { return new Date(t).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" }); }
  function cover(a) {
    var c = el("div", "cov"); c.style.setProperty("--c", KOL[a.kolir] || a.kolir || "#2B3FD6");
    c.appendChild(el("i", "", a.znak || "📰"));
    var im = a.obkl ? FOTO.img(a.obkl, "") : null; if (im) c.appendChild(im);
    return c;
  }
  function meta(a) { var m = el("div", "meta"); m.appendChild(el("span", "", dt(a.data))); m.appendChild(el("span", "", T.chas(a.tekst) + " хв читання")); if (a.avtor) m.appendChild(el("span", "", "✍ " + a.avtor)); return m; }
  function list() {
    document.title = "Медіакуток · Молодіжний простір «Повір у себе»";
    box.innerHTML = "";
    var h = el("div", "m-hero rv"); h.innerHTML = '<div><span class="kicker"><i style="--k:var(--pink)"></i>Медіакуток</span><h1 data-split>Історії <em>простору</em></h1></div>';
    h.appendChild(el("p", "", "Новини, репортажі й статті молоді Степанівки: що відбувається у просторі, хто це робить і що буде далі."));
    box.appendChild(h);
    var nb = el("section", "nb"); nb.id = "nb"; nb.hidden = true; box.appendChild(nb); blyzhchi();
    if (!all.length) { var e = el("div", "m-empty"); e.appendChild(el("b", "", "Перші статті вже пишуться ✍️")); e.appendChild(document.createTextNode("Скоро тут з'являться історії простору. Хочете писати для Медіакутка? Напишіть команді!")); box.appendChild(e); return; }
    var rs = all.map(function (a) { return a.rubryka; }).filter(function (x, i, z) { return x && z.indexOf(x) === i; });
    if (rs.length > 1) {
      var r = el("div", "rub");
      [""].concat(rs).forEach(function (x) { var b = el("button", "", x || "Усі"); b.type = "button"; b.setAttribute("aria-pressed", String(x === rub)); b.addEventListener("click", function () { rub = x; list(); }); r.appendChild(b); });
      box.appendChild(r);
    }
    var L = all.filter(function (a) { return !rub || a.rubryka === rub; });
    var f = L[0];
    var top = el("a", "top"); top.setAttribute("data-ruh", "zoom"); top.setAttribute("data-tilt", ""); top.href = "?s=" + f.id; top.appendChild(cover(f));
    var tx = el("div", "tx"); if (f.rubryka) tx.appendChild(el("span", "tag", f.rubryka)); tx.appendChild(el("h2", "", f.nazva)); if (f.anons) tx.appendChild(el("p", "", f.anons)); tx.appendChild(meta(f));
    top.appendChild(tx); box.appendChild(top);
    var g = el("div", "grid stri");
    L.slice(1).forEach(function (a) { g.appendChild(card(a)); });
    box.appendChild(g);
  }
  // Найближчі події беруться з афіші самі; коли їх немає, блок ховається
  function blyzhchi() {
    var nb = document.getElementById("nb"); if (!nb) return;
    var L = podii.filter(function (p) { return (p.kinets || p.pochatok + 3 * 36e5) > Date.now(); }).sort(function (a, b) { return a.pochatok - b.pochatok; }).slice(0, 3);
    nb.hidden = !L.length; nb.innerHTML = ""; if (!L.length) return;
    var K = { sun: "#FFC93C", mint: "#8FE0C6", pink: "#FF9DBB", lime: "#DAF767", coral: "#FF9C88", cobalt: "#C9D2FF" }, z = { timeZone: "Europe/Kyiv" };
    function f(t, o) { o.timeZone = z.timeZone; return new Date(t).toLocaleDateString("uk-UA", o); }
    var h = el("div", "nb-h"), a = el("a", "", "Уся афіша →"); a.href = "afisha.html"; h.appendChild(el("h2", "", "Найближчі події")); h.appendChild(a); nb.appendChild(h);
    var g = el("div", "nb-l");
    L.forEach(function (p) {
      var c = el("a"), t = el("time"), d = el("span"); c.href = "afisha.html#podiia-" + p.id; c.style.setProperty("--c", K[p.kolir] || K.sun); t.dateTime = new Date(p.pochatok).toISOString();
      t.appendChild(el("b", "", f(p.pochatok, { day: "numeric" }))); t.appendChild(document.createTextNode(f(p.pochatok, { day: "numeric", month: "long" }).replace(/^\d+\s*/, "")));
      d.appendChild(el("strong", "", p.nazva)); d.appendChild(el("small", "", new Date(p.pochatok).toLocaleTimeString("uk-UA", { timeZone: z.timeZone, hour: "2-digit", minute: "2-digit" }) + (p.mistse ? ", " + p.mistse : "")));
      c.appendChild(t); c.appendChild(d); g.appendChild(c);
    });
    nb.appendChild(g);
  }
  function card(a) {
    var c = el("a", "card-a"); c.setAttribute("data-ruh", "tilt"); c.setAttribute("data-tilt", ""); c.href = "?s=" + a.id; c.appendChild(cover(a));
    var tx = el("div", "tx"); if (a.rubryka) tx.appendChild(el("span", "tag", a.rubryka)); tx.appendChild(el("h3", "", a.nazva)); if (a.anons) tx.appendChild(el("p", "", a.anons)); tx.appendChild(meta(a));
    c.appendChild(tx); return c;
  }
  function show(id) {
    var a = all.filter(function (x) { return x.id === id; })[0];
    if (!a) return list();
    document.title = a.nazva + " · Медіакуток";
    (function () {
      var u = "https://molodprostir.com.ua/media.html?s=" + a.id, q = function (x) { return document.querySelector(x); }, o = a.anons || T.plain(a.tekst).slice(0, 160);
      q('link[rel="canonical"]').href = u; q('meta[property="og:url"]').content = u; q('meta[name="description"]').content = o;
      var j = el("script"); j.type = "application/ld+json";
      j.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: a.nazva.slice(0, 110), description: o, datePublished: new Date(a.data).toISOString(), inLanguage: "uk", mainEntityOfPage: u, image: [/^https:/.test(a.obkl) ? a.obkl : "https://molodprostir.com.ua/img/og-logo.jpg"],
        author: { "@type": a.avtor && a.avtor !== "Команда простору" ? "Person" : "Organization", name: a.avtor || "Молодіжний простір «Повір у себе»" }, publisher: { "@type": "Organization", name: "Молодіжний простір «Повір у себе»", logo: { "@type": "ImageObject", url: "https://molodprostir.com.ua/img/logo-512.png" } } });
      document.head.appendChild(j);
    })();
    box.innerHTML = "";
    var ar = el("article", "art");
    var bk = el("a", "back", "← Усі статті"); bk.href = location.pathname; ar.appendChild(bk);
    if (a.rubryka) ar.appendChild(el("span", "tag", a.rubryka));
    var h1 = el("h1", "", a.nazva); h1.setAttribute("data-split", ""); ar.appendChild(h1);
    if (a.anons) ar.appendChild(el("p", "lead", a.anons));
    ar.appendChild(meta(a));
    ar.appendChild(cover(a));
    var b = el("div", "body"); b.innerHTML = T.render(a.tekst); ar.appendChild(b);
    var end = el("div", "end"); end.appendChild(el("span", "", "Дякуємо, що дочитали 💛"));
    var sh = el("button", "btn sun", "Поділитися"); sh.type = "button";
    sh.addEventListener("click", function () { var u = location.origin + location.pathname + "?s=" + a.id; if (navigator.share) navigator.share({ title: a.nazva, url: u }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { sh.textContent = "Посилання скопійовано ✓"; }); });
    end.appendChild(sh); ar.appendChild(end);
    var other = all.filter(function (x) { return x.id !== a.id; }).slice(0, 3);
    if (other.length) { ar.appendChild(el("h2", "more-h", "Читайте також")); var g = el("div", "grid"); other.forEach(function (o) { g.appendChild(card(o)); }); ar.appendChild(g); }
    box.appendChild(ar);
    window.scrollTo(0, 0);
    if ("IntersectionObserver" in window) setTimeout(function () { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); if (window.PASHALKY) PASHALKY.znaishov("knyholiub"); } }, { threshold: .6 }); io.observe(end); }, 6000);
  }
  var prog = document.getElementById("prog");
  window.addEventListener("scroll", function () { var h = document.documentElement; prog.style.width = (/\?s=/.test(location.search) ? Math.min(100, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100) : 0) + "%"; }, { passive: true });
  function route() { var id = new URLSearchParams(location.search).get("s"); if (id) show(id); else list(); }
  box.innerHTML = '<p class="loading">Завантажую статті…</p>';
  var nov = (window.NOVYNY || []).map(function (n) { var x = {}; for (var k in n) x[k] = n[k]; x.data = Date.parse(n.data); return x; });
  function zibraty(j) { all = ((j && j.ok && j.statti) || []).concat(nov).filter(function (x) { return x.data <= Date.now(); }).sort(function (a, b) { return b.data - a.data; }); route(); }
  S.get("statti").then(zibraty, function () { zibraty(null); });
  S.get("podii").then(function (j) { podii = (j && j.ok && j.podii) || []; blyzhchi(); }, function () {});

})();
