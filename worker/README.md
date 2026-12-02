# Cloudflare Worker (backup copy)

`worker.js` is a **copy** of the code that runs on Cloudflare at `https://toefl-ai.e2812106.workers.dev/`.

**Important:** editing this file does **not** change the live Worker. To change the live Worker:
1. Edit the code in the Cloudflare dashboard (Workers & Pages → toefl-ai → Edit code) and click Deploy.
2. Paste the same code into `worker/worker.js` here and commit it, so this copy stays up to date.

If the two copies ever differ, the one in Cloudflare is what students are really using.

## What it does

The website (`callAI()` in `js/ai.js`) sends every request here as `POST` JSON with a `task` and the student's `code`. The Worker:
- checks the student code against the database (and blocks an internet address after 10 wrong codes for 1 hour);
- runs the AI jobs (`lookup`, `define`, `vocab`, `ctw`, `daily_short`, `daily_long`, `academic`, `explain`, `grammar`, `email`, `discussion`) with Cloudflare Workers AI;
- loads and saves each student's progress (`load`, `save`);
- counts each student's AI use per day and refuses when the daily allowance is used up.

The AI prompts are all in this file, so this is where to change how exercises are written.

## Settings it needs in Cloudflare

These are set in the Cloudflare dashboard (Worker → Settings → Bindings), not in the code:
- **`AI`**: Workers AI binding.
- **`DB`**: a D1 database with four tables: `students`, `progress`, `login_fails`, `ai_usage`.

In the code:
- **`ALLOWED`**: the only website allowed to call the Worker (`https://e2812106-beep.github.io`). Requests from anywhere else, including `localhost`, get "forbidden".
- **`MODEL`** / **`MODEL_ACADEMIC`**: which AI models are used.

## Database tables (as used by the code)

This is worked out from the code. It is not an exact copy of the real table definitions.

| Table | Columns the code uses |
|---|---|
| `students` | `id`, `code` (5 characters, A–Z and 2–9), `label` (name shown in the app), `is_admin`, `daily_limit` (empty = 1000), `active` (1 = can sign in) |
| `progress` | `student_id` (unique), `data` (the student's progress as JSON text), `ver` (version number, goes up by 1 on each save), `updated_at` |
| `login_fails` | `ip` (unique), `n` (wrong attempts), `ts` (time of first failure) |
| `ai_usage` | `student_id`, `day` (e.g. `2026-11-30`, UTC), `used` (Neurons used that day); unique on (`student_id`, `day`) |

To add a student, add a row to `students` in the D1 console in Cloudflare.

There are no secret keys in this file. Workers AI and D1 are connected through the bindings above.
