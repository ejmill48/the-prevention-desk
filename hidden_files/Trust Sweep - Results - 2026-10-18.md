# Trust Sweep — Results — 2026-10-18

**Charter (Eric, Oct 18, 2026):** "Issues. Security. Failed log ins. Broken links. Wrong information will break trust and people won't buy."
**Mode:** read-only census + graded findings. No edits, no builds (RR-L15-02 was in the tree throughout; its uncommitted diff was reviewed as-is and left untouched). Auth exercised only against the DEV Supabase project `imautqjkwvabsmsvovqa` — production never touched.
**Baselines:** Bottom-Up Audit 2026-10-18 (all layers PASS) · Tier Funnel Check 2026-10-18 (fix list A1/A2/A3/B1/B2/C1/C2 pending).

## Verdict summary

| Lane | Verdict | Findings |
|---|---|---|
| 1 — Issues (functional integrity) | PASS | 0 |
| 2 — Security | PASS (no regressions; new run-state surface clean) | 0 |
| 3 — Failed logins (auth journey) | PASS mechanically, 2 UX dead ends | 2 × S3 |
| 4 — Broken links | Static surfaces perfect; app/webapp anchor defects | 1 × S3, 3 × S4 |
| 5 — Wrong information | One arithmetic error; everything else traced clean | 1 × S4 |

**Totals: 7 findings — 0 S1 · 0 S2 · 3 S3 · 4 S4.** Nothing found that is live today (nothing is deployed); every S3 is a launch-day defect caught pre-launch.

**Severity key:** S1 = grant/money/security breach · S2 = live trust-breaking defect · S3 = launch-day defect, fix before launch · S4 = minor/polish, fix in the same pass.

---

## Lane 1 — Issues (functional integrity): PASS, 0 findings

- Full control census refreshed on the baked surfaces: 48 pages × 3 tiers (visitor/member/plus), **2,189 links per tier, zero** dead controls — no `href="#"`, no empty hrefs, no `javascript:` hrefs, no anchor without a target. App view: 10 pages, 300 links, same result.
- Forms: the static surfaces have none (mailto-driven; every HereToHelp mailto verified, including subject-line variants). The app view has 3 forms — the desk-list form carries an honest "(demo)" handler (stores on-device and says live behavior differs); the 2 tutor forms are wired to tutor.js.
- Miss-Deck/autopsy controls present in every view (missdeck.js ships in all tiers; `autopsy-artifact` styling + logic present; the `demo.html#missdeck` section exists — see TS-L4-02 for the one anchor that points at it wrong).
- Lab controls and print flows consistent with the Bottom-Up Audit's played proofs (18/18); no new control defects. Anchor/landing defects are recorded once, in Lane 4, not duplicated here.

## Lane 2 — Security: PASS, 0 findings

- **Webhook seam** — unchanged since the 20/20 probe and verified by code identity: HMAC compared timing-safe, fail-closed when the secret is unset in Supabase mode, **payment-status gate runs before any grant work**, held events write nothing, refunds/disputes revoke.
- **API guards** — every route goes through `getServerAccess` with 401s for signed-out callers: grade, vouchers + reveal, account/delete, app/unlock, questions/flag, attempts, tutor/chat. `/api/dev/register` returns 409 in Supabase mode. Tutor caps enforced in the service layer: atomic cap-consume happens **before** retrieval/provider call. QOTD/today are public by design.
- **Tier/vault census (spot re-run)** — holds. WSBANK stems: 0 in visitor/member data, 2 in plus ✓. The "CW2" string hits in visitor games data are **empty stub structs** (`size: 0`, empty grids) — placeholders, not leaked items. visitor/lab-data.js is 430 bytes of empty member/plus stubs ✓. missdeck.js carries 0 question stems ✓. Visitor QOTD archive carries 0 answers ✓.
- **New-code surface — RR-L15-02 run persistence (in-flight, uncommitted; reviewed as observed):** `/api/runs` takes identity only from `getServerAccess` (401 signed out); entitlement logic mirrors /api/grade; persisted state is the student's answers + seed only; the server re-stamps cert/mode; failures return an honest 503. `sanitizeRunState` enumerates allowed fields — no question keys or text can enter the stored state. `lib/runstate.server.ts` scopes every query by the session user's id; reads/writes are service-role mediated server-side only. Migration `0008_exam_run_state.sql`: RLS on, zero policies (deny-all to clients), cascades on auth-user delete, and its own header notes it joins the sitting run list. **Verdict: direction clean.** Final proof belongs to the build's own run-state audit + the next audit round once it commits — this sweep does not certify uncommitted code.
- `.devdb-vouchers.json` in the webapp root is a local dev seed file (`{codes: [...]}`), untracked, not a surface.

