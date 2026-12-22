# App redesign: "Exam studio, with a daily coach"

> **Status (2026-12-22):** built (PR 39, then the 6 new features at the end of this file). The colours, type and components below are still the rules for new screens. What changed later: dark mode has its own colours (dark green, in `css/styles.css`), *Train text* became *AI Training*, the Speaking tests are live, and the Words hero is *Today's practice*.

Design handoff for Your English Studio (toefl-ai-app). Made on 2026-12-04.
Audience: mostly adults. Feel: professional, calm and trustworthy, plus a few motivating touches (streak, daily goals, "continue" card).
The app will grow beyond TOEFL into Grammar, Vocabulary and general English, so the TOEFL section is one equal tab, not the whole app.

## What's in this folder

- `screens/*.html`: static mockups of each screen. Open them in a browser (390 px wide, phone). They are the visual reference, not production code.
- `screenshots/*.png`: the same screens as images.
- All numbers and names in the mockups (Anna, 4.5, 128 words...) are sample data.

| File | Screen | Replaces today's |
|---|---|---|
| 01-today | Today (new home) | Account tab as home |
| 02-toefl | TOEFL hub | TOEFL tab |
| 03-grammar | Grammar hub | Grammar tab / Grammar library |
| 04-words | Words hub | Vocabulary tab |
| 05-profile | Profile | Account tab |
| 06-reading-exam | In-test screen (Reading) | exam.js test view |

## Design tokens

Colours
- `--green-900: #0E3B2C`: primary. Hero cards, primary buttons, active tab text, exam top bar
- `--green-700: #1F5C46`: progress bars, links, icons, selected answer border
- `--green-50: #E7EFEA`: chips, active-tab pill, soft fills
- `--green-hi: #7FD1A8`: progress fill on dark green only
- `--bg: #F4F5F1`: app background (warm off-white)
- `--surface: #FFFFFF`: cards
- `--line: #E3E7E2` (card borders), `#EEF1ED` (row dividers), `#D5DDD8` (inputs and option borders)
- `--ink: #12211B`: text
- `--muted: #56665E`: secondary text (passes 4.5:1 on bg and surface)
- `--amber: #B7791F`: streak ONLY (icon, week dots, midterm marker). Amber text uses `#7A4F10`, amber fill `#FBF5EA`
- `--danger: #A33A2A`: Sign out, wrong answers
- On dark green: text #FFFFFF, secondary #CFE2D8, labels #A9CBBB

Type
- Headings: Manrope 700/800, letter-spacing -0.02em. Page title 28–30px, card title 20–24px, section heading 18px
- Text: Inter 400/500/600/700. Body 15–16px, small 13px, eyebrow 12–13px uppercase 600 with 0.08em spacing
- Big numbers (scores, counts): Manrope 800

Shape and spacing
- Screen padding 20px; gap between blocks 20px
- Radius: hero cards 24px, cards 20px, small stat cards 16px, buttons 14px, chips 999px
- Cards: white, 1px border, no shadow. The only shadow is the word-translation popup
- Touch targets at least 44px. Primary button height 48px (52px in the exam bottom bar)
- Icons: the stroke icons already in index.html (24px, stroke 1.8). No emoji

Dark mode: keep the existing Auto/Light/Dark switch. A dark palette still needs designing (suggestion: bg #0F1A16, surface #17241F, same greens lighter).

## Components

- **Hero card**: dark green, eyebrow, title, optional progress bar, white full-width button. One per screen, for the single most important next action
- **List card**: white card with rows split by dividers. Row = 44px icon tile (green-50 bg) + title/subtitle + optional progress bar + score on the right
- **Tile grid**: 2-column white tiles (icon, title, one-line description) for tools
- **Stat cards**: 3-column, big number + label
- **Progress bar**: 4–6px, rounded, track `--line`
- **Segmented control**: grey track, white selected pill (EN/RU, Auto/Light/Dark)
- **Bottom tab bar**: 5 tabs, Today · TOEFL · Grammar · Words · Profile. Active tab = green-50 pill behind the icon + bold green-900 label

## Screens

**Today (new home, opens after sign-in)**
Greeting + date, streak pill (top right) → "Continue where you left off" hero (last unfinished 8-week plan step, grammar lesson or test) → TOEFL estimate card (overall band /6, target chip, 4 section bars) → Today's goals (the 3 existing streak tasks as a checklist) → Word of the day.

**TOEFL hub**
Title "TOEFL iBT" + "2026 format · scored 1–6" → "Recommended next" hero (a test in the weakest section) → Mock exam by section (Reading, Listening, Writing with done/total and last band; Speaking "Coming soon") → Study tools grid (8-week plan, Train text, Random exam, Exam guide).

**Grammar hub**
EN/RU switch top right (the existing Russian mode) → Continue hero showing the lesson's 4 steps (Learn, Practice 1, Practice 2, Mini-test) → Present Tenses course list (5 blocks with done/in-progress/not-started + mini-test score; midterms in amber; Final locked until Midterm 3) → Practise tiles (Random practice, Check my sentence with AI) → "More topics · soon" chips.

**Words hub**
Dictionary search bar on top → Saved / Learned / Due today stats → Review session hero (Train vocabulary on saved words) → Academic word list sublists with progress → Recently saved words with a play-sound button.

**Profile**
Avatar initial, name, student code → "My exam" card (exam date, days left, estimate vs target, Edit goal) → Streak card (this week's 7 days, best streak) → stats (tests, words, lessons) → AI requests today bar → settings list (My progress, Appearance, Explanations language, Report a problem, Sign out) → "Unofficial practice, not an ETS test."

**In-test screen**
Dark green top bar: close (with the existing "Leave this test?" confirm), section + module, test number, timer pill, question counter and progress bar → passage in a soft grey card → tap-a-word translation popup (word, translation, meaning in context, Save) → question with A–D option buttons (selected = green border + tint) → fixed bottom bar: Back · question overview grid · Next.

## New things that need data or logic (not in the app today)

1. TOEFL band estimate per section (from mock test results, 1–6 scale)
2. Target score and exam date (set in Profile; days-left countdown)
3. "Continue where you left off": remember the last unfinished activity
4. "Recommended next": pick a test from the weakest section
5. Words "Due today" and "Learned" (a simple spaced-review rule)
6. Lesson step progress inside grammar lessons (some may already exist)

Everything else re-skins features the app already has.
