// Academic word list (content comes from academic-words.json) and "Mark as learned".
// ===== ACADEMIC VOCABULARY =====
let AW=null;
let AL={};try{const a=JSON.parse(localStorage.getItem("toefl_academic")||"{}");if(a&&a.learned&&typeof a.learned=="object"&&!Array.isArray(a.learned))AL=a.learned}catch(e){}
const saveAL=()=>{try{localStorage.setItem("toefl_academic",JSON.stringify({learned:AL}))}catch(e){}changed()};
const isL=id=>Object.prototype.hasOwnProperty.call(AL,id);
async function loadAcad(){
 if(AW)return AW;
 const r=await fetch("academic-words.json?v=3");
 if(!r.ok)throw new Error("http "+r.status);
 const j=await r.json();
 if(!j||!Array.isArray(j.words))throw new Error("bad data");
 return AW=j.words;
}
function acad(){rs("acad");
 app.innerHTML=`<h1>Academic list</h1><p class="muted">Study the academic word list for the TOEFL.</p>${mcard('id="ap"',"play","Start practice","Test yourself on the words")}${mcard('id="ae"',"list","Explore the word list","Browse word families by sublist")}<div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 document.getElementById("ap").onclick=e=>comingSoon(e.currentTarget);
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
 ${searchBox("alq",`Search ${ws.length} words`,"Search this sublist")}<div id="alch"></div><div id="all"></div></div>`;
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
function acadWord(n,k){
 const ws=(AW||[]).filter(w=>w.sublist==n),w=ws[k];
 if(!w){swap(()=>acadList(n));return}
 scrollTo(0,0);
 const fam=w.forms.map(f=>`<div style="padding:8px 0;border-top:1px solid var(--line)"><b>${esc(f.w)}</b> <span class="muted">${esc(f.pos)}</span>${f.w.toLowerCase()==w.word.toLowerCase()?' <span class="ok">\u00B7 main word</span>':""}${f.ru?`<div>${esc(f.ru)}</div>`:""}</div>`).join("");
 app.innerHTML=`<h1 style="margin-bottom:4px">${esc(w.word)}</h1><p style="margin:0 0 12px"><span class="muted">Sublist ${n} \u00B7 ${esc(cap(w.pos))}</span><br><span id="als" class="muted">Not learned</span></p>
 <div class="card"><div class="muted">Meaning</div><div class="tr" style="font:700 20px Inter,system-ui,sans-serif;color:var(--teal)">${esc(w.ru)}</div></div>
 <div class="card"><div class="muted">Definition</div><p style="margin:4px 0 0">${esc(w.def)}</p></div>
 <div class="card"><div class="muted">${w.examples.length>1?"Examples":"Example"}</div>${w.examples.map(x=>`<p style="margin:8px 0 0">${wrap(x)}</p>`).join("")}</div>
 <div class="card"><div class="muted" style="margin-bottom:4px">Word family</div>${fam}</div>
 <div class="row"><button class="btn alt" id="ml">Mark as learned</button><button class="btn" id="nx" ${k>=ws.length-1?"disabled":""}>Next word \u203A</button></div>
 <div class="row"><button class="btn alt" id="bk">Back to the list</button></div>`;
 document.getElementById("nx").onclick=()=>swap(()=>acadWord(n,k+1));
 document.getElementById("bk").onclick=goBack;
 const st=document.getElementById("als"),ml=document.getElementById("ml");
 const paint=()=>{const L=isL(w.id);st.textContent=L?"Learned \u2713":"Not learned";st.className=L?"ok":"muted";ml.textContent=L?"Learned \u2713":"Mark as learned";ml.style.borderColor=L?"var(--teal)":"";ml.style.color=L?"var(--teal)":"";ml.setAttribute("aria-pressed",L)};
 ml.onclick=()=>{alToggle(w.id);paint()};
 paint();
}

