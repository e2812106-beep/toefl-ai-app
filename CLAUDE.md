# CLAUDE.md

Guide for Claude (and humans) working on **Your English Studio** (`toefl-ai-app`).

> **Start here: read [`ROADMAP.md`](ROADMAP.md) first.** It says what is live, what is waiting on Eldar, the next ideas, known bugs and limitations, and the decisions already made. **At the end of your work, update `ROADMAP.md`** in the same pull request (current state, new ideas, bugs, decisions and the "Last updated" line).

## Rules for working on this project

1. **The owner is a beginner.** Explain every change in simple, plain language: what you changed, why, and how to check it works. Avoid jargon, or explain it when you must use it.
2. **Make small changes.** One fix or one feature at a time. Do not rewrite or "clean up" code that you were not asked to touch.
3. **Don't break existing features.** Before changing something, check what else uses it (search for the function or variable name in every file in `js/`). After changing it, test the parts of the app that use it.
4. Ask before doing anything big (moving code into new files, renaming things, changing how data is saved).
5. **Merging and deploying need no permission** (Eldar, 2026-12-12): when the work is done and checked, merge the pull request into `main` and deploy the Worker if it changed.

## What the app does

A mobile-friendly web app that helps Russian-speaking students prepare for the **TOEFL** exam (Reading, Listening, Writing and Speaking) and study English. Students sign in with a **5-character code** from their teacher. The look follows `design-redesign/DESIGN.md` (colour tokens at the top of `css/styles.css`; shared pieces: `.hero`, `.lc`/`.lr` list cards, `.tg`/`.tl` tiles, `.sg`/`.sc3` stat cards, `.pb` progress bars, `.seg` switches). The inner list screens follow `design-inner-screens/DESIGN.md` (Steps 0–8 built; Step 9 dropped; Step 10, sublists 4–10, waits for Eldar's word lists; see ROADMAP.md). The app has five tabs: **Today** (`home()` in `js/home.js`: greeting, streak pill, Continue card, TOEFL estimate, Today's goals, Word of the day), **TOEFL** (`examMenu`), **Grammar** (`grMenu`), **Words** (`vocab`) and **Profile** (`profile()` in `js/home.js`). Cards marked "Coming soon" are placeholders (see ROADMAP.md). Older description of the tabs:

