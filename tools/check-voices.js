// Checks how AI Training chooses the device's voices and reads aloud (lsPick, lsSentences, lsSpeak in js/ai-listen-speak.js).
// Run from the project folder: node tools/check-voices.js
// Prints "All voice checks passed" or lists the failed checks.
const fs=require("fs"),vm=require("vm"),path=require("path"),assert=require("assert");
const src=fs.readFileSync(path.join(__dirname,"..","js/ai-listen-speak.js"),"utf8");
const plain=x=>JSON.parse(JSON.stringify(x));
const V=(name,lang,localService=true)=>({name,lang,localService});
// A pretend phone: every sentence "plays" at once and is written down in `said`.
function phone(voices,opt={}){
 const said=[],c=vm.createContext({GEN:0,said,setTimeout:f=>c.queue.push(f),queue:[],SpeechSynthesisUtterance:function(t){this.text=String(t);this.pitch=1;this.rate=1}});
 c.speechSynthesis={getVoices:()=>voices,cancel(){},speak(u){
  if(opt.broken&&u.voice&&opt.broken(u.voice)){c.queue.push(()=>u.onerror({error:"network"}));return}
  said.push({text:u.text,voice:u.voice&&u.voice.name,pitch:u.pitch});
  if(!opt.manual)c.queue.push(()=>u.onend({}));else c.last=u}};
 vm.runInContext(src+"\n;this.T={lsPick,lsSentences,lsSpeak,lsStop};",c);
 c.run=()=>{let n=0;while(c.queue.length&&n++<500)c.queue.shift()()};
 return c;
}
const names=(voices,sp)=>plain(phone(voices).T.lsPick(voices,sp)).map(x=>x.voice&&x.voice.name);
const pitches=(voices,sp)=>plain(phone(voices).T.lsPick(voices,sp)).map(x=>x.pitch);
const F={g:"f"},M={g:"m"};
const EDGE=[V("Microsoft David - English (United States)","en-US"),V("Microsoft Zira - English (United States)","en-US"),V("Microsoft Ana Online (Natural) - English (United States)","en-US",false),V("Microsoft NeerjaExpressive Online (Natural) - English (India)","en-IN",false),V("Microsoft AvaMultilingual Online (Natural) - English (United States)","en-US",false),V("Microsoft Guy Online (Natural) - English (United States)","en-US",false)];
const CHROME=[V("Microsoft David - English (United States)","en-US"),V("Microsoft Mark - English (United States)","en-US"),V("Microsoft Zira - English (United States)","en-US"),V("Google US English","en-US",false),V("Google UK English Female","en-GB",false),V("Google UK English Male","en-GB",false)];
const APPLE=["Albert","Bad News","Eddy (English (US))","Fred","Grandpa (English (US))"].map(n=>V(n,"en-US")).concat(V("Daniel","en-GB"),V("Samantha","en-US"));
const ANDROID=[V("English Australia","en_AU"),V("English India","en_IN"),V("English United Kingdom","en_GB"),V("English United States","en_US")];
const tests={
 "Edge: natural adult American voices, by gender":()=>{assert.deepStrictEqual(names(EDGE,[F,M]),[EDGE[4].name,EDGE[5].name])},
 "Chrome on a computer: Google voices, by gender":()=>{assert.deepStrictEqual(names(CHROME,[F]),["Google US English"]);assert.deepStrictEqual(names(CHROME,[M]),["Google UK English Male"])},
 "iPhone: never the joke voices":()=>{assert.deepStrictEqual(names(APPLE,[F,M]),["Samantha","Daniel"])},
 "iPhone: an enhanced voice wins":()=>{assert.deepStrictEqual(names([V("Samantha","en-US"),V("Zoe (Enhanced)","en-US")],[F]),["Zoe (Enhanced)"])},
 "Android: American first, then British":()=>{assert.deepStrictEqual(names(ANDROID,[F,M]),["English United States","English United Kingdom"])},
 "only joke voices: still plays":()=>{assert.deepStrictEqual(names([V("Fred","en-US")],[M]),["Fred"])},
 "no English voice: the device decides":()=>{assert.deepStrictEqual(names([V("Milena","ru-RU")],[F]),[null])},
 "one speaker: pitch is never changed":()=>{for(const vs of [EDGE,CHROME,APPLE,ANDROID,[]])for(const g of [F,M])assert.deepStrictEqual(pitches(vs,[g]),[1])},
 "two speakers with a woman's and a man's voice: pitch is never changed":()=>{for(const vs of [EDGE,CHROME,APPLE])assert.deepStrictEqual(pitches(vs,[M,F]),[1,1])},
 "two speakers, voices may sound the same: only the man is a little lower":()=>{assert.deepStrictEqual(pitches(ANDROID,[F,M]),[1,.88]);assert.deepStrictEqual(pitches([V("Samantha","en-US")],[M,F]),[.88,1])},
 "sentences are split, titles and numbers are not":()=>{const s=t=>plain(phone([]).T.lsSentences(t));
  assert.deepStrictEqual(s("Hi! Dr. Lane is here. It costs 3.5 dollars. Is that OK"),["Hi!","Dr. Lane is here.","It costs 3.5 dollars.","Is that OK"]);
  assert.deepStrictEqual(s("He said “Stop.” Then he left."),["He said “Stop.”","Then he left."]);assert.deepStrictEqual(s(""),[])},
 "a very long sentence is split at commas and nothing is lost":()=>{const t="When the river rises in the early spring, the farmers who live near the water move their animals to higher ground, repair the old stone walls, and wait for the rich soil that the flood leaves behind on their fields.",p=plain(phone([]).T.lsSentences(t));assert(p.length>1&&p.every(x=>x.length<=180));assert.strictEqual(p.join(" "),t)},
 "reads every sentence once, in order, with each speaker's voice":()=>{const c=phone(APPLE);let done=0;c.T.lsSpeak([{s:0,t:"Hi. How are you?"},{s:1,t:"Fine."}],[F,M],()=>done++);c.run();
  assert.deepStrictEqual(plain(c.said).map(x=>[x.text,x.voice]),[["Hi.","Samantha"],["How are you?","Samantha"],["Fine.","Daniel"]]);assert.strictEqual(done,1)},
 "an online voice that fails: the same sentence is read by a voice on the device":()=>{const c=phone(EDGE,{broken:v=>!v.localService});let done=0;c.T.lsSpeak([{s:0,t:"One. Two."}],[F],()=>done++);c.run();
  assert.deepStrictEqual(plain(c.said).map(x=>[x.text,x.voice]),[["One.",EDGE[1].name],["Two.",EDGE[1].name]]);assert.strictEqual(done,1)},
 "a second tap: the first reading does not go on":()=>{const c=phone(APPLE,{manual:true});let a=0,b=0;c.T.lsSpeak([{s:0,t:"One. Two."}],[F],()=>a++);const old=c.last;c.T.lsSpeak([{s:0,t:"Three."}],[F],()=>b++);old.onerror({error:"interrupted"});c.run();c.last.onend({});c.run();
  assert.deepStrictEqual(plain(c.said).map(x=>x.text),["One.","Three."]);assert.deepStrictEqual([a,b],[0,1])},
 "lsStop: the next sentence is not read":()=>{const c=phone(APPLE,{manual:true});c.T.lsSpeak([{s:0,t:"One. Two."}],[F]);c.T.lsStop();c.last.onend({});c.run();assert.strictEqual(c.said.length,1)},
};
let bad=0;
for(const n in tests)try{tests[n]()}catch(e){bad++;console.log("FAILED: "+n+"\n  "+String(e.message).split("\n").slice(0,12).join("\n  "))}
if(bad){console.log(bad+" of "+Object.keys(tests).length+" voice checks failed");process.exit(1)}
console.log("All voice checks passed");
