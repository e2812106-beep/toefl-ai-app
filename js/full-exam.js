// Mock exam → Full Exam (added 2026-12-23): all four sections in one go, about 90 minutes, with exercises that are new to the student.
// Where each part comes from (fxPick), in this order:
//  1. the 3 exam-only tests in tests/full-exam.json (never shown anywhere else), each part used once per student;
//  2. saved exercises this student hasn't seen (js/seen.js): the section tests and the 8-week plan's talks and conversations;
//  3. a new AI task, only for the E-mail, the Discussion and the Interview;
//  4. the exercises done longest ago (and the student is told).
// Parts (st): r Reading, l Listening, b Build a Sentence, e E-mail, d Discussion, sr Listen and Repeat, si Interview, then
// "mark" (the AI marks the answers) and "done" (results). Reading and Listening use the normal engine (js/exam.js), Build a
// Sentence and Speaking the normal screens in "exam" mode: no answers or feedback before the end.
//
// Saved in localStorage "toefl_full" (synced as box "fx"): {cur: the running or last exam, as one piece of JSON text;
//  h: {"<start time>": {n, R, L, W, S, O}}: the bands of every finished exam}.
// cur = {id: start time, n: exam number, e: TED, st, pick: {part: where it comes from}, run: a paused Reading / Listening module,
//  left / fill / txt / sp: the state of a paused Writing or Speaking part, res: {part: result}}.
// Results also count in the TOEFL estimate: Reading and Listening in P ("Full Exam 1", "Listening · Full Exam 1"), Writing and
// Speaking in toefl_writing under the key "f:<start time>" (no saved test has such a key, so no test gets a Done mark).
// ===== FULL EXAM =====
const FXP=["r","l","b","e","d","sr","si"];
const FXI={
 r:["Reading","Section 1 of 4",()=>`Two modules: ${CFG.minutes[0]} minutes, then ${CFG.minutes[1]} minutes. Your result in Module 1 decides whether Module 2 is easier or harder.`,"doc"],
 l:["Listening","Section 2 of 4",()=>`Two modules, about 30 minutes. Each recording plays once. You have ${LISTEN.seconds.other} seconds for a question, or ${LISTEN.seconds.talk} after an academic talk. Use headphones.`,"head"],
 b:["Build a Sentence","Section 3 of 4 · Writing, task 1 of 3",()=>`Put the words in order in 10 sentences. You have ${BAS.minutes} minutes.`,"pencil"],
 e:["Write an E-mail","Section 3 of 4 · Writing, task 2 of 3",()=>`Write one e-mail that covers three points. You have ${EML.minutes} minutes.`,"mail"],
 d:["Academic Discussion","Section 3 of 4 · Writing, task 3 of 3",()=>`Answer the professor's question in at least 100 words. You have ${DSC.minutes} minutes.`,"chat"],
 sr:["Listen and Repeat","Section 4 of 4 · Speaking, task 1 of 2",()=>"Listen to 7 sentences and say each one back. Each recording plays once.","sound"],
 si:["Take an Interview","Section 4 of 4 · Speaking, task 2 of 2",()=>`Answer 4 questions, up to ${AS_SECS} seconds each. Each question plays once.`,"mic"]};
const FX_AI=140; // the most daily AI allowance one exam uses: about 85 for marking and 55 when tasks 4, 5 and 7 are new AI tasks (the Worker's own estimates)

// ----- saved state -----
const fxAll=()=>lsObj("toefl_full");
function fxGet(){try{const c=JSON.parse(fxAll().cur||"null");return c&&c.id&&c.st&&c.e===TED?c:null}catch(e){return null}}
function fxPut(c){const o=fxAll();if(c)o.cur=JSON.stringify(c);else delete o.cur;lsSet("toefl_full",JSON.stringify(o));xNote("fx")}
const fxOpen=()=>{const c=fxGet();return c&&c.st!="done"?c:null}; // an exam that isn't finished yet
// True while a Reading or Listening module of a Full Exam runs in the normal engine (no saved test has such a name)
const fxRun=()=>/^(Listening \u00B7 )?Full Exam \d+$/.test(S.name||"");
// True on any screen of a running Full Exam: leaving always saves it (leaveDialog in js/navigation.js)
const fxOn=()=>guard==="full exam"||guard==="test"&&S.live&&fxRun();
// FXS = how to save the open Writing or Speaking part: {tok: its screen (GEN), f: the function}
let FXS=null;
function fxSnap(){if(FXS&&FXS.tok===GEN&&guard==="full exam"){FXS.f();lastNote(["fx"])}}
const fxSaver=f=>{FXS={tok:GEN,f:()=>{const c=fxGet();if(c){f(c);fxPut(c)}}}};
// Called by runSave (js/exam.js) with a paused Reading / Listening module
function fxKeep(run){const c=fxGet();if(!c)return;c.run=run;fxPut(c);lastNote(["fx"])}
// Saves the result of the open part and moves on to the next one
function fxDone(st,res){
 const c=fxGet();if(!c||c.st!==st)return;
 skMark("x");c.res[st]=res;c.st=FXP[FXP.indexOf(st)+1]||"mark";delete c.run;delete c.left;delete c.fill;delete c.txt;delete c.sp;
 fxPut(c);lastNote(["fx"]);FXS=null;swap(fxNext);scrollTo(0,0);
}
// Called by endMod (js/exam.js) after Module 2
function fxSection(){S.live=false;fxDone(S.sec=="listening"?"l":"r",{s:S.scores.map(x=>({r:x.r,t:x.t})),level:S.level,h:S.hist.map(x=>x.ans)})}