## Lane 3 — Failed logins: journey exercised on DEV GoTrue; 2 findings (S3)

**Exercised end-to-end against the dev project's real Auth API** (test account created, exercised, deleted; dev project verified back to 0 test users):

| Step | Result |
|---|---|
| Signup (fresh) | Confirmation-required proven behaviorally: signup attempted an email send and hit the built-in mailer's hourly cap (429 `over_email_send_rate_limit`) — autoconfirm is OFF on dev |
| Login, wrong password | 400 `invalid_credentials` — "Invalid login credentials" |
| Login, nonexistent email | **Identical** 400 `invalid_credentials` — enumeration-safe ✓ |
| Login, correct | 200 + session ✓ |
| Refresh-token grant (persistence/reload) | 200, new session issued ✓ |
| Second independent login ("second device") | 200, independent session ✓ |
| Password change via session | 200; old password then 400 ✓; new password 200 ✓ |
| Logout | 204; reusing the token → 403 `session_not_found` — session dies server-side, not just in the browser ✓ |
| Reset request (recover) | 200 `{}` for existing **and** nonexistent emails — anti-enumeration ✓ |
| Bogus/expired recovery token (verify) | 403 `otp_expired` — "Token has expired or is invalid" ✓ (in the app, a dead link lands on /reset-password with no session → the friendly "This reset link needs a fresh start" page with a fresh-link CTA — code-reviewed, good) |
| Duplicate signup, confirmed email | 200 with GoTrue's obfuscated user object (`identities: []`, `role: ""`) — see TS-L3-01 |
| Refresh-token **reuse** detection | **Inconclusive** — all attempts died at the connection level (network resets, also seen on unrelated endpoints). Carry into the sitting auth proof; not a finding |

Code review of the auth pages: login (error display, reset + signup links, session-refresh note), forgot-password (anti-enumeration copy: "If that email has an account, a reset link is on its way"), reset-password (expired/dead-link state with fresh-link CTA; ≥8 chars + match validation), signup (confirm-state with login button + HereToHelp fallback), `resetPasswordForEmail` redirectTo = `<origin>/reset-password` ✓, profile backfill on first login ✓.

### TS-L3-01 (S3) — Duplicate-email signup promises an email that never comes
GoTrue answers a signup for an **already-registered** email with an obfuscated success object (verified on dev: 200, `identities: []`, no session). The app reads "user, no session" as a fresh signup and shows the confirm state: *"Your account is created — one step left. We sent a confirmation link to {email}. Click it, then log in…"* For an existing account both claims are false — the account is not new, and **no confirmation email is sent** — so the user waits for a link that never arrives. The state does include a "Go to log in" button and a HereToHelp fallback (a human sorts it out), which keeps this at S3, but the page never tells the user the one thing that's true: *you already have an account.*
**Fix:** in `supabaseBackend.signUp`, detect the obfuscated response (`user.identities` empty / `role` empty) and return a distinct result; the signup page shows "This email already has an account — log in, or reset your password if you've forgotten it" with both actions.

### TS-L3-02 (S3) — Sign-in errors are swallowed; the unconfirmed-email user gets an unexplained loop
`lib/auth.tsx` signIn catches **every** Supabase error and returns the single string *"Sign-in failed. Try again."* GoTrue's distinct `email_not_confirmed` error is thrown away. A user who signed up and never clicked the confirmation link (spam folder, expired link) gets that same generic line on every attempt, with no hint of the actual cause — and the app has **no resend-confirmation capability anywhere** (grep: zero hits for "resend" in app/, lib/, components/). Their working escapes (find the original email; use password reset) are never suggested for this case.
**Fix:** map error codes to specific copy — `invalid_credentials` → the friendly string already written for dev mode ("Email or password didn't match. Check both and try again."); `email_not_confirmed` → "Confirm your email first — check your inbox for the link we sent" **plus a resend action** wired to GoTrue's `/auth/v1/resend` (`type: "signup"`).

