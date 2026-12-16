/*
  АКАУНТИ НА САЙТІ: вхід, реєстрація, особисті бали й рівні, «онлайн» у команді.
  Підключається після dani.js, dosyagnennia.js і dosyagnennia-znaky.js (і перед pashalky.js).
  Зберігаємо лише логін, ім'я на сайті й пароль (на сервері — тільки хеш). Пошти й телефона не просимо.
*/
(function () {
  var D = window.DANI || {}, A = window.DOSYAGNENNIA || { spysok: [], osobysti: [], ryvni: {}, rivni: [0] }, Z = window.ZNAKY || {};
  var API = String((D.kapsula || {}).adresa || "").trim();
  var apiOk = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(API);
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  var token = get("prostir-token") || "";
  var ya = null; try { ya = JSON.parse(get("prostir-ya")); } catch (e) {}
  if (!token) ya = null;
  var subs = [];
  function emit() { subs.forEach(function (f) { try { f(ya); } catch (e) {} }); paintBtn(); }
  function post(body) {
    if (!apiOk) return Promise.resolve({ ok: false, message: "Акаунти ще не підключені" });
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, message: "Немає зв'язку. Перевірте інтернет" }; });
  }
  function pl(n, a, b, c) { var m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); }
  function setYa(t, u) {
    token = t || ""; ya = u || null;
    set("prostir-token", token || null); set("prostir-ya", ya ? JSON.stringify(ya) : null);
    emit();
  }
  function localFinds() { return window.PASHALKY ? window.PASHALKY.mine() : (function () { try { return JSON.parse(get("prostir-znahidky")) || []; } catch (e) { return []; } })(); }

  /* ----- Особисті бали й рівні ----- */
  var DAY = 864e5;
  function stanOsoby(u) {
    var finds = (u && u.znahidky) || [];
    var uniq = finds.filter(function (x, i) { return finds.indexOf(x) === i; });
    var out = [];
    A.osobysti.forEach(function (a) {
      var src = a.dzherelo || "admin", tsil = a.tsil || 1, v = 0, t = 0;
      if (!u) v = 0;
      else if (src === "reiestratsiia") { v = 1; t = u.stvoreno; }
      else if (src === "komanda") v = u.komanda ? 1 : 0;
      else if (src === "lyst") v = u.lyst ? 1 : 0;
      else if (src === "dni-akaunta") v = u.stvoreno ? Math.floor((Date.now() - u.stvoreno) / DAY) : 0;
      else if (src === "moi-pashalky") v = uniq.length;
      else if (src === "riven") v = 0; // рахується нижче, коли вже відомі бали
      else { var p = (u.progres || {})[a.id]; if (p) { v = p.z; t = p.t; } }
      out.push({ a: a, s: { v: Math.min(v, tsil), raw: v, tsil: tsil, got: v >= tsil, date: t, p: Math.min(1, v / tsil), osobyste: true } });
    });
    A.spysok.forEach(function (a) {
      if (a.dzherelo !== "pashalka") return;
      var got = uniq.indexOf(a.id) >= 0;
      out.push({ a: a, s: { v: got ? 1 : 0, raw: got ? 1 : 0, tsil: 1, got: got, date: 0, p: got ? 1 : 0, osobyste: true } });
    });
    var baly = 0, max = 0, got = 0;
    out.forEach(function (x) { var b = (A.ryvni[x.a.ryven] || {}).baly || 0; max += b; if (x.s.got) { baly += b; got++; } });
    var R = A.rivni || [0], lvl = 1;
    for (var i = 0; i < R.length; i++) if (baly >= R[i]) lvl = i + 1;
    // Досягнення за рівень: самі теж дають бали, тому перевіряємо від меншого рівня до більшого
    out.filter(function (x) { return x.a.dzherelo === "riven"; }).sort(function (p, q) { return p.a.tsil - q.a.tsil; }).forEach(function (x) {
      var s = x.s; s.raw = lvl; s.v = Math.min(lvl, s.tsil); s.p = Math.min(1, lvl / s.tsil); s.got = !!u && lvl >= s.tsil;
      if (!s.got) return;
      got++; baly += (A.ryvni[x.a.ryven] || {}).baly || 0;
      for (var j = 0; j < R.length; j++) if (baly >= R[j]) lvl = j + 1;
    });
    var from = R[lvl - 1] || 0, to = R[lvl] || null;
    // Почесний рівень (dani.js → koordynator.riven). rivenBaly: рівень, зароблений балами, за ним дають нагороди
    var ps = osoba(u);
    if (ps && ps.riven) return { spysok: out, baly: baly, max: max, got: got, vsogo: out.length, riven: ps.riven, rivenBaly: lvl, zvannia: ps.zvannia || zvannia(lvl), pochesnyi: true, vid: 0, do: null, p: 1 };
    return { spysok: out, baly: baly, max: max, got: got, vsogo: out.length, rivenBaly: lvl, zvannia: zvannia(lvl), riven: lvl, vid: from, do: to, p: to ? (baly - from) / (to - from) : 1 };
  }
  var GRAD = [["#DAF767", "#2B3FD6"], ["#FF8870", "#FFC93C"], ["#8FE0C6", "#2B3FD6"], ["#FFC93C", "#FF5C8A"], ["#8496FF", "#DAF767"], ["#FF5C8A", "#8496FF"],
    ["#FFE27A", "#FF8870"], ["#B9F0DD", "#8496FF"], ["#1B2559", "#2B3FD6"], ["#FFC6D6", "#FFE27A"], ["#DAF767", "#8FE0C6"], ["#FF8870", "#7A4BD6"]];
  var EMOJI = ["", "🦊", "🐼", "🐸", "🦉", "🐙", "🦄", "🐝", "🐱", "🐶", "🐢", "🦖", "🚀", "⚡", "🔥", "🌈", "🌻", "🍀", "🎧", "🎨", "🎮", "⚽", "📚", "🎸", "👾", "💎", "🌙", "⭐", "🍕", "🧩"];
  // Форми аватарки: [номер, назва]. Номер 2 (шестикутник) прибрано; у кого він лишився, бачить коло
  var FRAMES = [[0, "Коло"], [1, "Квадратик"], [3, "Кутики"]];
  // Людина з команди (dani.js), до якої адмін прив'язав акаунт: посада й фото
  function osoba(u) {
    var n = u && (u.komanda || (ya && u.id && u.id === ya.id && ya.komanda)); if (!n) return null;
    var k = D.koordynator || {}, x = k.imia === n ? k : (D.komanda || []).concat(D.uchasnyky || []).filter(function (p) { return p && p.imia === n; })[0];
    var rol = String((x && x.rol) || "").replace(/\s+простору$/i, "");
    return { imia: n, rol: rol, foto: (x && x.foto) || "", riven: (x && +x.riven) || 0, zvannia: (x && x.zvannia) || "" };
  }
  // Підпис посади: «Координатор», «Голова», а без посади просто «Команда простору»
  function posada(u) { var o = osoba(u); return o ? (o.rol ? "Команда простору: " + o.rol : "Команда простору") : ""; }
  // Звання за рівнем (рейтингова шкала)
  var ZVANNIA = ["Новачок", "Гість", "Свій", "Активіст", "Ентузіаст", "Ініціатор", "Драйвер", "Натхненник", "Лідер", "Наставник", "Зірка простору", "Майстер", "Герой", "Легенда", "Міф простору"];
  function zvannia(lvl) { return ZVANNIA[Math.max(0, Math.min(ZVANNIA.length - 1, lvl - 1))]; }
  function avatar(u, cls) {
    var s = document.createElement("span");
    var av = (u && u.avatar) || null;
    var name = (u && (u.imia || u.login)) || "?";
    var h = 0; for (var i = 0; i < (u && u.id || name).length; i++) h = (h * 31 + (u && u.id || name).charCodeAt(i)) >>> 0;
    var g = GRAD[av && av.t != null ? av.t % GRAD.length : h % GRAD.length];
    var f = av ? (+av.f || 0) : 0; if (f === 2) f = 0;
    s.className = "acc-av f" + f + (cls ? " " + cls : "");
    s.style.setProperty("--g", "linear-gradient(135deg," + g[0] + "," + g[1] + ")");
    var i2 = document.createElement("i"), o = osoba(u);
    if (o && o.foto && !(av && av.z === "symvol")) {
      var im = document.createElement("img"); im.alt = ""; im.src = o.foto.replace(/([^\/]+)$/, "mini/$1");
      im.onerror = function () { im.onerror = null; im.src = o.foto; };
      i2.appendChild(im); s.classList.add("foto");
    }
    else if (av && av.e) { i2.textContent = av.e; s.classList.add("emo"); }
    else i2.textContent = name.trim().split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
    s.appendChild(i2);
    return s;
  }
  function pickAvatar(box, cur, onChange) {
    var st = { e: (cur && cur.e) || "", t: cur && cur.t != null ? cur.t : 0, f: (cur && +cur.f) || 0, z: (cur && cur.z) || "" };
    if (st.f === 2) st.f = 0;
    var me = osoba(ya), foto = me && me.foto;
    if (!foto) st.z = ""; else if (st.z !== "symvol") st.z = "foto";
    box.innerHTML = "";
    var pv = el("div", "pk-pv"), big = el("div", "pk-big");
    pv.appendChild(big); box.appendChild(pv);
    function paint() { big.innerHTML = ""; var a = avatar({ id: ya && ya.id, imia: ya ? ya.imia : "Я", komanda: ya && ya.komanda, avatar: st }); big.appendChild(a); onChange && onChange(st); }
    function row(title, items, mk, key) {
      box.appendChild(el("p", "pk-t", title));
      var r = el("div", "pk-row pk-" + key);
      items.forEach(function (it, i) {
        var b = el("button", "pk-b"); b.type = "button"; mk(b, it, i);
        var val = key === "e" ? it : key === "f" ? it[0] : i;
        b.setAttribute("aria-pressed", String(key === "e" && st.z === "foto" ? it === "foto" : st[key] === val));
        b.addEventListener("click", function () { if (val === "foto") st.z = "foto"; else { st[key] = val; if (key === "e" && foto) st.z = "symvol"; } r.querySelectorAll(".pk-b").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); paint(); });
        r.appendChild(b);
      });
      box.appendChild(r);
    }
    row(foto ? "Фото або символ" : "Символ", (foto ? ["foto"] : []).concat(EMOJI), function (b, it) {
      if (it === "foto") { var fi = el("img"); fi.alt = ""; fi.src = foto.replace(/([^\/]+)$/, "mini/$1"); fi.onerror = function () { fi.onerror = null; fi.src = foto; }; b.appendChild(fi); b.classList.add("pk-foto"); b.setAttribute("aria-label", "Моє фото з команди"); return; } b.textContent = it || "Аа"; b.setAttribute("aria-label", it ? "Символ " + it : "Ініціали"); if (!it) b.classList.add("pk-ini"); }, "e");
    row("Колір", GRAD, function (b, g, i) { b.style.background = "linear-gradient(135deg," + g[0] + "," + g[1] + ")"; b.setAttribute("aria-label", "Колір " + (i + 1)); b.classList.add("pk-sw"); }, "t");
    row("Форма", FRAMES, function (b, f, i) { var a = el("span", "acc-av f" + f[0]); a.style.setProperty("--g", "#DCE3FB"); a.appendChild(el("i")); b.appendChild(a); b.appendChild(el("small", "", f[1])); b.classList.add("pk-fr"); }, "f");
    paint();
    return function () { return st; };
  }

  /* ----- Стилі ----- */
  var css = document.createElement("style");
  css.textContent = [
    ".acc-btn{display:inline-flex;align-items:center;gap:.55rem;font:inherit;font-size:.95rem;font-weight:600;color:#1B2559;cursor:pointer;padding:.3rem .95rem .3rem .3rem;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid rgba(27,37,89,.16);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s;white-space:nowrap;position:relative}",
    ".acc-btn:hover{transform:translateY(-2px);box-shadow:0 10px 24px -10px rgba(13,20,70,.5)}",
    ".acc-btn .acc-av{width:2rem;height:2rem;font-size:.75rem}",
    ".acc-btn .acc-in{display:grid;place-items:center;width:2rem;height:2rem;border-radius:50%;background:#0D1446;color:#DAF767}",
    ".acc-btn .acc-in svg{width:1.05rem;height:1.05rem}",
    ".acc-btn small{font-weight:700;font-size:.72rem;padding:.12rem .45rem;border-radius:999px;background:#DAF767;color:#1B2559;margin-left:.1rem}",
    ".acc-btn.dark{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.22)}",
    ".acc-av{display:inline-grid;place-items:stretch;flex:none;position:relative;border-radius:50%;color:#0D1446;font-family:Unbounded,'Arial Black',sans-serif;font-weight:700;letter-spacing:-.02em;box-sizing:border-box}",
    ".acc-av>i{grid-area:1/1;min-width:0;min-height:0;display:grid;place-items:center;overflow:hidden;border-radius:inherit;font-style:normal;line-height:1;background:var(--g);box-shadow:inset 0 -3px 8px rgba(13,20,70,.2)}",
    ".acc-av.foto>i{box-shadow:none}",
    ".acc-av img{display:block;width:100%;height:100%;object-fit:cover}",
    ".acc-av.f1{border-radius:28%}",
    /* «Кутики»: плитка логотипа простору, чотири дужки по кутах і картинка всередині */
    ".acc-av.f3{border-radius:26%;box-shadow:none!important;background:#213BDA url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke-width='6' stroke-linecap='round'%3E%3Cg stroke='%23DAF767'%3E%3Cpath d='M9 38V25A16 16 0 0 1 25 9H38'/%3E%3Cpath d='M91 62V75A16 16 0 0 1 75 91H62'/%3E%3Cpath d='M38 91H25A16 16 0 0 1 9 75V62'/%3E%3C/g%3E%3Cpath stroke='%23FF8870' d='M62 9H75A16 16 0 0 1 91 25V38'/%3E%3C/svg%3E\") center/100% 100% no-repeat}",
    ".acc-av.f3>i{position:absolute;inset:17%;border-radius:22%;font-size:.7em}",
    ".acc-av.emo{font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif;font-size:1.6em;letter-spacing:0;line-height:1}",
    ".acc-btn .acc-nm{display:inline;margin:0;font-size:inherit}",
    ".pk-b.pk-foto{overflow:hidden}.pk-b.pk-foto img{width:100%;height:100%;object-fit:cover;display:block}",
    ".pk-pv{display:grid;place-items:center;margin:.4rem 0 1rem}",
    ".pk-big .acc-av{width:6.5rem;height:6.5rem;font-size:2.4rem}",
    ".pk-big .acc-av.emo{font-size:3.2rem}",
    ".pk-t{margin:.8rem 0 .45rem;font-size:.8rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.7}",
    ".pk-row{display:flex;flex-wrap:wrap;gap:.4rem}",
    ".pk-b{width:2.6rem;height:2.6rem;border-radius:12px;border:2px solid transparent;background:rgba(255,255,255,.08);color:#fff;font-size:1.35rem;cursor:pointer;display:grid;place-items:center;transition:transform .2s;padding:0}",
    ".pk-b:hover{transform:scale(1.08)}",
    ".pk-b[aria-pressed=true]{border-color:#DAF767;background:rgba(218,247,103,.18)}",
    ".pk-b.pk-ini{font-size:.8rem;font-weight:800;font-family:Unbounded,'Arial Black',sans-serif}",
    ".pk-b.pk-sw{border-radius:50%;border-width:3px}",
    ".pk-b.pk-sw[aria-pressed=true]{border-color:#fff;box-shadow:0 0 0 2px #DAF767}",
    ".pk-b.pk-fr{width:auto;height:auto;padding:.45rem .6rem;gap:.3rem;font-size:.75rem}",
    ".pk-b.pk-fr .acc-av{width:1.8rem;height:1.8rem}",
    ".pk-b.pk-fr small{font-size:.72rem;font-weight:600}",
    ".acc-ttl{display:inline-flex;align-items:center;gap:.35rem;margin-top:.35rem;padding:.2rem .65rem;border-radius:999px;background:rgba(255,201,60,.18);color:#FFC93C;font-size:.75rem;font-weight:800;letter-spacing:.02em}",
    ".acc-ch{display:inline-flex;align-items:center;gap:.35rem;border:0;background:none;color:#DAF767;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer;padding:0;margin-top:.4rem;text-decoration:underline;text-underline-offset:.2em}",
    ".acc-steps{display:flex;gap:.35rem;margin-bottom:1rem}",
    ".acc-steps i{flex:1;height:4px;border-radius:999px;background:rgba(255,255,255,.15)}",
    ".acc-steps i.on{background:#DAF767}",
    "@media (max-width:560px){.acc-modal{place-items:end stretch;padding:0}.acc-card{width:100%;border-radius:26px 26px 0 0;max-height:92vh;padding:1.4rem 1.2rem calc(1.4rem + env(safe-area-inset-bottom));transform:translateY(100%)}.acc-modal.on .acc-card{transform:none}.acc-card h2{font-size:1.25rem}.acc-f input{font-size:16px}}",
    ".acc-gbox{display:flex;justify-content:center;min-height:44px;margin:.2rem 0 .3rem}",
    ".acc-g{display:flex;justify-content:center;width:100%}.acc-g.off{font-size:.85rem;opacity:.7;text-align:center}",
    ".acc-or{display:flex;align-items:center;gap:.8rem;margin:.6rem 0 1rem;font-size:.8rem;font-weight:600;opacity:.6;text-transform:uppercase;letter-spacing:.08em}",
    ".acc-or::before,.acc-or::after{content:'';flex:1;height:1px;background:rgba(255,255,255,.25)}",
    ".acc-nm{display:grid;gap:.35rem;margin:.2rem 0 .4rem;font-size:.85rem;font-weight:600}",
    ".acc-nm input{font:inherit;font-weight:500;padding:.75rem 1rem;border-radius:14px;border:2px solid transparent;background:#fff;color:#1B2559;outline:none}",
    ".acc-nm input:focus{border-color:#DAF767}",
    ".acc-more{display:block;margin-top:.9rem;text-align:center;color:#DAF767;font-weight:600;font-size:.9rem}",
    ".acc-link{display:grid;gap:.5rem;justify-items:center;margin-top:1.1rem;padding-top:1rem;border-top:1px solid rgba(255,255,255,.14)}.acc-link small{opacity:.75}",
    ".acc-modal{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:1rem;background:rgba(8,12,46,.62);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;transition:opacity .35s ease;font-family:'Golos Text','Segoe UI',Arial,sans-serif}",
    ".acc-modal.on{opacity:1}",
    ".acc-card{position:relative;width:min(27rem,100%);max-height:calc(100vh - 2rem);overflow:auto;padding:1.8rem 1.6rem 1.5rem;border-radius:28px;color:#fff;background:radial-gradient(28rem 18rem at 100% 0%,rgba(43,63,214,.75),transparent 70%),radial-gradient(20rem 14rem at 0% 100%,rgba(255,136,112,.2),transparent 70%),#0D1446;box-shadow:0 40px 90px -30px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.12) inset;transform:translateY(18px) scale(.97);transition:transform .5s cubic-bezier(.2,.8,.2,1)}",
    ".acc-modal.on .acc-card{transform:none}",
    ".acc-x{position:absolute;top:1rem;right:1rem;width:2.3rem;height:2.3rem;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:1.2rem;cursor:pointer}",
    ".acc-x:hover{background:rgba(255,255,255,.2)}",
    ".acc-logo{width:3rem;height:3rem;display:block;margin-bottom:1rem}",
    ".acc-card h2{font-family:Unbounded,'Arial Black',sans-serif;font-size:1.45rem;line-height:1.15;margin:0 0 .4rem}",
    ".acc-card p.sub{margin:0 0 1.3rem;opacity:.78;font-size:.95rem;line-height:1.45}",
    ".acc-tabs{display:grid;grid-template-columns:1fr 1fr;gap:.3rem;padding:.3rem;border-radius:999px;background:rgba(255,255,255,.08);margin-bottom:1.2rem}",
    ".acc-tabs button{border:0;border-radius:999px;padding:.6rem;font:inherit;font-weight:600;color:#fff;background:none;cursor:pointer}",
    ".acc-tabs button[aria-selected=true]{background:#DAF767;color:#1B2559}",
    ".acc-f{display:grid;gap:.85rem}",
    ".acc-f label{display:grid;gap:.35rem;font-size:.88rem;font-weight:600}",
    ".acc-f label span{opacity:.85}",
    ".acc-f label em{font-style:normal;font-weight:400;opacity:.6;font-size:.8rem}",
    ".acc-f input{font:inherit;font-size:1rem;padding:.8rem 1rem;border-radius:14px;border:2px solid transparent;background:#fff;color:#1B2559;outline:none;width:100%;box-sizing:border-box}",
    ".acc-f input:focus{border-color:#DAF767;box-shadow:0 0 0 4px rgba(218,247,103,.25)}",
    ".acc-pw{position:relative}",
    ".acc-pw button{position:absolute;right:.5rem;top:50%;transform:translateY(-50%);border:0;background:none;color:#5A6290;cursor:pointer;font:inherit;font-size:.8rem;font-weight:600;padding:.3rem .5rem}",
    ".acc-go{margin-top:.4rem;border:0;border-radius:999px;padding:.95rem 1.2rem;font:inherit;font-weight:700;font-size:1rem;background:#DAF767;color:#1B2559;cursor:pointer;transition:transform .2s,filter .2s}",
    ".acc-go:hover{filter:brightness(1.06)}.acc-go:active{transform:scale(.97)}.acc-go:disabled{opacity:.55;cursor:wait}",
    ".acc-err{min-height:1.3em;margin:.2rem 0 0;color:#FFB3A2;font-size:.9rem}",
    ".acc-note{margin:1rem 0 0;font-size:.8rem;opacity:.6;line-height:1.45}",
    ".acc-me{display:flex;align-items:center;gap:1rem;margin-bottom:1.2rem}",
    ".acc-me .acc-av{width:4rem;height:4rem;font-size:1.25rem}",
    ".acc-me b{display:block;font-family:Unbounded,'Arial Black',sans-serif;font-size:1.15rem}",
    ".acc-me span{opacity:.7;font-size:.88rem}",
    ".acc-team{display:inline-flex;align-items:center;gap:.4rem;margin-top:.35rem;padding:.2rem .6rem;border-radius:999px;background:rgba(218,247,103,.16);color:#DAF767;font-size:.75rem;font-weight:700}",
    ".acc-lv{padding:1rem;border-radius:18px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}",
    ".acc-lv-top{display:flex;justify-content:space-between;align-items:baseline;font-size:.88rem}",
    ".acc-lv-top b{font-family:Unbounded,'Arial Black',sans-serif;font-size:1.5rem}",
    ".acc-bar{height:9px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden;margin:.6rem 0 .4rem}",
    ".acc-bar i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#DAF767,#FFC93C,#FF8870)}",
    ".acc-lv small{opacity:.7;font-size:.8rem}",
    ".acc-acts{display:grid;grid-template-columns:1fr auto;gap:.6rem;margin-top:1.1rem}",
    ".acc-acts a{display:grid;place-items:center;text-decoration:none;border-radius:999px;padding:.85rem;font-weight:700;background:#DAF767;color:#1B2559}",
    ".acc-acts button{border:1px solid rgba(255,255,255,.25);background:none;color:#fff;border-radius:999px;padding:.85rem 1.1rem;font:inherit;font-weight:600;cursor:pointer}",
    "#team li.is-online .mc,#team li.is-online .kc{box-shadow:0 0 0 4px #2EE07A,0 0 36px rgba(46,224,122,.6)!important}",
    ".onl{position:absolute;z-index:8;top:.7rem;left:.7rem;display:inline-flex;align-items:center;gap:.4rem;padding:.3rem .7rem .3rem .55rem;border-radius:999px;background:#0D1446;color:#fff;font-size:.74rem;font-weight:700;letter-spacing:.02em;pointer-events:none;box-shadow:0 6px 16px -6px rgba(0,0,0,.5)}",
    ".onl i{width:.6rem;height:.6rem;border-radius:50%;background:#2EE07A;animation:onlPing 1.8s ease-out infinite}",
    "@keyframes onlPing{0%{box-shadow:0 0 0 0 rgba(46,224,122,.75)}70%{box-shadow:0 0 0 .55rem rgba(46,224,122,0)}100%{box-shadow:0 0 0 0 rgba(46,224,122,0)}}",
    ".acc-acts button.acc-go{border-color:transparent;background:#DAF767;color:#1B2559;font-weight:700}",
    "@media (max-width:460px){.acc-btn .acc-av+.acc-nm{display:none}.acc-btn{padding-right:.6rem}}",
    "@media (max-width:800px){.acc-btn{font-size:.8rem}.acc-btn .acc-nm{max-width:6.5rem;overflow:hidden;text-overflow:ellipsis}}",
    "@media (prefers-reduced-motion:reduce){.acc-modal,.acc-card{transition:none}.onl i{animation:none}}"
  ].join("\n");
  document.head.appendChild(css);
  var LOGO = '<svg class="acc-logo" viewBox="-14 -14 128 128" aria-hidden="true"><path d="M0 47V19A19 19 0 0 1 19 0H47V18H24A6 6 0 0 0 18 24V47Z" fill="#DAF767"/><path d="M0 47V19A19 19 0 0 1 19 0H47V18H24A6 6 0 0 0 18 24V47Z" fill="#FF8870" transform="rotate(90 50 50)"/><path d="M0 47V19A19 19 0 0 1 19 0H47V18H24A6 6 0 0 0 18 24V47Z" fill="#DAF767" transform="rotate(180 50 50)"/><path d="M0 47V19A19 19 0 0 1 19 0H47V18H24A6 6 0 0 0 18 24V47Z" fill="#DAF767" transform="rotate(270 50 50)"/></svg>';
  var USER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>';

  /* ----- Кнопка акаунта ----- */
  var btn;
  function paintBtn() {
    if (!btn) return;
    btn.innerHTML = "";
    if (ya) {
      btn.appendChild(avatar(ya));
      var nm = document.createElement("span"); nm.className = "acc-nm"; nm.textContent = ya.imia; btn.appendChild(nm);
      var st = stanOsoby(ya), sm = document.createElement("small"); sm.textContent = st.baly; sm.title = "Ваші бали"; btn.appendChild(sm);
      btn.setAttribute("aria-label", "Мій акаунт: " + ya.imia + ", " + st.baly + " балів");
    } else {
      btn.insertAdjacentHTML("beforeend", '<span class="acc-in">' + USER + "</span>");
      btn.appendChild(document.createTextNode("Увійти"));
      btn.setAttribute("aria-label", "Увійти або зареєструватися");
    }
  }
  function mountBtn() {
    if (!apiOk || document.documentElement.hasAttribute("data-bez-akaunta")) return;
    btn = document.createElement("button");
    btn.type = "button"; btn.className = "acc-btn";
    btn.addEventListener("click", function () { open(ya ? "ya" : "vhid"); });
    var slot = document.getElementById("acc-slot"), top = document.querySelector(".top");
    if (slot) { if (!slot.hasAttribute("data-svitlo")) btn.classList.add("dark"); slot.appendChild(btn); }
    else if (top) top.appendChild(btn);
    else { btn.style.cssText = "position:fixed;top:1rem;right:1rem;z-index:60"; document.body.appendChild(btn); }
    paintBtn();
  }

  /* ----- Вікно входу / профілю ----- */
  var modal, lastFocus;
  function close() {
    if (!modal) return;
    var m = modal; modal = null;
    m.classList.remove("on");
    setTimeout(function () { m.remove(); }, 350);
    document.removeEventListener("keydown", onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function onKey(e) { if (e.key === "Escape") close(); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function open(view) {
    if (!apiOk) return;
    if (modal) close();
    lastFocus = document.activeElement;
    modal = el("div", "acc-modal");
    modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true");
    var card = el("div", "acc-card");
    var x = el("button", "acc-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Закрити"); x.addEventListener("click", close);
    card.appendChild(x);
    modal.appendChild(card);
    modal.addEventListener("pointerdown", function (e) { if (e.target === modal) close(); });
    document.body.appendChild(modal);
    document.addEventListener("keydown", onKey);
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (modal) modal.classList.add("on"); }); });
    if (view === "ya" && ya) drawMe(card); else drawAuth(card, view === "reiestratsiia" ? "reiestratsiia" : "vhid");
  }
  /* ----- Вхід через Google (Google Identity Services) ----- */
  var GID = String(D.google_client_id || "").trim(), gisP = null;
  function gis() {
    if (!gisP) gisP = new Promise(function (res, rej) {
      if (window.google && google.accounts && google.accounts.id) return res();
      var sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client"; sc.async = true;
      sc.onload = function () { res(); }; sc.onerror = function () { gisP = null; rej(); };
      document.head.appendChild(sc);
    });
    return gisP;
  }
  var gisCb = null;
  function googleButton(box, text, onDone, onErr) {
    if (!GID) return false;
    var slot = el("div", "acc-g"); box.appendChild(slot);
    var w = Math.max(220, Math.min(380, Math.round(box.getBoundingClientRect().width || 320)));
    gis().then(function () {
      gisCb = function (resp) {
        onErr("");
        post({ a: "google", idToken: resp.credential, token: token || "", ids: localFinds() }).then(function (j) {
          if (!j || !j.ok) { onErr((j && j.message) || "Не вдалося увійти через Google"); return; }
          onDone(j);
        });
      };
      if (!gis.inited) { google.accounts.id.initialize({ client_id: GID, callback: function (r) { gisCb && gisCb(r); }, ux_mode: "popup", itp_support: true }); gis.inited = true; }
      google.accounts.id.renderButton(slot, { theme: "filled_black", size: "large", shape: "pill", text: text, locale: "uk", width: w, logo_alignment: "left" });
    }).catch(function () { slot.textContent = "Google зараз недоступний. Увійдіть за логіном і паролем."; slot.className = "acc-g off"; });
    return true;
  }

  function drawAuth(card, mode) {
    while (card.childNodes.length > 1) card.removeChild(card.lastChild);
    card.insertAdjacentHTML("beforeend", LOGO);
    if (mode === "reiestratsiia") { var stp = el("div", "acc-steps"); stp.innerHTML = '<i class="on"></i><i></i>'; card.appendChild(stp); }
    card.appendChild(el("h2", "", mode === "vhid" ? "З поверненням!" : "Створіть акаунт"));
    card.appendChild(el("p", "sub", mode === "vhid" ? "Увійдіть, щоб збирати особисті досягнення, бали й рівні." : "Збирайте особисті досягнення, знаходьте пасхалки й піднімайтеся в рейтингу простору."));
    var tabs = el("div", "acc-tabs"); tabs.setAttribute("role", "tablist");
    [["vhid", "Вхід"], ["reiestratsiia", "Реєстрація"]].forEach(function (t) {
      var b = el("button", "", t[1]); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(mode === t[0]));
      b.addEventListener("click", function () { drawAuth(card, t[0]); });
      tabs.appendChild(b);
    });
    card.appendChild(tabs);
    var gerr = el("p", "acc-err"); gerr.setAttribute("role", "alert");
    var gbox = el("div", "acc-gbox");
    if (googleButton(gbox, mode === "vhid" ? "signin_with" : "signup_with", function (j) {
      setYa(j.token, j.ya); sync(); startPulse();
      if (j.novyi) { drawAvatarStep(card, true); if (window.PASHALKY && window.PASHALKY.toast) window.PASHALKY.toast(A.osobysti[0], "Ласкаво просимо до простору!"); }
      else drawMe(card, false);
    }, function (m) { gerr.textContent = m; })) {
      card.appendChild(gbox); card.appendChild(gerr);
      card.appendChild(el("div", "acc-or", "або за логіном"));
    }
    var f = el("form", "acc-f"); f.noValidate = true;
    function field(name, label, hint, type, ac) {
      var l = el("label"); l.appendChild(el("span", "", label));
      var wrap = type === "password" ? el("div", "acc-pw") : null;
      var i = el("input"); i.name = name; i.type = type || "text"; i.autocomplete = ac || "off"; i.spellcheck = false;
      if (name === "login") { i.autocapitalize = "none"; i.placeholder = "наприклад, olena_k"; }
      if (wrap) {
        wrap.appendChild(i);
        var eye = el("button", "", "Показати"); eye.type = "button";
        eye.addEventListener("click", function () { var s = i.type === "password"; i.type = s ? "text" : "password"; eye.textContent = s ? "Сховати" : "Показати"; });
        wrap.appendChild(eye); l.appendChild(wrap);
      } else l.appendChild(i);
      if (hint) l.appendChild(el("em", "", hint));
      f.appendChild(l);
      return i;
    }
    var login = field("login", "Логін", mode === "reiestratsiia" ? "Латинські літери, цифри, «.» або «_», від 3 до 20 символів" : "", "text", "username");
    var imia = mode === "reiestratsiia" ? field("imia", "Ім'я на сайті", "Так вас бачитимуть у рейтингу. Можна нікнейм", "text", "nickname") : null;
    var parol = field("parol", "Пароль", mode === "reiestratsiia" ? "Щонайменше 6 символів" : "", "password", mode === "vhid" ? "current-password" : "new-password");
    var go = el("button", "acc-go", mode === "vhid" ? "Увійти" : "Створити акаунт"); go.type = "submit";
    f.appendChild(go);
    var err = el("p", "acc-err"); err.setAttribute("role", "alert"); f.appendChild(err);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      err.textContent = "";
      var lg = login.value.trim().toLowerCase();
      if (mode === "reiestratsiia" && !/^[a-z0-9_.]{3,20}$/.test(lg)) { err.textContent = "Логін: 3–20 латинських літер, цифр, «.» або «_»"; login.focus(); return; }
      if (imia && imia.value.trim().length < 2) { err.textContent = "Напишіть ім'я або нікнейм"; imia.focus(); return; }
      if (parol.value.length < (mode === "reiestratsiia" ? 6 : 1)) { err.textContent = mode === "reiestratsiia" ? "Пароль має бути не коротшим за 6 символів" : "Введіть пароль"; parol.focus(); return; }
      go.disabled = true; go.textContent = mode === "vhid" ? "Входимо…" : "Створюємо…";
      var body = mode === "vhid" ? { a: "vhid", login: lg, parol2: parol.value } : { a: "reiestratsiia", login: lg, imia: imia.value.trim(), parol2: parol.value, ids: localFinds() };
      post(body).then(function (j) {
        go.disabled = false; go.textContent = mode === "vhid" ? "Увійти" : "Створити акаунт";
        if (!j || !j.ok) { err.textContent = (j && j.message) || "Щось пішло не так"; return; }
        setYa(j.token, j.ya);
        sync();
        if (mode === "reiestratsiia") drawAvatarStep(card, true); else drawMe(card, false);
        startPulse();
        if (mode === "reiestratsiia" && window.PASHALKY && window.PASHALKY.toast) window.PASHALKY.toast(A.osobysti[0], "Ласкаво просимо до простору!");
      });
    });
    card.appendChild(f);
    card.appendChild(el("p", "acc-note", GID ? "Через Google ми беремо лише ваше ім'я. Пошту й телефон не зберігаємо. Якщо входите за паролем і забудете його, пароль скине команда простору." : "Ми не просимо пошту чи телефон. Запам'ятайте пароль: якщо забудете, його скине команда простору."));
    setTimeout(function () { login.focus(); }, 80);
  }
  function drawAvatarStep(card, fresh) {
    while (card.childNodes.length > 1) card.removeChild(card.lastChild);
    if (fresh) { var stp = el("div", "acc-steps"); stp.innerHTML = '<i class="on"></i><i class="on"></i>'; card.appendChild(stp); }
    card.appendChild(el("h2", "", fresh ? "Оберіть свою аватарку" : "Ваша аватарка"));
    card.appendChild(el("p", "sub", fresh ? "Акаунт створено! 🎉 Тепер зробіть аватарку: її побачать у рейтингу та на афіші." : (osoba(ya) || {}).foto ? "Ваше фото з команди вже тут. Можна лишити його або взяти символ." : "Оберіть символ, колір і форму."));
    var nl = el("label", "acc-nm"); nl.appendChild(el("span", "", "Ім'я на сайті"));
    var ni = el("input"); ni.value = (ya && ya.imia) || ""; ni.maxLength = 30; ni.autocomplete = "nickname"; nl.appendChild(ni);
    card.appendChild(nl);
    var box = el("div");
    var getSt = pickAvatar(box, ya && ya.avatar);
    card.appendChild(box);
    var acts = el("div", "acc-acts");
    var save = el("button", "acc-go", "Зберегти аватарку"); save.type = "button"; save.style.marginTop = "0";
    var later = el("button", "", fresh ? "Пізніше" : "Скасувати"); later.type = "button";
    later.addEventListener("click", function () { drawMe(card, fresh); });
    save.addEventListener("click", function () {
      save.disabled = true; save.textContent = "Зберігаємо…";
      var nm = ni.value.trim().replace(/\s+/g, " ");
      var pImia = nm && ya && nm !== ya.imia ? post({ a: "imia", token: token, imia: nm }) : Promise.resolve(null);
      pImia.then(function (q) { if (q && !q.ok) throw new Error(q.message || ""); return post({ a: "avatar", token: token, avatar: getSt() }); }).catch(function (e) { return { ok: false, message: e && e.message }; }).then(function (j) {
        save.disabled = false; save.textContent = "Зберегти аватарку";
        if (j && j.ok && j.ya) { ya = j.ya; set("prostir-ya", JSON.stringify(ya)); emit(); drawMe(card, fresh); if (!fresh && window.PASHALKY) PASHALKY.znaishov("novyi-obraz"); }
        else { var er = card.querySelector(".acc-err") || el("p", "acc-err"); er.textContent = (j && j.message) || "Не вдалося зберегти"; card.appendChild(er); }
      });
    });
    acts.appendChild(save); acts.appendChild(later);
    card.appendChild(acts);
  }
  function drawMe(card, fresh) {
    while (card.childNodes.length > 1) card.removeChild(card.lastChild);
    if (!ya) { drawAuth(card, "vhid"); return; }
    var st = stanOsoby(ya);
    var me = el("div", "acc-me");
    me.appendChild(avatar(ya));
    var t = el("div"); t.appendChild(el("b", "", ya.imia)); t.appendChild(el("span", "", "@" + ya.login));
    t.appendChild(el("br")); t.appendChild(el("span", "acc-ttl", "★ " + st.zvannia));
    if (ya.komanda) { var tm = el("span", "acc-team", "✓ " + posada(ya)); t.appendChild(el("br")); t.appendChild(tm); }
    t.appendChild(el("br"));
    var ch = el("button", "acc-ch", "🎨 Змінити аватарку"); ch.type = "button"; ch.addEventListener("click", function () { drawAvatarStep(card, false); });
    t.appendChild(ch);
    me.appendChild(t);
    card.appendChild(me);
    if (fresh) card.appendChild(el("p", "sub", "Усе готово! Пасхалки, які ви вже знайшли на цьому пристрої, зараховані вам."));
    var lv = el("div", "acc-lv");
    var top = el("div", "acc-lv-top"); top.appendChild(el("span", "", "Рівень")); top.appendChild(el("b", "", String(st.riven)));
    lv.appendChild(top);
    var bar = el("div", "acc-bar"), bi = el("i"); bi.style.width = Math.round(st.p * 100) + "%"; bar.appendChild(bi); lv.appendChild(bar);
    lv.appendChild(el("small", "", st.baly + " " + pl(st.baly, "бал", "бали", "балів") + (st.do ? " · до звання «" + zvannia(st.riven + 1) + "» ще " + (st.do - st.baly) : st.pochesnyi ? " · почесний рівень" : " · найвище звання!") + " · " + st.got + " з " + st.vsogo + " досягнень"));
    card.appendChild(lv);
    var acts = el("div", "acc-acts");
    var a = el("a", "", "Мій паспорт"); a.href = "pasport.html";
    a.addEventListener("click", function () { if (/pasport\.html$/.test(location.pathname)) close(); });
    var out = el("button", "", "Вийти"); out.type = "button";
    out.addEventListener("click", function () { post({ a: "vyhid", token: token }); setYa("", null); close(); });
    acts.appendChild(a); acts.appendChild(out);
    card.appendChild(acts);
    var more = el("a", "acc-more", "Усі досягнення і рейтинг →"); more.href = "dosyagnennia.html#profil"; card.appendChild(more);
    if (GID && !ya.google) {
      var gl = el("div", "acc-link"); gl.appendChild(el("small", "", "Прив'яжіть Google, щоб входити в один дотик:"));
      var ge = el("p", "acc-err");
      card.appendChild(gl);
      googleButton(gl, "continue_with", function (j) { setYa(j.token, j.ya); drawMe(card, false); }, function (m) { ge.textContent = m; });
      card.appendChild(ge);
    }
  }

  /* ----- Синхронізація, пульс «онлайн» ----- */
  function sync() {
    if (!token) return Promise.resolve();
    return post({ a: "syncznahidky", token: token, ids: localFinds() }).then(function (j) {
      if (j && j.ok && j.ya) { ya = j.ya; set("prostir-ya", JSON.stringify(ya)); emit(); }
      else if (j && j.message === "Увійдіть ще раз") setYa("", null);
    });
  }
  var pulseT;
  function pulse() { if (token && !document.hidden) post({ a: "puls", token: token }).then(function (j) { if (j && j.message === "Увійдіть ще раз") setYa("", null); }); }
  function startPulse() { clearInterval(pulseT); if (!token) return; pulse(); pulseT = setInterval(pulse, 60000); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) pulse(); });
  window.addEventListener("pashalka", function () { if (token) setTimeout(sync, 2500); });

  /* ----- Хто з команди онлайн ----- */
  function teamOnline() {
    var team = document.getElementById("team");
    if (!team || !apiOk) return;
    function apply(names) {
      team.querySelectorAll("li").forEach(function (li) {
        var b = li.querySelector("[aria-label]"); if (!b) return;
        var nm = (b.getAttribute("aria-label") || "").split(",")[0].trim();
        var on = names.indexOf(nm) >= 0;
        li.classList.toggle("is-online", on);
        var badge = li.querySelector(".onl");
        if (on && !badge) { badge = el("span", "onl"); badge.innerHTML = "<i></i>онлайн"; li.appendChild(badge); }
        if (!on && badge) badge.remove();
      });
    }
    function poll() {
      if (document.hidden) return;
      fetch(API + "?a=onlain&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) apply(j.onlain || []); }).catch(function () {});
    }
    setTimeout(poll, 1200);
    setInterval(poll, 40000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) poll(); });
  }

  window.AKAUNT = {
    token: function () { return token; },
    ya: function () { return ya; },
    onChange: function (f) { subs.push(f); },
    open: open,
    stanOsoby: stanOsoby,
    avatar: avatar,
    osoba: osoba,
    posada: posada,
    zvannia: zvannia,
    ZVANNIA: ZVANNIA,
    zminytyAvatar: function () { open("ya"); setTimeout(function () { var c = document.querySelector(".acc-card"); if (c && ya) drawAvatarStep(c, false); }, 60); },
    sync: sync,
    apiOk: apiOk
  };
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    mountBtn();
    teamOnline();
    if (token) { sync(); startPulse(); }
  });
})();
