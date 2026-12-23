// Remembers which saved exercises a student has already seen (2026-12-23), so that the Full Exam can choose new ones.
// Before this, the app only remembered finished tests: it forgot tasks from a Random exam or from a test left early.
//
// Saved in localStorage "toefl_seen" (synced as box "sn" in js/account.js). A "day" is the number of days since 1 January 1970.
// {r / l: {"2:Test 1:1all": [day, bits]}  Reading / Listening: edition : test : module + level. Bit n = the n-th task of that group in its file.
//  b / e / d: {"2:0": day}                Build a Sentence, E-mail, Discussion: "<edition>:<test index>" (wK in js/writing.js)
//  sr / si: {"2:0": day}                  Speaking: Listen and Repeat, Interview
//  fx: {"2:0:r": day}                   Full Exam: a part of an exam-only test was used, "<edition>:<test index>:<part>" (js/full-exam.js)
//  pt / pc: {"3": day}}                   8-week plan: the talk and the conversation of a topic
const seenAll=()=>lsObj("toefl_seen"),seenToday=()=>Math.floor(Date.now()/864e5),toDay=ms=>Math.max(1,Math.floor((ms||0)/864e5));
function seenPut(kind,key,val){const o=seenAll();o[kind]=o[kind]&&typeof o[kind]=="object"?o[kind]:{};
 if(JSON.stringify(o[kind][key])===JSON.stringify(val))return;o[kind][key]=val;lsSet("toefl_seen",JSON.stringify(o));xNote("sn")}
// Writing, Speaking and plan exercises: i = the test's index (or the plan topic's number for pt / pc)
const seenKey=(kind,i)=>kind=="pt"||kind=="pc"?String(i):wK(i);
const seenMark=(kind,i)=>seenPut(kind,seenKey(kind,i),seenToday());
// Reading and Listening tasks: t is a task from tests/reading.json (ALL) or tests/listening.json (LALL)
const seenSrc=t=>t.audio?(LALL?LALL.tasks:[]):ALL.tasks;
const seenGrp=t=>seenSrc(t).filter(x=>x.test===t.test&&x.module===t.module&&x.level===t.level);
const seenGK=t=>`${TED}:${t.test}:${t.module}${t.level}`;
let SNL=null; // the task marked last, so redrawing a question doesn't save again
function seenTask(t){
 if(!t||SNL===t)return;SNL=t;
 if(t.seen){seenMark(t.seen[0],t.seen[1]);return} // a plan recording used in a Full Exam
 const n=seenGrp(t).findIndex(x=>x.id===t.id);if(n<0||n>30)return;
 const k=t.audio?"l":"r",g=seenGK(t),v=(seenAll()[k]||{})[g],bits=Array.isArray(v)?v[1]:0;
 seenPut(k,g,[seenToday(),bits|1<<n]);
}
// The day a student last saw an exercise, or 0 = never. It also reads the older saved progress (finished and paused
// tests, writing and Speaking marks, drafts, the plan), so it knows about work done before this list existed.
function seenTaskDay(t,all){
 if(t.seen)return seenDay(t.seen[0],t.seen[1],all);
 const o=all||seenAll(),L=!!t.audio,v=(o[L?"l":"r"]||{})[seenGK(t)],n=seenGrp(t).findIndex(x=>x.id===t.id),m1=t.module=="1";
 let d=Array.isArray(v)&&n>=0&&v[1]&1<<n?v[0]:0;
 const nm=(L?"Listening \u00B7 ":"")+t.test;
 for(const x of P)if(x.name===nm&&pNow(x)&&(m1||t.level=="all"||t.level===x.level))d=Math.max(d,toDay(x.d));
 const r=runOf(L?"listening":"reading",t.test);if(r&&(m1||r.mod==2&&!r.mid&&(t.level=="all"||t.level===r.level)))d=Math.max(d,toDay(r.d));
 return d;
}
function seenDay(kind,i,all){
 let d=((all||seenAll())[kind]||{})[seenKey(kind,i)]||0;
 if(kind=="pt"||kind=="pc"){
  const q=kind=="pt"?"l2_"+i:"c2_"+i,did=(PL.rq&&PL.rq[q])||Object.keys(PL).some(k=>k.startsWith(q+"-"))||kind=="pt"&&(PL["lo2_"+i]||PL["n2_"+i]||PL.dn&&PL.dn[i+":lecture"]);
  return did?Math.max(d,1):d}
 const part={b:"bs",e:"em",d:"ds",sr:"spr",si:"spi"}[kind],k=wK(i);
 if((wRaw()[part]||{})[k]!=null)d=Math.max(d,toDay(((SY.xt||{}).w||{})[part+"|"+k]));
 if(kind=="e"&&emRaw()[k]||kind=="d"&&dsRaw()[k])d=Math.max(d,1);
 return d;
}