// ----- exercises -----
let FXD=null; // tests/full-exam.json, with Reading and Listening turned into the engine's format (like js/sheet.js and js/listening.js)
async function loadFX(){
 if(FXD)return FXD;
 const r=await fetch(FXF.file);if(!r.ok)throw new Error("http "+r.status);
 const j=await r.json();if(!j||!Array.isArray(j.tests))throw new Error("bad data");
 const conv=s=>({tasks:s.tasks.map(t=>({id:t.task_id,test:t.test_id,module:t.module,level:t.level||"all",type:t.type,title:t.title||LTYPES[t.type]||"",text:t.text||t.transcript||"",...(t.audio?{audio:t.audio}:{})})),
  q:s.questions.map(q=>{const kind=q.type||"";return {task:q.task_id,q:q.question,opts:kind=="insert"?["At [A]","At [B]","At [C]","At [D]"]:kind=="sentence"?["-","-","-","-"]:[q.option_a,q.option_b,q.option_c,q.option_d],kind,correct:q.correct}})});
 j.tests.forEach(t=>{t.reading=conv(t.reading);t.listening=conv(t.listening);t.sentences.forEach(it=>{it.key=bsSolve(it)})});
 return FXD=j;
}
let FXT={tasks:[],q:[]}; // the 8-week plan's conversations and talks as Listening tasks ("seen" tells js/seen.js what they are)
async function fxLoad(st){
 await loadFX();
 if(st=="r"&&!ALL.tasks.length)await load(); // the Reading file didn't load when the app started
 if(st=="l"){
  if(!await loadListening())throw new Error("network");
  if(PLAN_ON&&!FXT.tasks.length)try{const d=await loadPlan(),o={tasks:[],q:[]};
   d.topics.forEach(t=>[["pc",t.conv,"conversation"],["pt",t.lecture,"talk"]].forEach(([k,x,type])=>{if(!x||!x.audio||!x.qs)return;const id=k+t.n;
    o.tasks.push({id,test:"",module:"",level:"",type,title:LTYPES[type],text:x.tr||"",audio:x.audio,seen:[k,t.n]});
    x.qs.forEach(q=>o.q.push({task:id,q:q.stem,opts:q.options,kind:"",correct:q.answer}))}));
   FXT=o}catch(e){} // the plan is only an extra source
 }
 if(st=="b")await loadBS();if(st=="e")await loadEM();if(st=="d")await loadDS();if(st=="sr"||st=="si")await loadSP();
}
// The shape of a mixed section, like one saved test: [module, level, type, how many]
const FXM={r:[["1","all","ctw",2],["1","all","short",1],["1","all","long",1],["1","all","academic",2],["2","easy","ctw",1],["2","easy","short",1],["2","easy","long",1],["2","hard","ctw",1],["2","hard","academic",1]],
 l:[["1","all","response",12],["1","all","conversation",3],["1","all","announcement",3],["1","all","talk",2],["2","easy","response",7],["2","easy","conversation",2],["2","easy","announcement",2],["2","hard","response",3],["2","hard","conversation",2],["2","hard","talk",2]]};
const fxType=t=>t.type=="daily"?(t.text.length>450?"long":"short"):t.type;
const fxDay=(n,st,all)=>(all.fx||{})[`${TED}:${n}:${st}`]||0; // the day a part of exam-only test n was used
function fxPool(st){const k=st=="r"?"reading":"listening",a=st=="r"?ALL:LALL,f=FXD.tests.map(t=>t[k]);
 return {tasks:[...a.tasks,...f.flatMap(x=>x.tasks),...(st=="l"?FXT.tasks:[])],q:[...a.q,...f.flatMap(x=>x.q),...(st=="l"?FXT.q:[])]}}
