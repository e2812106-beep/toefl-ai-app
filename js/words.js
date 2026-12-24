// Clickable words (tap a word to translate it) and the My vocabulary list.
// ===== CLICKABLE WORDS + VOCABULARY =====
let V=[];try{V=JSON.parse(localStorage.getItem("toefl_vocab")||"[]")}catch(e){}
if(!Array.isArray(V))V=[];V.forEach((x,i)=>{if(x&&x.t==null)x.t=i+1});
const saveV=()=>{V.forEach(x=>{if(x&&x.t==null)x.t=Date.now()});lsSet("toefl_vocab",JSON.stringify(V));changed()};
let P=[];try{const p=JSON.parse(localStorage.getItem("toefl_progress")||"[]");if(Array.isArray(p))P=p.filter(x=>x&&Array.isArray(x.s)&&x.s.length==2&&x.s.every(y=>y&&y.t>0))}catch(e){}
const saveP=()=>{lsSet("toefl_progress",JSON.stringify(P));changed()};
const hasV=w=>V.some(x=>x.word.toLowerCase()==w.toLowerCase());
const CACHE={};
// Like wrap(), but the given words (and their -s, -ed, -ing forms, from wForms) are bold. Used for examples on the word pages.
function wrapHi(s,forms){
 const V2=new Set();(forms||[]).forEach(f=>wForms(f).forEach(x=>V2.add(x))); // wForms is in js/practice.js
 return wrap(s).replace(/<span class="w" tabindex="0">([^<]+)<\/span>/g,(m,w)=>V2.has(w.toLowerCase())?`<span class="w" tabindex="0"><b>${w}</b></span>`:m);
}
const wrap=s=>{let o="",l=0;for(const m of s.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)){o+=esc(s.slice(l,m.index))+`<span class="w" tabindex="0">${m[0]}</span>`;l=m.index+m[0].length}return o+esc(s.slice(l))};
// Where a word was saved from, shown under it in the Words tab ("from Reading Test 5"). Uses the screen the student is on.
function wSrc(){
 let k="";try{k=sessionStorage.getItem("toefl_where")||""}catch(e){}
 const n=String(S&&S.name||"");
 if(k=="savedTests"||k=="listenTests"||(k=="examMenu"&&n=="Random exam"))return n?"from "+(n.startsWith("Listening \u00B7 ")?"Listening "+n.slice(12):n=="Random exam"?"a Random exam":"Reading "+n):"from a TOEFL test";
 return {textMenu:"from AI Training",planMenu:"from the 8-week plan",writingMenu:"from Writing practice",bsMenu:"from Writing practice",emMenu:"from Writing practice",dsMenu:"from Writing practice",wtPage:"from Writing templates",stPage:"from Speaking templates",guide:"from the Exam guide",grammar:"from Grammar",gLib:"from Grammar",acad:"from the Academic list",acadLists:"from the Academic list",home:"from the Today screen",tutorial:"from the tutorial"}[k]||"";
}
function closePop(){const p=document.getElementById("pop");if(p)p.remove();document.querySelectorAll(".w.on").forEach(x=>x.classList.remove("on"));twMark("tw-on",null)}
function place(p,sp){const r=sp.getBoundingClientRect(),w=p.offsetWidth||270;p.style.left=Math.max(8,Math.min(r.left+scrollX,innerWidth-w-8))+"px";p.style.top=(r.bottom+scrollY+8)+"px";
 // The popup must not hide behind the tab bar, or the buttons fixed above it (.in-acts, the academic word page):
 // open it above the word, or scroll the page if there is no room above.
 const a=document.querySelector(".in-acts")||document.querySelector("#tabs:not([hidden])"),over=r.bottom+16+p.offsetHeight-(a?a.getBoundingClientRect().top:innerHeight);
 if(over>0){if(r.top-p.offsetHeight-16>0)p.style.top=(r.top+scrollY-p.offsetHeight-8)+"px";else scrollBy(0,over)}}
