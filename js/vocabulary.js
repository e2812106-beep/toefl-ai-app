// Vocabulary tab menu and the Dictionary.
// Words hub (new design): Dictionary search, stats, review session, Academic word list, recently saved words.
function vocab(){rs("vocab");
 closePop();
 const tok=GEN,rec=[...V].reverse().slice(0,3),due=srDue(),dn=due.length,cw=(dn?due:[...V].reverse()).slice(0,3),chips=cw.map(x=>`<span>${esc(x.word)}</span>`).join("")+((dn||V.length)>3?`<span>+${(dn||V.length)-3}</span>`:"");
 const ht=!V.length?"Save words to practise them":dn?`${dn} ${dn==1?"word":"words"} to practise`:"All caught up for today";
 const hx=!V.length?"Tap any word in a text, or look one up above, then save it. It will come back here to review.":dn?`Flashcards: see the word, remember the meaning, then check.${dn>SRMAX?` Up to ${SRMAX} words per session.`:""}`:"No words are due now. You can still practise early, or train with AI.";
 app.innerHTML=`<div class="pg">
 <div class="ph"><div><p class="eyebrow">Vocabulary</p><h1>Words</h1></div></div>
 <form class="srch" id="wsf" role="search">${ico("search")}<input id="wsq" type="search" placeholder="Look up any English word" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Look up any English word"></form>
 <div class="sg"><button class="sc3" id="mv"><b>${V.length}</b><span>Saved</span></button><div class="sc3"><b>${srLearned()}</b><span>Learned</span></div><div class="sc3 hi"><b>${dn}</b><span>Due today</span></div></div>
 <div class="hero"><div class="ht"><p class="hs">Review session</p><h2>${ht}</h2></div><p class="hx">${hx}</p>${V.length&&chips?`<div class="hchips">${chips}</div>`:""}${V.length?`<button class="hbtn" id="sr">${dn?"Start review":"Practise early"}</button>`:""}<button class="hbtn alt" id="tv">Train vocabulary with AI</button></div>
 <div><div class="sh2"><h2>Academic word list</h2><button class="lnk" id="av">See all</button></div><div class="lc" id="awl">${[1,2,3].map(n=>`<button class="lr" data-n="${n}"><span class="ic n">${n}</span><span class="tx"><span class="tr2"><span class="tt" style="font-size:16px">Sublist ${n}</span><span class="rt" id="aw${n}">– / 60</span></span><span class="pb"><i id="ab${n}" style="width:0"></i></span></span></button>`).join("")}</div></div>
 <div><div class="sh2"><h2>Recently saved</h2>${V.length?'<button class="lnk" id="mv2">See all</button>':""}</div><div class="lc">${rec.length?rec.map((x,i)=>`<div class="lr"><span class="tx"><span class="tt" style="font-size:16px">${esc(x.word)}</span><span class="st">${esc(x.translation)}${x.src?` \u00B7 ${esc(x.src)}`:""}</span></span><button class="ibtn" data-say="${i}" aria-label="Play ${esc(x.word)}">${ico("sound")}</button></div>`).join(""):'<div class="lr"><span class="st">No saved words yet. Tap any word in a reading text, or look one up above, then save it.</span></div>'}</div></div>
 </div>`;
 document.getElementById("wsf").onsubmit=e=>{e.preventDefault();const q=document.getElementById("wsq").value.trim();go(dict);const i=document.getElementById("sq");if(i&&q){i.value=q;document.getElementById("sf").requestSubmit()}};
 document.getElementById("mv").onclick=()=>go(myVocab);const m2=document.getElementById("mv2");if(m2)m2.onclick=()=>go(myVocab);
 document.getElementById("av").onclick=()=>go(acad);
 const sr=document.getElementById("sr");if(sr)sr.onclick=()=>go(()=>wReview(!dn));
 document.getElementById("tv").onclick=()=>V.length<3?go(vocabMenu):go(()=>confirmScreen("Train vocabulary",()=>swap(vocabMenu)));
 app.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>sayWord(rec[+b.dataset.say].word));
 app.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>go(()=>acadList(+b.dataset.n)));
 loadAcad().then(ws=>{if(tok!==GEN)return;[1,2,3].forEach(n=>{const l=ws.filter(w=>w.sublist==n),c=l.filter(w=>isL(w.id)).length,t=document.getElementById("aw"+n),f=document.getElementById("ab"+n);if(t)t.textContent=c+" / "+l.length;if(f)f.style.width=(l.length?100*c/l.length:0)+"%"})}).catch(()=>{});
}
function dict(){
 app.innerHTML=`<h1>Dictionary</h1><form class="sbar" id="sf"><input id="sq" type="search" placeholder="Type an English word" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="English word"><button type="submit" aria-label="Search"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button></form><div id="res"></div><div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 document.getElementById("bk").onclick=goBack;
 document.getElementById("sf").onsubmit=async e=>{
  e.preventDefault();
  const w=document.getElementById("sq").value.trim(),res=document.getElementById("res");
  if(!/^[A-Za-z][A-Za-z'’ -]{0,39}$/.test(w)){res.innerHTML=`<div class="card warn">Type one English word or a short phrase, using letters only.</div>`;return}
  res.innerHTML=`<div class="card muted">Searching\u2026</div>`;
  try{
   const r=await callAI({task:"define",word:w});
   if(r.notfound){res.innerHTML=`<div class="card">No translation found for <b>${esc(w)}</b>. Check the spelling and try again.</div>`;return}
   const tr=r.translations.join(", "),saved=hasV(r.base);
   res.innerHTML=`<div class="card"><div class="muted">${esc(r.pos)}</div><b style="font-size:20px">${esc(r.base)}</b><div class="big" style="font-size:26px;margin:4px 0">${esc(tr)}</div><p style="margin:8px 0 12px">${wrap(r.example)}<br><span class="muted">${esc(r.example_ru)}</span></p><button class="btn" id="ad" ${saved?"disabled":""}>${saved?"Added \u2713":"Add to vocabulary"}</button></div>`;
   document.getElementById("ad").onclick=ev=>{V.push({word:r.base,pos:r.pos,translation:tr.slice(0,60),example:r.example,example_ru:r.example_ru,src:"Dictionary"});saveV();skMark("w");ev.target.textContent="Added \u2713";ev.target.disabled=true};
  }catch(err){res.innerHTML=`<div class="card warn">${err&&err.message=="na"?"The AI isn't connected yet.":"Couldn't get a translation. Try again."}</div>`}
 };
}
// ===== SPACED REVIEW (free flashcards, no AI) =====
// toefl_srs holds one entry per saved word: {"resilient":[box, "next review day"]}, for example [2,"2026-12-08"].
// It is synced to the cloud as box "sr" (see XB in js/account.js), one piece per word.
// A word with no entry is new: box 0, due today. "Knew it" moves the word up one box and waits
// 1, 2, 4, 8 or 16 days (box 1 to 5). "Didn't know" puts it back to box 0, due tomorrow.
// Box 5 counts as Learned.
const SRI=[1,2,4,8,16],SRMAX=20;
const srAll=()=>lsObj("toefl_srs");
const srKey=w=>String(w||"").toLowerCase();
const srOf=(w,s)=>{const e=(s||srAll())[srKey(w)];return Array.isArray(e)&&typeof e[0]=="number"&&/^\d{4}-\d\d-\d\d$/.test(e[1]||"")?e:[0,""]};
const srAdd=(n)=>{const d=new Date();d.setDate(d.getDate()+n);return skKey(d)};
// Words due today or earlier, oldest first (lower boxes first on the same day)
function srDue(){const s=srAll(),t=skKey(new Date());return V.filter(x=>{const e=srOf(x.word,s);return !e[1]||e[1]<=t}).sort((a,b)=>{const p=srOf(a.word,s),q=srOf(b.word,s);return (p[1]||"").localeCompare(q[1]||"")||p[0]-q[0]})}
const srLearned=()=>{const s=srAll();return V.filter(x=>srOf(x.word,s)[0]>=5).length};
function srSet(w,e){const s=srAll();if(e)s[srKey(w)]=e;else delete s[srKey(w)];try{localStorage.setItem("toefl_srs",JSON.stringify(s))}catch(err){}xNote("sr")}
// "Next review: in 3 days" for the My vocabulary list
function srNext(w){const e=srOf(w);if(e[0]>=5&&e[1]>skKey(new Date()))return "Learned ✓";if(!e[1]||e[1]<=skKey(new Date()))return "Review today";const [y,m,d]=e[1].split("-").map(Number),n=Math.round((new Date(y,m-1,d)-new Date(new Date().toDateString()))/864e5);return "Next review "+(n==1?"tomorrow":"in "+n+" days")}
// The review screen. early = no words are due, so this is extra practice that doesn't change the schedule.
function wReview(early){
 const base=(early?[...V].sort((a,b)=>(srOf(a.word)[1]||"").localeCompare(srOf(b.word)[1]||"")).slice(0,10):srDue().slice(0,SRMAX)).map(x=>({x,again:false}));
 if(!base.length){goBack();return}
 const q=[...base];let i=0,shown=false,knew=0;
 const draw=()=>{
  if(i>=q.length){
   skMark("v");
   app.innerHTML=`<div class="pg"><div class="ph"><div><p class="eyebrow">Review session</p><h1>Review done</h1></div></div><div class="card"><div class="big">${knew} / ${base.length}</div><p class="muted" style="margin:6px 0 0">words you knew the first time</p></div><p class="muted" style="margin:0">${early?"This was extra practice, so your review days didn't change.":"Words you knew come back later. Words you didn't know come back tomorrow."}</p><div class="row"><button class="btn" id="bk">Back to Words</button></div></div>`;
   document.getElementById("bk").onclick=goBack;return}
  const it=q[i],x=it.x,n=Math.min(i+1,q.length);
  app.innerHTML=`<div class="pg"><div class="ph"><div><p class="eyebrow">Review session${early?" · extra practice":""}</p><h1>Word ${n} of ${q.length}</h1></div><button class="ibtn" id="xc" aria-label="Stop the review">${ico("x")}</button></div><div class="pb"><i style="width:${100*i/q.length}%"></i></div>
  <div class="card fc"><div class="fct"><div><b class="fcw">${esc(x.word)}</b><span class="muted">${esc(x.pos||"")}</span></div><button class="ibtn" id="say" aria-label="Play ${esc(x.word)}">${ico("sound")}</button></div>${it.again?'<p class="muted" style="margin:8px 0 0;font-size:13px">One more time</p>':""}
  ${shown?`<div class="fca"><div class="big" style="font-size:24px">${esc(x.translation)}</div>${x.example?`<p style="margin:8px 0 0">${wrap(x.example)}${x.example_ru?`<br><span class="muted">${esc(x.example_ru)}</span>`:""}</p>`:""}</div>`:'<p class="muted" style="margin:14px 0 0">Do you remember what it means? Say it to yourself, then check.</p>'}</div>
  <div class="row fcb">${shown?`<button class="btn alt" id="no">Didn't know</button><button class="btn" id="ok">Knew it</button>`:`<button class="btn" id="sh">Show answer</button>`}</div></div>`;
  document.getElementById("xc").onclick=goBack;document.getElementById("say").onclick=()=>sayWord(x.word);
  const sh=document.getElementById("sh");if(sh){sh.onclick=()=>{shown=true;draw()};return}
  document.getElementById("ok").onclick=()=>{if(!it.again){knew++;if(!early){const b=Math.min(srOf(x.word)[0]+1,5);srSet(x.word,[b,srAdd(SRI[b-1])])}}i++;shown=false;draw()};
  document.getElementById("no").onclick=()=>{if(!it.again){if(!early)srSet(x.word,[0,srAdd(1)]);q.push({x,again:true})}i++;shown=false;draw()};
 };
 draw();
}