// Reading / Listening made of single tasks: never seen first, then the ones seen longest ago. rep = how many were seen before.
function fxMix(st,all){
 const day={},ids=[];let rep=0;
 const tasks=fxPool(st).tasks,ex=t=>FXD.tests.findIndex(x=>x[st=="r"?"reading":"listening"].tasks.includes(t));
 for(const t of tasks){const n=ex(t);day[t.id]=n>=0?fxDay(n,st,all):seenTaskDay(t,all)}
 for(const [m,l,ty,n] of FXM[st]){
  const fit=shuffle(tasks.filter(t=>fxType(t)==ty&&(t.seen||t.module==m&&t.level==l)&&!ids.some(x=>x[0]==t.id))).sort((a,b)=>day[a.id]-day[b.id]).slice(0,n);
  fit.forEach(t=>{ids.push([t.id,m,l]);if(day[t.id])rep++});
 }
 return {ids,rep};
}
const fxList=st=>({b:BSD,e:EMD,d:DSD,sr:SPD,si:SPD})[st].tests;
function fxPick(st){
 const all=seenAll(),free=FXD.tests.findIndex((_,n)=>!fxDay(n,st,all));
 if(free>=0)return {fx:free};
 if(st=="r"||st=="l")return fxMix(st,all);
 const nw=fxList(st).map((_,i)=>i).filter(i=>!seenDay(st,i,all));
 if(nw.length)return {i:shuffle(nw)[0]};
 return st=="e"||st=="d"||st=="si"?{ai:1}:fxOld(st);
}
// Nothing new is left: the exercise seen longest ago
function fxOld(st){const all=seenAll();
 return {...[...fxList(st).map((_,i)=>({i,d:seenDay(st,i,all)})),...FXD.tests.map((_,n)=>({fx:n,d:fxDay(n,st,all)}))].sort((a,b)=>a.d-b.d)[0],rep:1}}
// The exercise itself. Reading / Listening: {tasks, q}; the others: the task object (null = it no longer exists)
function fxItem(st,p){
 if(st=="r"||st=="l"){
  if(p.fx!=null){const t=FXD.tests[p.fx];return t?t[st=="r"?"reading":"listening"]:null}
  const o=fxPool(st),tasks=(p.ids||[]).map(([id,module,level])=>{const t=o.tasks.find(x=>x.id==id);return t&&{...t,module,level}});
  return tasks.length&&tasks.every(Boolean)?{tasks,q:o.q}:null}
 if(p.task)return p.task; // written by the AI
 const f=p.fx!=null?FXD.tests[p.fx]:null,t=f?null:fxList(st)[p.i];
 if(!f&&!t)return null;
 if(st=="b")return f?{name:f.name,items:f.sentences}:t;
 if(st=="e")return f?f.email:t;
 if(st=="d")return f?f.discussion:t;
 return (f?f.speaking:t)[st=="sr"?"repeat":"interview"];
}
// Asks the AI for a new task. If that fails, the exam goes on with a saved exercise instead.
async function fxNew(st){
 try{
  const r=await callAI(st=="si"?{task:"speakgen",kind:"interview"}:{task:"writegen",kind:st=="e"?"email":"discussion"});
  if(!r)throw new Error("empty");
  if(st=="e"){if(!r.situation||!Array.isArray(r.points))throw new Error("empty");return {ai:1,task:{situation:r.situation,task:r.task||"Write an email. In your email, do the following:",points:r.points,sample:r.sample||""}}}
  if(st=="d"){if(!r.professor)throw new Error("empty");return {ai:1,task:{topic:r.topic||"",professor:r.professor,students:r.students||[],samples:r.samples||[]}}}
  if(!Array.isArray(r.questions)||!r.questions.length)throw new Error("empty");
  return {ai:1,task:{situation:r.topic?`The interview is about: ${r.topic}.`:"",questions:r.questions.map(q=>({q:q.q,sample:q.sample||""}))}};
 }catch(e){return fxOld(st)}
}

