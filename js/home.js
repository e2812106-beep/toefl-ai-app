// Today tab (home screen, word of the day), Profile tab, and My progress.
// Cards marked "Coming soon" are placeholders for features still to build (see ROADMAP.md).
const ico=(n,cls)=>`<svg class="mi${cls?" "+cls:""}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const soonBadge=()=>`<span class="soonb">Coming soon</span>`;
// Reads a word aloud with the device's own voice (no AI, nothing sent anywhere).
function sayWord(w){try{const u=new SpeechSynthesisUtterance(w);u.lang="en-US";speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
async function fillWord(){  const tok=GEN,box=document.getElementById("wdb");  try{   const ws=await loadAcad();   if(tok!==GEN||!box)return;   const day=Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);   const w=ws[(day*7919)%ws.length],ex=w.examples[0]||"",saved=()=>hasV(w.word);   box.innerHTML=`<p class="wn">${esc(w.word)} <span>${esc(w.pos)}</span></p><p class="ru">${esc(w.ru)}</p><p class="ex">${wrap(ex)}</p>${w.ex_ru?`<p class="ru" style="font-size:14px">${esc(w.ex_ru)}</p>`:""}<button class="obtn" id="wsv"></button>`;   const s=document.getElementById("wsd");if(s){s.hidden=false;s.onclick=()=>sayWord(w.word)}   const b=document.getElementById("wsv"),paint=()=>{b.textContent=saved()?"Saved ✓":"Save to my words";b.disabled=saved()};   paint();   b.onclick=()=>{V.push({word:w.word,pos:w.pos,translation:w.ru.slice(0,60),example:ex,example_ru:w.ex_ru||""});saveV();skMark("w");paint();goalsPaint()};  }catch(e){if(tok===GEN&&box)box.innerHTML=`<p class="ru">Couldn't load the word. Check your connection.</p>`} }
// Today's goals = the three daily streak tasks (SKT in js/streak.js).
const GOALS={w:["Save a new word","1 min"],v:["Vocabulary exercise","5 min"],t:["Read one AI text","8 min"]};
function goalsHTML(){const tx=SK[skKey(new Date())]||{};return SKT.map(([f,,,s])=>`<button class="lr${tx[f]?" ok":""}" data-s="${s}"><span class="ck">${tx[f]?ico("check"):""}</span><span class="tt2">${GOALS[f][0]}<span class="sr">${tx[f]?" (done)":" (not done yet)"}</span></span>${tx[f]?"":`<span class="rt">${GOALS[f][1]}</span>`}</button>`).join("")}
function goalsPaint(){const g=document.getElementById("gls"),n=document.getElementById("gln");if(!g)return;const tx=SK[skKey(new Date())]||{};g.innerHTML=goalsHTML();n.textContent=SKT.filter(t=>tx[t[0]]).length+" of 3 done";g.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>go({vocab,vocabMenu,textMenu}[b.dataset.s]))}
const firstName=()=>String(ACC&&ACC.label||"Student").trim().split(/\s+/)[0];
function home(){rs("home");
 if(!ACC){login();return}
 const now=new Date(),h=now.getHours(),hi=h<5?"Good evening":h<12?"Good morning":h<18?"Good afternoon":"Good evening";
 const date=now.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}),n=skCur();
 const sec=[["Reading"],["Listening"],["Writing"],["Speaking"]];
 app.innerHTML=`<div class="pg">
 <div class="ph"><div><p class="date">${esc(date)}</p><h1>${hi}, ${esc(firstName())}</h1></div><button class="streak" id="sk" aria-label="Your streak: ${n} ${n==1?"day":"days"}">${ico("flame")}${n}</button></div>
 <div class="hero"><p class="hk">Continue where you left off <span>Coming soon</span></p><div class="ht"><h2>Your next step will appear here</h2><p class="hs">Soon this card will remember your last lesson, plan step or test, so you can carry on in one tap.</p></div><div class="hbar"><i style="width:0"></i></div><button class="hbtn" id="cn">Open the 8-week plan ${ico("go")}</button></div>
 <div class="wc est"><div class="top"><div><p class="lb">Your TOEFL estimate</p><p class="num">– <span>/ 6</span></p></div><span class="chip">Target: soon</span></div><div class="e4">${sec.map(([s])=>`<div><div class="r"><span>${s}</span><span>Not yet</span></div><div class="pb"><i style="width:0"></i></div></div>`).join("")}</div><p class="muted" style="margin:0;font-size:14px">${soonBadge()} Your score estimate (1–6) will be worked out from your mock exam results.</p><button class="lnk" id="mk">Take a mock exam →</button></div>
 <div><div class="sh2"><h2>Today's goals</h2><span id="gln"></span></div><div class="lc gl" id="gls"></div></div>
 <div class="wc wod"><div class="top"><span class="k">Word of the day</span><button class="ibtn" id="wsd" aria-label="Play pronunciation" hidden>${ico("sound")}</button></div><div id="wdb" class="wod"><p class="ru">Loading…</p></div></div>
 </div>`;
 goalsPaint();fillWord();
 document.getElementById("sk").onclick=()=>{SKM=0;go(streakPage)};
 document.getElementById("cn").onclick=()=>go(planMenu);
 document.getElementById("mk").onclick=()=>go(mockMenu);
}
// Profile tab: account, exam goal (coming soon), streak, stats, AI allowance, settings, sign out.
function profile(){rs("profile");
 if(!ACC){login();return}
 const tk=skKey(new Date()),tx=SK[tk]||{},left=SKT.filter(t=>!tx[t[0]]).length,cur=skCur(),best=skBest();
 const mon=new Date();mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
 const days=["M","T","W","T","F","S","S"].map((l,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);const k=skKey(d),x=SK[k],c=skDone(k)?"on":k===tk?"now":x&&(x.w||x.v||x.t)?"part":"";return `<div><b class="${k===tk?"now":""}">${l}</b><i class="${c}"></i></div>`}).join("");
 const lessons=Object.keys(GP).filter(k=>GP[k]&&GP[k].ok&&!/midterm|final/.test(k)).length;
 const lang=GRLANG==="ru"?"ru":"en";
 app.innerHTML=`<div class="pg">
 <div class="pf"><span class="av" aria-hidden="true">${esc(firstName().charAt(0).toUpperCase())}</span><div><h1>${esc(ACC.label)}</h1><p>Student code ${esc(ACC.code)}</p></div></div>
 <div class="hero"><p class="hk">My exam <span>Coming soon</span></p><div class="ht"><h2>Set your exam date</h2><p class="hs">Soon you can add your exam date and target score here, and see the days left.</p></div><div class="hb2"><div><span>Estimate now</span><b>–</b></div><div><span>Target</span><b>–</b></div></div><button class="hbtn" id="eg">Edit goal ${ico("go")}</button></div>
 <button class="wc" id="skc" style="display:flex;flex-direction:column;gap:14px;width:100%;font:inherit;color:inherit;text-align:left;cursor:pointer"><span class="skrow">${ico("flame")}<b>${cur}-day streak</b><span>Best ${best}</span></span><span class="wk" style="width:100%">${days}</span><span class="muted" style="font-size:14px">${left?`${left} ${left==1?"goal":"goals"} left today to ${cur?"keep":"start"} your streak.`:"All goals done today. See you tomorrow!"}</span></button>
 <div class="sg"><button class="sc3" id="tc"><b>${P.length}</b><span>Tests done</span></button><button class="sc3" id="wc"><b>${V.length}</b><span>Words saved</span></button><div class="sc3"><b>${lessons}</b><span>Lessons</span></div></div>
 ${quotaHTML()}
 <div class="lc sl">
  <button class="lr" id="pp">${ico("chart")}<span class="lab">My progress</span>${ico("go","chev")}</button>
  <div class="lr">${ico("contrast")}<span class="lab">Appearance</span><span class="seg" role="group" aria-label="Appearance">${[["auto","Auto"],["light","Light"],["dark","Dark"]].map(([k,l])=>`<button data-th="${k}" aria-pressed="${themePref()===k}">${l}</button>`).join("")}</span></div>
  <div class="lr">${ico("lang")}<span class="lab">Grammar explanations</span><span class="seg" role="group" aria-label="Grammar explanations language">${[["en","EN"],["ru","RU"]].map(([k,l])=>`<button data-lg="${k}" aria-pressed="${lang===k}">${l}</button>`).join("")}</span></div>
  <button class="lr" id="bg">${ico("alert")}<span class="lab">Report a problem</span>${ico("go","chev")}</button>
  <button class="lr out" id="so">${ico("out")}<span class="lab">Sign out</span></button>
 </div>
 <p class="foot">Unofficial practice, not an ETS test.</p>
 </div>`;
 paintQuota();
 document.getElementById("eg").onclick=e=>comingSoon(e.currentTarget);
 document.getElementById("skc").onclick=()=>{SKM=0;go(streakPage)};
 document.getElementById("tc").onclick=()=>go(progress);document.getElementById("wc").onclick=()=>go(myVocab);document.getElementById("pp").onclick=()=>go(progress);
 app.querySelectorAll("[data-th]").forEach(b=>b.onclick=()=>{setTheme(b.dataset.th);app.querySelectorAll("[data-th]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
 app.querySelectorAll("[data-lg]").forEach(b=>b.onclick=()=>{GRLANG=b.dataset.lg==="ru"?"ru":"en";try{localStorage.setItem("toefl_grlang",GRLANG)}catch(e){}xNote("gl");app.querySelectorAll("[data-lg]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
 document.getElementById("so").onclick=signOut;document.getElementById("bg").onclick=()=>window.open("https://forms.yandex.ru/u/6ae48c1ac45c07ddb60f479b","_blank","noopener");
}
function progress(){rs("progress");
 const tok=GEN,pc=(r,t)=>t?Math.round(100*r/t):0;
 const rows=[...P].reverse().map(x=>{
  const a=x.s[0],b=x.s[1],tr=a.r+b.r,tt=a.t+b.t,p=pc(tr,tt);
  const when=new Date(x.d).toLocaleString(undefined,{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
  return `<div class="card"><b>${esc(x.name)}</b> <span class="muted">${esc(when)}</span><div class="big" style="font-size:28px;margin:6px 0">${tr}/${tt} <span class="muted" style="font:600 16px Inter,system-ui,sans-serif">(${p}%)</span></div><div class="pb" style="height:6px"><i style="width:${p}%"></i></div><p style="margin:8px 0 0">Module 1: ${a.r}/${a.t} (${pc(a.r,a.t)}%)<br>Module 2${x.level?" ("+esc(x.level)+" version)":""}: ${b.r}/${b.t} (${pc(b.r,b.t)}%)</p></div>`}).join("");
 app.innerHTML=`<h1>My progress</h1><div class="sg" style="margin:0 0 12px"><div class="sc3"><b>${P.length}</b><span>tests finished</span></div><div class="sc3"><b>${V.length}</b><span>words saved</span></div><div class="sc3"><b id="apn">${Object.keys(AL).length}</b><span>academic words learned</span></div></div><h2 style="font:700 18px var(--hf);margin:22px 0 10px">Score history</h2>${rows||'<div class="card">No finished tests yet. Finish a Saved test or a Random exam and your results will appear here.</div>'}<p class="muted" id="sys">${syncStatusHTML()}</p><div class="row"><button class="btn alt" id="hm">Back</button></div>`;
 document.getElementById("hm").onclick=goBack;
 loadAcad().then(()=>{const e=document.getElementById("apn");if(tok===GEN&&e)e.textContent=AW.filter(w=>isL(w.id)).length}).catch(()=>{});
}
