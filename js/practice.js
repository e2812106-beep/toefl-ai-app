// Today's practice (design-vocabulary/DESIGN.md): adaptive word practice, checked by the app, no AI.
// Each saved word has a level = its review box in toefl_srs (0–5, see js/vocabulary.js). The level decides the task:
//   0 → see the English word, choose the Russian      (step 1, "Recognise")
//   1 → see the Russian, choose the English word      (step 2, "Recall")
//   2 → hear the word, choose the Russian             (step 3, "Listen")
//   3 → type the word into its example sentence      (step 4, "Type")
//   4, 5 → write your own sentence with the word; the AI checks it (step 5, "Use it", Worker task "sentence").
//          If the AI can't answer (no connection, daily limit), or the student taps "Type the word instead", the word is typed.
// Right: up one level (wait 1, 2, 4, 8 or 16 days). Wrong: down one level, due tomorrow. Level 5 = Learned.
// The first part of this file is the rules (small functions with no screen code, checked by
// design-vocabulary/checks/practice.check.js). The screens are below them.

// ===== RULES =====
// Which task a stored level gets: 1, 2, 3 or 4
const prStep=box=>box<=0?1:box==1?2:box==2?3:box==3?4:5;
// The new level and how many days until the word comes back. early = "Practise early": a right answer changes nothing (null).
function prNext(box,right,early){
 if(right){if(early)return null;const b=Math.min(box+1,5);return {box:b,days:SRI[b-1]}}
 return {box:Math.max(box-1,0),days:1};
}
// The -s, -ed and -ing forms of a one-word entry ("analyze" → analyzes, analyzed, analyzing...). Also used by wrapHi in js/words.js.
function wForms(word){
 const f=String(word||"").toLowerCase().trim(),S2=new Set();if(!f)return S2;S2.add(f);
 if(/[^a-z]/.test(f))return S2; // phrases and hyphenated words: only the exact text
 const e=f.replace(/e$/,""),y=f.replace(/y$/,"i"),dd=/[^aeiou][aeiou][bdgmnprt]$/.test(f)?f+f.slice(-1):f;
 [f+"s",f+"es",f+"d",f+"ed",f+"ing",e+"ing",e+"ed",y+"es",y+"ed",dd+"ed",dd+"ing"].forEach(x=>S2.add(x));
 return S2;
}
// Text for comparing typed answers: lower case, no extra spaces, one kind of apostrophe
const prNorm=s=>String(s||"").replace(/[’‘`]/g,"'").replace(/\s+/g," ").trim().toLowerCase();
// Finds the word in its example sentence: {before, answer, after}, or null. A one-word entry can match any of its forms
// (the first one in the sentence); a phrase or a hyphenated word only matches exactly.
function prGap(example,word){
 const s=String(example||""),w=String(word||"").trim();if(!s||!w)return null;
 if(/[^A-Za-z]/.test(w)){
  const re=new RegExp("(^|[^A-Za-z'’-])("+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/['’]/g,"['’]").replace(/ +/g,"\\s+")+")(?![A-Za-z'’-])","i"),m=re.exec(s);
  if(!m)return null;const i=m.index+m[1].length;return {before:s.slice(0,i),answer:m[2],after:s.slice(i+m[2].length)};
 }
 const F=wForms(w);
 for(const m of s.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*/g))if(F.has(m[0].toLowerCase()))return {before:s.slice(0,m.index),answer:m[0],after:s.slice(m.index+m[0].length)};
 return null;
}
// "right", "form" (the saved word or another form of it, but the sentence needs a different one) or "wrong"
function prCheck(typed,answer,word){
 const t=prNorm(typed);if(!t)return "wrong";
 if(t==prNorm(answer))return "right";
 return t==prNorm(word)||wForms(prNorm(word)).has(t)?"form":"wrong";
}
// Up to 4 answer options for a choice task: the right one and up to 3 wrong ones, shuffled. null if there is no wrong option.
// side = "translation" (options are Russian) or "word" (options are English). pool entries are {word, pos, translation}.
// A pool entry is never used if it is the same word, or shares a meaning with the right answer or with an option already
// chosen (meanings are the comma-separated parts of a translation; capitals and ё/е don't matter).
const prMeans=t=>String(t||"").toLowerCase().replace(/ё/g,"е").split(/[,;]/).map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean);
function prOptions(correct,pool,side,rnd){
 rnd=rnd||Math.random;
 const key=e=>side=="word"?String(e.word||""):String(e.translation||""),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const cw=String(correct.word||"").toLowerCase(),cp=String(correct.pos||"").toLowerCase(),used=new Set(prMeans(correct.translation)),words=new Set([cw]);
 const cand=shuf((pool||[]).filter(e=>e&&key(e).trim()));
 cand.sort((a,b)=>(cp?(String(b.pos||"").toLowerCase()==cp)-(String(a.pos||"").toLowerCase()==cp):0));
 const out=[];
 for(const e of cand){if(out.length>=3)break;
  const w=String(e.word||"").toLowerCase(),ms=prMeans(e.translation);
  if(words.has(w)||!ms.length||ms.some(m=>used.has(m))||out.some(k=>prNorm(k)==prNorm(key(e))))continue;
  out.push(key(e));words.add(w);ms.forEach(m=>used.add(m));
 }
 return out.length?shuf([key(correct),...out]):null;
}
// "Add my words": one word per line, "word - перевод". The separator is a tab, or a dash (- – —) with a space on both
// sides, so "well-known - известный" keeps its own hyphen. status: "ready", "saved" (already saved or twice in the
// paste) or "fix" (no translation, or the word or translation is not allowed). Only the first 50 lines are used.
const PRMAX=50;
function prParse(text,isSaved){
 const seen=new Set();
 return String(text||"").split(/\r?\n/).filter(l=>l.trim()).slice(0,PRMAX).map(l=>{
  const m=/\t| [-–—] /.exec(l),word=(m?l.slice(0,m.index):l).replace(/\s+/g," ").trim(),translation=m?l.slice(m.index+m[0].length).replace(/\s+/g," ").trim():"",k=word.toLowerCase();
  let status=!/^[A-Za-z][A-Za-z'’ -]{0,39}$/.test(word)||!translation||translation.length>60?"fix":seen.has(k)||isSaved(word)?"saved":"ready";
  if(status!="fix")seen.add(k);
  return {word,translation,status};
 });
}

// ===== SCREENS =====
// How many letters differ between two words (to say "Check the spelling" only for near misses)
function prDist(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));p=c}return p[b.length]}
const PRL=["Recognise","Recall","Listen","Type","Use it"];
// "Use it": the sentence must have the word (or a form of it) and at least 4 words before it is sent to the AI.
const prSentOk=(text,word)=>!!prGap(text,word)&&String(text||"").trim().split(/\s+/).length>=4;
const prDays=n=>n==1?"tomorrow":"in "+n+" days";
// Words for wrong options: the student's other saved words, then the Academic list (if it has loaded; vocab() loads it).
const prPool=()=>[...V,...(AW||[]).map(w=>({word:w.word,pos:w.pos,translation:w.ru}))];
const prCanSay=()=>typeof speechSynthesis!="undefined"&&typeof SpeechSynthesisUtterance!="undefined";
// The practice session. early = nothing is due, so this is extra practice: mistakes still drop a level, right answers don't raise it.
// Every answer is saved at once (srSet), so closing the session keeps what was done. The bottom tabs are hidden
// while #prx is on screen (shell() in js/main.js).
function wReview(early){
 loadAcad().catch(()=>{});
 const base=(early?[...V].sort((a,b)=>(srOf(a.word)[1]||"").localeCompare(srOf(b.word)[1]||"")).slice(0,10):srDue().slice(0,SRMAX)).map(x=>({x,again:false}));
 if(!base.length){goBack();return}
 const q=[...base],missed=[],tok=GEN;let i=0,first=0;
 const end=()=>{
  skMark("v");
  const up=base.length-missed.length;
  app.innerHTML=`<div class="pg pr" id="prx"><div class="ph"><div><p class="eyebrow">${early?"Practise early":"Today's practice"}</p><h1>Done for today</h1></div></div>
  <div class="wc pr-sc"><b>${first} / ${base.length}</b><span class="muted">right the first time</span></div>
  ${missed.length?`<div><h2 class="pr-h2">Come back to these</h2><div class="lc">${missed.map(x=>`<div class="in-row" style="cursor:default"><span class="in-tx"><b>${esc(x.word)}</b><span>${esc(x.translation||"")}</span></span><span class="pr-tm">Tomorrow</span></div>`).join("")}</div></div>`:""}
  <p class="muted" style="margin:0">${early?"This was extra practice, so the words you knew didn't move up. Mistakes still count.":missed.length?(up?`The other ${up} word${up==1?"":"s"} moved up a level.`:""):"Every word moved up a level. Well done!"}</p>
  <div class="pr-act"><button class="btn" id="prb">Back to Words</button></div></div>`;
  const t1=Date.now();document.getElementById("prb").onclick=()=>{if(Date.now()-t1>350)goBack()};
 };
 const draw=()=>{
  if(tok!==GEN)return;
  if(i>=q.length){end();return}
  const it=q[i],x=it.x,box=srOf(x.word)[0],step=prStep(box),t0=Date.now(),ok=()=>tok===GEN&&Date.now()-t0>350; // ok(): ignores a quick second tap that lands on the next card
  // Choice tasks need at least one wrong option; otherwise the word is typed.
  const side=step==2?"word":"translation",opts=step<4?prOptions(x,prPool(),side):null,typing=!opts,key=side=="word"?x.word:x.translation;
  const gap=typing?prGap(x.example,x.word):null,answer=gap?gap.answer:x.word;
  let done=false,formTried=false,showWord=step!=3||!prCanSay();
  const head=`<div class="ph"><div><p class="eyebrow">${early?"Practise early":"Today's practice"}</p><h1>Word ${i+1} of ${q.length}</h1></div><button class="ibtn" id="prc" aria-label="Stop practice">${ico("x")}</button></div>
  <div class="pb"><i style="width:${100*i/q.length}%"></i></div>
  <div class="pr-lv"><span class="pr-seg" aria-hidden="true">${PRL.map((_,k)=>`<i${k<step?' class="on"':""}></i>`).join("")}</span><span>Word level: <b>${PRL[step-1]}</b></span></div>${it.again?'<p class="muted pr-again">One more try. This one doesn\'t change the word\'s level.</p>':""}`;
  // What happens after an answer: saved at once (first try only), missed words come back once at the end.
  const record=right=>{
   done=true;let msg;
   if(!it.again){
    const r=prNext(box,right,early);if(r)srSet(x.word,[r.box,srAdd(r.days)]);
    if(right){first++;msg=early?"Practice only, so the word stays at its level.":r.box>=5?`Learned! You'll see it again ${prDays(r.days)}.`:`This word moves up a level. You'll see it again ${prDays(r.days)}.`}
    else{missed.push(x);q.push({x,again:true});msg=box>0?"The word goes down a level and comes back at the end.":"The word comes back at the end, and again tomorrow."}
   }else msg=right?"Good. You'll see it again at its next review.":"No change this time. You'll see it again tomorrow.";
   return msg;
  };
  const next=()=>{if(!ok()||!done)return;i++;draw()};
  const fb=(right,title,msg)=>`<div class="pr-fb${right?"":" bad"}" role="status"><b>${right?"✓ ":""}${esc(title)}</b><span>${esc(msg)}</span></div>`;
  // "Use it" (step 5): write a sentence, checked by the AI. The second try of a missed word, and "Type the word instead", are typed.
  if(step==5&&!it.again&&!it.type){prUse({x,head,record,next,ok,typeIt:()=>{it.type=true;draw()}});return}
  const reveal=()=>`<div class="pr-rv"><p class="pr-ru">${esc(x.translation||"")}</p>${x.example?`<p style="margin:0">${wrapHi(x.example,[x.word])}</p>${x.example_ru?`<p class="muted" style="margin:0;font-size:15px">${esc(x.example_ru)}</p>`:""}`:""}</div>`;
  if(!typing){
   // Listening card: play the word now. draw() always runs inside a tap (Start or Next word), which iPhone needs to allow speech.
   if(!showWord)sayWord(x.word);
   const prompt=step==2?`<div class="pr-big">${esc(x.translation||"")}</div><span class="muted">${esc(x.pos||"")}</span><p class="muted pr-ask">Choose the English word.</p>`
    :!showWord?`<div class="pr-ls"><button class="pr-play" id="prp" aria-label="Play the word again">${ico("sound")}</button><p class="muted" style="margin:0">Listen, then choose the meaning.</p><button class="lnk" id="prw">Can't listen now? Show the word</button></div>`
    :`<div class="pr-wt" data-nt><div><div class="pr-big">${esc(x.word)}</div><span class="muted">${esc(x.pos||"")}</span></div><button class="ibtn" id="prs" aria-label="Play ${esc(x.word)}">${ico("sound")}</button></div><p class="muted pr-ask">Choose the meaning.</p>`;
   const paint=(sel)=>{
    const right=done&&sel===key;
    app.innerHTML=`<div class="pg pr" id="prx">${head}<div class="wc pr-card">${done?`<div class="pr-wt"><div><div class="pr-big">${esc(x.word)}</div><span class="muted">${esc(x.pos||"")}</span></div><button class="ibtn" id="prs" aria-label="Play ${esc(x.word)}">${ico("sound")}</button></div>`+reveal():prompt}</div>
    ${done&&right?"":`<div class="pr-opts">${opts.map((o,k)=>`<button class="pr-opt${done?(o===key?" good":o===sel?" bad":" off"):""}" data-k="${k}"${done?' aria-disabled="true"':""}><span>${esc(o)}</span>${done&&o===key?'<em>✓ Correct</em>':done&&o===sel?'<em>✗ Your answer</em>':""}</button>`).join("")}</div>`}
    ${done?fb(right,right?"Correct":sel==null?"The answer: "+key:"Not quite",paint.msg):""}
    <div class="pr-act">${done?`<button class="btn" id="prn">Next word</button>`:`<button class="lnk" id="prd">I don't know</button>`}</div></div>`;
    document.getElementById("prc").onclick=goBack;
    const s=document.getElementById("prs");if(s)s.onclick=()=>sayWord(x.word);
    const p=document.getElementById("prp");if(p)p.onclick=()=>sayWord(x.word);
    const w=document.getElementById("prw");if(w)w.onclick=()=>{showWord=true;paint()};
    app.querySelectorAll(".pr-opt").forEach(b=>b.onclick=()=>{if(done||!ok())return;const o=opts[+b.dataset.k];paint.msg=record(o===key);paint(o)});
    const d=document.getElementById("prd");if(d)d.onclick=()=>{if(done||!ok())return;paint.msg=record(false);paint(null)};
    const n=document.getElementById("prn");if(n){n.onclick=next;n.focus({preventScroll:true})}
   };
   paint();return;
  }
  // Typing: the example sentence with a gap (or the Russian, when there is no example with the word in it)
  const paintT=(state,typed,msg)=>{
   const right=state=="right",gapHTML=done?`<span class="pr-gap ${right?"ok":"no"}">${esc(answer)}</span>`:'<span class="pr-gap"></span>';
   app.innerHTML=`<div class="pg pr" id="prx">${head}<div class="wc pr-card">${gap?`<p class="pr-sent">${esc(gap.before)}${gapHTML}${esc(gap.after)}</p><p class="muted" style="margin:0">Hint: ${esc(x.translation||"")}</p>`
    :`<div class="pr-big">${esc(x.translation||"")}</div><span class="muted">${esc(x.pos||"")}</span><p class="muted pr-ask">Type the English word.</p>${done?`<p class="pr-sent" style="margin:8px 0 0"><span class="pr-gap ${right?"ok":"no"}">${esc(answer)}</span></p>`:""}`}
    ${done&&gap&&x.example_ru?`<p class="muted" style="margin:6px 0 0;font-size:15px">${esc(x.example_ru)}</p>`:""}</div>
    <form id="prf" class="pr-tf"><label for="pri" class="muted">Your answer</label><input id="pri" class="pr-in${state=="form"?" amb":done?right?" ok":" no":""}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="60" placeholder="Type the word"${done?" readonly":""}></form>
    ${state=="form"?`<div class="pr-fb amb" role="status"><b>Right word, different form</b><span>${gap?"This sentence needs another form. Try once more. No penalty.":"Type the word the way it was saved. Try once more. No penalty."}</span></div>`:done?fb(right,right?"Correct":"Not quite: "+answer,msg):""}
    <div class="pr-act">${done?`<button class="btn" id="prn">Next word</button>`:`<button class="btn" id="prk">Check</button>`}</div></div>`;
   const inp=document.getElementById("pri");inp.value=typed||"";
   document.getElementById("prc").onclick=goBack;
   const check=()=>{
    if(done||!ok())return;const v=inp.value;if(!prNorm(v)){inp.focus();return}
    const r=prCheck(v,answer,x.word);
    if(r=="form"&&!formTried){formTried=true;paintT("form",v);return}
    const right=r=="right",m=record(right);paintT(right?"right":"wrong",v,right||prDist(prNorm(v),prNorm(answer))>2?m:"Check the spelling. "+m);
   };
   document.getElementById("prf").onsubmit=e=>{e.preventDefault();done?next():check()};
   const k=document.getElementById("prk");if(k)k.onclick=check;
   const n=document.getElementById("prn");if(n){n.onclick=next;n.focus({preventScroll:true})}else inp.focus({preventScroll:true});
  };
  paintT("");
 };
 draw();
}

