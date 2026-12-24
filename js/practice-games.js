// ===== MORE PRACTICE: the exercise library (js/practice-games.js) =====
// Words tab → More practice: Match pairs, Fill the gap, Hear and choose, Dictation and Build a sentence.
// Split out of js/practice.js on 2026-12-12. Uses the rules in js/practice.js (prNext, prGap, prCheck, prNorm, wForms...).
// The small rule functions here (mpRounds, mpMiss, fgItems, fgRounds, hcOptions, dcCheck, dcDiff, sbTokens, sbItems, sbCheck,
// sbShuffle) are checked by design-vocabulary/checks/practice.check.js too.

// ===== WHERE THE WORDS COME FROM (saved words, an Academic list sublist, or a topic pack) =====
// The five exercises normally use the student's saved words (My words). Academic word practice (Sublist page → Practise,
// acadPractice in js/academic.js) and topic packs (tpPage in js/vocabulary.js) set PGS first, so the same exercises run on
// those words. vocab() (the Words tab) sets it back to null. PGS = {back: "Sublist 1", src: source for saved words,
// tip: line for a results page with no mistakes, list: [{word,pos,translation,example,example_ru,known}]}.
// Rules (decided 2026-12-12): words not known yet come first (known = ticked as learned, or already in My words for a pack);
// a mistake drops the word's level only if it is also in My words; the results page offers to save missed words.
let PGS=null,PGM=[];
// n = a sublist number, or a ready PGS object (topic packs), or null (saved words)
function pgSrc(n){
 if(!n){PGS=null;return}
 if(typeof n=="object"){PGS=n;return}
 PGS={back:"Sublist "+n,src:"Academic list \u00B7 Sublist "+n,tip:"Tick a word's circle on the sublist page when you know it well.",
  list:(AW||[]).filter(w=>w.sublist==n).map(w=>({word:w.word,pos:w.pos,translation:w.ru,example:(w.examples||[])[0]||"",example_ru:"",known:isL(w.id)}))};
}
function pgWords(){
 PGM=[];
 if(!PGS)return mpWords();
 return PGS.list.map(x=>({x,k:x.known?1:0,r:Math.random()})).sort((a,b)=>a.k-b.k||a.r-b.r).map(o=>o.x);
}
// A wrong answer: saved words drop a level (due tomorrow); with a word list, the word is also remembered for "Save missed words".
function pgMiss(w){
 if(PGS&&!PGM.some(x=>x.toLowerCase()==String(w).toLowerCase()))PGM.push(w);
 if(PGS&&!hasV(w))return;
 const r=mpMiss(srOf(w)[0]);srSet(w,[r[0],srAdd(r[1])]);
}
const pgDown=()=>PGS?"Practise it again soon.":"The word goes down a level and comes back in Today's practice tomorrow.";
const pgBack=()=>PGS?"Back to "+PGS.back:"Back to Words";
function pgNote(n,verb,what){
 if(typeof skMark=="function")skMark("x"); // every results page calls this once: a finished word game counts for the streak
 if(!PGS)return n?`Words you ${verb} went down a level and come back in Today's practice tomorrow.`:`Right ${what} don't move words up: Today's practice does that.`;
 const un=PGM.filter(w=>!hasV(w)).length;
 return n?`Save the words you ${verb} to My words, and Today's practice will bring them back.${un?` <button class="lnk" data-pgsv>Save ${un} ${un==1?"word":"words"} to My words</button>`:" They are all in My words already."}`
  :PGS.tip;
}
// Saves one word of the PGS list to My words (with its source). Returns true if it was added.
function pgSave(w){
 if(!PGS||hasV(w))return false;
 const a=PGS.list.find(x=>x.word.toLowerCase()==String(w).toLowerCase());if(!a)return false;
 V.push({word:a.word,pos:a.pos,translation:String(a.translation).slice(0,60),example:a.example||"",example_ru:a.example_ru||"",src:PGS.src});return true;
}
// "Save N words to My words" on a results page (sublist or pack practice only).
if(typeof document!="undefined")document.addEventListener("click",e=>{
 const b=e.target.closest("[data-pgsv]");if(!b||!PGS)return;
 let k=0;PGM.forEach(w=>{if(pgSave(w))k++});
 if(k){saveV();skMark("w")}
 b.outerHTML=`<b>Saved ${k} ${k==1?"word":"words"}.</b>`;
});

