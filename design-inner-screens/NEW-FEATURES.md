# New features for the inner screens: how to build them

> **Status (2026-12-22):** Steps 0–8 are live, Step 9 was dropped (academic word practice was built another way on 2026-12-12), Step 10 waits for Eldar's word lists. Kept as a record; test numbers in the steps are about the old tests, and a saved word counts as learned at 16 days, not 21.

Read `DESIGN.md` first. Do these **one step at a time**, in this order. Each step is one small pull request. Follow the rules in CLAUDE.md (small changes, don't break features, explain in simple words, update ROADMAP.md). Check each step on a phone-size window (390 px) in light and dark mode before moving on.

Step 0 builds the shared pieces. Steps 1–7 restyle one screen each and add only the data that screen needs. Steps 8–10 are bigger features; ask Eldar before starting each of them.

---

## Step 0. Shared list pieces (CSS and helpers, no new data)

- In `css/styles.css`, add classes for the list rules in DESIGN.md: the list card, row, badge (done / paused / new variants), status chips (green and amber), filter chips, back-arrow button, "Continue" row, search field, the tile grid (Listening) and section headings. Use the existing colour variables and add dark-mode values for the new ones.
- In `js/helpers.js`, add small functions that return HTML strings, so every screen builds rows the same way, for example:
  - `listRow({n, title, sub, status, band, href or onclick})` where status is `"done" | "paused" | "draft" | "due" | "new"`
  - `chips(list, selected, onPick)` for filter chips with counts
  - `backHead(eyebrow, title, sub, onBack)` for the back arrow + eyebrow + title block
- Remove the bottom "Back" buttons only in the screens you restyle. Keep the browser back button working (js/navigation.js).
- **Check:** nothing looks different yet except where you use the new pieces.

## Step 1. Reading tests list (`savedTests()` in js/exam.js)

Data you need, all already saved:
- **Status and band per test:** finished runs are in `P` (`toefl_progress`): `{d, name: "Test 5", s: [{r, t}, {r, t}], level}`. Use the latest run with that `name`, and `testBand(x)` from js/home.js for the band. No run = "new".
- **Stats strip:** tests done = how many different names in `P`; average and best = from those bands.
- **Topics line:** from `tests/reading.json`, tasks with `type: "academic"` and the same `test_id`. Join their `title`s with " · ". Shorten long titles by dropping a leading "The ".
- **Filter chips:** All / To do / Done. Keep the chosen filter in a variable only (no saving needed).
- **"Paused" status and the Continue card:** leave these out until Step 8. Until then, a started-but-unfinished test shows as "new".
- **Check:** finish a test, go back, and its row shows the green chip with the same band as on the results page.

## Step 2. Listening tests grid (`listenTests()` in js/listening.js)

- Status and band: runs are in `P` with `name: "Listening · Test 5"`. Same logic as Step 1.
- Groups: Standard = tests whose Module 2 is the easy one (Tests 1–3), Advanced = the hard ones (Tests 5–16). Work this out from `tests/listening.json` (the `level` of each test's Module 2 tasks), not from a fixed list, so new tests fall into the right group by themselves.
- The headphones tip becomes a one-line banner. The legend goes under the grid.
- **Check:** Test 4 is still missing, and tiles 5–16 open the right tests.

## Step 3. Writing screen with tabs (js/writing.js)

- Merge `writingMenu()` with `bsMenu()`, `emMenu()` and `dsMenu()` into ONE screen with three tabs: Sentences / E-mail / Discussion. Remember the last open tab in a variable, so going back to Writing reopens it.
- Done marks and scores already exist (`wDone()`, `toefl_writing`). Drafts already exist (`toefl_email`, `toefl_discussion`). A task with a draft and no Done mark = "Draft".
- Tab counts = done / total for each part.
- **New data (ask Eldar to check the wording):** add two short fields to each test in `tests/write-email.json`:
  - `"summary"`: 3–5 words, e.g. "Midterm upload problem"
  - `"category"`: one of University, Housing, Shopping, Travel, Work
  Claude can write a first version from each test's `situation` for Eldar to approve. The row shows: title = "To …" (taken from the `task` sentence, as the current list does), subtitle = `summary · category`.
- Discussion rows: title = `topic`, subtitle = the start of the professor's question.
- Move the long intro paragraphs to a "How this task works" page per tab (same text, just moved). The templates pages stay as they are, linked from the small card.
- **Check:** writing an e-mail draft, leaving and coming back shows "Draft" on that row.

## Step 4. Academic word list (`acadLists()` in js/academic.js)

- Learned words already exist (`AL`, `isL(id)`, `toefl_academic`).
- Progress card: learned over 570 in total, and a 10-segment bar (each segment = one sublist's own learned %). The long AWL paragraph moves behind the "What is the Academic Word List?" link.
- Continue card: the lowest sublist that is open and not finished.
- Sublists 4–10 stay "Coming soon" (faded, not tappable) until their words are in `academic-words.json`. Then they open automatically.
- **Check:** marking a word as learned in Sublist 1 updates the count and both progress bars.

## Step 5. Sublist words (`acadList(n)` in js/academic.js)

- Compact rows: word + part of speech, translation underneath. Drop the word-family line from the list (it's on the word page).
- **Tap-to-learn circle:** toggles learned for that word right in the list (the same data as "Mark as learned" on the word page). Use a real `<button>` with `aria-pressed` and `aria-label="Mark achieve as learned"`.
- Search filters the rows as you type (word or translation). The filter chips are All / To learn / Learned.
- **Practise button:** for now, open the existing review/exercise flow with this sublist's not-yet-learned words. If there is no fitting flow yet, hide the button and add it to ROADMAP.md.
- **Check:** with "To learn" selected, ticking a word makes it leave the list, and the counts update.

## Step 6. My words (`myVocab()` in js/words.js)

- **New data: the date a word was saved.** Every place that does `V.push({...})` (js/words.js and js/home.js, and anywhere else you find) also stores `t: Date.now()`. Old words without `t` go into the "Earlier" group. Make sure cloud sync keeps the new field (js/account.js) and old data still loads.
- Groups: Today, This week, Earlier (by `t`).
- **Due:** use the existing spaced review (`srDue()`, `srOf()` in js/vocabulary.js). The "Review N due words" row opens the existing `wReview` flow.
- **Learned (saved words):** a saved word counts as learned when its review interval in `toefl_srs` is 21 days or more. Put the 21 in one named constant so Eldar can change it.
- Source line: use the existing `src` field. Words without `src` show nothing there.
- Sort menu: Newest (by `t`), A–Z, Due first.
- Play button: the existing `sayWord(word)` in js/home.js.
- **Remove** moves from the list to the word page (Step 7). Keep the same remove logic, including cloud sync.
- **Check:** save a new word from a reading passage. It appears under "Today" with its source, and removing it from its word page works and syncs.

## Step 7. Word page (`acadWord()` in js/academic.js, plus a new one for saved words)

- Academic words: reuse `acadWord()` with the new look. "Sublist 2 · 1 of 60" in the corner. The target word is bold inside the example sentences. Word family rows come from `forms`. The buttons are fixed above the tab bar: Save (adds it to My words) and Mark as learned / Learned ✓.
- **New: a page for saved words** that aren't in the Academic list: word, part of speech, play button, translation, example (+ Russian example if there is one), source, and a "Remove from my words" text button at the bottom with a confirm.
- **Check:** opening a word from My words and from a sublist both work, and back returns to the right list.

---

## Bigger features (ask Eldar before each one)

### Step 8. Pause and continue a test
Needed for the "Paused" chip, the amber Listening tile and the Continue card on Reading.
- When the student leaves a test in the middle (the existing "Leave this test?" confirm), offer **Save and leave**, and save the run to a new box, `toefl_run`: test name, section, module, answers so far, time left, and the Module 2 level if it's already decided. Only one paused run per section.
- Add `toefl_run` to cloud sync like the other boxes (js/account.js), and to the sign-out clean-up list.
- Opening a paused test asks "Continue where you stopped?" with Continue / Start again.
- Listening: a clip that already played must not play again after continuing (exam rule).
- The Today screen's "Continue where you left off" (`toefl_last`) can point to a paused test too.

### Step 9. Practise a sublist (dropped)
Dropped on 2026-12-08. Academic word practice was built differently on 2026-12-12: the Practise button on a sublist page opens the 5 *More practice* exercises with that sublist's words.

### Step 10. Sublists 4–10 (waiting for Eldar's word lists)
Content work: add the words to `academic-words.json` in the same format (`id, sublist, word, pos, ru, def, examples, forms`). The screens need no code change. Claude can draft entries for Eldar to check.

---

## After each step
- Update ROADMAP.md (what's live, what's next) as CLAUDE.md asks.
- Test in light and dark mode, on a narrow phone width, and with a student account that has no progress yet (empty states: "No saved words yet", "No tests done yet", with one line of help and a button to start).
