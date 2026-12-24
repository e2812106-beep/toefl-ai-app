// TOEFL tab: exam menu, saved tests, random exam, running a timed test, results and AI explanations of mistakes.
// ===== EXAM =====
const mins=()=>CFG.minutes; // Reading module minutes (Listening has no module clock: each question has its own countdown, lSec in js/listening.js)
let S={mod:1,items:[],i:0,ans:[],left:0,tick:null,scores:[],level:null,rev:false};
const RX=/(\w+)\[(\w+)\]/g; // a Complete the Words gap: inves[tigate] = shown part + hidden letters
// The box for one Complete the Words gap (k = its number, h = the hidden letters). Also used by AI Training → Reading (js/ai-practice.js).
const ctwBox=(k,h,val)=>`<input class="blank" data-b="${k}" maxlength="${h.length}" size="${h.length+1}" value="${esc(val||"")}" placeholder="${"_".repeat(h.length)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Missing ${h.length} letters">`;const RK={ctw:0,daily:1,academic:2};const key=t=>RK[t.type]*2+(t.type=="daily"&&t.text.length>450?1:0);
function pass(it,sel){const t=it.t.text,k=it.q.kind;
 if(k=="sentence")return sentencesOf(t).map(p=>p.map(s=>`<span class="sn${sel===s.trim()?" sel":""}" role="button" tabindex="0" aria-pressed="${sel===s.trim()}" data-t="${esc(s.trim())}">${esc(s)}</span>`).join("")).join("\n\n");
 if(k=="paragraph")return esc(t).replace(/\{[A-D]\}/g,"").split("\n\n").map((p,n)=>`<b class="mk">Paragraph ${n+1}</b>\n${p}`).join("\n\n");
 return esc(t).replace(/\{([A-D])\}/g,k=="insert"?'<b class="mk">[$1]</b>':"")}
function build(m,level){const out=[];
 D.tasks.filter(t=>t.module==String(m)&&(t.level=="all"||t.level==level)).sort((x,y)=>x.audio||y.audio?0:key(x)-key(y)).forEach(t=>{
  if(t.type=="ctw")out.push({k:"ctw",t,bl:[...t.text.matchAll(RX)].map(x=>({stem:x[1],ans:x[2]}))});
  else D.q.filter(q=>q.task==t.id).forEach(q=>out.push({k:"mc",t,q}))});
 return out}
function score(){let r=0,t=0;S.items.forEach((it,i)=>{const a=S.ans[i];
 if(it.k=="mc"){t++;if(it.q.kind=="sentence"?(a||"")==it.q.correct.trim():a!=null&&"ABCD"[a]==it.q.correct)r++}
 else it.bl.forEach((b,k)=>{t++;if(a&&(a[k]||"").trim().toLowerCase()==b.ans.toLowerCase())r++})});return{r,t}}
