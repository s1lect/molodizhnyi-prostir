/* Плашка «Завтра подія, ви йдете»: показується тим, хто відірвав квиток на цьому пристрої */
(function () {
  "use strict";
  var API = String(((window.DANI || {}).kapsula || {}).adresa || "").trim(), K = {}; if (!/^https:/.test(API)) return;
  function get(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  K = get("prostir-kvytky"); if (!Object.keys(K).length) return;
  function d(t) { return new Date(t).toLocaleDateString("en-CA", { timeZone: "Europe/Kyiv" }); }
  function pokazaty(L) {
    var teper = Date.now(), Z = get("prostir-nahad-skhovano"), p = L.filter(function (x) { return K[x.id] && x.pochatok > teper && (d(x.pochatok) === d(teper) || d(x.pochatok) === d(teper + 864e5)) && Z[x.id] !== d(teper); }).sort(function (a, b) { return a.pochatok - b.pochatok; })[0];
    if (!p || document.querySelector(".nhd")) return;
    var s = document.createElement("style"); s.textContent = ".nhd{position:fixed;z-index:115;left:50%;bottom:1rem;width:min(32rem,calc(100vw - 1.6rem));box-sizing:border-box;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:.9rem;padding:.8rem .8rem .8rem 1rem;border-radius:22px;background:#FFC93C;color:#1B2559;font-family:'Golos Text','Segoe UI',Arial,sans-serif;box-shadow:0 24px 44px -18px rgba(13,20,70,.8);translate:-50% 0;animation:nhd .6s cubic-bezier(.3,1.4,.5,1)}@keyframes nhd{from{translate:-50% 140%}}.nhd i{font-style:normal;font-size:2rem;line-height:1}.nhd b{display:block;font-size:1.02rem;line-height:1.25}.nhd a{color:inherit;font-weight:700;text-underline-offset:.2em}.nhd button{width:2.6rem;height:2.6rem;border:0;border-radius:50%;background:rgba(27,37,89,.12);color:inherit;font-size:1.4rem;line-height:1;cursor:pointer}@media (prefers-reduced-motion:reduce){.nhd{animation:none}}html.calm .nhd{animation:none}"; document.head.appendChild(s);
    var n = document.createElement("div"), i = document.createElement("i"), t = document.createElement("div"), b = document.createElement("b"), a = document.createElement("a"), x = document.createElement("button"); n.className = "nhd"; n.setAttribute("role", "status"); i.textContent = p.znak || "🎟️"; i.setAttribute("aria-hidden", "true");
    b.textContent = (d(p.pochatok) === d(teper) ? "Сьогодні о " : "Завтра о ") + new Date(p.pochatok).toLocaleTimeString("uk-UA", { timeZone: "Europe/Kyiv", hour: "2-digit", minute: "2-digit" }) + ": " + p.nazva; a.href = "afisha.html#podiia-" + p.id; a.textContent = "Мій квиток";
    x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Сховати нагадування"); x.addEventListener("click", function () { Z[p.id] = d(teper); try { localStorage.setItem("prostir-nahad-skhovano", JSON.stringify(Z)); } catch (e) {} n.remove(); });
    t.appendChild(b); t.appendChild(a); n.appendChild(i); n.appendChild(t); n.appendChild(x); document.body.appendChild(n);
  }
  setTimeout(function () {
    var c = null; try { c = JSON.parse(sessionStorage.getItem("prostir-podii")); } catch (e) {}
    if (c && Date.now() - c.t < 6e5) return pokazaty(c.p);
    fetch(API + "?a=podii&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) return; var p = j.podii.filter(function (x) { return x.pochatok > Date.now(); }).map(function (x) { return { id: x.id, nazva: x.nazva, pochatok: x.pochatok, znak: x.znak }; }); try { sessionStorage.setItem("prostir-podii", JSON.stringify({ t: Date.now(), p: p })); } catch (e) {} pokazaty(p); }).catch(function () {});
  }, 2500);
})();
