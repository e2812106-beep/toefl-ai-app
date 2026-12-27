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
function plMark(n,k){PL.dn=PL.dn||{};PL.dn[n+":"+k]=1;savePL();skMark("x");const s=document.querySelector(`[data-sec="${k}"] .pl-tick`);if(s)s.hidden=false;plPaint()}
const plProg=n=>PLSEC.filter(([k])=>plDone(n,k)).length;
const plWords=t=>(String(t).trim().match(/\S+/g)||[]).length;
const plNorm=t=>String(t||"").toLowerCase().replace(/[’']/g,"'").replace(/[^a-z' -]/g,"").replace(/\s+/g," ").trim();
const $p=id=>document.getElementById(id);
// Makes every word in a piece of HTML tappable (like wrap() in words.js), so students can translate it
// and save it to My vocabulary. Tags like <mark> and entities like &amp; are left alone.
const plWrap=h=>String(h).split(/(<[^>]*>)/).map(x=>x[0]==="<"?x:x.replace(/&[#a-z0-9]+;|[A-Za-z]+(?:['’][A-Za-z]+)*/gi,m=>m[0]==="&"?m:`<span class="w" tabindex="0">${m}</span>`)).join("");
const plW=t=>plWrap(esc(t));

// ----- progress and results of a topic -----
// Has the student done anything in step k? (used for "Started" and to find where they stopped)
const PLKEY={reading:["r2_"],summary:["s2_"],letters:["f2_"],lecture:["l2_","c2_","n2_","lo2_"],speak:["w2_","sq2_"],rev:["m2_","g2_"]};
const plHas=(n,k)=>plDone(n,k)||(PLKEY[k]||[]).some(p=>Object.keys(PL).some(x=>(x===p+n||x.startsWith(p+n+"-"))&&String(PL[x]).trim()!==""));
const plStarted=n=>!!PL["at2_"+n]||PLSEC.some(([k])=>plHas(n,k));
// The step to continue with: where the student last worked (at2_), or the next step after it that isn't done. null = all 7 are done.
function plAt(n){
 const K=PLSEC.map(x=>x[0]);let i=K.indexOf(PL["at2_"+n]);
 if(i<0)i=K.reduce((a,k,j)=>plHas(n,k)?j:a,0);
 return K.slice(i).find(k=>!plDone(n,k))||K.find(k=>!plDone(n,k))||null;
}
const plNo=k=>PLSEC.findIndex(x=>x[0]===k)+1,plName=k=>PLSEC[plNo(k)-1][1];
function plSetAt(n,k){if(PL["at2_"+n]===k)return;PL["at2_"+n]=k;savePL()}
// Did the student use this key word (or a form of it, or a word from its family) in the text? prGap is in js/practice.js
const plUsed=(text,w)=>[w.w,...String(w.fam||"").split(",").map(x=>x.replace(/\(.*?\)/g,"").trim()).filter(x=>/^[A-Za-z]/.test(x))].some(x=>!!prGap(text,x));
// The results of a topic, worked out from the saved answers: one row per step {k, r, t (right / total, only when checked), s (text)},
// plus the total and the words the student missed in Revision.
function plRes(t){
 const n=t.n,rq=PL.rq||{},one=(kind,qs)=>{const key=kind+"2_"+n,v=i=>PL[key+"-"+i];
  return {ck:!!rq[key],t:qs.length,a:qs.filter((_,i)=>v(i)!=null&&v(i)!=="").length,r:qs.filter((q,i)=>v(i)!=null&&v(i)!==""&&Number(v(i))==="ABCDE".indexOf(q.answer)).length}};
 const rows=[],add=(k,o)=>rows.push({k,...o}),quiz=(k,L)=>{const c=L.filter(x=>x.ck),a=L.reduce((m,x)=>m+x.a,0),all=L.reduce((m,x)=>m+x.t,0);
  add(k,c.length?{r:c.reduce((m,x)=>m+x.r,0),t:c.reduce((m,x)=>m+x.t,0),s:c.length<L.length?(L[0].ck?"conversation not checked yet":"talk not checked yet"):""}:{s:a?`${a} of ${all} answered, not checked yet`:""})};
 add("words",{s:plDone(n,"words")?`${t.words.length} words studied`:""});
 quiz("reading",[one("r",t.reading.qs)]);
 const sum=String(PL["s2_"+n]||"");add("summary",{s:sum.trim()?`${plWords(sum)} words written, ${t.words.filter(w=>plUsed(sum,w)).length} key words used${PL["sa2_"+n]?`, main ideas ${PL["sa2_"+n]}`:""}`:""});
 const L=t.fill.parts.filter(p=>typeof p!="string");
 add("letters",plDone(n,"letters")?{r:L.filter((p,i)=>String(PL[`f2_${n}-${i}`]||"").toLowerCase()===p.miss.toLowerCase()).length,t:L.length,s:""}:{s:""});
 quiz("lecture",[one("l",t.lecture.qs),...(t.conv?[one("c",t.conv.qs)]:[])]);
 const wr=String(PL["w2_"+n]||""),sc=(k,l)=>PL[k+n]!=null?l+" "+PL[k+n]+" / 5":"";add("speak",{s:[sc("sq2_","Speaking"),sc("wq2_","Writing")||(wr.trim()?`${plWords(wr)} words written`:"")].filter(Boolean).join(", ")});
 // Revision: A (matching) and B (gaps) are counted only after Check. md2_ is new (2026-12-27); before it, only the number of checks was saved.
 const W=t.words,gB=!!PL["gd2_"+n],mA=!!PL["md2_"+n]||(PL["rv2_"+n]||0)>(gB?1:0)&&W.every((_,i)=>PL[`m2_${n}-${i}`]);
 const okA=i=>PL[`m2_${n}-${i}`]===W[i].w,okB=i=>plNorm(PL[`g2_${n}-${i}`])===plNorm(W[i].a);
 add("rev",mA||gB?{r:W.reduce((m,_,i)=>m+(mA&&okA(i)?1:0)+(gB&&okB(i)?1:0),0),t:W.length*(mA+gB),s:mA&&gB?"":mA?"part B not checked yet":"part A not checked yet"}:{s:""});
 const c=rows.filter(x=>x.t);
 return {rows,r:c.reduce((m,x)=>m+x.r,0),t:c.reduce((m,x)=>m+x.t,0),miss:W.filter((_,i)=>mA&&!okA(i)||gB&&!okB(i)).map(w=>w.w)};
}
const plRowTxt=(n,x)=>x.t?`<b>${x.r}/${x.t}</b>${x.s?` <span class="muted">(${esc(x.s)})</span>`:""}`:x.s?`${plDone(n,x.k)?"✓ ":""}${esc(x.s)}`:plDone(n,x.k)?"✓ Done":`<span class="muted">${plHas(n,x.k)?"Started":"Not done yet"}</span>`;
const plPct=(r,t)=>t?Math.round(100*r/t):0;
// Redraws the progress card, the status of each step and the result card of the open topic. planTopic sets it; on other screens it does nothing.
let plDraw=null;const plPaint=()=>{if(plDraw)plDraw()};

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
  T.filter(t=>t.week===w).forEach(t=>{const p=plProg(t.n);h+=mcard(`data-t="${t.n}"`,String(t.n),t.name,`${t.reading.title} · ${p===7?"done ✓":p+" of 7 steps"+(plStarted(t.n)?", next: "+plName(plAt(t.n)):"")}`)});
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
 // Which step to open: the one asked for, or the one where the student stopped. The page itself opens at the top, where the
 // progress card says how far they are (before 2026-12-27 it jumped straight into the step, which confused students).
 const asked=open;if(!open)open=plAt(n);
 const sec=(k,i,tag,body)=>`<details class="gd pl-sec" data-sec="${k}"${k===open?" open":""}><summary><span>${i}. ${PLSEC[i-1][1]} <span class="pl-tick" ${plDone(n,k)?"":"hidden"}>✓</span><small class="pl-st"></small></span>${tag?`<span class="pl-tag">${esc(tag)}</span>`:""}</summary><div class="gb">${body}<div class="pl-row pl-nx"><button class="btn" data-next="${i}">${i<PLSEC.length?`Next: ${i+1}. ${PLSEC[i][1]} ›`:"See my result ›"}</button></div></div></details>`;

 // 1. Key words
 let h=`<p class="eyebrow">WEEK ${t.week} · TOPIC ${n} OF ${T.length}</p><h1>${esc(t.name)}</h1><div class="card" id="plhd"></div>`;
 const GL={a:"Academic",t:"TOEFL",s:"Topic"},dash=x=>x&&x!=="—";
 h+=sec("words",1,`${t.words.length} words`,`<p class="muted">Tap any word to translate it and save it to My vocabulary. Learn these words before reading. Each word has a label: <b>Academic</b> (from the Academic Word List), <b>TOEFL</b> (words that TOEFL texts and questions use a lot) or <b>Topic</b> (words for this subject). Then press <b>Hide definitions</b> and test yourself: say the meaning, then tap a card to check.</p>
  ${t.review&&t.review.length?`<p class="muted pl-rev">Review: <b>${t.review.map(esc).join(", ")}</b> (from earlier topics) come back in this topic's reading or talk.</p>`:""}
  <div class="pl-row"><button class="btn alt" id="hideDef">Hide definitions</button><button class="btn" data-done="words">I know these words ✓</button></div>
  <div class="pl-words" id="wgrid">${t.words.map(w=>`<div class="pl-wc">${w.g&&GL[w.g]?`<span class="pl-wg pl-wg-${w.g}">${GL[w.g]}</span>`:""}<b class="pl-w" data-ctx="${esc(w.ex)}">${plW(w.w)}</b> <i class="muted">${esc(w.pos)}</i>${w.ru?`<div class="pl-ru">${esc(w.ru)}</div>`:""}<div class="pl-d">${plW(w.d)}</div>${dash(w.col)?`<div class="pl-col"><b>Word partner:</b> ${plW(w.col)}</div>`:""}${dash(w.fam)?`<div class="pl-col"><b>Word family:</b> ${plW(w.fam)}</div>`:""}<div class="pl-ex">${plW(w.ex)}</div></div>`).join("")}</div>`);
 // 2. Reading (texts may contain simple formatting like <mark> and <em>, so they are not escaped)
 h+=sec("reading",2,"",`<h3>${plW(R.title)}</h3><p class="muted">Tap any word to translate it. In the answers, this works after you check them.</p><div class="passage pl-passage" id="rPassage"></div><div id="rQuiz" class="pl-quiz"></div>`);
 // 3. Summary
 h+=sec("summary",3,"3–4 sentences",`<p class="muted">Without looking at the passage, write a summary of <b>${esc(R.title)}</b> in 3–4 sentences (50–80 words). Use at least <b>three</b> key words. The key words are the ${t.words.length} words from step 1. They turn green when you use them:</p>
  <div class="pl-bank" id="sumKw">${t.words.map((w,i)=>`<span data-kw="${i}">${esc(w.w)}</span>`).join("")}</div>
  <textarea class="pl-ta" id="sumTa" data-k="s2_${n}" aria-label="Your summary">${esc(PL["s2_"+n]||"")}</textarea>
  <div class="pl-row"><span class="muted pl-wc-n" id="sumWc"></span><button class="btn" id="sumAi">Check with AI</button><button class="btn alt" id="sumShow">Show model summary</button></div>
  <div id="sumFb" role="status"></div>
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
  <p class="muted">Speak for 45 seconds. Try to use 2–3 key words. ${lsRecOK()?"The app writes down what you say, and the AI":"Then type what you said, and the AI"} gives you a score, tips and useful phrases.</p>
  <div id="spkBox"></div>
  <h3>Writing: academic discussion (10 minutes)</h3><div class="gx">${plW(t.write)}</div>
  <textarea class="pl-ta" data-k="w2_${n}" id="wrTa" aria-label="Your written response" style="min-height:160px">${esc(PL["w2_"+n]||"")}</textarea>
  <div class="pl-row"><span class="muted" id="wrWc"></span><button class="btn alt" data-timer="600">Start 10 minutes</button><b class="timer pl-t"></b></div>
  <div class="pl-row"><button class="btn" id="wrAi">Check with AI</button></div><div id="wrFb" role="status"></div>
  <div class="pl-row"><button class="btn alt" data-done="speak">Done ✓</button></div>`);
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
 h+=`<div class="card" id="plres"></div><div class="row"><button class="btn alt" id="bk">All weeks</button>${n<T.length?`<button class="btn" id="nx">Next topic ›</button>`:`<button class="btn" id="nx">Final test ›</button>`}</div>`;
 app.innerHTML=h;

 // --- make everything work ---
 // The progress card at the top, the line under each step's name, and the result card at the end
 const goSec=k=>{app.querySelectorAll(".pl-sec").forEach(d=>d.open=d.dataset.sec===k);["lectureAudio","convAudio"].forEach(id=>{const a=$p(id);if(a)a.pause()});
  const el=app.querySelector(`[data-sec="${k}"]`);el.scrollIntoView({block:"start"});el.querySelector("summary").focus({preventScroll:true})};
 const goRes=()=>{const e=$p("plres");e.scrollIntoView({block:"start"});e.focus({preventScroll:true})};
 plDraw=()=>{
  const hd=$p("plhd"),rs2=$p("plres");if(tok!==GEN||!hd||!rs2)return;
  const p=plProg(n),at=plAt(n),X=plRes(t),old=plStarted(n);
  hd.innerHTML=`<p class="eyebrow" style="margin-top:0">PRACTICE · NOT AN EXAM</p><p style="margin:4px 0 12px">Seven steps with a result for each one. You don't get a TOEFL score here. Your answers are saved as you go, so you can stop and come back at any time.</p>
   <div class="pb" style="height:8px"><i style="width:${plPct(p,PLSEC.length)}%"></i></div><p class="muted" style="margin:6px 0 0">${p} of ${PLSEC.length} steps done</p>
   ${at&&old?`<p style="margin:12px 0 8px">You stopped at <b>step ${plNo(at)}: ${plName(at)}</b>.</p><button class="btn" id="plgo">Continue</button>`:at?"":`<div class="pl-row" style="margin-bottom:0"><button class="btn" id="plgr">See my result</button></div>`}`;
  const g=$p("plgo");if(g)g.onclick=()=>goSec(at);const gr=$p("plgr");if(gr)gr.onclick=goRes;
  X.rows.forEach(x=>{const e=app.querySelector(`[data-sec="${x.k}"] .pl-st`);if(e)e.textContent=x.t?`${x.r}/${x.t} correct`:plDone(n,x.k)?"Done":plHas(n,x.k)?"Started":""});
  rs2.innerHTML=`<p class="eyebrow" style="margin-top:0">TOPIC ${n} · YOUR RESULT${p<PLSEC.length?" SO FAR":""}</p>
   ${X.t?`<p class="big" style="margin:4px 0">${X.r} of ${X.t} correct</p><p class="muted" style="margin:0 0 10px">${plPct(X.r,X.t)}% of the questions you checked</p>`:X.rows.some(x=>x.s)?"":`<p style="margin:4px 0">Your scores appear here when you check your answers.</p>`}
   ${X.rows.map(x=>`<button class="pl-rr" type="button" data-to="${x.k}"><span>${plNo(x.k)}. ${plName(x.k)}</span><span>${plRowTxt(n,x)}</span></button>`).join("")}
   ${X.miss.length?`<p style="margin:12px 0 6px"><b>Words to repeat</b></p><div class="pl-bank" style="margin:0">${X.miss.map(w=>`<span>${esc(w)}</span>`).join("")}</div>`:""}
   <p class="muted" style="font-size:14px;margin:12px 0 0">Tap a step to open it. These are practice results: they are saved in Profile → My progress and don't change your TOEFL estimate.</p>`;
  rs2.querySelectorAll("[data-to]").forEach(b=>b.onclick=()=>goSec(b.dataset.to));
 };
 $p("plres").tabIndex=-1;
 // Remember where the student is working (a tap, typing or playing a recording inside a step), for "You stopped at…"
 app.querySelectorAll(".pl-sec").forEach(d=>["click","input","play"].forEach(ev=>d.querySelector(".gb").addEventListener(ev,e=>{if(!e.target.closest("[data-next]"))plSetAt(n,d.dataset.sec)},true)));
 app.querySelectorAll("[data-next]").forEach(b=>b.onclick=()=>{const i=+b.dataset.next,k=PLSEC[i-1][0];
  // Words, Summary and Speak & write have no "Check answers": moving on counts as done (for the last two, only if something was written)
  if(!plDone(n,k)&&(k==="words"||k==="summary"&&plWords(ta.value)>=20||k==="speak"&&plWords(wr.value)>=20))plMark(n,k);
  if(i<PLSEC.length){plSetAt(n,PLSEC[i][0]);goSec(PLSEC[i][0])}else goRes();plPaint()});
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
 const ta=$p("sumTa"),sw=()=>{const u=t.words.map(w=>plUsed(ta.value,w));$p("sumWc").textContent=`${plWords(ta.value)} words · ${u.filter(Boolean).length} key words used`;app.querySelectorAll("[data-kw]").forEach((e,i)=>e.classList.toggle("on",u[i]))};ta.addEventListener("input",sw);sw();
 $p("sumShow").onclick=()=>{const m=$p("sumModel");m.hidden=!m.hidden;$p("sumShow").textContent=m.hidden?"Show model summary":"Hide model summary";if(ta.value.trim())plMark(n,"summary")};
 const wr=$p("wrTa"),ww=()=>$p("wrWc").textContent=plWords(wr.value)+" words";wr.addEventListener("input",ww);ww();
 // AI checks (only when the student presses the button): the summary, the writing task and the speaking answer
 plAiText($p("sumAi"),$p("sumFb"),ta,"s",n,text=>({task:"summary",question:R.paras.join("\n").replace(/<span class="sq">.*?<\/span>|<b>\[■[1-5]\]<\/b>|<[^>]*>/g,"").replace(/&amp;/g,"&").slice(0,6000),model:t.summary.slice(0,2000),answer:text}),
  f=>{PL["sa2_"+n]=f.ideas.filter(x=>x.ok).length+"/"+f.ideas.length;plMark(n,"summary")});
 plAiText($p("wrAi"),$p("wrFb"),wr,"w",n,text=>({task:"discussion",solo:true,question:t.write,answer:text}),
  f=>{PL["wq2_"+n]=f.score;if(PL["sq2_"+n]!=null)plMark(n,"speak")});
 plSpeak(n,t.speak);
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
 const revDone=()=>{PL["rv2_"+n]=(PL["rv2_"+n]||0)+1;savePL();if(PL["rv2_"+n]>=2||PL["gd2_"+n])plMark(n,"rev");plPaint()};
 $p("mCheck").onclick=()=>{let ok=0;app.querySelectorAll("#mA .pl-mrow").forEach(r=>{const g=r.querySelector("select").value===r.dataset.a;r.classList.toggle("good",g);r.classList.toggle("bad",!g);if(g)ok++});$p("mScore").textContent=`${ok}/${t.words.length}`;PL["md2_"+n]=1;revDone()};
 $p("gCheck").onclick=()=>{let ok=0;app.querySelectorAll("#gB input").forEach(i=>{const g=plNorm(i.value)===plNorm(i.dataset.a);i.classList.toggle("good",g);i.classList.toggle("bad",!g);i.parentElement.querySelector(".pl-ans").textContent=g?"":"→ "+i.dataset.a;if(g)ok++});$p("gScore").textContent=`${ok}/${t.words.length}`;PL["gd2_"+n]=1;savePL();revDone()};
 plPaint();
 if(asked){const el=app.querySelector(`[data-sec="${open}"]`);if(el&&open!==PLSEC[0][0])el.scrollIntoView({block:"start"})}
}

// ----- AI feedback (summary, writing, speaking) -----
// The scores are in PL and sync to the cloud: sa2_ (main ideas, like "2/3"), wq2_ and sq2_ (0–5). The feedback texts are longer, so they
// stay on this device (toefl_planfb: {"s1": {a: the checked text, f: the AI's reply}, "w1": …, "k1": …}) and don't fill the cloud space.
const plFbAll=()=>lsObj("toefl_planfb");
function plFbSave(k,a,f){const o=plFbAll();o[k]={a,f};lsSet("toefl_planfb",JSON.stringify(o))}
const plAiErr=e=>`<div class="pr-fb amb"><span>${e&&e.message=="limit"?"Today's AI allowance is used up. Your answer is saved, so you can check it tomorrow.":"The AI check isn't available right now. Your answer is saved. Try again in a moment."}</span></div>`;
const plSame=(a,b)=>String(a||"").replace(/\s+/g," ").trim()===String(b||"").replace(/\s+/g," ").trim();
function plFbHTML(kind,a,f,now){
 const T=x=>esc(String(x).replace(/\\n/g,"\n")),fixed=f.corrected&&!plSame(f.corrected,a);
 return `<div class="pl-box"><p class="eyebrow" style="margin-top:0">AI FEEDBACK</p>
 ${now!=null&&!plSame(now,a)?`<p class="muted" style="font-size:14px;margin:0 0 8px">This is about your earlier version. Check again to see feedback on the new text.</p>`:""}
 ${f.score!=null?`<span class="big">${esc(String(f.score))} / 5</span><p class="muted" style="font-size:14px;margin:4px 0 10px">${kind=="k"?"A practice estimate from your words only. Pronunciation is not scored.":"A practice estimate. It doesn't change your TOEFL estimate."}</p>`:""}
 ${Array.isArray(f.ideas)&&f.ideas.length?`<b>Main ideas</b><ul class="em-chk">${f.ideas.map(x=>`<li class="${x.ok?"ok":"warn"}">${x.ok?"✓":"✗"} ${plW(x.t)}</li>`).join("")}</ul>`:""}
 <p style="margin:0">${esc(f.feedback)}</p>
 ${Array.isArray(f.phrases)&&f.phrases.length?`<p style="margin:12px 0 4px"><b>Useful phrases for this answer</b></p><ul style="margin:0;padding-left:20px">${f.phrases.map(x=>`<li>${plW(x)}</li>`).join("")}</ul>`:""}
 ${fixed?`<details class="ga" style="margin:12px 0 0"><summary>Show your text with mistakes fixed</summary><p class="em-text" style="margin:6px 0 0">${plWrap(T(f.corrected))}</p></details>`:f.corrected?`<p class="ok" style="margin:10px 0 0">✓ No language mistakes to fix.</p>`:""}
 ${f.better?`<details class="ga" style="margin:12px 0 0"><summary>A stronger version of your answer</summary><p style="margin:6px 0 0">${plW(f.better)}</p></details>`:""}</div>`;
}
// The Check with AI button under a text box. kind: "s" (summary) or "w" (writing); ask(text) = the request; done(reply) saves the score.
function plAiText(btn,out,box,kind,n,ask,done){
 const tok=GEN,old=plFbAll()[kind+n];
 if(old&&old.f&&old.f.feedback){out.innerHTML=plFbHTML(kind,old.a,old.f,box.value);btn.textContent="Check again with AI"}
 btn.onclick=async()=>{
  const text=box.value.trim();
  if(plWords(text)<10||text.length<20){out.innerHTML=`<div class="pr-fb amb"><span>Write a bit more first (at least 10 words), then press Check with AI.</span></div>`;box.focus();return}
  btn.disabled=true;out.innerHTML=`<p class="muted pl-busy">The AI is reading your text… This can take up to a minute.</p>`;
  try{
   const f=await callAI({...ask(text.slice(0,4000)),lang:GRLANG});
   if(!f||!f.feedback||kind=="s"&&!Array.isArray(f.ideas))throw new Error("empty");
   if(!ACC)return; // signed out while waiting
   plFbSave(kind+n,text,f);skMark("x");done(f);savePL();
   if(tok!==GEN)return;
   out.innerHTML=plFbHTML(kind,text,f,box.value);btn.textContent="Check again with AI";plPaint();
  }catch(e){if(tok!==GEN)return;out.innerHTML=plAiErr(e)}
  btn.disabled=false;
 };
}
// The speaking answer: speech-to-text (lsListen in js/ai-listen-speak.js) or typing, then the AI's score, tips and phrases (Worker task speakcheck).
function plSpeak(n,question){
 const tok=GEN,host=$p("spkBox"),rec=lsRecOK();let mic=null,timer=null;
 const stop=()=>{if(mic){mic.stop();mic=null}clearInterval(timer);timer=null};
 const draw=(state,text,f,note)=>{
  if(tok!==GEN)return;
  if(state=="rec")host.innerHTML=`<div class="pl-box pl-busy"><div class="pl-qh"><span class="muted">Speak now</span><b class="timer" id="spkT">${fmt(AS_SECS)}</b></div><p id="spkLive" style="margin:8px 0 12px;min-height:3em"></p><button class="btn" id="spkEnd">Done</button></div>`;
  else if(state=="type")host.innerHTML=`${note?`<p class="warn" style="margin:0 0 8px">${note}</p>`:""}<label class="pl-lbl" for="spkTa">${rec&&text?"Check the text and fix it if the app misheard you":"Say your answer aloud, then type what you said"}</label><textarea class="pl-ta" id="spkTa" maxlength="2000" spellcheck="false"></textarea>
   <div class="pl-row"><button class="btn" id="spkAi">Get AI feedback</button>${rec?`<button class="btn alt" id="spkRec">Speak again</button>`:`<button class="btn alt" id="spkTm" data-timer="45">Start 45 seconds</button><b class="timer pl-t"></b>`}</div><div id="spkMsg" role="status"></div>`;
  else if(state=="wait")host.innerHTML=`<p style="margin:0 0 8px">${esc(text)}</p><p class="muted pl-busy" role="status">The AI is reading your answer… This can take up to a minute.</p>`;
  else if(state=="fb")host.innerHTML=`<p class="pl-lbl">What you said</p><p style="margin:0">${plW(text)}</p>${plFbHTML("k",text,f)}<div class="pl-row"><button class="btn alt" id="${rec?"spkRec":"spkTy"}">Answer again</button></div>`;
  else host.innerHTML=`<div class="pl-row"><button class="btn" id="spkRec">Start speaking</button><button class="btn alt" id="spkTy">Type my answer</button></div>`;
  const on=(id,fn)=>{const e=$p(id);if(e)e.onclick=fn};
  if(state=="type"){$p("spkTa").value=text||"";const b=$p("spkTm");if(b)b.onclick=()=>plTimer(b)}
  on("spkTy",()=>draw("type",""));on("spkRec",start);on("spkEnd",finish);
  on("spkAi",async()=>{
   const a=$p("spkTa").value.replace(/\s+/g," ").trim();
   if(plWords(a)<5){$p("spkMsg").innerHTML=`<div class="pr-fb amb"><span>Say or write a bit more first (at least 5 words).</span></div>`;$p("spkTa").focus();return}
   draw("wait",a);
   try{
    const r=await callAI({task:"speakcheck",phrases:true,question:question.slice(0,500),answer:a.slice(0,2000),lang:GRLANG});
    if(!r||!r.feedback)throw new Error("empty");
    if(!ACC)return;
    plFbSave("k"+n,a,r);PL["sq2_"+n]=r.score;skMark("x");savePL();if(PL["wq2_"+n]!=null)plMark(n,"speak");
    if(tok!==GEN)return;
    draw("fb",a,r);plPaint();
   }catch(e){if(tok!==GEN)return;draw("type",a);$p("spkMsg").innerHTML=plAiErr(e)}
  });
 };
 let txt="";
 const finish=()=>{stop();setTimeout(()=>{const e=$p("spkLive");if(tok!==GEN||!e)return;const v=(txt||e.textContent).trim();draw("type",v,null,v?"":"The app didn't hear anything. Try again, or type what you said.")},400)};
 function start(){
  lsStop();["lectureAudio","convAudio"].forEach(id=>{const a=$p(id);if(a)a.pause()});
  let left=AS_SECS;txt="";draw("rec");
  mic=lsListen((f,inter)=>{txt=f;const e=$p("spkLive");if(e)e.textContent=(f+" "+inter).trim()},()=>{stop();draw("type","",null,"The microphone isn't available. Allow it in your browser's settings, or type what you said.")});
  timer=setInterval(()=>{if(tok!==GEN){stop();return}left--;const e=$p("spkT");if(e){e.textContent=fmt(Math.max(0,left));e.classList.toggle("warn",left<=10)}if(left<=0)finish()},1000);
 }
 const old=plFbAll()["k"+n];
 if(old&&old.f&&old.f.feedback)draw("fb",old.a,old.f);else draw(rec?"":"type","");
}

// Reading or Listening questions, one at a time. kind is "r" (reading), "l" (the talk) or "c" (the conversation).
// passage: the reading paragraphs (for "insert a sentence" questions the squares become buttons).
function plQuiz(n,kind,qs,passage,onCheck){
 const host=$p(kind+"Quiz"),key=kind+"2_"+n,AB="ABCDE",tok=GEN,sec={r:"reading",l:"lecture"}[kind]||""; // kind "c" (the conversation) has no step of its own
 let pos=0;
 const ans=i=>{const v=PL[key+"-"+i],p=Number(v);return v!=null&&v!==""&&Number.isInteger(p)&&p>=0&&p<qs[i].options.length?p:null};
 const checked=()=>!!(PL.rq&&PL.rq[key]);
 if(!checked()&&ans(0)!==null)pos=Math.max(0,qs.findIndex((_,i)=>ans(i)===null)); // come back to the first question without an answer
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
  const c=$p(key+"ck");if(c)c.onclick=()=>{PL.rq=PL.rq||{};PL.rq[key]=1;savePL();if(sec)plMark(n,sec);pos=0;draw();plPaint()};
  const r=$p(key+"rt");if(r)r.onclick=()=>{qs.forEach((_,i)=>delete PL[key+"-"+i]);delete PL.rq[key];if(sec&&PL.dn)delete PL.dn[n+":"+sec];savePL();
   const s=document.querySelector(`[data-sec="${sec}"] .pl-tick`);if(s)s.hidden=true;pos=0;draw();plPaint()};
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
 if(app.querySelector(".pl-busy"))return; // the AI is checking an answer, or the student is speaking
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

// My progress (js/home.js): a card for each plan topic the student has started. Tapping it opens the topic.
async function plProgress(host){
 const tok=GEN,N=[...Array(16).keys()].map(i=>i+1).filter(plStarted);if(!N.length)return;
 let d;try{d=await loadPlan()}catch(e){return}
 if(tok!==GEN)return;
 host.innerHTML=`<h2 style="font:700 18px var(--hf);margin:22px 0 10px">8-week plan (practice)</h2>`+N.map(n=>{const t=d.topics[n-1];if(!t)return "";const X=plRes(t),p=plProg(n);
  return `<button class="card pl-pc" type="button" data-pt="${n}"><b>Topic ${n}: ${esc(t.name)}</b> <span class="muted">${p===PLSEC.length?"done ✓":`${p} of ${PLSEC.length} steps`}</span>
   ${X.t?`<span class="big" style="display:block;font-size:28px;margin:6px 0">${X.r}/${X.t} <span class="muted" style="font:600 16px Inter,system-ui,sans-serif">(${plPct(X.r,X.t)}%)</span></span>`:""}
   <span class="pb" style="display:block;height:6px;margin:6px 0"><i style="width:${plPct(p,PLSEC.length)}%"></i></span>
   <span>${X.rows.filter(x=>x.t).map(x=>`${plName(x.k)}: ${x.r}/${x.t}`).join(" · ")||"No checked answers yet"}</span></button>`}).join("");
 host.querySelectorAll("[data-pt]").forEach(b=>b.onclick=()=>{const n=+b.dataset.pt;go(()=>planTopic(n))});
}
