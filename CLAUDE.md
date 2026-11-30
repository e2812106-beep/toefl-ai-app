# CLAUDE.md

Guide for Claude (and humans) working on **Your English Studio** (`toefl-ai-app`).

## Rules for working on this project

1. **The owner is a beginner.** Explain every change in simple, plain language: what you changed, why, and how to check it works. Avoid jargon, or explain it when you must use it.
2. **Make small changes.** One fix or one feature at a time. Do not rewrite or "clean up" code that you were not asked to touch.
3. **Don't break existing features.** Before changing something, check what else uses it (search for the function or variable name in `index.html` and `grammar.js`). After changing it, test the parts of the app that use it.
4. Ask before doing anything big (moving code into new files, renaming things, changing how data is saved).

## What the app does

A mobile-friendly web app that helps Russian-speaking students prepare for the **TOEFL** exam (mostly the Reading section) and study English. Students sign in with a **5-character code** from their teacher. The app has four tabs:

| Tab | What's in it |
|---|---|
| **TOEFL** | *Exam guide* (how the TOEFL works), *Saved tests* (timed reading exams), *Random exam* (a mix of saved tasks), *Train text* (AI writes a new reading task) |
| **Grammar** | *Grammar library*: topics → mini-lessons with three steps (Learn, Practice, Test), plus midterms and a final exam. Other parts (Course, Exam, Random practice) show "Coming soon". |
| **Vocabulary** | *Dictionary* (AI word lookup), *My vocabulary* (saved words), *Academic list* (Academic Word List, sublists 1–3 done so far), *Train vocabulary* (AI exercises from saved words) |
| **Account** | Welcome screen, "AI left today" bar, test count, word count, *Word of the day*, progress page, bug-report link, sign out |

Other features:
- **Click any word** in a reading passage to get an AI translation into Russian, and save it to your vocabulary.
- **Saved tests work like the real exam**: Module 1 (20 min) decides if Module 2 (10 min) is the easy or hard version (60% or more → hard).
- After a test, students can review mistakes and ask the AI to **explain** each one.
- Progress is **saved on the device and synced to the cloud**, so it is the same on phone and computer.

## The files and how they connect

There is **no build step** and no framework. It is plain HTML, CSS and JavaScript. The browser loads the files directly.

```
index.html               The whole app: styles, icons, built-in tests, and almost all the JavaScript
grammar.js               The Grammar tab (loaded by index.html, before the main script)
exam-guide.json          Text of the TOEFL Exam guide
academic-words.json      Academic Word List entries (180 words so far: sublists 1–3)
grammar/index.json       List of grammar topics and lesson titles (used by the library and search)
grammar/present-tenses.json   Full content of one grammar topic: lessons, practice, tests, assessments
worker/worker.js         Backup copy of the Cloudflare Worker code (NOT part of the website)
worker/README.md         How the Worker is set up (bindings, database tables)
```

### index.html (about 920 lines)
Read it in this order:
- **`<style>`** (top): all colours and layout. Colours are variables on `:root` (`--teal`, `--gold`, …).
- **SVG `<symbol>`s**: the icons. Used like `<use href="#i-book"/>`.
- **`<script src="grammar.js?v=1">`**, then the main `<script>`, which is split into sections marked with `// ===== NAME =====`:
  - **SETTINGS** – `CFG`: the two Google Sheet links, exam minutes, and the hard/easy threshold.
  - **SAMPLE MATERIAL** – built-in Test 1 and Test 2 (`SAMPLE_TASKS`, `SAMPLE_Q`, `T2_TASKS`, `T2_Q`). Used only if the Google Sheet can't be loaded.
  - **EXAM** – `load()` reads the sheet; `build()`, `score()`, `show()`, `startMod()`, `endMod()`, `results()` run a test.
  - **NAVIGATION** – `go(fn)` opens a new screen, `swap(fn)` replaces the current screen, `goBack()` goes back. This makes the phone/browser Back button work. `guard` stops students leaving a test by accident.
  - **CLICKABLE WORDS + VOCABULARY** – `wrap()` makes words clickable, `lookup()` asks the AI, `callAI()` talks to the Cloudflare Worker.
  - **AI PRACTICE** – Train text and Train vocabulary.
  - **EXAM GUIDE** – shows `exam-guide.json`.
  - **ACADEMIC VOCABULARY** – shows `academic-words.json`, "Mark as learned".
  - **ACCOUNTS + SYNC** – sign in, sign out, merging device data with cloud data.
  - **Tabs and start-up** – `shell()`, `rs()`, `resume()`, `start()`. The last line, `load().then(start)`, starts the app.

Every screen is a function that replaces the contents of `<main id="app">` (for example `home()`, `examMenu()`, `vocab()`).

### grammar.js
Adds its own CSS and two icons, then defines the Grammar screens: `grMenu`, `grLib`, `grTopic`, `grLesson`, `grAssess`, `grRunPage`. It **uses helpers from index.html** (`app`, `go`, `swap`, `goBack`, `esc`, `mcard`, `rs`, `GEN`, `guard`, `GP`, `saveGP`, `comingSoon`, `shell`). If you rename one of those in index.html, the Grammar tab breaks.

Grammar exercise types: `choice` (A–D), `typed` (type the answer), `order` (put words in order), `write` (free writing, shows a model answer).

