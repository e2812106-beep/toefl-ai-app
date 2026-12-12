// ===== GRAMMAR SECTION, part 2 of 3: the screens (js/grammar-screens.js) =====
// The Grammar tab hub (grMenu), the library (grLib), a topic page (grTopic), a lesson (grLesson), midterms and finals
// (grAssess) and the practise tiles (grRandom, grCheckPage, grExam). Split out of js/grammar.js on 2026-12-12.
// Uses the helpers, language, data and progress functions from js/grammar.js (part 1) and the exercises from
// js/grammar-exercises.js (part 3). index.html loads the three files in that order.

// ----- Grammar tab hub (new design): Continue card with the lesson's 4 steps, course list, practise tiles -----
function grLangSeg() {
  return `<span class="seg" role="group" aria-label="${grS("Language", "Язык")}">${[["en", "EN"], ["ru", "RU"]].map(([k, l]) => `<button data-lg="${k}" aria-pressed="${GRLANG === k}" lang="${k}">${l}</button>`).join("")}</span>`;
}
let grCur = ""; // the topic shown on the Grammar tab: the one opened last in this visit, else the topic of the last grammar lesson (Continue), else the first
async function grMenu() {
  rs("grammar");
  const tok = GEN;
  const head = `<div class="ph"><div><p class="eyebrow">${grS("Grammar library", "Библиотека грамматики")}</p><h1>${grS("Grammar", "Грамматика")}</h1></div>${grLangSeg()}</div>`;
  const wire = () => {
    app.querySelectorAll("[data-lg]").forEach((b) => b.onclick = () => {
      if (b.dataset.lg === GRLANG) return;
      GRLANG = b.dataset.lg === "ru" ? "ru" : "en";
      lsSet("toefl_grlang", GRLANG);
      xNote("gl");
      swap(grMenu);
    });
  };
  app.innerHTML = `<div class="pg">${head}<div class="card"><span class="muted">${grS("Loading", "Загрузка")}…</span></div></div>`; wire();
  let idx, d;
  try {
    idx = await grIndex();
    let t0 = idx.topics.find((x) => x.id === grCur);
    if (!t0) { const lv = lsObj("toefl_last").v; t0 = (Array.isArray(lv) && lv[0] === "gr" && idx.topics.find((x) => x.id === lv[3])) || idx.topics[0]; }
    d = GRT[t0.id] || await grTopicData(t0.id);
  } catch (e) { if (tok === GEN) grFail(grS("Grammar", "Грамматика"), () => swap(grMenu)); return; }
  if (tok !== GEN) return;
  const id = d.id || idx.topics[0].id, ls = d.lessons, as = d.assessments || [];
  const blocks = Array.isArray(d.blocks) && d.blocks.length ? d.blocks : [{ id: "all", title: grF(d, "title"), lessons: ls.map((l) => l.id), assess: "" }];
  const done = ls.filter(grDone).length;
  // the first ready mini-topic (or test) that isn't finished yet, the same rule as the topic page
  let next = null, nb = 0;
  for (let k = 0; k < blocks.length && !next; k++) {
    const bl = blocks[k];
    for (const lid of bl.lessons) { const l = ls.find((x) => x.id === lid); if (l && grReady(l) && !grDone(l)) { next = { l }; nb = k; break; } }
    if (next) break;
    const a = as.find((x) => x.id === bl.assess);
    if (a && grAsHas(a) && !(grRec(a.id) && grRec(a.id).ok)) { next = { a }; nb = k; }
  }
  let hero;
  if (next && next.l) {
    const r = grRec(next.l.id) || {}, pr = r.pr || [], P2 = next.l.practice || [];
    const st = [[!!r.o, grS("Learn", "Теория")], [!!P2[0] && pr.includes(P2[0].id), grS("Practice 1", "Практика 1")], [!!P2[1] && pr.includes(P2[1].id), grS("Practice 2", "Практика 2")], [!!r.ok, grS("Mini-test", "Мини-тест")]];
    const cur = st.findIndex((x) => !x[0]);
    hero = `<div class="hero"><p class="hs">${esc(grF(d, "title"))} · ${grS("Block", "Блок")} ${nb + 1}</p><h2>${esc(grF(next.l, "title"))}</h2><div class="steps">${st.map((x, i) => `<span class="${x[0] ? "on" : ""}${i === cur ? " cur" : ""}">${x[1]}</span>`).join("")}</div><button class="hbtn" id="grc">${r.o ? grS("Continue", "Продолжить") : grS("Start lesson", "Начать урок")}</button></div>`;
  } else if (next && next.a) {
    hero = `<div class="hero"><p class="hs">${esc(grF(d, "title"))} · ${grS("Block", "Блок")} ${nb + 1}</p><h2>${esc(grF(next.a, "title"))}</h2><p class="hx">${grS("You've finished this block. Time for the test.", "Блок пройден. Пора пройти тест.")}</p><button class="hbtn" id="grc">${grS("Start the test", "Начать тест")}</button></div>`;
  } else {
    hero = `<div class="hero"><p class="hs">${esc(grF(d, "title"))}</p><h2>${grS("Topic complete!", "Тема пройдена!")}</h2><p class="hx">${grS("Well done. Review any lesson below whenever you like.", "Отлично. Повторяйте любые уроки ниже, когда захотите.")}</p></div>`;
  }
  const blockRow = (bl, k) => {
    const bls = bl.lessons.map((x) => ls.find((l) => l.id === x)).filter(Boolean), bd = bls.filter(grDone).length;
    const sc = bls.map((l) => grRec(l.id)).filter((r) => r && r.sc != null).map((r) => r.sc);
    const all = bls.length && bd === bls.length, some = bd > 0 || bls.some((l) => grRec(l.id) && grRec(l.id).o);
    const ring = all ? `<span class="ring ok">${ico("check")}</span>` : some ? `<span class="ring half"></span>` : `<span class="ring"></span>`;
    const sub = all ? grPl(bls.length, "lesson", "lessons", "урок", "урока", "уроков") + (sc.length ? grS(" · Mini-tests ", " · Мини-тесты ") + Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) + "%" : "") : some ? grS(`In progress · ${bd} of ${bls.length} done`, `В процессе · пройдено ${bd} из ${bls.length}`) : grPl(bls.length, "lesson", "lessons", "урок", "урока", "уроков");
    return `<button class="lr" data-b="${k}">${ring}<span class="tx"><span class="tt">${esc(grF(bl, "title") || grF(d, "title"))}</span><span class="st${some && !all ? " g" : ""}">${sub}</span></span></button>`;
  };
  const asRow2 = (aid) => {
    const a = as.find((x) => x.id === aid); if (!a) return "";
    const s = grAsStatus(a), has = grAsHas(a), ok = grRec(a.id) && grRec(a.id).ok, lk = has && grLockBy(d, a);
    return `<button class="lr amb${lk ? " lk" : ""}" data-a="${esc(a.id)}"${has && !lk ? "" : " disabled"}><span class="ring amb">${ico(ok ? "check" : lk ? "lock" : "bookmark")}</span><span class="tx"><span class="tt">${esc(grF(a, "title"))}</span><span class="st">${lk ? esc(grLockText(lk)) : s.t}</span></span></button>`;
  };
  app.innerHTML = `<div class="pg">${head}${hero}
<div><div class="sh2"><h2>${esc(grF(d, "title"))}</h2><span>${grS(`${done} of ${ls.length} lessons`, `${done} из ${ls.length} уроков`)}</span></div><div class="lc">${blocks.map((bl, k) => blockRow(bl, k) + (bl.assess ? asRow2(bl.assess) : "")).join("")}</div></div>
<div><div class="sh2"><h2>${grS("Practise", "Практика")}</h2></div><div class="tg">
<button class="tl" id="gl">${ico("search")}<b>${grS("All topics", "Все темы")}</b><span>${grS("Search the grammar library", "Поиск по библиотеке грамматики")}</span></button>
<button class="tl" id="gp">${ico("shuffle")}<b>${grS("Random practice", "Случайная практика")}</b><span>${grS("10 questions from lessons you've opened", "10 вопросов из открытых уроков")}</span></button>
<button class="tl" id="gk">${ico("ai")}<b>${grS("Check my sentence", "Проверить предложение")}</b><span>${grS("Write your own sentences, AI checks the grammar", "Напишите свои предложения, ИИ проверит грамматику")}</span></button>
<button class="tl" id="gx">${ico("exam")}<b>${grS("Grammar exam", "Экзамен")}</b><span>${grExamSub(id)}</span></button>
</div></div>
<div><div class="sh2"><h2>${grS("More topics", "Другие темы")}</h2></div><div class="hchips gr-more">${idx.topics.filter((x) => x.id !== id).map((x) => `<button data-tp="${esc(x.id)}">${esc(grF(x, "title"))}</button>`).join("")}${["Future forms", "Articles", "Conditionals"].map((x) => `<span>${x} · ${grS("soon", "скоро")}</span>`).join("")}</div></div>
</div>`;
  wire();
  const c = document.getElementById("grc");
  if (c) c.onclick = () => go(next.l ? () => grLesson(id, next.l.id, "learn") : () => grAssess(id, next.a.id));
  app.querySelectorAll("[data-b]").forEach((b) => b.onclick = () => go(() => grTopic(id)));
  app.querySelectorAll(".lr[data-a]").forEach((b) => b.onclick = () => go(() => grAssess(id, b.dataset.a)));
  document.getElementById("gl").onclick = () => go(grLib);
  document.getElementById("gp").onclick = () => go(() => grRandom(id));
  document.getElementById("gk").onclick = () => go(grCheckPage);
  document.getElementById("gx").onclick = () => go(() => grExam(id));
  app.querySelectorAll("[data-tp]").forEach((b) => b.onclick = () => { grCur = b.dataset.tp; swap(grMenu); });
}