// ----- screens -----
const fxB=b=>b==null?"\u2013":bandTxt(b);
const fxWhen=ms=>new Date(+ms).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
const fxWhere=c=>c.st=="mark"?"All parts are done. The AI still has to mark some answers.":`Next: ${FXI[c.st][0]} (part ${FXP.indexOf(c.st)+1} of ${FXP.length})`;
// The start page: continue or start, what to expect, and earlier results
function fullExam(){rs("fullExam");
 const c=fxGet(),open=c&&c.st!="done",H=fxAll().h||{},hs=Object.keys(H).sort((a,b)=>b-a),low=QT&&QT.limit-QT.used<FX_AI;
 app.innerHTML=`<div class="pg">${backHead("TOEFL \u00B7 Mock exam","Full Exam","All four sections \u00B7 about 90 minutes")}
 ${open?`<div class="wc" style="border-color:var(--amber-line);background:var(--amber-50)"><b>You paused Full Exam ${c.n}</b><p style="margin:6px 0 12px">${esc(fxWhere(c))}</p><button class="btn" id="fxc">Continue</button></div>`:""}
 <div class="lc">${[["Reading","30 min","doc"],["Listening","30 min","head"],["Writing","24 min","pencil"],["Speaking","10 min","mic"]].map(([t,m,ic],i)=>`<div class="in-row" style="cursor:default">${inIcon(ic,"mi in-ic")}<span class="in-tx"><b>${i+1}. ${t}</b></span><span class="in-rt">about ${m}</span></div>`).join("")}</div>
 <div class="wc"><p style="margin:0 0 8px">The exam uses exercises you haven't done yet. If nothing new is left for a part, it uses the ones you did longest ago and tells you.</p><p style="margin:0">You can pause at any time and continue later. You see your answers and scores only at the end.</p></div>
 ${low?`<div class="wc warn"><p style="margin:0">You have ${Math.max(0,QT.limit-QT.used)} AI requests left today, and a Full Exam can need up to ${FX_AI}. You can still start. If they run out, your writing and speaking are saved, and you can have them marked after ${aiReset()} (your time).</p></div>`:""}
 <button class="btn${open?" alt":""}" id="fxs">${open?"Start a new exam instead":"Start the exam"}</button>
 ${hs.length?`<div>${secHead("Your results","")}<div class="lc" style="margin-top:10px">${hs.map(k=>{const x=H[k],last=c&&!open&&String(c.id)===k,sub=`${fxWhen(k)} \u00B7 R ${fxB(x.R)} \u00B7 L ${fxB(x.L)} \u00B7 W ${fxB(x.W)} \u00B7 S ${fxB(x.S)}`;
   return last?listRow({n:x.n,title:"Full Exam "+x.n,sub,status:"done",band:fxB(x.O),attrs:'id="fxr"'}):`<div class="in-row" style="cursor:default"><span class="in-tx"><b>Full Exam ${x.n}</b><span>${esc(sub)}</span></span><span class="in-st">${fxB(x.O)}</span></div>`}).join("")}</div></div>`:""}</div>`;
 const g=id=>document.getElementById(id);
 if(open)g("fxc").onclick=()=>go(fxNext);
 if(g("fxr"))g("fxr").onclick=()=>go(fxNext);
 g("fxs").onclick=e=>{
  if(open&&!e.currentTarget.dataset.sure){e.currentTarget.dataset.sure=1;e.currentTarget.textContent=`Tap again to delete the paused Full Exam ${c.n}`;return}
  fxPut({id:Date.now(),n:Math.max(0,...hs.map(k=>H[k].n||0))+1,e:TED,st:"r",pick:{},res:{}});go(fxNext)};
}
function fxFail(){guard=false;
 app.innerHTML=`<div class="pg">${backHead("Full Exam","Something went wrong")}<div class="wc warn"><p style="margin:0">This part didn't load. Check your internet connection. Your exam is saved.</p></div><button class="btn" id="fxa">Try again</button></div>`;
 document.getElementById("fxa").onclick=()=>swap(fxNext);
}
const fxWait=m=>{app.innerHTML=`<div class="pg">${backHead("Full Exam","Please wait")}<div class="wc"><p class="muted" style="margin:0" role="status">${esc(m)}</p></div></div>`};
// The page before each part. It chooses the exercises, so that they are still new when the part starts.
async function fxNext(){
 const tok=GEN,c0=fxGet();
 if(!c0){fullExam();return}
 if(c0.st=="mark"){fxMark();return}
 if(c0.st=="done"){fxResults();return}
 const st=c0.st;fxWait("Loading\u2026");
 let c;
 try{await fxLoad(st);if(tok!==GEN)return;c=fxGet();if(!c||c.st!==st){fxNext();return}
  // choose again until the part has started (they may have been done meanwhile), or when the exercise no longer exists
  const q=c.pick[st];if(!q||!q.on&&!q.task||!fxItem(st,q)){c.pick[st]=fxPick(st);delete c.run;delete c.left;delete c.fill;delete c.txt;delete c.sp;fxPut(c)}
 }catch(e){if(tok===GEN)fxFail();return}
 const I=FXI[st],p=c.pick[st],cont=!!p.on;
 app.innerHTML=`<div class="pg">${backHead("Full Exam "+c.n+" \u00B7 "+I[1],I[0])}
 <div class="pb" role="progressbar" aria-label="Exam progress" aria-valuemin="0" aria-valuemax="${FXP.length}" aria-valuenow="${FXP.indexOf(st)}"><i style="width:${100*FXP.indexOf(st)/FXP.length}%"></i></div>
 <div class="wc"><p style="margin:0">${esc(I[2]())}</p></div>
 ${p.rep?`<div class="wc" style="border-color:var(--amber-line);background:var(--amber-50)"><p style="margin:0">${st=="r"||st=="l"?"There aren't enough new exercises left for you here, so some of these are ones you did longest ago.":"You have done every exercise of this kind, so this is the one you did longest ago."}</p></div>`:""}
 ${st[0]=="s"&&!lsRecOK()?`<div class="wc warn"><p style="margin:0">This browser can't turn speech into text, so you will say your answers aloud and then type them. Chrome on Android or Safari on iPhone can do it.</p></div>`:st[0]=="s"?`<p class="muted" style="margin:0;font-size:14px">If your browser asks to use the microphone, tap Allow. Only the words are scored, not pronunciation.</p>`:""}
 <button class="btn" id="fxg">${cont?"Continue":"Start"}</button></div>`;
 document.getElementById("fxg").onclick=()=>swap(()=>fxBegin(st));
}
async function fxBegin(st){
 const tok=GEN;let c=fxGet();
 if(!c||c.st!==st||!FXD||!c.pick[st]){fxNext();return}
 let p=c.pick[st];const ai=p.ai&&!p.task;
 if(ai){
  fxWait("Writing a new task for you\u2026 This can take up to 30 seconds.");
  p=await fxNew(st);c=fxGet();if(!c||c.st!==st)return;
  c.pick[st]=p;fxPut(c);if(tok!==GEN)return;
 }
 const T=fxItem(st,p);if(!T){fxFail();return}
 const old=p.rep&&ai; // the AI task failed, so an old exercise is used: tell the student first
 if(!p.on){p.on=1;fxPut(c)
  if(p.fx!=null)seenPut("fx",`${TED}:${p.fx}:${st}`,seenToday());else if(p.i!=null)seenMark(st,p.i)} // single Reading and Listening tasks are marked by seenTask when they open
 if(old){fxNext();return}
 scrollTo(0,0);
 if(st=="r"||st=="l"){
  D.tasks=T.tasks;D.q=T.q;
  const run=c.run,name=(st=="l"?"Listening \u00B7 ":"")+"Full Exam "+c.n;
  if(run){const items=runSet(st=="l"?"listening":"reading",run);if(items){S.name=name;runShow(run,items);return}}
  S.sec=st=="l"?"listening":"reading";S.name=name;S.scores=[];S.hist=[];S.level=null;S.noHard=false;S.noEasy=false;S.played={};S.items=build(1);startMod(1);return}
 if(st=="b"){bsRun(0,{T:{...T,name:"Full Exam "+c.n},fill:c.fill,left:c.left,done:(n,fill)=>fxDone("b",{n,fill})});fxSaver(x=>{x.fill=BS.fill;x.left=BS.left});return}
 if(st=="e"||st=="d"){fxWrite(st,T,c);return}
 const o={exam:1,eyebrow:`Full Exam ${c.n} \u00B7 ${FXI[st][0]}`,intro:T.situation,from:c.sp,step:(i,res)=>{const x=fxGet();if(x&&x.st===st){x.sp={i,res};fxPut(x)}}};
 if(st=="sr")asRepeat({sentences:T.sentences},null,{...o,clips:T.audio,done:(avg,res)=>fxDone("sr",{avg,said:res.map(x=>x?x.said:null)})});
 else{const tts=!T.questions[0].audio;asInterview({questions:tts&&!prCanSay()?T.questions.map(q=>({...q,read:1})):T.questions},null,{...o,tts,done:res=>fxDone("si",{a:T.questions.map((_,j)=>res[j]&&res[j].a?{a:res[j].a}:{a:"",score:0})})})}
 fxSaver(()=>{}); // every finished sentence or answer is already saved by step()
}
// E-mail and Academic Discussion in exam mode: only the task, the clock and the text box. At 0:00 the text is handed in.
function fxWrite(st,T,c){
 const tok=GEN,em=st=="e",full=(em?EML:DSC).minutes*60;let left=c.left!=null?c.left:full,over=false;
 const post=(p,prof)=>`<div class="ds-post${prof?" prof":""}"><div class="ds-who"><span class="ds-av">${esc((p.name||"?").replace(/^(Dr|Prof(essor)?)\.?\s+/i,"").charAt(0))}</span><b>${esc(p.name||"")}</b>${prof?'<span class="ds-tag">Professor</span>':""}</div><p class="em-text" style="margin:0">${esc(p.text||"")}</p></div>`;
 app.innerHTML=`<div class="bar bs-bar"><span>Full Exam ${c.n} \u00B7 ${FXI[st][0]}</span><span class="timer" id="t">${fmt(left)}</span></div>
 <div class="card" style="margin-top:12px">${em?`<p class="em-sit">${esc(T.situation)}</p><p style="margin:0 0 6px"><b>${esc(T.task)}</b></p><ul class="em-pts">${T.points.map(p=>`<li>${esc(p)}</li>`).join("")}</ul>`:post(T.professor||{},true)+(T.students||[]).map(s=>post(s)).join("")}</div>
 <label class="eyebrow" for="emta">${em?"YOUR E-MAIL":"YOUR RESPONSE"}</label>
 <textarea id="emta" class="em-ta" maxlength="4000" spellcheck="false" autocomplete="off"></textarea>
 <div class="em-info"><span id="emwc"></span></div>
 <div class="row"><button class="btn alt" id="bk">Pause</button><button class="btn" id="fxh">Hand in</button></div>`;
 const ta=document.getElementById("emta"),wc=document.getElementById("emwc"),hb=document.getElementById("fxh");ta.value=c.txt||"";
 const count=()=>{const n=emCount(ta.value);wc.textContent=n+(em?n==1?" word":" words":" / 120 words")};count();
 const hand=()=>{if(over)return;over=true;fxDone(st,{text:ta.value.trim()})};
 guard="full exam";fxSaver(x=>{x.txt=ta.value;x.left=left});
 let tm=null;ta.addEventListener("input",()=>{count();if(hb.dataset.sure){delete hb.dataset.sure;hb.textContent="Hand in"}clearTimeout(tm);tm=setTimeout(()=>{if(tok===GEN&&!over)FXS.f()},1500)});
 wClock(left,tok,()=>over,l=>{left=l;if(l==60)srSay("One minute left.");if(!l)hand()});
 document.getElementById("bk").onclick=goBack;
 hb.onclick=()=>{if(emCount(ta.value)<20&&!hb.dataset.sure){hb.dataset.sure=1;hb.textContent="Very short. Tap again to hand in";return}hand()};
}

// ----- marking -----
// The answers the AI still has to mark: [part, number of the interview answer]. Too short to mark = 0 points, without the AI.
const fxShort=t=>lsWords(t).length<5||String(t||"").length<20;
const fxTodo=c=>[...["e","d"].filter(k=>c.res[k]&&c.res[k].score==null).map(k=>[k]),...((c.res.si||{}).a||[]).map((x,j)=>["si",j,x]).filter(x=>x[2].score==null).map(x=>x.slice(0,2))];
async function fxMarkOne(id,k,j){
 const c=fxGet();if(!c||c.id!==id)return;
 const T=fxItem(k,c.pick[k]),x=k=="si"?c.res.si.a[j]:c.res[k],text=x.text||x.a||"";let r;
 if(!T||fxShort(text))r={score:0,feedback:text?"This answer is too short to score.":"There was no answer."};
 else if(k=="si"){const q=T.questions[j];r=await callAI({task:"speakcheck",question:q.q.slice(0,500),answer:text.slice(0,2000),lang:GRLANG=="ru"?"ru":"en"})}
 else if(k=="e")r=await callAI({task:"email",question:(T.situation+"\n"+T.task+"\n"+T.points.map(p=>"- "+p).join("\n")).slice(0,2000),answer:text.slice(0,4000),model:(T.sample||"").slice(0,2000),lang:GRLANG});
 else{const P=T.professor||{};r=await callAI({task:"discussion",question:(`Professor ${P.name||""}: ${P.text||""}\n`+(T.students||[]).map(s=>`${s.name}: ${s.text}`).join("\n")).slice(0,3000),answer:text.slice(0,4000),model:(((T.samples||[])[0]||{}).text||"").slice(0,2500),lang:GRLANG})}
 if(!r||typeof r.score!="number")throw new Error("empty");
 const n=fxGet();if(!n||n.id!==id)return; // read again: another answer may have been marked meanwhile
 Object.assign(k=="si"?n.res.si.a[j]:n.res[k],{score:r.score,fb:r.feedback||"",...(r.corrected?{fix:r.corrected}:{}),...(r.better?{fix:r.better}:{})});fxPut(n);
}
let FXW=null; // the marking that is running now, so that coming back to this page doesn't start it twice
async function fxMark(){
 const tok=GEN,c=fxGet();
 app.innerHTML=`<div class="pg">${backHead("Full Exam "+c.n,"Marking your answers")}<div class="wc"><p style="margin:0" role="status">The AI is reading your writing and your interview answers. <b id="fxl"></b></p><p class="muted" style="margin:8px 0 0">This can take up to two minutes. Your answers are saved.</p></div></div>`;
 const paint=()=>{const x=fxGet(),e=document.getElementById("fxl");if(e&&x)e.textContent=`${6-fxTodo(x).length} of 6 done.`};paint();
 if(!FXW)FXW=(async()=>{
  try{await Promise.all([loadFX(),loadEM(),loadDS(),loadSP()])}catch(e){return}
  const jobs=fxTodo(c);let stop=false;
  const lane=async()=>{while(jobs.length&&!stop){const [k,j]=jobs.shift();try{await fxMarkOne(c.id,k,j)}catch(e){if(e&&(e.message=="limit"||e.message=="auth"))stop=true}paint()}};
  await Promise.all([lane(),lane()]);
 })().finally(()=>{FXW=null});
 await FXW;
 const n=fxGet();if(n&&n.id===c.id&&n.st=="mark"){n.st="done";fxPut(n);fxStore(n)}
 if(tok===GEN)swap(fxNext);
}
// The bands of an exam. Writing and Speaking need every part marked; the overall band needs all four sections.
function fxBands(c){
 const r=c.res,sec=x=>x?testBand({s:x.s,level:x.level}):null,up=v=>Math.min(6,Math.max(1,v+1)),si=(r.si||{}).a||[];
 const siAvg=si.length&&si.every(x=>x.score!=null)?Math.round(10*si.reduce((a,x)=>a+x.score,0)/si.length)/10:null;
 const R=sec(r.r),L=sec(r.l),W=r.b&&r.e&&r.d&&r.e.score!=null&&r.d.score!=null?half((rawBand(5*r.b.n)+up(r.e.score)+up(r.d.score))/3):null,S4=r.sr?spkBand(r.sr.avg,siAvg):null;
 return {R,L,W,S:S4,O:[R,L,W,S4].every(x=>x!=null)?half((R+L+W+S4)/4):null,siAvg};
}
// Keeps the bands in the list of results, and the Writing and Speaking scores for the TOEFL estimate (js/home.js)
function fxStore(c){
 const b=fxBands(c),o=fxAll();o.h=o.h&&typeof o.h=="object"?o.h:{};o.h[c.id]={n:c.n,R:b.R,L:b.L,W:b.W,S:b.S,O:b.O};lsSet("toefl_full",JSON.stringify(o));xNote("fx");
 const d=wRaw(),put=(k,v)=>{if(v==null)return;d[k]=d[k]&&typeof d[k]=="object"?d[k]:{};d[k]["f:"+c.id]=v};
 put("bs",c.res.b&&c.res.b.n);put("em",c.res.e&&c.res.e.score);put("ds",c.res.d&&c.res.d.score);put("spr",c.res.sr&&c.res.sr.avg);put("spi",b.siAvg);
 lsSet("toefl_writing",JSON.stringify(d));xNote("w");
}

// ----- results -----
async function fxResults(){
 const tok=GEN,c=fxGet();fxWait("Loading your results\u2026");
 let ok=true;try{for(const k of ["b","e","sr","d"])await fxLoad(k)}catch(e){ok=false}
 if(tok!==GEN)return;
 const b=fxBands(c),r=c.res,left=fxTodo(c).length,it=k=>ok&&c.pick[k]?fxItem(k,c.pick[k]):null,raw=x=>`${x.s[0].r+x.s[1].r} of ${x.s[0].t+x.s[1].t} correct`;
 const row=(k,t,band,sub)=>`<div class="in-row" style="cursor:default"><span class="in-tx"><b>${t}</b><span style="white-space:normal">${sub}</span></span><span class="${band==null?"in-st amb":"in-st"}">${band==null?"Not marked":fxB(band)}</span></div>`;
 const pts=x=>x.score==null?"not marked yet":x.score+" / 5";
 const box=(t,s,body)=>`<details class="wc"><summary><b>${t}</b> \u00B7 ${s}</summary><div style="margin-top:10px">${body}</div></details>`;
 const ans=(x,fixT)=>`<p class="lb" style="margin:0">Your answer</p><p class="em-text" style="margin:4px 0 10px">${esc(x.text||x.a||"No answer")}</p>${x.fb?`<p style="margin:0 0 10px">${esc(x.fb)}</p>`:""}${x.fix?`<details class="ga"><summary>${fixT}</summary><div class="em-text" style="margin-top:6px">${esc(x.fix.replace(/\\n/g,"\n"))}</div></details>`:""}`;
 const smp=t=>t?`<details class="ga" style="margin:10px 0 0"><summary>Sample answer</summary><div class="em-text" style="margin-top:6px">${wrap(t)}</div></details>`:"";
 const B=it("b"),E=it("e"),Ds=it("d"),Q=it("sr"),I=it("si");
 app.innerHTML=`<div class="pg">${backHead("TOEFL \u00B7 Mock exam","Full Exam "+c.n,"Finished exam \u00B7 started "+fxWhen(c.id))}
 <div class="wc" style="text-align:center"><p class="lb" style="margin:0">Overall estimate</p><p style="margin:6px 0 0"><b class="big">${fxB(b.O)}</b> / 6</p>${b.O==null?`<p class="muted" style="margin:6px 0 0">It appears when all your answers are marked.</p>`:""}</div>
 ${left?`<div class="wc warn"><p style="margin:0 0 10px">${left==1?"One answer isn't":left+" answers aren't"} marked yet, because the AI was not available or today's allowance is used up. ${left==1?"It is":"They are"} saved.</p><button class="btn" id="fxm">Mark the rest now</button></div>`:""}
 <div class="lc">${row("r","Reading",b.R,raw(r.r))}${row("l","Listening",b.L,raw(r.l))}${row("w","Writing",b.W,`Sentences ${r.b.n} / 10 \u00B7 E-mail ${pts(r.e)} \u00B7 Discussion ${pts(r.d)}`)}${row("s","Speaking",b.S,`Repeat ${r.sr.avg} / 5 \u00B7 Interview ${b.siAvg==null?"not marked yet":b.siAvg+" / 5"}`)}</div>
 <div>${secHead("Review your answers","")}</div>
 <div class="lc"><button class="in-row in-lk" data-rv="r">${inIcon("doc","mi in-ic")}<span class="in-tx"><b>Reading mistakes</b></span>${inIcon("go","in-chev")}</button><button class="in-row in-lk" data-rv="l">${inIcon("head","mi in-ic")}<span class="in-tx"><b>Listening mistakes</b></span>${inIcon("go","in-chev")}</button></div>
 ${ok?"":`<div class="wc warn"><p style="margin:0">The exercises didn't load, so some details are missing. Check your connection and open this page again.</p></div>`}
 ${B?box("Build a Sentence",r.b.n+" / 10",B.items.map((x,i)=>{const good=bsOk(x,r.b.fill[i]||[]);return `<p style="margin:0 0 8px"><span class="${good?"ok":"warn"}">${good?"\u2713":"\u2717"}</span> ${esc(x.answer)}</p>`}).join("")):""}
 ${E?box("E-mail",pts(r.e),`<p style="margin:0 0 10px">${esc(E.situation)}</p>`+ans(r.e,"Show your e-mail with mistakes fixed")+smp(E.sample)):""}
 ${Ds?box("Academic Discussion",pts(r.d),`<p style="margin:0 0 10px">${esc((Ds.professor||{}).text||"")}</p>`+ans(r.d,"Show your response with mistakes fixed")+smp(((Ds.samples||[])[0]||{}).text)):""}
 ${Q?box("Listen and Repeat",r.sr.avg+" / 5",Q.sentences.map((t,j)=>`<p style="margin:0 0 8px"><b>${esc(t)}</b><br><span class="muted">${r.sr.said[j]==null?"skipped":"You said: "+esc(r.sr.said[j]||"nothing was heard")}</span></p>`).join("")):""}
 ${I?box("Interview",b.siAvg==null?"not marked yet":b.siAvg+" / 5",I.questions.map((q,j)=>`<div style="margin:0 0 16px"><p style="margin:0 0 6px"><b>${j+1}. ${esc(q.q)}</b> \u00B7 ${pts(r.si.a[j])}</p>${ans(r.si.a[j],"A stronger version of your answer")}${smp(q.sample)}</div>`).join("")):""}
 <p class="muted" style="margin:0;font-size:14px">Unofficial. The AI marks writing and speaking, so it can be wrong. Speaking uses the words you said, not your pronunciation. A Reading or Listening section with the easier Module 2 is capped at ${EASY_CAP.toFixed(1)}. The overall band is the average of the four sections.</p>
 <button class="btn alt" id="bk">Back</button></div>`;
 document.getElementById("bk").onclick=goBack;
 const m=document.getElementById("fxm");if(m)m.onclick=()=>swap(fxAgain);
 app.querySelectorAll("[data-rv]").forEach(x=>x.onclick=()=>go(()=>fxReview(x.dataset.rv)));
}
// "Mark the rest now"
function fxAgain(){const c=fxGet();if(c&&fxTodo(c).length){c.st="mark";fxPut(c);fxMark()}else fxNext()}
// The normal results page of Reading / Listening, with the mistakes and AI explanations
async function fxReview(st){
 const tok=GEN,c=fxGet();fxWait("Loading\u2026");
 try{await fxLoad(st)}catch(e){if(tok===GEN){fxWait("The exercises didn't load. Go back and try again.")}return}
 if(tok!==GEN)return;
 const T=fxItem(st,c.pick[st]),x=c.res[st];
 if(!T){fxWait("These exercises have changed since your exam, so they can't be shown.");return}
 D.tasks=T.tasks;D.q=T.q;
 resultsPage({sec:st=="l"?"listening":"reading",scores:x.s,level:x.level,fx:1,hist:[{mod:1,items:build(1),ans:x.h[0]||[]},{mod:2,items:build(2,x.level),ans:x.h[1]||[]}]});
}
window.addEventListener("pagehide",()=>fxSnap());
