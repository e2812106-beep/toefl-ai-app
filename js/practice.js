// Today's practice (design-vocabulary/DESIGN.md): adaptive word practice, checked by the app, no AI.
// Each saved word has a level = its review box in toefl_srs (0–5, see js/vocabulary.js). The level decides the task:
//   0 → see the English word, choose the Russian      (step 1, "Recognise")
//   1 → see the Russian, choose the English word      (step 2, "Recall")
//   2 → hear the word, choose the Russian             (step 3, "Listen")
//   3, 4, 5 → type the word into its example sentence (step 4, "Type")
// Right: up one level (wait 1, 2, 4, 8 or 16 days). Wrong: down one level, due tomorrow. Level 5 = Learned.
// The first part of this file is the rules (small functions with no screen code, checked by
// design-vocabulary/checks/practice.check.js). The screens are below them.

// ===== RULES =====
// Which task a stored level gets: 1, 2, 3 or 4
const prStep=box=>box<=0?1:box==1?2:box==2?3:4;
// The new level and how many days until the word comes back. early = "Practise early": a right answer changes nothing (null).
function prNext(box,right,early){
 if(right){if(early)return null;const b=Math.min(box+1,5);return {box:b,days:SRI[b-1]}}
 return {box:Math.max(box-1,0),days:1};
}
// The -s, -ed and -ing forms of a one-word entry ("analyze" → analyzes, analyzed, analyzing...). Also used by wrapHi in js/words.js.
function wForms(word){
 const f=String(word||"").toLowerCase().trim(),S2=new Set();if(!f)return S2;S2.add(f);
 if(/[^a-z]/.test(f))return S2; // phrases and hyphenated words: only the exact text
 const e=f.replace(/e$/,""),y=f.replace(/y$/,"i"),dd=/[^aeiou][aeiou][bdgmnprt]$/.test(f)?f+f.slice(-1):f;
 [f+"s",f+"es",f+"d",f+"ed",f+"ing",e+"ing",e+"ed",y+"es",y+"ed",dd+"ed",dd+"ing"].forEach(x=>S2.add(x));
 return S2;
}
// Text for comparing typed answers: lower case, no extra spaces, one kind of apostrophe
const prNorm=s=>String(s||"").replace(/[’‘`]/g,"'").replace(/\s+/g," ").trim().toLowerCase();
// Finds the word in its example sentence: {before, answer, after}, or null. A one-word entry can match any of its forms
// (the first one in the sentence); a phrase or a hyphenated word only matches exactly.
function prGap(example,word){
 const s=String(example||""),w=String(word||"").trim();if(!s||!w)return null;
 if(/[^A-Za-z]/.test(w)){
  const re=new RegExp("(^|[^A-Za-z'’-])("+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/['’]/g,"['’]").replace(/ +/g,"\\s+")+")(?![A-Za-z'’-])","i"),m=re.exec(s);
  if(!m)return null;const i=m.index+m[1].length;return {before:s.slice(0,i),answer:m[2],after:s.slice(i+m[2].length)};
 }
 const F=wForms(w);
 for(const m of s.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*/g))if(F.has(m[0].toLowerCase()))return {before:s.slice(0,m.index),answer:m[0],after:s.slice(m.index+m[0].length)};
 return null;
}
// "right", "form" (the saved word or another form of it, but the sentence needs a different one) or "wrong"
function prCheck(typed,answer,word){
 const t=prNorm(typed);if(!t)return "wrong";
 if(t==prNorm(answer))return "right";
 return t==prNorm(word)||wForms(prNorm(word)).has(t)?"form":"wrong";
}
// Up to 4 answer options for a choice task: the right one and up to 3 wrong ones, shuffled. null if there is no wrong option.
// side = "translation" (options are Russian) or "word" (options are English). pool entries are {word, pos, translation}.
// A pool entry is never used if it is the same word, or shares a meaning with the right answer or with an option already
// chosen (meanings are the comma-separated parts of a translation; capitals and ё/е don't matter).
const prMeans=t=>String(t||"").toLowerCase().replace(/ё/g,"е").split(/[,;]/).map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean);
function prOptions(correct,pool,side,rnd){
 rnd=rnd||Math.random;
 const key=e=>side=="word"?String(e.word||""):String(e.translation||""),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const cw=String(correct.word||"").toLowerCase(),cp=String(correct.pos||"").toLowerCase(),used=new Set(prMeans(correct.translation)),words=new Set([cw]);
 const cand=shuf((pool||[]).filter(e=>e&&key(e).trim()));
 cand.sort((a,b)=>(cp?(String(b.pos||"").toLowerCase()==cp)-(String(a.pos||"").toLowerCase()==cp):0));
 const out=[];
 for(const e of cand){if(out.length>=3)break;
  const w=String(e.word||"").toLowerCase(),ms=prMeans(e.translation);
  if(words.has(w)||!ms.length||ms.some(m=>used.has(m))||out.some(k=>prNorm(k)==prNorm(key(e))))continue;
  out.push(key(e));words.add(w);ms.forEach(m=>used.add(m));
 }
 return out.length?shuf([key(correct),...out]):null;
}
// "Add my words": one word per line, "word - перевод". The separator is a tab, or a dash (- – —) with a space on both
// sides, so "well-known - известный" keeps its own hyphen. status: "ready", "saved" (already saved or twice in the
// paste) or "fix" (no translation, or the word or translation is not allowed). Only the first 50 lines are used.
const PRMAX=50;
function prParse(text,isSaved){
 const seen=new Set();
 return String(text||"").split(/\r?\n/).filter(l=>l.trim()).slice(0,PRMAX).map(l=>{
  const m=/\t| [-–—] /.exec(l),word=(m?l.slice(0,m.index):l).replace(/\s+/g," ").trim(),translation=m?l.slice(m.index+m[0].length).replace(/\s+/g," ").trim():"",k=word.toLowerCase();
  let status=!/^[A-Za-z][A-Za-z'’ -]{0,39}$/.test(word)||!translation||translation.length>60?"fix":seen.has(k)||isSaved(word)?"saved":"ready";
  if(status!="fix")seen.add(k);
  return {word,translation,status};
 });
}