To add a grammar topic: add a JSON file in `grammar/` and add the topic (with its lesson ids and titles) to `grammar/index.json`.

### Short variable names you will see
`V` saved words · `P` finished tests · `AL` learned academic words · `GP` grammar progress · `ACC` signed-in account · `SY` sync info · `S` the running exam · `D` / `ALL` test data · `R` / `idx` screen history · `GEN` a counter that stops old screens from drawing after the student has moved on.

### Data saved in the browser (localStorage)
`toefl_session` (sign-in code), `toefl_vocab`, `toefl_progress`, `toefl_academic`, `toefl_grammar`, `toefl_sync`. `sessionStorage` key `toefl_where` remembers the current screen after a page reload.

### Cache-busting numbers (`?v=`)
Browsers keep old copies of files. The `?v=` number forces them to download a new copy. **When you change one of these files, increase its number:**
- `grammar.js` → `grammar.js?v=1` in index.html (and `GRV` at the top of grammar.js for grammar JSON files)
- `exam-guide.json` → `exam-guide.json?v=1` in index.html
- `academic-words.json` → `academic-words.json?v=3` in index.html

## The Google Sheet (test library)

The saved TOEFL tests live in a Google Sheet that is **published to the web as CSV** (File → Share → Publish to web). The two links are in `CFG` at the top of the main script:
- **`tasksUrl`** – the *Tasks* tab. Columns: `task_id`, `test_id`, `module` (1 or 2), `level` (`all`, `easy`, `hard`), `type` (`ctw`, `daily`, `academic`), `title`, `text`.
  - In `ctw` (Complete the Words) texts, write the hidden letters in brackets: `inves[tigate]`.
  - Markers `{A}` `{B}` `{C}` `{D}` in a text are used by "insert a sentence" questions.
- **`questionsUrl`** – the *Questions* tab. Columns: `task_id`, `question`, `option_a`–`option_d`, `correct` (A–D), `type` (empty, `insert`, `paragraph`, or `sentence`; for `sentence`, `correct` is the exact sentence).

How it works: when the app opens, `load()` downloads both CSVs, checks every row, and uses them **instead of** the built-in tests. If anything goes wrong, the app uses the built-in tests and shows the error message on the Saved tests screen. The sheet is public: anyone with the link can read it, including the answers.

## The Cloudflare Worker (AI + accounts + cloud saving)

The app's "backend" is a Cloudflare Worker at `https://toefl-ai.e2812106.workers.dev/` (`AI_URL` in index.html). It runs AI with Cloudflare Workers AI and stores accounts and progress in a Cloudflare D1 database.

A **backup copy** of its code is in `worker/worker.js` (details in `worker/README.md`). The live code runs in the Cloudflare dashboard. **Editing `worker/worker.js` does not change the live Worker**: the change must also be pasted into Cloudflare and deployed. When the Worker is changed in Cloudflare, update the copy here too.

Every request is a `POST` with JSON `{ task: "...", code: "<student code>", ... }`, sent by `callAI()`. The app uses these tasks:

| `task` | Used for |
|---|---|
| `login` | Check a 5-character code → returns `label` (name) and `admin` |
| `load` / `save` | Get / store the student's progress (`data`, `ver`) |
| `lookup` | Translate a clicked word in its sentence |
| `define` | Dictionary search |
| `vocab` | Vocabulary exercises (`type`: `fill`, `translate`, `match`) |
| `ctw`, `daily_short`, `daily_long`, `academic` | Generate a new reading task (Train text) |
| `explain` | Explain a mistake after a test |

Answers may include `quota: {used, limit}` for the "AI left today" bar. Special replies: **401** = code no longer valid (student is signed out), **429** with `error: "daily limit"` = today's AI allowance is used up, **429** at login = too many wrong attempts. Student codes are stored in the D1 database, never in this repo. Never commit secret keys or student codes.

If you change what the app sends or expects from the Worker, the Worker must be changed too (in Cloudflare), or the feature will break.

## How it is deployed

It is a **static website**: the files in this repo are served as they are, with no build. It is hosted with **GitHub Pages** at `https://e2812106-beep.github.io/...` (this address is also in the Worker's `ALLOWED` setting), most likely from the `main` branch. Pushing to `main` updates the live site after a minute or two. Because file paths are relative (`grammar/…`, `exam-guide.json`), all files must stay in the same folder layout.

The Cloudflare Worker is deployed separately, in the Cloudflare dashboard. It only accepts requests from the GitHub Pages address, so if the site ever moves to a new address, `ALLOWED` in the Worker must be changed too. The Google Sheet is edited directly in Google Sheets; changes appear after Google refreshes the published CSV (a few minutes).

## How to test a change

There are no automatic tests. To check a change:
1. Run a local server in the project folder, for example `python3 -m http.server 8000`, and open `http://localhost:8000`. (Opening `index.html` directly as a file won't load the JSON files.)
2. The local copy can show the screens, but **sign-in and AI will not work on localhost**: the Worker only accepts requests from the GitHub Pages address. To test those, push to a branch and test on the live site after merging, or test very carefully.
3. Click through the parts you changed **and** the main features: a saved test (both modules, results), clicking a word, Dictionary, Academic list, Grammar lesson + test, Exam guide, sign out / sign in.
4. Check on a phone-sized screen (most students use phones).
