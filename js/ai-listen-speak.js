// AI Training → Listening and Speaking (TOEFL tab), built 2026-12-12.
// Listening: the AI writes a new script and questions (Worker task "listengen") and the phone reads it aloud with its own
// voice (speechSynthesis: free, no AI allowance used for the sound). Task types follow the 2026 exam: Listen and Choose a
// Response, Conversation, Announcement, Academic Talk. Each recording plays once before the questions, like the exam.
// Speaking: Listen and Repeat (7 sentences from the AI, "speakgen" kind "repeat"; checked on the phone by comparing words)
// and Take an Interview (4 questions, "speakgen" kind "interview"; the answer is turned into text by the browser's speech
// recognition, or typed, and the AI gives a 0–5 estimate and feedback, "speakcheck"). Pronunciation is not scored.

// ===== SPEECH OUT (the phone's voice) =====
// Reads lines one sentence at a time (long texts can stop halfway on some phones). Two speakers get two voices when the
// device has more than one English voice, and a different pitch either way. Returns a stop function.
let LSV=[];
function lsVoices(){try{LSV=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang))}catch(e){LSV=[]}return LSV}
if(typeof speechSynthesis!="undefined"){try{speechSynthesis.onvoiceschanged=lsVoices}catch(e){}}
function lsSpeak(lines,speakers,onDone){
 const vs=LSV.length?LSV:lsVoices(),us=vs.filter(v=>/en[-_]US/i.test(v.lang)),pool=us.length>1?us:vs;
 const parts=[];lines.forEach(l=>sentencesOf(l.t).forEach(t=>parts.push({s:l.s,t})));
 let i=0,stopped=false;const g=GEN;
 const next=()=>{
  if(stopped)return;if(g!==GEN){stopped=true;try{speechSynthesis.cancel()}catch(e){}return} // the student left the screen
  if(i>=parts.length){onDone&&onDone();return}
  const p=parts[i++],sp=(speakers||[])[p.s]||{},u=new SpeechSynthesisUtterance(p.t);
  u.lang="en-US";u.rate=.95;u.pitch=sp.g=="m"?.85:1.1;
  if(pool.length)u.voice=pool[Math.min(p.s,pool.length-1)];
  u.onend=()=>setTimeout(next,p.s!==(parts[i]||{}).s?450:150);u.onerror=u.onend;
  speechSynthesis.speak(u);
 };
 try{speechSynthesis.cancel()}catch(e){}
 next();
 return ()=>{stopped=true;try{speechSynthesis.cancel()}catch(e){}};
}
// Words of a text for comparing (lower case, no punctuation, numbers kept)
const lsWords=t=>String(t||"").toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9\s-]/g," ").split(/[\s-]+/).filter(Boolean);
// Listen and Repeat check: which words of the sentence were said, in order (longest common subsequence). Returns {ok:[true/false per word], pct}
function lsMatch(target,said){
 const a=lsWords(target),b=lsWords(said),m=a.length,n=b.length,T=[...Array(m+1)].map(()=>new Array(n+1).fill(0));
 for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)T[i][j]=a[i]==b[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
 const ok=new Array(m).fill(false);let i=0,j=0;
 while(i<m&&j<n){if(a[i]==b[j]){ok[i]=true;i++;j++}else if(T[i+1][j]>=T[i][j+1])i++;else j++}
 const extra=Math.max(0,n-T[0][0]);
 return {ok,pct:m?Math.max(0,Math.round(100*(T[0][0]-extra*.5)/m)):0};
}
const lsBand=p=>p>=95?5:p>=85?4:p>=70?3:p>=50?2:p>0?1:0;

