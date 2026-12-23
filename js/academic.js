// Academic word list (content comes from academic-words.json) and "Mark as learned".
// ===== ACADEMIC VOCABULARY =====
let AW=null;
let AL={};try{const a=JSON.parse(localStorage.getItem("toefl_academic")||"{}");if(a&&a.learned&&typeof a.learned=="object"&&!Array.isArray(a.learned))AL=a.learned}catch(e){}
const saveAL=()=>{lsSet("toefl_academic",JSON.stringify({learned:AL}));changed()};
const isL=id=>Object.prototype.hasOwnProperty.call(AL,id);
async function loadAcad(){
 if(AW)return AW;
 const r=await fetch("academic-words.json?v=4");
 if(!r.ok)throw new Error("http "+r.status);
 const j=await r.json();
 if(!j||!Array.isArray(j.words))throw new Error("bad data");
 return AW=j.words;
}
function acad(){rs("acad");
 app.innerHTML=`<h1>Academic list</h1><p class="muted">Study the academic word list for the TOEFL.</p>${mcard('id="ap"',"play","Start practice","Test yourself on the words")}${mcard('id="ae"',"list","Explore the word list","Browse word families by sublist")}<div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 document.getElementById("ap").onclick=()=>go(async()=>{let n=1;try{await loadAcad();const o=[1,2,3,4,5,6,7,8,9,10].filter(k=>AW.some(w=>w.sublist==k));n=o.find(k=>AW.some(w=>w.sublist==k&&!isL(w.id)))||o[0]||1}catch(e){}acadPractice(n)});
 document.getElementById("ae").onclick=()=>go(acadLists);
 document.getElementById("bk").onclick=goBack;
}
// Academic word list (design-inner-screens, screen 04): progress card with a 10-part bar (one part per sublist),
// a Continue row for the first open sublist that isn't finished, and the list of sublists 1–10.
// A sublist opens once its words are in academic-words.json; until then it shows "Coming soon".
const AWL_TOTAL=570,AWL_SIZE=n=>n==10?30:60;
const AWL_ABOUT="The Academic Word List (AWL) contains 570 word families which frequently appear in academic texts. The 570 word families of the AWL are divided into 10 lists (called sublists) according to how frequent they are. Sublist 1 has the most frequent word families, sublist 2 the next most frequent word families, up to sublist 10, which has the least frequent. Each sublist contains 60 word families, except for sublist 10, which only has 30.";
async function acadLists(){rs("acadLists");
 const tok=GEN,head=backHead("Words","Academic word list");
 app.innerHTML=`<div class="pg">${head}<p class="muted">Loading…</p></div>`;
 try{await loadAcad()}catch(e){
  if(tok!==GEN)return;
  app.innerHTML=`<div class="pg">${head}<div class="wc warn"><p>Couldn't load the word list. Check your connection and try again.</p><button class="btn" id="are" style="margin-top:10px">Try again</button></div></div>`;
  document.getElementById("are").onclick=()=>swap(acadLists);return;
 }
 if(tok!==GEN)return;
 const S=[1,2,3,4,5,6,7,8,9,10].map(n=>{const ws=AW.filter(w=>w.sublist==n),c=ws.filter(w=>isL(w.id)).length;return {n,open:ws.length>0,c,tot:ws.length||AWL_SIZE(n)}});
 const all=S.reduce((a,x)=>a+x.c,0),pct=Math.round(100*all/AWL_TOTAL),pc=x=>x.tot?Math.round(100*x.c/x.tot):0;
 const nxt=S.find(x=>x.open&&x.c<x.tot);
 const bar=`<div class="in-seg" role="img" aria-label="Progress in each sublist: ${S.map(x=>pc(x)+"%").join(", ")}">${S.map(x=>`<i style="--p:${pc(x)}%"></i>`).join("")}</div>`;
 const row=x=>{const st=x.c>=x.tot?" ok":x.c?" part":"";
  return `<button class="in-row${x.open?"":" dim"}" data-n="${x.n}"${x.open?"":" disabled"}><span class="in-bdg${x.open?st:""}">${x.n}</span><span class="in-tx in-sb"><span class="in-sbt"><b>Sublist ${x.n}</b><span>${x.open?x.c+" / "+x.tot:"Coming soon"}</span></span>${x.open?`<span class="pb"><i style="width:${pc(x)}%"></i></span>`:""}</span></button>`};
 app.innerHTML=`<div class="pg">${head}
 <div class="wc in-prog"><div class="in-pt"><p><b>${all}</b> <span>of ${AWL_TOTAL} learned</span></p><span>${pct}%</span></div>${bar}<button class="lnk in-about" id="aab">${inIcon("info")}What is the Academic Word List?</button></div>
 ${nxt?`<button class="in-cont" id="acn"><span class="in-ci" style="font:800 18px var(--hf)">${nxt.n}</span><span class="in-tx"><span>Continue · ${nxt.tot-nxt.c} words to learn</span><b>Sublist ${nxt.n}</b></span>${inIcon("go","in-chev")}</button>`:""}
 <div style="display:flex;flex-direction:column;gap:10px">${secHead("Sublists","1 = most frequent")}<div class="lc">${S.map(row).join("")}</div></div></div>`;
 document.getElementById("aab").onclick=()=>go(acadAbout);
 if(nxt)document.getElementById("acn").onclick=()=>go(()=>acadList(nxt.n));
 app.querySelectorAll(".in-row[data-n]:not([disabled])").forEach(b=>b.onclick=()=>go(()=>acadList(+b.dataset.n)));
}
// "What is the Academic Word List?" (the paragraph that used to sit above the sublists)
function acadAbout(){rs("acadAbout");
 app.innerHTML=`<div class="pg">${backHead("Academic word list","What is the Academic Word List?")}<div class="wc"><p>${esc(AWL_ABOUT)}</p></div></div>`;
}
// One sublist's words (design-inner-screens, screen 05): progress bar, search, All / To learn / Learned chips,
// and compact rows. The circle on the right marks a word as learned right in the list (same data as
// "Mark as learned" on the word page); tapping the rest of the row opens the word page.
let alF="all"; // the chosen filter chip (not saved)
function alToggle(id){if(isL(id)){delete AL[id];SY.ad[id]=Date.now()}else AL[id]=Date.now();saveAL()}
async function acadList(n){
 const tok=GEN,head=sub=>backHead("Academic word list","Sublist "+n)+(sub||"");
 app.innerHTML=`<div class="pg">${head()}<p class="muted">Loading…</p></div>`;
 try{await loadAcad()}catch(e){
  if(tok!==GEN)return;
  app.innerHTML=`<div class="pg">${head()}<div class="wc warn"><p>Couldn't load the word list. Check your connection and try again.</p><button class="btn" id="are" style="margin-top:10px">Try again</button></div></div>`;
  document.getElementById("are").onclick=()=>swap(()=>acadList(n));return;
 }
 if(tok!==GEN)return;
 const ws=AW.filter(w=>w.sublist==n);
 app.innerHTML=`<div class="pg"><div class="in-head" style="gap:12px">${head()}<div class="in-pbar"><span class="pb"><i id="alb"></i></span><span id="alc"></span></div></div>
 <div class="in-bar">${searchBox("alq",`Search ${ws.length} words`,"Search this sublist")}<button class="btn in-prb" id="alp">${inIcon("play")}Practise</button></div><div id="alch"></div><div id="all"></div></div>`;
 document.getElementById("alp").onclick=()=>go(()=>acadPractice(n));
 const q=document.getElementById("alq");
 const draw=()=>{
  const c=ws.filter(w=>isL(w.id)).length,t=q.value.trim().toLowerCase();
  document.getElementById("alb").style.width=(ws.length?100*c/ws.length:0)+"%";
  document.getElementById("alc").textContent=`${c} of ${ws.length} learned`;
  document.getElementById("alch").innerHTML=chips("alfc",[["all","All",ws.length],["todo","To learn",ws.length-c],["done","Learned",c]],alF,"Filter words");
  onChips("alfc",k=>{alF=k;draw()});
  const show=ws.map((w,k)=>k).filter(k=>{const w=ws[k],L=isL(w.id);return (alF=="all"||(alF=="done")==L)&&(!t||w.word.toLowerCase().includes(t)||String(w.ru).toLowerCase().includes(t))});
  const box=document.getElementById("all");
  box.innerHTML=show.length?`<div class="lc">${show.map(k=>{const w=ws[k],L=isL(w.id);
   return `<div class="in-wr"><button class="in-wb" data-k="${k}"><span class="in-ww"><b>${esc(w.word)}</b><span>${esc(w.pos)}</span></span><span class="in-wt">${esc(w.ru)}</span></button><button class="in-ck${L?" on":""}" data-id="${esc(w.id)}" aria-pressed="${L}" aria-label="Mark ${esc(w.word)} as learned"><span>${L?`<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>`:""}</span></button></div>`}).join("")}</div>`
   :`<div class="wc"><p class="muted">${t?"No words match your search.":alF=="done"?"No learned words here yet. Tap the circle next to a word when you know it.":"You’ve learned every word in this sublist. Well done!"}</p></div>`;
  box.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>go(()=>acadWord(n,+b.dataset.k)));
  box.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{alToggle(b.dataset.id);draw()});
 };
 q.oninput=draw;draw();
}
// One academic word (design-inner-screens, screen 07): "Sublist N · k of 60" in the corner, a card with the word,
// play button, translation and definition, the examples (the word in bold), the word family, and two buttons
// fixed above the tab bar: Save (adds it to My words) and Mark as learned / Learned (same data as the list's circle).
const AW_ICON={bm:`<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg>`,ck:`<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>`};
// Every word here can be tapped: the word itself, the word family and its other forms (data-aw, awPop: the translation
// comes from academic-words.json, so it is instant and uses no AI), and the definition and examples (wrap: the usual AI popup).
let awNow=null; // the word page on screen: {w, n, paint}, for awPop
// The popup for a word of the family. data-aw = "form number", or "form number.other form number" (see f in academic-words.json).
function awPop(sp){
 closePop();if(!awNow)return;
 const {w,n}=awNow,[i,j]=sp.dataset.aw.split("."),f=i==="h"?{w:w.word,pos:w.pos,ru:w.ru}:w.forms[+i];if(!f)return;
 sp.classList.add("on");
 const txt=sp.textContent,base=j==null?txt:f.w,ex=w.examples.find(e=>prGap(e,txt))||"",saved=hasV(base); // prGap is in js/practice.js
 const p=document.createElement("div");p.className="pop";p.id="pop";document.body.appendChild(p);
 p.innerHTML=`<div class="muted">${esc(f.pos)}${j==null?"":` \u00B7 a form of <i>${esc(base)}</i>`}</div><b>${esc(txt)}</b><div class="tr">${esc(f.ru)}</div>${ex?`<p style="margin:8px 0">${esc(ex)}</p>`:""}<button class="btn" id="sv" style="margin-top:8px"${saved?" disabled":""}>${saved?"Saved \u2713":"Save to vocabulary"}</button>`;
 document.getElementById("sv").onclick=e=>{if(!hasV(base)){V.push({word:base,pos:f.pos,translation:f.ru.slice(0,60),example:ex,example_ru:"",src:"Academic list \u00B7 Sublist "+n});saveV();skMark("w")}e.target.textContent="Saved \u2713";e.target.disabled=true;if(awNow&&awNow.w===w)awNow.paint()};
 place(p,sp);
}
function acadWord(n,k){
 const ws=(AW||[]).filter(w=>w.sublist==n),w=ws[k];
 if(!w){swap(()=>acadList(n));return}
 scrollTo(0,0);
 const fm=[w.word,...w.forms.flatMap(f=>[f.w,...(f.f||[])]),...(w.word.includes("-")?w.word.split("-"):[])],tap=(t,a)=>`<span class="w" tabindex="0" role="button" data-aw="${a}">${esc(t)}</span>`;
 const fam=w.forms.map((f,i)=>`<div class="in-fr"><b>${f.w.split(" / ").map(t=>tap(t,i)).join(" / ")}</b><span>${esc(f.pos)}</span>${f.ru?`<span class="in-fru">${esc(f.ru)}</span>`:""}</div>${f.f&&f.f.length?`<p class="in-ff">${f.f.map((t,j)=>tap(t,i+"."+j)).join(", ")}</p>`:""}`).join("");
 app.innerHTML=`<div class="pg"><div class="in-head"><div class="in-top"><button class="in-back" data-back aria-label="Back">${inIcon("back")}</button><span>Sublist ${n} \u00B7 ${k+1} of ${ws.length}</span></div></div>
 <div class="wc in-wd"><div class="in-wh"><div><h1>${tap(w.word,"h")}</h1><p class="muted">${esc(w.pos)}</p></div><button class="in-say" id="aws" aria-label="Play ${esc(w.word)}">${inIcon("sound")}</button></div><p class="in-wru">${esc(w.ru)}</p><p style="margin:0">${wrap(w.def)}</p></div>
 ${w.examples.length?`<div class="in-wsec"><h2 class="in-lab">${w.examples.length>1?"Examples":"Example"}</h2><div class="lc">${w.examples.map(x=>`<p class="in-ex">${wrapHi(x,fm)}</p>`).join("")}</div></div>`:""}
 ${w.forms.length?`<div class="in-wsec"><h2 class="in-lab">Word family</h2><div class="lc">${fam}</div></div>`:""}
 ${k<ws.length-1?`<button class="lnk in-nx" id="nx">Next word: ${esc(ws[k+1].word)} \u203A</button>`:""}
 <div class="in-acts"><button class="btn alt" id="asv"></button><button class="btn" id="ml"></button></div></div>`;
 document.getElementById("aws").onclick=()=>sayWord(w.word);
 const nx=document.getElementById("nx");if(nx)nx.onclick=()=>swap(()=>acadWord(n,k+1));
 const sv=document.getElementById("asv"),ml=document.getElementById("ml");
 const paint=()=>{const L=isL(w.id),S=hasV(w.word);
  ml.innerHTML=(L?AW_ICON.ck+"Learned":AW_ICON.ck+"Mark as learned");ml.classList.toggle("on",L);ml.setAttribute("aria-pressed",L);
  sv.innerHTML=AW_ICON.bm+(S?"Saved":"Save");sv.disabled=S;sv.classList.toggle("on",S)};
 ml.onclick=()=>{alToggle(w.id);paint()};
 sv.onclick=()=>{if(hasV(w.word))return;V.push({word:w.word,pos:w.pos,translation:w.ru.slice(0,60),example:w.examples[0]||"",example_ru:"",src:"Academic list \u00B7 Sublist "+n});saveV();skMark("w");paint()};
 awNow={w,n,paint};
 paint();
}

