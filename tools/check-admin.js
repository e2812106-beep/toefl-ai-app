// Checks the locks of the admin screen in worker/worker.js, with a small test database in memory (nothing online is touched).
// Run from the project folder: node tools/check-admin.js (needs Node 22.13 or newer)
const fs=require("fs"),os=require("os"),path=require("path"),assert=require("assert"),{DatabaseSync}=require("node:sqlite");
const db=new DatabaseSync(":memory:");
db.exec(`CREATE TABLE students (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL UNIQUE, label TEXT NOT NULL, is_admin INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL DEFAULT (strftime('%s','now')), daily_limit INTEGER NOT NULL DEFAULT 1000, given TEXT);
CREATE TABLE progress (student_id INTEGER PRIMARY KEY, data TEXT NOT NULL, ver INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL DEFAULT (strftime('%s','now')));
CREATE TABLE login_fails (ip TEXT PRIMARY KEY, n INTEGER NOT NULL, ts INTEGER NOT NULL);
CREATE TABLE ai_usage (student_id INTEGER NOT NULL, day TEXT NOT NULL, used REAL NOT NULL DEFAULT 0, PRIMARY KEY (student_id, day));
CREATE TABLE known_ips (student_id INTEGER NOT NULL, ip_hash TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (student_id, ip_hash));
CREATE TABLE admin_auth (student_id INTEGER PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL, fails INTEGER NOT NULL DEFAULT 0, fail_ts INTEGER NOT NULL DEFAULT 0);
CREATE TABLE admin_sessions (token_hash TEXT PRIMARY KEY, student_id INTEGER NOT NULL, expires INTEGER NOT NULL);
INSERT INTO students (code,label,is_admin) VALUES ('TESTA','Teacher',1),('TESTB','Student B',0),('TESTC','Student C',0);`);
const doc={v:[{word:"a",translation:"b"}],k:{"2026-12-01":{w:1,v:1,t:1}},p:[],la:{},g:{},x:{em:{"2:0":[1,"SECRET TEXT"]},w:{"bs|2:0":[1,8]},fx:{cur:[1,"SECRET EXAM"],"h|1":[1,{O:4}]}}};
db.prepare("INSERT INTO progress (student_id,data) VALUES (2,?)").run(JSON.stringify(doc));
// The same calls as Cloudflare's D1, on the test database
const DB={prepare(sql){const st=db.prepare(sql),mk=a=>({bind:(...x)=>mk(x),first:async()=>st.get(...a)||null,all:async()=>({results:st.all(...a)}),run:async()=>({meta:{changes:Number(st.run(...a).changes)}})});return mk([])}};
(async()=>{
 const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),"adm-")),"worker.mjs");fs.copyFileSync(path.join(__dirname,"..","worker","worker.js"),f);
 const W=(await import("file://"+f)).default;
 const call=async(code,task,o={})=>{const r=await W.fetch(new Request("https://x/",{method:"POST",headers:{Origin:"https://e2812106-beep.github.io","Content-Type":"application/json"},body:JSON.stringify({code,task,...o})}),{DB});const t=await r.text();return {s:r.status,j:JSON.parse(t),t}};
 const K="a".repeat(64),BAD="b".repeat(64);
 const jobs=[...new Set(fs.readFileSync(f,"utf8").match(/"admin_[a-z]+"/g).map(x=>x.slice(1,-1)))].filter(t=>t!=="admin_");
 const open=["admin_status","admin_setpass","admin_login"];
 // a student gets nothing; without the password an admin gets nothing either
 for(const t of jobs){
  assert.equal((await call("TESTB",t,{key:K,token:K,id:1})).s,403,t+" must refuse a student");
  if(!open.includes(t))for(const token of [undefined,"",K,{}])assert.deepEqual((await call("TESTA",t,{token,id:2})).j,{error:"admin locked"},t+" must need the password");
 }
 assert.equal(db.prepare("SELECT count(*) n FROM admin_auth").get().n,0);
 // choosing the password works once
 assert.equal((await call("TESTA","admin_status")).j.set,false);
 assert.equal((await call("TESTA","admin_setpass",{key:"short"})).s,400);
 const token=(await call("TESTA","admin_setpass",{key:K})).j.token;assert(/^[0-9a-f]{64}$/.test(token));
 assert.equal((await call("TESTA","admin_setpass",{key:BAD})).s,409);
 // the list: no codes and no texts
 const l=await call("TESTA","admin_list",{token});assert.equal(l.s,200);assert.equal(l.j.students.length,3);
 assert(!/TEST[ABC]/.test(l.t)&&!l.t.includes("SECRET"));
 assert.deepEqual(l.j.students.find(x=>x.id===2).k,doc.k);
 // one student: the marks, but no code and no text the student wrote
 const o=await call("TESTA","admin_student",{token,id:2});assert.equal(o.s,200);
 assert(!/TEST[ABC]/.test(o.t)&&!o.t.includes("SECRET"));assert.equal(o.j.words,1);assert.deepEqual(o.j.w,doc.x.w);assert.deepEqual(o.j.fx,{"h|1":[1,{O:4}]});
 assert.equal((await call("TESTA","admin_student",{token,id:3})).j.words,0); // never opened the app
 assert.equal((await call("TESTA","admin_student",{token,id:99})).s,404);assert.equal((await call("TESTA","admin_student",{token,id:"2"})).s,400);
 // AI use: today's units per account and in total
 const today=new Date().toISOString().slice(0,10);db.prepare("INSERT INTO ai_usage VALUES (2,?,120.5),(3,?,30),(2,'2020-01-01',999)").run(today,today);
 const u=(await call("TESTA","admin_usage",{token})).j;assert.equal(u.days.length,7);assert.deepEqual(u.days[6],{day:today,used:150.5});assert.equal(u.students[0].id,2);assert.equal(u.students.length,3);
 // managing: a new student can sign in; a new code replaces the old one; a paused student can't sign in; the progress stays
 const good=/^[A-HJKMNP-Z2-9]{5}$/,a1=await call("TESTA","admin_add",{token,label:"  New   One ",limit:500});assert(good.test(a1.j.code));assert.equal(a1.j.label,"New One");
 const li=await call(a1.j.code,"login");assert.equal(li.s,200);assert.equal(li.j.admin,false);assert.equal(li.j.quota.limit,500);
 for(const x of [{label:"",limit:1},{label:"x".repeat(41),limit:1},{label:"A",limit:-1},{label:"A",limit:1.5},{label:"A"},{label:5,limit:1}])assert.equal((await call("TESTA","admin_add",{token,...x})).s,400);
 const nc=(await call("TESTA","admin_newcode",{token,id:3})).j.code;assert(good.test(nc));assert.equal((await call("TESTC","login")).s,401);assert.equal((await call(nc,"login")).s,200);
 await call("TESTA","admin_update",{token,id:3,active:false});assert.equal((await call(nc,"login")).s,401);
 await call("TESTA","admin_update",{token,id:3,active:true});assert.equal((await call(nc,"login")).s,200);
 await call("TESTA","admin_update",{token,id:3,limit:0});assert.equal((await call(nc,"login")).j.quota.limit,0);
 for(const x of [{active:false},{limit:5},{active:1}])assert.equal((await call("TESTA","admin_update",{token,id:1,...x})).s,400); // never the admin's own account
 assert.equal((await call("TESTA","admin_newcode",{token,id:1})).s,400);assert.equal((await call("TESTA","admin_update",{token,id:3,active:1})).s,400);
 assert.equal(db.prepare("SELECT count(*) n FROM progress WHERE student_id=2").get().n,1);
 // the student's own name: once, letters only, and the teacher's name is kept
 assert.equal((await call("TESTB","login")).j.askName,true);assert.equal((await call("TESTA","login")).j.askName,false);
 for(const name of ["","  ","<b>x</b>","123","x".repeat(41),5,null])assert.equal((await call("TESTB","setname",{name})).s,400);
 assert.equal((await call("TESTB","setname",{name:"  Анна   О'Нил-Петрова "})).j.label,"Анна О'Нил-Петрова");
 assert.equal((await call("TESTB","setname",{name:"Other"})).j.label,"Анна О'Нил-Петрова");
 const ld=(await call("TESTB","load")).j;assert.equal(ld.askName,false);assert.equal(ld.label,"Анна О'Нил-Петрова");
 const nm=(await call("TESTA","admin_student",{token,id:2})).j;assert.equal(nm.label,"Анна О'Нил-Петрова");assert.equal(nm.given,"Student B");
 assert.equal((await call("TESTA","setname",{name:"Hacked"})).j.label,"Teacher");
 // Eldar corrects a name: the student gets it and isn't asked again
 for(const label of ["","  ","x".repeat(41),5])assert.equal((await call("TESTA","admin_update",{token,id:2,label})).s,400);
 assert.equal((await call("TESTA","admin_update",{token,id:1,label:"X"})).s,400);
 await call("TESTA","admin_update",{token,id:2,label:" Anna  P "});
 const en=(await call("TESTB","load")).j;assert.equal(en.label,"Anna P");assert.equal(en.askName,false);assert.equal((await call("TESTA","admin_student",{token,id:2})).j.given,"Student B");
 // a stolen token is useless with a student's code
 assert.equal((await call("TESTB","admin_list",{token})).s,403);
 // wrong passwords lock the sign-in, even for the right one; the open session keeps working
 for(let i=0;i<5;i++)assert.equal((await call("TESTA","admin_login",{key:BAD})).s,403);
 assert.equal((await call("TESTA","admin_login",{key:K})).s,429);
 assert.equal((await call("TESTA","admin_list",{token})).s,200);
 db.exec("UPDATE admin_auth SET fail_ts = fail_ts - 901");
 const t2=(await call("TESTA","admin_login",{key:K})).j.token;assert(t2&&t2!==token);
 // lock and expiry
 await call("TESTA","admin_lock",{token:t2});assert.equal((await call("TESTA","admin_list",{token:t2})).s,403);
 db.exec("UPDATE admin_sessions SET expires = 1");assert.equal((await call("TESTA","admin_list",{token})).s,403);
 // nothing readable is stored
 const st=JSON.stringify(db.prepare("SELECT * FROM admin_auth").all())+JSON.stringify(db.prepare("SELECT * FROM admin_sessions").all());
 assert(!st.includes(K)&&!st.includes(token));
 console.log("All admin checks passed");
})().catch(e=>{console.error(e);process.exit(1)});
