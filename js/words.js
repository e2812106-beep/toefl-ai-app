// Clickable words (tap a word to translate it) and the My vocabulary list.
// ===== CLICKABLE WORDS + VOCABULARY =====
let V=[];try{V=JSON.parse(localStorage.getItem("toefl_vocab")||"[]")}catch(e){}
if(!Array.isArray(V))V=[];V.forEach((x,i)=>{if(x&&x.t==null)x.t=i+1});
const saveV=()=>{V.forEach(x=>{if(x&&x.t==null)x.t=Date.now()});try{localStorage.setItem("toefl_vocab",JSON.stringify(V))}catch(e){}changed()};
let P=[];try{const p=JSON.parse(localStorage.getItem("toefl_progress")||"[]");if(Array.isArray(p))P=p.filter(x=>x&&Array.isArray(x.s)&&x.s.length==2&&x.s.every(y=>y&&y.t>0))}catch(e){}
const saveP=()=>{try{localStorage.setItem("toefl_progress",JSON.stringify(P))}catch(e){}changed()};
const hasV=w=>V.some(x=>x.word.toLowerCase()==w.toLowerCase());
const CACHE={};
// Like wrap(), but the given words (and their -s, -ed, -ing forms) are bold. Used for examples on the word pages.
function wrapHi(s,forms){
 const V2=new Set();(forms||[]).forEach(f=>{f=String(f||"").toLowerCase().trim();if(!f||f.includes(" "))return;const e=f.replace(/e$/,""),y=f.replace(/y$/,"i"),dd=/[^aeiou][aeiou][bdgmnprt]$/.test(f)?f+f.slice(-1):f;
  [f,f+"s",f+"es",f+"d",f+"ed",f+"ing",e+"ing",e+"ed",y+"es",y+"ed",dd+"ed",dd+"ing"].forEach(x=>V2.add(x))});
 return wrap(s).replace(/<span class="w">([^<]+)<\/span>/g,(m,w)=>V2.has(w.toLowerCase())?`<span class="w"><b>${w}</b></span>`:m);
}
const wrap=s=>{let o="",l=0;for(const m of s.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)){o+=esc(s.slice(l,m.index))+`<span class="w">${m[0]}</span>`;l=m.index+m[0].length}return o+esc(s.slice(l))};
// Where a word was saved from, shown under it in the Words tab ("from Reading Test 5"). Uses the screen the student is on.
function wSrc(){
 let k="";try{k=sessionStorage.getItem("toefl_where")||""}catch(e){}
 const n=String(S&&S.name||"");
 if(k=="savedTests"||k=="listenTests"||(k=="practiceMenu"&&n))return n?"from "+(n.startsWith("Listening \u00B7 ")?"Listening "+n.slice(12):n=="Random exam"?"a Random exam":"Reading "+n):"from a TOEFL test";
 return {textMenu:"from Train text",planMenu:"from the 8-week plan",writingMenu:"from Writing practice",bsMenu:"from Writing practice",emMenu:"from Writing practice",dsMenu:"from Writing practice",wtPage:"from Writing templates",stPage:"from Speaking templates",guide:"from the Exam guide",grammar:"from Grammar",gLib:"from Grammar",vocabMenu:"from Train vocabulary",acad:"from the Academic list",acadLists:"from the Academic list",home:"from the Today screen"}[k]||"";
}
function closePop(){const p=document.getElementById("pop");if(p)p.remove();document.querySelectorAll(".w.on").forEach(x=>x.classList.remove("on"))}
function place(p,sp){const r=sp.getBoundingClientRect(),w=p.offsetWidth||270;p.style.left=Math.max(8,Math.min(r.left+scrollX,innerWidth-w-8))+"px";p.style.top=(r.bottom+scrollY+8)+"px"}
document.addEventListener("click",e=>{
 const sp=e.target.closest(".w");
 if(sp){const o=sp.closest(".opt,.sn");if(o&&!o.classList.contains("locked")){closePop();return}lookup(sp);return}
 if(!e.target.closest(".pop"))closePop();
},true);
document.addEventListener("keydown",e=>{if(e.key=="Escape")closePop()});
function ctxOf(sp){
 const own=sp.closest("[data-ctx]");if(own)return own.dataset.ctx;
 const b=sp.closest("p,.passage,.q,.opt,.card,h1,h2")||sp.parentElement;
 const r=document.createRange();r.selectNodeContents(b);r.setEnd(sp,0);
 const pos=r.toString().length,t=b.textContent;
 const a=Math.max(t.lastIndexOf(".",pos-1),t.lastIndexOf("?",pos-1),t.lastIndexOf("!",pos-1),t.lastIndexOf("\n",pos-1))+1;
 let e=t.slice(pos).search(/[.!?\n]/);e=e<0?t.length:pos+e+1;
 return t.slice(a,e).trim().slice(0,600)||sp.textContent}
