# ROADMAP.md

The project's status file for **Your English Studio** (`toefl-ai-app`): what is live, what is waiting, what comes next, known problems, and the decisions Eldar has made.

**How to use this file**
- **Read it first**, before starting any work (together with `CLAUDE.md`, which explains how the code works).
- **Update it at the end** of every piece of work, in the same pull request: move finished items to *Current state*, add new ideas, bugs and decisions, and change the "Last updated" line.
- Only call something **live** once its pull request is merged into `main`.
- Write in plain, simple language. Eldar is a beginner.

_Last updated: 2026-12-11, added the public Privacy Policy page (`privacy.html`) with links in Profile (under Sign out) and on the sign-in screen. Before that: 2026-12-09, added `.gitignore` so the audit scanner and its report (`.audit/`) are not published._

---

## 1. Current state (live on the site)

Everything below is merged into `main` (PRs #11–#67) and live on GitHub Pages.

**Inner screens in the new style (PRs 48–55, merged 2026-12-05):** Eldar's design in `design-inner-screens/` (DESIGN.md, NEW-FEATURES.md, mockups and screenshots). Built one step at a time, one pull request each. **Step 0** (shared `.in-*` list styles and helpers `listRow`, `chips`/`onChips`, `backHead`, `contRow`, `searchBox`, `secHead`, `testTile` in `js/helpers.js`) is live (PR 48). **Step 1** (Reading tests list, `savedTests()` in `js/exam.js`) is live (PR 49): back arrow, a strip with tests done / average band / best, All / To do / Done chips (kept only until the page is left), and one card with a row per test: its academic passage titles underneath, and a green chip with the band of the latest run (same `testBand` as the results page). The bottom Back button is gone. "Paused" and the Continue card wait for Step 8. **Step 2** (Listening tests grid, `listenTests()` in `js/listening.js`) is live (PR 50): back arrow, a line with tests done and average band, the headphones tip as a one-line banner, and two groups of tiles worked out from `tests/listening.json` (Standard = easy Module 2, Advanced = hard Module 2, with the question count). Done tiles are green with the band of the latest run; the legend is under the grid ("Started" will join it in Step 8). The bottom Back button is gone. **Step 3** (Writing) is live (PR 51): `writingMenu()` is now ONE screen with Sentences / E-mail / Discussion tabs (done / total on each; the open tab is kept in `wTab` while the app is open, and `bsMenu` / `emMenu` / `dsMenu` just open that tab). Each tab has a "How this task works" row (new page `wHow` with the old intro text) and, for E-mail and Discussion, the Writing templates row; then All / To do / Drafts / Done chips and one list card (Done chip with the last score, amber "Draft" when there is a draft and no Done mark). E-mail rows read "To …" + `summary · category`, two new fields in `tests/write-email.json` approved by Eldar (the gym test is Shopping). **Step 4** (Academic word list, `acadLists()` in `js/academic.js`) is live (PR 52): progress card "N of 570 learned" with % and a 10-part bar (each part = one sublist's own progress), a "What is the Academic Word List?" link to a new page `acadAbout` (the old paragraph), a Continue row for the first open sublist that isn't finished, and one card with Sublists 1–10 (learned / total and a thin bar). A sublist opens by itself once its words are in `academic-words.json`; until then it is faded with "Coming soon". **Step 5** (Sublist words, `acadList(n)`) is live (PR 53): back arrow, a progress bar with "N of 60 learned", a search field (word or translation), All / To learn / Learned chips (`alF`, not saved) and compact rows (word + part of speech, translation underneath). The circle on the right (`alToggle`, the same data as "Mark as learned" on the word page) marks a word as learned right in the list. The **Practise button is hidden** for now: there is no exercise for academic words yet (that is Step 9). **Step 6** (My words, `myVocab()` in `js/words.js`) is live (PR 54): back arrow, a sort menu (Newest / A–Z / Due first), a dark "Review N due words" row that opens the flashcards (`wReview`), a search field, All / Due / Learned chips, and rows grouped under Today / This week / Earlier (only when sorted by Newest). Each row: word + part of speech, translation, the source in green, a "Due" or "✓ Learned" mark and a play button (`sayWord`). No new data was needed: every saved word already gets `t` = the time it was saved (`saveV`), and cloud sync already keeps it; older words have a small `t` and show under "Earlier". "Learned" = a review gap of `LEARNED_DAYS` (16) days or more, i.e. review box 5, the same as the Learned count on the Words tab. Remove moved from the list to a new saved-word page (`myWord`, with a confirm). **Step 7** (Word page) is live (PR 55): the academic word page (`acadWord(n,k)` in `js/academic.js`) has the new look: back arrow with "Sublist N · k of 60" in the corner, a card with the word, part of speech, play button, translation and definition, Examples (the word and its forms in bold, `wrapHi()` in `js/words.js`; words can still be tapped to translate), Word family rows, a small "Next word" link (kept so students can go through a sublist; the design had no Next button), and two buttons fixed above the tab bar: **Save** (adds the word to My words with source "Academic list · Sublist N"; shows "Saved" when it's already there) and **Mark as learned / Learned** (same data as the list's circle). The buttons move up when the cloud-save warning bar shows. The saved-word page (`myWord`) now has "My words" in the corner, the word in bold in the example, and, if the word is also in the Academic list, a row that opens its full academic word page. Steps 8–10 are not started (see section 2).

**Privacy Policy page (merged 2026-12-11):** `privacy.html` is a separate plain page (no sign-in, not part of the app screens) in the app's look, with light/dark colours. It says what the app really stores (sign-in code and name, progress, drafts, AI usage, failed sign-in IPs for about an hour), where (browser local storage, Cloudflare D1), what goes to Cloudflare Workers AI, the other services (GitHub Pages, Google Fonts, Yandex Forms for bug reports) and a Google user data section for Eldar's own calendar automation. Linked from Profile (row under *Sign out*) and under the sign-in card. Made for the Google Cloud OAuth consent screen. **If the app starts storing or sending new kinds of data, update this page.**

**Vocabulary practice redesign (PRs 62–67, merged 2026-12-08):** design in `design-vocabulary/` (DESIGN.md, PLAN.md). **Today's practice** (PR 62) replaced the flashcards and *Train vocabulary with AI*: the app checks every answer, and each word's level (review box 0–5) sets its task: choose the Russian, choose the English, listen and choose, then type it into its example. Right: up a level; wrong: down one level, due tomorrow. **Add my own words** (`word - перевод`, up to 50) and **Edit word** (translation and example). **Exercise library** (Words tab → *More practice*), one PR each: Match pairs (63), Fill the gap (64), Hear and choose (65), Dictation (66), Build a sentence (67). In all five a wrong answer drops that word one level (due tomorrow), once per word per game; right answers don't raise levels. No AI and no Worker change. Rules are checked by `node design-vocabulary/checks/practice.check.js`.

**8-week plan fixes (PR 58, merged 2026-12-08):** *Show answers* in Missing letters keeps the student's letters, Reading/Listening answers stay grey until *Check answers*, and plan progress saves reliably (details in section 4).

**Pause and continue a test (inner screens Step 8, PR 60, merged 2026-12-08):** The "Leave this test?" box of a Reading or Listening test now offers **Save and leave**, **Leave without saving** and **Stay**. Save and leave keeps the test in a new synced box `toefl_run` (box `ru`; one paused test per section; each run is one piece of text: module, question, answers, time left, Module 1 result, Module 2 level, Listening clips already heard). A test is also saved by itself if the page is closed or reloaded in the middle (`pagehide`). Reopening a paused test shows "You paused this test" with **Continue** / **Start again**. The Reading list shows a **Paused** chip and a dark **Continue** card; the Listening grid shows an amber tile with **M1** / **M2** and a legend entry; Today's *Continue* card shows the paused test (via `toefl_last`). A Listening clip that started playing counts as heard, so it doesn't play again. Finishing the test removes the paused copy; *Leave without saving* removes it too. A *Random exam* can't be paused (it's a new mix each time). Code: `runSave`, `runResume`, `runGet`, `runPut` in `js/exam.js`, the dialog in `js/navigation.js`.

