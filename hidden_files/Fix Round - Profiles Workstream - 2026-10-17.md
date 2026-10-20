# Fix Round — Profiles Workstream — 2026-10-17

**Stream:** Profiles & Library B1–B5 + AI Tutor Step 0 (manager order 4 — one
stream; gates the re-score AND the tutor build).
**Sources:** `hidden_files/Audit - Profiles Library - 2026-10-17.md` (B1–B5,
§1.4 token judgment, launch additions #1/#2) and `hidden_files/AI Tutor Build
Spec - 2026-10-17.md` §2.5/§3 Step 0 (attempt persistence + the attempts
`mode` check-constraint mismatch).
**Lane honored:** `app/profile`, `app/signup`, `app/login` + new auth pages,
`app/api/grade` (attempts write only — grading contract untouched),
`supabase/migrations` (additive 0003), plus the auth/store libs those pages
run on (`lib/auth.tsx`, `lib/auth.supabase.ts`, `lib/store.ts`,
`lib/store.server.ts`, `lib/types.ts`) and one new read route
(`app/api/attempts`) + one new server module (`lib/attempts.server.ts`) that
the B2 display requires. QuizEngine / practice pages were NOT touched (the
parallel shuffle team owns them). One flagged micro-crossing: a single
selector line in `app/globals.css` adds `input[type="date"]` to the existing
`.field input` rule so the new exam-date field isn't unstyled.

## Per-B status

### B1 — Library opens what it lists — DONE
`app/profile/page.tsx` library card rebuilt:
- Every owned row now carries the door its product implies (`studyLinks()`):
  Guide → its cert desk (guide home); Exam System / owner upgrade →
  `/practice/[cert]/system`; FI-II Exam Room Kit → `/kit/fi2` + the FI-II
  Exam System; EMT Voucher Bundle → EMT desk + EMT Exam System; Guides
  Bundle → both inspector desks; Systems Bundle → both Exam Systems;
  Career Track → both desks + both systems; All-Access / crew packs → all
  six Exam Systems; Sprint → FI-II desk; PLUS terms → Exam Sim + QOTD
  archive. PLUS members (and All-Access owners) also get an explicit
  "⭐ Your PLUS shelf" line (Sim + archive) on their own profile.
- The free shelf is no longer an unlinked paragraph: a "Free shelf — yours"
  card links all six 15-question samples, the code calculators, and the
  QOTD — shown to every signed-in member, not just the empty state.
- Login → studying is now ≤2 taps for an owner: login lands on /profile
  (tap 1 is the login submit), the packet's Open link is tap 2.
- The audit's one inaccurate sentence was also fixed: the empty state no
  longer says everything "lands here permanently" — packets permanently,
  PLUS for its term.

### B2 + Tutor Step 0 — Graded attempts persist and display — DONE
- **Write path:** `app/api/grade/route.ts` resolves the server access seam
  once; after grading, a signed-in user's run is persisted via the new
  `lib/attempts.server.ts` (`recordAttempt`). The grade response body,
  status codes, and the paid-mode 403 gate are byte-for-byte the old
  contract — persistence is best-effort, logs its own failures, and can
  never fail a grade. Anonymous grading records nothing (no one to attach
  the row to).
- **Production writer:** service role (`supabaseAdmin`) → `attempts`
  (cert, mode, total, correct, scaled_score, domain_scores = the
  GradeResult.domains array as jsonb, started/finished at grade time) +
  `attempt_answers` for answered items only (schema's chosen_index is NOT
  NULL). If the service key is unset, or the answers insert fails (e.g.
  questions table not yet imported), it logs and the attempt row/display
  still stand.
- **Dev writer:** `DevFileStore.recordAttempt/listAttempts` over
  `.devdb.json`, keyed by the exact user id the dev session cookie
  carries — the same identity /api/grade and /api/attempts see.
- **Migration 0003** (below) widens the attempts `mode` check to the union
  ('sample','system','sim' + the 0001 app modes) — without it, two of the
  three grade modes could never be inserted.
- **Display:** new `GET /api/attempts` (401 for visitors, seam-verified
  identity only) feeds a "My diagnostics — Desk Check history" card on
  /profile: per run — cert, mode, score (correct/total + %), scaled score
  when present, date, and the weakest domain computed from domain_scores —
  newest first (10 shown), plus a per-cert last-3-runs average line
  (addition #2's trend seed, labeled as a practice average — no invented
  verdict states; the full 5-state readiness port remains the tutor
  build's Step 0 `lib/readiness.server.ts`).
- **Sample diagnostics:** the QuizEngine's saved sample reports
  (pd_diag_<cert>, on-device) are now ALSO read and displayed on the
  profile ("Saved sample reports (kept on this device)") — the "saved to
  your library" promise is true on the webapp for the first time. Note:
  webapp sample runs grade client-side by design, so they do not reach
  /api/grade; their server persistence arrives if sample grading ever
  routes through the grade API (QuizEngine lane, not this stream).

### B3 — Password reset — DONE
- `/login` gains a "Reset your password" link → new `/forgot-password`
  page → provider reset email → new `/reset-password` page sets the new
  password and confirms. Reachable in two taps from /login.
- Supabase mode: `resetPasswordForEmail` with redirectTo
  `${origin}/reset-password`; the recovery session the link establishes
  drives `updateUser({password})` on the reset page. The forgot page's
  copy never confirms whether an email has an account.
- Dev mode (no email exists to send): request issues a one-time token
  (30-min expiry, in localStorage) and the forgot page shows the link
  on-screen, explicitly labeled a dev stand-in; the reset page validates
  email + token + expiry before setting the new password on the dev
  store. Unknown dev emails get the same quiet success text, no link.
- Audit's post-launch note honored in passing: this reset path is also
  the change-password mechanism for a signed-out user; an in-profile
  change-password form remains post-launch queue (unchanged from audit).

### B4 — Email-confirmation signup branch — DONE
- `supabaseBackend.signUp` now returns `{ session, needsConfirmation }`.
  The profile data rides the signup **metadata** (display_name +
  target_certs), and migration 0003's `handle_new_user()` writes both
  into the profile row at trigger time — correct with or without a
  session, immune to the RLS denial that made the old client-side
  `profiles.update` fail silently (that unchecked update is gone).
- No-session branch: the auth context does NOT apply a phantom session;
  the signup page shows a dedicated "Check your email to finish" state
  (account created, click the link, then log in — name and exam already
  saved), instead of routing to a /profile that evaporates on reload.
- Belt-and-braces: `loadSession()` backfills an empty displayName /
  targetCerts from the auth metadata on first login (checked update,
  errors logged — never silent), covering accounts created before 0003.

### B5 — Signup asks the one question — DONE
- The signup form asks **"Which exam are you taking?"** with the same
  six-cert accent picker the profile uses, requires at least one pick
  (plain-language error, changeable later), and saves it to
  `profiles.target_certs` in both backends (dev profile row; Supabase via
  metadata → trigger). The members.html promise is now true, and the
  welcome sequence has its segmentation field from day one.

### pd_sb_token stale-token quirk — refresh-retry IMPLEMENTED
- `lib/auth.supabase.ts` gains `refreshTokenCookie()`: it notes whether
  the mirrored cookie token this page loaded with was already expired,
  forces the SDK's `getSession()` refresh, writes the fresh token to the
  cookie, and reports staleness. `AuthProvider`'s first load (Supabase
  mode only) reloads ONCE when the token was stale — server-gated pages
  re-render against the fresh token instead of showing a returning payer
  a lock. A sessionStorage guard makes a loop impossible and clears on
  the next fresh load. Still fails closed (an actually-invalid token
  refreshes to no session and stays locked).
- The audit's fallback copy ("reload once — your purchase is safe") was
  NOT added: it lives in the gated practice pages, which belong to the
  parallel shuffle team. Recommendation stands for their stream if the
  retry ever under-delivers in the field.

### Launch additions (as scoped by the task)
- **#1 exam date (foundation):** `profiles.exam_date` (0003) +
  `Profile.examDate` + a date field in Your details + a countdown line on
  the profile ("⏳ Fire Inspector II — [date] · N days out…", with
  day-before / day-of / past wording). The plan re-pacing rules are NOT
  built — field + display only, as tasked.
- **#2 Desk Check history:** shipped as the B2 diagnostics card (above).
- **#3 Ladder Map:** out of this stream, as tasked (not attempted).

## Migration 0003 — `supabase/migrations/0003_attempts_profiles.sql`
Additive only; 0001/0002 untouched. Three changes:
1. `attempts_mode_check` widened to ('sample','system','sim','sprint',
   'mini','game','drill') — the Step 0 mismatch fix.
2. `profiles.exam_date date` added (if not exists).
3. `handle_new_user()` replaced to write display_name + target_certs
   from `raw_user_meta_data`, coercing the certs JSON defensively
   (malformed metadata degrades to "no targets", never a failed signup).
**Naming note for the tutor build:** the Tutor Build Spec §3 calls its
migration `0003_tutor.sql`. That number is now taken by this file — the
tutor tables (tutor_explanations, tutor_conversations, tutor_messages,
tutor_usage_daily) must land as **0004** when the tutor build runs.

## Proof (this machine, dev mode)
- `npm run build` — clean (all routes incl. new /forgot-password,
  /reset-password, /api/attempts compile). `npm run lint` — 0 errors
  (1 pre-existing warning in components/QotdSection.tsx, a file this
  stream did not touch).
- Booted the production build (`next start`, port 3107) and drove the
  API end-to-end with a dev session cookie + a dev fi2-system
  entitlement:
  - `GET /api/attempts` without a session → **401**.
  - `POST /api/grade` {fi2, system, 2 answers} → **200**, GradeResult
    total 50 (contract unchanged); the attempt was persisted — read back
    via `GET /api/attempts` (1 row: fi2 · system · 0/50 · 4 domain rows ·
    timestamp) and present in `.devdb.json` under the cookie's user id.
  - `POST /api/grade` {fi2, system} with a session but NO entitlement →
    **403** (gate unchanged). Anonymous sample grade → 200.
  - `/forgot-password`, `/reset-password`, `/signup`, `/login`,
    `/profile` all serve **200**.
  - Built-chunk census confirms the client flows shipped: "Which exam
    are you taking", "Check your email to finish", "My diagnostics —
    Desk Check history", "My next exam date", "Email me a reset link",
    "Open the Exam System" all present in the production bundles.
  - Proof attempt row removed from .devdb.json afterward.
- The browser click-through of the dev client flows (signup with cert →
  profile shows it; forgot → reset → login with the new password) runs
  on the same store/auth code the API proof exercised, but was not
  itself driven in a browser from this environment — it belongs to the
  re-score walk.

## Must be re-proven under real Supabase at the sitting
1. Apply 0001 → 0002 → **0003** in order; confirm the attempts mode
   check accepts 'sample'/'system' inserts and profiles.exam_date
   exists.
2. With the project's **confirm-email setting ON**: sign up — land on
   the check-your-email state (no session), click the email link, log
   in, and confirm /profile shows the name + target cert chosen at
   signup (trigger write; backfill as backup). Decide/record the
   project's confirm-email setting as an explicit sitting step.
3. Password reset with a real inbox: forgot → email arrives → reset
   page sets a new password → old password fails, new one signs in.
4. Grade a system run signed in → row in public.attempts (+ answers in
   attempt_answers; requires the questions table import) → /profile
   diagnostics card shows it. If SUPABASE_SERVICE_ROLE_KEY is unset the
   write is skipped by design — the key is a hard prerequisite.
5. The stale-token reload: sign in, let the access token age past
   expiry, load a gated page directly — expect exactly one automatic
   reload and open gates (no loop on repeat loads).
6. Vercel env: SUPABASE_SERVICE_ROLE_KEY present (attempt writes +
   webhook share it); no new env vars were introduced by this stream.

## Files changed / added
Changed: `app/profile/page.tsx`, `app/signup/page.tsx`, `app/login/page.tsx`,
`app/api/grade/route.ts` (attempts write only), `lib/auth.tsx`,
`lib/auth.supabase.ts`, `lib/store.ts`, `lib/store.server.ts`,
`lib/types.ts`, `app/globals.css` (one selector line — see lane note).
Added: `app/forgot-password/page.tsx`, `app/reset-password/page.tsx`,
`app/api/attempts/route.ts`, `lib/attempts.server.ts`,
`supabase/migrations/0003_attempts_profiles.sql`.
Untouched, as required: QuizEngine, practice pages, 0001/0002.
