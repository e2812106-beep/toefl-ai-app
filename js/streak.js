// Daily streak: a day counts when the student does all of that day's tasks. The tasks follow the study plan (js/study.js):
// 5 min = save a word + review words; 15 min = also AI Reading (TOEFL) or a grammar lesson (English); 30 min = also one more task.
// SK is saved on the device (toefl_streak) and synced to the cloud as "k" (see mergeDoc in js/account.js).
// SK looks like {"2026-12-02":{w:1,v:1,t:1},"2026-12-25":{w:1,v:1,g:1,n:"wvg"}}. Days use the student's own local date.
let SK={};try{const x=JSON.parse(localStorage.getItem("toefl_streak")||"{}");if(x&&typeof x=="object"&&!Array.isArray(x))SK=x}catch(e){}
const saveSK=()=>{lsSet("toefl_streak",JSON.stringify(SK));changed()};
// The daily tasks: letter = [title, how to do it, where the Go button leads, short name and minutes for Today's goals]
const SKT={
 w:["Save a new word","Look a word up in the Dictionary or tap a word in a text, then save it.","vocab","Save a new word","1 min"],
 v:["Review your words","Words → Today's practice. Finish a practice session.","vocab","Review your words","5 min"],
 t:["Do an AI Training task","TOEFL → AI Training → Reading. Finish the task.","textMenu","Read one AI text","8 min"],
 g:["Finish a grammar lesson","Grammar → open a lesson and finish its mini-test. Any score counts.","grammar","Finish a grammar lesson","10 min"],
 x:["Do one more task","","","Do one more task","15 min"]};
// "One more task" is the student's choice, so its text depends on the plan (n = the day's tasks)
const skTask=(f,n)=>f!="x"?SKT[f]:n.includes("t")
 ?[SKT.x[0],"Your choice: AI Listening, Writing or Speaking, a mock test, a part of the 8-week plan, a second AI text or a grammar lesson.","examMenu",...SKT.x.slice(3)]
 :[SKT.x[0],"Your choice: a second lesson, Random practice, a word game (Words → More practice) or any TOEFL task.","grammar",...SKT.x.slice(3)];