const done=i=>{const a=S.ans[i],it=S.items[i];return it.k=="mc"?a!=null:!!a&&it.bl.every((b,k)=>(a[k]||"").length==b.ans.length)};
// Recommended next: a section with no results yet comes first (Reading, Listening, Writing, Speaking);
// otherwise the section with the lowest band. Then the first test in it that isn't done yet.
function recPick(sc,rn,ln){
 const did=n=>P.some(x=>x.name===n&&pNow(x)),first=(ns,f)=>ns.find(n=>!did(f(n)))||ns[0];
 let k=["R","L","W","S"].find(x=>sc[x]==null);
 if(!k)k=["R","L","W","S"].reduce((a,x)=>sc[x]<sc[a]?x:a,"R");
 const why=sc[k]==null?"You haven't tried this section yet.":"Your weakest section right now.";
 if(k=="R"&&rn.length){const n=first(rn,x=>x);return {t:`Reading \u00B7 ${n}`,x:`${why} Two adaptive modules, about 30 minutes.`,go:()=>go(()=>intro(n))}}
 if(k=="L"){if(!ln)return {t:"Listening",x:`${why} Pick a test with audio. Use headphones.`,go:()=>go(listenTests)};const n=first(ln,x=>"Listening \u00B7 "+x);return {t:`Listening \u00B7 ${n}`,x:`${why} Two modules with audio, about 30 minutes. Use headphones.`,go:()=>{go(()=>lIntro(n))}}}
 const W=wDone(),em=(W.em||{}),ds=(W.ds||{});
 if(k=="S"){const n=SPD?SPD.tests.length:10,i=[...Array(n).keys()].find(i=>spkBand((W.spr||{})[i],(W.spi||{})[i])==null)||0; // a test counts when both parts have a score
  return {t:`Speaking \u00B7 Test ${i+1}`,x:`${why} Repeat 7 sentences, then answer 4 interview questions.`,go:()=>go(()=>spTest(i))}}
 const ne=EMD&&EMD.tests?EMD.tests.length:16,nd=DSD&&DSD.tests?DSD.tests.length:25; // the loaded files decide (js/writing.js); the numbers are only for before they load
 const ei=[...Array(ne).keys()].find(i=>em[i]==null),di=[...Array(nd).keys()].find(i=>ds[i]==null);
 if(ei!=null)return {t:`Write an E-mail \u00B7 Test ${ei+1}`,x:`${why} One e-mail, 7 minutes, with AI feedback.`,go:()=>go(()=>emRun(ei))};
 if(di!=null)return {t:`Academic Discussion \u00B7 Test ${di+1}`,x:`${why} One post, 10 minutes, with AI feedback.`,go:()=>go(()=>dsRun(di))};
 return {t:"Writing practice",x:why,go:()=>go(writingMenu)};
}
// TOEFL hub (new design): Recommended next, mock exam by section with bands, study tools.
function hubRow(id,ic,t,sub,pct,right){return `<button class="lr" id="${id}"><span class="ic">${ico(ic)}</span><span class="tx"><span class="tr2"><span class="tt">${t}</span><span class="sc" id="${id}b">${right||""}</span></span>${pct==null?"":`<span class="pb"><i style="width:${pct}%"></i></span>`}<span class="st" id="${id}s">${sub}</span></span></button>`}
function examMenu(){rs("examMenu");
 const tok=GEN,pc=(a,b)=>b?Math.round(100*a/b):0,did=n=>P.some(x=>x.name===n&&pNow(x)),sc=scores();
 const rn=[...new Set(ALL.tasks.map(t=>t.test).filter(Boolean))],rd=rn.filter(did).length;
 const W=wDone(),wd=["bs","em","ds"].reduce((n,k)=>n+(W[k]&&typeof W[k]=="object"?Object.keys(W[k]).length:0),0),spd=Object.keys(W.spr||{}).filter(k=>(W.spi||{})[k]!=null).length; // spr / spi: Speaking parts (js/speaking.js)
 let pt=1;while(pt<=16&&plProg(pt)>=PLSEC.length)pt++;
 const week=Math.min(8,Math.ceil(pt/2)),pdone=[...Array(16).keys()].reduce((n,i)=>n+plProg(i+1),0);
 const b=k=>sc[k]==null?"":bandTxt(sc[k]);
 app.innerHTML=`<div class="pg">
 <div class="ph"><div><p class="eyebrow">Exam preparation</p><h1>TOEFL iBT</h1><p class="sub">2026 format \u00B7 scored 1\u20136</p></div></div>
 <div class="hero" id="rec"></div>
 <div><div class="sh2"><h2>Mock exam</h2></div><div class="lc">
 ${hubRow("fe","exam","Full Exam",fxOpen()?"Paused. Tap to continue":"All four sections, about 90 minutes",null,"")}
 ${hubRow("st","doc","Reading",rn.length?`${rd} of ${rn.length} tests done`:"Timed reading tests",pc(rd,rn.length),b("R"))}
 ${hubRow("ls","head","Listening","Timed listening tests with audio",0,b("L"))}
 ${hubRow("wr","pencil","Writing",`${wd} ${wd==1?"task":"tasks"} done`,0,b("W"))}
 ${hubRow("sp","mic","Speaking",spd?`${spd} ${spd==1?"test":"tests"} done`:"Listen and Repeat, Take an Interview",null,b("S"))}
 </div></div>
 <div><div class="sh2"><h2>AI Training</h2><span>New tasks made by AI</span></div><div class="lc">
 ${hubRow("ai","ai","Reading","A new reading task in the exam format")}
 ${hubRow("aw","pencil","Writing","A new e-mail or discussion task")}
 ${hubRow("al","head","Listening","A new talk or conversation, read aloud")}
 ${hubRow("as","mic","Speaking","Repeat sentences or answer interview questions")}
 </div></div>
 <div><div class="sh2"><h2>Study tools</h2></div><div class="tg">
 <button class="tl" id="pl"${PLAN_ON?"":' aria-disabled="true" style="opacity:.6"'}>${ico("list")}<b>8-week plan</b>${!PLAN_ON?"<span>Coming soon</span>":pdone?`<span class="pb"><i style="width:${pc(pdone,16*PLSEC.length)}%"></i></span><span>${pt>16?"All 16 topics done":`Week ${week} of 8`}</span>`:"<span>16 topics: words, reading, listening, speaking</span>"}</button>
 <button class="tl" id="rx">${ico("shuffle")}<b>Random exam</b><span>Mixed tasks from the saved tests</span></button>
 <button class="tl" id="eg" style="grid-column:1/-1">${ico("chat")}<b>Exam guide</b><span>How each section works</span></button>
 </div></div></div>`;
 const hero=ln=>{const r=recPick(sc,rn,ln),h=document.getElementById("rec");if(!h)return;h.innerHTML=`<div class="hrow2"><span class="hic">${ico("exam")}</span><div class="ht"><p class="hs">Recommended next</p><h2>${esc(r.t)}</h2></div></div><p class="hx">${esc(r.x)}</p><button class="hbtn" id="hx">Start</button>`;document.getElementById("hx").onclick=r.go};
 hero(null);
 document.getElementById("fe").onclick=()=>go(fullExam);
 document.getElementById("st").onclick=()=>go(savedTests);document.getElementById("ls").onclick=()=>go(listenTests);document.getElementById("wr").onclick=()=>go(writingMenu);
 document.getElementById("sp").onclick=()=>go(speakTests);
 document.getElementById("pl").onclick=PLAN_ON?()=>go(planMenu):()=>{};document.getElementById("eg").onclick=()=>go(guide);
 document.getElementById("ai").onclick=aiReading;document.getElementById("aw").onclick=aiWriting;document.getElementById("al").onclick=aiListening;document.getElementById("as").onclick=aiSpeaking;document.getElementById("rx").onclick=randomExam;
 app.querySelectorAll("[data-soon]").forEach(b=>b.onclick=()=>comingSoon(b.querySelector(".st")));
 // Listening tests and the writing files load separately, so their numbers are filled in when they arrive.
 loadListening().then(L=>{if(tok!==GEN||!L)return;const ln=[...new Set(L.tasks.map(t=>t.test).filter(Boolean))],d=ln.filter(n=>did("Listening \u00B7 "+n)).length,e=document.getElementById("lss");hero(ln);if(!e||!ln.length)return;e.textContent=`${d} of ${ln.length} tests done`;const bb=e.parentNode.querySelector(".pb i");if(bb)bb.style.width=pc(d,ln.length)+"%"}).catch(()=>{});
 Promise.all([loadBS(),loadEM(),loadDS()]).then(([x,y,z])=>{if(tok!==GEN)return;const tot=x.tests.length+y.tests.length+z.tests.length,e=document.getElementById("wrs");if(!e)return;e.textContent=`${wd} of ${tot} tasks done`;const bb=e.parentNode.querySelector(".pb i");if(bb)bb.style.width=pc(wd,tot)+"%"}).catch(()=>{});
}
// TOEFL tab → Mock exam: the full timed tests
function mockMenu(){rs("mockMenu");
 app.innerHTML=`<h1>Mock exam</h1>${mcard('id="fe"',"exam","Full Exam","All four sections, like the real test")}${mcard('id="st"',"doc","Reading Section","Timed reading tests")}${mcard('id="ls"',"head","Listening Section","Timed listening tests with audio")}${mcard('id="wr"',"pencil","Writing Section","Timed writing tasks")}${mcard('id="sp"',"mic","Speaking Section","Listen and Repeat, Take an Interview")}<div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 document.getElementById("st").onclick=()=>go(savedTests);document.getElementById("ls").onclick=()=>go(listenTests);document.getElementById("wr").onclick=()=>go(writingMenu);document.getElementById("sp").onclick=()=>go(speakTests);document.getElementById("bk").onclick=goBack;
 document.getElementById("fe").onclick=()=>go(fullExam);
}
// Reading tests list (design-inner-screens, screen 01). Status and band of each test come from its latest run in P
// (testBand in js/home.js); the grey line under each test lists its academic passages from tests/reading.json.
let rtF="all"; // the chosen filter chip: all / todo / done (not saved)
const rtTopics=n=>ALL.tasks.filter(t=>t.test==n&&t.type=="academic"&&t.title).map(t=>t.title.replace(/^The\s+/,"")).join(" \u00B7 ");
function savedTests(){rs("savedTests");
 const names=[...new Set(ALL.tasks.map(t=>t.test).filter(Boolean))];
 const last={};for(const x of P)if(pNow(x)&&names.includes(x.name)&&(!last[x.name]||x.d>=last[x.name].d))last[x.name]=x;
 const bands=Object.values(last).map(testBand),done=bands.length;
 const avg=done?bandTxt(half(bands.reduce((a,b)=>a+b,0)/done)):"\u2013",best=done?bandTxt(Math.max(...bands)):"\u2013";
 const mins=CFG.minutes[0]+CFG.minutes[1],pr=runGet("reading"); // pr: the paused Reading test, if any
 const stats=`<div class="in-stats"><div><b>${done} / ${names.length}</b><span>Tests done</span></div><div><b>${avg}</b><span>Average band</span></div><div><b>${best}</b><span>Best</span></div></div>`;
 const head=backHead("TOEFL \u00B7 Mock exam","Reading",`2 modules \u00B7 about ${mins} min \u00B7 Module 2 adapts to your score`);
 if(!names.length){app.innerHTML=`<div class="pg">${head}${loadErr()}${D.error?"":'<div class="wc"><p>No tests yet.</p></div>'}</div>`;retryBtn();return}
 const draw=()=>{
  const show=names.filter(n=>rtF=="all"||(rtF=="done")==!!last[n]);
  document.getElementById("rtl").innerHTML=show.length?`<div class="lc">${show.map(n=>{const x=last[n],m=n.match(/\d+/);
   return listRow({n:m&&m[0].length<3?m[0]:"\u2022",title:n,sub:rtTopics(n),status:pr&&pr.test===n?"paused":x?"done":"new",band:x?bandTxt(testBand(x)):"",attrs:`data-i="${names.indexOf(n)}"`})}).join("")}</div>`
   :`<div class="wc"><p class="muted">${rtF=="done"?"No tests done yet. Pick a test under \u201cTo do\u201d to start.":"You\u2019ve done every test. Well done!"}</p></div>`;
  document.querySelectorAll("#rtl [data-i]").forEach(b=>b.onclick=()=>{const nm=names[+b.dataset.i];go(()=>intro(nm))});
 };
 app.innerHTML=`<div class="pg">${head}${loadErr()}${stats}${pr&&names.includes(pr.test)?contRow("Continue \u00B7 "+runLine(pr),pr.test,'id="rtgo"'):""}${chips("rtc",[["all","All",names.length],["todo","To do",names.length-done],["done","Done",done]],rtF,"Filter tests")}<div id="rtl"></div></div>`;
 onChips("rtc",k=>{rtF=k;draw()});draw();retryBtn();
 const cg=document.getElementById("rtgo");if(cg)cg.onclick=()=>runResume("reading");
}
// The card shown when tests/reading.json could not be loaded, with a "Try again" button (reloads the page,
// which reopens the same screen). retryBtn() makes the button work after the screen is drawn.
function loadErr(){return D.error?`<div class="card warn"><b>The Reading tests could not be loaded.</b><p style="margin:6px 0 0">${esc(D.error)}</p><button class="btn" id="lretry" style="margin-top:8px">Try again</button></div>`:""}
function retryBtn(){const b=document.getElementById("lretry");if(b)b.onclick=()=>location.reload()}
function randomSet(){
 const T=ALL.tasks,pk=shuffle; // shuffle() is in js/helpers.js
 const qn=t=>t.type=="ctw"?[...t.text.matchAll(RX)].length:ALL.q.filter(q=>q.task==t.id).length;
 const isLong=t=>t.text.length>450,sel=f=>T.filter(f);
 const pickTo=(first,rest,target)=>{const c=[];let n=0;
  for(const pool of first){const t=pk(pool.filter(x=>!c.includes(x)))[0];if(t){c.push(t);n+=qn(t)}}
  const more=pk(rest.filter(x=>!c.includes(x)));
  while(n<target&&more.length){const t=more.shift();c.push(t);n+=qn(t)}
  return c};
 const m1=x=>x.module=="1"&&x.level=="all";
 const ctw=sel(x=>m1(x)&&x.type=="ctw"),sh=sel(x=>m1(x)&&x.type=="daily"&&!isLong(x)),lg=sel(x=>m1(x)&&x.type=="daily"&&isLong(x)),ac=sel(x=>m1(x)&&x.type=="academic");
 const r1=pickTo([ctw,sh,lg,ac],[...sh,...lg,...ac],33);
 const lv=(l,ty)=>sel(x=>x.module=="2"&&x.level==l&&x.type==ty);
 const re=pickTo([lv("easy","ctw")],lv("easy","daily"),14);
 const rh=pickTo([lv("hard","ctw"),lv("hard","academic")],lv("hard","academic"),14);
 return [...new Set([...r1,...re,...rh])]}
function randomExam(){const fixed=randomSet();go(()=>{D.tasks=fixed;intro("Random exam",true)})}
function intro(name,rnd){
 if(!rnd)D.tasks=ALL.tasks.filter(t=>t.test==name);
 const pr=rnd?null:runOf("reading",name);
 D.q=ALL.q;const n=D.tasks.length;
 // A test can only start if every part has questions (otherwise the test screen would break).
 const empty=[[1,"","Module 1"],[2,"easy","Module 2 (easy version)"],[2,"hard","Module 2 (hard version)"]].filter(x=>!build(x[0],x[1]).length).map(x=>x[2]);
 app.innerHTML=`<h1>${esc(name)}</h1>
 <p>Module 1 (routing) is the same for everyone. Your result decides whether Module 2 is easier or harder. Each module has one timer, and you can move back and forth inside it. Once you finish Module 1, you can't return to it.</p>
 <div class="card"><b>${CFG.minutes[0]} min</b> for Module 1 · <b>${CFG.minutes[1]} min</b> for Module 2 · ${n} tasks in this exam</div>
 ${!ALL.tasks.length&&D.error?loadErr():empty.length?`<div class="card warn"><b>This test isn't ready yet.</b><p style="margin:6px 0 0">These parts have no questions: ${empty.join(", ")}.</p><p class="muted" style="margin:6px 0 0">For the teacher: check the module (1 or 2) and level (all, easy or hard) fields for this test in tests/reading.json.</p></div>`:""}
 ${pr&&!empty.length?runCard(pr):""}
 <div class="row"><button class="btn alt" id="hm">Back</button>${empty.length?"":pr?`<span style="display:flex;gap:8px"><button class="btn alt" id="go">Start again</button><button class="btn" id="rc">Continue</button></span>`:`<button class="btn" id="go">Start Module 1</button>`}</div>`;
 document.getElementById("hm").onclick=goBack;retryBtn();
 if(pr&&!empty.length)document.getElementById("rc").onclick=()=>runResume("reading");
 if(!empty.length)document.getElementById("go").onclick=()=>{if(pr)runPut("reading",null);S.sec="reading";S.noHard=false;S.noEasy=false;S.name=name;S.scores=[];S.hist=[];S.level=null;S.items=build(1);go(()=>startMod(1))};
}
function startMod(m){
 if(S.audio)lStop();S.paused=false; // never start a module with an old recording still "playing" (the clock would never move)
 S.mod=m;S.i=0;S.ans=[];S.rev=false;S.mid=false;S.live=true;guard="test";S.qAt=-1;
 S.left=S.sec=="listening"?0:mins()[m-1]*60; // Listening: each question sets its own countdown (lShow in js/listening.js)
 startTick();show();
}
// The clock. Reading: one clock for the whole module. Listening: a countdown for each question (20 or 30 seconds).
// It works from the real time, not by counting ticks: S.end is the moment time runs out, and the seconds left are
// worked out from it. So the clock stays right when the phone is locked or the browser slows timers in the background.
// While S.paused is true (Listening: a recording is waiting or playing), the end moves forward, so no time is used.
function startTick(){stopTick();S.end=Date.now()+S.left*1000;S.tick=setInterval(clockTick,250)}
function stopTick(){clearInterval(S.tick);S.tick=null}
function clockTick(){
 if(!S.tick)return;
 const now=Date.now();
 if(S.paused){S.end=now+S.left*1000;return}
 const left=Math.max(0,Math.ceil((S.end-now)/1000));
 if(left!==S.left){S.left=left;const t=document.getElementById("t");if(t){t.textContent=fmt(left);t.parentNode.classList.toggle("low",clockLow())}
  if(S.sec!="listening"&&left==60)srSay("One minute left in this module.");if(S.sec=="listening"&&left==5)srSay("5 seconds left for this question.")}
 if(left<=0){if(S.sec=="listening")lTimeUp();else endMod()}
}
// The clock turns red near the end: the last minute of a Reading module, the last 5 seconds of a Listening question.
const clockLow=()=>S.sec=="listening"?S.left<=5&&!S.paused:S.left<=60;
// Coming back to the app (phone unlocked, tab shown again): update the clock straight away.
document.addEventListener("visibilitychange",()=>{if(!document.hidden)clockTick()});
// The dark green bar at the top of a running test (also used by js/listening.js).
// The close button goes Back, which asks "Leave this test?" first (see leaveDialog in js/navigation.js).
function xHead(){const n=S.items.length,a=S.items.filter((_,i)=>S.sec=="listening"?S.ans[i]!=null:done(i)).length,sec=S.sec=="listening"?"Listening":"Reading";
 return `<div class="xt"><div class="r1"><button class="x" id="xc" aria-label="Leave the test">${ico("x")}</button><div class="c"><b>${sec} \u00B7 Module ${S.mod}</b><span>${esc(String(S.name||"").replace(/^Listening \u00B7 /,""))}</span></div><span class="tm${clockLow()?" low":""}" role="timer">${ico("clock")}<span id="t">${fmt(Math.max(S.left,0))}</span></span></div><div class="r2"><span>Question ${S.i+1} of ${n}</span><span>${a} answered</span></div><div class="hbar"><i style="width:${n?100*(S.i+1)/n:0}%"></i></div></div>`}
function show(){if(S.sec=="listening"){lShow();return}
 const it=S.items[S.i],last=S.i==S.items.length-1;let body;seenTask(it.t); // js/seen.js
 if(S.rev){
  body=`<div class="card"><b>Review</b><p class="muted">${S.items.filter((_,i)=>!done(i)).length} item(s) unanswered.${S.mod==1?" Once you finish this module you can't return to it.":""}</p>
  <div class="grid">${S.items.map((_,i)=>`<button data-j="${i}" class="${done(i)?"done":""} ${i==S.i?"cur":""}" aria-label="Item ${i+1}">${i+1}</button>`).join("")}</div></div>`;
 }else if(it.k=="ctw"){
  let n=0;const a=S.ans[S.i]||[];
  const html=esc(it.t.text).replace(RX,(_,s,h)=>{const k=n++;return s+ctwBox(k,h,a[k])});
  body=`<p class="q">Type the missing letters to complete the words.</p><div class="passage">${html}</div>`;
 }else{
  const sel=S.ans[S.i];
  body=`<div class="passage">${it.t.type=="academic"?'<p class="xk">Academic passage</p>':it.t.type=="daily"?'<p class="xk">Daily life</p>':""}<h2>${esc(it.t.title)}</h2>${pass(it,sel)}</div><div class="q">${esc(it.q.q)}</div>
  ${(it.q.kind=="sentence"?[]:it.q.opts).map((o,k)=>`<button class="opt${sel===k?" sel":""}" data-k="${k}"><b>${"ABCD"[k]}.</b> ${esc(o)}</button>`).join("")}`;
 }
 app.innerHTML=`${xHead()}${body}
 <div class="xb" id="xb"><button class="btn alt" id="bk" ${S.i==0&&!S.rev?"disabled":""}>Back</button><button class="btn alt sq" id="rv" aria-label="${S.rev?"Close the question overview":"Question overview"}" aria-pressed="${!!S.rev}">${ico(S.rev?"x":"grid")}</button>
 <button class="btn" id="nx">${last?"Finish module":"Next"}</button></div>`;
 document.getElementById("xc").onclick=goBack;
 app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{S.ans[S.i]=+b.dataset.k;show()});
 app.querySelectorAll(".sn").forEach(s=>s.onclick=()=>{S.ans[S.i]=s.dataset.t;app.querySelectorAll(".sn").forEach(x=>{x.classList.toggle("sel",x===s);x.setAttribute("aria-pressed",x===s)})});
 app.querySelectorAll(".blank").forEach(inp=>inp.oninput=()=>{(S.ans[S.i]=S.ans[S.i]||[])[+inp.dataset.b]=inp.value});
 app.querySelectorAll(".grid button").forEach(b=>b.onclick=()=>{S.i=+b.dataset.j;S.rev=false;show()});
 document.getElementById("bk").onclick=()=>{if(S.rev)S.rev=false;else S.i--;show()};
 document.getElementById("rv").onclick=()=>{S.rev=!S.rev;show()};
 document.getElementById("nx").onclick=()=>{if(last)endMod();else{S.rev=false;S.i++;show()}};
}
function saveRun(){
 const pr=runGet(S.sec);if(pr&&pr.name===S.name)runPut(S.sec,null); // the test is finished, so it is no longer paused
 // nh: the test has no hard Module 2, so the easy route didn't limit the score (testBand in js/home.js doesn't cap it)
 P.push({d:Date.now(),e:TED,name:S.name||"Test",s:S.scores.map(x=>({r:x.r,t:x.t})),level:S.level,...(S.noHard?{nh:1}:{})});
 P=P.slice(-200);saveP();skMark("x");
}
function endMod(){
 stopTick();if(S.sec=="listening")lStop();
 const {r,t}=score();S.scores.push({r,t});S.hist.push({mod:S.mod,items:S.items,ans:S.ans});
 if(S.mod==1){
  S.level=r/t>=CFG.hardThreshold?"hard":"easy";S.items=build(2,S.level);
  if(!S.items.length&&S.level=="hard"){S.level="easy";S.noHard=true;S.items=build(2,"easy")} // a Listening test may have no hard version yet
  else if(!S.items.length&&S.level=="easy"){S.level="hard";S.noEasy=true;S.items=build(2,"hard")} // ...or no easy version
  modBreak();
 }else{saveRun();if(fxRun())fxSection();else results()}
}
// The screen between the two modules. S.mid = true while it shows, so "Save and leave" knows Module 2 hasn't started.
function modBreak(){
 S.mid=true;S.live=true;guard="test";
 app.innerHTML=`<h1>Module 1 complete</h1><p>You can't return to it. ${S.sec=="listening"?"In Module 2 each question again has its own countdown (20 or 30 seconds), which starts after its recording. Module 2 starts when you press the button.":`Module 2 has a ${mins()[1]}-minute timer that starts when you press the button.`}</p><button class="btn" id="m2">Start Module 2</button>`;srSay("Module 1 complete.");
 document.getElementById("m2").onclick=()=>startMod(2);
}
// ===== PAUSE AND CONTINUE A TEST (design-inner-screens, Step 8) =====
// "Save and leave" (in the "Leave this test?" box, js/navigation.js) keeps a running Reading or Listening test in
// localStorage "toefl_run" (synced as box "ru"): {reading: "<run as JSON text>", listening: "..."}, at most one paused
// test per section. Each run is kept as one piece of text, so two devices never mix the parts of two runs.
// A run: test (the test's name), name (S.name), mod, i (question), ans (answers), left (seconds), n (questions in the
// module, to notice a changed test), level/noHard/noEasy (Module 2), scores and h1 (Module 1 result and answers),
// mid (Module 1 finished, Module 2 not started), played (Listening clips already heard), d (when it was saved).
const runAll=()=>{try{const o=JSON.parse(localStorage.getItem("toefl_run")||"{}");return o&&typeof o=="object"&&!Array.isArray(o)?o:{}}catch(e){return {}}};
function runGet(sec){try{const r=JSON.parse(runAll()[sec]||"null");return r&&typeof r=="object"&&r.test&&(r.e||1)===TED?r:null}catch(e){return null}} // a paused run of the old tests (no e) is ignored
function runPut(sec,r){const o=runAll();if(r)o[sec]=JSON.stringify(r);else delete o[sec];lsSet("toefl_run",JSON.stringify(o));xNote("ru")}
const runOf=(sec,test)=>{const r=runGet(sec);return r&&r.test===test?r:null};
const runTest=()=>S.sec=="listening"?String(S.name||"").replace(/^Listening \u00B7 /,""):S.name;
// Only a running Reading or Listening test (S.live; Build a Sentence also uses guard "test") can be paused,
// and only a real test (a Random exam is a new mix every time, so it can't be rebuilt).
const runCan=()=>guard==="test"&&S.live&&!!S.name&&S.name!=="Random exam"&&(S.mod==1||S.hist&&S.hist.length);
function runSave(){
 if(!runCan())return false;
 if(S.sec=="listening"&&S.audio){const it=S.items[S.i];if(it)S.played[it.t.id]=1;lStop()} // a clip that started counts as heard
 const h1=S.hist&&S.hist[0];
 const run={e:TED,test:runTest(),name:S.name,mod:S.mid?2:S.mod,i:S.mid?0:S.i,ans:S.mid?[]:S.ans,left:S.mid?(S.sec=="listening"?0:mins()[1]*60):Math.max(S.left,0),n:S.mid?0:S.items.length,
  level:S.level,noHard:!!S.noHard,noEasy:!!S.noEasy,scores:S.mod==2||S.mid?S.scores:[],h1:h1?h1.ans:null,mid:!!S.mid,played:S.sec=="listening"?Object.keys(S.played||{}):[],d:Date.now()};
 if(fxRun()){fxKeep(run);return true} // a Full Exam keeps its own paused module (js/full-exam.js)
 runPut(S.sec,run);
 lastNote(["run",S.sec,runTest()]);
 return true;
}
// "Module 2 · 6 min left" for the Continue cards and rows
const runLine=r=>`Module ${r.mod} \u00B7 ${r.mid?"not started":/^Listening/.test(r.name||"")?`question ${(r.i||0)+1} of ${r.n}`:Math.max(1,Math.round(r.left/60))+" min left"}`;
// Opens a paused test where the student stopped. Reading tests are already loaded; Listening loads its file first.
async function runResume(sec){
 const r=runGet(sec);if(!r)return;
 // The Reading tests file didn't load (slow or no internet): keep the paused test and show the error with "Try again".
 if(sec=="reading"&&!ALL.tasks.length){go(savedTests);return}
 let src=ALL;
 if(sec=="listening"){src=await loadListening();if(!src){go(listenTests);return}}
 D.tasks=src.tasks.filter(t=>t.test==r.test);D.q=src.q;
 const items=runSet(sec,r);
 if(!items){runPut(sec,null);go(()=>runGone(r));return}
 go(()=>runShow(r,items));
}
// Puts a paused run back into S (D must hold the test's tasks). Returns the module's items, or null if the test has changed.
function runSet(sec,r){
 S.sec=sec;S.name=r.name;S.level=r.level;S.noHard=r.noHard;S.noEasy=r.noEasy;S.scores=r.scores||[];S.played={};(r.played||[]).forEach(k=>S.played[k]=1);
 S.hist=r.mod==2?[{mod:1,items:build(1),ans:r.h1||[]}]:[];
 const items=r.mod==2?build(2,r.level):build(1);
 if(!items.length||(!r.mid&&items.length!==r.n))return null;
 return S.items=items;
}
// Opens the module (or the page between the modules) where the student stopped
function runShow(r,items){
 if(r.mid){S.mod=1;modBreak();return}
 S.mod=r.mod;S.i=Math.min(r.i||0,items.length-1);S.ans=Array.isArray(r.ans)?r.ans:[];S.left=r.left;S.rev=false;S.mid=false;S.live=true;guard="test";
 S.paused=false;S.qAt=S.i; // Listening: keep the seconds this question had left (a recording not heard yet resets them in lShow)
 startTick();show();
}
// When a paused test can't be continued because the test itself has changed since.
function runGone(r){app.innerHTML=`<h1>${esc(r.test)}</h1><div class="card warn"><b>This paused test can't be continued.</b><p style="margin:6px 0 0">The test has changed since you paused it. Please start it again.</p></div><div class="row"><button class="btn alt" id="bk">Back</button></div>`;document.getElementById("bk").onclick=goBack}
// The card on a test's start screen when it is paused: Continue / Start again.
function runCard(r){return `<div class="card" style="border-color:var(--amber-line);background:var(--amber-50)"><b>You paused this test</b><p style="margin:6px 0 0">${r.mid?"You finished Module 1. Module 2 hasn't started yet.":`Module ${r.mod}, question ${(r.i||0)+1} of ${r.n}${/^Listening/.test(r.name||"")?"":`, ${fmt(r.left)} left`}.`}</p><p class="muted" style="margin:4px 0 0">Continue where you stopped, or start again from Module 1.</p></div>`}
let EX=[];const EXC={};
function mistakes(hist){const out=[];EX=[];for(const k in EXC)delete EXC[k];
 hist.forEach(h=>h.items.forEach((it,i)=>{const a=h.ans[i];
  if(it.k=="ctw"){
   const w=it.bl.map((b,k)=>({b,y:((a||[])[k]||"").trim()})).filter(x=>x.y.toLowerCase()!=x.b.ans.toLowerCase());
   if(w.length)out.push(`<div class="card"><b>Module ${h.mod} · Complete the words</b><p class="muted">${w.length} of ${it.bl.length} words wrong</p>${w.map(x=>`<div><span class="warn">${esc(x.b.stem+(x.y||"(blank)"))}</span> → <b class="ok">${esc(x.b.stem+x.b.ans)}</b></div>`).join("")}</div>`);
  }else{
   const q=it.q,s=q.kind=="sentence",good=s?(a||"")==q.correct.trim():a!=null&&"ABCD"[a]==q.correct;
   if(!good){const ci="ABCD".indexOf(q.correct);
    const yours=s?(a||""):(a==null?"":"ABCD"[a]+". "+q.opts[a]);
    const cor=s?q.correct:"ABCD"[ci]+". "+q.opts[ci],n=EX.length;
    EX.push({section:it.t.audio?"listening":"reading",kind:q.kind||"",passage:q.kind=="insert"?it.t.text:it.t.text.replace(/\{[A-D]\}/g,"").slice(0,4000),question:q.q,options:s?[]:q.opts,correct:cor,chosen:yours});
    out.push(`<div class="card"><b>Module ${h.mod} · ${esc(it.t.title)}</b><p>${esc(q.q)}</p><p><span class="muted">Your answer:</span> <span class="warn">${esc(yours||"No answer")}</span></p><p><span class="muted">Correct answer:</span> <b class="ok">${esc(cor)}</b></p>${it.t.audio?`<audio controls preload="none" src="${esc(audioSrc(it.t.audio))}" style="width:100%;margin:0 0 10px"></audio>`:""}${it.t.text?`<button class="btn alt" data-ex="${n}">Show AI explanation</button>`:""}<div id="exb${n}"></div></div>`)}
  }}));
 return out}
