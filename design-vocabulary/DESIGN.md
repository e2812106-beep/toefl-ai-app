# Vocabulary practice: design (first release)

Date: 2026-12-08. Build instructions: `PLAN.md`.

> **Status (2026-12-22):** live since 2026-12-08, and everything in "Later releases" is live too. What changed since this was written: levels 4 and 5 now ask for the student's own sentence, checked by the AI (*Use it*), so the level bar has 5 steps, not 4, and practice does use AI there. The Worker's `vocab` task is removed. The current rules are in `CLAUDE.md`, "Vocabulary practice".

## Why
Students should end up using their saved words freely and recognising them in speech and reading. This should help general English, not only TOEFL. Eldar likes the Dictionary and the Academic list. He wants the AI vocabulary training redone. Students' words will mostly be ones they save themselves.

## Goals
- One clear daily action: **Today's practice**.
- Adaptive flashcards, checked by the app, that get harder as each word gets stronger.
- Students can add their own words and correct saved ones.

**Not in this release:** the exercise library, AI sentence checking, level 5 (use it in a sentence), topic packs, a teacher screen.

**This would be a failure if:** students lose saved words or review progress, practice feels like punishment, or a correct typed answer is marked wrong for a trivial reason.

## Constraints
- No Cloudflare (Worker) change and no AI calls in practice.
- Keep the current look (`design-redesign/DESIGN.md`, `design-inner-screens/DESIGN.md`), light and dark, narrow phone first.
- Existing saved words and review levels carry over as they are.
- Follow `CLAUDE.md` (version numbers on changed files, update `ROADMAP.md` and `CLAUDE.md`).

## Approaches considered
| Approach | Trade-off |
|---|---|
| **A. One adaptive practice, plus an exercise library later** (chosen) | Mostly free and instant. Biggest change to the review system. |
| B. AI "use your words" coach | Best for writing and speaking, hard for weaker students, uses AI every time. |
| C. AI texts built from saved words | Closest to the exam, slow, uneven quality. |

A was chosen because it takes a word from recognising to producing. A small version of B becomes level 5 later.

## Words tab
```
Words
[ Look up any English word            ]
[ Saved 24 ] [ Learned 5 ] [ Due 12 ]
┌ Today's practice ───────────────────┐
│ 12 words to practise        [Start] │
└─────────────────────────────────────┘
+ Add my own words
Academic word list   (as now)
Recently saved       (as now)
```
**Today's practice** replaces both *Start review* and *Train vocabulary with AI*. Remove the Train vocabulary screens and every link to them (Words tab, streak page, navigation). The Worker's `vocab` task stays, unused. The "Review N due words" row on My words opens the new practice.

## Levels
Each word has its own level, using the existing review levels 0–5 (`toefl_srs`).

| Stored level | Student gets | Answer |
|---|---|---|
| 0 | English word | chooses the Russian from 4 |
| 1 | Russian | chooses the English word from 4 |
| 2 | audio only | chooses the meaning from 4 |
| 3, 4, 5 | example sentence with a gap, Russian shown as a hint | types the word |

**The app checks every answer.** There is no self-marking. It shows right or wrong, saves the result and sets the word's next level by itself.

- After answering, show the correct answer and the example, then **Next word**.
- **I don't know** is offered on choice questions and counts as wrong, so students don't have to guess.
- Wrong options come from the student's other saved words, topped up from the Academic list. Prefer the same part of speech. Never show two options that could both be right (same or overlapping translation).
- Right: up one level. The waiting days stay 1, 2, 4, 8, 16.
- Wrong: **down one level** (not back to zero), due tomorrow.
- Level 5 is **Learned**, so a new word can only get there by being typed correctly.
- A missed word returns once at the end of the session. That second try changes nothing.
- Up to 20 words per session. Finishing counts for the streak, as a review does now.
- Nothing due: **Practise early**. Mistakes drop a level, right answers don't raise it.

## Typing rules
- Ignore capitals, extra spaces and the type of apostrophe.
- If the sentence needs another form (*analyzed*) and the student types the saved word (*analyze*), say which form is needed and let them try again, with no penalty.
- A small spelling mistake counts as wrong, and the correct spelling is shown.
- No example, or the word can't be found in it: show the Russian and ask for the English word.
- If the device can't play speech, level 2 shows the word instead. Level 2 also has a "can't listen now" link that does the same.

## Add and edit words
**Add:** one word per line as `word - перевод`. A dash, an en dash or a tab separates them. Show a preview before saving. Skip words already saved and say so. Lines without a translation are listed so the student can fix them or use the Dictionary. Source shows "Added by me". Same limits as now: English word or short phrase up to 40 characters, translation up to 60.

**Edit** (on the saved-word page): translation and example sentence. The English word itself can't be edited; remove it and add it again.

**Sync:** an edit stores an edit time `u` on the word. When two devices merge, the copy with the newer `u` (or `t` if never edited) wins. `t` stays the time saved, so sorting and grouping don't change. A removal still beats an earlier save, as now.

**Space:** the cloud save has a size limit, so adding is capped at 50 words at a time. The existing "progress is too big" warning still applies.

## Screens
Mockups are in `screens/` (open in a browser, 390 px wide) with images in `screenshots/`. All words and numbers are sample data. Where a mockup and this text differ, this text wins.

| File | Screen |
|---|---|
| 01-words | Words tab |
| 02-practice-card-states | Practice card: no words yet, nothing due |
| 03-add-words | Add my own words |
| 04-edit-word | Edit a saved word |
| 05, 06 | Level 1: choose the meaning, then right answer |
| 07, 08 | Level 2: choose the English word, then wrong answer |
| 09-listen | Level 3: listen and choose |
| 10–13 | Level 4: type, other form needed, right, wrong |
| 14-done | End of session |

- Each card shows a four-step level bar (Recognise, Recall, Listen, Type).
- The bottom tabs are hidden during practice.
- The end screen lists the words to come back to.
- Mockups are light mode only. Dark mode uses the existing colour variables.

## Left to the builder
Exact screen layout inside the current style, wording of small messages, how the word is found inside its example, and code structure.

## Check before merging
- Choice questions never have two correct options.
- A student with no words, with 1 word, and with more than 20 due.
- Old progress loads with the same levels and Learned count.
- An edit on one device survives a sync with another.
- Light and dark mode on a narrow phone. Audio on a real iPhone and Android phone.

## Later releases
All live:
1. Exercise library (match pairs, fill the gap, hear and choose, dictation, build a sentence), for saved words (2026-12-08). The same exercises work on Academic sublists since 2026-12-12.
2. AI sentence checking and level 5 (2026-12-12).
3. Topic packs (2026-12-12).
