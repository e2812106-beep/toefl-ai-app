// The tutorial for new students: questions (language, focus, level, goal, time), a short text to try, saving a first word,
// the streak, then a tour of the five tabs. It starts by itself only for a student with no progress yet, and can be opened
// again from Profile. It uses no AI: the texts and translations are in js/tutorial-texts.js. Answers are saved in js/study.js.
// Every step is its own screen in the history, so the phone's Back button goes to the step before.
const TUS=["lang","focus","level","try","word","goal","time","streak"];
const TULD={A1:["I know basic words and simple phrases","Знаю простые слова и фразы"],A2:["I can talk about my day and simple things","Могу рассказать о своём дне и простых вещах"],B1:["I can talk about plans and opinions","Могу говорить о планах и своём мнении"],B2:["I understand articles and films quite well","Довольно хорошо понимаю статьи и фильмы"],C1:["I speak freely and understand difficult texts","Говорю свободно и понимаю сложные тексты"]};
let TUR=null; // the open "try it" round: {at: level, low, high, n: how many answered, pick: chosen option}
// A new student: signed in, never saw the tutorial, and nothing saved yet
function tuNew(){
 if(![V,P].every(a=>!a.length)||[AL,SK,GP].some(o=>Object.keys(o).length))return false;
 return !Object.keys(XB).some(b=>b!="gl"&&b!="me"&&Object.keys(xRead(b)).length);
}
const tuOpen=()=>{const m=meGet();return !!ACC&&!m.tut&&!!m.nw}; // started by itself and not finished
// Called after signing in, opening the app and the first cloud load. SYE: without the cloud copy we can't know who is new.
function tuMaybe(){
 if(!ACC||guard||R[idx]!==home||document.getElementById("tour"))return;
 const m=meGet();if(m.tut)return;
 if(!m.nw){if(SYE||!tuNew())return;meSet({nw:1})}
 if(m.st=="tour"){tourStart();return}
 tuGo(TUS.includes(m.st)?m.st:"lang");
}
function tuStart(){TUR=null;tuGo("lang")} // Profile → Show the tutorial again
const tuGo=s=>{go(()=>tuStep(s));scrollTo(0,0)};
const tuNext=s=>{const n=TUS[TUS.indexOf(s)+1];if(n)tuGo(n);else tuHome(tourStart)};
// Back to Today, then fn
function tuHome(fn){
 if(!idx){swap(home);fn&&fn();return}
 addEventListener("popstate",()=>{R.length=1;fn&&fn()},{once:true});
 history.go(-idx);
}
function tuDone(){meSet({tut:Date.now(),st:null,nw:null})}
function tuSkip(){
 tuDone();tuHome(()=>tuToast(meRu("You can open the tutorial again in Profile","Обучение можно открыть снова в профиле")));
}
function tuToast(t){
 const old=document.getElementById("skt");if(old)old.remove();
 const e=document.createElement("div");e.id="skt";e.className="skt tu-toast";e.setAttribute("role","status");e.textContent=t;
 document.body.appendChild(e);setTimeout(()=>e.remove(),4000);
}
// One screen of the tutorial. o = {h: title, p: text, body, next: button text (none = a tap on an option goes on), off: button disabled}
function tuPage(s,o,onNext){
 const i=TUS.indexOf(s)+1;
 app.innerHTML=`<div class="pg tu" id="tux" data-nt><div class="tu-top">${i==1&&meGet().nw?"":`<button class="in-back" id="tub" aria-label="${meRu("Back","Назад")}">${inIcon("back")}</button>`}<div class="pb" role="progressbar" aria-label="${meRu("Tutorial","Обучение")}" aria-valuemin="0" aria-valuemax="${TUS.length}" aria-valuenow="${i}"><i style="width:${100*i/TUS.length}%"></i></div><button class="lnk" id="tusk">${s=="lang"?"Skip · Пропустить":meRu("Skip","Пропустить")}</button></div>
 <div><h1>${o.h}</h1>${o.p?`<p class="muted" style="margin:0">${o.p}</p>`:""}</div>${o.body||""}${o.next?`<button class="btn" id="tun"${o.off?" disabled":""}>${o.next}</button>`:""}</div>`;
 document.getElementById("tusk").onclick=tuSkip;
 // After a reload the history starts at Today, so Back opens the step before instead
 const b=document.getElementById("tub");if(b)b.onclick=()=>{if(i>1&&R[idx-1]===home){swap(()=>tuStep(TUS[i-2]));scrollTo(0,0)}else goBack()};
 const n=document.getElementById("tun");if(n)n.onclick=onNext;
}
const tuOpts=(l,sel)=>`<div class="tu-ch">${l.map(([k,t,d])=>`<button class="opt${k===sel?" sel":""}" data-k="${k}"><span class="tu-t">${t}</span>${d?`<span class="tu-s">${d}</span>`:""}</button>`).join("")}</div>`;
const tuPick=fn=>app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>fn(b.dataset.k));
function tuStep(s){
 tourEnd();rs("tutorial");
 const T=meRu,m=meGet(),f=m.f||"toefl",nxt=()=>tuNext(s);
 if(m.nw&&m.st!=s)meSet({st:s});
 if(s=="lang"){
  tuPage(s,{h:`Welcome${firstName()=="Student"?"":", "+esc(firstName())}!`,p:"Which language is easier for explanations?<br>На каком языке вам удобнее читать объяснения?",body:tuOpts([["ru","Русский"],["en","English"]])});
  tuPick(k=>{GRLANG=k;lsSet("toefl_grlang",k);xNote("gl");nxt()});
 }
 if(s=="focus"){
  tuPage(s,{h:T("What do you want to focus on?","Что для вас сейчас главное?"),p:T("The next steps depend on your answer.","От ответа зависят следующие шаги."),body:tuOpts([["toefl",T("The TOEFL exam","Экзамен TOEFL"),T("I plan to take the exam","Я планирую сдавать экзамен")],["en",T("English for myself","Английский для себя"),T("For life, work, travel or fun","Для жизни, работы, поездок или удовольствия")]],m.f)});
  tuPick(k=>{meSet({f:k});nxt()});
 }
 if(s=="level"){
  tuPage(s,{h:T("What do you think your level is?","Как вы думаете, какой у вас уровень?"),p:T("Choose the closest one. We'll check it with a short text.","Выберите самый близкий вариант. Мы проверим его на коротком тексте."),body:tuOpts([...MELV.map(l=>[l,l,T(...TULD[l])]),["",T("I'm not sure","Не знаю"),T("Let's find out together","Давайте узнаем вместе")]],m.l||null)});
  tuPick(k=>{meSet({l:k});TUR=null;nxt()});
 }
 if(s=="try")tuTry(f,m.l,nxt);
 if(s=="word")tuWord(f,m.l||"A2",nxt);
 if(s=="goal")tuGoal(f,m,nxt);
 if(s=="time"){
  const p=m.nx?m.nx.slice(1):m.s;
  tuPage(s,{h:T("How much time do you have for English each day?","Сколько времени в день у вас есть на английский?"),p:m.nw?T("These become your daily tasks. You can change this later in Profile.","Это станет вашими ежедневными заданиями. Изменить их можно в профиле."):T("New daily tasks start tomorrow. Your streak stays.","Новые задания начнутся завтра. Ваша серия дней сохранится."),body:tuOpts(MEMIN.map(x=>[String(x),T(...meTime([x])),cap(meTasks(x,f).join(", "))]),p?String(p[0]):null)});
  tuPick(k=>{mePlanSet(+k,f,!!m.nw);nxt()});
 }
 if(s=="streak"){
  const p=m.nx?m.nx.slice(1):m.s||[15,f],d=m.nw?skNow():null;
  tuPage(s,{h:T("Keep your streak alive","Не прерывайте серию"),p:T("Finish all your tasks and the day counts. Days in a row make your streak. A little every day works better than a lot once a week, so students who keep their streak are more likely to reach their goal.","Выполните все задания, и день засчитан. Дни подряд складываются в серию. Понемногу каждый день лучше, чем много раз в неделю, поэтому с серией больше шансов дойти до цели."),
   body:`<div class="hero"><div class="hrow2"><span class="hic">${ico("flame")}</span><div class="ht"><p class="hs">${T("Your streak","Ваша серия")}</p><h2>${skCur()} ${T(skCur()==1?"day":"days","дн.")}</h2></div></div></div>
   <div><div class="sh2"><h2>${m.nw?T("Today's tasks","Задания на сегодня"):T("Your daily tasks","Ваши ежедневные задания")}</h2></div><div class="lc gl">${[...skNeedOf(p)].map((k,i)=>{const ok=d&&skHas(d.x,k,d.n);return `<div class="lr${ok?" ok":""}"><span class="ck">${ok?ico("check"):""}</span><span class="tt2">${cap(meTasks(p[0],p[1])[i])}</span></div>`}).join("")}</div></div>
   ${d&&d.x.w?`<p class="muted" style="margin:0">${T("You already saved a word, so the first task is done.","Вы уже сохранили слово, так что первое задание выполнено.")}</p>`:""}`,next:T("Show me the app","Показать приложение")},nxt);
 }
}
// Try it: a question at the chosen level; right = one level up, wrong = one level down, until the level is found (3 questions at most)
function tuTry(f,l,nxt){
 const T=meRu,L=MELV;
 if(!TUR||TUR.f!=f)TUR={f,at:l?L.indexOf(l):1,low:-1,high:L.length,n:0,pick:null};
 const r=TUR,x=TUQ[f][L[r.at]],done=r.pick!=null,ok=r.pick===x.a;
 if(r.end){tuLevel(l,nxt);return}
 tuPage("try",{h:T("Try a short text","Попробуйте короткий текст"),p:T(`Question ${r.n+(done?0:1)}. Take your time, this is not an exam.`,`Вопрос ${r.n+(done?0:1)}. Не спешите, это не экзамен.`),
  body:`<div><div class="passage tu-pas"><h2>${esc(x.h)}</h2>${esc(x.t)}</div><p class="q">${esc(x.q)}</p>${x.o.map((o,i)=>`<button class="opt${done?" locked":""}${done&&i==x.a?" good":done&&i==r.pick?" bad":""}" data-k="${i}"${done?" disabled":""}><b>${"ABCD"[i]}.</b> ${esc(o)}</button>`).join("")}</div>
  ${done?`<div class="wc" role="status" id="tufb"><b class="${ok?"ok":"warn"}">${ok?T("That's right!","Верно!"):T("Not quite.","Не совсем.")}</b><p style="margin:6px 0 0">${esc(T(...x.why))}</p></div>`:""}`,
  next:done?T("Next","Дальше"):""},()=>{
   // the level is found when a right answer meets a wrong one, at the top or bottom level, or after 3 questions
   const at=r.at+(ok?1:-1);r.pick=null;
   if(r.n>=3||at<=r.low||at>=r.high||at<0||at>=L.length)r.end=L[Math.max(0,r.low)];else r.at=at;
   tuTry(f,l,nxt);scrollTo(0,0)});
 if(!done)tuPick(k=>{r.pick=+k;r.n++;if(r.pick===x.a)r.low=r.at;else r.high=r.at;tuTry(f,l,nxt);const b=document.getElementById("tufb");if(b)b.scrollIntoView({block:"nearest"})});
}
// After the questions: the level we suggest, and the student's own choice if it is different
function tuLevel(l,nxt){
 const T=meRu,s=TUR.end,same=!l||l==s;
 tuPage("try",{h:T(`${s} looks like a good start`,`${s} — хорошее начало`),p:T("This is only a first guess from a few questions, not a test result.","Это только первая оценка по нескольким вопросам, а не результат теста."),
  body:`<div class="wc"><span class="big">${s}</span><p style="margin:8px 0 0">${T(...TULD[s])}</p>${same?"":`<p class="muted" style="margin:8px 0 0">${T(`You chose ${l}. You can keep it, or start from ${s}.`,`Вы выбрали ${l}. Можно оставить его или начать с ${s}.`)}</p>`}</div>${same?"":`<button class="btn alt" id="tuk">${T("Keep","Оставить")} ${l}</button>`}`,
  next:T("Start from","Начать с")+" "+s},()=>{meSet({l:s});nxt()});
 const k=document.getElementById("tuk");if(k)k.onclick=nxt;
}
// Tap a word: the same text, one word glows. The translation card and Save are the real ones (lookup in js/words.js);
// the translation is put in its memory (CACHE) first, so nothing is sent to the AI.
function tuWord(f,l,nxt){
 const T=meRu,x=TUQ[f][l],i=x.t.indexOf(x.w),had=hasV(x.d.base);
 tuPage("word",{h:T("Tap the glowing word","Нажмите на выделенное слово"),p:T("In the app you can tap any word in a text to see its translation. Try it and save the word.","В приложении можно нажать на любое слово в тексте и увидеть перевод. Попробуйте и сохраните слово."),
  body:`<div class="passage tu-pas"><h2>${esc(x.h)}</h2>${esc(x.t.slice(0,i))}<span class="w tu-glow" tabindex="0" role="button">${esc(x.w)}</span>${esc(x.t.slice(i+x.w.length))}</div><div id="tuw" role="status"></div>`,next:T("Next","Дальше"),off:!had},()=>{closePop();nxt()});
 const sp=app.querySelector(".tu-glow");CACHE[x.w.toLowerCase()+"|"+ctxOf(sp)]={...x.d};
 const paint=()=>{const b=document.getElementById("tuw"),n=document.getElementById("tun");if(!b||!n||!hasV(x.d.base))return;
  n.disabled=false;sp.classList.remove("tu-glow");
  if(!b.innerHTML)b.innerHTML=`<div class="wc"><b class="ok">${T("Saved to your words!","Слово сохранено!")}</b><p style="margin:6px 0 0">${T("You'll find it in the Words tab. The app will help you remember it with short daily practice.","Оно появится во вкладке Words. Приложение поможет запомнить его с помощью коротких ежедневных упражнений.")}</p></div>`};
 paint();
 const tok=GEN,on=()=>{if(tok!==GEN){document.removeEventListener("click",on);return}paint()};
 document.addEventListener("click",on); // after the Save button's own click
}
// The goal: target score and exam date (TOEFL, the same as Edit goal in Profile), or the level the student wants (English)
function tuGoal(f,m,nxt){
 const T=meRu;
 if(f=="en"){
  const l=[...MELV,"C2"].slice(MELV.indexOf(m.l||"A1")+1);
  tuPage("goal",{h:T("What level do you want to reach?","Какого уровня вы хотите достичь?"),p:T(`You are starting from ${m.l||"A1"}.`,`Вы начинаете с ${m.l||"A1"}.`),body:tuOpts([...l.map(k=>[k,k,TULD[k]?T(...TULD[k]):T("I understand almost everything I read and hear","Понимаю почти всё, что читаю и слышу")]),["",T("I don't know yet","Пока не знаю")]],m.g||null)});
  tuPick(k=>{meSet({g:k});nxt()});return;
 }
 const g=goalGet(),b=[];for(let x=2;x<=6;x+=.5)b.push(x);
 tuPage("goal",{h:T("What is your TOEFL goal?","Какая у вас цель на TOEFL?"),p:T("Leave a field empty if you don't know yet. You can change it in Profile.","Если пока не знаете, оставьте поле пустым. Изменить цель можно в профиле."),
  body:`<div class="wc"><label class="fl" for="tut1">${T("Target score (1–6)","Желаемый балл (1–6)")}</label><select class="fld" id="tut1"><option value="">${T("I don't know yet","Пока не знаю")}</option>${b.map(x=>`<option value="${x}"${g.target===x?" selected":""}>${x.toFixed(1)}</option>`).join("")}</select><label class="fl" for="tud" style="margin-top:14px">${T("Exam date","Дата экзамена")}</label><input class="fld" type="date" id="tud" min="${skKey(new Date())}" value="${esc(g.date)}"></div>`,next:T("Next","Дальше")},()=>{
   const t=document.getElementById("tut1").value;goalSet({date:document.getElementById("tud").value,target:t?+t:null});nxt()});
}

