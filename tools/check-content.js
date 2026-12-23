#!/usr/bin/env node
// Content checker (2026-12-12). Reads every content file of the app and lists problems BEFORE a student finds them:
// a test with an empty part, a missing audio file, a missing transcript, a question that points to no task, a wrong
// answer letter, a typo in a field name, a Build a Sentence item whose words don't fit its answer, and more.
//
// How to run it (in the project folder):   node tools/check-content.js
// It prints "ERROR" lines (things that break a test or hide it) and "WARN" lines (things to look at), and ends with a
// summary. It exits with code 1 if there is any ERROR, so GitHub can show a red cross on a pull request.
// It only reads files; it never changes anything. No packages are needed, only Node.js.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), errors = [], warns = [];
const err = (f, m) => errors.push(`ERROR  ${f}: ${m}`), warn = (f, m) => warns.push(`WARN   ${f}: ${m}`);
function readJSON(f) {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) { err(f, "file is missing"); return null; }
  try { return JSON.parse(fs.readFileSync(p, "utf8")); }
  catch (e) { err(f, "is not valid JSON (" + e.message + "). Check for a missing comma or quote."); return null; }
}
const has = (x) => x != null && String(x).trim() !== "";
// Fields that are allowed in each kind of entry; anything else is probably a typo.
function fields(f, where, obj, allowed) {
  for (const k of Object.keys(obj || {})) if (!allowed.includes(k)) warn(f, `${where}: unknown field "${k}" (a typo? allowed: ${allowed.join(", ")})`);
}
// The app's own helpers, so the checks split sentences and find words exactly like the app does.
const ctx = {}; vm.createContext(ctx);
const src = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
vm.runInContext(src("js/practice.js") + "\n;this.prGap=prGap;", ctx);
const sentencesOf = (t) => String(t).replace(/\{[A-D]\}/g, "").split("\n\n").map((p) => p.match(/[^.!?]+[.!?]+\s*/g) || [p]);
const bsTok = (s) => String(s).toLowerCase().replace(/’/g, "'").split(/[^a-z0-9']+/).filter(Boolean);

// ===== READING and LISTENING (same shape: tasks + questions, two modules) =====
function checkTests(f, kind, data) {
  const j = data || readJSON(f); if (!j) return;
  const tasks = Array.isArray(j.tasks) ? j.tasks : [], qs = Array.isArray(j.questions) ? j.questions : [];
  if (!tasks.length) err(f, "has no tasks");
  const TF = kind === "reading" ? ["task_id", "test_id", "module", "level", "type", "title", "text"] : ["task_id", "test_id", "module", "level", "type", "title", "audio", "transcript"];
  const QF = ["task_id", "question", "option_a", "option_b", "option_c", "option_d", "correct", "type"];
  const types = kind === "reading" ? ["ctw", "daily", "academic"] : ["response", "conversation", "announcement", "talk"];
  const ids = new Map(), tests = new Map();
  tasks.forEach((t, i) => {
    const w = `task ${i + 1}${t.task_id ? " (" + t.task_id + ")" : ""}`;
    fields(f, w, t, TF);
    if (!has(t.task_id)) err(f, w + ": no task_id");
    else if (ids.has(t.task_id)) err(f, w + ": task_id is used twice"); else ids.set(String(t.task_id), t);
    const ty = String(t.type || "").toLowerCase();
    if (!types.includes(ty)) err(f, `${w}: type "${t.type}" should be one of ${types.join(", ")}`);
    if (!["1", "2"].includes(String(t.module))) err(f, `${w}: module should be 1 or 2`);
    const lv = String(t.level || "all").toLowerCase();
    if (!["all", "easy", "hard"].includes(lv)) err(f, `${w}: level "${t.level}" should be all, easy or hard`);
    if (!has(t.test_id)) warn(f, w + ": no test_id (it won't belong to any test)");
    if (kind === "reading") {
      if (!has(t.text)) err(f, w + ": no text");
      if (ty === "ctw" && !/\w+\[\w+\]/.test(t.text || "")) err(f, w + ": a ctw text needs hidden letters in brackets, like inves[tigate]");
      if (ty === "ctw") { const n = (String(t.text).match(/\w+\[\w+\]/g) || []).length; if (n !== 10) warn(f, `${w}: Complete the Words has ${n} gaps (the exam has 10)`); }
    } else {
      if (!has(t.audio)) err(f, w + ": no audio");
      else if (!/^https?:\/\//i.test(t.audio) && !fs.existsSync(path.join(ROOT, "audio", t.audio))) err(f, `${w}: audio file audio/${t.audio} is missing`);
      if (!has(t.transcript)) warn(f, w + ": no transcript (the AI can't explain mistakes for it)");
    }
    const k = String(t.test_id || "");
    if (k) { if (!tests.has(k)) tests.set(k, { m1: 0, easy: 0, hard: 0 }); const T = tests.get(k);
      if (String(t.module) === "1") T.m1++; else { if (lv !== "hard") T.easy++; if (lv !== "easy") T.hard++; } }
  });
  const perTask = new Map();
  qs.forEach((q, i) => {
    const w = `question ${i + 1}${q.task_id ? " (" + q.task_id + ")" : ""}`;
    fields(f, w, q, QF);
    const t = ids.get(String(q.task_id));
    if (!t) { err(f, w + ": task_id doesn't match any task"); return; }
    perTask.set(String(q.task_id), (perTask.get(String(q.task_id)) || 0) + 1);
    const ty = String(q.type || "").toLowerCase();
    if (!["", "insert", "paragraph", "sentence"].includes(ty)) err(f, `${w}: type "${q.type}" should be empty, insert, paragraph or sentence`);
    if (kind === "reading" && !has(q.question)) err(f, w + ": no question text");
    if (ty === "sentence") {
      if (!has(q.correct)) err(f, w + ": a sentence question needs the exact sentence in correct");
      else if (!sentencesOf(t.text || "").flat().some((x) => x.trim() === String(q.correct).trim())) err(f, w + ": the correct sentence is not exactly one sentence of the passage");
    } else {
      if (ty !== "insert" && ["option_a", "option_b", "option_c", "option_d"].some((o) => !has(q[o]))) err(f, w + ": needs all four options");
      if (!/^[ABCD]$/i.test(String(q.correct || "").trim())) err(f, `${w}: correct should be A, B, C or D (it is "${q.correct}")`);
      if (ty === "insert" && !["A", "B", "C", "D"].every((m) => String(t.text || "").split("{" + m + "}").length === 2)) err(f, w + ": an insert question needs {A} {B} {C} {D} in its passage, each exactly once");
      const opts = ["option_a", "option_b", "option_c", "option_d"].map((o) => String(q[o] || "").trim().toLowerCase()).filter(Boolean);
      if (new Set(opts).size < opts.length) warn(f, w + ": two options are the same");
    }
  });
  for (const [id, t] of ids) if (!perTask.get(id) && String(t.type).toLowerCase() !== "ctw") warn(f, `task ${id} has no questions`);
  for (const [k, T] of tests) {
    if (!T.m1) err(f, `test ${k}: Module 1 is empty`);
    if (kind === "reading") { if (!T.easy) err(f, `test ${k}: Module 2 easy is empty`); if (!T.hard) err(f, `test ${k}: Module 2 hard is empty`); }
    else { if (!T.easy && !T.hard) err(f, `test ${k}: Module 2 is empty`); else if (!T.easy || !T.hard) warn(f, `test ${k}: only one version of Module 2 (${T.easy ? "easy" : "hard"})`); }
  }
  return { tasks: tasks.length, questions: qs.length, tests: tests.size };
}

// ===== WRITING =====
function checkBS(f = "tests/build-sentence.json", data) {
  const j = data || readJSON(f); if (!j) return;
  (j.tests || []).forEach((t, ti) => (t.items || []).forEach((it, i) => {
    const w = `${t.name || "test " + (ti + 1)}, item ${i + 1}`;
    fields(f, w, it, ["prompt", "line", "words", "answer"]);
    if (!has(it.prompt) || !has(it.line) || !Array.isArray(it.words) || !has(it.answer)) { err(f, w + ": needs prompt, line, words and answer"); return; }
    const segs = it.line.split("___").map(bsTok), ans = bsTok(it.answer), W = it.words.map(bsTok);
    const same = (p, tk) => tk.every((x, k) => ans[p + k] === x);
    const solve = (k, p, used) => { if (!same(p, segs[k])) return null; p += segs[k].length; if (k === segs.length - 1) return p === ans.length ? [] : null;
      for (let jx = 0; jx < W.length; jx++) if (!used.includes(jx) && W[jx].length && same(p, W[jx])) { const r = solve(k + 1, p + W[jx].length, [...used, jx]); if (r) return [jx, ...r]; } return null; };
    if (!solve(0, 0, [])) err(f, w + ": the words don't fill the gaps to make the answer (the app will show a warning)");
  }));
  return (j.tests || []).length;
}
function checkEM(f = "tests/write-email.json", data) {
  const j = data || readJSON(f); if (!j) return;
  (j.tests || []).forEach((t, i) => {
    const w = t.name || "test " + (i + 1);
    fields(f, w, t, ["name", "summary", "category", "situation", "task", "points", "sample"]);
    for (const k of ["name", "situation", "task", "sample"]) if (!has(t[k])) err(f, `${w}: no ${k}`);
    if (!Array.isArray(t.points) || t.points.length !== 3) err(f, w + ": needs exactly 3 points");
    if (!["University", "Housing", "Shopping", "Travel", "Work"].includes(t.category)) warn(f, `${w}: category "${t.category}" is not one of University, Housing, Shopping, Travel, Work`);
    if (!has(t.summary)) warn(f, w + ": no summary (the list shows a plain title)");
  });
  return (j.tests || []).length;
}
function checkDS(f = "tests/academic-discussion.json", data) {
  const j = data || readJSON(f); if (!j) return;
  (j.tests || []).forEach((t, i) => {
    const w = t.name || "test " + (i + 1);
    fields(f, w, t, ["name", "topic", "directions", "professor", "students", "samples"]);
    if (!t.professor || !has(t.professor.text) || !has(t.professor.name)) err(f, w + ": the professor needs a name and a text");
    if (!Array.isArray(t.students) || t.students.length !== 2 || !t.students.every((s) => has(s.name) && has(s.text))) err(f, w + ": needs two students, each with a name and a text");
    if (!t.directions || !has(t.directions.head)) warn(f, w + ": no directions");
    if (!Array.isArray(t.samples) || !t.samples.length) warn(f, w + ": no sample answer");
  });
  return (j.tests || []).length;
}

// ===== WORDS =====
function checkAcademic() {
  const f = "academic-words.json", j = readJSON(f); if (!j) return;
  const seen = new Set();
  (j.words || []).forEach((w, i) => {
    const k = `word ${i + 1} (${w.word || "?"})`;
    fields(f, k, w, ["id", "sublist", "word", "pos", "ru", "def", "examples", "forms"]);
    if (!has(w.id) || seen.has(w.id)) err(f, k + ": id is missing or used twice"); seen.add(w.id);
    for (const x of ["word", "pos", "ru", "def"]) if (!has(w[x])) err(f, `${k}: no ${x}`);
    if (!(w.sublist >= 1 && w.sublist <= 10)) err(f, k + ": sublist should be 1 to 10");
    if (!Array.isArray(w.examples) || !w.examples.length) warn(f, k + ": no examples");
    else if (!w.examples.some((e) => ctx.prGap(e, w.word))) warn(f, k + ": no example contains the word (Fill the gap can't use it)");
    if (!Array.isArray(w.forms)) err(f, k + ": forms should be a list (it can be empty)");
    else w.forms.forEach((x) => {
      for (const y of ["w", "pos", "ru"]) if (!has(x[y])) err(f, `${k}, form ${x.w || "?"}: no ${y}`);
      if (x.f !== undefined && !(Array.isArray(x.f) && x.f.every(has))) err(f, `${k}, form ${x.w}: f (other forms) should be a list of words`);
    });
  });
  return (j.words || []).length;
}
function checkPacks() {
  const f = "topic-packs.json", j = readJSON(f); if (!j) return;
  const ids = new Set();
  (j.packs || []).forEach((p, i) => {
    const k = `pack ${i + 1} (${p.id || "?"})`;
    fields(f, k, p, ["id", "title", "desc", "words"]);
    if (!has(p.id) || ids.has(p.id)) err(f, k + ": id is missing or used twice"); ids.add(p.id);
    if (!has(p.title)) err(f, k + ": no title");
    (p.words || []).forEach((w, n) => {
      const kw = `${k}, word ${n + 1} (${w.word || "?"})`;
      fields(f, kw, w, ["word", "pos", "ru", "example", "example_ru"]);
      for (const x of ["word", "pos", "ru", "example"]) if (!has(w[x])) err(f, `${kw}: no ${x}`);
      if (has(w.example) && !ctx.prGap(w.example, w.word)) warn(f, kw + ": the example doesn't contain the word");
    });
  });
  return (j.packs || []).length;
}

// ===== GRAMMAR =====
function checkGrammar() {
  const f = "grammar/index.json", j = readJSON(f); if (!j) return;
  const lessonIds = new Map(); let n = 0;
  // the groups on the Grammar tab: every topic in exactly one of them
  const grouped = (j.groups || []).flatMap((g) => g.topics.map((x) => x[0]));
  for (const id of grouped) if (!(j.topics || []).some((t) => t.id === id)) err(f, `groups: topic ${id} doesn't exist`);
  for (const t of j.topics || []) { const k = grouped.filter((x) => x === t.id).length; if (k !== 1) err(f, `topic ${t.id} is in ${k} groups (it must be in one, see "groups")`); }
  for (const t of j.topics || []) {
    if (!has(t.file)) { err(f, `topic ${t.id}: no file`); continue; }
    const g = readJSON(t.file); if (!g) continue; n++;
    const L = new Set((g.lessons || []).map((l) => l.id));
    for (const l of t.lessons || []) if (!L.has(l.id)) err(f, `topic ${t.id}: lesson ${l.id} is not in ${t.file}`);
    const all = [...(g.lessons || []).map((l) => l.id), ...(g.assessments || []).map((a) => a.id)];
    for (const id of all) { if (lessonIds.has(id)) err(t.file, `id ${id} is also used in ${lessonIds.get(id)} (progress is saved by id)`); lessonIds.set(id, t.file); }
    const items = [];
    for (const l of g.lessons || []) { for (const p of l.practice || []) items.push(...(p.items || []).map((x) => [l.id, x])); if (l.test) items.push(...(l.test.items || []).map((x) => [l.id, x])); }
    for (const a of g.assessments || []) items.push(...(a.items || []).map((x) => [a.id, x]));
    for (const [id, it] of items) {
      if (!["choice", "typed", "gaps", "order", "write"].includes(it.t)) { err(t.file, `${id}: unknown exercise type "${it.t}"`); continue; }
      if (it.t === "choice" && (!Array.isArray(it.options) || !(it.answer >= 0 && it.answer < it.options.length))) err(t.file, `${id}: a choice item's answer is not one of its options ("${String(it.q).slice(0, 40)}")`);
      if (it.t === "typed" && (!Array.isArray(it.answers) || !it.answers.length)) err(t.file, `${id}: a typed item has no answers ("${String(it.q).slice(0, 40)}")`);
      if (it.t === "gaps") { const gaps = (String(it.q).match(/___/g) || []).length; if (!Array.isArray(it.a) || it.a.length !== gaps) err(t.file, `${id}: a gaps item has ${gaps} gaps but ${Array.isArray(it.a) ? it.a.length : 0} answers ("${String(it.q).slice(0, 40)}")`); }
      if (it.t === "order" && !has(it.answer)) err(t.file, `${id}: an order item has no answer`);
    }
    for (const b of g.blocks || []) for (const id of b.lessons || []) if (!L.has(id)) err(t.file, `block ${b.id}: lesson ${id} doesn't exist`);
  }
  return n;
}

// ===== 8-WEEK PLAN =====
// The plan of 2026-12-16 (sources and the stricter content checks are in the project files, content/plan/).
function checkPlan() {
  const f = "plan.json", j = readJSON(f); if (!j) return;
  const AB = "ABCD", seen = {};
  const quiz = (w, qs, n) => { if (!Array.isArray(qs) || qs.length !== n) err(f, `${w}: needs ${n} questions`); (qs || []).forEach((q, k) => { if (!Array.isArray(q.options) || q.options.length !== 4 || !AB.includes(q.answer || "?")) err(f, `${w} question ${k + 1}: needs 4 options and an answer A–D`); }); };
  const aud = (w, a) => { if (!has(a)) err(f, `${w}: no audio`); else if (!fs.existsSync(path.join(ROOT, "audio", a))) err(f, `${w}: audio/${a} is missing`); };
  (j.topics || []).forEach((t) => {
    const w = `topic ${t.n}`;
    for (const k of ["reading", "summary", "fill", "lecture", "conv", "words", "speak", "write", "check"]) if (!t[k]) err(f, `${w}: no ${k}`);
    if (!Array.isArray(t.words) || t.words.length !== 12) err(f, `${w}: needs 12 words`);
    (t.words || []).forEach((x) => { fields(f, `${w} word ${x.w}`, x, ["w", "pos", "g", "ru", "d", "col", "fam", "ex", "s", "a"]); if (!"ats".includes(x.g || "?")) err(f, `${w} word ${x.w}: group must be a, t or s`); if ((x.s || "").split("___").length !== 2) err(f, `${w} word ${x.w}: the gap sentence needs one ___`); const k = String(x.w).toLowerCase(); if (seen[k]) err(f, `${w}: "${x.w}" is already a key word in topic ${seen[k]}`); seen[k] = t.n; });
    for (const g of "ats") if ((t.words || []).filter((x) => x.g === g).length !== 4) err(f, `${w}: needs 4 words in group ${g}`);
    quiz(`${w} reading`, (t.reading || {}).qs, 6); quiz(`${w} talk`, (t.lecture || {}).qs, 4); quiz(`${w} conversation`, (t.conv || {}).qs, 2);
    aud(`${w} talk`, (t.lecture || {}).audio); aud(`${w} conversation`, (t.conv || {}).audio);
    if (((t.fill || {}).parts || []).filter((p) => typeof p === "object").length !== 10) err(f, `${w}: missing letters needs 10 gaps`);
  });
  (j.final || []).forEach((q, i) => { if (!Array.isArray(q.o) || q.o.length !== 4 || !(q.a >= 0 && q.a < 4)) err(f, `final question ${i + 1}: needs 4 options and an answer`); });
  if ((j.final || []).length !== 48) err(f, "the final test needs 48 questions");
  return (j.topics || []).length;
}

// ===== SPEAKING =====
function checkSpeaking(f = "tests/speaking.json", data) {
  const j = data || readJSON(f); if (!j) return 0;
  const aud = (w, a) => { if (!has(a)) err(f, `${w}: no audio`); else if (!fs.existsSync(path.join(ROOT, "audio", a))) err(f, `${w}: audio file audio/${a} is missing`); };
  (j.tests || []).forEach((t, i) => {
    const w = t.name || `test ${i + 1}`, r = t.repeat || {}, iv = t.interview || {};
    fields(f, w, t, ["name", "repeat", "interview"]); fields(f, w + " repeat", r, ["situation", "sentences", "audio"]); fields(f, w + " interview", iv, ["situation", "questions"]);
    if (!Array.isArray(r.sentences) || r.sentences.length !== 7) err(f, `${w}: Listen and Repeat needs 7 sentences`);
    if (!Array.isArray(r.audio) || r.audio.length !== (r.sentences || []).length) err(f, `${w}: Listen and Repeat needs one recording per sentence`);
    (r.audio || []).forEach((a, k) => aud(`${w} sentence ${k + 1}`, a));
    if (!Array.isArray(iv.questions) || iv.questions.length !== 4) err(f, `${w}: Take an Interview needs 4 questions`);
    (iv.questions || []).forEach((q, k) => { fields(f, `${w} question ${k + 1}`, q, ["q", "sample", "audio", "read"]); if (q.read && !has(q.q)) err(f, `${w} question ${k + 1}: "read" needs the question text`); if (!q.read) aud(`${w} question ${k + 1}`, q.audio); if (!has(q.sample)) warn(f, `${w} question ${k + 1}: no sample answer`); });
  });
  return (j.tests || []).length;
}

// ===== FULL EXAM (exam-only tests) =====
// tests/full-exam.json holds whole exams, each with the same pieces as the other test files, so the same checks are used.
function checkFull() {
  const f = "tests/full-exam.json", j = readJSON(f); if (!j) return 0;
  const T = j.tests || [], join = (k) => ({ tasks: T.flatMap((t) => (t[k] || {}).tasks || []), questions: T.flatMap((t) => (t[k] || {}).questions || []) });
  T.forEach((t, i) => { const w = t.name || `exam ${i + 1}`;
    fields(f, w, t, ["name", "reading", "listening", "sentences", "email", "discussion", "speaking"]);
    for (const k of ["reading", "listening", "sentences", "email", "discussion", "speaking"]) if (!t[k]) err(f, `${w}: no ${k}`);
    if ((t.sentences || []).length !== 10) err(f, `${w}: Build a Sentence needs 10 items`); });
  checkTests(f, "reading", join("reading")); checkTests(f, "listening", join("listening"));
  checkBS(f, { tests: T.map((t) => ({ name: t.name, items: t.sentences || [] })) });
  checkEM(f, { tests: T.map((t) => t.email || {}) }); checkDS(f, { tests: T.map((t) => t.discussion || {}) }); checkSpeaking(f, { tests: T.map((t) => t.speaking || {}) });
  return T.length;
}

// ===== RUN =====
const R = checkTests("tests/reading.json", "reading"), L = checkTests("tests/listening.json", "listening");
const out = {
  "Reading": R && `${R.tests} tests, ${R.tasks} tasks, ${R.questions} questions`,
  "Listening": L && `${L.tests} tests, ${L.tasks} tasks, ${L.questions} questions`,
  "Build a Sentence": checkBS() + " tests", "Write an E-mail": checkEM() + " tests", "Academic Discussion": checkDS() + " tests", "Speaking": checkSpeaking() + " tests", "Full Exam": checkFull() + " exam-only tests",
  "Academic words": checkAcademic() + " words", "Topic packs": checkPacks() + " packs", "Grammar": checkGrammar() + " topics", "8-week plan": checkPlan() + " topics",
};
for (const l of [...errors, ...warns]) console.log(l);
console.log("\nChecked:"); for (const [k, v] of Object.entries(out)) console.log(`  ${k}: ${v}`);
console.log(`\n${errors.length} error(s), ${warns.length} warning(s).${errors.length ? " Fix the errors: students would hit them." : " No errors."}`);
process.exit(errors.length ? 1 : 0);