// ===== SPEECH IN (speech recognition, where the browser has it) =====
const lsRecOK=()=>typeof window!="undefined"&&!!(window.SpeechRecognition||window.webkitSpeechRecognition);
// Starts listening. onText(finalText, interimText) is called as words come in; returns {stop()}. Keeps listening until
// stop() even if the browser ends the session after a pause.
function lsListen(onText,onFail){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition,st={on:true,done:""};
 let r=null;
 const start=()=>{
  r=new SR();r.lang="en-US";r.continuous=true;r.interimResults=true;
  let fin="";
  r.onresult=e=>{let inter="";fin="";for(let k=0;k<e.results.length;k++){const x=e.results[k];if(x.isFinal)fin+=x[0].transcript+" ";else inter+=x[0].transcript}onText((st.done+" "+fin).trim(),inter)};
  r.onerror=e=>{if(e.error=="not-allowed"||e.error=="service-not-allowed"||e.error=="audio-capture"){st.on=false;onFail&&onFail(e.error)}};
  r.onend=()=>{st.done=(st.done+" "+fin).trim();if(st.on)try{start()}catch(e){}};
  try{r.start()}catch(e){st.on=false;onFail&&onFail("start")}
 };
 start();
 return {stop(){st.on=false;try{r&&r.stop()}catch(e){}}};
}

// ===== SHARED BITS =====
const lsShell=(eyebrow,title,body)=>`<div class="pg">${backHead(eyebrow,title)}${body}</div>`;
const lsNoVoice="This device can't play English speech, so the script is shown instead. Try a recent Chrome or Safari for the audio.";
function lsErr(e,again){
 guard=false;
 app.innerHTML=lsShell("AI Training","Something went wrong",`<div class="wc warn"><p style="margin:0">${e&&(e.message=="timeout"||e.message=="network")?"The AI didn't answer in time. Check your internet connection and try again.":e&&e.message=="limit"?"Today's AI allowance is used up. Try again tomorrow.":"The AI could not write the task. Try again in a moment."}</p></div><div class="row" style="margin:0;gap:10px"><button class="btn alt" id="lsb">Back</button>${e&&e.message=="limit"?"":`<button class="btn" id="lsa">Try again</button>`}</div>`);
 document.getElementById("lsb").onclick=goBack;const a=document.getElementById("lsa");if(a)a.onclick=again;
}
const lsWait=m=>{app.innerHTML=lsShell("AI Training","Please wait",`<div class="wc"><p class="muted" style="margin:0">${esc(m)} This can take up to 30 seconds.</p></div>`)};

