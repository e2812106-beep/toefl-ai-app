// Tabs at the bottom, reopening the last screen after a reload, and starting the app. Loaded last.
function grammar(){if(typeof grMenu=="function")grMenu();else{rs("grammar");app.innerHTML=`<h1>Grammar</h1><div class="card"><b>Coming soon</b><p class="muted" style="margin:6px 0 0">Grammar practice is coming later.</p></div>`}}
let TAB="today";
const TM={home:"today",streakPage:"today",profile:"account",goalPage:"account",studyPage:"account",installPage:"account",adminPage:"account",progress:"account",examMenu:"toefl",guide:"toefl",savedTests:"toefl",listenTests:"toefl",speakTests:"toefl",fullExam:"toefl",planMenu:"toefl",mockMenu:"toefl",writingMenu:"toefl",wHow:"toefl",bsMenu:"toefl",emMenu:"toefl",dsMenu:"toefl",wtPage:"toefl",stPage:"toefl",textMenu:"toefl",aiWriteMenu:"toefl",aiListenMenu:"toefl",aiSpeakMenu:"toefl",grammar:"grammar",gLib:"grammar",vocab:"vocab",addWords:"vocab",matchPairs:"vocab",fillGap:"vocab",hearChoose:"vocab",dictation:"vocab",buildSentence:"vocab",myVocab:"vocab",acad:"vocab",acadLists:"vocab",acadAbout:"vocab",tpList:"vocab"};
function shell(){const on=!!ACC&&!guard;syncBar();document.body.classList.toggle("sh",on);document.getElementById("top").hidden=true; // the new design has no top bar
 document.body.classList.toggle("xo",!!document.getElementById("xb"));document.getElementById("tabs").hidden=!on||!!document.getElementById("prx")||!!document.getElementById("tux"); // no tabs during Today's practice and the tutorial
 document.querySelectorAll(".tab").forEach(b=>{const a=b.dataset.tab==TAB;b.classList.toggle("on",a);b.setAttribute("aria-current",a?"page":"false")})}
new MutationObserver(shell).observe(app,{childList:true});
document.getElementById("tabs").addEventListener("click",e=>{const b=e.target.closest(".tab");if(!b)return;const f={today:home,toefl:examMenu,grammar:grammar,vocab:vocab,account:profile}[b.dataset.tab];if(R[idx]!==f)go(f)});
function rs(k){TAB=TM[k]||TAB;WH[idx]=k;try{sessionStorage.setItem("toefl_where",k)}catch(e){}}
const CH={
 examMenu:[home,examMenu],
 savedTests:[home,examMenu,mockMenu,savedTests],listenTests:[home,examMenu,mockMenu,listenTests],speakTests:[home,examMenu,mockMenu,speakTests],mockMenu:[home,examMenu,mockMenu],fullExam:[home,examMenu,fullExam],  guide:[home,examMenu,guide],planMenu:[home,examMenu,planMenu],
 
 textMenu:[home,examMenu,textMenu],aiWriteMenu:[home,examMenu,aiWriteMenu],aiListenMenu:[home,examMenu,aiListenMenu],aiSpeakMenu:[home,examMenu,aiSpeakMenu],
 writingMenu:[home,examMenu,mockMenu,writingMenu],bsMenu:[home,examMenu,mockMenu,bsMenu],emMenu:[home,examMenu,mockMenu,emMenu],dsMenu:[home,examMenu,mockMenu,dsMenu],wHow:[home,examMenu,mockMenu,writingMenu,wHow],wtPage:[home,examMenu,mockMenu,writingMenu,wtPage],stPage:[home,examMenu,mockMenu,writingMenu,wtPage,stPage],
 vocab:[home,vocab],
 myVocab:[home,vocab,myVocab],
 addWords:[home,vocab,addWords],
 matchPairs:[home,vocab,matchPairs],
 fillGap:[home,vocab,fillGap],
 hearChoose:[home,vocab,hearChoose],
 dictation:[home,vocab,dictation],
 buildSentence:[home,vocab,buildSentence],
 acad:[home,vocab,acad],
 acadLists:[home,vocab,acad,acadLists],
 acadAbout:[home,vocab,acad,acadLists,acadAbout],
 tpList:[home,vocab,tpList],
 grammar:[home,grammar],gLib:[home,grammar],
 profile:[home,profile],
 progress:[home,profile,progress],
 goalPage:[home,profile,goalPage],
 studyPage:[home,profile,studyPage],
 installPage:[home,profile,installPage],
 adminPage:[home,profile,adminPage],
 streakPage:[home,streakPage]
};
function resume(){
 let k="";try{k=sessionStorage.getItem("toefl_where")||""}catch(e){}
 const c=CH[k];
 if(!c||(k=="planMenu"&&!PLAN_ON)){home();return}
 R=c.slice();
 for(let i=1;i<c.length;i++)history.pushState({i},"");
 idx=c.length-1;guard=false;GEN++;
 c[idx]();
}
window.addEventListener("beforeunload",e=>{if(guard){e.preventDefault();e.returnValue=""}});
function start(){if(ACC){LS=Date.now();if(tuOpen())home();else resume();if(tuOpen())tuMaybe();syncNow().then(tuMaybe)}else login()}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&ACC&&Date.now()-LS>30000){LS=Date.now();syncNow()}
 // The student switches app, locks the phone or closes the tab: save unsaved progress to the cloud now,
 // instead of waiting for the usual 2–10 seconds (the phone may stop the page before then)
 if(document.hidden&&ACC&&SY.dirty){clearTimeout(ST);syncNow()}});
history.replaceState({i:0},"");R[0]=home;
load().then(start);
