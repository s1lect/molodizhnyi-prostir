/* Тест «Хто ти в просторі?»: 8 питань, 6 результатів, картка для сторіз Instagram з QR-фігурою.
   Посилання в QR веде на цей тест і містить мітку того, хто поділився (?r=...),
   тож сайт рахує, скільки друзів привела кожна картка. Ілюстрації для результатів
   можна покласти в img/khto-ty/<id>.png (квадрат, прозорий фон) — тоді вони з'являться на картці. */
(function () {
  "use strict";
  var S = window.S, el = S.el;
  var T = {
    iskra: { nazva: "Іскра", emoji: "⚡", c: "#FFC93C", c2: "#FF8870", tekst: "#1B2559",
      slogan: "Від твоїх ідей у простору загоряються очі",
      opys: "Ти бачиш можливості там, де інші бачать звичайний вівторок. Придумуєш, надихаєш і запускаєш те, про що потім усі згадують. Тобі важливо, щоб було яскраво і по-новому.",
      syly: ["Генеруєш ідеї", "Запалюєш людей", "Не боїшся почати"],
      tut: "Мозкові штурми, нові проєкти, перші ролі в будь-якій події", para: "opora" },
    dusha: { nazva: "Душа компанії", emoji: "🎉", c: "#FF5C8A", c2: "#FFC93C", tekst: "#1B2559",
      slogan: "З тобою кожен відчуває себе своїм",
      opys: "Ти знаєш усіх, і всі знають тебе. Збираєш людей, розряджаєш атмосферу й робиш так, що новенькі вже за 10 хвилин сміються разом з усіма.",
      syly: ["Об'єднуєш людей", "Говориш з будь-ким", "Створюєш атмосферу"],
      tut: "Ведення подій, ігрові вечори, зустріч новеньких", para: "mozok" },
    tvorets: { nazva: "Творець", emoji: "🎨", c: "#FF8870", c2: "#FF5C8A", tekst: "#1B2559",
      slogan: "Робиш красиво буквально з нічого",
      opys: "Плакат за вечір, фотозона з картону, монтаж, який усі пересилають. Ти бачиш світ у кольорах і формах, і простір стає красивішим, коли ти поруч.",
      syly: ["Бачиш красу", "Імпровізуєш", "Втілюєш у руках"],
      tut: "Декор, дизайн афіш, фото й відео, майстер-класи", para: "doslidnyk" },
    mozok: { nazva: "Мозок операції", emoji: "🧠", c: "#8496FF", c2: "#2B3FD6", tekst: "#FFFFFF",
      slogan: "Знаєш, як зробити, щоб усе спрацювало",
      opys: "Поки інші ще сперечаються, у тебе вже є план, таблиця і запасний варіант. Ти розбираєшся, як усе влаштовано, і перетворюєш хаос на систему.",
      syly: ["Плануєш", "Розв'язуєш задачі", "Тримаєш усе під контролем"],
      tut: "Організація подій, техніка, турніри й квести", para: "dusha" },
    opora: { nazva: "Опора", emoji: "🤝", c: "#8FE0C6", c2: "#DAF767", tekst: "#1B2559",
      slogan: "На тебе можна покластися завжди",
      opys: "Ти той, хто приходить раніше, щоб розставити стільці, і йде останнім, бо допомагав прибирати. Поруч з тобою спокійно, і саме на таких людях тримається простір.",
      syly: ["Допомагаєш", "Підтримуєш", "Доводиш до кінця"],
      tut: "Волонтерство, підтримка новеньких, добрі справи громади", para: "iskra" },
    doslidnyk: { nazva: "Дослідник", emoji: "🧭", c: "#DAF767", c2: "#8FE0C6", tekst: "#1B2559",
      slogan: "Тебе тягне туди, де ще ніхто не був",
      opys: "Нове місце, нове хобі, нова людина: тобі цікаво все. Ти приносиш у простір свіжі ідеї звідусіль і перший(-а) кажеш: «А давайте спробуємо!»",
      syly: ["Відкриваєш нове", "Ставиш питання", "Ведеш у пригоди"],
      tut: "Квести, екскурсії, обміни з іншими громадами", para: "tvorets" }
    ,
    kapitan: { nazva: "Капітан", emoji: "🚩", c: "#2B3FD6", c2: "#1B2559", tekst: "#FFFFFF",
      slogan: "Береш кермо, коли всі розгубилися",
      opys: "Ти бачиш ціль і ведеш до неї команду. Розподіляєш ролі, підбадьорюєш і береш відповідальність, коли треба вирішувати. З тобою справи доходять до фінішу.",
      syly: ["Ведеш за собою", "Береш відповідальність", "Бачиш ціль"],
      tut: "Координація проєктів, рада простору, великі події", para: "opora" },
    holos: { nazva: "Голос простору", emoji: "🎤", c: "#FF5C8A", c2: "#8496FF", tekst: "#1B2559",
      slogan: "Коли ти говориш, усі слухають",
      opys: "Мікрофон, сторіз, подкаст: ти вмієш розповісти так, що хочеться долучитися. Ти обличчя й голос простору, і завдяки тобі про нас дізнаються.",
      syly: ["Виступаєш", "Розповідаєш історії", "Надихаєш словом"],
      tut: "Ведення подій, соцмережі, Медіакуток, подкасти", para: "tekhnomah" },
    myrotvorets: { nazva: "Миротворець", emoji: "🕊️", c: "#B9F0DD", c2: "#8496FF", tekst: "#1B2559",
      slogan: "Поруч із тобою стихають усі суперечки",
      opys: "Ти вмієш слухати і чути. Коли в команді напруга, саме ти знаходиш слова, які мирять. Із тобою кожен почувається в безпеці.",
      syly: ["Слухаєш", "Мириш", "Відчуваєш людей"],
      tut: "Підтримка новеньких, командні розмови, кола довіри", para: "kapitan" },
    tekhnomah: { nazva: "Техномаг", emoji: "💻", c: "#1B2559", c2: "#2B3FD6", tekst: "#FFFFFF",
      slogan: "Техніка слухається тебе з півслова",
      opys: "Проєктор не вмикається? Звук пропав? Ти вже біля дроту. Ти розбираєшся в гаджетах, коді й програмах і робиш так, щоб усе працювало, як магія.",
      syly: ["Лагодиш", "Програмуєш", "Знаходиш рішення"],
      tut: "Звук і світло на подіях, сайт простору, кіберспорт", para: "holos" },
    enerhiia: { nazva: "Енерджайзер", emoji: "🏃", c: "#DAF767", c2: "#FFC93C", tekst: "#1B2559",
      slogan: "У тебе енергії на трьох",
      opys: "Ти не можеш сидіти на місці: спорт, танці, челенджі, ранкові пробіжки. Ти заряджаєш усіх рухом і показуєш, що відпочивати можна активно.",
      syly: ["Заряджаєш рухом", "Не здаєшся", "Тримаєш темп"],
      tut: "Турніри, танцювальні батли, спортивні челенджі", para: "mriinyk" },
    mriinyk: { nazva: "Мрійник", emoji: "🌙", c: "#8496FF", c2: "#FFC6D6", tekst: "#1B2559",
      slogan: "Твої мрії стають чиїмись крилами",
      opys: "Ти бачиш світ глибше за інших. Вірші, музика, ідеї про майбутнє: ти тихо створюєш те, що потім надихає всіх. Простору потрібні твої мрії.",
      syly: ["Мрієш сміливо", "Відчуваєш красу", "Надихаєш тихо"],
      tut: "Музичні вечори, кіноклуб, творчі майстерні, капсула часу", para: "enerhiia" }
  };
  var ORDER = ["iskra", "dusha", "tvorets", "mozok", "opora", "doslidnyk", "kapitan", "holos", "myrotvorets", "tekhnomah", "enerhiia", "mriinyk"];
  // Намальовані картки (1080×1920) з білим квадратом на грудях: туди вставляється справжній QR.
  // kv — квадрат [x, y, ширина, висота], verh — до якої висоти можна писати текст, svitlyi — білий текст.
  var KARTY = {
    iskra: [1, 2, 3, 4].map(function (n) { return "img/khto-ty/karta-iskra-" + n + ".jpg"; }),
    dusha: ["img/khto-ty/karta-dusha-1.jpg"], tvorets: ["img/khto-ty/karta-tvorets-1.jpg"],
    mozok: ["img/khto-ty/karta-mozok-1.jpg"], doslidnyk: ["img/khto-ty/karta-doslidnyk-1.jpg"],
    opora: ["img/khto-ty/karta-opora-1.jpg"],
    kapitan: ["img/khto-ty/karta-kapitan-1.jpg"], holos: ["img/khto-ty/karta-holos-1.jpg"], myrotvorets: ["img/khto-ty/karta-myrotvorets-1.jpg"],
    tekhnomah: ["img/khto-ty/karta-tekhnomah-1.jpg"], enerhiia: ["img/khto-ty/karta-enerhiia-1.jpg"], mriinyk: ["img/khto-ty/karta-mriinyk-1.jpg"]
  };
  var KV = [338, 1281, 400, 401], KV_OSOBLYVI = {"img/khto-ty/karta-kapitan-1.jpg": [339, 1250, 397, 395], "img/khto-ty/karta-holos-1.jpg": [346, 1280, 384, 402], "img/khto-ty/karta-myrotvorets-1.jpg": [341, 1279, 394, 406], "img/khto-ty/karta-tekhnomah-1.jpg": [335, 1273, 402, 410], "img/khto-ty/karta-enerhiia-1.jpg": [344, 1279, 385, 400], "img/khto-ty/karta-mriinyk-1.jpg": [338, 1247, 402, 398], "img/khto-ty/karta-opora-1.jpg": [342, 1252, 396, 414]};
  function kartaDlia(typ) {
    var k = KARTY[typ]; if (!k) return "";
    var i = +(get("prostir-khto-v") || -1);
    if (!(i >= 0 && i < k.length)) { i = Math.floor(Math.random() * k.length); set("prostir-khto-v", String(i)); }
    return k[i];
  }
  // Кожна відповідь: [текст, головний тип (+2 бали), споріднений тип (+1)]
  var Q = [
    { p: "П'ятниця, уроки закінчилися. Ти…", a: [["Вже придумав(-ла), куди всім піти", "iskra", "kapitan"], ["Пишу в чат: «Гуляємо?»", "dusha", "holos"], ["Беру навушники і скетчбук", "tvorets", "mriinyk"], ["Складаю план на вихідні", "mozok", "tekhnomah"], ["Питаю, кому допомогти з домашкою", "opora", "myrotvorets"], ["Іду туди, де ще не був(-ла)", "doslidnyk", "enerhiia"]] },
    { p: "У просторі готують свято. Яку роль береш?", a: [["Розподіляю ролі й веду команду до фінішу", "kapitan", "iskra"], ["Веду свято з мікрофоном", "holos", "dusha"], ["Стежу, щоб усім було комфортно", "myrotvorets", "opora"], ["Звук, світло, проєктор — усе на мені", "tekhnomah", "mozok"], ["Влаштовую конкурси й рухливі ігри", "enerhiia", "dusha"], ["Пишу сценарій або вірш для свята", "mriinyk", "tvorets"]] },
    { p: "Твоя суперсила?", a: [["Запалюю людей ідеями", "iskra", "holos"], ["Знайду спільну мову з будь-ким", "dusha", "myrotvorets"], ["Роблю красиво з нічого", "tvorets", "tekhnomah"], ["Розв'язую задачі, які інші кидають", "mozok", "kapitan"], ["На мене можна покластися", "opora", "mriinyk"], ["Не боюся нового", "doslidnyk", "enerhiia"]] },
    { p: "Що в тебе завжди з собою?", a: [["Список справ і план Б", "kapitan", "mozok"], ["Телефон, щоб усе зняти для сторіз", "holos", "dusha"], ["Жуйки й серветки на всіх", "myrotvorets", "opora"], ["Павербанк, кабелі й перехідники", "tekhnomah", "doslidnyk"], ["Пляшка води й кросівки", "enerhiia", "iskra"], ["Блокнот із віршами й навушники", "mriinyk", "tvorets"]] },
    { p: "Друзі кажуть про тебе…", a: [["«З тобою не буває нудно»", "iskra", "enerhiia"], ["«Без тебе вечірка не та»", "dusha", "holos"], ["«Як ти це зробив(-ла)?!»", "tvorets", "mriinyk"], ["«Спитай у неї/нього, вона/він знає»", "mozok", "tekhnomah"], ["«Ти завжди поруч»", "opora", "myrotvorets"], ["«Ти знову десь у пригодах?»", "doslidnyk", "kapitan"]] },
    { p: "Ідеальний вечір у просторі:", a: [["Мозковий штурм, де я веду обговорення", "kapitan", "iskra"], ["Відкритий мікрофон чи стендап", "holos", "dusha"], ["Чай, плед і довга розмова", "myrotvorets", "opora"], ["Турнір з відеоігор на проєкторі", "tekhnomah", "mozok"], ["Танцювальний батл чи тенісний турнір", "enerhiia", "doslidnyk"], ["Кіновечір з глибоким фільмом", "mriinyk", "tvorets"]] },
    { p: "Усе пішло не за планом. Твоя реакція:", a: [["Окей, придумаємо щось ще краще!", "iskra", "kapitan"], ["Жартую, щоб розрядити атмосферу", "dusha", "holos"], ["Імпровізую, так навіть цікавіше", "tvorets", "mriinyk"], ["Шукаю причину і план Б", "mozok", "tekhnomah"], ["Мовчки беру і виправляю", "opora", "myrotvorets"], ["Нова дорога — нові можливості", "doslidnyk", "enerhiia"]] },
    { p: "Який шкільний предмет тобі найближчий?", a: [["Історія: великі рішення і лідери", "kapitan", "mozok"], ["Українська й література: люблю слово", "holos", "mriinyk"], ["Основи здоров'я: як люди почуваються", "myrotvorets", "opora"], ["Інформатика", "tekhnomah", "doslidnyk"], ["Фізкультура, звісно!", "enerhiia", "doslidnyk"], ["Музика чи мистецтво", "mriinyk", "tvorets"]] },
    { p: "Що хочеш залишити після себе в просторі?", a: [["Традицію, яку придумав(-ла) я", "iskra", "kapitan"], ["Дружню команду", "dusha", "myrotvorets"], ["Стіну з моїм муралом", "tvorets", "mriinyk"], ["Систему, яка працює без мене", "mozok", "tekhnomah"], ["Відчуття, що тут на тебе чекають", "opora", "myrotvorets"], ["Історії про місця, де ми побували", "doslidnyk", "holos"]] },
    { p: "Обери суперздібність:", a: [["Бачити, куди веде кожне рішення", "kapitan", "mozok"], ["Говорити так, щоб слухали всі", "holos", "dusha"], ["Відчувати, що на душі в інших", "myrotvorets", "opora"], ["Розмовляти з будь-якою технікою", "tekhnomah", "mozok"], ["Ніколи не втомлюватися", "enerhiia", "iskra"], ["Оживляти малюнки й мрії", "mriinyk", "tvorets"]] }
  ];
  var BASE = location.origin + location.pathname;
  var app = document.getElementById("kt");
  var stat = null;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function myLink(typ) { return BASE + "?r=" + S.prystrii() + (typ ? "&t=" + typ : ""); }

  // Хтось прийшов за чужою карткою
  var qs = new URLSearchParams(location.search);
  var ref = qs.get("r"), refTyp = qs.get("t");
  if (ref && /^[a-z0-9]{12,40}$/.test(ref) && ref !== S.prystrii()) {
    set("prostir-zaproshennia", ref);
    S.post({ a: "zaproshennia", r: ref, prystrii: S.prystrii() });
  }
  if (location.search) history.replaceState(null, "", location.pathname + location.hash);

  function loadStat() {
    return S.get("test", { r: S.prystrii() }).then(function (j) { if (j && j.ok) stat = j; return stat; });
  }

  /* ---------- Старт ---------- */
  function start() {
    app.innerHTML = "";
    var s = el("section", "kt-start rv");
    var orbit = el("div", "kt-orbit");
    ORDER.forEach(function (k, i) {
      var b = el("span", "kt-o"); b.style.setProperty("--c", T[k].c); b.style.setProperty("--i", i); b.title = T[k].nazva;
      var im = new Image(); im.alt = ""; im.onerror = function () { b.textContent = T[k].emoji; }; im.src = "img/khto-ty/" + k + ".jpg"; b.appendChild(im);
      orbit.appendChild(b);
    });
    orbit.appendChild(fan());
    s.appendChild(orbit);
    var t = el("div", "kt-st");
    if (refTyp && T[refTyp]) t.appendChild(el("p", "kt-ref", "Твій друг — «" + T[refTyp].nazva + "» " + T[refTyp].emoji + ". А ти?"));
    t.insertAdjacentHTML("beforeend", '<span class="kicker"><i></i>10 питань · 2 хвилини</span><h1 data-split>Хто ти <em>в просторі?</em></h1>');
    t.appendChild(el("p", "lead", "12 характерів простору: від Іскри й Капітана до Мрійника й Техномага. Відповідай чесно: правильних відповідей немає. В кінці отримаєш картку для сторіз з QR-кодом, щоб друзі теж дізналися, хто вони."));
    var go = el("button", "btn sun big", "Почати тест"); go.type = "button"; go.addEventListener("click", function () { quiz(); });
    var bx = el("div", "kt-btns"); bx.appendChild(go);
    var prev = get("prostir-khto");
    if (prev && T[prev]) { var pb = el("button", "btn ghost", "Мій результат: " + T[prev].nazva + " " + T[prev].emoji); pb.type = "button"; pb.addEventListener("click", function () { result(prev, false); }); bx.appendChild(pb); }
    t.appendChild(bx);
    var st = el("p", "kt-small"); t.appendChild(st);
    loadStat().then(function (j) { if (j && j.vsogo) st.textContent = "Тест уже пройшли " + j.vsogo + " " + S.pl(j.vsogo, "людина", "людини", "людей"); });
    s.appendChild(t);
    app.appendChild(s);
  }

  // Віяло з карток персонажів (або спільна ілюстрація img/khto-ty/hero.png, якщо її додали)
  function fan(fast) {
    var box = el("div", "kt-fan" + (fast ? " fast" : ""));
    var hero = new Image(); hero.alt = ""; hero.className = "kt-heroimg";
    hero.onload = function () { box.innerHTML = ""; box.classList.add("has-hero"); box.appendChild(hero); };
    if (!fast) hero.src = "img/khto-ty/hero.webp";
    var pool = ORDER.map(function (k) { return (KARTY[k] || [])[0]; }).filter(Boolean), at = 0;
    var cards = [0, 1, 2].map(function (i) { var c = el("div", "kt-card3 c" + i); var im = new Image(); im.alt = ""; im.src = pool[(at + i) % pool.length]; c.appendChild(im); box.appendChild(c); return c; });
    var tm = setInterval(function () {
      if (!box.isConnected) return clearInterval(tm);
      if (box.classList.contains("has-hero")) return;
      at = (at + 1) % pool.length;
      var top = cards[2];
      top.classList.add("out");
      setTimeout(function () {
        top.classList.remove("out");
        cards = [top, cards[0], cards[1]];
        top.querySelector("img").src = pool[(at + 2) % pool.length];
        cards.forEach(function (c, i) { c.className = "kt-card3 c" + i; });
        box.insertBefore(top, box.firstChild);
      }, 420);
    }, fast ? 700 : 2400);
    return box;
  }

  /* ---------- Питання ---------- */
  function quiz() {
    var score = {}, last = [];
    ORDER.forEach(function (k) { score[k] = 0; });
    var i = 0;
    app.innerHTML = "";
    var box = el("section", "kt-q");
    var top = el("div", "kt-top");
    var bar = el("div", "kt-bar"), fill = el("i"); bar.appendChild(fill);
    var num = el("span", "kt-num");
    var back = el("button", "kt-back", "← Назад"); back.type = "button";
    top.appendChild(back); top.appendChild(bar); top.appendChild(num);
    box.appendChild(top);
    var stage = el("div", "kt-stage"); box.appendChild(stage);
    app.appendChild(box);
    back.addEventListener("click", function () { if (i === 0) return start(); i--; var t = last.pop(); if (t) { score[t[0]] -= 2; score[t[1]] -= 1; } show(-1); });
    function show(dir) {
      num.textContent = (i + 1) + " / " + Q.length;
      fill.style.width = ((i) / Q.length * 100) + "%";
      back.style.visibility = "visible";
      var q = Q[i];
      var card = el("div", "kt-card " + (dir < 0 ? "from-l" : "from-r"));
      card.appendChild(el("h2", "", q.p));
      var opts = el("div", "kt-opts");
      shuffle(q.a).forEach(function (o, n) {
        var b = el("button", "kt-a"); b.type = "button";
        b.style.setProperty("--d", n * 50 + "ms");
        b.appendChild(el("b", "", "ABCDEF".charAt(n)));
        b.appendChild(el("span", "", o[0]));
        b.addEventListener("click", function () {
          if (opts.dataset.done) return; opts.dataset.done = "1";
          b.classList.add("pick");
          score[o[1]] += 2; score[o[2]] += 1; last.push([o[1], o[2]]);
          setTimeout(function () {
            i++;
            if (i >= Q.length) { fill.style.width = "100%"; finish(); }
            else show(1);
          }, 380);
        });
        opts.appendChild(b);
      });
      card.appendChild(opts);
      stage.innerHTML = ""; stage.appendChild(card);
      var f = opts.querySelector("button"); if (f && dir) f.focus({ preventScroll: true });
    }
    function finish() {
      var prim = last.map(function (x) { return x[0]; });
      var best = ORDER.slice().sort(function (a, b) { return score[b] - score[a] || prim.lastIndexOf(b) - prim.lastIndexOf(a); })[0];
      stage.innerHTML = "";
      var w = el("div", "kt-wait"); var fw = fan(true); w.appendChild(fw); w.appendChild(el("p", "", "Сканую твою енергію…")); stage.appendChild(w);
      set("prostir-khto", best);
      var p = S.post({ a: "test", typ: best, prystrii: S.prystrii() }).then(function (j) { if (j && j.ok) stat = j; });
      Promise.all([Promise.race([p, new Promise(function (r) { setTimeout(r, 4000); })]), new Promise(function (r) { setTimeout(r, 1400); })]).then(function () { result(best, true); });
    }
    show(0);
  }

  /* ---------- Результат ---------- */
  function result(typ, fresh) {
    var t = T[typ];
    app.innerHTML = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
    var s = el("section", "kt-res" + (fresh ? " fresh" : ""));
    s.style.setProperty("--c", t.c); s.style.setProperty("--c2", t.c2); s.style.setProperty("--tx", t.tekst);
    var hero = el("div", "kt-hero");
    var av = el("div", "kt-big");
    var img = new Image(); img.alt = ""; img.onload = function () { av.innerHTML = ""; av.appendChild(img); av.classList.add("img"); }; img.src = "img/khto-ty/" + typ + ".jpg";
    av.textContent = t.emoji;
    hero.appendChild(av);
    var tx = el("div");
    tx.appendChild(el("p", "kt-ty", "Ти в просторі —"));
    tx.appendChild(el("h1", "", t.nazva));
    tx.appendChild(el("p", "kt-sl", t.slogan));
    var pct = el("p", "kt-pct"); tx.appendChild(pct);
    hero.appendChild(tx);
    s.appendChild(hero);
    var grid = el("div", "kt-grid");
    var c1 = el("div", "kt-box"); c1.setAttribute("data-ruh", "up"); c1.setAttribute("data-tilt", ""); c1.appendChild(el("h3", "", "Хто ти")); c1.appendChild(el("p", "", t.opys)); grid.appendChild(c1);
    var c2 = el("div", "kt-box"); c2.setAttribute("data-ruh", "up"); c2.setAttribute("data-tilt", ""); c2.appendChild(el("h3", "", "Твої суперсили"));
    var ul = el("ul", "kt-sy"); t.syly.forEach(function (x) { ul.appendChild(el("li", "", x)); }); c2.appendChild(ul); grid.appendChild(c2);
    var c3 = el("div", "kt-box"); c3.setAttribute("data-ruh", "up"); c3.setAttribute("data-tilt", ""); c3.appendChild(el("h3", "", "Тобі сподобається")); c3.appendChild(el("p", "", t.tut));
    var pa = T[t.para]; var pp = el("p", "kt-para"); pp.appendChild(el("span", "", pa.emoji)); pp.appendChild(document.createTextNode("Ідеальна пара: " + pa.nazva)); c3.appendChild(pp); grid.appendChild(c3);
    s.appendChild(grid);

    // Поділитися
    var sh = el("div", "kt-share"); sh.setAttribute("data-ruh", "zoom");
    var prev = el("div", "kt-prev"); var cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1920; prev.appendChild(cv); sh.appendChild(prev);
    var side = el("div", "kt-side");
    side.appendChild(el("h2", "", "Поділись у сторіз"));
    side.appendChild(el("p", "", "Твоя картка з QR-кодом. Хто відскановує загадкову фігуру, потрапляє на цей тест, а ми рахуємо, скільки друзів привів(-ла) саме ти."));
    var b1 = el("button", "btn sun", "Поділитися в Instagram"); b1.type = "button"; b1.innerHTML = S.ic("share-2") + "<span>Поділитися в Instagram</span>";
    var b2 = el("button", "btn ghost", "Завантажити картинку"); b2.type = "button";
    var b3 = el("button", "btn ghost", "Скопіювати посилання"); b3.type = "button";
    var msg = el("p", "kt-msg"); msg.setAttribute("role", "status");
    var bb = el("div", "kt-btns"); bb.appendChild(b1); bb.appendChild(b2); bb.appendChild(b3); side.appendChild(bb); side.appendChild(msg);
    var pr = el("p", "kt-pr"); side.appendChild(pr);
    var again = el("button", "kt-again", "↻ Пройти тест ще раз"); again.type = "button"; again.addEventListener("click", quiz); side.appendChild(again);
    sh.appendChild(side);
    s.appendChild(sh);

    var others = el("div", "kt-all"); others.appendChild(el("h3", "", "Усі типи простору"));
    var ol = el("div", "kt-all-g");
    ORDER.forEach(function (k) { var x = el("div", "kt-mini" + (k === typ ? " me" : "")); x.setAttribute("data-ruh", "zoom"); x.style.setProperty("--c", T[k].c); var sp = el("span", ""); var mi = new Image(); mi.alt = ""; mi.loading = "lazy"; mi.onerror = function () { sp.textContent = T[k].emoji; }; mi.src = "img/khto-ty/" + k + ".jpg"; sp.appendChild(mi); x.appendChild(sp); x.appendChild(el("b", "", T[k].nazva)); var n = el("small"); n.dataset.k = k; x.appendChild(n); ol.appendChild(x); });
    others.appendChild(ol); s.appendChild(others);
    app.appendChild(s);

    function paintStat() {
      if (!stat || !stat.vsogo) return;
      var n = stat.typy[typ] || 0, p = Math.round(n / stat.vsogo * 100);
      pct.textContent = "Такий результат у " + p + "% тих, хто пройшов тест";
      ol.querySelectorAll("small").forEach(function (sm) { sm.textContent = Math.round((stat.typy[sm.dataset.k] || 0) / stat.vsogo * 100) + "%"; });
      pr.textContent = stat.pryvely ? "🔗 Твої картки вже привели " + stat.pryvely + " " + S.pl(stat.pryvely, "друга", "друзів", "друзів") + " на сайт!" : "";
    }
    if (stat) paintStat(); else loadStat().then(paintStat);

    var link = myLink(typ), blobP = null;
    function blob() {
      if (!blobP) blobP = drawCard(cv, typ, link).then(function () { return new Promise(function (r) { cv.toBlob(r, "image/png"); }); });
      return blobP;
    }
    blob();
    var fname = "povir-u-sebe-" + typ + ".png";
    function download(b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
    b1.addEventListener("click", function () {
      blob().then(function (b) {
        var f = new File([b], fname, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: "Я в просторі — " + t.nazva, text: "А хто ти? " + link }).then(function () { msg.textContent = "Готово! Дякуємо, що ділишся 💛"; }).catch(function () {});
        } else {
          download(b);
          msg.textContent = "Картинку збережено. Відкрий Instagram → Історія → обери її з галереї.";
        }
      });
    });
    b2.addEventListener("click", function () { blob().then(function (b) { download(b); msg.textContent = "Картинку збережено ✓"; }); });
    b3.addEventListener("click", function () {
      var done = function () { msg.textContent = "Посилання скопійовано ✓ Вистав його в сторіз як стікер «Посилання»."; };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, function () { prompt("Скопіюй посилання:", link); });
      else prompt("Скопіюй посилання:", link);
    });
  }

  /* ---------- Картка 1080×1920 ---------- */
  var FIG_SVG = '<svg viewBox="0 0 200 240" aria-hidden="true"><defs><radialGradient id="ktg" cx="50%" cy="40%" r="55%"><stop offset="0" stop-color="#2B3FD6"/><stop offset="1" stop-color="#0D1446"/></radialGradient></defs>' +
    '<path d="M100 8C62 8 38 40 38 78c0 18 4 30 10 40-26 10-44 32-48 62-2 16 6 28 22 30 22 3 52 4 78 4s56-1 78-4c16-2 24-14 22-30-4-30-22-52-48-62 6-10 10-22 10-40 0-38-24-70-62-70z" fill="#1B2559"/>' +
    '<ellipse cx="100" cy="86" rx="38" ry="44" fill="url(#ktg)"/><circle cx="86" cy="84" r="5" fill="#DAF767"/><circle cx="114" cy="84" r="5" fill="#DAF767"/>' +
    '<rect x="64" y="150" width="72" height="72" rx="12" fill="#fff"/><g fill="#1B2559"><rect x="72" y="158" width="18" height="18" rx="4"/><rect x="110" y="158" width="18" height="18" rx="4"/><rect x="72" y="196" width="18" height="18" rx="4"/><circle cx="104" cy="190" r="3"/><circle cx="116" cy="200" r="3"/><circle cx="124" cy="190" r="3"/><circle cx="110" cy="210" r="3"/><circle cx="96" cy="200" r="3"/></g></svg>';

  function rr(x, c, y, w, h, r) { x.beginPath(); x.moveTo(c + r, y); x.arcTo(c + w, y, c + w, y + h, r); x.arcTo(c + w, y + h, c, y + h, r); x.arcTo(c, y + h, c, y, r); x.arcTo(c, y, c + w, y, r); x.closePath(); }
  function wrap(x, text, maxW) {
    var words = text.split(" "), lines = [], cur = "";
    words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function logo(x, X, Y, s) {
    x.save(); x.translate(X, Y); x.scale(s / 100, s / 100);
    var P = new Path2D("M0 47V19A19 19 0 0 1 19 0H47V18H24A6 6 0 0 0 18 24V47Z");
    [["#DAF767", 0], ["#FF8870", 90], ["#DAF767", 180], ["#DAF767", 270]].forEach(function (q) { x.save(); x.translate(50, 50); x.rotate(q[1] * Math.PI / 180); x.translate(-50, -50); x.fillStyle = q[0]; x.fill(P); x.restore(); });
    x.restore();
  }
  function qrDots(x, text, X, Y, size, color) {
    var q = window.qrcode(0, "Q"); q.addData(text); q.make();
    var n = q.getModuleCount(), m = size / n;
    function finder(r, c) { return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7); }
    x.fillStyle = color;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (!q.isDark(r, c) || finder(r, c)) continue;
      // суцільні квадратики без щілин: так QR зчитують навіть старі камери
      x.fillRect(Math.floor(X + c * m), Math.floor(Y + r * m), Math.ceil(m) + 1, Math.ceil(m) + 1);
    }
    [[0, 0], [0, n - 7], [n - 7, 0]].forEach(function (f) {
      var fx = X + f[1] * m, fy = Y + f[0] * m;
      x.fillStyle = color; rr(x, fx, fy, 7 * m, 7 * m, 2.2 * m); x.fill();
      x.fillStyle = "#fff"; rr(x, fx + m, fy + m, 5 * m, 5 * m, 1.6 * m); x.fill();
      x.fillStyle = color; rr(x, fx + 2 * m, fy + 2 * m, 3 * m, 3 * m, 1 * m); x.fill();
    });
  }
  function drawCard(cv, typ, link) {
    var t = T[typ];
    var fonts = ["900 120px Unbounded", "700 40px Unbounded", "500 40px 'Golos Text'", "700 40px 'Golos Text'", "700 60px Caveat"];
    var ready = document.fonts && document.fonts.load ? Promise.all(fonts.map(function (f) { return document.fonts.load(f, "ЯхтоІїє"); })).catch(function () {}) : Promise.resolve();
    function load(src) { return new Promise(function (res) { if (!src) return res(null); var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; }); }
    var art = load("img/khto-ty/" + typ + ".jpg"), karta = load(kartaDlia(typ));
    return Promise.all([ready, art, karta]).then(function (r) {
      var im = r[1], x = cv.getContext("2d"), W = 1080, H = 1920;
      if (r[2]) return drawArt(x, r[2], t, link, KV_OSOBLYVI[kartaDlia(typ)] || KV);
      var dark = t.tekst === "#FFFFFF";
      // фон
      var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, t.c); g.addColorStop(1, t.c2);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // великі кутики логотипа як декор
      x.globalAlpha = .16; logo(x, 640, -120, 620); logo(x, -260, 1180, 520); x.globalAlpha = 1;
      // зірочки
      x.fillStyle = dark ? "rgba(255,255,255,.55)" : "rgba(27,37,89,.35)";
      [[120, 420, 6], [960, 560, 8], [880, 300, 5], [180, 1040, 7], [940, 1120, 6], [80, 760, 4]].forEach(function (s) { x.beginPath(); x.arc(s[0], s[1], s[2], 0, Math.PI * 2); x.fill(); });
      var ink = dark ? "#FFFFFF" : "#1B2559";
      // шапка
      x.fillStyle = "#1B2559"; rr(x, 72, 200, 92, 92, 22); x.fill(); logo(x, 84, 212, 68);
      x.fillStyle = ink; x.font = "700 34px Unbounded"; x.textBaseline = "alphabetic"; x.fillText("Повір у себе", 190, 238);
      x.font = "500 28px 'Golos Text'"; x.globalAlpha = .8; x.fillText("молодіжний простір", 190, 278); x.globalAlpha = 1;
      // герой: емодзі або ілюстрація
      var cx = 820, cy = 520, R = 165;
      x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.arc(cx, cy, R + 26, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#fff"; x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fill();
      if (im) { x.save(); x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.clip(); x.drawImage(im, cx - R, cy - R, R * 2, R * 2); x.restore(); }
      else { x.font = "170px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t.emoji, cx, cy + 10); x.textAlign = "left"; x.textBaseline = "alphabetic"; }
      // заголовок
      x.fillStyle = ink; x.font = "700 64px Caveat"; x.fillText("Я в просторі —", 72, 420);
      var size = 122; x.font = "900 " + size + "px Unbounded";
      var maxT = cx - R - 50 - 72, lines = wrap(x, t.nazva, maxT);
      while (lines.some(function (l) { return x.measureText(l).width > maxT; }) && size > 60) { size -= 6; x.font = "900 " + size + "px Unbounded"; lines = wrap(x, t.nazva, maxT); }
      var y = 420;
      lines.forEach(function (l, i) { y = 420 + Math.round(size * 1.02) * (i + 1); x.fillText(l, 72, y); });
      // гасло
      x.font = "500 44px 'Golos Text'"; var sl = wrap(x, t.slogan, 920);
      y = Math.max(y, cy + R + 10) + 70;
      sl.forEach(function (l, i) { x.fillText(l, 72, y + i * 56); });
      y += (sl.length - 1) * 56 + 40;
      // суперсили
      x.font = "700 30px 'Golos Text'"; var px = 72;
      t.syly.forEach(function (s) {
        var w = x.measureText(s).width + 48;
        if (px + w > W - 60) { px = 72; y += 74; }
        x.fillStyle = "#1B2559"; rr(x, px, y, w, 62, 31); x.fill();
        x.fillStyle = "#fff"; x.fillText(s, px + 24, y + 42); px += w + 12;
      });
      y += 66;
      // загадкова фігура з QR (усе важливе вище 1700 px, бо низ сторіз закриває Instagram)
      var fy = Math.max(920, y + 80), fx = W / 2, k = .7;
      x.save(); x.translate(fx, fy); x.scale(k, k);
      x.fillStyle = "#1B2559";
      x.beginPath();
      x.moveTo(0, 0);
      x.bezierCurveTo(-175, 0, -250, 150, -230, 300);
      x.bezierCurveTo(-220, 360, -200, 390, -180, 410);
      x.bezierCurveTo(-340, 450, -450, 580, -470, 1600);
      x.lineTo(470, 1600);
      x.bezierCurveTo(450, 580, 340, 450, 180, 410);
      x.bezierCurveTo(200, 390, 220, 360, 230, 300);
      x.bezierCurveTo(250, 150, 175, 0, 0, 0);
      x.closePath(); x.fill();
      var fg = x.createRadialGradient(0, 200, 10, 0, 210, 170); fg.addColorStop(0, "#2B3FD6"); fg.addColorStop(1, "#0D1446");
      x.fillStyle = fg; x.beginPath(); x.ellipse(0, 225, 140, 165, 0, 0, Math.PI * 2); x.fill();
      x.shadowColor = "#DAF767"; x.shadowBlur = 34; x.fillStyle = "#DAF767";
      x.beginPath(); x.arc(-52, 215, 17, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.arc(52, 215, 17, 0, Math.PI * 2); x.fill();
      x.shadowBlur = 0;
      x.fillStyle = "rgba(218,247,103,.85)"; x.font = "900 70px Unbounded"; x.textAlign = "center"; x.fillText("?", 0, 330); x.textAlign = "left";
      x.restore();
      // QR на грудях
      var qs = 350, pad = 30, qx = fx - qs / 2 - pad, qy = fy + Math.round(430 * k);
      x.fillStyle = "#fff"; rr(x, qx, qy, qs + pad * 2, qs + pad * 2, 34); x.fill();
      qrDots(x, link, qx + pad, qy + pad, qs, "#1B2559");
      var lc = qy + pad + qs / 2;
      x.fillStyle = "#fff"; rr(x, fx - 36, lc - 36, 72, 72, 18); x.fill();
      x.fillStyle = "#1B2559"; rr(x, fx - 30, lc - 30, 60, 60, 14); x.fill(); logo(x, fx - 23, lc - 23, 46);
      // бульбашка
      var by = fy - 20, bx;
      x.font = "700 58px Caveat"; var b1 = "А хто ти? 👀"; x.font = "500 30px 'Golos Text'"; var b2 = "скануй QR і дізнайся";
      x.font = "700 58px Caveat"; var bw = Math.max(x.measureText(b1).width, (x.font = "500 30px 'Golos Text'", x.measureText(b2).width)) + 64;
      bx = Math.min(fx + 130, W - bw - 36);
      x.fillStyle = "#fff"; rr(x, bx, by, bw, 136, 40); x.fill();
      x.beginPath(); x.moveTo(bx + 30, by + 120); x.lineTo(bx - 20, by + 176); x.lineTo(bx + 90, by + 132); x.closePath(); x.fill();
      x.fillStyle = "#1B2559"; x.font = "700 58px Caveat"; x.fillText(b1, bx + 32, by + 64);
      x.font = "500 30px 'Golos Text'"; x.globalAlpha = .75; x.fillText(b2, bx + 32, by + 108); x.globalAlpha = 1;
      // адреса під QR
      x.fillStyle = "rgba(255,255,255,.7)"; x.font = "600 26px 'Golos Text'"; x.textAlign = "center";
      x.fillText(location.host.replace(/^www\./, ""), fx, qy + qs + pad * 2 + 46);
      x.textAlign = "left";
    });
  }

  // Картка з намальованим персонажем
  function drawArt(x, art, t, link, kv) {
    var W = 1080;
    x.drawImage(art, 0, 0, 1080, 1920);
    var light = t.tekst === "#FFFFFF", ink = light ? "#FFFFFF" : "#1B2559";
    // м'яка підкладка під текст, щоб читався на будь-якому фоні
    var g = x.createLinearGradient(0, 0, 0, 640);
    g.addColorStop(0, light ? "rgba(13,20,70,.28)" : "rgba(255,255,255,.22)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, W, 640);
    x.textAlign = "center"; x.textBaseline = "alphabetic";
    // шапка
    x.font = "700 32px Unbounded"; var hw = x.measureText("Повір у себе").width, lw = 64, gap = 18, tot = lw + gap + hw, sx = (W - tot) / 2;
    x.fillStyle = "#1B2559"; rr(x, sx, 150, lw, lw, 16); x.fill(); logo(x, sx + 9, 159, 46);
    x.fillStyle = ink; x.textAlign = "left"; x.fillText("Повір у себе", sx + lw + gap, 194); x.textAlign = "center";
    // «Я в просторі —» і назва
    x.font = "700 62px Caveat"; x.fillText("Я в просторі —", W / 2, 300);
    var size = 120; x.font = "900 " + size + "px Unbounded";
    var lines = wrap(x, t.nazva, 960);
    if (lines.length > 1) { size = 96; x.font = "900 " + size + "px Unbounded"; lines = wrap(x, t.nazva, 960); }
    while (lines.some(function (l) { return x.measureText(l).width > 980; }) && size > 60) { size -= 6; x.font = "900 " + size + "px Unbounded"; }
    var y = 300;
    x.shadowColor = light ? "rgba(13,20,70,.35)" : "rgba(255,255,255,.35)"; x.shadowBlur = 18;
    lines.forEach(function (l) { y += Math.round(size * 1.02); x.fillText(l, W / 2, y); });
    x.shadowBlur = 0;
    // гасло
    x.font = "600 36px 'Golos Text'"; var sl = wrap(x, t.slogan, 900);
    y += 56; sl.forEach(function (l, i) { x.fillText(l, W / 2, y + i * 46); });
    // справжній QR у білому квадраті
    var q = kv, pad = 30;
    x.fillStyle = "#fff"; rr(x, q[0] - 4, q[1] - 4, q[2] + 8, q[3] + 8, 46); x.fill();
    var qs = Math.min(q[2], q[3]) - pad * 2;
    qrDots(x, link, q[0] + (q[2] - qs) / 2, q[1] + (q[3] - qs) / 2, qs, "#1B2559");
    var cx = q[0] + q[2] / 2, cy = q[1] + q[3] / 2;
    x.fillStyle = "#fff"; rr(x, cx - 38, cy - 38, 76, 76, 18); x.fill();
    x.fillStyle = "#1B2559"; rr(x, cx - 32, cy - 32, 64, 64, 15); x.fill(); logo(x, cx - 24, cy - 24, 48);
    // підпис під квадратом
    x.font = "700 30px Unbounded"; x.fillStyle = "#fff"; x.shadowColor = "rgba(13,20,70,.6)"; x.shadowBlur = 12;
    x.fillText("А хто ти? Скануй 👀", W / 2, q[1] + q[3] + 62);
    x.shadowBlur = 0; x.textAlign = "left";
  }

  start();
})();
