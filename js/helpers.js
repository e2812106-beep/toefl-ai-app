// Small helpers used everywhere: the main screen area (app), safe text (esc), menu cards, "Coming soon".
const app=document.getElementById("app");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
// A fair shuffle (Fisher–Yates): returns a new array in random order; every order is equally likely.
function shuffle(a){const o=[...a];for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o}
// Splits a passage into sentences, paragraph by paragraph (paragraphs are separated by a blank line).
// Used for "click the sentence" questions (js/exam.js, js/ai-practice.js) and the check in js/sheet.js, so all three agree.
// Returns [[sentence, ...], ...] with each sentence as written (with its trailing space); trim it to compare.
const sentencesOf=t=>String(t).replace(/\{[A-D]\}/g,"").split("\n\n").map(p=>p.match(/[^.!?]+[.!?]+\s*/g)||[p]);
// Saves to the device. If the browser's storage is full or blocked (for example Safari private mode),
// it says so in the bar above the tabs (syncBar in js/account.js) instead of failing silently.
let LSERR=false;
function lsSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){if(!LSERR){LSERR=true;if(typeof syncBar=="function")syncBar()}return false}}
// Screen readers: one small hidden live region for short important messages (like "1 minute left").
// The rest of the screen is not read aloud by itself (the main area has no aria-live, on purpose).
function srSay(t){const r=document.getElementById("srl");if(!r)return;r.textContent="";setTimeout(()=>{r.textContent=t},50)}
// Keyboard: things that act like buttons but are not <button>s (tap-to-translate words .w, "click the sentence" .sn)
// can be reached with Tab and used with Enter or Space.
document.addEventListener("keydown",e=>{if((e.key=="Enter"||e.key==" ")&&e.target.matches&&e.target.matches(".w,.sn,[role=button]:not(button)")){e.preventDefault();e.target.click()}});

// Menu card: ic is an icon name, or a number (shown big and bold instead of an icon)
const mcard=(attrs,ic,title,desc,cls)=>`<button class="mc${cls||""}" ${attrs}><span class="mb">${/^\d+$/.test(ic)?`<b class="mn">${ic}</b>`:`<svg class="mi" aria-hidden="true"><use href="#i-${ic}"/></svg>`}</span><span class="mt"><span class="mh">${esc(title)}</span>${desc?`<span class="md">${esc(desc)}</span>`:""}</span><svg class="ma" aria-hidden="true"><use href="#i-go"/></svg></button>`;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function comingSoon(b){
 if(b.dataset.cs)return;
 const t=b.innerHTML;b.dataset.cs="1";b.textContent="Coming soon";
 setTimeout(()=>{b.innerHTML=t;delete b.dataset.cs},1500);
}

// ===== Inner screens: shared list pieces (design-inner-screens/DESIGN.md). Each returns an HTML string; the styles are the .in-* classes in css/styles.css.
// Status words used by rows and tiles: "done" (green), "paused" / "draft" / "due" (amber), "new" (not started: grey chevron).
const IN_ST={paused:"Paused",draft:"Draft",due:"Due"};
const inIcon=(n,c)=>`<svg class="${c||"mi"}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
// One row of a list. Put rows inside <div class="lc">…</div> (one white card per list).
// o = {n: badge text, title, sub: one line under it, status, band: shown in the green chip when done (else "Done"),
//      chip: other text for the status chip, right: your own HTML for the right side, attrs: e.g. 'data-t="Test 5"', dim: true = faded, not tappable}
function listRow(o){
 const s=o.status||"new",ok=s==="done",amb=!!IN_ST[s];
 const r=o.right!=null?o.right:ok?`<span class="in-st">${esc(o.chip||o.band||"Done")}</span>`:amb?`<span class="in-st amb">${esc(o.chip||IN_ST[s])}</span>`:o.dim?"":inIcon("go","in-chev");
 return `<button class="in-row${o.dim?" dim":""}" ${o.attrs||""}${o.dim?" disabled":""}>${o.n!=null?`<span class="in-bdg${ok?" ok":amb?" amb":""}">${esc(o.n)}</span>`:""}<span class="in-tx"><b>${esc(o.title)}</b>${o.sub?`<span>${esc(o.sub)}</span>`:""}</span>${r}</button>`;
}
// Filter chips with counts. list = [["all","All",10],["todo","To do",6],...]; sel = the chosen key. Wire them with onChips(id, key => ...).
const chips=(id,list,sel,label)=>`<div class="in-chips" role="group" id="${id}" aria-label="${esc(label||"Filter")}">${list.map(([k,t,c])=>`<button data-k="${esc(k)}" aria-pressed="${k===sel}">${esc(t)}${c!=null?" "+c:""}</button>`).join("")}</div>`;
function onChips(id,fn){
 const g=document.getElementById(id);if(!g)return;
 g.onclick=e=>{const b=e.target.closest("button[data-k]");if(!b)return;g.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));fn(b.dataset.k)};
}
// Back arrow (top left) + eyebrow + title + one line. right = small text on the right of the arrow ("Sublist 2 · 1 of 60").
// The arrow goes back like the browser's Back button; pass onBack to do something else.
function backHead(eyebrow,title,sub,right){
 return `<div class="in-head"><div class="in-top"><button class="in-back" data-back aria-label="Back">${inIcon("back")}</button>${right?`<span>${esc(right)}</span>`:""}</div><div class="in-ht">${eyebrow?`<p class="eyebrow">${esc(eyebrow)}</p>`:""}<h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:""}</div></div>`;
}
document.addEventListener("click",e=>{const b=e.target.closest(".in-back[data-back]");if(b){e.preventDefault();goBack()}});
// "Continue" row: dark green, above a list. line = small top line ("Continue · Module 2 · 6 min left"), title = bold line.
const contRow=(line,title,attrs)=>`<button class="in-cont" ${attrs||""}><span class="in-ci"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></span><span class="in-tx"><span>${esc(line)}</span><b>${esc(title)}</b></span>${inIcon("go","in-chev")}</button>`;
// Search field with a magnifier. label is read by screen readers; placeholder shows the count ("Search 128 saved words").
const searchBox=(id,placeholder,label)=>`<label class="in-srch">${inIcon("search")}<span class="in-sr">${esc(label||placeholder)}</span><input id="${id}" type="search" placeholder="${esc(placeholder)}" autocomplete="off"></label>`;
// Section heading with a small note on the right ("Standard" · "34 questions · easier Module 2").
const secHead=(title,note)=>`<div class="in-sec"><h2>${esc(title)}</h2>${note?`<span>${esc(note)}</span>`:""}</div>`;
// Listening tile. o = {n, status, band (done), chip (e.g. "M2" when paused), attrs}
function testTile(o){
 const s=o.status||"new",ok=s==="done",amb=!!IN_ST[s],t=ok?(o.band||"Done"):amb?(o.chip||IN_ST[s]):"New";
 return `<button class="in-tile${ok?" ok":amb?" amb":""}" ${o.attrs||""} aria-label="Test ${esc(o.n)}: ${esc(t)}"><span>Test</span><span class="in-tb"><b>${esc(o.n)}</b><span>${esc(t)}</span></span></button>`;
}