const skGo=s=>go({vocab,textMenu,grammar,examMenu}[s]);
const skKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
// ----- which tasks a day needs -----
// The student's plan is [minutes, focus] in toefl_me (js/study.js). No plan = the three tasks every student had before 2026-12-24.
const skNeedOf=p=>!p?"wvt":p[0]==5?"wv":"wv"+(p[1]=="en"?"g":"t")+(p[0]==30?"x":"");
// The day itself remembers its tasks in n (for example "wvg"), so changing the plan later never changes old days.
const skNeed=x=>x&&typeof x.n=="string"&&/^[wvtgx]{1,5}$/.test(x.n)?x.n:"wvt";
const skHas=(x,f,n)=>!!(x&&(x[f]||(f=="x"&&x[n.includes("t")?"g":"t"]))); // the other big task also counts as "one more"
const skFull=x=>{const n=skNeed(x);return !!x&&[...n].every(f=>skHas(x,f,n))};
const skSome=x=>!!(x&&(x.w||x.v||x.t||x.g||x.x));
// Today: x = what is done, n = the tasks, left = how many are still to do
function skNow(){const k=skKey(new Date()),x=SK[k]||{},n=x.n?skNeed(x):skNeedOf(mePlan(k));return {k,x,n,left:[...n].filter(f=>!skHas(x,f,n)).length}}
const skDone=k=>skFull(SK[k]);
// Days in a row ending today (or yesterday, so the streak doesn't drop to 0 before today's tasks are done).
function skCur(){const d=new Date();if(!skDone(skKey(d)))d.setDate(d.getDate()-1);let n=0;while(skDone(skKey(d))){n++;d.setDate(d.getDate()-1)}return n}
function skBest(){
 let best=0,run=0,prev="";
 Object.keys(SK).filter(skDone).sort().forEach(k=>{const [y,m,d]=k.split("-").map(Number);run=prev&&skKey(new Date(y,m-1,d-1))===prev?run+1:1;prev=k;if(run>best)best=run});
 return best;
}
// Called when the student finishes a task: "w", "v", "t" (AI Reading), "g" (a grammar lesson or test) or "x" (any other exercise).
function skMark(f){
 const d=skNow(),x=SK[d.k]||(SK[d.k]={}),was=skFull(x);
 if(x[f]&&(f=="t"||f=="g"))f="x"; // a second text or lesson on the same day is the "one more task"
 if(x[f])return;
 x[f]=1;if(!x.n&&d.n!="wvt")x.n=d.n;
 saveSK();
 if(!was&&skFull(x))skToast();
}
function skToast(){
 const old=document.getElementById("skt");if(old)old.remove();
 const n=skCur(),t=document.createElement("div");t.id="skt";t.className="skt";t.setAttribute("role","status");
 t.innerHTML=`<svg class="mi" aria-hidden="true"><use href="#i-flame"/></svg><span><b>Day complete!</b> ${n}-day streak</span>`;
 document.body.appendChild(t);setTimeout(()=>t.remove(),4000);
}
const skLabel=()=>{const n=skCur();return n+"-day streak"};
let SKM=0; // which month the calendar shows: 0 = this month, -1 = last month, ...
function streakPage(){rs("streakPage");
 const today=new Date(),tk=skKey(today),D=skNow(),cur=skCur(),best=skBest(),total=Object.keys(SK).filter(skDone).length,left=D.left;
 const m0=new Date(today.getFullYear(),today.getMonth()+SKM,1),days=new Date(m0.getFullYear(),m0.getMonth()+1,0).getDate(),pad=(m0.getDay()+6)%7;
 let cells="";
 for(let i=0;i<pad;i++)cells+=`<span></span>`;
 for(let d=1;d<=days;d++){const k=skKey(new Date(m0.getFullYear(),m0.getMonth(),d)),x=SK[k],c=skDone(k)?"on":skSome(x)?"part":"";cells+=`<span class="${c}${k===tk?" now":""}${k>tk?" fut":""}" title="${k}">${d}</span>`}
 const month=m0.toLocaleDateString("en-US",{month:"long",year:"numeric"});
 const msg=left?`${left} of ${D.n.length} left today${cur?" to keep your streak going":" to start a streak"}.`:"All done for today. See you tomorrow!";
 app.innerHTML=`<h1>Daily streak</h1><div class="skh"><svg class="mi" aria-hidden="true"><use href="#i-flame"/></svg><div><div class="big">${cur}</div><p class="muted" style="margin:4px 0 0">${cur==1?"day":"days"} in a row</p></div></div><div class="sks"><div class="card"><div class="big">${best}</div><p class="muted" style="margin:6px 0 0">best streak</p></div><div class="card"><div class="big">${total}</div><p class="muted" style="margin:6px 0 0">complete days</p></div></div><h2 class="skt2">Today</h2><p class="muted">${msg}</p>${[...D.n].map(f=>{const [t,d,s]=skTask(f,D.n),ok=skHas(D.x,f,D.n);return `<div class="card skc${ok?" ok":""}"><span class="skb" aria-hidden="true">${ok?"✓":""}</span><div class="skx"><b>${t}</b><span class="sr">${ok?" (done)":" (not done yet)"}</span><p class="muted" style="margin:2px 0 0;font-size:14px">${d}</p></div>${ok?"":`<button class="btn" data-s="${s}">Go</button>`}</div>`}).join("")}<h2 class="skt2">Calendar</h2><div class="card"><div class="skm"><button class="btn alt" id="pm" aria-label="Previous month">‹</button><b>${esc(month)}</b><button class="btn alt" id="nm" aria-label="Next month"${SKM>=0?" disabled":""}>›</button></div><div class="skg">${["Mo","Tu","We","Th","Fr","Sa","Su"].map(w=>`<b>${w}</b>`).join("")}${cells}</div><p class="muted skl"><span class="skd on"></span> all done <span class="skd part"></span> some done</p></div><p class="muted">A day counts when you do all of its tasks. Days follow your device's clock. You can change your daily tasks in Profile → My study plan.</p><div class="row"><button class="btn alt" id="hm">Back to main screen</button></div>`;
 app.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>skGo(b.dataset.s));
 document.getElementById("pm").onclick=()=>{SKM--;streakPage()};
 document.getElementById("nm").onclick=()=>{if(SKM<0){SKM++;streakPage()}};
 document.getElementById("hm").onclick=goBack;
}