## Lane 4 — Broken links: 4 findings

Census: all 3 baked tiers (2,189 links each) — **zero** broken internal links, anchors, or dead patterns. App view (300 links) and webapp hrefs below. External: 37 of 39 load-bearing externals verified live (the 2 initial curl failures — WSP and CDC — resolved as curl artifacts via browser fetch; both live). **Crisis links are exact**, character-for-character: `tel:988`, `sms:741741`, `sms:838255`, `tel:+12064593020`, `tel:+18006624357`, `tel:+18887313473`, and all HereToHelp mailtos including subject variants. Webapp internal hrefs all map to real routes; unknown lab activity → `notFound()`; no custom 404 page (Next default — acceptable, noted).

### TS-L4-01 (S3) — 23 app-surface links point at `.html` paths that 404 at launch
The baked **app view** links to `https://thepreventiondesk.com/<name>.html` in **23 instances across 11 distinct paths** (app/index, app/pricing, app/departments, app/library): `cfi.html, emt.html, ff1.html, ff2.html, fi1.html, fi2.html, hazmat-awareness.html, hazmat-operations.html, driver-operator.html, one-pager.html, profession.html`. `next.config.ts` defines **no redirects/rewrites**, and the webapp routes are `/cert/[slug]`, `/profession`, `/one-pager` — so every one of these 404s the day the domain serves the webapp. (The `/login`, `/signup`, `/profile` absolute links in the same pages are valid.) **This widens the pending tier fix C2**, which covered only the 2 `driver-operator.html` instances — see cross-reference below.
**Fix:** rewrite all 23 to their webapp routes in the app-view source; optionally add redirects for the `.html` paths as belt-and-braces.

### TS-L4-02 (S4) — `#missdesk` anchor doesn't exist; the id is `#missdeck`
`app/profile.html` links `demo.html#missdesk`; the section's id is `missdeck`. The link lands at the top of demo.html instead of the Miss-Deck section.
**Fix:** one-character change, `#missdesk` → `#missdeck`.

### TS-L4-03 (S4) — Webapp links to `/#pathways`; the home section is now `id="tracks"`
`/profession` and `/profession/success` reference `/#pathways`, but the webapp home page renamed that section to `id="tracks"`. (The static site still has `id="pathways"` — only the webapp is broken.) Users land at the top of the home page instead of the pathways/tracks section.
**Fix:** update the two references to `/#tracks` (or restore a `pathways` anchor alias on the section).

### TS-L4-04 (S4, re-verify at fix time) — Archived USFA link returned 404 once; re-checks inconclusive
`app/departments.html` links a Wayback snapshot: `https://web.archive.org/web/20230101031410/https://www.usfa.fema.gov/nfa/coffee-break/`. First check returned **HTTP 404 from web.archive.org**; two later re-checks (browser fetch, curl) died at the connection level and prove nothing either way. Graded S4 on the single clean 404 observation — one archived resource link on one page, not load-bearing.
**Fix:** re-verify once at fix time; if the snapshot is gone, repoint to the live USFA Coffee Break page or a live snapshot.

## Lane 5 — Wrong information: 1 finding (S4)

### TS-L5-01 (S4) — "Save 45%" is wrong arithmetic; the real saving is 47%
All-Access: list $948, price $499 → actual saving **47.4%**. The printed claim "Save 45% versus list" appears in buy.html's Lemon Squeezy data JSON and as "All-Access saves 45%" on products.html — consistent across surfaces, but wrong. (Fixing it makes the claim *stronger*: "Save 47%".)
**Fix:** change 45% → 47% in both placements; sweep for any other "45%" All-Access placement at fix time.

