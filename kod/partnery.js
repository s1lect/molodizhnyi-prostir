(function () {

  var el = S.el, D = S.D;
  var logos = document.getElementById("logos");
  var P0 = (D.partnery || []).filter(function (p) { return p && p.nazva; });
  function partnery(P) {
    logos.innerHTML = "";
    P.forEach(function (p) {
      var a = el(p.posylannia ? "a" : "div", "logo-c" + (p.opys || p.foto ? " pov" : ""));
      if (p.posylannia) { a.href = p.posylannia; a.target = "_blank"; a.rel = "noopener"; }
      var i = p.foto ? FOTO.img(p.foto, "") : null; if (!i && p.logo) { i = el("img"); i.src = p.logo; i.alt = ""; }
      if (i) a.appendChild(i);
      a.appendChild(el("b", "", p.nazva)); if (p.opys) a.appendChild(el("span", "", p.opys));
      logos.appendChild(a);
    });
    for (var k = P.length; k < Math.max(4, Math.ceil(P.length / 4) * 4); k++) logos.appendChild(el("div", "logo-c ph", k === P.length ? "Тут може бути ваш логотип" : "Місце для партнера"));
  }
  partnery(P0);
  // партнери, яких адмін додав в адмінці
  S.get("partnery").then(function (j) { if (j && j.ok && j.partnery.length) partnery(j.partnery.concat(P0)); });
  var cb = document.getElementById("cbtns");
  if (D.email) { var m = el("a", "btn lime", "Написати листа"); m.href = "mailto:" + D.email + "?subject=" + encodeURIComponent("Партнерство з молодіжним простором"); cb.appendChild(m); document.getElementById("mail").href = m.href; }
  if (D.facebook) { var fb = el("a", "btn ghost", "Facebook"); fb.href = D.facebook; fb.target = "_blank"; fb.rel = "noopener"; cb.appendChild(fb); }
  if (D.telegram) { var tg = el("a", "btn ghost", "Telegram"); tg.href = D.telegram; tg.target = "_blank"; tg.rel = "noopener"; cb.appendChild(tg); }
  function count(id, to) { var n = document.getElementById(id); var go = function () { RUH.count(n, to, 1600); }; if ("IntersectionObserver" in window) { var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); go(); } }); o.observe(n); } else go(); }
  var ph = document.getElementById("pth");
  ph.addEventListener("pointermove", function (e) { var r = ph.getBoundingClientRect(); ph.style.setProperty("--hx", ((e.clientX - r.left) / r.width * 100) + "%"); ph.style.setProperty("--hy", ((e.clientY - r.top) / r.height * 100) + "%"); });
  var z = String(D.prostir_z || ""); if (z) { var st = new Date(z + (z.length === 16 ? ":00+02:00" : "")).getTime(); if (st) count("s1", Math.max(0, Math.floor((Date.now() - st) / 864e5))); }
  count("s4", (D.komanda || []).length + (D.koordynator ? 1 : 0));
  S.get("dos").then(function (j) { if (j && j.ok) count("s2", j.vidviduvachiv || 0); });
  S.get("podii").then(function (j) { if (j && j.ok) count("s3", j.podii.length); });

})();
