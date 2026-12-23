// ===== GRAMMAR SECTION, part 1 of 3 (js/grammar.js) =====
// This part: the Grammar CSS and icons, small helpers, the EN/RU language, loading the JSON files and saving progress (GP).
// Part 2 is js/grammar-screens.js (the screens), part 3 is js/grammar-exercises.js (exercises and the test runner).
// Loaded by index.html before the other js/ files. It uses the app's own helpers (app, go, swap, goBack, esc, mcard, rs, GEN, guard, GP, saveGP).
// Content lives in JSON files: grammar/index.json (topics, lesson titles and levels, used by the library and the search)
// and one file per big topic, for example grammar/present-tenses.json (lessons, practice, tests, midterms, final exam).
const GRV = "11"; // bump (and in index.html: js/grammar.js?v=) when a grammar file changes in a way that must show at once

(function () {
  const css = `
.gr-more button{padding:6px 12px;border-radius:999px;font:600 14px Inter,system-ui,sans-serif;background:var(--surface);border:1.5px solid var(--teal);color:var(--ink);cursor:pointer}.gr-more button:hover{background:color-mix(in srgb,var(--teal) 10%,var(--surface))}
.gr-search{width:100%;padding:13px 18px;font:inherit;color:var(--ink);background:var(--surface);border:1.5px solid var(--line);border-radius:999px;margin:6px 0 14px}
.gr-search:focus-visible,.gr-pill:focus-visible,.gr-t:focus-visible,.gr-row:focus-visible,.gr-hit:focus-visible,.gr-tok:focus-visible,.gr-in:focus-visible,.gr-ta:focus-visible,.gr-step:focus-visible,.gr-lb:focus-visible,.gr-lo:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.gr-fl{margin:0 0 12px}.gr-fl b{display:block;margin:0 0 8px;font-size:15px}
.gr-chips{display:flex;flex-wrap:wrap;gap:8px}
.gr-pill{padding:7px 16px;border:1.5px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);font:600 15px Inter,system-ui,sans-serif;cursor:pointer}
.gr-pill.on{background:var(--dg);border-color:var(--dg);color:#fff}
.gr-pill.st{cursor:default;padding:5px 12px;font-size:14px}
.gr-cnt{display:flex;justify-content:space-between;align-items:baseline;margin:18px 0 10px;border-top:1px solid var(--line);padding-top:14px}
.gr-tc{margin:0 0 12px}
.gr-t{display:flex;flex-direction:column;align-items:flex-start;gap:6px;width:100%;padding:14px 16px;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:14px;font:inherit;text-align:left;cursor:pointer}
.gr-t:hover,.gr-row:hover,.gr-hit:hover{border-color:var(--teal)}
.gr-th{display:flex;justify-content:space-between;align-items:center;width:100%;color:var(--dg)}
.gr-n{font:600 13px Inter,system-ui,sans-serif;background:rgba(50,133,104,.14);border-radius:999px;padding:3px 10px;color:var(--ink)}
.gr-tt{font:700 19px/1.2 Inter,system-ui,sans-serif}
.gr-td{color:var(--muted);font-size:15px}
.gr-pg{font-size:14px;color:var(--teal);font-weight:600}
.gr-hit{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;margin:6px 0 0;padding:10px 14px;background:var(--surface);border:1px solid var(--line);border-radius:10px;font:inherit;color:var(--ink);text-align:left;cursor:pointer}
.gr-lv{display:inline-block;padding:2px 9px;border-radius:999px;font:700 13px/1.5 Inter,system-ui,sans-serif;white-space:nowrap}
.gr-a{background:#d9efe3;color:#12633f}.gr-b{background:#dbe8fb;color:#1f4f9a}.gr-c{background:#f3e6c8;color:#7a5a05}
.gr-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;color:var(--muted);font-size:15px}
.gr-prog{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:0 0 18px}
.gr-prog .top{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.gr-pb{height:10px;background:var(--line);border-radius:999px;overflow:hidden;margin:8px 0}.gr-pb div{height:100%;background:var(--teal);border-radius:999px}
.gr-h2{font:700 20px Inter,system-ui,sans-serif;margin:20px 0 10px}
.gr-row{display:block;width:100%;margin:0 0 10px;padding:13px 16px;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:14px;font:inherit;text-align:left;cursor:pointer}
.gr-row.off{opacity:.6;cursor:default}.gr-row.off:hover{border-color:var(--line)}
.gr-rh{display:flex;align-items:center;gap:10px}.gr-rh b{flex:1;font-size:17px}
.gr-ck{color:var(--teal);flex:none;width:22px;height:22px}
.gr-rd{display:block;color:var(--muted);font-size:15px;margin:4px 0 0}
.gr-st{display:block;font-size:14px;font-weight:600;color:var(--muted);margin-top:6px}.gr-st.ok{color:var(--teal)}
.gr-tag{padding:3px 11px;border-radius:999px;font:700 13px/1.5 Inter,system-ui,sans-serif;white-space:nowrap}
.gr-tg-m{background:#fde8d6;color:#9a4a0c}.gr-tg-f{background:#ece3f8;color:#5a35a0}
.gr-steps{display:flex;gap:6px;margin:12px 0 16px}
.gr-step{flex:1;padding:10px 6px;border:1.5px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:600 15px Inter,system-ui,sans-serif;cursor:pointer}
.gr-step.on{background:var(--teal);border-color:var(--teal);color:#fff}
.gr-sec{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:0 0 12px}
.gr-sec h2{font:700 20px/1.3 Inter,system-ui,sans-serif;margin:0 0 8px;color:var(--dg)}
.gr-sec h3{font:700 16px Inter,system-ui,sans-serif;margin:14px 0 6px;color:var(--dg)}
.gr-sec p{margin:0 0 10px}.gr-sec ul{margin:0 0 10px;padding-left:20px}.gr-sec li{margin:0 0 4px}
.gr-eg{background:color-mix(in srgb,var(--teal) 7%,var(--surface));border:1px solid var(--line);border-left:4px solid var(--teal);border-radius:8px;padding:10px 12px;margin:0 0 10px}
.gr-sec .gr-eg p{margin:0 0 6px}.gr-sec .gr-eg p:last-child{margin:0}
.gr-egl{font-size:14px;color:var(--muted);margin:0 0 6px}
.gr-tw{overflow-x:auto;margin:0 0 10px}
.gr-tb{border-collapse:collapse;width:100%;font-size:15px}.gr-tb th,.gr-tb td{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}.gr-tb th{background:rgba(50,133,104,.1)}
.gr-mis{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:0 0 8px}.gr-sec .gr-mis p{margin:0 0 4px}.gr-mis p:last-child{margin:0}
.gr-w{color:var(--bad)}.gr-r{color:var(--teal);font-weight:600}
.gr-sr{position:absolute;left:-9999px}
.gr-note{font-size:14px;color:var(--muted);background:rgba(50,133,104,.1);border-radius:8px;padding:8px 10px;margin:0 0 10px}
.gr-it{padding:2px 0 10px;border-bottom:1px solid var(--line);margin:0 0 6px}
.gr-fb{margin:8px 0 0;padding:8px 12px;border-left:4px solid var(--bad);background:rgba(0,0,0,.03);border-radius:6px;font-size:15px}.gr-fb.ok{border-left-color:#2e9e5b}.gr-fb.nt{border-left-color:var(--teal)}
.gr-in{font:inherit;color:var(--ink);background:var(--surface);border:0;border-bottom:2px solid var(--teal);padding:2px 4px;margin:0 2px;text-align:center;max-width:100%}
.gr-in.gr-full{display:block;width:100%;margin:8px 0 0;text-align:left;border:1.5px solid var(--line);border-radius:8px;padding:10px 12px}
.gr-in.ok{border-bottom-color:#2e9e5b}.gr-in.bad{border-bottom-color:var(--bad)}
.gr-ta{width:100%;min-height:120px;padding:10px 12px;font:inherit;color:var(--ink);background:var(--surface);border:1.5px solid var(--line);border-radius:10px;margin:6px 0 0}
.gr-built{min-height:50px;border:1.5px dashed var(--line);border-radius:10px;padding:8px 8px 2px;margin:8px 0}
.gr-tok{padding:8px 12px;border:1.5px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:inherit;cursor:pointer;margin:0 6px 6px 0}
.gr-tok.used{visibility:hidden}
.gr-warnbox{border:1.5px solid #e2a15f;background:#fdf1e4;color:#6b3a07;border-radius:10px;padding:10px 12px;margin:0 0 12px}
.gr-tr{display:block;font-size:14px;color:var(--muted);margin:2px 0 0}
.gr-pill .gr-tr{display:inline;margin:0 0 0 6px;font-weight:500}
.gr-lang{position:relative;flex:none}
.gr-lb{display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border:1.5px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);font:600 15px Inter,system-ui,sans-serif;cursor:pointer}
.gr-lb .mi{width:20px;height:20px}.gr-lb .gr-cv{width:16px;height:16px}
.gr-lm{position:absolute;right:0;top:calc(100% + 6px);z-index:20;min-width:170px;background:var(--surface);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.15);padding:6px}
.gr-lo{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;padding:10px 12px;border:0;border-radius:8px;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
.gr-lo:hover,.gr-lo.on{background:rgba(50,133,104,.12)}.gr-lo .gr-ck{width:20px;height:20px}
.gr-cont{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 18px;padding:14px 16px;border:0;border-radius:14px;background:var(--dg);color:#fff;font:inherit;text-align:left;cursor:pointer}
.gr-cont small{display:block;font-size:13px;opacity:.85;text-transform:uppercase;letter-spacing:.06em}.gr-cont b{display:block;font-size:17px;line-height:1.3}.gr-cont span{flex:1}.gr-cont i{font-style:normal;font-size:24px}
.gr-blk{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px 14px 4px;margin:0 0 14px}
.gr-bh{display:flex;align-items:center;gap:12px;margin:0 0 8px}
.gr-bn{flex:none;width:42px;height:42px;border-radius:12px;background:var(--dg);color:#fff;display:grid;place-items:center;font:800 19px Inter,system-ui,sans-serif}
.gr-bk{display:block;font:700 12px Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.gr-bt{display:block;font:700 19px/1.2 Inter,system-ui,sans-serif;color:var(--dg)}
.gr-bd{color:var(--muted);font-size:15px;margin:0 0 8px}
.gr-bp{display:flex;align-items:center;gap:10px;font-size:14px;color:var(--muted);margin:0 0 6px}.gr-bp .gr-pb{flex:1;margin:0;height:8px}
.gr-mt{display:flex;align-items:center;gap:12px;width:100%;padding:11px 2px;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
.gr-mt:focus-visible,.gr-cont:focus-visible,.gr-aib:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.gr-mt .num{flex:none;width:32px;height:32px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center;font:700 14px Inter,system-ui,sans-serif;color:var(--muted)}
.gr-mt.done .num{background:var(--teal);border-color:var(--teal);color:#fff}
.gr-mt .bx{flex:1;min-width:0}.gr-mt .bx b{display:block;font-size:16px;line-height:1.3}
.gr-mt .s{display:block;font-size:13px;color:var(--muted)}.gr-mt .s.ok{color:var(--teal);font-weight:600}
.gr-mt.off{cursor:default;opacity:.55}
.gr-mt .num .mi{width:16px;height:16px}
.gr-mt.as .num{border-radius:9px;background:#fde8d6;border-color:#e2a15f;color:#9a4a0c}
.gr-mt.as.fin .num{background:#ece3f8;border-color:#b79be0;color:#5a35a0}
.gr-mt.as.done .num{background:var(--teal);border-color:var(--teal);color:#fff}
.gr-ln{margin:0 0 4px}.gr-ln:last-child{margin:0}
.gr-dlg{background:color-mix(in srgb,var(--teal) 6%,var(--surface));border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:6px 0 0;line-height:1.9}
.gr-pic{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 2px}.gr-pic span{background:color-mix(in srgb,var(--gold) 16%,var(--surface));border:1px solid var(--line);border-radius:10px;padding:6px 10px;font-size:15px}.gr-pic i{font-style:normal;font-size:22px;margin-right:6px;vertical-align:-3px}
.gr-tmr{position:sticky;top:6px;z-index:6;margin:0 0 12px}
.gr-aib{margin:8px 0 0;padding:8px 14px;border:1.5px solid var(--teal);border-radius:999px;background:var(--surface);color:var(--teal);font:600 15px Inter,system-ui,sans-serif;cursor:pointer}
.gr-aib:disabled{opacity:.6;cursor:default}
.gr-air{margin:8px 0 0;padding:8px 12px;border-left:4px solid var(--gold);background:color-mix(in srgb,var(--gold) 10%,var(--surface));border-radius:6px;font-size:15px}
`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);
  document.body.insertAdjacentHTML("afterbegin",
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol><symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16 9.5"/></symbol><symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/></symbol><symbol id="i-chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></symbol></svg>');
  // close the language menu when the student clicks somewhere else or presses Escape
  document.addEventListener("click", (e) => { const m = document.getElementById("grlm"); if (m && !m.hidden && !e.target.closest(".gr-lang")) grLangMenu(false); });
  document.addEventListener("keydown", (e) => { const m = document.getElementById("grlm"); if (e.key === "Escape" && m && !m.hidden) { grLangMenu(false); document.getElementById("grlb").focus(); } });
})();

