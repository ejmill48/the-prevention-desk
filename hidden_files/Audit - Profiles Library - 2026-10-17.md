# Audit — Profiles & Library UX — 2026-10-17

**Team:** Profiles & Library UX (audit only — no shared sources edited).
**Surfaces walked:** webapp (`webapp/` — /signup, /login, /profile, lib/auth*, lib/entitlements*, supabase/migrations/0001_init.sql), static site (`files/site/profile.html`, `members.html`), static app (`files/app/profile.html`, `library.html`, `app.js` PDStore/PDLib/PDReadiness).
**Method:** code-level walk of every flow (no live Supabase project exists yet — production-mode findings are from the code paths themselves, marked as such).

## Score: 5.5 / 10

| Slice | Score | One line |
|---|---|---|
| Profiles | **3 / 5** | Creation works end-to-end in dev mode with clean validation, and the status label is honestly computed — but there is no password reset, the email-confirmation path is unhandled, and signup never asks the one question our own members page promises it asks. |
| Library | **2.5 / 5** | The static site's library is genuinely straightforward. The webapp's — the surface that will hold real paying accounts — is a receipt list with nothing openable on it. |

**Library verdict, one line:** On the static site the library is straightforward; on the webapp it is not yet a library at all — it lists what you own and gives you no way to open any of it.

---

## 1. Profile creation — surface by surface

### 1.1 Webapp (the real account system at launch)

