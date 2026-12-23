# Tests: Reading, Listening, Writing and Speaking

Read this before changing anything in `tests/`, or `js/exam.js`, `js/listening.js`, `js/writing.js` or `js/speaking.js`.

After any change to a file in `tests/`: raise its `?v=` number in `js/settings.js` (and the number of `js/settings.js` in `index.html`), then run `node tools/check-content.js`.

New tests must be original. Follow the recipes in the private repo `toefl-content-archive` (`recipes/`).

## Test edition
**Test edition (`TED` in `js/settings.js`, 2 since 2026-12-16):** the old tests were replaced by new ones with the same names and numbers, so everything tied to a test carries the edition: writing and Speaking marks and E-mail / Discussion drafts are saved under `"<TED>:<test index>"` (e.g. `"2:0"`, `wK`, read back with `wOwn` in `js/writing.js`), finished Reading / Listening results in `P` get `e: TED` (`pNow`), and paused runs in `toefl_run` get `e: TED` (`runGet` ignores others). Old marks stay saved but never show as done; old scores still count in the TOEFL estimate (`writingResults` reads all editions). If the tests are ever replaced again, raise `TED`.

## Reading (tests/reading.json)
The saved TOEFL Reading tests live in **`tests/reading.json`** in this repo. The file path is `CFG.file` in `js/settings.js`. **After editing the file, increase its `?v=` number there.** The file looks like `{"tasks": [...], "questions": [...]}`, one item per line, and each item uses these fields (empty fields can be left out):
- **`tasks`** – fields: `task_id`, `test_id`, `module` (1 or 2), `level` (`all`, `easy`, `hard`), `type` (`ctw`, `daily`, `academic`), `title`, `text`.
  - In `ctw` (Complete the Words) texts, write the hidden letters in brackets: `inves[tigate]`.
  - Markers `{A}` `{B}` `{C}` `{D}` in a text are used by "insert a sentence" questions.
  - Every test needs tasks for **Module 1** (level `all`) and for **Module 2 easy** and **Module 2 hard** (a Module 2 task with level `all` counts for both). If a part is empty, the test's start screen says "This test isn't ready yet" and names the empty part, instead of starting.
- **`questions`** – fields: `task_id`, `question`, `option_a`–`option_d`, `correct` (A–D), `type` (empty, `insert`, `paragraph`, or `sentence`; for `sentence`, `correct` is the exact sentence).

How it works: when the app opens, `load()` downloads the file, checks every item and uses it. Tasks and questions keep the order they have in the file. If anything goes wrong (for example a missing comma makes the JSON invalid), there are no Reading tests: the Reading Section screen (and Random exam) shows the error message with a *Try again* button, which reloads the page. The app waits at most 8 seconds for the file (`SHEET_WAIT_SECONDS` in `js/sheet.js`). `load()` also checks that every `insert` passage has `{A}` `{B}` `{C}` `{D}` once each, and that every `sentence` answer is exactly one sentence of its passage (as `sentencesOf()` splits it). If the file didn't load, a paused Reading test is kept (Continue shows the error instead of deleting it). The file is public like the rest of the site, so anyone can read the answers.

## Listening (tests/listening.json, js/listening.js)
Listening tests use the same exam engine as Reading (two modules, routing, results, AI explanations). They are in **`tests/listening.json`** (same shape as `tests/reading.json`), whose path is `LISTEN.file` in `js/settings.js` (with `seconds`, the countdown per question: like the real exam there is no module clock; each question gets 20 seconds, or 30 after an academic talk, starting after its recording; when it runs out the next question opens, `lTimeUp`). A recording that stops loading for about 10 seconds shows *Try again* / *Skip to the questions*.
- **`tasks`** – fields: `task_id`, `test_id`, `module` (1 or 2), `level` (`all`, `easy`, `hard`), `type` (`response`, `conversation`, `announcement`, `talk`), `title` (optional), `audio`, `transcript` (optional, but needed for the AI explanation).
  - `audio` is a file name inside the `audio/` folder of this repo, like `v2/listening/test1/<clip name>.mp3`, or a full web address.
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

## Speaking (tests/speaking.json, js/speaking.js)
The saved Speaking tests are in **`tests/speaking.json`** (path in `SPK.file` in `js/settings.js`). Since 2026-12-16 they are new original tests written by Claude and voiced with Kokoro (the 11 tests made from Eldar's recordings and PDFs are archived in the private repo `toefl-content-archive`). Each test: `{"name", "repeat": {"situation", "sentences": [7], "audio": [7 file names]}, "interview": {"situation", "questions": [{"q" (the question text), "sample", "audio", "read" (optional: true = no recording, show the text)}]}}`. The recordings are in `audio/v2/speaking/testN/` (`r1`–`r7`, `q1`–`q4`); the first clip of each part also has the spoken directions, and the clips have no answer silence (the app times the answers). When a question has no text, *Get AI feedback* sends the Worker (`speakcheck`) the situation and the sample answer instead. `node tools/check-content.js` checks the file and that every recording exists.

**The Speaking band** (`spkBand` / `speakingResults` in `js/home.js`): (7 × Listen and Repeat average + 4 × Interview average) / 11, plus 1, rounded to 0.5. A test has a band only when both parts have a number (`spi` is `true` when the AI couldn't check any answer). In the saved tests a skipped sentence or question counts as 0; an answer the AI couldn't check is left out.

## Full Exam (tests/full-exam.json, js/full-exam.js)
Mock exam → Full Exam runs Reading, Listening, Writing (three tasks) and Speaking (two tasks) one after another, about 90 minutes.

**Which exercises a student gets.** Each of the 7 parts is chosen just before it starts (`fxPick`): 1. an exam-only test this student hasn't used for that part; 2. saved exercises they haven't seen (`js/seen.js`): Reading and Listening are mixed from single tasks of the section tests, and the 8-week plan's talks and conversations; 3. a new AI task, only for E-mail, Discussion and Interview (if the AI fails, a saved one is used); 4. the ones done longest ago, with a note to the student. A mixed section always has the shape of a normal test (`FXM`).

**Exam rules.** No answers, feedback or replays before the end. Writing clocks are real: at 0:00 the work is handed in. A skipped question counts as 0. Leaving always saves the exam (`fxOn`, `fxSnap`, `fxKeep`).

**Marking.** After the last part the AI marks the e-mail, the discussion and the 4 interview answers. If the AI is unavailable or the daily allowance runs out, the answers stay saved and *Mark the rest now* appears. Writing band = the average of the three tasks' bands; overall = the average of the four sections, rounded to 0.5.

**Adding an exam-only test.** Add an item to `tests` in `tests/full-exam.json` with `reading` and `listening` (same fields as `tests/reading.json` and `tests/listening.json`; task ids must be new, like `fx4r-…`), `sentences` (10), `email`, `discussion` and `speaking`. Put recordings in `audio/v2/full/examN/`. Raise `?v=` of `FXF` in `js/settings.js` and run `node tools/check-content.js`. Add new tests at the end: used ones are remembered by their position. Never use these exercises anywhere else in the app.
