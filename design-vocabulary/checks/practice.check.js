// Checks for the vocabulary practice rules (js/practice.js and js/practice-games.js) and the word merge (js/account.js).
// Run from the project folder: node design-vocabulary/checks/practice.check.js
// Prints "All checks passed" or stops at the first failed check.
const fs=require("fs"),vm=require("vm"),path=require("path"),assert=require("assert");
const root=path.join(__dirname,"..","..");
const eq=(a,b)=>assert.deepStrictEqual(JSON.parse(JSON.stringify(a)),b);
// ----- practice rules -----
const c=vm.createContext({SRI:[1,2,4,8,16],Set,Math,JSON});
vm.runInContext(fs.readFileSync(path.join(root,"js/practice.js"),"utf8")+"\n"+fs.readFileSync(path.join(root,"js/practice-games.js"),"utf8")+"\n;this.T={prStep,prNext,wForms,prNorm,prGap,prCheck,prOptions,prParse,mpRounds,mpMiss,fgItems,fgRounds,hcOptions,dcCheck,dcDiff,sbTokens,sbItems,sbCheck,sbShuffle,prSentOk};",c);
const {prStep,prNext,wForms,prNorm,prGap,prCheck,prOptions,prParse,mpRounds,mpMiss,fgItems,fgRounds,hcOptions,dcCheck,dcDiff,sbTokens,sbItems,sbCheck,sbShuffle,prSentOk}=c.T;
eq([0,1,2,3,4,5].map(prStep),[1,2,3,4,5,5]);
// "Use it": the sentence needs the word (or a form) and 4+ words
eq(prSentOk("We analyzed the data carefully.","analyze"),true);eq(prSentOk("analyze it now","analyze"),false);eq(prSentOk("I like my new car a lot.","analyze"),false);
eq(prNext(0,true,false),{box:1,days:1});
eq(prNext(4,true,false),{box:5,days:16});
eq(prNext(5,true,false),{box:5,days:16});
eq(prNext(3,false,false),{box:2,days:1});
eq(prNext(0,false,false),{box:0,days:1});
eq(prNext(0,false,true),{box:0,days:1});
eq(prNext(3,false,true),{box:2,days:1});
eq(prNext(2,true,true),null);
assert(wForms("analyze").has("analyzed")&&wForms("study").has("studies")&&wForms("plan").has("planned"));
eq(prNorm("  Don’t   GO "),"don't go");
eq(prGap("The team analyzed the data.","analyze").answer,"analyzed");
eq(prGap("The team analyzed the data.","analyze"),{before:"The team ",answer:"analyzed",after:" the data."});
eq(prGap("He is a catalyst.","cat"),null);
eq(prGap("Analyze it.","analyze").answer,"Analyze");
eq(prGap("We need to figure out the plan.","figure out"),{before:"We need to ",answer:"figure out",after:" the plan."});
eq(prGap("We figured out the plan.","figure out"),null);
eq(prGap("It is a well-known fact.","well-known").answer,"well-known");
eq(prGap("It is well known.","well-known"),null);
eq(prGap("","analyze"),null);
eq(prCheck(" Analyzed ","analyzed","analyze"),"right");
eq(prCheck("analyze","analyzed","analyze"),"form");
eq(prCheck("analyzes","analyzed","analyze"),"form");
eq(prCheck("alocate","allocate","allocate"),"wrong");
eq(prCheck("don’t","don't","don't"),"right");
eq(prCheck("","allocate","allocate"),"wrong");
eq(prParse("well-known - известный",()=>false),[{word:"well-known",translation:"известный",status:"ready"}]);
eq(prParse("thorough",()=>false)[0].status,"fix");
eq(prParse("deadline – крайний срок\n\nfigure out\tразобраться\nresilient — стойкий",w=>w=="resilient").map(x=>[x.word,x.translation,x.status]),
 [["deadline","крайний срок","ready"],["figure out","разобраться","ready"],["resilient","стойкий","saved"]]);