document.addEventListener("click",e=>{
 const sp=e.target.closest(".w");
 if(sp){const o=sp.closest(".opt,.sn");if(o&&!o.classList.contains("locked")){closePop();return}if(sp.dataset.aw!=null)awPop(sp);else lookup(sp);return} // awPop: a word of an Academic word family (js/academic.js)
 if(e.target.closest(".pop"))return;
 closePop();
 const r=twAt(e);if(r)lookup(r);
},true);
// ===== EVERY OTHER WORD (2026-12-24) =====
// Plain English text is tappable too, without <span class="w"> around each word: a tap looks for the word under the
// finger (twAt) and opens the same popup. Not on: the TOEFL exam (Full Exam, the sections and their results), the five
// main screens, the Admin screen, the name at the top of a screen (h1 and the small line with it), grammar explanations, and anything inside an element with the attribute data-nt.
// Buttons and links keep doing their own job, except answers that are already checked (.locked or aria-disabled).
const TWOFF=["home","examMenu","mockMenu","savedTests","listenTests","speakTests","fullExam","writingMenu","bsMenu","emMenu","dsMenu","grammar","profile","adminPage"];
const TWNO="[data-nt],h1,.in-top,.in-ht .eyebrow,.ph .eyebrow,#app>.eyebrow,.gr-sec,.gr-fb,.gr-air,.pl-words.hide",TWBTN="button,a,input,textarea,select,label,summary,audio,[role=button],.sn";
const twOn=()=>!!ACC&&!!WH[idx]&&!TWOFF.includes(WH[idx])&&R[idx]!==vocab; // a screen opened from Words without its own key is fine, the Words tab itself is not
// The word under the mouse or finger, as a Range (or null).
function twAt(e){
 const t=e.target;if(!t.closest||!app.contains(t)||!twOn()||t.closest(TWNO))return null;
 const b=t.closest(TWBTN);if(b&&!b.matches(".locked,[aria-disabled=true]"))return null;
 const sel=getSelection();if(e.type=="click"&&sel&&!sel.isCollapsed)return null; // the student is selecting text
 const x=e.clientX,y=e.clientY,r=document.createRange(),hit=()=>[...r.getClientRects()].some(q=>x>=q.left&&x<=q.right&&y>=q.top-3&&y<=q.bottom+3);
 for(const n of t.childNodes){
  if(n.nodeType!=3)continue;
  r.selectNodeContents(n);if(!hit())continue;
  for(const m of n.data.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)){
   const a=m.index,z=a+m[0].length;r.setStart(n,a);r.setEnd(n,z);
   if(!hit())continue;
   const box=k=>k&&k.nodeName=="INPUT"; // half a word with a box for the missing letters
   return (z==n.length&&box(n.nextSibling))||(a==0&&box(n.previousSibling))?null:r;
  }
 }
 return null}
// Colour behind the chosen word and the word under the mouse. Older browsers have no CSS.highlights: only the colour is missing.
function twMark(k,r){if(typeof Highlight=="undefined"||!CSS.highlights)return;r?CSS.highlights.set(k,new Highlight(r)):CSS.highlights.delete(k)}
app.addEventListener("click",()=>{}); // iPhone sends taps on plain text only when something around the text listens for them
if(window.matchMedia&&matchMedia("(hover:hover)").matches)document.addEventListener("mousemove",e=>{const r=e.target.closest&&!e.target.closest(".w")?twAt(e):null;app.classList.toggle("twh",!!r);twMark("tw-hover",r)});
document.addEventListener("keydown",e=>{if(e.key=="Escape")closePop()});
function ctxOf(sp){
 const rg=sp instanceof Range?sp:null;if(rg)sp=rg.startContainer.parentElement;
 const own=sp.closest("[data-ctx]");if(own)return own.dataset.ctx;
 let b=sp.closest("p,.passage,.q,.opt,.card,h1,h2")||sp.parentElement;
 if(rg)for(b=sp;b!==app&&getComputedStyle(b).display=="inline";)b=b.parentElement; // plain text: the block the word is in
 const r=document.createRange();r.selectNodeContents(b);if(rg)r.setEnd(rg.startContainer,rg.startOffset);else r.setEnd(sp,0);
 const pos=r.toString().length,t=b.textContent;
 const a=Math.max(t.lastIndexOf(".",pos-1),t.lastIndexOf("?",pos-1),t.lastIndexOf("!",pos-1),t.lastIndexOf("\n",pos-1))+1;
 let e=t.slice(pos).search(/[.!?\n]/);e=e<0?t.length:pos+e+1;
 return t.slice(a,e).trim().slice(0,600)||(rg?rg.toString():sp.textContent)}
