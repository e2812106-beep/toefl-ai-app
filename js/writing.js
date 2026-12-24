// TOEFL tab → Exam practice → Writing practice.
// "Build a Sentence": each question has a reply with gaps and a bank of mixed-up words. Students drag the words
// into the gaps (or tap a word to put it in the next gap). A 7-minute clock is shown, but it only turns red at 0:00.
// The words are checked only when the student presses "Check answers".
// The questions are in tests/build-sentence.json (the path is BAS.file in js/settings.js).
// ===== WRITING PRACTICE =====
let BSD=null,BSE="";
// Finished writing tests, saved on the device (localStorage "toefl_writing") and synced to the cloud (box "w" in js/account.js):
// {bs: {test number: sentences right}, em: {test number: AI score or true}, ds: {...}}. Shown as a ✓ in the test lists.
// Marks and drafts of the current tests are saved under "<edition>:<test index>" (TED in js/settings.js, e.g. "2:0");
// older keys belong to the old tests and are ignored by wDone, emDrafts and dsDrafts (writingResults still counts their scores).
const wRaw=()=>{try{const d=JSON.parse(localStorage.getItem("toefl_writing")||"{}");return d&&typeof d=="object"?d:{}}catch(e){return {}}};
const wK=ti=>TED+":"+ti;
const wOwn=o=>{const r={};for(const k in o||{}){const m=/^(\d+):(\d+)$/.exec(k);if(m&&+m[1]===TED)r[m[2]]=o[k]}return r};
const wDone=()=>{const d=wRaw(),o={};for(const p in d)o[p]=d[p]&&typeof d[p]=="object"?wOwn(d[p]):d[p];return o};
function wMark(part,ti,val){skMark("x");const d=wRaw(),k=wK(ti);d[part]=d[part]&&typeof d[part]=="object"?d[part]:{};if(val===true&&d[part][k]!=null)return;d[part][k]=val;lsSet("toefl_writing",JSON.stringify(d));xNote("w")}
// "✓ Done" text for a test card (with the last score if there is one)
const wTick=(v,of)=>v==null?"":"\u2713 Done"+(typeof v=="number"?" \u00B7 "+v+" / "+of:"");
const wCount=(part,n)=>{const d=wDone()[part]||{};return Object.keys(d).filter(k=>+k<n).length};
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
// The clocks of the three writing tasks are only there to watch: at 0:00 they turn red and stop. Nothing else happens.
// They work from the real time (like the exam clock), so locking the phone or switching apps doesn't stop them.
// sec = seconds at the start, tok = GEN when the screen opened, stopped() = true once the student is done, onTick(left).
function wClock(sec,tok,stopped,onTick){
 const end=Date.now()+sec*1000;
 const iv=setInterval(()=>{
  if(tok!==GEN||stopped()){clearInterval(iv);return}
  const left=Math.max(0,Math.ceil((end-Date.now())/1000));onTick(left);const t=document.getElementById("t");
  if(t){t.textContent=fmt(left);if(!left)t.classList.add("late")}
  if(!left)clearInterval(iv)},500);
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
// Writing: ONE screen with three tabs, Sentences / E-mail / Discussion (design-inner-screens, screen 03).
// wTab = the open tab ("bs", "em" or "ds"); it stays while the app is open, so going back to Writing reopens it.
// wFil = the chosen filter chip of each tab. bsMenu / emMenu / dsMenu open this screen on their tab.
let wTab="bs";const wFil={bs:"all",em:"all",ds:"all"};
const WTABS=[["bs","Sentences"],["em","E-mail"],["ds","Discussion"]];
const wKey=t=>({bs:"bsMenu",em:"emMenu",ds:"dsMenu"})[t];
async function writingMenu(){rs(wKey(wTab));
 const tok=GEN;
 const head=backHead("TOEFL · Mock exam","Writing");
 app.innerHTML=`<div class="pg">${head}<p class="muted">Loading…</p></div>`;
 const D3={};await Promise.all([["bs",loadBS],["em",loadEM],["ds",loadDS]].map(async([k,f])=>{try{D3[k]=await f()}catch(e){D3[k]=null}}));
 if(tok!==GEN)return;
 const dn=wDone(),drafts={em:emDrafts(),ds:dsDrafts()};
 const tests=k=>D3[k]?D3[k].tests:[],isDone=(k,i)=>(dn[k]||{})[i]!=null,isDraft=(k,i)=>!isDone(k,i)&&!!(drafts[k]||{})[i];
 const nDone=k=>tests(k).filter((t,i)=>isDone(k,i)).length;
 app.innerHTML=`<div class="pg">${head}<div class="in-tabs" role="tablist" aria-label="Writing tasks">${WTABS.map(([k,t])=>`<button role="tab" data-w="${k}" aria-selected="${k==wTab}">${t}<span>${D3[k]?nDone(k)+" / "+tests(k).length:"–"}</span></button>`).join("")}</div><div id="wbody" class="pg"></div></div>`;
 const draw=()=>{
  const k=wTab,T=tests(k),done=nDone(k),dr=T.filter((t,i)=>isDraft(k,i)).length;
  if(!["all","todo","draft","done"].includes(wFil[k])||(wFil[k]=="draft"&&!dr))wFil[k]="all";
  const how={bs:`${BAS.minutes} min · 10 sentences`,em:`${EML.minutes} min · 3 points`,ds:`${DSC.minutes} min · 120 words`}[k];
  const links=`<div class="lc"><button class="in-row in-lk" id="whow">${inIcon("info","mi in-ic")}<span class="in-tx"><b>How this task works</b></span><span class="in-rt">${how}</span></button>${k=="bs"?"":`<button class="in-row in-lk" id="wtpl">${inIcon("list","mi in-ic")}<span class="in-tx"><b>Writing templates</b></span>${inIcon("go","in-chev")}</button>`}</div>`;
  const ch=[["all","All",T.length],["todo","To do",T.length-done]];if(dr)ch.push(["draft","Drafts",dr]);ch.push(["done","Done",done]);
  const show=T.map((t,i)=>i).filter(i=>{const f=wFil[k];return f=="all"||(f=="done"?isDone(k,i):f=="draft"?isDraft(k,i):!isDone(k,i))});
  const row=i=>{const t=T[i],m=t.name.match(/\d+/),v=(dn[k]||{})[i],n=m&&m[0].length<3?m[0]:i+1;
   let title=t.name,sub="";
   if(k=="bs")sub=t.items.length+" sentences";
   if(k=="em"){const to=(t.task.match(/^Write an e-?mail to (.+?)\. In your/i)||[])[1];title=to?"To "+to:t.name;sub=[t.summary,t.category].filter(Boolean).join(" · ")||t.name}
   if(k=="ds"){title=t.topic||t.name;sub=(t.professor&&t.professor.text)||""}
   const of=k=="bs"?t.items.length:5;
   return listRow({n,title,sub,status:isDone(k,i)?"done":isDraft(k,i)?"draft":"new",band:typeof v=="number"?v+" / "+of:"Done",attrs:`data-i="${i}"`})};
  const empty=wFil[k]=="done"?"Nothing done here yet. Pick a task under “To do” to start.":wFil[k]=="todo"?"You’ve done every task here. Well done!":"No tasks here yet.";
  document.getElementById("wbody").innerHTML=!D3[k]?`<div class="wc warn"><p>Couldn't load the questions. Check your connection and try again.</p><button class="btn" id="wre" style="margin-top:10px">Try again</button></div>`
   :`${links}${chips("wfc",ch,wFil[k],"Filter tasks")}${show.length?`<div class="lc">${show.map(row).join("")}</div>`:`<div class="wc"><p class="muted">${empty}</p></div>`}`;
  const re=document.getElementById("wre");if(re){re.onclick=()=>swap(writingMenu);return}
  document.getElementById("whow").onclick=()=>go(wHow);
  const tp=document.getElementById("wtpl");if(tp)tp.onclick=()=>go(wtPage);
  onChips("wfc",f=>{wFil[k]=f;draw()});
  document.querySelectorAll("#wbody [data-i]").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;go(()=>({bs:bsRun,em:emRun,ds:dsRun})[k](i))});
 };
 app.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{wTab=b.dataset.w;rs(wKey(wTab));app.querySelectorAll("[data-w]").forEach(x=>x.setAttribute("aria-selected",x===b));draw()});
 draw();
}
// "How this task works": the intro text of the open tab (it used to sit above each list), with a link to the full guide.
function wHow(){rs("wHow");
 const k=wTab,T={bs:["Build a Sentence",[BSI]],em:["Write an E-mail",[EMI]],ds:["Academic Discussion",DSI]}[k];
 app.innerHTML=`<div class="pg">${backHead("Writing · How this task works",T[0])}<div class="wc">${T[1].map(p=>`<p style="margin:0 0 10px">${esc(p)}</p>`).join("")}<p style="margin:0">You can read the detailed guide <a href="#" id="gl" class="bs-link">here</a>.</p></div>${k=="bs"?"":`<div class="lc"><button class="in-row in-lk" id="wtpl">${inIcon("list","mi in-ic")}<span class="in-tx"><b>Writing templates</b></span>${inIcon("go","in-chev")}</button></div>`}</div>`;
 document.getElementById("gl").onclick=e=>{e.preventDefault();bsGuide(k=="em"?/write an e-?mail/i:k=="ds"?/academic discussion/i:undefined)};
 const tp=document.getElementById("wtpl");if(tp)tp.onclick=()=>go(wtPage);
}
// Opens the Writing part of the Exam guide, with one task already open ("Task 1: Build a Sentence" unless rx says otherwise)
async function bsGuide(rx){
 let g;try{g=await loadGuide()}catch(e){go(guide);return}
 const i=g.sections.findIndex(s=>s.id=="writing"),p=i<0?-1:g.sections[i].parts.findIndex(x=>(rx||/build a sentence/i).test(x.h));
 go(i<0?guide:()=>guideSec(i,p));
}
function bsMenu(){wTab="bs";writingMenu()}
// ----- One test -----
// BS.fill[question][gap] = the number of the word put in that gap (or null if the gap is empty)
let BS={t:0,fill:[],sel:null,checked:false,left:0};
// X = a Full Exam (js/full-exam.js): {T: the test, fill / left: a paused state, done(right, fill)}. Nothing is checked on the screen.
async function bsRun(ti,X){if(!X)rs("bsMenu");
 const tok=GEN;
 let d;if(!X)try{d=await loadBS()}catch(e){if(tok===GEN)swap(bsMenu);return}
 if(tok!==GEN)return;
 const T=X?X.T:d.tests[ti];if(!T){swap(bsMenu);return}
 if(!X)seenMark("b",ti); // js/seen.js
 BS={t:ti,T,fill:T.items.map(it=>it.line.split("___").slice(1).map(()=>null)),sel:null,checked:false,left:BAS.minutes*60};
 if(X){BS.X=X;if(X.fill)BS.fill=X.fill;if(X.left!=null)BS.left=X.left}
 guard=X?"full exam":"test";scrollTo(0,0);
 app.innerHTML=`<div class="bar bs-bar"><span>${esc(T.name)} · Build a Sentence</span><span class="timer" id="t">${fmt(BS.left)}</span></div>
 <div id="bsc"></div><div id="bsl">${T.items.map((_,i)=>`<div class="card bs-it" data-q="${i}"></div>`).join("")}</div>
 <div class="row" id="bsb"><button class="btn alt" id="bk">${X?"Pause":"Back"}</button><button class="btn" id="ck">${X?"Hand in":"Check answers"}</button></div>`;
 T.items.forEach((_,i)=>bsItem(i));
 document.getElementById("bk").onclick=goBack;
 document.getElementById("ck").onclick=bsCheck;
 wClock(BS.left,tok,()=>BS.checked,l=>{BS.left=l;if(X&&!l)bsCheck()}); // in a Full Exam the time limit is real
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
const bsOk=(it,f)=>!!it.key&&it.key.every((k,g)=>f[g]!=null&&bsTok(it.words[f[g]]).join(" ")==bsTok(it.words[k]).join(" ")); // f = the word number in each gap
function bsCheck(){
 if(BS.checked)return;
 BS.checked=true;BS.sel=null;
 const n=BS.T.items.filter((it,i)=>bsOk(it,BS.fill[i])).length;
 if(BS.X){BS.X.done(n,BS.fill);return}
 guard=false;
 BS.T.items.forEach((_,i)=>bsItem(i));
 wMark("bs",BS.t,n);
 const t=document.getElementById("t");if(t)t.textContent="Time used "+fmt(BAS.minutes*60-BS.left);
 document.getElementById("bsc").innerHTML=`<div class="card" style="margin-top:12px"><span class="big">${n} / ${BS.T.items.length}</span><p style="margin:6px 0 0">sentences fully correct. On the real test you get a point only when every word in the sentence is in the right place.</p></div>`;
 document.getElementById("bsb").innerHTML=`<button class="btn alt" id="bk">Back to tests</button><button class="btn" id="ag">Try again</button>`;
 document.getElementById("bk").onclick=goBack;
 const ti=BS.t;document.getElementById("ag").onclick=()=>swap(()=>bsRun(ti));
 shell();scrollTo(0,0);
}

// ===== WRITE AN E-MAIL =====
// The tasks are in tests/write-email.json (the path is EML.file in js/settings.js). Each test has "situation", "task",
// three "points" the e-mail must cover, and a "sample" answer. The sample stays hidden until the student presses
// "Check with AI" or "Reveal sample answer". What the student types is saved on the device (localStorage "toefl_email") and synced to the cloud.
let EMD=null;
const EMI="The second part of the 2026 TOEFL is the “Write an E-Mail” question. You must write an email about a specific situation. You will be given the topic and three details that you must include in your email. You should write as much as you can.";
async function loadEM(){
 if(EMD)return EMD;
 const r=await fetch(EML.file);
 if(!r.ok)throw new Error("http "+r.status);
 const j=await r.json();
 if(!j||!Array.isArray(j.tests))throw new Error("bad data");
 return EMD=j;
}
// Drafts: {test number: text}
const emRaw=()=>{try{const d=JSON.parse(localStorage.getItem("toefl_email")||"{}");return d&&typeof d=="object"?d:{}}catch(e){return {}}};
const emDrafts=()=>wOwn(emRaw());
function emSave(ti,text){const d=emRaw(),k=wK(ti);if(text.trim())d[k]=text;else delete d[k];lsSet("toefl_email",JSON.stringify(d));xNote("em")}
const emCount=s=>(s.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)||[]).length;
function emMenu(){wTab="em";writingMenu()}
// G = a task written by the AI (AI Training → Writing, js/ai-practice.js): no draft box, no Done mark, "New task" instead of "Next test".
async function emRun(ti,G){rs(G?"aiWriteMenu":"emMenu");
 const tok=GEN;
 let d;if(G)d={tests:[]};else{try{d=await loadEM()}catch(e){if(tok===GEN)swap(emMenu);return}}
 if(tok!==GEN)return;
 if(d.tests[ti])lastNote(["em",ti,"Write an E-mail \u00B7 "+d.tests[ti].name]); // for "Continue where you left off" on Today
 const T=G||d.tests[ti];if(!T){swap(emMenu);return}
 if(!G)seenMark("e",ti); // js/seen.js
 const tw=G?wrap:esc; // words can be tapped only in AI Training, not in the Mock exam (Eldar's rule, docs/files.md)
 const wMk=G?()=>skMark("x"):wMark,save=G?()=>{}:emSave;
 let left=EML.minutes*60,stop=false;scrollTo(0,0);
 app.innerHTML=`<div class="bar bs-bar"><span>${esc(T.name)} · Write an E-mail</span><span class="timer" id="t">${fmt(left)}</span></div>
 <div class="card" style="margin-top:12px"><p class="em-sit">${tw(T.situation)}</p><p style="margin:0 0 6px"><b>${tw(T.task)}</b></p><ul class="em-pts">${T.points.map(p=>`<li>${tw(p)}</li>`).join("")}</ul>${G?`<p class="muted" style="font-size:14px;margin:0">Tap any word to translate it.</p>`:""}</div>
 <label class="eyebrow" for="emta">YOUR E-MAIL</label>
 <textarea id="emta" class="em-ta" spellcheck="false" autocomplete="off" placeholder="Dear ...,&#10;&#10;I am writing because ..."></textarea>
 <div class="em-info"><span id="emwc">0 words</span><span id="emsv" class="muted"></span></div>
 <div class="row em-btns"><button class="btn" id="ck">Check with AI</button><button class="btn alt" id="rv">Reveal sample answer</button></div>
 <div id="emai"></div><div id="emsm"></div>
 <div class="row"><button class="btn alt" id="bk">${G?"Back":"Back to tests"}</button><button class="btn alt" id="nx"${G||d.tests[ti+1]?"":" hidden"}>${G?"New task ›":"Next test ›"}</button></div>`;
 const ta=document.getElementById("emta"),wc=document.getElementById("emwc"),sv=document.getElementById("emsv");
 ta.value=G?"":emDrafts()[ti]||"";
 const count=()=>{const n=emCount(ta.value);wc.textContent=n+(n==1?" word":" words")};count();
 if(ta.value)sv.textContent="Your saved draft";
 let st=null;ta.addEventListener("input",()=>{count();const w=document.querySelector("#emai .warn");if(w&&!w.closest("[data-ai]"))w.remove();clearTimeout(st);st=setTimeout(()=>{save(ti,ta.value);if(!G&&document.body.contains(sv))sv.textContent="Draft saved"},600)});
 wClock(left,tok,()=>stop,l=>{left=l});
 const endClock=()=>{if(stop)return;stop=true;const t=document.getElementById("t");if(t)t.textContent="Time used "+fmt(EML.minutes*60-left)};
 const reveal=()=>{
  const b=document.getElementById("emsm");if(b.innerHTML)return;
  b.innerHTML=`<div class="card em-sample"><p class="eyebrow" style="margin-top:0">SAMPLE ANSWER</p><div class="em-text">${tw(T.sample)}</div><p class="muted" style="font-size:14px;margin:10px 0 0">${G?"Tap any word to translate it and save it to your vocabulary. ":""}The sample has ${emCount(T.sample)} words.</p></div>`;
  const r=document.getElementById("rv");r.disabled=true;r.textContent="Sample answer shown below"};
 document.getElementById("rv").onclick=()=>{endClock();reveal();if(emCount(ta.value)>=5)wMk("em",ti,true);document.getElementById("emsm").scrollIntoView({behavior:"smooth",block:"start"})};
 document.getElementById("ck").onclick=async e=>{
  const out=document.getElementById("emai"),text=ta.value.trim(),btn=e.currentTarget;
  if(emCount(text)<5||text.length<20){out.innerHTML=`<div class="card warn">${text?"Write a bit more first (at least a full sentence), then press Check with AI.":"Write your e-mail first, then press Check with AI."}</div>`;return}
  endClock();save(ti,ta.value);reveal();wMk("em",ti,true);
  btn.disabled=true;out.innerHTML=`<div class="card"><span class="muted">The AI is reading your e-mail… This can take up to a minute.</span></div>`;
  const q=T.situation+"\n"+T.task+"\n"+T.points.map(p=>"- "+p).join("\n");
  try{
   const r=await callAI({task:"email",question:q.slice(0,2000),answer:text.slice(0,4000),model:T.sample.slice(0,2000),lang:GRLANG});
   if(tok!==GEN)return;
   if(!r||!r.feedback)throw new Error("empty");
   if(typeof r.score=="number")wMk("em",ti,r.score);
   const pts=T.points.map((p,k)=>{const ok=r.points&&r.points[k];return `<li class="${ok?"ok":"warn"}">${ok?"✓":"✗"} ${esc(p)}</li>`}).join("");
   out.innerHTML=`<div class="card"><p class="eyebrow" style="margin-top:0">AI FEEDBACK</p><span class="big">${esc(String(r.score))} / 5</span><p class="muted" style="font-size:14px;margin:4px 0 10px">An estimate of your TOEFL score for this task. The real exam scores it from 0 to 5.</p>
   ${r.points&&r.points.length?`<b>The three points</b><ul class="em-chk">${pts}</ul>`:""}<p style="margin:0">${esc(r.feedback)}</p>
   ${r.corrected&&r.corrected.replace(/\s+/g," ")!==text.replace(/\s+/g," ")?`<details class="ga" style="margin:10px 0 0"><summary>Show your e-mail with mistakes fixed</summary><div class="em-text" style="margin-top:6px">${esc(r.corrected.replace(/\\n/g,"\n"))}</div></details>`:""}</div>`;
  }catch(er){
   if(tok!==GEN)return;
   out.innerHTML=`<div class="card warn">${er&&er.message=="limit"?"Today's AI allowance is used up. Compare your e-mail with the sample answer instead.":"The AI check isn't available right now. Compare your e-mail with the sample answer below, or try again later."}</div>`;
  }
  btn.disabled=false;btn.textContent="Check again with AI";
 };
 document.getElementById("bk").onclick=goBack;
 document.getElementById("nx").onclick=()=>G?G.again():swap(()=>emRun(ti+1));
}

