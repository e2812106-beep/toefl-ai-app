// TOEFL tab: Listening tests. They use the same exam engine as Reading (js/exam.js):
// two modules, Module 1 decides easy or hard Module 2, results and AI explanations.
// What is different here (like the real exam): each task has an audio file that plays ONCE, there is no module clock
// but each question has its own countdown (20 or 30 seconds, LISTEN.seconds in js/settings.js) that starts after the
// recording, and students can't go back to an earlier question. When a question's time runs out, the next one opens.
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
// Listening tests grid (design-inner-screens, screen 02). Tests are grouped by their Module 2 (read from
// tests/listening.json, so new tests sort themselves): Adaptive = both an easy and a hard Module 2, like the real exam;
// Standard = only an easy one; Advanced = only a hard one.
// A tile is green with the band of its latest run in P (name "Listening · Test 5"), amber with "M1"/"M2" when the test
// is paused in that module (toefl_run, js/exam.js), or white when not done.
// lsQn: the number of questions a student answers in a test, one number per route (Module 1 + easy, Module 1 + hard).
const lsQn=(L,n)=>{const c=(m,l)=>{const ids=L.tasks.filter(t=>t.test==n&&t.module==m&&(!l||t.level==l||t.level=="all")).map(t=>t.id);return L.q.filter(q=>ids.includes(q.task)).length};
 const m1=c("1"),r=["easy","hard"].map(l=>c("2",l)).filter(x=>x);return r.length?r.map(x=>m1+x):[m1]};
