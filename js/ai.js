// Talks to the Cloudflare Worker (AI, accounts, saving). Every request to the Worker goes through callAI().
async function callAI(payload){
 if(!AI_URL||AI_URL.startsWith("PASTE"))throw new Error("na");
 const r=await fetch(AI_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(ACC&&!payload.code?{...payload,code:ACC.code}:payload)});
 if(r.status===401&&ACC&&payload.task!=="login"){endSession("Your code is no longer valid. Please sign in again.");throw new Error("auth")}
 if(!r.ok){
  let j=null;try{j=await r.json()}catch(e){}
  if(r.status===429&&j&&j.error==="daily limit"){noteQuota(j);limitDialog();throw new Error("limit")}
  const er=new Error("http "+r.status);er.detail=j&&(j.detail||j.error)?String(j.detail||j.error):"";throw er;
 }
 const j=await r.json();noteQuota(j);return j;
}
const askAI=(word,ctx)=>callAI({task:"lookup",word,context:ctx});
