// TOEFL tab → "8-week plan": 16 topics (2 a week). Each topic has 7 steps:
// key words, reading, summary, missing letters, listening, speak & write, revision.
// Plus a final vocabulary test and a self-check page.
// The content is in plan.json (the new original plan of 2026-12-16; its sources and rules are in the project files, content/plan/);
// the talks and conversations are in audio/v2/plan/. Progress is saved on the device (toefl_plan) and synced to the cloud (box "pl" in js/account.js).
// The progress keys of this plan are new (dn, rq, s2_…), so answers saved for the old plan (done, rev, sum1…) are simply ignored.

let PL={};try{const x=JSON.parse(localStorage.getItem("toefl_plan")||"{}");if(x&&typeof x=="object"&&!Array.isArray(x))PL=x}catch(e){}
const savePL=()=>{lsSet("toefl_plan",JSON.stringify(PL));xNote("pl")};
let PLD=null;
function loadPlan(){if(!PLD)PLD=fetch("plan.json?v=2").then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}).catch(e=>{PLD=null;throw e});return PLD}

const PLSEC=[["words","Key words"],["reading","Reading"],["summary","Summary"],["letters","Missing letters"],["lecture","Listening"],["speak","Speak & write"],["rev","Revision"]];
const plDone=(n,k)=>!!(PL.dn&&PL.dn[n+":"+k]);
function plMark(n,k){PL.dn=PL.dn||{};PL.dn[n+":"+k]=1;savePL();skMark("x");const s=document.querySelector(`[data-sec="${k}"] .pl-tick`);if(s)s.hidden=false}
const plProg=n=>PLSEC.filter(([k])=>plDone(n,k)).length;
const plWords=t=>(String(t).trim().match(/\S+/g)||[]).length;
const plNorm=t=>String(t||"").toLowerCase().replace(/[’']/g,"'").replace(/[^a-z' -]/g,"").replace(/\s+/g," ").trim();
const $p=id=>document.getElementById(id);
// Makes every word in a piece of HTML tappable (like wrap() in words.js), so students can translate it
// and save it to My vocabulary. Tags like <mark> and entities like &amp; are left alone.
const plWrap=h=>String(h).split(/(<[^>]*>)/).map(x=>x[0]==="<"?x:x.replace(/&[#a-z0-9]+;|[A-Za-z]+(?:['’][A-Za-z]+)*/gi,m=>m[0]==="&"?m:`<span class="w" tabindex="0">${m}</span>`)).join("");
const plW=t=>plWrap(esc(t));

// Shown when plan.json can't be downloaded
function plFail(){app.innerHTML=`<h1>8-week plan</h1><div class="card warn">Couldn't load the plan. Check your connection and try again.</div><div class="row"><button class="btn alt" id="bk">Back</button></div>`;$p("bk").onclick=goBack}
async function plGet(){const tok=GEN;let d;try{d=await loadPlan()}catch(e){if(tok===GEN)plFail();return null}return tok===GEN?d:null}

// ===== The plan's main page: the weekly routine and the 8 weeks =====
async function planMenu(){rs("planMenu");
 const tok=GEN;
 app.innerHTML=`<h1>8-week plan</h1><div class="card"><span class="muted">Loading…</span></div>`;
 const d=await plGet();if(!d||tok!==GEN)return;
 const T=d.topics;let h=`<p class="eyebrow">8 WEEKS · 16 TOPICS · 2 TOPICS A WEEK</p><h1>8-week plan</h1>
 <p class="gi">For each topic, learn 12 key words (4 Academic, 4 TOEFL and 4 topic words), answer Reading and Listening questions, write a short summary, and practise speaking and writing. Your answers are saved to your account.</p>
 <h2 class="gh">Every week</h2><div class="card">
  <div class="gq"><b>Days 1–3</b><span>Topic A: words, reading and summary, missing letters, listening, speak and write</span></div>
  <div class="gq"><b>Days 4–6</b><span>Topic B: the same steps</span></div>
  <div class="gq"><b>Day 7</b><span>Revision for both topics, plus last week’s words</span></div>
  <div class="gq"><b>Every day</b><span>5 minutes: hide the definitions and test yourself on old words</span></div></div>`;
 for(let w=1;w<=8;w++){
  h+=`<h2 class="gh">Week ${w}</h2>`;
  T.filter(t=>t.week===w).forEach(t=>{const p=plProg(t.n);h+=mcard(`data-t="${t.n}"`,String(t.n),t.name,`${t.reading.title} · ${p===7?"done ✓":p+" of 7 steps"}`)});
 }
 h+=`<h2 class="gh">After week 8</h2>${mcard('id="plf"',"exam","Final vocabulary test",`${d.final.length} questions on the words from all 16 topics`)}${mcard('id="plc"',"list","Self-check questions","Can you answer these about each topic? Answers included.")}
 <div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 app.innerHTML=h;
 app.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const n=+b.dataset.t;go(()=>planTopic(n))});
 $p("plf").onclick=()=>go(planFinal);$p("plc").onclick=()=>go(planCheck);$p("bk").onclick=goBack;
}

// ===== One topic =====
async function planTopic(n,open){rs("planMenu");
 const tok=GEN;
 const d=await plGet();if(!d||tok!==GEN)return;
 const T=d.topics,t=T[n-1];if(!t){swap(planMenu);return}
 lastNote(["pl",n,t.name||""]); // for "Continue where you left off" on Today
 scrollTo(0,0);
 const R=t.reading,Lc=t.lecture;
 // Which step to open: the one asked for, or the first step that isn't done yet
 if(!open)open=(PLSEC.find(([k])=>!plDone(n,k))||PLSEC[0])[0];
 const sec=(k,i,tag,body)=>`<details class="gd pl-sec" data-sec="${k}"${k===open?" open":""}><summary><span>${i}. ${PLSEC[i-1][1]} <span class="pl-tick" ${plDone(n,k)?"":"hidden"}>✓</span></span>${tag?`<span class="pl-tag">${esc(tag)}</span>`:""}</summary><div class="gb">${body}</div></details>`;

 // 1. Key words
 let h=`<p class="eyebrow">WEEK ${t.week} · TOPIC ${n} OF ${T.length}</p><h1>${esc(t.name)}</h1>`;
 const GL={a:"Academic",t:"TOEFL",s:"Topic"},dash=x=>x&&x!=="—";
 h+=sec("words",1,`${t.words.length} words`,`<p class="muted">Tap any word to translate it and save it to My vocabulary. Learn these words before reading. Each word has a label: <b>Academic</b> (from the Academic Word List), <b>TOEFL</b> (words that TOEFL texts and questions use a lot) or <b>Topic</b> (words for this subject). Then press <b>Hide definitions</b> and test yourself: say the meaning, then tap a card to check.</p>
  ${t.review&&t.review.length?`<p class="muted pl-rev">Review: <b>${t.review.map(esc).join(", ")}</b> (from earlier topics) come back in this topic's reading or talk.</p>`:""}
  <div class="pl-row"><button class="btn alt" id="hideDef">Hide definitions</button><button class="btn" data-done="words">I know these words ✓</button></div>
  <div class="pl-words" id="wgrid">${t.words.map(w=>`<div class="pl-wc">${w.g&&GL[w.g]?`<span class="pl-wg pl-wg-${w.g}">${GL[w.g]}</span>`:""}<b class="pl-w" data-ctx="${esc(w.ex)}">${plW(w.w)}</b> <i class="muted">${esc(w.pos)}</i>${w.ru?`<div class="pl-ru">${esc(w.ru)}</div>`:""}<div class="pl-d">${plW(w.d)}</div>${dash(w.col)?`<div class="pl-col"><b>Word partner:</b> ${plW(w.col)}</div>`:""}${dash(w.fam)?`<div class="pl-col"><b>Word family:</b> ${plW(w.fam)}</div>`:""}<div class="pl-ex">${plW(w.ex)}</div></div>`).join("")}</div>`);
 // 2. Reading (texts may contain simple formatting like <mark> and <em>, so they are not escaped)
 h+=sec("reading",2,"",`<h3>${plW(R.title)}</h3><p class="muted">Tap any word to translate it. In the answers, this works after you check them.</p><div class="passage pl-passage" id="rPassage"></div><div id="rQuiz" class="pl-quiz"></div>`);
 // 3. Summary
 h+=sec("summary",3,"3–4 sentences",`<p class="muted">Without looking at the passage, write a summary of <b>${esc(R.title)}</b> in 3–4 sentences (50–80 words). Use at least <b>three</b> key words from this topic. Then compare with the model.</p>
  <textarea class="pl-ta" id="sumTa" data-k="s2_${n}" aria-label="Your summary">${esc(PL["s2_"+n]||"")}</textarea>
  <div class="pl-row"><span class="muted pl-wc-n" id="sumWc"></span><button class="btn alt" id="sumShow">Show model summary</button></div>
  <div class="pl-model" id="sumModel" hidden><b>Model summary</b><br>${plW(t.summary)}</div>`);
 // 4. Missing letters
 let fi=0;
 const fp=t.fill.parts.map(p=>{
  if(typeof p==="string")return plW(p);
  const k=`f2_${n}-${fi++}`,saved=String(PL[k]||"");
  const slots=Array.from(p.miss,(_,i)=>{const c=saved[i]||"";return `<input class="pl-slot" type="text" maxlength="1" value="${/^[a-z]$/i.test(c)?c:""}" aria-label="Word ${fi}, letter ${i+1} of ${p.miss.length}" autocomplete="off" autocapitalize="off" spellcheck="false">`}).join("");
  return `<span class="pl-lw" data-fill-key="${k}" data-miss="${esc(p.miss)}" data-word="${esc(p.shown+p.miss)}">${esc(p.shown)}${slots}</span>`}).join("");
 h+=sec("letters",4,t.fill.title,`<p class="muted">Type one letter in each box to complete the words in the paragraph.</p><div class="pl-fill" id="fillp">${fp}</div>
  <div class="pl-row"><button class="btn" id="fCheck">Check</button><button class="btn alt" id="fShow">Show answers</button><b id="fScore" role="status"></b></div>`);
 // 5. Listening
 const Cv=t.conv;
 h+=sec("lecture",5,Cv?"talk + conversation":"",`<h3>${Cv?"Part 1 · ":""}${plW(Lc.label||Lc.title)}</h3>
  <p class="muted">Listen to the talk and take notes. The questions open when the recording ends.</p>
  <audio id="lectureAudio" controls preload="metadata" src="${audioSrc(Lc.audio)}"></audio>
  <label class="pl-lbl" for="lectureNotes">Your notes</label>
  <textarea class="pl-ta" id="lectureNotes" data-k="n2_${n}" rows="4">${esc(PL["n2_"+n]||"")}</textarea>
  <details class="ga" id="lectureScript"><summary>Lecture script</summary>${Lc.tr.split(/\n+| {3,}/).map(x=>`<p>${plW(x)}</p>`).join("")}</details>
  <div id="lLocked" class="pl-row"><button class="btn alt" id="lOpen">Go to questions</button></div>
  <div id="lQuiz" class="pl-quiz" hidden></div>
  <div class="pl-box" id="retell" hidden><h3>Retell the talk</h3>
   <p class="muted">Use your notes and the key words to retell the talk in 60–90 seconds.</p>
   <div class="pl-row"><button class="btn" data-timer="90">Start 90-second retell</button><b class="timer pl-t"></b></div>
   <div class="pl-row"><button class="btn alt" data-done="lecture">I retold it</button><button class="btn alt" id="retellScript">Open lecture script</button></div>
   <details class="ga"><summary>Key points</summary><ul>${Lc.points.map(p=>`<li>${plW(p)}</li>`).join("")}</ul></details></div>
  ${Cv?`<h3>Part 2 · Campus conversation</h3><p class="muted">${plW(Cv.title)} Listen, then answer the questions.</p>
  <audio id="convAudio" controls preload="metadata" src="${audioSrc(Cv.audio)}"></audio>
  <details class="ga"><summary>Conversation script</summary>${Cv.tr.split(/\n+/).map(x=>`<p>${plW(x)}</p>`).join("")}</details>
  <div id="cQuiz" class="pl-quiz"></div>`:""}`);
 // 6. Speak & write
 h+=sec("speak",6,"use the key words",`<h3>Speaking (45 seconds)</h3><div class="gx">${plW(t.speak)}</div>
  <p class="muted">Speak for 45 seconds. Try to use 2–3 key words.</p>
  <div class="pl-row"><button class="btn" data-timer="45">Start</button><b class="timer pl-t"></b></div>
  <h3>Writing: academic discussion (10 minutes)</h3><div class="gx">${plW(t.write)}</div>
  <textarea class="pl-ta" data-k="w2_${n}" id="wrTa" aria-label="Your written response" style="min-height:160px">${esc(PL["w2_"+n]||"")}</textarea>
  <div class="pl-row"><span class="muted" id="wrWc"></span><button class="btn alt" data-timer="600">Start 10 minutes</button><b class="timer pl-t"></b></div>
  <div class="pl-row"><button class="btn" data-done="speak">Done ✓</button></div>`);
 // 7. Revision
 const order=t.words.map((w,i)=>i).sort((a,b)=>((a*7+n*3)%t.words.length)-((b*7+n*3)%t.words.length));
 const opts=t.words.map(w=>w.w).sort();
 h+=sec("rev",7,"2–3 days later",`<h3>A. Match each definition with a word</h3>
  <div id="mA">${order.map(i=>`<div class="pl-mrow" data-a="${esc(t.words[i].w)}"><span>${esc(t.words[i].d)}</span><select data-k="m2_${n}-${i}" aria-label="Word"><option value="">— choose —</option>${opts.map(o=>`<option ${PL["m2_"+n+"-"+i]===o?"selected":""}>${esc(o)}</option>`).join("")}</select></div>`).join("")}</div>
  <div class="pl-row"><button class="btn" id="mCheck">Check</button><b id="mScore"></b></div>
  <h3>B. Complete the sentences</h3>
  <p class="muted">Use the words below in the correct form (for example, add -s, -ed or -ing).</p>
  <div class="pl-bank">${opts.map(o=>`<span>${esc(o)}</span>`).join("")}</div>
  <div id="gB">${[...order].reverse().map((i,k)=>{const w=t.words[i];return `<div class="pl-gap">${k+1}. ${esc(w.s).replace("___",`<input type="text" data-k="g2_${n}-${i}" data-a="${esc(w.a)}" value="${esc(PL["g2_"+n+"-"+i]||"")}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Gap ${k+1}">`)}<span class="pl-ans"></span></div>`}).join("")}</div>
  <div class="pl-row"><button class="btn" id="gCheck">Check</button><b id="gScore"></b></div>
  <h3>C. Self-check</h3><p class="muted">Answer aloud, then press Answer.</p>
  ${t.check.map(([q,a],i)=>`<div class="pl-ck"><b>${i+1}. ${esc(q)}</b><details class="ga"><summary>Answer</summary><p>${plW(a)}</p></details></div>`).join("")}`);
 h+=`<div class="row"><button class="btn alt" id="bk">All weeks</button>${n<T.length?`<button class="btn" id="nx">Next topic ›</button>`:`<button class="btn" id="nx">Final test ›</button>`}</div>`;
 app.innerHTML=h;

 // --- make everything work ---
 $p("bk").onclick=goBack;
 $p("nx").onclick=()=>n<T.length?swap(()=>planTopic(n+1)):swap(planFinal);
 // Remember typed answers
 app.querySelectorAll("[data-k]").forEach(el=>el.addEventListener(el.tagName==="SELECT"?"change":"input",()=>{PL[el.dataset.k]=el.value;savePL()}));
 app.querySelectorAll("[data-done]").forEach(b=>b.onclick=()=>{plMark(n,b.dataset.done);b.textContent="Saved ✓"});
 app.querySelectorAll("[data-timer]").forEach(b=>b.onclick=()=>plTimer(b));
 // Words
 $p("hideDef").onclick=()=>{const g=$p("wgrid");g.classList.toggle("hide");$p("hideDef").textContent=g.classList.contains("hide")?"Show definitions":"Hide definitions"};
 $p("wgrid").onclick=e=>{const c=e.target.closest(".pl-wc");if(c&&$p("wgrid").classList.contains("hide"))c.classList.toggle("peek")};
 // Reading
 plQuiz(n,"r",R.qs,R.paras);
 // Summary and writing word counts
 const ta=$p("sumTa"),sw=()=>$p("sumWc").textContent=plWords(ta.value)+" words";ta.addEventListener("input",sw);sw();
 $p("sumShow").onclick=()=>{const m=$p("sumModel");m.hidden=!m.hidden;$p("sumShow").textContent=m.hidden?"Show model summary":"Hide model summary";if(ta.value.trim())plMark(n,"summary")};
 const wr=$p("wrTa"),ww=()=>$p("wrWc").textContent=plWords(wr.value)+" words";wr.addEventListener("input",ww);ww();
 plLetters(n);
 // Listening: the questions open after the talk ends (or with "Go to questions")
 const openQ=()=>{PL["lo2_"+n]=true;savePL();$p("lLocked").hidden=true;$p("lQuiz").hidden=false};
 plQuiz(n,"l",Lc.qs,null,checked=>{$p("retell").hidden=!checked});
 if(PL["lo2_"+n]||(PL.rq&&PL.rq["l2_"+n]))openQ();
 $p("lOpen").onclick=openQ;
 $p("lectureAudio").addEventListener("ended",openQ,{once:true});
 $p("lectureAudio").addEventListener("play",()=>seenMark("pt",n),{once:true});const cvA=$p("convAudio");if(cvA)cvA.addEventListener("play",()=>seenMark("pc",n),{once:true}); // js/seen.js
 if(Cv)plQuiz(n,"c",Cv.qs,null);
 $p("retellScript").onclick=()=>{const s=$p("lectureScript");s.open=true;s.scrollIntoView({block:"start",behavior:"smooth"})};
 // Revision
 const revDone=()=>{PL["rv2_"+n]=(PL["rv2_"+n]||0)+1;savePL();if(PL["rv2_"+n]>=2||PL["gd2_"+n])plMark(n,"rev")};
 $p("mCheck").onclick=()=>{let ok=0;app.querySelectorAll("#mA .pl-mrow").forEach(r=>{const g=r.querySelector("select").value===r.dataset.a;r.classList.toggle("good",g);r.classList.toggle("bad",!g);if(g)ok++});$p("mScore").textContent=`${ok}/${t.words.length}`;revDone()};
 $p("gCheck").onclick=()=>{let ok=0;app.querySelectorAll("#gB input").forEach(i=>{const g=plNorm(i.value)===plNorm(i.dataset.a);i.classList.toggle("good",g);i.classList.toggle("bad",!g);i.parentElement.querySelector(".pl-ans").textContent=g?"":"→ "+i.dataset.a;if(g)ok++});$p("gScore").textContent=`${ok}/${t.words.length}`;PL["gd2_"+n]=1;savePL();revDone()};
 if(open){const el=app.querySelector(`[data-sec="${open}"]`);if(el&&open!==PLSEC[0][0])el.scrollIntoView({block:"start"})}
}

// Reading or Listening questions, one at a time. kind is "r" (reading), "l" (the talk) or "c" (the conversation).
// passage: the reading paragraphs (for "insert a sentence" questions the squares become buttons).
function plQuiz(n,kind,qs,passage,onCheck){
 const host=$p(kind+"Quiz"),key=kind+"2_"+n,AB="ABCDE",tok=GEN,sec={r:"reading",l:"lecture"}[kind]||""; // kind "c" (the conversation) has no step of its own
 let pos=0;
 const ans=i=>{const v=PL[key+"-"+i],p=Number(v);return v!=null&&v!==""&&Number.isInteger(p)&&p>=0&&p<qs[i].options.length?p:null};
 const checked=()=>!!(PL.rq&&PL.rq[key]);
 function pick(v){if(checked())return;PL[key+"-"+pos]=v;savePL();draw()}
 function draw(){
  if(tok!==GEN)return;
  const q=qs[pos],picked=ans(pos),right=AB.indexOf(q.answer),ck=checked();
  const count=qs.filter((_,i)=>ans(i)!==null).length,score=qs.filter((x,i)=>ans(i)===AB.indexOf(x.answer)).length;
  if(passage){
   const insert=q.options.every(o=>/^(Location|Square) /.test(o));
   $p("rPassage").innerHTML=passage.map(p=>{const sq=[];p=plWrap(p.replace(/<span class="sq">■\s*[A-E]<\/span>|<b>\[■[1-5]\]<\/b>/g,m=>{sq.push(m);return "\u0001"+(sq.length-1)+"\u0001"})).replace(/\u0001(\d+)\u0001/g,(_,i)=>sq[+i]);return `<p>${p.replace(/<span class="sq">■\s*([A-E])<\/span>|<b>\[■([1-5])\]<\/b>/g,(_,l,num)=>{
    if(!insert)return "";const i=l?AB.indexOf(l):Number(num)-1;
    return ` <button class="pl-sq${picked===i?" sel":""}" type="button" data-sq="${i}" aria-label="${l?"Location "+l:"Square "+num}" ${ck?"disabled":""}>${l||num}</button> `})}</p>`}).join("");
   $p("rPassage").querySelectorAll("[data-sq]").forEach(b=>b.onclick=()=>pick(+b.dataset.sq));
  }
  host.innerHTML=`<div class="pl-qh"><b>Question ${pos+1} of ${qs.length}</b><span class="muted" role="status">${ck?`<b>${score}/${qs.length} correct</b>`:`${count}/${qs.length} answered`}</span></div>
   <div class="grid">${qs.map((_,i)=>{const a=ans(i),cls=ck?(a===AB.indexOf(qs[i].answer)?"pl-good":"pl-bad"):(a!==null?"done":"");return `<button class="${cls}${i===pos?" cur":""}" data-q="${i}" aria-label="Question ${i+1}">${i+1}</button>`}).join("")}</div>
   <div class="q">${plWrap(q.stem)}</div>
   ${q.options.map((o,i)=>`<button class="opt${ck?" locked":""}${ck&&i===right?" good":ck&&i===picked?" bad":!ck&&i===picked?" sel":""}" data-o="${i}"><b>${AB[i]}.</b> ${plWrap(o)}</button>`).join("")}
   ${ck?`<div class="pl-why${picked===right?"":" bad"}"><b>${picked===right?"Correct":"Correct answer: "+q.answer}</b>${q.why?`<p>${plWrap(q.why)}</p>`:""}${q.others&&q.others.length?`<details class="ga"><summary>Other choices</summary>${q.others.map(o=>`<p>${plWrap(o)}</p>`).join("")}</details>`:""}</div>`:""}
   <div class="pl-row"><button class="btn alt" data-s="-1" ${pos===0?"disabled":""}>‹ Back</button><button class="btn alt" data-s="1" ${pos===qs.length-1?"disabled":""}>Next ›</button>
   ${ck?`<button class="btn alt pl-end" id="${key}rt">Try again</button>`:`<button class="btn pl-end" id="${key}ck" ${count===qs.length?"":"disabled"}>Check answers</button>`}</div>`;
  host.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{pos=+b.dataset.q;draw()});
  host.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{pos+= +b.dataset.s;draw()});
  host.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{if(!ck)pick(+b.dataset.o)});
  const c=$p(key+"ck");if(c)c.onclick=()=>{PL.rq=PL.rq||{};PL.rq[key]=1;savePL();if(sec)plMark(n,sec);pos=0;draw()};
  const r=$p(key+"rt");if(r)r.onclick=()=>{qs.forEach((_,i)=>delete PL[key+"-"+i]);delete PL.rq[key];if(sec&&PL.dn)delete PL.dn[n+":"+sec];savePL();
   const s=document.querySelector(`[data-sec="${sec}"] .pl-tick`);if(s)s.hidden=true;pos=0;draw()};
  if(onCheck)onCheck(ck);
 }
 draw();
}

// "Fill in the missing letters": one box per letter; typing moves to the next box
function plLetters(n){
 const panel=$p("fillp"),groups=[...panel.querySelectorAll(".pl-lw")],slots=[...panel.querySelectorAll(".pl-slot")],score=$p("fScore");
 const read=g=>[...g.querySelectorAll(".pl-slot")].map(s=>s.value||" ").join("");
 const isRight=g=>read(g).toLowerCase()===g.dataset.miss.toLowerCase();
 // The green correct word shown after a wrong word by "Show answers"
 const fix=g=>{const f=g.nextElementSibling;return f&&f.classList.contains("pl-fix")?f:null};
 const store=s=>{const g=s.closest(".pl-lw");PL[g.dataset.fillKey]=read(g).trimEnd();savePL();g.classList.remove("good","bad");const f=fix(g);if(f)f.remove();if(!panel.querySelector(".pl-fix"))$p("fShow").textContent="Show answers";score.textContent=""};
 slots.forEach((s,i)=>{
  s.addEventListener("focus",()=>s.select());
  s.addEventListener("input",()=>{s.value=s.value.replace(/[^a-z]/gi,"").slice(0,1);store(s);if(s.value&&slots[i+1])slots[i+1].focus()});
  s.addEventListener("keydown",e=>{const p=slots[i-1],x=slots[i+1];
   if(e.key==="Backspace"&&!s.value&&p){e.preventDefault();p.value="";store(p);p.focus()}
   else if(e.key==="ArrowLeft"&&p){e.preventDefault();p.focus()}
   else if(e.key==="ArrowRight"&&x){e.preventDefault();x.focus()}});
 });
 const check=()=>{let ok=0;groups.forEach(g=>{const r=isRight(g);g.classList.toggle("good",r);g.classList.toggle("bad",!r);if(r)ok++});score.textContent=`${ok}/${groups.length}`;plMark(n,"letters")};
 $p("fCheck").onclick=check;
 // "Show answers" keeps the student's own letters (red when wrong) and puts the correct word next to each wrong one. Press again to hide.
 const sb=$p("fShow");
 sb.onclick=()=>{
  if(panel.querySelector(".pl-fix")){panel.querySelectorAll(".pl-fix").forEach(f=>f.remove());sb.textContent="Show answers";return}
  check();groups.forEach(g=>{if(!isRight(g))g.insertAdjacentHTML("afterend",`<span class="pl-fix" title="Correct word">${esc(g.dataset.word)}</span>`)});
  if(panel.querySelector(".pl-fix"))sb.textContent="Hide answers"};
}

// Called by syncNow() (js/account.js) when the cloud brought plan progress from another device.
// If an 8-week plan screen is open, it is drawn again so it shows that progress. The open steps and
// the scroll position are kept. It waits if the student is typing, a timer is running or the talk is playing.
function plRefresh(){
 let w="";try{w=sessionStorage.getItem("toefl_where")||""}catch(e){}
 if(w!=="planMenu"||guard||!R[idx])return;
 const a=document.activeElement;if(a&&app.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
 if([...app.querySelectorAll(".pl-t")].some(t=>t.textContent&&t.textContent!=="Time!"))return;
 if(["lectureAudio","convAudio"].some(id=>{const au=$p(id);return au&&!au.paused}))return;
 const open=[...app.querySelectorAll(".pl-sec[open]")].map(d=>d.dataset.sec),y=scrollY;
 GEN++;closePop();const g=GEN;
 Promise.resolve(R[idx]()).then(()=>{if(GEN!==g)return;app.querySelectorAll(".pl-sec").forEach(d=>d.open=open.includes(d.dataset.sec));scrollTo(0,y)});
}

// Count-down timer next to a button (stops when the student leaves the screen)
function plTimer(b){
 const out=b.parentElement.querySelector(".pl-t"),tok=GEN;let left=+b.dataset.timer;
 clearInterval(b._t);b.disabled=true;setTimeout(()=>b.disabled=false,1500);
 const tick=()=>{if(tok!==GEN||!document.body.contains(out)){clearInterval(b._t);return}
  out.textContent=left>0?fmt(left):"Time!";out.classList.toggle("warn",left<=10);
  if(left<=0){clearInterval(b._t);return}left--};
 tick();b._t=setInterval(tick,1000);
}

// ===== Final vocabulary test (48 questions: definitions, words in context, word partners) =====
async function planFinal(){rs("planMenu");
 const tok=GEN;
 const d=await plGet();if(!d||tok!==GEN)return;
 scrollTo(0,0);
 const F=d.final,AB="ABCD";
 let h=`<p class="eyebrow">AFTER WEEK 8</p><h1>Final vocabulary test</h1><p class="gi">${F.length} questions on the words from all 16 topics. Part A: choose the word that matches the definition. Part B: TOEFL-style vocabulary questions. Part C: choose the word that completes the sentence.</p>`;
 const PART={def:"Part A · Definitions",ctx:"Part B · Vocabulary in context",col:"Part C · Words in sentences"};
 F.forEach((q,i)=>{if(i===0||F[i-1].kind!==q.kind)h+=`<h2 class="gh">${PART[q.kind]||""}</h2>`;
  h+=`<div class="card" data-i="${i}"><div class="q" style="margin-top:0">${i+1}. ${q.kind==="ctx"?esc(q.q)+`<br><i style="font-weight:400">“${esc(q.quote)}”</i>`:esc(q.q)+` <span class="muted" style="font-weight:400">(${esc(q.topic)})</span>`}</div>
  ${q.o.map((o,j)=>`<button class="opt${String(PL["fn2-"+i])===String(j)?" sel":""}" data-j="${j}"><b>${AB[j]}.</b> ${esc(o)}</button>`).join("")}</div>`});
 h+=`<div class="card" id="finScore" hidden></div><div class="pl-row"><button class="btn" id="finCheck">Check my answers</button><button class="btn alt" id="finReset">Start again</button></div><div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 app.innerHTML=h;
 let checked=false;
 app.querySelectorAll("[data-i]").forEach(box=>box.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{if(checked)return;PL["fn2-"+box.dataset.i]=+b.dataset.j;savePL();box.querySelectorAll(".opt").forEach(o=>o.classList.toggle("sel",o===b))}));
 $p("finCheck").onclick=()=>{checked=true;let ok=0;
  F.forEach((q,i)=>{const box=app.querySelector(`[data-i="${i}"]`),sel=PL["fn2-"+i];
   box.querySelectorAll(".opt").forEach((o,j)=>{o.classList.remove("sel");o.classList.toggle("good",j===q.a);o.classList.toggle("bad",sel===j&&j!==q.a)});if(sel===q.a)ok++});
  const pct=Math.round(ok/F.length*100),s=$p("finScore");s.hidden=false;
  s.innerHTML=`<p class="big">${pct}%</p><p style="margin:8px 0 0">${ok} of ${F.length} correct. ${pct>=85?"Excellent!":pct>=65?"Good. Revise the words in red.":"Revise the topics and try again."}</p>`;s.scrollIntoView({block:"center",behavior:"smooth"})};
 const rb=$p("finReset");rb.onclick=()=>{if(!rb.dataset.armed){rb.dataset.armed=1;rb.textContent="Tap again to clear";return}F.forEach((q,i)=>delete PL["fn2-"+i]);savePL();swap(planFinal)};
 $p("bk").onclick=goBack;
}

// ===== Self-check questions =====
async function planCheck(){rs("planMenu");
 const tok=GEN;
 const d=await plGet();if(!d||tok!==GEN)return;
 scrollTo(0,0);
 const T=d.topics,cb=(k,label)=>`<label class="pl-cb"><input type="checkbox" data-c="${k}" ${PL["ck2-"+k]?"checked":""}><span>${label}</span></label>`;
 const habits=["Did I review this week’s words on at least 3 different days?","Did I test myself (hide the definitions) instead of just rereading?","Can I use 5 words from this week in my own sentences?","Did I summarize every text without looking at it?","Did I retell the lecture aloud, not just read the script?","Did I write at least one timed response this week?"];
 let h=`<p class="eyebrow">AT THE END OF EACH WEEK AND BEFORE THE TEST</p><h1>Self-check questions</h1><p class="gi">Answer each question aloud in 1–2 sentences, using the topic words. Tick the ones you can answer confidently. The ones without a tick are your revision list.</p>
 <h2 class="gh">Study habits</h2><div class="card">${habits.map((q,i)=>cb("h"+i,esc(q))).join("")}</div>`;
 for(let w=1;w<=8;w++){h+=`<h2 class="gh">Week ${w}</h2>`;
  T.filter(t=>t.week===w).forEach(t=>{h+=`<div class="card"><p class="eyebrow" style="margin-top:0">${esc(t.name.toUpperCase())}</p>`;
   t.check.forEach(([q,a],i)=>{h+=cb(`${t.n}-${i}`,esc(q))+`<details class="ga pl-cba"><summary>Answer</summary><p>${plW(a)}</p></details>`});
   h+=cb(`${t.n}-w`,`Can I explain all ${t.words.length} words: ${t.words.map(x=>"<b>"+esc(x.w)+"</b>").join(", ")}?`)+`</div>`});
 }
 h+=`<div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 app.innerHTML=h;
 app.querySelectorAll("[data-c]").forEach(c=>c.onchange=()=>{PL["ck2-"+c.dataset.c]=c.checked;savePL()});
 $p("bk").onclick=goBack;
}
