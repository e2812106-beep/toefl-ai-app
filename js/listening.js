// TOEFL tab: Listening tests. They use the same exam engine as Reading (js/exam.js):
// two modules, Module 1 decides easy or hard Module 2, one timer per module, results and AI explanations.
// What is different here: each task has an audio file that plays ONCE, the clock stops while it plays,
// and students can't go back to an earlier question (like the real exam).
// ===== LISTENING =====
const LTYPES={response:"Listen and choose a response",conversation:"Listen to a conversation",announcement:"Listen to an announcement",talk:"Listen to an academic talk"};
let LALL=null,LERR="";
// Audio files live in the audio/ folder. Each task's "audio" field holds the file name, like test1/m1-conv1.mp3.
// A full web address (starting with http) also works.
const audioSrc=a=>/^https?:\/\//i.test(a)?a:"audio/"+a.split("/").map(encodeURIComponent).join("/");
// Reads tests/listening.json (only the first time Listening is opened). getTests() is in js/sheet.js.
async function loadListening(){
 if(LALL)return LALL;
 if(!LISTEN.file){LALL={tasks:[],q:[]};LERR="";return LALL}
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),SHEET_WAIT_SECONDS*1000);
 try{
  const J=await getTests(LISTEN.file,stop.signal);
  const tasks=J.tasks.map((r,i)=>{
   const type=(r.type||"").toLowerCase();
   if(!r.task_id||!LTYPES[type]||!r.audio)throw new Error("listening.json, task "+(i+1)+": needs task_id, audio and a type of response, conversation, announcement or talk.");
   return {id:r.task_id,test:r.test_id||"",module:r.module,level:(r.level||"all").toLowerCase(),type,title:r.title||LTYPES[type],audio:r.audio,text:r.transcript||""}});
  const ids=tasks.map(t=>t.id);
  const q=J.questions.map((r,i)=>{
   const o=[r.option_a,r.option_b,r.option_c,r.option_d];
   if(!ids.includes(r.task_id)||o.some(x=>!x)||!/^[ABCD]$/i.test(r.correct))throw new Error("listening.json, question "+(i+1)+": needs a task_id that exists in tasks, four options and a correct letter (A–D).");
   return {task:r.task_id,q:r.question||"Choose the best answer.",opts:o,kind:"",correct:r.correct.toUpperCase()}});
  LALL={tasks,q};LERR="";
 }catch(e){LERR=stop.signal.aborted?"The Listening tests took too long to load. Check your connection and try again.":e.message||"Could not load the Listening tests.";return null}
 finally{clearTimeout(timer)}
 return LALL;
}
async function listenTests(){rs("listenTests");
 const tok=GEN;
 app.innerHTML=`<h1>Listening tests</h1><p class="muted">Loading…</p>`;
 const L=await loadListening();if(tok!==GEN)return;
 const names=L?[...new Set(L.tasks.map(t=>t.test).filter(Boolean))]:[];
 app.innerHTML=`<h1>Listening tests</h1>
 <div class="card"><svg class="mi" aria-hidden="true" style="width:20px;height:20px;vertical-align:-4px"><use href="#i-head"/></svg> Use headphones. Each recording plays <b>only once</b>, like in the real exam.</div>
 ${LERR?`<div class="card warn">${esc(LERR)}</div>`:""}
 ${names.length?names.map((n,i)=>{const m=n.match(/\d+/);return mcard(`data-i="${i}"`,m&&m[0].length<3?m[0]:"head",n,"")}).join(""):L?'<div class="card">No listening tests yet.</div>':""}
 <div class="row"><button class="btn alt" id="hm">Back</button>${L?"":`<button class="btn" id="re">Try again</button>`}</div>`;
 app.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const nm=names[+b.dataset.i];go(()=>lIntro(nm))});
 document.getElementById("hm").onclick=goBack;
 if(!L)document.getElementById("re").onclick=()=>swap(listenTests);
}
function lIntro(name){
 if(!LALL){swap(listenTests);return}
 D.tasks=LALL.tasks.filter(t=>t.test==name);D.q=LALL.q;S.sec="listening";
 // Module 1 and an easy Module 2 are needed. The hard Module 2 is optional: without it, everyone gets the easy one.
 // Module 1 and at least one version of Module 2 (easy or hard) are needed. With only one version, everyone gets that one.
 const noHard=!build(2,"hard").length,noEasy=!build(2,"easy").length;
 const empty=[!build(1).length&&"Module 1",noHard&&noEasy&&"Module 2"].filter(Boolean);
 app.innerHTML=`<h1>${esc(name)} · Listening</h1>
 <p>Module 1 is the same for everyone. Your result decides whether Module 2 is easier or harder. Each recording plays once, then you answer its questions. You can't go back to an earlier question.</p>
 <div class="card"><b>${LISTEN.minutes[0]} min</b> for Module 1 · <b>${LISTEN.minutes[1]} min</b> for Module 2<br>
 <span class="muted">The clock stops while a recording plays, so this is your time for answering. Use headphones.</span></div>
 ${(noHard||noEasy)&&!empty.length?`<div class="card"><span class="muted">This test has only the ${noHard?"easy":"hard"} version of Module 2, so everyone gets that one.</span></div>`:""}
 ${empty.length?`<div class="card warn"><b>This test isn't ready yet.</b><p style="margin:6px 0 0">These parts have no questions: ${empty.join(", ")}.</p><p class="muted" style="margin:6px 0 0">For the teacher: check the module (1 or 2) and level (all, easy or hard) fields for this test in tests/listening.json.</p></div>`:""}
 <div class="row"><button class="btn alt" id="hm">Back</button>${empty.length?"":`<button class="btn" id="go">Start Module 1</button>`}</div>`;
 document.getElementById("hm").onclick=goBack;
 if(!empty.length)document.getElementById("go").onclick=()=>{S.sec="listening";S.name="Listening · "+name;S.scores=[];S.hist=[];S.level=null;S.noHard=false;S.noEasy=false;S.played={};S.items=build(1);go(()=>startMod(1))};
}
// One screen of a Listening module. Called by show() in js/exam.js.
function lShow(){
 const it=S.items[S.i],t=it.t,last=S.i==S.items.length-1,sel=S.ans[S.i];
 const bar=`<div class="bar"><span>Listening · Module ${S.mod} · Question ${S.i+1} of ${S.items.length}</span><span class="timer" id="t">${fmt(Math.max(S.left,0))}</span></div>`;
 if(!S.played[t.id]){
  // The recording for this task hasn't been played yet: show the Play button first.
  app.innerHTML=`${bar}<div class="card" style="margin-top:14px;text-align:center">${t.title!=LTYPES[t.type]?`<p class="muted" style="margin:0 0 4px">${esc(LTYPES[t.type])}</p>`:""}<h2 style="margin:0 0 14px">${esc(t.title)}</h2>
  <div id="lp"><button class="btn" id="pl"><svg class="mi" aria-hidden="true" style="width:18px;height:18px;vertical-align:-3px;fill:currentColor"><use href="#i-play"/></svg> Play the recording</button>
  <p class="muted" style="margin:12px 0 0">It plays once. You can't pause or replay it.</p></div></div>`;
  document.getElementById("pl").onclick=()=>lPlay(t);
  return;
 }
 app.innerHTML=`${bar}<p class="muted" style="margin:14px 0 0">${esc(LTYPES[t.type])}</p><div class="q">${esc(it.q.q)}</div>
 ${it.q.opts.map((o,k)=>`<button class="opt${sel===k?" sel":""}" data-k="${k}"><b>${"ABCD"[k]}.</b> ${esc(o)}</button>`).join("")}
 <div class="row"><button class="btn" id="nx" ${sel==null?"disabled":""}>${last?"Finish module":"Next"}</button></div>
 ${sel==null?'<p class="muted">Choose an answer to continue.</p>':""}`;
 app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{S.ans[S.i]=+b.dataset.k;lShow()});
 document.getElementById("nx").onclick=()=>{if(last)endMod();else{S.i++;lShow()}};
}
// Plays a task's recording once. The module clock is paused while it plays.
function lPlay(t){
 const box=document.getElementById("lp"),tok=GEN,a=new Audio(audioSrc(t.audio));
 box.innerHTML=`<p style="margin:0"><b>Playing…</b> Listen carefully.</p><div style="height:8px;background:var(--line);border-radius:4px;overflow:hidden;margin-top:12px"><div id="lb" style="width:0;height:100%;background:var(--teal)"></div></div>`;
 S.paused=true;S.audio=a;
 const stillHere=()=>tok===GEN&&S.audio===a&&document.getElementById("lp");
 a.ontimeupdate=()=>{if(!stillHere()){a.pause();if(S.audio===a){S.audio=null;S.paused=false}return}const b=document.getElementById("lb");if(b&&a.duration)b.style.width=(100*a.currentTime/a.duration)+"%"};
 a.onended=()=>{if(!stillHere())return;S.paused=false;S.audio=null;S.played[t.id]=1;lShow()};
 const fail=()=>{if(!stillHere())return;a.pause();S.paused=false;S.audio=null;
  box.innerHTML=`<p class="warn" style="margin:0 0 12px">The recording couldn't play. Check your connection.</p><button class="btn" id="pl">Try again</button>`;
  document.getElementById("pl").onclick=()=>lPlay(t)};
 a.onerror=fail;
 a.play().catch(e=>{if(e&&e.name!="AbortError")fail()});
}
// Stops a recording that is still playing (for example when time runs out).
function lStop(){if(S.audio){S.audio.pause();S.audio=null}S.paused=false}
