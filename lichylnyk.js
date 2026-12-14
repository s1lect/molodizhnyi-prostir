/*
  ЛІЧИЛЬНИК «СКІЛЬКИ ПРАЦЮЄ ПРОСТІР»: дні, години, хвилини, секунди наживо.
  Вставляється в будь-який елемент з атрибутом data-lichylnyk. Дата відкриття — dani.js → prostir_z.
*/
(function () {
  var D = window.DANI || {};
  var z = String(D.prostir_z || "");
  if (!z) return;
  if (/^\d{4}-\d{2}-\d{2}$/.test(z)) z += "T00:00";
  if (/T\d{2}:\d{2}$/.test(z)) z += ":00";
  if (!/(Z|[+-]\d{2}:?\d{2})$/i.test(z)) { var mo = +z.slice(5, 7); z += (mo >= 4 && mo <= 10) ? "+03:00" : "+02:00"; }
  var start = new Date(z).getTime();
  if (!start) return;
  function pl(n, a, b, c) { var m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); }
  var css = document.createElement("style");
  css.textContent = [
    ".lch{--lch-fg:inherit;position:relative;font-family:'Golos Text','Segoe UI',Arial,sans-serif}",
    ".lch-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.6rem 1.4rem;margin-bottom:1.1rem}",
    ".lch-live{display:inline-flex;align-items:center;gap:.55rem;font-weight:700;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase}",
    ".lch-live i{width:.65rem;height:.65rem;border-radius:50%;background:#2EE07A;animation:lchPing 1.6s ease-out infinite}",
    "@keyframes lchPing{0%{box-shadow:0 0 0 0 rgba(46,224,122,.7)}70%{box-shadow:0 0 0 .6rem rgba(46,224,122,0)}100%{box-shadow:0 0 0 0 rgba(46,224,122,0)}}",
    ".lch-since{font-size:.92rem;opacity:.8}",
    ".lch-since b{font-weight:600}",
    ".lch-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(.45rem,1.4vw,1rem)}",
    ".lch-t{position:relative;overflow:hidden;border-radius:clamp(16px,2.4vw,26px);padding:clamp(.9rem,2.4vw,1.6rem) .4rem clamp(.8rem,2vw,1.2rem);text-align:center;color:#1B2559;background:var(--c);box-shadow:0 22px 40px -24px rgba(13,20,70,.65),inset 0 -6px 0 rgba(13,20,70,.12)}",
    ".lch-t::before{content:'';position:absolute;left:0;right:0;top:50%;height:2px;background:rgba(13,20,70,.12)}",
    ".lch-t::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.35),transparent 45%);pointer-events:none}",
    ".lch-n{position:relative;display:flex;justify-content:center;height:1.05em;overflow:hidden;font-family:Unbounded,'Arial Black',sans-serif;font-weight:900;font-size:clamp(1.9rem,6.4vw,4.6rem);line-height:1.05;letter-spacing:-.02em;font-variant-numeric:tabular-nums}",
    ".lch-n span{display:inline-block;min-width:.66em}",
    ".lch-n span.roll{animation:lchRoll .55s cubic-bezier(.2,.8,.2,1)}",
    "@keyframes lchRoll{from{transform:translateY(-100%);opacity:0}to{transform:none;opacity:1}}",
    ".lch-l{position:relative;display:block;margin-top:.45rem;font-size:clamp(.62rem,1.4vw,.82rem);font-weight:700;letter-spacing:.12em;text-transform:uppercase;opacity:.75}",
    ".lch-sec .lch-ring{position:absolute;left:0;bottom:0;height:5px;width:calc(var(--s,0)*100%);background:#1B2559;opacity:.35;transition:width 1s linear}",
    ".lch-tot{display:flex;flex-wrap:wrap;gap:.4rem 1.2rem;margin-top:1rem;font-size:.9rem;opacity:.8}",
    ".lch-tot b{font-family:Unbounded,'Arial Black',sans-serif;font-weight:700;font-variant-numeric:tabular-nums}",
    "@media (max-width:480px){.lch-l{letter-spacing:.04em}.lch-tot{font-size:.8rem}}",
    "@media (prefers-reduced-motion:reduce){.lch-n span.roll{animation:none}.lch-live i{animation:none}}",
    "html.calm .lch-n span.roll{animation:none}"
  ].join("\n");
  document.head.appendChild(css);
  var COLORS = ["#FFC93C", "#8FE0C6", "#FF8FB0", "#DAF767"];
  var LABELS = [["день", "дні", "днів"], ["година", "години", "годин"], ["хвилина", "хвилини", "хвилин"], ["секунда", "секунди", "секунд"]];
  function build(host) {
    host.classList.add("lch");
    host.innerHTML = "";
    var head = document.createElement("div"); head.className = "lch-head";
    head.innerHTML = '<span class="lch-live"><i aria-hidden="true"></i>Простір працює</span>';
    var since = document.createElement("span"); since.className = "lch-since";
    since.innerHTML = "з <b></b>";
    since.querySelector("b").textContent = new Date(start).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Kyiv" }) + ", " +
      new Date(start).toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" });
    head.appendChild(since);
    host.appendChild(head);
    var grid = document.createElement("div"); grid.className = "lch-grid"; grid.setAttribute("role", "timer"); grid.setAttribute("aria-live", "off");
    var tiles = [];
    for (var i = 0; i < 4; i++) {
      var t = document.createElement("div"); t.className = "lch-t" + (i === 3 ? " lch-sec" : "");
      t.style.setProperty("--c", COLORS[i]);
      var n = document.createElement("div"); n.className = "lch-n";
      var l = document.createElement("span"); l.className = "lch-l";
      t.appendChild(n); t.appendChild(l);
      if (i === 3) { var ring = document.createElement("span"); ring.className = "lch-ring"; t.appendChild(ring); }
      grid.appendChild(t); tiles.push({ n: n, l: l, prev: "" });
    }
    host.appendChild(grid);
    var tot = host.hasAttribute("data-razom") ? document.createElement("div") : null;
    if (tot) { tot.className = "lch-tot"; host.appendChild(tot); }
    function set(tile, str, calm) {
      if (tile.prev === str) return;
      var old = tile.prev; tile.prev = str;
      tile.n.innerHTML = "";
      for (var k = 0; k < str.length; k++) {
        var s = document.createElement("span"); s.textContent = str[k];
        if (old && !calm && (old.length !== str.length || old[k] !== str[k])) s.className = "roll";
        tile.n.appendChild(s);
      }
    }
    function tick() {
      var ms = Math.max(0, Date.now() - start), s = Math.floor(ms / 1000);
      var v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
      var calm = document.documentElement.classList.contains("calm") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
      v.forEach(function (x, i) {
        set(tiles[i], i === 0 ? String(x) : (x < 10 ? "0" : "") + x, calm);
        tiles[i].l.textContent = pl(x, LABELS[i][0], LABELS[i][1], LABELS[i][2]);
      });
      grid.querySelector(".lch-sec").style.setProperty("--s", (v[3] / 59).toFixed(3));
      if (tot) {
        var h = Math.floor(s / 3600), m = Math.floor(s / 60);
        tot.innerHTML = "";
        [["це вже", h, LABELS[1]], ["або", m, LABELS[2]], ["або", s, LABELS[3]]].forEach(function (q) {
          var sp = document.createElement("span"); sp.appendChild(document.createTextNode(q[0] + " "));
          var b = document.createElement("b"); b.textContent = q[1].toLocaleString("uk-UA"); sp.appendChild(b);
          sp.appendChild(document.createTextNode(" " + pl(q[1], q[2][0], q[2][1], q[2][2])));
          tot.appendChild(sp);
        });
      }
    }
    tick();
    setInterval(tick, 1000);
  }
  function init() { document.querySelectorAll("[data-lichylnyk]").forEach(build); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