// Academic word practice (2026-12-12): practise one sublist with the five exercises of the Words tab's More practice
// (js/practice-games.js). pgSrc(n) tells the exercises to use this sublist's words instead of the saved words.
// Words not learned yet come first. A mistake drops a word's level only if it is in My words; the results page offers
// to save the missed words. The learned circles don't change by themselves.
const AP_GAMES=[["Match pairs","Tap a word, then its meaning",()=>matchPairs],["Fill the gap","Choose the word for each sentence",()=>fillGap],["Hear and choose","Tap the word you hear",()=>hearChoose],["Dictation","Hear a word and type it",()=>dictation],["Build a sentence","Put an example in the right order",()=>buildSentence]];
async function acadPractice(n){
 const tok=GEN,head=backHead("Sublist "+n,"Practise Sublist "+n);
 app.innerHTML=`<div class="pg">${head}<p class="muted">Loading…</p></div>`;
 try{await loadAcad()}catch(e){
  if(tok!==GEN)return;
  app.innerHTML=`<div class="pg">${head}<div class="wc warn"><p>Couldn't load the word list. Check your connection and try again.</p><button class="btn" id="are" style="margin-top:10px">Try again</button></div></div>`;
  document.getElementById("are").onclick=()=>swap(()=>acadPractice(n));return;
 }
 if(tok!==GEN)return;
 pgSrc(n);
 const ws=AW.filter(w=>w.sublist==n),c=ws.filter(w=>isL(w.id)).length;
 app.innerHTML=`<div class="pg">${backHead("Sublist "+n,"Practise Sublist "+n,`${ws.length-c} of ${ws.length} words still to learn. They come first.`)}
 <div class="lc">${AP_GAMES.map((g,k)=>`<button class="in-row" data-g="${k}"><span class="in-tx"><b>${g[0]}</b><span>${g[1]}</span></span>${inIcon("go","in-chev")}</button>`).join("")}</div>
 <p class="muted" style="margin:0">Mistakes don't change your learned circles. If a word is also in My words, a mistake moves it down a level, like in the Words tab.</p></div>`;
 app.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{pgSrc(n);go(AP_GAMES[+b.dataset.g][2]())});
}