// ===== EXERCISE LIBRARY: MATCH PAIRS =====
// design-vocabulary/DESIGN.md, "Later releases" 1. Extra practice with saved words: tap an English word, then its
// meaning. Up to 3 rounds of 5 pairs. A wrong match moves that English word down one level, due tomorrow (once per word
// in a game, Eldar's choice 2026-12-08); right matches don't move words up (only Today's practice does).
// mpMiss is the rule: the new [box, day] for a word matched wrongly.
const MPN=5,MPR=3;
// Splits the words into rounds of up to n pairs. A word is left out if it shares a meaning with a word already in its
// round (two Russian cards that could both be right). A last round with fewer than 3 pairs is dropped (unless it is the only one).
function mpRounds(list,n,max){
 const rounds=[];let r=[],used=new Set();
 const flush=()=>{if(r.length)rounds.push(r);r=[];used=new Set()};
 for(const x of list){
  if(rounds.length>=max)break;
  const ms=prMeans(x.translation),w=String(x.word||"").toLowerCase();
  if(!w||!ms.length||r.some(y=>y.word.toLowerCase()==w)||ms.some(m=>used.has(m)))continue;
  r.push(x);ms.forEach(m=>used.add(m));
  if(r.length>=n)flush();
 }
 if(r.length&&rounds.length<max)flush();
 if(rounds.length>1&&rounds[rounds.length-1].length<3)rounds.pop();
 return rounds;
}
// Words for a game: due words first, then the lowest levels, then the rest (shuffled inside each group).
const mpMiss=box=>{const r=prNext(box,false,false);return [r.box,r.days]};
function mpWords(){
 const s=srAll(),t=skKey(new Date()),g=x=>{const e=srOf(x.word,s);return (!e[1]||e[1]<=t?0:10)+e[0]};
 return V.map(x=>({x,k:g(x),r:Math.random()})).sort((a,b)=>a.k-b.k||a.r-b.r).map(o=>o.x);
}
function matchPairs(){rs("matchPairs");
 closePop();
 const rounds=mpRounds(pgWords(),MPN,MPR),tok=GEN,miss=new Set();let ri=0,total=0;
 const shell0=(title,body)=>`<div class="pg pr" id="prx"><div class="ph"><div><p class="eyebrow">Match pairs</p><h1>${title}</h1></div><button class="ibtn" id="prc" aria-label="Stop">${ico("x")}</button></div>${body}</div>`;
 if(!rounds.length||rounds[0].length<3){
  app.innerHTML=shell0("Match pairs",`<div class="wc"><p style="margin:0 0 12px">Save at least 3 words with different meanings to play. Tap any word in a text, look one up, or add your own.</p><button class="btn" id="mpa">Add my own words</button></div>`);
  document.getElementById("prc").onclick=goBack;document.getElementById("mpa").onclick=()=>swap(addWords);return;
 }
 const end=()=>{
  const first=total-miss.size,L=rounds.flat().filter(x=>miss.has(x.word.toLowerCase()));
  app.innerHTML=shell0("Well done!",`<div class="wc pr-sc"><b>${first} / ${total}</b><span class="muted">matched the first time</span></div>
  ${L.length?`<div><h2 class="pr-h2">Practise these again</h2><div class="lc">${L.map(x=>`<div class="in-row" style="cursor:default"><span class="in-tx"><b>${esc(x.word)}</b><span>${esc(x.translation||"")}</span></span></div>`).join("")}</div></div>`:""}
  <p class="muted" style="margin:0">${pgNote(L.length,"mixed up","matches")}</p>
  <div class="pr-act" style="gap:10px"><button class="btn alt" id="mpb">${pgBack()}</button><button class="btn" id="mpg">Play again</button></div>`);
  const t1=Date.now(),ok=()=>Date.now()-t1>350;
  document.getElementById("prc").onclick=goBack;
  document.getElementById("mpb").onclick=()=>{if(ok())goBack()};
  document.getElementById("mpg").onclick=()=>{if(ok())swap(matchPairs)};
 };
 const draw=()=>{
  if(tok!==GEN)return;
  if(ri>=rounds.length){end();return}
  const R2=rounds[ri],L=R2.map((x,i)=>({i,t:x.word})),Rt=shuffle(R2.map((x,i)=>({i,t:x.translation}))),done=new Set();
  total+=R2.length;let sel=null,busy=false;
  app.innerHTML=shell0(`Round ${ri+1} of ${rounds.length}`,`<div class="pb"><i style="width:${100*ri/rounds.length}%"></i></div>
  <p class="muted" style="margin:0">Tap an English word, then its meaning.</p>
  <div class="mp-g"><div class="mp-c">${L.map(o=>`<button class="mp-b en" data-s="l" data-i="${o.i}">${esc(o.t)}</button>`).join("")}</div><div class="mp-c">${Rt.map(o=>`<button class="mp-b" data-s="r" data-i="${o.i}">${esc(o.t)}</button>`).join("")}</div></div>
  <div class="pr-act"><button class="btn" id="mpn" hidden>${ri+1<rounds.length?"Next round":"See results"}</button></div>`);
  document.getElementById("prc").onclick=goBack;
  const btn=(s,i)=>app.querySelector(`.mp-b[data-s="${s}"][data-i="${i}"]`);
  app.querySelectorAll(".mp-b").forEach(b=>b.onclick=()=>{
   if(busy||b.disabled)return;
   const s=b.dataset.s,i=+b.dataset.i;
   if(s=="l")sayWord(R2[i].word);
   if(!sel||sel.s==s){if(sel)btn(sel.s,sel.i).classList.remove("on");if(sel&&sel.s==s&&sel.i==i){sel=null;return}sel={s,i};b.classList.add("on");return}
   const a=btn(sel.s,sel.i),li=s=="l"?i:sel.i,rj=s=="r"?i:sel.i;sel=null;
   if(li===rj){[a,b].forEach(x=>{x.classList.remove("on");x.classList.add("ok");x.disabled=true});done.add(li);
    if(done.size==R2.length){const n=document.getElementById("mpn");n.hidden=false;const t1=Date.now();n.onclick=()=>{if(Date.now()-t1>350){ri++;draw()}};n.focus({preventScroll:true})}}
   else{const w=R2[li].word;if(!miss.has(w.toLowerCase())){miss.add(w.toLowerCase());pgMiss(w)}busy=true;[a,b].forEach(x=>{x.classList.remove("on");x.classList.add("no")});
    setTimeout(()=>{[a,b].forEach(x=>x.classList.remove("no"));busy=false},600)}
  });
 };
 draw();
}

