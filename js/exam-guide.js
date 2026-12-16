// The TOEFL Exam guide (content comes from exam-guide.json).
 // ===== EXAM GUIDE =====
let GD=null;
async function loadGuide(){
 if(GD)return GD;
 const r=await fetch("exam-guide.json?v=5");
 if(!r.ok)throw new Error("http "+r.status);
 const j=await r.json();
 if(!j||!j.intro||!Array.isArray(j.sections))throw new Error("bad data");
 return GD=j;
}
const GICON={reading:"book",listening:"head",writing:"pencil",speaking:"mic"};
const GGO={
 saved:["folder","Saved tests","Real timed practice",()=>go(savedTests)],
 train:["ai","AI Training \u00B7 Reading","New AI reading tasks in the exam format",aiReading],
 acad:["grad","Academic list","Word families common in academic texts",()=>go(acad)],
 sentence:["pencil","Build a Sentence","Put mixed-up words in order, 10 tests",()=>go(bsMenu)],
 email:["mail","Write an E-mail","10 e-mail tasks with sample answers and AI feedback",()=>go(emMenu)],
 discussion:["chat","Academic Discussion","Answer a professor's question in about 120 words",()=>go(dsMenu)],
 templates:["list","Writing templates","Outlines for the e-mail and discussion tasks",()=>go(wtPage)],
 listen:["head","Listening tests","Full timed tests with audio",()=>go(listenTests)],
 ailisten:["ai","AI Training \u00B7 Listening","New AI listening tasks in the exam format",aiListening],
 speak:["mic","Speaking tests","Listen and Repeat plus an interview",()=>go(speakTests)],
 aispeak:["ai","AI Training \u00B7 Speaking","New AI speaking tasks with feedback",aiSpeaking],
 sptpl:["list","Speaking templates","Outlines for the interview questions",()=>go(stPage)]
};
const gli=a=>a.map(i=>`<li>${esc(i)}</li>`).join("");
function gblock(b){
 const x=b.x;
 if(b.t=="p")return `<p>${esc(x)}</p>`;
 if(b.t=="h")return `<h3>${esc(x)}</h3>`;
 if(b.t=="ul")return `<ul>${gli(x)}</ul>`;
 if(b.t=="ex")return `<div class="gx">${esc(x)}</div>`;
 if(b.t=="ans")return `<details class="ga"><summary>Show answer</summary><p>${esc(x)}</p></details>`;
 if(b.t=="note")return `<div class="gn">${esc(x)}</div>`;
 if(b.t=="tips")return `<div class="gtip"><b>Tips</b><ul>${gli(x)}</ul></div>`;
 if(b.t=="go"&&GGO[b.to])return `<p><button class="btn alt" data-go="${esc(b.to)}">${esc(x)}</button></p>`;
 return "";
}
function guideFail(){
 app.innerHTML=`<h1>Exam guide</h1><div class="card warn">Couldn't load the guide. Check your connection and try again.</div><div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 document.getElementById("bk").onclick=goBack;
}
async function guide(){rs("guide");
 const tok=GEN;
 app.innerHTML=`<h1>Exam guide</h1><div class="card"><span class="muted">Loading\u2026</span></div>`;
 let g;try{g=await loadGuide()}catch(e){if(tok===GEN)guideFail();return}
 if(tok!==GEN)return;
 const n=g.intro;
 app.innerHTML=`<h1>${esc(n.title)}</h1><p class="gi">${esc(n.text)}</p><p class="muted" style="font-size:14px">${esc(n.meta)}</p>
 <div class="gg">${g.sections.map((s,i)=>`<button class="gc" data-i="${i}"><span class="mb"><svg class="mi" aria-hidden="true"><use href="#i-${GICON[s.id]||"book"}"/></svg></span><span class="mh">${String(i+1).padStart(2,"0")}. ${esc(s.title)}</span><span class="md">${esc(s.desc)}</span></button>`).join("")}</div>
 <h2 class="gh">Exam at a glance</h2><div class="card">${n.glance.map(r=>`<div class="gq"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join("")}<p class="muted" style="font-size:14px;margin:10px 0 0">${esc(n.glanceNote)}</p></div>
 <h2 class="gh">How the score works</h2><div class="card"><p style="margin:0">${esc(n.score)}</p></div>
 <h2 class="gh">How to use this guide</h2><div class="card"><p style="margin:0">${esc(n.use)}</p></div>
 <div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 app.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;go(()=>guideSec(i))});
 document.getElementById("bk").onclick=goBack;
}
async function guideSec(i,op){rs("guide"); // op = number of a part to open (optional)
 const tok=GEN;
 let g;try{g=await loadGuide()}catch(e){if(tok===GEN)guideFail();return}
 if(tok!==GEN)return;
 const s=g.sections[i];
 if(!s){swap(guide);return}
 scrollTo(0,0);
 const nx=g.sections[i+1],pr=s.practice||{go:[]};
 app.innerHTML=`<div class="hd"><span class="mb"><svg class="mi" aria-hidden="true"><use href="#i-${GICON[s.id]||"book"}"/></svg></span><h1>${esc(s.title)}</h1></div><p class="eyebrow">SECTION ${String(i+1).padStart(2,"0")} \u00B7 ${esc(s.time.toUpperCase())}</p>
 <div class="card">${s.quick.map(q=>`<div class="gq"><b>${esc(q[0])}</b><span>${esc(q[1])}</span></div>`).join("")}</div>
 ${s.parts.map((p,k)=>`<details class="gd"${p.open||k===op?" open":""}${k===op?' id="gop"':""}><summary>${esc(p.h)}</summary><div class="gb">${p.b.map(gblock).join("")}</div></details>`).join("")}
 <h2 class="gh">Practice</h2>${pr.text?`<p class="muted">${esc(pr.text)}</p>`:""}${(pr.go||[]).filter(k=>GGO[k]).map(k=>mcard(`data-go="${k}"`,GGO[k][0],GGO[k][1],GGO[k][2])).join("")}
 <div class="row"><button class="btn alt" id="bk">Back to the guide</button>${nx?`<button class="btn" id="nx">Next: ${esc(nx.title)} \u203A</button>`:""}</div>`;
 app.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>GGO[b.dataset.go][3]());
 document.getElementById("bk").onclick=goBack;
 if(nx)document.getElementById("nx").onclick=()=>swap(()=>guideSec(i+1));
 const gop=document.getElementById("gop");if(gop)gop.scrollIntoView();
}
