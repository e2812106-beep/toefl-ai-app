// Two reference pages: TOEFL 2026 Writing Templates (wtPage) and TOEFL 2026 Speaking Templates (stPage).
// Opened from TOEFL → Mock exam → Writing Section (and from the Academic Discussion page).
// The texts are in WRT and SPT below. In a template line, ___ shows as a blank to fill in and [words] as a labelled slot.
// ===== TEMPLATES =====
const WRT={
 intro:"TOEFL writing templates can help you answer both of the constructed-response writing questions. To write a strong e-mail or discussion response, try using the templates below, filling in the blanks with details of your own.",
 email:{
  title:"Write an E-Mail",
  parts:[
   {h:"When the reader doesn't know you",
    note:"Use this for a business owner, a university administrator, a landlord and so on. You can swap the second and third parts (“Would it be possible to…” and “Moreover…”) if that makes things easier.",
    lines:["Dear Mr. ___,","My name is ___, and I am writing because ___.","Details.","Would it be possible to ___?","Details.","Moreover, ___.","Details.","Sincerely,\n___"],
    tip:"The details come from the three points in the question, and from your own imagination. Aim for about 130 words in total (or more)."},
   {h:"When you know the reader",
    note:"For a classmate, teacher, family member or friend, just change the opening lines a little.",
    lines:["Dear ___,","I’m writing because ___.","Details.","Would it be possible to ___?","Details.","Moreover, ___.","Details.","Sincerely,\n___"]}
  ]},
 disc:{
  title:"Write for an Academic Discussion",
  parts:[
   {h:"Template 1",
    note:"A really straightforward template that is easy to use, whatever the question looks like.",
    lines:["While I appreciate the points made by both [student 1] and [student 2], I strongly believe that [my opinion].","This is because ___.","For example, ___.","Some people may argue that [a different opinion], but they overlook the fact that ___."],
    tip:"Aim for about 120 words (or more)."},
   {h:"Template 2",
    note:"A slightly different template that does the same job.",
    lines:["While some people might think [opposite of my opinion], I really believe that [my opinion].","First of all, [elaborate on the opinion].","Actually, I have some experience with this.","[a quick personal example]"],
    tip:"Your response should be about 120 words."}
  ]}
};
const SPT={
 intro:"A few basic templates for the TOEFL “Take an Interview” task can help you organise your answers.",
 note:"The interview questions seem to come in three main styles: “state an opinion or preference”, “recall a memory” and “describe your lifestyle”. Your interview could include any mix of these, even four of the same type. The templates below cover all three.",
 parts:[
  {h:"State an Opinion or Preference",lines:["Personally, I strongly believe that …","I feel this way because …","For instance, …","That’s why I feel that …"],
   q:"Some people think that online classes are superior to in-person classes because students can take them even if they live far from the university campus. What’s your opinion? Why do you feel that way?",
   a:"Personally, I strongly believe that in-person classes are much better than online classes. I feel this way because students really benefit from the experience of interacting face to face with their peers. When we talk to people who are right next to us, we are more likely to give spontaneous opinions that require quick and nimble thinking. In time, this increases the critical thinking skills that we’ll need when we enter the workforce. For instance, I’m always praised by my supervisors for my ability to rapidly address complaints that come in from clients of my company. I’m only able to do this because of the stimulating debates I joined in the business classes I took on campus. That’s why I feel that in-person classes are preferable."},
  {h:"Recall a Memory",lines:["I remember a time when …","It happened …","It was meaningful because …"],
   q:"Think back to a time when you disagreed with one of your classmates or with a professor. How did you resolve this situation?",
   a:"I remember a time when I disagreed with my history professor about the grade he gave me for my midterm essay. It happened a few years ago. I expected a really high grade, but he gave me a score of B- because he felt that I didn’t use enough primary sources to support my argument. I handled this situation in a polite way, without getting angry. I visited during regular office hours and asked him to explain the grade. He was patient and told me exactly what to do next time. As a result of that, I got a perfect score on the next essay I wrote. This experience was memorable because it taught me the value of politeness and respect, which are two things I always try to practice nowadays."},
  {h:"Describe Your Lifestyle",lines:["Personally, I …","Moreover, …","That’s how I …"],
   q:"It can sometimes be difficult to keep track of deadlines and due dates as a student. How do you handle this challenge?",
   a:"Personally, I use a calendar app on my phone. Basically, whenever I have an important deadline or upcoming appointment I immediately enter it into the app. After that, I get a warning one week, one day and one hour before the deadline. Moreover, before I go to bed each evening, I open up the app and take a few minutes to review everything that’s coming up. If my schedule needs to be adjusted, that’s when I do it. It is pretty common for me to adjust a few dates based on whatever is going on in my life. That’s how I avoid falling behind in my classes and remember any personal commitments I have made."}
 ]
};
// One template line: ___ becomes a blank, [words] a slot, "Details." a dashed "your details" row
function tpLine(s){
 if(/^details\.?$/i.test(s.trim()))return `<li class="tp-det">Your details</li>`;
 return `<li>${esc(s).replace(/\[([^\]]+)\]/g,'<span class="tp-slot">$1</span>').replace(/_{3,}/g,'<span class="tp-gap" aria-label="blank"></span>').replace(/\n/g,"<br>")}</li>`;
}
// A template card with a Copy button (copies the template as plain text, so students can paste it into the answer box)
const tpCard=(p,k)=>`<div class="card tp-card"><div class="tp-hd"><h3>${esc(p.h)}</h3><button class="btn alt tp-cp" data-cp="${k}">Copy</button></div>${p.note?`<p class="muted tp-note">${esc(p.note)}</p>`:""}<ol class="tp-ol">${p.lines.map(tpLine).join("")}</ol>${p.tip?`<p class="tp-tip">${esc(p.tip)}</p>`:""}</div>`;
function tpCopy(lines,b){
 const t=lines.map(s=>/^details\.?$/i.test(s.trim())?"(details)":s).join("\n");
 const ok=()=>{b.textContent="Copied ✓";setTimeout(()=>{if(b.isConnected)b.textContent="Copy"},1500)};
 try{navigator.clipboard.writeText(t).then(ok,()=>{b.textContent="Can't copy"})}catch(e){b.textContent="Can't copy"}
}
function wtPage(){rs("wtPage");scrollTo(0,0);
 const all=[];const sec=(s,ic)=>`<h2 class="gh tp-h2"><span class="mb"><svg class="mi" aria-hidden="true"><use href="#i-${ic}"/></svg></span>${esc(s.title)}</h2>${s.parts.map(p=>{all.push(p.lines);return tpCard(p,all.length-1)}).join("")}`;
 app.innerHTML=`<p class="eyebrow">TOEFL 2026 · WRITING</p><h1>Complete TOEFL 2026 Writing Templates</h1>
 <div class="tp-hero"><p style="margin:0">${esc(WRT.intro)}</p><p style="margin:10px 0 0">There is also a set of <a href="#" id="stl" class="tp-link">TOEFL speaking templates</a>.</p></div>
 <div class="tp-key"><span><span class="tp-gap"></span> fill in</span><span><span class="tp-slot">slot</span> your idea</span><span class="tp-det-k">Your details</span></div>
 ${sec(WRT.email,"mail")}${sec(WRT.disc,"chat")}
 <div class="row"><button class="btn alt" id="bk">Back</button><button class="btn" id="st2">Speaking templates ›</button></div>`;
 app.querySelectorAll("[data-cp]").forEach(b=>b.onclick=()=>tpCopy(all[+b.dataset.cp],b));
 document.getElementById("stl").onclick=e=>{e.preventDefault();go(stPage)};
 document.getElementById("st2").onclick=()=>go(stPage);
 document.getElementById("bk").onclick=goBack;
}
function stPage(){rs("stPage");scrollTo(0,0);
 app.innerHTML=`<p class="eyebrow">TOEFL 2026 · SPEAKING</p><h1>TOEFL 2026 Speaking Templates</h1>
 <div class="tp-hero"><p style="margin:0">${esc(SPT.intro)}</p><p style="margin:10px 0 0" class="muted">${esc(SPT.note)}</p></div>
 <div class="tp-chips">${SPT.parts.map((p,i)=>`<a href="#tp${i}" class="tp-chip" data-to="${i}">${esc(p.h)}</a>`).join("")}</div>
 ${SPT.parts.map((p,i)=>`<div class="card tp-card" id="tp${i}"><div class="tp-hd"><h3><span class="tp-n">${i+1}</span>${esc(p.h)}</h3><button class="btn alt tp-cp" data-cp="${i}">Copy</button></div><ol class="tp-ol">${p.lines.map(tpLine).join("")}</ol>
 <div class="tp-q"><b>Sample question</b><p>${wrap(p.q)}</p></div><details class="ga tp-a"><summary>Show sample answer</summary><p>${wrap(p.a)}</p><p class="muted" style="font-size:14px">Tap any word to translate it.</p></details></div>`).join("")}
 <div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 app.querySelectorAll("[data-cp]").forEach(b=>b.onclick=()=>tpCopy(SPT.parts[+b.dataset.cp].lines,b));
 app.querySelectorAll("[data-to]").forEach(a=>a.onclick=e=>{e.preventDefault();document.getElementById("tp"+a.dataset.to).scrollIntoView({behavior:"smooth",block:"start"})});
 document.getElementById("bk").onclick=goBack;
}
