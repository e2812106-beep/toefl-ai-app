// Loads the saved Reading tests from tests/reading.json. Falls back to the built-in tests if that fails.
// parseCSV() is no longer used by the app; it is kept in case tests are ever imported from a CSV again.
// ===== LOADER =====
function parseCSV(t){const rows=[];let r=[],c="",q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}else if(ch=='"')q=true;else if(ch==","){r.push(c);c="" }else if(ch=="\n"){r.push(c);rows.push(r);r=[];c=""}else if(ch!="\r")c+=ch}
 if(c||r.length){r.push(c);rows.push(r)}
 const h=rows.shift().map(s=>s.trim().toLowerCase());
 return rows.filter(x=>x.some(Boolean)).map(x=>Object.fromEntries(h.map((k,i)=>[k,(x[i]||"").trim()])))}
const BUILTIN={tasks:[...SAMPLE_TASKS.map(t=>({...t,test:"Test 1"})),...T2_TASKS.map(t=>({...t,test:"Test 2"}))],q:[...SAMPLE_Q,...T2_Q]};
let ALL=BUILTIN;
let D={tasks:[],q:[],source:"builtin"};
// The app waits at most this long for the test file. After that, it starts with the built-in tests.
const SHEET_WAIT_SECONDS=8;
// Reads a tests JSON file ({tasks:[...], questions:[...]}). Every value is turned into trimmed text,
// exactly like the old Google Sheet rows, so the checks below work the same way.
const rowsOf=list=>(Array.isArray(list)?list:[]).map(r=>Object.fromEntries(Object.entries(r||{}).map(([k,v])=>[k.trim().toLowerCase(),v==null?"":String(v).trim()])));
async function getTests(file,signal){
 const r=await fetch(file,{signal});
 if(!r.ok)throw new Error("Could not load "+file.split("?")[0]+" (error "+r.status+").");
 let j;try{j=await r.json()}catch(e){throw new Error(file.split("?")[0]+" is not valid JSON. Check for a missing comma or quote.")}
 return {tasks:rowsOf(j.tasks),questions:rowsOf(j.questions)};
}
async function load(){
 if(!CFG.file)return;
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),SHEET_WAIT_SECONDS*1000);
 try{
  const J=await getTests(CFG.file,stop.signal);
  const tasks=J.tasks.map((r,i)=>{
   const type=(r.type||"").toLowerCase();
   if(!r.task_id||!["ctw","daily","academic"].includes(type)||!r.text)throw new Error("reading.json, task "+(i+1)+": needs task_id, text and a type of ctw, daily or academic.");
   if(type=="ctw"&&!/\w+\[\w+\]/.test(r.text))throw new Error("reading.json, task "+(i+1)+" ("+r.task_id+"): a ctw text needs hidden letters in brackets, like inves[tigate].");
   return {id:r.task_id,test:r.test_id||"",module:r.module,level:(r.level||"all").toLowerCase(),type,title:r.title,text:r.text}});
  const ids=tasks.map(t=>t.id);
  const q=J.questions.map((r,i)=>{
   const kind=(r.type||"").toLowerCase(),o=kind=="insert"?["At [A]","At [B]","At [C]","At [D]"]:[r.option_a,r.option_b,r.option_c,r.option_d];if(kind=="sentence")o.fill("-");
   if(!ids.includes(r.task_id)||!r.question||o.some(x=>!x)||(kind=="sentence"?!r.correct:!/^[ABCD]$/i.test(r.correct)))throw new Error("reading.json, question "+(i+1)+": needs a task_id that exists in tasks, a question, four options and a correct letter (A–D).");
   return {task:r.task_id,q:r.question,opts:o,kind,correct:kind=="sentence"?r.correct:r.correct.toUpperCase()}});
  ALL={tasks,q};D.source="file";
 }catch(e){D.error=stop.signal.aborted?"The test file took too long to load. Showing the built-in tests instead.":e.message||"Could not load the tests. Showing the built-in tests instead."}
 finally{clearTimeout(timer)}
}
