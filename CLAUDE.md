# CLAUDE.md

Guide for Claude (and humans) working on **Your English Studio** (`toefl-ai-app`).

> **Start here: read [`ROADMAP.md`](ROADMAP.md) first.** It says what is live, what is waiting on Eldar, the next ideas, known bugs and limitations, and the decisions already made. **At the end of your work, update `ROADMAP.md`** in the same pull request (current state, new ideas, bugs, decisions and the "Last updated" line).

## Rules for working on this project

1. **The owner is a beginner.** Explain every change in simple, plain language: what you changed, why, and how to check it works. Avoid jargon, or explain it when you must use it.
2. **Make small changes.** One fix or one feature at a time. Do not rewrite or "clean up" code that you were not asked to touch.
3. **Don't break existing features.** Before changing something, check what else uses it (search for the function or variable name in every file in `js/`). After changing it, test the parts of the app that use it.
4. Ask before doing anything big (moving code into new files, renaming things, changing how data is saved).
5. **Merging and deploying need no permission** (Eldar, 2026-12-12): when the work is done and checked, merge the pull request into `main` and deploy the Worker if it changed.
6. **If the app starts storing or sending new kinds of data, update `privacy.html`** in the same pull request.

## What the app is

A mobile-friendly web app that helps Russian-speaking students prepare for the **TOEFL** exam (Reading, Listening, Writing and Speaking) and study English. Students sign in with a **5-character code** from their teacher. Most of them use phones. It has five tabs: **Today**, **TOEFL**, **Grammar**, **Words** and **Profile**.

It is plain HTML, CSS and JavaScript with **no build step** and no framework. `index.html` loads `css/styles.css` and the files in `js/`; tests, lessons and word lists are JSON files; recordings are in `audio/v2/`. A Cloudflare Worker does AI, sign-in and cloud saving. Every screen is a function that replaces the contents of `<main id="app">`.

## Before changing X, read Y

These files are not loaded by themselves. Open the one that fits the task **before** you start.

| Before changing… | Read |
|---|---|
| **Anything in Grammar** (content or code) | `docs/grammar.md`: **always, before any grammar work**. It has Eldar's content rules |
| A screen, or to find a file or function | `docs/files.md` |
| Reading, Listening, Writing or Speaking tests (`tests/`, `js/exam.js`, `js/listening.js`, `js/writing.js`, `js/speaking.js`) | `docs/tests.md` |
| Today's practice or the word exercises | `docs/vocabulary.md` |
| Anything the app saves, or cloud sync (`js/account.js`) | `docs/data-and-sync.md` |
| The admin screen | `docs/admin.md` |
| The tutorial, the study plan or the daily streak | `docs/tutorial.md` |
| AI requests or the Worker | `worker/README.md` |
| How a screen looks | `design-redesign/DESIGN.md`, `design-inner-screens/DESIGN.md` |
| Why something was built the way it is | `docs/history.md` (finished work and old decisions) |

When you change how something works, update its file in the same pull request. Put new detail there, not here: this file loads in every session, so keep it under 1,500 words.

## Traps that break the app

**The files in `js/` share everything.** They are ordinary scripts, not modules, so a function or variable made in one file can be used in all the others. This means:
- **Load order matters.** Code that runs straight away (not inside a function) can only use things from files loaded *before* it. `js/main.js` **must stay last** in `index.html`.
- **Names must be unique across all files.** Two files must not both declare the same name with `const`, `let` or `function`.
- **Renaming is risky.** Before renaming something, search all files for the name.
- **Adding a new JS file:** add a `<script src="js/NAME.js?v=1"></script>` line to `index.html`, before `js/main.js`.

**Cache numbers (`?v=`).** Browsers keep old copies of files. The `?v=` number forces them to download a new copy. **When you change a file, increase its number:**
- A CSS or JS file → its `?v=` number in `index.html` (for example `js/exam.js?v=1` → `js/exam.js?v=2`)
- A grammar JSON file → `GRV` at the top of `js/grammar.js`
- A file in `tests/` → its `?v=` number in `js/settings.js` (and then the number of `js/settings.js` in `index.html`)
- `exam-guide.json` → its `?v=` number in `js/exam-guide.js`
- `academic-words.json` → its `?v=` number in `js/academic.js`
- `plan.json` → its `?v=` number in `js/plan.js`
- `topic-packs.json` → its `?v=` number in `js/vocabulary.js`

When the number is inside a JS file, that JS file changed too, so raise its own number in `index.html` as well.

**Synced data needs `xNote`.** Some saved items ("boxes", the `XB` list in `js/account.js`) are synced piece by piece. After saving one on the device, call `xNote("<box>")`. Without it, the change never reaches the student's other devices. To sync a new item, follow the steps in `docs/data-and-sync.md`.

**Editing `worker/worker.js` does not change the live Worker.** That file is a backup copy. The change must also be deployed in Cloudflare, and the copy here must stay the same as the live code. If you change what the app sends or expects, the Worker must change too, or the feature will break.

**Never commit secret keys or student codes.** This repository is public.

## How to test

There are few automatic checks. **After changing any content file (tests, words, grammar, plan), run `node tools/check-content.js`**: it lists errors (things students would hit) and warnings, and exits with code 1 on errors. It also runs on GitHub for every push and pull request (`.github/workflows/check-content.yml`). Vocabulary practice rules: `node design-vocabulary/checks/practice.check.js`. AI Training voices: `node tools/check-voices.js`. Admin screen locks: `node tools/check-admin.js`. Tutorial texts and streak rules: `node tools/check-tutorial.js`. To check a change:
1. Run a local server in the project folder, for example `python3 -m http.server 8000`, and open `http://localhost:8000`. (Opening `index.html` directly as a file won't load the JSON files.)
2. The local copy can show the screens, but **sign-in and AI will not work on localhost**: the Worker only accepts requests from the GitHub Pages address. To test those, push to a branch and test on the live site after merging, or test very carefully.
3. Click through the parts you changed **and** the main features: a saved test (both modules, results), clicking a word, Dictionary, Academic list, Grammar lesson + test, Exam guide, sign out / sign in.
4. Check on a phone-sized screen (most students use phones).

## How to deploy

- **The website** is hosted with **GitHub Pages** at `https://e2812106-beep.github.io/...`, from the `main` branch. Pushing to `main` updates the live site after a minute or two. File paths are relative, so all files must stay in the same folder layout.
- **The Worker** is deployed separately: Claude can do it through the Cloudflare API, or Eldar pastes the file into the Cloudflare dashboard and presses Deploy (see `worker/README.md`). It only accepts requests from the GitHub Pages address, so if the site ever moves, `ALLOWED` in the Worker must be changed too.