**Everything else in the claims census traced clean**, including: zero stale prices anywhere ($135/$259/$232 never printed); "200 questions" never printed; $279 never printed; every guarantee phrased as a negation (no accidental positive guarantee); subscription language only contextual/negated; PLUS per-month equivalents exact ($13.00 / $10.83 / $7.42, each with ", locked"); PLUS prices $53.10/$89.10 and owner ladder $39/$69 exact; savings math verified line by line (Track $129/40%, Guides $36/30%, Systems $79/40%, crew $642, BYOB $594→$319/$275, ladder "saves $49" = 236−187); exam facts exact (Exam 67: 50 Q / 2 hrs / scaled 75 / $320; CFI-1030: 72 Q / 3 hrs / $499 / 17 activities, blueprint 24/5/55/16); EMT exam fee $104; voucher terms exact ($104 non-refundable once revealed, $125 remainder, never expires); Kit $169; Sprint $149; Guardian close Oct 31, 2026 as recorded; **Codie Harrington's review verbatim in all 5 placements with the exact attribution "— Codie Harrington, preview tester."** The $41.58/pass figure and the Class Pass are not printed anywhere on the static surfaces (unlaunched — correctly absent, not findings).

---

## Consolidated fix list (dispatch after RR-L15-02 lands — no concurrent builds in the tree)

1. **FIX-1 (= C2, widened — TS-L4-01):** rewrite all 23 `.html` absolute links in the app view to webapp routes; optional `.html` redirects.
2. **FIX-2 (TS-L3-01):** detect GoTrue's obfuscated duplicate-signup response; show an "already have an account" state with login/reset actions.
3. **FIX-3 (TS-L3-02):** map sign-in error codes to specific copy; add resend-confirmation (GoTrue `/auth/v1/resend`) for the unconfirmed-email case.
4. **FIX-4 (TS-L5-01):** "Save 45%" → "Save 47%" (buy.html LS JSON + products.html).
5. **FIX-5 (TS-L4-03):** `/#pathways` → `/#tracks` in the webapp (/profession, /profession/success).
6. **FIX-6 (TS-L4-02):** `demo.html#missdesk` → `#missdeck` in app/profile.html.
7. **FIX-7 (TS-L4-04):** re-verify the Wayback snapshot once; repoint if dead.

## Tier Funnel Check fix list — cross-reference (NOT duplicated)

All 7 pending items (A1/A2/A3/B1/B2/C1/C2) were re-checked against the current code and surfaces during this sweep: **each remains accurately described, and none is re-reported here as a new finding.** The in-flight RR-L15-02 diff does not touch `BuyButton.tsx` or `lib/checkout.ts`, so the tier list's premises hold. One scope correction: **C2 (2 app links to /driver-operator.html) is a subset of TS-L4-01 (23 instances / 11 paths)** — C2 should be executed at the widened scope in FIX-1, not as originally written.

## Carried hard-gate items (sitting — listed, not findings)

- Production confirm-email setting proof + real confirmation-email delivery on the production project.
- Real password-reset email delivery, end-to-end, on production. (Dev-side evidence: the built-in Supabase mailer hit its hourly send cap — 429 `over_email_send_rate_limit` — at sweep-test volume. Production needs custom SMTP or verified quota headroom before this proof can mean anything.)
- Refresh-token reuse detection (inconclusive on dev due to connection resets) — fold into the sitting auth proof.
- The remainder of the sitting hard gate stands as recorded (production vault-key proof, production account-deletion proof, live-key tutor proofs, NVDA/VoiceOver human walk, manager sign-off) — not re-litigated here.

## Method & evidence notes

- Read-only throughout: no file edits, no builds, no deploys. Working tree observed at 6b6f4f5 + uncommitted RR-L15-02 changes (globals.css, sim/system pages, QuizEngine.tsx, store.server.ts, types.ts, plus untracked run-state files, migration 0008, /api/runs).
- Auth: dev project `imautqjkwvabsmsvovqa` only. API keys were fetched via the Supabase management helper into chmod-600 temp files, never printed, and shredded after use. Test account `trustsweep.pd.test20261018@gmail.com` was deleted via the Admin API (delete 200; verify 404). Note: GoTrue rejects `example.com` addresses (`email_address_invalid`) — irrelevant to production.
- Census scripts and raw outputs were kept under /tmp/trustsweep/ during the sweep (ephemeral).
