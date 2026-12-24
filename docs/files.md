# Files and functions

Read this before changing a screen, or when you need to find where something is. The traps (load order, unique names, `?v=` numbers) are in `CLAUDE.md`.

## The look
The look follows `design-redesign/DESIGN.md` (colour tokens at the top of `css/styles.css`; shared pieces: `.hero`, `.lc`/`.lr` list cards, `.tg`/`.tl` tiles, `.sg`/`.sc3` stat cards, `.pb` progress bars, `.seg` switches). The inner list screens follow `design-inner-screens/DESIGN.md` (Steps 0–8 built; Step 9 dropped; Step 10, sublists 4–10, waits for Eldar's word lists; see ROADMAP.md).

Cards marked "Coming soon" are placeholders (see `ROADMAP.md`).

## What each tab has

| Tab | What's in it |
|---|---|
| **Today** (`home()` in `js/home.js`) | Greeting, streak pill (opens the streak page; a day counts when all of its tasks are done; the tasks follow the study plan, see `docs/tutorial.md`), *Continue where you left off* (`contInfo`), TOEFL estimate (`scores`) with target, Today's goals, *Word of the day* |
| **TOEFL** (`examMenu`) | *Exam guide* (how the TOEFL works), *8-week plan* (16 topics with words, reading, listening, speaking, writing and revision), *Mock exam* (`mockMenu`: *Full Exam* opens `fullExam` in `js/full-exam.js`, see `docs/tests.md`; *Speaking Section* opens the saved Speaking tests (`speakTests` in `js/speaking.js`, see `docs/tests.md`); *Reading Section* opens the saved timed reading tests, *Listening Section* opens the timed listening tests with audio, and *Writing Section* opens *Writing practice* (`writingMenu`): *TOEFL Build a Sentence Questions*, *TOEFL Write an E-mail Questions*, *TOEFL Write for an Academic Discussion* (ten new original tests each), and *Writing templates*, which links to *Speaking templates*), *AI Training* on the hub: AI-made tasks for one section: *Reading* opens `textMenu` after the AI warning, `aiReading` in `js/ai-practice.js`; *Writing* opens `aiWriteMenu` (`aiWriting`): the AI writes a new E-mail or Academic Discussion task (Worker task `writegen`) that opens in the normal writing screen, `emRun(0,G)` / `dsRun(0,G)`, with no draft box and no Done mark; *Listening* and *Speaking* open `aiListenMenu` / `aiSpeakMenu` in `js/ai-listen-speak.js`. *Study tools* tiles on the hub: *8-week plan*, *Random exam* (a mix of saved tasks) and *Exam guide* |
| **Grammar** (`grMenu`) | Continue card, then all topics in groups with a search. Topics → mini-lessons with three steps (Learn, Practice, Test), plus midterms and a final exam. The final is locked until the last midterm before it is passed (`grLockBy`). Practise buttons at the bottom: *Random practice* (`grRandom`), *Check my sentence* (`grCheckPage`, AI) and *Grammar exam* (`grExam`, saved in `GP` as `<topic id>-exam`). |
| **Words** (`vocab`) | *Today's practice* (app-checked practice of the words due today, harder as each word gets stronger: `wReview` in `js/practice.js`, `srDue` in `js/vocabulary.js`; see `docs/vocabulary.md`), *Add my own words* (`addWords` in `js/words.js`), *More practice* (the exercise library: *Match pairs*, `matchPairs`, *Fill the gap*, `fillGap`, *Hear and choose*, `hearChoose`, *Dictation*, `dictation`, and *Build a sentence*, `buildSentence`, in `js/practice-games.js`), *Dictionary* (AI word lookup), *My vocabulary* (saved words, with the next review day and where each word came from, `src`, set by `wSrc()` in `js/words.js`), *Topic packs* (`tpList`: 10 themed lists of 12 words), *Academic list* (Academic Word List, sublists 1–3 done so far) |
| **Profile** (`profile()` in `js/home.js`) | Avatar and code, *My exam* (date, days left, estimate vs target, *Edit goal* → `goalPage`), streak week, stats, "AI requests today" bar, *My progress*, *Appearance* switch (Auto / Light / Dark), *Explanations* switch (EN / RU), *My study plan* (`studyPage` in `js/study.js`), *Show the tutorial again* (`tuStart` in `js/tutorial.js`), *Install the app* (`installPage`, hidden when already installed), bug-report link, sign out; for Eldar's account also *Admin screen* (`adminPage` in `js/admin.js`) |

Other features:
- **Click any word** to get an AI translation into Russian, and save it to your vocabulary. It works on plain text everywhere by itself (`twAt` in `js/words.js`), so new screens need nothing. **Not** on: the TOEFL exam (Full Exam, sections, results), the five main screens, the Admin screen, the name at the top of each screen (`h1`), grammar explanations (Learn pages and feedback) and buttons, except answers that are already checked (`.locked` or `aria-disabled="true"`; a button with `disabled` gets no taps at all). The lists are `TWOFF` (screen keys from `rs()`) and `TWNO` (parts of a page). To switch it off for one part of a page, add the attribute `data-nt`; do this for a word whose translation is the answer. Code shared by the Mock exam and AI Training (`emRun`, `dsRun`, `asFb`) uses `wrap()` only in AI Training.
- **Saved tests work like the real exam**: Module 1 (20 min) decides if Module 2 (10 min) is the easy or hard version (60% or more → hard). The exam clock works from the real time (`startTick`, `clockTick`, `S.end` in `js/exam.js`), so locking the phone doesn't stop it. In the score estimate the easy route is capped at 3.5 (`EASY_CAP` in `js/home.js`, from the Exam guide), except on tests that have no hard Module 2 (`nh` in the saved result).
- After a test, students can review mistakes and ask the AI to **explain** each one.
- Progress is **saved on the device and synced to the cloud**, so it is the same on phone and computer.

## The files

There is **no build step** and no framework. It is plain HTML, CSS and JavaScript. The browser loads the files directly.

```
index.html               The page itself: icons, the header, the empty screen area, the tab bar, and the list of files to load
css/styles.css           All the app's styles (colours are variables on :root, like --teal and --gold; dark colours are on :root[data-theme="dark"])
js/                      All the JavaScript (see the table below)
tests/                   The saved tests: reading.json, listening.json, build-sentence.json, write-email.json, academic-discussion.json, speaking.json (10 tests each); full-exam.json (3 exam-only tests, used only by the Full Exam)
audio/v2/                All recordings (Kokoro text-to-speech): listening/testN/, speaking/testN/, plan/
exam-guide.json          Text of the TOEFL Exam guide
plan.json                Content of the 8-week plan (16 original topics of 12 words, final test of 48). Talks and conversations are in audio/v2/plan/
academic-words.json      Academic Word List entries (all 570 word families, sublists 1–10). `forms` = the word family (`w`, `pos`, `ru`); a form can have `f`, a list of its other forms (accessed, accesses…, British spellings)
topic-packs.json         Topic packs: 10 themed TOEFL word lists of 12 words (id, title, desc, words: word, pos, ru, example, example_ru)
grammar/index.json       List of grammar topics and lesson titles (used by the library and search)
grammar/present-tenses.json   Full content of one grammar topic: lessons, practice, tests, assessments
grammar/past-tenses.json      The second grammar topic (Past Tenses: 3 blocks, 8 mini-topics, 2 midterms, final)
grammar/future-forms.json, articles.json ...   The topics from Eldar's list of 2026-12-23 (one file per topic; tests, one midterm, final)
grammar/word-order.json       The third grammar topic (Word Order: 5 blocks, 15 mini-topics, 3 midterms, final "Final Challenge")
privacy.html             The public Privacy Policy page (plain HTML, opens without signing in; linked from Profile and the sign-in screen)
manifest.webmanifest     Lets students install the site on the phone's home screen (name, colours, icons). Icons are in icons/
ROADMAP.md               Project status: what's live, waiting, next ideas, known bugs, decisions that still apply
docs/                    Detailed guides for Claude and humans, and history.md (finished work) (NOT part of the website)
worker/worker.js         Backup copy of the Cloudflare Worker code (NOT part of the website)
worker/README.md         How the Worker is set up (bindings, database tables)
design-redesign/, design-inner-screens/, design-vocabulary/   The designs the screens were built from (mockups, screenshots, notes; NOT part of the website)
.github/workflows/       Runs the content checker on GitHub for every push and pull request
tools/check-voices.js    Checks how AI Training chooses voices: `node tools/check-voices.js` (NOT part of the website)
tools/check-admin.js     Checks the locks of the admin screen: `node tools/check-admin.js` (NOT part of the website)
tools/check-tutorial.js  Checks the tutorial texts and the streak rules: `node tools/check-tutorial.js` (NOT part of the website)
tools/check-content.js   Content checker: `node tools/check-content.js` checks every test and content JSON file (NOT part of the website)
```

## The JavaScript files (in the order index.html loads them)

| File | What's in it |
|---|---|
| `js/theme.js` | Light and dark colours. Loaded in `<head>` (before the rest) so the page never flashes the wrong colours. `setTheme("auto"/"light"/"dark")`; "auto" follows the device's dark mode setting |
| `js/grammar.js` | Grammar, part 1: the Grammar CSS and two icons, small helpers, the EN/RU language (`GRLANG`, `grS`, `grF`), loading the JSON files (`grIndex`, `grTopicData`) and progress (`grSet`, `grRec`, `grLockBy`) |
| `js/grammar-screens.js` | Grammar, part 2: the screens (`grMenu`, `grTopic`, `grLesson`, `grAssess`, `grRandom`, `grCheckPage`, `grExam`) |
| `js/grammar-exercises.js` | Grammar, part 3: the exercise types (`grItem`, `grAskAI`) and the runner for practice sets, tests, midterms and finals (`grRunPage`) |
| `js/settings.js` | **Settings you may change:** `CFG` (Reading tests file, exam minutes, hard/easy threshold), `LISTEN` (Listening tests file and the seconds per question: 30 after an academic talk, 20 for the rest), `BAS` / `EML` / `DSC` (the three Writing files and their clocks), `SPK` (Speaking tests file), `TED` (the test edition, see "Test edition" below), `AI_URL` (the Worker address) and `PLAN_ON` (false = the 8-week plan shows "Coming soon"; true since 2026-12-16) |
| `js/sheet.js` | `load()` reads `tests/reading.json`; `getTests()` reads a tests JSON file (also used by Listening) |
| `js/helpers.js` | Shared helpers: `app` (the screen area), `esc()` (makes text safe to show), `fmt()` (m:ss), `shuffle()` (fair random order), `sentencesOf()` (splits a passage into sentences, used by "click the sentence"), `lsSet()` (saves to localStorage; shows a bar if the device storage is full), `srSay()` (a short message for screen readers, in the hidden `#srl` live region), `mcard()` (menu cards), `comingSoon()`, and the inner-screen list pieces (`listRow`, `chips`/`onChips`, `backHead`, `contRow`, `searchBox`, `secHead`, `testTile`; styles are the `.in-*` classes in `css/styles.css`, rules in `design-inner-screens/DESIGN.md`) |
| `js/navigation.js` | `go(fn)` opens a new screen, `swap(fn)` replaces the current screen, `goBack()` goes back. Makes the phone/browser Back button work. `guard` stops students leaving a test by accident; during a Reading or Listening test the "Leave this test?" box offers *Save and leave* (and the test is saved by itself if the page is closed) |
| `js/exam.js` | TOEFL tab: hub with bands and *Recommended next* (`examMenu`), mock exam menu, the Reading tests list (`savedTests`: stats strip, All / To do / Done chips, band chips), random exam, running a timed test (`startMod`, `show`, `endMod`, `modBreak`), pausing and continuing a test (`runSave`, `runResume`, box `toefl_run`), results, AI explanations of mistakes |
| `js/listening.js` | Listening tests: the tests grid (`listenTests`: Adaptive / Standard / Advanced tiles worked out from the file: both Module 2 versions / easy only / hard only), loads `tests/listening.json`, plays each recording once (`lShow`, `lPlay`) |
| `js/plan.js` | The 8-week plan: `planMenu`, `planTopic`, `planFinal`, `planCheck`. Progress is saved on the device (`toefl_plan`) and synced to the cloud; `savePL()` calls `xNote("pl")`. The plan of 2026-12-16 uses new progress keys (`dn` done marks, `rq` checked quizzes, `s2_`, `f2_`, `m2_`… answers), so answers saved for the old plan are ignored. Words have `g` (a = Academic, t = TOEFL, s = Topic), `ru`, `col` (word partner) and `fam` (word family); each topic has `review` words and a `conv` (campus conversation, quiz kind `c`). Sources and the build/check scripts are in the project files, `content/plan/` |
| `js/words.js` | Clickable words: `wrap()` makes words clickable (`wrapHi()` also makes chosen words bold), `twAt()` finds the tapped word in all other text, `lookup()` translates them; My words list (`myVocab`: sort, search, Due / Learned chips, Today / This week / Earlier groups by `t`, the time a word was saved) *Add my words* (`addWords`), Edit word (`editWord`) and the saved-word page (`myWord`, with Edit, Remove and a link to the academic word page when the word is in the Academic list). `LEARNED_DAYS` sets when a saved word counts as learned |
| `js/ai.js` | `callAI()`: **every** request to the Cloudflare Worker goes through here. It gives up after a time limit (`AI_WAIT`: 20 s for load/save/login, 90–120 s for AI Training tasks and writing checks, 60 s for speaking feedback, 45 s for the rest) with the error `timeout` (`network` when there is no connection) |
| `js/ai-practice.js` | AI Training → Reading (AI reading exercises, once called *Train text*): `aiReading` (warning, then `textMenu`), `readRun`, `ctwQuiz`, `readQuiz`; AI Training → Writing: `aiWriting`, `aiWriteMenu`, `aiWriteRun` |
| `js/ai-listen-speak.js` | AI Training → Listening (`aiListening`, `aiListenMenu`, `alRun`: Worker task `listengen` writes a script and questions; the phone reads it aloud with `lsSpeak`, speechSynthesis, sentence by sentence; `lsPick` chooses the most natural voice on the device for each speaker, `lsStop` stops it; after a change run `node tools/check-voices.js`; `alScript` for conversation / announcement / talk, `alResponse` for Listen and Choose a Response) and → Speaking (`aiSpeaking`, `aiSpeakMenu`, `asRun`: Worker task `speakgen`; `asRepeat` = Listen and Repeat, checked on the phone with `lsMatch`; `asInterview` = Take an Interview, 45 s per answer, speech-to-text with the browser's SpeechRecognition (`lsListen`) or typed, feedback from Worker task `speakcheck`) |
| `js/vocabulary.js` | Words tab hub (`vocab`: Today's practice card, Add my own words), the Dictionary, the review schedule: due words (`srDue`), `srSet`, Learned count, and the topic packs (`tpList`, `tpPage`: save one word or all to My words with source "Topic pack · <title>", `tpPractice`: the 5 exercises on a pack's words via `pgSrc`) |
| `js/practice.js` | Today's practice: the rules (`prStep`, `prNext`, `prOptions`, `prGap`, `prCheck`, `prParse`, `wForms`; checked by `node design-vocabulary/checks/practice.check.js`) and the practice screens (`wReview`) |
| `js/practice-games.js` | The exercise library (More practice). Words come from `pgWords()`: the saved words, or one Academic sublist after `pgSrc(n)`, or a topic pack after `pgSrc({back,src,tip,list})` (`PGS`; `vocab()` sets it back to null; with a sublist, a mistake only drops the level of a word that is also in My words, and the results page offers *Save N words to My words*): *Match pairs* (`matchPairs`, rules `mpRounds`, `mpMiss`) *Fill the gap* (`fillGap`, rules `fgItems`, `fgRounds`), *Hear and choose* (`hearChoose`, rule `hcOptions`), *Dictation* (`dictation`, rules `dcCheck`, `dcDiff`) and *Build a sentence* (`buildSentence`, rules `sbTokens`, `sbItems`, `sbCheck`, `sbShuffle`; not the same as the TOEFL Writing Build a Sentence in `js/writing.js`) |
| `js/exam-guide.js` | Shows `exam-guide.json` |
| `js/writing.js` | Writing practice: `writingMenu` is one screen with three tabs (`wTab`: `bs` / `em` / `ds`; `bsMenu`, `emMenu`, `dsMenu` open it on that tab; `wHow` is the "How this task works" page), Build a Sentence (`bsRun`, `bsCheck`), Write an E-mail (`emRun`), Academic Discussion (`dsRun`) |
| `js/templates.js` | The Writing templates page (`wtPage`, text in `WRT`) and the Speaking templates page (`stPage`, text in `SPT`) |
| `js/speaking.js` | Mock exam → Speaking Section: the saved Speaking tests (`speakTests` grid, `spTest` page with the two parts), `loadSP`, `spPlay` / `spStop` (plays one recording from `audio/`). The parts run in `asRepeat` / `asInterview` (`js/ai-listen-speak.js`) with the recordings passed as `o` |
| `js/academic.js` | Shows `academic-words.json`: the list of sublists (`acadLists`), *Practise Sublist N* (`acadPractice`: the 5 More practice exercises on one sublist's words, see `pgSrc` in `js/practice-games.js`), one sublist (`acadList`, with the learned circles, `alToggle`) and the word page (`acadWord`: every word can be tapped, `awPop` shows a family word's translation from the file without AI; examples with the word in bold, word family, Save and Mark as learned buttons fixed above the tab bar, `.in-acts`) |
| `js/streak.js` | Daily streak: the tasks of each day (`skNeedOf`, `skNow`), marking them (`skMark`) and the streak page. See `docs/tutorial.md` |
| `js/study.js` | The study plan (`meGet`, `meSet`, `mePlanSet`), the first lesson (`meFirst`) and *My study plan* (`studyPage`) |
| `js/tutorial-texts.js` | The short texts, questions and word cards of the tutorial (`TUQ`) |
| `js/tutorial.js` | The tutorial for new students (`tuMaybe`, `tuStep`) and the tour of the tabs (`tourStart`) |
| `js/home.js` | Today (`home`) and Profile (`profile`) screens, score estimate (`scores`, `testBand`), exam goal (`goalPage`), *Continue* (`lastNote`, `contInfo`), word of the day, My progress |
| `js/seen.js` | Remembers which saved exercises a student has seen (`seenTask`, `seenMark`) and tells the last day (`seenTaskDay`, `seenDay`; 0 = never). It also reads older results, drafts and the plan. For the Full Exam |
| `js/full-exam.js` | Mock exam → Full Exam: the start page (`fullExam`), choosing exercises (`fxPick`, `fxMix`, `fxOld`), running each part (`fxNext`, `fxBegin`, `fxWrite`), AI marking (`fxMark`), bands (`fxBands`, `fxStore`) and results (`fxResults`). Reading and Listening run in `js/exam.js`; Build a Sentence and Speaking run in their normal screens in exam mode |
| `js/admin.js` | The private Admin screen (Profile → Admin screen): the password form (`admRun`, `admGate`) and the list of students (`adminPage`) and one student's page (`adminStudent`; `admClean` drops broken data first) , AI use today (`adminUsage`), adding a student (`adminAdd`) and the Manage part of a student's page (`admManage`). See `docs/admin.md` |
| `js/account.js` | Sign in, sign out, asking the student's own name once (`nameAsk`), syncing progress with the cloud (`syncNow`), the warning bar when a cloud save fails (`syncBar`), keeping the saved data under the Worker's 200,000-character limit (`slimDoc`), syncing the "boxes" (`XB`, `xNote`, see below), the daily AI allowance bar |
| `js/main.js` | Tab bar, reopening the last screen after a reload, and starting the app (`load().then(start)`). **Must stay last** |

**Shared names, an example:** the Grammar files use `app`, `go`, `swap`, `goBack`, `esc`, `rs`, `GEN`, `guard`, `GP`, `saveGP` and `shell` from the other files. That is why renaming needs a search in every file first.

## Short variable names you will see
`V` saved words · `P` finished tests · `AL` learned academic words · `GP` grammar progress · `ACC` signed-in account · `SY` sync info · `S` the running exam · `D` / `ALL` test data · `R` / `idx` screen history · `GEN` a counter that stops old screens from drawing after the student has moved on.
