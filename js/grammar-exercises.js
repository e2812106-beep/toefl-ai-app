// ===== GRAMMAR SECTION, part 3 of 3: exercises (js/grammar-exercises.js) =====
// How each exercise type is drawn and checked (grItem, grAskAI) and the screen that runs a practice set, mini-test,
// midterm or final (grRunPage). Split out of js/grammar.js on 2026-12-12. Uses js/grammar.js (part 1).

// ----- Exercises: choice, typed, gaps, order, write -----
// choice: {q, options, answer (0-3)} · typed: {q with one ___ or none, answers: [accepted answers], ai: true to offer an AI check}
// gaps: {q with several ___ (and \n for new lines), a: [one entry per gap: an answer or a list of accepted answers], dlg: true for a dialogue}
// order: {answer: the sentence, extra: [extra words]} · write: {q, model: model answer, pic: [[emoji, label], ...]}
// Every item may have explain / explain_ru. Each gap counts as one point; write items are not scored.
function grTokens(it) {
  const words = String(it.answer).trim().split(/\s+/), base = words.concat(it.extra || []);
  let t = grShuffle(base), k = 0;
  while (words.length > 1 && !(it.extra || []).length && t.join(" ") === words.join(" ") && k++ < 8) t = grShuffle(base);
  return t;
}
const grAcc = (x) => (Array.isArray(x) ? x : [x]).map(String);
const grBox = (i, g, acc, label) => `<input class="gr-in" data-in="${i}" data-g="${g}" size="${Math.min(Math.max(...acc.map((x) => x.length)) + 2, 24)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${label}">`;
function grItem(it, i) {
  const q = it.q || "";
  const ansLbl = grS("Your answer for question", "Ваш ответ на вопрос") + " " + (i + 1);
  const pic = Array.isArray(it.pic) ? `<div class="gr-pic">${it.pic.map((x) => `<span><i aria-hidden="true">${esc(x[0])}</i>${esc(x[1])}</span>`).join("")}</div>` : "";
  if (it.t === "choice") return `<div class="gr-it" data-i="${i}"><div class="q">${grLines(`${i + 1}. ` + grEm(q))}</div>${it.options.map((o, k) => `<button class="opt" data-i="${i}" data-k="${k}"><b>${"ABCD"[k]}.</b> ${grEm(o)}</button>`).join("")}<div class="gr-fb" hidden></div></div>`;
  if (it.t === "typed") {
    const inline = q.includes("___"), acc = grAcc(it.answers || it.answer);
    const inp = inline ? grBox(i, 0, acc, ansLbl) : `<input class="gr-in gr-full" data-in="${i}" data-g="0" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${ansLbl}">`;
    return `<div class="gr-it" data-i="${i}"><div class="q">${grLines(`${i + 1}. ` + (inline ? grEm(q).replace("___", inp) : grEm(q)))}</div>${inline ? "" : inp}<div class="gr-fb" hidden></div></div>`;
  }
  if (it.t === "gaps") {
    const parts = grEm(q).split("___");
    let html = parts[0];
    for (let g = 1; g < parts.length; g++) html += grBox(i, g - 1, grAcc((it.a || [])[g - 1] || ""), ansLbl + ", " + grS("gap", "пропуск") + " " + g) + parts[g];
    if (it.dlg && !q.split("\n")[0].includes("___")) { const k = q.indexOf("\n"); return `<div class="gr-it" data-i="${i}"><div class="q">${i + 1}. ${grEm(q.slice(0, k))}</div><div class="gr-dlg">${grLines(html.slice(html.indexOf("\n") + 1))}</div><div class="gr-fb" hidden></div></div>`; }
    if (it.dlg) return `<div class="gr-it" data-i="${i}"><div class="q">${i + 1}. ${grS("Complete the dialogue.", "Дополните диалог.")}</div><div class="gr-dlg">${grLines(html)}</div><div class="gr-fb" hidden></div></div>`; // no instruction line: the first line already has a gap
    return `<div class="gr-it" data-i="${i}"><div class="q">${grLines(`${i + 1}. ` + html)}</div><div class="gr-fb" hidden></div></div>`;
  }
  if (it.t === "order") return `<div class="gr-it" data-i="${i}"><div class="q">${i + 1}. ${grEm(q || grS("Put the words in the correct order.", "Расставьте слова в правильном порядке."))}</div><div class="gr-ord" data-i="${i}"><div class="gr-built" aria-label="${grS("Your sentence", "Ваше предложение")}"></div><div class="gr-bank"></div></div><div class="gr-fb" hidden></div></div>`;
  if (it.t === "write") return `<div class="gr-it" data-i="${i}"><div class="q">${grLines(`${i + 1}. ` + grEm(q))}</div>${pic}<textarea class="gr-ta" data-ta="${i}" aria-label="${ansLbl}"></textarea><button class="gr-aib" data-ai="${i}">${grS("Check with AI", "Проверить с ИИ")}</button><div class="gr-air" data-air="${i}" hidden></div><div class="gr-fb" hidden></div></div>`;
  return "";
}
// AI feedback (the Worker's "grammar" task). kind "write": comments on a free answer. kind "check": is this answer also correct?
async function grAskAI(it, answer, out, kind) {
  out.hidden = false;
  out.innerHTML = `<span class="muted">${grS("Asking the AI", "Спрашиваем ИИ")}…</span>`;
  const plain = (x) => String(x || "").replace(/\*/g, "");
  try {
    const r = await callAI({ task: "grammar", kind, question: plain(it.q).slice(0, 1500), answer: String(answer).slice(0, 1500), model: plain(it.model != null ? it.model : grAcc(it.answers || it.answer)[0]).slice(0, 1500), options: it.t === "choice" ? it.options.map(plain) : undefined, lang: grRu() ? "ru" : "en" });
    if (!out.isConnected) return;
    if (!r || !r.feedback) throw new Error("empty");
    const head = kind === "why" ? `<b>${grS("AI explanation", "Объяснение ИИ")}</b><br>` : kind === "check" ? `<b>${r.ok ? grS("AI: your answer is also correct ✓", "ИИ: ваш ответ тоже верный ✓") : grS("AI: this answer isn't quite right.", "ИИ: этот ответ не совсем верный.")}</b><br>` : `<b>${grS("AI feedback", "Отзыв ИИ")}</b><br>`;
    out.innerHTML = head + esc(r.feedback) + (r.corrected && grN(r.corrected) !== grN(answer) ? `<br><b>${grS("Corrected version", "Исправленный вариант")}:</b> ${esc(r.corrected)}` : "");
  } catch (e) {
    if (!out.isConnected) return;
    out.innerHTML = e && e.message === "limit" ? grS("Today's AI allowance is used up. Compare your answer with the model answer instead.", "Лимит ИИ на сегодня исчерпан. Сравните свой ответ с примером ответа.") : it.model === "" ? grS("The AI check isn't available right now. Try again later.", "Проверка ИИ сейчас недоступна. Попробуйте позже.") : grS("The AI check isn't available right now. Compare your answer with the model answer, or try again later.", "Проверка ИИ сейчас недоступна. Сравните свой ответ с примером ответа или попробуйте позже.");
  }
}
function grRunPage(cfg) {
  rs("gLib");
  const items = cfg.items, test = cfg.kind !== "practice";
  const ans = items.map(() => null), toks = items.map((it) => it.t === "order" ? grTokens(it) : null);
  let done = false;
  guard = test ? "test" : false;
  const timer = cfg.minutes ? `<div class="bar gr-tmr"><span>${grS("Suggested time", "Рекомендуемое время")}</span><span class="timer" id="grtm">${cfg.minutes}:00</span></div>` : "";
  app.innerHTML = `<h1>${esc(cfg.title)}</h1>${cfg.intro ? `<p class="muted">${esc(cfg.intro)}</p>` : ""}${timer}${items.map((it, i) => grItem(it, i)).join("")}<div class="card" id="grs" hidden></div><div class="row"><button class="btn" id="grck">${grS("Check answers", "Проверить ответы")}</button></div><div class="row"><button class="btn alt" id="grbk">${grS("Back", "Назад")}</button></div>`;
  if (cfg.minutes) { // a guide only: when the time is up the student can still finish
    const end = Date.now() + cfg.minutes * 60000;
    const iv = setInterval(() => {
      const el = document.getElementById("grtm");
      if (!el || done) { clearInterval(iv); return; }
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      el.textContent = left ? Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0") : grS("Time's up · you can still finish", "Время вышло · можно закончить");
      if (!left) clearInterval(iv);
    }, 1000);
  }
  const orderDraw = (i) => {
    const box = app.querySelector(`.gr-ord[data-i="${i}"]`), s = ans[i] || [];
    box.querySelector(".gr-built").innerHTML = s.map((j) => `<button class="gr-tok" data-j="${j}">${esc(toks[i][j])}</button>`).join("");
    box.querySelector(".gr-bank").innerHTML = toks[i].map((w, j) => `<button class="gr-tok${s.includes(j) ? " used" : ""}" data-j="${j}"${s.includes(j) ? ' tabindex="-1" aria-hidden="true"' : ""}>${esc(w)}</button>`).join("");
  };
  items.forEach((it, i) => {
    if (it.t !== "order") return;
    ans[i] = []; orderDraw(i);
    app.querySelector(`.gr-ord[data-i="${i}"]`).onclick = (e) => {
      const b = e.target.closest(".gr-tok"); if (!b || done) return;
      const j = +b.dataset.j;
      if (b.closest(".gr-built")) ans[i] = ans[i].filter((x) => x !== j);
      else if (!ans[i].includes(j)) ans[i].push(j);
      orderDraw(i);
    };
  });
  app.querySelectorAll(".opt[data-k]").forEach((b) => b.onclick = () => {
    if (done) return;
    const i = +b.dataset.i; ans[i] = +b.dataset.k;
    app.querySelectorAll(`.opt[data-i="${i}"]`).forEach((x) => x.classList.toggle("sel", x === b));
  });
  app.querySelectorAll(".gr-aib[data-ai]").forEach((b) => b.onclick = () => {
    const i = +b.dataset.ai, txt = app.querySelector(`.gr-ta[data-ta="${i}"]`).value.trim(), out = app.querySelector(`.gr-air[data-air="${i}"]`);
    if (txt.split(/\s+/).length < 3) { out.hidden = false; out.textContent = grS("Write a little more first (at least one full sentence).", "Сначала напишите чуть больше (хотя бы одно полное предложение)."); return; }
    b.disabled = true; grAskAI(items[i], txt, out, "write").then(() => { b.disabled = false; b.textContent = grS("Check again with AI", "Проверить ещё раз с ИИ"); });
  });
  document.getElementById("grbk").onclick = goBack;
  document.getElementById("grck").onclick = (ev) => {
    if (done) return;
    done = true; ev.target.disabled = true;
    let ok = 0, tot = 0;
    items.forEach((it, i) => {
      const el = app.querySelector(`.gr-it[data-i="${i}"]`), fb = el.querySelector(".gr-fb");
      let good = null, correct = "", mine = "", pts = 1, got = 0;
      if (it.t === "choice") {
        good = ans[i] === it.answer; correct = "ABCD"[it.answer] + ". " + it.options[it.answer];
        el.querySelectorAll(".opt").forEach((x) => { const k = +x.dataset.k; x.classList.add("locked"); x.classList.remove("sel"); if (k === it.answer) x.classList.add("good"); else if (k === ans[i]) x.classList.add("bad"); });
      } else if (it.t === "typed") {
        const inp = el.querySelector(".gr-in"), acc = grAcc(it.answers || it.answer);
        mine = inp.value.trim(); good = grSame(mine, acc); correct = acc[0];
        inp.disabled = true; inp.classList.add(good ? "ok" : "bad");
      } else if (it.t === "gaps") {
        const wrong = [];
        el.querySelectorAll(".gr-in").forEach((inp) => {
          const g = +inp.dataset.g, acc = grAcc((it.a || [])[g] || ""), y = grSame(inp.value.trim(), acc);
          inp.disabled = true; inp.classList.add(y ? "ok" : "bad");
          if (y) got++; else wrong.push(`${g + 1}) <b>${esc(acc[0])}</b>`);
        });
        pts = (it.a || []).length; good = got === pts; correct = wrong.join(" · ");
      } else if (it.t === "order") {
        const built = (ans[i] || []).map((j) => toks[i][j]).join(" "), acc = grAcc(it.answers || it.answer);
        good = grSame(built, acc); correct = acc[0]; mine = built;
        el.querySelectorAll(".gr-tok").forEach((x) => { x.disabled = true; });
      } else if (it.t === "write") {
        el.querySelector(".gr-ta").disabled = true;
      }
      fb.hidden = false;
      const ex = grF(it, "explain"); // the explanation in the chosen language
      if (good === null) {
        fb.className = "gr-fb nt";
        fb.innerHTML = `<b>${grS("Model answer", "Пример ответа")}</b><br>${grLines(grEm(it.model || ""))}${ex ? `<br>${grEm(ex)}` : ""}`;
        return;
      }
      if (it.t === "gaps") { tot += pts; ok += got; } else { tot++; if (good) ok++; }
      fb.className = "gr-fb" + (good ? " ok" : "");
      if (it.t === "gaps") fb.innerHTML = `<b>${good ? grS("Correct.", "Верно.") : grS(`${got} of ${pts} correct.`, `Верно ${got} из ${pts}.`)}</b>${good ? "" : ` ${grS("Correct answers", "Правильные ответы")}: ${correct}.`}${ex ? ` ${grEm(ex)}` : ""}`;
      else fb.innerHTML = `<b>${good ? grS("Correct.", "Верно.") : grS("Not quite.", "Неверно.")}</b>${good ? "" : ` ${grS("Correct answer", "Правильный ответ")}: <b>${esc(correct)}</b>${/[.!?]$/.test(correct) ? "" : "."}${it.t === "choice" ? "" : ` ${grS("Your answer", "Ваш ответ")}: ${esc(mine || grS("(empty)", "(пусто)"))}${/[.!?]$/.test(mine) ? "" : "."}`}${it.t === "choice" && ans[i] == null ? grS(" You didn't choose an answer.", " Вы не выбрали ответ.") : ""}`}${ex ? ` ${grEm(ex)}` : ""}`;
      if (!good) { // optional AI help: is my (different) translation also right? / why is my answer wrong?
        const chk = it.ai && mine.split(/\s+/).length >= 2;
        const my = it.t === "choice" ? (ans[i] == null ? "" : it.options[ans[i]]) : it.t === "gaps" ? [...el.querySelectorAll(".gr-in")].map((x) => x.value.trim() || "(empty)").join(" / ") : mine;
        const right = it.t === "choice" ? it.options[it.answer] : it.t === "gaps" ? (it.a || []).map((x) => grAcc(x)[0]).join(" / ") : correct;
        if (chk || my) {
          fb.insertAdjacentHTML("beforeend", `<br><button class="gr-aib">${chk ? grS("I think my answer is also right: check with AI", "Думаю, мой ответ тоже верный: проверить с ИИ") : grS("Why is my answer wrong? Ask AI", "Почему мой ответ неверный? Спросить ИИ")}</button><div class="gr-air" hidden></div>`);
          const b = fb.querySelector(".gr-aib");
          b.onclick = () => { b.disabled = true; grAskAI({ ...it, model: right, answers: [right] }, my, fb.querySelector(".gr-air"), chk ? "check" : "why"); };
        }
      }
    });
    const pc = tot ? 100 * ok / tot : 0, passed = test && tot > 0 && pc >= cfg.pass - 1e-9;
    if (cfg.onCheck) cfg.onCheck(ok, tot, pc, passed);
    // Daily streak: a mini-test, midterm, final or exam = "a grammar lesson"; Random practice = "one more task". The practice sets inside a lesson are part of that lesson.
    if (cfg.kind !== "practice") skMark("g"); else if (cfg.again) skMark("x");
    guard = false;
    const sc = document.getElementById("grs"); sc.hidden = false;
    const again = `<div class="row" style="margin:12px 0 0"><button class="btn alt" id="gra">${test ? grS("Retake", "Пройти ещё раз") : grS("Try again", "Попробовать ещё раз")}</button></div>`;
    sc.innerHTML = test
      ? `<div class="big">${ok} / ${tot}</div><p class="muted" style="margin:6px 0 0">${Math.round(pc)}% · ${grS("pass mark", "проходной балл")} ${cfg.pass}%</p><p class="${passed ? "ok" : "warn"}" style="margin:8px 0 0"><b>${passed ? grS("Passed ✓", "Сдано ✓") : grS("Not passed yet", "Пока не сдано")}</b>${passed ? "" : grS(" Read the feedback below, then try again.", " Прочитайте пояснения ниже и попробуйте ещё раз.")}</p>${again}`
      : `<b>${grS("Score", "Результат")}: ${ok} / ${tot}</b>${again}`;
    document.getElementById("gra").onclick = cfg.again || (() => swap(() => grRunPage(cfg)));
    if (typeof shell == "function") shell();
    if (sc.scrollIntoView) sc.scrollIntoView({ block: "center" });
  };
}
