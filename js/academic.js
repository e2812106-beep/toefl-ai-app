// Academic word list (content comes from academic-words.json) and "Mark as learned".
// ===== ACADEMIC VOCABULARY =====
let AW=null;
let AL={};try{const a=JSON.parse(localStorage.getItem("toefl_academic")||"{}");if(a&&a.learned&&typeof a.learned=="object"&&!Array.isArray(a.learned))AL=a.learned}catch(e){}
const saveAL=()=>{try{localStorage.setItem("toefl_academic",JSON.stringify({learned:AL}))}catch(e){}changed()};
const isL=id=>Object.prototype.hasOwnProperty.call(AL,id);
async function loadAcad(){
 if(AW)return AW;
 const r=await fetch("academic-words.json?v=3");
 if(!r.ok)throw new Error("http "+r.status);
 const j=await r.json();
 if(!j||!Array.isArray(j.words))throw new Error("bad data");
 return AW=j.words;
}
function acad(){rs("acad");
 app.innerHTML=`<h1>Academic list</h1><p class="muted">Study the academic word list for the TOEFL.</p>${mcard('id="ap"',"play","Start practice","Test yourself on the words")}${mcard('id="ae"',"list","Explore the word list","Browse word families by sublist")}<div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 document.getElementById("ap").onclick=e=>comingSoon(e.currentTarget);
 document.getElementById("ae").onclick=()=>go(acadLists);
 document.getElementById("bk").onclick=goBack;
}
function acadLists(){rs("acadLists");
 const tok=GEN;
 app.innerHTML=`<h1>Word list</h1><div class="card" style="font-size:15px">Below are the words in the Academic Word List. The list contains 570 word families which frequently appear in academic texts. The 570 word families of the AWL are divided into 10 lists (called sublists) according to how frequent they are. Sublist 1 has the most frequent word families, sublist 2 the next most frequent word families, up to sublist 10, which has the least frequent. Each sublist contains 60 word families, except for sublist 10, which only has 30.</div><div style="margin:0 0 16px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b>Your progress</b><span class="muted" id="apt">\u2026</span></div><div role="progressbar" aria-label="Academic vocabulary progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="apb" style="height:12px;margin-top:8px;background:var(--surface);border:1px solid var(--line);border-radius:999px;overflow:hidden"><div id="apf" style="width:0;height:100%;background:var(--teal);transition:width .6s ease"></div></div></div>${[1,2,3,4,5,6,7,8,9,10].map(n=>mcard(`data-n="${n}"`,String(n),"Sublist "+n,"",n<=3?"":" dim")).join("")}<div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 app.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>+b.dataset.n<=3?go(()=>acadList(+b.dataset.n)):comingSoon(b));
 document.getElementById("bk").onclick=goBack;
 loadAcad().then(()=>{
  const t=document.getElementById("apt"),f=document.getElementById("apf");
  if(tok!==GEN||!t||!f)return;
  const tot=AW.length,c=AW.filter(w=>isL(w.id)).length,p=tot?100*c/tot:0;
  t.textContent=c+" out of "+tot+" learned";
  document.getElementById("apb").setAttribute("aria-valuenow",Math.round(p));
  requestAnimationFrame(()=>{f.style.width=c?"max(6px,"+p+"%)":"0"});
 }).catch(()=>{const t=document.getElementById("apt");if(tok===GEN&&t)t.textContent="\u2014"});
}
async function acadList(n){
 const tok=GEN;
 app.innerHTML=`<h1>Sublist ${n}</h1><div class="card"><span class="muted">Loading\u2026</span></div>`;
 try{await loadAcad()}catch(e){
  if(tok!==GEN)return;
  app.innerHTML=`<h1>Sublist ${n}</h1><div class="card warn">Couldn't load the word list. Check your connection and try again.</div><div class="row"><button class="btn alt" id="bk">Back</button></div>`;
  document.getElementById("bk").onclick=goBack;return;
 }
 if(tok!==GEN)return;
 const ws=AW.filter(w=>w.sublist==n);
 const rel=w=>{const r=w.forms.filter(f=>f.w.toLowerCase()!=w.word.toLowerCase()).map(f=>f.w);return r.length?`<span class="muted" style="display:block;font-size:14px">${esc(r.slice(0,4).join(", ")+(r.length>4?", \u2026":""))}</span>`:""};
 app.innerHTML=`<h1>Sublist ${n}</h1><p class="muted">${ws.length} word families. Tap a word to see the full entry.</p>${ws.map((w,k)=>`<button class="opt" data-k="${k}"><span style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="display:block"><b style="font-size:18px">${esc(w.word)}</b>${isL(w.id)?' <span class="ok" role="img" aria-label="Learned">\u2713</span>':""} <span class="muted">${esc(w.pos)}</span><span style="display:block">${esc(w.ru)}</span>${rel(w)}</span><span style="color:var(--teal);font-size:26px" aria-hidden="true">\u203A</span></span></button>`).join("")}<div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>go(()=>acadWord(n,+b.dataset.k)));
 document.getElementById("bk").onclick=goBack;
}
function acadWord(n,k){
 const ws=(AW||[]).filter(w=>w.sublist==n),w=ws[k];
 if(!w){swap(()=>acadList(n));return}
 scrollTo(0,0);
 const fam=w.forms.map(f=>`<div style="padding:8px 0;border-top:1px solid var(--line)"><b>${esc(f.w)}</b> <span class="muted">${esc(f.pos)}</span>${f.w.toLowerCase()==w.word.toLowerCase()?' <span class="ok">\u00B7 main word</span>':""}${f.ru?`<div>${esc(f.ru)}</div>`:""}</div>`).join("");
 app.innerHTML=`<h1 style="margin-bottom:4px">${esc(w.word)}</h1><p style="margin:0 0 12px"><span class="muted">Sublist ${n} \u00B7 ${esc(cap(w.pos))}</span><br><span id="als" class="muted">Not learned</span></p>
 <div class="card"><div class="muted">Meaning</div><div class="tr" style="font:700 20px Inter,system-ui,sans-serif;color:var(--teal)">${esc(w.ru)}</div></div>
 <div class="card"><div class="muted">Definition</div><p style="margin:4px 0 0">${esc(w.def)}</p></div>
 <div class="card"><div class="muted">${w.examples.length>1?"Examples":"Example"}</div>${w.examples.map(x=>`<p style="margin:8px 0 0">${wrap(x)}</p>`).join("")}</div>
 <div class="card"><div class="muted" style="margin-bottom:4px">Word family</div>${fam}</div>
 <div class="row"><button class="btn alt" id="ml">Mark as learned</button><button class="btn" id="nx" ${k>=ws.length-1?"disabled":""}>Next word \u203A</button></div>
 <div class="row"><button class="btn alt" id="bk">Back to the list</button></div>`;
 document.getElementById("nx").onclick=()=>swap(()=>acadWord(n,k+1));
 document.getElementById("bk").onclick=goBack;
 const st=document.getElementById("als"),ml=document.getElementById("ml");
 const paint=()=>{const L=isL(w.id);st.textContent=L?"Learned \u2713":"Not learned";st.className=L?"ok":"muted";ml.textContent=L?"Learned \u2713":"Mark as learned";ml.style.borderColor=L?"var(--teal)":"";ml.style.color=L?"var(--teal)":"";ml.setAttribute("aria-pressed",L)};
 ml.onclick=()=>{if(isL(w.id)){delete AL[w.id];SY.ad[w.id]=Date.now()}else AL[w.id]=Date.now();saveAL();paint()};
 paint();
}

