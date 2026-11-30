// Moving between screens (go, swap, goBack) and the browser/phone Back button.
// ===== NAVIGATION (browser back button) =====
let R=[],idx=0,guard=false,ign=0,GEN=0;
const goBack=()=>history.back();
function go(fn){R.length=idx+1;R.push(fn);idx++;history.pushState({i:idx},"");guard=false;GEN++;closePop();fn()}
function swap(fn){R[idx]=fn;guard=false;GEN++;closePop();fn()}
 function toExams(){let k=-1;for(let i=idx-1;i>=0;i--)if(R[i]===examMenu){k=i;break}k>=0?history.go(k-idx):go(examMenu)}
function leaveDialog(target){
 const old=document.getElementById("ov");if(old)old.remove();
 const label=guard||"exercise",o=document.createElement("div");o.id="ov";o.className="ov";
 o.innerHTML=`<div class="card"><b>Leave this ${label}?</b><p style="margin:6px 0 12px">Your progress will be lost.</p><div class="row" style="margin:0"><button class="btn alt" id="stay">Stay</button><button class="btn" id="leave">Leave</button></div></div>`;
 document.body.appendChild(o);
 document.getElementById("stay").onclick=()=>o.remove();
 document.getElementById("leave").onclick=()=>{o.remove();clearInterval(S.tick);guard=false;GEN++;R[idx]=null;history.go(target-idx)};
}
window.addEventListener("popstate",e=>{
 if(ign){ign--;return}
 if(!ACC){login();return}
 const i=(e.state&&e.state.i)||0;
 if(guard&&i!==idx){ign=1;history.go(idx-i);leaveDialog(i);return}
 idx=i;guard=false;GEN++;closePop();
 const ov=document.getElementById("ov");if(ov)ov.remove();
 (R[i]||(R[i]=home))();
});
