// Moving between screens (go, swap, goBack) and the browser/phone Back button.
// ===== NAVIGATION (browser back button) =====
let R=[],idx=0,guard=false,ign=0,GEN=0;
// WH[i] = the screen key (rs in js/main.js) of history step i. A new screen keeps the key of the one it was opened from until it sets its own. Used by twOn (js/words.js).
const WH=[];
const goBack=()=>history.back();
function go(fn){R.length=idx+1;R.push(fn);idx++;WH[idx]=WH[idx-1];history.pushState({i:idx},"");guard=false;GEN++;closePop();fn()}
function swap(fn){R[idx]=fn;guard=false;GEN++;closePop();fn()}
 function toExams(){let k=-1;for(let i=idx-1;i>=0;i--)if(R[i]===examMenu){k=i;break}k>=0?history.go(k-idx):go(examMenu)}
// "Leave this test?" A Reading or Listening test can also be saved to continue later (runSave in js/exam.js):
// "Save and leave" keeps it, "Leave without saving" also removes an older saved copy of the same test.
function leaveDialog(target){
 const old=document.getElementById("ov");if(old)old.remove();
 const label=guard||"exercise",o=document.createElement("div");o.id="ov";o.className="ov";
 const fx=typeof fxOn=="function"&&fxOn(); // a Full Exam is always saved (js/full-exam.js)
 const can=!fx&&typeof runCan=="function"&&runCan(),other=can&&runGet(S.sec),rep=other&&other.name!==S.name?other.test:"";
 o.innerHTML=fx?`<div class="card" role="dialog" aria-modal="true" aria-labelledby="lvh"><b id="lvh">Pause the Full Exam?</b><p style="margin:6px 0 12px">Your exam is saved. You can continue later from here, with the time you have left.</p><div style="display:flex;flex-direction:column;gap:8px"><button class="btn" id="save">Save and leave</button><button class="btn alt" id="stay">Stay</button></div></div>`
  :can?`<div class="card" role="dialog" aria-modal="true" aria-labelledby="lvh"><b id="lvh">Leave this test?</b><p style="margin:6px 0 12px">Save it to continue later from this question, with the time you have left.${rep?` This replaces your paused ${esc(rep)}.`:""}</p><div style="display:flex;flex-direction:column;gap:8px"><button class="btn" id="save">Save and leave</button><button class="btn alt" id="leave">Leave without saving</button><button class="btn alt" id="stay">Stay</button></div></div>`
  :`<div class="card" role="dialog" aria-modal="true" aria-labelledby="lvh"><b id="lvh">Leave this ${label}?</b><p style="margin:6px 0 12px">Your progress will be lost.</p><div class="row" style="margin:0"><button class="btn alt" id="stay">Stay</button><button class="btn" id="leave">Leave</button></div></div>`;
 document.body.appendChild(o);
 const out=()=>{o.remove();stopTick();if(S.live&&S.sec=="listening"&&typeof lStop=="function")lStop();S.live=false;guard=false;GEN++;R[idx]=null;history.go(target-idx)};
 document.getElementById("stay").onclick=()=>o.remove();
 // Keyboard and screen readers: start on the first button, keep Tab inside the box, Escape = Stay.
 const bs=[...o.querySelectorAll("button")];bs[0].focus();
 o.addEventListener("keydown",e=>{if(e.key=="Escape"){o.remove();return}if(e.key!="Tab")return;const i=bs.indexOf(document.activeElement),n=e.shiftKey?(i<=0?bs.length-1:i-1):(i+1)%bs.length;e.preventDefault();bs[n].focus()});
 if(!fx)document.getElementById("leave").onclick=()=>{if(can&&other&&other.name===S.name)runPut(S.sec,null);out()};
 if(can)document.getElementById("save").onclick=()=>{runSave();out()};
 if(fx)document.getElementById("save").onclick=()=>{if(runCan())runSave();else fxSnap();out()};
}
// If the page is closed or reloaded during a Reading or Listening test, it is saved as paused, so nothing is lost.
window.addEventListener("pagehide",()=>{if(typeof runCan=="function"&&runCan())runSave()});
window.addEventListener("popstate",e=>{
 if(ign){ign--;return}
 if(!ACC){login();return}
 const i=(e.state&&e.state.i)||0;
 if(guard&&i!==idx){ign=1;history.go(idx-i);leaveDialog(i);return}
 idx=i;guard=false;GEN++;closePop();
 const ov=document.getElementById("ov");if(ov)ov.remove();
 (R[i]||(R[i]=home))();
});
