/*
  ПОДІЇ, що вже відбулися. Фото додає адмін: kapsula-admin.html → «Афіша» → минула подія → «Фото з події».
    <div data-halereia-vsi></div>       рубрика «Події» (halereia.html)
    <section data-halereia-ostannia>    останній альбом на головній; поки фото немає, блок прихований
*/
(function () {
  "use strict";
  if (!window.AFISHA || !window.FOTO) return;
  var vsi = document.querySelector("[data-halereia-vsi]"), ost = document.querySelector("[data-halereia-ostannia]"); if (!vsi && !ost) return;
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function den(t) { return new Date(t).toLocaleDateString("uk-UA", { timeZone: "Europe/Kyiv", day: "numeric", month: "long", year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : "numeric" }); }
  function pl(n, a, b, c) { var x = n % 10, y = n % 100; return x === 1 && y !== 11 ? a : x > 1 && x < 5 && (y < 10 || y > 20) ? b : c; }
  var css = document.createElement("style");
  css.textContent = [
    ".al{display:grid;grid-template-columns:minmax(14rem,19rem) minmax(0,1fr);gap:clamp(1.2rem,3.5vw,3rem);align-items:start;scroll-margin-top:6rem}.al+.al{margin-top:clamp(3.5rem,9vw,7rem)}",
    ".al-t{position:sticky;top:6.5rem}.al-t h2{font-size:clamp(1.5rem,2.6vw,2.1rem);line-height:1.08;overflow-wrap:break-word}.al-d{display:inline-block;margin:0 0 1rem;padding:.4rem 1rem;border-radius:99px;background:var(--c);color:#1B2559;font-weight:700}.al-t p.al-o{margin:1rem 0 0;white-space:pre-line}.al-t small{display:block;margin-top:1rem;font-size:.95rem;font-weight:600}",
    /* роздруковані фото: перше велике, решта стоять поруч трохи криво */
    ".al-f{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(.5rem,1.2vw,1rem)}",
    ".al-k{position:relative;padding:0;border:0;background:none;aspect-ratio:1;cursor:zoom-in;rotate:var(--r);transition:rotate .4s cubic-bezier(.3,1.6,.5,1),scale .4s cubic-bezier(.3,1.6,.5,1)}.al-k img{display:block;width:100%;height:100%;object-fit:cover;box-sizing:border-box;border:clamp(4px,.55vw,8px) solid #fff;border-radius:6px;background-color:#DCE3FB;box-shadow:0 18px 26px -16px rgba(13,20,70,.75)}",
    ".al-k:first-child{grid-column:span 2;grid-row:span 2}.al-k:hover,.al-k:focus-visible{rotate:0deg;scale:1.05;z-index:2}.al-k:focus-visible{outline:3px solid #1B2559;outline-offset:4px;border-radius:6px}",
    ".al-f.n1{grid-template-columns:minmax(0,40rem)}.al-f.n1 .al-k{grid-area:auto;aspect-ratio:3/2}.al-f.n2{grid-template-columns:1fr 1fr}.al-f.n2 .al-k{grid-area:auto}.al-f.n3{grid-template-columns:repeat(3,minmax(0,1fr))}.al-f.n4 .al-k:last-child{grid-column:span 2;aspect-ratio:2.04}",
    ".al-e{display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(1.2rem,4vw,3rem);align-items:center;max-width:56rem}.al-e i{display:grid;place-items:center;width:clamp(9rem,24vw,17rem);aspect-ratio:.86;padding-bottom:12%;border:clamp(8px,1.2vw,14px) solid #fff;border-bottom-width:clamp(30px,4.6vw,56px);border-radius:8px;background:#2B3FD6;box-shadow:0 30px 40px -24px rgba(13,20,70,.8);font-style:normal;font-size:clamp(3rem,8vw,6rem);rotate:-5deg;box-sizing:border-box}.al-e h2{font-size:clamp(1.4rem,3.4vw,2.3rem)}.al-e p{margin:.8rem 0 1.4rem}.al-e .btn{background:#1B2559;color:#fff}.al-e .btn:hover{color:#1B2559}",
    "@media (max-width:820px){.al{grid-template-columns:1fr}.al-t{position:static}}",
    "@media (max-width:520px){.al-f,.al-f.n3{grid-template-columns:1fr 1fr}.al-f.n1{grid-template-columns:1fr}.al-f.n4 .al-k:last-child{grid-column:span 2;}.al-e{grid-template-columns:1fr}}",
    "@media (prefers-reduced-motion:reduce){.al-k{transition:none}}html.calm .al-k{transition:none}"
  ].join("\n");
  css.textContent += "\n.al-k[hidden]{display:none}";
  document.head.appendChild(css);
  function album(p, max, tag) {
    var s = el("article", "al"), t = el("div", "al-t"), L = p.halereia, n = max ? Math.min(max, L.length) : L.length, g = el("div", "al-f" + (n < 5 ? " n" + n : "")); s.id = (max ? "ost-" : "podiia-") + p.id;
    s.style.setProperty("--c", AFISHA.kolory[p.kolir] || AFISHA.kolory.sun);
    t.appendChild(el("p", "al-d", den(p.pochatok))); t.appendChild(el(tag || "h2", "", (p.znak ? p.znak + " " : "") + p.nazva));
    if (p.pidsumok || p.opys) t.appendChild(el("p", "al-o", p.pidsumok || p.opys));
    t.appendChild(el("small", "", L.length + " фото"));
    g.setAttribute("data-halereia", "");
    L.forEach(function (r, i) {
      var b = el("button", "al-k"), im = FOTO.img(r, p.nazva); if (!im) return; b.type = "button"; b.setAttribute("aria-label", "Відкрити фото " + (i + 1) + " з " + L.length); b.style.setProperty("--r", [-1.2, 1.6, -2, 1.1, -.8, 2][i % 6] + "deg");
      im.className = "ft-zoom"; b.appendChild(im); if (i >= n) b.hidden = true;
      b.addEventListener("click", function (e) { if (e.target === b) im.click(); }); im.addEventListener("error", function () { b.remove(); }); g.appendChild(b);
    });
    s.appendChild(t); s.appendChild(g); return s;
  }
  // Альбом усередині історії: спершу 9 фото, решта за кнопкою
  function istoriia(x, p) {
    var m = x.querySelector("[data-istoriia-foto]"); if (!m || !(p.halereia || []).length) return;
    var g = album(p).querySelector(".al-f"), K = [].slice.call(g.children); m.innerHTML = ""; m.appendChild(g); m.closest("section").hidden = false;
    if (K.length > 12) {
      K.slice(9).forEach(function (k) { k.hidden = true; });
      var b = el("button", "btn", "Показати всі " + K.length + " фото"); b.type = "button"; m.appendChild(b);
      b.addEventListener("click", function () { K.forEach(function (k) { k.hidden = false; }); b.remove(); K[9].focus({ preventScroll: true }); });
    }
  }
  var bulo = "", skrol = false;
  function draw() {
    var D = AFISHA.data(); if (!D) { if (vsi && !vsi.querySelector("[data-istoriia]")) vsi.innerHTML = "<p>Не вдалося завантажити альбоми. Перевірте інтернет і оновіть сторінку.</p>"; return; }
    var L = D.podii.filter(function (p) { return (p.halereia || []).length && p.pochatok < Date.now(); }).sort(function (a, b) { return b.pochatok - a.pochatok; }), z = JSON.stringify(L); if (z === bulo) return; bulo = z;
    if (ost) { var kr = ost.getAttribute("data-krim"), h = ost.querySelector("[data-album]"); if (kr && L.length && L[0].id === kr) { ost.hidden = true; h.innerHTML = ""; return; } ost.hidden = !L.length; h.innerHTML = ""; if (L.length) h.appendChild(album(L[0], 5, "h3")); }
    if (!vsi) return;
    // події з власною історією вже є на сторінці: лишаємо їх і додаємо їм альбом
    var I = {}; vsi.querySelectorAll("[data-istoriia]").forEach(function (x) { I[x.getAttribute("data-istoriia")] = x; }); vsi.innerHTML = "";
    Object.keys(I).forEach(function (id) { if (!L.some(function (p) { return p.id === id; })) L.push({ id: id, pochatok: +I[id].getAttribute("data-pochatok") || 0 }); });
    L.sort(function (a, b) { return b.pochatok - a.pochatok; });
    if (!L.length) {
      var e = el("div", "al-e"), i = el("i", "", "📷"), d = el("div"), a = el("a", "btn", "Подивитися афішу"); i.setAttribute("aria-hidden", "true"); a.href = "afisha.html";
      d.appendChild(el("h2", "", "Перша сторінка альбому чекає на вас")); d.appendChild(el("p", "", "Після найближчої події тут з'являться фото. Приходьте, щоб бути на них!")); d.appendChild(a); e.appendChild(i); e.appendChild(d); vsi.appendChild(e); return;
    }
    L.forEach(function (p) { var x = I[p.id]; if (x) { istoriia(x, p); vsi.appendChild(x); } else { x = album(p); x.classList.add("wrap"); vsi.appendChild(x); } });
    var sp = document.querySelector("[data-podii-spysok]");
    if (sp) { sp.innerHTML = ""; if (L.length > 1) L.forEach(function (p) { var x = I[p.id], a = el("a", "", x ? x.querySelector("h2").textContent : (p.znak ? p.znak + " " : "") + p.nazva); a.href = "#podiia-" + p.id; sp.appendChild(a); }); }
    if (!skrol && location.hash.indexOf("#podiia-") === 0) { skrol = true; var g = document.getElementById(location.hash.slice(1)); if (g) setTimeout(function () { g.scrollIntoView({ block: "start" }); }, 250); }
  }
  window.addEventListener("afisha", draw);
  if (vsi) AFISHA.load().then(draw, draw); else if (AFISHA.data()) draw();
})();
