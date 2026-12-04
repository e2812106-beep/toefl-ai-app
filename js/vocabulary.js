// Vocabulary tab menu and the Dictionary.
// Words hub (new design): Dictionary search, stats, review session, Academic word list, recently saved words.
function vocab(){rs("vocab");
 closePop();
 const tok=GEN,rec=[...V].reverse().slice(0,3),chips=[...V].reverse().slice(0,3).map(x=>`<span>${esc(x.word)}</span>`).join("")+(V.length>3?`<span>+${V.length-3}</span>`:"");
 app.innerHTML=`<div class="pg">
 <div class="ph"><div><p class="eyebrow">Vocabulary</p><h1>Words</h1></div></div>
 <form class="srch" id="wsf" role="search">${ico("search")}<input id="wsq" type="search" placeholder="Look up any English word" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Look up any English word"></form>
 <div class="sg"><button class="sc3" id="mv"><b>${V.length}</b><span>Saved</span></button><div class="sc3"><b>–</b><span>Learned</span></div><div class="sc3 hi"><b>–</b><span>Due today</span></div></div>
 <p class="muted" style="margin:-8px 0 0;font-size:13px">${soonBadge()} Learned and Due today will come with spaced review.</p>
 <div class="hero"><div class="ht"><p class="hs">Review session</p><h2>${V.length?`Practise your ${V.length} saved ${V.length==1?"word":"words"}`:"Save words to practise them"}</h2></div><p class="hx">Fill the gap, translate and match, built from the words you saved.</p>${chips?`<div class="hchips">${chips}</div>`:""}<button class="hbtn" id="tv">Start review</button></div>
 <div><div class="sh2"><h2>Academic word list</h2><button class="lnk" id="av">See all</button></div><div class="lc" id="awl">${[1,2,3].map(n=>`<button class="lr" data-n="${n}"><span class="ic n">${n}</span><span class="tx"><span class="tr2"><span class="tt" style="font-size:16px">Sublist ${n}</span><span class="rt" id="aw${n}">– / 60</span></span><span class="pb"><i id="ab${n}" style="width:0"></i></span></span></button>`).join("")}</div></div>
 <div><div class="sh2"><h2>Recently saved</h2>${V.length?'<button class="lnk" id="mv2">See all</button>':""}</div><div class="lc">${rec.length?rec.map((x,i)=>`<div class="lr"><span class="tx"><span class="tt" style="font-size:16px">${esc(x.word)}</span><span class="st">${esc(x.translation)}</span></span><button class="ibtn" data-say="${i}" aria-label="Play ${esc(x.word)}">${ico("sound")}</button></div>`).join(""):'<div class="lr"><span class="st">No saved words yet. Tap any word in a reading text, or look one up above, then save it.</span></div>'}</div></div>
 </div>`;
 document.getElementById("wsf").onsubmit=e=>{e.preventDefault();const q=document.getElementById("wsq").value.trim();go(dict);const i=document.getElementById("sq");if(i&&q){i.value=q;document.getElementById("sf").requestSubmit()}};
 document.getElementById("mv").onclick=()=>go(myVocab);const m2=document.getElementById("mv2");if(m2)m2.onclick=()=>go(myVocab);
 document.getElementById("av").onclick=()=>go(acad);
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
   document.getElementById("ad").onclick=ev=>{V.push({word:r.base,pos:r.pos,translation:tr.slice(0,60),example:r.example,example_ru:r.example_ru});saveV();skMark("w");ev.target.textContent="Added \u2713";ev.target.disabled=true};
  }catch(err){res.innerHTML=`<div class="card warn">${err&&err.message=="na"?"The AI isn't connected yet.":"Couldn't get a translation. Try again."}</div>`}
 };
}
