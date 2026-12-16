// Two reference pages: TOEFL 2026 Writing Templates (wtPage) and TOEFL 2026 Speaking Templates (stPage).
// Opened from TOEFL → Mock exam → Writing Section (and from the Academic Discussion page).
// The texts are in WRT and SPT below. In a template line, ___ shows as a blank to fill in and [words] as a labelled slot.
// ===== TEMPLATES =====
const WRT={
 intro:"A template gives you a ready-made shape for your answer, so you can spend your minutes on ideas instead of on structure. Learn the outlines below, then fill the blanks with your own details. Use them as a guide, not a script: raters notice memorised text that doesn't fit the question.",
 tips:["Spend the first minute planning and keep the last minute to check your text.","Copy a template into the answer box and replace every blank: never leave a [slot] or ___ in your answer.","Change a few words each time you use a template, so your answer sounds like you, not like a pattern.","Your own details earn the points: names, days, numbers and short reasons make any answer stronger."],
 email:{
  title:"Write an E-Mail",
  parts:[
   {h:"When the reader doesn't know you",
    note:"For a manager, a university office, a landlord and anyone else you write to formally. The order of the middle parts (“Would it be possible to…” and “In addition…”) can change to match the task.",
    lines:["Dear Mr./Ms. ___,","My name is ___, and I am writing to ___.","Details.","Would it be possible to ___?","Details.","In addition, ___.","Details.","Thank you for your time. I look forward to hearing from you.","Sincerely,\n___"],
    tip:"The details come from the three points in the task and from your own ideas. About 130 words or more is a good length."},
   {h:"When you know the reader",
    note:"For a classmate, a professor you know, a relative or a friend: keep the same plan, but make the opening and ending friendlier.",
    lines:["Hi ___,","I hope you're doing well. I'm writing because ___.","Details.","Would you be able to ___?","Details.","Also, ___.","Details.","Thanks so much, and talk soon!\n___"]},
   {h:"Reporting a problem",
    note:"For tasks where something went wrong: a booking, an order, a grade, a broken item. Stay calm and polite, and ask for a clear next step.",
    lines:["Dear ___,","I am writing about a problem with [what went wrong].","Details.","Because of this, ___.","Details.","I would be grateful if you could ___.","Could you please let me know ___?","Thank you for your help.\nBest regards,\n___"],
    tip:"Polite phrases score well: “I would be grateful if…”, “I understand that…”, “Please let me know…”."}
  ]},
 disc:{
  title:"Write for an Academic Discussion",
  parts:[
   {h:"Template 1",
    note:"A simple, reliable outline that fits almost any question.",
    lines:["Both [student 1] and [student 2] make interesting points, but I strongly believe that [my opinion].","The main reason is that ___.","For example, ___.","Some people may argue that [a different opinion]; however, they overlook the fact that ___."],
    tip:"Aim for about 120 words or more."},
   {h:"Template 2",
    note:"Starts from the other side, then gives your view and a short story from your own life.",
    lines:["Some people might think that [opposite of my opinion], but in my view, [my opinion].","First of all, [explain the opinion].","In fact, I have some personal experience with this.","[a short personal example]"],
    tip:"About 120 words is enough."},
   {h:"Template 3: agree and add",
    note:"Agree with one student, then add a new reason they didn't mention. This shows you read the discussion without repeating it.",
    lines:["I agree with [student] that [their idea].","However, I would add another important point: ___.","For instance, ___.","This shows that ___.","That is why I think [my final opinion]."],
    tip:"Make sure your added point is really new, not the other student's idea in different words."}
  ]}
};
const SPT={
 intro:"These short outlines for the TOEFL “Take an Interview” task help you start fast and stay organised for the full 45 seconds.",
 note:"The interview questions usually come in three styles: giving an opinion or preference, remembering an experience, and describing your life. Any mix can appear, even four of the same kind. There is one outline for each style below.",
 tips:["Start speaking within a second or two: the first line of an outline gets you going.","One main reason with one clear example is better than a long list.","Finish with a short closing line, so your answer sounds complete.","45 seconds is about 90 to 110 words. Practise with a timer until that feels natural."],
 parts:[
  {h:"State an Opinion or Preference",lines:["Personally, I strongly believe that …","The main reason is that …","For example, …","That’s why I think that …"],
   q:"Some students prefer online classes because they can join from anywhere, while others prefer classes on campus. Which do you prefer, and why?",
   a:"Personally, I strongly believe that classes on campus are better than online classes. The main reason is that talking face to face with classmates makes us think faster. When someone is sitting right next to you, you have to react to their ideas on the spot, and that builds real critical thinking skills. For example, in my economics seminar last year, we had live debates every week. At first I was nervous, but by the end of the term I could answer difficult questions without much preparation, and that has helped me a lot at my part-time job. That’s why I think in-person classes are the better choice."},
  {h:"Recall a Memory",lines:["I remember a time when …","What happened was …","It was important to me because …"],
   q:"Think about a time when you disagreed with a classmate or a teacher. What happened, and how did you deal with it?",
   a:"I remember a time when I disagreed with my literature teacher about a grade. What happened was that I got a C on an essay I was really proud of, and at first I felt it was unfair. Instead of complaining, I calmly asked her after class to show me what I could improve. She explained that my ideas were good, but I hadn’t supported them with quotes from the book. On my next essay, I used plenty of evidence and got an A. It was important to me because it taught me that asking politely for feedback works much better than getting upset."},
  {h:"Describe Your Lifestyle",lines:["Usually, I …","On top of that, …","That’s how I …"],
   q:"Students often have many deadlines at once. How do you keep track of yours?",
   a:"Usually, I use a planner app on my phone. As soon as a teacher gives us a deadline, I add it to the app and set two reminders: one a week before and one the day before. On top of that, every Sunday evening I spend about ten minutes looking at the coming week. If something looks too busy, I move smaller tasks to quieter days, or I start a big assignment early. That’s how I avoid last-minute stress and almost never miss a due date."}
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
 ${WRT.tips?`<div class="gtip"><b>How to use the templates</b><ul>${WRT.tips.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`:""}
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
 ${SPT.tips?`<div class="gtip"><b>Tips for the interview</b><ul>${SPT.tips.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`:""}
 <div class="tp-chips">${SPT.parts.map((p,i)=>`<a href="#tp${i}" class="tp-chip" data-to="${i}">${esc(p.h)}</a>`).join("")}</div>
 ${SPT.parts.map((p,i)=>`<div class="card tp-card" id="tp${i}"><div class="tp-hd"><h3><span class="tp-n">${i+1}</span>${esc(p.h)}</h3><button class="btn alt tp-cp" data-cp="${i}">Copy</button></div><ol class="tp-ol">${p.lines.map(tpLine).join("")}</ol>
 <div class="tp-q"><b>Sample question</b><p>${wrap(p.q)}</p></div><details class="ga tp-a"><summary>Show sample answer</summary><p>${wrap(p.a)}</p><p class="muted" style="font-size:14px">Tap any word to translate it.</p></details></div>`).join("")}
 <div class="row"><button class="btn alt" id="bk">Back</button></div>`;
 app.querySelectorAll("[data-cp]").forEach(b=>b.onclick=()=>tpCopy(SPT.parts[+b.dataset.cp].lines,b));
 app.querySelectorAll("[data-to]").forEach(a=>a.onclick=e=>{e.preventDefault();document.getElementById("tp"+a.dataset.to).scrollIntoView({behavior:"smooth",block:"start"})});
 document.getElementById("bk").onclick=goBack;
}
