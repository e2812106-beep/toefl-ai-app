// Today tab (home screen, word of the day), Profile tab, and My progress.
// Cards marked "Coming soon" are placeholders for features still to build (see ROADMAP.md).
const ico=(n,cls)=>`<svg class="mi${cls?" "+cls:""}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
// ----- TOEFL score estimate (1–6), worked out from results the app already saves -----
// Reading and Listening: Eldar's rubric (raw score out of 50 → band). A test's correct answers are scaled to 50.
// The easy Module 2 is capped at EASY_CAP (3.5), because the easy route can't reach the top scores. The Exam guide
// (exam-guide.json) says the easy route caps the score at "around 3.0 or 3.5"; the app uses the higher number.
// No cap when the test has no hard Module 2 at all (nh, saved by saveRun in js/exam.js): there the easy one is the only route.
// Writing: Build a Sentence uses the same rubric (10 questions → out of 50); E-mail and Discussion use the AI score 0–5 + 1.
// Speaking: every sentence and every interview answer is worth 5 points, as in the exam (7 + 4 = 11 answers), so a test's
// average is (7 × Listen and Repeat + 4 × Interview) / 11, and its band is that average + 1. Both parts must have a score.
// A section's band = the average of its last 3 results, rounded to 0.5 (like ETS rounds).
const BANDS=[[49,6],[46,5.5],[40,5],[38,4.5],[30,4],[20,3.5],[10,3],[6,2.5],[5,2],[3,1.5],[0,1]];
const rawBand=raw=>(BANDS.find(([m])=>raw>=m)||[0,1])[1];
const half=v=>Math.round(v*2)/2;
const bandTxt=b=>b==null?"–":b.toFixed(1);
const isListen=x=>/^Listening · /.test(x.name||"");
const EASY_CAP=3.5;
// Listening results saved before this change (12 Dec 2026) have no nh mark, but every easy Listening run then was a test without a hard Module 2.
const noHardRun=x=>!!x.nh||(isListen(x)&&x.d<1797094800000);
function testBand(x){const r=x.s[0].r+x.s[1].r,t=x.s[0].t+x.s[1].t;const b=rawBand(Math.round(50*r/t));return x.level=="easy"&&!noHardRun(x)?Math.min(b,EASY_CAP):b}
function writingResults(W=wRaw(),xt=(SY.xt&&SY.xt.w)||{}){
 const out=[]; // all editions: old tests' scores still count in the estimate
 for(const part of ["bs","em","ds"])for(const i in W[part]||{}){const v=W[part][i];if(typeof v!="number")continue;out.push({t:xt[part+"|"+i]||0,b:part=="bs"?rawBand(Math.round(50*v/10)):Math.min(6,Math.max(1,v+1))})}
 return out.sort((a,b)=>a.t-b.t);
}
// Band of a Speaking test from its two part averages (0–5 each); null when a part has no score yet
const spkBand=(r,q)=>typeof r=="number"&&typeof q=="number"?half(Math.min(6,Math.max(1,(7*r+4*q)/11+1))):null;
function speakingResults(W=wRaw(),xt=(SY.xt&&SY.xt.w)||{}){
 const out=[];
 for(const i in W.spr||{}){const b=spkBand(W.spr[i],(W.spi||{})[i]);if(b!=null)out.push({t:Math.max(xt["spr|"+i]||0,xt["spi|"+i]||0),b})}
 return out.sort((a,b)=>a.t-b.t);
}
// tests, wr, xt: another student's results, for the admin screen (js/admin.js); without them, the signed-in student's own.
function scores(tests=P,wr,xt){
 const avg=a=>a.length?half(a.reduce((s,x)=>s+x,0)/a.length):null,last3=a=>a.slice(-3);
 const ps=[...tests].sort((a,b)=>a.d-b.d);
 const R=last3(ps.filter(x=>!isListen(x)).map(testBand)),L=last3(ps.filter(isListen).map(testBand)),W=last3(writingResults(wr,xt).map(x=>x.b)),K=last3(speakingResults(wr,xt).map(x=>x.b));
 const sec={R:avg(R),L:avg(L),W:avg(W),S:avg(K)},have=["R","L","W","S"].filter(k=>sec[k]!=null);
 return {...sec,overall:have.length?half(have.reduce((s,k)=>s+sec[k],0)/have.length):null,n:have.length};
}
// ----- Exam goal (toefl_goal, synced as box "go") and "Continue where you left off" (toefl_last, synced as box "la") -----
const lsObj=k=>{try{const o=JSON.parse(localStorage.getItem(k)||"{}");return o&&typeof o=="object"&&!Array.isArray(o)?o:{}}catch(e){return {}}};
const goalGet=()=>{const g=lsObj("toefl_goal");return {date:/^\d{4}-\d\d-\d\d$/.test(g.date||"")?g.date:"",target:typeof g.target=="number"?g.target:null}};
function goalSet(g){const o={};if(g.date)o.date=g.date;if(g.target!=null)o.target=g.target;lsSet("toefl_goal",JSON.stringify(o));xNote("go")}
const daysLeft=d=>{const [y,m,dd]=d.split("-").map(Number),t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(y,m-1,dd)-t)/864e5)};
const longDate=d=>{const [y,m,dd]=d.split("-").map(Number);return new Date(y,m-1,dd).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})};
// v = ["pl", topic number, topic name] | ["gr", lesson id, lesson title, topic id] | ["em" or "ds", test index, title]. Saved as one piece.
function lastNote(v){lsSet("toefl_last",JSON.stringify({v}));xNote("la")}
// "Step 3 of 7 · Summary": the step where the student stopped (plAt in js/plan.js)
const plStep=n=>{const k=plAt(n);return `Step ${plNo(k)} of ${PLSEC.length} \u00B7 ${plName(k)}`};
// What the Continue card shows: the last activity if it isn't finished, otherwise the next 8-week plan topic.
function contInfo(){
 const v=lsObj("toefl_last").v,W=wDone();
 if(Array.isArray(v)){
  if(v[0]=="pl"&&PLAN_ON&&plProg(v[1])<PLSEC.length){const n=v[1],d=plProg(n);return {src:"8-week plan",sub:`Week ${Math.ceil(n/2)} \u00B7 Topic ${n}`,t:v[2]||`Topic ${n}`,p:d/PLSEC.length,st:plStep(n),go:()=>go(()=>planTopic(n))}}
  if(v[0]=="gr"){const r=grRec(v[1])||{},pr=(r.pr||[]).length,d=(r.o?1:0)+Math.min(2,pr)+(r.ok?1:0);if(d<4){const stg=d<1?"learn":d<3?"practice":"test";return {src:"Grammar",sub:"Grammar lesson",t:v[2],p:d/4,st:`Step ${d+1} of 4 \u00B7 ${["Learn","Practice 1","Practice 2","Mini-test"][d]}`,go:()=>go(()=>grLesson(v[3],v[1],stg))}}}
  if(v[0]=="fx"){const c=fxOpen();if(c)return {src:"Full Exam",sub:"Paused exam",t:"Full Exam "+c.n,p:FXP.indexOf(c.st)<0?1:FXP.indexOf(c.st)/FXP.length,st:c.st=="mark"?"Marking not finished":"Next: "+FXI[c.st][0],go:()=>go(fxNext),btn:"Continue"}}
  if(v[0]=="run"){const r=runOf(v[1],v[2]);if(r)return {src:v[1]=="listening"?"Listening":"Reading",sub:"Paused test",t:r.test,p:(r.mod-1)/2+(r.n?(r.i||0)/r.n/2:0),st:runLine(r),go:()=>runResume(v[1]),btn:"Continue"}}
  if((v[0]=="em"||v[0]=="ds")&&(W[v[0]]||{})[v[1]]==null&&(v[0]=="em"?emDrafts():dsDrafts())[v[1]]){const i=v[1],k=v[0];return {src:"Writing",sub:"Your draft is saved",t:v[2],p:null,st:"",go:()=>go(()=>(k=="em"?emRun:dsRun)(i))}}
 }
 const me=meGet();
 if(me.f=="en"){ // "English for myself": suggest grammar lessons instead of the TOEFL plan
  if(!Object.keys(GP).length){const f=meFirst(me);return {src:"",sub:"Your first lesson",t:f.t,p:null,st:"",go:()=>go(f.go),btn:"Start"}}
  return {src:"Grammar",sub:"Grammar",t:"Choose your next lesson",p:null,st:"",go:()=>go(grammar),btn:"Open Grammar"};
 }
 if(!PLAN_ON)return {src:"",sub:"TOEFL practice",t:"Try a Reading test",p:null,st:"",go:()=>go(savedTests),btn:"Open Reading tests"};
 let n=1;while(n<=16&&plProg(n)>=PLSEC.length)n++;
 if(n>16)return {src:"",sub:"8-week plan complete",t:"Try a full mock test",p:null,st:"",go:()=>go(mockMenu),btn:"Open mock exams"};
 const d=plProg(n);
 return {src:"8-week plan",sub:`Week ${Math.ceil(n/2)} \u00B7 Topic ${n}`,t:d?`Topic ${n}`:(n==1?"Start the 8-week plan":`Topic ${n}`),p:d/PLSEC.length,st:plStep(n),go:()=>go(()=>planTopic(n)),btn:d||n>1?"Resume":"Start"};
}
// Edit goal: exam date and target score
function goalPage(){rs("goalPage");
 const g=goalGet(),today=skKey(new Date()),opts=[];for(let b=1;b<=6;b+=.5)opts.push(b);
 app.innerHTML=`<h1>My exam goal</h1><div class="card"><label class="fl" for="gd">Exam date</label><input class="fld" type="date" id="gd" min="${today}" value="${esc(g.date)}"><label class="fl" for="gt" style="margin-top:14px">Target score (1\u20136)</label><select class="fld" id="gt"><option value="">No target yet</option>${opts.map(b=>`<option value="${b}"${g.target===b?" selected":""}>${b.toFixed(1)}</option>`).join("")}</select><p class="muted" style="margin:12px 0 0;font-size:14px">Saved to your account, so it's the same on all your devices.</p></div><div class="row"><button class="btn alt" id="bk">Cancel</button><button class="btn" id="gs">Save</button></div>${g.date||g.target!=null?'<div class="row"><button class="lnk" id="gc" style="color:var(--bad)">Remove my goal</button></div>':""}`;
 document.getElementById("bk").onclick=goBack;
 document.getElementById("gs").onclick=()=>{const t=document.getElementById("gt").value;goalSet({date:document.getElementById("gd").value,target:t?+t:null});goBack()};
 const c=document.getElementById("gc");if(c)c.onclick=()=>{goalSet({});goBack()};
}
// The month the student started: the earliest saved word, test, streak day or grammar lesson.
function sinceTxt(){
 const ts=[...V.map(x=>x.t).filter(t=>t>1e12),...P.map(x=>x.d),...Object.keys(SK).map(k=>{const [y,m,d]=k.split("-").map(Number);return +new Date(y,m-1,d)}),...Object.values(GP).map(x=>x&&x.o).filter(t=>t>1e12)];
 if(!ts.length)return "";const d=new Date(Math.min(...ts)),n=new Date();
 return " \u00B7 since "+d.toLocaleDateString("en-GB",d.getFullYear()==n.getFullYear()?{month:"long"}:{month:"long",year:"numeric"});
}
// Reads a word aloud with the device's own voice (no AI, nothing sent anywhere).
function sayWord(w){try{const u=new SpeechSynthesisUtterance(w);u.lang="en-US";speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
async function fillWord(){  const tok=GEN,box=document.getElementById("wdb");  try{   const ws=await loadAcad();   if(tok!==GEN||!box)return;   const day=Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);   const w=ws[(day*7919)%ws.length],ex=w.examples[0]||"",saved=()=>hasV(w.word);   box.innerHTML=`<p class="wn">${esc(w.word)} <span>${esc(w.pos)}</span></p><p class="ru">${esc(w.ru)}</p><p class="ex">${wrap(ex)}</p>${w.ex_ru?`<p class="ru" style="font-size:14px">${esc(w.ex_ru)}</p>`:""}<button class="obtn" id="wsv"></button>`;   const s=document.getElementById("wsd");if(s){s.hidden=false;s.onclick=()=>sayWord(w.word)}   const b=document.getElementById("wsv"),paint=()=>{b.textContent=saved()?"Saved ✓":"Save to my words";b.disabled=saved()};   paint();   b.onclick=()=>{V.push({word:w.word,pos:w.pos,translation:w.ru.slice(0,60),example:ex,example_ru:w.ex_ru||"",src:"Word of the day"});saveV();skMark("w");paint();goalsPaint()};  }catch(e){if(tok===GEN&&box)box.innerHTML=`<p class="ru">Couldn't load the word. Check your connection.</p>`} }
// Today's goals = today's streak tasks (SKT and skNow in js/streak.js).
function goalsHTML(){const d=skNow();return [...d.n].map(f=>{const t=skTask(f,d.n),ok=skHas(d.x,f,d.n);return `<button class="lr${ok?" ok":""}" data-s="${t[2]}"><span class="ck">${ok?ico("check"):""}</span><span class="tt2">${t[3]}<span class="sr">${ok?" (done)":" (not done yet)"}</span></span>${ok?"":`<span class="rt">${t[4]}</span>`}</button>`}).join("")}
function goalsPaint(){const g=document.getElementById("gls"),n=document.getElementById("gln");if(!g)return;const d=skNow();g.innerHTML=goalsHTML();n.textContent=d.n.length-d.left+" of "+d.n.length+" done";g.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>skGo(b.dataset.s))}
const firstName=()=>String(ACC&&ACC.label||"Student").trim().split(/\s+/)[0];
function home(){rs("home");
 if(!ACC){login();return}
 const now=new Date(),h=now.getHours(),hi=h<5?"Good evening":h<12?"Good morning":h<18?"Good afternoon":"Good evening";
 const date=now.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}),n=skCur();
 const sec=[["Reading","R"],["Listening","L"],["Writing","W"],["Speaking","S"]],sc=scores(),c=contInfo(),gl=goalGet();
 app.innerHTML=`<div class="pg">
 <div class="ph"><div><p class="date">${esc(date)}</p><h1>${hi}, ${esc(firstName())}</h1></div><button class="streak" id="sk" aria-label="Your streak: ${n} ${n==1?"day":"days"}">${ico("flame")}${n}</button></div>
 <div class="hero"><p class="hk">${c.src?"Continue where you left off":"Up next"} <span>${esc(c.src)}</span></p><div class="ht"><p class="hs">${esc(c.sub)}</p><h2>${esc(c.t)}</h2></div>${c.p==null?"":`<div style="display:flex;flex-direction:column;gap:8px"><div class="hbar"><i style="width:${Math.round(100*c.p)}%"></i></div><p class="hs" style="font-size:13px">${esc(c.st)}</p></div>`}<button class="hbtn" id="cn">${c.btn||"Resume"} ${ico("go")}</button></div>
 <div class="wc est"><div class="top"><div><p class="lb">Your TOEFL estimate</p><p class="num">${bandTxt(sc.overall)} <span>/ 6</span></p></div>${gl.target!=null?`<span class="chip">Target ${gl.target.toFixed(1)}</span>`:`<button class="chip lnk" id="gtc">Set a target</button>`}</div><div class="e4">${sec.map(([s,k])=>`<div><div class="r"><span>${s}</span>${sc[k]==null?"<span>Not yet</span>":`<b>${bandTxt(sc[k])}</b>`}</div><div class="pb"><i style="width:${sc[k]==null?0:Math.round(100*sc[k]/6)}%"></i></div></div>`).join("")}</div><p class="muted" style="margin:0;font-size:13px">${sc.n?`An unofficial estimate from your last 3 results in each section. Based on ${sc.n} of 4 sections${sc.n<4?" (the real overall score averages all four)":""}.`:"Finish a mock test to see your first estimate."}</p><button class="lnk" id="mk">Take a mock exam to update →</button></div>
 <div><div class="sh2"><h2>Today's goals</h2><span id="gln"></span></div><div class="lc gl" id="gls"></div></div>
 <div class="wc wod"><div class="top"><span class="k">Word of the day</span><button class="ibtn" id="wsd" aria-label="Play pronunciation" hidden>${ico("sound")}</button></div><div id="wdb" class="wod"><p class="ru">Loading…</p></div></div>
 </div>`;
 goalsPaint();fillWord();
 document.getElementById("sk").onclick=()=>{SKM=0;go(streakPage)};
 document.getElementById("cn").onclick=c.go;const gt=document.getElementById("gtc");if(gt)gt.onclick=()=>go(goalPage);
 document.getElementById("mk").onclick=()=>go(mockMenu);
}
// Profile tab: account, exam goal (coming soon), streak, stats, AI allowance, settings, sign out.
function profile(){rs("profile");
 if(!ACC){login();return}
 const tk=skKey(new Date()),left=skNow().left,cur=skCur(),best=skBest();
 const mon=new Date();mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
 const days=["M","T","W","T","F","S","S"].map((l,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);const k=skKey(d),x=SK[k],c=skDone(k)?"on":k===tk?"now":skSome(x)?"part":"";return `<div><b class="${k===tk?"now":""}">${l}</b><i class="${c}"></i></div>`}).join("");
 const lessons=Object.keys(GP).filter(k=>GP[k]&&GP[k].ok&&!/midterm|final|-exam$|-test-\d+$/.test(k)).length;
 const lang=GRLANG==="ru"?"ru":"en",g=goalGet(),dl=g.date?daysLeft(g.date):0;
 app.innerHTML=`<div class="pg">
 <div class="pf"><span class="av" aria-hidden="true">${esc(firstName().charAt(0).toUpperCase())}</span><div><h1>${esc(ACC.label)}</h1><p>Student code ${esc(ACC.code)}${esc(sinceTxt())}</p></div></div>
 <div class="hero">${g.date?`<div class="hk" style="align-items:flex-start"><span style="display:flex;flex-direction:column;gap:4px"><span style="font-size:14px;color:var(--on-g2)">My exam</span><span style="font:700 24px/1.2 var(--hf);color:#fff">${esc(longDate(g.date))}</span></span><span class="soon" style="flex:none">${dl<0?"Exam day passed":dl==0?"Today!":dl+(dl==1?" day left":" days left")}</span></div>`:`<p class="hk">My exam</p><div class="ht"><h2>Set your exam date</h2><p class="hs">Add your exam date and target score to see the days left.</p></div>`}<div class="hb2"><div><span>Estimate now</span><b>${bandTxt(scores().overall)}</b></div><div><span>Target</span><b>${g.target==null?"\u2013":g.target.toFixed(1)}</b></div></div><button class="hbtn" id="eg">${g.date||g.target!=null?"Edit goal":"Set my goal"} ${ico("go")}</button></div>
 <button class="wc" id="skc" style="display:flex;flex-direction:column;gap:14px;width:100%;font:inherit;color:inherit;text-align:left;cursor:pointer"><span class="skrow">${ico("flame")}<b>${cur}-day streak</b><span>Best ${best}</span></span><span class="wk" style="width:100%">${days}</span><span class="muted" style="font-size:14px">${left?`${left} ${left==1?"goal":"goals"} left today to ${cur?"keep":"start"} your streak.`:"All goals done today. See you tomorrow!"}</span></button>
 <div class="sg"><button class="sc3" id="tc"><b>${P.length}</b><span>Tests done</span></button><button class="sc3" id="wc"><b>${V.length}</b><span>Words saved</span></button><div class="sc3"><b>${lessons}</b><span>Lessons</span></div></div>
 ${quotaHTML()}
 <div class="lc sl">
  <button class="lr" id="pp">${ico("chart")}<span class="lab">My progress</span>${ico("go","chev")}</button>
  <div class="lr">${ico("contrast")}<span class="lab">Appearance</span><span class="seg" role="group" aria-label="Appearance">${[["auto","Auto"],["light","Light"],["dark","Dark"]].map(([k,l])=>`<button data-th="${k}" aria-pressed="${themePref()===k}">${l}</button>`).join("")}</span></div>
  <div class="lr">${ico("lang")}<span class="lab">Explanations<small class="lsub">Grammar, test mistakes, writing feedback</small></span><span class="seg" role="group" aria-label="Explanations language">${[["en","EN"],["ru","RU"]].map(([k,l])=>`<button data-lg="${k}" aria-pressed="${lang===k}">${l}</button>`).join("")}</span></div>
  <button class="lr" id="sp">${ico("target")}<span class="lab">My study plan<small class="lsub">${esc(meLine())}</small></span>${ico("go","chev")}</button>
  <button class="lr" id="tut">${ico("info")}<span class="lab">Show the tutorial again</span>${ico("go","chev")}</button>
  ${instApp()?"":`<button class="lr" id="ia">${ico("phone")}<span class="lab">Install the app<small class="lsub">Add it to your phone's home screen</small></span>${ico("go","chev")}</button>`}
  <button class="lr" id="bg">${ico("alert")}<span class="lab">Report a problem</span>${ico("go","chev")}</button>
  <button class="lr out" id="so">${ico("out")}<span class="lab">Sign out</span></button>
  <a class="lr" href="privacy.html" style="text-decoration:none">${ico("doc")}<span class="lab">Privacy policy</span>${ico("go","chev")}</a>
 </div>
 ${ACC.admin?`<div class="lc sl"><button class="lr" id="adm">${ico("lock")}<span class="lab">Admin screen<small class="lsub">Only for you: students and their progress</small></span>${ico("go","chev")}</button></div>`:""}
 <p class="foot">Unofficial practice, not an ETS test.</p>
 </div>`;
 paintQuota();
 const ad=document.getElementById("adm");if(ad)ad.onclick=()=>go(adminPage);
 document.getElementById("eg").onclick=()=>go(goalPage);
 document.getElementById("skc").onclick=()=>{SKM=0;go(streakPage)};
 document.getElementById("tc").onclick=()=>go(progress);document.getElementById("wc").onclick=()=>go(myVocab);document.getElementById("pp").onclick=()=>go(progress);
 app.querySelectorAll("[data-th]").forEach(b=>b.onclick=()=>{setTheme(b.dataset.th);app.querySelectorAll("[data-th]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
 app.querySelectorAll("[data-lg]").forEach(b=>b.onclick=()=>{GRLANG=b.dataset.lg==="ru"?"ru":"en";lsSet("toefl_grlang",GRLANG);xNote("gl");app.querySelectorAll("[data-lg]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
 document.getElementById("sp").onclick=()=>go(studyPage);document.getElementById("tut").onclick=()=>tuStart();
 const ia=document.getElementById("ia");if(ia)ia.onclick=()=>go(installPage);
 document.getElementById("so").onclick=signOut;document.getElementById("bg").onclick=()=>window.open("https://forms.yandex.ru/u/6ae48c1ac45c07ddb60f479b","_blank","noopener");
}
// "Install the app": how to add the site to the phone's home screen (the manifest is manifest.webmanifest).
// Android Chrome offers its own install window (the "beforeinstallprompt" event); we keep it for the Install now button.
// iPhones never offer one, so the page shows the Safari steps. Russian text when Explanations is RU.
let INSTEV=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();INSTEV=e});
window.addEventListener("appinstalled",()=>{INSTEV=null});
function instApp(){return !!((window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches)||navigator.standalone)}
function installPage(){rs("installPage");
 const ru=GRLANG==="ru",T=(en,r)=>ru?r:en,ua=navigator.userAgent||"";
 const ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
 const iosC=`<div class="card"><b>${T("iPhone or iPad (Safari)","iPhone или iPad (Safari)")}</b><ol style="margin:8px 0 0;padding-left:22px"><li>${T("Open this site in <b>Safari</b>.","Откройте этот сайт в <b>Safari</b>.")}</li><li>${T("Tap the <b>Share</b> button (a square with an arrow up).","Нажмите кнопку <b>Поделиться</b> (квадрат со стрелкой вверх).")}</li><li>${T("Scroll down and tap <b>Add to Home Screen</b>.","Прокрутите вниз и выберите <b>На экран «Домой»</b>.")}</li><li>${T("Tap <b>Add</b>.","Нажмите <b>Добавить</b>.")}</li></ol></div>`;
 const andC=`<div class="card"><b>${T("Android (Chrome)","Android (Chrome)")}</b><ol style="margin:8px 0 0;padding-left:22px"><li>${T("Open this site in <b>Chrome</b>.","Откройте этот сайт в <b>Chrome</b>.")}</li><li>${T("Tap the <b>⋮</b> menu (top right).","Нажмите меню <b>⋮</b> (справа вверху).")}</li><li>${T("Tap <b>Install app</b> or <b>Add to Home screen</b>.","Выберите <b>Установить приложение</b> или <b>Добавить на главный экран</b>.")}</li><li>${T("Tap <b>Install</b>.","Нажмите <b>Установить</b>.")}</li></ol></div>`;
 app.innerHTML=`<h1>${T("Install the app","Установить приложение")}</h1>
 ${instApp()?`<div class="card">${T("You are already using the installed app.","Вы уже пользуетесь установленным приложением.")}</div>`:`<p class="muted" style="margin:0 0 14px">${T("Put Your English Studio on your home screen. It opens full screen, like a normal app. You stay signed in and your progress is the same.","Добавьте Your English Studio на главный экран. Он откроется во весь экран, как обычное приложение. Вход и прогресс сохранятся.")}</p>
 ${INSTEV?`<div class="row" style="margin:0 0 14px"><button class="btn" id="in">${T("Install now","Установить")}</button></div>`:""}
 ${ios?iosC+andC:andC+iosC}
 <p class="muted" style="font-size:14px">${T("The app needs the internet, like the website.","Приложению нужен интернет, как и сайту.")}</p>`}
 <div class="row"><button class="btn alt" id="bk">${T("Back","Назад")}</button></div>`;
 document.getElementById("bk").onclick=goBack;
 // The install window can be shown only once, so the button goes away after it is used.
 const b=document.getElementById("in");if(b)b.onclick=()=>{const e=INSTEV;INSTEV=null;b.remove();e.prompt();e.userChoice.then(r=>{if(r&&r.outcome==="accepted")goBack()}).catch(()=>{})};
}
function progress(){rs("progress");
 const tok=GEN,pc=(r,t)=>t?Math.round(100*r/t):0;
 const rows=[...P].reverse().map(x=>{
  const a=x.s[0],b=x.s[1],tr=a.r+b.r,tt=a.t+b.t,p=pc(tr,tt);
  const when=new Date(x.d).toLocaleString(undefined,{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
  return `<div class="card"><b>${esc(x.name)}</b> <span class="muted">${esc(when)}</span><div class="big" style="font-size:28px;margin:6px 0">${tr}/${tt} <span class="muted" style="font:600 16px Inter,system-ui,sans-serif">(${p}%)</span></div><div class="pb" style="height:6px"><i style="width:${p}%"></i></div><p style="margin:8px 0 0">Module 1: ${a.r}/${a.t} (${pc(a.r,a.t)}%)<br>Module 2${x.level?" ("+esc(x.level)+" version)":""}: ${b.r}/${b.t} (${pc(b.r,b.t)}%)</p></div>`}).join("");
 app.innerHTML=`<h1>My progress</h1><div class="sg" style="margin:0 0 12px"><div class="sc3"><b>${P.length}</b><span>tests finished</span></div><div class="sc3"><b>${V.length}</b><span>words saved</span></div><div class="sc3"><b id="apn">${Object.keys(AL).length}</b><span>academic words learned</span></div></div><h2 style="font:700 18px var(--hf);margin:22px 0 10px">Score history</h2>${rows||'<div class="card">No finished tests yet. Finish a Saved test or a Random exam and your results will appear here.</div>'}<div id="ppl"></div><p class="muted" id="sys">${syncStatusHTML()}</p><div class="row"><button class="btn alt" id="hm">Back</button></div>`;
 document.getElementById("hm").onclick=goBack;plProgress(document.getElementById("ppl"));
 loadAcad().then(()=>{const e=document.getElementById("apn");if(tok===GEN&&e)e.textContent=AW.filter(w=>isL(w.id)).length}).catch(()=>{});
}
