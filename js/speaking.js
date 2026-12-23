// Mock exam → Speaking Section (added 2026-12-15): the saved Speaking tests in tests/speaking.json (path in SPK, js/settings.js).
// Each test has two parts, like the 2026 exam: Listen and Repeat (7 sentences, recordings audio/speaking/testN/r1–r7.mp3)
// and Take an Interview (4 questions, q1–q4.mp3; the first recording of each part starts with the spoken directions).
// The screens that run the parts are asRepeat / asInterview in js/ai-listen-speak.js; they get the recordings (o) instead
// of the phone's voice. Done marks and last scores are saved in toefl_writing (box "w", synced) as parts "spr" (repeat,
// average 0–5) and "spi" (interview, average AI estimate 0–5, or true when no answer was checked), with wMark in js/writing.js.
let SPD=null;
async function loadSP(){
 if(SPD)return SPD;
 const r=await fetch(SPK.file);
 if(!r.ok)throw new Error("http "+r.status);
 const j=await r.json();
 if(!j||!Array.isArray(j.tests))throw new Error("bad data");
 SPD=j;return j;
}
// Plays one recording from audio/. cb(true) when it ends, cb(false) when it can't play. It stops by itself when the
// student leaves the screen.
let SPA=null;
function spStop(){if(SPA){try{SPA.pause()}catch(e){}SPA=null}}
function spPlay(src,cb){
 spStop();try{speechSynthesis.cancel()}catch(e){}
 const a=new Audio("audio/"+src),g=GEN;let over=false;SPA=a;
 const fin=ok=>{if(over)return;over=true;clearInterval(iv);if(SPA===a)SPA=null;if(g===GEN&&cb)cb(ok)};
 const iv=setInterval(()=>{if(g!==GEN){if(SPA===a)spStop();over=true;clearInterval(iv)}},300);
 a.onended=()=>fin(true);a.onerror=()=>fin(false);
 const p=a.play();if(p&&p.catch)p.catch(()=>fin(false));
}
const spNum=t=>(String(t.name).match(/\d+/)||[""])[0];
const spSc=v=>v==null?"":typeof v=="number"?v+" / 5":"Done";
// The tests grid
function speakTests(){rs("speakTests");
 const tok=GEN,head=sub=>backHead("TOEFL · Mock exam","Speaking",sub);
 app.innerHTML=`<div class="pg">${head("Loading…")}</div>`;
 loadSP().then(d=>{
  if(tok!==GEN)return;
  const W=wDone(),R=W.spr||{},I=W.spi||{},T=d.tests,dn=T.filter((t,i)=>R[i]!=null&&I[i]!=null).length;
  app.innerHTML=`<div class="pg">${head(`${T.length} tests · ${dn?dn+" done":"none done yet"}`)}
  <div class="in-tip"><svg class="mi" aria-hidden="true"><use href="#i-mic"/></svg><p>Use headphones in a quiet place. Each test: <b>Listen and Repeat</b> (7 sentences) and <b>Take an Interview</b> (4 questions, 45 seconds each).</p></div>
  <div class="in-tiles">${T.map((t,i)=>{const r=R[i],q=I[i],both=r!=null&&q!=null,one=r!=null||q!=null;
   return testTile({n:spNum(t)||i+1,status:both?"done":one?"paused":"new",chip:"1 of 2",band:both?bandTxt(spkBand(r,q))==="–"?"Done":bandTxt(spkBand(r,q)):"",attrs:`data-i="${i}"`})}).join("")}</div>
  <div class="in-leg"><span><i class="ok"></i>Both parts done</span><span><i class="amb"></i>One part done</span><span><i></i>New</span></div></div>`;
  app.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;go(()=>spTest(i))});
 }).catch(()=>{
  if(tok!==GEN)return;
  app.innerHTML=`<div class="pg">${head("")}<div class="wc warn"><p style="margin:0 0 10px">The Speaking tests didn't load. Check your internet connection.</p><button class="btn" id="re">Try again</button></div></div>`;
  document.getElementById("re").onclick=()=>swap(speakTests);
 });
}
// One test: its two parts
function spTest(i){
 const tok=GEN;
 loadSP().then(d=>{
  if(tok!==GEN)return;const t=d.tests[i];if(!t){swap(speakTests);return}
  const W=wDone(),r=(W.spr||{})[i],q=(W.spi||{})[i],rec=lsRecOK(),ey="Speaking · "+t.name;
  app.innerHTML=`<div class="pg">${backHead("TOEFL · Speaking Section",t.name,"Two tasks, like the 2026 exam")}
  <div class="lc">${listRow({n:"1",title:"Listen and Repeat",sub:"7 sentences to say back",status:r!=null?"done":"new",chip:spSc(r),attrs:'data-p="r"'})}${listRow({n:"2",title:"Take an Interview",sub:"4 questions · 45 seconds each",status:q!=null?"done":"new",chip:spSc(q),attrs:'data-p="i"'})}</div>
  ${spkBand(r,q)!=null?`<div class="wc"><p class="lb" style="margin:0">Estimated band for this test</p><p style="margin:6px 0 0"><b class="big">${bandTxt(spkBand(r,q))}</b> / 6</p><p class="muted" style="margin:6px 0 0;font-size:14px">Unofficial. It uses the words you said, not your pronunciation.</p></div>`:r!=null&&q===true?`<p class="muted" style="margin:0;font-size:14px">There is no band yet, because the AI hasn\u2019t checked your interview answers. Do the interview again to get one.</p>`:""}
  ${rec?`<p class="muted" style="margin:0;font-size:14px">The first time, your browser asks to use the microphone: tap Allow. Your browser's speech service (Google in Chrome, Apple in Safari) turns your voice into text. Only the words are checked, not pronunciation.</p>`:`<div class="wc warn"><p style="margin:0">This browser can't turn speech into text, so you will say your answers aloud and then type them. Chrome on Android or Safari on iPhone can do it.</p></div>`}`;
  const runR=()=>{seenMark("sr",i);asRepeat({sentences:t.repeat.sentences},()=>swap(runR),{clips:t.repeat.audio,eyebrow:ey+" · Listen and Repeat",intro:t.repeat.situation,done:v=>wMark("spr",i,v)})};
  const runI=()=>{seenMark("si",i);asInterview({questions:t.interview.questions},()=>swap(runI),{eyebrow:ey+" · Interview",intro:t.interview.situation,done:v=>wMark("spi",i,v),
   ask:x=>`(The student heard this question; it is not written down.) Interview situation: ${t.interview.situation} A model answer to this question: ${x.sample||""}`})};
  app.querySelector('[data-p="r"]').onclick=()=>go(runR);
  app.querySelector('[data-p="i"]').onclick=()=>go(runI);
 }).catch(()=>swap(speakTests));
}
