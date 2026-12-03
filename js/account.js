// Sign in, sign out, syncing progress with the cloud, and the daily AI allowance.
// ===== ACCOUNTS + SYNC =====
// Students sign in with a 5-character code. Progress (saved words, finished tests, learned academic words)
// is also kept in the cloud under their account, and merged between devices.
let ACC=null;
try{const s=JSON.parse(localStorage.getItem("toefl_session")||"null");if(s&&/^[A-Z2-9]{5}$/.test(s.code))ACC={code:s.code,label:String(s.label||"Student"),admin:!!s.admin}}catch(e){}
let SY={vd:{},ad:{},dirty:false};
try{const s=JSON.parse(localStorage.getItem("toefl_sync")||"{}");if(s&&typeof s=="object"){if(s.vd&&typeof s.vd=="object")SY.vd=s.vd;if(s.ad&&typeof s.ad=="object")SY.ad=s.ad;SY.dirty=!!s.dirty}}catch(e){}
const saveSY=()=>{try{localStorage.setItem("toefl_sync",JSON.stringify(SY))}catch(e){}};
let ST=null,SYNCING=false,PEND=false,CHG=0,LS=0; let GP={};try{const x=JSON.parse(localStorage.getItem("toefl_grammar")||"{}");if(x&&typeof x=="object"&&!Array.isArray(x))GP=x}catch(e){} const saveGP=()=>{try{localStorage.setItem("toefl_grammar",JSON.stringify(GP))}catch(e){}changed()};
function changed(){CHG++;SY.dirty=true;saveSY();if(!ACC)return;clearTimeout(ST);ST=setTimeout(syncNow,2000)}
const EMPTYD={v:[],vd:{},p:[],la:{},ad:{},g:{},k:{}};
const st=o=>JSON.stringify(o,(k,v)=>v&&typeof v=="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort()):v);
// Combines two copies of a student's data. Words and learned marks are merged one by one
// (the newest change wins, and removals are remembered); finished tests are joined together.
function mergeDoc(a,b){
 const obj=o=>o&&typeof o=="object"&&!Array.isArray(o)?o:{},arr=o=>Array.isArray(o)?o:[];
 const mx=(x,y)=>{const o={...obj(x)};for(const k in obj(y))o[k]=Math.max(o[k]||0,y[k]||0);return o};
 const vd=mx(a.vd,b.vd),ad=mx(a.ad,b.ad),m={};
 [...arr(a.v),...arr(b.v)].forEach(x=>{if(!x||typeof x.word!="string"||typeof x.translation!="string")return;const k=x.word.toLowerCase();if(!m[k]||(x.t||0)>(m[k].t||0))m[k]=x});
 const v=Object.keys(m).filter(k=>vd[k]===undefined||(m[k].t||0)>vd[k]).map(k=>m[k]).sort((x,y)=>(x.t||0)-(y.t||0)||x.word.localeCompare(y.word));
 const l0=mx(a.la,b.la),la={};
 for(const k in l0)if(ad[k]===undefined||l0[k]>ad[k])la[k]=l0[k];
 const pm={};
 [...arr(a.p),...arr(b.p)].forEach(x=>{if(x&&Array.isArray(x.s)&&x.s.length==2&&x.s.every(y=>y&&y.t>0))pm[x.d]=x});
 const p=Object.keys(pm).map(k=>pm[k]).sort((x,y)=>x.d-y.d).slice(-200);
 const gn=x=>({t:x.t||0,o:x.o||0,pr:Array.isArray(x.pr)?[...x.pr].sort():[],sc:typeof x.sc=="number"?x.sc:null,ok:x.ok?1:0}),g={};  [obj(a.g),obj(b.g)].forEach(s=>{for(const k in s){const x=s[k];if(!x||typeof x!="object")continue;const u=gn(x),y=g[k];if(!y){g[k]=u;continue}const nw=u.t>=y.t?u:y,od=nw===u?y:u,os=[u.o,y.o].filter(Boolean);g[k]={t:Math.max(u.t,y.t),o:os.length?Math.min(...os):0,pr:[...new Set([...u.pr,...y.pr])].sort(),sc:nw.sc!=null?nw.sc:od.sc,ok:u.ok||y.ok?1:0}}});  const k={};[obj(a.k),obj(b.k)].forEach(s=>{for(const d in s){const x=obj(s[d]),y=k[d]||{};if(/^\d{4}-\d\d-\d\d$/.test(d))k[d]={w:x.w||y.w?1:0,v:x.v||y.v?1:0,t:x.t||y.t?1:0}}});
 return {v,vd,p,la,ad,g,k};
}
function applyDoc(d){
 V=d.v;P=d.p;AL=d.la;SY.vd=d.vd;SY.ad=d.ad;GP=d.g||{};SK=d.k||{};try{localStorage.setItem("toefl_grammar",JSON.stringify(GP));localStorage.setItem("toefl_streak",JSON.stringify(SK))}catch(e){}
 try{localStorage.setItem("toefl_vocab",JSON.stringify(V));localStorage.setItem("toefl_progress",JSON.stringify(P));localStorage.setItem("toefl_academic",JSON.stringify({learned:AL}))}catch(e){}
 saveSY();
}
// ----- cloud save status -----
// The Worker refuses saves bigger than 200,000 characters. SAVE_MAX stays a little under that.
const SAVE_MAX=195000;
// SYE = why the last cloud save failed: "" (it worked), "net" (no connection / server problem) or "big" (too large).
let SYE="",SYSIZE=0,SYRT=null;
const docSize=d=>JSON.stringify(d).length;
// Makes the saved data smaller when it gets close to the limit, without losing anything the student uses:
// first it forgets very old "this word was removed" notes, then it keeps fewer old test results.
function slimDoc(d){
 if(docSize(d)<=SAVE_MAX)return d;
 const old=Date.now()-90*864e5,keep=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,t])=>t>old));
 d={...d,vd:keep(d.vd),ad:keep(d.ad)};
 for(const n of [100,50,20]){if(docSize(d)<=SAVE_MAX)break;d={...d,p:d.p.slice(-n)}}
 return d;
}
// A small bar above the tabs that says when progress isn't saved to the cloud, with a "Try again" button.
function syncBar(){
 let b=document.getElementById("syb");
 const show=!!ACC&&!guard&&SY.dirty&&!!SYE;
 const ps=document.getElementById("sys");if(ps)ps.innerHTML=syncStatusHTML();
 document.body.classList.toggle("syo",show);
 if(!show){if(b)b.remove();return}
 if(!b){b=document.createElement("div");b.id="syb";b.setAttribute("role","status");document.body.appendChild(b)}
 const msg=SYE==="big"?"Your progress is too big to save to the cloud. It's still saved on this device. Please tell your teacher.":"Your latest progress isn't saved to the cloud yet. It's safe on this device.";
 b.className="syb"+(SYE==="big"?" big":"");
 b.innerHTML=`<svg class="mi" aria-hidden="true"><use href="#i-bug"/></svg><span>${msg}</span>${SYE==="big"?"":'<button id="sybt">Try again</button>'}`;
 const t=document.getElementById("sybt");if(t)t.onclick=()=>{t.disabled=true;t.textContent="Saving\u2026";syncNow()};
}
// A line for the My progress page: is everything saved, and how full is the cloud space?
function syncStatusHTML(){
 const pc=SYSIZE?Math.round(100*SYSIZE/200000):0;
 const s=SYE==="big"?'<span class="warn">Your progress is too big to save to the cloud. It is still saved on this device.</span>':SY.dirty?(SYE?'<span class="warn">Your latest changes are not saved to the cloud yet. They are safe on this device.</span>':"Saving your latest changes\u2026"):"Your progress is saved to your account.";
 return s+(pc>=75&&SYE!=="big"?` <span class="warn">Your cloud space is ${pc}% full.</span>`:"");
}
// Loads the cloud copy, merges it with this device, and saves the result back if it has anything new.
async function syncNow(){
 if(!ACC)return;
 if(SYNCING){PEND=true;return}
 SYNCING=true;const acc=ACC,c0=CHG;let err="net";
 try{
  for(let n=0;n<3;n++){
   const r=await callAI({task:"load"});
   if(ACC!==acc){err="";return}
   const cloud=r&&r.data&&typeof r.data=="object"?r.data:EMPTYD;
   const merged=slimDoc(mergeDoc({v:V,vd:SY.vd,p:P,la:AL,ad:SY.ad,g:GP,k:SK},cloud));
   applyDoc(merged);SYSIZE=docSize(merged);
   if(st(merged)===st(mergeDoc(cloud,EMPTYD))){if(CHG===c0)SY.dirty=false;saveSY();err="";break}
   if(SYSIZE>SAVE_MAX){err="big";break}
   const s=await callAI({task:"save",data:merged,base:(r&&r.ver)||0});
   if(ACC!==acc){err="";return}
   if(s&&s.ok){if(CHG===c0)SY.dirty=false;saveSY();err="";break}
  }
 }catch(e){if(e&&e.message=="http 413")err="big";else if(e&&e.message=="auth")err=""}
 finally{SYNCING=false;SYE=err;syncBar();clearTimeout(SYRT);if(err==="net"&&SY.dirty&&ACC)SYRT=setTimeout(syncNow,60000);if(PEND){PEND=false;syncNow()}}
}
window.addEventListener("online",()=>{if(ACC&&SY.dirty)syncNow()});
// ----- daily AI allowance -----
let QT=null;
function noteQuota(j){if(j&&j.quota&&typeof j.quota.limit=="number"&&typeof j.quota.used=="number"){QT=j.quota;paintQuota()}}
function paintQuota(){
 const w=document.getElementById("qw");if(!w||!QT)return;
 const p=QT.limit>0?Math.max(0,Math.min(100,Math.round(100*(QT.limit-QT.used)/QT.limit))):0;
 w.hidden=false;
 document.getElementById("qt").textContent=p+"% left";
 document.getElementById("qf").style.width=p?"max(6px,"+p+"%)":"0";
 document.getElementById("qb").setAttribute("aria-valuenow",p);
}
const quotaHTML=()=>`<div id="qw" hidden style="margin:0 0 12px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="font-size:14px">AI left today</b><span class="muted" id="qt" style="font-size:14px"></span></div><div role="progressbar" id="qb" aria-label="AI left today" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" style="height:8px;margin-top:6px;background:var(--surface);border:1px solid var(--line);border-radius:999px;overflow:hidden"><div id="qf" style="height:100%;background:var(--teal);width:0;transition:width .6s ease"></div></div></div>`;
function limitDialog(){
 if(document.getElementById("lim"))return;
 const o=document.createElement("div");o.id="lim";o.className="ov";
 o.innerHTML=`<div class="card"><b>Today's AI allowance is used up</b><p style="margin:6px 0 12px">It resets tomorrow. Everything else still works, including saved tests and your saved words.</p><div class="row" style="margin:0;justify-content:flex-end"><button class="btn" id="limok">OK</button></div></div>`;
 document.body.appendChild(o);document.getElementById("limok").onclick=()=>o.remove();
}
function wipe(){
 ["toefl_vocab","toefl_progress","toefl_academic","toefl_sync","toefl_session","toefl_grammar","toefl_plan","toefl_streak"].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
 V=[];P=[];AL={};SY={vd:{},ad:{},dirty:false};SYE="";SYSIZE=0;clearTimeout(SYRT);syncBar();GP={};PL={};SK={};ACC=null;QT=null;clearTimeout(ST);clearInterval(S.tick);
}
function endSession(msg){wipe();R.length=1;R[0]=home;idx=0;guard=false;login(msg)}
async function signOut(){
 if(SY.dirty){await syncNow();if(SY.dirty&&!confirm("Your latest changes could not be saved. Sign out anyway?"))return}
 endSession("");
}
function login(msg){
 closePop();GEN++;guard=false;
 app.innerHTML=`<div class="hd"><span class="mb"><svg class="mi" aria-hidden="true"><use href="#i-grad"/></svg></span><div><h1>Your English Studio</h1><p class="muted" style="margin:0">Your personal learning space</p></div></div><div class="card"><b>Sign in</b><p class="muted" style="margin:6px 0 12px">Enter the 5-character code from your teacher.</p><form id="lf"><input class="code" id="lc" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Your 5-character code"><p class="warn" id="lm" style="margin:10px 0 0"${msg?"":" hidden"}>${esc(msg||"")}</p><div class="row"><button class="btn" id="lb" type="submit" style="width:100%">Sign in</button></div></form></div>`;
 const inp=document.getElementById("lc"),m=document.getElementById("lm"),b=document.getElementById("lb");
 const say=t=>{m.textContent=t;m.hidden=!t};
 document.getElementById("lf").onsubmit=async e=>{
  e.preventDefault();
  const code=inp.value.trim().toUpperCase();
  if(!/^[A-Z2-9]{5}$/.test(code)){say("Enter the 5-character code.");return}
  b.disabled=true;b.textContent="Signing in\u2026";say("");
  let r;
  try{r=await callAI({task:"login",code})}
  catch(err){b.disabled=false;b.textContent="Sign in";say(err&&err.message=="http 401"?"That code isn't right. Check it and try again.":err&&err.message=="http 429"?"Too many wrong attempts. Please try again in an hour.":"Couldn't sign in. Check your connection and try again.");return}
  ACC={code,label:String(r.label||"Student"),admin:!!r.admin};
  try{localStorage.setItem("toefl_session",JSON.stringify(ACC))}catch(e){}
  b.textContent="Loading your progress\u2026";
  await syncNow();
  home();
 };
 inp.focus();
}
