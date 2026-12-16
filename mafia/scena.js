/* МАФІЯ: місто, що засинає й прокидається, звуки та емблеми ролей. Усе малює сам браузер */
(function () {
  "use strict";
  var tykho = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };
  function mix(a, b, t) { var p = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }, x = p(a), y = p(b); return "rgb(" + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(",") + ")"; }
  function tri(a, b, c, t) { return t < .5 ? mix(a, b, t * 2) : mix(b, c, t * 2 - 1); }
  function zerno(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function kl(v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); }
  function gl(t) { return t * t * (3 - 2 * t); }

  // n: 0 день … .5 захід сонця … 1 ніч; vikna: яка частина вікон світиться; px/py: куди дивиться мишка (-1…1)
  function Scena(cv) {
    var me = this, g = cv.getContext("2d"), W = 0, H = 0, L = [], Z = [], A = [], id = 0, t0 = performance.now(), ost = 0, pad = null, u = 1, sx = 0, sy0 = 0;
    me.n = 1; me.vikna = .5; me.ruh = null; me.x = .72; me.y = .25; me.h = 1; me.px = 0; me.py = 0; me.vul = false; me.zsuv = 0;
    function budynky() {
      var r = zerno(77); u = Math.max(H / 900, .55); L = [];
      [[.30, .52, 70, 130], [.22, .42, 80, 150], [.10, .27, 90, 190]].forEach(function (c, k) {
        var x = -80 * u, row = []; while (x < W + 100 * u) {
          var w = (c[2] + r() * (c[3] - c[2])) * u, h = (c[0] + r() * (c[1] - c[0])) * H * me.h, b = { x: x, w: w, h: h, d: r(), e: r(), v: [] }, kr = 22 * u, n = Math.floor((w - 14 * u) / kr), m = Math.floor((h - 20 * u) / (kr * 1.35)), ox = (w - n * kr) / 2 + kr * .25;
          if (k > 0) for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) if (r() > .25) b.v.push([ox + i * kr, 18 * u + j * kr * 1.35, r(), r(), 0]);
          b.kr = kr; row.push(b); x += w + (r() < .3 ? 8 * u : 0);
        } L.push(row);
      });
      Z = []; var q = zerno(31); for (var i = 0; i < Math.min(170, W / 9); i++) Z.push([q(), q() * .62, q() * 1.5 + .4, q() * 6]);
      A = []; for (i = 0; i < 5; i++) A.push({ x: q(), y: .1 + q() * .34, s: .6 + q() * .9, v: .004 + q() * .006 });
    }
    function rozmir() { var d = Math.min(devicePixelRatio || 1, 1.5), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); W = cv.width; H = cv.height; budynky(); } return true; }
    function kolo(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    // кіт на даху стежить за містом і за вашою мишкою
    function kit(b, t, dx) {
      var x = b.x + b.w * .5 + dx, y = H - b.h - (me.vul ? H * .035 : 0), s = 17 * u, c = "#04061C", hx = x + s * .35 + sx * s * .18; g.fillStyle = c; g.beginPath(); g.ellipse(x, y - s * .75, s * .62, s * .85, 0, 0, 7); g.fill(); kolo(hx, y - s * 1.75, s * .5);
      [-1, 1].forEach(function (k) { var a = k * .26 * s, w = Math.sin(t * 9) > .2 && t % 7 < .5 && k > 0 ? s * .12 : 0; g.beginPath(); g.moveTo(hx + a - s * .2, y - s * 2); g.lineTo(hx + a * 1.35 + w, y - s * 2.55); g.lineTo(hx + a + s * .2, y - s * 2); g.fill(); });
      g.strokeStyle = c; g.lineWidth = s * .22; g.lineCap = "round"; g.beginPath(); g.moveTo(x - s * .4, y - s * .15); g.quadraticCurveTo(x - s * 1.5, y - s * .1, x - s * 1.4 + Math.sin(t * 1.6) * s * .4, y - s * 1.15); g.stroke();
      if (t % 5 > .18) { g.fillStyle = "#DAF767"; [-.17, .17].forEach(function (k) { kolo(hx + k * s + sx * s * .1, y - s * 1.78 + sy0 * s * .08, s * .1); }); }
    }
    function khmara(x, y, s) { g.beginPath(); [[0, 0, 26], [30, -12, 34], [66, -4, 28], [94, 4, 18], [-24, 6, 16]].forEach(function (c) { g.moveTo(x + c[0] * s + c[2] * s, y + c[1] * s); g.arc(x + c[0] * s, y + c[1] * s, c[2] * s, 0, 7); }); g.rect(x - 24 * s, y + 4 * s, 120 * s, 18 * s); g.fill(); }
    function vulytsia(t, n) { // ліхтарі й машини внизу
      var y = H * .965, ni = kl(n, .35, .8); g.fillStyle = "#04061C"; g.fillRect(0, y, W, H - y + 2); g.fillStyle = "rgba(255,201,60,.5)"; for (var d = 0; d < W; d += 64 * u) g.fillRect(d, y + (H - y) * .5, 30 * u, 2 * u);
      var kr = 310 * u, off = (-sx * 34 * u) % kr; for (var x = off - kr; x < W + kr; x += kr) { var lx = x + 90 * u, ly = y - 104 * u; if (ni) { var lg = g.createRadialGradient(lx + 22 * u, ly, 0, lx + 22 * u, ly, 130 * u); lg.addColorStop(0, "rgba(255,201,60," + .5 * ni + ")"); lg.addColorStop(1, "rgba(255,201,60,0)"); g.fillStyle = lg; g.beginPath(); g.moveTo(lx + 15 * u, ly); g.lineTo(lx - 46 * u, y); g.lineTo(lx + 90 * u, y); g.lineTo(lx + 30 * u, ly); g.fill(); } g.strokeStyle = "#04061C"; g.lineWidth = 5 * u; g.beginPath(); g.moveTo(lx, y); g.lineTo(lx, ly + 8 * u); g.quadraticCurveTo(lx, ly - 4 * u, lx + 22 * u, ly - 3 * u); g.stroke(); g.fillStyle = ni > .1 ? "#FFE9A8" : "#04061C"; g.beginPath(); g.ellipse(lx + 23 * u, ly + 1 * u, 10 * u, 4.5 * u, 0, 0, 7); g.fill(); }
      [["#FF5C8A", 95, 1, 0], ["#DAF767", 130, -1, .4], ["#FFC93C", 74, 1, .7]].forEach(function (c) { var sp = W + 500 * u, cx = ((t * c[1] * u + c[3] * sp) % sp) - 250 * u; if (c[2] < 0) cx = W - cx; var f = c[2], cy = y + (f > 0 ? 8 : 1) * u; if (ni) { var hg = g.createLinearGradient(cx + f * 34 * u, 0, cx + f * 190 * u, 0); hg.addColorStop(0, "rgba(255,240,190," + .5 * ni + ")"); hg.addColorStop(1, "rgba(255,240,190,0)"); g.fillStyle = hg; g.beginPath(); g.moveTo(cx + f * 34 * u, cy - 9 * u); g.lineTo(cx + f * 190 * u, cy - 24 * u); g.lineTo(cx + f * 190 * u, cy + 10 * u); g.lineTo(cx + f * 34 * u, cy - 3 * u); g.fill(); }
        g.fillStyle = c[0]; g.beginPath(); g.roundRect ? g.roundRect(cx - 36 * u, cy - 16 * u, 72 * u, 15 * u, 6 * u) : g.rect(cx - 36 * u, cy - 16 * u, 72 * u, 15 * u); g.fill(); g.beginPath(); g.moveTo(cx - 22 * u, cy - 15 * u); g.lineTo(cx - 13 * u, cy - 28 * u); g.lineTo(cx + 12 * u, cy - 28 * u); g.lineTo(cx + 22 * u, cy - 15 * u); g.fill(); g.fillStyle = "#0D1446"; g.beginPath(); g.moveTo(cx - 15 * u, cy - 16 * u); g.lineTo(cx - 9 * u, cy - 25 * u); g.lineTo(cx + 9 * u, cy - 25 * u); g.lineTo(cx + 15 * u, cy - 16 * u); g.fill(); g.fillStyle = "#04061C"; kolo(cx - 20 * u, cy, 6.5 * u); kolo(cx + 20 * u, cy, 6.5 * u); g.fillStyle = "#8496FF"; kolo(cx - 20 * u, cy, 2.5 * u); kolo(cx + 20 * u, cy, 2.5 * u); });
    }
    me.kadr = function (now) {
      if (!rozmir()) return; now = now || performance.now(); var t = (now - t0) / 1000, R = me.ruh; if (R) { var p = Math.min(1, (now - R.t) / R.ms); me.n = R.n0 + (R.n1 - R.n0) * gl(p); me.vikna = R.v0 + (R.v1 - R.v0) * p; if (p >= 1) me.ruh = null; }
      sx += (me.px - sx) * .07; sy0 += (me.py - sy0) * .07;
      var n = me.n, gr = g.createLinearGradient(0, 0, 0, H * .85); gr.addColorStop(0, tri("#2B3FD6", "#33249A", "#060925", n)); gr.addColorStop(.6, tri("#6C7DF2", "#B2459A", "#131E6B", n)); gr.addColorStop(1, tri("#A9B6FF", "#FF8870", "#22339F", n)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      var zk = kl(n, .45, 1); if (zk) Z.forEach(function (z) { g.globalAlpha = zk * (.45 + .55 * Math.abs(Math.sin(t * .7 + z[3]))); g.fillStyle = "#fff"; kolo(z[0] * W - sx * 8 * u * z[2], z[1] * H, z[2] * u * 1.2); }); g.globalAlpha = 1;
      var M = Math.min(W, H), sxx = W * me.x - sx * 14 * u, sy = H * (me.y + (1.25 - me.y) * gl(kl(n, 0, .95))); if (sy < H * 1.2) { var sr = M * .16, hs = g.createRadialGradient(sxx, sy, sr * .6, sxx, sy, sr * 3.4); hs.addColorStop(0, "rgba(255,201,60,.5)"); hs.addColorStop(1, "rgba(255,136,112,0)"); g.fillStyle = hs; g.fillRect(sxx - sr * 4, sy - sr * 4, sr * 8, sr * 8); g.fillStyle = tri("#FFC93C", "#FFC93C", "#FF5C8A", n); kolo(sxx, sy, sr); }
      var mk = gl(kl(n, .55, 1)); if (mk) { var mx = sxx, my = H * (.8 - (.8 - me.y) * mk), mr = M * .115; var h = g.createRadialGradient(mx, my, mr * .8, mx, my, mr * 3.2); h.addColorStop(0, "rgba(218,247,103,.28)"); h.addColorStop(1, "rgba(218,247,103,0)"); g.fillStyle = h; g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8); g.fillStyle = "#F6FFD2"; kolo(mx, my, mr); g.fillStyle = "rgba(178,205,90,.45)"; [[-.35, -.25, .2], [.3, .1, .26], [-.15, .45, .14], [.38, -.45, .11]].forEach(function (k) { kolo(mx + k[0] * mr, my + k[1] * mr, k[2] * mr); }); }
      g.fillStyle = tri("#FFFFFF", "#FFB59E", "#2A3AA8", n); A.forEach(function (a, i) { g.globalAlpha = n < .2 ? .32 : n < .6 ? .45 : .3; khmara(((a.x + t * a.v) % 1.3 - .15) * W - sx * (12 + i * 5) * u, a.y * H, a.s * u); }); g.globalAlpha = 1;
      if (zk > .9) { if (!pad && Math.random() < .006) pad = { x: W * (.1 + Math.random() * .5), y: H * Math.random() * .25, t: now }; if (pad) { var q = (now - pad.t) / 900; if (q > 1 || q < 0) pad = null; else { var px = pad.x + q * W * .22, py = pad.y + q * H * .16, gg = g.createLinearGradient(px, py, px - 130 * u, py - 60 * u); gg.addColorStop(0, "rgba(255,255,255," + (1 - q) + ")"); gg.addColorStop(1, "rgba(255,255,255,0)"); g.strokeStyle = gg; g.lineWidth = 2.5 * u; g.beginPath(); g.moveTo(px, py); g.lineTo(px - 130 * u, py - 60 * u); g.stroke(); } } }
      var C = [["#5366F0", "#8A3A9E", "#16217A"], ["#2434B8", "#4B2488", "#0D1557"], ["#141F78", "#1F1258", "#060A30"]], bas = me.vul ? H * .035 : 0;
      L.forEach(function (row, k) {
        var dx = -sx * [10, 22, 40][k] * u, dy = me.zsuv * [10, 26, 46][k] * u - bas; g.fillStyle = tri(C[k][0], C[k][1], C[k][2], n);
        row.forEach(function (b) { var x = b.x + dx, y = H - b.h + dy; g.fillRect(x, y, b.w + 1, b.h + 60 * u + bas); if (k && b.d > .7) { g.fillRect(x + b.w * .25, y - 22 * u, 3 * u, 22 * u); } else if (k && b.d < .28) g.fillRect(x + b.w * .6, y - 13 * u, 20 * u, 13 * u); else if (k === 1 && b.d < .42) { g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + b.w / 2, y - 24 * u); g.lineTo(x + b.w, y + 1); g.fill(); } else if (k && b.d > .55 && b.d < .62) { g.fillRect(x + b.w * .3, y - 26 * u, 26 * u, 18 * u); g.fillRect(x + b.w * .3 + 3 * u, y - 10 * u, 3 * u, 11 * u); g.fillRect(x + b.w * .3 + 20 * u, y - 10 * u, 3 * u, 11 * u); } });
        if (k && n > .4) { g.fillStyle = "#FF5C8A"; row.forEach(function (b) { if (b.d > .7 && Math.sin(t * 2.4 + b.e * 9) > .3) kolo(b.x + dx + b.w * .25 + 1.5 * u, H - b.h + dy - 24 * u, 2.6 * u); }); }
        if (k) row.forEach(function (b) { b.v.forEach(function (v) {
          var mig = v[3] > .93 ? Math.sin(t * .35 + v[2] * 40) > 0 : true, on = v[4] ? v[4] > 0 : v[2] < me.vikna && mig, a = kl(n, .1, .5), x = b.x + dx + v[0], y = H - b.h + dy + v[1], w = b.kr * .5, h = b.kr * .72; g.globalAlpha = on ? .3 + .7 * a : .16; g.fillStyle = on ? (v[3] > .86 ? "#FF8870" : v[3] > .76 ? "#DAF767" : "#FFC93C") : "#8496FF"; g.fillRect(x, y, w, h);
          if (on && v[2] < .07) { g.globalAlpha = .8; g.fillStyle = "#1B1250"; var kx = x + w * (.5 + Math.sin(t * .8 + v[3] * 20) * .12); g.beginPath(); g.arc(kx, y + h * .52, w * .2, 0, 7); g.fill(); g.beginPath(); g.ellipse(kx, y + h, w * .34, h * .3, 0, Math.PI, 0); g.fill(); } }); }); g.globalAlpha = 1;
        if (k === 1 && n > .5) for (var i = 0; i < 3; i++) { var fx = ((t * (7 + i * 4) * u + i * W * .4) % (W * 1.8)) - W * .4, f = g.createRadialGradient(fx, H * .84, 0, fx, H * .84, W * .34); f.addColorStop(0, "rgba(132,150,255," + .16 * kl(n, .5, 1) + ")"); f.addColorStop(1, "rgba(132,150,255,0)"); g.fillStyle = f; g.fillRect(fx - W * .34, 0, W * .68, H); }
        if (k === 2) { var kb = row.filter(function (b) { return b.x > W * (me.kit || .12); })[0]; if (kb) kit(kb, t, dx); }
      });
      if (me.vul) vulytsia(t, n);
    };
    function cykl(now) { id = requestAnimationFrame(cykl); if (now - ost < 30 || document.hidden) return; ost = now; me.kadr(now); }
    // клацнути по вікну: світло вмикається або гасне
    me.klac = function (cx, cy) { var r = cv.getBoundingClientRect(), d = cv.width / r.width, x = (cx - r.left) * d, y = (cy - r.top) * d, bas = me.vul ? H * .035 : 0; for (var k = 2; k > 0; k--) for (var i = 0; i < L[k].length; i++) { var b = L[k][i], bx = b.x - sx * [10, 22, 40][k] * u, by = H - b.h + me.zsuv * [10, 26, 46][k] * u - bas; if (x < bx || x > bx + b.w || y < by) continue; for (var j = 0; j < b.v.length; j++) { var v = b.v[j]; if (x > bx + v[0] - 5 * u && x < bx + v[0] + b.kr * .5 + 5 * u && y > by + v[1] - 5 * u && y < by + v[1] + b.kr * .72 + 5 * u) { v[4] = (v[4] ? v[4] > 0 : v[2] < me.vikna) ? -1 : 1; return true; } } return false; } return false; };
    me.do = function (n, v, ms) { if (tykho()) ms = 1; me.ruh = { t: performance.now(), ms: ms, n0: me.n, n1: n, v0: me.vikna, v1: v }; };
    me.start = function () { if (!id) { ost = 0; id = requestAnimationFrame(cykl); } }; me.stop = function () { cancelAnimationFrame(id); id = 0; };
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
  var HAT = '<g class="e-k"><path d="M27 47c2-21 8-30 16-27 4 1.500 6 4 7 4s3-2.500 7-4c8-3 14 6 16 27z" fill="{a}"/><path d="M25.500 41h49l1.500 8h-52z" fill="{b}"/><path d="M8 50c9-5 25-6 42-6s33 1 42 6c-5 8-22 12-42 12S13 58 8 50z" fill="{a}"/></g>';
  var ART = {
    civ: ["#8FE0C6", "#1B2559", '<path d="M50 14 12 46h9v38h58V46h9z" fill="#1B2559"/><path d="M50 26 29 44v32h42V44z" fill="#fff"/><path class="e-s" d="M50 70c-13-8-17-14-14-20 3-5 10-5 14 1 4-6 11-6 14-1 3 6-1 12-14 20z" fill="#FF5C8A"/><path d="M66 20h8v14l-8-7z" fill="#1B2559"/>'],
    maf: ["#FF5C8A", "#0D1446", HAT.replace(/\{a\}/g, "#0D1446").replace(/\{b\}/g, "#fff") + '<path d="M22 66c10-4 20-3 28 1 8-4 18-5 28-1-1 13-8 20-17 19-6-1-9-5-11-10-2 5-5 9-11 10-9 1-16-6-17-19z" fill="#0D1446"/><path d="M30 71c5-2 10-1 13 2-3 4-10 4-13-2zM70 71c-5-2-10-1-13 2 3 4 10 4 13-2z" fill="#fff"/>'],
    don: ["#FFC93C", "#0D1446", HAT.replace(/\{a\}/g, "#0D1446").replace(/\{b\}/g, "#FF5C8A") + '<g class="e-c"><path d="M33 70l9 8 8-13 8 13 9-8-4 20H37z" fill="#0D1446"/><circle cx="50" cy="82" r="3.500" fill="#FF5C8A"/><circle cx="33" cy="69" r="3" fill="#0D1446"/><circle cx="67" cy="69" r="3" fill="#0D1446"/><circle cx="50" cy="64" r="3" fill="#0D1446"/></g>'],
    cop: ["#0D1446", "#DAF767", '<path d="M50 8l9 12 15-4 1 15 14 6-8 13 8 13-14 6-1 15-15-4-9 12-9-12-15 4-1-15-14-6 8-13-8-13 14-6 1-15 15 4z" fill="#DAF767" class="e-z"/><g class="e-l"><circle cx="46" cy="46" r="16" fill="#fff" stroke="#2B3FD6" stroke-width="6"/><path d="M58 58l14 14" stroke="#2B3FD6" stroke-width="8" stroke-linecap="round"/><path d="M38 44c1-5 5-7 9-7" stroke="#2B3FD6" stroke-width="3.500" stroke-linecap="round" fill="none"/></g>'],
    doc: ["#fff", "#2B3FD6", '<path d="M36 30v-7c0-5 3-8 8-8h12c5 0 8 3 8 8v7" fill="none" stroke="#1B2559" stroke-width="6"/><rect x="12" y="30" width="76" height="52" rx="12" fill="#2B3FD6"/><g class="e-s"><path d="M50 74c-15-9-20-17-16-24 4-6 12-5 16 2 4-7 12-8 16-2 4 7-1 15-16 24z" fill="#fff"/><path d="M50 50v14M43 57h14" stroke="#FF5C8A" stroke-width="5" stroke-linecap="round"/></g>']
  };
  function emblema(r) { var a = ART[r] || ART.civ; return '<svg viewBox="0 0 100 100" aria-hidden="true">' + a[2] + "</svg>"; }
  // ---------- Люди у віконцях (для головної) ----------
  var LIUDY = [
    { b: "#FFC93C", s: "#F2C3A0", o: "#2B3FD6", h: "#2A1A3E", zad: '<path d="M60 22c2-13 38-13 40 0 5 9 5 26 2 34H58c-3-8-3-25 2-34z" fill="{h}"/>', per: '<path d="M62 37c0-18 34-20 36 0-9-3-14-7-18-12-4 6-10 10-18 12z" fill="{h}"/><path d="M60 40a20 20 0 0 1 40 0" fill="none" stroke="#FF5C8A" stroke-width="4"/><rect x="56" y="36" width="8" height="14" rx="4" fill="#FF5C8A"/><rect x="96" y="36" width="8" height="14" rx="4" fill="#FF5C8A"/>', f: '<rect x="12" y="10" width="26" height="30" rx="2" fill="#FFDC7C"/><path d="M12 30l9-9 8 8 5-4 4 5v10H12z" fill="#FF8870"/>' },
    { b: "#8FE0C6", s: "#E0A67E", o: "#FF8870", h: "#5B3420", zad: "", per: '<g fill="{h}"><circle cx="66" cy="27" r="8"/><circle cx="74" cy="20" r="9"/><circle cx="85" cy="19" r="9"/><circle cx="94" cy="26" r="8"/><circle cx="80" cy="25" r="9"/><circle cx="63" cy="35" r="5"/><circle cx="97" cy="35" r="5"/></g>', f: '<path d="M128 90V58h18v32z" fill="#1B2559"/><path d="M137 58c-12-6-12-20-8-26 2 8 5 10 8 14 2-8 6-12 12-14 2 10-2 20-12 26z" fill="#3E9B6E"/>' },
    { b: "#FF8870", s: "#F7D2B5", o: "#0D1446", h: "#C2481E", zad: '<circle cx="80" cy="15" r="9" fill="{h}"/>', per: '<path d="M62 38c-2-21 38-23 36 0-5-8-11-12-18-12s-13 4-18 12z" fill="{h}"/><circle cx="68" cy="46" r="1" fill="#C2481E"/><circle cx="71" cy="48" r="1" fill="#C2481E"/><circle cx="92" cy="46" r="1" fill="#C2481E"/><circle cx="89" cy="48" r="1" fill="#C2481E"/>', f: '<rect x="8" y="22" width="40" height="4" fill="#B4304A"/><rect x="12" y="8" width="5" height="14" fill="#2B3FD6"/><rect x="19" y="6" width="6" height="16" fill="#FFC93C"/><rect x="27" y="10" width="5" height="12" fill="#8FE0C6"/><path d="M38 22l3-13 5 1-3 12z" fill="#fff"/>' },
    { b: "#8496FF", s: "#EBB48C", o: "#FFC93C", h: "#3A2617", zad: "", per: '<path d="M61 33c0-24 38-24 38 0z" fill="#2B3FD6"/><rect x="59" y="30" width="42" height="7" rx="3.500" fill="#1B2559"/><circle cx="80" cy="12" r="5" fill="#fff"/><path d="M65 47c1 16 29 16 30 0 2 20-8 24-15 24s-17-4-15-24z" fill="{h}"/>', f: '<circle cx="134" cy="24" r="15" fill="#FFC93C"/><path d="M134 14v10l7 4" stroke="#1B2559" stroke-width="2.500" fill="none" stroke-linecap="round"/>' },
    { b: "#DAF767", s: "#F5C9AB", o: "#FF5C8A", h: "#E9B44C", zad: '<path d="M60 28c2-18 38-18 40 0 2 14 6 34 2 50H58c-4-16 0-36 2-50z" fill="{h}"/>', per: '<path d="M62 38c0-20 22-20 24-16 8 1 12 8 12 16-10-2-16-6-19-11-3 6-9 10-17 11z" fill="{h}"/>', f: '<path d="M8 8h34M12 8v7M20 8v7M28 8v7M36 8v7" stroke="#1B2559" stroke-width="1.500"/><circle cx="12" cy="18" r="3" fill="#FF8870"/><circle cx="20" cy="18" r="3" fill="#FFC93C"/><circle cx="28" cy="18" r="3" fill="#8FE0C6"/><circle cx="36" cy="18" r="3" fill="#FF5C8A"/>' },
    { b: "#FF5C8A", s: "#D99A6C", o: "#2B3FD6", h: "#14102E", zad: "", per: '<path d="M62 38c-3-24 12-22 20-23 10 0 19 6 16 23-2-7-4-9-7-12-9 3-20 2-24 2-3 2-4 5-5 10z" fill="{h}"/><g fill="none" stroke="#14102E" stroke-width="2"><circle cx="73" cy="41" r="6.500"/><circle cx="87" cy="41" r="6.500"/><path d="M79.500 41h1"/></g>', f: '<rect x="118" y="8" width="32" height="38" rx="2" fill="#FFB3C8"/><path d="M134 8v38M118 27h32" stroke="#FF5C8A" stroke-width="3"/>' }
  ];
  function liudyna(i) {
    var p = LIUDY[i], z = function (x) { return x.replace(/\{h\}/g, p.h); };
    return '<svg class="lu" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="--d:' + (i * .37).toFixed(2) + 's"><rect width="160" height="90" fill="' + p.b + '"/>' + p.f + '<g class="l-t"><g class="l-g">' + z(p.zad) + '</g><path d="M34 92c1-20 18-27 46-27s45 7 46 27z" fill="' + p.o + '"/><path d="M72 52h16v12c0 6-16 6-16 0z" fill="' + p.s + '"/><path d="M72 56c4 4 12 4 16 0v4c-4 5-12 5-16 0z" fill="#000" opacity=".12"/><g class="l-g"><ellipse cx="80" cy="40" rx="17" ry="20" fill="' + p.s + '"/><g class="l-o"><ellipse cx="73" cy="41" rx="3.400" ry="3.800" fill="#fff"/><ellipse cx="87" cy="41" rx="3.400" ry="3.800" fill="#fff"/><g class="l-z"><circle cx="73" cy="41.300" r="2.100" fill="#14102E"/><circle cx="87" cy="41.300" r="2.100" fill="#14102E"/></g></g><g class="l-s" stroke="#14102E" stroke-width="1.700" fill="none" stroke-linecap="round"><path d="M69.500 41.500c2 2.200 5 2.200 7 0M83.500 41.500c2 2.200 5 2.200 7 0"/></g><g class="l-b" stroke="' + p.h + '" stroke-width="2" stroke-linecap="round"><path d="M69 34.500c2-1.500 5-1.500 7 0M84 34.500c2-1.500 5-1.500 7 0" fill="none"/></g><path class="l-r" d="M74.500 50c3 3.500 8 3.500 11 0" fill="none" stroke="#8E3B3B" stroke-width="2" stroke-linecap="round"/>' + z(p.per) + "</g></g></svg>";
  }
  window.MIASTO = { liudyna: liudyna, Scena: Scena, Zv: Zv, emblema: emblema, ART: ART, tykho: tykho };
})();
