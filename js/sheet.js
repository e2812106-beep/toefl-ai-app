// Loads the saved Reading tests from tests/reading.json. If that fails, there are no Reading tests,
// and the Reading screens show the error (D.error) with a "Try again" button.
// ===== LOADER =====
let ALL={tasks:[],q:[]};
let D={tasks:[],q:[]};
// The app waits at most this long for the test file. After that, it starts without the Reading tests and shows an error.
const SHEET_WAIT_SECONDS=8;
// Reads a tests JSON file ({tasks:[...], questions:[...]}). Every value is turned into trimmed text,
// so the checks below can treat every field the same way.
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
   // Two more checks, so a typo can't make a question that can't be answered:
   // an "insert" passage needs the markers {A} {B} {C} {D}, each exactly once, and a "sentence" answer must be
   // exactly one sentence of the passage, as the test screen splits it (sentencesOf in js/helpers.js).
   const tx=(tasks.find(t=>t.id==r.task_id)||{}).text||"";
   if(kind=="insert"&&!["A","B","C","D"].every(m=>tx.split("{"+m+"}").length==2))throw new Error("reading.json, question "+(i+1)+" ("+r.task_id+"): an insert question needs {A} {B} {C} {D} in its passage, each exactly once.");
   if(kind=="sentence"&&!sentencesOf(tx).flat().some(x=>x.trim()==r.correct))throw new Error("reading.json, question "+(i+1)+" ("+r.task_id+"): the correct sentence is not exactly one sentence of the passage.");
   return {task:r.task_id,q:r.question,opts:o,kind,correct:kind=="sentence"?r.correct:r.correct.toUpperCase()}});
  ALL={tasks,q};
 }catch(e){D.error=stop.signal.aborted?"The Reading tests took too long to load. Check your internet connection and try again.":e.message||"Could not load the Reading tests."}
 finally{clearTimeout(timer)}
}
