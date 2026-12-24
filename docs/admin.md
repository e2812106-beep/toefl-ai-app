# Admin screen

Read this before changing `js/admin.js` or the `admin_...` jobs in `worker/worker.js`.

Eldar's private screen: **Profile → Admin screen**. Agreed on 2026-12-23, built in four parts:
1. All students (last save, streak, quiet for a week).
2. One student's page (estimate and target, exam date, test scores, grammar lessons, saved words).
3. AI use today (per student and in total).
4. Manage students (add, edit name, new code, pause, AI limit).

## Rules
- **Never show the texts students write** (e-mails, posts, interview answers). Some students are teenagers, and `privacy.html` promises it. The Worker must not even send them.
- **Never send student codes** to the app, except a new code once, when it is made.
- **Hiding the button protects nothing**, because the code is public. Every check is in the Worker.
- **What students save is untrusted.** Show it only through `esc()` or as a number through `admNum()`. Otherwise a student could run code on Eldar's screen.

**Names:** each student writes their own name once (`nameAsk` in `js/account.js`, Worker task `setname`): at the first sign-in, or at the next opening for accounts made before 2026-12-24. It replaces the name Eldar typed, which stays in the column `given` and is shown on the student's page. Eldar can correct a name at the bottom of the student's page (*Edit name*); the student's app shows it after its next cloud load. To let a student write it again, set `given` to NULL in the D1 console.

`scores()` in `js/home.js` works out the estimate for the student's own Today screen and for this screen, so both always show the same number.

The free AI allowance (10,000 units a day, `FREE_NEURONS` in the Worker) is shared by the whole Cloudflare account. If all students' daily limits together are higher, AI can run out for everyone; the screen says so.

Managing works only on student accounts. An admin account can't be paused or get a new code here, so Eldar can't be locked out by mistake. Accounts are never deleted here: a student's request to delete data (see `privacy.html`) is done in the D1 console.

## How it is locked
1. The sign-in code must belong to an account with `is_admin = 1`.
2. The admin password must have been entered. The browser turns it into a long fingerprint (`admKey`, PBKDF2) and sends only that. The Worker keeps a salted hash of it (`admin_auth`) and gives a session token for 12 hours (`admin_sessions`, also kept as a hash). The browser keeps the token in `sessionStorage` (`toefl_admin`), so it is gone when the tab is closed or the user signs out.
3. Five wrong passwords lock the password form for 15 minutes.

The password is chosen the first time the screen is opened. **If Eldar forgets it:** delete the row in `admin_auth` and all rows in `admin_sessions` in the D1 console (Claude can do it when Eldar asks), then open the screen and choose a new one.

The Worker never answers 401 to an admin job, because the app would sign the user out.

**After any change run `node tools/check-admin.js`** (Node 22.13 or newer). It checks the locks on a test database.
