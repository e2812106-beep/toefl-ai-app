// Clickable words (tap a word to translate it) and the My vocabulary list.
// ===== CLICKABLE WORDS + VOCABULARY =====
let V=[];try{V=JSON.parse(localStorage.getItem("toefl_vocab")||"[]")}catch(e){}
if(!Array.isArray(V))V=[];V.forEach((x,i)=>{if(x&&x.t==null)x.t=i+1});
const saveV=()=>{V.forEach(x=>{if(x&&x.t==null)x.t=Date.now()});try{localStorage.setItem("toefl_vocab",JSON.stringify(V))}catch(e){}changed()};
let P=[];try{const p=JSON.parse(localStorage.getItem("toefl_progress")||"[]");if(Array.isArray(p))P=p.filter(x=>x&&Array.isArray(x.s)&&x.s.length==2&&x.s.every(y=>y&&y.t>0))}catch(e){}
const saveP=()=>{try{localStorage.setItem("toefl_progress",JSON.stringify(P))}catch(e){}changed()};
const hasV=w=>V.some(x=>x.word.toLowerCase()==w.toLowerCase());
const CACHE={};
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
function myVocab(){
 closePop();
 app.innerHTML=`<h1>My vocabulary</h1>${V.length?V.map((x,i)=>`<div class="card"><b>${esc(x.word)}</b> <span class="muted">${esc(x.pos||"")}</span><div class="muted" style="font-size:13px">${esc(srNext(x.word))}${x.src?" \u00B7 "+esc(x.src):""}</div><div class="big" style="font-size:24px">${esc(x.translation)}</div><p style="margin:8px 0 10px">${wrap(x.example)}<br><span class="muted">${esc(x.example_ru||"")}</span></p><button class="btn alt" data-i="${i}">Remove</button></div>`).join(""):'<div class="card">No saved words yet. Look words up in the Dictionary, or click words in the AI text practice, and press "Save to vocabulary".</div>'}<div class="row"><button class="btn alt" id="hm">Back</button></div>`;
 app.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const x=V.splice(+b.dataset.i,1)[0];if(x){SY.vd[x.word.toLowerCase()]=Date.now();srSet(x.word,null)}saveV();myVocab()});
 document.getElementById("hm").onclick=goBack;
}