async function lookup(sp){
 closePop();sp.classList.add("on");
 const word=sp.textContent,ctx=ctxOf(sp);
 const p=document.createElement("div");p.className="pop";p.id="pop";document.body.appendChild(p);
 p.innerHTML=`<b>${esc(word)}</b><p class="muted" style="margin:6px 0 0">Translating…</p>`;place(p,sp);
 try{
  const k=word.toLowerCase()+"|"+ctx;
  const r=CACHE[k]||(CACHE[k]=await askAI(word,ctx));
  if(document.getElementById("pop")!==p)return;
  const base=r.base||word,saved=hasV(base);
  p.innerHTML=`<div class="muted">${esc(r.pos||"")}</div><b>${esc(base)}</b><div class="tr">${esc(r.translation)}</div>${r.meaning?`<p class="muted" style="margin:4px 0 0;font-size:14px"><i>here:</i> ${esc(r.meaning)}</p>`:""}<p style="margin:8px 0">${esc(r.example)}<br><span class="muted">${esc(r.example_ru||"")}</span></p><button class="btn" id="sv" ${saved?"disabled":""}>${saved?"Saved ✓":"Save to vocabulary"}</button>`;
  document.getElementById("sv").onclick=e=>{V.push({word:base,pos:r.pos||"",translation:r.translation,example:r.example,example_ru:r.example_ru||"",src:wSrc()});saveV();skMark("w");e.target.textContent="Saved ✓";e.target.disabled=true};
  place(p,sp);
 }catch(e){
  if(document.getElementById("pop")!==p)return;
  const m=e&&e.message=="na"?"The AI isn't connected yet. Ask your teacher to finish the setup.":"Couldn't get a translation. Try again.";
  p.innerHTML=`<b>${esc(word)}</b><p class="warn" style="margin:6px 0 0">${m}</p>`;place(p,sp);
 }
}
// My words (design-inner-screens, screen 06). Each saved word has t = the time it was saved (set by saveV;
// words saved before that have a small number instead, so they go under "Earlier"). Due words come from the
// spaced review (srDue in js/vocabulary.js). A saved word counts as learned when its review gap is
// LEARNED_DAYS days or more (the longest gap in the review, box 5 = 16 days, the same as "Learned" on the Words tab).
const LEARNED_DAYS=16;
const wLearned=w=>{const b=srOf(w)[0];return b>0&&SRI[Math.min(b,SRI.length)-1]>=LEARNED_DAYS};
let mvSort="new",mvF="all"; // sort menu and filter chip (not saved)
function myVocab(){rs("myVocab");
 closePop();
 const head=`<div class="in-head"><div class="in-top"><button class="in-back" data-back aria-label="Back">${inIcon("back")}</button></div><div class="in-top" style="align-items:flex-end"><div class="in-ht"><p class="eyebrow">Words</p><h1>My words</h1></div>${V.length?`<label class="in-sort"><span class="in-sr">Sort words</span><select id="mvs"><option value="new">Newest</option><option value="az">A–Z</option><option value="due">Due first</option></select></label>`:""}</div></div>`;
 if(!V.length){app.innerHTML=`<div class="pg">${head}<div class="wc"><p style="margin:0 0 12px">No saved words yet. Tap any word in a reading text, or look one up in the Dictionary, and press “Save to vocabulary”.</p><button class="btn" id="mvd">Open the Dictionary</button></div></div>`;document.getElementById("mvd").onclick=()=>go(dict);return}
 const due=srDue(),dn=due.length;
 app.innerHTML=`<div class="pg">${head}
 ${dn?`<button class="in-rev" id="mvr"><span class="in-tx"><b>Review ${dn} due word${dn==1?"":"s"}</b><span>Flashcards · about ${Math.max(1,Math.round(dn/4))} min</span></span><span class="in-start">Start</span></button>`:""}
 ${searchBox("mvq",`Search ${V.length} saved word${V.length==1?"":"s"}`,"Search my words")}<div id="mvch"></div><div id="mvl" class="pg" style="gap:16px"></div></div>`;
 const sel=document.getElementById("mvs");sel.value=mvSort;sel.onchange=()=>{mvSort=sel.value;draw()};
 if(dn)document.getElementById("mvr").onclick=()=>go(()=>wReview(false));
 const q=document.getElementById("mvq");
 const draw=()=>{
  const dset=new Set(srDue().map(x=>x.word.toLowerCase())),isD=x=>dset.has(x.word.toLowerCase()),lc=V.filter(x=>wLearned(x.word)).length;
  document.getElementById("mvch").innerHTML=chips("mvfc",[["all","All",V.length],["due","Due",dset.size],["done","Learned",lc]],mvF,"Filter words");
  onChips("mvfc",k=>{mvF=k;draw()});
  const t=q.value.trim().toLowerCase();
  let L=V.map((x,i)=>({x,i})).filter(({x})=>(mvF=="all"||(mvF=="due"?isD(x):wLearned(x.word)))&&(!t||x.word.toLowerCase().includes(t)||String(x.translation||"").toLowerCase().includes(t)));
  if(mvSort=="az")L.sort((a,b)=>a.x.word.localeCompare(b.x.word));
  else if(mvSort=="due")L.sort((a,b)=>(isD(b.x)-isD(a.x))||(b.x.t||0)-(a.x.t||0));
  else L.sort((a,b)=>(b.x.t||0)-(a.x.t||0));
  const row=({x,i})=>{const src=String(x.src||"").replace(/^from (the |a )?/i,"");
   return `<div class="in-wr" style="padding-right:6px"><button class="in-wb" data-i="${i}"><span class="in-ww"><b>${esc(x.word)}</b><span>${esc(x.pos||"")}</span></span><span class="in-wt">${esc(x.translation||"")}</span>${src?`<span class="in-src">${esc(cap(src))}</span>`:""}</button>${isD(x)?'<span class="in-st amb">Due</span>':wLearned(x.word)?'<span class="in-lrn">✓ Learned</span>':""}<button class="in-play" data-say="${i}" aria-label="Play ${esc(x.word)}">${inIcon("sound")}</button></div>`};
  let html="";
  if(!L.length)html=`<div class="wc"><p class="muted">${t?"No words match your search.":mvF=="due"?"No words are due today. Come back tomorrow!":"No learned words yet. A word counts as learned after you remember it in several reviews."}</p></div>`;
  else if(mvSort=="new"){
   const day=new Date(new Date().toDateString()).getTime(),G=[["Today",x=>x.t>=day],["This week",x=>x.t>=day-6*864e5&&x.t<day],["Earlier",x=>!(x.t>=day-6*864e5)]];
   html=G.map(([h,f])=>{const g=L.filter(({x})=>f(x));return g.length?`<div style="display:flex;flex-direction:column;gap:8px"><p class="in-grp">${h}</p><div class="lc">${g.map(row).join("")}</div></div>`:""}).join("");
  }else html=`<div class="lc">${L.map(row).join("")}</div>`;
  const box=document.getElementById("mvl");box.innerHTML=html;
  box.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const x=V[+b.dataset.i];if(x)go(()=>myWord(x.word))});
  box.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>{const x=V[+b.dataset.say];if(x)sayWord(x.word)});
 };
 q.oninput=draw;draw();
}
// One saved word: translation, example, source, review state and "Remove from my words" (with a confirm).
// The word is found by its text, so the page still works if the list changes. The word is bold in the example.
// If the word is also in the Academic list, a row links to its full word page (definition, word family).
function myWord(word){
 const i=V.findIndex(x=>x.word.toLowerCase()==String(word).toLowerCase()),x=V[i];
 if(!x){swap(myVocab);return}
 scrollTo(0,0);
 const src=String(x.src||"").replace(/^from (the |a )?/i,"");
 app.innerHTML=`<div class="pg"><div class="in-head"><div class="in-top"><button class="in-back" data-back aria-label="Back">${inIcon("back")}</button><span>My words</span></div></div>
 <div class="wc in-wd"><div class="in-wh"><div><h1>${esc(x.word)}</h1><p class="muted">${esc(x.pos||"")}</p></div><button class="in-say" id="mws" aria-label="Play ${esc(x.word)}">${inIcon("sound")}</button></div><p class="in-wru">${esc(x.translation||"")}</p>
 ${x.example?`<p style="margin:0">${wrapHi(x.example,[x.word])}</p>${x.example_ru?`<p class="muted" style="margin:4px 0 0">${esc(x.example_ru)}</p>`:""}`:""}</div>
 <div class="lc">${src?`<div class="in-row" style="cursor:default"><span class="in-tx"><b>Source</b></span><span class="in-rt">${esc(cap(src))}</span></div>`:""}<div class="in-row" style="cursor:default"><span class="in-tx"><b>Review</b></span><span class="in-rt">${esc(srNext(x.word))}</span></div><div id="mwa"></div></div>
 <button class="lnk in-rm" id="mwr">Remove from my words</button></div>`;
 document.getElementById("mws").onclick=()=>sayWord(x.word);
 const tok=GEN;loadAcad().then(ws=>{if(tok!==GEN)return;const a=ws.find(y=>y.word.toLowerCase()==x.word.toLowerCase()),box=document.getElementById("mwa");if(!a||!box)return;
  const k=ws.filter(y=>y.sublist==a.sublist).indexOf(a);
  box.outerHTML=`<button class="in-row" id="mwl"><span class="in-tx"><b>Academic list</b><span>Definition and word family</span></span><span class="in-rt">Sublist ${a.sublist}</span>${inIcon("go","in-chev")}</button>`;
  document.getElementById("mwl").onclick=()=>go(()=>acadWord(a.sublist,k))}).catch(()=>{});
 document.getElementById("mwr").onclick=()=>{
  const o=document.createElement("div");o.className="ov";o.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-label="Remove word"><b>Remove “${esc(x.word)}”?</b><p class="muted" style="margin:6px 0 14px">It will also leave your reviews, on all your devices.</p><div class="row" style="margin:0;justify-content:flex-end"><button class="btn alt" id="mwn">Cancel</button><button class="btn" id="mwy">Remove</button></div></div>`;
  document.body.appendChild(o);document.getElementById("mwn").focus();
  document.getElementById("mwn").onclick=()=>o.remove();
  document.getElementById("mwy").onclick=()=>{o.remove();const k=V.findIndex(y=>y.word.toLowerCase()==x.word.toLowerCase());if(k>=0){V.splice(k,1);SY.vd[x.word.toLowerCase()]=Date.now();srSet(x.word,null);saveV()}goBack()};
 };
}

