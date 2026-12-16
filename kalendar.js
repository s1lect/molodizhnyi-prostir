/*
  КАЛЕНДАР ПОДІЙ: місяць із усіма подіями афіші. Події ті самі, що в афіші (адмінка → «Афіша»).
  Використання: <div data-kalendar></div> після afisha.js
*/
(function () {
  "use strict";
  var host = document.querySelector("[data-kalendar]"); if (!host || !window.AFISHA) return;
  var M = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
  var MR = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
  var DN = [["Пн", "понеділок"], ["Вт", "вівторок"], ["Ср", "середа"], ["Чт", "четвер"], ["Пт", "п'ятниця"], ["Сб", "субота"], ["Нд", "неділя"]];
  var COL = AFISHA.kolory;
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function den(t) { return new Date(t).toLocaleDateString("en-CA", { timeZone: "Europe/Kyiv" }); }
  function hod(t) { return new Date(t).toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" }); }
  var css = document.createElement("style");
  css.textContent = [
    ".kl{position:relative;display:grid;grid-template-columns:17rem minmax(0,1fr);border-radius:28px;background:#fff;color:#1B2559;box-shadow:0 40px 60px -40px rgba(13,20,70,.85)}",
    ".kl::before{content:'';position:absolute;z-index:2;left:2.2rem;right:2.2rem;top:-.75rem;height:1.5rem;background:radial-gradient(ellipse .34rem .75rem at 50% 50%,#1B2559 92%,transparent) 0 0/2.6rem 100%;pointer-events:none}",
    ".kl-l{display:flex;flex-direction:column;padding:2.2rem 1.5rem 1.5rem;border-radius:28px 0 0 28px;background:repeating-conic-gradient(from 0deg at 50% 118%,rgba(255,255,255,.28) 0 7deg,transparent 7deg 14deg),#FFC93C}",
    ".kl-l h3{margin:0;font-family:Unbounded,'Arial Black',sans-serif;font-size:1.75rem;font-weight:900;line-height:1.05}",
    ".kl-y{font-family:Unbounded,'Arial Black',sans-serif;font-weight:700;margin-top:.3rem}",
    ".kl-c{margin:1.2rem 0;font-weight:600;line-height:1.4}",
    ".kl-nav{display:flex;gap:.5rem;margin-top:auto}.kl-nav button{height:2.9rem;border:0;border-radius:99px;background:#1B2559;color:#fff;font:700 .92rem 'Golos Text',Arial,sans-serif;cursor:pointer;transition:transform .25s}.kl-nav button:hover{transform:translateY(-2px)}.kl-nav .ar{width:2.9rem;display:grid;place-items:center}.kl-nav svg{width:1.25rem;height:1.25rem}.kl-nav .sg{padding:0 1.1rem;background:#fff;color:#1B2559}",
    ".kl-r{padding:2rem 1.5rem 1.5rem;min-width:0}",
    ".kl table{width:100%;border-collapse:separate;border-spacing:.35rem;table-layout:fixed}.kl th{padding:.2rem 0 .5rem;font-size:.86rem;font-weight:700;opacity:.65}.kl th:nth-child(n+6){color:#C22F5C;opacity:1}",
    ".kl td{padding:0;height:4.7rem;vertical-align:top}",
    ".kl-d{position:relative;display:flex;flex-direction:column;align-items:flex-start;width:100%;height:100%;padding:.45rem .5rem;border:0;border-radius:14px;background:#F1F4FF;color:#1B2559;font:600 .98rem 'Golos Text',Arial,sans-serif;text-align:left;overflow:hidden}",
    ".kl-d.mynuv{opacity:.5}.kl-d.sh{box-shadow:inset 0 0 0 3px #1B2559}",
    "button.kl-d{background:var(--c);cursor:pointer;font-weight:800;transition:transform .3s cubic-bezier(.3,1.6,.5,1)}button.kl-d:hover{transform:scale(1.06) rotate(-1.5deg);z-index:2}button.kl-d[aria-pressed=true]{box-shadow:0 0 0 3px #fff,0 0 0 6px #1B2559}",
    ".kl-d em{position:absolute;right:.35rem;top:.3rem;font-style:normal;font-size:1.25rem;line-height:1}.kl-d span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;margin-top:auto;font-size:.72rem;font-weight:600;line-height:1.15;max-width:100%;overflow-wrap:anywhere}",
    ".kl-d sup{position:absolute;right:.35rem;bottom:.35rem;padding:.1rem .4rem;border-radius:99px;background:#1B2559;color:#fff;font-size:.7rem}",
    ".kl-e{list-style:none;margin:1.1rem 0 0;padding:0;display:grid;gap:.5rem}.kl-e a{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:.9rem;padding:.7rem .9rem;border-radius:16px;background:#F1F4FF;color:#1B2559;text-decoration:none;transition:background .2s}.kl-e a:hover{background:#E2E8FF}",
    ".kl-e i{display:grid;place-items:center;width:2.8rem;height:2.8rem;border-radius:12px;background:var(--c);font-style:normal;font-size:1.4rem}.kl-e b{display:block;line-height:1.25}.kl-e small{font-size:.88rem;opacity:.75}.kl-e u{text-decoration:none;font-weight:700;color:#2B3FD6;white-space:nowrap}",
    ".kl-n{margin:1.1rem 0 0;padding:.9rem 1rem;border-radius:16px;background:#F1F4FF}",
    "@media (max-width:860px){.kl{grid-template-columns:1fr}.kl-l{border-radius:28px 28px 0 0;padding:1.8rem 1.2rem 1.2rem}.kl-c{margin:.7rem 0 1rem}.kl-r{padding:1.1rem .8rem 1rem}}",
    "@media (max-width:560px){.kl table{border-spacing:.2rem}.kl td{height:3.1rem}.kl-d{padding:.3rem;align-items:center;justify-content:center;border-radius:11px}.kl-d span{display:none}.kl-d em{position:static;font-size:1rem}.kl-d sup{right:.1rem;bottom:.1rem}.kl-e u{display:none}.kl-e a{grid-template-columns:auto minmax(0,1fr)}}"
  ].join("\n");
  document.head.appendChild(css);
  var th = den(Date.now()).split("-"), Y = +th[0], Mi = +th[1] - 1, Y0 = Y, M0 = Mi, vyb = "", pershyi = true;
  function klyuch(y, m, d) { return y + "-" + ("0" + (m + 1)).slice(-2) + "-" + ("0" + d).slice(-2); }
  function poDniakh() {
    var o = {}; ((AFISHA.data() || {}).podii || []).forEach(function (p) {
      var d = new Date(den(p.pochatok) + "T12:00:00Z"), k = den(p.kinets && p.kinets > p.pochatok ? p.kinets : p.pochatok), n = 0;
      while (n++ < 31) { var s = d.toISOString().slice(0, 10); (o[s] = o[s] || []).push(p); if (s >= k) break; d.setUTCDate(d.getUTCDate() + 1); }
    }); return o;
  }
  function pl(n, a, b, c) { var x = n % 10, y = n % 100; return x === 1 && y !== 11 ? a : x > 1 && x < 5 && (y < 10 || y > 20) ? b : c; }
  function zsuv(n) { Mi += n; Y += Math.floor(Mi / 12); Mi = (Mi % 12 + 12) % 12; vyb = ""; draw(); if ((Y - Y0) * 12 + Mi - M0 >= 12 && window.PASHALKY) PASHALKY.znaishov("u-maibutnie"); }
  function draw() {
    var E = poDniakh(), pref = klyuch(Y, Mi, 1).slice(0, 8), uM = [], seen = {}, s0 = den(Date.now());
    Object.keys(E).sort().forEach(function (k) { if (k.indexOf(pref) === 0) E[k].forEach(function (p) { if (!seen[p.id]) { seen[p.id] = 1; uM.push(p); } }); });
    if (pershyi && AFISHA.data()) { // якщо цього місяця подій уже не буде, відкриваємо місяць найближчої
      pershyi = false; var nx = AFISHA.data().podii.filter(function (p) { return (p.kinets || p.pochatok) >= Date.now(); })[0];
      if (nx) { var q = den(nx.pochatok).split("-"); if (+q[0] !== Y || +q[1] - 1 !== Mi) { Y = +q[0]; Mi = +q[1] - 1; return draw(); } }
    }
    var fokus = host.contains(document.activeElement) ? document.activeElement.getAttribute("data-f") : null;
    host.innerHTML = "";
    var box = el("div", "kl"), L = el("div", "kl-l"), R = el("div", "kl-r");
    var h = el("h3", "", M[Mi]); h.setAttribute("aria-live", "polite"); L.appendChild(h); L.appendChild(el("div", "kl-y", String(Y)));
    L.appendChild(el("p", "kl-c", uM.length ? "У цьому місяці " + uM.length + " " + pl(uM.length, "подія", "події", "подій") + ". Натисніть на кольоровий день." : "На цей місяць подій ще не додали."));
    var nav = el("div", "kl-nav");
    [["Попередній місяць", "m15 5-7 7 7 7", -1], ["Наступний місяць", "m9 5 7 7-7 7", 1]].forEach(function (a) { var b = el("button", "ar"); b.type = "button"; b.setAttribute("aria-label", a[0]); b.setAttribute("data-f", "n" + a[2]); b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + a[1] + '"/></svg>'; b.addEventListener("click", function () { zsuv(a[2]); }); nav.appendChild(b); });
    if (Y !== Y0 || Mi !== M0) { var sg = el("button", "sg", "Сьогодні"); sg.type = "button"; sg.addEventListener("click", function () { Y = Y0; Mi = M0; vyb = ""; draw(); }); nav.appendChild(sg); }
    L.appendChild(nav); box.appendChild(L);
    var t = el("table"), tr = el("tr"), hd = el("thead"), bd = el("tbody"); t.setAttribute("aria-label", "Календар подій, " + M[Mi] + " " + Y);
    DN.forEach(function (d) { var x = el("th", "", d[0]); x.scope = "col"; x.setAttribute("aria-label", d[1]); tr.appendChild(x); }); hd.appendChild(tr); t.appendChild(hd);
    var zs = (new Date(Date.UTC(Y, Mi, 1)).getUTCDay() + 6) % 7, dniv = new Date(Date.UTC(Y, Mi + 1, 0)).getUTCDate();
    for (var i = 0; i < Math.ceil((zs + dniv) / 7) * 7; i++) {
      if (i % 7 === 0) { tr = el("tr"); bd.appendChild(tr); }
      var td = el("td"), d = i - zs + 1; tr.appendChild(td); if (d < 1 || d > dniv) continue;
      (function (d) {
        var k = klyuch(Y, Mi, d), ev = E[k], c = el(ev ? "button" : "div", "kl-d" + (k < s0 ? " mynuv" : "") + (k === s0 ? " sh" : ""), String(d));
        if (k === s0) c.title = "Сьогодні";
        if (ev) {
          c.type = "button"; c.setAttribute("data-f", k); c.style.setProperty("--c", COL[ev[0].kolir] || COL.sun); c.setAttribute("aria-pressed", String(k === vyb)); c.setAttribute("aria-label", d + " " + MR[Mi] + ": " + ev.map(function (p) { return p.nazva; }).join(", "));
          if (ev[0].znak) c.appendChild(el("em", "", ev[0].znak)); c.appendChild(el("span", "", ev[0].nazva)); if (ev.length > 1) c.appendChild(el("sup", "", "+" + (ev.length - 1)));
          c.addEventListener("click", function () { vyb = vyb === k ? "" : k; draw(); });
        }
        td.appendChild(c);
      })(d);
    }
    t.appendChild(bd); R.appendChild(t);
    var sp = vyb ? E[vyb] || [] : uM;
    if (sp.length) {
      var ul = el("ul", "kl-e");
      sp.forEach(function (p) {
        var li = el("li"), a = el("a"), ic = el("i", "", p.znak || "🎟️"), x = el("div"), q = den(p.pochatok).split("-"); a.href = "#podiia-" + p.id; a.style.setProperty("--c", COL[p.kolir] || COL.sun);
        x.appendChild(el("b", "", p.nazva)); x.appendChild(el("small", "", +q[2] + " " + MR[+q[1] - 1] + ", " + hod(p.pochatok) + (p.mistse ? ", " + p.mistse : "")));
        a.appendChild(ic); a.appendChild(x); a.appendChild(el("u", "", "До квитка"));
        a.addEventListener("click", function (e) { var g = document.getElementById("podiia-" + p.id); if (!g) return; e.preventDefault(); g.scrollIntoView({ behavior: "smooth", block: "center" }); });
        li.appendChild(a); ul.appendChild(li);
      }); R.appendChild(ul);
    }
    box.appendChild(R); host.appendChild(box);
    if (fokus) { var f = host.querySelector('[data-f="' + fokus + '"]'); if (f) f.focus({ preventScroll: true }); }
  }
  window.addEventListener("afisha", draw); draw();
})();
