// AI Training (TOEFL tab): Reading tasks written by the AI (textMenu) and Writing tasks (aiWriteMenu). Listening and Speaking are further down. The vocabulary practice is in js/practice.js.
// ===== AI PRACTICE =====
const WARN="The exercises you will see are AI-generated and will use your free daily limits. Proceed with caution.";
function confirmScreen(title,onOk){
 app.innerHTML=`<h1>${esc(title)}</h1><div class="card"><b class="warn">Warning</b><p style="margin:6px 0 0">${wrap(WARN)}</p></div><div class="row"><button class="btn alt" id="no">Cancel</button><button class="btn" id="ok">Confirm</button></div>`;
 document.getElementById("ok").onclick=onOk;document.getElementById("no").onclick=goBack;
}
function loading(m){app.innerHTML=`<h1>Please wait</h1><div class="card"><span class="muted">${m} This can take up to 30 seconds.</span></div>`}
function failed(e){
 guard=false;
 const dg=ACC&&ACC.admin&&e?`<div class="card"><b>For the teacher only</b><p class="muted" style="margin:6px 0 0;word-break:break-word">${esc((e.message||"")+(e.detail?": "+e.detail:""))}</p></div>`:"";
 app.innerHTML=`<h1>Something went wrong</h1><div class="card"><p class="warn" style="margin:0">${e&&(e.message=="timeout"||e.message=="network")?"The AI didn't answer in time. Check your internet connection and try again.":"The AI could not create the exercise. Try again in a moment. If this keeps happening, the free daily limit may be used up."}</p></div>${dg}<div class="row"><button class="btn alt" id="bk">Back to menu</button></div>`;
 document.getElementById("bk").onclick=goBack;
}
const RT={ctw:["Complete the words","ctw"],short:["Read in daily life (short)","daily_short"],long:["Read in daily life (long)","daily_long"],academic:["Academic reading","academic"]};
const RD={ctw:["pencil","Fill in the missing letters"],short:["mail","Short messages and notices"],long:["doc","Longer emails and letters"],academic:["book","A passage with five questions"]};
// Opens AI Training → Reading: the AI warning first, then the task list. Used by the TOEFL hub, the Exam guide and Today's goals.
const aiReading=()=>go(()=>confirmScreen("AI Training \u00B7 Reading",()=>swap(textMenu)));
function textMenu(){rs("textMenu");
 app.innerHTML=`<div class="pg">${backHead("TOEFL \u00B7 AI Training","Reading","Choose a TOEFL reading task. The AI writes a new one in the real exam format.")}<div>${Object.keys(RT).map(t=>mcard(`data-t="${t}"`,RD[t][0],RT[t][0],RD[t][1])).join("")}</div></div>`;
 app.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const t=b.dataset.t;go(()=>readRun(t))});
}
async function readRun(t){
 const tok=++GEN,name=RT[t][0];guard="exercise";R[idx]=()=>confirmScreen(name,()=>readRun(t));
 loading("Generating: "+name.toLowerCase()+"\u2026");
 try{
  const r=await callAI({task:RT[t][1]});
  if(tok!==GEN)return;
  const again=()=>swap(()=>confirmScreen(name,()=>readRun(t)));
  if(t=="ctw")ctwQuiz(r.text,again);else readQuiz(name,{title:r.title,text:r.text},r.questions,again);
 }catch(e){if(tok===GEN)failed(e)}
}
function ctwQuiz(text,again){
 guard="exercise";const full=[],hid=[];
 const html=esc(text).replace(RX,(_,s,h)=>{const k=hid.length;full.push(s+h);hid.push(h);return s+ctwBox(k,h)});
 app.innerHTML=`<h1>Complete the words</h1><p class="muted">Type the missing letters in each gap, then press Check.</p><div class="passage" style="max-height:none">${html}</div><div class="card" id="sc" hidden></div><div class="row"><button class="btn" id="ck">Check answers</button></div><div class="row"><button class="btn alt" id="rs">Reset</button><button class="btn alt" id="bk">Back to menu</button></div>`;
 document.getElementById("ck").onclick=e=>{
  let ok=0;
  app.querySelectorAll(".blank").forEach(inp=>{const k=+inp.dataset.b,good=inp.value.trim().toLowerCase()==hid[k].toLowerCase();inp.disabled=true;inp.classList.add(good?"ok":"bad");if(good)ok++;else inp.insertAdjacentHTML("afterend",`<b class="ok"> \u2192 ${esc(full[k])}</b>`)});
  guard=false;e.target.disabled=true;skMark("t");
  const sc=document.getElementById("sc");sc.hidden=false;
  sc.innerHTML=`<b>Score: ${ok} / ${hid.length}</b><p class="muted" style="margin:6px 0 0">Click any word in the completed paragraph to translate it.</p><div class="passage" style="max-height:none;margin:10px 0 0">${wrap(text.replace(RX,"$1$2"))}</div>`;
 };
 document.getElementById("rs").onclick=again;document.getElementById("bk").onclick=goBack;
}
function passHTML(text,q,sel){
 const k=q.kind;
 if(k=="sentence")return sentencesOf(text).map(p=>p.map(x=>{const t=x.trim(),c=sel==null?"":" locked"+(t==q.answer?" good":t==sel?" bad":"");return `<span class="sn${c}"${sel==null?' role="button" tabindex="0"':""} data-t="${esc(t)}">${wrap(x)}</span>`}).join("")).join("\n\n");
 if(k=="insert")return text.split(/(\{[A-D]\})/).map(x=>/^\{[A-D]\}$/.test(x)?`<b class="mk">[${x[1]}]</b>`:wrap(x)).join("");
 return text.replace(/\{[A-D]\}/g,"").split("\n\n").map((p,n)=>(k=="paragraph"?`<b class="mk">Paragraph ${n+1}</b>\n`:"")+wrap(p)).join("\n\n");
}
function readQuiz(head,task,qs,again){
 let i=0;const got=[];guard="exercise";
 const finish=()=>{
  guard=false;skMark("t");const n=qs.filter((q,j)=>got[j]==q.answer).length;
  app.innerHTML=`<h1>${esc(head)}</h1><div class="card"><div class="big">${n} / ${qs.length}</div><p class="muted" style="margin:6px 0 0">correct answers</p></div><div class="row"><button class="btn alt" id="rs">Reset</button><button class="btn" id="bk">Back to menu</button></div>`;
  document.getElementById("rs").onclick=again;document.getElementById("bk").onclick=goBack;
 };
 const draw=()=>{
  const q=qs[i],sel=got[i],done=sel!=null,last=i==qs.length-1;
  app.innerHTML=`<h1>${esc(head)}</h1><p class="muted">Question ${i+1} of ${qs.length}. Click any word to translate it (in the options, after you answer).</p><div class="passage" style="max-height:none"><h2>${wrap(task.title)}</h2>${passHTML(task.text,q,sel)}</div><div class="q">${wrap(q.q)}</div>${q.kind=="sentence"?"":q.options.map((o,k)=>`<button class="opt${done?" locked":""}${done&&k==q.answer?" good":done&&k==sel?" bad":""}" data-k="${k}"><b>${"ABCD"[k]}.</b> ${wrap(o)}</button>`).join("")}<div class="row"><button class="btn" id="nx" ${done?"":"disabled"}>${last?"Finish":"Next question"}</button></div><div class="row"><button class="btn alt" id="rs">Reset</button><button class="btn alt" id="bk">Back to menu</button></div>`;
  app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{if(got[i]!=null)return;got[i]=+b.dataset.k;draw()});
  app.querySelectorAll(".sn").forEach(x=>x.onclick=()=>{if(got[i]!=null)return;got[i]=x.dataset.t;draw()});
  document.getElementById("nx").onclick=()=>last?finish():(i++,draw());
  document.getElementById("rs").onclick=again;document.getElementById("bk").onclick=goBack;
 };
 draw();
}

