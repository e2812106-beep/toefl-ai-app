# Cloudflare Worker (backup copy)

`worker.js` is a **copy** of the code that runs on Cloudflare at `https://toefl-ai.e2812106.workers.dev/`.

**Important:** editing this file does **not** change the live Worker. To change the live Worker:
1. Edit the code in the Cloudflare dashboard (Workers & Pages → toefl-ai → Edit code) and click Deploy. (Claude can also deploy it from a cloud session with Eldar's API token, through the Cloudflare API: it uploads only the code and keeps the bindings.)
2. Paste the same code into `worker/worker.js` here and commit it, so this copy stays up to date.

If the two copies ever differ, the one in Cloudflare is what students are really using. (Last compared on 2026-12-22: the same.)

## What it does

The website (`callAI()` in `js/ai.js`) sends every request here as `POST` JSON with a `task` and the student's `code`. The Worker:
- checks the student code against the database. After 10 wrong codes from one internet address in an hour, wrong codes from it get "too many attempts". The code is checked first, so students who already used the app on that network (school or dorm Wi-Fi) keep working (table `known_ips`); unknown codes from a locked address still get "too many attempts", so guessing doesn't work;
- runs the AI jobs with Cloudflare Workers AI (all tasks are in the table below);
- loads and saves each student's progress (`load`, `save`);
- counts each student's AI use per day and refuses when the daily allowance is used up. An estimate is reserved before each AI call (in one database step), then corrected to the real use, so many requests at once can't go over the limit;
- sends raw error details (`detail`) only to admin codes.

The `vocab` task (old AI vocabulary exercises) was removed on 2026-12-12; the app stopped using it on 2026-12-08.

**About the `Origin` check:** it only stops other websites. Any program can fake it, so someone with a valid code could call the Worker directly. The real protection is the student code and the daily AI allowance (decided 2026-12-12: accepted as it is).

The AI prompts are all in this file, so this is where to change how exercises are written.

## The tasks

Every request is a `POST` with JSON `{ task: "...", code: "<student code>", ... }`, sent by `callAI()` in `js/ai.js`. The app uses these tasks:

| `task` | Used for |
|---|---|
| `login` | Check a 5-character code → returns `label` (name), `admin` and `askName` (true until the student has written their own name) |
| `setname` | The student's own `name` (letters only, up to 40), once; returns the `label` now in use |
| `load` / `save` | Get / store the student's progress (`data`, `ver`); `load` also returns `label` and `askName` |
| `lookup` | Translate a clicked word in its sentence; also returns `meaning` (what it means in this text, shown as "here: …" in the popup) |
| `define` | Dictionary search |
| `ctw`, `daily_short`, `daily_long`, `academic` | Generate a new reading task (AI Training → Reading) |
| `explain` | Explain a mistake after a test (in Russian when `lang` is `ru`) |
| `email` | Write an E-mail: score (0–5), which of the 3 points are covered, feedback (in Russian when `lang` is `ru`) and a corrected version |
| `discussion` | Academic Discussion: score (0–5), feedback (in Russian when `lang` is `ru`) and a corrected version. The 8-week plan sends `solo: true` (only the professor's question, no students' replies) |
| `summary` | 8-week plan, step 3: feedback on the student's summary (`question` = the passage, `model` = the model summary, `answer`). Returns `ideas` (3 main ideas: `t`, `ok` = is it in the summary), `feedback` (Russian when `lang` is `ru`), `corrected`. No score |
| `writegen` | AI Training → Writing: `kind` `email` (returns `summary`, `category`, `situation`, `task`, `points` ×3, `sample`) or `discussion` (returns `topic`, `professor`, `students` ×2, `samples`) |
| `listengen` | AI Training → Listening: `kind` `response` (returns `items` ×5: `prompt`, `options`, `answer`) or `conversation` / `announcement` / `talk` (returns `title`, `speakers` [{name, g}], `lines` [{s, t}], `questions`) |
| `speakgen` | AI Training → Speaking: `kind` `repeat` (returns `situation`, `sentences` ×7) or `interview` (returns `topic`, `questions` ×4 with `q` and `sample`) |
| `speakcheck` | AI Training → Speaking and the saved Speaking tests: feedback on an interview answer (`question`, `answer` = the speech-to-text); returns `score` 0–5, `feedback` (Russian when `lang` is `ru`), `better`. With `phrases: true` (8-week plan) also `phrases`: 3 useful phrases |
| `sentence` | Today's practice, top level: is the student's own `sentence` with `word` (Russian `meaning`) right? Returns `ok`, `feedback` (Russian when `lang` is `ru`) and `corrected` |
| `admin_...` | The admin screen; only for admin codes with the admin password. See `docs/admin.md` |
| `grammar` | Grammar section AI help: `kind` `write` (feedback on the student's own text), `check` (is a different answer also right?) or `why` (why an answer is wrong); answers in Russian when `lang` is `ru` |

Answers may include `quota: {used, limit}` for the "AI left today" bar. Special replies: **401** = code no longer valid (student is signed out), **429** with `error: "daily limit"` = today's AI allowance is used up, **429** at login = too many wrong attempts. Student codes are stored in the D1 database, never in this repo. Never commit secret keys or student codes.

If you change what the app sends or expects from the Worker, the Worker must be changed too (in Cloudflare), or the feature will break.

## Settings it needs in Cloudflare

These are set in the Cloudflare dashboard (Worker → Settings → Bindings), not in the code:
- **`AI`**: Workers AI binding.
- **`DB`**: a D1 database (`studio-db`) with seven tables: `students`, `progress`, `login_fails`, `ai_usage`, `known_ips`, `admin_auth`, `admin_sessions`.

In the code:
- **`ALLOWED`**: the only website allowed to call the Worker (`https://e2812106-beep.github.io`). If the site ever moves to a new address, change this too. Requests from anywhere else, including `localhost`, get "forbidden".
- **`MODEL`** / **`MODEL_ACADEMIC`**: which AI models are used.

## Database tables (as used by the code)

This is worked out from the code. It is not an exact copy of the real table definitions.

| Table | Columns the code uses |
|---|---|
| `students` | `id`, `code` (5 characters, A–Z and 2–9), `label` (name shown in the app), `is_admin`, `daily_limit` (empty = 1000), `active` (1 = can sign in), `given` (the teacher's name for the student, kept when the student writes their own; empty = not written yet. Added 2026-12-24) |
| `progress` | `student_id` (unique), `data` (the student's progress as JSON text), `ver` (version number, goes up by 1 on each save), `updated_at` |
| `login_fails` | `ip` (unique), `n` (wrong attempts), `ts` (time of first failure) |
| `ai_usage` | `student_id`, `day` (e.g. `2026-11-30`, UTC), `used` (Neurons used that day); unique on (`student_id`, `day`) |
| `known_ips` | `student_id`, `ip_hash` (a SHA-256 fingerprint of the address + student id, not the address itself), `ts` (last seen); primary key (`student_id`, `ip_hash`). Created 2026-12-12 with `CREATE TABLE IF NOT EXISTS known_ips (student_id INTEGER NOT NULL, ip_hash TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (student_id, ip_hash))`. Rows older than 30 days are deleted now and then. |
| `admin_auth` | `student_id`, `salt`, `hash` (of the admin password's fingerprint), `fails`, `fail_ts` (wrong tries). Created 2026-12-23 |
| `admin_sessions` | `token_hash`, `student_id`, `expires`. Created 2026-12-23. The exact definitions of both tables are in `tools/check-admin.js` |

To add a student, use the app: Profile → Admin screen → *Add a student*.

There are no secret keys in this file. Workers AI and D1 are connected through the bindings above.
