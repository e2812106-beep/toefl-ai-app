# Tutorial, study plan and daily streak

Read this before changing `js/tutorial.js`, `js/tutorial-texts.js`, `js/study.js` or `js/streak.js`. Approved by Eldar on 2026-12-24.

## The tutorial
- **Who sees it:** a student with no saved progress at all (`tuNew`), after the first successful cloud load (`tuMaybe`, called after signing in and when the app opens). Everyone can open it from Profile (`tuStart`).
- **Steps** (`TUS`, drawn by `tuStep`): language, focus, level, try a text (`tuTry`, `tuLevel`), tap a word (`tuWord`), goal (`tuGoal`), minutes a day, streak. Then the tour of the tabs (`tourStart`) and the first step (`meFirst` in `js/study.js`).
- **Try a text:** one text per focus and level in `TUQ`. A right answer goes one level up, a wrong one goes one level down. It stops when a right answer meets a wrong one, at A1 or C1, or after 3 questions. The suggestion is the highest level answered right.
- **Tap a word** uses the real translation card. The translation is put in `CACHE` first, so no AI is used. The word is really saved.
- Keep `data-nt` on the tutorial screen and the tour: it means "no tap-to-translate here", so a tap never uses AI.
- An unfinished tutorial continues at the same step (`st`). Skipping counts as finished.
- **To add or change a text:** edit `js/tutorial-texts.js`, raise its `?v=` in `index.html`, run `node tools/check-tutorial.js`.

## The study plan
Saved in `toefl_me` (synced as box `me`). The fields are at the top of `js/study.js`. The student changes it in Profile → My study plan. A new student's plan starts at once; any later change starts the next day.

## The streak
| Minutes | TOEFL | English for myself |
|---|---|---|
| 5 | `wv` | `wv` |
| 15 | `wvt` | `wvg` |
| 30 | `wvtx` | `wvgx` |
| no plan (students from before 2026-12-24) | `wvt` | |

`w` = save a word, `v` = finish Today's practice, `t` = finish an AI Training Reading task, `g` = finish a mini-test, midterm, final or grammar exam (any score), `x` = one more task.

- `x` is marked by AI Listening, Writing and Speaking, saved tests, parts of the Full Exam and of the 8-week plan, word games and Random practice. A second `t` or `g` on the same day also gives `x`, and so does the other big task (`g` on a TOEFL plan, `t` on an English plan). The practice sets inside a lesson don't count.
- **Each day remembers its own tasks** in `n` (for example `{"w":1,"v":1,"n":"wv"}`), so a new plan never changes old days. A day without `n` needs `wvt`. The admin screen uses the same check (`skFull`).
- A new exercise that should count: call `skMark("x")` when it is finished.
