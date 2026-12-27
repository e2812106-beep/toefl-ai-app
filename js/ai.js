// Talks to the Cloudflare Worker (AI, accounts, saving). Every request to the Worker goes through callAI().
// How long to wait for an answer before giving up (seconds): cloud load/save and sign-in are quick; making a new
// reading task (Train text) and checking writing can take a while; everything else is in between.
const AI_WAIT={load:20,save:20,login:20,ctw:90,daily_short:90,daily_long:90,academic:120,email:90,discussion:90,writegen:90,listengen:90,speakgen:90,speakcheck:60,summary:90};
async function callAI(payload){
 if(!AI_URL||AI_URL.startsWith("PASTE"))throw new Error("na");
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),(AI_WAIT[payload.task]||45)*1000);
 let r;
 try{r=await fetch(AI_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(ACC&&!payload.code?{...payload,code:ACC.code}:payload),signal:stop.signal})}
 catch(e){clearTimeout(timer);throw new Error(stop.signal.aborted?"timeout":"network")} // no answer in time, or no connection
 try{
  if(r.status===401&&ACC&&payload.task!=="login"){endSession("Your code is no longer valid. Please sign in again.");throw new Error("auth")}
  if(!r.ok){
   let j=null;try{j=await r.json()}catch(e){}
   if(r.status===429&&j&&j.error==="daily limit"){noteQuota(j);limitDialog();throw new Error("limit")}
   const er=new Error("http "+r.status);er.detail=j&&(j.detail||j.error)?String(j.detail||j.error):"";throw er;
  }
  let j;try{j=await r.json()}catch(e){throw new Error(stop.signal.aborted?"timeout":"bad reply")} // the answer was cut off or isn't JSON
  noteQuota(j);return j;
 }finally{clearTimeout(timer)}
}
const askAI=(word,ctx)=>callAI({task:"lookup",word,context:ctx});