eq(prParse("a-b",()=>false)[0].status,"fix"); // no spaces around the dash: not a separator
eq(prParse("cat - кот\nCat - кошка",()=>false).map(x=>x.status),["ready","saved"]);
eq(prParse("12abc - что-то",()=>false)[0].status,"fix");
eq(prParse("word - "+"я".repeat(61),()=>false)[0].status,"fix");
eq(prParse(Array.from({length:60},(_,i)=>"w"+"abcdefghij"[i%10]+i+" - x").join("\n").replace(/\d/g,m=>"abcdefghij"[m]),()=>false).length,50);
// prOptions
const pool=[{word:"resilient",pos:"adjective",translation:"устойчивый, стойкий"},{word:"fragile",pos:"adjective",translation:"хрупкий"},{word:"generous",pos:"adjective",translation:"щедрый"},{word:"careful",pos:"adjective",translation:"осторожный"},{word:"tough",pos:"adjective",translation:"стойкий"},{word:"run",pos:"verb",translation:"бежать"},{word:"walk",pos:"verb",translation:"идти"},{word:"ёлка",pos:"noun",translation:"Елка"}];
const rnd=()=>0.42;
const correct=pool[0];
for(let k=0;k<20;k++){const r=Math.random;const o=prOptions(correct,pool,"translation",r);
 assert(o.length==4);assert(o.filter(x=>x=="устойчивый, стойкий").length==1);assert(!o.includes("стойкий"));assert(new Set(o).size==o.length);
 assert(["хрупкий","щедрый","осторожный"].every(x=>o.includes(x)),"same part of speech first: "+o)}