| Tab | What's in it |
|---|---|
| **TOEFL** | *Exam guide* (how the TOEFL works), *8-week plan* (16 topics with words, reading, listening, speaking, writing and revision), *Mock exam* (`mockMenu`: *Full Exam* shows "Coming soon"; *Speaking Section* opens the saved Speaking tests (`speakTests` in `js/speaking.js`, see "Speaking tests" below); *Reading Section* opens the saved timed reading tests, *Listening Section* opens the timed listening tests with audio, and *Writing Section* opens *Writing practice* (`writingMenu`): *TOEFL Build a Sentence Questions*, *TOEFL Write an E-mail Questions*, *TOEFL Write for an Academic Discussion* (ten new original tests each), and *Writing templates*, which links to *Speaking templates*), *AI Training* on the hub (AI-made tasks for one section: *Reading* opens `textMenu` after the AI warning, `aiReading` in `js/ai-practice.js`; *Writing* opens `aiWriteMenu` (`aiWriting`): the AI writes a new E-mail or Academic Discussion task (Worker task `writegen`) that opens in the normal writing screen, `emRun(0,G)` / `dsRun(0,G)`, with no draft box and no Done mark; *Listening* and *Speaking* open `aiListenMenu` / `aiSpeakMenu` in `js/ai-listen-speak.js`), *Study tools* tiles on the hub: *8-week plan*, *Random exam* (a mix of saved tasks) and *Exam guide*; the old `practiceMenu` screen was removed on 2026-12-12) |
| **Grammar** | *Grammar library*: topics → mini-lessons with three steps (Learn, Practice, Test), plus midterms and a final exam. The final is locked until the last midterm before it is passed (`grLockBy`). Practise tiles: *Random practice* (`grRandom`), *Check my sentence* (`grCheckPage`, AI) and *Grammar exam* (`grExam`, saved in `GP` as `<topic id>-exam`). |
| **Words** | *Today's practice* (app-checked practice of the words due today, harder as each word gets stronger: `wReview` in `js/practice.js`, `srDue` in `js/vocabulary.js`; see "Vocabulary practice" below), *Add my own words* (`addWords` in `js/words.js`), *More practice* (the exercise library: *Match pairs*, `matchPairs`, *Fill the gap*, `fillGap`, *Hear and choose*, `hearChoose`, *Dictation*, `dictation`, and *Build a sentence*, `buildSentence`, in `js/practice.js`), *Dictionary* (AI word lookup), *My vocabulary* (saved words, with the next review day and where each word came from, `src`, set by `wSrc()` in `js/words.js`), *Topic packs* (`tpList`: 10 themed lists of 12 words), *Academic list* (Academic Word List, sublists 1–3 done so far) |
| **Today** | Greeting, streak pill (opens the streak page; a day counts when the student saves a word, finishes Today's practice, and finishes an AI Training reading task), *Continue where you left off* (`contInfo`), TOEFL estimate (`scores`) with target, Today's goals, *Word of the day* |
| **Profile** | Avatar and code, *My exam* (date, days left, estimate vs target, *Edit goal* → `goalPage`), streak week, stats, "AI requests today" bar, *My progress*, *Appearance* switch (Auto / Light / Dark), *Explanations* switch (EN / RU), *Install the app* (`installPage`, hidden when already installed), bug-report link, sign out |

Other features:
- **Click any word** in a reading passage to get an AI translation into Russian, and save it to your vocabulary.
- **Saved tests work like the real exam**: Module 1 (20 min) decides if Module 2 (10 min) is the easy or hard version (60% or more → hard). The exam clock works from the real time (`startTick`, `clockTick`, `S.end` in `js/exam.js`), so locking the phone doesn't stop it. In the score estimate the easy route is capped at 3.5 (`EASY_CAP` in `js/home.js`, from the Exam guide), except on tests that have no hard Module 2 (`nh` in the saved result).
- After a test, students can review mistakes and ask the AI to **explain** each one.
- Progress is **saved on the device and synced to the cloud**, so it is the same on phone and computer.

## The files and how they connect

There is **no build step** and no framework. It is plain HTML, CSS and JavaScript. The browser loads the files directly.

```
index.html               The page itself: icons, the header, the empty screen area, the tab bar, and the list of files to load
css/styles.css           All the app's styles (colours are variables on :root, like --teal and --gold; dark colours are on :root[data-theme="dark"])
js/                      All the JavaScript (see the table below)
tests/                   The saved tests: reading.json, listening.json, build-sentence.json, write-email.json, academic-discussion.json, speaking.json (10 tests each)
audio/v2/                All recordings (Kokoro text-to-speech): listening/testN/, speaking/testN/, plan/
exam-guide.json          Text of the TOEFL Exam guide
plan.json                Content of the 8-week plan (16 original topics of 12 words, final test of 48). Talks and conversations are in audio/v2/plan/
academic-words.json      Academic Word List entries (180 words so far: sublists 1–3)
topic-packs.json         Topic packs: 10 themed TOEFL word lists of 12 words (id, title, desc, words: word, pos, ru, example, example_ru)
grammar/index.json       List of grammar topics and lesson titles (used by the library and search)
grammar/present-tenses.json   Full content of one grammar topic: lessons, practice, tests, assessments
grammar/past-tenses.json      The second grammar topic (Past Tenses: 3 blocks, 8 mini-topics, 2 midterms, final)
grammar/word-order.json       The third grammar topic (Word Order: 5 blocks, 15 mini-topics, 3 midterms, final "Final Challenge")
privacy.html             The public Privacy Policy page (plain HTML, opens without signing in; linked from Profile and the sign-in screen)
manifest.webmanifest     Lets students install the site on the phone's home screen (name, colours, icons). Icons are in icons/
ROADMAP.md               Project status: what's live, waiting, next ideas, known bugs, decisions log
worker/worker.js         Backup copy of the Cloudflare Worker code (NOT part of the website)
worker/README.md         How the Worker is set up (bindings, database tables)
design-redesign/, design-inner-screens/, design-vocabulary/   The designs the screens were built from (mockups, screenshots, notes; NOT part of the website)
.github/workflows/       Runs the content checker on GitHub for every push and pull request
tools/check-content.js   Content checker: `node tools/check-content.js` checks every test and content JSON file (NOT part of the website)
```

### The JavaScript files (in the order index.html loads them)

| File | What's in it |
|---|---|
| `js/theme.js` | Light and dark colours. Loaded in `<head>` (before the rest) so the page never flashes the wrong colours. `setTheme("auto"/"light"/"dark")`; "auto" follows the device's dark mode setting |
| `js/grammar.js` | Grammar, part 1: the Grammar CSS and two icons, small helpers, the EN/RU language (`GRLANG`, `grS`, `grF`), loading the JSON files (`grIndex`, `grTopicData`) and progress (`grSet`, `grRec`, `grLockBy`) |
| `js/grammar-screens.js` | Grammar, part 2: the screens (`grMenu`, `grLib`, `grTopic`, `grLesson`, `grAssess`, `grRandom`, `grCheckPage`, `grExam`) |
| `js/grammar-exercises.js` | Grammar, part 3: the exercise types (`grItem`, `grAskAI`) and the runner for practice sets, tests, midterms and finals (`grRunPage`) |
| `js/settings.js` | **Settings you may change:** `CFG` (Reading tests file, exam minutes, hard/easy threshold), `LISTEN` (Listening tests file and the seconds per question: 30 after an academic talk, 20 for the rest), `BAS` / `EML` / `DSC` (the three Writing files and their clocks), `SPK` (Speaking tests file), `TED` (the test edition, see "Test edition" below), `AI_URL` (the Worker address) and `PLAN_ON` (false = the 8-week plan shows "Coming soon"; true since 2026-12-16) |
| `js/sheet.js` | `load()` reads `tests/reading.json`; `getTests()` reads a tests JSON file (also used by Listening) |
| `js/helpers.js` | Shared helpers: `app` (the screen area), `esc()` (makes text safe to show), `fmt()` (m:ss), `shuffle()` (fair random order), `sentencesOf()` (splits a passage into sentences, used by "click the sentence"), `lsSet()` (saves to localStorage; shows a bar if the device storage is full), `srSay()` (a short message for screen readers, in the hidden `#srl` live region), `mcard()` (menu cards), `comingSoon()`, and the inner-screen list pieces (`listRow`, `chips`/`onChips`, `backHead`, `contRow`, `searchBox`, `secHead`, `testTile`; styles are the `.in-*` classes in `css/styles.css`, rules in `design-inner-screens/DESIGN.md`) |
| `js/navigation.js` | `go(fn)` opens a new screen, `swap(fn)` replaces the current screen, `goBack()` goes back. Makes the phone/browser Back button work. `guard` stops students leaving a test by accident; during a Reading or Listening test the "Leave this test?" box offers *Save and leave* (and the test is saved by itself if the page is closed) |
| `js/exam.js` | TOEFL tab: hub with bands and *Recommended next* (`examMenu`), mock exam menu, the Reading tests list (`savedTests`: stats strip, All / To do / Done chips, band chips), random exam, running a timed test (`startMod`, `show`, `endMod`, `modBreak`), pausing and continuing a test (`runSave`, `runResume`, box `toefl_run`), results, AI explanations of mistakes |
| `js/listening.js` | Listening tests: the tests grid (`listenTests`: Adaptive / Standard / Advanced tiles worked out from the file: both Module 2 versions / easy only / hard only), loads `tests/listening.json`, plays each recording once (`lShow`, `lPlay`) |
| `js/plan.js` | The 8-week plan: `planMenu`, `planTopic`, `planFinal`, `planCheck`. Progress is saved on the device (`toefl_plan`) and synced to the cloud; `savePL()` calls `xNote("pl")`. The plan of 2026-12-16 uses new progress keys (`dn` done marks, `rq` checked quizzes, `s2_`, `f2_`, `m2_`… answers), so answers saved for the old plan are ignored. Words have `g` (a = Academic, t = TOEFL, s = Topic), `ru`, `col` (word partner) and `fam` (word family); each topic has `review` words and a `conv` (campus conversation, quiz kind `c`). Sources and the build/check scripts are in the project files, `content/plan/` |
| `js/words.js` | Clickable words: `wrap()` makes words clickable (`wrapHi()` also makes chosen words bold), `lookup()` translates them; My words list (`myVocab`: sort, search, Due / Learned chips, Today / This week / Earlier groups by `t`, the time a word was saved) *Add my words* (`addWords`), Edit word (`editWord`) and the saved-word page (`myWord`, with Edit, Remove and a link to the academic word page when the word is in the Academic list). `LEARNED_DAYS` sets when a saved word counts as learned |
| `js/ai.js` | `callAI()`: **every** request to the Cloudflare Worker goes through here. It gives up after a time limit (`AI_WAIT`: 20 s for load/save/login, 90–120 s for AI Training tasks and writing checks, 60 s for speaking feedback, 45 s for the rest) with the error `timeout` (`network` when there is no connection) |
| `js/ai-practice.js` | AI Training → Reading (AI reading exercises, once called *Train text*): `aiReading` (warning, then `textMenu`), `readRun`, `ctwQuiz`, `readQuiz`; AI Training → Writing: `aiWriting`, `aiWriteMenu`, `aiWriteRun` |
| `js/ai-listen-speak.js` | AI Training → Listening (`aiListening`, `aiListenMenu`, `alRun`: Worker task `listengen` writes a script and questions; the phone reads it aloud with `lsSpeak`, speechSynthesis; `alScript` for conversation / announcement / talk, `alResponse` for Listen and Choose a Response) and → Speaking (`aiSpeaking`, `aiSpeakMenu`, `asRun`: Worker task `speakgen`; `asRepeat` = Listen and Repeat, checked on the phone with `lsMatch`; `asInterview` = Take an Interview, 45 s per answer, speech-to-text with the browser's SpeechRecognition (`lsListen`) or typed, feedback from Worker task `speakcheck`) |
| `js/vocabulary.js` | Words tab hub (`vocab`: Today's practice card, Add my own words), the Dictionary, the review schedule: due words (`srDue`), `srSet`, Learned count, and the topic packs (`tpList`, `tpPage`: save one word or all to My words with source "Topic pack · <title>", `tpPractice`: the 5 exercises on a pack's words via `pgSrc`) |
| `js/practice.js` | Today's practice: the rules (`prStep`, `prNext`, `prOptions`, `prGap`, `prCheck`, `prParse`, `wForms`; checked by `node design-vocabulary/checks/practice.check.js`) and the practice screens (`wReview`) |
| `js/practice-games.js` | The exercise library (More practice). Words come from `pgWords()`: the saved words, or one Academic sublist after `pgSrc(n)`, or a topic pack after `pgSrc({back,src,tip,list})` (`PGS`; `vocab()` sets it back to null; with a sublist, a mistake only drops the level of a word that is also in My words, and the results page offers *Save N words to My words*): *Match pairs* (`matchPairs`, rules `mpRounds`, `mpMiss`) *Fill the gap* (`fillGap`, rules `fgItems`, `fgRounds`), *Hear and choose* (`hearChoose`, rule `hcOptions`), *Dictation* (`dictation`, rules `dcCheck`, `dcDiff`) and *Build a sentence* (`buildSentence`, rules `sbTokens`, `sbItems`, `sbCheck`, `sbShuffle`; not the same as the TOEFL Writing Build a Sentence in `js/writing.js`) |
| `js/speaking.js` | Mock exam → Speaking Section: the saved Speaking tests (`speakTests` grid, `spTest` page with the two parts), `loadSP`, `spPlay` / `spStop` (plays one recording from `audio/`). The parts run in `asRepeat` / `asInterview` (`js/ai-listen-speak.js`) with the recordings passed as `o` |
| `js/exam-guide.js` | Shows `exam-guide.json` |
| `js/writing.js` | Writing practice: `writingMenu` is one screen with three tabs (`wTab`: `bs` / `em` / `ds`; `bsMenu`, `emMenu`, `dsMenu` open it on that tab; `wHow` is the "How this task works" page), Build a Sentence (`bsRun`, `bsCheck`), Write an E-mail (`emRun`), Academic Discussion (`dsRun`) |
| `js/templates.js` | The Writing templates page (`wtPage`, text in `WRT`) and the Speaking templates page (`stPage`, text in `SPT`) |
| `js/academic.js` | Shows `academic-words.json`: the list of sublists (`acadLists`), *Practise Sublist N* (`acadPractice`: the 5 More practice exercises on one sublist's words, see `pgSrc` in `js/practice-games.js`), one sublist (`acadList`, with the learned circles, `alToggle`) and the word page (`acadWord`: examples with the word in bold, word family, Save and Mark as learned buttons fixed above the tab bar, `.in-acts`) |
| `js/streak.js` | Daily streak: `skMark()` records today's tasks, `streakPage` shows the streak, best streak, today's checklist and a calendar |
| `js/home.js` | Today (`home`) and Profile (`profile`) screens, score estimate (`scores`, `testBand`), exam goal (`goalPage`), *Continue* (`lastNote`, `contInfo`), word of the day, My progress |
| `js/account.js` | Sign in, sign out, syncing progress with the cloud (`syncNow`), the warning bar when a cloud save fails (`syncBar`), keeping the saved data under the Worker's 200,000-character limit (`slimDoc`), syncing the "boxes" (`XB`, `xNote`, see below), the daily AI allowance bar |
| `js/main.js` | Tab bar, reopening the last screen after a reload, and starting the app (`load().then(start)`). **Must stay last** |

**How the files share code:** these are ordinary scripts, not modules, so a function or variable made in one file can be used in all the others. This means:
- **Load order matters.** Code that runs straight away (not inside a function) can only use things from files loaded *before* it. That's why `js/main.js` is last.
- **Names must be unique across all files.** Two files must not both declare the same name with `const`, `let` or `function`.
- **Renaming is risky.** Before renaming something, search all files for the name. For example, `js/grammar.js` uses `app`, `go`, `swap`, `goBack`, `esc`, `mcard`, `rs`, `GEN`, `guard`, `GP`, `saveGP`, `comingSoon` and `shell` from the other files.
- **Adding a new JS file:** add a `<script src="js/NAME.js?v=1"></script>` line to `index.html`, before `js/main.js`.

Every screen is a function that replaces the contents of `<main id="app">` (for example `home()`, `examMenu()`, `vocab()`).

### Grammar (js/grammar.js, js/grammar-screens.js, js/grammar-exercises.js)
The Grammar screens are `grMenu`, `grLib`, `grTopic`, `grLesson`, `grAssess`, `grRandom`, `grCheckPage`, `grExam` and `grRunPage`. **Rule for every topic:** a final (`kind: "final"`) is locked until the last midterm before it in `assessments` is passed. Exercise types: `choice` (A–D), `typed` (type the answer), `gaps` (several gaps in a text or dialogue), `order` (put words in order), `write` (free writing, shows a model answer and has AI feedback). Details below.

To add a grammar topic: add a JSON file in `grammar/` and add the topic (with its lesson ids and titles) to `grammar/index.json`. Lesson and practice ids must be unique across all topics (progress in `GP` is saved by id). The Grammar tab hub (`grMenu`) shows one topic at a time (`grCur`): the one opened last, else the topic of the last grammar lesson, else the first; the other topics are buttons under *More topics*.

**Blocks:** a topic file can have `blocks` (for example Present Tenses has 5): each block is `{id, title, desc, lessons: [lesson ids], assess: "<assessment id>"}`, and the topic page shows the blocks in order with the assessment (midterm or final) right after its block. A lesson without `sections` shows as "Coming soon". Assessments can have `minutes` (a suggested time; the clock is only a guide).

**Exercise item types** (in `practice[].items`, `test.items` and `assessments[].items`): `choice` (`q`, `options`, `answer` 0–3), `typed` (`q` with one `___` or none, `answers`: accepted answers; `ai: true` lets the student ask the AI if their different answer is also right, used for translations), `gaps` (`q` with several `___`, `\n` for new lines, `a`: one entry per gap, each a string or a list; `dlg: true` shows it as a dialogue; each gap is one point), `order` (`answer`, optional `extra` words), `write` (`q`, `model` answer, optional `pic`: `[["emoji","label"], ...]`; not scored; has a *Check with AI* button). Every item can have `explain` / `explain_ru`. Short forms are accepted automatically ("doesn't" = "does not", "she's" = "she is" / "she has"). The AI checks use the Worker task `grammar` (`kind`: `write`, `check` or `why`).

### Grammar content guidelines (Eldar's rules, follow them for every grammar topic)

**Exercise library.** Don't use the same exercise types in every mini-topic. Pick the most relevant ones for each lesson from this library:

| Exercise type | What it tests | Best suited for |
|---|---|---|
| Multiple choice | Recognising the correct grammar form or meaning | All mini-topics |
| Fill in the gaps | Applying a grammar rule in a sentence or text | All mini-topics |
| Sentence transformation | Changing affirmative, negative, question or tense structures | Form and comparison lessons |
| Error correction | Recognising and fixing common grammatical mistakes | All mini-topics |
| Word order | Understanding sentence structure | Simple and Continuous forms |
| Russian → English translation | Applying grammar when producing English sentences | All mini-topics |
| Dialogue completion | Applying grammar in realistic communication | Tense comparison and mixed practice |
| Text completion | Using several grammar structures in context | Mixed and advanced lessons |
| Meaning comparison | Understanding how grammar choices change meaning | Stative verbs and tense contrasts |
| Short writing | Producing original sentences or paragraphs | All mini-topics, especially contextual lessons |

**Every mini-topic has the same learning flow:**
1. **Learn**: 5–7 minutes of explanations, rules, examples and common mistakes.
2. **Practice 1 (controlled practice)**: 5–8 questions: gap-fills, multiple choice or sentence transformations.
3. **Practice 2 (apply the grammar)**: 5–8 questions: translation, dialogue completion, error correction or writing.
4. **Mini-test**: 5–10 questions without hints, to check whether the student understands the concept.
5. **Optional AI assistance**: explain a wrong answer, or review the student's own sentences.

Each block of mini-topics ends with a midterm where the syllabus asks for one, and each topic ends with a final mini-exam. Everything has a Russian version (see Russian mode below).

**Russian mode:** the EN/RU switch at the top of the Grammar tab (and the same *Explanations* switch in Profile) switches the whole Grammar section between English (the default) and Russian. The same setting also makes the AI explanations of test mistakes and writing feedback Russian. The choice is saved on the device (`toefl_grlang`) and synced to the cloud. In the JSON files, the Russian text sits next to the English one with `_ru` added to the field name (`title_ru`, `desc_ru`, `h_ru`, `x_ru`, `label_ru`, `head_ru`, `intro_ru`, `explain_ru`, `afterLabel_ru`, `note_ru`). Example sentences (`eg`) and word chips (`chips`) stay in English and get a small Russian translation from `tr` (one per sentence). In `mistakes`, the 4th item of each row is the Russian explanation. Exercises (questions and options) stay in English; only their explanations are translated. If a Russian text is missing, the English one is shown. Screen texts are translated in `js/grammar.js` with `grS("English", "Русский")`.

### Short variable names you will see
`V` saved words · `P` finished tests · `AL` learned academic words · `GP` grammar progress · `ACC` signed-in account · `SY` sync info · `S` the running exam · `D` / `ALL` test data · `R` / `idx` screen history · `GEN` a counter that stops old screens from drawing after the student has moved on.

### Data saved in the browser (localStorage)
`toefl_session` (sign-in code), `toefl_vocab` (saved words: `word`, `pos`, `translation`, `example`, `example_ru`, `src`, `t` = time saved, `u` = time of the last edit), `toefl_progress`, `toefl_academic`, `toefl_grammar`, `toefl_sync`, `toefl_plan` (8-week plan, synced as box `pl`), `toefl_streak` (daily streak, synced as `k`), `toefl_grlang` (the *Explanations* language from Profile, `ru` or `en`, used by Grammar, test mistake explanations and writing feedback, synced as box `gl`; in code `GRLANG`), `toefl_email` (Write an E-mail drafts, synced as box `em`), `toefl_discussion` (Academic Discussion drafts, synced as box `ds`), `toefl_writing` (finished writing tests and last scores, for the ✓ marks in the lists, synced as box `w`; also the Speaking tests: part `spr` = Listen and Repeat, `spi` = Interview, test index → average 0–5, or `true`), `toefl_goal` (exam date and target score, synced as box `go`), `toefl_last` (the last plan topic, grammar lesson or writing draft for *Continue where you left off*, synced as box `la`; set by `lastNote()` in `js/home.js`), `toefl_srs` (spaced review: `{"word":[box 0–5, "next review day"]}`, synced as box `sr`, one piece per word; box 5 = Learned), `toefl_run` (paused Reading / Listening tests: `{"reading": "<run as JSON text>", "listening": ...}`, synced as box `ru`, one piece per section; `runGet` / `runPut` in `js/exam.js`), `toefl_theme` (the *Appearance* choice in Profile, `light` or `dark`; missing means Auto; not synced, on purpose). `sessionStorage` key `toefl_where` remembers the current screen after a page reload.

**Test edition (`TED` in `js/settings.js`, 2 since 2026-12-16):** the old tests were replaced by new ones with the same names and numbers, so everything tied to a test carries the edition: writing and Speaking marks and E-mail / Discussion drafts are saved under `"<TED>:<test index>"` (e.g. `"2:0"`, `wK`, read back with `wOwn` in `js/writing.js`), finished Reading / Listening results in `P` get `e: TED` (`pNow`), and paused runs in `toefl_run` get `e: TED` (`runGet` ignores others). Old marks stay saved but never show as done; old scores still count in the TOEFL estimate (`writingResults` reads all editions). If the tests are ever replaced again, raise `TED`.

### How cloud sync works (js/account.js)
The whole saved progress is one object (the "doc") sent with the Worker tasks `load` / `save`: `v` words, `vd` removed words, `p` tests, `la` / `ad` academic words, `g` grammar, `k` streak, and `x` the **boxes**. `syncNow()` loads the cloud copy, merges it with this device (`mergeDoc`), trims it if it is too big (`slimDoc`), saves it on the device (`applyDoc`) and sends it back.
- **Boxes** (`XB` in `js/account.js`) are other localStorage items synced piece by piece: `pl` = `toefl_plan`, `w` = `toefl_writing`, `em` = `toefl_email`, `ds` = `toefl_discussion`, `gl` = `toefl_grlang`, `go` = `toefl_goal`, `la` = `toefl_last`, `sr` = `toefl_srs`, `ru` = `toefl_run`. Each is split into pieces (`sum3`, `done|3:words`, ...); in `doc.x` each piece is `[time changed, value]`, or `[time removed]`. When two devices merge, the newer change of each piece wins (a writing score beats a plain "done" mark).
- **After saving a box on the device, call `xNote("<box>")`.** It notes which pieces changed (times in `SY.xt`) and plans a cloud save: after 2 seconds, or 10 seconds for boxes the student types into (`XSLOW`). Changing a box without `xNote` means the change never reaches other devices.
- **To sync a new localStorage item:** add it to `XB` (and to `XSLOW` if students type into it), call `xNote` where it is saved, add it to the list in `wipe()`, and if a variable holds it in memory, update that variable in `xApply`.
- Near the 200,000-character limit `slimDoc` drops: removal notes older than 90 days, then E-mail/Discussion drafts of tests marked done, then the oldest drafts, then old test results.
- Saved words (`v`): when two devices have the same word, the copy with the newer `u` (edit time, else `t`) wins. A removal (`vd`) still beats a copy saved (`t`) before it.
- Signing out (`wipe()`) clears all synced items from the device.

### Cache-busting numbers (`?v=`)
Browsers keep old copies of files. The `?v=` number forces them to download a new copy. **When you change a file, increase its number:**
- A CSS or JS file → its `?v=` number in `index.html` (for example `js/exam.js?v=1` → `js/exam.js?v=2`)
- A grammar JSON file → `GRV` at the top of `js/grammar.js`
- A file in `tests/` → its `?v=` number in `js/settings.js` (and then the number of `js/settings.js` in `index.html`)
- `exam-guide.json` → its `?v=` number in `js/exam-guide.js`
- `academic-words.json` → its `?v=` number in `js/academic.js`
- `plan.json` → its `?v=` number in `js/plan.js`
- `topic-packs.json` → its `?v=` number in `js/vocabulary.js`

When the number is inside a JS file, that JS file changed too, so raise its own number in `index.html` as well.

## Vocabulary practice (js/practice.js and js/practice-games.js)

*Today's practice* on the Words tab (design in `design-vocabulary/DESIGN.md`) replaces the old flashcards and the AI *Train vocabulary*. No AI, except the top level (*Use it*, since 2026-12-12). Each saved word's level is its review box in `toefl_srs` (0–5):

| Box | Task (level bar step) |
|---|---|
| 0 | English word → choose the Russian from 4 (Recognise) |
| 1 | Russian → choose the English word from 4 (Recall) |
| 2 | hear the word → choose the Russian from 4 (Listen; shows the word if the device can't speak, or with "Can't listen now?") |
| 3 | type the word into its example sentence, Russian as a hint (Type); no example with the word → type the English for the Russian |
| 4, 5 | write your own sentence with the word; the AI checks it (Use it: `prUse` in `js/practice.js`, Worker task `sentence`). The app first checks the sentence has the word or a form of it and 4+ words (`prSentOk`). If the AI can't answer (no connection, daily limit) or the student taps *Type the word instead*, the word is typed (level 3 task). A missed word's second try at the end is typed too |

- The app checks every answer and saves it at once (`srSet`). Right: up one box, next review in 1, 2, 4, 8 or 16 days. Wrong (or *I don't know*): down one box, due tomorrow. Box 5 = Learned.
- Wrong options come from the other saved words, then the Academic list; same part of speech first; never two options that share a meaning. If there is no wrong option, the word is typed instead.
- Typing ignores capitals, extra spaces and the kind of apostrophe. Typing the right word in another form gets one free retry.
- A missed word comes back once at the end (no change). Up to 20 words (`SRMAX`); with nothing due, *Practise early* (10 words; mistakes drop a level, right answers don't raise it). Finishing counts for the streak (`skMark("v")`). The tabs are hidden while `#prx` is on screen.
- Speech on iPhone must start inside a tap, so `sayWord` for a listening card is called in the tap that opens it.
- **Exercise library** (Words tab → *More practice*), built one exercise at a time. *Match pairs* (`matchPairs`): up to 3 rounds of 5 saved words (due and low levels first, never two words sharing a meaning in a round). A wrong match moves that English word down one level, due tomorrow, once per word per game; right matches don't raise levels. *Fill the gap* (`fillGap`): up to 2 rounds of 5 sentences (the word's example, else an Academic list example for it) and a word bank with the needed form; same level rule as Match pairs. *Hear and choose* (`hearChoose`): up to 10 words; hear one and tap it among 4 similar spellings (never a form of the same word); same level rule. *Dictation* (`dictation`): up to 10 words; hear one and type it (`dcCheck`: capitals, spaces and apostrophes don't matter; another form of the word gets one free retry); the Russian meaning is behind *Show the meaning* (no penalty); a wrong answer shows the word with the missed letters marked (`dcDiff`); same level rule. *Build a sentence* (`buildSentence`): up to 5 sentences of 4–14 words (the word's own example, else an Academic list example for it); tap the shuffled words in order (tap a placed word to take it back); the end mark (. ? !) stays in place and commas stay on their word; one *Check*; same level rule.

## The test library (tests/reading.json)

The saved TOEFL Reading tests live in **`tests/reading.json`** in this repo (they used to be in a Google Sheet; it was moved here on 2026-12-01 and the Sheet is no longer read). The file path is `CFG.file` in `js/settings.js`. **After editing the file, increase its `?v=` number there.** The file looks like `{"tasks": [...], "questions": [...]}`, one item per line, and each item uses the old sheet column names as its fields (empty fields can be left out):
- **`tasks`** – fields: `task_id`, `test_id`, `module` (1 or 2), `level` (`all`, `easy`, `hard`), `type` (`ctw`, `daily`, `academic`), `title`, `text`.
  - In `ctw` (Complete the Words) texts, write the hidden letters in brackets: `inves[tigate]`.
  - Markers `{A}` `{B}` `{C}` `{D}` in a text are used by "insert a sentence" questions.
  - Every test needs tasks for **Module 1** (level `all`) and for **Module 2 easy** and **Module 2 hard** (a Module 2 task with level `all` counts for both). If a part is empty, the test's start screen says "This test isn't ready yet" and names the empty part, instead of starting.
- **`questions`** – fields: `task_id`, `question`, `option_a`–`option_d`, `correct` (A–D), `type` (empty, `insert`, `paragraph`, or `sentence`; for `sentence`, `correct` is the exact sentence).

How it works: when the app opens, `load()` downloads the file, checks every item and uses it. Tasks and questions keep the order they have in the file. If anything goes wrong (for example a missing comma makes the JSON invalid), there are no Reading tests: the Reading Section screen (and Random exam) shows the error message with a *Try again* button, which reloads the page. There are no built-in backup tests any more. The app waits at most 8 seconds for the file (`SHEET_WAIT_SECONDS` in `js/sheet.js`). `load()` also checks that every `insert` passage has `{A}` `{B}` `{C}` `{D}` once each, and that every `sentence` answer is exactly one sentence of its passage (as `sentencesOf()` splits it). If the file didn't load, a paused Reading test is kept (Continue shows the error instead of deleting it). The file is public like the rest of the site, so anyone can read the answers.

## Listening tests (js/listening.js)

Listening tests use the same exam engine as Reading (two modules, routing, results, AI explanations). They are in **`tests/listening.json`** (same shape as `tests/reading.json`), whose path is `LISTEN.file` in `js/settings.js` (with `seconds`, the countdown per question: like the real exam there is no module clock; each question gets 20 seconds, or 30 after an academic talk, starting after its recording; when it runs out the next question opens, `lTimeUp`). A recording that stops loading for about 10 seconds shows *Try again* / *Skip to the questions*.
- **`tasks`** – fields: `task_id`, `test_id`, `module` (1 or 2), `level` (`all`, `easy`, `hard`), `type` (`response`, `conversation`, `announcement`, `talk`), `title` (optional), `audio`, `transcript` (optional, but needed for the AI explanation).
  - `audio` is a file name inside the `audio/` folder of this repo, like `test1/m1-conv1.mp3`, or a full web address.
  - Tasks play in the order of the file (they are not re-sorted like Reading).
- **`questions`**: the same fields as Reading questions. `question` may be empty (it then says "Choose the best answer.").
- A test needs Module 1 and at least one version of Module 2 (easy or hard). If only one version exists, everyone gets that one, and the start screen and results say so.
- Each recording plays once, and students can't go back to an earlier question. In the mistakes review they can replay it.
- Finished Listening tests are saved in `P` like Reading ones, with names starting `Listening · `.
- Since 2026-12-16 the tests are new original ones written by Claude (the old ones are archived in the private repo `toefl-content-archive`). Each test has Module 1 (32 questions) and both an easy and a hard Module 2 (15 each), following the Exam guide. Recordings are made with Kokoro text-to-speech and live in `audio/v2/listening/testN/`. The recipes, drafts, scripts and the `tts.py` settings are in `toefl-content-archive` (`recipes/`, `drafts/`).

## Build a Sentence (js/writing.js)

The questions are in **`tests/build-sentence.json`** (path in `BAS.file` in `js/settings.js`, with `minutes`, the clock shown at the top; it only turns red at 0:00). The file is `{"tests": [{"name": "Test 1", "items": [...]}]}`. Each item has `prompt` (what the other person says), `line` (the reply, with `___` for each gap), `words` (the word bank; a chip can be several words, like `the menu`; extra words that aren't used are allowed) and `answer` (the full correct sentence). The app works out which word goes in which gap by comparing `line`, `words` and `answer`, so they must fit together; if they don't, the question shows a warning. Students drag words into gaps (or tap a word to fill the next gap, tap a filled gap to empty it). Nothing is checked until *Check answers*.

**Done marks (all three writing tasks):** a test counts as done when the student presses *Check answers* (Build a Sentence) or *Check with AI* / *Reveal sample answer* after writing (E-mail, Discussion). It is saved in `toefl_writing` (`wMark()` in `js/writing.js`, synced to the cloud) and the test list shows "✓ Done" with the last score.

## Write an E-mail (js/writing.js)

The tasks are in **`tests/write-email.json`** (path in `EML.file` in `js/settings.js`, with `minutes`, the clock shown at the top; it only turns red at 0:00). Each test has `name`, `summary` (3–5 words for the list) and `category` (University, Housing, Shopping, Travel or Work), `situation`, `task` (the "Write an email to … do the following:" line), `points` (the three things to include) and `sample` (the sample answer; new lines are kept). The student types in a box with a word counter; the text is saved on the device as they type (`toefl_email`) and synced to the cloud. The sample answer stays hidden until *Check with AI* or *Reveal sample answer*; its words (and the task's) can be tapped to translate and save. *Check with AI* uses the Worker task `email` (sends `question`, `answer`, `model`; gets back `score` 0–5, `points` [true/false ×3], `feedback`, `corrected`).

## Write for an Academic Discussion (js/writing.js)

The tasks are in **`tests/academic-discussion.json`** (path in `DSC.file` in `js/settings.js`, `minutes`: 10). Each test: `{"name": "Test 1", "topic": "Medicine", "directions": {"head": "Your professor is teaching…", "bullets": [...], "note": "An effective response…"}, "professor": {"name": "Dr. Kim", "text": "the question"}, "students": [{"name": "Sam", "text": "..."}, {"name": "Tanya", "text": "..."}], "samples": [{"label": "Sample Answer 1 (with template)", "text": "..."}]}`. `samples` can have 0, 1 or 2 answers (0 = the reveal button says "No sample answer for this one"; a label with "template" links to the templates page). It works like Write an E-mail (word count with a 120-word bar, drafts in `toefl_discussion`, *Check with AI* uses the Worker task `discussion`).

## Speaking tests (js/speaking.js)

The saved Speaking tests are in **`tests/speaking.json`** (path in `SPK.file` in `js/settings.js`). Since 2026-12-16 they are new original tests written by Claude and voiced with Kokoro (the 11 tests made from Eldar's recordings and PDFs are archived in the private repo `toefl-content-archive`). Each test: `{"name", "repeat": {"situation", "sentences": [7], "audio": [7 file names]}, "interview": {"situation", "questions": [{"q" (the question text), "sample", "audio", "read" (optional: true = no recording, show the text)}]}}`. The recordings are in `audio/v2/speaking/testN/` (`r1`–`r7`, `q1`–`q4`); the first clip of each part also has the spoken directions, and the clips have no answer silence (the app times the answers). When a question has no text, *Get AI feedback* sends the Worker (`speakcheck`) the situation and the sample answer instead. `node tools/check-content.js` checks the file and that every recording exists.

## The Cloudflare Worker (AI + accounts + cloud saving)

The app's "backend" is a Cloudflare Worker at `https://toefl-ai.e2812106.workers.dev/` (`AI_URL` in `js/settings.js`). It runs AI with Cloudflare Workers AI and stores accounts and progress in a Cloudflare D1 database.

A **backup copy** of its code is in `worker/worker.js` (details in `worker/README.md`). The live code runs in the Cloudflare dashboard. **Editing `worker/worker.js` does not change the live Worker**: the change must also be deployed (Claude can do it through the Cloudflare API, or Eldar pastes the file into the Cloudflare dashboard and presses Deploy). When the Worker is changed in Cloudflare, update the copy here too.

Every request is a `POST` with JSON `{ task: "...", code: "<student code>", ... }`, sent by `callAI()` in `js/ai.js`. The app uses these tasks:

| `task` | Used for |
|---|---|
| `login` | Check a 5-character code → returns `label` (name) and `admin` |
| `load` / `save` | Get / store the student's progress (`data`, `ver`) |
| `lookup` | Translate a clicked word in its sentence; also returns `meaning` (what it means in this text, shown as "here: …" in the popup) |
| `define` | Dictionary search |
| `ctw`, `daily_short`, `daily_long`, `academic` | Generate a new reading task (AI Training → Reading) |
| `explain` | Explain a mistake after a test (in Russian when `lang` is `ru`) |
| `email` | Write an E-mail: score (0–5), which of the 3 points are covered, feedback (in Russian when `lang` is `ru`) and a corrected version |
| `discussion` | Academic Discussion: score (0–5), feedback (in Russian when `lang` is `ru`) and a corrected version |
| `writegen` | AI Training → Writing: `kind` `email` (returns `summary`, `category`, `situation`, `task`, `points` ×3, `sample`) or `discussion` (returns `topic`, `professor`, `students` ×2, `samples`) |
| `listengen` | AI Training → Listening: `kind` `response` (returns `items` ×5: `prompt`, `options`, `answer`) or `conversation` / `announcement` / `talk` (returns `title`, `speakers` [{name, g}], `lines` [{s, t}], `questions`) |
| `speakgen` | AI Training → Speaking: `kind` `repeat` (returns `situation`, `sentences` ×7) or `interview` (returns `topic`, `questions` ×4 with `q` and `sample`) |
| `speakcheck` | AI Training → Speaking and the saved Speaking tests: feedback on an interview answer (`question`, `answer` = the speech-to-text); returns `score` 0–5, `feedback` (Russian when `lang` is `ru`), `better` |
| `sentence` | Today's practice, top level: is the student's own `sentence` with `word` (Russian `meaning`) right? Returns `ok`, `feedback` (Russian when `lang` is `ru`) and `corrected` |
| `grammar` | Grammar section AI help: `kind` `write` (feedback on the student's own text), `check` (is a different answer also right?) or `why` (why an answer is wrong); answers in Russian when `lang` is `ru` |

Answers may include `quota: {used, limit}` for the "AI left today" bar. Special replies: **401** = code no longer valid (student is signed out), **429** with `error: "daily limit"` = today's AI allowance is used up, **429** at login = too many wrong attempts. Student codes are stored in the D1 database, never in this repo. Never commit secret keys or student codes.

If you change what the app sends or expects from the Worker, the Worker must be changed too (in Cloudflare), or the feature will break.

## How it is deployed

It is a **static website**: the files in this repo are served as they are, with no build. It is hosted with **GitHub Pages** at `https://e2812106-beep.github.io/...` (this address is also in the Worker's `ALLOWED` setting), from the `main` branch. Pushing to `main` updates the live site after a minute or two. Because file paths are relative (`grammar/…`, `exam-guide.json`), all files must stay in the same folder layout.

The Cloudflare Worker is deployed separately (see the section above). It only accepts requests from the GitHub Pages address, so if the site ever moves to a new address, `ALLOWED` in the Worker must be changed too.

## How to test a change

There are few automatic checks. **After changing any content file (tests, words, grammar, plan), run `node tools/check-content.js`**: it lists errors (things students would hit) and warnings, and exits with code 1 on errors. It also runs on GitHub for every push and pull request (`.github/workflows/check-content.yml`). Vocabulary practice rules: `node design-vocabulary/checks/practice.check.js`. To check a change:
1. Run a local server in the project folder, for example `python3 -m http.server 8000`, and open `http://localhost:8000`. (Opening `index.html` directly as a file won't load the JSON files.)
2. The local copy can show the screens, but **sign-in and AI will not work on localhost**: the Worker only accepts requests from the GitHub Pages address. To test those, push to a branch and test on the live site after merging, or test very carefully.
3. Click through the parts you changed **and** the main features: a saved test (both modules, results), clicking a word, Dictionary, Academic list, Grammar lesson + test, Exam guide, sign out / sign in.
4. Check on a phone-sized screen (most students use phones).
