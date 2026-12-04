// Daily streak: a day counts when the student does all three tasks that day
// (saves a word, finishes a word review or a Train vocabulary exercise, finishes a Train text exercise).
// SK is saved on the device (toefl_streak) and synced to the cloud as "k" (see mergeDoc in js/account.js).
// SK looks like {"2026-12-02":{w:1,v:1,t:1}}. Days use the student's own local date.
let SK={};try{const x=JSON.parse(localStorage.getItem("toefl_streak")||"{}");if(x&&typeof x=="object"&&!Array.isArray(x))SK=x}catch(e){}
const saveSK=()=>{try{localStorage.setItem("toefl_streak",JSON.stringify(SK))}catch(e){}changed()};
const SKT=[["w","Save a new word","Look a word up in the Dictionary or tap a word in a text, then save it.","vocab"],["v","Review your words","Words → Start review (flashcards), or finish a Train vocabulary exercise.","vocab"],["t","Do a Train text exercise","TOEFL → Exam practice → Train text. Finish the task.","textMenu"]];
const skKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const skDone=k=>{const x=SK[k];return !!(x&&x.w&&x.v&&x.t)};
// Days in a row ending today (or yesterday, so the streak doesn't drop to 0 before today's tasks are done).
function skCur(){const d=new Date();if(!skDone(skKey(d)))d.setDate(d.getDate()-1);let n=0;while(skDone(skKey(d))){n++;d.setDate(d.getDate()-1)}return n}
function skBest(){
 let best=0,run=0,prev="";
 Object.keys(SK).filter(skDone).sort().forEach(k=>{const [y,m,d]=k.split("-").map(Number);run=prev&&skKey(new Date(y,m-1,d-1))===prev?run+1:1;prev=k;if(run>best)best=run});
 return best;
}
// Called when the student finishes one of the three tasks. f is "w", "v" or "t".
function skMark(f){
 const k=skKey(new Date()),x=SK[k]||(SK[k]={});
 if(x[f])return;
 x[f]=1;saveSK();
 if(skDone(k))skToast();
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
 const today=new Date(),tk=skKey(today),tx=SK[tk]||{},cur=skCur(),best=skBest(),total=Object.keys(SK).filter(skDone).length,left=SKT.filter(t=>!tx[t[0]]).length;
 const m0=new Date(today.getFullYear(),today.getMonth()+SKM,1),days=new Date(m0.getFullYear(),m0.getMonth()+1,0).getDate(),pad=(m0.getDay()+6)%7;
 let cells="";
 for(let i=0;i<pad;i++)cells+=`<span></span>`;
 for(let d=1;d<=days;d++){const k=skKey(new Date(m0.getFullYear(),m0.getMonth(),d)),x=SK[k],c=skDone(k)?"on":x&&(x.w||x.v||x.t)?"part":"";cells+=`<span class="${c}${k===tk?" now":""}${k>tk?" fut":""}" title="${k}">${d}</span>`}
 const month=m0.toLocaleDateString("en-US",{month:"long",year:"numeric"});
 const msg=left?`${left} of 3 left today${cur?" to keep your streak going":" to start a streak"}.`:"All done for today. See you tomorrow!";
 app.innerHTML=`<h1>Daily streak</h1><div class="skh"><svg class="mi" aria-hidden="true"><use href="#i-flame"/></svg><div><div class="big">${cur}</div><p class="muted" style="margin:4px 0 0">${cur==1?"day":"days"} in a row</p></div></div><div class="sks"><div class="card"><div class="big">${best}</div><p class="muted" style="margin:6px 0 0">best streak</p></div><div class="card"><div class="big">${total}</div><p class="muted" style="margin:6px 0 0">complete days</p></div></div><h2 class="skt2">Today</h2><p class="muted">${msg}</p>${SKT.map(([f,t,d,s])=>`<div class="card skc${tx[f]?" ok":""}"><span class="skb" aria-hidden="true">${tx[f]?"✓":""}</span><div class="skx"><b>${t}</b><span class="sr">${tx[f]?" (done)":" (not done yet)"}</span><p class="muted" style="margin:2px 0 0;font-size:14px">${d}</p></div>${tx[f]?"":`<button class="btn" data-s="${s}">Go</button>`}</div>`).join("")}<h2 class="skt2">Calendar</h2><div class="card"><div class="skm"><button class="btn alt" id="pm" aria-label="Previous month">‹</button><b>${esc(month)}</b><button class="btn alt" id="nm" aria-label="Next month"${SKM>=0?" disabled":""}>›</button></div><div class="skg">${["Mo","Tu","We","Th","Fr","Sa","Su"].map(w=>`<b>${w}</b>`).join("")}${cells}</div><p class="muted skl"><span class="skd on"></span> all 3 done <span class="skd part"></span> some done</p></div><p class="muted">A day counts when you do all three tasks. Days follow your device's clock.</p><div class="row"><button class="btn alt" id="hm">Back to main screen</button></div>`;
 app.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>go({vocab,vocabMenu,textMenu}[b.dataset.s]));
 document.getElementById("pm").onclick=()=>{SKM--;streakPage()};
 document.getElementById("nm").onclick=()=>{if(SKM<0){SKM++;streakPage()}};
 document.getElementById("hm").onclick=goBack;
}