const ow=prOptions(correct,pool,"word",rnd);assert(ow.includes("resilient")&&!ow.includes("tough")&&ow.length==4);
eq(prOptions(correct,[],"translation",rnd),null);
eq(prOptions(correct,[correct,{word:"tough",pos:"adjective",translation:"Стойкий"}],"translation",rnd),null);
eq(prOptions({word:"tree",pos:"noun",translation:"ёлка"},[{word:"fir",pos:"noun",translation:"елка"},{word:"dog",pos:"noun",translation:"собака"}],"translation",rnd).sort(),["ёлка","собака"].sort());
const o2=prOptions(correct,pool.slice(0,2),"translation",rnd);eq(o2.length,2);
// two pool words with the same translation never both appear
const o3=prOptions({word:"a",pos:"",translation:"один"},[{word:"b",pos:"",translation:"два"},{word:"c",pos:"",translation:"два"},{word:"d",pos:"",translation:"три"}],"translation",Math.random);
eq(o3.length,3);
// ----- match pairs -----
const mk=(w,t)=>({word:w,translation:t});
const L12=Array.from({length:12},(_,i)=>mk("w"+i,"t"+i));
eq(mpRounds(L12,5,3).map(r=>r.length),[5,5]); // last round of 2 is dropped
eq(mpRounds(L12.slice(0,13),5,3).length,2);
eq(mpRounds(Array.from({length:20},(_,i)=>mk("w"+i,"t"+i)),5,3).map(r=>r.length),[5,5,5]);
eq(mpRounds(L12.slice(0,2),5,3).map(r=>r.length),[2]); // only round: kept (the screen asks for 3 words)
// two words sharing a meaning never land in the same round
const sh=mpRounds([mk("tough","стойкий"),mk("resilient","устойчивый, стойкий"),mk("a","x"),mk("b","y")],5,3);
assert(!sh.some(r=>r.some(x=>x.word=="tough")&&r.some(x=>x.word=="resilient")));
eq(mpRounds([mk("a","x"),mk("A","y"),mk("b","z")],5,3)[0].map(x=>x.word),["a","b"]);
eq(mpMiss(3),[2,1]);eq(mpMiss(0),[0,1]);
// ----- fill the gap -----
const fw=[{word:"analyze",example:"The team analyzed the data."},{word:"allocate",example:""},{word:"notion",example:"No example with the word."},{word:"cat",example:"A catalyst."}];
const fa=[{word:"Allocate",examples:["They allocated funds.","x"]},{word:"notion",examples:["The notion is old."]}];
eq(fgItems(fw,fa).map(o=>[o.x.word,o.gap.answer]),[["analyze","analyzed"],["allocate","allocated"],["notion","notion"]]); // no usable own example → Academic example; "cat" never matches "catalyst"
eq(fgItems(fw,[]).length,1);
const gi=(w,a)=>({x:{word:w},gap:{answer:a}});
eq(fgRounds([gi("a","run"),gi("b","Run"),gi("c","go"),gi("d","see"),gi("e","eat"),gi("f","fly")],5,2).map(r=>r.map(o=>o.x.word)),[["a","c","d","e","f"]]);
eq(fgRounds(Array.from({length:12},(_,i)=>gi("w"+i,"a"+i)),5,2).map(r=>r.length),[5,5]);
eq(fgRounds(Array.from({length:7},(_,i)=>gi("w"+i,"a"+i)),5,2).map(r=>r.length),[5]);
// ----- hear and choose -----
const hp=[{word:"allocate"},{word:"Allocate"},{word:"allot"},{word:"locate"},{word:"elephant"},{word:"relocate"},{word:"zebra"}];
const ho=hcOptions("allocate",hp,Math.random);
eq(ho.length,4);eq(ho.filter(x=>x.toLowerCase()=="allocate").length,1);
eq([...ho].sort(),["allocate","allot","locate","relocate"].sort()); // the most similar spellings
eq(hcOptions("a",[{word:"A"}],Math.random),null);
eq(hcOptions("cat",[{word:"dog"}],Math.random).length,2);
eq(hcOptions("derive",[{word:"derived"},{word:"derives"}],Math.random),null); // forms of the word are never options
eq(hcOptions("derived",[{word:"derive"}],Math.random),null);
// ----- dictation -----
eq(dcCheck(" Accommodate ","accommodate"),"right");
eq(dcCheck("look up","look  up"),"right");
eq(dcCheck("analyzed","analyze"),"form");
eq(dcCheck("acommodate","accommodate"),"wrong");
eq(dcCheck("","accommodate"),"wrong");
// letters of the word the student missed or changed are marked false
eq(dcDiff("acommodate","accommodate").filter(x=>!x[1]).length,1); // one missing c
eq(dcDiff("recieve","receive").filter(x=>!x[1]).length,1); // i and e swapped: one letter marked
eq(dcDiff("accommodate","accommodate").every(x=>x[1]),true);
eq(dcDiff("","cat").map(x=>x[1]),[false,false,false]);
eq(dcDiff("kat","Cat").map(x=>x[0]+(x[1]?"+":"-")).join(""),"C-a+t+");
// ----- build a sentence -----
eq(sbTokens("Children are often more resilient than adults expect."),{chips:["Children","are","often","more","resilient","than","adults","expect"],end:"."});
eq(sbTokens("  Why did  they leave?! "),{chips:["Why","did","they","leave"],end:"?!"});
eq(sbTokens("I can't figure out this problem"),{chips:["I","can't","figure","out","this","problem"],end:""});
eq(sbTokens("Well, it works."),{chips:["Well,","it","works"],end:"."});
const sbw=[{word:"resilient",example:"Children are often more resilient than adults expect."},{word:"derive",example:""},{word:"notion",example:"The notion of time is complex."},{word:"tiny",example:"Tiny."},{word:"long",example:"This is a very long example sentence that has far too many words in it to be built on a phone screen easily."}];
const sbi=sbItems(sbw,[{word:"derive",examples:["Many English words derive from Latin."]}]);
eq(sbi.map(o=>o.x.word),["resilient","derive","notion"]); // 4 to 14 words; Academic example when the word has none
eq(sbi[1].text,"Many English words derive from Latin.");eq(sbi[1].own,false);eq(sbi[0].own,true);
eq(sbCheck(["The","notion","of","time","is","complex"],["The","notion","of","time","is","complex"]),true);
eq(sbCheck(["notion","The","of","time","is","complex"],["The","notion","of","time","is","complex"]),false);
eq(sbCheck(["the","cat","saw","the","dog"],["the","cat","saw","the","dog"]),true); // the same word twice: either chip works
const sbsh=sbShuffle(["a","b","c","d"],Math.random);eq([...sbsh].sort(),["a","b","c","d"]);assert(sbsh.join()!="a,b,c,d");
eq(sbShuffle(["go","go"],Math.random),["go","go"]); // nothing to shuffle
// ----- word merge (js/account.js) -----
const store={},a=vm.createContext({localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},window:{addEventListener(){}},document:{addEventListener(){}},setTimeout,clearTimeout,JSON,Math,Date,Object,Array,Set,String,Number});
vm.runInContext(fs.readFileSync(path.join(root,"js/account.js"),"utf8")+"\n;this.mergeDoc=mergeDoc;",a);
const md=(x,y)=>a.mergeDoc({v:x.v||[],vd:x.vd||{}},{v:y.v||[],vd:y.vd||{}});
const oldW={word:"a",translation:"old",t:5},newW={word:"a",translation:"new",t:5,u:9};
eq(md({v:[oldW]},{v:[newW]}).v[0].translation,"new");
eq(md({v:[newW]},{v:[oldW]}).v[0].translation,"new");
eq(md({v:[oldW]},{v:[newW],vd:{a:7}}).v.length,0);
eq(md({v:[{word:"a",translation:"x",t:3}]},{v:[{word:"a",translation:"y",t:4}]}).v[0].translation,"y");
console.log("All checks passed");