// ===== WRITE FOR AN ACADEMIC DISCUSSION =====
// The tasks are in tests/academic-discussion.json (the path is DSC.file in js/settings.js). Each test has "name",
// "professor": {"name","text"} (the question), "students": [{"name","text"}, {"name","text"}] (two replies) and "sample"
// (a sample answer). It works like Write an E-mail. Drafts are saved on the device (localStorage "toefl_discussion") and synced to the cloud.
let DSD=null;
const DSI=["The last part of the TOEFL writing section is the “Write for an Academic Discussion” task. This looks like a question posted to a university discussion group or message board.","You will read a question posted by a professor, and then read two responses posted by students. Your job is to read everything and then answer the question. You should write about 120 words. You will have 10 minutes to do everything."];
async function loadDS(){
 if(DSD)return DSD;
 const r=await fetch(DSC.file);
 if(!r.ok)throw new Error("http "+r.status);
 const j=await r.json();
 if(!j||!Array.isArray(j.tests))throw new Error("bad data");
 return DSD=j;
}
const dsRaw=()=>{try{const d=JSON.parse(localStorage.getItem("toefl_discussion")||"{}");return d&&typeof d=="object"?d:{}}catch(e){return {}}};
const dsDrafts=()=>wOwn(dsRaw());
function dsSave(ti,text){const d=dsRaw(),k=wK(ti);if(text.trim())d[k]=text;else delete d[k];lsSet("toefl_discussion",JSON.stringify(d));xNote("ds")}
function dsMenu(){wTab="ds";writingMenu()}
// G = a task written by the AI (AI Training → Writing), like emRun.
async function dsRun(ti,G){rs(G?"aiWriteMenu":"dsMenu");
 const tok=GEN;
 let d;if(G)d={tests:[]};else{try{d=await loadDS()}catch(e){if(tok===GEN)swap(dsMenu);return}}
 if(tok!==GEN)return;
 if(d.tests[ti])lastNote(["ds",ti,"Academic Discussion \u00B7 "+d.tests[ti].name]); // for "Continue where you left off" on Today
 const T=G||d.tests[ti];if(!T){swap(dsMenu);return}
 if(!G)seenMark("d",ti); // js/seen.js
 const tw=G?wrap:esc; // words can be tapped only in AI Training, not in the Mock exam (Eldar's rule, docs/files.md)
 const wMk=G?()=>skMark("x"):wMark,save=G?()=>{}:dsSave;
 let left=DSC.minutes*60,stop=false;scrollTo(0,0);
 const post=(p,prof)=>`<div class="ds-post${prof?" prof":""}"><div class="ds-who"><span class="ds-av">${esc((p.name||"?").replace(/^(Dr|Prof(essor)?)\.?\s+/i,"").charAt(0))}</span><b>${esc(p.name||"")}</b>${prof?'<span class="ds-tag">Professor</span>':""}</div><p class="em-text" style="margin:0">${tw(p.text||"")}</p></div>`;
 const D=T.directions||{},SM=(T.samples||[]).filter(x=>x&&x.text);
 app.innerHTML=`<div class="bar bs-bar"><span>${esc(T.name)} · Academic Discussion</span><span class="timer" id="t">${fmt(left)}</span></div>
 ${D.head?`<details class="card ds-dir"${dsDrafts()[ti]?"":" open"}><summary>Directions</summary><p>${tw(D.head)}</p>${D.bullets&&D.bullets.length?`<ul class="em-pts">${D.bullets.map(b=>`<li>${tw(b)}</li>`).join("")}</ul>`:""}${D.note?`<p style="margin:0"><b>${tw(D.note)}</b></p>`:""}</details>`:""}
 <div class="card" style="margin-top:12px">${post(T.professor||{},true)}${(T.students||[]).map(s=>post(s)).join("")}${G?`<p class="muted" style="font-size:14px;margin:8px 0 0">Tap any word to translate it.</p>`:""}</div>
 <label class="eyebrow" for="emta">YOUR RESPONSE</label>
 <textarea id="emta" class="em-ta" spellcheck="false" autocomplete="off" placeholder="While I appreciate the points made by both ..."></textarea>
 <div class="em-info"><span id="emwc">0 / 120 words</span><span id="emsv" class="muted"></span></div>
 <div class="ds-bar" aria-hidden="true"><span id="dsb"></span></div>
 <div class="row em-btns"><button class="btn" id="ck">Check with AI</button><button class="btn alt" id="rv"${SM.length?"":" disabled"}>${SM.length?(SM.length>1?"Reveal sample answers":"Reveal sample answer"):"No sample answer for this one"}</button></div>
 <div id="emai"></div><div id="emsm"></div>
 <div class="row"><button class="btn alt" id="bk">${G?"Back":"Back to tests"}</button><button class="btn alt" id="nx"${G||d.tests[ti+1]?"":" hidden"}>${G?"New task ›":"Next test ›"}</button></div>`;
 const ta=document.getElementById("emta"),wc=document.getElementById("emwc"),sv=document.getElementById("emsv"),bar=document.getElementById("dsb");
 ta.value=G?"":dsDrafts()[ti]||"";
 const count=()=>{const n=emCount(ta.value);wc.textContent=n+" / 120 words";bar.style.width=Math.min(100,n/1.2)+"%";bar.classList.toggle("ok",n>=120)};count();
 if(ta.value)sv.textContent="Your saved draft";
 let st=null;ta.addEventListener("input",()=>{count();const w=document.querySelector("#emai .warn");if(w)w.remove();clearTimeout(st);st=setTimeout(()=>{save(ti,ta.value);if(!G&&document.body.contains(sv))sv.textContent="Draft saved"},600)});
 wClock(left,tok,()=>stop,l=>{left=l});
 const endClock=()=>{if(stop)return;stop=true;const t=document.getElementById("t");if(t)t.textContent="Time used "+fmt(DSC.minutes*60-left)};
 const reveal=()=>{
  const b=document.getElementById("emsm");if(b.innerHTML||!SM.length)return;
  b.innerHTML=SM.map(x=>`<div class="card em-sample"><p class="eyebrow" style="margin-top:0">${esc(x.label||"Sample answer").toUpperCase()}</p><div class="em-text">${tw(x.text)}</div><p class="muted" style="font-size:14px;margin:10px 0 0">${emCount(x.text)} words${/template/i.test(x.label||"")?` \u00B7 <a href="#" class="bs-link" data-tpl>see the templates</a>`:""}</p></div>`).join("")+(G?`<p class="muted" style="font-size:14px;margin:0 2px 10px">Tap any word in a sample to translate it and save it to your vocabulary.</p>`:"");
  b.querySelectorAll("[data-tpl]").forEach(a=>a.onclick=ev=>{ev.preventDefault();go(wtPage)});
  const r=document.getElementById("rv");r.disabled=true;r.textContent=SM.length>1?"Sample answers shown below":"Sample answer shown below"};
 document.getElementById("rv").onclick=()=>{endClock();reveal();if(emCount(ta.value)>=5)wMk("ds",ti,true);document.getElementById("emsm").scrollIntoView({behavior:"smooth",block:"start"})};
 document.getElementById("ck").onclick=async e=>{
  const out=document.getElementById("emai"),text=ta.value.trim(),btn=e.currentTarget;
  if(emCount(text)<5||text.length<20){out.innerHTML=`<div class="card warn">${text?"Write a bit more first (at least a full sentence), then press Check with AI.":"Write your response first, then press Check with AI."}</div>`;return}
  endClock();save(ti,ta.value);reveal();wMk("ds",ti,true);
  btn.disabled=true;out.innerHTML=`<div class="card"><span class="muted">The AI is reading your response… This can take up to a minute.</span></div>`;
  const P=T.professor||{},q=`Professor ${P.name||""}: ${P.text||""}\n`+(T.students||[]).map(s=>`${s.name}: ${s.text}`).join("\n");
  try{
   const r=await callAI({task:"discussion",question:q.slice(0,3000),answer:text.slice(0,4000),model:String(SM[0]?SM[0].text:"").slice(0,2000),lang:GRLANG});
   if(tok!==GEN)return;
   if(!r||!r.feedback)throw new Error("empty");
   if(typeof r.score=="number")wMk("ds",ti,r.score);
   out.innerHTML=`<div class="card"><p class="eyebrow" style="margin-top:0">AI FEEDBACK</p><span class="big">${esc(String(r.score))} / 5</span><p class="muted" style="font-size:14px;margin:4px 0 10px">An estimate of your TOEFL score for this task. The real exam scores it from 0 to 5.</p>
   <p style="margin:0">${esc(r.feedback)}</p>
   ${r.corrected&&r.corrected.replace(/\s+/g," ")!==text.replace(/\s+/g," ")?`<details class="ga" style="margin:10px 0 0"><summary>Show your response with mistakes fixed</summary><div class="em-text" style="margin-top:6px">${esc(r.corrected.replace(/\\n/g,"\n"))}</div></details>`:""}</div>`;
  }catch(er){
   if(tok!==GEN)return;
   out.innerHTML=`<div class="card warn">${er&&er.message=="limit"?"Today's AI allowance is used up. Compare your response with the sample answer instead.":"The AI check isn't available right now. Compare your response with the sample answer below, or try again later."}</div>`;
  }
  btn.disabled=false;btn.textContent="Check again with AI";
 };
 document.getElementById("bk").onclick=goBack;
 document.getElementById("nx").onclick=()=>G?G.again():swap(()=>dsRun(ti+1));
}