// ===== AI TRAINING → WRITING (2026-12-12) =====
// The AI writes a new "Write an E-mail" or "Academic Discussion" task (Worker task "writegen"), in the same format as the
// saved tests, and it opens in the normal writing screen (emRun / dsRun in js/writing.js, with the task passed in as G):
// same clock, word count, Check with AI and sample answer. AI tasks have no saved draft and no Done mark.
const aiWriting=()=>go(()=>confirmScreen("AI Training \u00B7 Writing",()=>swap(aiWriteMenu)));
const AWK={email:["Write an E-mail","mail","A new everyday situation, 7 minutes"],discussion:["Academic Discussion","chat","A new class discussion, 10 minutes"]};
function aiWriteMenu(){rs("aiWriteMenu");
 app.innerHTML=`<div class="pg">${backHead("TOEFL \u00B7 AI Training","Writing","Choose a TOEFL writing task. The AI writes a new one in the real exam format, then checks your answer.")}<div>${Object.keys(AWK).map(k=>mcard(`data-k="${k}"`,AWK[k][1],AWK[k][0],AWK[k][2])).join("")}</div>
 <p class="muted" style="margin:0">Each new task and each check uses some of your daily AI allowance.</p></div>`;
 app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;go(()=>aiWriteRun(k))});
}
async function aiWriteRun(k){
 const tok=++GEN,name=AWK[k][0];
 loading("Writing a new task: "+name+"\u2026");
 try{
  const r=await callAI({task:"writegen",kind:k});
  if(tok!==GEN)return;
  if(!r||(k=="email"?!r.situation:!r.professor))throw new Error("empty");
  const G={...r,name:"AI task",again:()=>swap(()=>aiWriteRun(k))};
  if(k=="email"){G.task=G.task||"Write an email. In your email, do the following:";emRun(0,G)}
  else{G.directions={head:`Your professor is teaching a class on ${r.topic||"this subject"}. Write a post responding to the professor\u2019s question. In your response, you should do the following.`,bullets:["Express and support your opinion.","Make a contribution to the discussion in your own words."],note:"An effective response will contain at least 100 words."};dsRun(0,G)}
 }catch(e){if(tok===GEN)failed(e)}
}
