# Vocabulary Practice Implementation Plan

> **Status (2026-12-22): done** (PRs 62–67, merged 2026-12-08). Kept as a record; there is nothing left to build here, even though the boxes are not ticked.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (if you have it) to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Replace *Start review* and *Train vocabulary with AI* with one app-checked, adaptive *Today's practice*, and let students add and edit words.

**Architecture:** Plain scripts, no build step. A new `js/practice.js` holds the practice rules (pure functions) and the practice screens. It reuses the existing review levels in `toefl_srs`, so no data is migrated.

**Tech Stack:** Plain HTML, CSS, JavaScript. `speechSynthesis` for audio. Node only for the checks.

**Spec:** `design-vocabulary/DESIGN.md` (mockups in `design-vocabulary/screens/`). Read it, `CLAUDE.md` and `ROADMAP.md` first.

## Global Constraints
- No Worker (Cloudflare) change and no AI calls in practice, adding or editing.
- Existing saved words and levels carry over unchanged. No new localStorage item.
- Light and dark mode, narrow phone first. Use the colour variables in `css/styles.css`, not the mockups' hex values.
- Names must be unique across all `js/` files. `js/main.js` stays last. Raise `?v=` for every changed CSS/JS file.
- Eldar is a beginner: explain changes in plain words. A new file `js/practice.js` is approved as part of this plan.

## Review Focus
1. iPhone: speech only starts from a tap, so call `sayWord` inside the tap handler that opens a listening card.
2. A student with 1 saved word, or `academic-words.json` failing to load: practice still works (typing replaces choice).
3. Hyphenated words (`well-known - известный`) in *Add my words* are not split at their own hyphen.
4. Double tap on an option or *Check* changes the level only once.
5. A synced edit is not overwritten by the older copy on another device.

---

### Task 1: Practice rules

**Files:** Create `js/practice.js`, `design-vocabulary/checks/practice.check.js`. Modify `index.html` (script tag after `js/vocabulary.js`), `js/words.js` (`wrapHi` uses `wForms`).

**Produces** (no DOM or storage access at top level, so Node can load the file with `vm`):
- `prStep(box) -> 1|2|3|4` : box 0→1, 1→2, 2→3, 3/4/5→4
- `prNext(box, right, early) -> {box, days} | null` : right: `box=min(box+1,5)`, `days=SRI[box-1]` (new box); wrong: `box=max(box-1,0)`, `days=1`; right and early: `null`
- `wForms(word) -> Set<string>` : the -s/-ed/-ing forms now built inside `wrapHi`
- `prNorm(s) -> string` : lower case, trimmed, single spaces, `’` → `'`
- `prGap(example, word) -> {before, answer, after} | null` : first whole-word match of any form; a phrase matches only exactly
- `prCheck(typed, answer, word) -> "right"|"form"|"wrong"` : `form` = typed is `word` or one of its forms, but not `answer`
- `prOptions(correct, pool, side, rnd) -> string[] | null` : `side` is `"translation"` or `"word"`; entries are `{word, pos, translation}`; returns 4 shuffled strings (fewer if the pool is small), `null` if no wrong option exists. Same part of speech first. Reject an entry with the same word, or any shared comma-separated translation (ignore case, ё = е)
- `prParse(text, isSaved) -> [{word, translation, status}]` : `status` is `"ready"|"saved"|"fix"`. Separator: tab, or `-`, `–`, `—` **with a space on both sides**. Word must match `^[A-Za-z][A-Za-z'’ -]{0,39}$`; translation 1–60 characters, else `fix`. Blank lines ignored; a word repeated in the paste is `saved`; first 50 lines only

- [ ] **Step 1: Write the checks** with `node:assert`, loading `js/practice.js` in a `vm` context that defines `SRI=[1,2,4,8,16]`:
```js
eq(prNext(0,true,false), {box:1,days:1});
eq(prNext(4,true,false), {box:5,days:16});
eq(prNext(3,false,false), {box:2,days:1});
eq(prNext(0,false,true), {box:0,days:1});
eq(prNext(2,true,true), null);
eq(prGap("The team analyzed the data.","analyze").answer, "analyzed");
eq(prGap("He is a catalyst.","cat"), null);
eq(prCheck(" Analyzed ","analyzed","analyze"), "right");
eq(prCheck("analyze","analyzed","analyze"), "form");
eq(prCheck("alocate","allocate","allocate"), "wrong");
eq(prParse("well-known - известный",()=>false), [{word:"well-known",translation:"известный",status:"ready"}]);
eq(prParse("thorough",()=>false)[0].status, "fix");
// prOptions: contains the correct answer once; never offers "устойчивый, стойкий" against "стойкий"; null for an empty pool
```
- [ ] **Step 2:** Run `node design-vocabulary/checks/practice.check.js`. Expected: fails.
- [ ] **Step 3:** Implement the functions.
- [ ] **Step 4:** Run again. Expected: passes.
- [ ] **Step 5:** Commit.