// ===== EXERCISE LIBRARY: FILL THE GAP =====
// Sentences with a gap and a word bank: tap a sentence (or take the next one), then the word that fits.
// The sentence is the saved word's example, or, if it has none, an example from the Academic list for the same word.
// Up to 2 rounds of 5. Like Match pairs (Eldar's rule), a wrong word moves that sentence's word down one level,
// due tomorrow, once per word per game; right answers don't raise levels.
const FGN=5,FGR=2;
// The sentences a game can use: [{x, gap}] for each word whose example contains it (prGap). acad = Academic list words.
function fgItems(words,acad){
 const A={};(acad||[]).forEach(a=>{const k=String(a.word||"").toLowerCase();if(k&&!A[k])A[k]=a});
 const out=[];
 for(const x of words){
  let g=prGap(x.example,x.word);
  if(!g){const a=A[String(x.word||"").toLowerCase()];if(a)for(const e of a.examples||[]){g=prGap(e,x.word);if(g)break}}
  if(g)out.push({x,gap:g});
 }
 return out;
}
// Rounds of up to n sentences. Two sentences in a round never have the same answer (the bank would show the word twice).
// A last round with fewer than 3 sentences is dropped (unless it is the only one).
function fgRounds(items,n,max){
 const rounds=[];let r=[];
 for(const it of items){
  if(rounds.length>=max)break;
  if(r.some(o=>prNorm(o.gap.answer)==prNorm(it.gap.answer)||o.x.word.toLowerCase()==it.x.word.toLowerCase()))continue;
  r.push(it);if(r.length>=n){rounds.push(r);r=[]}
 }
 if(r.length&&rounds.length<max)rounds.push(r);
 if(rounds.length>1&&rounds[rounds.length-1].length<3)rounds.pop();
 return rounds;
}
function fillGap(){rs("fillGap");
 closePop();
 const tok=GEN,miss=new Set();let ri=0,total=0,rounds=[];
 const shell1=(title,body)=>`<div class="pg pr" id="prx"><div class="ph"><div><p class="eyebrow">Fill the gap</p><h1>${title}</h1></div><button class="ibtn" id="prc" aria-label="Stop">${ico("x")}</button></div>${body}</div>`;
 const end=()=>{
  const L=rounds.flat().map(o=>o.x).filter(x=>miss.has(x.word.toLowerCase()));
  app.innerHTML=shell1("Well done!",`<div class="wc pr-sc"><b>${total-miss.size} / ${total}</b><span class="muted">right the first time</span></div>
  ${L.length?`<div><h2 class="pr-h2">Practise these again</h2><div class="lc">${L.map(x=>`<div class="in-row" style="cursor:default"><span class="in-tx"><b>${esc(x.word)}</b><span>${esc(x.translation||"")}</span></span></div>`).join("")}</div></div>`:""}
  <p class="muted" style="margin:0">${pgNote(L.length,"mixed up","answers")}</p>
  <div class="pr-act" style="gap:10px"><button class="btn alt" id="fgb">${pgBack()}</button><button class="btn" id="fgg">Play again</button></div>`);
  const t1=Date.now(),ok=()=>Date.now()-t1>350;
  document.getElementById("prc").onclick=goBack;
  document.getElementById("fgb").onclick=()=>{if(ok())goBack()};
  document.getElementById("fgg").onclick=()=>{if(ok())swap(fillGap)};
 };
 const draw=()=>{
  if(tok!==GEN)return;
  if(ri>=rounds.length){end();return}
  const R3=rounds[ri],bank=shuffle(R3.map((o,i)=>({i,t:o.gap.answer}))),done=new Set();
  total+=R3.length;let cur=0,busy=false;
  app.innerHTML=shell1(`Round ${ri+1} of ${rounds.length}`,`<div class="pb"><i style="width:${100*ri/rounds.length}%"></i></div>
  <p class="muted" style="margin:0">Choose the word that fits each gap.</p>
  <div class="fg-l">${R3.map((o,i)=>`<button class="fg-s" data-i="${i}"><span class="fg-n">${i+1}</span><span>${esc(o.gap.before)}<span class="pr-gap" id="fgg${i}"></span>${esc(o.gap.after)}</span></button>`).join("")}</div>
  <div class="fg-bank">${bank.map(o=>`<button class="fg-w" data-i="${o.i}">${esc(o.t)}</button>`).join("")}</div>
  <div class="pr-act"><button class="btn" id="fgn" hidden>${ri+1<rounds.length?"Next round":"See results"}</button></div>`);
  document.getElementById("prc").onclick=goBack;
  const mark=()=>app.querySelectorAll(".fg-s").forEach(b=>b.classList.toggle("on",+b.dataset.i===cur&&!done.has(cur)));
  const nextOpen=()=>{for(let k=1;k<=R3.length;k++){const j=(cur+k)%R3.length;if(!done.has(j))return j}return -1};
  mark();
  app.querySelectorAll(".fg-s").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(busy||done.has(i))return;cur=i;mark()});
  app.querySelectorAll(".fg-w").forEach(b=>b.onclick=()=>{
   if(busy||b.disabled||cur<0)return;
   const s=app.querySelector(`.fg-s[data-i="${cur}"]`);
   if(+b.dataset.i===cur){
    done.add(cur);b.disabled=true;b.classList.add("ok");s.classList.add("ok");s.setAttribute("aria-disabled","true");const g=document.getElementById("fgg"+cur);g.textContent=R3[cur].gap.answer;g.classList.add("ok");
    sayWord(R3[cur].x.word);
    if(done.size==R3.length){cur=-1;mark();app.querySelector(".fg-bank").hidden=true;const n=document.getElementById("fgn");n.hidden=false;const t1=Date.now();n.onclick=()=>{if(Date.now()-t1>350){ri++;draw()}};n.focus({preventScroll:true})}
    else{cur=nextOpen();mark()}
   }else{
    const w=R3[cur].x.word;if(!miss.has(w.toLowerCase())){miss.add(w.toLowerCase());pgMiss(w)}
    busy=true;b.classList.add("no");s.classList.add("no");setTimeout(()=>{b.classList.remove("no");s.classList.remove("no");busy=false},600);
   }
  });
 };
 const start=()=>{
  rounds=fgRounds(fgItems(pgWords(),AW||[]),FGN,FGR);
  if(!rounds.length||rounds[0].length<3){
   app.innerHTML=shell1("Fill the gap",`<div class="wc"><p style="margin:0 0 12px">This needs at least 3 saved words with an example sentence. Words saved from texts, the Dictionary or the Academic list come with one, or you can add an example on a word's page (Edit word).</p><button class="btn" id="fgm">Open My words</button></div>`);
   document.getElementById("prc").onclick=goBack;document.getElementById("fgm").onclick=()=>swap(myVocab);return;
  }
  draw();
 };
 // Academic examples help words added by hand; wait for the list only if it isn't loaded yet.
 if(AW)start();else{app.innerHTML=shell1("Fill the gap",`<p class="muted">Loading…</p>`);loadAcad().catch(()=>{}).then(()=>{if(tok===GEN)start()})}
}

