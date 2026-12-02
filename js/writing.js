// TOEFL tab → Exam practice → Writing practice.
// "Build a Sentence": each question has a reply with gaps and a bank of mixed-up words. Students drag the words
// into the gaps (or tap a word to put it in the next gap). A 7-minute clock is shown, but it only turns red at 0:00.
// The words are checked only when the student presses "Check answers".
// The questions are in tests/build-sentence.json (the path is BAS.file in js/settings.js).
// ===== WRITING PRACTICE =====
let BSD=null,BSE="";
const BSI="The first part of the TOEFL writing section is “Build a Sentence.” You will see ten sentences. Each sentence will have a reply, but the words will be mixed up. You must put the words back in order. You will have about seven minutes to fix all ten sentences.";
const bsTok=s=>String(s).toLowerCase().replace(/’/g,"'").split(/[^a-z0-9']+/).filter(Boolean);
// Works out which word belongs in each gap by comparing the gaps line with the answer.
// Returns the word numbers (from "words") in gap order, or null if the line, words and answer don't fit together.
function bsSolve(it){
 const segs=it.line.split("___").map(bsTok),ans=bsTok(it.answer),W=it.words.map(bsTok);
 const same=(p,t)=>t.every((x,k)=>ans[p+k]===x);
 const f=(k,p,used)=>{
  if(!same(p,segs[k]))return null;p+=segs[k].length;
  if(k==segs.length-1)return p==ans.length?[]:null;
  for(let j=0;j<W.length;j++)if(!used.includes(j)&&W[j].length&&same(p,W[j])){const r=f(k+1,p+W[j].length,[...used,j]);if(r)return [j,...r]}
  return null};
 return f(0,0,[]);
}
async function loadBS(){
 if(BSD)return BSD;
 const r=await fetch(BAS.file);
 if(!r.ok)throw new Error("http "+r.status);
 const j=await r.json();
 if(!j||!Array.isArray(j.tests))throw new Error("bad data");
 j.tests.forEach(t=>t.items.forEach(it=>{it.key=bsSolve(it)}));
 return BSD=j;
}
// The two buttons: Build a Sentence (ready) and Write an E-mail (coming soon)
function writingMenu(){rs("writingMenu");
 app.innerHTML=`<h1>Writing practice</h1>${mcard('id="bs"',"pencil","TOEFL Build a Sentence Questions","Put the mixed-up words in the right order")}${mcard('id="em"',"chat","TOEFL Write an E-mail Questions","Write a short e-mail")}<div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 document.getElementById("bs").onclick=()=>go(bsMenu);
 document.getElementById("em").onclick=e=>comingSoon(e.currentTarget);
 document.getElementById("bk").onclick=goBack;
}
// Opens the Writing part of the Exam guide, with "Task 1: Build a Sentence" already open
async function bsGuide(){
 let g;try{g=await loadGuide()}catch(e){go(guide);return}
 const i=g.sections.findIndex(s=>s.id=="writing"),p=i<0?-1:g.sections[i].parts.findIndex(x=>/build a sentence/i.test(x.h));
 go(i<0?guide:()=>guideSec(i,p));
}
async function bsMenu(){rs("bsMenu");
 const tok=GEN;
 app.innerHTML=`<h1>Build a Sentence</h1><p class="muted">Loading…</p>`;
 let d=null;try{d=await loadBS()}catch(e){BSE="Couldn't load the questions. Check your connection and try again."}
 if(tok!==GEN)return;
 app.innerHTML=`<h1>Build a Sentence</h1><div class="card"><p style="margin:0">${esc(BSI)} You can check the detailed guide <a href="#" id="gl" class="bs-link">here</a>.</p></div>
 ${d?d.tests.map((t,i)=>{const m=t.name.match(/\d+/);return mcard(`data-i="${i}"`,m&&m[0].length<3?m[0]:"pencil",t.name,t.items.length+" questions")}).join(""):`<div class="card warn">${esc(BSE)}</div>`}
 <div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 document.getElementById("gl").onclick=e=>{e.preventDefault();bsGuide()};
 app.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;go(()=>bsRun(i))});
 document.getElementById("bk").onclick=goBack;
}
// ----- One test -----
// BS.fill[question][gap] = the number of the word put in that gap (or null if the gap is empty)
let BS={t:0,fill:[],sel:null,checked:false,left:0};
async function bsRun(ti){rs("bsMenu");
 const tok=GEN;
 let d;try{d=await loadBS()}catch(e){if(tok===GEN)swap(bsMenu);return}
 if(tok!==GEN)return;
 const T=d.tests[ti];if(!T){swap(bsMenu);return}
 BS={t:ti,T,fill:T.items.map(it=>it.line.split("___").slice(1).map(()=>null)),sel:null,checked:false,left:BAS.minutes*60};
 guard="test";scrollTo(0,0);
 app.innerHTML=`<div class="bar bs-bar"><span>${esc(T.name)} · Build a Sentence</span><span class="timer" id="t">${fmt(BS.left)}</span></div>
 <div id="bsc"></div><div id="bsl">${T.items.map((_,i)=>`<div class="card bs-it" data-q="${i}"></div>`).join("")}</div>
 <div class="row" id="bsb"><button class="btn alt" id="bk">Back</button><button class="btn" id="ck">Check answers</button></div>`;
 T.items.forEach((_,i)=>bsItem(i));
 document.getElementById("bk").onclick=goBack;
 document.getElementById("ck").onclick=bsCheck;
 // The clock is only there to watch: at 0:00 it turns red and stops. Nothing else happens.
 const iv=setInterval(()=>{
  if(tok!==GEN||BS.checked){clearInterval(iv);return}
  BS.left=Math.max(BS.left-1,0);const t=document.getElementById("t");
  if(t){t.textContent=fmt(BS.left);if(!BS.left)t.classList.add("late")}
  if(!BS.left)clearInterval(iv)},1000);
 bsDrag();
}
// Draws one question: the prompt, the reply with gaps, and the word bank (words not used yet)
function bsItem(i){
 const it=BS.T.items[i],el=app.querySelector(`.bs-it[data-q="${i}"]`);if(!el)return;
 const segs=it.line.split("___"),f=BS.fill[i],ck=BS.checked,first=!segs[0].trim();
 let line=esc(segs[0]);
 for(let g=0;g<f.length;g++){
  const j=f[g],w=j==null?"":it.words[j],ok=ck&&it.key&&j!=null&&bsTok(w).join(" ")==bsTok(it.words[it.key[g]]).join(" ");
  const cls="bs-g"+(j!=null?" on":"")+(BS.sel&&BS.sel.i==i&&BS.sel.g==g?" sel":"")+(ck?(ok?" ok":" no"):"");
  line+=`<button class="${cls}" data-g="${g}" ${ck?"disabled":""} aria-label="Gap ${g+1}${w?": "+esc(w):", empty"}">${w?esc(g==0&&first?cap(w):w):"&nbsp;"}</button>`+esc(segs[g+1]);
 }
 const bank=it.words.map((w,j)=>f.includes(j)?"":`<button class="bs-w" data-w="${j}" ${ck?"disabled":""}>${esc(w)}</button>`).join("");
 el.innerHTML=`<p class="eyebrow" style="margin-top:0">QUESTION ${i+1}</p><p class="bs-p">${esc(it.prompt)}</p><p class="bs-l">${line}</p>
 ${ck?"":`<div class="bs-bank">${bank}</div>`}
 ${!it.key?`<p class="warn" style="font-size:14px;margin:8px 0 0">This question can't be checked: its words don't match its answer.</p>`:""}
 ${ck?`<p class="bs-ans"><b>Correct answer:</b> ${esc(it.answer)}</p>`:""}`;
}
// Puts word j in gap g of question i. If the word came from another gap, the two gaps swap words.
function bsPut(i,g,j){
 const f=BS.fill[i],from=f.indexOf(j);
 if(from==g)return;
 if(from>=0)f[from]=f[g];
 f[g]=j;BS.sel=null;bsItem(i);
}
function bsTake(i,g){BS.fill[i][g]=null;BS.sel=null;bsItem(i)}
// Tapping: tap a word to put it in the chosen gap (or the first empty one); tap a filled gap to send its word back
function bsTap(b){
 const q=b.closest(".bs-it");if(!q||BS.checked)return;const i=+q.dataset.q,f=BS.fill[i];
 if(b.classList.contains("bs-w")){
  const j=+b.dataset.w,g=BS.sel&&BS.sel.i==i?BS.sel.g:f.indexOf(null);
  if(g>=0)bsPut(i,g,j);return}
 const g=+b.dataset.g;
 if(f[g]!=null)bsTake(i,g);
 else{BS.sel=BS.sel&&BS.sel.i==i&&BS.sel.g==g?null:{i,g};bsItem(i)}
}
// Dragging with a finger or a mouse (pointer events work for both)
function bsDrag(){
 const list=document.getElementById("bsl");let d=null,skip=false;
 list.addEventListener("click",e=>{const b=e.target.closest(".bs-w,.bs-g");if(!b)return;if(skip){skip=false;return}bsTap(b)});
 list.addEventListener("pointerdown",e=>{
  const b=e.target.closest(".bs-w,.bs-g.on");if(!b||BS.checked||e.button>0)return;
  const q=b.closest(".bs-it"),i=+q.dataset.q;
  d={b,i,j:b.classList.contains("bs-w")?+b.dataset.w:BS.fill[i][+b.dataset.g],x:e.clientX,y:e.clientY,ghost:null,id:e.pointerId};
 });
 const move=e=>{
  if(!d||e.pointerId!==d.id)return;
  if(!d.ghost){
   if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;
   d.ghost=document.createElement("div");d.ghost.className="bs-ghost";d.ghost.textContent=BS.T.items[d.i].words[d.j];
   document.body.appendChild(d.ghost);d.b.classList.add("drag")}
  e.preventDefault();
  d.ghost.style.left=e.clientX+"px";d.ghost.style.top=e.clientY+"px";
  app.querySelectorAll(".bs-g.over").forEach(x=>x.classList.remove("over"));
  const t=document.elementFromPoint(e.clientX,e.clientY),g=t&&t.closest(".bs-g");
  if(g&&g.closest(".bs-it")==d.b.closest(".bs-it"))g.classList.add("over");
 };
 const up=e=>{
  if(!d||e.pointerId!==d.id)return;const x=d;d=null;
  if(!x.ghost)return; // a tap, not a drag: the click handler deals with it
  x.ghost.remove();x.b.classList.remove("drag");skip=true;setTimeout(()=>skip=false,0);
  app.querySelectorAll(".bs-g.over").forEach(y=>y.classList.remove("over"));
  if(e.type=="pointercancel"||BS.checked)return;
  const t=document.elementFromPoint(e.clientX,e.clientY),g=t&&t.closest(".bs-g"),q=t&&t.closest(".bs-it");
  if(g&&q&&+q.dataset.q==x.i)bsPut(x.i,+g.dataset.g,x.j);
  else if(x.b.classList.contains("bs-g"))bsTake(x.i,BS.fill[x.i].indexOf(x.j)); // dragged out of a gap: back to the bank
 };
 // Added to document so the drag keeps working when the finger leaves the word. Removed when the screen changes.
 const tok=GEN,off=()=>{document.removeEventListener("pointermove",mv);document.removeEventListener("pointerup",u);document.removeEventListener("pointercancel",u)};
 const mv=e=>{if(tok!==GEN){off();return}move(e)},u=e=>{if(tok!==GEN){off();return}up(e)};
 document.addEventListener("pointermove",mv,{passive:false});document.addEventListener("pointerup",u);document.addEventListener("pointercancel",u);
}
// Check answers: green = right word in the right gap, red = wrong (or empty). Shows the correct sentence under each question.
function bsCheck(){
 BS.checked=true;BS.sel=null;guard=false;
 const n=BS.T.items.filter((it,i)=>it.key&&BS.fill[i].every((j,g)=>j!=null&&bsTok(it.words[j]).join(" ")==bsTok(it.words[it.key[g]]).join(" "))).length;
 BS.T.items.forEach((_,i)=>bsItem(i));
 const t=document.getElementById("t");if(t)t.textContent="Time used "+fmt(BAS.minutes*60-BS.left);
 document.getElementById("bsc").innerHTML=`<div class="card" style="margin-top:12px"><span class="big">${n} / ${BS.T.items.length}</span><p style="margin:6px 0 0">sentences fully correct. On the real test you get a point only when every word in the sentence is in the right place.</p></div>`;
 document.getElementById("bsb").innerHTML=`<button class="btn alt" id="bk">Back to tests</button><button class="btn" id="ag">Try again</button>`;
 document.getElementById("bk").onclick=goBack;
 const ti=BS.t;document.getElementById("ag").onclick=()=>swap(()=>bsRun(ti));
 shell();scrollTo(0,0);
}
