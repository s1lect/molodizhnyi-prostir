/*
  ДОСЯГНЕННЯ ПРОСТОРУ. Список усіх досягнень сторінки dosyagnennia.html.

  Поля кожного досягнення:
    id          коротке латинське ім'я (не змінюйте після запуску: за ним рахується прогрес)
    nazva       назва
    opys        що треба зробити
    ryven       складність: "bronza", "sriblo", "zoloto", "platyna" або "legenda" (від нього залежать бали)
    kat         розділ: "podii", "lyudy", "hromada", "navchannia", "media", "prostir", "kapsula", "sait", "pashalky"
    tsil        скільки треба набрати (наприклад, 20 подій). Якщо не вказано, досягнення або є, або немає
    odynytsi    як підписати число: ["подія", "події", "подій"]
    dzherelo    звідки береться прогрес:
                  "admin"      (типово) адмін ставить прогрес на kapsula-admin.html → «Досягнення»
                  "kapsula"    кількість листів у капсулі
                  "zbulosia"   скільки мрій з капсули позначено «збулося»
                  "vidviduvachi"  скільки різних пристроїв заходило на сайт
                  "komanda"    скільки людей у команді (з dani.js)
                  "pashalky"   скільки різних пасхалок уже знайшли
                  "sait"       відкрито відтоді, як працює сайт
                  "vidkryttia" відкрито з дня відкриття простору (dani.js → prostir_z)
                  "dni"        скільки днів працює простір (від prostir_z)
                  "pashalka"   пасхалка на сайті: відкривається, щойно її знайде перша людина
    sekret      true — назву й опис не видно, поки досягнення закрите
    pidkazka    необов'язкова підказка для закритих пасхалок
    znak        значок (назва іконки з набору Lucide, див. dosyagnennia.html)
    ikonka      необов'язково: власна картинка, наприклад "img/dosyagnennia/pershyi-krok.png" (квадрат, прозорий фон)
*/
window.DOSYAGNENNIA = {
  ryvni: {
    bronza:  { nazva: "Легке",        baly: 10 },
    sriblo:  { nazva: "Середнє",      baly: 25 },
    zoloto:  { nazva: "Складне",      baly: 50 },
    platyna: { nazva: "Епічне",       baly: 100 },
    legenda: { nazva: "Легендарне",   baly: 250 }
  },
  kategorii: {
    podii:      "Події",
    lyudy:      "Люди",
    hromada:    "Громада",
    navchannia: "Навчання",
    media:      "Медіа",
    prostir:    "Простір",
    kapsula:    "Капсула часу",
    sait:       "Сайт",
    pashalky:   "Пасхалки сайту"
  },
  // Рівні учасника: скільки балів треба набрати для кожного
  rivni: [0, 30, 80, 150, 250, 400, 600, 850, 1150, 1500, 2000, 2600, 3300, 4100, 5000],

  // ОСОБИСТІ ДОСЯГНЕННЯ: рахуються для кожного, хто має акаунт на сайті.
  // Пасхалки сайту теж рахуються особисто: кожен, хто їх знайшов, отримує бали.
  //   dzherelo:
  //     "reiestratsiia"  є акаунт
  //     "komanda"        адмін прив'язав акаунт до людини з команди
  //     "lyst"           лист людини пройшов перевірку й лежить у капсулі
  //     "dni-akaunta"    скільки днів людина з нами (від реєстрації)
  //     "moi-pashalky"   скільки пасхалок людина знайшла сама
  //     "riven"          рівень людини на сайті (tsil: який саме)
  //     "admin"          (типово) адмін відмічає в адмінці → «Учасники»
  // de: сторінка, де це можна зробити (показується в «Що зробити далі» у профілі)
  // Нагорода за рівень: стільки балів адмін додає людині в рейтинг учасників простору
  nahoroda: { riven: 10, baly: 2 },
  osobysti: [
    { id: "novachok", nazva: "Новачок", opys: "Створити акаунт на сайті простору.", ryven: "bronza", dzherelo: "reiestratsiia", znak: "user-plus" },
    { id: "u-komandi", nazva: "Свій у команді", opys: "Стати частиною команди простору.", ryven: "zoloto", dzherelo: "komanda", znak: "shield-check" },
    { id: "miy-lyst", nazva: "Мій лист у капсулі", opys: "Написати лист у капсулу часу, увійшовши в акаунт, і пройти перевірку.", ryven: "sriblo", dzherelo: "lyst", de: "index.html#kapsula", znak: "mail" },
    { id: "tyzhden-z-namy", nazva: "Тиждень з нами", opys: "7 днів з акаунтом на сайті.", ryven: "bronza", dzherelo: "dni-akaunta", tsil: 7, odynytsi: ["день", "дні", "днів"], znak: "calendar-heart" },
    { id: "starozhyl", nazva: "Старожил", opys: "100 днів з акаунтом на сайті.", ryven: "zoloto", dzherelo: "dni-akaunta", tsil: 100, odynytsi: ["день", "дні", "днів"], znak: "hourglass" },
    { id: "shukach", nazva: "Шукач", opys: "Самому знайти 5 пасхалок сайту.", ryven: "sriblo", dzherelo: "moi-pashalky", tsil: 5, odynytsi: ["пасхалка", "пасхалки", "пасхалок"], de: "index.html", znak: "search" },
    { id: "slidopyt", nazva: "Слідопит", opys: "Самому знайти 11 пасхалок сайту.", ryven: "zoloto", dzherelo: "moi-pashalky", tsil: 11, odynytsi: ["пасхалка", "пасхалки", "пасхалок"], de: "index.html", znak: "scan-search" },
    { id: "absolut", nazva: "Абсолют", opys: "Самому знайти 22 пасхалки сайту.", ryven: "legenda", dzherelo: "moi-pashalky", tsil: 22, odynytsi: ["пасхалка", "пасхалки", "пасхалок"], znak: "crown" },
    { id: "persha-podiia", nazva: "Перша подія", opys: "Прийти на першу подію простору.", ryven: "bronza", de: "afisha.html", znak: "footprints" },
    { id: "chastyi-hist", nazva: "Частий гість", opys: "Відвідати 5 подій простору.", ryven: "sriblo", tsil: 5, odynytsi: ["подія", "події", "подій"], de: "afisha.html", znak: "calendar-days" },
    { id: "zavsidnyk", nazva: "Завсідник", opys: "Відвідати 20 подій простору.", ryven: "zoloto", tsil: 20, odynytsi: ["подія", "події", "подій"], znak: "flame" },
    { id: "lehenda-prostoru", nazva: "Легенда простору", opys: "Відвідати 50 подій простору.", ryven: "legenda", tsil: 50, odynytsi: ["подія", "події", "подій"], znak: "trophy" },
    { id: "volonter", nazva: "Волонтер", opys: "Взяти участь у волонтерській акції простору.", ryven: "sriblo", znak: "hand-helping" },
    { id: "orhanizator", nazva: "Організатор", opys: "Самому організувати подію в просторі.", ryven: "zoloto", znak: "party-popper" },
    { id: "spiker", nazva: "Спікер", opys: "Провести майстер-клас, лекцію чи виступ для інших.", ryven: "zoloto", znak: "mic" },
    { id: "ideia-vtilena", nazva: "Ідея втілена", opys: "Ваша ідея стала справжньою подією чи проєктом простору.", ryven: "platyna", znak: "rocket" },
    { id: "nastavnyk", nazva: "Наставник", opys: "Привести в простір 3 друзів.", ryven: "sriblo", tsil: 3, odynytsi: ["друг", "друзі", "друзів"], znak: "users" },
    { id: "mediazirka", nazva: "Медіазірка", opys: "Ваше фото, відео чи допис з'явилися в соцмережах простору.", ryven: "bronza", znak: "camera" },
    { id: "pomichnyk", nazva: "Права рука", opys: "Допомогти команді підготувати 3 події.", ryven: "sriblo", tsil: 3, odynytsi: ["подія", "події", "подій"], znak: "hand-heart" },
    { id: "misiats-z-namy", nazva: "Місяць разом", opys: "30 днів з акаунтом на сайті.", ryven: "sriblo", dzherelo: "dni-akaunta", tsil: 30, odynytsi: ["день", "дні", "днів"], znak: "calendar-heart" },
    { id: "rik-z-namy", nazva: "Рік у просторі", opys: "365 днів з акаунтом на сайті.", ryven: "legenda", dzherelo: "dni-akaunta", tsil: 365, odynytsi: ["день", "дні", "днів"], sekret: true, znak: "cake" },
    { id: "piatyi-riven", nazva: "Пів шляху", opys: "Досягти 5 рівня.", ryven: "sriblo", dzherelo: "riven", tsil: 5, odynytsi: ["рівень", "рівні", "рівнів"], znak: "flame" },
    { id: "desiatyi-riven", nazva: "Десятка!", opys: "Досягти 10 рівня. За нього +2 бали в рейтингу учасників простору.", ryven: "platyna", dzherelo: "riven", tsil: 10, odynytsi: ["рівень", "рівні", "рівнів"], znak: "trophy" },
    { id: "usi-skarby", nazva: "Хранитель таємниць", opys: "Самому знайти всі 41 пасхалку сайту.", ryven: "legenda", dzherelo: "moi-pashalky", tsil: 41, odynytsi: ["пасхалка", "пасхалки", "пасхалок"], sekret: true, znak: "crown" },
    { id: "heroi-roku", nazva: "Герой року", opys: "Найактивніша людина року за рішенням команди простору.", ryven: "legenda", sekret: true, znak: "award" }
  ],

  spysok: [
    // ---------- ПОДІЇ ----------
    { id: "pershyi-krok", nazva: "Перший крок", opys: "Провести першу подію в просторі.", ryven: "bronza", kat: "podii", znak: "footprints" },
    { id: "rozgin", nazva: "Розгін", opys: "Провести 5 подій.", ryven: "sriblo", kat: "podii", tsil: 5, odynytsi: ["подія", "події", "подій"], znak: "calendar-check" },
    { id: "konveier-idei", nazva: "Конвеєр ідей", opys: "Провести 20 подій.", ryven: "zoloto", kat: "podii", tsil: 20, odynytsi: ["подія", "події", "подій"], znak: "calendar-days" },
    { id: "sotnia", nazva: "Сотня", opys: "Провести 100 подій. Простір, який не зупиняється.", ryven: "legenda", kat: "podii", tsil: 100, odynytsi: ["подія", "події", "подій"], znak: "flame" },
    { id: "anshlah", nazva: "Аншлаг", opys: "Зібрати на одну подію 50 і більше людей.", ryven: "zoloto", kat: "podii", znak: "party-popper" },
    { id: "chempionat", nazva: "Чемпіонат", opys: "Провести турнір: шахи, настільні ігри, кіберспорт чи спорт.", ryven: "sriblo", kat: "podii", znak: "trophy" },
    { id: "kinovechir", nazva: "Кіновечір", opys: "Влаштувати кінопоказ з обговоренням.", ryven: "bronza", kat: "podii", znak: "clapperboard" },
    { id: "maister-klasy", nazva: "Руки з правильного місця", opys: "Провести 3 майстер-класи, які веде сама молодь.", ryven: "sriblo", kat: "podii", tsil: 3, odynytsi: ["майстер-клас", "майстер-класи", "майстер-класів"], znak: "palette" },
    { id: "kvartyrnyk", nazva: "Квартирник", opys: "Організувати музичний вечір із живим виконанням.", ryven: "sriblo", kat: "podii", znak: "music" },
    { id: "svyato-hromady", nazva: "Свято для всіх", opys: "Організувати свято для всієї громади.", ryven: "platyna", kat: "podii", znak: "tent" },
    { id: "nich-u-prostori", nazva: "Ніч у просторі", opys: "Провести нічний марафон: ігри, кіно чи хакатон до ранку.", ryven: "zoloto", kat: "podii", sekret: true, znak: "moon-star" },

    // ---------- ЛЮДИ ----------
    { id: "svoia-tusovka", nazva: "Своя тусовка", opys: "Зареєструвати 10 учасників простору.", ryven: "bronza", kat: "lyudy", tsil: 10, odynytsi: ["учасник", "учасники", "учасників"], znak: "users" },
    { id: "velyka-rodyna", nazva: "Велика родина", opys: "Зареєструвати 50 учасників.", ryven: "zoloto", kat: "lyudy", tsil: 50, odynytsi: ["учасник", "учасники", "учасників"], znak: "users-round" },
    { id: "sotnia-smilyvykh", nazva: "Сотня сміливих", opys: "Зареєструвати 100 учасників.", ryven: "platyna", kat: "lyudy", tsil: 100, odynytsi: ["учасник", "учасники", "учасників"], znak: "heart" },
    { id: "povnyi-sklad", nazva: "Повний склад", opys: "Заповнити всі місця в команді простору.", ryven: "zoloto", kat: "lyudy", dzherelo: "komanda", odynytsi: ["людина", "людини", "людей"], znak: "shield-check" },
    { id: "demokratiia", nazva: "Демократія в дії", opys: "Обрати раду простору на загальних зборах.", ryven: "sriblo", kat: "lyudy", znak: "vote" },
    { id: "novenki", nazva: "Свіжа кров", opys: "Прийняти 5 нових учасників за один місяць.", ryven: "sriblo", kat: "lyudy", znak: "user-plus" },
    { id: "mist-pokolin", nazva: "Міст поколінь", opys: "Провести подію разом з батьками, бабусями й дідусями.", ryven: "zoloto", kat: "lyudy", znak: "hand-heart" },
    { id: "vypusknyk", nazva: "Повернення героя", opys: "Випускник простору приїхав і провів захід для молодших.", ryven: "platyna", kat: "lyudy", znak: "graduation-cap" },
    { id: "vsi-razom", nazva: "Усі на борту", opys: "Зібрати на загальних зборах усю команду без винятку.", ryven: "sriblo", kat: "lyudy", sekret: true, znak: "anchor" },

    // ---------- ГРОМАДА ----------
    { id: "dobra-sprava", nazva: "Добра справа", opys: "Провести першу волонтерську акцію.", ryven: "bronza", kat: "hromada", znak: "hand-helping" },
    { id: "toloka", nazva: "Толока", opys: "Прибрати й облагородити місце в громаді.", ryven: "sriblo", kat: "hromada", znak: "leaf" },
    { id: "tyl-sylnyi", nazva: "Тил сильний", opys: "Провести благодійний збір для ЗСУ.", ryven: "zoloto", kat: "hromada", znak: "shield" },
    { id: "desiat-tysiach", nazva: "10 000 гривень добра", opys: "Зібрати на благодійність 10 000 гривень.", ryven: "platyna", kat: "hromada", tsil: 10000, odynytsi: ["гривня", "гривні", "гривень"], znak: "hand-coins" },
    { id: "zelenyi-slid", nazva: "Зелений слід", opys: "Висадити 20 дерев.", ryven: "zoloto", kat: "hromada", tsil: 20, odynytsi: ["дерево", "дерева", "дерев"], znak: "tree-pine" },
    { id: "pershyi-partner", nazva: "Рука допомоги", opys: "Знайти першого партнера простору.", ryven: "sriblo", kat: "hromada", znak: "handshake" },
    { id: "merezha", nazva: "Мережа", opys: "Співпрацювати з 5 партнерами.", ryven: "zoloto", kat: "hromada", tsil: 5, odynytsi: ["партнер", "партнери", "партнерів"], znak: "network" },
    { id: "hrant", nazva: "Грантоїди", opys: "Виграти перший грант на ідею молоді.", ryven: "platyna", kat: "hromada", znak: "badge-dollar-sign" },
    { id: "lyst-podiaky", nazva: "Дякуємо вам", opys: "Отримати офіційну подяку від громади чи організації.", ryven: "sriblo", kat: "hromada", znak: "scroll-text" },

    // ---------- НАВЧАННЯ ----------
    { id: "prokachka", nazva: "Прокачка", opys: "Провести перший тренінг чи лекцію.", ryven: "bronza", kat: "navchannia", znak: "book-open" },
    { id: "akademiia", nazva: "Академія", opys: "Провести 10 тренінгів, лекцій чи воркшопів.", ryven: "zoloto", kat: "navchannia", tsil: 10, odynytsi: ["заняття", "заняття", "занять"], znak: "library" },
    { id: "kym-buty", nazva: "Ким бути?", opys: "Зустріч із професіоналом, який розповів про свою роботу.", ryven: "sriblo", kat: "navchannia", znak: "briefcase" },
    { id: "zirkovyi-hist", nazva: "Зірковий гість", opys: "Запросити відому людину, яку знає вся країна.", ryven: "platyna", kat: "navchannia", znak: "star" },
    { id: "bez-kordoniv", nazva: "Без кордонів", opys: "Учасник простору поїхав на молодіжний обмін.", ryven: "platyna", kat: "navchannia", znak: "plane" },
    { id: "sertyfikaty", nazva: "Колекціонери сертифікатів", opys: "Учасники отримали 20 сертифікатів за курси й тренінги.", ryven: "zoloto", kat: "navchannia", tsil: 20, odynytsi: ["сертифікат", "сертифікати", "сертифікатів"], znak: "award" },
    { id: "nash-proiekt", nazva: "Від ідеї до справи", opys: "Молодь сама написала й захистила власний проєкт.", ryven: "zoloto", kat: "navchannia", znak: "rocket" },

    // ---------- МЕДІА ----------
    { id: "pomitni", nazva: "Нас помітили", opys: "100 підписників в Instagram простору.", ryven: "bronza", kat: "media", tsil: 100, odynytsi: ["підписник", "підписники", "підписників"], znak: "camera" },
    { id: "influensery", nazva: "Інфлюенсери", opys: "500 підписників в Instagram.", ryven: "zoloto", kat: "media", tsil: 500, odynytsi: ["підписник", "підписники", "підписників"], znak: "megaphone" },
    { id: "tysiachnyky", nazva: "Тисячники", opys: "1000 підписників в Instagram.", ryven: "platyna", kat: "media", tsil: 1000, odynytsi: ["підписник", "підписники", "підписників"], znak: "sparkles" },
    { id: "virusne", nazva: "Вірусне", opys: "Відео простору набрало 1000 переглядів.", ryven: "zoloto", kat: "media", znak: "video" },
    { id: "v-efiri", nazva: "В ефірі", opys: "Записати перший випуск власного подкасту.", ryven: "sriblo", kat: "media", znak: "mic" },
    { id: "pro-nas-pyshut", nazva: "Про нас пишуть", opys: "Простір згадали в новинах чи місцевій газеті.", ryven: "zoloto", kat: "media", znak: "newspaper" },
    { id: "ty-ekran", nazva: "Ми в телевізорі", opys: "Сюжет про простір показали на телебаченні.", ryven: "legenda", kat: "media", sekret: true, znak: "tv" },

    // ---------- ПРОСТІР ----------
    { id: "onlain", nazva: "Онлайн", opys: "Запустити власний сайт простору.", ryven: "bronza", kat: "prostir", dzherelo: "sait", znak: "globe" },
    { id: "dveri-vidchyneno", nazva: "Двері відчинено", opys: "Офіційно відкрити молодіжний простір.", ryven: "bronza", kat: "prostir", dzherelo: "vidkryttia", znak: "door-open" },
    { id: "pershyi-tyzhden", nazva: "Перший тиждень", opys: "Простір працює вже 7 днів.", ryven: "bronza", kat: "prostir", dzherelo: "dni", tsil: 7, odynytsi: ["день", "дні", "днів"], znak: "calendar-check" },
    { id: "svoimy-rukamy", nazva: "Своїми руками", opys: "Облаштувати простір власними силами: пофарбувати, змайструвати, прикрасити.", ryven: "zoloto", kat: "prostir", znak: "hammer" },
    { id: "ukomplektovani", nazva: "Укомплектовані", opys: "Мати проєктор, колонку й ноутбук для заходів.", ryven: "sriblo", kat: "prostir", znak: "projector" },
    { id: "yak-vdoma", nazva: "Як удома", opys: "Простір працює вже 100 днів.", ryven: "sriblo", kat: "prostir", dzherelo: "dni", tsil: 100, odynytsi: ["день", "дні", "днів"], znak: "armchair" },
    { id: "tysiacha-dniv", nazva: "Тисяча днів", opys: "Простір працює вже 1000 днів.", ryven: "legenda", kat: "prostir", dzherelo: "dni", tsil: 1000, odynytsi: ["день", "дні", "днів"], znak: "hourglass" },
    { id: "nashi-pravyla", nazva: "Наші правила", opys: "Ухвалити правила простору разом з молоддю.", ryven: "bronza", kat: "prostir", znak: "scroll" },
    { id: "rik-prostoru", nazva: "З днем народження!", opys: "Простору виповнився рік.", ryven: "zoloto", kat: "prostir", dzherelo: "dni", tsil: 365, odynytsi: ["день", "дні", "днів"], sekret: true, znak: "cake" },

    // ---------- КАПСУЛА ЧАСУ ----------
    { id: "lyst-u-maibutnie", nazva: "Лист у майбутнє", opys: "Покласти в капсулу часу перший лист.", ryven: "bronza", kat: "kapsula", dzherelo: "kapsula", znak: "mail" },
    { id: "holos-pokolinnia", nazva: "Голос покоління", opys: "25 листів у капсулі часу.", ryven: "zoloto", kat: "kapsula", dzherelo: "kapsula", tsil: 25, odynytsi: ["лист", "листи", "листів"], znak: "mails" },
    { id: "mashyna-chasu", nazva: "Машина часу", opys: "100 листів у капсулі часу.", ryven: "legenda", kat: "kapsula", dzherelo: "kapsula", tsil: 100, odynytsi: ["лист", "листи", "листів"], znak: "hourglass" },
    { id: "mrii-zbuvaiutsia", nazva: "Мрії збуваються", opys: "10 мрій і планів з капсули справді збулися.", ryven: "legenda", kat: "kapsula", dzherelo: "zbulosia", tsil: 10, odynytsi: ["мрія", "мрії", "мрій"], znak: "wand-sparkles" },

    // ---------- САЙТ ----------
    { id: "nas-bachat", nazva: "Нас бачать", opys: "Сайт відвідали з 100 різних пристроїв.", ryven: "bronza", kat: "sait", dzherelo: "vidviduvachi", tsil: 100, odynytsi: ["пристрій", "пристрої", "пристроїв"], znak: "eye" },
    { id: "tysiacha-hostei", nazva: "Тисяча гостей", opys: "Сайт відвідали з 1000 різних пристроїв.", ryven: "zoloto", kat: "sait", dzherelo: "vidviduvachi", tsil: 1000, odynytsi: ["пристрій", "пристрої", "пристроїв"], znak: "globe-2" },
    { id: "nashestia", nazva: "Нашестя", opys: "Сайт відвідали з 5000 різних пристроїв.", ryven: "legenda", kat: "sait", dzherelo: "vidviduvachi", tsil: 5000, odynytsi: ["пристрій", "пристрої", "пристроїв"], znak: "rocket" },
    { id: "pivdorohy", nazva: "Слідопити", opys: "Відвідувачі знайшли половину пасхалок сайту.", ryven: "zoloto", kat: "sait", dzherelo: "pashalky", tsil: 11, odynytsi: ["пасхалка", "пасхалки", "пасхалок"], znak: "search" },
    { id: "vse-znaideno", nazva: "Нічого не сховається", opys: "Відвідувачі знайшли 22 різні пасхалки сайту.", ryven: "legenda", kat: "sait", dzherelo: "pashalky", tsil: 22, odynytsi: ["пасхалка", "пасхалки", "пасхалок"], znak: "crown" },

    // ---------- ПАСХАЛКИ (шукайте на сайті) ----------
    { id: "dzen", nazva: "Дзен", opys: "Увімкнути спокійний режим у налаштуваннях.", ryven: "bronza", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Іноді хочеться тиші.", de: "index.html", znak: "leaf" },
    { id: "snizhnyi-vykhor", nazva: "Сніговий вихор", opys: "Увімкнути Різдво в налаштуваннях і 30 разів торкнутися снігу.", ryven: "bronza", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Зима любить, коли з нею граються.", de: "index.html", znak: "snowflake" },
    { id: "do-dna", nazva: "До самого дна", opys: "Догортати сайт до самого низу.", ryven: "bronza", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Що там, у самому низу?", znak: "arrow-down-to-line" },
    { id: "myslyvets", nazva: "Мисливець за досягненнями", opys: "Відкрити сторінку досягнень.", ryven: "bronza", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Ви вже майже тут.", znak: "medal" },
    { id: "soniachnyi-udar", nazva: "Сонячний удар", opys: "Клацнути по великому сонцю на головній 7 разів поспіль.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Сонце любить увагу.", znak: "sun" },
    { id: "zlovy-zirku", nazva: "Злови зірку", opys: "Клацнути по рожевій зірці на головній.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Загадай бажання.", znak: "star" },
    { id: "kinoman", nazva: "Кіноман", opys: "Подивитися трейлер на початку сайту до кінця, не пропускаючи.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Кнопка «Пропустити» не для всіх.", de: "index.html", znak: "film" },
    { id: "znaiu-vsikh", nazva: "Знаю всіх в обличчя", opys: "Відкрити профіль кожного в команді.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Познайомтеся з кожним.", de: "index.html#komanda", znak: "contact" },
    { id: "povir-u-sebe", nazva: "Повір у себе!", opys: "Тричі клацнути по великому написі «повір у себе» внизу сайту.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Внизу є гасло, яке хочеться торкнутися.", znak: "zap" },
    { id: "ne-terpytsia", nazva: "Не терпиться", opys: "Спробувати відкрити капсулу часу раніше: 5 разів клацнути по ній.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Капсула відкривається через рік. Але раптом?", znak: "lock-keyhole" },
    { id: "lyst-sobi", nazva: "Лист собі", opys: "Надіслати лист у капсулу часу.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Майбутнє чекає на ваш лист.", de: "index.html#kapsula", znak: "send" },
    { id: "holos-molodi", nazva: "Голос молоді", opys: "Надіслати відгук через форму на сайті.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Скажіть, що думаєте.", de: "index.html#vidhuky", znak: "message-square-heart" },
    { id: "konspekt", nazva: "Конспект", opys: "Скопіювати текст із сайту.", ryven: "bronza", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Щось варто записати.", znak: "clipboard-copy" },
    { id: "taiemne-slovo", nazva: "Таємне слово", opys: "Набрати таємне слово «повір».", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Головне слово простору. Впишіть його в налаштуваннях (шестерня вгорі) або просто наберіть на клавіатурі.", znak: "key-round" },
    { id: "konami", nazva: "Старий геймер", opys: "Ввести код Konami: ↑ ↑ ↓ ↓ ← → ← → B A або провести пальцем так само і двічі торкнутися.", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Класика відеоігор: вгору, вгору, вниз, вниз… На телефоні ведіть пальцем, а в кінці двічі торкніться.", znak: "gamepad-2" },
    { id: "pikselnyi-detektyv", nazva: "Піксельний детектив", opys: "Знайти й клацнути крихітну зірочку, заховану внизу сайту.", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Придивіться до найменших деталей.", znak: "scan-search" },
    { id: "spidraner", nazva: "Спідранер", opys: "Догортати від початку до самого низу менш ніж за 4 секунди.", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Швидше, ще швидше!", znak: "timer" },
    { id: "nichna-sova", nazva: "Нічна сова", opys: "Зайти на сайт між північчю і четвертою ранку.", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Не все видно вдень.", znak: "moon" },
    { id: "rannia-ptashka", nazva: "Рання пташка", opys: "Зайти на сайт між п'ятою і сьомою ранку.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Хто рано встає…", znak: "sunrise" },
    { id: "svii-u-doshku", nazva: "Свій у дошку", opys: "Заходити на сайт у 3 різні дні.", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Повертайтеся до нас.", znak: "calendar-heart" },
    { id: "sviatkovyi-hist", nazva: "Святковий гість", opys: "Зайти на сайт на Різдво, Новий рік або День Незалежності.", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Особливі дні — особливі гості.", znak: "gift" },
    { id: "vsevydiuche-oko", nazva: "Всевидюче око", opys: "Самому знайти 10 пасхалок сайту.", ryven: "legenda", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Шукайте все.", znak: "eye" },

    // ---------- ЗАВДАННЯ Й НОВІ ПАСХАЛКИ (грудень 2026) ----------
    { id: "vdiachne-sertse", nazva: "Вдячне серце", opys: "Написати подяку на стіну подяк.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Комусь точно варто сказати «дякую».", de: "stina.html", znak: "heart" },
    { id: "shchedre-sertse", nazva: "Щедре серце", opys: "Поставити 5 сердечок чужим подякам.", ryven: "bronza", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Підтримайте добрі слова інших.", de: "stina.html", znak: "heart" },
    { id: "idu-na-podiiu", nazva: "Я прийду!", opys: "Відірвати квиток на подію в афіші.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Квиток сам себе не відірве.", de: "afisha.html", znak: "calendar-check" },
    { id: "na-doshtsi", nazva: "Голос громади", opys: "Повісити оголошення на дошку.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", pidkazka: "На дошці завжди є вільна кнопка.", de: "doshka.html", znak: "megaphone" },
    { id: "khto-ia", nazva: "Хто я?", opys: "Пройти тест «Хто ти в просторі?» до кінця.", ryven: "bronza", kat: "pashalky", dzherelo: "pashalka", pidkazka: "10 питань про вас.", de: "khto-ty.html", znak: "sparkles" },
    { id: "knyholiub", nazva: "Книголюб", opys: "Дочитати статтю в Медіакутку до останнього рядка.", ryven: "bronza", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Найцікавіше часто в кінці.", de: "media.html", znak: "book-open" },
    { id: "novyi-obraz", nazva: "Новий образ", opys: "Змінити свою аватарку.", ryven: "bronza", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Час оновити стиль.", de: "pasport.html", znak: "palette" },
    { id: "tyzhden-pospil", nazva: "Сім днів поспіль", opys: "Заходити на сайт 7 днів поспіль.", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Не пропустіть жодного дня.", znak: "flame" },
    { id: "desiat-dniv", nazva: "Постійний гість", opys: "Заходити на сайт у 10 різних днів.", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", pidkazka: "Заходьте частіше.", znak: "calendar-days" },
    { id: "meloman", nazva: "Меломан", opys: "Слухати музику сайту 3 хвилини.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "У цього сайту є голос.", znak: "music" },
    { id: "khameleon", nazva: "Хамелеон", opys: "Приміряти 5 різних оформлень сайту.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Сайт уміє переодягатися.", znak: "palette" },
    { id: "mandrivnyk", nazva: "Мандрівник", opys: "Побувати на 10 різних сторінках сайту.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Меню довше, ніж здається.", znak: "globe" },
    { id: "hortach", nazva: "До останньої сторінки", opys: "Догортати паспорт до кінця.", ryven: "bronza", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "У паспорта є остання сторінка.", znak: "book-open" },
    { id: "foto-pasport", nazva: "Фото на пам'ять", opys: "Зберегти свій паспорт як фото.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Паспорт теж любить камеру.", znak: "camera" },
    { id: "viialo", nazva: "Повне віяло", opys: "Торкнутися всіх чотирьох квитків у віялі афіші.", ryven: "bronza", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Чотири квитки чекають на дотик.", znak: "calendar-check" },
    { id: "u-maibutnie", nazva: "Мандрівник у часі", opys: "Перегорнути календар подій на рік уперед.", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "А що буде за рік?", znak: "hourglass" },
    { id: "dvanadtsiat", nazva: "12:12", opys: "Бути на сайті рівно о 12:12.", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Загадайте бажання, коли цифри збіжаться.", znak: "timer" },
    { id: "kamiana-vytrymka", nazva: "Кам'яна витримка", opys: "Цілу хвилину нічого не чіпати.", ryven: "sriblo", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Іноді найкраща дія — нічого не робити.", znak: "hourglass" },
    { id: "shchedryk", nazva: "Щедрик, щедрик", opys: "Набрати таємне слово «щедрик».", ryven: "zoloto", kat: "pashalky", dzherelo: "pashalka", sekret: true, pidkazka: "Леонтович знає це слово. Впишіть його в налаштуваннях.", znak: "music" }
  ]
};

// Кожне досягнення має свою картинку: img/dosyagnennia/<id>.webp (намальовані для простору, 103 шт.)
(function (D) {
  if (!D) return;
  (D.spysok || []).concat(D.osobysti || []).forEach(function (a) { if (!a.ikonka) a.ikonka = "img/dosyagnennia/" + a.id + ".webp"; });
})(window.DOSYAGNENNIA);
