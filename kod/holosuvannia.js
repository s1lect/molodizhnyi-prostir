{
  const KEY = "povir-vybory-v2";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const norm = s => s.trim().replace(/\s+/g, " ");
  const CROWN = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.6 10H4.6z"/></svg>`;
  const TIE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 9h14M5 15h14"/></svg>`;
  const WAIT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>`;
  const DEFAULT = [
    ["Голова простору", "ГОЛ", "Лідер команди: веде засідання й говорить від імені молоді перед ліцеєм і громадою."],
    ["Заступник голови", "ЗАС", "Права рука голови: підхоплює справи й веде засідання, коли голови немає."],
    ["SMM-менеджер", "SMM", "Instagram, Telegram і TikTok простору: дописи, сторіс, рілси, фото й відео з подій."],
    ["Івент-менеджер", "EVT", "Придумує й організовує події: кіновечори, турніри, свята, толоки."],
    ["Секретар", "СЕК", "Веде протоколи, список учасників і рейтинг балів простору."]
  ];
  const fresh = () => ({ positions: DEFAULT.map(([name, tag, desc]) => ({ id: uid(), name, tag, desc, cands: [] })), votes: [] });
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { S = fresh(); }
  if (!Array.isArray(S.positions) || !Array.isArray(S.votes)) S = fresh();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  let editing = null, picks = {};
  const toastEl = $("#toast");
  const toast = m => { toastEl.textContent = m; toastEl.classList.add("on"); clearTimeout(toastEl.t); toastEl.t = setTimeout(() => toastEl.classList.remove("on"), 2600); };
  const word = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };

  // бігучий рядок
  const t = ["Твій голос", "Твій вибір", "Повір у себе", "Команда простору", "Обираємо разом"].map(w => `<span>${w}</span><i>✶</i>`).join("");
  $("#tick").innerHTML = t.repeat(6);

  // спокійний режим
  const calm = $("#calm");
  const setCalm = on => { document.documentElement.classList.toggle("calm", on); calm.setAttribute("aria-pressed", on); try { localStorage.setItem("calm", on ? "1" : "0"); } catch (e) {} };
  calm.setAttribute("aria-pressed", document.documentElement.classList.contains("calm"));
  calm.addEventListener("click", () => setCalm(calm.getAttribute("aria-pressed") !== "true"));

  // ---------- посади й кандидати ----------
  function renderTeam() {
    $("#team-list").innerHTML = S.positions.map(p => `
      <article class="pos" data-id="${p.id}">
        <div class="pos-top">
          <span class="ico" aria-hidden="true">${esc(p.tag || p.name.slice(0, 3).toUpperCase())}</span>
          <input class="pn" value="${esc(p.name)}" aria-label="Назва посади" maxlength="40">
          <button class="x" type="button" data-act="del-pos" aria-label="Прибрати посаду ${esc(p.name)}" title="Прибрати посаду">✕</button>
        </div>
        ${p.desc ? `<p class="desc">${esc(p.desc)}</p>` : ""}
        <div class="chips">${p.cands.length ? p.cands.map(c => `<span class="chip">${esc(c.name)}<button type="button" data-act="del-cand" data-c="${c.id}" aria-label="Прибрати кандидата ${esc(c.name)}">✕</button></span>`).join("") : `<span class="empty">Кандидатів ще немає</span>`}</div>
        <form class="add" data-act="add-cand"><input placeholder="Ім’я кандидата" aria-label="Новий кандидат на посаду ${esc(p.name)}" maxlength="50"><button type="submit" aria-label="Додати кандидата">+</button></form>
      </article>`).join("") + `
      <article class="pos new">
        <h3>Ще одна посада?</h3>
        <form class="add" data-act="add-pos"><input placeholder="Наприклад, «Фото- і відеокреатор»" aria-label="Нова посада" maxlength="40"><button type="submit" aria-label="Додати посаду">+</button></form>
      </article>`;
  }
  const posOf = el => S.positions.find(p => p.id === el.closest(".pos")?.dataset.id);
  $("#team-list").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, inp = f.querySelector("input"), v = norm(inp.value);
    if (!v) return;
    if (f.dataset.act === "add-pos") {
      S.positions.push({ id: uid(), name: v, tag: "", desc: "", cands: [] });
      save(); renderAll(); $("#team-list .pos:nth-last-child(2) .add input")?.focus(); return;
    }
    const p = posOf(f);
    if (p.cands.some(c => c.name.toLowerCase() === v.toLowerCase())) { toast("Такий кандидат уже є"); return; }
    p.cands.push({ id: uid(), name: v });
    save(); renderAll();
    $(`.pos[data-id="${p.id}"] .add input`)?.focus();
  });
  $("#team-list").addEventListener("click", e => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    const p = posOf(b);
    if (b.dataset.act === "del-cand") {
      const used = S.votes.filter(v => v.picks[p.id] === b.dataset.c).length;
      if (used && !b.classList.contains("armed")) { b.classList.add("armed"); toast(`За цього кандидата вже ${used} ${word(used, "голос", "голоси", "голосів")}. Натисніть ✕ ще раз, щоб прибрати`); setTimeout(() => b.classList.remove("armed"), 4000); return; }
      p.cands = p.cands.filter(c => c.id !== b.dataset.c);
      S.votes.forEach(v => { if (v.picks[p.id] === b.dataset.c) delete v.picks[p.id]; });
    }
    if (b.dataset.act === "del-pos") {
      if ((p.cands.length || S.votes.some(v => v.picks[p.id])) && !b.classList.contains("armed")) { b.classList.add("armed"); toast("Натисніть ✕ ще раз, щоб прибрати посаду разом із кандидатами й голосами"); setTimeout(() => b.classList.remove("armed"), 4000); return; }
      S.positions = S.positions.filter(x => x !== p);
      S.votes.forEach(v => delete v.picks[p.id]);
    }
    save(); renderAll();
  });
  $("#team-list").addEventListener("change", e => {
    if (!e.target.matches("input.pn")) return;
    const p = posOf(e.target), v = norm(e.target.value);
    if (v) p.name = v; else e.target.value = p.name;
    save(); renderBallot(); renderVoters(); renderResults();
  });

  // ---------- бюлетень ----------
  function renderBallot() {
    const ready = S.positions.filter(p => p.cands.length);
    $("#questions").innerHTML = ready.length ? ready.map(p => `
      <div class="bq"><h4>${esc(p.name)}</h4><div class="opts" role="group" aria-label="${esc(p.name)}">
        ${p.cands.map(c => `<button type="button" class="opt" data-p="${p.id}" data-c="${c.id}" aria-pressed="${picks[p.id] === c.id}">${esc(c.name)}</button>`).join("")}
        <button type="button" class="opt abs" data-p="${p.id}" data-c="abs" aria-pressed="${picks[p.id] === "abs"}">Утримуюсь</button>
      </div></div>`).join("") : `<div class="bq"><p class="hint">Спершу впишіть кандидатів у розділі «Посади й кандидати», і тут з’являться варіанти для вибору.</p></div>`;
    $("#save-vote").textContent = editing ? "Зберегти зміни ✓" : "Записати голос ✓";
    $("#cancel-edit").hidden = !editing;
  }
  $("#questions").addEventListener("click", e => {
    const b = e.target.closest(".opt"); if (!b) return;
    picks[b.dataset.p] = picks[b.dataset.p] === b.dataset.c ? undefined : b.dataset.c;
    if (!picks[b.dataset.p]) delete picks[b.dataset.p];
    b.parentElement.querySelectorAll(".opt").forEach(o => o.setAttribute("aria-pressed", picks[o.dataset.p] === o.dataset.c));
  });
  const clearBallot = () => { editing = null; picks = {}; $("#who").value = ""; renderBallot(); };
  $("#cancel-edit").addEventListener("click", clearBallot);
  $("#ballot").addEventListener("submit", e => {
    e.preventDefault();
    const name = norm($("#who").value);
    if (!name) { toast("Впишіть, хто голосує"); $("#who").focus(); return; }
    if (!Object.keys(picks).length) { toast("Оберіть хоча б одного кандидата або «Утримуюсь»"); return; }
    const twin = S.votes.find(v => v.voter.toLowerCase() === name.toLowerCase() && v.id !== editing);
    if (twin) { toast(`${twin.voter} уже голосував(-ла). Щоб змінити голос, натисніть ✎ у списку`); return; }
    const changed = Object.keys(picks);
    if (editing) { const v = S.votes.find(x => x.id === editing); v.voter = name; v.picks = { ...picks }; toast(`Голос учасника ${name} змінено`); }
    else { S.votes.push({ id: uid(), voter: name, picks: { ...picks } }); toast(`Голос записано: ${name} ✓`); }
    save(); clearBallot(); renderVoters(); renderResults(changed);
    $("#who").focus();
  });

  // ---------- список проголосованих ----------
  const candName = (p, id) => id === "abs" ? "утримується" : (p.cands.find(c => c.id === id)?.name || "—");
  function renderVoters() {
    const n = S.votes.length;
    $("#nav-count").textContent = n;
    $("#list-count").textContent = n ? `${n} ${word(n, "учасник", "учасники", "учасників")}` : "";
    $("#voters").innerHTML = n ? S.votes.slice().reverse().map(v => {
      const line = S.positions.filter(p => v.picks[p.id]).map(p => `${esc(p.name)}: <b style="display:inline">${esc(candName(p, v.picks[p.id]))}</b>`).join(" · ");
      const ini = v.voter.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
      return `<div class="voter"><span class="av" aria-hidden="true">${esc(ini)}</span><div><b>${esc(v.voter)}</b><small>${line || "без вибору"}</small></div>
        <div class="acts"><button type="button" data-act="edit" data-id="${v.id}" aria-label="Змінити голос ${esc(v.voter)}" title="Змінити">✎</button><button type="button" class="del" data-act="del" data-id="${v.id}" aria-label="Видалити голос ${esc(v.voter)}" title="Видалити">✕</button></div></div>`;
    }).join("") : `<p class="empty">Тут з’явиться кожен, хто проголосував, і його вибір.</p>`;
  }
  $("#voters").addEventListener("click", e => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    const v = S.votes.find(x => x.id === b.dataset.id); if (!v) return;
    if (b.dataset.act === "edit") {
      editing = v.id; picks = { ...v.picks }; $("#who").value = v.voter; renderBallot();
      $("#ballot").scrollIntoView({ block: "start" }); toast(`Змінюємо голос: ${v.voter}`); return;
    }
    if (!b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = "?"; toast("Натисніть ще раз, щоб видалити голос"); setTimeout(() => { b.classList.remove("armed"); b.textContent = "✕"; }, 3500); return; }
    S.votes = S.votes.filter(x => x !== v); if (editing === v.id) clearBallot();
    save(); renderVoters(); renderResults(Object.keys(v.picks)); toast(`Голос учасника ${v.voter} видалено`);
  });

  // ---------- результати ----------
  function tally(p) {
    const rows = p.cands.map(c => ({ id: c.id, name: c.name, n: S.votes.filter(v => v.picks[p.id] === c.id).length }));
    const abs = S.votes.filter(v => v.picks[p.id] === "abs").length;
    const total = rows.reduce((a, r) => a + r.n, 0) + abs;
    const max = Math.max(0, ...rows.map(r => r.n));
    const leaders = max ? rows.filter(r => r.n === max) : [];
    return { rows: rows.sort((a, b) => b.n - a.n), abs, total, max, leaders };
  }
  function card(p, big) {
    const t = tally(p);
    const state = !t.leaders.length ? "none" : t.leaders.length > 1 ? "tie" : "one";
    const winTxt = state === "none" ? `<b>${p.cands.length ? "Чекаємо голосів" : "Немає кандидатів"}</b>` : state === "tie" ? `<b>Нічия</b><small>${t.leaders.map(l => esc(l.name)).join(" і ")}: переголосування</small>` : `<b>${esc(t.leaders[0].name)}</b><small>${t.max} ${word(t.max, "голос", "голоси", "голосів")}${big ? "" : " · лідирує"}</small>`;
    const pct = n => t.total ? Math.round(n / t.total * 100) : 0;
    const bars = t.rows.map(r => `<div class="row${state !== "none" && r.n === t.max ? " top" : ""}"><div class="lbl"><span>${esc(r.name)}</span><span>${r.n} · ${pct(r.n)}%</span></div><div class="track"><div class="fill" data-w="${pct(r.n)}"></div></div></div>`).join("")
      + (t.abs ? `<div class="row abs"><div class="lbl"><span>Утрималися</span><span>${t.abs} · ${pct(t.abs)}%</span></div><div class="track"><div class="fill" data-w="${pct(t.abs)}"></div></div></div>` : "");
    return `<article class="rc" data-p="${p.id}"><h3>${esc(p.name)}<span>${t.total} ${word(t.total, "голос", "голоси", "голосів")}</span></h3>
      <div class="win ${state === "tie" ? "tie" : state === "none" ? "none" : ""}"><span class="crown" aria-hidden="true">${state === "tie" ? TIE : state === "none" ? WAIT : CROWN}</span><div>${winTxt}</div></div>${bars}</article>`;
  }
  const prevW = {};
  function paint(root, changed) {
    root.querySelectorAll(".rc").forEach(rc => {
      rc.querySelectorAll(".fill").forEach((f, i) => { const k = root.id + rc.dataset.p + i; f.style.width = (prevW[k] ?? 0) + "%"; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.width = f.dataset.w + "%"; prevW[k] = f.dataset.w; })); });
      if (changed && changed.includes(rc.dataset.p)) rc.classList.add("bump");
    });
  }
  function renderResults(changed) {
    const n = S.votes.length;
    $("#res-sub").textContent = n ? `Проголосували ${n} ${word(n, "учасник", "учасники", "учасників")}. Оновлюється одразу після кожного голосу.` : "Оновлюються одразу після кожного голосу.";
    const html = S.positions.length ? S.positions.map(p => card(p, false)).join("") : "";
    const list = $("#res-list");
    list.innerHTML = html || `<div class="res-empty">Додайте посади й кандидатів, і тут з’являться результати.</div>`;
    paint(list, changed);
    const sl = $("#screen-list");
    sl.innerHTML = S.positions.map(p => card(p, true)).join("");
    $("#screen-live").textContent = n ? `Наживо · проголосували ${n}` : "Наживо";
    if ($("#screen").classList.contains("on")) paint(sl, changed);
  }

  // показ на екрані
  const screen = $("#screen");
  const openScreen = () => { screen.classList.add("on"); document.body.style.overflow = "hidden"; paint($("#screen-list")); $("#screen-close").focus(); try { screen.requestFullscreen?.().catch(() => {}); } catch (e) {} };
  const closeScreen = () => { screen.classList.remove("on"); document.body.style.overflow = ""; try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} $("#screen-open").focus(); };
  $("#screen-open").addEventListener("click", openScreen);
  $("#screen-close").addEventListener("click", closeScreen);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && screen.classList.contains("on")) closeScreen(); });
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && screen.classList.contains("on")) closeScreen(); });

  $("#print").addEventListener("click", () => { try { window.print(); } catch (e) { toast("Друк тут недоступний, відкрийте сторінку на сайті"); } });

  // скидання
  const arm = (btn, label, msg, fn) => btn.addEventListener("click", () => {
    if (!btn.classList.contains("armed")) { btn.classList.add("armed"); btn.textContent = msg; clearTimeout(btn.t); btn.t = setTimeout(() => { btn.classList.remove("armed"); btn.textContent = label; }, 4000); return; }
    btn.classList.remove("armed"); btn.textContent = label; fn();
  });
  arm($("#reset-votes"), "Очистити голоси", "Точно? Усі голоси буде видалено", () => { S.votes = []; save(); clearBallot(); renderAll(); toast("Голоси очищено, кандидати залишилися"); });
  arm($("#reset-all"), "Почати нові вибори", "Точно? Видалимо кандидатів і голоси", () => { S = fresh(); save(); clearBallot(); renderAll(); toast("Почато нові вибори"); });

  function renderAll() { renderTeam(); renderBallot(); renderVoters(); renderResults(); }
  renderAll();
}