async function listenTests(){rs("listenTests");
 const tok=GEN;
 const head=sub=>backHead("TOEFL \u00B7 Mock exam","Listening",sub);
 app.innerHTML=`<div class="pg">${head("Loading\u2026")}</div>`;
 const L=await loadListening();if(tok!==GEN)return;
 const num=n=>{const m=String(n).match(/\d+/);return m?+m[0]:1e9};
 const names=L?[...new Set(L.tasks.map(t=>t.test).filter(Boolean))].sort((a,b)=>num(a)-num(b)):[]; // Test 4 sits between 3 and 5
 const last={};for(const x of P){if(!pNow(x))continue;const n=x.name.startsWith("Listening \u00B7 ")?x.name.slice(12):"";if(names.includes(n)&&(!last[n]||x.d>=last[n].d))last[n]=x}
 const bands=Object.values(last).map(testBand),done=bands.length;
 const sub=names.length?`${names.length} tests \u00B7 ${done?`${done} done \u00B7 average band ${bandTxt(half(bands.reduce((a,b)=>a+b,0)/done))}`:"none done yet"}`:"";
 const has=(n,l)=>L.tasks.some(t=>t.test==n&&t.module=="2"&&t.level==l),hard=n=>has(n,"hard")&&!has(n,"easy"),both=n=>has(n,"hard")&&has(n,"easy"),pr=runGet("listening"); // pr: the paused Listening test, if any
 const group=(title,list,m2)=>{if(!list.length)return"";
  const qs=[...new Set(list.flatMap(n=>lsQn(L,n)))].sort((a,b)=>a-b),qt=qs.length>1?`${qs[0]}\u2013${qs[qs.length-1]}`:qs[0];
  return `<div style="display:flex;flex-direction:column;gap:10px">${secHead(title,`${qt} questions \u00B7 ${m2}`)}<div class="in-tiles">${list.map(n=>{const m=n.match(/\d+/),x=last[n],pz=pr&&pr.test===n;
   return testTile({n:m?m[0]:n,status:pz?"paused":x?"done":"new",chip:pz?"M"+pr.mod:"",band:x?bandTxt(testBand(x)):"",attrs:`data-i="${names.indexOf(n)}"`})}).join("")}</div></div>`};
 app.innerHTML=`<div class="pg">${head(sub)}
 <div class="in-tip"><svg class="mi" aria-hidden="true"><use href="#i-head"/></svg><p>Use headphones. Each clip plays <b>once</b>, like the real exam.</p></div>
 ${LERR?`<div class="wc warn"><p>${esc(LERR)}</p>${L?"":`<button class="btn" id="re" style="margin-top:10px">Try again</button>`}</div>`:""}
 ${names.length?group("Adaptive",names.filter(both),"routed Module 2")+group("Standard",names.filter(n=>!hard(n)&&!both(n)),"easier Module 2")+group("Advanced",names.filter(hard),"harder Module 2")
  +`<div class="in-leg"><span><i class="ok"></i>Done, with band</span><span><i class="amb"></i>Paused (M1 / M2)</span><span><i></i>New</span></div>`:L?'<div class="wc"><p>No listening tests yet.</p></div>':""}</div>`;
 app.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const nm=names[+b.dataset.i];go(()=>lIntro(nm))});
 if(!L)document.getElementById("re").onclick=()=>swap(listenTests);
}
function lIntro(name){
 if(!LALL){swap(listenTests);return}
 D.tasks=LALL.tasks.filter(t=>t.test==name);D.q=LALL.q;S.sec="listening";
 const pr=runOf("listening",name); // a paused run of this test (js/exam.js)
 // Module 1 and at least one version of Module 2 (easy or hard) are needed. With only one version, everyone gets that one.
 const noHard=!build(2,"hard").length,noEasy=!build(2,"easy").length;
 const empty=[!build(1).length&&"Module 1",noHard&&noEasy&&"Module 2"].filter(Boolean);
 app.innerHTML=`<h1>${esc(name)} · Listening</h1>
 <p>Module 1 is the same for everyone. Your result decides whether Module 2 is easier or harder. Each recording plays once, then you answer its questions. You can't go back to an earlier question.</p>
 <div class="card"><b>${LISTEN.seconds.other} seconds</b> for each question · <b>${LISTEN.seconds.talk} seconds</b> for questions about an academic talk<br>
 <span class="muted">Like the real exam, there is no module clock. Each question has its own countdown, which starts after its recording has played. When the time runs out, the next question opens. Use headphones.</span></div>
 ${(noHard||noEasy)&&!empty.length?`<div class="card"><span class="muted">This test has only the ${noHard?"easy":"hard"} version of Module 2, so everyone gets that one.</span></div>`:""}
 ${empty.length?`<div class="card warn"><b>This test isn't ready yet.</b><p style="margin:6px 0 0">These parts have no questions: ${empty.join(", ")}.</p><p class="muted" style="margin:6px 0 0">For the teacher: check the module (1 or 2) and level (all, easy or hard) fields for this test in tests/listening.json.</p></div>`:""}
 ${pr&&!empty.length?runCard(pr):""}
 <div class="row"><button class="btn alt" id="hm">Back</button>${empty.length?"":pr?`<span style="display:flex;gap:8px"><button class="btn alt" id="go">Start again</button><button class="btn" id="rc">Continue</button></span>`:`<button class="btn" id="go">Start Module 1</button>`}</div>`;
 document.getElementById("hm").onclick=goBack;
 if(pr&&!empty.length)document.getElementById("rc").onclick=()=>runResume("listening");
 if(!empty.length)document.getElementById("go").onclick=()=>{if(pr)runPut("listening",null);S.sec="listening";S.name="Listening · "+name;S.scores=[];S.hist=[];S.level=null;S.noHard=false;S.noEasy=false;S.played={};S.items=build(1);go(()=>startMod(1))};
}
// One screen of a Listening module. Called by show() in js/exam.js.
function lShow(){
 const it=S.items[S.i],t=it.t,last=S.i==S.items.length-1,sel=S.ans[S.i];
 if(!S.played[t.id]){S.paused=true;S.qAt=-1;S.left=lSec(it)} // recording not heard yet: the countdown waits (S.paused)
 else{if(S.qAt!==S.i){S.qAt=S.i;S.left=lSec(it);S.end=Date.now()+S.left*1000}S.paused=false} // a new question: its own countdown starts now
 const bar=xHead();
 if(!S.played[t.id]){
  // The recording for this task hasn't been played yet: show the Play button first.
  app.innerHTML=`${bar}<div class="card" style="margin-top:14px;text-align:center">${t.title!=LTYPES[t.type]?`<p class="muted" style="margin:0 0 4px">${esc(LTYPES[t.type])}</p>`:""}<h2 style="margin:0 0 14px">${esc(t.title)}</h2>
  <div id="lp"><button class="btn" id="pl"><svg class="mi" aria-hidden="true" style="width:18px;height:18px;vertical-align:-3px;fill:currentColor"><use href="#i-play"/></svg> Play the recording</button>
  <p class="muted" style="margin:12px 0 0">It plays once. You can't pause or replay it.</p></div></div>`;
  document.getElementById("pl").onclick=()=>lPlay(t);document.getElementById("xc").onclick=goBack;
  return;
 }
 app.innerHTML=`${bar}<p class="muted" style="margin:14px 0 0">${esc(LTYPES[t.type])} \u00B7 ${lSec(it)} seconds for this question</p><div class="q">${esc(it.q.q)}</div>
 ${it.q.opts.map((o,k)=>`<button class="opt${sel===k?" sel":""}" data-k="${k}"><b>${"ABCD"[k]}.</b> ${esc(o)}</button>`).join("")}
 ${sel==null?'<p class="muted">Choose an answer to continue.</p>':""}
 <div class="xb" id="xb"><button class="btn" id="nx" ${sel==null?"disabled":""}>${last?"Finish module":"Next"}</button></div>`;
 document.getElementById("xc").onclick=goBack;
 app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{S.ans[S.i]=+b.dataset.k;lShow()});
 document.getElementById("nx").onclick=()=>{if(last)endMod();else{S.i++;lShow()}};
}
// Plays a task's recording once. The question countdown waits while it plays (S.paused).
// A watchdog checks every 2 seconds that the recording is really moving: if the network drops and it stays stuck for
// about 10 seconds, the student sees "couldn't play" with Try again (plays it from the start) or Skip (go to the questions).
function lPlay(t){
 const box=document.getElementById("lp"),tok=GEN,a=new Audio(audioSrc(t.audio));
 box.innerHTML=`<p style="margin:0"><b>Playing\u2026</b> Listen carefully.</p><div style="height:8px;background:var(--line);border-radius:4px;overflow:hidden;margin-top:12px"><div id="lb" style="width:0;height:100%;background:var(--teal)"></div></div>`;
 seenTask(t); // js/seen.js
 S.paused=true;S.audio=a;srSay("Playing the recording.");
 let lastT=-1,still=0;
 const stillHere=()=>tok===GEN&&S.audio===a&&document.getElementById("lp");
 const wd=setInterval(()=>{if(!stillHere()){clearInterval(wd);return}if(a.currentTime!==lastT){lastT=a.currentTime;still=0;return}if((still+=2)>=10)fail()},2000);
 a.ontimeupdate=()=>{if(!stillHere()){a.pause();clearInterval(wd);if(S.audio===a)S.audio=null;return}const b=document.getElementById("lb");if(b&&a.duration)b.style.width=(100*a.currentTime/a.duration)+"%"};
 a.onended=()=>{clearInterval(wd);if(!stillHere())return;S.audio=null;S.played[t.id]=1;lShow()};
 const fail=()=>{clearInterval(wd);if(!stillHere())return;a.pause();S.audio=null; // S.paused stays true: the countdown hasn't started
  box.innerHTML=`<p class="warn" style="margin:0 0 12px">The recording couldn't play. Check your connection.</p><div class="row" style="justify-content:center;margin:0"><button class="btn alt" id="sk">Skip to the questions</button><button class="btn" id="pl">Try again</button></div>`;
  srSay("The recording couldn't play.");
  document.getElementById("pl").onclick=()=>lPlay(t);
  document.getElementById("sk").onclick=()=>{S.played[t.id]=1;lShow()}};
 a.onerror=fail;
 a.play().catch(e=>{if(e&&e.name!="AbortError")fail()});
}
// The countdown for one question: 30 seconds after an academic talk, 20 seconds for the others (LISTEN.seconds).
const lSec=it=>it&&it.t&&it.t.type=="talk"?LISTEN.seconds.talk:LISTEN.seconds.other;
// A question's time ran out (clockTick in js/exam.js): go to the next question, or finish the module after the last one.
// Whatever answer was chosen stays; no answer counts as wrong.
function lTimeUp(){if(S.i>=S.items.length-1)endMod();else{S.i++;srSay("Time is up. Next question.");lShow()}}
// Stops a recording that is still playing (for example when time runs out).
function lStop(){if(S.audio){S.audio.pause();S.audio=null}S.paused=false}