// ===== THE TOUR: the real tabs, one by one, with a card above the tab bar =====
const TOUR={
 today:[()=>home,"Today","Start here every day: your next lesson, today's tasks, your streak and a word of the day.","Начинайте день здесь: следующий урок, задания на сегодня, серия дней и слово дня."],
 toefl:[()=>examMenu,"TOEFL","Everything for the exam: an 8-week plan, full mock tests, AI Training for each section and a guide to the exam.","Всё для экзамена: план на 8 недель, пробные тесты, тренировка с ИИ по каждому разделу и гид по экзамену."],
 grammar:[()=>grammar,"Grammar","Short lessons from A1 to C1: learn a rule, practise it, then take a mini-test. Use the Level button to find yours.","Короткие уроки от A1 до C1: правило, практика и мини-тест. Кнопка «Уровень» поможет найти свои темы."],
 vocab:[()=>vocab,"Words","Your saved words live here. Do Today's practice, play word games, or look up any word in the Dictionary.","Здесь хранятся ваши слова. Проходите ежедневную практику, играйте со словами или ищите любое слово в словаре."],
 account:[()=>profile,"Profile","Your progress, goal and study plan. You can also change the colours and language, or see this tutorial again.","Ваш прогресс, цель и план занятий. Здесь же можно сменить цвета и язык или снова открыть обучение."]};
