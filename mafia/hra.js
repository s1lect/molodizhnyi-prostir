/*
  МАФІЯ: правила гри. Чистий рушій без екрана й мережі.
  Стан гри живе тільки в браузері ведучого. Кожен гравець отримує vyd(стан, його id): там лише те, що йому дозволено знати.
*/
(function (root, f) { if (typeof module === "object" && module.exports) module.exports = f(); else root.HRA = f(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var MIN = 4, MAX = 12;
  var MAF = { maf: 1, don: 1 };
  var TYPOVI = { reveal: true, meet: true, ghosts: true, last: true, talk: "circle", tTalk: 60, tLast: 30, tNight: 30, tVote: 30, noCam: false, roles: null };
  function rnd(n) {
    var c = typeof crypto !== "undefined" && crypto.getRandomValues ? crypto : null; if (!c) return Math.floor(Math.random() * n);
    var a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n; do { c.getRandomValues(a); } while (a[0] >= lim); return a[0] % n;
  }
  function peremishaty(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nova(code) { return { v: 1, code: code, phase: "lobby", step: 0, night: 0, day: 0, players: [], host: null, set: JSON.parse(JSON.stringify(TYPOVI)), picks: {}, soft: {}, res: null, timer: null, speaker: null, said: [], revote: null, ev: null, winner: null, lastHeal: null, selfHeal: false, locked: false, log: [], games: 0 }; }
  // Скільки яких ролей радимо на n гравців
  function nabir(n) {
    var m = n < 7 ? 1 : n < 10 ? 2 : 3;
    return { maf: m >= 2 ? m - 1 : m, don: m >= 2 ? 1 : 0, cop: 1, doc: n >= 6 ? 1 : 0 };
  }
  function roliHry(s) { return s.set.roles || nabir(s.players.length); }
  function perevirRoli(n, r) {
    var m = r.maf + r.don, z = m + r.cop + r.doc;
    if (n < MIN) return "few"; if (m < 1) return "nomaf"; if (z > n) return "many"; if (m * 2 >= n) return "power"; return "";
  }
  function g(s, id) { for (var i = 0; i < s.players.length; i++) if (s.players[i].id === id) return s.players[i]; return null; }
  function zhyvi(s) { return s.players.filter(function (p) { return p.alive; }); }
  function ids(a) { return a.map(function (p) { return p.id; }); }
  function zRolliu(s, r) { return s.players.filter(function (p) { return p.role === r; })[0] || null; }
  function taimer(s, sek, now) { s.timer = sek ? { end: now + sek * 1000, dur: sek * 1000 } : null; }
  function zapys(s, o) { o.n = s.night; o.d = s.day; s.log.push(o); }

  function rozdaty(s) {
    var n = s.players.length, r = roliHry(s), e = perevirRoli(n, r); if (e) return e;
    var k = []; ["maf", "don", "cop", "doc"].forEach(function (x) { for (var i = 0; i < r[x]; i++) k.push(x); }); while (k.length < n) k.push("civ"); peremishaty(k);
    s.players.forEach(function (p, i) { p.role = k[i]; p.alive = true; p.out = null; p.seen = false; p.n = i + 1; });
    s.night = s.day = 0; s.picks = {}; s.soft = {}; s.res = null; s.revote = null; s.ev = null; s.winner = null; s.lastHeal = null; s.selfHeal = false; s.log = []; s.said = []; s.speaker = null; s.deck = r; s.dead = null;
    return "";
  }
  // Які ролі прокидаються цієї ночі. Якщо ролі вибулих приховані, ведучий «будить» і тих, кого вже немає, щоб місто не здогадалося
  function nich(s) {
    var L = ["n-mafia"]; if (s.set.meet && s.night === 1) return L;
    [["n-don", "don"], ["n-cop", "cop"], ["n-doc", "doc"]].forEach(function (x) { var p = zRolliu(s, x[1]); if (p && (p.alive || !s.set.reveal)) L.push(x[0]); });
    return L;
  }
  function peremoha(s) {
    var z = zhyvi(s), m = z.filter(function (p) { return MAF[p.role]; }).length;
    return m === 0 ? "town" : m * 2 >= z.length ? "mafia" : null;
  }
  function vybuv(s, id, yak) { var p = g(s, id); if (!p || !p.alive) return; p.alive = false; p.out = yak; zapys(s, { t: yak, id: id }); s.winner = peremoha(s); }
  function pidrakhunok(s, nabor, p) { var c = {}; Object.keys(p).forEach(function (k) { var v = p[k]; if (v && nabor.indexOf(v) >= 0) c[v] = (c[v] || 0) + 1; }); var mx = 0; Object.keys(c).forEach(function (k) { mx = Math.max(mx, c[k]); }); return { c: c, max: mx, top: Object.keys(c).filter(function (k) { return c[k] === mx; }) }; }

  function faza(s, f, now) {
    s.phase = f; s.step++; s.soft = {};
    if (f.indexOf("n-") === 0) { s.picks[f] = {}; s.res = null; }
    if (f === "vote") s.picks.vote = {};
    var t = s.set;
    taimer(s, f.indexOf("n-") === 0 ? t.tNight : f === "vote" ? t.tVote : f === "last" ? t.tLast : f === "talk" ? (t.talk === "circle" ? t.tTalk : t.tTalk * Math.min(5, zhyvi(s).length)) : 0, now);
    if (f !== "talk") s.speaker = f === "last" ? s.dead : null;
  }
  function novaNich(s, now) { s.night++; s.picks = {}; s.revote = null; s.ev = null; s.dead = null; faza(s, "sleep", now); }
  function nastupnyiPromovets(s) {
    var n = s.players.length, st = (s.day - 1) % n;
    for (var i = 0; i < n; i++) { var p = s.players[(st + i) % n]; if (p.alive && s.said.indexOf(p.id) < 0) return p.id; } return null;
  }
  function pochatyRozmovu(s, now) { s.said = []; faza(s, "talk", now); if (s.set.talk === "circle") { s.speaker = nastupnyiPromovets(s); s.said.push(s.speaker); } }
  function svitanok(s, now) {
    var k = s.picks["n-mafia"] || {}, zhertva = null, ev = { t: "dawn", killed: null, saved: null, miss: false, meet: s.set.meet && s.night === 1 };
    if (!ev.meet) {
      var r = pidrakhunok(s, ids(zhyvi(s)), k);
      if (r.top.length === 1) zhertva = r.top[0]; else if (r.top.length > 1) { var d = zRolliu(s, "don"); if (d && d.alive && r.top.indexOf(k[d.id]) >= 0) zhertva = k[d.id]; }
      var dc = zRolliu(s, "doc"), lik = dc && dc.alive ? (s.picks["n-doc"] || {})[dc.id] || null : null;
      if (dc && dc.alive) { if (lik === dc.id) s.selfHeal = true; s.lastHeal = lik; }
      if (!zhertva) ev.miss = true; else if (zhertva === lik) ev.saved = zhertva; else ev.killed = zhertva;
      if (lik) zapys(s, { t: "heal", id: lik }); if (ev.saved) zapys(s, { t: "saved", id: ev.saved }); if (ev.miss) zapys(s, { t: "miss" });
    }
    s.day++; s.ev = ev; faza(s, "dawn", now); s.dead = ev.killed; if (ev.killed) vybuv(s, ev.killed, "night");
  }
  // Головна кнопка ведучого «Далі»
  function dali(s, now) {
    now = now || Date.now(); var f = s.phase, e;
    if (f === "lobby") { e = rozdaty(s); if (e) return e; faza(s, "deal", now); return ""; }
    if (f === "deal") { novaNich(s, now); return ""; }
    if (f === "sleep") { faza(s, "n-mafia", now); return ""; }
    if (f.indexOf("n-") === 0) { var L = nich(s), i = L.indexOf(f); if (i >= 0 && L[i + 1]) faza(s, L[i + 1], now); else svitanok(s, now); return ""; }
    if (f === "dawn" || f === "verdict") {
      if (s.winner) { s.games++; faza(s, "over", now); return ""; }
      if (s.dead && s.set.last) { s.z = f; faza(s, "last", now); return ""; }
      if (f === "dawn") pochatyRozmovu(s, now); else novaNich(s, now); return "";
    }
    if (f === "last") { if (s.z === "dawn") pochatyRozmovu(s, now); else novaNich(s, now); s.dead = null; return ""; }
    if (f === "talk") {
      if (s.set.talk === "circle") { var p = nastupnyiPromovets(s); if (p) { s.step++; s.speaker = p; s.said.push(p); taimer(s, s.set.tTalk, now); return ""; } }
      s.revote = null; s.ev = null; faza(s, "vote", now); return "";
    }
    if (f === "vote") {
      var r = pidrakhunok(s, s.revote || ids(zhyvi(s)), s.picks.vote);
      zapys(s, { t: "tally", c: r.c, v: JSON.parse(JSON.stringify(s.picks.vote)) });
      if (r.top.length > 1 && !s.revote) { s.revote = r.top; s.ev = { t: "tie", ids: r.top, c: r.c }; faza(s, "vote", now); return ""; }
      var out = r.top.length === 1 ? r.top[0] : null; s.ev = { t: "verdict", out: out, c: r.c, tie: r.top.length > 1 }; faza(s, "verdict", now); s.dead = out; if (out) vybuv(s, out, "vote"); return "";
    }
    if (f === "over") { s.players.forEach(function (p) { p.role = null; p.alive = true; p.out = null; p.ready = false; }); s.winner = null; s.ev = null; s.night = s.day = 0; s.dead = null; faza(s, "lobby", now); return ""; }
    return "";
  }
  // Одразу до голосування або вільна розмова
  function doHolosuvannia(s, now) { if (s.phase === "talk") { s.revote = null; s.ev = null; faza(s, "vote", now || Date.now()); } }
  function vilno(s, now) { if (s.phase === "talk") { s.speaker = s.speaker ? null : s.said[s.said.length - 1] || nastupnyiPromovets(s); s.step++; taimer(s, s.set.tTalk, now || Date.now()); } }

  // Що зараз може обрати гравець
  function mozhe(s, p) {
    if (!p || !p.alive) return null; var z = zhyvi(s), f = s.phase;
    if (f === "n-mafia" && MAF[p.role] && !(s.set.meet && s.night === 1)) return { t: "kill", k: ids(z.filter(function (x) { return !MAF[x.role]; })) };
    if (f === "n-don" && p.role === "don") return { t: "don", k: ids(z.filter(function (x) { return !MAF[x.role]; })) };
    if (f === "n-cop" && p.role === "cop") return { t: "cop", k: ids(z.filter(function (x) { return x.id !== p.id; })) };
    if (f === "n-doc" && p.role === "doc") return { t: "doc", k: ids(z.filter(function (x) { return x.id !== s.lastHeal && !(x.id === p.id && s.selfHeal); })) };
    if (f === "vote") return { t: "vote", k: (s.revote || ids(z)).filter(function (x) { return x !== p.id; }) };
    return null;
  }
  function kliuch(s) { return s.phase === "vote" ? "vote" : s.phase; }
  // target: кого; tverdo: подвійне клацання (остаточно) чи просто приціл. target "0" у голосуванні: утримався
  function dia(s, id, target, tverdo) {
    var p = g(s, id), m = mozhe(s, p); if (!m) return false;
    var k = kliuch(s), P = s.picks[k] = s.picks[k] || {};
    if ((m.t === "cop" || m.t === "don") && P[id]) return false; // перевірка лише одна за ніч
    if (target === "0" && m.t === "vote") { P[id] = "0"; delete s.soft[id]; return true; }
    if (m.k.indexOf(target) < 0) return false;
    if (!tverdo) { s.soft[id] = target; return true; }
    P[id] = target; delete s.soft[id];
    if (m.t === "cop" || m.t === "don") { var r = g(s, target).role, ok = m.t === "cop" ? !!MAF[r] : r === "cop"; s.res = { t: m.t, who: id, target: target, ok: ok }; zapys(s, { t: m.t, id: target, ok: ok }); }
    return true;
  }
  // Чи всі, хто мав обрати, вже обрали
  function hotovo(s) {
    var f = s.phase; if (f.indexOf("n-") !== 0 && f !== "vote") return true; var P = s.picks[kliuch(s)] || {};
    var L = s.players.filter(function (p) { var m = mozhe(s, p); return m && m.k.length && p.on !== false; }); if (!L.every(function (p) { return P[p.id]; })) return false;
    if (f !== "n-mafia") return true; var v = L.map(function (p) { return P[p.id]; }); return v.every(function (x) { return x === v[0]; });
  }
  function prokynulysia(s, p) {
    var f = s.phase; if (f === "sleep") return false; if (f.indexOf("n-") !== 0) return true;
    if (!p.alive) return !!s.set.ghosts;
    return f === "n-mafia" ? !!MAF[p.role] : p.role === f.slice(2);
  }
  // Хто зараз може говорити (ведучий може завжди)
  function holos(s, p) {
    var f = s.phase; if (f === "lobby" || f === "over") return true; if (f === "sleep" || f === "deal" || f.indexOf("n-") === 0) return false;
    if (f === "last") return s.dead === p.id; if (!p.alive) return false; if (f === "talk") return !s.speaker || s.speaker === p.id; return true;
  }

  // ---------- Що бачить конкретна людина ----------
  function vyd(s, id, now) {
    now = now || Date.now(); var host = !!(s.host && s.host.id === id), me = g(s, id), nich0 = s.phase === "sleep" || s.phase.indexOf("n-") === 0;
    var bach = host || (me && prokynulysia(s, me)), pryvyd = !host && me && !me.alive && s.set.ghosts && s.phase !== "over", vseVidno = host || pryvyd || s.phase === "over";
    var o = { code: s.code, step: s.step, phase: nich0 && !bach ? "night" : s.phase, night: s.night, day: s.day, host: s.host && { id: s.host.id, name: s.host.name, peer: s.host.peer, cam: s.host.cam, mic: s.host.mic, on: s.host.on !== false }, isHost: host, bach: !!bach, ghost: !!pryvyd, locked: s.locked,
      set: s.set, left: s.timer ? Math.max(0, s.timer.end - now) : null, dur: s.timer ? s.timer.dur : null, speaker: s.speaker, winner: s.phase === "over" ? s.winner : null, dead: s.phase === "dawn" || s.phase === "verdict" || s.phase === "last" ? s.dead : null };
    o.deck = s.phase === "lobby" ? roliHry(s) : s.deck;
    var mafNich = me && me.alive && MAF[me.role] && s.phase === "n-mafia";
    o.players = s.players.map(function (p) {
      var x = { id: p.id, n: p.n, name: p.name, peer: p.peer, on: p.on !== false, cam: !!p.cam, mic: !!p.mic, ready: !!p.ready, alive: p.alive !== false, out: p.out || null, talk: s.phase === "n-mafia" ? false : holos(s, p) };
      if (p.role && (p.id === id || vseVidno || (!x.alive && s.set.reveal) || (mafNich && MAF[p.role]))) x.role = p.role;
      if (host) x.seen = !!p.seen;
      return x;
    });
    if (me) { o.me = { id: me.id, role: me.role || null, alive: me.alive !== false }; var m = mozhe(s, me); if (m) { o.act = { t: m.t, k: m.k, done: (s.picks[kliuch(s)] || {})[id] || null, soft: s.soft[id] || null }; } }
    if (me && s.res && s.res.who === id && s.phase === "n-" + s.res.t) o.res = { t: s.res.t, target: s.res.target, ok: s.res.ok };
    // приціли: мафія бачить своїх, ведучий і привиди бачать усіх; голоси на зборах відкриті
    if (s.phase === "vote" || (bach && nich0 && (mafNich || host || pryvyd))) { o.aim = Object.assign({}, s.picks[kliuch(s)] || {}); if (s.phase !== "vote") o.soft = Object.assign({}, s.soft); }
    if (s.phase === "vote" && s.revote) o.revote = s.revote;
    if (s.ev && (s.phase === "dawn" || s.phase === "verdict" || s.phase === "vote" || s.phase === "last")) { o.ev = { t: s.ev.t, killed: s.ev.killed, out: s.ev.out, c: s.ev.c, tie: s.ev.tie, ids: s.ev.ids, meet: s.ev.meet, quiet: s.ev.t === "dawn" && !s.ev.killed }; if (host) { o.ev.saved = s.ev.saved; o.ev.miss = s.ev.miss; } }
    if (host) { o.ready = hotovo(s); if (s.res) o.res = s.res; o.err = s.phase === "lobby" ? perevirRoli(s.players.length, roliHry(s)) : ""; }
    if (host || s.phase === "over") o.log = s.log;
    return o;
  }
  return { MIN: MIN, MAX: MAX, MAF: MAF, nova: nova, nabir: nabir, roliHry: roliHry, perevirRoli: perevirRoli, dali: dali, dia: dia, mozhe: mozhe, hotovo: hotovo, vyd: vyd, g: g, zhyvi: zhyvi, vybuv: vybuv, doHolosuvannia: doHolosuvannia, vilno: vilno, holos: holos, zRolliu: zRolliu, peremishaty: peremishaty, rnd: rnd, nich: nich };
});