**Install on the home screen (PR 46, merged 2026-12-05):** `manifest.webmanifest`, icons in `icons/`, phone tags in `index.html`, top-bar colour in `js/theme.js`. Profile has an *Install the app* row (hidden when the app is already installed) that opens a page with the steps for iPhone and Android, in Russian when Explanations is RU, and an *Install now* button where Chrome offers one (`installPage` in `js/home.js`). No service worker, on purpose (see Decisions log).

**Past Tenses grammar topic (PR 47, merged 2026-12-05):** `grammar/past-tenses.json` with 3 blocks and 8 mini-topics (Past Simple, Past Continuous, Past Simple vs Past Continuous → Midterm 1; Past Perfect, Past Perfect vs Past Simple, Past Perfect Continuous → Midterm 2; Narrative Tenses, Used to and Would → Final mini-exam, 80% to pass, locked until Midterm 2 is passed). Everything has Russian. The Grammar tab shows one topic at a time: tap a topic under *More topics* to switch (it opens on the topic of the last grammar lesson). Answers like "I'd left" count as "I had left".

**New design (PR #39, merged 2026-12-04):** 5 tabs (Today · TOEFL · Grammar · Words · Profile), new hub screens and in-test screen, from `design-redesign/DESIGN.md`. The feature plan for the design's new features is [this doc](https://claude.ai/artifact/5rD2CGf2bY6quv6bYPFagq): 5 steps, one PR each (1 Scores, 2 Goals and Continue, 3 Words spaced review, 4 Grammar, 5 Worker changes).

**Score estimate (PR #40, merged 2026-12-04):** TOEFL estimate on Today and Profile, bands and *Recommended next* on the TOEFL hub, a band on each results screen (rules in the Decisions log).

**AI upgrades (PR #44, merged 2026-12-04, Worker deployed the same day):** the word popup shows the word's meaning in this text ("here: …", new `meaning` field of the Worker task `lookup`). One Profile setting, *Explanations* (EN/RU), controls Grammar, the AI explanations of test mistakes (`explain`) and writing feedback (`email`, `discussion`), which get a `lang` field. Corrected texts stay in English.

**Grammar features (PR #43, merged 2026-12-04):** *Random practice* (10 questions from opened lessons), *Check my sentence* (AI grammar check), *Grammar exam* (20 mixed questions, 15-min guide clock, 70% to pass), and the Final mini-exam locked until the last midterm is passed.

**Words spaced review (PR #42, merged 2026-12-04; replaced by Today's practice in PR 62):** Free flashcards on the Words tab: *Start review* shows each due word, the student taps *Show answer*, then *Knew it* or *Didn't know*. Real **Learned** and **Due today** numbers. *Train vocabulary with AI* is the second button. Up to 20 words per session; with nothing due, *Practise early* (doesn't change the schedule). A finished review counts for the streak's word task. New saved words remember where they came from ("from Reading Test 5", "Word of the day"), shown under Recently saved and in My vocabulary with the next review day. New synced item `toefl_srs` (box `sr`).

**Goals and Continue (PR #41, merged 2026-12-04):** exam date and target score (Profile → *Set my goal*), days left, estimate vs target, *Continue where you left off* on Today. Synced as boxes `go` and `la`.

### TOEFL tab
| Part | What's live | Where the content is |
|---|---|---|
| 2026-12-09 | **Audit scanner stays private.** `.gitignore` lists `.audit/` (the report) and `audit_scan.py`. A file that is already in git is not removed by `.gitignore`; it must be untracked (`git rm --cached`) to leave the public repo. | Eldar's request: the repo is public. |
| **Exam guide** | How the TOEFL works, section by section. The Writing part links to the writing practice pages. | `exam-guide.json`, `js/exam-guide.js` |
| **8-week plan** | 16 topics (2 per week), each with 7 steps (key words, reading, summary, missing letters, listening with audio, speak & write, revision), a 32-question final vocabulary test and self-check questions. Any word can be tapped to translate and save (PR #14, #15). | `plan.json`, `audio/plan/topic01–16.mp3`, `js/plan.js` |
| **Mock exam → Full Exam** | "Coming soon" | `js/exam.js` |
| **Mock exam → Reading Section** | **10 Reading tests** (Tests 5–10 added in PR #38; Test 8's Module 1 has 25 questions, so 15 right sends you to the hard module), two modules each (Module 1 = 20 min decides easy or hard Module 2 = 10 min, 60% or more → hard). Results, mistakes review, AI explanations. | `tests/reading.json` |
| **Mock exam → Listening Section** | **15 Listening tests.** Tests 1–3 have Module 1 and an **easy** Module 2 (23 clips, 34 questions each), so everyone gets the easy one. Tests 5–16 have Module 1 and a **hard** Module 2 (25 clips, 40 questions each), so everyone gets the hard one. The start screen and results say which. Each clip plays once, and the clock stops while audio plays. There is no Test 4 (and won't be). PR #13, #18, #19, #21 and #32. | `tests/listening.json`, `audio/test1–3/`, `audio/test5–16/` |
| **Mock exam → Writing Section** | *Writing practice* with: **Build a Sentence** tests 1–8 (drag or tap words, 7-min clock, Check answers); **Write an E-mail** tests 1–16 (7-min clock, word count, drafts, Check with AI, hidden sample answer); **Academic Discussion** tests 1–25 (10-min clock, 120-word bar, Check with AI, 0–2 sample answers); **Writing templates** page and **Speaking templates** page. Done tests get a "✓ Done" mark with the last score. PR #26–#30. | `tests/build-sentence.json`, `tests/write-email.json`, `tests/academic-discussion.json`, `js/writing.js`, `js/templates.js` |
| **Mock exam → Speaking Section** | "Coming soon" (only the Speaking templates page exists, reached from Writing templates) | |
| **Exam practice** | *Train text* (AI writes a new reading task) and *Random exam* (a mix of saved Reading tasks) | `js/ai-practice.js`, `js/exam.js` |

### Grammar tab
- **Grammar library → Present Tenses**: the full course to Eldar's syllabus (PR #25): 5 blocks, 15 mini-topics, Midterms 1–3 and a Final mini-exam (80% to pass). Each mini-topic: Learn → Practice 1 → Practice 2 → Mini-test. AI buttons: *Check with AI* (writing), *Why is my answer wrong?*, *Is my translation also right?* (Worker task `grammar`).
- **Russian mode** (EN/RU switch on the Grammar tab, and *Explanations* in Profile): explanations in Russian, example sentences in English with a small Russian translation (PR #22).
- **Practise tiles**: *Random practice*, *Check my sentence* (AI) and *Grammar exam* (PR #43). The Final mini-exam is locked until the last midterm is passed.
- *More topics* chips (Future forms, Articles, Conditionals) are labels only ("soon").
- **Past Tenses** is live too (PR 47): 3 blocks, 8 mini-topics, 2 midterms and a final. The Grammar tab shows one topic at a time; *More topics* switches it.
- **Word Order** (3rd topic, PR 59, merged 2026-12-08): 5 blocks, 15 mini-topics, Midterms 1–3 and the *Final Challenge*, built from Eldar's Russian material (the fixes made to it are in the Decisions log).

### Words tab
- **Today's practice** (PR 62, replaced the flashcards and *Train vocabulary with AI*), **Add my own words**, **More practice** (exercise library: Match pairs, Fill the gap, Hear and choose, Dictation, Build a sentence), **Dictionary** (AI word lookup), **My vocabulary** (saved words with the next review day, where each came from, and Edit word).
- **Academic list** (new look, PRs 52–55): sublists **1–3** (180 words) with a progress card, tap-to-learn circles, search and filters, and a word page with Save and Mark as learned. Sublists 4–10 show "Coming soon"; the Practise button is hidden (no academic word practice yet).
- **My vocabulary** (new look, PR 54): sort, search, Due / Learned filters, groups by the day saved, and a page for each word with Remove.
- Tap any word in reading passages, the 8-week plan and writing samples to translate it (with its meaning in this text) and save it.

### Today and Profile tabs
- Sign in with a 5-character code from the teacher, sign out.
- **Daily streak** (PR #23): a day counts when the student saves a word, finishes *Today's practice* (since PR 62; before that a Train vocabulary exercise or a word review) and finishes a Train text exercise. Streak page with current and best streak, today's checklist and a calendar. Synced to the cloud.
- **Today:** greeting, streak pill, *Continue where you left off*, TOEFL estimate with target, Today's goals, Word of the day.
- **Profile:** My exam (date, days left, estimate vs target, *Edit goal*), streak week, stats, "AI requests today" bar, My progress page, bug-report link.
- **Appearance** switch (Auto / Light / Dark); the app follows the phone's dark mode by default (PR #35). **Explanations** switch (EN / RU).
- A warning bar above the tabs when progress can't be saved to the cloud, with *Try again* (PR #35).

### Behind the scenes
- **Cloudflare Worker** (`https://toefl-ai.e2812106.workers.dev/`) does AI, sign-in and cloud saving. Its tasks now include `grammar`, `email` and `discussion`, and `lookup` returns `meaning`. Eldar pasted the latest `worker/worker.js` (from PR #44) into Cloudflare on 2026-12-04.
- All test content is in **JSON files in this repo** (moved from Google Sheets on 2026-12-01, PR #17).
- Synced to the cloud: saved words, finished tests, learned academic words, grammar progress, streak, and (since PR #37) writing ✓ Done marks and scores, E-mail and Discussion drafts, all 8-week plan progress, the Explanations language, and (since PRs #41–#42) the exam goal, the last activity for *Continue* and the word review schedule. Only the *Appearance* choice stays on the device.

---

## 2. In progress / waiting on Eldar

| Item | What's needed | From whom |
|---|---|---|
| **Inner screens: what's left** | Steps 0–8 are live (PRs 48–55 and 60). Still open: **(1) Step 10, sublists 4–10:** see the next row. **(2) Academic word practice:** Step 9 (*Practise a sublist*) was dropped on 2026-12-08; Eldar will plan it differently, possibly reusing the new vocabulary exercises (section 3). Until then the Practise button on the sublist page stays hidden and the old *Start practice* card says "Coming soon". **(3) Check on a phone:** the word page (Step 7: Save and Mark as learned buttons above the tab bar) and pausing (Step 8: Save and leave, Continue on the Reading list, Listening grid and Today, sync to a second device, a Listening clip not playing twice). **(4) Pause limits to decide on later, if needed:** one paused test per section (a new one replaces the old one, with a warning); a *Random exam* can't be paused; if a phone closes the app in the background, the test may not be saved by itself (only *Save and leave* is sure); the TOEFL hub's *Recommended next* doesn't mention a paused test. **(5) Small known issue:** two icons share the name `i-check` (see section 4). | Eldar |
| **Check the vocabulary practice on a phone** | Merged 2026-12-08 (PRs 62–67) and tested only on a phone-sized screen in a desktop browser. On a real phone (iPhone and Android, sound on): *Today's practice* (listening cards speak, the keyboard opens on typing cards, Enter checks), *Add my own words*, *Edit word*, and the 5 exercises in *More practice* (Hear and choose and Dictation speak; Build a sentence: take a word back, get one wrong). Then check on a second device that the word levels followed (sync). | Eldar |
| **Inner screens: Step 10, sublists 4–10** | Content only: Eldar will send the other sublists later. Add the words to `academic-words.json` (`id, sublist, word, pos, ru, def, examples, forms`); the screens open a sublist by themselves once its words are there. | Eldar (send the sublists) |
| **Read the Word Order lessons** | Live since PR 59 (2026-12-08). Built from Eldar's Russian material; the English version is a translation and new exercises were added so every step has 5–9 questions. Eldar should read the lessons on a phone (especially the fixes listed in the Decisions log) and say if anything needs changing. | Eldar |
| **Listening module times** | `LISTEN.minutes` stays `[10, 8]` (answering time for Module 1 and 2) for now, also for the hard tests. Eldar will finalize timing and routing once more module material arrives. | Eldar (more material) |
| **Check on a phone** | Things merged on 2026-12-05 that only a real phone can fully check: **installing** (Android Chrome → ⋮ → *Install app*; iPhone Safari → Share → *Add to Home Screen*; it should open full screen with the green icon), **Past Tenses** lessons and tests, and the new inner screens (Reading list, Listening grid, Writing tabs, Academic list, sublist circles, My words, word page with Save and Mark as learned), in light and dark mode. Sign-in and AI only work on the live site. | Eldar |
| **Check sync across devices** | PR #37 is merged. To check: sign in on two devices (for example phone and computer), write part of an E-mail draft and tick an 8-week plan step on one, then open the app on the other (or reload it after about 10 seconds) and check they are there. Switch Explanations to RU on one and check the other follows. | Eldar |

---

## 3. Next ideas

### ⭐ What to build next (Eldar decides which first)
1. **Vocabulary: AI sentence checking and level 5** (`design-vocabulary/DESIGN.md`, "Later releases" 2). The student writes their own sentence with a word (*use it in a sentence*) and the AI checks it; this becomes the top level of a word. Needs a new Worker task, deployed in Cloudflare by Eldar. Plan it with Eldar first (design, then build).
2. **AI Training on the TOEFL tab** (below).
3. Later vocabulary ideas: topic packs (DESIGN.md "Later releases" 3, if wanted) and **Academic word practice** (to plan with Eldar; the old Step 9 was dropped; the new exercises could be reused for sublists).

### Vocabulary training redesign (Eldar's top priority from 2026-12-08): done
Eldar didn't like the AI *Train vocabulary* exercises. The redesign is live: Today's practice, Add my own words, Edit word, and the 5-exercise library (PRs 62–67, see section 1). Design and plan: `design-vocabulary/DESIGN.md` and `PLAN.md` (approved by Eldar).

### Launch plan (Eldar, 2026-12-06)
The big steps from now to selling the app, in this order. Nothing here is started yet.
1. **Alpha test and feedback.** A small group of students uses the app; collect what they say and fix the important problems.
2. **Move to a private repository and Cloudflare.** After the alpha feedback, move the code to a private GitHub repository and host the site on Cloudflare (instead of GitHub Pages). The Worker's `ALLOWED` address must change to the new site address at the same time, or sign-in and AI stop working.
3. **Protect the content.** Today the tests, answers and lessons are public files (anyone can open `tests/reading.json`). Make them reachable only for signed-in students.
4. **Prepare for sale.** Get the app ready to sell (details to plan later).

### AI Training for every part of the exam (Eldar, 2026-12-08, small feature, not started)
Remove the *Train text* tile from *Study tools* on the TOEFL tab (`examMenu` in `js/exam.js`) and turn it into **AI Training** (name to confirm), where a student practises any part of the exam on its own with AI-made tasks: Reading (today's Train text: `textMenu`, `js/ai-practice.js`), and later Listening, Writing and Speaking. The goal: the TOEFL tab has **two big parts**, the *Mock exam* (saved timed tests) and *AI Training* (practise any section separately). New AI task types would need Worker changes, deployed in Cloudflare by Eldar.

### After the new design (2026-12-04)
All 5 steps of the [feature plan](https://claude.ai/artifact/5rD2CGf2bY6quv6bYPFagq) are live. Still open:
- **Inner screens in the new style**: Steps 0–8 are live (PRs 48–55, 60); Step 9 was dropped; Step 10 waits for Eldar's sublists.
- **"About 12 min left" on the Continue card** (Today). The design shows a time estimate next to "Step 4 of 7"; today only the step shows. Eldar wants it later. It could use a rough minutes value per 8-week plan step and per grammar lesson step.
- **Speaking Section** and the Speaking band in the TOEFL estimate ("Not yet" today). Use Eldar's official ETS speaking rubric PDF (0–5 per task) for scoring.
- **More grammar topics** behind the *More topics* chips (Future forms, Articles, Conditionals). Past Tenses is live (PR 47); Word Order is live (PR 59).
- Words saved before PR #42 have no source.

### Older ideas

Roughly in the order they came up. Nothing here is started.

- **More Listening tests**: send the full mp3 and the PDF, and Claude cuts the clips and adds the test. The cutting scripts are in the project files (`listening/hard-clips/`).
- **Real easy/hard routing in Listening**: no test has both versions of Module 2 yet.
- **Speaking Section** in Mock exam (now "Coming soon"). The Speaking templates page already exists and could be linked from it.
- **Full Exam** in Mock exam (all four sections in one go, now "Coming soon").
- **More grammar topics** after Present Tenses (Present Tenses was only the first). Follow the grammar rules in `CLAUDE.md`, with Russian for everything.
- **Academic Word List sublists 4+**, and practice for the academic list (Steps 9 and 10 of the inner screens).
- **More Reading tests**: 10 are live (Eldar's goal). Test 8 could get 10 more Complete the Words blanks (two passages) if Eldar wants 35 questions in its Module 1.


### From Eldar's review (2026-12-02): what to add
- **Content checker script.** It would read every test file and warn about: a test with an empty part, a missing audio file, a missing transcript, or a typo in a field name. With 48 reading tasks, 582 listening questions and about 385 audio clips, mistakes will happen. Today a mistake is found only when a student hits it.
- **Teacher view.** The Worker already knows the students, with names, a daily AI limit and an admin flag. A page for Eldar could show who practised this week, test scores, and who is stuck. Without it Eldar can't see how students are doing.
- ~~**Free flashcards with spaced repetition**~~: built in PR #42.
- **A "my mistakes" notebook.** It would collect wrong answers from all tests so students can redo them later, and show weak areas such as "inference questions: 40%".
- **Install on the home screen**: live since PR 46 (2026-12-05). Still open: offline support (a service worker that caches the 8-week plan and audio). Offline caching must be careful not to keep old copies of the app after an update.
- **Speaking section** (also listed above). Students could record themselves, and Cloudflare's speech-to-text plus the AI feedback could comment on the answer. Check the free limits first.
- **Full Exam and more content** (also listed above): Academic Word List sublists 4–10 plus "Start practice", more grammar topics.

### From Eldar's review (2026-12-02): what to upgrade or change
- ~~**Russian explanations everywhere**~~: built in step 5 (one *Explanations* setting in Profile).
- **Show Reading and Listening scores as one progress picture.** Right now the progress page counts tests, but a student can't see whether they're improving over time or by skill.
- **Make the Worker easier to change.** Pasting `worker.js` into Cloudflare by hand has already caused a "buttons say not available" period. A simple deploy command from GitHub would remove that step. This is bigger and needs Eldar's approval.
- **Keep answers off the public site.** Anyone can open `tests/*.json` and read the answers. The only way to truly hide them is to check answers in the Worker. That's a big redesign, and it matters only if cheating is a concern.
- **Page structure.** All JS files share names globally. It works, but the more files there are, the easier a duplicate name breaks everything. Moving to modules, or at least a rule check, would make growth safer.

---

## 4. Known bugs and limitations

### From Eldar's review (2026-12-02): what to fix now
- ~~**Dark mode never turns on.**~~ Fixed in PR #35 (merged 2026-12-03): the app follows the device's dark mode, and the Account screen has a *Colours* switch (Auto / Light / Dark).
- ~~**Failed cloud saves are still hidden.**~~ Fixed in PR #35 (merged 2026-12-03): a bar above the tabs says when progress isn't saved to the cloud, with *Try again*; the app retries every minute and when the connection comes back. Near the Worker's 200,000-character limit the app first drops old "removed word" notes (older than 90 days) and then keeps fewer old test results (100, 50, 20). If it is still too big, the bar asks the student to tell the teacher. My progress shows how full the cloud space is from 75%.
- ~~**Some progress exists on only one device.**~~ Fixed in PR #37 (merged 2026-12-03): writing marks and drafts, 8-week plan progress and the Grammar language choice now sync. Only the *Colours* choice stays per device, on purpose.
- **Listening never really routes.** Tests 1–3 give everyone the easy Module 2 and tests 5–16 give everyone the hard one, so "your result decides the next module" isn't true there. Listening test 3 is also missing one transcript line. (Details below and in section 2.)
- **The exam timer is still the "tick counter".** Eldar decided to leave it; listed only so the list is complete.
- ~~**Old code that's no longer needed.**~~ Removed in PR #36 (merged 2026-12-03): `parseCSV()` (the old Google Sheets reader) and the built-in backup tests (`js/builtin-tests.js`) are gone.

- ~~**8-week plan: "Show answers" in Missing letters replaced the student's letters.**~~ Fixed (2026-12-08): the student's letters stay (red when wrong) and the correct word appears in green next to each wrong word; the button becomes *Hide answers*.
- ~~**8-week plan: Reading (and Listening) questions looked green all the time.**~~ Fixed (2026-12-08): a chosen answer and the answered question numbers are grey until *Check answers*; after it, right is green and wrong is red (the explanation box too).
- ~~**8-week plan progress seemed not to be saved.**~~ Fixed (2026-12-08), two causes: (1) plan answers wait 10 seconds before the cloud save, so closing the app or locking the phone right after an exercise kept them only on that device; now the app saves to the cloud straight away when it goes to the background or is closed. (2) A plan screen that was already open didn't redraw when the cloud brought progress from another device, so it showed old ticks; now it redraws (keeping the open steps and scroll). Note: a step only gets its ✓ after *Check* / *Check answers* / the step's Done button, not after just answering.

### Other known limitations
- **Vocabulary practice:** the listening card uses the phone's own voice (speech synthesis); if a phone has no English voice the student taps "Can't listen now? Show the word". Words added by hand have no example sentence, so at the typing level they are asked as "type the English for this Russian". Wrong options are only as good as the saved words and the Academic list (sublists 1–3): a student with very few words may get typing tasks earlier. *Hear and choose* can't tell apart words that sound the same (*their* / *there*); it only avoids forms of the same word. *Dictation* has the same problem, so the Russian meaning can be shown (*Show the meaning*); a student who types the other spelling of a sound-alike word is still marked wrong. *Build a sentence* accepts only the order of the example, even when another order is also good English (*Yesterday I went* / *I went yesterday*).
- **Two icons share the name `i-check`.** `js/grammar.js` adds its own `i-check` (a tick inside a circle) next to the plain tick in `index.html`, and the browser uses the Grammar one everywhere. New screens that need a plain tick draw it themselves (the Sublist circle does). Renaming one of them would fix it, but check every place that uses `#i-check` first.

- **Academic words have no practice yet.** The Practise button on the sublist page is hidden and the old *Start practice* card says "Coming soon". The planned Step 9 was dropped (2026-12-08); Eldar will plan academic word practice differently.
- **Words saved from the Academic list have no Russian example**, because `academic-words.json` has no `ex_ru` field (the Word of the day uses it if present).

- **Worker changes are manual.** Editing `worker/worker.js` doesn't change the live Worker. After a PR that changes it, Eldar must paste the whole file into Cloudflare (Workers & Pages → toefl-ai → Edit code → Deploy). Until then, the new AI buttons say "isn't available right now".
- **No backup Reading tests.** If `tests/reading.json` can't be loaded (no internet, or a mistake in the file), the Reading Section and Random exam show the error with a *Try again* button instead of the old built-in Test 1 and Test 2. Listening already worked this way.
- **AI and sign-in can't be tested on localhost.** The Worker only accepts requests from the GitHub Pages address, so AI features are only checked on the live site after merging.
- **Saved on the device only, not synced:** the *Colours* choice (`toefl_theme`), on purpose.
- **Two devices editing the same thing.** Sync works piece by piece (one draft, one plan answer, one tick), and the newest change wins. If a student edits the same draft on two devices before they sync, the later edit replaces the other one; texts are not combined. Devices with a wrong clock can win when they shouldn't.
- **Synced texts use cloud space.** A student who finishes the whole 8-week plan and every writing test may use about 100,000 of the 200,000 characters. Near the limit the app drops drafts of tests already marked done, then the oldest drafts, before cutting old test results.
- **Streak uses the device's date.** A day is counted by the phone's or computer's local date.
- **Listening:** no test has both an easy and a hard Module 2, so Listening never really routes.
- **Answers are public.** The tests JSON files are part of the website, so anyone who knows where to look can read the answers.
- **Russian explanations cover AI text only.** With *Explanations* = RU, Grammar, test mistake explanations and writing feedback are in Russian; the rest of the app's screens are in English.
- **Academic Discussion tests 9 and 10 have no sample answer** (the button says "No sample answer for this one"). The 25 discussion texts were cleaned of extra spaces but not proofread word by word.
- **Cloud space is 200,000 characters per student** (a Worker setting). About 700–900 saved words with examples fill it. Raising it means changing `worker/worker.js` and `SAVE_MAX` in `js/account.js` together, then pasting the Worker into Cloudflare.
- **Dark mode and fixed colours.** New CSS that uses fixed colours (like `#fff`) instead of the variables (`var(--surface)`) can look wrong in dark mode. Check new screens in dark mode too.
- **Old copies in the browser.** After an update, a student may need to reload once. Remember to raise the `?v=` numbers (see `CLAUDE.md`).
- **No automatic tests.** Every change is checked by hand on a phone-sized screen.

---

## 5. Decisions log

Newest first. Add a line whenever Eldar makes a choice that future work should follow.

| Date | Decision | Why / notes |
|---|---|---|
| 2026-12-11 | **Public Privacy Policy at `privacy.html`**, linked from Profile (under Sign out) and the sign-in screen. The sign-in screen is the site's public homepage. | Needed for the Google Cloud OAuth consent screen (privacy policy URL and homepage URL). |
| 2026-12-08 | **TOEFL tab: two big parts**, the *Mock exam* (saved timed tests) and **AI Training** (practise one section with AI-made tasks; *Train text* moves there from *Study tools*). Not built yet (section 3). | Eldar's idea. |
| 2026-12-08 | **Exercise library: one exercise per pull request, Match pairs first.** In Match pairs a wrong match drops that word one level (due tomorrow), once per word per game; right matches don't raise levels. Fill the gap, Hear and choose, Dictation and Build a sentence follow the same rule. | Eldar's choices. |
| 2026-12-08 | **Vocabulary practice rules** (design-vocabulary/DESIGN.md): one *Today's practice*, checked by the app (no self-marking, no AI). The review box is the word's level: 0 choose the Russian, 1 choose the English, 2 listen and choose, 3–5 type. Right: up one level (1, 2, 4, 8, 16 days). Wrong or *I don't know*: **down one level** (not back to 0), due tomorrow. A missed word comes back once at the end, without changing anything. Practise early: mistakes count, right answers don't move words up. | Replaces the 2026-12-04 spaced review rule below. Eldar approved the design and plan. |
| 2026-12-08 | *Train vocabulary with AI* removed from the app; the Worker's `vocab` task stays but is unused. Students can add their own words (`word - перевод`, up to 50 at a time, source "Added by me") and edit a saved word's translation and example (not the English word). An edit stores `u`; when two devices merge, the newer `u` (or `t`) wins. | Eldar approved. |
| 2026-12-08 | **Vocabulary training redesign is the top priority** for the next piece of work (section 3). | Eldar doesn't like the AI vocabulary exercises. |
| 2026-12-06 | **Launch plan:** alpha feedback first, then move to a private repository + Cloudflare hosting, then protect the content, then prepare for sale (section 3). | Eldar's plan. |
| 2026-12-08 | **Inner screens: Step 9 (practise a sublist) is dropped**: Eldar will do academic word practice differently. **Step 10** (sublists 4–10) waits for the sublists Eldar will send. **Step 8**: a paused test is saved per section (only one), *Leave without saving* removes the saved copy, a page closed mid-test saves it automatically, and a Listening clip that started counts as heard. | Eldar's answer on 2026-12-08; the details of Step 8 are Claude's choices, easy to change. |
| 2026-12-05 | **Inner screens are built one step at a time** (Steps 0–10 of `design-inner-screens/NEW-FEATURES.md`, one pull request each); Eldar checks each one before the next. The academic word page keeps a small **"Next word" link** that the design didn't have. The e-mail list uses new `summary` and `category` fields (the gym test is Shopping). | Eldar's choices on 2026-12-05. Steps 8–10 need his OK before starting. |
| 2026-12-05 | **A saved word counts as "learned" at a 16-day review gap** (`LEARNED_DAYS` in `js/words.js`), not 21 as the design said. | The longest gap in the spaced review is 16 days (box 5), so 21 could never be reached. Same rule as the Learned count on the Words tab. Eldar agreed. |
| 2026-12-05 | **Past Tenses topic: 3 blocks.** Block 1 = Past Simple, Past Continuous, the two compared (Midterm 1); Block 2 = Past Perfect, Past Perfect vs Past Simple, Past Perfect Continuous (Midterm 2); Block 3 = Narrative Tenses, Used to and Would (Final, 80%). The Grammar tab shows one topic; *More topics* switches it (no new saved setting). | Eldar gave the 8 mini-topics and levels; the block split was Claude's suggestion, easy to change in `blocks` of `grammar/past-tenses.json`. |
| 2026-12-08 | **Word Order topic: 5 blocks of 3 mini-topics**, Midterm 1 after block 1, Midterm 2 after blocks 2–3, Midterm 3 after block 4, Final Challenge after block 5. Fixes to the material: Ex. 1 #5 got the missing word *am* (*I am learning English because it is useful*); Ex. 8 #4 (*I need to look after them*) is already correct, so the student writes it again; *Not until* (used in Ex. 10) and *Hardly… when / No sooner… than* (used in the final story and translation 10) were added to the inversion lesson; Final story gap 8 is *had* (*Rarely had I felt*, past story); answer options are mixed so the right answer isn't always A. Additions: it / there is as empty subjects, prepositions at the end of questions, if / whether in indirect questions, *Had I not…* negatives, enough / something + adjective, *Give it to me*. | The block split and additions were Claude's suggestions; easy to change in `blocks` of `grammar/word-order.json`. |
| 2026-12-05 | **Installable app without a service worker.** The site has a web app manifest, icons (the white chat bubbles on dark green, like the logo) and phone tags, so students can add it to the home screen and it opens full screen. No offline caching yet. | Chrome no longer needs a service worker to install a site, and a caching one could keep students on old versions after updates. |
| 2026-12-04 | **One Explanations language setting** (Profile, EN/RU) controls Grammar, test mistake explanations and writing feedback (step 5). It is the same saved item as before (`toefl_grlang`, box `gl`). Corrected texts and the "here:" meaning stay in English. | Eldar's choice (one setting). English meaning keeps students reading English. |
| 2026-12-04 | **Grammar exam and Random practice (step 4).** Exam: 20 random questions from all mini-tests, midterms and the final (writing tasks left out), 15-minute guide clock, 70% to pass, always open. Random practice: 10 questions from lessons the student has opened. | From the feature plan; numbers are in `GREX` and `grRandom` in `js/grammar.js`. |
| 2026-12-04 | **Spaced review rule (step 3).** Each word has a box 0–5. *Knew it*: up one box, next review after 1, 2, 4, 8 or 16 days. *Didn't know*: back to box 0, due tomorrow, and shown once more at the end of the session. Box 5 = Learned. New words are due the day they are saved. | Simple Leitner-style rule from the feature plan; easy to change in `SRI` in `js/vocabulary.js`. |
| 2026-12-04 | **Score estimate rules.** Reading and Listening use Eldar's rubric: correct answers scaled to a raw score out of 50, then 49–50 = 6.0, 46–48 = 5.5, 40–45 = 5.0, 38–39 = 4.5, 30–37 = 4.0, 20–29 = 3.5, 10–19 = 3.0, 6–9 = 2.5, 5 = 2.0, 3–4 = 1.5, 0–2 = 1.0. The easy Module 2 is capped at 4.0. Writing: E-mail and Discussion use the ETS 0–5 rubric score (from the AI) + 1; Build a Sentence uses the raw-50 table (10 questions × 5). A section = the average of its last 3 results; the overall = the average of the sections with results; all rounded to 0.5. Always shown as "unofficial". | Eldar gave the reading rubric and the official ETS writing and speaking rubrics (0–5 per task). Listening uses the reading rubric as a rough estimate. Speaking will use its rubric once the Speaking section exists. |
| 2026-12-04 | **Grammar finals are locked until the last midterm is passed**, for every grammar topic (step 4). | Eldar's rule. |
| 2026-12-04 | **Words review**: free flashcards are the main "Start review" button; AI Train vocabulary becomes the second button (step 3). | Eldar's choice. |
| 2026-12-04 | **One Explanations language setting** (Profile) controls Russian for both Grammar and the TOEFL explanations (step 5). | Eldar's choice. |
| 2026-12-04 | **New design** from `design-redesign/DESIGN.md`: 5 tabs (Today · TOEFL · Grammar · Words · Profile); the Account tab is split into Today (home) and Profile; no top bar. New features from the design are placeholders ("Coming soon") with no made-up numbers. The Grammar hub shows real lesson steps (Learn, Practice 1, Practice 2, Mini-test) from saved grammar progress. Profile's "Grammar explanations" EN/RU is the same setting as the Grammar language. Word "play" buttons use the device's own voice (no AI). | Eldar asked to build the redesign first and fill in the new features in the next step. |
| 2026-12-03 | **Reading tests: Eldar wants 10 in total** (6 more after Test 4), sent one at a time. Each new test is checked before it's added: every answer word in Complete the Words must really be blanked in the passage, the hidden letters must match the answer, and answers must match the passage. Module 2 hard needs 21 of 35 in Module 1 (60%, the app's `hardThreshold`). | Eldar's request with Test 5. Tests 5–10 share PR #38. Test 8's Module 1 has only 25 questions (not 35); the app's 60% rule makes that 15 of 25 for the hard module, so no code change was needed. |
| 2026-12-03 | **Sync everything except Colours.** Writing marks and scores, E-mail and Discussion drafts, 8-week plan progress and the Grammar language are synced (replaces the 2026-12-02 "writing marks on the device only" decision). Colours stays per device, since a phone can be dark while a computer is light. Each piece remembers when it changed and the newest change wins; a real score beats a plain "done" mark. Signing out now also clears these from the device. The Worker was not changed. | Eldar picked this plan (PR #37). |
| 2026-12-03 | **Removed the built-in backup Reading tests and `parseCSV()`.** When `tests/reading.json` fails to load, the Reading screens now show the error and a *Try again* button. | Eldar asked to clean up unused code. The backup tests were old copies of Test 1 and 2 and hid real loading errors. |
| 2026-12-03 | **Dark mode is on**: it follows the device by default, with a *Colours* switch (Auto / Light / Dark) on the Account screen, saved on the device only (`toefl_theme`). Dark colours are dark green to match the app, not the old navy. | Eldar chose to fix the "fix now" items 1 and 2 together. |
| 2026-12-03 | **Failed cloud saves are shown** in a bar above the tabs. When the data gets near the 200,000-character limit, the app slims it (old removed-word notes, then old test results) instead of stopping silently. The Worker was not changed. | Same. |
| 2026-12-02 | Eldar's review list added to this file: "fix now" items are at the top of section 4, "add" and "upgrade or change" items at the end of section 3. None of them is started. | Eldar asked to keep the review in the project documentation. |
| 2026-12-02 | The exam timer stays the "tick counter" for now. | Eldar's choice; listed in the review only for completeness. |
| 2026-12-02 | Listening timers stay **10 / 8 minutes**, also for the hard tests 5–16, until more module material arrives. Then timing and routing get finalized. | Eldar's choice. |
| 2026-12-02 | ~~Writing done marks stay **on the device only**, not synced.~~ Replaced on 2026-12-03: now synced. | Eldar: "no need for now". Syncing would change how progress is saved. |
| 2026-12-02 | Writing Section has three tasks (Build a Sentence, Write an E-mail, Academic Discussion) plus Writing and Speaking templates pages. Clocks are only a guide: they turn red at 0:00 and don't stop the student. | Eldar's design. |
| 2026-12-02 | Writing practice lives under **Mock exam → Writing Section**, not Exam practice. | Eldar asked to move it (PR #27). |
| 2026-12-02 | Writing samples and templates keep Eldar's wording; only obvious typos are fixed, and every change is reported. No links to outside websites. | Agreed while adding E-mail and templates. |
| 2026-12-02 | Present Tenses rebuilt to Eldar's 5-block, 15-mini-topic syllabus. Open answers get **AI feedback plus a model answer**. | Eldar chose AI feedback over model-answer-only. |
| 2026-12-02 | **Grammar content rules** (exercise library, Learn → Practice 1 → Practice 2 → Mini-test → AI help) apply to every grammar topic. They live in `CLAUDE.md`, "Grammar content guidelines". | Eldar's standing rules. |
| 2026-12-02 | Mock exam has five buttons: Full Exam, Reading, Listening, Writing, Speaking. Reading screen renamed "Reading Section". | Eldar's layout (PR #24). |
| 2026-12-02 | Daily streak = save a word + finish a Train vocabulary exercise + finish a Train text exercise, synced to the cloud. | Eldar's rule (PR #23). |
| 2026-12-01 | **Russian option in Grammar only.** TOEFL exam mistake explanations stay in English for now. | Would need a Worker change; can be a separate step later. |
| 2026-12-01 | **Test data moved from Google Sheets to JSON files** in the repo. Editing the Sheets no longer changes the app. | Faster, doesn't break if Google changes, every edit has history. Cost: each change needs a commit. |
| 2026-12-01 | Listening audio is cut into **one clip per recording** at the silent gaps (not one long file). Each clip plays once. The ~17 s intro, the module break and the ending are left out. | Easier to keep audio in step with the questions. |
| 2026-12-02 | Listening tests with only a **hard** Module 2 (Tests 5–16) send everyone to the hard one. | Eldar chose it; the recordings themselves say "in this practice test the second module is hard". |
| 2026-12-02 | **No Listening Test 4.** The numbering goes 1–3, then 5–16. | Eldar no longer has the material. |
| 2026-12-01 | Listening tests without a hard Module 2 send everyone to the easy one. | Eldar only has audio for the routing and easy modules. |
| 2026-12-01 | TOEFL tab order: Exam guide, 8-week plan, Mock exam, Exam practice. | Eldar's layout (PR #16). |
| 2026-12-01 | 8-week plan restyled to the site, its Telegram link and source labels removed. Progress saved on the device only. | PR #14. |
| 2026-12-01 | **Ask before pushing or opening a pull request.** Keep the exam engine style (two modules, routing, results, AI explanations). | Project instructions. |
