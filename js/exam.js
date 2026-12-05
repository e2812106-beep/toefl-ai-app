// TOEFL tab: exam menu, saved tests, random exam, running a timed test, results and AI explanations of mistakes.
// ===== EXAM =====
const mins=()=>S.sec=="listening"?LISTEN.minutes:CFG.minutes; // exam minutes for the current section
let S={mod:1,items:[],i:0,ans:[],left:0,tick:null,scores:[],level:null,rev:false};
const RX=/(\w+)\[(\w+)\]/g;const RK={ctw:0,daily:1,academic:2};const key=t=>RK[t.type]*2+(t.type=="daily"&&t.text.length>450?1:0);
function pass(it,sel){const t=it.t.text,k=it.q.kind;
 if(k=="sentence")return t.replace(/\{[A-D]\}/g,"").split("\n\n").map(p=>(p.match(/[^.!?]+[.!?]+\s*/g)||[p]).map(s=>`<span class="sn${sel===s.trim()?" sel":""}" data-t="${esc(s.trim())}">${esc(s)}</span>`).join("")).join("\n\n");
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
// TOEFL hub (new design): Recommended next (coming soon), mock exam by section, study tools.
function hubRow(id,ic,t,sub,pct,right){return `<button class="lr" id="${id}"><span class="ic">${ico(ic)}</span><span class="tx"><span class="tr2"><span class="tt">${t}</span>${right||""}</span>${pct==null?"":`<span class="pb"><i style="width:${pct}%"></i></span>`}<span class="st" id="${id}s">${sub}</span></span></button>`}
// Recommended next: a section with no results yet comes first (Reading, Listening, Writing);
// otherwise the section with the lowest band. Then the first test in it that isn't done yet.
function recPick(sc,rn,ln){
 const did=n=>P.some(x=>x.name===n),first=(ns,f)=>ns.find(n=>!did(f(n)))||ns[0];
 let k=["R","L","W"].find(x=>sc[x]==null);
 if(!k)k=["R","L","W"].reduce((a,x)=>sc[x]<sc[a]?x:a,"R");
 const why=sc[k]==null?"You haven't tried this section yet.":"Your weakest section right now.";
 if(k=="R"&&rn.length){const n=first(rn,x=>x);return {t:`Reading \u00B7 ${n}`,x:`${why} Two adaptive modules, about 30 minutes.`,go:()=>go(()=>intro(n))}}
 if(k=="L"){if(!ln)return {t:"Listening",x:`${why} Pick a test with audio. Use headphones.`,go:()=>go(listenTests)};const n=first(ln,x=>"Listening \u00B7 "+x);return {t:`Listening \u00B7 ${n}`,x:`${why} Two modules with audio, about 25 minutes. Use headphones.`,go:()=>{go(()=>lIntro(n))}}}
 const W=wDone(),em=(W.em||{}),ds=(W.ds||{});
 const ei=[...Array(16).keys()].find(i=>em[i]==null),di=[...Array(25).keys()].find(i=>ds[i]==null);
 if(ei!=null)return {t:`Write an E-mail \u00B7 Test ${ei+1}`,x:`${why} One e-mail, 7 minutes, with AI feedback.`,go:()=>go(()=>emRun(ei))};
 if(di!=null)return {t:`Academic Discussion \u00B7 Test ${di+1}`,x:`${why} One post, 10 minutes, with AI feedback.`,go:()=>go(()=>dsRun(di))};
 return {t:"Writing practice",x:why,go:()=>go(writingMenu)};
}
// TOEFL hub (new design): Recommended next, mock exam by section with bands, study tools.
function hubRow(id,ic,t,sub,pct,right){return `<button class="lr" id="${id}"><span class="ic">${ico(ic)}</span><span class="tx"><span class="tr2"><span class="tt">${t}</span><span class="sc" id="${id}b">${right||""}</span></span>${pct==null?"":`<span class="pb"><i style="width:${pct}%"></i></span>`}<span class="st" id="${id}s">${sub}</span></span></button>`}
function examMenu(){rs("examMenu");
 const tok=GEN,pc=(a,b)=>b?Math.round(100*a/b):0,did=n=>P.some(x=>x.name===n),sc=scores();
 const rn=[...new Set(ALL.tasks.map(t=>t.test).filter(Boolean))],rd=rn.filter(did).length;
 const W=wDone(),wd=Object.values(W).reduce((n,o)=>n+(o&&typeof o=="object"?Object.keys(o).length:0),0);
 let pt=1;while(pt<=16&&plProg(pt)>=PLSEC.length)pt++;
 const week=Math.min(8,Math.ceil(pt/2)),pdone=[...Array(16).keys()].reduce((n,i)=>n+plProg(i+1),0);
 const b=k=>sc[k]==null?"":bandTxt(sc[k]);
 app.innerHTML=`<div class="pg">
 <div class="ph"><div><p class="eyebrow">Exam preparation</p><h1>TOEFL iBT</h1><p class="sub">2026 format \u00B7 scored 1\u20136</p></div></div>
 <div class="hero" id="rec"></div>
 <div><div class="sh2"><h2>Mock exam by section</h2></div><div class="lc">
 ${hubRow("st","doc","Reading",rn.length?`${rd} of ${rn.length} tests done`:"Timed reading tests",pc(rd,rn.length),b("R"))}
 ${hubRow("ls","head","Listening","Timed listening tests with audio",0,b("L"))}
 ${hubRow("wr","pencil","Writing",`${wd} ${wd==1?"task":"tasks"} done`,0,b("W"))}
 <button class="lr dim" id="sp"><span class="ic gr">${ico("mic")}</span><span class="tx"><span class="tt">Speaking</span><span class="st">Coming soon</span></span></button>
 </div></div>
 <div><div class="sh2"><h2>Study tools</h2></div><div class="tg">
 <button class="tl" id="pl">${ico("list")}<b>8-week plan</b>${pdone?`<span class="pb"><i style="width:${pc(pdone,16*PLSEC.length)}%"></i></span><span>${pt>16?"All 16 topics done":`Week ${week} of 8`}</span>`:"<span>16 topics: words, reading, listening, speaking</span>"}</button>
 <button class="tl" id="tt">${ico("ai")}<b>Train text</b><span>A new AI reading task in the exam format</span></button>
 <button class="tl" id="rx">${ico("shuffle")}<b>Random exam</b><span>Mixed tasks from the saved tests</span></button>
 <button class="tl" id="eg">${ico("chat")}<b>Exam guide</b><span>How each section works</span></button>
 </div></div></div>`;
 const hero=ln=>{const r=recPick(sc,rn,ln),h=document.getElementById("rec");if(!h)return;h.innerHTML=`<div class="hrow2"><span class="hic">${ico("exam")}</span><div class="ht"><p class="hs">Recommended next</p><h2>${esc(r.t)}</h2></div></div><p class="hx">${esc(r.x)}</p><button class="hbtn" id="hx">Start</button>`;document.getElementById("hx").onclick=r.go};
 hero(null);
 document.getElementById("st").onclick=()=>go(savedTests);document.getElementById("ls").onclick=()=>go(listenTests);document.getElementById("wr").onclick=()=>go(writingMenu);
 document.getElementById("sp").onclick=e=>comingSoon(e.currentTarget.querySelector(".st"));
 document.getElementById("pl").onclick=()=>go(planMenu);document.getElementById("eg").onclick=()=>go(guide);
 document.getElementById("tt").onclick=()=>go(()=>confirmScreen("Train text",()=>swap(textMenu)));document.getElementById("rx").onclick=randomExam;
 // Listening tests and the writing files load separately, so their numbers are filled in when they arrive.
 loadListening().then(L=>{if(tok!==GEN||!L)return;const ln=[...new Set(L.tasks.map(t=>t.test).filter(Boolean))],d=ln.filter(n=>did("Listening \u00B7 "+n)).length,e=document.getElementById("lss");hero(ln);if(!e||!ln.length)return;e.textContent=`${d} of ${ln.length} tests done`;const bb=e.parentNode.querySelector(".pb i");if(bb)bb.style.width=pc(d,ln.length)+"%"}).catch(()=>{});
 Promise.all([loadBS(),loadEM(),loadDS()]).then(([x,y,z])=>{if(tok!==GEN)return;const tot=x.tests.length+y.tests.length+z.tests.length,e=document.getElementById("wrs");if(!e)return;e.textContent=`${wd} of ${tot} tasks done`;const bb=e.parentNode.querySelector(".pb i");if(bb)bb.style.width=pc(wd,tot)+"%"}).catch(()=>{});
}
// TOEFL tab → Mock exam: the full timed tests
function mockMenu(){rs("mockMenu");
 app.innerHTML=`<h1>Mock exam</h1>${mcard('id="fe"',"exam","Full Exam","All four sections, like the real test")}${mcard('id="st"',"doc","Reading Section","Timed reading tests")}${mcard('id="ls"',"head","Listening Section","Timed listening tests with audio")}${mcard('id="wr"',"pencil","Writing Section","Timed writing tasks")}${mcard('id="sp"',"mic","Speaking Section","Timed speaking tasks")}<div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 document.getElementById("st").onclick=()=>go(savedTests);document.getElementById("ls").onclick=()=>go(listenTests);document.getElementById("wr").onclick=()=>go(writingMenu);document.getElementById("bk").onclick=goBack;
 ["fe","sp"].forEach(id=>{document.getElementById(id).onclick=e=>comingSoon(e.currentTarget)});
}
// TOEFL tab → Exam practice: AI tasks and random mixes
function practiceMenu(){rs("practiceMenu");
 app.innerHTML=`<h1>Exam practice</h1>${mcard('id="tt"',"doc","Train text","AI reading tasks in the exam format")}${mcard('id="rx"',"shuffle","Random exam","A new mix of tasks every time")}<div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 document.getElementById("tt").onclick=()=>go(()=>confirmScreen("Train text",()=>swap(textMenu)));document.getElementById("rx").onclick=randomExam;document.getElementById("bk").onclick=goBack;
}
// Reading tests list (design-inner-screens, screen 01). Status and band of each test come from its latest run in P
// (testBand in js/home.js); the grey line under each test lists its academic passages from tests/reading.json.
let rtF="all"; // the chosen filter chip: all / todo / done (not saved)
const rtTopics=n=>ALL.tasks.filter(t=>t.test==n&&t.type=="academic"&&t.title).map(t=>t.title.replace(/^The\s+/,"")).join(" \u00B7 ");
function savedTests(){rs("savedTests");
 const names=[...new Set(ALL.tasks.map(t=>t.test).filter(Boolean))];
 const last={};for(const x of P)if(names.includes(x.name)&&(!last[x.name]||x.d>=last[x.name].d))last[x.name]=x;
 const bands=Object.values(last).map(testBand),done=bands.length;
 const avg=done?bandTxt(half(bands.reduce((a,b)=>a+b,0)/done)):"\u2013",best=done?bandTxt(Math.max(...bands)):"\u2013";
 const mins=CFG.minutes[0]+CFG.minutes[1];
 const stats=`<div class="in-stats"><div><b>${done} / ${names.length}</b><span>Tests done</span></div><div><b>${avg}</b><span>Average band</span></div><div><b>${best}</b><span>Best</span></div></div>`;
 const head=backHead("TOEFL \u00B7 Mock exam","Reading",`2 modules \u00B7 about ${mins} min \u00B7 Module 2 adapts to your score`);
 if(!names.length){app.innerHTML=`<div class="pg">${head}${loadErr()}${D.error?"":'<div class="wc"><p>No tests yet.</p></div>'}</div>`;retryBtn();return}
 const draw=()=>{
  const show=names.filter(n=>rtF=="all"||(rtF=="done")==!!last[n]);
  document.getElementById("rtl").innerHTML=show.length?`<div class="lc">${show.map(n=>{const x=last[n],m=n.match(/\d+/);
   return listRow({n:m&&m[0].length<3?m[0]:"\u2022",title:n,sub:rtTopics(n),status:x?"done":"new",band:x?bandTxt(testBand(x)):"",attrs:`data-i="${names.indexOf(n)}"`})}).join("")}</div>`
   :`<div class="wc"><p class="muted">${rtF=="done"?"No tests done yet. Pick a test under \u201cTo do\u201d to start.":"You\u2019ve done every test. Well done!"}</p></div>`;
  document.querySelectorAll("#rtl [data-i]").forEach(b=>b.onclick=()=>{const nm=names[+b.dataset.i];go(()=>intro(nm))});
 };
 app.innerHTML=`<div class="pg">${head}${loadErr()}${stats}${chips("rtc",[["all","All",names.length],["todo","To do",names.length-done],["done","Done",done]],rtF,"Filter tests")}<div id="rtl"></div></div>`;
 onChips("rtc",k=>{rtF=k;draw()});draw();retryBtn();
}
// The card shown when tests/reading.json could not be loaded, with a "Try again" button (reloads the page,
// which reopens the same screen). retryBtn() makes the button work after the screen is drawn.
function loadErr(){return D.error?`<div class="card warn"><b>The Reading tests could not be loaded.</b><p style="margin:6px 0 0">${esc(D.error)}</p><button class="btn" id="lretry" style="margin-top:8px">Try again</button></div>`:""}
function retryBtn(){const b=document.getElementById("lretry");if(b)b.onclick=()=>location.reload()}
function randomSet(){
 const T=ALL.tasks,pk=a=>[...a].sort(()=>Math.random()-.5);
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
 D.q=ALL.q;const n=D.tasks.length;
 // A test can only start if every part has questions (otherwise the test screen would break).
 const empty=[[1,"","Module 1"],[2,"easy","Module 2 (easy version)"],[2,"hard","Module 2 (hard version)"]].filter(x=>!build(x[0],x[1]).length).map(x=>x[2]);
 app.innerHTML=`<h1>${esc(name)}</h1>
 <p>Module 1 (routing) is the same for everyone. Your result decides whether Module 2 is easier or harder. Each module has one timer, and you can move back and forth inside it. Once you finish Module 1, you can't return to it.</p>
 <div class="card"><b>${CFG.minutes[0]} min</b> for Module 1 · <b>${CFG.minutes[1]} min</b> for Module 2 · ${n} tasks in this exam</div>
 ${!ALL.tasks.length&&D.error?loadErr():empty.length?`<div class="card warn"><b>This test isn't ready yet.</b><p style="margin:6px 0 0">These parts have no questions: ${empty.join(", ")}.</p><p class="muted" style="margin:6px 0 0">For the teacher: check the module (1 or 2) and level (all, easy or hard) fields for this test in tests/reading.json.</p></div>`:""}
 <div class="row"><button class="btn alt" id="hm">Back</button>${empty.length?"":`<button class="btn" id="go">Start Module 1</button>`}</div>`;
 document.getElementById("hm").onclick=goBack;retryBtn();
 if(!empty.length)document.getElementById("go").onclick=()=>{S.sec="reading";S.noHard=false;S.noEasy=false;S.name=name;S.scores=[];S.hist=[];S.level=null;S.items=build(1);go(()=>startMod(1))};
}
function startMod(m){
 S.mod=m;S.i=0;S.ans=[];S.rev=false;S.left=mins()[m-1]*60;guard="test";
 clearInterval(S.tick);
 S.tick=setInterval(()=>{if(S.paused)return;S.left--;const t=document.getElementById("t");if(t)t.textContent=fmt(Math.max(S.left,0));if(S.left<=0)endMod()},1000);
 show();
}
// The dark green bar at the top of a running test (also used by js/listening.js).
// The close button goes Back, which asks "Leave this test?" first (see leaveDialog in js/navigation.js).
function xHead(){const n=S.items.length,a=S.items.filter((_,i)=>S.sec=="listening"?S.ans[i]!=null:done(i)).length,sec=S.sec=="listening"?"Listening":"Reading";
 return `<div class="xt"><div class="r1"><button class="x" id="xc" aria-label="Leave the test">${ico("x")}</button><div class="c"><b>${sec} \u00B7 Module ${S.mod}</b><span>${esc(String(S.name||"").replace(/^Listening \u00B7 /,""))}</span></div><span class="tm">${ico("clock")}<span id="t">${fmt(Math.max(S.left,0))}</span></span></div><div class="r2"><span>Question ${S.i+1} of ${n}</span><span>${a} answered</span></div><div class="hbar"><i style="width:${n?100*(S.i+1)/n:0}%"></i></div></div>`}
function show(){if(S.sec=="listening"){lShow();return}
 const it=S.items[S.i],last=S.i==S.items.length-1;let body;
 if(S.rev){
  body=`<div class="card"><b>Review</b><p class="muted">${S.items.filter((_,i)=>!done(i)).length} item(s) unanswered.${S.mod==1?" Once you finish this module you can't return to it.":""}</p>
  <div class="grid">${S.items.map((_,i)=>`<button data-j="${i}" class="${done(i)?"done":""} ${i==S.i?"cur":""}" aria-label="Item ${i+1}">${i+1}</button>`).join("")}</div></div>`;
 }else if(it.k=="ctw"){
  let n=0;const a=S.ans[S.i]||[];
  const html=esc(it.t.text).replace(RX,(_,s,h)=>{const k=n++;return `${s}<input class="blank" data-b="${k}" maxlength="${h.length}" size="${h.length+1}" value="${esc(a[k]||"")}" placeholder="${"_".repeat(h.length)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Missing ${h.length} letters">`});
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
 app.querySelectorAll(".sn").forEach(s=>s.onclick=()=>{S.ans[S.i]=s.dataset.t;app.querySelectorAll(".sn").forEach(x=>x.classList.toggle("sel",x===s))});
 app.querySelectorAll(".blank").forEach(inp=>inp.oninput=()=>{(S.ans[S.i]=S.ans[S.i]||[])[+inp.dataset.b]=inp.value});
 app.querySelectorAll(".grid button").forEach(b=>b.onclick=()=>{S.i=+b.dataset.j;S.rev=false;show()});
 document.getElementById("bk").onclick=()=>{if(S.rev)S.rev=false;else S.i--;show()};
 document.getElementById("rv").onclick=()=>{S.rev=!S.rev;show()};
 document.getElementById("nx").onclick=()=>{if(last)endMod();else{S.rev=false;S.i++;show()}};
}
function saveRun(){
 P.push({d:Date.now(),name:S.name||"Test",s:S.scores.map(x=>({r:x.r,t:x.t})),level:S.level});
 P=P.slice(-200);saveP();
}
function endMod(){
 clearInterval(S.tick);if(S.sec=="listening")lStop();
 const {r,t}=score();S.scores.push({r,t});S.hist.push({mod:S.mod,items:S.items,ans:S.ans});
 if(S.mod==1){
  S.level=r/t>=CFG.hardThreshold?"hard":"easy";S.items=build(2,S.level);
  if(!S.items.length&&S.level=="hard"){S.level="easy";S.noHard=true;S.items=build(2,"easy")} // a Listening test may have no hard version yet
  else if(!S.items.length&&S.level=="easy"){S.level="hard";S.noEasy=true;S.items=build(2,"hard")} // ...or no easy version
  app.innerHTML=`<h1>Module 1 complete</h1><p>You can't return to it. Module 2 has a ${mins()[1]}-minute timer that starts when you press the button.</p><button class="btn" id="m2">Start Module 2</button>`;
  document.getElementById("m2").onclick=()=>startMod(2);
 }else{saveRun();results()}
}
let EX=[];const EXC={};
function mistakes(){const out=[];EX=[];for(const k in EXC)delete EXC[k];
 S.hist.forEach(h=>h.items.forEach((it,i)=>{const a=h.ans[i];
  if(it.k=="ctw"){
   const w=it.bl.map((b,k)=>({b,y:((a||[])[k]||"").trim()})).filter(x=>x.y.toLowerCase()!=x.b.ans.toLowerCase());
   if(w.length)out.push(`<div class="card"><b>Module ${h.mod} · Complete the words</b><p class="muted">${w.length} of ${it.bl.length} words wrong</p>${w.map(x=>`<div><span class="warn">${esc(x.b.stem+(x.y||"(blank)"))}</span> → <b class="ok">${esc(x.b.stem+x.b.ans)}</b></div>`).join("")}</div>`);
  }else{
   const q=it.q,s=q.kind=="sentence",good=s?(a||"")==q.correct.trim():a!=null&&"ABCD"[a]==q.correct;
   if(!good){const ci="ABCD".indexOf(q.correct);
    const yours=s?(a||""):(a==null?"":"ABCD"[a]+". "+q.opts[a]);
    const cor=s?q.correct:"ABCD"[ci]+". "+q.opts[ci],n=EX.length;
    EX.push({kind:q.kind||"",passage:q.kind=="insert"?it.t.text:it.t.text.replace(/\{[A-D]\}/g,"").slice(0,4000),question:q.q,options:s?[]:q.opts,correct:cor,chosen:yours});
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
function results(){
 guard=false;R[idx]=results;
 const [a,b]=S.scores,hard=S.level=="hard",mk=mistakes(),sec=S.sec=="listening"?"Listening":"Reading",sl=sec.toLowerCase();
 app.innerHTML=`<h1>${sec} complete</h1>
 <div class="card"><div class="big">${a.r+b.r}/${a.t+b.t}</div><p class="muted">raw score (correct answers)</p></div>
 <div class="card"><b>Module 1:</b> ${a.r} of ${a.t} correct (${Math.round(100*a.r/a.t)}%)</div>
 <div class="card"><b>Module 2, ${S.level} version:</b> ${b.r} of ${b.t} correct<br>
 <span class="muted">${S.noEasy?"This test has only the hard version of Module 2, so everyone gets it, whatever their Module 1 score.":S.noHard?"You did well enough in Module 1 for the hard version, but this test doesn't have one yet, so you got the easy version.":hard?`You reached the hard version, so the top ${sl} scores were open to you.`:`Module 1 routed you to the easy version, which caps the maximum ${sl} score (in this app's estimate, at 4.0).`}</span></div>
 <div class="card"><div class="big" style="font-size:32px">${bandTxt(testBand({s:S.scores,level:S.level}))} <span class="muted" style="font:600 16px Inter,system-ui,sans-serif">/ 6</span></div><p class="muted" style="margin:6px 0 0">Estimated band for this test. Unofficial: it uses a teacher's rubric (raw score out of 50), because ETS publishes no official conversion chart.${S.level=="easy"?"":""}</p></div>
 <h2 style="font:700 22px Inter,system-ui,sans-serif;margin:22px 0 10px">Review your mistakes (${mk.length})</h2>
 ${mk.length?mk.join(""):'<div class="card">No mistakes. Every answer was correct.</div>'}
 <button class="btn" id="again">Practice again</button>`;
 app.querySelectorAll("[data-ex]").forEach(b=>b.onclick=()=>explain(+b.dataset.ex,b));
 document.getElementById("again").onclick=toExams;
}
