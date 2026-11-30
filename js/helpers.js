// Small helpers used everywhere: the main screen area (app), safe text (esc), menu cards, "Coming soon".
const app=document.getElementById("app");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");

// Menu card: ic is an icon name, or a number (shown big and bold instead of an icon)
const mcard=(attrs,ic,title,desc,cls)=>`<button class="mc${cls||""}" ${attrs}><span class="mb">${/^\d+$/.test(ic)?`<b class="mn">${ic}</b>`:`<svg class="mi" aria-hidden="true"><use href="#i-${ic}"/></svg>`}</span><span class="mt"><span class="mh">${esc(title)}</span>${desc?`<span class="md">${esc(desc)}</span>`:""}</span><svg class="ma" aria-hidden="true"><use href="#i-go"/></svg></button>`;
const acard=(id,ic,t,d,n)=>`<button class="mc ac" id="${id}"><span class="mb"><svg class="mi" aria-hidden="true"><use href="#i-${ic}"/></svg></span><span class="mt"><span class="mh">${t}</span><span class="md">${d}</span></span><b class="cnt">${n}</b><svg class="ma" aria-hidden="true"><use href="#i-go"/></svg></button>`;
function soonPage(){app.innerHTML=`<h1>Coming soon</h1><div class="card">This part of the app is coming soon.</div><div class="row"><button class="btn alt" id="bk">Back</button></div>`;document.getElementById("bk").onclick=goBack}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function comingSoon(b){
 if(b.dataset.cs)return;
 const t=b.innerHTML;b.dataset.cs="1";b.textContent="Coming soon";
 setTimeout(()=>{b.innerHTML=t;delete b.dataset.cs},1500);
}
