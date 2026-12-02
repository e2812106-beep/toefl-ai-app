// Vocabulary tab menu and the Dictionary.
function vocab(){rs("vocab");
 closePop();
 app.innerHTML=`<h1>Vocabulary</h1>${mcard('id="dc"',"search","Dictionary","Look up any English word")}${mcard('id="mv"',"bookmark","My vocabulary",`Your saved words (${V.length})`)}${mcard('id="av"',"grad","Academic list","Word families common in academic texts")}${mcard('id="tv"',"cards","Train vocabulary","AI exercises from your saved words")}`;
 document.getElementById("mv").onclick=()=>go(myVocab);document.getElementById("dc").onclick=()=>go(dict);document.getElementById("av").onclick=()=>go(acad);document.getElementById("tv").onclick=()=>V.length<3?go(vocabMenu):go(()=>confirmScreen("Train vocabulary",()=>swap(vocabMenu)));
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