// ----- Library: search, level filter, topic cards -----
let grQ = "", grL = "All";
function grMatch(t, q, lv) {
  const ls = t.lessons || [], ql = q.trim().toLowerCase();
  const byLv = (l) => lv === "All" || grLevels(l.level).includes(lv);
  if (lv !== "All" && !ls.some(byLv)) return null;
  let hit = [];
  if (ql) {
    const tm = [t.title, t.desc, t.title_ru, t.desc_ru].join(" ").toLowerCase().includes(ql);
    hit = ls.filter((l) => (l.title + " " + (l.title_ru || "")).toLowerCase().includes(ql) && byLv(l));
    if (!tm && !hit.length) return null;
  }
  return { hit };
}
async function grLib() {
  rs("gLib");
  const tok = GEN;
  const title = grS("Grammar library", "Библиотека грамматики");
  grLoading(title);
  let idx;
  try { idx = await grIndex(); } catch (e) { if (tok === GEN) grFail(title, () => swap(grLib)); return; }
  if (tok !== GEN) return;
  app.innerHTML = `<div class="hrow"><h1>${title}</h1>${grLangBtn()}</div><p class="muted">${grS("Explore English grammar, one topic at a time.", "Изучайте английскую грамматику по одной теме за раз.")}</p>
<input class="gr-search" id="grq" type="search" placeholder="${grS("Search grammar topics", "Поиск по темам грамматики")}\u2026" value="${esc(grQ)}" autocomplete="off" spellcheck="false" aria-label="${grS("Search grammar topics", "Поиск по темам грамматики")}">
<div class="gr-fl"><b>${grS("Filter by level", "Уровень")}</b><div class="gr-chips" id="grf">${["All", ...GRLV].map((l) => `<button class="gr-pill${l === grL ? " on" : ""}" data-l="${l}" aria-pressed="${l === grL}">${l === "All" ? grS("All", "Все") : l}</button>`).join("")}</div></div>
<div class="gr-cnt"><b>${grS("Grammar topics", "Темы грамматики")}</b><span class="muted" id="grn"></span></div><div id="grl"></div><div class="row"><button class="btn alt" id="bk">${grS("Back", "Назад")}</button></div>`;
  const paint = () => {
    const out = [];
    idx.topics.forEach((t) => {
      const m = grMatch(t, grQ, grL);
      if (!m) return;
      const ls = t.lessons || [], n = ls.length;
      const levels = GRLV.filter((x) => ls.some((l) => grLevels(l.level).includes(x)));
      const done = ls.filter((l) => grRec(l.id) && grRec(l.id).ok).length;
      out.push(`<div class="gr-tc"><button class="gr-t" data-t="${esc(t.id)}"><span class="gr-th"><svg class="mi" aria-hidden="true"><use href="#i-${esc(t.icon || "book")}"/></svg><span class="gr-n">${grPl(n, "lesson", "lessons", "урок", "урока", "уроков")}</span></span><span class="gr-tt">${esc(grF(t, "title"))}</span><span class="gr-td">${esc(grF(t, "desc") || "")}</span><span class="gr-chips">${levels.map(grChip).join("")}</span>${done ? `<span class="gr-pg">${grS(`${done} of ${n} completed`, `Пройдено ${done} из ${n}`)}</span>` : ""}</button>${m.hit.map((l) => `<button class="gr-hit" data-t="${esc(t.id)}" data-l="${esc(l.id)}"><span>${esc(grF(l, "title"))}</span>${grChip(l.level)}</button>`).join("")}</div>`);
    });
    document.getElementById("grn").textContent = grPl(out.length, "topic", "topics", "тема", "темы", "тем");
    document.getElementById("grl").innerHTML = out.length ? out.join("") : `<div class="card">${grS("No topics found. Try another word or another level.", "Ничего не найдено. Попробуйте другое слово или другой уровень.")}</div>`;
    app.querySelectorAll(".gr-t").forEach((b) => b.onclick = () => go(() => grTopic(b.dataset.t)));
    app.querySelectorAll(".gr-hit").forEach((b) => b.onclick = () => go(() => grLesson(b.dataset.t, b.dataset.l, "learn")));
  };
  paint();
  document.getElementById("grq").oninput = (e) => { grQ = e.target.value; paint(); };
  document.getElementById("grf").onclick = (e) => {
    const b = e.target.closest(".gr-pill"); if (!b) return;
    grL = b.dataset.l;
    app.querySelectorAll("#grf .gr-pill").forEach((x) => { const on = x.dataset.l === grL; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
    paint();
  };
  document.getElementById("grlb").onclick = () => grLangMenu(document.getElementById("grlm").hidden);
  document.getElementById("grlm").onclick = (e) => {
    const b = e.target.closest(".gr-lo"); if (!b) return;
    grLangMenu(false);
    if (b.dataset.lang === GRLANG) return;
    GRLANG = b.dataset.lang === "ru" ? "ru" : "en";
    lsSet("toefl_grlang", GRLANG);
    xNote("gl"); // synced to the cloud
    swap(grLib); // draw the library again in the new language
  };
  document.getElementById("bk").onclick = goBack;
}

// ----- Big topic page: blocks of mini-topics, each midterm right after its block -----
// In the topic JSON, "blocks" lists the blocks in order: {id, title, desc, lessons: [lesson ids], assess: assessment id or ""}.
// A lesson with no "sections" yet is shown as "Coming soon". A topic without "blocks" shows one plain list.
const grReady = (l) => (l.sections || []).length > 0;
async function grTopic(id) {
  grCur = id;
  rs("gLib");
  const tok = GEN;
  let d = GRT[id];
  if (!d) { grLoading(grS("Grammar", "Грамматика")); try { d = await grTopicData(id); } catch (e) { if (tok === GEN) grFail(grS("Grammar", "Грамматика"), () => swap(() => grTopic(id))); return; } }
  if (tok !== GEN) return;
  scrollTo(0, 0);
  const ls = d.lessons, as = d.assessments || [];
  const done = ls.filter(grDone).length, n = ls.length;
  const real = as.filter(grAsHas), passed = real.filter((a) => grRec(a.id) && grRec(a.id).ok).length;
  const finished = n > 0 && done === n && passed === real.length;
  const levels = GRLV.filter((x) => ls.some((l) => grLevels(l.level).includes(x)));
  const pct = n ? Math.round(100 * done / n) : 0;
  const blocks = Array.isArray(d.blocks) && d.blocks.length ? d.blocks : [{ id: "all", lessons: ls.map((l) => l.id), assess: "" }];
  const num = (lid) => ls.findIndex((l) => l.id === lid) + 1;
  // the "Continue" card: the first ready mini-topic (or assessment) that isn't finished yet
  let next = null;
  for (const bl of blocks) {
    for (const lid of bl.lessons) { const l = ls.find((x) => x.id === lid); if (l && grReady(l) && !grDone(l)) { next = { l }; break; } }
    if (next) break;
    const a = as.find((x) => x.id === bl.assess);
    if (a && grAsHas(a) && !(grRec(a.id) && grRec(a.id).ok)) { next = { a }; break; }
  }
  const lessonRow = (lid) => {
    const l = ls.find((x) => x.id === lid); if (!l) return "";
    const ready = grReady(l), dn = grDone(l), s = ready ? grStatus(l) : { c: "", t: grS("Coming soon", "Скоро") };
    return `<button class="gr-mt${dn ? " done" : ""}${ready ? "" : " off"}" data-l="${esc(l.id)}"${ready ? "" : " disabled"}><span class="num" aria-hidden="true">${dn ? "✓" : num(lid)}</span><span class="bx"><b>${num(lid)}. ${esc(grF(l, "title"))}</b><span class="s ${s.c}">${s.t}</span></span>${grChip(l.level)}</button>`;
  };
  const asRow = (aid) => {
    const a = as.find((x) => x.id === aid); if (!a) return "";
    const has = grAsHas(a), s = grAsStatus(a), ok = grRec(a.id) && grRec(a.id).ok, fin = a.kind === "final", lk = has && grLockBy(d, a);
    const info = has ? grPl(a.items.length, "question", "questions", "вопрос", "вопроса", "вопросов") + (a.minutes ? ` · ~${a.minutes} ${grS("min", "мин")}` : "") + " · " : "";
    return `<button class="gr-mt as${fin ? " fin" : ""}${ok ? " done" : ""}${has && !lk ? "" : " off"}" data-a="${esc(a.id)}"${has && !lk ? "" : " disabled"}><span class="num" aria-hidden="true">${ok ? "✓" : lk ? ico("lock") : fin ? "F" : "M"}</span><span class="bx"><b>${esc(grF(a, "title"))}</b><span class="s ${s.c}">${info}${lk ? esc(grLockText(lk)) : s.t}</span></span></button>`;
  };
  const blockCard = (bl, k) => {
    const bls = bl.lessons.map((x) => ls.find((l) => l.id === x)).filter(Boolean), bd = bls.filter(grDone).length;
    const bp = bls.length ? Math.round(100 * bd / bls.length) : 0;
    const head = bl.title ? `<div class="gr-bh"><span class="gr-bn" aria-hidden="true">${k + 1}</span><span><span class="gr-bk">${grS("Block", "Блок")} ${k + 1} · ${grPl(bls.length, "mini-topic", "mini-topics", "мини-тема", "мини-темы", "мини-тем")}</span><span class="gr-bt">${esc(grF(bl, "title"))}</span></span></div>${bl.desc ? `<p class="gr-bd">${esc(grF(bl, "desc"))}</p>` : ""}<div class="gr-bp"><div class="gr-pb" role="progressbar" aria-label="${grS("Block progress", "Прогресс блока")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${bp}"><div style="width:${bp}%"></div></div><span>${bd} / ${bls.length}</span></div>` : "";
    return `<section class="gr-blk">${head}${bl.lessons.map(lessonRow).join("")}${bl.assess ? asRow(bl.assess) : ""}</section>`;
  };
  const nextTitle = next ? (next.l ? `${num(next.l.id)}. ${grF(next.l, "title")}` : grF(next.a, "title")) : "";
  app.innerHTML = `<h1>${esc(grF(d, "title"))}</h1><p class="muted" style="margin:0 0 8px">${esc(grF(d, "desc") || "")}</p><div class="gr-chips" style="margin:0 0 14px">${levels.map(grChip).join("")}</div>
<div class="gr-prog"><div class="top"><b>${grS("Your progress", "Ваш прогресс")}</b><span class="muted">${done} / ${n}</span></div><div class="gr-pb" role="progressbar" aria-label="${grS("Topic progress", "Прогресс по теме")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div style="width:${pct}%"></div></div><span class="muted">${grS(`You've completed ${done} of ${n} mini-topics.`, `Пройдено мини-тем: ${done} из ${n}.`)}${real.length ? grS(" Tests passed: ", " Сдано контрольных: ") + passed + grS(" of ", " из ") + real.length + "." : ""}</span>${finished ? `<p class="ok" style="margin:8px 0 0"><b>${grS("Topic completed", "Тема пройдена")} ✓</b></p>` : ""}</div>
${next ? `<button class="gr-cont" id="grc"><span><small>${done || passed ? grS("Continue", "Продолжить") : grS("Start here", "Начните отсюда")}</small><b>${esc(nextTitle)}</b></span><i aria-hidden="true">›</i></button>` : ""}
${blocks.map(blockCard).join("")}
<div class="row"><button class="btn alt" id="bk">${grS("Back", "Назад")}</button></div>`;
  app.querySelectorAll(".gr-mt[data-l]").forEach((b) => b.onclick = () => go(() => grLesson(id, b.dataset.l, "learn")));
  app.querySelectorAll(".gr-mt[data-a]").forEach((b) => b.onclick = () => go(() => grAssess(id, b.dataset.a)));
  const c = document.getElementById("grc");
  if (c) c.onclick = () => go(next.l ? () => grLesson(id, next.l.id, "learn") : () => grAssess(id, next.a.id));
  document.getElementById("bk").onclick = goBack;
}

// ----- Lesson blocks -----
// In Russian: explanations use the "_ru" texts. Example sentences stay in English, with the small Russian translation from "tr" under each one.
function grBlock(b) {
  const x = grF(b, "x"), tr = grRu() && Array.isArray(b.tr) ? b.tr : [];
  const trTag = (k) => (tr[k] ? `<span class="gr-tr" lang="ru">${esc(tr[k])}</span>` : "");
  switch (b.t) {
    case "p": return `<p>${grEm(x)}</p>`;
    case "h": return `<h3>${esc(x)}</h3>`;
    case "ul": return `<ul>${x.map((i) => `<li>${grEm(i)}</li>`).join("")}</ul>`;
    case "eg": { const lb = grF(b, "label"); return `<div class="gr-eg">${lb ? `<div class="gr-egl">${esc(lb)}</div>` : ""}${x.map((s, k) => `<p>${grEm(s)}${trTag(k)}</p>`).join("")}</div>`; }
    case "note": return `<div class="gr-note">${grEm(x)}</div>`;
    case "chips": return `<div class="gr-chips" style="margin:0 0 10px">${x.map((s, k) => `<span class="gr-pill st">${esc(s)}${trTag(k)}</span>`).join("")}</div>`;
    case "tips": return `<ul>${x.map((i) => `<li>${grEm(i)}</li>`).join("")}</ul>`;
    case "table": return `<div class="gr-tw"><table class="gr-tb"><thead><tr>${grF(b, "head").map((h) => `<th>${grEm(h)}</th>`).join("")}</tr></thead><tbody>${x.map((r) => `<tr>${r.map((c) => `<td>${grEm(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    case "mistakes": return x.map((m) => `<div class="gr-mis"><p class="gr-w"><span aria-hidden="true">\u2717</span><span class="gr-sr">${grS("Wrong", "Ошибка")}: </span> ${esc(m[0])}</p><p class="gr-r"><span aria-hidden="true">\u2713</span><span class="gr-sr">${grS("Correct", "Правильно")}: </span> ${esc(m[1])}</p><p class="muted">${grEm(grRu() && m[3] ? m[3] : m[2])}</p></div>`).join("");
    default: return "";
  }
}

// ----- Lesson page: Learn, Practice, Test -----
async function grLesson(tid, lid, stage) {
  grCur = tid;
  rs("gLib");
  const tok = GEN;
  let d = GRT[tid];
  if (!d) { grLoading(grS("Grammar", "Грамматика")); try { d = await grTopicData(tid); } catch (e) { if (tok === GEN) grFail(grS("Grammar", "Грамматика"), () => swap(() => grLesson(tid, lid, stage))); return; } }
  if (tok !== GEN) return;
  const i = d.lessons.findIndex((x) => x.id === lid), l = d.lessons[i];
  if (!l || !grReady(l)) { swap(() => grTopic(tid)); return; }
  scrollTo(0, 0);
  const blk = (d.blocks || []).find((b) => (b.lessons || []).includes(lid));
  const nxt = d.lessons.slice(i + 1).find(grReady);
  grSet(lid, (r) => { if (!r.o) r.o = Date.now(); });
  lastNote(["gr", lid, l.title || "", tid]); // for "Continue where you left off" on Today
  const r = grRec(lid) || {}, ps = l.practice || [], tst = l.test || { items: [] }, pass = tst.pass || 70;
  const go2 = (s) => swap(() => grLesson(tid, lid, s));
  const steps = [["learn", grS("1. Learn", "1. Теория")], ["practice", grS("2. Practice", "2. Практика")], ["test", grS("3. Test", "3. Тест")]];
  const qInfo = (k) => grS(`${k} questions. Pass mark: ${pass}%.`, `Вопросов: ${k}. Проходной балл: ${pass}%.`);
  let body = "";
  if (stage === "practice") {
    body = `<p class="muted">${grS("Practice what you have just learned. Your answers are checked straight away.", "Потренируйте то, что вы только что изучили. Ответы проверяются сразу.")}</p>${ps.length ? ps.map((p, k) => { const dn = (r.pr || []).includes(p.id); return `<button class="gr-row" data-p="${k}"><span class="gr-rh"><b>${esc(grF(p, "title"))}</b>${dn ? grCheck : ""}</span><span class="gr-rd">${p.intro ? esc(grF(p, "intro")) + " \u00B7 " : ""}${grPl((p.items || []).length, "exercise", "exercises", "упражнение", "упражнения", "упражнений")}</span><span class="gr-st ${dn ? "ok" : ""}">${dn ? grS("Done", "Выполнено") : grS("Not done yet", "Ещё не выполнено")}</span></button>`; }).join("") : `<div class="card">${grS("Practice exercises are coming soon.", "Упражнения скоро появятся.")}</div>`}<div class="row"><button class="btn alt" id="bk">${grS("Back", "Назад")}</button><button class="btn" id="nx">${grS("Go to the test", "Перейти к тесту")} \u203A</button></div>`;
  } else if (stage === "test") {
    const has = (tst.items || []).length > 0;
    body = `<div class="card"><b>${grS("Mini-test", "Мини-тест")}</b><p class="muted" style="margin:6px 0 0">${has ? qInfo(tst.items.length) : grS("The test is coming soon.", "Тест скоро появится.")}</p>${r.sc != null ? `<p style="margin:8px 0 0">${grS("Last score", "Последний результат")}: <b>${Math.round(r.sc)}%</b> \u00B7 <span class="${r.ok ? "ok" : "warn"}">${r.ok ? grS("Passed", "Сдан") : grS("Not passed yet", "Пока не сдан")}</span></p>` : ""}</div><div class="row"><button class="btn alt" id="bk">${grS("Back", "Назад")}</button>${has ? `<button class="btn" id="st">${r.sc != null ? grS("Retake the test", "Пройти тест ещё раз") : grS("Start the test", "Начать тест")}</button>` : ""}</div>${r.ok && nxt ? `<div class="row"><span></span><button class="btn" id="nl">${grS("Next mini-topic", "Следующая мини-тема")} ›</button></div>` : ""}`;
  } else {
    stage = "learn";
    body = `${(l.sections || []).map((s) => `<section class="gr-sec">${s.h ? `<h2>${esc(grF(s, "h"))}</h2>` : ""}${(s.b || []).map(grBlock).join("")}</section>`).join("") || `<div class="card">${grS("This lesson is coming soon.", "Этот урок скоро появится.")}</div>`}<div class="row"><button class="btn alt" id="bk">${grS("Back", "Назад")}</button><button class="btn" id="nx">${grS("Go to practice", "Перейти к практике")} \u203A</button></div>`;
  }
  app.innerHTML = `<h1 style="margin-bottom:6px">${esc(grF(l, "title"))}</h1><div class="gr-meta">${grChip(l.level)}<span>${grS(`Mini-topic ${i + 1} of ${d.lessons.length}`, `Мини-тема ${i + 1} из ${d.lessons.length}`)}${blk && blk.title ? ` · ${esc(grF(blk, "title"))}` : ""}</span></div>
<div class="gr-steps" role="group" aria-label="${grS("Lesson steps", "Шаги урока")}">${steps.map((s) => `<button class="gr-step${s[0] === stage ? " on" : ""}" data-s="${s[0]}"${s[0] === stage ? ' aria-current="step"' : ""}>${s[1]}</button>`).join("")}</div>${body}`;
  app.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => { if (b.dataset.s !== stage) go2(b.dataset.s); });
  const bk = document.getElementById("bk"); if (bk) bk.onclick = goBack;
  const nx = document.getElementById("nx"); if (nx) nx.onclick = () => go2(stage === "learn" ? "practice" : "test");
  const nl = document.getElementById("nl"); if (nl) nl.onclick = () => swap(() => grLesson(tid, nxt.id, "learn"));
  app.querySelectorAll("[data-p]").forEach((b) => b.onclick = () => {
    const p = ps[+b.dataset.p];
    go(() => grRunPage({ kind: "practice", title: grF(p, "title"), intro: grF(p, "intro"), items: p.items, onCheck: () => grSet(lid, (x) => { if (!x.pr.includes(p.id)) x.pr.push(p.id); }) }));
  });
  const st = document.getElementById("st");
  if (st) st.onclick = () => go(() => grRunPage({ kind: "test", title: grF(l, "title") + grS(": test", ": тест"), intro: qInfo(tst.items.length), items: tst.items, pass, onCheck: (ok, tot, pc, passed) => grSet(lid, (x) => { x.sc = Math.round(pc * 10) / 10; if (passed) x.ok = 1; }) }));
}

// ----- Midterms and final exam -----
async function grAssess(tid, aid) {
  rs("gLib");
  const tok = GEN;
  let d = GRT[tid];
  if (!d) { grLoading(grS("Grammar", "Грамматика")); try { d = await grTopicData(tid); } catch (e) { if (tok === GEN) grFail(grS("Grammar", "Грамматика"), () => swap(() => grAssess(tid, aid))); return; } }
  if (tok !== GEN) return;
  const a = (d.assessments || []).find((x) => x.id === aid);
  if (!a || !grAsHas(a)) { swap(() => grTopic(tid)); return; }
  scrollTo(0, 0);
  const lk = grLockBy(d, a);
  if (lk) {
    app.innerHTML = `<h1>${esc(grF(a, "title"))}</h1><div class="gr-warnbox"><b>${grS("Locked.", "Закрыто.")}</b> ${grS(`This final opens after you pass ${esc(grF(lk, "title"))}.`, `Итоговый тест откроется, когда вы сдадите: ${esc(grF(lk, "title"))}.`)}</div><div class="row"><button class="btn alt" id="bk">${grS("Back", "Назад")}</button><button class="btn" id="lk">${grS("Go to the midterm", "К промежуточному тесту")} \u203A</button></div>`;
    document.getElementById("bk").onclick = goBack;
    document.getElementById("lk").onclick = () => swap(() => grAssess(tid, lk.id));
    return;
  }
  const final = a.kind === "final", pass = a.pass || (final ? 80 : 70);
  const need = a.after === "all" || (final && !a.after) ? d.lessons.map((x) => x.id) : (a.after || []);
  const lack = need.filter((id) => { const l = d.lessons.find((x) => x.id === id); return !l || !grDone(l); });
  const r = grRec(aid), s = grAsStatus(a);
  const qInfo = grS(`${a.items.length} questions. Pass mark: ${pass}%.`, `Вопросов: ${a.items.length}. Проходной балл: ${pass}%.`);
  app.innerHTML = `<h1>${esc(grF(a, "title"))}</h1><p class="muted">${esc(grF(a, "desc") || "")}</p>
${lack.length ? `<div class="gr-warnbox"><b>${grS("Heads up.", "Обратите внимание.")}</b> ${esc(grF(a, "note") || grS("This assessment is recommended after the related mini-topics.", "Эту работу лучше проходить после соответствующих мини-тем."))} ${grS("You haven't completed all of them yet. You can still start, but some questions may be difficult.", "Вы прошли ещё не все из них. Начать можно, но некоторые вопросы могут показаться трудными.")}</div>` : ""}
<div class="card"><b>${grPl(a.items.length, "question", "questions", "вопрос", "вопроса", "вопросов")}</b><p class="muted" style="margin:6px 0 0">${grS("Pass mark", "Проходной балл")}: ${pass}%.${a.minutes ? grS(` Suggested time: about ${a.minutes} minutes (the clock is only a guide; you can take longer).`, ` Рекомендуемое время: около ${a.minutes} минут (таймер только для ориентира, можно дольше).`) : ""}</p>${r && r.sc != null ? `<p style="margin:8px 0 0">${esc(s.t)}</p>` : ""}</div>
<div class="row"><button class="btn alt" id="bk">${grS("Back", "Назад")}</button><button class="btn" id="st">${r && r.sc != null ? grS("Retake", "Пройти ещё раз") : grS("Start", "Начать")}</button></div>`;
  document.getElementById("bk").onclick = goBack;
  document.getElementById("st").onclick = () => swap(() => grRunPage({ kind: final ? "final" : "midterm", title: grF(a, "title"), intro: qInfo, items: a.items, pass, minutes: a.minutes, onCheck: (ok, tot, pc, passed) => grSet(aid, (x) => { x.sc = Math.round(pc * 10) / 10; if (passed) x.ok = 1; }) }));
}

// ----- Practise tiles: Random practice, Check my sentence, Grammar exam -----
const grScored = (it) => it && it.t !== "write"; // write items have no right answer, so they are left out of mixed tests
// Random practice: 10 mixed questions from the practice sets and mini-tests of lessons the student has opened.
async function grRandom(tid) {
  rs("gLib");
  const tok = GEN;
  let d = GRT[tid];
  if (!d) { grLoading(grS("Random practice", "Случайная практика")); try { d = await grTopicData(tid); } catch (e) { if (tok === GEN) grFail(grS("Random practice", "Случайная практика"), () => swap(() => grRandom(tid))); return; } }
  if (tok !== GEN) return;
  const open = d.lessons.filter((l) => grReady(l) && grRec(l.id) && grRec(l.id).o);
  const pool = open.flatMap((l) => [...(l.practice || []).flatMap((p) => p.items || []), ...((l.test && l.test.items) || [])]).filter(grScored);
  if (!pool.length) {
    const first = d.lessons.find(grReady);
    app.innerHTML = `<h1>${grS("Random practice", "Случайная практика")}</h1><div class="card">${grS("Open a grammar lesson first. Random practice mixes questions from the lessons you have opened.", "Сначала откройте урок. Случайная практика смешивает вопросы из уроков, которые вы уже открывали.")}</div><div class="row"><button class="btn alt" id="bk">${grS("Back", "Назад")}</button>${first ? `<button class="btn" id="fl">${grS("Start the first lesson", "Начать первый урок")}</button>` : ""}</div>`;
    document.getElementById("bk").onclick = goBack;
    const fl = document.getElementById("fl"); if (fl) fl.onclick = () => swap(() => grLesson(tid, first.id, "learn"));
    return;
  }
  const items = grShuffle(pool).slice(0, 10);
  grRunPage({ kind: "practice", title: grS("Random practice", "Случайная практика"), intro: grS(`${items.length} mixed questions from ${open.length} ${open.length == 1 ? "lesson" : "lessons"} you have opened. Press "Try again" for a new mix.`, `Вопросов: ${items.length}, из открытых уроков (${open.length}). Нажмите «Попробовать ещё раз», чтобы получить новый набор.`), items, again: () => swap(() => grRandom(tid)) });
}
// Check my sentence: the student writes their own sentences and the AI checks the grammar (Worker task "grammar", kind "write").
function grCheckPage() {
  rs("gLib");
  app.innerHTML = `<h1>${grS("Check my sentence", "Проверить предложение")}</h1><p class="muted">${grS("Write one or more English sentences. The AI points out grammar mistakes and shows a corrected version. Each check uses 1 of today's AI requests.", "Напишите одно или несколько предложений на английском. ИИ укажет на грамматические ошибки и покажет исправленный вариант. Каждая проверка расходует 1 запрос ИИ на сегодня.")}</p>
<textarea class="gr-ta" id="gkt" rows="5" maxlength="1200" placeholder="${grS("For example: She don't like coffee, but she is drinking tea every day.", "Например: She don't like coffee, but she is drinking tea every day.")}" autocapitalize="sentences" spellcheck="false" aria-label="${grS("Your sentences", "Ваши предложения")}"></textarea>
<div class="row"><button class="btn alt" id="bk">${grS("Back", "Назад")}</button><button class="btn" id="gkc">${grS("Check with AI", "Проверить с ИИ")}</button></div><div class="card gr-air" id="gkr" hidden></div>`;
  document.getElementById("bk").onclick = goBack;
  const b = document.getElementById("gkc"), out = document.getElementById("gkr");
  b.onclick = () => {
    const txt = document.getElementById("gkt").value.trim();
    if (txt.split(/\s+/).length < 3) { out.hidden = false; out.textContent = grS("Write a little more first (at least one full sentence).", "Сначала напишите чуть больше (хотя бы одно полное предложение)."); return; }
    b.disabled = true;
    grAskAI({ q: "The student wrote their own English sentences and wants a grammar check. Check all the grammar, not only one topic.", model: "" }, txt, out, "write").then(() => { b.disabled = false; b.textContent = grS("Check again", "Проверить ещё раз"); });
  };
}
// Grammar exam: 20 mixed questions from the whole topic (mini-tests, midterms and the final), 15 minutes as a guide, 70% to pass.
// The result is saved like a midterm, under "<topic id>-exam".
const GREX = { n: 20, minutes: 15, pass: 70 };
function grExamSub(tid) { const r = grRec(tid + "-exam"); return r && r.sc != null ? grS("Last score ", "Последний результат ") + Math.round(r.sc) + "%" : grS(`${GREX.n} mixed questions · ${GREX.minutes} min`, `${GREX.n} вопросов · ${GREX.minutes} мин`); }
async function grExam(tid) {
  rs("gLib");
  const tok = GEN;
  let d = GRT[tid];
  if (!d) { grLoading(grS("Grammar exam", "Экзамен")); try { d = await grTopicData(tid); } catch (e) { if (tok === GEN) grFail(grS("Grammar exam", "Экзамен"), () => swap(() => grExam(tid))); return; } }
  if (tok !== GEN) return;
  const pool = [...d.lessons.flatMap((l) => (l.test && l.test.items) || []), ...(d.assessments || []).flatMap((a) => a.items || [])].filter(grScored);
  const eid = tid + "-exam", r = grRec(eid);
  const qInfo = grS(`${GREX.n} questions. Pass mark: ${GREX.pass}%.`, `Вопросов: ${GREX.n}. Проходной балл: ${GREX.pass}%.`);
  app.innerHTML = `<h1>${grS("Grammar exam", "Экзамен")}: ${esc(grF(d, "title"))}</h1><p class="muted">${grS("A mixed test across the whole topic, with new questions every time. Best taken after you finish the course.", "Смешанный тест по всей теме, каждый раз с новыми вопросами. Лучше проходить после всего курса.")}</p>
<div class="card"><b>${grPl(GREX.n, "question", "questions", "вопрос", "вопроса", "вопросов")}</b><p class="muted" style="margin:6px 0 0">${grS("Pass mark", "Проходной балл")}: ${GREX.pass}%.${grS(` Suggested time: about ${GREX.minutes} minutes (the clock is only a guide; you can take longer).`, ` Рекомендуемое время: около ${GREX.minutes} минут (таймер только для ориентира, можно дольше).`)}</p>${r && r.sc != null ? `<p style="margin:8px 0 0">${grS("Last score", "Последний результат")}: <b>${Math.round(r.sc)}%</b> · <span class="${r.ok ? "ok" : "warn"}">${r.ok ? grS("Passed", "Сдан") : grS("Not passed yet", "Пока не сдан")}</span></p>` : ""}</div>
<div class="row"><button class="btn alt" id="bk">${grS("Back", "Назад")}</button>${pool.length ? `<button class="btn" id="st">${r && r.sc != null ? grS("Retake", "Пройти ещё раз") : grS("Start", "Начать")}</button>` : ""}</div>`;
  document.getElementById("bk").onclick = goBack;
  const st = document.getElementById("st");
  if (st) st.onclick = () => swap(() => grRunPage({ kind: "exam", title: grS("Grammar exam", "Экзамен") + ": " + grF(d, "title"), intro: qInfo, items: grShuffle(pool).slice(0, GREX.n), pass: GREX.pass, minutes: GREX.minutes, again: () => swap(() => grExam(tid)), onCheck: (ok, tot, pc, passed) => grSet(eid, (x) => { x.sc = Math.round(pc * 10) / 10; if (passed) x.ok = 1; }) }));
}