// ----- small helpers -----
const GRLV = ["A1", "A2", "B1", "B2", "C1"];
const grEm = (s) => esc(s).replace(/\*([^*]+)\*/g, "<b>$1</b>"); // *word* becomes bold
const grN = (s) => String(s == null ? "" : s).toLowerCase().replace(/[\u2018\u2019`\u00b4]/g, "'").replace(/[\u201c\u201d"\u00ab\u00bb]/g, "").replace(/[,;]/g, " ").replace(/\s+([.!?:])/g, "$1").replace(/[.!?:]+$/g, "").replace(/\s+/g, " ").trim();
// Short forms count the same as full forms: "doesn't" = "does not", "I'm" = "I am", "she's" = "she is" or "she has", "I'd" = "I would" or "I had".
const GRSHORT = { "won't": "will not", "can't": "cannot", "can not": "cannot", "shan't": "shall not", "dont": "do not", "doesnt": "does not", "isnt": "is not", "arent": "are not", "havent": "have not", "hasnt": "has not", "didnt": "did not", "wasnt": "was not", "werent": "were not", "cant": "cannot", "wont": "will not", "im": "i am", "ive": "i have" };
function grForms(s) { // all the full-form spellings of an answer
  let t = " " + grN(s) + " ";
  Object.keys(GRSHORT).forEach((k) => { t = t.split(" " + k + " ").join(" " + GRSHORT[k] + " "); });
  t = t.replace(/n't\b/g, " not").replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ve\b/g, " have").replace(/'ll\b/g, " will").replace(/\s+/g, " ").trim();
  const ts = /'d\b/.test(t) ? [t.replace(/'d\b/g, " would"), t.replace(/'d\b/g, " had")] : [t]; // "I'd" = "I would" or "I had"
  const sx = /\b(he|she|it|that|what|who|where|there|here|everyone|someone|nobody|everybody|somebody|this)'s\b/;
  return ts.flatMap((x) => sx.test(x) ? [x.replace(new RegExp(sx.source, "g"), "$1 is"), x.replace(new RegExp(sx.source, "g"), "$1 has")] : [x]);
}
const grSame = (mine, acc) => { const m = grForms(mine); return acc.some((a) => grForms(a).some((f) => m.includes(f))); };
const grLines = (s) => String(s || "").split("\n").map((x) => `<div class="gr-ln">${x}</div>`).join(""); // a text with line breaks (already made safe)
function grShuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function grLevels(s) { // "A1", "A2-B1" or "A2–B1" becomes a list of levels
  const m = String(s || "").toUpperCase().match(/[ABC][12]/g) || [];
  if (!m.length) return [];
  const a = GRLV.indexOf(m[0]), b = GRLV.indexOf(m[m.length - 1]);
  return GRLV.slice(Math.min(a, b), Math.max(a, b) + 1);
}
function grLvText(s) { const l = grLevels(s); return l.length > 1 ? l[0] + "\u2013" + l[l.length - 1] : (l[0] || ""); }
const grChip = (s) => { const t = grLvText(s); return t ? `<span class="gr-lv gr-${t[0].toLowerCase()}">${t}</span>` : ""; };
const grCheck = '<svg class="mi gr-ck" aria-hidden="true"><use href="#i-check"/></svg>';

// ----- language: English (the default) or Russian, chosen in Grammar library -----
// Saved on the device (localStorage "toefl_grlang") and synced to the cloud (box "gl" in js/account.js). In the JSON files a Russian text sits next to the English one,
// with "_ru" added to the name (title_ru, x_ru, explain_ru...). If a Russian text is missing, the English one is shown.
let GRLANG = "en"; try { if (localStorage.getItem("toefl_grlang") === "ru") GRLANG = "ru"; } catch (e) {}
const grRu = () => GRLANG === "ru";
const grF = (o, k) => (o && grRu() && o[k + "_ru"] != null ? o[k + "_ru"] : o && o[k]); // a field from the JSON in the chosen language
const grS = (en, ru) => (grRu() ? ru : en); // a piece of screen text in the chosen language
function grPl(n, en1, enN, ru1, ru2, ru5) { // "1 lesson / 2 lessons", or the Russian forms "1 урок / 2 урока / 5 уроков"
  if (!grRu()) return n + " " + (n === 1 ? en1 : enN);
  const a = n % 10, b = n % 100;
  return n + " " + (a === 1 && b !== 11 ? ru1 : a >= 2 && a <= 4 && (b < 12 || b > 14) ? ru2 : ru5);
}
function grLangMenu(open) {
  const m = document.getElementById("grlm"), b = document.getElementById("grlb");
  if (!m || !b) return;
  m.hidden = !open; b.setAttribute("aria-expanded", open);
  if (open) { const c = m.querySelector(".on") || m.querySelector(".gr-lo"); if (c) c.focus(); }
}
function grLangBtn() { // the language button and its drop-down menu
  const L = [["en", "English"], ["ru", "Русский"]];
  return `<div class="gr-lang"><button class="gr-lb" id="grlb" aria-haspopup="true" aria-expanded="false" aria-controls="grlm" aria-label="${grS("Language: English", "Язык: русский")}"><svg class="mi" aria-hidden="true"><use href="#i-globe"/></svg><span>${grS("EN", "RU")}</span><svg class="mi gr-cv" aria-hidden="true"><use href="#i-chev"/></svg></button><div class="gr-lm" id="grlm" role="menu" hidden>${L.map(([k, t]) => `<button class="gr-lo${k === GRLANG ? " on" : ""}" role="menuitemradio" aria-checked="${k === GRLANG}" data-lang="${k}" lang="${k}"><span>${t}</span>${k === GRLANG ? grCheck : ""}</button>`).join("")}</div></div>`;
}

// ----- data -----
let GRI = null; const GRT = {};
async function grJSON(p) { const r = await fetch(p + "?v=" + GRV); if (!r.ok) throw new Error("http " + r.status); return r.json(); }
async function grIndex() {
  if (GRI) return GRI;
  const j = await grJSON("grammar/index.json");
  if (!j || !Array.isArray(j.topics)) throw new Error("bad data");
  return GRI = j;
}
async function grTopicData(id) {
  if (GRT[id]) return GRT[id];
  const t = (await grIndex()).topics.find((x) => x.id === id);
  if (!t) throw new Error("no topic");
  const j = await grJSON(t.file);
  if (!j || !Array.isArray(j.lessons)) throw new Error("bad data");
  return GRT[id] = j;
}
function grFail(title, retry) {
  app.innerHTML = `<h1>${esc(title)}</h1><div class="card warn">${grS("Couldn't load this part of the grammar section. Check your connection and try again.", "Не удалось загрузить этот раздел грамматики. Проверьте интернет и попробуйте ещё раз.")}</div><div class="row"><button class="btn alt" id="bk">${grS("Back", "Назад")}</button><button class="btn" id="rt">${grS("Try again", "Попробовать снова")}</button></div>`;
  document.getElementById("bk").onclick = goBack;
  document.getElementById("rt").onclick = retry;
}
const grLoading = (t) => { app.innerHTML = `<h1>${esc(t)}</h1><div class="card"><span class="muted">${grS("Loading", "Загрузка")}\u2026</span></div>`; };

// ----- progress (stored in GP, synced with the account; one record per lesson or assessment id) -----
// record: {t: last change, o: time first opened, pr: [practice set ids done], sc: last test score in percent, ok: 1 once the test was passed}
function grSet(id, fn) {
  const r = GP[id] && typeof GP[id] == "object" ? GP[id] : { t: 0, o: 0, pr: [], sc: null, ok: 0 };
  if (!Array.isArray(r.pr)) r.pr = [];
  const before = JSON.stringify(r);
  fn(r);
  if (JSON.stringify(r) !== before || !GP[id]) { r.t = Date.now(); GP[id] = r; saveGP(); }
}
const grRec = (id) => (GP[id] && typeof GP[id] == "object" ? GP[id] : null);
function grDone(l) {
  const r = grRec(l.id);
  if (!r) return false;
  if (l.test && (l.test.items || []).length) return !!r.ok;
  return !!r.o && (l.practice || []).every((p) => (r.pr || []).includes(p.id));
}
function grStatus(l) {
  const r = grRec(l.id);
  if (grDone(l)) return { c: "ok", t: grS("Completed", "Пройдено") + (r && r.ok ? grS(" \u00B7 Test passed", " \u00B7 Тест сдан") : "") };
  if (r && (r.o || r.sc != null || (r.pr || []).length)) return { c: "", t: grS("In progress", "В процессе") + (r.sc != null ? grS(" \u00B7 Last test ", " \u00B7 Последний тест ") + Math.round(r.sc) + "%" : "") };
  return { c: "", t: grS("Not started", "Не начато") };
}
const grAsHas = (a) => (a.items || []).length > 0;
function grAsStatus(a) {
  const r = grRec(a.id);
  if (!grAsHas(a)) return { c: "", t: grS("Coming soon", "Скоро") };
  if (r && r.ok) return { c: "ok", t: grS("Passed \u00B7 ", "Сдано \u00B7 ") + Math.round(r.sc) + "%" };
  if (r && r.sc != null) return { c: "", t: grS("Last score ", "Последний результат ") + Math.round(r.sc) + grS("% \u00B7 not passed yet", "% \u00B7 пока не сдано") };
  return { c: "", t: grS("Not taken yet", "Ещё не пройдено") };
}

// A final mini-exam is locked until the last midterm before it is passed (Eldar's rule for every grammar topic).
// Returns that midterm while it isn't passed yet, otherwise null.
function grLockBy(d, a) {
  if (!a || a.kind !== "final") return null;
  const as = d.assessments || [], i = as.indexOf(a);
  const mids = as.slice(0, i < 0 ? as.length : i).filter((x) => x.kind === "midterm" && grAsHas(x)), m = mids[mids.length - 1];
  return m && !(grRec(m.id) && grRec(m.id).ok) ? m : null;
}
const grLockText = (m) => grS("Locked · opens after ", "Закрыто · сначала сдайте: ") + grF(m, "title");
