# Inner screens redesign: tests and word lists

> **Status (2026-12-22):** built (Steps 0–8). This is the original handoff. What changed later: there are 10 new tests in each section, every Listening test has both Module 2 versions (so the grid shows one *Adaptive* group instead of Standard / Advanced), and the Practise button on a sublist opens the 5 exercises. `docs/files.md` describes the app as it is now.

Design handoff, 2026-12-05. It follows `design-redesign/` (same colours, fonts, cards and bottom tab bar). Those tokens still apply. Only the new parts are described here.

## What's in this folder

- `screens/*.html`: static mockups (390 px wide phone). Open them in a browser. They are a visual reference, not code to paste.
- `screenshots/*.png`: the same screens as images.
- `NEW-FEATURES.md`: step-by-step instructions for the new features these screens need.
- Numbers, bands, statuses and saved words are sample data. Reading topics, e-mail recipients and the Sublist 2 words come from the real files.

| File | Screen | Replaces today's |
|---|---|---|
| 01-reading-tests | Reading tests list | `savedTests()` in js/exam.js |
| 02-listening-tests | Listening tests grid | `listenTests()` in js/listening.js |
| 03-writing-email | Writing, with tabs (E-mail tab open) | `writingMenu()` + `bsMenu()` / `emMenu()` / `dsMenu()` in js/writing.js |
| 04-academic-word-list | Academic word list (sublists) | `acadLists()` in js/academic.js |
| 05-sublist-words | One sublist's words | `acadList(n)` in js/academic.js |
| 06-my-words | Saved words | `myVocab()` in js/words.js |
| 07-word-detail | Word page | `acadWord()` in js/academic.js (and a new page for saved words) |

## The list rules (apply everywhere, including lists not drawn here)

1. **One white card per list.** Rows sit inside it, split by 1px `#EEF1ED` dividers. No separate card for each row.
2. **Row anatomy:** 36px rounded badge (number) · title (15–16px, bold) + ONE useful line under it (13–14px, muted, one line with "…" if too long) · status on the right. Row padding about 12–13px × 16px. The whole row is the tap target (at least 44px).
3. **Status on the right:**
   - Done → green chip (`#E7EFEA` bg, `#0E3B2C` text) with the band, or "Done" where there is no band. The badge turns solid green (`#1F5C46`, white number).
   - Paused / Draft / Due → amber chip (`#FBF5EA` bg, `#7A4F10` text). Amber badge.
   - Not started → just a grey chevron. Grey badge (`#F0F2EF`).
4. **Filter chips** above any list longer than about 8 items: pill buttons, 36px tall. The selected one is solid `#0E3B2C` with white text, the others white with a `#D5DDD8` border. Each shows its count ("To do 6").
5. **"Continue" card** above a list when something is half-finished: a compact dark-green row (icon, small line "Continue · Module 2 · 6 min left", bold title, chevron).
6. **Back arrow, top left:** a 44px round white button with a left chevron, above the eyebrow and the title. Remove all the "Back" buttons at the bottom of pages. The browser back button keeps working as now.
7. **Long explanations become one link row** ("How this task works", "What is the Academic Word List?") that opens the text on its own page or in a sheet. Don't put paragraphs above lists.
8. **Search fields:** 44px, white, 12px radius, magnifier icon, placeholder with the count ("Search 128 saved words").

## Screens

**01 Reading tests:** back arrow → eyebrow "TOEFL · Mock exam", title, one-line description → 3-column stat strip (tests done, average band, best) → Continue card (only if a test is paused) → filter chips All / To do / Done → list. Row subtitle = the test's academic passage titles joined with " · " (from `tests/reading.json`, tasks with `type: "academic"`).

**02 Listening tests:** back arrow, title, one-line summary → headphones tip as a small green-50 banner (one line) → two groups, each with a heading and a right-aligned note: "Standard · 34 questions · easier Module 2" (Tests 1–3) and "Advanced · 40 questions · harder Module 2" (Tests 5–16) → 3-column grid of tiles (96px tall): small "Test", big number, status bottom right (band / "M2" when paused in Module 2 / "New"). Done tiles are solid green, paused tiles amber, new tiles white. Legend under the grid.

**03 Writing:** one screen with a 3-tab switch at the top: Sentences · E-mail · Discussion, each showing "done / total". Under it, a small link card with "How this task works" (with time and points on the right) and the matching templates page. Then filter chips and the list for the selected tab:
- E-mail rows: title = who you write to ("To Professor Kim"), subtitle = short situation + category ("Midterm upload problem · University").
- Discussion rows: title = the topic ("Medicine"), subtitle = the first words of the professor's question.
- Sentences rows: title = "Set 1", subtitle = "10 sentences".
Status: Done / Draft / chevron.

**04 Academic word list:** progress card ("74 of 570 learned", %, a bar of 10 segments, one per sublist, each filled by its own progress) + "What is the Academic Word List?" link → Continue card for the sublist in progress → list of sublists 1–10: badge, "Sublist N", "learned / total" on the right, thin progress bar under the title. Sublists that aren't ready show "Coming soon" and are faded (55% opacity, not tappable).

**05 Sublist words:** back arrow, title, progress bar + "14 of 60 learned" → search + Practise button side by side → chips All / To learn / Learned → word list. Row = word (bold) + part of speech (small, muted) on one line, Russian translation under it. Right: a 44px tap area with a 26px circle that marks the word as learned (it fills green with a white tick when learned). Tapping the rest of the row opens the word page.

**06 My words:** title + sort button ("Newest ▾": Newest / A–Z / Due first) → dark "Review 9 due words" row with a white Start button → search → chips All / Due / Learned → words grouped under small uppercase headings (Today, This week, Earlier). Row = word + part of speech, translation, then the source in green ("Reading · Test 5", "Word of the day"). Right side: "Due" amber chip or "✓ Learned", then a 44px play-sound button. Remove is no longer in the list: it moves to the word page.

**07 Word detail:** back arrow + "Sublist 2 · 1 of 60" on the right → big white card: word (36px), part of speech, round dark play button, translation in green, English definition → Examples (the word in bold inside each sentence) → Word family (form, part of speech, translation in one row each) → fixed buttons above the tab bar: Save (outline) and Mark as learned (dark). For a saved word that isn't in the Academic list: show translation, example and source, with "Remove from my words" as a text button at the bottom.
