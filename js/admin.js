// Admin screen (Profile → Admin screen), only for the teacher's own account.
// Hiding the button is not the protection: this file is public. The Worker checks two things before it sends any student
// data: the code must be an admin code, and the admin password must have been entered (adminJob in worker/worker.js).
// The password itself never leaves the device: admKey turns it into a long fingerprint, and only that is sent.
// Everything a student saved is untrusted text: always show it through esc(), or as a number through admNum().
// ===== ADMIN =====
const ADM_QUIET=7; // days without a save before a student counts as quiet
const admNum=x=>typeof x=="number"&&isFinite(x)?x:0;
const admTok=()=>{try{return sessionStorage.getItem("toefl_admin")||""}catch(e){return ""}};
const admKeep=t=>{try{sessionStorage.setItem("toefl_admin",t)}catch(e){}};
function admForget(){try{sessionStorage.removeItem("toefl_admin")}catch(e){}}
async function admKey(pass){
 const te=new TextEncoder(),k=await crypto.subtle.importKey("raw",te.encode(pass.normalize("NFKC")),"PBKDF2",false,["deriveBits"]);
 const b=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:te.encode("your-english-studio-admin"),iterations:600000},k,256);
 return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
}
// Days in a row with all three daily tasks, from another student's streak days (like skCur in js/streak.js)
function admStreak(k){
 const ok=d=>{const x=k&&k[skKey(d)];return !!(x&&x.w&&x.v&&x.t)},d=new Date();let n=0;
 if(!ok(d))d.setDate(d.getDate()-1);
 while(ok(d)){n++;d.setDate(d.getDate()-1)}
 return n;
}
// "Today", "Yesterday", "5 days ago", or the date. t = seconds (the Worker's clock)
function admWhen(t){
 if(!t)return "Not started yet";
 const d=new Date(t*1000),a=new Date(d),b=new Date();a.setHours(0,0,0,0);b.setHours(0,0,0,0);
 const n=Math.round((b-a)/864e5);
 return n<=0?"Today":n==1?"Yesterday":n<=30?n+" days ago":d.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
}
const admQuiet=s=>!s.saved||Date.now()/1000-s.saved>ADM_QUIET*86400;
const admErr=e=>e&&e.detail=="too many attempts"?"Too many wrong tries. Please wait 15 minutes.":e&&e.detail=="wrong password"?"That password isn't right.":e&&e.detail=="forbidden"?"This account is not an admin account.":"Couldn't connect. Check your internet and try again.";
// Runs an admin screen: asks for the password first if needed, then loads the data and draws it.
async function admRun(head,task,draw){
 if(!ACC||!ACC.admin){profile();return}
 const tok=GEN,here=()=>tok===GEN&&!!ACC;
 const wait=()=>{app.innerHTML=`<div class="pg">${head}<p class="muted" role="status">Loading…</p></div>`};
 const again=()=>admRun(head,task,draw);
 const fail=e=>{if(!here())return;app.innerHTML=`<div class="pg">${head}<div class="wc"><p style="margin:0 0 12px">${esc(admErr(e))}</p><button class="btn" id="rt">Try again</button></div></div>`;document.getElementById("rt").onclick=again};
 wait();
 try{
  if(admTok()){
   try{const r=await callAI({...task,token:admTok()});if(here())draw(r);return}
   catch(e){if(!e||e.detail!="admin locked")throw e;admForget()}
  }
  const s=await callAI({task:"admin_status"});
  if(here())admGate(head,!!s.set,again);
 }catch(e){fail(e)}
}
// The password form: choose a password the first time, enter it later.
function admGate(head,set,next){
 const tok=GEN,min=10;
 app.innerHTML=`<div class="pg">${head}<form class="wc" id="af"><b>${set?"Enter your admin password":"Choose an admin password"}</b><p class="muted" style="margin:6px 0 14px">${set?"You stay signed in to the admin screen for up to 12 hours, until you close this tab.":`Use at least ${min} characters, and not a password you use somewhere else. Write it down: it can't be shown again.`}</p>
 <label class="fl" for="ap">Password</label><input class="fld" type="password" id="ap" autocomplete="${set?"current-password":"new-password"}">
 ${set?"":`<label class="fl" for="ap2" style="margin-top:14px">The same password again</label><input class="fld" type="password" id="ap2" autocomplete="new-password">`}
 <p class="warn" id="am" role="alert" style="margin:10px 0 0" hidden></p><button class="btn" id="ab" type="submit" style="width:100%;margin-top:16px">${set?"Open":"Save password"}</button></form></div>`;
 const p=document.getElementById("ap"),b=document.getElementById("ab"),m=document.getElementById("am"),say=t=>{m.textContent=t;m.hidden=!t};
 document.getElementById("af").onsubmit=async e=>{
  e.preventDefault();say("");
  if(!set&&p.value.length<min){say(`Use at least ${min} characters.`);return}
  if(!set&&p.value!==document.getElementById("ap2").value){say("The two passwords are different.");return}
  if(!p.value)return;
  const t=b.textContent;b.disabled=true;b.textContent="Checking…";
  try{
   const r=await callAI({task:set?"admin_login":"admin_setpass",key:await admKey(p.value)});
   if(!ACC)return;
   admKeep(r.token);if(tok===GEN)next();
  }catch(err){
   if(tok!==GEN)return;
   if(err&&err.message=="http 409"){next();return} // the password was set (or removed) meanwhile: show the right form
   b.disabled=false;b.textContent=t;say(admErr(err));
  }
 };
 p.focus();
}
let ADMF="all"; // which students the list shows
function adminPage(){rs("adminPage");
 admRun(backHead("Admin","My students"),{task:"admin_list"},r=>{
  const all=(Array.isArray(r.students)?r.students:[]).filter(s=>!s.admin).sort((a,b)=>b.saved-a.saved),quiet=all.filter(admQuiet),act=all.filter(s=>!admQuiet(s));
  const row=s=>{const n=admStreak(s.k);
   return `<button class="in-row" data-id="${admNum(s.id)}"><span class="in-bdg">${esc(String(s.label).trim().charAt(0).toUpperCase()||"?")}</span><span class="in-tx"><b>${esc(s.label)}</b><span>${esc(admWhen(s.saved))}${n?` · ${n}-day streak`:""}</span></span>${!s.active?'<span class="in-st amb">Paused</span>':admQuiet(s)?'<span class="in-st amb">Quiet</span>':""}${inIcon("go","in-chev")}</button>`};
  app.innerHTML=`<div class="pg">${backHead("Admin","My students","The day is when the student's progress was last saved")}
  <div class="in-stats"><div><b>${all.length}</b><span>Students</span></div><div><b>${act.length}</b><span>Active this week</span></div><div><b>${quiet.length}</b><span>Quiet for a week</span></div></div>
  ${chips("af",[["all","All",all.length],["act","Active",act.length],["quiet","Quiet",quiet.length]],ADMF,"Which students")}
  <div class="lc" id="al"></div>
  <button class="btn" id="ad">Add a student</button>
  <div class="lc"><button class="in-row" id="au">${inIcon("ai","mi in-ic")}<span class="in-tx"><b>AI use today</b><span>Per student and in total</span></span>${inIcon("go","in-chev")}</button></div>
  <button class="btn alt" id="lk">Lock the admin screen</button></div>`;
  const paint=()=>{const l=ADMF=="act"?act:ADMF=="quiet"?quiet:all;document.getElementById("al").innerHTML=l.map(row).join("")||'<p class="muted" style="margin:0;padding:16px">Nobody here.</p>'};
  document.getElementById("al").onclick=e=>{const b=e.target.closest("[data-id]");if(b)go(()=>adminStudent(+b.dataset.id))};
  paint();onChips("af",k=>{ADMF=k;paint()});
  document.getElementById("ad").onclick=()=>go(adminAdd);
  document.getElementById("au").onclick=()=>go(adminUsage);
  document.getElementById("lk").onclick=()=>{const t=admTok();admForget();callAI({task:"admin_lock",token:t}).catch(()=>{});goBack()};
 });
}
// Turns what the Worker sent into safe pieces: broken or strange entries are dropped, numbers stay in their range.
function admClean(r){
 const obj=o=>o&&typeof o=="object"&&!Array.isArray(o)?o:{},n=x=>typeof x=="number"&&isFinite(x),rng=(x,a,b)=>n(x)&&x>=a&&x<=b;
 const day=t=>rng(t,1,Date.now()+2*864e5);
 const p=(Array.isArray(r.p)?r.p:[]).filter(x=>x&&day(x.d)&&Array.isArray(x.s)&&x.s.length==2&&x.s.every(y=>y&&rng(y.t,1,200)&&rng(y.r,0,y.t))).map(x=>({d:x.d,name:String(x.name||"Test"),level:x.level==="easy"||x.level==="hard"?x.level:null,nh:x.nh?1:0,s:x.s.map(y=>({r:y.r,t:y.t}))}));
 const W={},xt={},max={bs:10,em:5,ds:5,spr:5,spi:5}; // marks: "part|test" → [time, mark]
 for(const [k,e] of Object.entries(obj(r.w))){const i=k.indexOf("|"),a=k.slice(0,i);if(!(a in max)||!Array.isArray(e)||!rng(e[1],0,max[a]))continue;(W[a]=W[a]||{})[k.slice(i+1)]=e[1];xt[k]=day(e[0])?e[0]:0}
 const go=obj(r.go),v=k=>Array.isArray(go[k])?go[k][1]:null,date=/^\d{4}-\d\d-\d\d$/.test(v("date")||"")?v("date"):"";
 const fx=Object.entries(obj(r.fx)).map(([k,e])=>({d:+k.slice(2),b:obj(Array.isArray(e)&&e[1])})).filter(x=>day(x.d)).map(x=>({d:x.d,n:admNum(x.b.n),O:rng(x.b.O,1,6)?x.b.O:null})).sort((a,b)=>b.d-a.d);
 const g={};for(const [k,x] of Object.entries(obj(r.g)))if(x&&x.ok)g[k]=1;
 return {p,W,xt,g,fx,date,target:rng(v("target"),1,6)?v("target"):null};
}
// One student: goal, estimate, test scores by section, grammar and words. No texts the student wrote (docs/admin.md).
const admDate=d=>new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
function adminStudent(id){
 admRun(backHead("Admin","Student"),{task:"admin_student",id},r=>{
  const tok=GEN,c=admClean(r),sc=scores(c.p,c.W,c.xt),dl=c.date?daysLeft(c.date):0,n=admStreak(r.k);
  const num=k=>Object.keys(c.W[k]||{}).length,rt=(a,b)=>`<span class="in-rt">${a}${b?` ${b}`:""}</span>`;
  const line=(ic,t,sub,right)=>`<div class="in-row" style="cursor:default">${inIcon(ic,"mi in-ic")}<span class="in-tx"><b>${esc(t)}</b>${sub?`<span>${esc(sub)}</span>`:""}</span>${right}</div>`;
  const cnt=(x,one)=>`${x} ${one}${x==1?"":"s"}`,band=b=>`<span class="in-st">${bandTxt(b)}</span>`;
  const rd=c.p.filter(x=>!isListen(x)),ls=c.p.filter(isListen),tests=[...c.p.map(x=>({d:x.d,t:/^Listening · /.test(x.name)?x.name:"Reading · "+x.name,s:`${x.s[0].r+x.s[1].r} of ${x.s[0].t+x.s[1].t} correct`,b:testBand(x)})),...c.fx.map(x=>({d:x.d,t:"Full Exam "+(x.n||""),s:"All sections",b:x.O}))].sort((a,b)=>b.d-a.d);
  let all=false;
  app.innerHTML=`<div class="pg">${backHead("Admin",r.label,(r.active?"":"Paused · ")+(r.saved?"Last saved: "+admWhen(r.saved).toLowerCase():"Not started yet")+(n?` · ${n}-day streak`:""))}
  ${r.given&&r.given!==r.label?`<p class="muted" style="margin:0;font-size:14px">You added this student as “${esc(r.given)}”.</p>`:""}
  <div class="in-stats"><div><b>${bandTxt(sc.overall)}</b><span>Estimate</span></div><div><b>${bandTxt(c.target)}</b><span>Target</span></div><div><b>${c.date?(dl<0?"Passed":dl==0?"Today":cnt(dl,"day")):"–"}</b><span>${c.date?"Exam: "+esc(admDate(c.date+"T00:00")):"No exam date"}</span></div></div>
  ${secHead("TOEFL sections","Average of the last 3 results")}
  <div class="lc">${line("doc","Reading",cnt(rd.length,"test")+" done",band(sc.R))}${line("head","Listening",cnt(ls.length,"test")+" done",band(sc.L))}${line("pencil","Writing",`Sentences ${num("bs")} · E-mail ${num("em")} · Discussion ${num("ds")}`,band(sc.W))}${line("mic","Speaking",`Repeat ${num("spr")} · Interview ${num("spi")}`,band(sc.S))}</div>
  ${secHead("Words and grammar")}
  <div class="lc">${line("words","Words saved","",rt(admNum(r.words)))}${line("book","Academic words learned","",rt(admNum(r.acad)))}</div>
  <div class="lc" id="ag"><p class="muted" style="margin:0;padding:16px">Loading the grammar topics…</p></div>
  ${secHead("Reading, Listening and Full Exam results")}
  <div class="lc" id="at"></div>
  ${r.admin?"":`${secHead("Manage")}
  <form class="wc" id="mf"><label class="fl" for="mn">Edit name</label><div style="display:flex;gap:10px"><input class="fld" id="mn" maxlength="40" autocomplete="off" value="${esc(r.label)}" style="flex:1;min-width:0"><button class="btn" id="mns" type="submit" style="flex:none;margin:0">Save</button></div><p class="muted" id="mnm" role="status" style="margin:10px 0 0;font-size:14px">${r.named?"The student sees the new name too.":"This student hasn't written their own name yet. When they do, it replaces this one."}</p></form>
  <div class="wc"><label class="fl" for="ml">AI units a day</label><div style="display:flex;gap:10px"><input class="fld" type="number" id="ml" min="0" max="10000" step="100" inputmode="numeric" value="${admNum(r.limit)}" style="flex:1;min-width:0"><button class="btn" id="ms" style="flex:none;margin:0">Save</button></div><p class="muted" id="mm" role="status" style="margin:10px 0 0;font-size:14px">Most students have 1,000. 0 turns AI off.</p></div>
  <div class="lc sl"><button class="lr" id="mc">${ico("lock")}<span class="lab">Make a new code<small class="lsub">If the old one is lost. The progress stays.</small></span>${ico("go","chev")}</button>
  <button class="lr${r.active?" out":""}" id="mp">${ico(r.active?"out":"play")}<span class="lab">${r.active?"Pause this account":"Switch this account on again"}<small class="lsub">${r.active?"The student can't sign in. Nothing is deleted.":"The student can sign in with the same code."}</small></span></button></div>`}</div>`;
  if(!r.admin)admManage(id,r);
  const paint=()=>{const l=all?tests:tests.slice(0,5);
   document.getElementById("at").innerHTML=(l.map(x=>line("chart",x.t,admDate(x.d)+" · "+x.s,band(x.b))).join("")||'<p class="muted" style="margin:0;padding:16px">No finished tests yet.</p>')+(tests.length>l.length?`<button class="in-row in-lk" id="am5"><span class="in-tx"><b>Show all ${tests.length}</b></span>${inIcon("go","in-chev")}</button>`:"");
   const b=document.getElementById("am5");if(b)b.onclick=()=>{all=true;paint()}};
  paint();
  // Grammar: topics where at least one lesson is finished
  grIndex().then(j=>{const e=document.getElementById("ag");if(tok!==GEN||!e)return;
   const ts=j.topics.map(t=>({t,all:t.lessons.length,ok:t.lessons.filter(l=>c.g[l.id]).length})).filter(x=>x.ok);
   e.innerHTML=ts.map(x=>line("check",x.t.title,"",rt(x.ok,`of ${x.all} lessons`))).join("")||'<p class="muted" style="margin:0;padding:16px">No grammar lessons finished yet.</p>';
  }).catch(()=>{const e=document.getElementById("ag");if(tok===GEN&&e)e.innerHTML='<p class="muted" style="margin:0;padding:16px">Couldn\'t load the grammar topics.</p>'});
 });
}
// AI use today: the free allowance is shared by all accounts, so the total matters as much as each student's own limit.
function adminUsage(){
 admRun(backHead("Admin","AI use today"),{task:"admin_usage"},r=>{
  const f=x=>Math.round(admNum(x)).toLocaleString("en-GB"),free=admNum(r.free)||1,ds=r.days||[],tot=admNum(ds.length&&ds[ds.length-1].used);
  const pc=(a,b)=>b>0?Math.min(100,Math.round(100*a/b)):0,bar=(a,b)=>`<span class="pb" style="display:block;height:6px"><i style="width:${pc(a,b)}%"></i></span>`;
  const on=(r.students||[]).filter(s=>s.used>0),max=(r.students||[]).filter(s=>s.active).reduce((n,s)=>n+admNum(s.limit),0);
  app.innerHTML=`<div class="pg">${backHead("Admin","AI use today",`Starts again at ${aiReset()} (your time)`)}
  <div class="wc"><div class="in-pt"><p>${f(tot)} <span>of ${f(free)} free units</span></p><span>${pc(tot,free)}%</span></div><div style="margin:12px 0 0">${bar(tot,free)}</div><p class="muted" style="margin:12px 0 0;font-size:14px">When the free units run out, AI stops for everyone until the next day. On the free Cloudflare plan nothing is charged. ${max>free?`If everyone used their full limit, it would be ${f(max)} units, more than the free amount.`:`Even if everyone used their full limit (${f(max)} units), it would fit.`} Other projects on your Cloudflare account share these units and aren't counted here.</p></div>
  ${secHead("Who used AI today")}
  <div class="lc">${on.map(s=>`<div class="in-row" style="cursor:default"><span class="in-tx in-sb"><span class="in-sbt"><b>${esc(s.label)}${s.admin?" (you)":""}</b><span>${f(s.used)} of ${f(s.limit)}</span></span>${bar(admNum(s.used),admNum(s.limit))}</span></div>`).join("")||'<p class="muted" style="margin:0;padding:16px">Nobody has used AI today.</p>'}</div>
  ${secHead("Last 7 days","Total units")}
  <div class="lc">${[...ds].reverse().map((d,i)=>`<div class="in-row" style="cursor:default;min-height:44px;padding:10px 16px"><span class="in-tx"><b style="font-weight:500">${i==0?"Today":esc(new Date(d.day+"T12:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"short"}))}</b></span><span class="in-rt">${f(d.used)}</span></div>`).join("")}</div></div>`;
 });
}
// A change on the server. If the 12 hours are over, the page is drawn again and asks for the password.
async function admDo(task){
 try{return await callAI({...task,token:admTok()})}
 catch(e){if(e&&e.detail=="admin locked"){admForget();GEN++;R[idx]()}else alert(e&&e.message=="auth"?"Please sign in again.":"That didn't work. Check your internet and look at the page again before you repeat it.");return null}
}
function admManage(id,r){
 const el=x=>document.getElementById(x),name=String(r.label);
 el("mf").onsubmit=async e=>{
  e.preventDefault();
  const label=el("mn").value.trim(),tok=GEN,b=el("mns"),m=el("mnm");
  if(!label){m.textContent="Enter a name.";return}
  if(label===name){m.textContent="This is already the name.";return}
  b.disabled=true;const x=await admDo({task:"admin_update",id,label});b.disabled=false;
  if(x&&tok===GEN)swap(()=>adminStudent(id));
 };
 el("ms").onclick=async()=>{
  const v=el("ml").value.trim(),n=+v,m=el("mm"),b=el("ms");
  if(v===""||!Number.isInteger(n)||n<0||n>10000){m.textContent="Enter a whole number from 0 to 10,000.";return}
  b.disabled=true;const x=await admDo({task:"admin_update",id,limit:n});b.disabled=false;if(x)m.textContent="Saved. It works from the next AI request.";
 };
 el("mc").onclick=async()=>{
  if(!confirm(`Make a new code for ${name}? The old code stops working at once, on all devices.`))return;
  const tok=GEN,b=el("mc");b.disabled=true;const x=await admDo({task:"admin_newcode",id});b.disabled=false;
  if(x&&tok===GEN)swap(()=>admCode(name,x.code,()=>swap(()=>adminStudent(id))));
 };
 el("mp").onclick=async()=>{
  if(r.active&&!confirm(`Pause ${name}'s account? The student is signed out and can't sign in until you switch it on again.`))return;
  const tok=GEN,b=el("mp");b.disabled=true;const x=await admDo({task:"admin_update",id,active:!r.active});b.disabled=false;
  if(x&&tok===GEN)swap(()=>adminStudent(id));
 };
}
function adminAdd(){
 const head=backHead("Admin","Add a student");
 app.innerHTML=`<div class="pg">${head}<form class="wc" id="nf"><label class="fl" for="nn">Name</label><input class="fld" id="nn" maxlength="40" autocomplete="off"><p class="muted" style="margin:6px 0 0;font-size:14px">A name for you. At the first sign-in the student writes their own name, and it replaces this one.</p>
 <label class="fl" for="nl" style="margin-top:16px">AI units a day</label><input class="fld" type="number" id="nl" min="0" max="10000" step="100" inputmode="numeric" value="1000"><p class="warn" id="nm" role="alert" style="margin:10px 0 0" hidden></p>
 <button class="btn" id="nb" type="submit" style="width:100%;margin-top:16px">Add and make a code</button></form></div>`;
 const nn=document.getElementById("nn"),m=document.getElementById("nm"),b=document.getElementById("nb"),tok=GEN;
 document.getElementById("nf").onsubmit=async e=>{
  e.preventDefault();m.hidden=true;
  const label=nn.value.trim(),v=document.getElementById("nl").value.trim(),limit=+v;
  if(!label||v===""||!Number.isInteger(limit)||limit<0||limit>10000){m.textContent=label?"The AI units must be a whole number from 0 to 10,000.":"Enter a name.";m.hidden=false;return}
  b.disabled=true;const x=await admDo({task:"admin_add",label,limit});b.disabled=false;
  if(x&&tok===GEN)swap(()=>admCode(x.label,x.code,goBack));
 };
 nn.focus();
}
// Shows a new code. It is shown only once: the app never gets it again.
function admCode(name,code,done){
 app.innerHTML=`<div class="pg">${backHead("Admin","New code",name)}<div class="wc" style="text-align:center"><p class="muted" style="margin:0">Give this code to the student</p><p style="font:800 40px/1.3 var(--hf);letter-spacing:.14em;margin:8px 0;user-select:all">${esc(code)}</p><p class="muted" style="margin:0;font-size:14px">Copy it now: it isn't shown again. If it gets lost, you can make a new one on the student's page.</p></div>
 <button class="btn" id="cc">Copy the code</button><button class="btn alt" id="cd">Done</button></div>`;
 const c=document.getElementById("cc");
 c.onclick=async()=>{try{await navigator.clipboard.writeText(code);c.textContent="Copied ✓"}catch(e){c.textContent="Couldn't copy. Please write it down."}};
 document.getElementById("cd").onclick=done;
}