function passageView(text,ev,whole){
 const mk=x=>x.replace(/\{([A-D])\}/g,'<b class="mk">[$1]</b>');
 let m=null;
 if(ev){try{m=text.match(new RegExp(ev.trim().replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\s+/g,"\\s+")))}catch(e){}}
 if(!m)return whole?mk(esc(text)):"";
 const a=m.index,b=a+m[0].length;let s=0,e=text.length;
 if(!whole){
  let k=a;while(k>0&&/\s/.test(text[k-1]))k--;
  if(k>0){k--;while(k>0&&!/[.!?\n]/.test(text[k-1]))k--;while(k<a&&/\s/.test(text[k]))k++;s=k}
  k=b;while(k<text.length&&/\s/.test(text[k]))k++;
  if(k<text.length){while(k<text.length&&!/[.!?\n]/.test(text[k]))k++;e=Math.min(k+1,text.length)}
 }
 return (s>0?"\u2026 ":"")+mk(esc(text.slice(s,a))+`<span class="hl">${esc(m[0])}</span>`+esc(text.slice(b,e)))+(e<text.length?" \u2026":"");
}
function showExpl(i,e,r,box){
 const ev=e.kind=="sentence"?e.correct:e.kind=="insert"?"{"+e.correct[0]+"}":(r.evidence||"");
 const ex=passageView(e.passage,ev,false),full=passageView(e.passage,ev,true);let open=false;
 box.innerHTML=`<div class="passage" id="exp${i}" style="max-height:none;margin:10px 0 0"${ex?"":" hidden"}>${ex}</div><button class="btn alt" id="exf${i}" style="margin-top:8px">Read full passage</button><p style="margin:10px 0 0"><b>Explanation:</b> ${esc(r.explanation)}</p><p class="muted" style="margin:6px 0 0;font-size:14px">AI-generated, so it can be wrong. Check it against the passage.</p>`;
 document.getElementById("exf"+i).onclick=ev2=>{
  open=!open;const p=document.getElementById("exp"+i);
  p.innerHTML=open?full:ex;p.style.maxHeight=open?"50vh":"none";p.hidden=!open&&!ex;
  ev2.target.textContent=open?(ex?"Show only the excerpt":"Hide full passage"):"Read full passage";
 };
}
async function explain(i,b){
 const box=document.getElementById("exb"+i),e=EX[i];
 if(!box||!e)return;
 b.disabled=true;b.textContent="Thinking\u2026";box.innerHTML="";
 try{
  const k=i+":"+GRLANG,r=EXC[k]||(EXC[k]=await callAI({task:"explain",...e,lang:GRLANG})); // lang: the Explanations language (Profile)
  if(!r||!r.explanation)throw new Error("empty");
  showExpl(i,e,r,box);
  b.remove();
 }catch(err){
  delete EXC[i+":"+GRLANG];b.disabled=false;b.textContent="Try again";
  box.innerHTML=`<p class="warn" style="margin:10px 0 0">Couldn't get an explanation. Try again in a moment. If this keeps happening, the free daily limit may be used up.</p>`;
 }
}
// The results page. It keeps its own copy of the scores (X), so going Back or Forward to an old results page
// later shows that test, not the one started after it.
function results(){
 const X={sec:S.sec,scores:S.scores.map(x=>({...x})),level:S.level,noHard:!!S.noHard,noEasy:!!S.noEasy,hist:S.hist.slice()};
 R[idx]=()=>resultsPage(X);resultsPage(X);srSay("Test complete. Your results are on the screen.");
}
function resultsPage(X){
 guard=false;S.live=false;
 const [a,b]=X.scores,hard=X.level=="hard",mk=mistakes(X.hist),sec=X.sec=="listening"?"Listening":"Reading",sl=sec.toLowerCase();
 app.innerHTML=`<h1>${sec} complete</h1>
 <div class="card"><div class="big">${a.r+b.r}/${a.t+b.t}</div><p class="muted">raw score (correct answers)</p></div>
 <div class="card"><b>Module 1:</b> ${a.r} of ${a.t} correct (${Math.round(100*a.r/a.t)}%)</div>
 <div class="card"><b>Module 2, ${X.level} version:</b> ${b.r} of ${b.t} correct<br>
 <span class="muted">${X.noEasy?"This test has only the hard version of Module 2, so everyone gets it, whatever their Module 1 score.":X.noHard?"This test has only the easy version of Module 2, so everyone gets it. Your score is not capped.":hard?`You reached the hard version, so the top ${sl} scores were open to you.`:`Module 1 routed you to the easy version, which caps the maximum ${sl} score (in this app's estimate, at ${EASY_CAP.toFixed(1)}, as the Exam guide describes).`}</span></div>
 <div class="card"><div class="big" style="font-size:32px">${bandTxt(testBand({s:X.scores,level:X.level,nh:X.noHard}))} <span class="muted" style="font:600 16px Inter,system-ui,sans-serif">/ 6</span></div><p class="muted" style="margin:6px 0 0">Estimated band for this test. Unofficial: it uses a teacher's rubric (raw score out of 50), because ETS publishes no official conversion chart.</p></div>
 <h2 style="font:700 22px Inter,system-ui,sans-serif;margin:22px 0 10px">Review your mistakes (${mk.length})</h2>
 ${mk.length?mk.join(""):'<div class="card">No mistakes. Every answer was correct.</div>'}
 <button class="btn" id="again">${X.fx?"Back to the exam results":"Practice again"}</button>`;
 app.querySelectorAll("[data-ex]").forEach(b=>b.onclick=()=>explain(+b.dataset.ex,b));
 document.getElementById("again").onclick=X.fx?goBack:toExams; // X.fx: opened from the results of a Full Exam
}
