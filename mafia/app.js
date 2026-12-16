/* МАФІЯ: екрани гри. Правила: hra.js, зв'язок: merezha.js, написи: teksty.js, місто й звуки: scena.js */
(function () {
  "use strict";
  var CFG = window.MAFIA || {}, q = new URLSearchParams(location.search), root = document.getElementById("app"), home = document.getElementById("home");
  var lang = document.documentElement.lang === "en" ? "en" : "uk", T = TXT[lang], f = TXT.f, Zv = MIASTO.Zv, demo = q.get("demo");
  var I = {}, P = { mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>', mico: '<path d="M9 5a3 3 0 0 1 6 0v6M15 14.500a3 3 0 0 1-6-2.500V9M5 11a7 7 0 0 0 11.500 5.400M19 11a7 7 0 0 1-.6 2.800M12 18v4M3 3l18 18"/>', cam: '<rect x="2" y="6" width="13" height="12" rx="3"/><path d="m15 11 7-4v10l-7-4"/>', camo: '<path d="M10 6h2a3 3 0 0 1 3 3v2l7-4v10l-3-1.700M15 15a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3M3 3l18 18"/>', card: '<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M12 8c2 2.500 4 3.500 4 5.500a2 2 0 0 1-4 .5 2 2 0 0 1-4-.5C8 11.500 10 10.500 12 8zM12 14v3"/>', vol: '<path d="M11 5 6 9H3v6h3l5 4zM15.500 8.500a5 5 0 0 1 0 7M18.500 5.500a9 9 0 0 1 0 13"/>', volo: '<path d="M11 5 6 9H3v6h3l5 4zM16 9l6 6M22 9l-6 6"/>', eye: '<path d="M3 3l18 18M10.600 6.100A10 10 0 0 1 22 12a14 14 0 0 1-2.500 3.300M6.600 6.600A14 14 0 0 0 2 12c2 4 5.500 6.500 10 6.500a10 10 0 0 0 5-1.300M9.900 9.900a3 3 0 0 0 4.200 4.200"/>', exp: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>', gear: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>', out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', link: '<path d="M10 13a5 5 0 0 0 7.500.5l3-3a5 5 0 0 0-7-7l-1.700 1.700M14 11a5 5 0 0 0-7.500-.5l-3 3a5 5 0 0 0 7 7l1.700-1.700"/>', heart: '<path fill="currentColor" d="M12 21C5 16 2 12.500 2 8.500A5.500 5.500 0 0 1 12 5.500a5.500 5.500 0 0 1 10 3c0 4-3 7.500-10 12.500z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', ok: '<path d="M4 12.500 9.500 18 20 6.500" stroke-width="3.500"/>', no: '<path d="M5 5l14 14M19 5 5 19" stroke-width="3.500"/>' };
  Object.keys(P).forEach(function (k) { I[k] = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[k] + "</svg>"; });
  var LOGO = (document.querySelector(".lg svg") || {}).outerHTML || "";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function el(t, c, h) { var n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; }
  function $(s, r) { return (r || root).querySelector(s); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function url(code, l) { return "https://molodprostir.com.ua/mafia/" + ((l || lang) === "en" ? "en/" : "") + (code ? "?r=" + code : ""); }
  function toast(t) { var o = document.querySelector(".tst"); if (o) o.remove(); var n = el("div", "tst"); n.setAttribute("role", "status"); n.textContent = t; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2800); }
  function art(r, vel) { return vel && CFG.kartynky ? '<img src="/mafia/img/role-' + r + '.webp" alt="">' : MIASTO.emblema(r); }
  function farby(r) { var a = MIASTO.ART[r] || MIASTO.ART.civ; return "--c1:" + a[0] + ";--c2:" + (r === "cop" ? "#fff" : "#1B2559"); }

  // ---------- Донат ----------
  function donat() {
    var l = (lang === "en" && CFG.donatEn) || CFG.donat;
    var w = vikno('<h2>' + T.donT + "</h2><p>" + T.donP + "</p>" + (l ? '<div class="rw"><a class="btn" target="_blank" rel="noopener" href="' + esc(l) + '">' + I.heart + T.donGo + "</a></div>" : "<p>" + T.donSoon + ' <a href="mailto:' + CFG.poshta + '">' + CFG.poshta + "</a></p>")); var s = el("div", "srd"); s.setAttribute("aria-hidden", "true"); for (var i = 0; i < 12; i++) s.innerHTML += '<i style="left:' + (4 + i * 8) + "%;--d:" + (i * 37 % 100) / 25 + "s;--z:" + (.7 + (i * 53 % 10) / 10) + '">' + I.heart + "</i>"; w.n.parentNode.insertBefore(s, w.n);
  }
  function vikno(h, pislia) {
    var v = el("div", "vk"), d = el("div", "", h + '<div class="rw"><button class="btn tem sm" type="button" data-x>' + T.close + "</button></div>"), p = document.activeElement; v.appendChild(d); d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); document.body.appendChild(v);
    function zak() { v.remove(); document.removeEventListener("keydown", k); if (p && p.focus) p.focus(); if (pislia) pislia(); }
    function k(e) { if (e.key === "Escape") zak(); if (e.key === "Tab") { var L = [].slice.call(d.querySelectorAll("a,button,input,select")), i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? -1 : 1) + L.length) % L.length].focus(); } }
    v.addEventListener("click", function (e) { if (e.target === v || e.target.closest("[data-x]")) zak(); }); document.addEventListener("keydown", k); (d.querySelector("a.btn,button,select") || d).focus(); return { n: d, zak: zak };
  }
  document.addEventListener("click", function (e) { if (e.target.closest("[data-donat]")) donat(); });

  // ---------- Головна ----------
  var hScena = null;
  function golovna() {
    hScena = GOLOVNA(home, T, Zv);
    if (CFG.kartynky) home.querySelectorAll(".rl svg").forEach(function (s, i) { s.outerHTML = art(["civ", "maf", "don", "cop", "doc"][i], 1); });
    home.querySelectorAll("[data-new]").forEach(function (b) { b.addEventListener("click", function () { pered(ZV.kod(), true); }); });
    var fm = home.querySelector(".h-join"); fm.addEventListener("submit", function (e) { e.preventDefault(); var v = fm.kod.value.trim(), m = v.match(/[?&]r=([A-Za-z0-9]+)/), c = chyst(m ? m[1] : v); if (c.length !== 6) { home.querySelector(".h-err").textContent = T.badCode; fm.kod.focus(); return; } pered(c, false); });
    var r = chyst(q.get("r")); if (r.length === 6) {
      // стіл цієї кімнати збережено тут: отже, ведучий повернувся. Якщо він уже відкритий у сусідній вкладці, ця вкладка заходить як гравець
      var moia = !!staryi(r), L = navigator.locks; if (moia && L && L.query) L.query().then(function (x) { pered(r, !x.held.some(function (h) { return h.name === "mafia-" + r; })); }, function () { pered(r, true); }); else pered(r, moia);
    }
  }
  function chyst(s) { return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12); }

  // ---------- Перед грою: ім'я, камера, мікрофон ----------
  var G = null, G0 = null; // усе про поточну кімнату; місто на екрані «Перед грою»
  function pered(code, vedu) {
    home.hidden = true; if (hScena) hScena.stop(); document.title = T.t; try { history.replaceState(null, "", location.pathname + "?" + new URLSearchParams(Object.assign({ r: code }, demo ? { demo: demo } : {}, q.get("ps") ? { ps: q.get("ps") } : {}))); } catch (e) {}
    var im = ls("mafia-imia") || ""; if (!im) try { im = JSON.parse(ls("prostir-ya")).imia || ""; } catch (e) {} if (demo) im = demo;
    var md = null, iv = 0; root.innerHTML = '<main class="pre"><canvas aria-hidden="true"></canvas><div class="pre-k"><div class="dom"><svg class="kt" viewBox="0 0 90 100" aria-hidden="true"><path class="kt-h" d="M24 74C4 78 6 104 16 112" fill="none" stroke="#04061C" stroke-width="8" stroke-linecap="round"/><ellipse cx="44" cy="62" rx="23" ry="28" fill="#04061C"/><g class="kt-g"><circle cx="54" cy="30" r="19" fill="#04061C"/><path d="M38 24l1-22 14 12zM58 13 71 2l1 24z" fill="#04061C"/><g class="kt-o" fill="#DAF767"><ellipse cx="48" cy="29" rx="4.200" ry="5"/><ellipse cx="62" cy="29" rx="4.200" ry="5"/></g><g fill="#04061C"><ellipse cx="48" cy="29" rx="1.300" ry="4"/><ellipse cx="62" cy="29" rx="1.300" ry="4"/></g><path d="M53 37h4l-2 2.500z" fill="#FF5C8A"/></g></svg><div class="vw"><video muted playsinline autoplay hidden></video><button class="btn" type="button" data-on>' + I.cam + T.camOn + '</button><div class="riv" hidden><i></i></div></div><span class="pid1"></span></div><form class="c" novalidate><h1>' + T.pre + "</h1><p>" + (vedu ? T.preT : T.room + " <b>" + code + "</b>. " + T.preT) + '</p><label class="fld">' + T.name + '<input class="inp" name="im" maxlength="20" autocomplete="nickname" placeholder="' + T.namePh + '" value="' + esc(im) + '"></label><div data-pr hidden class="c"><label class="fld">' + T.camera + '<select class="inp" name="v"></select></label><label class="fld">' + T.micro + '<select class="inp" name="a"></select></label></div><p class="er" role="alert"></p><button class="btn" type="submit">' + (vedu ? T.enterHost : T.enterAs) + '</button><button class="btn tem sm" type="button" data-bk>' + T.back + '</button><p class="dr">' + T.ageNote + "</p></form></div></main>"; window.scrollTo(0, 0);
    var ps = new MIASTO.Scena($("canvas")); ps.vul = true; ps.h = .62; ps.x = .5; ps.y = .5; ps.n = .5; ps.vikna = .7; ps.kit = 9; ps.start(); G0 = ps;
    var vd = $("video"), er = $(".er"), fm = $("form"), bt = $("[data-on]");
    function media() { if (!md) { md = new ZV.Media(); Zv.init(md.ac); } if (md.ac.state !== "running") md.ac.resume(); return md; }
    function pokaz() { vd.hidden = !md.cam; bt.hidden = md.cam; $(".vw").classList.toggle("on", md.cam); if (md.cam) { vd.srcObject = new MediaStream([md.v]); vd.play().catch(function () {}); } if (md.mic && !iv) { $(".riv").hidden = false; try { var an = md.ac.createAnalyser(), b = new Uint8Array(256), src = null, st = null; an.fftSize = 512; iv = setInterval(function () { if (st !== md.a) { if (src) src.disconnect(); st = md.a; src = md.ac.createMediaStreamSource(new MediaStream([md.a])); src.connect(an); } an.getByteTimeDomainData(b); for (var m = 0, i = 0; i < 256; i++) m = Math.max(m, Math.abs(b[i] - 128)); var x = $(".riv i"); if (x) x.style.transform = "scaleX(" + Math.min(1, m / 70) + ")"; }, 60); } catch (e) {} } }
    function spysok() { return md.devices().then(function (L) { [["videoinput", "v", md.v], ["audioinput", "a", md.a]].forEach(function (x) { var s = fm[x[1]], z = x[2].getSettings ? x[2].getSettings().deviceId : ""; s.innerHTML = ""; L.filter(function (d) { return d.kind === x[0] && d.deviceId; }).forEach(function (d, i) { var o = el("option"); o.value = d.deviceId; o.textContent = d.label || i + 1; o.selected = d.deviceId === z; s.appendChild(o); }); s.parentNode.hidden = s.options.length < 2; }); $("[data-pr]").hidden = false; }); }
    function uvimk() {
      media(); er.textContent = ""; if (demo) { md.demo(demo); pokaz(); return Promise.resolve(true); } bt.disabled = true;
      return md.on("audio").then(function () { return md.on("video"); }).then(function (ok) { bt.disabled = false; pokaz(); if (!ok) er.textContent = /NotAllowed|Security/.test(md.err) ? T.noCam : T.noCamDev; return spysok().then(function () { return ok; }); });
    }
    bt.addEventListener("click", uvimk);
    fm.v.addEventListener("change", function () { md.on("video", fm.v.value).then(pokaz); }); fm.a.addEventListener("change", function () { md.on("audio", fm.a.value); });
    $("[data-bk]").addEventListener("click", function () { if (md) md.stop(); clearInterval(iv); location.href = location.pathname; });
    fm.addEventListener("submit", function (e) {
      e.preventDefault(); var im = fm.im.value.trim().replace(/\s+/g, " ").slice(0, 20); if (!im) { er.textContent = T.needName; fm.im.focus(); return; } ls("mafia-imia", im);
      var z = md && md.cam ? Promise.resolve(true) : uvimk(); z.then(function () { media(); clearInterval(iv); kimnata(code, vedu, im, md); });
    });
    if (!im) fm.im.focus();
    var buv = null; try { buv = sessionStorage.getItem("mafia-tut"); } catch (e) {}
    if (im && (demo && q.get("auto") || buv === code)) { if (demo) fm.requestSubmit(); else uvimk().then(function (ok) { if (ok && fm.isConnected) fm.requestSubmit(); }); }
    // якщо дозвіл уже є, показуємо камеру без зайвого клацання
    else if (!demo && navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: "camera" }).then(function (p) { if (p.state === "granted" && !(md && md.cam) && bt.isConnected) uvimk(); }).catch(function () {});
  }

  // ---------- Кімната ----------
  function kimnata(code, vedu, im, md) {
    var pid = sessionStorage.getItem("mafia-pid"); if (!pid) { pid = ZV.id(12); try { sessionStorage.setItem("mafia-pid", pid); } catch (e) {} }
    try { sessionStorage.setItem("mafia-tut", code); } catch (e) {}
    G = { code: code, im: im, md: md, pid: pid, micOn: md.mic, streams: {}, tiles: {}, v: null, s: null, stream: ls("mafia-stream") === "1", gucn: 1, son: "", tab: "gra" };
    if (G0) { G0.stop(); G0 = null; } chekaty(T.connecting); md.onstate = stanKam;
    document.addEventListener("pointerdown", function () { if (md.ac.state !== "running") md.ac.resume(); }, true);
    document.addEventListener("visibilitychange", function () { if (!document.hidden && md.ac.state !== "running") md.ac.resume(); });
    if (navigator.wakeLock) { var wl = function () { if (!document.hidden) navigator.wakeLock.request("screen").catch(function () {}); }; wl(); document.addEventListener("visibilitychange", wl); }
    window.addEventListener("beforeunload", function (e) { if (G && G.v && G.v.phase !== "lobby" && G.v.phase !== "over" && !G.vyhid) e.preventDefault(); });
    var pr = G.peer = new Peer("mp-" + ZV.id(10), ZV.opts()), je = false;
    pr.on("open", function () { if (je) return; je = true; ZV.trymaty(pr); G.mesh = new ZV.Mesh(pr, md, { stream: potik }); setInterval(rivni, 150); if (vedu) stil(staryi(code)); else zaity(); });
    pr.on("error", function (e) { if (!je && /network|server-error|socket/.test(e.type)) { chekaty(T.netErr); setTimeout(function () { if (!je) location.reload(); }, 5000); } });
  }
  function staryi(code) { try { var o = JSON.parse(ls("mafia-stil-" + code)); return o && Date.now() - o.t < 432e5 ? o.s : null; } catch (e) { return null; } }
  function chekaty(t) { var c = $(".che"); if (!c) { c = el("div", "che", '<span class="lg">' + LOGO + '</span><p role="status"></p><button class="btn tem sm" type="button">' + T.home + "</button>"); $("button", c).onclick = vyity; root.appendChild(c); } $("p", c).textContent = t; }
  function nechekaty() { var c = $(".che"); if (c) c.remove(); }
  function vyity() { if (G) G.vyhid = 1; try { sessionStorage.removeItem("mafia-tut"); } catch (e) {} location.href = location.pathname; }

  // --- я ведучий ---
  function stil(s) {
    if (G.kl) { G.kl.close(); G.kl = null; } var ya = G.s = s || HRA.nova(G.code), my = "h" + ZV.id(4);
    s = ya; s.host = { id: my, pid: G.pid, name: G.im, peer: G.peer.id, cam: G.md.cam, mic: G.micOn, on: true }; s.players.forEach(function (p) { p.on = false; }); G.myId = my; G.ist = [];
    var H = { why: "", taken: function (ms) { if (ms > 25000) { chekaty(T.taken); G.hub.close(); return true; } return false; }, err: function () { if ($(".che")) chekaty(T.netErr); },
      open: function () { nechekaty(); zmina(); },
      hello: function (m, c) {
        if (typeof m.pid !== "string" || typeof m.peer !== "string" || !/^[\w-]{4,60}$/.test(m.peer)) return null;
        var n = String(m.name || "").replace(/\s+/g, " ").trim().slice(0, 20) || "?", p = s.players.filter(function (x) { return x.pid === m.pid; })[0];
        if (!p) {
          if (s.banned && s.banned.indexOf(m.pid) >= 0) { H.why = "kick"; return null; } if (s.phase !== "lobby" || s.locked) { H.why = "locked"; return null; } if (s.players.length >= HRA.MAX) { H.why = "full"; return null; }
          var b = n, i = 2; while (s.host.name === n || s.players.some(function (x) { return x.name === n; })) n = b + " " + i++;
          p = { id: "p" + ZV.id(4), pid: m.pid, name: n, alive: true }; s.players.push(p); Zv.play("join");
        }
        p.peer = m.peer; p.cam = !!m.cam; p.mic = !!m.mic; p.on = true; p.off = 0; return p.id;
      },
      msg: function (id, m) {
        var p = HRA.g(s, id); if (!p) return;
        if (m.t === "st") { p.cam = !!m.cam; p.mic = !!m.mic; } else if (m.t === "pick" && m.step === s.step) { if (!HRA.dia(s, id, String(m.id), !!m.hard)) return; } else if (m.t === "seen" && s.phase === "deal") p.seen = true; else if (m.t === "bye") { if (s.phase === "lobby") s.players = s.players.filter(function (x) { return x !== p; }); else p.on = false; } else return;
        zmina();
      },
      gone: function (id) { var p = HRA.g(s, id); if (p) { p.on = false; p.off = Date.now(); zmina(); setTimeout(function () { if (s.phase === "lobby" && !p.on && s.players.indexOf(p) >= 0 && G.s === s) { s.players.splice(s.players.indexOf(p), 1); zmina(); } }, 15000); } },
      change: function () { zmina(); }
    };
    if (navigator.locks && !G.zamok) navigator.locks.request("mafia-" + G.code, function () { return new Promise(function (r) { G.zamok = r; }); });
    kimEkran(); chekaty(T.connecting); G.hub = new ZV.Hub(G.code, H);
  }
  var zt = 0;
  function zmina() {
    if (zt) return; zt = setTimeout(function () {
      zt = 0; var s = G && G.s; if (!s) return; if (s.phase === "lobby") s.players.forEach(function (p, i) { p.n = i + 1; }); s.host.cam = G.md.cam; s.host.mic = G.micOn;
      s.players.forEach(function (p) { if (p.on) G.hub.send(p.id, { t: "v", v: HRA.vyd(s, p.id) }); });
      ls("mafia-stil-" + G.code, JSON.stringify({ t: Date.now(), s: s })); onov(HRA.vyd(s, G.myId));
    }, 25);
  }
  function krok(fn) { var s = G.s; G.ist.push(JSON.stringify({ s: s })); if (G.ist.length > 40) G.ist.shift(); var e = fn(s); if (e) { toast(T["err_" + e]); G.ist.pop(); } zmina(); }
  function nazad() { var x = G.ist.pop(); if (!x) return; var z = JSON.parse(x).s, s = G.s, on = {}; s.players.forEach(function (p) { on[p.id] = p; }); Object.keys(s).forEach(function (k) { if (k !== "players" && k !== "host" && k !== "step") s[k] = z[k]; }); s.step++; z.players.forEach(function (p) { var o = on[p.id]; if (o) ["alive", "role", "out", "seen", "n"].forEach(function (k) { o[k] = p[k]; }); }); if (s.timer) s.timer.end = Date.now() + s.timer.dur; zmina(); }
  function peredaty(id) { // інший гравець стає ведучим
    var s = G.s, p = HRA.g(s, id); if (!p || !p.on || s.phase !== "lobby") return; var z = JSON.parse(JSON.stringify(s)); z.players = z.players.filter(function (x) { return x.id !== id; }); z.players.push({ id: "p" + ZV.id(4), pid: G.pid, name: s.host.name, alive: true, peer: G.peer.id, on: false });
    G.hub.send(id, { t: "become", s: z }); var h = G.hub; G.hub = G.s = null; if (G.zamok) { G.zamok(); G.zamok = null; } ls("mafia-stil-" + G.code, null); chekaty(T.connecting); setTimeout(function () { h.close(); setTimeout(zaity, 2500); }, 700);
  }
  // --- я гравець ---
  function zaity() {
    G.kl = new ZV.Klient(G.peer, G.code, function () { return { pid: G.pid, name: G.im, peer: G.peer.id, cam: G.md.cam, mic: G.micOn }; }, {
      link: function (ok) { if (ok) { nechekaty(); if (!$(".kim")) kimEkran(); } else chekaty(T.lost); },
      wait: function (n) { if (!$(".kim")) chekaty(n > 1 ? f(T.waitRoom, { c: G.code }) : T.connecting); },
      no: function (w) { try { sessionStorage.removeItem("mafia-tut"); } catch (e) {} chekaty(T[w] || T.full); G.vyhid = 1; if (G.mesh) G.mesh.close(); },
      msg: function (m) { if (m.t === "v") onov(m.v); else if (m.t === "become") { chekaty(T.connecting); toast(T.host + "!"); setTimeout(function () { stil(m.s); }, 1200); } }
    });
  }
  function stanKam() { if (!G) return; if (G.s) zmina(); else if (G.kl) G.kl.send({ t: "st", cam: G.md.cam, mic: G.micOn }); if (G.v) { plytky(); dok(); } }

  // ---------- Екран кімнати ----------
  function kimEkran() {
    root.innerHTML = '<main class="kim"><canvas class="fon" aria-hidden="true"></canvas><header class="up"><a class="lg" href="https://molodprostir.com.ua/" target="_blank" rel="noopener" title="Повір у себе">' + LOGO + '</a><div class="ti"><h1></h1><span></span></div><span class="tm" hidden></span><button class="kn" type="button" data-inv>' + I.link + '<span class="kd">' + G.code + '</span></button><button class="kn" type="button" data-lang>' + (lang === "en" ? "УКР" : "EN") + '</button></header><section class="stil"><div class="sit"></div></section><nav class="dk"></nav></main>';
    G.fs = new MIASTO.Scena($(".fon")); G.fs.vul = true; G.fs.h = .6; G.fs.x = .5; G.fs.y = .3; G.fs.n = .5; G.fs.vikna = .55; G.tlo = ""; G.tiles = {}; G.son = ""; $("[data-inv]").onclick = zaprosyty; $("[data-lang]").onclick = function () { mova(lang === "en" ? "uk" : "en"); };
    if (!G.ro) { G.ro = 1; window.addEventListener("resize", function () { rozklad(); }); setInterval(hodynnyk, 250); document.addEventListener("keydown", function (e) { if (e.code === "Space" && G.s && (document.activeElement === document.body || !document.activeElement) && !document.querySelector(".vk")) { e.preventDefault(); var b = $("[data-next]"); if (b && !b.disabled) b.click(); } }); }
    if (window.ResizeObserver) { if (G.rob) G.rob.disconnect(); G.rob = new ResizeObserver(function () { requestAnimationFrame(function () { rozklad(); if (G.fs) G.fs.kadr(); }); }); G.rob.observe($(".sit")); }
    dok(); if (G.v) onov(G.v, 1);
  }
  function mova(l) { lang = l; T = TXT[l]; document.documentElement.lang = l; var pp = location.pathname.replace(/en\/(index\.html)?$/, "").replace(/index\.html$/, "") + (l === "en" ? "en/" : ""); try { history.replaceState(null, "", pp + location.search); } catch (e) {} document.title = T.t; var v = G.v; kimEkran(); if (v) onov(v, 1); }
  function zaprosyty() { var u = url(G.code), d = { title: T.t, text: T.shareTxt, url: u }; if (navigator.share && matchMedia("(pointer: coarse)").matches) navigator.share(d).catch(function () {}); else (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast(T.copied); }, function () { vikno("<h2>" + T.invite + '</h2><input class="inp" readonly value="' + u + '">'); }); }
  function dok() {
    var d = $(".dk"); if (!d || !G) return; var v = G.v, k = function (c, a, i, t, p) { return '<button type="button" class="kn ' + c + '" data-a="' + a + '" title="' + t + '" aria-label="' + t + '"' + (p != null ? ' aria-pressed="' + p + '"' : "") + ">" + i + "</button>"; }, me = v && v.me;
    var mozhna = !v || v.isHost || (v.players.filter(function (p) { return me && p.id === me.id; })[0] || {}).talk; G.md.a.enabled = !!(G.micOn && mozhna);
    d.innerHTML = k(G.micOn ? (mozhna ? "" : "bl") : "of", "mic", G.micOn ? I.mic : I.mico, T.mic, G.micOn) + k(G.md.cam ? "" : "of", "cam", G.md.cam ? I.cam : I.camo, T.cam, G.md.cam) + (me && me.role ? '<button type="button" class="kn on" data-a="role">' + I.card + "<span>" + T.role + "</span></button>" : "") + k(Zv.v ? "" : "of", "snd", Zv.v ? I.vol : I.volo, T.sound, Zv.v > 0) + k(G.stream ? "on" : "", "str", I.eye, T.stream, G.stream) + (document.fullscreenEnabled ? k("", "ful", I.exp, T.full1) : "") + k("", "set", I.gear, T.settings) + k("vy", "out", I.out, T.leave);
    d.onclick = function (e) {
      var b = e.target.closest("[data-a]"), a = b && b.dataset.a; if (!a) return;
      if (a === "mic") { if (G.md.mic) { G.micOn = !G.micOn; stanKam(); } else G.md.on("audio").then(function (ok) { G.micOn = ok; stanKam(); if (!ok) toast(T.noCamDev); }); }
      if (a === "cam") { if (G.md.cam) { G.md.off("video"); stanKam(); } else (demo ? (G.md.demo(demo), Promise.resolve(true)) : G.md.on("video")).then(function (ok) { stanKam(); if (!ok) toast(T.noCam); }); }
      if (a === "snd") { Zv.vol(Zv.v ? 0 : .6); dok(); } if (a === "str") { G.stream = !G.stream; ls("mafia-stream", G.stream ? "1" : "0"); toast(T.stream + (G.stream ? " ✓" : " ✕")); onov(G.v, 1); }
      if (a === "ful") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(function () {});
      if (a === "role") karta(true); if (a === "set") prystroi(); if (a === "out") { var w = vikno("<h2>" + (G.s ? T.leaveHost : T.leaveQ) + '</h2><div class="rw"><button class="btn" type="button" data-go>' + T.leave + "</button></div>"); w.n.querySelector("[data-go]").onclick = function () { if (G.kl) G.kl.send({ t: "bye" }); if (G.s) ls("mafia-stil-" + G.code, null); setTimeout(vyity, 150); }; }
    };
  }
  function prystroi() {
    G.md.devices().then(function (L) {
      var o = function (kd, t) { var z = t.getSettings ? t.getSettings().deviceId : ""; return L.filter(function (d) { return d.kind === kd && d.deviceId; }).map(function (d, i) { return '<option value="' + esc(d.deviceId) + '"' + (d.deviceId === z ? " selected" : "") + ">" + esc(d.label || i + 1) + "</option>"; }).join(""); };
      var w = vikno("<h2>" + T.settings + '</h2><label class="fld">' + T.camera + '<select class="inp" data-v>' + o("videoinput", G.md.v) + '</select></label><label class="fld">' + T.micro + '<select class="inp" data-m>' + o("audioinput", G.md.a) + '</select></label><label class="fld">' + T.sound + '<input type="range" min="0" max="100" value="' + Zv.v * 100 + '"></label>');
      w.n.querySelector("[data-v]").onchange = function () { G.md.on("video", this.value).then(stanKam); }; w.n.querySelector("[data-m]").onchange = function () { G.md.on("audio", this.value).then(function () { G.micOn = true; stanKam(); }); }; w.n.querySelector("[type=range]").oninput = function () { Zv.vol(this.value / 100); dok(); };
    });
  }
  function potik(peer, s) { if (s) G.streams[peer] = s; else delete G.streams[peer]; if (G.v) plytky(); }

  // ---------- Плитки ----------
  var FON = ["#2B3FD6", "#7A4BD6", "#C2446B", "#1F8A70", "#B5622E", "#3B6FB5"];
  function plytky() {
    var v = G.v, sit = $(".sit"); if (!v || !sit) return; var L = [], my = v.isHost ? v.host.id : v.me && v.me.id, act = v.act, jem = {};
    if (v.host) L.push({ id: v.host.id, name: v.host.name, n: "★", peer: v.host.peer, cam: v.host.cam, mic: v.host.mic, on: v.host.on, alive: true, talk: true, host: 1 });
    L = L.concat(v.players);
    L.forEach(function (p) {
      jem[p.id] = 1; var t = G.tiles[p.id], ya = p.id === my;
      if (!t) { t = G.tiles[p.id] = el("div", "pl", '<div class="av"><b></b><small></small></div><video playsinline autoplay></video><div class="ai"></div><div class="nm"><i></i><span></span><em hidden></em></div>'); t.dataset.id = p.id; t.vid = $("video", t); t.vid.muted = true; t.onclick = function () { klats(p.id); }; t.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); klats(p.id); } }; sit.appendChild(t); if (!MIASTO.tykho()) t.animate([{ opacity: 0, filter: "brightness(4)" }, { opacity: 1, filter: "brightness(1)", offset: .3 }, { opacity: .35, filter: "brightness(.5)", offset: .45 }, { opacity: 1, filter: "brightness(1)" }], { duration: 750, easing: "ease-out" }); t.style.setProperty("--fon", FON[(parseInt(p.id.slice(1, 5), 16) || 0) % 6]); }
      t.p = p; var s = ya ? G.md.stream : G.streams[p.peer];
      if (ya) { if (t.tr !== G.md.v) { t.tr = G.md.v; t.vid.srcObject = new MediaStream([G.md.v]); hrai(t.vid); } } else if (t.s !== s) { t.s = s; t.vid.srcObject = s || null; if (s) hrai(t.vid); }
      var m = ya || !s || !p.talk || !p.mic || !!G.tysha; if (t.vid.muted !== m) { t.vid.muted = m; if (!m) hrai(t.vid); }
      var camOk = (ya ? G.md.cam : p.cam) && (ya || (s && p.on)), can = act && act.k.indexOf(p.id) >= 0 && !zakryto(act), so = act && (G.so === p.id && G.soS === v.step ? p.id : act.soft) === p.id && !(act.done && act.done === p.id), ok = act && act.done === p.id;
      t.className = "pl" + (camOk ? " v" : "") + (ya ? " ya" : "") + (p.host ? " hst0" : "") + (p.alive ? "" : " dead") + (can ? " can" : act && !ok && !p.host ? " ne" : "") + (so && can ? " so" : "") + (ok ? " ok" : "");
      if (can) { t.tabIndex = 0; t.setAttribute("role", "button"); t.setAttribute("aria-label", T.confirm + ": " + p.name); } else { t.removeAttribute("tabindex"); t.removeAttribute("role"); t.removeAttribute("aria-label"); }
      $(".av b", t).textContent = (p.name || "?").charAt(0).toUpperCase(); $(".av small", t).textContent = !p.on ? T.offline : !(ya ? G.md.cam : p.cam) ? T.off : !camOk ? T.connVid : "";
      $(".nm i", t).textContent = p.n; $(".nm span", t).textContent = p.name + (ya ? " (" + T.you + ")" : p.host ? " · " + T.host : ""); var mc = $(".nm em", t), mo = !(ya ? G.micOn : p.mic); mc.hidden = !mo; if (mo && !mc.innerHTML) mc.innerHTML = I.mico;
      // роль
      var r = p.role && !(G.stream && p.alive && v.phase !== "over") && !(ya && v.phase !== "over" && p.alive) ? p.role : null, rb = $(".rb", t); if (!r && rb) rb.remove(); if (r && (!rb || rb.dataset.r !== r + lang)) { if (rb) rb.remove(); rb = el("div", "rb", art(r) + "<span>" + T.roli[r][0] + "</span>"); rb.dataset.r = r + lang; rb.style.cssText = farby(r); t.appendChild(rb); }
      var kz = $(".kz", t), kt = v.isHost && v.phase === "deal" && !p.host; if (kz && !kt) kz.remove(); if (kt && !kz) { kz = el("div", "kz", "<i>" + LOGO + "</i><em>" + I.ok + "</em>"); kz.style.setProperty("--n", p.n); t.appendChild(kz); } if (kt) kz.classList.toggle("ok", !!p.seen);
      // тріщина на тому, хто вибув
      var tr = $(".tr", t); if (p.alive && tr) tr.remove(); if (!p.alive && !tr) t.appendChild(el("div", "tr", '<svg class="tr" viewBox="0 0 160 90" preserveAspectRatio="none"><path pathLength="100" d="M92 0 81 22 94 34 74 52 86 63 70 90M81 22 52 14 30 20M94 34l28 4 38-12M74 52 44 50 22 64 0 61M86 63l30 10 22 17"/></svg>'));
      // хто в кого цілиться, голоси
      var ai = "", C = 0; if (v.aim) { Object.keys(v.aim).forEach(function (k) { if (v.aim[k] === p.id) { C++; ai += "<span>" + esc(imia(k)) + "</span>"; } }); } if (v.soft) Object.keys(v.soft).forEach(function (k) { if (v.soft[k] === p.id && k !== my) ai += '<span class="so">' + esc(imia(k)) + "</span>"; });
      if (v.phase === "vote" && C) ai = '<span class="ct">' + C + "</span>" + ai; if ((v.phase === "verdict") && v.ev && v.ev.c && v.ev.c[p.id]) ai = '<span class="ct">' + v.ev.c[p.id] + "</span>"; var A = $(".ai", t); if (A.dataset.h !== ai) { A.innerHTML = ai; A.dataset.h = ai; }
      var cf = $(".cf", t); if (so && can) { if (!cf) t.appendChild(el("div", "cf", T.sure2)); } else if (cf) cf.remove();
      var rz = $(".rz", t), R = !v.isHost && v.res && v.res.target === p.id ? v.res : null; if (rz && !R) rz.remove(); if (R && !rz) { t.appendChild(el("div", "rz" + (R.ok ? "" : " no"), (R.ok ? I.ok : I.no) + "<span>" + T["r_" + R.t + (R.ok ? 1 : 0)] + "</span>")); Zv.play(R.ok ? "yes" : "no"); }
    });
    // вільні місця
    var pust = v.phase === "lobby" ? Math.max(0, Math.min(HRA.MAX - v.players.length, Math.max(1, 5 - v.players.length))) : 0;
    for (var i = 0; i < 6; i++) { var k = "e" + i, e = G.tiles[k]; if (i < pust) { jem[k] = 1; if (!e) { e = G.tiles[k] = el("button", "pl emp", I.user + "<span>" + T.empty + "</span>"); e.type = "button"; e.title = T.invite; e.onclick = zaprosyty; sit.appendChild(e); } } }
    Object.keys(G.tiles).forEach(function (k) { if (!jem[k]) { if (G.tiles[k].vid) G.tiles[k].vid.srcObject = null; G.tiles[k].remove(); delete G.tiles[k]; } });
    G.por = L.map(function (p) { return p.id; }); for (i = 0; i < pust; i++) G.por.push("e" + i); rozklad(); linii();
  }
  // Лінії: хто в кого цілиться вночі й хто за кого голосує вдень
  function linii() {
    var v = G.v, sit = $(".sit"), s = $(".lin2"); if (!sit) return; var M = {}, add = function (o, so) { Object.keys(o || {}).forEach(function (k) { if (o[k] !== "0") M[k] = [o[k], so]; }); }; add(v.aim); add(v.soft, 1);
    if (!s) { if (!Object.keys(M).length) return; s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", "lin2"); s.setAttribute("aria-hidden", "true"); sit.appendChild(s); } s.style.height = sit.scrollHeight + "px"; var je = {};
    Object.keys(M).forEach(function (k) {
      var a = G.tiles[k], b = G.tiles[M[k][0]]; if (!a || !b || !a.pos || !b.pos) return; var id = k + ">" + M[k][0] + (M[k][1] ? "s" : ""), A = a.pos, B = b.pos, x1 = A[0] + A[2] / 2, y1 = A[1] + A[3] * .84, x2 = B[0] + B[2] / 2, y2 = B[1] + B[3] * .76, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1, q = Math.min(90, d * .22), cx = (x1 + x2) / 2 - dy / d * q, cy = (y1 + y2) / 2 + dx / d * q, p = s.querySelector('[data-k="' + id + '"]'); je[id] = 1;
      if (!p) { p = document.createElementNS("http://www.w3.org/2000/svg", "g"); p.dataset.k = id; p.setAttribute("class", M[k][1] ? "so" : ""); p.innerHTML = '<path pathLength="1"/><circle r="7"/>'; s.appendChild(p); }
      p.firstChild.setAttribute("d", "M" + x1 + " " + y1 + "Q" + cx + " " + cy + " " + x2 + " " + y2); p.lastChild.setAttribute("cx", x2); p.lastChild.setAttribute("cy", y2);
    });
    [].slice.call(s.children).forEach(function (p) { if (!je[p.dataset.k]) p.remove(); });
  }
  // Удар: кімната здригається, віконце спалахує
  function udar(id) { if (MIASTO.tykho()) return; var s = $(".stil"), t = G.tiles[id]; if (s) s.animate([0, -9, 8, -6, 5, -2, 0].map(function (x) { return { transform: "translate(" + x + "px," + -x / 2 + "px)" }; }), { duration: 480 }); if (t) { var f = el("div", "spl2"); t.appendChild(f); setTimeout(function () { f.remove(); }, 900); } }
  function imia(id) { var p = G.v.players.filter(function (x) { return x.id === id; })[0]; return p ? p.name : ""; }
  // Браузер не пускає звук до першого дотику: показуємо відео без звуку й просимо натиснути «OK»
  function hrai(v) {
    var p = v.play(); if (p && p.catch) p.catch(function (e) {
      if (e.name !== "NotAllowedError" || v.muted) return; v.muted = true; v.play().catch(function () {}); if (G.tysha) return; G.tysha = true;
      var b = el("div", "dii sn", "<span>" + T.soundAsk + '</span><button class="btn" type="button">OK</button>'); b.style.setProperty("--k", "#FFC93C"); $(".stil").appendChild(b);
      document.addEventListener("click", function ok() { document.removeEventListener("click", ok, true); G.tysha = false; b.remove(); G.md.ac.resume(); plytky(); dija(); }, true); dija();
    });
  }
  // Найбільші можливі вікна 16:9. Хто має слово, отримує велике вікно
  function sitka(n, W, H, g) { var b = { w: 0 }; for (var c = 1; c <= n; c++) { var r = Math.ceil(n / c), w = Math.min((W - g * (c - 1)) / c, ((H - g * (r - 1)) / r) * 16 / 9); if (w > b.w) b = { w: w, c: c, r: r }; } return b; }
  function rozklad() {
    var sit = $(".sit"); if (!sit || !G.por) return; var W = sit.clientWidth, H = sit.clientHeight, g = W < 700 ? 6 : 10, L = G.por.slice(), v = G.v, vel = null; if (!W || !H) return;
    if (v && (v.phase === "talk" || v.phase === "last") && v.speaker && G.tiles[v.speaker] && L.length > 3) { vel = v.speaker; L.splice(L.indexOf(vel), 1); }
    var pos = {}, put = function (A, x0, y0, w, h) { var b = sitka(A.length, w, h, g), min = W < 700 ? (W - g) / 2 : 0; if (b.w < min) { b.c = 2; b.w = min; b.r = Math.ceil(A.length / 2); } var th = b.w * 9 / 16, top = y0 + Math.max(0, (h - b.r * th - g * (b.r - 1)) / 2); A.forEach(function (k, i) { var r = Math.floor(i / b.c), nr = r === b.r - 1 ? A.length - r * b.c : b.c, x = x0 + (w - nr * b.w - (nr - 1) * g) / 2 + (i % b.c) * (b.w + g); pos[k] = [x, top + r * (th + g), b.w, th]; }); };
    if (vel) { if (W > H * 1.15) { var best = 0, bw = 0; for (var k = .45; k < .8; k += .02) { var big = Math.min(W * k, H * 16 / 9), s = sitka(L.length, W - big - g, H, g).w, sc = big + s * 1.7; if (sc > best) { best = sc; bw = big; } } pos[vel] = [0, (H - bw * 9 / 16) / 2, bw, bw * 9 / 16]; put(L, bw + g, 0, W - bw - g, H); } else { var bh = W * 9 / 16; pos[vel] = [0, 0, W, bh]; put(L, 0, bh + g, W, Math.max(60, H - bh - g)); } } else put(L, 0, 0, W, H);
    Object.keys(pos).forEach(function (k) { var t = G.tiles[k], p = pos[k]; if (!t) return; var o = t.pos; t.pos = p; if (o && !MIASTO.tykho() && (Math.abs(o[0] - p[0]) + Math.abs(o[1] - p[1]) + Math.abs(o[2] - p[2]) > 2)) t.animate([{ transform: "translate(" + o[0] + "px," + o[1] + "px) scale(" + o[2] / p[2] + ")" }, { transform: "translate(" + p[0] + "px," + p[1] + "px) scale(1)" }], { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)" });
      t.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px)"; t.style.width = p[2].toFixed(1) + "px"; t.style.height = p[3].toFixed(1) + "px"; t.style.setProperty("--w", p[2].toFixed(0) + "px"); });
  }
  function rivni() { if (!G || !G.v || !$(".sit")) return; var L = G.mesh.levels(); Object.keys(G.tiles).forEach(function (k) { var t = G.tiles[k]; if (t.p) var l = t.p.talk && t.p.mic ? L[t.p.peer] || 0 : 0; t.classList.toggle("hov", l > 9); if (l > 9) t.style.setProperty("--l", Math.min(1, l / 60).toFixed(2)); }); }
  function zakryto(a) { return (a.t === "cop" || a.t === "don") && !!a.done; }
  function klats(id) {
    var v = G.v, a = v && v.act; if (!a || a.k.indexOf(id) < 0 || zakryto(a)) return; if (a.done === id) return;
    var tv = G.so === id && G.soS === v.step; G.so = tv ? null : id; G.soS = v.step; Zv.play(tv ? "pick" : "aim"); G.kl && G.kl.send({ t: "pick", id: id, hard: tv, step: v.step }); plytky(); dija();
  }

  // ---------- Оновлення екрана ----------
  function onov(v, znovu) {
    var st = G.v || {}; G.v = v; if (!$(".kim")) return; if (st.step !== v.step) G.so = null; G.end = v.left != null ? Date.now() + v.left : null; G.pik = G.end && v.left > 4000;
    if (G.mesh) { G.mesh.sync((v.host ? [v.host.peer] : []).concat(v.players.filter(function (p) { return p.on; }).map(function (p) { return p.peer; }))); G.mesh.speak(v.isHost || (v.me && v.speaker === v.me.id && (v.phase === "talk" || v.phase === "last"))); }
    var nich = /^(night|sleep|n-)/.test(v.phase), kim = $(".kim"); kim.className = "kim" + (nich ? " nich" : "") + (v.isHost ? " ho" : "") + (/^n-/.test(v.phase) ? " r-" + v.phase.slice(2) : ""); misto(nich ? 1 : v.phase === "lobby" ? .5 : v.phase === "over" ? (v.winner === "town" ? 0 : 1) : v.phase === "deal" || v.phase === "vote" || v.phase === "verdict" ? .5 : .12);
    var n2 = imia(v.speaker), ti = v.phase === "lobby" ? T.lobbyT : v.phase === "deal" ? T.deal : nich ? f(T.night, { n: v.night }) : v.phase === "dawn" ? T.morning : v.phase === "over" ? (v.winner === "town" ? T.winT : T.winM) : f(T.day, { n: v.day });
    var pi = v.phase === "lobby" ? (v.isHost ? T.lobbyH : T.lobbyP) : v.phase === "talk" ? (v.speaker ? f(T.speaks, { n: n2 }) : T.freeTalk) : v.phase === "vote" ? (v.revote ? T.revote : T.vote) : v.phase === "verdict" ? T.verdict : v.phase === "last" ? T.last + ": " + imia(v.dead) : "";
    $(".up h1").textContent = ti; $(".up .ti span").textContent = pi; $(".kd").classList.toggle("sch", G.stream);
    plytky(); dok(); dija(); if (v.isHost) panel(); else if ($(".pv")) $(".pv").remove(); hodynnyk(); nichEkran(v, st, znovu);
    if (st.step !== v.step || znovu) podii(v, st, znovu);
  }
  // Місто за вікнами гравців: рухається лише тоді, коли змінюється час доби, щоб не заважати відео
  function misto(n) { if (!G.fs || G.tlo === n) return; var buv = G.tlo; G.tlo = n; if (buv === "") { G.fs.n = n; G.fs.kadr(); return; } G.fs.do(n, n === 1 ? .2 : .55, 1500); G.fs.start(); clearTimeout(G.tf); G.tf = setTimeout(function () { G.fs.stop(); G.fs.kadr(); }, 1700); }
  function hodynnyk() { var t = $(".tm"); if (!t || !G) return; if (!G.end) { t.hidden = true; return; } var s = Math.max(0, Math.ceil((G.end - Date.now()) / 1000)); t.style.setProperty("--p", Math.max(0, Math.min(100, (G.end - Date.now()) / (G.v.dur || 1) * 100)).toFixed(1) + "%"); t.hidden = false; t.textContent = Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); t.classList.toggle("malo", s <= 5); if (!s && G.pik) { G.pik = false; Zv.play("time"); } }
  function dija() {
    var v = G.v, s = $(".stil"), o = $(".dii:not(.sn)"), h = "", k = "#FF5C8A"; if (!s) return; var a = v.act;
    if (a) { var d = a.done; h = zakryto(a) ? "" : d === "0" ? T.abstained : d ? T.picked + ": " + esc(imia(d)) : T["a_" + a.t]; k = { kill: "#FF5C8A", don: "#FFC93C", cop: "#DAF767", doc: "#8FE0C6", vote: "#FFC93C" }[a.t]; if (a.t === "kill" && d && v.aim && Object.keys(v.aim).some(function (x) { return v.aim[x] !== d; })) h = T.mafDiff; if (a.t === "vote" && d !== "0") h += ' <button class="btn" type="button" data-ab>' + T.abstain + "</button>"; }
    else if (v.phase === "n-mafia" && v.me && v.me.alive) h = T.meet; else if (v.ghost && v.phase !== "over") { h = /^(n-|sleep)/.test(v.phase) ? f(T.watch, { n: v.night }) : T.ghost; k = "#8FE0C6"; } else if (v.phase === "talk" && v.me && v.speaker === v.me.id) { h = T.yourTurn; k = "#DAF767"; }
    var sit = $(".sit"), pid = h || $(".dii.sn") ? "3.5rem" : "0"; if (sit.style.top !== pid) { sit.style.top = pid; rozklad(); } if (!h) { if (o) o.remove(); return; } if (!o) { o = el("div", "dii"); o.setAttribute("role", "status"); s.appendChild(o); } if (o.dataset.h !== h) { o.innerHTML = "<span>" + h + "</span>"; var b = $("button", o); if (b) { o.appendChild(b); b.onclick = function () { G.kl.send({ t: "pick", id: "0", hard: true, step: G.v.step }); }; } o.dataset.h = h; } o.style.setProperty("--k", k);
  }
  function litery(t) { var i = 0; return t.split(" ").map(function (w) { return '<span style="--i:' + i++ * 3 + '">' + w + "</span>"; }).join(" "); }
  // Місто засинає: екран заплющується, і під ним справді нічого не видно
  function nichEkran(v, st, znovu) {
    var sp = v.phase === "night" || v.phase === "sleep", str = G.stream && !sp && v.act && /^(kill|don|cop|doc)$/.test(v.act.t) && G.strOk !== v.step, tr = sp ? "son" : str ? "str" : "", sit = $(".sit"); if (!znovu && G.son === tr && !(v.phase === "dawn" && /^n-/.test(st.phase || ""))) return; var buv = G.son; G.son = tr; var s = $(".son");
    if (tr) {
      if (!s) { s = el("div", "son", '<div class="pov v"></div><div class="pov n"></div><canvas></canvas><div class="tx"></div>'); if (v.isHost) { s.classList.add("u"); $(".stil").appendChild(s); } else root.appendChild(s); G.sc = new MIASTO.Scena($("canvas", s)); G.sc.x = .5; G.sc.y = .2; G.sc.n = .12; G.sc.vikna = .9; }
      clearTimeout(G.t1); clearTimeout(G.t2); s.classList.remove("zak"); G.sc.start(); var tx = $(".tx", s);
      if (str) { tx.innerHTML = "<h2>" + litery(T.strN) + '</h2><button class="btn" type="button">' + T.strB + "</button>"; G.sc.n = 1; $("button", tx).onclick = function () { G.strOk = G.v.step; onov(G.v); }; sit.style.visibility = "hidden"; return; }
      if (v.phase === "sleep" && !znovu) { tx.innerHTML = "<h2>" + litery(T.asleep) + "</h2><p>" + T.asleep2 + "</p>"; G.sc.n = .12; G.sc.vikna = .9; G.sc.do(1, .12, 6500); Zv.play("sleep"); s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: MIASTO.tykho() ? 1 : 900, fill: "backwards" }); G.t1 = setTimeout(function () { sit.style.visibility = "hidden"; }, 900); if (!v.isHost) G.t2 = setTimeout(function () { if (G.son) tx.innerHTML = "<h2>" + litery(T.sleeping) + "</h2><p>" + T.sleepT + "</p>"; }, 8000); }
      else { sit.style.visibility = "hidden"; G.sc.n = 1; G.sc.vikna = .1; tx.innerHTML = "<h2>" + litery(T.sleeping) + "</h2><p>" + T.sleepT + "</p>"; if (buv !== "son" && !znovu) { s.classList.add("zak"); void s.offsetWidth; s.style.setProperty("--pt", "1s"); requestAnimationFrame(function () { s.classList.remove("zak"); }); } }
    } else if (s || (v.phase === "dawn" && /^n-/.test(st.phase || "") && !znovu)) {
      if (!s) { s = el("div", "son", '<div class="pov v"></div><div class="pov n"></div><canvas></canvas><div class="tx"></div>'); if (v.isHost) { s.classList.add("u"); $(".stil").appendChild(s); } else root.appendChild(s); G.sc = new MIASTO.Scena($("canvas", s)); G.sc.x = .5; G.sc.y = .2; G.sc.n = 1; G.sc.vikna = .1; G.sc.start(); }
      clearTimeout(G.t1); clearTimeout(G.t2); var ranok = v.phase === "dawn" || v.phase === "over", kin = function (ms) { G.t1 = setTimeout(function () { sit.style.visibility = ""; s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }).onfinish = function () { if (!G.son) { G.sc.stop(); s.remove(); } }; }, MIASTO.tykho() ? 60 : ms); };
      if (ranok && !znovu) { $(".tx", s).innerHTML = "<h2>" + litery(T.morning) + "</h2>"; G.sc.do(0, .5, 2800); Zv.play("wake"); kin(3300); } // світанок
      else { s.style.setProperty("--pt", ".45s"); s.classList.add("zak"); Zv.play("eyes"); setTimeout(function () { if (G.son) return; sit.style.visibility = ""; $("canvas", s).remove(); $(".tx", s).remove(); s.style.background = "none"; s.style.pointerEvents = "none"; s.style.setProperty("--pt", "1.1s"); s.classList.remove("zak"); G.sc.stop(); setTimeout(function () { s.remove(); }, 1200); }, MIASTO.tykho() ? 30 : 480); } // очі розплющуються
    } else sit.style.visibility = "";
  }
  function oholos(h, p, k, ms) { setTimeout(function () { var s = $(".stil"); if (!s) return; var o = $(".zvs"); if (o) o.remove(); var z = el("div", "zvs", "<div><h2>" + h + "</h2>" + (p ? "<p>" + p + "</p>" : "") + "</div>"); z.firstChild.style.setProperty("--k", k); z.setAttribute("role", "status"); s.appendChild(z); setTimeout(function () { z.remove(); }, 4000); }, ms || 0); }
  function podii(v, st, znovu) {
    var dl = $(".dl"), fin = $(".fin"); if (dl && v.phase !== "deal") dl.remove(); if ($(".prom") && v.phase !== "over") $(".prom").remove(); if (fin && v.phase !== "over") { fin.remove(); $(".sit").style.bottom = ""; rozklad(); } if (v.phase === "deal" && v.me && !znovu) karta(false); if (v.phase === "over") finish(v, znovu); if (znovu || st.phase === v.phase && v.phase !== "vote" && v.phase !== "talk") return;
    var r = function (id) { var p = v.players.filter(function (x) { return x.id === id; })[0]; return p && p.role && !p.alive && v.set.reveal ? f(T.wasRole, { r: T.roli[p.role][0] }) : ""; };
    if (v.phase === "dawn" && v.ev) { if (v.ev.killed) { oholos(esc(f(T.killed, { n: imia(v.ev.killed) })), r(v.ev.killed), "#FF5C8A", 3700); setTimeout(function () { Zv.play("kill"); udar(v.ev.killed); }, 3700); } else oholos(T.quiet, T.quietT, "#8FE0C6", 3700); }
    if (v.phase === "vote") { oholos(v.revote ? T.revote : T.vote, v.revote ? v.revote.map(imia).map(esc).join(", ") : "", "#FFC93C"); Zv.play("vote"); }
    if (v.phase === "verdict" && v.ev) { if (v.ev.out) { oholos(T.outV + " " + esc(imia(v.ev.out)), r(v.ev.out), "#FF8870"); Zv.play("kill"); udar(v.ev.out); } else oholos(T.noneV, T.noneVT, "#8FE0C6"); }
    if (v.phase === "talk" && v.me && v.speaker === v.me.id) Zv.play("eyes");
  }
  // ---------- Картка ролі ----------
  function karta(znov) {
    var o = $(".dl"); if (o) o.remove(); var v = G.v, r = v.me.role, hold = znov || G.stream, d = el("div", "dl", "<h2>" + T.yourRole + '</h2><button type="button" class="krt" aria-label="' + T.hold + '"><span><span class="a">' + (CFG.kartynky ? '<img src="/mafia/img/card-back.webp" alt="" style="width:100%;height:100%;object-fit:cover">' : LOGO) + '</span><span class="b" style="' + farby(r) + '">' + art(r, 1) + "<h3>" + T.roli[r][0] + "</h3><p>" + T.roli[r][1] + '</p></span></span></button><p>' + T.hold + '</p><button class="btn" type="button" data-ok' + (znov ? "" : " disabled") + ">" + (znov ? T.close : T.gotIt) + "</button>");
    var k = $(".krt", d), b = $("[data-ok]", d); Zv.play("deal");
    function on() { k.classList.add("on"); b.disabled = false; } function off() { k.classList.remove("on"); }
    k.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) { k.addEventListener(n, off); }); k.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") on(); }); k.addEventListener("keyup", off); k.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    b.onclick = function () { if (!znov) { G.kl.send({ t: "seen" }); d.innerHTML = "<h2>" + T.waitOthers + "</h2>"; } else d.remove(); }; root.appendChild(d);
  }
  // ---------- Кінець партії ----------
  function finish(v, znovu) {
    var o = $(".fin"); if (o) o.remove(); setTimeout(function () {
      if (!G.v || G.v.phase !== "over" || $(".fin")) return; var m = v.winner === "town", n = el("div", "fin", "<h2>" + (m ? T.winT : T.winM) + "</h2><p>" + (m ? T.winTt : T.winMt) + '</p><div class="rw">' + (v.isHost ? '<button class="btn" type="button" data-ag>' + T.again + "</button>" : "") + '<button class="btn" type="button" data-st>' + T.story + '</button><button class="btn" type="button" data-donat>' + I.heart + T.donate + "</button></div>"); n.style.setProperty("--k", m ? "#DAF767" : "#FF5C8A"); if (!$(".prom")) { var pr = el("div", "prom"); pr.style.setProperty("--k", m ? "#FFC93C" : "#FF5C8A"); $(".stil").insertBefore(pr, $(".sit")); } $(".stil").appendChild(n); if (innerHeight > 560) { $(".sit").style.bottom = n.offsetHeight + 18 + "px"; rozklad(); }
      if (v.isHost) $("[data-ag]", n).onclick = function () { krok(function (s) { return HRA.dali(s); }); }; $("[data-st]", n).onclick = istoriia; if (znovu) return; Zv.play(m ? "win" : "mwin");
      if (!MIASTO.tykho()) { var c = el("div", "kf"), F = m ? ["#DAF767", "#FFC93C", "#8FE0C6", "#fff"] : ["#FF5C8A", "#FF8870", "#FFC93C", "#fff"]; for (var i = 0; i < 90; i++) { var x = el("i"); x.style.cssText = "left:" + Math.random() * 100 + "%;background:" + F[i % 4] + ";animation-delay:" + Math.random() * 1.6 + "s;--x:" + (Math.random() * 30 - 15) + "vw;--r:" + (Math.random() * 1400 - 700) + "deg"; c.appendChild(x); } root.appendChild(c); setTimeout(function () { c.remove(); }, 5600); }
    }, znovu ? 0 : 400);
  }
  function istoriia() { var v = G.v, h = (v.log || []).map(function (x) { var k = x.t === "night" ? T.l_night : x.t === "vote" ? T.l_vote : x.t === "saved" ? T.l_saved : x.t === "miss" ? T.l_miss : x.t === "kick" ? T.l_kick : x.t === "cop" || x.t === "don" ? T["l_" + x.t + (x.ok ? 1 : 0)] : ""; return k ? "<li>" + esc(f(k, { n: x.n, d: x.d, x: imia(x.id) })) + "</li>" : ""; }).join(""); vikno("<h2>" + T.story + "</h2><ol>" + h + '</ol><p>' + T.support + '</p><div class="rw"><button class="btn sm" type="button" data-donat>' + I.heart + T.donate + "</button></div>"); }

  // ---------- Панель ведучого ----------
  function panel() {
    var v = G.v, s = G.s, p = $(".pv"); if (!p) { p = el("aside", "pv", '<div class="tb" role="tablist"></div><div class="bd"></div><div class="ft"></div>'); $(".kim").insertBefore(p, $(".dk")); p.addEventListener("click", panKlik); p.addEventListener("change", panZmina); }
    var lob = v.phase === "lobby", tb = [["gra", T.tabGame], ["ppl", T.tabPlayers]].concat(lob ? [["set", T.tabSet]] : []); if (!lob && G.tab === "set") G.tab = "gra";
    $(".tb", p).innerHTML = tb.map(function (x) { return '<button type="button" role="tab" data-tab="' + x[0] + '" aria-selected="' + (G.tab === x[0]) + '">' + x[1] + "</button>"; }).join("");
    var h = "", o = TXT.opovid(s, lang);
    if (G.tab === "gra") h = '<div class="chy"><small>' + T.read + "</small>" + o.say.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + (o.hint ? '<p class="pd">' + esc(o.hint) + "</p>" : "") + "</div>";
    else if (G.tab === "ppl") h = '<ul class="li">' + v.players.map(function (x) { var r = x.role; return '<li><span style="' + (r ? farby(r) : "") + '">' + (r && !G.stream ? art(r) : I.user) + '</span><div class="' + (x.alive ? "" : "ds") + '"><b>' + x.n + ". " + esc(x.name) + "</b><small>" + (!x.on ? T.offline : !x.cam ? T.off : r && !G.stream ? T.roli[r][0] : "") + '</small></div><div class="ac">' + (lob ? (x.on ? '<button class="mn" type="button" data-mk="' + x.id + '">' + T.mkHost + "</button>" : "") + '<button class="mn" type="button" data-ki="' + x.id + '">' + T.kickB + "</button>" : x.alive && v.phase !== "over" ? '<button class="mn" type="button" data-ob="' + x.id + '">' + T.outB + "</button>" : "") + "</div></li>"; }).join("") + "</ul>" + (lob ? '<div class="rw" style="display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.9rem"><button class="mn" style="background:var(--chalk)" type="button" data-rh>' + T.rndHost + '</button><button class="mn" style="background:var(--chalk)" type="button" data-lk>' + (s.locked ? T.unlock : T.lock) + "</button></div>" : "");
    else { var R = HRA.roliHry(s), S = s.set, stp = function (k, t, n) { return '<div class="sr"><span>' + t + '</span><span class="stp"><button type="button" data-st="' + k + '" data-d="-1" aria-label="−">−</button><b>' + n + '</b><button type="button" data-st="' + k + '" data-d="1" aria-label="+">+</button></span></div>'; }, sw = function (k, t, on) { return '<label class="sr"><span>' + t + '</span><input type="checkbox" class="sw" data-sw="' + k + '"' + (on ? " checked" : "") + "></label>"; };
      h = "<h2>" + T.s_roles + "</h2>" + sw("auto", S.roles ? T.s_auto : f(T.s_autoOn, { n: v.players.length }), !S.roles) + ["maf", "don", "cop", "doc"].map(function (k) { return stp(k, T.roli[k][0], R[k]); }).join("") + "<h2>" + T.s_rules + "</h2>" + sw("meet", T.s_meet, S.meet) + sw("reveal", T.s_reveal, S.reveal) + sw("talk", T.s_circle, S.talk === "circle") + sw("last", T.s_last, S.last) + sw("ghosts", T.s_ghosts, S.ghosts) + sw("noCam", T.s_nocam, S.noCam) + stp("tTalk", T.s_tTalk, S.tTalk) + stp("tNight", T.s_tNight, S.tNight) + stp("tVote", T.s_tVote, S.tVote); }
    var B = $(".bd", p), key = G.tab + h; if (B.dataset.k !== key) { var sc = B.dataset.t === G.tab ? B.scrollTop : 0; B.innerHTML = h; B.dataset.k = key; B.dataset.t = G.tab; B.scrollTop = sc; }
    // низ: головна кнопка
    var nc = lob && !s.set.noCam ? v.players.filter(function (x) { return !x.cam || !x.on; }).map(function (x) { return x.name; }) : [], stn = "", dis = false;
    if (lob) { if (v.err) { stn = T["err_" + v.err]; dis = true; } else if (nc.length) { stn = f(T.noCamPl, { n: nc.join(", ") }); dis = true; } }
    else if (v.phase === "deal") { var b = v.players.filter(function (x) { return x.seen; }).length; stn = f(T.seen, { a: b, b: v.players.length }); v.ready = b === v.players.length; }
    else if (/^n-|^vote/.test(v.phase)) { var kk = v.phase, w = s.players.filter(function (x) { var m = HRA.mozhe(s, x); return m && m.k.length && !(s.picks[kk] || {})[x.id]; }).map(function (x) { return x.name; }); stn = w.length ? f(T.waiting, { n: w.join(", ") }) : v.ready ? (s.picks[kk] && Object.keys(s.picks[kk]).length ? T.allDone : "") : T.mafDiff; if (v.res) stn = esc(imia(v.res.target)) + ": " + T["r_" + v.res.t + (v.res.ok ? 1 : 0)]; }
    var x = '<p class="st" role="status">' + esc(stn) + '</p><button class="btn' + (v.ready && !dis ? " gt" : "") + '" type="button" data-next' + (dis ? " disabled" : "") + ">" + (lob ? T.start : v.phase === "over" ? T.again : T.next) + "</button>" + (lob ? "" : '<div class="rw"><button class="mn" type="button" data-nz' + (G.ist.length ? "" : " disabled") + ">" + T.back1 + "</button>" + (v.phase === "talk" ? '<button class="mn" type="button" data-vg>' + T.toVote + '</button><button class="mn" type="button" data-vr>' + (v.speaker ? T.free : T.turn) + "</button>" : "") + (v.left != null ? '<button class="mn" type="button" data-pl>' + T.plus + "</button>" : "") + "</div>"), F = $(".ft", p); if (F.dataset.k !== x) { var fo = document.activeElement && F.contains(document.activeElement) && document.activeElement.hasAttribute("data-next"); F.innerHTML = x; F.dataset.k = x; if (fo) $("[data-next]", F).focus(); }
  }
  function sure(b, fn) { if (b.dataset.y) return fn(); b.dataset.y = 1; var t = b.textContent; b.textContent = T.sure; setTimeout(function () { b.dataset.y = ""; b.textContent = t; }, 3000); }
  function panKlik(e) {
    var b = e.target.closest("button"), s = G.s; if (!b || !s) return; var d = b.dataset;
    if (d.tab) { G.tab = d.tab; panel(); } else if ("next" in d) { var n = Date.now(); if (n - (G.ost || 0) < 450) return; G.ost = n; krok(function (s) { return HRA.dali(s); }); }
    else if ("nz" in d) nazad(); else if ("vg" in d) krok(function (s) { HRA.doHolosuvannia(s); }); else if ("vr" in d) krok(function (s) { HRA.vilno(s); }); else if ("pl" in d) { if (s.timer) { s.timer.end = Math.max(Date.now(), s.timer.end) + 30000; zmina(); } }
    else if (d.mk) sure(b, function () { peredaty(d.mk); }); else if ("rh" in d) { var L = s.players.filter(function (p) { return p.on; }); if (L.length) sure(b, function () { peredaty(L[HRA.rnd(L.length)].id); }); } else if ("lk" in d) { s.locked = !s.locked; zmina(); }
    else if (d.ki) sure(b, function () { var p = HRA.g(s, d.ki); (s.banned = s.banned || []).push(p.pid); s.players = s.players.filter(function (x) { return x !== p; }); G.hub.kick(d.ki); zmina(); });
    else if (d.ob) sure(b, function () { krok(function (s) { HRA.vybuv(s, d.ob, "kick"); if (s.winner) { s.games++; s.phase = "over"; s.step++; s.timer = null; } }); });
    else if (d.st) { var S = s.set, k = d.st, z = +d.d; if (/^t/.test(k)) S[k] = Math.max(15, Math.min(180, S[k] + z * 15)); else { var R = Object.assign({}, HRA.roliHry(s)); R[k] = Math.max(0, Math.min(k === "maf" ? 4 : 1, R[k] + z)); S.roles = R; } zmina(); }
  }
  function panZmina(e) { var k = e.target.dataset.sw, s = G.s, on = e.target.checked; if (!k) return; if (k === "auto") s.set.roles = on ? null : Object.assign({}, HRA.roliHry(s)); else if (k === "talk") s.set.talk = on ? "circle" : "free"; else s.set[k] = on; zmina(); }

  window.__M = { G: function () { return G; } };
  golovna();
})();