// ===== EXERCISE LIBRARY: HEAR AND CHOOSE =====
// Hear a saved word and tap the word you heard, among words that look and sound alike (so it trains listening, not
// meaning: Today's practice already has "hear and choose the meaning"). Up to 10 words. Same level rule as Match pairs:
// a wrong answer (or "I don't know") moves the word down one level, due tomorrow; right answers don't raise levels.
const HCN=10;
// Up to 3 wrong options, the most similar spellings first (prDist), never the same word twice or a form of the word. Returns the 4 shuffled words, or null.
function hcOptions(word,pool,rnd){
 rnd=rnd||Math.random;
 // forms of the word are left out: analyze / analyzed sound too alike
 const w=String(word||""),lw=w.toLowerCase(),seen=new Set([lw]),F=wForms(lw),c=[];
 for(const e of pool||[]){const x=String(e&&e.word||"").trim(),k=x.toLowerCase();if(!x||seen.has(k)||F.has(k)||wForms(k).has(lw))continue;seen.add(k);c.push({x,d:prDist(k,lw),r:rnd()})}
 c.sort((a,b)=>a.d-b.d||a.r-b.r);
 const out=c.slice(0,3).map(o=>o.x);if(!out.length)return null;
 const a=[w,...out];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function hearChoose(){rs("hearChoose");
 closePop();
 const tok=GEN,list=pgWords().slice(0,HCN),miss=[];let i=0;
 const shell2=(title,body)=>`<div class="pg pr" id="prx"><div class="ph"><div><p class="eyebrow">Hear and choose</p><h1>${title}</h1></div><button class="ibtn" id="prc" aria-label="Stop">${ico("x")}</button></div>${body}</div>`;
 const stop=()=>document.getElementById("prc").onclick=goBack;
 if(!prCanSay()){app.innerHTML=shell2("Hear and choose",`<div class="wc"><p style="margin:0">This device can't play English speech, so this exercise can't run here. Try it on another phone or browser.</p></div>`);stop();return}
 if(list.length<3){app.innerHTML=shell2("Hear and choose",`<div class="wc"><p style="margin:0 0 12px">Save at least 3 words to play. Tap any word in a text, look one up, or add your own.</p><button class="btn" id="hca">Add my own words</button></div>`);stop();document.getElementById("hca").onclick=()=>swap(addWords);return}
 const end=()=>{
  app.innerHTML=shell2("Well done!",`<div class="wc pr-sc"><b>${list.length-miss.length} / ${list.length}</b><span class="muted">heard right</span></div>
  ${miss.length?`<div><h2 class="pr-h2">Listen to these again</h2><div class="lc">${miss.map((x,k)=>`<div class="in-row" style="cursor:default"><span class="in-tx"><b>${esc(x.word)}</b><span>${esc(x.translation||"")}</span></span><button class="in-play" data-k="${k}" aria-label="Play ${esc(x.word)}">${inIcon("sound")}</button></div>`).join("")}</div></div>`:""}
  <p class="muted" style="margin:0">${pgNote(miss.length,"missed","answers")}</p>
  <div class="pr-act" style="gap:10px"><button class="btn alt" id="hcb">${pgBack()}</button><button class="btn" id="hcg">Play again</button></div>`);
  stop();const t1=Date.now(),ok=()=>Date.now()-t1>350;
  app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>sayWord(miss[+b.dataset.k].word));
  document.getElementById("hcb").onclick=()=>{if(ok())goBack()};
  document.getElementById("hcg").onclick=()=>{if(ok())swap(hearChoose)};
 };
 // draw() always runs inside a tap (the Words tab row, Next word, Play again), which iPhone needs to allow speech.
 const draw=()=>{
  if(tok!==GEN)return;
  if(i>=list.length){end();return}
  const x=list[i],opts=hcOptions(x.word,prPool(),Math.random),t0=Date.now(),ok=()=>tok===GEN&&Date.now()-t0>350;
  if(!opts){i++;draw();return}
  let done=false;scrollTo(0,0);sayWord(x.word);
  const paint=sel=>{
   const right=done&&prNorm(sel)==prNorm(x.word);
   app.innerHTML=shell2(`Word ${i+1} of ${list.length}`,`<div class="pb"><i style="width:${100*i/list.length}%"></i></div>
   <div class="wc pr-card"><div class="pr-ls"><button class="pr-play" id="hcp" aria-label="Play the word again">${ico("sound")}</button><p class="muted" style="margin:0">${done?"":"Tap to hear it again. Which word did you hear?"}</p></div>${done?`<div class="pr-rv" style="text-align:center"><p class="pr-ru">${esc(x.word)}</p><p class="muted" style="margin:0">${esc(x.translation||"")}</p></div>`:""}</div>
   <div class="pr-opts">${opts.map((o,k)=>`<button class="pr-opt${done?(prNorm(o)==prNorm(x.word)?" good":o===sel?" bad":" off"):""}" data-k="${k}"${done?' aria-disabled="true"':""}><span>${esc(o)}</span>${done&&prNorm(o)==prNorm(x.word)?"<em>✓ You heard this</em>":done&&o===sel?"<em>✗ Your answer</em>":""}</button>`).join("")}</div>
   ${done?`<div class="pr-fb${right?"":" bad"}" role="status"><b>${right?"✓ Correct":"Not quite"}</b><span>${right?"Well heard.":pgDown()}</span></div>`:""}
   <div class="pr-act">${done?`<button class="btn" id="hcn">Next word</button>`:`<button class="lnk" id="hcd">I don't know</button>`}</div>`);
   stop();document.getElementById("hcp").onclick=()=>sayWord(x.word);
   const pick=o=>{if(done||!ok())return;done=true;if(prNorm(o)!=prNorm(x.word)){miss.push(x);pgMiss(x.word)}paint(o)};
   app.querySelectorAll(".pr-opt").forEach(b=>b.onclick=()=>pick(opts[+b.dataset.k]));
   const d=document.getElementById("hcd");if(d)d.onclick=()=>pick(null);
   const n=document.getElementById("hcn");if(n){n.onclick=()=>{if(ok()){i++;draw()}};n.focus({preventScroll:true})}
  };
  paint();
 };
 draw();
}

// ===== EXERCISE LIBRARY: DICTATION =====
// Hear a saved word and type it. Up to 10 words. The Russian meaning is behind "Show the meaning" (no penalty; it helps
// with words that sound alike). The word typed in another form gets one free retry. A wrong answer moves the word down
// one level, due tomorrow (same rule as the other exercises); right answers don't move words up.
const DCN=10;
// "right", "form" (another form of the word) or "wrong". Capitals, extra spaces and the kind of apostrophe don't matter.
const dcCheck=(typed,word)=>prCheck(typed,word,word);
// The word's letters, each with true if the student typed it (in order) or false if it was missed or changed.
function dcDiff(typed,word){
 const a=prNorm(typed),w=String(word||""),b=w.toLowerCase(),n=a.length,m=b.length;
 const L=[...Array(n+1)].map(()=>Array(m+1).fill(0));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=a[i]==b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const out=[...w].map(ch=>[ch,false]);
 for(let i=0,j=0;i<n&&j<m;){if(a[i]==b[j]){out[j][1]=true;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}
 return out;
}
function dictation(){rs("dictation");
 closePop();
 const tok=GEN,list=pgWords().slice(0,DCN),miss=[];let i=0;
 const shell2=(title,body)=>`<div class="pg pr" id="prx"><div class="ph"><div><p class="eyebrow">Dictation</p><h1>${title}</h1></div><button class="ibtn" id="prc" aria-label="Stop">${ico("x")}</button></div>${body}</div>`;
 const stop=()=>document.getElementById("prc").onclick=goBack;
 if(!prCanSay()){app.innerHTML=shell2("Dictation",`<div class="wc"><p style="margin:0">This device can't play English speech, so this exercise can't run here. Try it on another phone or browser.</p></div>`);stop();return}
 if(!list.length){app.innerHTML=shell2("Dictation",`<div class="wc"><p style="margin:0 0 12px">Save a word first. Tap any word in a text, look one up, or add your own.</p><button class="btn" id="dca">Add my own words</button></div>`);stop();document.getElementById("dca").onclick=()=>swap(addWords);return}
 const end=()=>{
  app.innerHTML=shell2("Well done!",`<div class="wc pr-sc"><b>${list.length-miss.length} / ${list.length}</b><span class="muted">spelled right</span></div>
  ${miss.length?`<div><h2 class="pr-h2">Practise these again</h2><div class="lc">${miss.map((x,k)=>`<div class="in-row" style="cursor:default"><span class="in-tx"><b>${esc(x.word)}</b><span>${esc(x.translation||"")}</span></span><button class="in-play" data-k="${k}" aria-label="Play ${esc(x.word)}">${inIcon("sound")}</button></div>`).join("")}</div></div>`:""}
  <p class="muted" style="margin:0">${pgNote(miss.length,"missed","answers")}</p>
  <div class="pr-act" style="gap:10px"><button class="btn alt" id="dcb">${pgBack()}</button><button class="btn" id="dcg">Play again</button></div>`);
  stop();const t1=Date.now(),ok=()=>Date.now()-t1>350;
  app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>sayWord(miss[+b.dataset.k].word));
  document.getElementById("dcb").onclick=()=>{if(ok())goBack()};
  document.getElementById("dcg").onclick=()=>{if(ok())swap(dictation)};
 };
 // draw() always runs inside a tap (the Words tab row, Next word, Play again), which iPhone needs to allow speech.
 const draw=()=>{
  if(tok!==GEN)return;
  if(i>=list.length){end();return}
  const x=list[i],t0=Date.now(),ok=()=>tok===GEN&&Date.now()-t0>350;
  let done=false,formTried=false,hint=false;scrollTo(0,0);sayWord(x.word);
  const paint=(state,typed)=>{
   const right=state=="right";
   app.innerHTML=shell2(`Word ${i+1} of ${list.length}`,`<div class="pb"><i style="width:${100*i/list.length}%"></i></div>
   <div class="wc pr-card"><div class="pr-ls"><button class="pr-play" id="dcp" aria-label="Play the word again">${ico("sound")}</button><p class="muted" style="margin:0">${done?"":"Tap to hear it again. Type the word you hear."}</p>
   ${done||hint?`<p class="pr-ru" style="margin:0">${esc(x.translation||"")}</p>`:`<button class="lnk" id="dch">Show the meaning</button>`}</div>
   ${done&&!right?`<div class="pr-rv" style="text-align:center"><p class="pr-ru dc-w" data-nt>${dcDiff(typed,x.word).map(([ch,k])=>k?esc(ch):`<mark>${esc(ch)}</mark>`).join("")}</p></div>`:""}</div>
   <form id="dcf" class="pr-tf"><label for="dci" class="muted">Your answer</label><input id="dci" class="pr-in${state=="form"?" amb":done?right?" ok":" no":""}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="60" placeholder="Type the word"${done?" readonly":""}></form>
   ${state=="form"?`<div class="pr-fb amb" role="status"><b>Right word, different form</b><span>Type the word the way it was saved. Try once more. No penalty.</span></div>`
    :done?`<div class="pr-fb${right?"":" bad"}" role="status"><b>${right?"✓ Correct":"Not quite: "+esc(x.word)}</b><span>${right?"Well spelled.":(typed?"The letters you missed are marked. ":"")+pgDown()}</span></div>`:""}
   <div class="pr-act">${done?`<button class="btn" id="dcn">Next word</button>`:`<button class="lnk" id="dcd">I don't know</button><button class="btn" id="dck">Check</button>`}</div>`);
   stop();
   const inp=document.getElementById("dci");inp.value=typed||"";
   document.getElementById("dcp").onclick=()=>sayWord(x.word);
   const h=document.getElementById("dch");if(h)h.onclick=()=>{hint=true;paint(state,inp.value)};
   const finish=v=>{done=true;const r=dcCheck(v,x.word)=="right";if(!r){miss.push(x);pgMiss(x.word)}paint(r?"right":"wrong",v)};
   const check=()=>{
    if(done||!ok())return;const v=inp.value;if(!prNorm(v)){inp.focus();return}
    if(dcCheck(v,x.word)=="form"&&!formTried){formTried=true;paint("form",v);return}
    finish(v);
   };
   const next=()=>{if(done&&ok()){i++;draw()}};
   document.getElementById("dcf").onsubmit=e=>{e.preventDefault();done?next():check()};
   const k=document.getElementById("dck");if(k)k.onclick=check;
   const d=document.getElementById("dcd");if(d)d.onclick=()=>{if(!done&&ok())finish("")};
   const n=document.getElementById("dcn");if(n){n.onclick=next;n.focus({preventScroll:true})}else inp.focus({preventScroll:true});
  };
  paint("");
 };
 draw();
}

// ===== EXERCISE LIBRARY: BUILD A SENTENCE =====
// Put the shuffled words of a saved word's example back in order (tap a word to add it, tap it again to take it back).
// The sentence is the word's own example, or an Academic list example for the same word. Up to 5 sentences of 4–14
// words. Same level rule as the other exercises: a wrong order (or "I don't know") moves the word down one level,
// due tomorrow; right answers don't raise levels. (The TOEFL Writing "Build a Sentence" test is a different thing: bsRun in js/writing.js.)
const SBN=5;
// The chips (words split on spaces; commas stay on their word) and the end mark (. ? ! …), which is shown, not moved.
function sbTokens(text){
 const t=String(text||"").replace(/\s+/g," ").trim(),m=/[.!?…]+$/.exec(t),end=m?m[0]:"";
 return {chips:t.slice(0,t.length-end.length).trim().split(" ").filter(Boolean),end};
}
// The sentences a game can use: [{x, text, own}] (own = the word's own example), 4 to 14 words each.
function sbItems(words,acad){
 const A={};(acad||[]).forEach(a=>{const k=String(a.word||"").toLowerCase();if(k&&!A[k])A[k]=a});
 const fits=e=>{const n=sbTokens(e).chips.length;return n>=4&&n<=14};
 const out=[];
 for(const x of words){
  if(x.example&&prGap(x.example,x.word)&&fits(x.example)){out.push({x,text:x.example.trim(),own:true});continue}
  const a=A[String(x.word||"").toLowerCase()];
  const e=a&&(a.examples||[]).find(e=>prGap(e,x.word)&&fits(e));
  if(e)out.push({x,text:e.trim(),own:false});
 }
 return out;
}
// Right when the words read the same as the sentence (so two copies of "the" can go either way round).
const sbCheck=(order,chips)=>prNorm(order.join(" "))==prNorm(chips.join(" "));
// The chips in a new order that differs from the sentence (when that is possible).
function sbShuffle(chips,rnd){
 const a=[...chips];
 for(let k=0;k<10;k++){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}if(!sbCheck(a,chips))return a}
 return a;
}
function buildSentence(){rs("buildSentence");
 closePop();
 const tok=GEN,miss=[];let i=0,list=[];
 const shell3=(title,body)=>`<div class="pg pr" id="prx"><div class="ph"><div><p class="eyebrow">Build a sentence</p><h1>${title}</h1></div><button class="ibtn" id="prc" aria-label="Stop">${ico("x")}</button></div>${body}</div>`;
 const stop=()=>document.getElementById("prc").onclick=goBack;
 const bold=(text,word)=>{const g=prGap(text,word);return g?`${esc(g.before)}<b>${esc(g.answer)}</b>${esc(g.after)}`:esc(text)};
 const end=()=>{
  app.innerHTML=shell3("Well done!",`<div class="wc pr-sc"><b>${list.length-miss.length} / ${list.length}</b><span class="muted">built right</span></div>
  ${miss.length?`<div><h2 class="pr-h2">Practise these again</h2><div class="lc">${miss.map(o=>`<div class="in-row" style="cursor:default"><span class="in-tx"><b>${esc(o.x.word)}</b><span>${bold(o.text,o.x.word)}</span></span></div>`).join("")}</div></div>`:""}
  <p class="muted" style="margin:0">${pgNote(miss.length,"missed","answers")}</p>
  <div class="pr-act" style="gap:10px"><button class="btn alt" id="sbb">${pgBack()}</button><button class="btn" id="sbg">Play again</button></div>`);
  stop();const t1=Date.now(),ok=()=>Date.now()-t1>350;
  document.getElementById("sbb").onclick=()=>{if(ok())goBack()};
  document.getElementById("sbg").onclick=()=>{if(ok())swap(buildSentence)};
 };
 const draw=()=>{
  if(tok!==GEN)return;
  if(i>=list.length){end();return}
  const it=list[i],x=it.x,{chips,end:mark}=sbTokens(it.text),bank=sbShuffle(chips,Math.random).map((t,k)=>({k,t})),line=[],t0=Date.now(),ok=()=>tok===GEN&&Date.now()-t0>350;
  let done=false,right=false;scrollTo(0,0);
  const paint=()=>{
   const used=new Set(line);
   app.innerHTML=shell3(`Sentence ${i+1} of ${list.length}`,`<div class="pb"><i style="width:${100*i/list.length}%"></i></div>
   <div class="wc pr-card" style="text-align:left"><p class="muted" style="margin:0">Make a sentence with</p><div class="pr-wt" style="justify-content:flex-start;gap:10px"><div class="pr-big" style="font-size:26px">${esc(x.word)}</div><span class="muted">${esc(x.translation||"")}</span></div>${it.own&&x.example_ru?`<p class="muted" style="margin:0;font-size:15px">${esc(x.example_ru)}</p>`:""}</div>
   <div class="sb-line${done?right?" ok":" no":""}" aria-label="Your sentence">${line.length?line.map((k,n)=>`<button class="fg-w sb-c" data-n="${n}"${done?' aria-disabled="true"':""}>${esc(bank[k].t)}</button>`).join(""):`<span class="muted">Tap the words below in the right order.</span>`}${line.length==bank.length&&mark?`<span class="sb-end">${esc(mark)}</span>`:""}</div>
   ${done?`<div class="pr-fb${right?"":" bad"}" role="status"><b>${right?"✓ Correct":"Not quite"}</b><span>${right?"Well built.":"The right order:<br><b style=\"color:var(--ink)\">"+bold(it.text,x.word)+"</b><br>"+pgDown()}</span></div>`
    :`<div class="fg-bank sb-bank">${bank.map(o=>`<button class="fg-w${used.has(o.k)?" ok":""}" data-k="${o.k}"${used.has(o.k)?" disabled":""}>${esc(o.t)}</button>`).join("")}</div>`}
   <div class="pr-act">${done?`<button class="btn" id="sbn">${i+1<list.length?"Next sentence":"See results"}</button>`:`<button class="lnk" id="sbd">I don't know</button><button class="btn" id="sbk"${line.length<bank.length?" disabled":""}>Check</button>`}</div>`);
   stop();
   app.querySelectorAll(".sb-bank .fg-w").forEach(b=>b.onclick=()=>{if(done)return;line.push(+b.dataset.k);paint()});
   app.querySelectorAll(".sb-c").forEach(b=>b.onclick=()=>{if(done)return;line.splice(+b.dataset.n,1);paint()});
   const finish=r=>{done=true;right=r;if(r)sayWord(it.text);else{miss.push(it);pgMiss(x.word)}paint()};
   const k=document.getElementById("sbk");if(k)k.onclick=()=>{if(!done&&ok()&&line.length==bank.length)finish(sbCheck(line.map(n=>bank[n].t),chips))};
   const d=document.getElementById("sbd");if(d)d.onclick=()=>{if(!done&&ok())finish(false)};
   const n=document.getElementById("sbn");if(n){const t1=Date.now();n.onclick=()=>{if(Date.now()-t1>350){i++;draw()}};n.focus({preventScroll:true})}
  };
  paint();
 };
 const start=()=>{
  list=sbItems(pgWords(),AW||[]).slice(0,SBN);
  if(!list.length){
   app.innerHTML=shell3("Build a sentence",`<div class="wc"><p style="margin:0 0 12px">This needs a saved word with an example sentence. Words saved from texts, the Dictionary or the Academic list come with one, or you can add an example on a word's page (Edit word).</p><button class="btn" id="sbm">Open My words</button></div>`);
   stop();document.getElementById("sbm").onclick=()=>swap(myVocab);return;
  }
  draw();
 };
 if(AW)start();else{app.innerHTML=shell3("Build a sentence",`<p class="muted">Loading…</p>`);loadAcad().catch(()=>{}).then(()=>{if(tok===GEN)start()})}
}
