/*
  МАФІЯ: зв'язок. Відео й звук ідуть напряму між гравцями (WebRTC), сервер PeerJS лише знайомить браузери між собою.
    Hub      — «стіл» кімнати, живе у ведучого. Адреса: povir-mafia-КОД
    Klient   — гравець: тримає канал до столу й сам перепідключається
    Mesh     — відеозв'язок кожного з кожним
    Media    — камера й мікрофон цієї людини
*/
(function () {
  "use strict";
  var LOK = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), PS = new URLSearchParams(location.search).get("ps");
  function opts() {
    var o = { debug: 0, config: { iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }].concat((window.MAFIA || {}).turn || [], [{ urls: ["turn:eu-0.turn.peerjs.com:3478", "turn:us-0.turn.peerjs.com:3478"], username: "peerjs", credential: "peerjsp" }]), sdpSemantics: "unified-plan" } };
    if (LOK && PS) { o.host = "127.0.0.1"; o.port = +PS; o.path = "/"; o.secure = false; o.config = { iceServers: [] }; }
    return o;
  }
  var PRE = "povir-mafia-", ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  function kod() { for (var s = "", i = 0; i < 6; i++) s += ABC[HRA.rnd(ABC.length)]; return s; }
  function id(n) { var a = new Uint8Array(n || 8); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  // сервер знайомств міг від'єднати нас: розмови тривають, але для нових людей треба повернутися
  function trymaty(peer) { var t = setInterval(function () { if (peer.destroyed) return clearInterval(t); if (peer.disconnected) try { peer.reconnect(); } catch (e) {} }, 4000); }

  // ---------- Стіл ведучого ----------
  function Hub(code, h) {
    var me = this, stop = false, t0 = Date.now(); me.conns = {};
    function pochaty() {
      if (stop) return; var p = me.peer = new Peer(PRE + code, opts()), open = false;
      p.on("open", function () { if (!open) { open = true; trymaty(p); h.open(); } });
      p.on("connection", function (c) {
        c.on("data", function (m) {
          if (!m || typeof m !== "object" || JSON.stringify(m).length > 4000) return;
          if (m.t === "hello") { c.bach = Date.now(); var o = h.hello(m, c); if (!o) { try { c.send({ t: "no", why: h.why || "full" }); } catch (e) {} setTimeout(function () { c.close(); }, 600); return; } c.hid = o; var st = me.conns[o]; me.conns[o] = c; if (st && st !== c) try { st.close(); } catch (e) {} h.change(); }
          else if (m.t === "ping") { c.bach = Date.now(); try { c.send({ t: "pong" }); } catch (e) {} }
          else if (c.hid && me.conns[c.hid] === c) { c.bach = Date.now(); h.msg(c.hid, m); }
        });
        c.on("close", function () { if (c.hid && me.conns[c.hid] === c) { delete me.conns[c.hid]; h.gone(c.hid); } });
      });
      p.on("error", function (e) {
        if (e.type === "unavailable-id") { p.destroy(); if (h.taken && h.taken(Date.now() - t0)) return; setTimeout(pochaty, 2500); }
        else if (!open) { p.destroy(); h.err && h.err(e.type); setTimeout(pochaty, 3000); }
      });
    }
    pochaty();
    me.tm = setInterval(function () { Object.keys(me.conns).forEach(function (k) { var c = me.conns[k]; if (c.bach && Date.now() - c.bach > 14000) { delete me.conns[k]; h.gone(k); try { c.close(); } catch (e) {} } }); }, 4000);
    me.send = function (hid, m) { var c = me.conns[hid]; if (c && c.open) try { c.send(m); } catch (e) {} };
    me.kick = function (hid) { me.send(hid, { t: "no", why: "kick" }); var c = me.conns[hid]; delete me.conns[hid]; if (c) setTimeout(function () { c.close(); }, 500); };
    var pide = function () { Object.keys(me.conns).forEach(function (k) { me.send(k, { t: "rest" }); }); }; window.addEventListener("pagehide", pide);
    me.close = function () { pide(); stop = true; window.removeEventListener("pagehide", pide); clearInterval(me.tm); try { me.peer.destroy(); } catch (e) {} };
  }

  // ---------- Гравець ----------
  function Klient(peer, code, hello, h) {
    var me = this, c = null, stop = false, ok = false, tm = 0, pong = 0, sproby = 0;
    function zv() {
      if (stop) return; clearTimeout(tm); if (c) { c.mrtvyi = 1; try { c.close(); } catch (e) {} }
      if (peer.disconnected && !peer.destroyed) { try { peer.reconnect(); } catch (e) {} tm = setTimeout(zv, 1500); return; }
      var k = c = peer.connect(PRE + code, { reliable: true, serialization: "json" }); if (!k) { tm = setTimeout(zv, 2000); return; }
      k.on("open", function () { pong = Date.now(); k.send(Object.assign({ t: "hello" }, hello())); });
      k.on("data", function (m) { if (k.mrtvyi) return; pong = Date.now(); if (m.t === "no") { me.close(); h.no(m.why); return; } if (m.t === "pong") return; if (m.t === "rest") { k.mrtvyi = 1; vtrata(); return; } if (!ok) { ok = true; sproby = 0; h.link(true); } h.msg(m); });
      k.on("close", function () { if (!k.mrtvyi) vtrata(); });
      tm = setTimeout(function () { if (!k.open && !k.mrtvyi) vtrata(); }, 9000);
    }
    function vtrata() { if (stop) return; if (ok) { ok = false; h.link(false); } sproby++; h.wait && h.wait(sproby); clearTimeout(tm); tm = setTimeout(zv, Math.min(5000, 800 + sproby * 600)); }
    peer.on("error", function (e) { if (e.type === "peer-unavailable" && String(e.message).indexOf(PRE + code) >= 0) { if (c) c.mrtvyi = 1; vtrata(); } });
    me.iv = setInterval(function () { if (c && c.open) { try { c.send({ t: "ping" }); } catch (e) {} if (Date.now() - pong > 13000) { c.mrtvyi = 1; vtrata(); } } }, 4000);
    me.send = function (m) { if (c && c.open) try { c.send(m); } catch (e) {} };
    me.close = function () { stop = true; clearInterval(me.iv); clearTimeout(tm); if (c) { c.mrtvyi = 1; setTimeout(function () { try { c.close(); } catch (e) {} }, 200); } };
    zv();
  }

  // ---------- Камера й мікрофон ----------
  function Media() {
    var me = this; me.stream = new MediaStream(); me.cam = me.mic = false; me.err = "";
    // «порожні» доріжки: зв'язок будується одразу, а камеру можна ввімкнути чи змінити будь-коли
    var cv = document.createElement("canvas"); cv.width = 320; cv.height = 180; var g = cv.getContext("2d"); g.fillStyle = "#0D1446"; g.fillRect(0, 0, 320, 180);
    var pv = cv.captureStream(1).getVideoTracks()[0], AC = window.AudioContext || window.webkitAudioContext, ac = me.ac = new AC(), d = ac.createMediaStreamDestination(), pa = d.stream.getAudioTracks()[0];
    var iv = setInterval(function () { g.fillRect(0, 0, 1, 1); }, 1000);
    me.v = pv; me.a = pa; me.stream.addTrack(pv); me.stream.addTrack(pa);
    function zamina(kind, t) { var st = kind === "video" ? me.v : me.a; if (st === t) return; me.stream.removeTrack(st); me.stream.addTrack(t); if (st !== pv && st !== pa) st.stop(); if (kind === "video") me.v = t; else me.a = t; if (me.onchange) me.onchange(kind, t); }
    function vidnov(kind, id) {
      var v = kind === "video", con = v ? { video: Object.assign({ width: { ideal: 1920 }, height: { ideal: 1080 }, aspectRatio: { ideal: 16 / 9 }, frameRate: { ideal: 30, max: 30 } }, id ? { deviceId: { exact: id } } : { facingMode: "user" }) } : { audio: Object.assign({ echoCancellation: true, noiseSuppression: true, autoGainControl: true }, id ? { deviceId: { exact: id } } : {}) };
      return navigator.mediaDevices.getUserMedia(con).then(function (s) {
        var t = s.getTracks()[0]; if (v) try { t.contentHint = "motion"; } catch (e) {}
        t.onended = function () { if (v && me.v === t) { me.cam = false; zamina("video", pv); } if (!v && me.a === t) { me.mic = false; zamina("audio", pa); } if (me.onstate) me.onstate(); };
        zamina(kind, t); if (v) me.cam = true; else me.mic = true; return true;
      });
    }
    me.on = function (kind, id) { if (!navigator.mediaDevices) { me.err = "NoApi"; return Promise.resolve(false); } return vidnov(kind, id).catch(function (e) { if (id) return vidnov(kind); throw e; }).catch(function (e) { me.err = e.name || "Error"; return false; }); };
    me.off = function (kind) { if (kind === "video") { me.cam = false; zamina("video", pv); } else { me.mic = false; zamina("audio", pa); } };
    me.devices = function () { return navigator.mediaDevices && navigator.mediaDevices.enumerateDevices ? navigator.mediaDevices.enumerateDevices() : Promise.resolve([]); };
    // «Примарна» камера для перевірки без справжньої
    me.demo = function (txt) { var c2 = document.createElement("canvas"); c2.width = 1280; c2.height = 720; var x = c2.getContext("2d"), h = 0; for (var i = 0; i < txt.length; i++) h = (h * 31 + txt.charCodeAt(i)) % 360; setInterval(function () { var t = Date.now() / 1000; x.fillStyle = "hsl(" + h + ",55%,38%)"; x.fillRect(0, 0, 1280, 720); x.fillStyle = "hsl(" + h + ",60%,72%)"; x.beginPath(); x.arc(640 + Math.sin(t) * 30, 300, 130, 0, 7); x.fill(); x.beginPath(); x.ellipse(640 + Math.sin(t) * 18, 720, 270, 270, 0, 0, 7); x.fill(); }, 80); zamina("video", c2.captureStream(12).getVideoTracks()[0]); me.cam = true; me.mic = true; };
    me.stop = function () { clearInterval(iv); me.stream.getTracks().forEach(function (t) { t.stop(); }); try { ac.close(); } catch (e) {} };
  }

  // ---------- Відео кожного з кожним ----------
  function Mesh(peer, media, h) {
    var me = this, calls = {}, treba = {}, chek = {}, n = 1, ya = false; me.level = {};
    function vykl(k) { var c = calls[k]; delete calls[k]; if (c) { c.mrtvyi = 1; if (c.zn) try { c.zn.disconnect(); } catch (e) {} try { c.close(); } catch (e) {} h.stream(k, null); } }
    function pryv(k, c) {
      var st = calls[k]; if (st && st !== c) vykl(k); calls[k] = c; c.t0 = Date.now();
      c.on("stream", function (s) { if (c.s === s || c.mrtvyi) return; c.s = s; h.stream(k, s); try { var src = media.ac.createMediaStreamSource(s), an = media.ac.createAnalyser(); an.fftSize = 256; src.connect(an); c.an = an; c.zn = src; } catch (e) {} yakist(); });
      c.on("close", function () { if (calls[k] === c) vykl(k); }); c.on("error", function () { if (calls[k] === c) vykl(k); });
      // доріжку могли змінити, поки встановлювався зв'язок
      setTimeout(function () { if (calls[k] === c) { zam("video", media.v, k); zam("audio", media.a, k); yakist(); } }, 1500);
    }
    function zam(kind, t, k) { Object.keys(calls).forEach(function (x) { if (k && x !== k) return; var pc = calls[x].peerConnection; if (!pc) return; pc.getSenders().forEach(function (s) { if (s.track && s.track.kind === kind && s.track !== t) s.replaceTrack(t).catch(function () {}); }); }); }
    media.onchange = function (kind, t) { zam(kind, t); setTimeout(yakist, 300); };
    peer.on("call", function (c) { if (treba[c.peer]) { c.answer(media.stream); pryv(c.peer, c); } else { chek[c.peer] = c; setTimeout(function () { if (chek[c.peer] === c) { delete chek[c.peer]; c.close(); } }, 8000); } });
    // Список тих, хто має бути на зв'язку. Дзвонить той, у кого менша адреса
    me.sync = function (L) {
      treba = {}; L.forEach(function (x) { if (x && x !== peer.id) treba[x] = 1; }); n = Math.max(1, Object.keys(treba).length);
      Object.keys(calls).forEach(function (k) { if (!treba[k]) vykl(k); });
      Object.keys(treba).forEach(function (k) { if (!calls[k] && chek[k]) { var c = chek[k]; delete chek[k]; c.answer(media.stream); pryv(k, c); } });
      zvonyty();
    };
    function zvonyty() {
      if (peer.disconnected || peer.destroyed || !peer.open) return;
      Object.keys(treba).forEach(function (k) {
        var c = calls[k], ic = c && c.peerConnection && c.peerConnection.iceConnectionState;
        if (c && (ic === "failed" || ic === "closed" || (ic === "disconnected" && Date.now() - (c.dis = c.dis || Date.now()) > 6000) || (!c.s && Date.now() - c.t0 > 14000))) { vykl(k); c = null; } else if (c && ic !== "disconnected") c.dis = 0;
        if (!c && peer.id < k) { var z = peer.call(k, media.stream); if (z) pryv(k, z); }
      });
    }
    // Чим менше людей, тим чіткіше відео. Хто зараз говорить, іде в найкращій якості
    function yakist() {
      var H = n <= 2 ? 1080 : n <= 4 ? 720 : n <= 7 ? 540 : n <= 10 ? 360 : 270, B = n <= 2 ? 3e6 : n <= 4 ? 15e5 : n <= 7 ? 6e5 : n <= 10 ? 32e4 : 2e5;
      if (ya) { H = Math.max(H, n <= 7 ? 1080 : 720); B = Math.max(B, n <= 7 ? 18e5 : 9e5); }
      var mob = matchMedia("(pointer: coarse)").matches; if (mob && n > 4) { H = Math.min(H, 480); B = Math.min(B, 5e5); }
      var st = media.v.getSettings ? media.v.getSettings() : {}, th = Math.min(st.height || 720, st.width || 1280);
      Object.keys(calls).forEach(function (k) { var pc = calls[k].peerConnection; if (!pc) return; pc.getSenders().forEach(function (s) { if (!s.track || s.track.kind !== "video" || !s.getParameters) return; var p = s.getParameters(); if (!p.encodings || !p.encodings.length) return; p.encodings[0].maxBitrate = B; p.encodings[0].scaleResolutionDownBy = Math.max(1, th / H); p.degradationPreference = "balanced"; s.setParameters(p).catch(function () {}); }); });
    }
    me.speak = function (v) { if (ya !== v) { ya = v; yakist(); } };
    var buf = new Uint8Array(128);
    me.levels = function () { var o = {}; Object.keys(calls).forEach(function (k) { var a = calls[k].an; if (!a) return; a.getByteTimeDomainData(buf); for (var m = 0, i = 0; i < 128; i++) m = Math.max(m, Math.abs(buf[i] - 128)); o[k] = m; }); return o; };
    me.status = function (k) { var c = calls[k]; return c && c.peerConnection ? c.peerConnection.iceConnectionState : "none"; };
    me.calls = calls; var iv = setInterval(zvonyty, 2500);
    me.close = function () { clearInterval(iv); Object.keys(calls).forEach(vykl); };
  }
  window.ZV = { Hub: Hub, Klient: Klient, Media: Media, Mesh: Mesh, opts: opts, kod: kod, id: id, trymaty: trymaty, ABC: ABC };
})();