// sp = a <span class="w">, or a Range (a word of plain text, from twAt)
async function lookup(sp){
 const rg=sp instanceof Range;closePop();if(rg)twMark("tw-on",sp);else sp.classList.add("on");
 const word=rg?sp.toString():sp.textContent,ctx=ctxOf(sp);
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
 ${dn?`<button class="in-rev" id="mvr"><span class="in-tx"><b>Review ${dn} due word${dn==1?"":"s"}</b><span>Today's practice · about ${Math.max(1,Math.round(Math.min(dn,SRMAX)/4))} min</span></span><span class="in-start">Start</span></button>`:""}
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
// One saved word: translation, example, source, review state, "Edit word" (editWord) and "Remove from my words" (with a confirm).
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
 <button class="btn alt" id="mwe">Edit word</button><button class="lnk in-rm" id="mwr">Remove from my words</button></div>`;
 document.getElementById("mws").onclick=()=>sayWord(x.word);
 document.getElementById("mwe").onclick=()=>go(()=>editWord(x.word));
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

// "Add my own words" (design-vocabulary, mockup 03): one word per line, "word - перевод". The rules are prParse in
// js/practice.js. Words already saved are skipped; lines that need fixing are listed. At most 50 lines at a time
// (PRMAX), because the cloud save has a size limit. New words get the source "Added by me".
let awDraft=""; // the text typed so far, kept while the app is open (for example after opening the Dictionary)
function addWords(){rs("addWords");
 closePop();
 app.innerHTML=`<div class="pg"><div class="in-head"><div class="in-top"><button class="in-back" data-back aria-label="Back">${inIcon("back")}</button><span>Words</span></div><div class="in-ht"><h1>Add my words</h1></div></div>
 <label class="aw-l"><span class="muted">One per line: word - перевод</span><textarea id="awt" class="aw-t" rows="6" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="deadline - крайний срок&#10;figure out - разобраться"></textarea></label>
 <div id="awm" role="status"></div><div id="awp"></div>
 <div class="in-acts"><button class="btn" id="aws" disabled>Save words</button></div></div>`;
 const t=document.getElementById("awt"),btn=document.getElementById("aws");t.value=awDraft;
 const why=x=>!x.translation?"add a translation":!/^[A-Za-z][A-Za-z'’ -]{0,39}$/.test(x.word)?"English letters only, up to 40":"translation: up to 60 letters";
 let L=[];
 const draw=()=>{
  awDraft=t.value;L=prParse(t.value,hasV);
  const n=L.filter(x=>x.status=="ready").length,many=t.value.split(/\r?\n/).filter(l=>l.trim()).length>PRMAX;
  btn.disabled=!n;btn.textContent=n?`Save ${n} word${n==1?"":"s"}`:"Save words";
  document.getElementById("awp").innerHTML=(L.length?`<div class="lc">${L.map((x,i)=>`<${x.status=="fix"?`button class="in-row" data-f="${i}"`:'div class="in-row" style="cursor:default"'}><span class="in-tx"><b>${esc(x.word||"–")}</b><span>${esc(x.status=="ready"?x.translation:x.status=="saved"?"already in your words":why(x))}</span></span><span class="aw-s ${x.status}">${x.status=="ready"?"Ready":x.status=="saved"?"Skipped":"Fix"}</span></${x.status=="fix"?"button":"div"}>`).join("")}</div>`:"")
   +(L.some(x=>x.status=="fix")?`<p class="muted aw-n">Don't know a translation? Tap the word to look it up in the Dictionary.</p>`:"")
   +(many?`<p class="aw-n warn">Only the first ${PRMAX} lines are used. Add the rest next time.</p>`:"");
  document.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{const w=L[+b.dataset.f].word;go(dict);const i=document.getElementById("sq");if(i&&/^[A-Za-z][A-Za-z'’ -]{0,39}$/.test(w)){i.value=w;document.getElementById("sf").requestSubmit()}});
 };
 t.oninput=()=>{document.getElementById("awm").innerHTML="";draw()};
 btn.onclick=()=>{
  const add=L.filter(x=>x.status=="ready"&&!hasV(x.word));if(!add.length)return;
  add.forEach(x=>V.push({word:x.word,pos:"",translation:x.translation,example:"",example_ru:"",src:"Added by me"}));
  saveV();skMark("w");
  // keep only the lines that still need fixing
  t.value=t.value.split(/\r?\n/).filter(l=>{const r=prParse(l,()=>false)[0];return r&&r.status=="fix"}).join("\n");
  draw();
  document.getElementById("awm").innerHTML=`<div class="pr-fb"><b>✓ Saved ${add.length} word${add.length==1?"":"s"}</b><span>They're in Today's practice now.</span></div>`;
 };
 draw();
}
// Edit a saved word (mockup 04): the translation and the example sentence. The English word itself can't be changed.
// u = the time of the edit, so the edited copy wins when two devices are merged (mergeDoc in js/account.js).
function editWord(word){
 const x=V.find(y=>y.word.toLowerCase()==String(word).toLowerCase());
 if(!x){goBack();return}
 scrollTo(0,0);
 app.innerHTML=`<div class="pg"><div class="in-head"><div class="in-top"><button class="in-back" data-back aria-label="Back">${inIcon("back")}</button><span>My words</span></div><div class="in-ht"><p class="eyebrow">Edit word</p><h1>${esc(x.word)}</h1>${x.pos?`<p>${esc(x.pos)}</p>`:""}</div></div>
 <label class="aw-l"><span class="muted">Translation</span><input id="ewt" class="pr-in" maxlength="60" autocomplete="off"></label>
 <label class="aw-l"><span class="muted">Example sentence</span><textarea id="ewx" class="aw-t" rows="3" maxlength="300" spellcheck="false" placeholder="A sentence with the word in it"></textarea></label>
 <div id="ewm" role="status"></div>
 <p class="muted" style="margin:0;font-size:13px">To change the English word itself, remove it and add it again.</p>
 <div class="in-acts"><button class="btn alt" id="ewc">Cancel</button><button class="btn" id="ews">Save changes</button></div></div>`;
 const tr=document.getElementById("ewt"),ex=document.getElementById("ewx");tr.value=x.translation||"";ex.value=x.example||"";
 document.getElementById("ewc").onclick=goBack;
 document.getElementById("ews").onclick=()=>{
  const a=tr.value.replace(/\s+/g," ").trim(),b=ex.value.replace(/\s+/g," ").trim();
  if(!a||a.length>60){document.getElementById("ewm").innerHTML=`<div class="pr-fb bad"><b>Add a translation</b><span>Up to 60 letters.</span></div>`;tr.focus();return}
  const y=V.find(z=>z.word.toLowerCase()==x.word.toLowerCase());if(!y){goBack();return}
  if(a!==y.translation||b!==(y.example||"")){y.translation=a;if(b!==(y.example||"")){y.example=b.slice(0,300);y.example_ru=""}y.u=Date.now();saveV()}
  goBack();
 };
}
