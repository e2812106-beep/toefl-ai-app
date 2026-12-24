// The student's study plan: focus, level, goal level and minutes a day. Asked in the tutorial (js/tutorial.js), changed in Profile → My study plan.
// Saved on the device as toefl_me and synced as box "me":
// f = focus ("toefl" or "en"), l = level ("A1" … "C1"), g = the level the student wants (only for "en"),
// s = the daily plan [minutes, focus], nx = a changed plan [first day, minutes, focus] (starts the day after the change),
// tut = when the tutorial was finished or skipped, st = the open tutorial step, nw = 1 while a new student is in the tutorial.
// No s and no nx = the three daily tasks every student had before 2026-12-24.
const MELV=["A1","A2","B1","B2","C1"],MEMIN=[5,15,30];
const meRu=(en,ru)=>GRLANG==="ru"?ru:en;
const mePl=(m,f)=>MEMIN.includes(m)&&(f=="toefl"||f=="en")?[m,f]:null;
// Reads the saved plan; anything strange is left out
function meGet(){
 const o=lsObj("toefl_me"),s=Array.isArray(o.s)?mePl(o.s[0],o.s[1]):null,nx=Array.isArray(o.nx)&&/^\d{4}-\d\d-\d\d$/.test(o.nx[0])?mePl(o.nx[1],o.nx[2]):null;
 return {f:o.f=="toefl"||o.f=="en"?o.f:"",l:MELV.includes(o.l)?o.l:"",g:[...MELV,"C2"].includes(o.g)?o.g:"",s,nx:nx&&[o.nx[0],...nx],tut:o.tut||0,st:typeof o.st=="string"?o.st:"",nw:o.nw?1:0};
}
// Changes some fields; null or "" removes a field
function meSet(ch){
 const o={...lsObj("toefl_me"),...ch};for(const k in o)if(o[k]==null||o[k]==="")delete o[k];
 lsSet("toefl_me",JSON.stringify(o));xNote("me");
}
// The plan [minutes, focus] on a day ("2026-12-25"), or null
function mePlan(day){const m=meGet();return m.nx&&day>=m.nx[0]?m.nx.slice(1):m.s}
// Saves a new daily plan. now = true: from today (a new student); otherwise from tomorrow, so today's tasks and the streak stay as they are.
function mePlanSet(min,f,now){
 const k=skKey(new Date()),cur=mePlan(k),p=[min,f];
 if(now){
  meSet({s:p,nx:null});
  const x=SK[k];if(x){x.n=skNeedOf(p);saveSK()} // the word saved in the tutorial counts for today's tasks
  return;
 }
 if(cur&&cur[0]==min&&cur[1]==f){meSet({s:cur,nx:null});return}
 const d=new Date();d.setDate(d.getDate()+1);meSet({s:cur,nx:[skKey(d),min,f]});
}
const meTime=m=>m[0]==5?["5 minutes","5 минут"]:m[0]==15?["15 minutes","15 минут"]:["30 minutes","30 минут"];
// "TOEFL · B1 · 15 minutes a day", under the button in Profile
function meLine(){
 const m=meGet(),p=m.nx?m.nx.slice(1):m.s;
 return [m.f?(m.f=="en"?"English for myself":"TOEFL"):"",m.l,p?p[0]+" minutes a day":""].filter(Boolean).join(" · ")||"Your focus, level and daily tasks";
}
// What a daily plan asks for, in words
function meTasks(min,f){
 const a=[meRu("save a word","сохранить слово"),meRu("review your words","повторить слова")];
 if(min>=15)a.push(f=="en"?meRu("finish a grammar lesson","пройти урок грамматики"):meRu("do an AI Reading task","сделать задание AI Reading"));
 if(min==30)a.push(meRu("do one more task you choose","сделать ещё одно задание на выбор"));
 return a;
}
// A good first lesson for this focus and level. Titles are the ones in grammar/index.json.
const MEFIRST={A1:["present-tenses","present-simple-meaning","Present Simple: Meaning and Uses"],A2:["future-forms","going-to","Be Going To"],B1:["present-tenses","perfect-vs-past-simple","Present Perfect vs Past Simple"],B2:["conditionals","cond-third","Third Conditional"],C1:["word-order","wo-inversion","Inversion: Never Have I Seen…"]};
function meFirst(m){
 if(m.f!="en"&&PLAN_ON&&!["A1","A2"].includes(m.l))return {t:"8-week plan, Topic 1",plan:1,go:()=>planTopic(1)};
 const [t,l,n]=MEFIRST[m.l||"A1"];return {t:n,go:()=>grLesson(t,l,"learn")};
}
// Profile → My study plan
function studyPage(){rs("studyPage");
 const m=meGet(),T=meRu,p=m.nx?m.nx.slice(1):m.s;let f=m.f||(p?p[1]:""),min=p?p[0]:0;
 const opt=(v,t,sel)=>`<option value="${v}"${v===sel?" selected":""}>${esc(t)}</option>`;
 const draw=()=>{
  const l=document.getElementById("spl"),g=document.getElementById("spg"),lv=l?l.value:m.l,gv=g?g.value:m.g;
  app.innerHTML=`<div class="pg">${backHead("Profile",T("My study plan","Мой план занятий"),T("Your daily tasks and streak follow this plan.","От плана зависят ежедневные задания и серия дней."))}
  <div class="wc"><p class="fl">${T("Focus","Цель")}</p><div class="tu-ch">${[["toefl",T("The TOEFL exam","Экзамен TOEFL")],["en",T("English for myself","Английский для себя")]].map(([k,t])=>`<button class="opt${f==k?" sel":""}" data-f="${k}" aria-pressed="${f==k}">${t}</button>`).join("")}</div>
  <label class="fl" for="spl">${T("My level","Мой уровень")}</label><select class="fld" id="spl">${opt("",T("Not chosen","Не выбран"),lv)}${MELV.map(x=>opt(x,x,lv)).join("")}</select>
  ${f=="en"?`<label class="fl" for="spg" style="margin-top:14px">${T("The level I want","Какой уровень я хочу")}</label><select class="fld" id="spg">${opt("",T("Not chosen","Не выбран"),gv)}${[...MELV.slice(1),"C2"].map(x=>opt(x,x,gv)).join("")}</select>`:""}</div>
  <div class="wc"><p class="fl">${T("Time per day","Время в день")}</p><div class="tu-ch">${MEMIN.map(x=>`<button class="opt${min==x?" sel":""}" data-m="${x}" aria-pressed="${min==x}"><span class="tu-t">${T(...meTime([x]))}</span><span class="tu-s">${cap(meTasks(x,f||"toefl").join(", "))}</span></button>`).join("")}</div>
  <p class="muted" style="margin:0;font-size:14px">${T("New daily tasks start tomorrow. Today's tasks and your streak stay as they are.","Новые задания начнутся завтра. Сегодняшние задания и ваша серия дней не изменятся.")}</p></div>
  <button class="btn" id="sps">${T("Save","Сохранить")}</button></div>`;
  app.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{f=b.dataset.f;draw()});
  app.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{min=+b.dataset.m;draw()});
  document.getElementById("sps").onclick=()=>{const e=document.getElementById("spg");
   meSet({f,l:document.getElementById("spl").value,...(e?{g:e.value}:{})});
   if(min)mePlanSet(min,f||"toefl",false);
   goBack()};
 };
 draw();
}