const tourList=()=>meGet().f=="en"?["today","vocab","grammar","toefl","account"]:["today","toefl","vocab","grammar","account"];
function tourEnd(){
 const o=document.getElementById("tour");if(!o)return;
 o.remove();app.inert=false;const t=document.getElementById("tabs");t.inert=false;t.classList.remove("touring");
 document.querySelectorAll(".tab.spot").forEach(b=>b.classList.remove("spot"));
}
function tourStart(){
 tourEnd();const m0=meGet();if(m0.nw)meSet({st:"tour"});
 const T=meRu,L=tourList(),o=document.createElement("div"),tabs=document.getElementById("tabs");let i=0;
 o.id="tour";o.className="tour";o.dataset.nt="";document.body.appendChild(o);app.inert=true;tabs.inert=true;tabs.classList.add("touring");
 const end=fn=>{tuDone();tourEnd();if(R[idx]!==home)swap(home);else home();scrollTo(0,0);fn&&fn()};
 const card=(h,p,step,a,b)=>{
  o.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-labelledby="toh"><div class="tu-hd"><b id="toh">${esc(h)}</b><span class="muted">${esc(step)}</span></div><p style="margin:6px 0 14px">${esc(p)}</p><div class="row" style="margin:0"><button class="btn alt" id="toa">${esc(a)}</button><button class="btn" id="tob">${esc(b)}</button></div></div>`;
  document.getElementById("tob").focus({preventScroll:true});
 };
 const draw=()=>{
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("spot",b.dataset.tab==L[i]));
  if(i<L.length){
   const [fn,h,en,ru]=TOUR[L[i]];if(R[idx]!==fn())swap(fn());scrollTo(0,0);
   card(h,T(en,ru),`${i+1} / ${L.length}`,i?T("Back","Назад"):T("Skip","Пропустить"),T("Next","Дальше"));
   document.getElementById("toa").onclick=()=>{if(i){i--;draw()}else end()};
   document.getElementById("tob").onclick=()=>{i++;draw()};
   return;
  }
  swap(home);scrollTo(0,0);const f=meFirst(meGet());
  card(T("Your first step","Ваш первый шаг"),T(`We suggest: ${f.t}. It fits your answers.`,`Советуем начать с этого: ${f.t}. Подходит под ваши ответы.`),"",T("Look around","Осмотреться"),T("Start","Начать"));
  document.getElementById("toa").onclick=()=>end();
  document.getElementById("tob").onclick=()=>end(()=>go(f.go));
 };
 o.addEventListener("keydown",e=>{if(e.key=="Escape"){end();return}if(e.key!="Tab")return;e.preventDefault();const a=document.getElementById("toa"),b=document.getElementById("tob");(document.activeElement===b?a:b).focus()});
 draw();
}
