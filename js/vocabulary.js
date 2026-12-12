// Vocabulary tab menu and the Dictionary.
// Words hub (new design): Dictionary search, stats, Today's practice, Add my own words, More practice (exercise library), Academic word list, recently saved words.
function vocab(){rs("vocab");
 closePop();pgSrc(null); // pgSrc: js/practice-games.js (back to saved words after Academic practice)
 const tok=GEN,rec=[...V].reverse().slice(0,3),due=srDue(),dn=due.length,cw=(dn?due:[...V].reverse()).slice(0,3),chips=cw.map(x=>`<span>${esc(x.word)}</span>`).join("")+((dn||V.length)>3?`<span>+${(dn||V.length)-3}</span>`:"");
 const n=Math.min(dn,SRMAX);
 const ht=!V.length?"Save your first word":dn?`${dn} ${dn==1?"word":"words"} to practise`:"All caught up for today";
 const hx=!V.length?"Tap any word in a text, look one up, or add your own.":dn?`Each word gets a task that matches how well you know it. About ${Math.max(1,Math.round(n/4))} min.${dn>SRMAX?` Up to ${SRMAX} words per session.`:""}`:"You can practise early. Mistakes still count, but words don't move up.";
 app.innerHTML=`<div class="pg">
 <div class="ph"><div><p class="eyebrow">Vocabulary</p><h1>Words</h1></div></div>
 <form class="srch" id="wsf" role="search">${ico("search")}<input id="wsq" type="search" placeholder="Look up any English word" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Look up any English word"></form>
 <div class="sg"><button class="sc3" id="mv"><b>${V.length}</b><span>Saved</span></button><div class="sc3"><b>${srLearned()}</b><span>Learned</span></div><div class="sc3 hi"><b>${dn}</b><span>Due today</span></div></div>
 <div class="hero"><div class="ht"><p class="hs">Today's practice</p><h2>${ht}</h2><p class="hx">${hx}</p></div>${dn&&chips?`<div class="hchips">${chips}</div>`:""}<button class="hbtn" id="sr">${!V.length?"Add my own words":dn?"Start":"Practise early"}</button></div>
 ${V.length?`<button class="btn alt wadd" id="wad">${ico("plus")}Add my own words</button>`:""}
 ${V.length?`<div><div class="sh2"><h2>More practice</h2></div><div class="lc"><button class="in-row" id="wmp"><span class="in-tx"><b>Match pairs</b><span>Tap a word, then its meaning · 3 rounds</span></span>${inIcon("go","in-chev")}</button><button class="in-row" id="wfg"><span class="in-tx"><b>Fill the gap</b><span>Choose the word for each sentence · 2 rounds</span></span>${inIcon("go","in-chev")}</button><button class="in-row" id="whc"><span class="in-tx"><b>Hear and choose</b><span>Hear a word, tap the word you heard · 10 words</span></span>${inIcon("go","in-chev")}</button><button class="in-row" id="wdc"><span class="in-tx"><b>Dictation</b><span>Hear a word, type it · 10 words</span></span>${inIcon("go","in-chev")}</button><button class="in-row" id="wsb"><span class="in-tx"><b>Build a sentence</b><span>Put the words of an example in order · 5 sentences</span></span>${inIcon("go","in-chev")}</button></div></div>`:""}
 <div><div class="sh2"><h2>Academic word list</h2><button class="lnk" id="av">See all</button></div><div class="lc" id="awl">${[1,2,3].map(n=>`<button class="lr" data-n="${n}"><span class="ic n">${n}</span><span class="tx"><span class="tr2"><span class="tt" style="font-size:16px">Sublist ${n}</span><span class="rt" id="aw${n}">– / 60</span></span><span class="pb"><i id="ab${n}" style="width:0"></i></span></span></button>`).join("")}</div></div>
 <div><div class="sh2"><h2>Topic packs</h2></div><div class="lc"><button class="in-row" id="wtp"><span class="in-tx"><b>Words by topic</b><span>Biology, climate, history, campus life and more</span></span>${inIcon("go","in-chev")}</button></div></div>
 <div><div class="sh2"><h2>Recently saved</h2>${V.length?'<button class="lnk" id="mv2">See all</button>':""}</div><div class="lc">${rec.length?rec.map((x,i)=>`<div class="lr"><span class="tx"><span class="tt" style="font-size:16px">${esc(x.word)}</span><span class="st">${esc(x.translation)}${x.src?` \u00B7 ${esc(x.src)}`:""}</span></span><button class="ibtn" data-say="${i}" aria-label="Play ${esc(x.word)}">${ico("sound")}</button></div>`).join(""):'<div class="lr"><span class="st">No saved words yet. Tap any word in a reading text, or look one up above, then save it.</span></div>'}</div></div>
 </div>`;
 document.getElementById("wsf").onsubmit=e=>{e.preventDefault();const q=document.getElementById("wsq").value.trim();go(dict);const i=document.getElementById("sq");if(i&&q){i.value=q;document.getElementById("sf").requestSubmit()}};
 document.getElementById("mv").onclick=()=>go(myVocab);const m2=document.getElementById("mv2");if(m2)m2.onclick=()=>go(myVocab);
 document.getElementById("av").onclick=()=>go(acad);
 document.getElementById("wtp").onclick=()=>go(tpList);
 document.getElementById("sr").onclick=()=>V.length?go(()=>wReview(!dn)):go(addWords); // wReview is in js/practice.js, addWords in js/words.js
 const wad=document.getElementById("wad");if(wad)wad.onclick=()=>go(addWords);
 const wmp=document.getElementById("wmp");if(wmp)wmp.onclick=()=>go(matchPairs);
 const wfg=document.getElementById("wfg");if(wfg)wfg.onclick=()=>go(fillGap);
 const whc=document.getElementById("whc");if(whc)whc.onclick=()=>go(hearChoose);
 const wdc=document.getElementById("wdc");if(wdc)wdc.onclick=()=>go(dictation);
 const wsb=document.getElementById("wsb");if(wsb)wsb.onclick=()=>go(buildSentence); // the exercise library is in js/practice.js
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
// A word with no entry is new: box 0, due today. The box is the word's level in Today's practice (js/practice.js):
// a right answer moves it up one box and waits 1, 2, 4, 8 or 16 days (box 1 to 5); a wrong answer moves it
// down one box, due tomorrow. Box 5 counts as Learned.
const SRI=[1,2,4,8,16],SRMAX=20;
const srAll=()=>lsObj("toefl_srs");
const srKey=w=>String(w||"").toLowerCase();
const srOf=(w,s)=>{const e=(s||srAll())[srKey(w)];return Array.isArray(e)&&typeof e[0]=="number"&&/^\d{4}-\d\d-\d\d$/.test(e[1]||"")?e:[0,""]};
const srAdd=(n)=>{const d=new Date();d.setDate(d.getDate()+n);return skKey(d)};
// Words due today or earlier, oldest first (lower boxes first on the same day)
function srDue(){const s=srAll(),t=skKey(new Date());return V.filter(x=>{const e=srOf(x.word,s);return !e[1]||e[1]<=t}).sort((a,b)=>{const p=srOf(a.word,s),q=srOf(b.word,s);return (p[1]||"").localeCompare(q[1]||"")||p[0]-q[0]})}
const srLearned=()=>{const s=srAll();return V.filter(x=>srOf(x.word,s)[0]>=5).length};
function srSet(w,e){const s=srAll();if(e)s[srKey(w)]=e;else delete s[srKey(w)];lsSet("toefl_srs",JSON.stringify(s));xNote("sr")}
// "Next review: in 3 days" for the My vocabulary list
function srNext(w){const e=srOf(w);if(e[0]>=5&&e[1]>skKey(new Date()))return "Learned ✓";if(!e[1]||e[1]<=skKey(new Date()))return "Review today";const [y,m,d]=e[1].split("-").map(Number),n=Math.round((new Date(y,m-1,d)-new Date(new Date().toDateString()))/864e5);return "Next review "+(n==1?"tomorrow":"in "+n+" days")}
// The practice session itself (wReview) is in js/practice.js.

// ===== TOPIC PACKS (2026-12-12) =====
// Themed word lists for TOEFL topics (topic-packs.json: {"packs":[{id, title, desc, words:[{word, pos, ru, example, example_ru}]}]}).
// The student saves words from a pack to My words (source "Topic pack · <title>"), so Today's practice brings them back,
// or practises a pack with the 5 More practice exercises (pgSrc in js/practice-games.js, like the Academic sublists).
let TPK=null;
async function loadTP(){
 if(TPK)return TPK;
 const r=await fetch("topic-packs.json?v=1");
 if(!r.ok)throw new Error("http "+r.status);
 const j=await r.json();
 if(!j||!Array.isArray(j.packs))throw new Error("bad data");
 return TPK=j.packs;
}
const tpSaved=p=>p.words.filter(w=>hasV(w.word)).length;
async function tpLoad(head,again){
 const tok=GEN;app.innerHTML=`<div class="pg">${head}<p class="muted">Loading…</p></div>`;
 try{await loadTP();return tok===GEN}catch(e){
  if(tok!==GEN)return false;
  app.innerHTML=`<div class="pg">${head}<div class="wc warn"><p>Couldn't load the topic packs. Check your connection and try again.</p><button class="btn" id="tpe" style="margin-top:10px">Try again</button></div></div>`;
  document.getElementById("tpe").onclick=()=>swap(again);return false;
 }
}
async function tpList(){rs("tpList");
 const head=backHead("Words","Topic packs","Words that often come up in TOEFL texts and lectures, grouped by topic. Save the ones you want to learn.");
 if(!await tpLoad(head,tpList))return;
 app.innerHTML=`<div class="pg">${head}<div class="lc">${TPK.map((p,k)=>{const c=tpSaved(p);return listRow({n:k+1,title:p.title,sub:p.desc,status:c>=p.words.length?"done":"new",chip:"All saved",attrs:`data-p="${esc(p.id)}"`,right:c&&c<p.words.length?`<span class="in-st amb">${c} / ${p.words.length}</span>`:null})}).join("")}</div></div>`;
 app.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>go(()=>tpPage(b.dataset.p)));
}
async function tpPage(id){
 const head0=backHead("Topic packs","Topic pack");
 if(!await tpLoad(head0,()=>tpPage(id)))return;
 const p=TPK.find(x=>x.id==id);if(!p){swap(tpList);return}
 const src="Topic pack \u00B7 "+p.title;
 const save=w=>{if(hasV(w.word))return false;V.push({word:w.word,pos:w.pos,translation:w.ru.slice(0,60),example:w.example||"",example_ru:w.example_ru||"",src});return true};
 const draw=()=>{
  const c=tpSaved(p),n=p.words.length;
  app.innerHTML=`<div class="pg"><div class="in-head" style="gap:12px">${backHead("Topic packs",p.title,p.desc)}<div class="in-pbar"><span class="pb"><i style="width:${100*c/n}%"></i></span><span>${c} of ${n} in My words</span></div></div>
  <div class="row" style="margin:0;gap:10px"><button class="btn alt" id="tps"${c>=n?" disabled":""}>${c>=n?"All saved":"Save all "+(n-c)}</button><button class="btn" id="tpp">${inIcon("play")}Practise</button></div>
  <div class="lc">${p.words.map((w,k)=>{const S=hasV(w.word);return `<div class="in-wr"><button class="in-wb" data-k="${k}" aria-label="Play ${esc(w.word)}"><span class="in-ww"><b>${esc(w.word)}</b><span>${esc(w.pos)}</span></span><span class="in-wt">${esc(w.ru)}</span><span class="tp-ex">${esc(w.example)}</span></button><button class="in-ck${S?" on":""}" data-s="${k}" aria-pressed="${S}" aria-label="${S?esc(w.word)+" is in My words":"Save "+esc(w.word)+" to My words"}"${S?" disabled":""}><span>${S?`<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>`:inIcon("plus")}</span></button></div>`}).join("")}</div>
  <p class="muted" style="margin:0">Saved words go to My words and come back in Today's practice. Tap a word to hear it.</p></div>`;
  app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>sayWord(p.words[+b.dataset.k].word));
  app.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{if(save(p.words[+b.dataset.s])){saveV();skMark("w")}draw()});
  document.getElementById("tps").onclick=()=>{let k=0;p.words.forEach(w=>{if(save(w))k++});if(k){saveV();skMark("w");srSay(`Saved ${k} words to My words`)}draw()};
  document.getElementById("tpp").onclick=()=>go(()=>tpPractice(id));
 };
 draw();
}
// Practise a pack: the same 5 exercises as Academic word practice (AP_GAMES in js/academic.js). Words not in My words come first.
async function tpPractice(id){
 const head0=backHead("Topic pack","Practise");
 if(!await tpLoad(head0,()=>tpPractice(id)))return;
 const p=TPK.find(x=>x.id==id);if(!p){swap(tpList);return}
 const set=()=>pgSrc({back:p.title,src:"Topic pack \u00B7 "+p.title,tip:"Save the words you want to keep on the pack page, and Today's practice will bring them back.",
  list:p.words.map(w=>({word:w.word,pos:w.pos,translation:w.ru,example:w.example,example_ru:w.example_ru,known:hasV(w.word)}))});
 set();
 app.innerHTML=`<div class="pg">${backHead(p.title,"Practise "+p.title,`${p.words.length} words. Words that aren't in My words yet come first.`)}
 <div class="lc">${AP_GAMES.map((g,k)=>`<button class="in-row" data-g="${k}"><span class="in-tx"><b>${g[0]}</b><span>${g[1]}</span></span>${inIcon("go","in-chev")}</button>`).join("")}</div>
 <p class="muted" style="margin:0">If a word is also in My words, a mistake moves it down a level, like in the Words tab.</p></div>`;
 app.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{set();go(AP_GAMES[+b.dataset.g][2]())});
}
