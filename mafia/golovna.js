/* МАФІЯ: рухи головної сторінки. Місто, історія однієї ночі, картки ролей, ліхтарик, очі у фіналі */
window.GOLOVNA = function (home, T, Zv) {
  "use strict";
  var $ = function (s) { return home.querySelector(s); }, $$ = function (s) { return [].slice.call(home.querySelectorAll(s)); }, tykho = MIASTO.tykho(), miska = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var cv = $("canvas"), sc = new MIASTO.Scena(cv), nch = $(".nch"), ekr = $(".ekr"), shyr = innerWidth > 900; sc.vul = true; sc.h = .78; sc.x = shyr ? .8 : .76; sc.y = shyr ? .27 : .2; sc.n = tykho ? .5 : 0; sc.vikna = tykho ? .8 : .1; sc.kit = shyr ? .62 : .5; sc.start(); if (!tykho) sc.do(.5, .8, 3200);
  home.classList.add("je"); requestAnimationFrame(function () { requestAnimationFrame(function () { home.classList.add("pusk"); }); });
  var stan = -1, hid = false;
  // ---- місто живе, поки його видно ----
  new IntersectionObserver(function (e) { hid = !e[0].isIntersecting; if (!home.hidden && !hid) sc.start(); else sc.stop(); }).observe($(".svt"));
  addEventListener("pointermove", function (e) { if (home.hidden) return; mx = e.clientX; my = e.clientY; sc.px = mx / innerWidth * 2 - 1; sc.py = my / innerHeight * 2 - 1; if (!zap) { zap = 1; requestAnimationFrame(ruh); } }, { passive: true });
  $(".svt").addEventListener("click", function (e) { if (e.target.closest("a,button,form,.ekr,h3,p")) return; sc.klac(e.clientX, e.clientY); });
  // ---- історія ночі: гортання веде час ----
  var N = [.5, .56, 1, 1, 1, 0], V = [.8, .75, .12, .12, .14, .4], li = $$(".nch-t li"), cr = $$(".nch-p i"), kur = $(".kur");
  function skrol() {
    if (home.hidden) return; var r = nch.getBoundingClientRect(), d = r.height - innerHeight, p = Math.max(0, Math.min(1, -r.top / d)), s = Math.min(5, Math.floor(p * 6)); sc.zsuv = tykho ? 0 : Math.min(1.2, scrollY / innerHeight * .5);
    cr.forEach(function (c, i) { c.style.setProperty("--p", Math.max(0, Math.min(1, p * 6 - i)).toFixed(3)); });
    if (r.top > innerHeight * .55) s = -1; if (s === stan) return; var buv = stan; stan = s;
    if (s < 0) { if (buv >= 0) sc.do(.5, .8, 900); return; }
    nch.dataset.s = s; li.forEach(function (x, i) { x.classList.toggle("on", i === s); }); sc.do(N[s], V[s], s === 2 || s === 5 ? 1700 : 900);
    clearTimeout(skrol.t); ekr.classList.remove("k1", "k2"); if (s === 3 || s === 4) { skrol.t = setTimeout(function () { ekr.classList.add("k1"); skrol.t = setTimeout(function () { ekr.classList.add("k2"); }, tykho ? 1 : 620); }, tykho ? 1 : 900); } if (s === 5) skrol.t = setTimeout(function () { ekr.classList.add("k1"); }, tykho ? 1 : 1500);
  }
  addEventListener("scroll", skrol, { passive: true }); addEventListener("resize", skrol); skrol();
  // ---- поява секцій ----
  var io = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("vyd"); io.unobserve(x.target); } }); }, { threshold: .3 }); $$(".roli, .hst, .fnl, .lih, .kin").forEach(function (s) { io.observe(s); }); $$(".rl li").forEach(function (l, i) { l.style.setProperty("--i", i); });
  // ---- картки нахиляються за мишкою ----
  if (miska && !tykho) $$(".rl li").forEach(function (l) { var k = l.firstElementChild; l.addEventListener("pointermove", function (e) { var r = l.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; k.style.setProperty("--ry", (x - .5) * 26 + "deg"); k.style.setProperty("--rx", (.5 - y) * 22 + "deg"); k.style.setProperty("--gx", x * 100 + "%"); k.style.setProperty("--gy", y * 100 + "%"); }); l.addEventListener("pointerleave", function () { k.style.setProperty("--ry", "0deg"); k.style.setProperty("--rx", "0deg"); }); });
  // ---- очі стежать за мишкою ----
  var mx = innerWidth / 2, my = innerHeight / 3, zap = 0, ochi = $$(".fnl .l-z, .ekr .l-z"), ekrO = $(".ekr"), fnl = $(".fnl");
  function ruh() { zap = 0; ochi.forEach(function (o) { var h = o.closest(".fnl") || ekrO, hr = h.getBoundingClientRect(); if (hr.bottom < 0 || hr.top > innerHeight) return; var r = o.parentNode.getBoundingClientRect(), dx = mx - r.left - r.width / 2, dy = my - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160); o.setAttribute("transform", "translate(" + (dx / d * 1.35 * k).toFixed(2) + " " + (dy / d * 1.3 * k).toFixed(2) + ")"); }); }
  if (!miska && !tykho) setInterval(function () { if (home.hidden || fnl.getBoundingClientRect().top > innerHeight) return; mx = Math.random() * innerWidth; my = Math.random() * innerHeight; ruh(); }, 1600);
  // ---- ліхтарик ----
  var lv = $(".lih-v"), lk = $(".lih-k"), zn = 0, ln = $(".lih-n"), kn = $$(".lih-b button"), chip = false;
  function sv(x, y) { var r = lk.getBoundingClientRect(); lk.style.setProperty("--x", x - r.left + "px"); lk.style.setProperty("--y", y - r.top + "px"); }
  lv.addEventListener("pointermove", function (e) { chip = true; sv(e.clientX, e.clientY); });
  lv.addEventListener("pointerdown", function (e) { chip = true; sv(e.clientX, e.clientY); });
  lv.addEventListener("scroll", function () { chip = true; var r = lk.getBoundingClientRect(); sv(innerWidth / 2, r.top + r.height * .62); }, { passive: true }); // на телефоні вулицю гортають, а промінь тримається посередині
  // поки ніхто не чіпає, промінь сам обшукує вулицю
  if (!tykho) (function blukai(t) { if (!chip && !home.hidden) { var r = lk.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) sv(innerWidth * (.5 + .34 * Math.sin(t / 2300)), r.top + r.height * (.55 + .2 * Math.sin(t / 1400))); } if (!chip) requestAnimationFrame(blukai); })(0);
  kn.forEach(function (b) {
    b.addEventListener("focus", function () { chip = true; var r = b.getBoundingClientRect(); sv(r.left + r.width / 2, r.top + r.height / 2); });
    b.addEventListener("click", function () { if (b.classList.contains("ok")) return; b.classList.add("ok"); b.disabled = true; zn++; ln.textContent = T.shN.replace("{n}", zn); ln.classList.remove("b"); void ln.offsetWidth; ln.classList.add("b"); if (zn === 3) { lk.classList.add("vse"); setTimeout(function () { var o = $(".lih-ok"); o.hidden = false; o.querySelector("button").focus({ preventScroll: true }); }, tykho ? 1 : 900); } });
  });
  return sc;
};
