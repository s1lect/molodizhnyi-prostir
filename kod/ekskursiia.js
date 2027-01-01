(function () {
  "use strict";
  var IMG = "img/ekskursiia/", V = "?v=20261230a";
  var KAM = { a: [2.92, 5.15, 1.52], b: [3.05, 2.72, 1.52], c: [4.5, 6.98, 1.3] };
  var VYD = { pro: "Закладено в проєкт", dod: "Пропонуємо додати", ye: "Уже маємо", het: "Прибираємо" };
  // [id, вид, назва, кількість, пояснення, x, y, z, з яких точок видно]
  var R = [
    ["panel", "pro", "Інтерактивна панель 65″", "1 шт.", "Для тренінгів, онлайн-зустрічей і навчання. Висітиме біля робочих столів, під’єднана кабелем, щоб зв’язок не обривався.", .15, 4.15, 1.5, "abc"],
    ["dyvan", "pro", "Сірі дивани, 150 см", "3 шт.", "Стоятимуть літерою «П» навколо екрана кіноклубу. На них буде зручно й дивитися фільм, і говорити після нього.", 4.62, 5.5, .75, "abc"],
    ["shafa", "pro", "Шафа-тумба із замком", "1 шт.", "Дерев’яна, колір «дуб сонома». Тут зберігатимуться ігри та майно простору.", 5.95, 3.62, .75, "ab"],
    ["ihry", "pro", "Настільні ігри", "10–12 ігор", "Набір для різного віку. Грати можна й під час тривоги, адже простір в укритті.", 4.5, 3.75, .8, "ab"],
    ["art", "pro", "Матеріали для арт-студії", "1 комплект", "Фарби, пензлі, полотна, альбоми й маркери для студії «Вільний пензель».", 4.65, 1.75, .85, "ab"],
    ["wifi", "pro", "Точки доступу Wi-Fi", "4 в укритті", "Мобільний зв’язок сюди не доходить, тому рівний сигнал потрібен по всій кімнаті. Ще 3 точки заплановано для ліцею.", 3.1, 7.3, 2.7, "ab"],
    ["zhyv", "pro", "Інвертор і батарея", "6 кВт і 5,12 кВт·год", "Інтернет працюватиме й тоді, коли вимикають світло.", 1.05, 8.2, 1.62, "abc"],
    ["stoly", "dod", "Складні столи", "2 шт.", "Для команд і тренінгів. Складаються, коли потрібне вільне місце.", 1.35, 4.2, .8, "ab"],
    ["stil", "dod", "Легкі стільці", "20–25 шт.", "Частина стоятиме за столами, решту складемо у стоси біля стіни й діставатимемо для великих подій.", .4, 2.0, 1.0, "ab"],
    ["nout", "dod", "Ноутбуки", "3 шт.", "Для онлайн-навчання, грантових заявок і власних проєктів.", 2.2, 3.72, .95, "ab"],
    ["zvuk", "dod", "Колонки, мікшер, мікрофони", "1 комплект", "Щоб кіно й виступи було добре чути в усій кімнаті.", 3.72, 7.95, 1.5, "abc"],
    ["pufy", "dod", "Пуфи та крісла-мішки", "4 і 3 шт.", "Додаткові місця, які легко пересунути туди, де зібралися люди.", 4.2, 7.45, .45, "ac"],
    ["stelazh", "dod", "Відкриті стелажі", "2 шт.", "Один для ігор і книжок, другий для матеріалів арт-студії.", 5.95, 4.75, 1.4, "abc"],
    ["molb", "dod", "Мольберти", "2 шт.", "Для малювання на великих полотнах.", 5.4, .6, 1.2, "b"],
    ["chai", "dod", "Чайний куточок", "1 тумба", "Чайник, чашки й запас питної води. В укритті іноді доводиться бути довго.", .3, 2.98, 1.0, "ab"],
    ["apt", "dod", "Аптечка", "1 шт.", "Біля дверей, на видному місці.", .12, 6.78, 1.35, "ac"],
    ["akus", "dod", "Акустичні панелі", "20 шт.", "Приберуть відлуння від голих стін, і розмову та звук фільму буде краще чути.", 6.15, 6.0, 1.55, "abc"],
    ["vyv", "dod", "Вивіска й синя стіна", "1 стіна", "Назва простору, що світиться, і тло для фото.", 1.45, .1, 1.6, "ab"],
    ["pidl", "dod", "Підлога «під дерево» і світло", "уся кімната", "Покриття під дерево, кольорові кола зон і світлодіодна стрічка вздовж труби.", 3.2, 6.6, .02, "ab"],
    ["proj", "ye", "Проєктор і біле поле", "", "Лишаються для кіноклубу: екран купувати не треба.", 4.85, 8.38, 1.75, "abc"],
    ["doshka", "ye", "Крейдяна дошка", "", "Стане дошкою ідей: кожен може залишити свою.", 2.35, 8.36, 1.5, "abc"],
    ["kstoly", "ye", "Кольорові столи й табуретки", "", "Жовті та зелені столи переходять до арт-студії й ігор.", 5.65, 1.75, .75, "b"],
    ["vent", "ye", "Вентиляція", "", "Не чіпаємо й нічим не затуляємо.", 5.78, 2.2, 2.3, "ab"],
    ["vohn", "ye", "Вогнегасник", "", "Залишається біля дверей, підхід до нього вільний.", .42, 8.3, 1.35, "abc"],
    ["partyN", "het", "Парти й шкільні стільці", "", "Займають майже всю підлогу. Їх треба передати ліцею або знайти їм місце до початку робіт.", 1.75, 6.95, .75, "abc", 1],
    ["shafN", "het", "Старі стелажі та лава", "", "Замість них буде закрита шафа й легкі відкриті полиці.", .3, 5.55, 1.0, "abc", 1],
    ["vishN", "het", "Темний вішак", "", "Замінимо світлою планкою з гачками біля дверей.", .3, 1.65, 1.5, "ab", 1],
    ["stolN", "ye", "Учительський стіл", "", "Залишиться як стіл для звуку.", 3.35, 7.75, .76, "abc", 1]
  ];
  var ZONY = [["Робота й навчання", 1.75, 4.15, "a", "panel"], ["Кіноклуб", 4.62, 6.6, "c", "proj"], ["Настільні ігри", 4.5, 3.75, "b", "ihry"], ["Арт-студія", 4.0, 1.4, "b", "art"], ["Відпочинок", 1.45, 1.0, "b", "vyv"]];
  var $ = function (i) { return document.getElementById(i); };
  var box = $("ogl"), cv = $("pan"), tb = $("tochky"), kart = $("kart"), shov = $("shov");
  var kam = "a", stan = "plan", yaw = .55, pit = -.12, fov = 1.62, cil = null, spl = .5, vid = null, brudno = true, lastT = 0;
  var spok = matchMedia("(prefers-reduced-motion: reduce)").matches, krut = !spok;

  // ---- WebGL ----
  var gl = cv.getContext("webgl", { antialias: false }), U = {};
  if (!gl) { box.querySelector(".zav").textContent = "Цей браузер не показує огляд на 360°. Нижче є план і список."; }
  else {
    var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec4 k;uniform vec2 s;void main(){vec3 d=normalize(vec3(v.x*k.z*k.w,1.,v.y*k.z));float c=cos(k.y),n=sin(k.y);d=vec3(d.x,d.y*c-d.z*n,d.y*n+d.z*c);float l=atan(d.x,d.y)+k.x;vec2 t=vec2(fract(l/6.2831853+.5),.5-asin(clamp(d.z,-1.,1.))/3.14159265);gl_FragColor=(v.x*.5+.5)<s.x?texture2D(B,t):texture2D(A,t);}"));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
    ["A", "B", "k", "s"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); }); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
  }
  var TX = {}, maks = gl ? Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)) : 0;
  function tex(n) {
    if (TX[n]) return TX[n];
    return TX[n] = new Promise(function (ok, no) {
      var im = new Image(); im.onerror = function () { delete TX[n]; no(); };
      im.onload = function () {
        var s = im; if (im.naturalWidth > maks) { s = document.createElement("canvas"); s.width = maks; s.height = maks / 2; s.getContext("2d").drawImage(im, 0, 0, maks, maks / 2); }
        var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s);
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
        ok(t);
      }; im.src = IMG + n + ".jpg" + V;
    });
  }
  var cherga = 0;
  function pokaz(k, s, potim) {
    if (!gl) return;
    var my = ++cherga; box.classList.add("zmina"); box.querySelector(".zav").textContent = "Завантажуємо кімнату…";
    var tr = [s === "now" ? tex("now-" + k) : tex("plan-" + k), s === "por" ? tex("now-" + k) : null, new Promise(function (r) { setTimeout(r, spok || !lastT ? 0 : 300); })];
    Promise.all(tr).then(function (t) {
      if (my !== cherga) return;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t[1] || t[0]);
      kam = k; stan = s; box.classList.toggle("por", s === "por"); knopky(); tochky(); if (potim) potim(); brudno = true; box.classList.remove("zmina");
    }).catch(function () { if (my === cherga) box.querySelector(".zav").textContent = "Зображення не завантажилося. Оновіть сторінку."; });
  }
  function knopky() {
    box.querySelectorAll("[data-s]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.s === stan); });
    box.querySelectorAll("[data-k]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === kam); });
  }
  // ---- точки ----
  var TT = [];
  function kut(r, k) { var c = KAM[k || kam], x = r[5] - c[0], y = r[6] - c[1], z = r[7] - c[2]; return [Math.atan2(x, y), Math.atan2(z, Math.hypot(x, y))]; }
  function tochky() {
    tb.textContent = ""; TT = []; zakryty();
    R.forEach(function (r) {
      if (r[8].indexOf(kam) < 0 || (stan === "now") !== !!r[9]) return;
      var b = document.createElement("button"); b.className = "t k-" + r[1]; b.setAttribute("aria-label", r[2]); b.innerHTML = "<i></i><span></span>"; b.lastChild.textContent = r[2];
      b.onclick = function () { vidkryty(r); }; tb.appendChild(b); TT.push([b, r]);
    });
  }
  function vidkryty(r) {
    vid = r[0]; krut = false; var m = kart.querySelector(".mit"); m.className = "mit k-" + r[1]; m.textContent = VYD[r[1]] + (r[3] ? ": " + r[3] : "");
    kart.querySelector("b").textContent = r[2]; kart.querySelector("p").textContent = r[4]; kart.hidden = false;
    TT.forEach(function (t) { t[0].classList.toggle("on", t[1] === r); }); var a = kut(r); letity(a[0], a[1] * .8);
  }
  function zakryty() { vid = null; kart.hidden = true; TT.forEach(function (t) { t[0].classList.remove("on"); }); }
  kart.querySelector(".x").onclick = zakryty;
  function letity(y, p) { var d = Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw)); if (spok) { yaw += d; pit = p; brudno = true; } else cil = [yaw + d, p]; }
  function doRechi(id) {
    var r = R.filter(function (x) { return x[0] === id; })[0], s = r[9] ? "now" : "plan"; box.scrollIntoView({ behavior: spok ? "auto" : "smooth", block: "center" });
    var k = r[8].indexOf(kam) >= 0 ? kam : r[8][r[8].length - 1];
    if (k === kam && s === stan) vidkryty(r); else pokaz(k, s, function () { var a = kut(r); yaw = a[0] - .5; vidkryty(r); });
  }
  // ---- кадр ----
  var W = 0, H = 0;
  function kadr(t) {
    requestAnimationFrame(kadr); var dt = Math.min(50, t - (lastT || t)); lastT = t;
    if (!gl) return;
    if (cil) { var q = 1 - Math.pow(.004, dt / 1000); yaw += (cil[0] - yaw) * q; pit += (cil[1] - pit) * q; if (Math.abs(cil[0] - yaw) + Math.abs(cil[1] - pit) < .002) cil = null; brudno = true; }
    else if (krut && !tyah) { yaw += dt * .00006; brudno = true; }
    var w = box.clientWidth, h = box.clientHeight; if (w !== W || h !== H) { W = w; H = h; var d = Math.min(2, devicePixelRatio || 1); cv.width = w * d; cv.height = h * d; gl.viewport(0, 0, cv.width, cv.height); brudno = true; }
    if (!brudno) return; brudno = false; pit = Math.max(-1.3, Math.min(1.3, pit)); fov = Math.max(.6, Math.min(1.75, fov));
    // fov: горизонтальний на широкому екрані, вертикальний на вузькому
    var as = W / H, tv = as > 1 ? Math.tan(fov / 2) / as * 1.15 : Math.tan(fov / 2) * .95;
    gl.uniform4f(U.k, yaw, pit, tv, as); gl.uniform2f(U.s, stan === "por" ? spl : 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    var cp = Math.cos(pit), sp = Math.sin(pit);
    TT.forEach(function (o) {
      var a = kut(o[1]), l = a[0] - yaw, x = Math.sin(l) * Math.cos(a[1]), y = Math.cos(l) * Math.cos(a[1]), z = Math.sin(a[1]), y2 = y * cp + z * sp, z2 = z * cp - y * sp;
      var px = (x / y2 / (tv * as) * .5 + .5) * W, py = (.5 - z2 / y2 / tv * .5) * H, ye = y2 > .15 && px > -20 && px < W + 20 && py > -20 && py < H + 20 && !(stan === "por" && px < spl * W);
      o[0].style.visibility = ye ? "" : "hidden"; if (ye) o[0].style.transform = "translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px)";
    });
    if (stan === "por") { shov.style.left = spl * 100 + "%"; $("b1").style.right = (1 - spl) * W + 26 + "px"; $("b2").style.left = spl * W + 26 + "px"; }
  }
  // ---- керування ----
  var tyah = null, pal = {}, shch = 0;
  function rad() { return fov / Math.max(W, 1) * (W > H ? 1 : 1.1); }
  cv.addEventListener("pointerdown", function (e) { cv.setPointerCapture(e.pointerId); pal[e.pointerId] = [e.clientX, e.clientY]; tyah = 1; krut = false; cil = null; shch = 0; cv.classList.add("drag"); });
  cv.addEventListener("pointermove", function (e) {
    var p = pal[e.pointerId]; if (!p) return; var ks = Object.keys(pal);
    if (ks.length > 1) { p[0] = e.clientX; p[1] = e.clientY; var a = pal[ks[0]], b = pal[ks[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (shch) fov *= shch / d; shch = d; }
    else { yaw -= (e.clientX - p[0]) * rad(); pit += (e.clientY - p[1]) * rad(); p[0] = e.clientX; p[1] = e.clientY; }
    brudno = true;
  });
  function vidp(e) { delete pal[e.pointerId]; shch = 0; if (!Object.keys(pal).length) { tyah = null; cv.classList.remove("drag"); } }
  cv.addEventListener("pointerup", vidp); cv.addEventListener("pointercancel", vidp);
  cv.addEventListener("wheel", function (e) { if (!e.ctrlKey && !document.fullscreenElement && document.activeElement !== cv) return; e.preventDefault(); fov *= Math.exp(e.deltaY * .001); brudno = true; }, { passive: false });
  cv.addEventListener("keydown", function (e) {
    var m = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key];
    if (m) { yaw += m[0]; pit += m[1]; } else if (e.key === "+" || e.key === "=") fov *= .9; else if (e.key === "-") fov *= 1.1; else return;
    e.preventDefault(); krut = false; cil = null; brudno = true;
  });
  box.addEventListener("keydown", function (e) { if (e.key === "Escape") zakryty(); });
  shov.addEventListener("pointerdown", function (e) { shov.setPointerCapture(e.pointerId); shov.dataset.t = 1; krut = false; });
  shov.addEventListener("pointermove", function (e) { if (!shov.dataset.t) return; var r = box.getBoundingClientRect(); spl = Math.max(.04, Math.min(.96, (e.clientX - r.left) / r.width)); brudno = true; });
  ["pointerup", "pointercancel"].forEach(function (n) { shov.addEventListener(n, function () { delete shov.dataset.t; }); });
  shov.addEventListener("keydown", function (e) { var d = { ArrowLeft: -.04, ArrowRight: .04 }[e.key]; if (d) { spl = Math.max(.04, Math.min(.96, spl + d)); brudno = true; e.preventDefault(); } });
  box.querySelectorAll("[data-s]").forEach(function (b) { b.onclick = function () { if (b.dataset.s !== stan) pokaz(kam, b.dataset.s); }; });
  box.querySelectorAll("[data-k]").forEach(function (b) { b.onclick = function () { if (b.dataset.k !== kam) pokaz(b.dataset.k, stan, function () { yaw = { a: .55, b: .3, c: .8 }[b.dataset.k]; pit = -.16; }); }; });
  if (box.requestFullscreen) $("povn").onclick = function () { document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen(); }; else $("povn").hidden = true;
  // телефон як вікно
  var giro = $("giro"), zs = null;
  function ruhT(e) {
    if (e.alpha === null || tyah) { zs = null; return; }
    var r = Math.PI / 180, a = e.alpha * r, b = e.beta * r, g = e.gamma * r;
    var x = -(Math.cos(a) * Math.sin(g) + Math.sin(a) * Math.sin(b) * Math.cos(g)), y = -(Math.sin(a) * Math.sin(g) - Math.cos(a) * Math.sin(b) * Math.cos(g)), z = -Math.cos(b) * Math.cos(g);
    var ny = Math.atan2(x, y); if (zs === null) zs = yaw - ny; yaw = ny + zs; pit = Math.asin(Math.max(-1, Math.min(1, z))); krut = false; cil = null; brudno = true;
  }
  if (window.DeviceOrientationEvent && matchMedia("(pointer: coarse)").matches) {
    giro.hidden = false;
    giro.onclick = function () {
      if (giro.getAttribute("aria-pressed") === "true") { removeEventListener("deviceorientation", ruhT); giro.setAttribute("aria-pressed", "false"); return; }
      var D = DeviceOrientationEvent, p = D.requestPermission ? D.requestPermission() : Promise.resolve("granted");
      p.then(function (s) { if (s === "granted") { zs = null; addEventListener("deviceorientation", ruhT); giro.setAttribute("aria-pressed", "true"); } }).catch(function () {});
    };
  }
  // ---- план і списки ----
  ZONY.forEach(function (z) {
    var b = document.createElement("button"), k = 40 / 36 / 11.2; b.className = "z"; b.textContent = z[0]; b.style.left = (50 + (z[2] - 4.2) * k * 100) + "%"; b.style.top = (50 + (z[1] - 3.1) * k / .74 * 100) + "%";
    b.onclick = function () { box.scrollIntoView({ behavior: spok ? "auto" : "smooth", block: "center" }); var r = R.filter(function (x) { return x[0] === z[4]; })[0]; pokaz(z[3], "plan", function () { yaw = kut(r)[0] - .4; vidkryty(r); }); };
    $("plan").appendChild(b);
  });
  [["pro", "Закладено в проєкт"], ["dod", "Варто додати"], ["ye", "Лишаємо те, що є"], ["het", "Прибираємо"]].forEach(function (g) {
    var s = document.createElement("section"), u = document.createElement("ul"), h = document.createElement("h3"), m = document.createElement("span"); m.className = "mit k-" + g[0]; h.textContent = g[1];
    var l = R.filter(function (r) { return r[1] === g[0]; }); m.textContent = l.length; s.appendChild(m); s.appendChild(h);
    l.forEach(function (r) { var li = document.createElement("li"), b = document.createElement("button"), n = document.createElement("span"), q = document.createElement("small"); n.textContent = r[2]; q.textContent = r[3]; b.appendChild(n); b.appendChild(q); b.onclick = function () { doRechi(r[0]); }; li.appendChild(b); u.appendChild(li); });
    s.appendChild(u); if (g[0] !== "het") $("sp").appendChild(document.createElement("div")); $("sp").lastChild.appendChild(s);
  });
  requestAnimationFrame(kadr); pokaz("a", "plan");
})();