**What works (verified in code):**
- Signup (`app/signup/page.tsx`): name + email + password + confirm. Client validation: password ≥ 8 chars, confirm-match, both with plain-language errors; busy state on the button; success routes straight to /profile. Dev backend (`lib/store.ts` DevLocalStore) enforces duplicate-email with a clear error ("An account with that email already exists."), normalizes email case, and creates the profile row in the same step.
- Production path (`lib/auth.supabase.ts`): Supabase Auth owns passwords (hashed by the provider, never in our DB); the `on_auth_user_created` trigger creates the `profiles` row (0001_init.sql); RLS restricts profile read/update to the owner. Display name is written from signup metadata.
- Profile edit (`app/profile/page.tsx`): display name + target-cert checkboxes (all six, in Eric's cert order, with per-track accent dots) save through `updateProfile` in both backends, with an explicit success/error line. Form re-syncs from the stored profile on change (adjust-during-render pattern keyed on id+updatedAt) — no stale-form overwrite bug found.
- Status label: `memberLabel()` in `lib/entitlements.ts` computes FREE MEMBER / PAID MEMBER / PLUS purely from active entitlements; the schema header and the profile page both honor "never hand-set." Badge + tier line agree, and PLUS shows its exact expiry date ("PLUS active through … · rate locked"). This part is genuinely good.
- Visitor state of /profile is a proper sales page (what a free account does, two CTAs), not a dead end. Sign-out exists in AuthNav; signed-out header offers Log in / Join free.

**What breaks or confuses — BLOCKERS:**

- **B3 — No password reset exists anywhere.** Grep across `app/`, `components/`, `lib/`: no `resetPasswordForEmail`, no reset route, no "forgot password" link on /login. A locked-out member at 10pm has exactly one path: email support and wait. For a store selling $59–$499 products into accounts that hold the purchases, this is a launch blocker, not a nicety. (Supabase supports the flow natively; this is a page + wiring job, est. small.)
- **B4 — Email-confirmation signup path is unhandled, and the display-name write can fail silently.** If the Supabase project keeps the default "confirm email" setting, `signUp` returns a user with **no session**. The code then: (a) tries `profiles.update({display_name})` with no session — RLS denies it and the returned error is never checked, so the name the user just typed is silently dropped; (b) `loadSession()` returns null and the fallback returns a user object with `profile: null`; (c) the client treats signup as success and routes to /profile, where the visitor is "signed in" only until the first reload — then they are logged out, with no "check your inbox to confirm" message anywhere in the flow. First real signup at the launch sitting can appear to work and then evaporate. Fix is one of: disable email confirmation in the project settings (document it as a sitting step), or handle the no-session branch with a confirm-your-email state. Either must be decided before the sitting, not discovered during it.
- **B5 — Signup never asks the target cert, contradicting our own copy.** `files/site/members.html` ("How membership works") promises: "When you sign up, we ask one question — which exam are you taking? — so your emails match your exam." The webapp signup form has no cert question; target certs exist only as an optional profile edit most users will never find. Consequences beyond the copy lie: the welcome email sequence can't segment, and the profile's personalization (and later the AI Tutor's scoping) starts empty. One required-ish picker on the signup form (or a first-run step on /profile) closes it.

**Non-blocker findings:**
- No terms/privacy acceptance or link on the signup form (the static site has legal.html; the webapp form shows nothing). For accounts + payments + an AI tutor that reads study history, add the one-line consent under the button before launch.
- No change-password, change-email, or delete-account path anywhere. Change-password is the one a real user will ask for first; deletion is baseline hygiene for an account that stores study data ("Forget me" expectation). Post-launch acceptable for email-change/delete; change-password should ride with the B3 reset work.
- Display name is `required` at signup but can be blanked later in profile edit (trims to empty) — header/profile fall back to email gracefully, so this is cosmetic only.
- Login error in Supabase mode surfaces the provider's raw message (`error.message` rethrown) — acceptable, but wording will be Supabase's, not the Desk's plain voice. Dev mode's message is in-voice. Low.
- No show-password toggle on either form. Low (phone typos are the #1 self-inflicted login failure; a toggle is a one-hour kindness).

### 1.2 Static site profile (`files/site/profile.html`)

A **preview, and honestly labeled as one**: the signup button reveals "Accounts open the day the store launches — this preview shows exactly how signup will work," edits show "Saved. (In this preview your edits are shown, not stored…)." As a pre-launch artifact this is correct behavior — nothing pretends to persist. The member-state library (see §2) is backed by real localStorage (`pd_lib_*`, `pd_diag_*`, `pd_calc_*` read by the profile's own script), so demos of diagnostics/worksheets genuinely render.
Risk to note for launch day: this page and the webapp /profile are two different "My Profile" homes with different depths (the static one is richer). When the domain goes live on the webapp, the static profile must redirect or be retired, or returning members will land on the demo and conclude their account is gone.

### 1.3 Static app profile (`files/app/profile.html`)

Same preview model as the site (Alex Carter sample member, edits shown not stored, tier switcher at top: Visitor / Free Member / PLUS Member). There is **no real account creation in the app at all** — accounts live in the webapp; the app is an on-device demo (PDStore) with a profile-shaped showcase. For a PWA that will be wrapped for Google Play, the profile page's job is to hand off to the webapp account; today it never says that — a user who "creates an account" in the app preview has created nothing and isn't told where the real account lives. Low pre-launch (the hosted-app refresh is already an owed item), but the handoff line ("Your account lives at thepreventiondesk.com — this app signs in with it at launch") should be written before the app ships.
The tier switcher itself is honest in a demo and useful for evaluation; in a shipped app it must not survive as a user-facing control labeled "Preview this page as" without the word DEMO doing more work — a tired user will tap PLUS, see unlocked shelves, and believe they have PLUS.

### 1.4 The pd_sb_token quirk — UX cost judgment

Mechanism (from `lib/cookies.ts` + `lib/entitlements.server.ts`): the browser mirrors the Supabase access token into the `pd_sb_token` cookie (30-day cookie); the JWT itself lives ~1 hour and is refreshed by the client, whose auth listener re-syncs the cookie. A returning member whose client hasn't yet refreshed/synced on first load presents an expired token; `getServerAccess()` verifies it, fails, and returns a signed-out visitor — server-gated pages (Exam System, Sim, QOTD archive, Kit) show locked. It fails closed (security-correct) and self-heals on reload once the client syncs the fresh token.

**UX cost: moderate-high, and concentrated on the worst possible user at the worst possible moment.** It does not hit visitors or casual free members (their content is client-side). It hits *paying* members returning after a gap, landing directly on a gated page with study intent — and it is made worse by an inconsistency: the profile page (client-loaded) will correctly show "PAID MEMBER — you own X" while the practice page insists they're locked. To a tired firefighter that does not read as "session refreshing"; it reads as "my purchase disappeared." Expect support email + refund risk from exactly the customers who paid most.
**Judgment:** not acceptable to ship silently; acceptable to ship only with (a) locked-state copy on gated pages that names the fix ("Still signed in? Reload once — your purchase is safe on your profile"), and ideally (b) the real fix — gated pages detect a live client session + server-locked state and refresh-and-retry once before rendering the lock. Recommend (b) be attempted in the integration phase and (a) ship regardless as the fallback.

---

## 2. Library walk, per tier, per surface

### 2.1 Webapp — the launch library (weakest surface audited)

There is **no /library route**. The library is one card on /profile titled "What you have." What each tier actually gets there:

- **Visitor:** /profile is a signup pitch — correct and clear.
- **Free member:** the card is an empty-state *paragraph*: "Your free shelf: the starter library, every 15-question sample, the games, and the daily question." Nothing in it is a link. The free member cannot open a single item from their "library" — the samples live on cert pages, and no pointer says so. The landing page and FAQ meanwhile promise the free member "the 15-question sample pack for every certification, **in your library**" and "your diagnostics + saved worksheets." The promise and the shelf do not match.
- **Packet owner:** owned products render as a **text list** — name, "Owned — never expires" / expiry. There is no Open / Study / Resume action on any of them. The single exception proves the rule: the FI-II Exam Room Kit row carries "Open your Exam Room Kit concierge layer →". A FI-II Guide owner who just paid $59 lands on their profile after login and faces a receipt. To actually study they must already know the route: cert bar → cert page → find the practice/system button.
- **PLUS member:** same list problem, plus the PLUS shelf items (Exam Sim, QOTD archive, archives) are not linked from the profile at all — the QOTD archive link appears only inside the *upsell* card shown to non-PLUS users. The people who paid for the archive get no door to it on their own profile.

**Tap count, login → studying (webapp):** login submit → auto-land /profile (1) → *no study action exists* → cert-bar tap (2) → cert page → scroll → system/sample button (3, plus hunting). Best case 3 taps with prior knowledge; for a first-time buyer it is effectively "figure it out." Compare the static site profile: sample items link straight to `cert.html#sampleplay` — 1 tap from profile to playing.

- **B1 — Owned packets have no open/study links on the webapp profile (Kit excepted).** The library fails its one job on the surface that matters. Fix shape (for the build team, not this audit): each owned row gets the action its product implies — Guide → its study view, System → `/practice/[cert]/system`, bundle → its components, PLUS → Sim + archive links; free shelf gets the six sample links. This is the single highest-value library fix in the audit.
- **B2 — Saved diagnostics are invisible on the webapp.** The practice engine's save gate writes `pd_diag_<cert>` / `pd_lib_<cert>` to **localStorage** (`components/QuizEngine.tsx`) and announces "Report saved to your library." Nothing anywhere reads those keys back for display — grep confirms QuizEngine is the only reader, for its own end-screen state. There is no My Diagnostics list on the webapp profile, so the saved report a member was promised cannot be viewed, and it dies with the browser's storage. (The static site profile *does* render saved diagnostics from the same key family — the webapp is behind its own static sibling.) The schema already has `attempts` / `attempt_answers` tables with domain_scores; nothing writes to them yet.
- **Voucher bundle owner:** the EMT Voucher Bundle's centerpiece — the NREMT code that "lives in your library permanently" per the sales copy — has no display/reveal surface on the profile (the reveal UI is a known, separately-tracked sitting-phase build; flagged here because from the library chair it is the same hole as B1: an owned thing with no door).

Minor: the free-member empty state says "Anything you buy lands here permanently" — PLUS terms expire, and the list itself shows expiry dates correctly one state later. One word ("lands here — packets permanently") fixes the only inaccurate sentence on the page.

### 2.2 Static site — the model library (best surface audited)

`files/site/profile.html` member state is what a library should look like:
- **Starter shelf** — all six sample packs (each linked to its cert page's playable sample), flashcards, games, glossary, study plan — labeled "yours, free."
- **My diagnostics** and **Saved worksheets** sections with *actionable empty states*: "No diagnostics saved yet — finish any free sample pack on its certification page and save the report; it lands here." That sentence teaches the loop. Saved items genuinely render (localStorage-backed).
- **Your packets** — explicit "none yet" + where purchases will live + Browse packets link.
- **PLUS shelf** — Exam Sim best score, full decks, QOTD archive, puzzle archive, labeled as a shelf with its term.
- Progress furniture on the same page: Member Sprint best, QOTD streak — small, concrete, earned numbers.
Weaknesses: it's a preview (nothing persists server-side — by design, labeled); demo scores (Sprint 19/25, streak 6, Sim "scaled 78") are sample-member data, clearly footnoted ("Alex Carter is a sample member so you can see the layout"). Honest. **This page is the design the webapp library should be rebuilt to match.**

### 2.3 Static app — rich content, two library homes, one mega-page

- `files/app/profile.html` embeds a full "📚 My Library" (Diagnostics / Starter shelf / PLUS shelf / Packets shelf) *and* the app has a separate `library.html` — **two library homes** with overlapping but not identical shelves. A user who learns one will be confused by the other.
- `library.html` itself is a **mega-page**: free tips, six sample packs, BYOB pitch, both kits, all three calculators, the members-only area, glossary, PLUS shelf, Prevention Updates, FAQ, and About — 260+ text blocks on one scroll. The shelves inside it are well-labeled (🔒 locknotes name exactly what membership unlocks; "Free · in your library" badges are consistent; saved packs genuinely persist via PDLib and buttons flip to "✓ In your library"), but a tired user looking for "my stuff" must wade through marketing, updates, and FAQ to find it. The library works; it is not *straightforward*.
- On-device data is real and well-built: PDStore keeps runs, per-domain results, misses, QOTD streak, saved packs, diagnostics (one per cert, latest wins), worksheets — all local, all wiped if the browser/PWA data goes. Nothing syncs to the webapp account, so a member's app streak ≠ site streak ≠ webapp state. Three surfaces, three separate local stores (site `pd_*`, app PDStore, webapp flags) — the fragmentation is invisible until a user switches devices and loses their history. Known architectural debt; the fix direction is the webapp account as the store of record post-launch.

### 2.4 Is it straightforward for a tired firefighter on a phone at 10pm?

- **Static site:** Yes. Shelves are named in plain words, empty states say what to do next, one tap from profile to playing a sample.
- **App:** Mostly — once you know Library is the everything page and Profile also has shelves; the first night, no.
- **Webapp:** No. The page a buyer lands on after login lists their purchases as text and offers no way to open them. At 10pm, that buyer emails support or asks for a refund. B1 is the fix that changes this verdict.

---

## 3. Unique profile additions — top 5 (ranked)

Standing constraints honored: no public leaderboards (removed by Eric's ruling), no fabricated social proof of any kind; everything below is computed from the member's *own* real data.

### #1 — Target exam date + countdown that re-paces the plan ⭐ launch
Add `exam_date` per target cert to the profile. The profile header becomes a countdown ("Exam 67 — 23 days out"), and the Desk Check + study plan re-pace against it: at 30+ days, build domains in order; inside 14 days, weakest-domain drills + a full Sim; inside 7, Tab & Find + exam-day checklist. **Value:** the single feature that turns a profile from a settings page into a coach, and the strongest reason to come back tomorrow — every competitor profile we audited against is a receipt; none of them know your date. It also feeds the AI Tutor (Ask the Desk scopes its coaching to days-remaining) and the Exam Room checklist (#4). **Build: M** (field + countdown card + pace rules are S; regenerating per-user plan pacing is the M part). **Launch:** ship the field + countdown + static pace bands at launch; auto-regenerated plans are backlog.

### #2 — Desk Check history & trend
Profile card showing the readiness verdict over time: last-3 average trend, per-domain mastery bars, verdict history ("Close — one domain is dragging" → this week's). The `attempts` table (with `domain_scores`) already exists in the schema for exactly this; the static app already computes the verdict on-device (PDReadiness) — the webapp just never writes or displays attempts. **Value:** proof-of-progress is the retention engine and the honest answer to "is this working?" — with zero fabricated claims, because it's the student's own numbers. Also the natural home for the currently invisible saved diagnostics (fixes B2's promise). **Build: M** (write attempts from the grade route + one profile card). **Launch:** strongly recommended for launch if the attempts write lands with the tutor build; otherwise first post-launch item — but B2 must be fixed either way, and this is the fix.

### #3 — The Ladder Map
A per-family visual ladder on the profile: FF-I → FF-II · FI-I → FI-II → (CFPS) · CFI-I (pipeline) → CFI (1030) · EMT, with each rung marked *Owned / Working toward (your target) / Next — owner price $39* using the entitlements + target_certs already stored. Nobody else in this niche shows a candidate their whole prevention career on one card, and the Desk's catalog is built as a ladder — the profile should look like the business model. **Value:** orientation for the user + the owner-ladder upgrade path becomes visible at the exact moment of pride (right after a pass or a good run). **Build: S–M** (pure render from data that already exists; no new storage). **Launch:** yes — cheapest uniqueness per hour on this list.

### #4 — "Exam Room" readiness checklist (per target cert)
A checklist card generated from data the Desk already publishes: ✅ packet owned · ✅ materials list (exact editions, from the Kit data) · ☐ books tabbed (Tab & Find plan) · ☐ exam booked (Book-your-exam steps for that cert) · ☐ voucher/ATT in hand (EMT) · ☐ exam-day checklist read. For FI-II it is literally the Exam Room Kit's concierge layer, profile-shaped; owners of the Kit see it pre-filled furthest. **Value:** converts the profile into the pre-exam mission board; unique because it is built from *our* Kit/BookExam content, not generic LMS furniture. **Build: M** (checklist state per user+cert; content data exists). **Launch:** FI-II version at launch (data already built); other certs backlog.

### #5 — Ask the Desk memory card (AI Tutor, in launch scope)
A profile panel: "What the Desk knows about your study" — the tutor's working memory made visible and *controllable*: your weakest domains (from Desk Check), your exam date (#1), the last coaching summary, and a Clear-memory control. Per the decided tiering: free members see taste-level memory, owners see their certs, PLUS sees the full coach history. **Value:** every AI product hides what it remembers; showing it — and letting the user erase it — is a trust feature no competitor has, and it makes the tutor feel continuous ("it remembered my sprinkler domain was dragging") without any creepy opacity. **Build: S** for the display card once the tutor stores its summaries (the tutor build owns the storage). **Launch:** ships with the tutor; the clear-control is part of the launch version, not a later patch.

*Honorable mention (backlog):* a **printable/shareable readiness card** (verdict + date + domains, generated from #2's data, opt-in share) — the designed-print system already exists; S build; backlog only because sharing mechanics shouldn't ride the launch. A **streak + total study-time record** is also worth having but must wait until attempts are server-side (today's streaks are per-device local and would be three different numbers on three surfaces).

---

## 4. Consolidated blockers & recommendations

**Launch blockers (profiles/library slice):**
1. **B1** — Webapp: owned products have no open/study actions on /profile (Kit excepted). The library must open what it lists. (Also covers the voucher-code reveal, separately tracked.)
2. **B2** — Webapp: saved diagnostics are announced as "saved to your library" but are viewable nowhere (localStorage flags only). Display them (see addition #2) or stop the promise — display is the right call.
3. **B3** — No password reset flow on any surface.
4. **B4** — Signup email-confirmation branch unhandled + silent display-name write failure. Decide the Supabase confirm-email setting as an explicit sitting step and handle the no-session state.
5. **B5** — Signup doesn't collect target cert despite members.html's "we ask one question" promise and the welcome sequence's segmentation need.

**Ship-with-copy (not code) mitigation:** pd_sb_token stale-token lock — locked gated pages should carry the "reload once — your purchase is safe" line from day one; attempt the refresh-retry fix in integration (see §1.4).

**Post-launch queue (from this audit):** change-password (ride with B3 work), change-email, delete-account, cross-device sync of streaks/diagnostics into the Supabase store of record, app library de-duplication (one library home), static profile retirement/redirect plan for go-live day.

## Verification & limits of this audit
- All code claims were read directly from the files cited (signup/login/profile pages, auth backends, entitlements logic, 0001_init.sql, QuizEngine save gate, site/app profile + library sources, app.js stores). Grep censuses: password-reset surface = 0 hits in webapp app/components/lib; `pd_lib_`/`pd_diag_` readers = QuizEngine only; exam-date field = none on any surface.
- Not verified (no live environment exists yet): real Supabase signup behavior under the project's actual confirm-email setting (B4 is written from the code path + Supabase defaults — the sitting must confirm the setting), and rendered layout on a device (the E2E functional team's lane).

---
## RE-SCORE — fresh verifier, 2026-10-17 (post fix-round, commit 6004446)

**New score: 9.0 / 10** (was 5.5) — **Profiles 4.5 / 5 · Library 4.5 / 5.**

Method: the running webapp was booted from a clean production build and
driven, not read. 19/19 HTTP/API checks and 35/35 browser-drive (jsdom)
checks passed. The browser drive signed up a fresh user, bought (dev
simulation) the FI-II Exam System, graded a real run through the server,
reset the password, and logged back in — every assertion below names the
drive step that proved it. Verifier-caused detour, disclosed: my first
boot reused a corrupted incremental `.next` and three pages 500'd
(client-reference-manifest invariant); the documented purge (`.next` +
`node_modules/.cache`) and clean rebuild served all pages 200. The DOM
drive ran against a `--webpack` build of the same commit (Turbopack
chunks crash jsdom on a `document.currentScript` invariant; app logic
identical, API battery run against both builds). The managed Chromium
could not be used — it blocks localhost under Local Network Access
checks despite the standard flags. Test rows created during the drive
were removed from `.devdb.json` afterward.

### Per-B verdicts

- **B1 — CLOSED.** Every owned row on /profile carries its door
  (studyLinks per product type, incl. Kit, bundles, PLUS shelf). Driven
  end-to-end: signup → simulate purchase → profile lists "ICC Fire
  Inspector II Exam System," label flips to PAID MEMBER, row carries
  "Open the Fire Inspector II Exam System →" — followed: /practice/fi2/system
  loads the practice set for the owner, not the upsell. The free shelf is
  a linked card: all six 15-Q sample links + calculators + QOTD verified
  present. Login → studying = 2 taps (login lands on /profile; the Open
  link is the second tap).
- **B2 — CLOSED.** Signed-in grade of an fi2/system run (10 answered:
  5 right / 5 wrong by construction) returned 200 with total 50,
  correct 5, 4 domain rows; the attempt persisted (read back via
  GET /api/attempts and in `.devdb.json` under the session user id);
  /profile's "My diagnostics — Desk Check history" shows it as
  "Fire Inspector II — Exam System: 5/50 (10%) · Weakest domain:
  Occupancies" plus the per-cert last-runs average line. Without the
  entitlement the same grade is 403; /api/attempts as a visitor is 401.
  One sub-item NOT driven: the on-device sample-report display
  ("Saved sample reports (kept on this device)") is code-present per
  the fix report but this walk created no `pd_diag` sample save; the
  server-graded display — the half that was impossible before — is
  fully proven. Sample runs still grade client-side by design.
- **B3 — CLOSED (dev face fully driven; real-email delivery is a sitting
  proof by design).** /login carries "Reset your password" → /forgot-password
  → dev stand-in link issued on-screen and honestly labeled as a dev
  stand-in → /reset-password validated the token and set the new password →
  login with the OLD password is rejected ("Email or password didn't
  match. Check both and try again.") → login with the NEW password lands
  on the profile. Unknown email: identical quiet outcome, NO link (no
  account enumeration). What dev mode cannot prove — the reset email
  arriving in a real inbox and the recovery-session reset under Supabase —
  is exactly sitting list item 3 in the fix report and stays open there,
  not here.
- **B4 — PARTIAL (code-complete; live proof belongs to the sitting).**
  The branch is handled: `lib/auth.tsx` maps a no-session signup to
  `needsConfirmation`, the signup page renders a dedicated "Check your
  email to finish" state (present in the shipped bundle and source), the
  silent-failure write is gone (name + certs ride signup metadata;
  migration 0003's `handle_new_user()` writes them at trigger time —
  verified on disk: metadata read + defensive cert coercion present),
  and a checked metadata backfill runs on first login. Dev mode always
  issues a session, so the no-session state itself could not be driven
  from this environment; with the project's confirm-email setting ON it
  must be re-proven at the sitting (fix report list item 2), including
  recording the setting as an explicit sitting decision — the original
  audit's demand. In dev, signup name + cert persistence is proven (B5).
- **B5 — CLOSED.** The signup form asks "Which exam are you taking?"
  (rendered in the running app), requires at least one pick, and the
  driven signup saved targetCerts=["fi2"] + the display name to the
  profile row; /profile shows the chosen exam. members.html's promise
  is now true, and the welcome sequence has its segmentation field.
- **pd_sb_token stale-token quirk — PARTIAL (implemented, live proof is
  Supabase-only).** Source-verified in the shipped code: `refreshTokenCookie`
  + the AuthProvider first-load path reloads ONCE when the mirrored token
  was stale, with a sessionStorage loop guard that clears on a fresh load
  (`lib/auth.tsx` pd_token_reloaded). Dev mode has no Supabase token, so
  the stale-token load cannot be reproduced here; it is sitting list
  item 5. The audit's fallback copy was not added (it lives in another
  stream's pages) — if the retry under-delivers in the field, that copy
  is the pre-written remedy.
- **Launch addition #1 (exam date) — SHIPPED as scoped, proven.** Field
  on /profile ("My next exam date"), persists (2026-12-15 saved to the
  profile), and the countdown renders verbatim: "⏳ Fire Inspector II —
  December 15, 2026 · 59 days out." Plan re-pacing rules remain unbuilt,
  exactly as the fix task scoped (field + display only).

### Library judgment (the tired-firefighter test, re-run)
The webapp library is no longer a receipt list. /profile reads as labeled
shelves — your packets with named doors, a PLUS shelf when applicable, a
free shelf with six one-tap sample links, and a diagnostics card in plain
words (score, date, weakest domain, trend line). A buyer at 10pm lands
from login directly on it and is studying in one more tap. Remaining
library deductions are outside B1–B5 and were already post-launch queue
in this audit: the static app still has two library homes / the
260-block library page, and cross-device sync of on-device diagnostics
arrives only when sample grading routes through the server.

### What only the live-Supabase sitting can prove (unchanged list, fix
report §"Must be re-proven"): (1) migrations 0001→0002→0003 applied in
order against real Postgres; (2) confirm-email ON signup → check-your-email
state → email link → profile shows signup name + cert (B4's live half);
(3) real-inbox password reset end-to-end; (4) attempts written via the
service role (SUPABASE_SERVICE_ROLE_KEY set) incl. attempt_answers;
(5) the stale-token single-reload on a gated page. Nothing in this
re-score claims any of those five.

### Score rationale
Profiles 4.5/5: B3 + B5 closed and driven, B4's code half closed, exam
date shipped; the half-point is the two live-only proofs (B4 branch,
token retry) that no dev environment can supply. Library 4.5/5: B1 + B2
closed and driven end-to-end; the half-point is the app-side library
duplication and on-device sample diagnostics remaining local-only, both
already post-launch queue. **5.5 → 9.0.**
