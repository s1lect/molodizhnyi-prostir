/*
  ФОТО НА САЙТІ. Адмін додає фото з телефона чи комп'ютера, воно стискається просто в браузері
  (разом із цим зникають геомітки) і зберігається в Google Таблиці. У записах фото виглядає як «foto:ID».
    FOTO.img("foto:ID", "підпис") → <img>, який сам завантажиться
    <img data-foto="ID">          → теж завантажиться сам
    FOTO.pole({ label, znach, post }) → поле «Додати фото» для форм адміна; .znach() повертає посилання
*/
(function () {
  "use strict";
  var API = String(((window.DANI || {}).kapsula || {}).adresa || "").trim();
  var RE = /^foto:([a-f0-9]{12})$/, mem = {}, cherha = [], idut = 0;
  var css = document.createElement("style");
  css.textContent = [
    "img[data-foto]{background:linear-gradient(100deg,rgba(132,150,255,.16) 40%,rgba(132,150,255,.34) 50%,rgba(132,150,255,.16) 60%) 0 0/300% 100%;animation:ftw 1.4s linear infinite}img[data-foto].je{background:none;animation:none}",
    "@keyframes ftw{from{background-position:100% 0}to{background-position:0 0}}",
    "img.ft-zoom{cursor:zoom-in}",
    ".ft-lb{position:fixed;inset:0;z-index:230;display:grid;place-items:center;padding:1.2rem;background:rgba(8,12,44,.93);cursor:zoom-out;opacity:0;transition:opacity .25s}.ft-lb.on{opacity:1}.ft-lb img{max-width:100%;max-height:calc(100vh - 5rem);border-radius:16px;box-shadow:0 30px 80px rgba(0,0,0,.6)}.ft-lb img{transition:opacity .2s}.ft-lb .ft-a{top:50%;right:auto;left:1rem;width:3.2rem;height:3.2rem;margin-top:-1.6rem;font-size:2.2rem;background:rgba(13,20,70,.72)}.ft-lb .ft-a.r{left:auto;right:1rem}.ft-lb button:focus-visible{outline:3px solid #DAF767;outline-offset:2px}@media(max-width:640px){.ft-lb .ft-a{top:auto;bottom:1rem;left:calc(50% - 4rem);margin:0}.ft-lb .ft-a.r{right:calc(50% - 4rem)}.ft-lb:has(.ft-a){padding-bottom:5rem}.ft-lb:has(.ft-a) img{max-height:calc(100vh - 11rem)}}.ft-lb p{margin:.8rem 0 0;color:#fff;font:500 1rem 'Golos Text',Arial,sans-serif;text-align:center}.ft-lb button{position:absolute;right:1rem;top:1rem;width:2.8rem;height:2.8rem;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:1.6rem;line-height:1;cursor:pointer}",
    ".ft-p{display:grid;gap:.45rem;font-weight:600;min-width:0}.ft-p>span{font-size:.9rem}",
    ".ft-d{position:relative;display:grid;place-items:center;gap:.25rem;min-height:8.5rem;padding:1rem;border:2px dashed rgba(43,63,214,.4);border-radius:18px;background:#F4F6FF;color:#1B2559;text-align:center;cursor:pointer;overflow:hidden;transition:border-color .2s,background .2s}",
    ".ft-d:hover,.ft-d.nad,.ft-d:focus-within{border-color:#2B3FD6;background:#E9EDFF}.ft-d input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}.ft-d svg{width:1.8rem;height:1.8rem;color:#2B3FD6}.ft-d b{font-weight:700}.ft-d small{font-weight:400;font-size:.84rem;opacity:.75}",
    ".ft-v{position:relative;border-radius:18px;overflow:hidden;background:#E7EAFA}.ft-v img{display:block;width:100%;max-height:17rem;object-fit:contain}.ft-v div{position:absolute;right:.6rem;bottom:.6rem;display:flex;gap:.4rem}.ft-v button{border:0;border-radius:99px;padding:.5rem .9rem;background:#1B2559;color:#fff;font:600 .86rem 'Golos Text',Arial,sans-serif;cursor:pointer}.ft-v button+button{background:#fff;color:#B4304A}",
    ".ft-e{margin:0;font-size:.86rem;font-weight:500;min-height:0}.ft-e.bad{color:#B4304A}"
  ].join("\n");
  document.head.appendChild(css);

  function keshch(id) { return "https://foto.local/" + id; }
  function zKeshu(id) { return window.caches ? caches.open("foto-1").then(function (c) { return c.match(keshch(id)); }).then(function (r) { return r ? r.text() : ""; }).catch(function () { return ""; }) : Promise.resolve(""); }
  function vKesh(id, d) { if (window.caches) caches.open("foto-1").then(function (c) { return c.put(keshch(id), new Response(d)); }).catch(function () {}); }
  function dali() { while (idut < 4 && cherha.length) { idut++; cherha.shift()(); } }
  function zMerezhi(id) {
    return new Promise(function (ok, ni) {
      cherha.push(function () {
        fetch(API + "?a=foto&id=" + id).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok && /^data:image\/(webp|jpeg|png);base64,/.test(j.dani)) { vKesh(id, j.dani); ok(j.dani); } else ni(); }).catch(ni).then(function () { idut--; dali(); });
      }); dali();
    });
  }
  function url(id) { return mem[id] || (mem[id] = zKeshu(id).then(function (d) { return d || zMerezhi(id); }).catch(function () { delete mem[id]; throw 0; })); }
  function napovnyty(im) {
    var id = im.getAttribute("data-foto"); if (im._ft === id || !/^[a-f0-9]{12}$/.test(id)) return; im._ft = id;
    function go() { url(id).then(function (d) { im.src = d; im.classList.add("je"); }, function () { im.dispatchEvent(new Event("error")); im.remove(); }); }
    if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: "500px" }); io.observe(im); } else go();
  }
  function scan() { document.querySelectorAll("img[data-foto]").forEach(napovnyty); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { scan(); return; } }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", scan);

  function je(ref) { ref = String(ref || ""); return RE.test(ref) || /^https:\/\/[^\s"'<>]+$/.test(ref); }
  function img(ref, alt) {
    var m = String(ref || "").match(RE), i = document.createElement("img"); i.alt = alt || ""; i.decoding = "async";
    if (m) i.setAttribute("data-foto", m[1]); else if (je(ref)) { i.loading = "lazy"; i.src = ref; i.onerror = function () { i.remove(); }; } else return null;
    return i;
  }
  // Перегляд на весь екран. Якщо фото лежить у [data-halereia], можна гортати: стрілками, пальцем або клавішами
  document.addEventListener("click", function (e) {
    var i = e.target; if (!i.classList || !i.classList.contains("ft-zoom")) return;
    var box = i.closest("[data-halereia]"), L = box ? [].slice.call(box.querySelectorAll("img.ft-zoom")) : [i], n = L.indexOf(i), poper = document.activeElement;
    if (!box && !i.src) return;
    var b = document.createElement("div"); b.className = "ft-lb"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-label", "Фото на весь екран");
    var w = document.createElement("div"), g = document.createElement("img"), p = document.createElement("p"); p.setAttribute("aria-live", "polite"); w.appendChild(g); w.appendChild(p); b.appendChild(w);
    function kn(cls, txt, lbl, fn) { var x = document.createElement("button"); x.type = "button"; x.className = cls; x.textContent = txt; x.setAttribute("aria-label", lbl); x.addEventListener("click", function (ev) { ev.stopPropagation(); fn(); }); b.appendChild(x); return x; }
    var x = kn("", "×", "Закрити", close);
    if (L.length > 1) { kn("ft-a l", "‹", "Попереднє фото", function () { pokazh(-1); }); kn("ft-a r", "›", "Наступне фото", function () { pokazh(1); }); }
    function pokazh(d) {
      n = (n + d + L.length) % L.length; var im = L[n], id = im.getAttribute("data-foto"), tsei = n;
      g.alt = im.alt; p.textContent = (im.alt || "") + (L.length > 1 ? (im.alt ? ", " : "") + (n + 1) + " з " + L.length : ""); p.hidden = !p.textContent;
      g.style.opacity = ".25"; (im.src ? Promise.resolve(im.src) : id ? url(id) : Promise.reject()).then(function (u) { if (tsei !== n) return; g.src = u; g.style.opacity = ""; }, function () { p.textContent = "Фото не завантажилося. Перевірте інтернет"; });
      var s = L[(n + 1) % L.length].getAttribute("data-foto"); if (s && L.length > 1) url(s).catch(function () {});
    }
    var x0 = null, ruh = false;
    b.addEventListener("touchstart", function (ev) { x0 = ev.touches.length === 1 ? ev.touches[0].clientX : null; ruh = false; }, { passive: true });
    b.addEventListener("touchend", function (ev) { if (x0 == null || L.length < 2) return; var d = ev.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 45) { ruh = true; pokazh(d < 0 ? 1 : -1); setTimeout(function () { ruh = false; }, 400); } }, { passive: true });
    function close() { b.classList.remove("on"); document.removeEventListener("keydown", k); document.documentElement.style.overflow = ""; setTimeout(function () { b.remove(); if (poper && poper.focus) poper.focus({ preventScroll: true }); }, 250); }
    function k(ev) {
      if (ev.key === "Escape") close(); else if (L.length > 1 && ev.key === "ArrowLeft") pokazh(-1); else if (L.length > 1 && ev.key === "ArrowRight") pokazh(1);
      else if (ev.key === "Tab") { var q = [].slice.call(b.querySelectorAll("button")), m = q.indexOf(document.activeElement); ev.preventDefault(); q[(m + (ev.shiftKey ? -1 : 1) + q.length) % q.length].focus(); }
    }
    b.addEventListener("click", function () { if (!ruh) close(); }); document.addEventListener("keydown", k); document.documentElement.style.overflow = "hidden"; document.body.appendChild(b); pokazh(0); x.focus(); requestAnimationFrame(function () { b.classList.add("on"); });
  });

  // Стиснути фото: до 1400 px і близько 250 КБ
  function stysnuty(file) {
    return new Promise(function (ok, ni) {
      if (!file || !/^image\//.test(file.type || "image/")) return ni(new Error("Оберіть файл із фото"));
      var u = URL.createObjectURL(file), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(u); ni(new Error("Цей формат не відкривається. Спробуйте JPG або PNG")); };
      im.onload = function () {
        var bik = 1400, q = .84, d, n = 0;
        do {
          var k = Math.min(1, bik / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
          var g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, c.width, c.height); d = c.toDataURL("image/webp", q);
          if (d.indexOf("data:image/webp") !== 0) { g.globalCompositeOperation = "destination-over"; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); d = c.toDataURL("image/jpeg", q); }
          if (q > .62) q -= .08; else bik = Math.round(bik * .82);
        } while (d.length > 340000 && ++n < 14);
        URL.revokeObjectURL(u); ok(d);
      };
      im.src = u;
    });
  }
  function zavantazhyty(file, post) {
    return stysnuty(file).then(function (d) { return post({ a: "foto", dani: d }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.message) || "Не вдалося зберегти фото"); var id = j.foto.slice(5); mem[id] = Promise.resolve(d); vKesh(id, d); return j.foto; }); });
  }
  function pole(o) {
    var box = document.createElement("div"), zn = je(o.znach) ? o.znach : "", tr = null; box.className = "ft-p w2";
    var t = document.createElement("span"); t.textContent = o.label || "Фото"; box.appendChild(t);
    var m = document.createElement("div"), e = document.createElement("p"); e.className = "ft-e"; e.setAttribute("role", "status"); box.appendChild(m); box.appendChild(e);
    function vybrano(f) {
      if (!f) return; e.className = "ft-e"; e.textContent = "Зберігаю фото…"; box.setAttribute("aria-busy", "true");
      tr = zavantazhyty(f, o.post).then(function (r) { zn = r; e.textContent = ""; draw(); if (o.zmina) o.zmina(zn); }, function (x) { e.className = "ft-e bad"; e.textContent = (x && x.message) || "Не вдалося зберегти фото"; }).then(function () { tr = null; box.removeAttribute("aria-busy"); });
    }
    function inp() { var i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.setAttribute("aria-label", o.label || "Фото"); i.addEventListener("change", function () { vybrano(i.files[0]); i.value = ""; }); return i; }
    function draw() {
      m.innerHTML = "";
      if (zn) {
        var v = document.createElement("div"); v.className = "ft-v"; var im = img(zn, ""); if (im) v.appendChild(im);
        var b = document.createElement("div"), z = document.createElement("button"), d = document.createElement("button"); z.type = d.type = "button"; z.textContent = "Замінити"; d.textContent = "Прибрати";
        z.addEventListener("click", function () { var i = inp(); i.click(); }); d.addEventListener("click", function () { zn = ""; draw(); if (o.zmina) o.zmina(""); }); b.appendChild(z); b.appendChild(d); v.appendChild(b); m.appendChild(v); return;
      }
      var l = document.createElement("label"); l.className = "ft-d"; l.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.4"/></svg><b>Додати фото</b><small></small>';
      l.querySelector("small").textContent = o.hint || "Натисніть або перетягніть сюди"; l.appendChild(inp());
      ["dragenter", "dragover"].forEach(function (n) { l.addEventListener(n, function (ev) { ev.preventDefault(); l.classList.add("nad"); }); }); ["dragleave", "drop"].forEach(function (n) { l.addEventListener(n, function (ev) { ev.preventDefault(); l.classList.remove("nad"); if (n === "drop" && ev.dataTransfer) vybrano(ev.dataTransfer.files[0]); }); });
      m.appendChild(l);
    }
    draw();
    box.znach = function () { return zn; };
    box.postavyty = function (v) { zn = je(v) ? v : ""; e.textContent = ""; draw(); };
    box.hotovo = function () { return tr || Promise.resolve(); };
    return box;
  }
  window.FOTO = { img: img, je: je, pole: pole, zavantazhyty: zavantazhyty };
})();
