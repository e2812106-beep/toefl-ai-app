// Checks the tutorial texts (js/tutorial-texts.js) and the streak rules (js/streak.js, js/study.js, mergeDoc in js/account.js).
// Run from the project folder: node tools/check-tutorial.js
const fs=require("fs"),path=require("path"),vm=require("vm"),assert=require("assert");
const rd=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8"),mem={};
const box={console,localStorage:{getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]}},window:{addEventListener(){}},document:{addEventListener(){},getElementById:()=>null}};
vm.createContext(box);
const acc=rd("js/account.js"),merge=acc.slice(acc.indexOf("const st=o=>"),acc.indexOf("function applyDoc"));
vm.runInContext(`let GRLANG="en",toasts=0;const PLAN_ON=true;const esc=String,XB={};const lsSet=(k,v)=>{localStorage.setItem(k,v);return true},xNote=()=>{},changed=()=>{};
const lsObj=k=>JSON.parse(localStorage.getItem(k)||"{}");
${rd("js/streak.js")}\n${rd("js/study.js")}\n${rd("js/tutorial-texts.js")}\n${merge}\nskToast=()=>{toasts++};`,box);
const run=c=>vm.runInContext(c,box);
// ----- the texts -----
const Q=run("TUQ"),idx=JSON.parse(rd("grammar/index.json"));
for(const f of ["toefl","en"])for(const l of ["A1","A2","B1","B2","C1"]){
 const x=Q[f][l],at=f+" "+l;assert(x,at);
 assert(x.o.length==4&&new Set(x.o).size==4&&x.a>=0&&x.a<4,at+": options");
 assert(x.why.length==2&&/[а-я]/i.test(x.why[1]),at+": why");
 assert.equal(x.t.split(new RegExp("\\b"+x.w+"\\b")).length,2,at+": the word must be in the text once");
 for(const k of ["base","pos","translation","meaning","example","example_ru"])assert(x.d[k],at+": "+k);
 assert(/[а-я]/i.test(x.d.translation)&&x.d.translation.length<=60,at);
}
for(const [t,l,n] of Object.values(run("MEFIRST"))){const a=idx.topics.find(x=>x.id==t),b=a&&a.lessons.find(x=>x.id==l);assert(b,"first lesson "+l);assert.equal(b.title,n)}
// ----- the tasks of each plan -----
for(const [p,n] of [["null","wvt"],["[5,'toefl']","wv"],["[5,'en']","wv"],["[15,'toefl']","wvt"],["[15,'en']","wvg"],["[30,'toefl']","wvtx"],["[30,'en']","wvgx"]])assert.equal(run(`skNeedOf(${p})`),n);
const full=(x,want)=>assert.equal(run(`skFull(${JSON.stringify(x)})`),want,JSON.stringify(x));
full(null,false);full({w:1,v:1,t:1},true);full({w:1,v:1},false); // days from before the plans
full({w:1,v:1,n:"wv"},true);full({w:1,v:1,t:1,n:"wvtx"},false);full({w:1,v:1,t:1,g:1,n:"wvtx"},true);full({w:1,v:1,g:1,x:1,n:"wvgx"},true);full({w:1,v:1,t:1,n:"wvg"},false);
full({w:1,v:1,n:{}},false);full({w:1,v:1,n:"<b>"},false); // strange data = the old rule
const day=o=>run(`(()=>{const d=new Date();d.setDate(d.getDate()+${o});return skKey(d)})()`),T=day(0);
const reset=(sk,me)=>{run(`SK=${JSON.stringify(sk)};toasts=0`);mem.toefl_me=JSON.stringify(me)};
// a student without a plan: nothing changes
reset({[day(-1)]:{w:1,v:1,t:1}},{});run('skMark("w");skMark("v");skMark("g");skMark("x")');assert.equal(run("skCur()"),1);assert.equal(run("toasts"),0);run('skMark("t")');assert.equal(run("skCur()"),2);assert.equal(run("toasts"),1);
// a new student: the word saved in the tutorial counts at once
reset({[T]:{w:1,v:0,t:0}},{});run('mePlanSet(5,"en",true)');assert.equal(run("skNow().left"),1);run('skMark("v")');assert.equal(run("skCur()"),1);assert.equal(run("toasts"),1);
// changing the plan: from tomorrow, today and the old days stay
run('mePlanSet(30,"en",false)');assert.deepEqual([...run(`mePlan("${T}")`)],[5,"en"]);assert.deepEqual([...run(`mePlan("${day(1)}")`)],[30,"en"]);assert.equal(run("skCur()"),1);assert.equal(run("skNow().n"),"wv");
run('mePlanSet(5,"en",false)');assert.equal(run("meGet().nx"),null); // changed back
reset({},{});run('mePlanSet(15,"en",false)');assert.equal(run("skNow().n"),"wvt"); // a current student keeps the old tasks today
// two lessons on one day = the lesson and one more task
reset({},{s:[30,"en"]});run('skMark("w");skMark("v");skMark("g")');assert.equal(run("skNow().left"),1);run('skMark("g")');assert.equal(run("skNow().left"),0);assert.equal(run("toasts"),1);
// strange saved data is ignored
reset({},{f:"x",l:"Z9",s:[7,"en"],nx:["soon",5,"en"]});assert.deepEqual(JSON.parse(run("JSON.stringify(meGet())")),{f:"",l:"",g:"",s:null,nx:null,tut:0,st:"",nw:0});
// ----- merging two devices -----
const mg=(a,b)=>JSON.parse(run(`JSON.stringify(mergeDoc({k:${JSON.stringify(a)}},{k:${JSON.stringify(b)}}).k)`));
const D="2026-12-25",a={[D]:{w:1,v:0,t:0,n:"wvg"}},b={[D]:{w:0,v:1,t:0,g:1}};
assert.deepEqual(mg(a,b),{[D]:{w:1,v:1,t:0,g:1,n:"wvg"}});assert.deepEqual(mg(b,a),mg(a,b));assert.deepEqual(mg({[D]:{w:1,v:1,t:1}},{}),{[D]:{w:1,v:1,t:1}});
console.log("All tutorial and streak checks passed");