// ===== AI TRAINING → LISTENING =====
const ALK={response:["Listen and Choose a Response","chat","Hear one sentence, choose the best reply · 5 items"],conversation:["Conversation","head","Two people on campus · 2 questions"],announcement:["Announcement","info","A campus or class announcement · 2 questions"],talk:["Academic Talk","grad","A short lecture · 4 questions"]};
const aiListening=()=>go(()=>confirmScreen("AI Training · Listening",()=>swap(aiListenMenu)));
function aiListenMenu(){rs("aiListenMenu");
 app.innerHTML=lsShell("TOEFL · AI Training","Listening",`<p class="muted" style="margin:0">The AI writes a new task in the exam format, and your phone reads it aloud. Use headphones. Each recording plays once before the questions, like in the exam.</p>
 <div>${Object.keys(ALK).map(k=>mcard(`data-k="${k}"`,ALK[k][1],ALK[k][0],ALK[k][2])).join("")}</div>
 ${prCanSay()?"":`<div class="wc warn"><p style="margin:0">${lsNoVoice}</p></div>`}`);
 app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;go(()=>alRun(k))});
}
async function alRun(k){
 const tok=++GEN,again=()=>swap(()=>alRun(k));
 lsWait("Writing a new task: "+ALK[k][0]+"…");
 let r;
 try{r=await callAI({task:"listengen",kind:k});if(!r||(k=="response"?!r.items:!r.lines))throw new Error("empty")}
 catch(e){if(tok===GEN)lsErr(e,again);return}
 if(tok!==GEN)return;
 if(k=="response")alResponse(r.items,again);else alScript(k,r,again);
}
// Conversation, announcement, talk: Play (once) → questions → Check → score, transcript, play again.
function alScript(k,r,again){
 const tok=GEN,say=prCanSay(),got=[];let stop=null,played=!say,checked=false,showTr=!say;
 const tr=()=>`<div class="wc"><p class="eyebrow" style="margin-top:0">TRANSCRIPT</p>${r.lines.map(l=>`<p style="margin:0 0 8px">${r.speakers.length>1?`<b>${esc((r.speakers[l.s]||{}).name||"")}:</b> `:""}${wrap(l.t)}</p>`).join("")}<p class="muted" style="font-size:14px;margin:0">Tap any word to translate it.</p></div>`;
 const draw=()=>{
  if(tok!==GEN)return;
  const n=r.questions.filter((q,j)=>got[j]===q.answer).length;
  app.innerHTML=lsShell("AI Training · "+ALK[k][0],r.title,`
  ${say?`<div class="wc" style="display:flex;align-items:center;gap:14px"><button class="pr-play" id="alp" aria-label="Play the recording"${played&&!checked?" disabled":""}>${ico("sound")}</button><p class="muted" style="margin:0" id="als" role="status">${!played?"Tap to listen. It plays once, then the questions appear.":checked?"Tap to listen again.":"Played. Answer the questions."}</p></div>`:`<div class="wc warn"><p style="margin:0">${lsNoVoice}</p></div>`}
  ${showTr&&!checked?tr():""}
  ${played?r.questions.map((q,j)=>`<div><p class="q" style="margin:0 0 8px"><b>${j+1}.</b> ${esc(q.q)}</p>${q.options.map((o,m)=>`<button class="opt${checked?" locked":""}${checked&&m==q.answer?" good":checked&&m===got[j]?" bad":!checked&&m===got[j]?" sel":""}" data-j="${j}" data-m="${m}"${checked?" disabled":""}><b>${"ABCD"[m]}.</b> ${esc(o)}</button>`).join("")}</div>`).join(""):""}
  ${checked?`<div class="wc pr-sc"><b>${n} / ${r.questions.length}</b><span class="muted">correct</span></div>${tr()}`:""}
  <div class="row" style="margin:0;gap:10px">${checked?`<button class="btn alt" id="alb">Back</button><button class="btn" id="aln">New task</button>`:played?`<button class="btn" id="alc"${got.filter(x=>x!=null).length<r.questions.length?" disabled":""}>Check answers</button>`:""}</div>
  ${!played?`<button class="lnk" id="alk" style="align-self:center">Can't listen now? Read the script instead</button>`:""}`);
  const p=document.getElementById("alp");
  if(p)p.onclick=()=>{if(stop)stop();const s=document.getElementById("als");if(s)s.textContent="Playing… listen carefully.";p.disabled=true;
   stop=lsSpeak(r.lines,r.speakers,()=>{if(tok!==GEN)return;stop=null;if(!played){played=true;draw()}else{p.disabled=false;const s2=document.getElementById("als");if(s2)s2.textContent="Tap to listen again."}})};
  const kk=document.getElementById("alk");if(kk)kk.onclick=()=>{played=true;showTr=true;draw()};
  app.querySelectorAll(".opt[data-j]").forEach(b=>b.onclick=()=>{if(checked)return;got[+b.dataset.j]=+b.dataset.m;draw()});
  const c=document.getElementById("alc");if(c)c.onclick=()=>{checked=true;guard=false;draw();srSay(`${r.questions.filter((q,j)=>got[j]===q.answer).length} of ${r.questions.length} correct`)};
  const b=document.getElementById("alb");if(b)b.onclick=goBack;
  const nn=document.getElementById("aln");if(nn)nn.onclick=()=>{if(stop)stop();again()};
 };
 guard="exercise";draw();
}
// Listen and Choose a Response: 5 items, one at a time. The prompt plays, then the options appear.
function alResponse(items,again){
 const tok=GEN,say=prCanSay(),got=[];let i=0;
 const end=()=>{
  guard=false;const n=items.filter((x,j)=>got[j]===x.answer).length;
  app.innerHTML=lsShell("AI Training · Listening","Listen and Choose a Response",`<div class="wc pr-sc"><b>${n} / ${items.length}</b><span class="muted">correct</span></div>
  <div class="lc">${items.map((x,j)=>`<div class="in-row" style="cursor:default;align-items:flex-start"><span class="in-tx"><b>${esc(x.prompt)}</b><span>${got[j]===x.answer?"✓ ":"✗ "}${esc(x.options[x.answer])}</span></span><button class="in-play" data-j="${j}" aria-label="Play again">${inIcon("sound")}</button></div>`).join("")}</div>
  <div class="row" style="margin:0;gap:10px"><button class="btn alt" id="alb">Back</button><button class="btn" id="aln">New task</button></div>`);
  app.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>sayWord(items[+b.dataset.j].prompt));
  document.getElementById("alb").onclick=goBack;document.getElementById("aln").onclick=again;
 };
 const draw=heard=>{
  if(tok!==GEN)return;if(i>=items.length){end();return}
  const x=items[i],done=got[i]!=null,show=heard||!say||done;
  app.innerHTML=lsShell("AI Training · Listening",`Item ${i+1} of ${items.length}`,`<div class="pb"><i style="width:${100*i/items.length}%"></i></div>
  <div class="wc" style="display:flex;align-items:center;gap:14px">${say?`<button class="pr-play" id="alp" aria-label="Play the sentence">${ico("sound")}</button>`:""}<p style="margin:0" class="${done||!say?"":"muted"}">${done||!say?esc(x.prompt):"Tap to hear what the person says. Then choose the best response."}</p></div>
  ${show?x.options.map((o,m)=>`<button class="opt${done?" locked":""}${done&&m==x.answer?" good":done&&m===got[i]?" bad":""}" data-m="${m}"${done?" disabled":""}><b>${"ABCD"[m]}.</b> ${esc(o)}</button>`).join(""):""}
  ${done?`<div class="row" style="margin:0"><button class="btn" id="alx">${i+1<items.length?"Next item":"See results"}</button></div>`:""}`);
  const p=document.getElementById("alp");if(p)p.onclick=()=>{lsSpeak([{s:0,t:x.prompt}],[{g:i%2?"m":"f"}],()=>{if(tok===GEN&&!show)draw(true)})};
  app.querySelectorAll(".opt[data-m]").forEach(b=>b.onclick=()=>{if(got[i]!=null)return;got[i]=+b.dataset.m;draw(true)});
  const nx=document.getElementById("alx");if(nx){nx.onclick=()=>{i++;draw(false)};nx.focus({preventScroll:true})}
 };
 guard="exercise";draw(false);
}

