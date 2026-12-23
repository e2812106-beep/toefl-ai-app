// Settings you may want to change: where the tests are saved, exam timing, and the Cloudflare Worker address.
// ===== SETTINGS =====
// file = the Reading tests file in this repo (increase ?v= after editing it). Empty = no Reading tests.
// minutes = [routing module, second module].
const CFG={file:"tests/reading.json?v=18",minutes:[20,10],hardThreshold:0.6};
const AI_URL="https://toefl-ai.e2812106.workers.dev/"; // the address of your Cloudflare Worker
// Listening tests: file = the Listening tests file in this repo (increase ?v= after editing it).
// seconds = the countdown for each question, like the real exam (see the Exam guide): 30 seconds for a question
// about an academic talk, 20 seconds for every other question. Each countdown starts after the recording has played.
const LISTEN={file:"tests/listening.json?v=17",seconds:{talk:30,other:20}};
// Writing practice, Build a Sentence: file = the questions file in this repo (increase ?v= after editing it).
// minutes = the clock shown at the top. It only turns red at 0:00; it does not stop the test.
// Speaking Section: file = the Speaking tests file in this repo (increase ?v= after editing it). Recordings: audio/speaking/.
// Test edition: 2 = the new original tests (from 2026-12-16). Done marks, drafts, results and paused tests are saved with
// this number, so results from the old tests (edition 1) never mark the new tests as done. Old scores still count in the TOEFL estimate.
const TED=2;
const pNow=x=>(x&&x.e||1)===TED; // a finished Reading/Listening result of the current tests
// 8-week plan: false = the plan is hidden ("Coming soon"). The new original plan went live on 2026-12-16.
const PLAN_ON=true;
const SPK={file:"tests/speaking.json?v=11"};
// Mock exam, Full Exam: file = the 3 exam-only tests (increase ?v= after editing it). They are used only there. Recordings: audio/v2/full/.
const FXF={file:"tests/full-exam.json?v=1"};
const BAS={file:"tests/build-sentence.json?v=11",minutes:7};
// Writing practice, Write an E-mail: file = the e-mail tasks file in this repo (increase ?v= after editing it).
// minutes = the clock shown at the top. It only turns red at 0:00; it does not stop the student.
const EML={file:"tests/write-email.json?v=13",minutes:7};
// Writing practice, Academic Discussion: file = the discussion tasks file (increase ?v= after editing it). minutes = the clock (only turns red at 0:00).
const DSC={file:"tests/academic-discussion.json?v=12",minutes:10};
