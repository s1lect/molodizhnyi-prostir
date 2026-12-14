/* РУХ: спільний моушн-дизайн підсторінок «Повір у себе».
   data-split      — заголовок з'являється слово за словом з-під маски
   data-ruh        — блок плавно з'являється, коли доскролили (значення: up | tilt | zoom | left | right)
   data-tilt       — картка нахиляється за курсором і має відблиск
   .btn            — «магнітні» кнопки
   RUH.flip(box, fn)    — плавна перестановка карток (фільтри, сортування)
   RUH.burst(x, y, o)   — вибух частинок (сердечка, конфеті)
   RUH.count(el, to)    — число, що «набігає»
   Усе вимикається, якщо в системі ввімкнено «менше руху». */
(function () {
  "use strict";
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(pointer: fine)").matches;
  document.documentElement.classList.add("ruh");
  if (calm) document.documentElement.classList.add("ruh-calm");

  function split(h) {
    if (h.dataset.splitDone) return; h.dataset.splitDone = "1";
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var o = document.createElement("span"); o.className = "sw";
            var i = document.createElement("span"); i.textContent = w; i.style.setProperty("--i", n++);
            o.appendChild(i); frag.appendChild(o);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(h);
  }

  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: .08 }) : null;
  function reveal(el) {
    if (el.dataset.ruhDone) return; el.dataset.ruhDone = "1";
    if (!el.style.getPropertyValue("--ri") && el.parentNode) {
      var sib = Array.prototype.filter.call(el.parentNode.children, function (x) { return x.hasAttribute("data-ruh"); });
      el.style.setProperty("--ri", Math.min(sib.indexOf(el), 14));
    }
    if (!io || calm) el.classList.add("in"); else io.observe(el);
  }

  function tilt(el) {
    if (el.dataset.tiltDone || !fine || calm) return; el.dataset.tiltDone = "1";
    var raf = 0;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        el.style.setProperty("--rx", ((.5 - y) * 10).toFixed(2) + "deg");
        el.style.setProperty("--ry", ((x - .5) * 12).toFixed(2) + "deg");
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        el.classList.add("tilting");
      });
    });
    el.addEventListener("pointerleave", function () { cancelAnimationFrame(raf); el.classList.remove("tilting"); el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
  }

  function magnet(b) {
    if (b.dataset.magDone || !fine || calm) return; b.dataset.magDone = "1";
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      b.style.translate = ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + "px " + ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + "px";
    });
    b.addEventListener("pointerleave", function () { b.style.translate = ""; });
  }

  function scan(root) {
    (root || document).querySelectorAll("[data-split]").forEach(split);
    (root || document).querySelectorAll("[data-ruh]").forEach(reveal);
    (root || document).querySelectorAll("[data-tilt]").forEach(tilt);
    (root || document).querySelectorAll(".btn").forEach(magnet);
  }

  // FLIP: запам'ятати позиції → змінити DOM → анімувати з старих місць у нові
  function flip(box, mutate) {
    var before = new Map();
    Array.prototype.forEach.call(box.children, function (c) { if (c.dataset.key) before.set(c.dataset.key, c.getBoundingClientRect()); });
    mutate();
    scan(box);
    if (calm) return;
    Array.prototype.forEach.call(box.children, function (c, i) {
      var b = before.get(c.dataset.key), a = c.getBoundingClientRect();
      if (!c.animate) return;
      if (b) {
        var dx = b.left - a.left, dy = b.top - a.top;
        if (dx || dy) c.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.2,.8,.2,1)" });
      } else {
        c.classList.add("in");
        c.animate([{ opacity: 0, transform: "scale(.6) rotate(-6deg)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: Math.min(i, 10) * 35, easing: "cubic-bezier(.3,1.4,.5,1)", fill: "backwards" });
      }
    });
  }

  function burst(x, y, o) {
    o = o || {};
    if (calm) return;
    var items = o.emoji || ["💛", "💖", "✨", "💜", "💚"], n = o.n || 16, cols = o.colors;
    for (var i = 0; i < n; i++) {
      var p = document.createElement("span"); p.className = "ruh-p";
      if (cols) { p.style.background = cols[i % cols.length]; p.classList.add("conf"); }
      else p.textContent = items[i % items.length];
      p.style.left = x + "px"; p.style.top = y + "px";
      document.body.appendChild(p);
      var ang = Math.random() * Math.PI * 2, dist = (o.dist || 90) * (.5 + Math.random()), dy = -(o.lift || 60) * Math.random();
      var an = p.animate([
        { transform: "translate(-50%,-50%) scale(.3) rotate(0)", opacity: 1 },
        { transform: "translate(calc(-50% + " + (Math.cos(ang) * dist).toFixed(0) + "px), calc(-50% + " + (Math.sin(ang) * dist + dy).toFixed(0) + "px)) scale(" + (.8 + Math.random() * .7).toFixed(2) + ") rotate(" + ((Math.random() - .5) * 260).toFixed(0) + "deg)", opacity: 1, offset: .65 },
        { transform: "translate(calc(-50% + " + (Math.cos(ang) * dist * 1.1).toFixed(0) + "px), calc(-50% + " + (Math.sin(ang) * dist + 80).toFixed(0) + "px)) scale(.6)", opacity: 0 }
      ], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.3,1)" });
      an.onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }
  function confetti() {
    var w = innerWidth;
    for (var k = 0; k < 4; k++) burst(w * (.2 + k * .2), innerHeight * .35, { colors: ["#FFC93C", "#FF5C8A", "#8FE0C6", "#DAF767", "#2B3FD6", "#FF8870"], n: 26, dist: 220, lift: 160 });
  }

  function count(el, to, ms) {
    to = +to || 0;
    if (calm || !to) { el.textContent = to.toLocaleString("uk-UA"); return; }
    var t0 = performance.now(); ms = ms || 1300;
    (function s(t) { var k = Math.min(1, (t - t0) / ms); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))).toLocaleString("uk-UA"); if (k < 1) requestAnimationFrame(s); })(t0);
  }

  // нові елементи, які малює JS, теж отримують рух
  if ("MutationObserver" in window) {
    var pend = false;
    new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; scan(); }); })
      .observe(document.documentElement, { childList: true, subtree: true });
  }
  // м'яке світло за курсором у героях
  if (fine && !calm) document.addEventListener("pointermove", function (e) {
    document.documentElement.style.setProperty("--cx", e.clientX + "px");
    document.documentElement.style.setProperty("--cy", e.clientY + "px");
  }, { passive: true });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { scan(); }); else scan();
  window.RUH = { scan: scan, flip: flip, burst: burst, confetti: confetti, count: count, split: split };
})();

/* Пігулки-фільтри з підкладкою, що перепливає між кнопками */
(function () {
  function place(box) {
    var on = box.querySelector('button[aria-pressed="true"]'), bg = box.querySelector(".pill-bg");
    if (!bg) { bg = document.createElement("i"); bg.className = "pill-bg"; box.insertBefore(bg, box.firstChild); }
    if (!on) { bg.style.width = 0; return; }
    bg.style.left = on.offsetLeft + "px"; bg.style.top = on.offsetTop + "px"; bg.style.width = on.offsetWidth + "px"; bg.style.height = on.offsetHeight + "px";
  }
  function all() { document.querySelectorAll(".pills").forEach(place); }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".pills")) requestAnimationFrame(all); });
  window.addEventListener("resize", all);
  if ("MutationObserver" in window) new MutationObserver(function () { requestAnimationFrame(all); }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"], childList: true });
  window.RUH && (window.RUH.pills = all);
})();
