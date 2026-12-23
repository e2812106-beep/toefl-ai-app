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
   return `<div class="in-row" style="cursor:default"><span class="in-bdg">${esc(String(s.label).trim().charAt(0).toUpperCase()||"?")}</span><span class="in-tx"><b>${esc(s.label)}</b><span>${esc(admWhen(s.saved))}${n?` · ${n}-day streak`:""}</span></span>${!s.active?'<span class="in-st amb">Paused</span>':admQuiet(s)?'<span class="in-st amb">Quiet</span>':""}</div>`};
  app.innerHTML=`<div class="pg">${backHead("Admin","My students","The day is when the student's progress was last saved")}
  <div class="in-stats"><div><b>${all.length}</b><span>Students</span></div><div><b>${act.length}</b><span>Active this week</span></div><div><b>${quiet.length}</b><span>Quiet for a week</span></div></div>
  ${chips("af",[["all","All",all.length],["act","Active",act.length],["quiet","Quiet",quiet.length]],ADMF,"Which students")}
  <div class="lc" id="al"></div>
  <button class="btn alt" id="lk">Lock the admin screen</button></div>`;
  const paint=()=>{const l=ADMF=="act"?act:ADMF=="quiet"?quiet:all;document.getElementById("al").innerHTML=l.map(row).join("")||'<p class="muted" style="margin:0;padding:16px">Nobody here.</p>'};
  paint();onChips("af",k=>{ADMF=k;paint()});
  document.getElementById("lk").onclick=()=>{const t=admTok();admForget();callAI({task:"admin_lock",token:t}).catch(()=>{});goBack()};
 });
}
