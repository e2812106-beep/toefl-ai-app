// AI exercises: Train text (reading tasks) and Train vocabulary.
// ===== AI PRACTICE =====
const WARN="The exercises you will see are AI-generated and will use your free daily limits. Proceed with caution.";
const VT={fill:"Fill in the blanks",translate:"Translate from Russian to English",match:"Match to the definition"};
const VH={fill:"Choose the word that fits each gap.",translate:"Choose the English word that matches the Russian.",match:"Choose the word that matches each definition."};
function confirmScreen(title,onOk){
 app.innerHTML=`<h1>${esc(title)}</h1><div class="card"><b class="warn">Warning</b><p style="margin:6px 0 0">${WARN}</p></div><div class="row"><button class="btn alt" id="no">Cancel</button><button class="btn" id="ok">Confirm</button></div>`;
 document.getElementById("ok").onclick=onOk;document.getElementById("no").onclick=goBack;
}
function loading(m){app.innerHTML=`<h1>Please wait</h1><div class="card"><span class="muted">${m} This can take up to 30 seconds.</span></div>`}
function failed(e){
 guard=false;
 const dg=ACC&&ACC.admin&&e?`<div class="card"><b>For the teacher only</b><p class="muted" style="margin:6px 0 0;word-break:break-word">${esc((e.message||"")+(e.detail?": "+e.detail:""))}</p></div>`:"";
 app.innerHTML=`<h1>Something went wrong</h1><div class="card"><p class="warn" style="margin:0">The AI could not create the exercise. Try again in a moment. If this keeps happening, the free daily limit may be used up.</p></div>${dg}<div class="row"><button class="btn alt" id="bk">Back to menu</button></div>`;
 document.getElementById("bk").onclick=goBack;
}
function quiz(head,top,items,again,back,done){
 const got=[];guard="exercise";
 app.innerHTML=`<h1>${esc(head)}</h1>${top}${items.map((it,i)=>`<div class="q">${i+1}. ${wrap(it.prompt)}</div>${it.options.map((o,k)=>`<button class="opt" data-i="${i}" data-k="${k}"><b>${"ABCD"[k]}.</b> ${wrap(o)}</button>`).join("")}`).join("")}<div class="card" id="sc" hidden></div><div class="row"><button class="btn alt" id="rs">Reset</button><button class="btn" id="bk">Back to menu</button></div>`;
 app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
  const i=+b.dataset.i,k=+b.dataset.k;if(got[i]!=null)return;got[i]=k;
  app.querySelectorAll(`.opt[data-i="${i}"]`).forEach(x=>{const kk=+x.dataset.k;x.classList.add("locked");if(kk==items[i].answer)x.classList.add("good");else if(kk==k)x.classList.add("bad")});
  if(items.every((_,j)=>got[j]!=null)){guard=false;if(done)done();const sc=document.getElementById("sc");sc.hidden=false;sc.innerHTML=`<b>Score: ${items.filter((it,j)=>got[j]==it.answer).length} / ${items.length}</b>`}
 });
 document.getElementById("rs").onclick=again;document.getElementById("bk").onclick=goBack;
}
const RT={ctw:["Complete the words","ctw"],short:["Read in daily life (short)","daily_short"],long:["Read in daily life (long)","daily_long"],academic:["Academic reading","academic"]};
const RD={ctw:["pencil","Fill in the missing letters"],short:["mail","Short messages and notices"],long:["doc","Longer emails and letters"],academic:["book","A passage with five questions"]};
function textMenu(){rs("textMenu");
 app.innerHTML=`<h1>Train text</h1><p class="muted">Choose a TOEFL reading task. The AI writes a new one in the real exam format.</p>${Object.keys(RT).map(t=>mcard(`data-t="${t}"`,RD[t][0],RT[t][0],RD[t][1])).join("")}<div class="row"><button class="btn alt" id="bk">Back to menu</button></div>`;
 app.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const t=b.dataset.t;go(()=>readRun(t))});
 document.getElementById("bk").onclick=goBack;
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
 const html=esc(text).replace(RX,(_,s,h)=>{const k=hid.length;full.push(s+h);hid.push(h);return `${s}<input class="blank" data-b="${k}" maxlength="${h.length}" size="${h.length+1}" placeholder="${"_".repeat(h.length)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Missing ${h.length} letters">`});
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
 if(k=="sentence")return text.replace(/\{[A-D]\}/g,"").split("\n\n").map(p=>(p.match(/[^.!?]+[.!?]+\s*/g)||[p]).map(x=>{const t=x.trim(),c=sel==null?"":" locked"+(t==q.answer?" good":t==sel?" bad":"");return `<span class="sn${c}" data-t="${esc(t)}">${wrap(x)}</span>`}).join("")).join("\n\n");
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
const VD={fill:["pencil","Choose the word that fits the gap"],translate:["lang","Pick the English word for a Russian one"],match:["link","Match each word to its definition"]};
function vocabMenu(){rs("vocabMenu");
 if(V.length<3){
  app.innerHTML=`<h1>Train vocabulary</h1><div class="card">Save at least 3 words first. Look words up in the Dictionary, or click words in the AI text practice, and press "Save to vocabulary". You have ${V.length} saved.</div><div class="row"><button class="btn alt" id="bk">Back to menu</button></div>`;
  document.getElementById("bk").onclick=goBack;return;
 }
 app.innerHTML=`<h1>Train vocabulary</h1><p class="muted">${V.length} saved words. Choose an exercise.</p>${Object.keys(VT).map(t=>mcard(`data-t="${t}"`,VD[t][0],VT[t],VD[t][1])).join("")}<div class="row"><button class="btn alt" id="bk">Back to menu</button></div>`;
 app.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const t=b.dataset.t;go(()=>vocabRun(t))});
 document.getElementById("bk").onclick=goBack;
}
async function vocabRun(t){
 const tok=++GEN;guard="exercise";R[idx]=()=>confirmScreen(VT[t],()=>vocabRun(t));
 loading("Generating the exercise\u2026");
 const words=[...V].sort(()=>Math.random()-.5).slice(0,5).map(x=>({word:x.word,translation:x.translation}));
 try{
  const r=await callAI({task:"vocab",type:t,words});
  if(tok!==GEN)return;
  quiz(VT[t],`<p class="muted">${VH[t]}</p>`,r.items,()=>swap(()=>confirmScreen(VT[t],()=>vocabRun(t))),null,()=>skMark("v"));
 }catch(e){if(tok===GEN)failed(e)}
}