// Today's practice, top level ("Use it", design-vocabulary/DESIGN.md "Later releases" 2, built 2026-12-12):
// the student writes their own sentence with the word and the AI (Worker task "sentence") says if the word is used well.
// Right: up a level (Learned at level 5). Wrong: down one level, like every other task. Before anything is sent, the app
// checks that the sentence has the word (or a form of it) and at least 4 words; that check costs nothing.
// o = {x, head, record, next, ok, typeIt} from wReview.
function prUse(o){
 const x=o.x,tok=GEN;let busy=false,text="";
 const shell=(body,act)=>{app.innerHTML=`<div class="pg pr" id="prx">${o.head}<div class="wc pr-card"><div class="pr-wt"><div><div class="pr-big">${esc(x.word)}</div><span class="muted">${esc(x.pos||"")}</span></div><button class="ibtn" id="prs" aria-label="Play ${esc(x.word)}">${ico("sound")}</button></div><p class="pr-ru" style="margin:4px 0 0">${esc(x.translation||"")}</p></div>${body}<div class="pr-act">${act}</div></div>`;
  document.getElementById("prc").onclick=goBack;document.getElementById("prs").onclick=()=>sayWord(x.word)};
 const ask=(note)=>{
  shell(`<form id="prf" class="pr-tf"><label for="pri" class="muted">Write your own sentence with this word</label><textarea id="pri" class="pr-in pr-ta" maxlength="300" rows="3" autocapitalize="sentences" spellcheck="false" placeholder="For example, about your day, your studies or your town"></textarea></form>
   ${note?`<div class="pr-fb amb" role="status"><span>${note}</span></div>`:""}
   <button class="lnk" id="prt" style="align-self:center">Can't write now? Type the word instead</button>`,`<button class="btn" id="prk">Check with AI</button>`);
  const inp=document.getElementById("pri");inp.value=text;inp.focus({preventScroll:true});
  document.getElementById("prt").onclick=()=>{if(!busy)o.typeIt()};
  const go2=()=>{if(busy||!o.ok())return;text=inp.value.replace(/\s+/g," ").trim();
   if(!prSentOk(text,x.word)){ask(`Write a full sentence (4 words or more) with <b>${esc(x.word)}</b> or a form of it. No penalty.`);return}
   check()};
  document.getElementById("prk").onclick=go2;
  document.getElementById("prf").onsubmit=e=>{e.preventDefault();go2()};
  inp.onkeydown=e=>{if(e.key=="Enter"&&!e.shiftKey){e.preventDefault();go2()}};
 };
 const check=async()=>{
  busy=true;
  shell(`<div class="wc"><p style="margin:0">${esc(text)}</p></div><p class="muted" role="status" style="margin:0">The AI is checking your sentence…</p>`,`<button class="btn" disabled>Checking…</button>`);
  let r;
  try{r=await callAI({task:"sentence",word:x.word,meaning:String(x.translation||"").slice(0,80),sentence:text,lang:typeof grRu=="function"&&grRu()?"ru":"en"});if(!r||!r.feedback)throw new Error("empty")}
  catch(e){
   if(tok!==GEN)return;busy=false;
   const why=e&&e.message=="limit"?"Today's AI allowance is used up.":e&&(e.message=="timeout"||e.message=="network")?"The AI didn't answer. Check your connection.":"The AI check isn't available right now.";
   shell(`<div class="wc"><p style="margin:0">${esc(text)}</p></div><div class="pr-fb amb" role="status"><b>${why}</b><span>Your word's level doesn't change. Try again, or type the word instead.</span></div>`,`<button class="lnk" id="prt">Type the word instead</button>${e&&e.message=="limit"?"":`<button class="btn" id="prr">Try again</button>`}`);
   document.getElementById("prt").onclick=o.typeIt;const rr=document.getElementById("prr");if(rr)rr.onclick=()=>check();
   return;
  }
  if(tok!==GEN)return;
  const msg=o.record(!!r.ok),fix=r.corrected&&prNorm(r.corrected).replace(/[.!?]$/,"")!=prNorm(text).replace(/[.!?]$/,"")?r.corrected:"";
  shell(`<div class="wc"><p style="margin:0">${esc(text)}</p></div>
   <div class="pr-fb${r.ok?"":" bad"}" role="status"><b>${r.ok?"✓ Good sentence":"Not quite"}</b><span>${esc(r.feedback)}</span>${fix?`<span><b style="color:var(--ink)">Better:</b> ${esc(fix)}</span>`:""}<span>${esc(msg)}</span></div>`,
   `<button class="btn" id="prn">Next word</button>`);
  const n=document.getElementById("prn");n.onclick=o.next;n.focus({preventScroll:true});
 };
 ask("");
}
