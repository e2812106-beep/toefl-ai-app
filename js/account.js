// Sign in, sign out, syncing progress with the cloud, and the daily AI allowance.
// ===== ACCOUNTS + SYNC =====
// Students sign in with a 5-character code. Progress (saved words, finished tests, learned academic words,
// grammar, streak, writing marks and drafts, 8-week plan, Grammar language) is also kept in the cloud
// under their account, and merged between devices.
let ACC=null;
try{const s=JSON.parse(localStorage.getItem("toefl_session")||"null");if(s&&/^[A-Z2-9]{5}$/.test(s.code))ACC={code:s.code,label:String(s.label||"Student"),admin:!!s.admin}}catch(e){}
let SY={vd:{},ad:{},xt:{},dirty:false};
try{const s=JSON.parse(localStorage.getItem("toefl_sync")||"{}");if(s&&typeof s=="object"){if(s.vd&&typeof s.vd=="object")SY.vd=s.vd;if(s.ad&&typeof s.ad=="object")SY.ad=s.ad;if(s.xt&&typeof s.xt=="object")SY.xt=s.xt;SY.dirty=!!s.dirty}}catch(e){}
const saveSY=()=>{lsSet("toefl_sync",JSON.stringify(SY))};
let ST=null,SYNCING=false,PEND=false,CHG=0,LS=0; let GP={};try{const x=JSON.parse(localStorage.getItem("toefl_grammar")||"{}");if(x&&typeof x=="object"&&!Array.isArray(x))GP=x}catch(e){} const saveGP=()=>{lsSet("toefl_grammar",JSON.stringify(GP));changed()};
// ms = how long to wait for more changes before saving to the cloud (longer while the student is typing).
function changed(ms){CHG++;SY.dirty=true;saveSY();if(!ACC)return;clearTimeout(ST);ST=setTimeout(syncNow,ms||2000)}
const EMPTYD={v:[],vd:{},p:[],la:{},ad:{},g:{},k:{},x:{}};
// ----- "boxes": other progress that is saved on the device and synced in small pieces -----
// Each box is one localStorage item. In the cloud copy (doc.x) a box is split into pieces ("keys",
// like "sum3" or "done|3:words"), and each piece is [when it last changed, value]. A removed piece
// is [when it was removed]. When two devices are merged, the newer change of each piece wins.
// SY.xt remembers on this device when each piece last changed. XS is the box as it was at the last check.
const XB={pl:"toefl_plan",w:"toefl_writing",em:"toefl_email",ds:"toefl_discussion",gl:"toefl_grlang",go:"toefl_goal",la:"toefl_last",sr:"toefl_srs",ru:"toefl_run",sn:"toefl_seen",fx:"toefl_full",me:"toefl_me"};
const XSLOW={pl:1,em:1,ds:1,fx:1}; // boxes the student types into: wait 10 seconds before saving to the cloud
const xRead=b=>{try{if(b==="gl"){const l=localStorage.getItem(XB.gl);return l?{lang:l}:{}}const o=JSON.parse(localStorage.getItem(XB[b])||"{}");return o&&typeof o=="object"&&!Array.isArray(o)?o:{}}catch(e){return {}}};
// {done:{"3:words":1}, sum3:"..."} → {"done|3:words":1, "sum3":"..."} and back
function xFlat(o){const f={};for(const k in o){const v=o[k];if(v&&typeof v=="object"&&!Array.isArray(v)){for(const j in v)f[k+"|"+j]=v[j]}else if(v!==undefined)f[k]=v}return f}
function xNest(f){const o={};for(const k in f){const i=k.indexOf("|");if(i<0)o[k]=f[k];else{const a=k.slice(0,i);if(!o[a]||typeof o[a]!="object")o[a]={};o[a][k.slice(i+1)]=f[k]}}return o}
const XS={};for(const b in XB)XS[b]=xFlat(xRead(b));
// Called after a box is saved on the device: notes which pieces changed, and plans a cloud save.
function xNote(b){
 const now=Date.now(),f=xFlat(xRead(b)),o=XS[b]||{},t=SY.xt[b]=SY.xt[b]&&typeof SY.xt[b]=="object"?SY.xt[b]:{};let n=0;
 for(const k in f)if(!(k in o)||JSON.stringify(f[k])!==JSON.stringify(o[k])){t[k]=now;n++}
 for(const k in o)if(!(k in f)){t[k]=now;n++}
 XS[b]=f;if(n)changed(XSLOW[b]?10000:2000);
}
// This device's boxes in the cloud format
function xLocal(){const x={};for(const b in XB){const f=XS[b]=xFlat(xRead(b)),t=SY.xt[b]||{},o={};for(const k in f)o[k]=[t[k]||0,f[k]];for(const k in t)if(!(k in f))o[k]=[t[k]];x[b]=o}return x}
// Writes merged boxes back to the device
function xApply(x){
 SY.xt={};
 for(const b in XB){const e=x&&x[b]||{},f={},t={};for(const k in e){t[k]=e[k][0];if(e[k].length>1)f[k]=e[k][1]}SY.xt[b]=t;XS[b]=f;const o=xNest(f);
  try{if(b==="gl"){if(o.lang==="ru"||o.lang==="en")localStorage.setItem(XB.gl,o.lang);else localStorage.removeItem(XB.gl)}else localStorage.setItem(XB[b],JSON.stringify(o))}catch(err){}
  if(b==="pl")PL=o;if(b==="gl")GRLANG=o.lang==="ru"?"ru":"en"}
}
const st=o=>JSON.stringify(o,(k,v)=>v&&typeof v=="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort()):v);
// Combines two copies of a student's data. Words and learned marks are merged one by one
// (the newest change wins, and removals are remembered); finished tests are joined together.
function mergeDoc(a,b){
 const obj=o=>o&&typeof o=="object"&&!Array.isArray(o)?o:{},arr=o=>Array.isArray(o)?o:[];
 const mx=(x,y)=>{const o={...obj(x)};for(const k in obj(y))o[k]=Math.max(o[k]||0,y[k]||0);return o};
 const vd=mx(a.vd,b.vd),ad=mx(a.ad,b.ad),m={};
 [...arr(a.v),...arr(b.v)].forEach(x=>{if(!x||typeof x.word!="string"||typeof x.translation!="string")return;const k=x.word.toLowerCase();if(!m[k]||(x.u||x.t||0)>(m[k].u||m[k].t||0))m[k]=x}); // the newer copy wins: u = last edit (Edit on the word page), else t = when it was saved
 const v=Object.keys(m).filter(k=>vd[k]===undefined||(m[k].t||0)>vd[k]).map(k=>m[k]).sort((x,y)=>(x.t||0)-(y.t||0)||x.word.localeCompare(y.word));
 const l0=mx(a.la,b.la),la={};
 for(const k in l0)if(ad[k]===undefined||l0[k]>ad[k])la[k]=l0[k];
 const pm={};
 [...arr(a.p),...arr(b.p)].forEach(x=>{if(x&&Array.isArray(x.s)&&x.s.length==2&&x.s.every(y=>y&&y.t>0))pm[x.d]=x});
 const p=Object.keys(pm).map(k=>pm[k]).sort((x,y)=>x.d-y.d).slice(-200);
 const gn=x=>({t:x.t||0,o:x.o||0,pr:Array.isArray(x.pr)?[...x.pr].sort():[],sc:typeof x.sc=="number"?x.sc:null,ok:x.ok?1:0}),g={};  [obj(a.g),obj(b.g)].forEach(s=>{for(const k in s){const x=s[k];if(!x||typeof x!="object")continue;const u=gn(x),y=g[k];if(!y){g[k]=u;continue}const nw=u.t>=y.t?u:y,od=nw===u?y:u,os=[u.o,y.o].filter(Boolean);g[k]={t:Math.max(u.t,y.t),o:os.length?Math.min(...os):0,pr:[...new Set([...u.pr,...y.pr])].sort(),sc:nw.sc!=null?nw.sc:od.sc,ok:u.ok||y.ok?1:0}}});  const k={};[obj(a.k),obj(b.k)].forEach(s=>{for(const d in s){const x=obj(s[d]),y=k[d]||{};if(/^\d{4}-\d\d-\d\d$/.test(d)){const o=k[d]={w:x.w||y.w?1:0,v:x.v||y.v?1:0,t:x.t||y.t?1:0};if(x.g||y.g)o.g=1;if(x.x||y.x)o.x=1;const n=[x.n,y.n].filter(z=>typeof z=="string"&&/^[wvtgx]{1,5}$/.test(z)).sort()[0];if(n)o.n=n}}});
 // boxes: piece by piece, the newer change wins (if both are equally old, b wins). A writing score beats a plain "done" mark.
 const ok=e=>Array.isArray(e)&&(e.length==1||e.length==2)&&typeof e[0]=="number",x={};
 for(const bx in XB){const A=obj(obj(a.x)[bx]),B=obj(obj(b.x)[bx]),o={};
  for(const key of new Set([...Object.keys(A),...Object.keys(B)])){const p=ok(A[key])?A[key]:null,q=ok(B[key])?B[key]:null;if(!p&&!q)continue;
   let w=!p?q:!q?p:p[0]>q[0]?p:q;
   if(bx==="w"&&p&&q&&p.length>1&&q.length>1){if(w[1]===true&&typeof p[1]=="number")w=[w[0],p[1]];else if(w[1]===true&&typeof q[1]=="number")w=[w[0],q[1]]}
   if(bx==="sn"&&p&&q&&Array.isArray(p[1])&&Array.isArray(q[1]))w=[w[0],[Math.max(p[1][0],q[1][0]),p[1][1]|q[1][1]]]; // seen tasks: join both lists (js/seen.js)
   o[key]=w}
  x[bx]=o}
 return {v,vd,p,la,ad,g,k,x};
}
function applyDoc(d){
 V=d.v;P=d.p;AL=d.la;SY.vd=d.vd;SY.ad=d.ad;GP=d.g||{};SK=d.k||{};lsSet("toefl_grammar",JSON.stringify(GP));lsSet("toefl_streak",JSON.stringify(SK));
 lsSet("toefl_vocab",JSON.stringify(V));lsSet("toefl_progress",JSON.stringify(P));lsSet("toefl_academic",JSON.stringify({learned:AL}));
 xApply(d.x);saveSY();
}
// ----- cloud save status -----
// The Worker refuses saves bigger than 200,000 characters. SAVE_MAX stays a little under that.
const SAVE_MAX=195000;
// SYE = why the last cloud save failed: "" (it worked), "net" (no connection / server problem) or "big" (too large).
let SYE="",SYSIZE=0,SYRT=null;
const docSize=d=>JSON.stringify(d).length;
// Makes the saved data smaller when it gets close to the limit, without losing anything the student uses:
// first it forgets very old "this was removed" notes, then it drops writing drafts (first of tests already
// marked done, then the oldest ones), then it keeps fewer old test results.
function slimDoc(d){
 if(docSize(d)<=SAVE_MAX)return d;
 const old=Date.now()-90*864e5,keep=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,t])=>t>old));
 const x={};for(const b in d.x||{})x[b]=Object.fromEntries(Object.entries(d.x[b]).filter(([k,e])=>e.length>1||e[0]>old));
 d={...d,vd:keep(d.vd),ad:keep(d.ad),x};
 const w=x.w||{},drafts=[];["em","ds"].forEach(b=>{for(const k in x[b]||{})if(x[b][k].length>1)drafts.push([b,k,w[b+"|"+k]&&w[b+"|"+k].length>1?0:1,x[b][k][0]])});
 drafts.sort((a,b)=>a[2]-b[2]||a[3]-b[3]); // drafts of done tests first, then the oldest
 for(const [b,k] of drafts){if(docSize(d)<=SAVE_MAX)break;const o={...x[b]};delete o[k];x[b]=o;d={...d,x:{...x}}}
 for(const n of [100,50,20]){if(docSize(d)<=SAVE_MAX)break;d={...d,p:d.p.slice(-n)}}
 return d;
}
// A small bar above the tabs that says when progress isn't saved to the cloud, with a "Try again" button.
function syncBar(){
 let b=document.getElementById("syb");
 const cloud=SY.dirty&&!!SYE,show=!!ACC&&!guard&&(cloud||LSERR); // LSERR: saving on this device failed (lsSet in js/helpers.js)
 const ps=document.getElementById("sys");if(ps)ps.innerHTML=syncStatusHTML();
 document.body.classList.toggle("syo",show);
 if(!show){if(b)b.remove();return}
 if(!b){b=document.createElement("div");b.id="syb";b.setAttribute("role","status");document.body.appendChild(b)}
 const msg=!cloud?"This device's storage is full or blocked (for example in private browsing), so progress can't be kept on this device. It is still saved to your account while you are online.":SYE==="big"?"Your progress is too big to save to the cloud. It's still saved on this device. Please tell your teacher.":LSERR?"Your latest progress isn't saved to the cloud yet, and this device's storage is full or blocked. Stay online until it's saved.":"Your latest progress isn't saved to the cloud yet. It's safe on this device.";
 b.className="syb"+(SYE==="big"||!cloud?" big":"");
 b.innerHTML=`<svg class="mi" aria-hidden="true"><use href="#i-bug"/></svg><span>${msg}</span>${SYE==="big"||!cloud?"":'<button id="sybt">Try again</button>'}`;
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
   nameNote(r);
   const cloud=r&&r.data&&typeof r.data=="object"?r.data:EMPTYD;
   const merged=slimDoc(mergeDoc({v:V,vd:SY.vd,p:P,la:AL,ad:SY.ad,g:GP,k:SK,x:xLocal()},cloud));
   const pl0=st(PL);applyDoc(merged);SYSIZE=docSize(merged);
   if(st(PL)!==pl0)plRefresh(); // new 8-week plan progress from another device: show it on the open screen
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
 document.getElementById("qt").textContent=Math.max(0,QT.limit-QT.used)+" of "+QT.limit+" left";
 document.getElementById("qf").style.width=p?"max(6px,"+p+"%)":"0";
 document.getElementById("qb").setAttribute("aria-valuenow",p);
}
const quotaHTML=()=>`<div id="qw" class="wc qbar" hidden><div class="r"><b>AI requests today</b><span id="qt"></span></div><div class="pb" role="progressbar" id="qb" aria-label="AI left today" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" style="height:6px"><i id="qf" style="width:0;transition:width .6s ease"></i></div></div>`;
// The AI allowance is counted per day in UTC (the Worker's day), so it resets at midnight UTC: 03:00 in Moscow.
const aiReset=()=>{const d=new Date();d.setUTCHours(24,0,0,0);return d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})};
function limitDialog(){
 if(document.getElementById("lim"))return;
 const o=document.createElement("div");o.id="lim";o.className="ov";
 o.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-labelledby="limh"><b id="limh">Today's AI allowance is used up</b><p style="margin:6px 0 12px">It resets at ${aiReset()} (your time). Everything else still works, including saved tests and your saved words.</p><div class="row" style="margin:0;justify-content:flex-end"><button class="btn" id="limok">OK</button></div></div>`;
 document.body.appendChild(o);const ok=document.getElementById("limok");ok.onclick=()=>o.remove();ok.focus();
}
function wipe(){
 const nb=document.getElementById("nmo");if(nb)nb.remove();
 tourEnd();admForget();
 ["toefl_vocab","toefl_progress","toefl_academic","toefl_sync","toefl_session","toefl_grammar","toefl_plan","toefl_planfb","toefl_streak","toefl_writing","toefl_email","toefl_discussion","toefl_grlang","toefl_goal","toefl_last","toefl_srs","toefl_run","toefl_seen","toefl_full","toefl_me"].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
 V=[];P=[];AL={};SY={vd:{},ad:{},xt:{},dirty:false};for(const b in XB)XS[b]={};GRLANG="en";SYE="";SYSIZE=0;clearTimeout(SYRT);syncBar();GP={};PL={};SK={};ACC=null;QT=null;clearTimeout(ST);SNL=null;stopTick();if(S.audio)lStop();S.paused=false;S.live=false;
}
// ----- The student's own name: asked once, at the first sign-in (or the next time the app is opened, for older accounts) -----
// Every load tells the current name (it may have been written on another device) and whether to ask for it.
function nameNote(r){
 if(!ACC||!r)return;
 if(r.label&&r.label!==ACC.label)nameSet(r.label);
 if(r.askName===true&&!guard&&!document.getElementById("nmo"))nameAsk(); // never during a test
}
function nameSet(name){
 ACC.label=String(name);lsSet("toefl_session",JSON.stringify(ACC));
 if(R[idx]===home||R[idx]===profile||document.getElementById("tux")){const l=document.getElementById("lf");if(!l)R[idx]()} // show it now, but not over the sign-in form
}
function nameAsk(){
 const o=document.createElement("div"),acc=ACC;o.id="nmo";o.className="ov";
 o.innerHTML=`<form class="card" role="dialog" aria-modal="true" aria-labelledby="nmh"><b id="nmh">What is your name?</b><p class="muted" style="margin:6px 0 12px">Write your first name and last name. Your teacher will see them too.</p><label class="in-sr" for="nmi">Your name</label><input class="fld" id="nmi" maxlength="40" autocomplete="name" autocapitalize="words" spellcheck="false"><p class="warn" id="nmm" role="alert" style="margin:10px 0 0" hidden></p><button class="btn" id="nmb" type="submit" style="width:100%;margin-top:14px">Save my name</button></form>`;
 document.body.appendChild(o);
 const i=document.getElementById("nmi"),b=document.getElementById("nmb"),m=document.getElementById("nmm"),say=t=>{m.textContent=t;m.hidden=!t};
 o.addEventListener("keydown",e=>{if(e.key!="Tab")return;e.preventDefault();(document.activeElement===i?b:i).focus()}); // Tab stays inside the box
 o.firstChild.onsubmit=async e=>{
  e.preventDefault();say("");
  const name=i.value.normalize("NFC").replace(/\s+/g," ").trim();
  if(!/^\p{L}[\p{L}\p{M} .'’-]*$/u.test(name)){say(name?"Please use only letters.":"Please write your name.");return}
  b.disabled=true;b.textContent="Saving\u2026";
  try{const r=await callAI({task:"setname",name});if(ACC!==acc)return;o.remove();nameSet(r.label||name)}
  // No connection: let the student work. The app asks again at the next save or opening.
  catch(err){if(ACC!==acc)return;b.disabled=false;b.textContent="Save my name";say("Couldn't save. Check your connection and try again.");if(!document.getElementById("nml")){const l=document.createElement("button");l.type="button";l.id="nml";l.className="btn alt";l.style.cssText="width:100%;margin-top:8px";l.textContent="Later";l.onclick=()=>o.remove();o.firstChild.appendChild(l)}}
 };
 i.focus();
}
function endSession(msg){wipe();R.length=1;R[0]=home;idx=0;guard=false;login(msg)}
async function signOut(){
 if(SY.dirty){await syncNow();if(SY.dirty&&!confirm("Your latest changes could not be saved. Sign out anyway?"))return}
 endSession("");
}
function login(msg){
 closePop();GEN++;guard=false;
 app.innerHTML=`<div class="hd"><span class="mb"><svg class="mi" aria-hidden="true"><use href="#i-grad"/></svg></span><div><h1>Your English Studio</h1><p class="muted" style="margin:0">Your personal learning space</p></div></div><div class="card"><b>Sign in</b><p class="muted" style="margin:6px 0 12px">Enter the 5-character code from your teacher.</p><form id="lf"><input class="code" id="lc" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Your 5-character code"><p class="warn" id="lm" style="margin:10px 0 0"${msg?"":" hidden"}>${esc(msg||"")}</p><div class="row"><button class="btn" id="lb" type="submit" style="width:100%">Sign in</button></div></form></div><p class="foot"><a href="privacy.html" style="color:inherit">Privacy policy</a></p>`;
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
  lsSet("toefl_session",JSON.stringify(ACC));
  b.textContent="Loading your progress\u2026";
  await syncNow();
  home();tuMaybe(); // a new student starts with the tutorial (js/tutorial.js)
 };
 inp.focus();
}
