// ===== GRAMMAR SECTION (js/grammar.js) =====
// Loaded by index.html before the other js/ files. It uses the app's own helpers (app, go, swap, goBack, esc, mcard, rs, GEN, guard, GP, saveGP).
// Content lives in JSON files: grammar/index.json (topics, lesson titles and levels, used by the library and the search)
// and one file per big topic, for example grammar/present-tenses.json (lessons, practice, tests, midterms, final exam).
const GRV = "7"; // bump (and in index.html: js/grammar.js?v=) when a grammar file changes in a way that must show at once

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
  const mids = as.slice(0, i < 0 ? as.length : i).filter((x) => x.kind !== "final" && grAsHas(x)), m = mids[mids.length - 1];
  return m && !(grRec(m.id) && grRec(m.id).ok) ? m : null;
}
const grLockText = (m) => grS("Locked · opens after ", "Закрыто · сначала сдайте: ") + grF(m, "title");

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
      try { localStorage.setItem("toefl_grlang", GRLANG); } catch (e) {}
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
    try { localStorage.setItem("toefl_grlang", GRLANG); } catch (e) {}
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
    if (it.dlg) { const k = q.indexOf("\n"); return `<div class="gr-it" data-i="${i}"><div class="q">${i + 1}. ${grEm(q.slice(0, k))}</div><div class="gr-dlg">${grLines(html.slice(html.indexOf("\n") + 1))}</div><div class="gr-fb" hidden></div></div>`; }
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