### Task 2: Practice screens

**Files:** Modify `js/practice.js`, `js/vocabulary.js` (delete the old `wReview`; keep `srDue` and the rest), `js/main.js` (`shell`), `css/styles.css`.

**Consumes:** Task 1. **Produces:** `wReview(early)`, same name and meaning as now, so existing callers keep working.

- [ ] Session: due words, max `SRMAX`; early = 10 words soonest due (as now). The task type comes from `prStep` of the stored level.
- [ ] Screens as in mockups 05–14. Options come from the other saved words, topped up from `loadAcad()` (`ru` is the translation). If `prOptions` returns `null`, use the typing task.
- [ ] The app checks every answer and saves it **at once** with `srSet`. No *Knew it / Didn't know* buttons remain. *I don't know* (choice tasks only) counts as wrong.
- [ ] Typing: the `form` result shows "Right word, different form. This sentence needs another form. Try once more." once, with no penalty; a second non-`right` answer is wrong. No gap available: show the Russian and ask for the English word. Enter submits.
- [ ] A missed word returns once at the end; that try changes nothing. Closing keeps saved answers, with no confirm dialog.
- [ ] Level 3: big play button, "Can't listen now? Show the word"; no `speechSynthesis` → show the word. (Review Focus 1)
- [ ] Hide the tab bar while the practice root element `#prx` is on screen (in `shell()`; do not use `guard`).
- [ ] End screen: right-first-time count, missed words with "Tomorrow", `skMark("v")`. For early practice say words didn't move up.
- [ ] Verify with seeded `localStorage` words at levels 0–5 on a local server, light and dark, 360 px wide: every task type, 1 saved word, 25 due (session of 20), double taps (Review Focus 2, 4). Commit.

### Task 3: Words tab and removing the AI exercises

**Files:** Modify `js/vocabulary.js` (`vocab`), `js/ai-practice.js`, `js/streak.js`, `js/main.js` (`TM`, `CH`), `js/words.js` (`wSrc` map).

- [ ] Hero as in mockups 01–02: eyebrow "Today's practice"; "N words to practise" + *Start* (about `max(1, round(N/4))` min, N capped at `SRMAX`); "All caught up for today" + *Practise early*; "Save your first word" + *Add my own words*.
- [ ] *Add my own words* button under the hero (wired in Task 4).
- [ ] Delete `VT`, `VH`, `VD`, `vocabMenu`, `vocabRun`, and `quiz` if nothing else calls it. **Keep** `confirmScreen`, `loading`, `failed` (Train text uses them). Remove every `vocabMenu` reference.
- [ ] Update the streak wording that mentions *Start review* or *Train vocabulary*.
- [ ] Verify: `grep -rn "vocabMenu\|vocabRun\|Train vocabulary" js/` prints nothing; Train text and the streak page still open. Commit.

### Task 4: Add and edit words

**Files:** Modify `js/words.js` (new `addWords()`; Edit on `myWord`), `js/account.js` (`mergeDoc`), `js/main.js` (`TM`, `CH` for `addWords`), the checks file.

- [ ] **Step 1:** Add a check that loads `js/account.js` with stubbed globals: merging `{word:"a",translation:"old",t:5}` with `{word:"a",translation:"new",t:5,u:9}` gives `"new"` in either order; a removal at time 7 (`vd:{a:7}`) still removes it. Run: fails.
- [ ] **Step 2:** In `mergeDoc`, compare copies by `x.u||x.t||0`. The removal test keeps using `t`. Run: passes. (Review Focus 5)
- [ ] `addWords()` as in mockup 03, preview updates while typing, button "Save N words". Saved shape: `{word, pos:"", translation, example:"", example_ru:"", src:"Added by me"}`, then `saveV()` and `skMark("w")`.
- [ ] Saved-word page: an *Edit* button above *Remove*, opening mockup 04. Translation 1–60 characters; example up to 300; if the example changes, clear `example_ru`; set `u=Date.now()`, then `saveV()`.
- [ ] Verify add → practise → edit → reload. Commit.

### Task 5: Finish

- [ ] Raise `?v=` numbers. Update `CLAUDE.md` (Words tab, `js/practice.js`, level rules, the `u` field) and `ROADMAP.md` (what is live, the new decisions, later releases from `DESIGN.md`).
- [ ] Run the checks and the "Check before merging" list in `DESIGN.md`. Tell Eldar what could not be tested (real phones, cloud sync on the live site).
- [ ] Open one pull request into `main`.
