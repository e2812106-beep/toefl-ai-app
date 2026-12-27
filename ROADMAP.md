# ROADMAP.md

The project's status file for **Your English Studio** (`toefl-ai-app`): what is live, what is waiting, what comes next, known problems, and the decisions that still apply.

**How to use this file**
- **Read it first**, before starting any work (together with `CLAUDE.md`, which has the rules, the traps, and a map of the detailed guides in `docs/`).
- **Update it at the end** of every piece of work, in the same pull request: change *Current state*, add new ideas, bugs and decisions, and change the "Last updated" line.
- **Keep it short.** The story of finished work, fixed bugs and replaced decisions goes in `docs/history.md` (newest first). Here, one line is enough.
- Only call something **live** once its pull request is merged into `main`.
- Write in plain, simple language. Eldar is a beginner.

_Last updated: 2026-12-27, **8-week plan: clear results, progress and AI feedback**._

---

## 1. Current state (live on the site)

What each screen does is in `docs/files.md`. How each part was built is in `docs/history.md`.

| Part | What's live |
|---|---|
| **Mock exam** | 10 original tests (2026-12-16) in each of Reading, Listening, Writing (Build a Sentence, E-mail, Academic Discussion) and Speaking. Recordings are made with Kokoro. Reading and Listening tests can be paused and continued. **Full Exam** (2026-12-23): all four sections in about 90 minutes, with exercises the student hasn't done, pause and continue, AI marking and an overall band. 3 exam-only tests. |
| **AI Training** | New AI-made tasks for all four sections: Reading, Writing, Listening (the phone reads the script aloud, with its most natural voice since 2026-12-23) and Speaking |
| **Study tools** | 8-week plan (16 original topics, final test of 48 questions). Since 2026-12-27 each topic says it is practice, shows progress over its 7 steps and where the student stopped, gives a result (also in My progress), and has AI checks for the summary, writing and speaking, Random exam, Exam guide. Writing and Speaking templates are in the Writing Section. |
| **Grammar** | The tab shows the Continue card, then all 17 topics in four groups with a search and a Level button (2026-12-23). All with Russian: Present Tenses (15 mini-topics), Past Tenses (8), Word Order (15), and the new topics from Eldar's list: Future Forms (9), Articles (8), Nouns and Quantifiers (10), Pronouns (8), Modal Verbs (13), Conditionals (10), Passive Voice (9), Reported Speech (7), Gerunds and Infinitives (9), Adjectives and Adverbs (12), Prepositions (8), Relative Clauses (9), Linking Words (9), Inversion and Emphasis (8). Each topic has tests and a final. Random practice, Check my sentence (AI), Grammar exam. |
| **Words** | Today's practice (5 levels; the top one is an AI-checked sentence), Add my own words, five exercises in More practice, Topic packs (10 × 12 words), Dictionary, My vocabulary, Academic list (all 10 sublists, 570 word families, with practice). Tap almost any word in the app to translate and save it (2026-12-24) |
| **Today** | Greeting, daily streak, Continue where you left off, TOEFL estimate, Today's goals, Word of the day |
| **Tutorial** | For new students, after the code and the name (2026-12-24): language, focus (TOEFL or English), level, 1–3 questions to check it, saving a first word, goal, minutes a day, the streak, a tour of the tabs and a first step. No AI. |
| **Profile** | Exam goal, My study plan, Show the tutorial again, streak, stats, AI allowance, My progress, Appearance (Auto / Light / Dark), Explanations (EN / RU), Install the app, bug report, privacy policy. Only for Eldar: **Admin screen** (2026-12-23), with its own password: all students, last save, streak, quiet students; one student's page with estimate, target, exam date, results, words and grammar; AI use today per student and in total; add a student, edit a name, make a new code, pause an account, change an AI limit. |
| **Behind the scenes** | The Cloudflare Worker does AI, sign-in and cloud saving. Last deployed 2026-12-27. At the first sign-in the app asks the student's name once, and the admin screen shows it. All progress syncs between devices except *Appearance*. The content checker runs on GitHub for every push (2026-12-22: 0 errors, 0 warnings). |

