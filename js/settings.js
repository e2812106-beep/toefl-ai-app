// Settings you may want to change: where the tests are saved, exam timing, and the Cloudflare Worker address.
// ===== SETTINGS =====
// file = the Reading tests file in this repo (increase ?v= after editing it). Empty = no Reading tests.
// minutes = [routing module, second module].
const CFG={file:"tests/reading.json?v=8",minutes:[20,10],hardThreshold:0.6};
const AI_URL="https://toefl-ai.e2812106.workers.dev/"; // the address of your Cloudflare Worker
// Listening tests: file = the Listening tests file in this repo (increase ?v= after editing it).
// seconds = the countdown for each question, like the real exam (see the Exam guide): 30 seconds for a question
// about an academic talk, 20 seconds for every other question. Each countdown starts after the recording has played.
const LISTEN={file:"tests/listening.json?v=7",seconds:{talk:30,other:20}};
// Writing practice, Build a Sentence: file = the questions file in this repo (increase ?v= after editing it).
// minutes = the clock shown at the top. It only turns red at 0:00; it does not stop the test.
// Speaking Section: file = the Speaking tests file in this repo (increase ?v= after editing it). Recordings: audio/speaking/.
// 8-week plan: false = the plan is hidden ("Coming soon") until the new original plan is ready (Eldar, 2026-12-16).
const PLAN_ON=false;
const SPK={file:"tests/speaking.json?v=1"};
const BAS={file:"tests/build-sentence.json?v=1",minutes:7};
// Writing practice, Write an E-mail: file = the e-mail tasks file in this repo (increase ?v= after editing it).
// minutes = the clock shown at the top. It only turns red at 0:00; it does not stop the student.
const EML={file:"tests/write-email.json?v=3",minutes:7};
// Writing practice, Academic Discussion: file = the discussion tasks file (increase ?v= after editing it). minutes = the clock (only turns red at 0:00).
const DSC={file:"tests/academic-discussion.json?v=2",minutes:10};
