// Loads the saved tests from the Google Sheet (CSV). Falls back to the built-in tests if that fails.
// ===== LOADER =====
function parseCSV(t){const rows=[];let r=[],c="",q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}else if(ch=='"')q=true;else if(ch==","){r.push(c);c="" }else if(ch=="\n"){r.push(c);rows.push(r);r=[];c=""}else if(ch!="\r")c+=ch}
 if(c||r.length){r.push(c);rows.push(r)}
 const h=rows.shift().map(s=>s.trim().toLowerCase());
 return rows.filter(x=>x.some(Boolean)).map(x=>Object.fromEntries(h.map((k,i)=>[k,(x[i]||"").trim()])))}
const BUILTIN={tasks:[...SAMPLE_TASKS.map(t=>({...t,test:"Test 1"})),...T2_TASKS.map(t=>({...t,test:"Test 2"}))],q:[...SAMPLE_Q,...T2_Q]};
let ALL=BUILTIN;
let D={tasks:[],q:[],source:"builtin"};
// The app waits at most this long for the Google Sheet. After that, it starts with the built-in tests.
const SHEET_WAIT_SECONDS=8;
async function load(){
 if(!(CFG.tasksUrl&&CFG.questionsUrl))return;
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),SHEET_WAIT_SECONDS*1000);
 try{
  const get=u=>fetch(u,{signal:stop.signal}).then(r=>r.text());
  const [tt,qt]=await Promise.all([get(CFG.tasksUrl),get(CFG.questionsUrl)]);
  const tasks=parseCSV(tt).map((r,i)=>{
   const type=(r.type||"").toLowerCase();
   if(!r.task_id||!["ctw","daily","academic"].includes(type)||!r.text)throw new Error("Tasks sheet, row "+(i+2)+": needs task_id, text and a type of ctw, daily or academic.");
   if(type=="ctw"&&!/\w+\[\w+\]/.test(r.text))throw new Error("Tasks sheet, row "+(i+2)+": a ctw text needs hidden letters in brackets, like inves[tigate].");
   return {id:r.task_id,test:r.test_id||"",module:r.module,level:(r.level||"all").toLowerCase(),type,title:r.title,text:r.text}});
  const ids=tasks.map(t=>t.id);
  const q=parseCSV(qt).map((r,i)=>{
   const kind=(r.type||"").toLowerCase(),o=kind=="insert"?["At [A]","At [B]","At [C]","At [D]"]:[r.option_a,r.option_b,r.option_c,r.option_d];if(kind=="sentence")o.fill("-");
   if(!ids.includes(r.task_id)||!r.question||o.some(x=>!x)||(kind=="sentence"?!r.correct:!/^[ABCD]$/i.test(r.correct)))throw new Error("Questions sheet, row "+(i+2)+": needs a task_id that exists in Tasks, a question, four options and a correct letter (A–D).");
   return {task:r.task_id,q:r.question,opts:o,kind,correct:kind=="sentence"?r.correct:r.correct.toUpperCase()}});
  ALL={tasks,q};D.source="sheet";
 }catch(e){D.error=stop.signal.aborted?"The Google Sheet took too long to load. Showing the built-in tests instead.":e.message||"Could not load the sheet. Showing the built-in tests instead."}
 finally{clearTimeout(timer)}
}