// ===== AI TRAINING → SPEAKING =====
const ASK={repeat:["Listen and Repeat","sound","Hear 7 sentences and say each one back"],interview:["Take an Interview","mic","Answer 4 questions, 45 seconds each"]};
const aiSpeaking=()=>go(()=>confirmScreen("AI Training · Speaking",()=>swap(aiSpeakMenu)));
function aiSpeakMenu(){rs("aiSpeakMenu");
 const rec=lsRecOK();
 app.innerHTML=lsShell("TOEFL · AI Training","Speaking",`<p class="muted" style="margin:0">The AI writes new tasks in the exam format. Your phone listens and writes down what you say; the app or the AI then checks the words. Pronunciation is not scored.</p>
 <div>${Object.keys(ASK).map(k=>mcard(`data-k="${k}"`,ASK[k][1],ASK[k][0],ASK[k][2])).join("")}</div>
 ${rec?`<p class="muted" style="margin:0;font-size:14px">The first time, your browser asks to use the microphone: tap Allow. Your browser's speech service (Google in Chrome, Apple in Safari) turns your voice into text.</p>`:`<div class="wc warn"><p style="margin:0">This browser can't turn speech into text, so you will say your answers aloud and then type them. Chrome on Android or Safari on iPhone can do it.</p></div>`}`);
 app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;go(()=>asRun(k))});
}
async function asRun(k){
 const tok=++GEN,again=()=>swap(()=>asRun(k));
 lsWait("Writing a new task: "+ASK[k][0]+"…");
 let r;
 try{r=await callAI({task:"speakgen",kind:k});if(!r||(k=="repeat"?!r.sentences:!r.questions))throw new Error("empty")}
 catch(e){if(tok===GEN)lsErr(e,again);return}
 if(tok!==GEN)return;
 if(k=="repeat")asRepeat(r,again);else asInterview(r,again);
}
// Listen and Repeat: hear a sentence, then say it. The words you said are compared with the sentence on the phone (no AI).
// o (saved Speaking tests, js/speaking.js) = {clips: recordings, one per sentence; eyebrow; intro: the situation; done(avg)}:
// the recordings play instead of the phone's voice. Without o it is AI Training.
// In a Full Exam (js/full-exam.js) o also has exam: true, from: {i, res} to continue a paused part, step(i, res) after every
// sentence, and done(avg, res): each recording plays once, and there is no feedback and no results page.
function asRepeat(r,again,o){
 const tok=GEN,S=r.sentences,xm=!!(o&&o.exam),res=o&&o.from?o.from.res:[],rec=lsRecOK();let i=o&&o.from?o.from.i:0,mic=null,say=o?true:prCanSay();
 const play=(j,cb)=>o?spPlay(o.clips[j],ok=>{if(!ok)say=false;cb&&cb(ok)}):lsSpeak([{s:0,t:S[j]}],[{g:j%2?"m":"f"}],cb);
 const end=()=>{
  // Saved tests: a skipped sentence counts as 0, like in the exam. AI Training: the average of the sentences that were said.
  const said=res.filter(Boolean),cnt=o?S.length:said.length,avg=said.length?Math.round(10*said.reduce((a,x)=>a+x.band,0)/cnt)/10:0;
  if(xm){o.done(avg,S.map((_,j)=>res[j]||null));return}
  guard=false;
  if(o&&o.done&&said.length)o.done(avg);
  app.innerHTML=lsShell(o?o.eyebrow:"AI Training · Speaking","Listen and Repeat",`<div class="wc pr-sc"><b>${avg} / 5</b><span class="muted">average for the ${cnt} sentences (words only, not pronunciation)${o&&said.length<cnt?". Skipped ones count as 0.":""}</span></div>
  <div class="lc">${S.map((t,j)=>{const x=res[j];return `<div class="in-row" style="cursor:default;align-items:flex-start"><span class="in-tx"><b>${x?asMarked(t,x.ok):esc(t)}</b><span>${x?x.band+" / 5"+(x.said?" · you said: "+esc(x.said):""):"skipped"}</span></span><button class="in-play" data-j="${j}" aria-label="Play again">${inIcon("sound")}</button></div>`}).join("")}</div>
  <div class="row" style="margin:0;gap:10px"><button class="btn alt" id="asb">Back</button><button class="btn" id="asn">${o?"Try again":"New task"}</button></div>`);
  app.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>o?spPlay(o.clips[+b.dataset.j]):sayWord(S[+b.dataset.j]));
  document.getElementById("asb").onclick=goBack;document.getElementById("asn").onclick=again;
 };
 const draw=(state,said)=>{
  if(tok!==GEN)return;if(i>=S.length){end();return}
  const t=S[i],x=res[i];
  app.innerHTML=lsShell(o?o.eyebrow:"Listen and Repeat · "+(r.situation||""),`Sentence ${i+1} of ${S.length}`,`<div class="pb"><i style="width:${100*i/S.length}%"></i></div>
  ${o&&o.intro&&i==0&&!x?`<p class="muted" style="margin:0">${esc(o.intro)}${say?" The first recording starts with the directions.":""}</p>`:""}
  ${o&&!say?`<div class="wc warn"><p style="margin:0">The recording didn't play, so the sentence is shown instead. Check your connection.</p></div>`:""}
  <div class="wc" style="display:flex;align-items:center;gap:14px">${say?`<button class="pr-play" id="asp" aria-label="Play the sentence"${xm&&(state=="heard"||state=="rec")?" disabled":""}>${ico("sound")}</button>`:""}<p style="margin:0" class="${x||!say?"":"muted"}">${x?asMarked(t,x.ok):!say?esc(t):state=="heard"||state=="rec"?"Now say the sentence.":"Tap to hear the sentence. Then repeat it."}</p></div>
  ${state=="rec"?`<div class="wc"><p class="muted" style="margin:0 0 6px">Listening… say it once, then tap Done.</p><p style="margin:0" id="ast">${esc(said||"")}</p></div>`:""}
  ${x?`<div class="pr-fb${x.band>=4?"":" bad"}" role="status"><b>${x.band} / 5 · ${x.pct}% of the words</b><span>${x.said?"You said: "+esc(x.said):"Nothing was heard."}</span>${x.band<4?"<span>Missed words are underlined. Listen again and try the next one.</span>":""}</div>`:""}
  ${!rec&&!x&&(state=="heard"||!say)?`<form id="asf" class="pr-tf"><label for="asi" class="muted">Say it aloud, then type what you said</label><input id="asi" class="pr-in" autocomplete="off" autocapitalize="off" spellcheck="false"></form>`:""}
  <div class="row" style="margin:0;gap:10px">${x?`<button class="btn" id="asx">${i+1<S.length?"Next sentence":"See results"}</button>`:state=="rec"?`<button class="btn" id="asd">Done</button>`:(state=="heard"||!say)?(rec?`<button class="lnk" id="ask">Skip</button><button class="btn" id="asr">${ico("mic")}Repeat now</button>`:`<button class="lnk" id="ask">Skip</button><button class="btn" id="asc">${xm?"Next":"Check"}</button>`):`<button class="lnk" id="ask">Skip</button>`}</div>`);
  const p=document.getElementById("asp");if(p)p.onclick=()=>{if(mic){mic.stop();mic=null}if(xm)p.disabled=true;play(i,ok=>{if(tok===GEN&&!res[i]&&state!="rec"&&(state!="heard"||ok===false))draw("heard")})};
  const next=()=>{i++;if(xm)o.step(i,res);draw("")};
  const score=v=>{const m=lsMatch(t,v);res[i]={ok:m.ok,pct:m.pct,band:lsBand(m.pct),said:String(v||"").trim()};if(xm)next();else draw("done")};
  const rr=document.getElementById("asr");if(rr)rr.onclick=()=>{let txt="";draw("rec","");mic=lsListen((f,inter)=>{txt=f;const e=document.getElementById("ast");if(e)e.textContent=(f+" "+inter).trim()},()=>{mic=null;draw("heard")});const g2=setInterval(()=>{if(tok!==GEN||!mic){clearInterval(g2);if(mic&&tok!==GEN){mic.stop();mic=null}}},1000)
   ;document.getElementById("asd").onclick=()=>{if(mic){mic.stop();mic=null}setTimeout(()=>{const e=document.getElementById("ast");score(txt||(e?e.textContent:""))},400)}};
  const f=document.getElementById("asf");if(f){const go3=e=>{e&&e.preventDefault();score(document.getElementById("asi").value)};f.onsubmit=go3;document.getElementById("asc").onclick=go3}
  const sk=document.getElementById("ask");if(sk)sk.onclick=next;
  const nx=document.getElementById("asx");if(nx){nx.onclick=next;nx.focus({preventScroll:true})}
 };
 guard=xm?"full exam":"exercise";draw("");
}
const asMarked=(t,ok)=>{let k=0;return esc(t).replace(/[A-Za-z0-9’']+/g,w=>ok[k++]===false?`<u style="text-decoration-color:var(--bad);text-decoration-thickness:2px">${w}</u>`:w)};
// Take an Interview: hear a question (the text stays hidden, like the exam, unless asked), answer for up to 45 seconds,
// then the AI gives an estimate (0–5) and tips. Without speech recognition, the student types what they said.
const AS_SECS=45;
// o (saved Speaking tests) = {eyebrow, intro, ask(q): the question text sent to the AI when the question is only heard,
// done(avg)}; each question then has its recording (q.audio), and q.q (the text) may be missing.
// In a Full Exam o also has exam, from and step (see asRepeat), and tts: true when the AI wrote the questions, so the phone
// reads them aloud. The answers are only collected (res[j] = {a: text} or {skip: 1}); done(res) gets them and they are marked later.
function asInterview(r,again,o){
 const tok=GEN,Q=r.questions,rec=lsRecOK(),xm=!!(o&&o.exam),res=o&&o.from?o.from.res:[],heard=[];let i=o&&o.from?o.from.i:0,mic=null,timer=null,say=o&&!o.tts?true:prCanSay();
 const qText=(q,j)=>q.q||`Question ${j+1} (heard, not written)`;
 const stopAll=()=>{if(mic){mic.stop();mic=null}clearInterval(timer);timer=null};
 const end=()=>{
  if(xm){o.done(res);return}
  guard=false;const sc=res.filter(x=>x&&typeof x.score=="number"),avg=sc.length?Math.round(10*sc.reduce((a,x)=>a+x.score,0)/sc.length)/10:null;
  if(o&&o.done&&res.some(x=>x!==undefined&&!(x&&x.skip)))o.done(avg==null?true:avg); // nothing answered = not done
  app.innerHTML=lsShell(o?o.eyebrow:"AI Training · Speaking",o?"Take an Interview":"Interview: "+(r.topic||""),`<div class="wc pr-sc"><b>${avg==null?"–":avg+" / 5"}</b><span class="muted">${avg==null?"no answers were checked":"AI estimate for the "+sc.length+" answers (content and language, not pronunciation)"}</span></div>
  <div class="lc">${Q.map((q,j)=>`<div class="in-row" style="cursor:default"><span class="in-tx"><b>${esc(qText(q,j))}</b><span>${res[j]&&res[j].skip?"skipped · 0 / 5":res[j]&&typeof res[j].score=="number"?res[j].score+" / 5":"not checked"}</span></span></div>`).join("")}</div>
  <div class="row" style="margin:0;gap:10px"><button class="btn alt" id="asb">Back</button><button class="btn" id="asn">${o?"Try again":"New interview"}</button></div>`);
  document.getElementById("asb").onclick=goBack;document.getElementById("asn").onclick=again;
 };
 const draw=(state,ans,fb)=>{
  if(tok!==GEN)return;if(i>=Q.length){end();return}
  const q=Q[i],hide=say&&state!="fb"&&!q.read; // q.read: the recording of this question is missing, so it is shown
  app.innerHTML=lsShell(o?o.eyebrow:"Interview · "+(r.topic||""),`Question ${i+1} of ${Q.length}`,`<div class="pb"><i style="width:${100*i/Q.length}%"></i></div>
  ${o&&o.intro&&i==0&&!state?`<p class="muted" style="margin:0">${esc(o.intro)}${say&&!o.tts?" The first recording starts with the directions.":""}</p>`:""}
  ${o&&!o.tts&&!say?`<div class="wc warn"><p style="margin:0">The recording didn't play.${q.q?" The question is shown instead.":" Check your connection and try again."}</p></div>`:""}
  ${o&&q.read?`<p class="muted" style="margin:0">This question has no recording, so read it instead.</p>`:""}
  <div class="wc" style="display:flex;align-items:center;gap:14px">${(say||o)&&!q.read?`<button class="pr-play" id="asp" aria-label="Hear the question"${xm&&heard[i]&&say?" disabled":""}>${ico("sound")}</button>`:""}<div style="flex:1"><p style="margin:0" id="asq" class="${hide?"muted":""}">${hide?"Tap to hear the question. In the exam you can't read it.":esc(qText(q,i))}</p>${hide&&q.q&&!xm?`<button class="lnk" id="asw" style="padding:4px 0 0">Show the question</button>`:""}</div></div>
  ${state=="rec"?`<div class="wc"><div style="display:flex;justify-content:space-between"><span class="muted">Speak now</span><b class="timer" id="astm">0:${AS_SECS}</b></div><p style="margin:8px 0 0" id="ast"></p></div>`:""}
  ${state=="type"?`<form id="asf" class="pr-tf"><label for="asi" class="muted">${rec?"Check the text and fix it if the phone misheard you":"Say your answer aloud (45 seconds), then type what you said"}</label><textarea id="asi" class="pr-in pr-ta" rows="5" maxlength="2000" spellcheck="false"></textarea></form>`:""}
  ${state=="wait"?`<div class="wc"><p style="margin:0 0 8px">${esc(ans)}</p><p class="muted" style="margin:0" role="status">The AI is listening to your answer…</p></div>`:""}
  ${state=="fb"?asFb(ans,fb,q):""}
  <div class="row" style="margin:0;gap:10px">${state=="rec"?`<button class="btn" id="asd">Done</button>`:state=="type"?`<button class="lnk" id="ask">Skip</button><button class="btn" id="asc">${xm?i+1<Q.length?"Next question":"Finish":"Get AI feedback"}</button>`:state=="fb"?`<button class="btn" id="asx">${i+1<Q.length?"Next question":"See results"}</button>`:state=="wait"?"":`<button class="lnk" id="ask">Skip</button>${rec?`<button class="btn" id="asr">${ico("mic")}Start answering</button>`:`<button class="btn" id="ast2">Write my answer</button>`}`}</div>`);
  const p=document.getElementById("asp");if(p)p.onclick=()=>{if(xm){p.disabled=true;heard[i]=1}q.audio&&o?spPlay(q.audio,ok=>{if(!ok&&tok===GEN){say=false;draw(state,ans,fb)}}):lsSpeak([{s:0,t:q.q}],[{g:"f"}])};
  const w=document.getElementById("asw");if(w)w.onclick=()=>{document.getElementById("asq").textContent=q.q;document.getElementById("asq").classList.remove("muted");w.remove()};
  const rr=document.getElementById("asr");if(rr)rr.onclick=()=>{
   try{speechSynthesis.cancel()}catch(e){}if(o)spStop();
   let txt="",left=AS_SECS;draw("rec");const end2=()=>{stopAll();setTimeout(()=>{const e=document.getElementById("ast");const v=(txt||(e?e.textContent:"")).trim();draw("type",v);const a=document.getElementById("asi");if(a)a.value=v},400)};
   mic=lsListen((f,inter)=>{txt=f;const e=document.getElementById("ast");if(e)e.textContent=(f+" "+inter).trim()},()=>{stopAll();draw("type","")});
   timer=setInterval(()=>{if(tok!==GEN){stopAll();return}left--;const t=document.getElementById("astm");if(t)t.textContent=fmt(Math.max(0,left));if(left==10)srSay("10 seconds left");if(left<=0)end2()},1000);
   document.getElementById("asd").onclick=end2};
  const t2=document.getElementById("ast2");if(t2)t2.onclick=()=>draw("type","");
  const next=()=>{i++;if(xm)o.step(i,res);draw("")};
  const c=document.getElementById("asc");if(c)c.onclick=async()=>{
   const a=document.getElementById("asi").value.replace(/\s+/g," ").trim();
   if(lsWords(a).length<5){document.getElementById("asi").focus();srSay("Say or write a bit more first");return}
   if(xm){res[i]={a:a.slice(0,2000)};next();return}
   draw("wait",a);
   try{const f=await callAI({task:"speakcheck",question:(q.q||(o&&o.ask?o.ask(q):"")).slice(0,500),answer:a.slice(0,2000),lang:typeof grRu=="function"&&grRu()?"ru":"en"});if(!f||!f.feedback)throw new Error("empty");res[i]=f;if(tok===GEN)draw("fb",a,f)}
   catch(e){if(tok!==GEN)return;res[i]=null;draw("fb",a,{err:e&&e.message=="limit"?"Today's AI allowance is used up, so this answer wasn't checked. Compare it with the sample answer.":"The AI check isn't available right now. Compare your answer with the sample answer."})}
  };
  const sk=document.getElementById("ask");if(sk)sk.onclick=()=>{stopAll();if(o)res[i]={score:0,skip:1};next()}; // saved tests: a skipped question counts as 0
  const nx=document.getElementById("asx");if(nx){nx.onclick=next;nx.focus({preventScroll:true})}
 };
 guard=xm?"full exam":"exercise";draw("");
}
function asFb(ans,f,q){
 return `<div class="wc"><p class="eyebrow" style="margin-top:0">WHAT YOU SAID</p><p style="margin:0">${esc(ans)}</p></div>
 ${f.err?`<div class="pr-fb amb" role="status"><span>${esc(f.err)}</span></div>`:`<div class="wc"><p class="eyebrow" style="margin-top:0">AI FEEDBACK</p><span class="big">${esc(String(f.score))} / 5</span><p class="muted" style="font-size:14px;margin:4px 0 10px">An estimate from the words only. Pronunciation and fluency are not scored.</p><p style="margin:0">${esc(f.feedback)}</p>${f.better?`<details class="ga" style="margin:10px 0 0"><summary>A stronger version of your answer</summary><p style="margin:6px 0 0">${esc(f.better)}</p></details>`:""}</div>`}
 ${q.sample?`<details class="wc"><summary>Sample answer</summary><p style="margin:8px 0 0">${wrap(q.sample)}</p><button class="lnk" onclick="sayWord(this.dataset.t)" data-t="${esc(q.sample)}">${inIcon("sound")} Listen to it</button></details>`:""}`;
}
