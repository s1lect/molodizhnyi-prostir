/* МАФІЯ: місто, що засинає й прокидається, звуки та емблеми ролей. Усе малює сам браузер */
(function () {
  "use strict";
  var tykho = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };
  function mix(a, b, t) { var p = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }, x = p(a), y = p(b); return "rgb(" + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(",") + ")"; }
  function tri(a, b, c, t) { return t < .5 ? mix(a, b, t * 2) : mix(b, c, t * 2 - 1); }
  function zerno(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function kl(v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); }
  function gl(t) { return t * t * (3 - 2 * t); }

  // n: 0 день … 1 ніч; vikna: яка частина вікон світиться
  function Scena(cv) {
    var me = this, g = cv.getContext("2d"), W = 0, H = 0, L = [], Z = [], id = 0, t0 = performance.now(), ost = 0, pad = null;
    me.n = 1; me.vikna = .5; me.ruh = null; me.x = .72; me.y = .25; me.h = 1;
    function budynky() {
      var r = zerno(77), u = Math.max(H / 900, .55); L = [];
      [[.30, .52, 70, 130], [.22, .42, 80, 150], [.10, .27, 90, 190]].forEach(function (c, k) {
        var x = -20, row = []; while (x < W + 40) {
          var w = (c[2] + r() * (c[3] - c[2])) * u, h = (c[0] + r() * (c[1] - c[0])) * H * me.h, b = { x: x, w: w, h: h, d: r(), v: [] }, kr = 22 * u, n = Math.floor((w - 14 * u) / kr), m = Math.floor((h - 20 * u) / (kr * 1.35)), ox = (w - n * kr) / 2 + kr * .25;
          if (k > 0) for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) if (r() > .25) b.v.push([ox + i * kr, 18 * u + j * kr * 1.35, r(), r()]);
          b.kr = kr; row.push(b); x += w + (r() < .3 ? 8 * u : 0);
        } L.push(row);
      });
      Z = []; var q = zerno(31); for (var i = 0; i < Math.min(170, W / 9); i++) Z.push([q(), q() * .62, q() * 1.5 + .4, q() * 6]);
    }
    function rozmir() { var d = Math.min(devicePixelRatio || 1, 1.5), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); W = cv.width; H = cv.height; budynky(); } return true; }
    function kit(b, u, t) { // кіт на даху стежить за нічним містом
      var x = b.x + b.w * .5, y = H - b.h, s = 15 * u; g.fillStyle = "#04061C"; g.beginPath(); g.ellipse(x, y - s * .75, s * .62, s * .85, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + s * .35, y - s * 1.75, s * .5, 0, 7); g.fill();
      g.beginPath(); g.moveTo(x - s * .05, y - s * 1.9); g.lineTo(x + s * .02, y - s * 2.5); g.lineTo(x + s * .35, y - s * 2.15); g.lineTo(x + s * .7, y - s * 2.5); g.lineTo(x + s * .76, y - s * 1.9); g.fill();
      g.strokeStyle = "#04061C"; g.lineWidth = s * .22; g.lineCap = "round"; g.beginPath(); g.moveTo(x - s * .4, y - s * .15); g.quadraticCurveTo(x - s * 1.5, y - s * .1, x - s * 1.4 + Math.sin(t * 1.6) * s * .35, y - s * 1.1); g.stroke();
      if (t % 5 > .18) { g.fillStyle = "#DAF767"; g.beginPath(); g.arc(x + s * .2, y - s * 1.78, s * .08, 0, 7); g.arc(x + s * .52, y - s * 1.78, s * .08, 0, 7); g.fill(); }
    }
    function maluy(now) {
      id = requestAnimationFrame(maluy); if (now - ost < 32 || document.hidden) return; ost = now; if (!rozmir()) return;
      var t = (now - t0) / 1000, R = me.ruh; if (R) { var p = Math.min(1, (now - R.t) / R.ms); me.n = R.n0 + (R.n1 - R.n0) * gl(p); me.vikna = R.v0 + (R.v1 - R.v0) * p; if (p >= 1) me.ruh = null; }
      var n = me.n, u = Math.max(H / 900, .55), gr = g.createLinearGradient(0, 0, 0, H * .85);
      gr.addColorStop(0, tri("#2B3FD6", "#33249A", "#060925", n)); gr.addColorStop(1, tri("#A9B6FF", "#FF8870", "#22339F", n)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      var zk = kl(n, .55, 1); if (zk) Z.forEach(function (z) { g.globalAlpha = zk * (.45 + .55 * Math.abs(Math.sin(t * .7 + z[3]))); g.fillStyle = "#fff"; g.beginPath(); g.arc(z[0] * W, z[1] * H, z[2] * u * 1.2, 0, 7); g.fill(); }); g.globalAlpha = 1;
      var M = Math.min(W, H), sy = H * (me.y + (1.25 - me.y) * gl(kl(n, 0, .75))); g.fillStyle = tri("#FFC93C", "#FF9D45", "#FF5C8A", n); g.beginPath(); g.arc(W * me.x, sy, M * .15, 0, 7); g.fill();
      var mk = gl(kl(n, .45, 1)); if (mk) { var mx = W * me.x, my = H * (.8 - (.8 - me.y) * mk), mr = M * .115; var h = g.createRadialGradient(mx, my, mr * .8, mx, my, mr * 3.2); h.addColorStop(0, "rgba(218,247,103,.28)"); h.addColorStop(1, "rgba(218,247,103,0)"); g.fillStyle = h; g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8); g.fillStyle = "#F6FFD2"; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill(); g.fillStyle = "rgba(178,205,90,.45)"; [[-.35, -.25, .2], [.3, .1, .26], [-.15, .45, .14], [.38, -.45, .11]].forEach(function (k) { g.beginPath(); g.arc(mx + k[0] * mr, my + k[1] * mr, k[2] * mr, 0, 7); g.fill(); }); }
      if (zk === 1) { if (!pad && Math.random() < .004) pad = { x: W * (.1 + Math.random() * .5), y: H * Math.random() * .25, t: now }; if (pad) { var q = (now - pad.t) / 900; if (q > 1) pad = null; else { var px = pad.x + q * W * .22, py = pad.y + q * H * .16, gg = g.createLinearGradient(px, py, px - 130 * u, py - 60 * u); gg.addColorStop(0, "rgba(255,255,255," + (1 - q) + ")"); gg.addColorStop(1, "rgba(255,255,255,0)"); g.strokeStyle = gg; g.lineWidth = 2.5 * u; g.beginPath(); g.moveTo(px, py); g.lineTo(px - 130 * u, py - 60 * u); g.stroke(); } } }
      var C = [["#5366F0", "#4A2F9C", "#16217A"], ["#2434B8", "#2D1C74", "#0D1557"], ["#141F78", "#1A1150", "#060A30"]];
      L.forEach(function (row, k) {
        g.fillStyle = tri(C[k][0], C[k][1], C[k][2], n);
        row.forEach(function (b) { g.fillRect(b.x, H - b.h, b.w + 1, b.h + 2); if (k && b.d > .7) g.fillRect(b.x + b.w * .25, H - b.h - 22 * u, 3 * u, 22 * u); else if (k && b.d < .28) g.fillRect(b.x + b.w * .6, H - b.h - 13 * u, 20 * u, 13 * u); });
        if (k) row.forEach(function (b) { b.v.forEach(function (v) { var on = v[2] < me.vikna, a = kl(n, .1, .5); g.globalAlpha = on ? .25 + .75 * a : .16; g.fillStyle = on ? (v[3] > .86 ? "#FF8870" : v[3] > .76 ? "#DAF767" : "#FFC93C") : "#8496FF"; g.fillRect(b.x + v[0], H - b.h + v[1], b.kr * .5, b.kr * .72); }); }); g.globalAlpha = 1;
        if (k === 1 && n > .5) { for (var i = 0; i < 3; i++) { var fx = ((t * (7 + i * 4) * u + i * W * .4) % (W * 1.8)) - W * .4, f = g.createRadialGradient(fx, H * .84, 0, fx, H * .84, W * .34); f.addColorStop(0, "rgba(132,150,255," + .16 * kl(n, .5, 1) + ")"); f.addColorStop(1, "rgba(132,150,255,0)"); g.fillStyle = f; g.fillRect(fx - W * .34, 0, W * .68, H); } }
      });
      var kb = L[2] && L[2].filter(function (b) { return b.x > W * .12; })[0]; if (kb) kit(kb, u, t);
    }
    me.do = function (n, v, ms) { if (tykho()) ms = 1; me.ruh = { t: performance.now(), ms: ms, n0: me.n, n1: n, v0: me.vikna, v1: v }; };
    me.start = function () { if (!id) { ost = 0; id = requestAnimationFrame(maluy); } }; me.stop = function () { cancelAnimationFrame(id); id = 0; };
  }

  // ---------- Звуки ----------
  var Zv = { ac: null, g: null, v: .6 };
  Zv.init = function (ac) { if (Zv.g) return; Zv.ac = ac; Zv.g = ac.createGain(); Zv.g.gain.value = Zv.v; Zv.g.connect(ac.destination); };
  Zv.vol = function (v) { Zv.v = v; if (Zv.g) Zv.g.gain.value = v; };
  function n(f, t, d, v, type, f2) { var a = Zv.ac, o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t; o.type = type || "sine"; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d); g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + Math.min(.03, d / 4)); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g); g.connect(Zv.g); o.start(s); o.stop(s + d + .05); }
  var G = {
    sleep: function () { [392, 330, 262, 196].forEach(function (f, i) { n(f, i * .55, 2.6, .14); n(f / 2, i * .55, 3, .08, "triangle"); }); n(98, 2.2, 4, .16); },
    wake: function () { [262, 330, 392, 523, 659].forEach(function (f, i) { n(f, i * .2, 1.6, .12); n(f * 2, i * .2 + .04, 1, .035); }); },
    eyes: function () { n(180, 0, .7, .1, "sine", 420); n(523, .35, .9, .05); },
    deal: function () { n(900, 0, .12, .05, "triangle", 300); n(330, .12, .9, .1); n(415, .2, .9, .08); },
    aim: function () { n(520, 0, .09, .07, "triangle"); }, pick: function () { n(440, 0, .12, .1, "triangle"); n(660, .09, .3, .1, "triangle"); },
    yes: function () { [523, 659, 784].forEach(function (f, i) { n(f, i * .1, .7, .12); }); }, no: function () { n(330, 0, .3, .12, "triangle"); n(233, .2, .7, .12, "triangle"); },
    kill: function () { n(140, 0, 1.4, .4, "sine", 38); n(311, .5, 2.2, .07); n(370, .5, 2.2, .06); n(220, .5, 2.6, .08); }, vote: function () { n(196, 0, .5, .14); n(294, .14, .9, .12); },
    win: function () { [392, 523, 659, 784, 1047].forEach(function (f, i) { n(f, i * .14, 1.2, .12); n(f / 2, i * .14, 1.2, .06, "triangle"); }); }, mwin: function () { [220, 262, 311, 440].forEach(function (f, i) { n(f, i * .28, 2, .13, "triangle"); }); n(55, 0, 3.4, .25); }, time: function () { n(784, 0, .16, .09); n(784, .24, .16, .09); }, join: function () { n(440, 0, .14, .06); n(587, .1, .25, .06); }
  };
  Zv.play = function (k) { if (Zv.ac && Zv.v > 0 && Zv.ac.state === "running") try { G[k](); } catch (e) {} };

  // ---------- Емблеми ролей ----------
  var HAT = '<path d="M27 47c2-21 8-30 16-27 4 1.500 6 4 7 4s3-2.500 7-4c8-3 14 6 16 27z" fill="{a}"/><path d="M25.500 41h49l1.500 8h-52z" fill="{b}"/><path d="M8 50c9-5 25-6 42-6s33 1 42 6c-5 8-22 12-42 12S13 58 8 50z" fill="{a}"/>';
  var ART = {
    civ: ["#8FE0C6", "#1B2559", '<path d="M50 14 12 46h9v38h58V46h9z" fill="#1B2559"/><path d="M50 26 29 44v32h42V44z" fill="#fff"/><path d="M50 70c-13-8-17-14-14-20 3-5 10-5 14 1 4-6 11-6 14-1 3 6-1 12-14 20z" fill="#FF5C8A"/><path d="M66 20h8v14l-8-7z" fill="#1B2559"/>'],
    maf: ["#FF5C8A", "#0D1446", HAT.replace(/\{a\}/g, "#0D1446").replace(/\{b\}/g, "#fff") + '<path d="M22 66c10-4 20-3 28 1 8-4 18-5 28-1-1 13-8 20-17 19-6-1-9-5-11-10-2 5-5 9-11 10-9 1-16-6-17-19z" fill="#0D1446"/><path d="M30 71c5-2 10-1 13 2-3 4-10 4-13-2zM70 71c-5-2-10-1-13 2 3 4 10 4 13-2z" fill="#fff"/>'],
    don: ["#FFC93C", "#0D1446", HAT.replace(/\{a\}/g, "#0D1446").replace(/\{b\}/g, "#FF5C8A") + '<path d="M33 70l9 8 8-13 8 13 9-8-4 20H37z" fill="#0D1446"/><circle cx="50" cy="82" r="3.500" fill="#FF5C8A"/><circle cx="33" cy="69" r="3" fill="#0D1446"/><circle cx="67" cy="69" r="3" fill="#0D1446"/><circle cx="50" cy="64" r="3" fill="#0D1446"/>'],
    cop: ["#0D1446", "#DAF767", '<path d="M50 8l9 12 15-4 1 15 14 6-8 13 8 13-14 6-1 15-15-4-9 12-9-12-15 4-1-15-14-6 8-13-8-13 14-6 1-15 15 4z" fill="#DAF767"/><circle cx="46" cy="46" r="16" fill="#fff" stroke="#2B3FD6" stroke-width="6"/><path d="M58 58l14 14" stroke="#2B3FD6" stroke-width="8" stroke-linecap="round"/><path d="M38 44c1-5 5-7 9-7" stroke="#2B3FD6" stroke-width="3.500" stroke-linecap="round" fill="none"/>'],
    doc: ["#fff", "#2B3FD6", '<path d="M36 30v-7c0-5 3-8 8-8h12c5 0 8 3 8 8v7" fill="none" stroke="#1B2559" stroke-width="6"/><rect x="12" y="30" width="76" height="52" rx="12" fill="#2B3FD6"/><path d="M50 74c-15-9-20-17-16-24 4-6 12-5 16 2 4-7 12-8 16-2 4 7-1 15-16 24z" fill="#fff"/><path d="M50 50v14M43 57h14" stroke="#FF5C8A" stroke-width="5" stroke-linecap="round"/>']
  };
  function emblema(r) { var a = ART[r] || ART.civ; return '<svg viewBox="0 0 100 100" aria-hidden="true">' + a[2] + "</svg>"; }
  window.MIASTO = { Scena: Scena, Zv: Zv, emblema: emblema, ART: ART, tykho: tykho };
})();