---

## 2. In progress / waiting on Eldar

| Item | What's needed | From whom |
|---|---|---|
| **Big testing round** (under way) | Eldar goes through [the testing list](https://claude.ai/artifact/LajbcMc7seprxAg6EM3zVB): 11 parts, on an Android phone and a laptop. It replaces separate phone checks after each feature. Claude already tested the rest on the live site on 2026-12-16 (the start of the list says what). Not covered: a real iPhone. | Eldar tests and reports; Claude fixes |
| **Try the AI checks in the 8-week plan** | Claude couldn't test the answers of the real AI (it needs a student code). Open a topic, press *Check with AI* in steps 3 and 6 and look at the feedback, especially the new summary check. | Eldar |
| **Read through the tutorial** (optional) | Claude wrote the 10 short texts, questions and Russian. Open it with Profile → Show the tutorial again. A teacher's eye is welcome. | Eldar |
| **Decide on what Claude found while testing** | The small things at the top of section 4. Decide after the testing round. | Eldar |
| **Look at the 3 exam-only tests** (optional) | Claude wrote them and the voices are computer-made (Kokoro). Nobody else has solved them or listened to the recordings yet. Take a Full Exam and report anything that sounds wrong or has two right answers. | Eldar |
| **Read through sublists 4–10** (optional) | Eldar sent the words; Claude wrote the translations, definitions and examples (2026-12-23). A teacher's eye on the Russian is welcome. | Eldar |
| **Read through the new grammar topics** (optional) | Eldar sent the list of 129 mini-topics; Claude wrote the lessons, exercises and Russian (2026-12-23). A teacher's eye is welcome, a few lessons at a time. Number 7 was missing in the list and was read as Word Order. | Eldar |
| **Read the Word Order lessons** | Live since 2026-12-08, built from Eldar's Russian material. The English version is a translation, and exercises were added. Look especially at the fixes listed under "Word Order topic" in the old decisions log (`docs/history.md`). (Optional step 10.4 of the testing list.) | Eldar |
| **Private repository and new hosting** | See the launch plan in section 3. Not before Eldar says so. | Eldar (say when) |

---

## 3. Next ideas

### ⭐ What to build next (Eldar decides which first)
1. **More exam-only tests for the Full Exam.** There are 3. After those, a student gets saved exercises they haven't done. How to add one: `docs/tests.md`, *Full Exam*.
2. **A "my mistakes" notebook.** It would collect wrong answers from all tests so students can redo them, and show weak areas such as "inference questions: 40%".

### Launch plan (Eldar, 2026-12-06)
The big steps from now to selling the app, in this order:
1. **Alpha test and feedback.** A small group of students uses the app; collect what they say and fix the important problems.
2. **Move to a private repository and another free host (maybe Cloudflare).** The Worker's `ALLOWED` address must change to the new site address at the same time, or sign-in and AI stop working. Eldar may do this step earlier and will say when.
3. **Protect the content.** Today the tests, answers and lessons are public files (anyone can open `tests/reading.json`). Make them reachable only for signed-in students. To truly hide the answers, the Worker would have to check them, which is a big redesign.
4. **Prepare for sale.** Details to plan later.

### Smaller ideas
- **"About 12 min left" on the Continue card** (Today). Eldar wants it later. It could use a rough minutes value per 8-week plan step and per grammar lesson step.
- **Today screen for "English for myself".** These students still see the TOEFL estimate card; it could show grammar or word progress instead.
- **Show each student's focus, level and plan on the admin screen.** Needs a small Worker change and a line in `privacy.html`.
- **Reading and Listening scores as one progress picture.** The progress page counts tests, but a student can't see whether they're improving over time or by skill.
- **Link the Speaking templates page from the Speaking Section.**
- **Offline support** (a service worker that caches the 8-week plan and audio). It must not keep old copies of the app after an update.
- **Deploy the Worker automatically from GitHub.** Today Claude deploys it through the Cloudflare API.
- **Page structure.** All JS files share names globally. Moving to modules, or at least a rule check, would make growth safer.
- **More tests.** 10 per section is Eldar's goal and is reached. New ones must be original: follow the recipes in the private repo `toefl-content-archive` (`recipes/`).

---

## 4. Known bugs and limitations

### Found by Claude while testing (2026-12-16): decide after the testing round
- **Years in some Listening talks may sound odd.** The computer voice may read 1850 as "one thousand eight hundred fifty" (Tests 1–6; steps 2.1–2.10 of the testing list). Fix: re-record those clips.
- **A result can be lost** if the app is closed within about 2 seconds of finishing a test (3 of 20 in a computer test; a real phone may behave better, step 11.2).
- **E-mail check, very short e-mails:** the corrected version just repeats the student's text. The score and feedback are right. A small Worker change.
- **Academic Discussion scores may be a little generous** (a simple 100-word answer got 5 out of 5).
- **Parked by Eldar (2026-12-12):** the streak page's *Go* button for AI Training skips the AI warning page.

### Tests
- **Listening: the countdown starts after the student taps Play.** In the real exam the recording starts by itself; phones need a tap to start sound.
- **Pausing a test:** one paused test per section (a new one replaces the old one, with a warning); a *Random exam* can't be paused; if a phone closes the app in the background, the test may not be saved by itself (only *Save and leave* is sure); *Recommended next* doesn't mention a paused test.
- **No backup Reading tests.** If `tests/reading.json` can't be loaded, the Reading Section and Random exam show the error with a *Try again* button.
- **Answers are public** (see the launch plan, step 3).

### AI Training
- **The voices depend on the student's device.** Microsoft Edge on a computer has the best ones. Many Android phones offer one voice per accent, so in a conversation one speaker is American and the other British, and the man's voice is a little lower.

### Words
- **No English voice on the phone:** the listening card then needs "Can't listen now? Show the word".
- **Words added by hand have no example sentence**, so at the typing level they are asked as "type the English for this Russian".
- **Wrong options are only as good as the saved words and the Academic list**: a student with very few words may get typing tasks earlier.
- **Words that sound the same** (*their* / *there*): *Hear and choose* can't tell them apart, and *Dictation* marks the other spelling wrong (the Russian meaning can be shown).
- **Build a sentence** (Words) accepts only the order of the example, even when another order is also good English.
- **Words saved from the Academic list have no Russian example**, because `academic-words.json` has no `ex_ru` field. Words saved before 2026-12-04 have no source.

### Saving and sync
- **Two devices editing the same thing.** The newest change of each piece wins; texts are not combined. Devices with a wrong clock can win when they shouldn't.
- **Cloud space is 200,000 characters per student** (a Worker setting). About 700–900 saved words with examples fill it; the whole 8-week plan plus every writing test may use about 100,000. Near the limit the app drops old drafts, then old results. Raising it means changing `worker/worker.js` and `SAVE_MAX` in `js/account.js` together, then deploying the Worker.
- **The streak uses the device's local date**, and its AI Training task counts only Reading (`skMark("t")` is only in the Reading tasks). On the 30-minute plan the other sections count as the "one more task".

### Working on the app
- **AI and sign-in can't be tested on localhost**, only on the live site after merging.
- **Two icons share the name `i-check`.** `js/grammar.js` adds its own (a tick inside a circle) next to the plain tick in `index.html`, and the browser uses the Grammar one everywhere. New screens that need a plain tick draw it themselves. Before renaming one, check every place that uses `#i-check`.
- **Dark mode and fixed colours.** New CSS that uses fixed colours (like `#fff`) instead of the variables (`var(--surface)`) can look wrong in dark mode. Check new screens in dark mode too.
- **Old copies in the browser.** After an update, a student may need to reload once.
- **Few automatic tests.** Only the content files, the vocabulary practice rules and the choice of voices have automatic checks. The screens are checked by hand on a phone-sized screen.
- **Russian explanations cover Grammar, test mistake explanations and writing, speaking and sentence feedback.** The rest of the app's screens are in English.

---

## 5. Decisions that still apply

Add a line whenever Eldar makes a choice that future work should follow. When a decision is replaced, move it to `docs/history.md`. The full log, with reasons and dates for everything below, is there too.

**How we work**
- **Merging and deploying happen automatically** when the work is done and checked (2026-12-12).
- **Git history stays as it is for now**, although the old deleted tests are still visible in it. The repository becomes private and the site moves when Eldar says so (2026-12-16).
- **One big testing round** in one list, instead of separate checks after each feature (2026-12-16).
- **The audit scanner stays private:** `.audit/` and `audit_scan.py` are in `.gitignore` (2026-12-09).
- **Keep the design screenshots and mockups** in the repo (2026-12-12).

**Content**
- **Only original content** (2026-12-16). New tests must not be close in topic to the old ones. Exam guide and templates: original words, positive and professional, straight to the point. No links to outside websites.
- **Old tests are archived** in the private repo `toefl-content-archive`. New audio goes in `audio/v2/`, so no phone can play an old cached clip. Old results never mark the new tests as done, but old scores still count in the estimate (`TED`, see `docs/tests.md`).
- **Voices: Kokoro** (free, made offline). Cloudflare's paid-by-allowance voices would use up the students' daily AI (2026-12-12). AI Training uses the phone's own voice and speech recognition, for the same reason. **Nothing paid for now** (Eldar, 2026-12-23): the app picks the most natural free voice on the device; an online voice (Deepgram Aura on Cloudflare) is an idea for later.
- **Test content lives in JSON files** in this repo (2026-12-01). Listening audio is one clip per recording.
- **A Reading `sentence` answer must not follow a quote that ends in a period** (`fat."`), because the app's sentence splitter then starts the next sentence with the quote mark.
- **Check every new Reading test:** every answer word in Complete the Words must really be blanked in the passage, the hidden letters must match the answer, and answers must match the passage.
- **Tests in the new grammar topics** (2026-12-23): a test after every 2–3 mini-topics, one midterm in the middle, one final exam. The older three topics keep their several midterms.
- **Grammar content rules** apply to every topic (`docs/grammar.md`). Open answers get AI feedback plus a model answer. Finals are locked until the last midterm is passed. Block splits are easy to change in `blocks` of each grammar file.

**Exam**
- **The app follows what the Exam guide says about the real exam:** two modules, routing at 60%, an easy-route cap of 3.5, a countdown per Listening question (20 s, or 30 s after an academic talk), and a real-time clock.
- **Writing clocks are only a guide:** they turn red at 0:00 and don't stop the student.
- **A Listening test with only one version of Module 2** sends everyone to that one. (No live test is like this now.)
- **Pausing:** one paused test per section; *Leave without saving* removes the saved copy; a page closed mid-test saves it; a Listening clip that started counts as heard.
- **Score estimate** (always shown as "unofficial"). Reading and Listening: correct answers scaled to a raw score out of 50, then 49–50 = 6.0, 46–48 = 5.5, 40–45 = 5.0, 38–39 = 4.5, 30–37 = 4.0, 20–29 = 3.5, 10–19 = 3.0, 6–9 = 2.5, 5 = 2.0, 3–4 = 1.5, 0–2 = 1.0. E-mail and Discussion: the 0–5 rubric score + 1. Build a Sentence: the raw-50 table (10 questions × 5). Speaking (2026-12-23): (7 × Listen and Repeat + 4 × Interview) / 11, + 1, because the exam gives 5 points to each of the 11 answers; both parts need a score; a skipped answer counts as 0. A section = the average of its last 3 results; the overall = the average of the sections with results; all rounded to 0.5.
- **Full Exam mix** (2026-12-23): exam-only exercises first, then saved ones this student hasn't done (section tests and the 8-week plan), then AI-made ones (only E-mail, Discussion and Interview), and last the one done longest ago, with a note to the student. No AI-made Reading or Listening, and no Grammar or Words exercises. In the exam, writing time limits are real, recordings play once, and answers and scores appear only at the end. Results count in the TOEFL estimate.
- **TOEFL tab: two big parts**, the *Mock exam* (saved timed tests; five buttons) and *AI Training* (one row per section).
- **Speaking tests reuse the AI Training Speaking screens**, and their marks are saved in `toefl_writing` (2026-12-15).

**8-week plan** (2026-12-27)
- **It is practice, not an exam:** its scores never count in the TOEFL estimate. The summary gets no score, only main ideas, feedback and a corrected text.
- **The AI runs only when the student presses the button**, because the free daily allowance is shared by all students.
- **Feedback texts stay on the device**; the scores sync.

**Words**
- **Every word can be tapped** to translate and save it (2026-12-24), except on the TOEFL exam (Full Exam and the sections), the main screens, the names at the top of screens and the grammar explanations. Each new word uses a little of the daily AI allowance. In Today's practice the asked word can be tapped only after the answer.
- **Vocabulary rules:** Today's practice is checked by the app. Right: up one level (1, 2, 4, 8, 16 days). Wrong: down one level, due tomorrow. Details in `docs/vocabulary.md`.
- **Exercise library:** a mistake drops a word one level, once per word per game; right answers don't raise levels.
- **"Learned" = a 16-day review gap** (`LEARNED_DAYS`), because that is the longest gap.
- **Academic and pack practice:** the learned circles never change by themselves; a mistake drops a level only if the word is also in My words.
- **A student can edit a saved word's translation and example**, not the English word.
- **Academic list:** headwords use American spelling; British spellings are listed as other forms. Tapping a family word shows the saved translation (no AI allowance used); words in definitions and examples use the normal AI popup (2026-12-23).
- **The academic word page keeps its small "Next word" link.**

**App**
- **Admin screen** (2026-12-23): only Eldar's account, plus a separate password checked by the Worker. It never shows the texts students write. Each student writes their own name once (2026-12-24); students who already used the app are asked at their next opening. Details in `docs/admin.md`.
- **Daily streak follows the study plan** (2026-12-24). 5 min: save a word + Today's practice. 15 min: also an AI Training Reading task (TOEFL) or a grammar lesson (English). 30 min: also one more task the student chooses. Students who used the app before keep the old three tasks (the same as 15 min TOEFL) until they choose a plan. A changed plan starts the next day, and old days never change.
- **The tutorial starts by itself only for a student with no saved progress.** It uses no AI and can be skipped. Its level is only a suggestion; the student can keep their own choice.
- **One *Explanations* setting** (EN / RU) for Grammar and all AI explanations and feedback. Corrected texts and the "here:" meaning stay in English.
- **Sync everything except *Appearance***, since a phone can be dark while a computer is light. The newest change wins; a real score beats a plain "done" mark.
- **Failed cloud saves are shown** in a bar, never hidden.
- **Installable without a service worker**, so students aren't kept on old versions.
- **Unfinished features say "Coming soon"**, with no made-up numbers.
- **Grammar exam:** 20 questions, 15-minute guide clock, 70% to pass, always open (`GREX` in `js/grammar-screens.js`). Random practice: 10 questions from opened lessons (`grRandom`, same file).
- **The privacy policy is public** at `privacy.html`, linked from Profile and the sign-in screen, which is the site's homepage (needed for Google's consent screen).

**Worker**
- **The `Origin` check stays as it is.** Any program can fake it; the student codes and the daily AI allowance are the real protection (2026-12-12).
- **Shared Wi-Fi:** a locked address still lets in students who used the app from that network in the last 30 days.
