# Trust Fix Loop — Results — 2026-10-18

**Source:** `hidden_files/Trust Sweep - Results - 2026-10-18.md` (7 findings: 3 S3 · 4 S4).
**Scope of this loop:** the four findings NOT already closed by the Tier Funnel Fix Loop — TS-L3-01, TS-L3-02, TS-L5-01, TS-L4-04 — plus the records rider. TS-L4-01/02/03 landed in the tier loop at widened scope (27 links) and were NOT redone here.
**Tree:** started at HEAD `ab83685` (pipeline FULL GREEN), the only build in the tree throughout.

---

## TS-L3-01 (S3) — Duplicate-signup false state → FIXED

**Was:** signing up with an already-registered email returned GoTrue's obfuscated success object, and the app showed "Your account is created — one step left. We sent a confirmation link…" — both false: no new account, and no email is ever sent.

**Fix:**
- `webapp/lib/auth.supabase.ts` — `supabaseBackend.signUp` now detects the obfuscated response (`data.user.identities` is an empty array) and returns a distinct `alreadyRegistered: true` result (no session, `needsConfirmation: false`), with the detection commented in place.
- `webapp/lib/auth.tsx` — `SignUpResult` gains `alreadyRegistered?: boolean`; the provider's signUp returns it (signed-out state applied) BEFORE the needsConfirmation branch, so the false confirm state is unreachable for a duplicate.
- `webapp/app/signup/page.tsx` — new already-have-an-account state: "You already have an account — {email} already has an account, so no new account was created, and no confirmation email was sent. Log in with your password — or reset your password if you've forgotten it," with a **Go to log in** button (return-to-buy `next` preserved), a **Reset it here** link to /forgot-password, and a resend-confirmation control (for the signed-up-but-never-confirmed case, via TS-L3-02's component).

**Enumeration note:** the already-registered state triggers only for the caller's own submitted email, matching GoTrue's own obfuscated-response behavior; nothing new is revealed to anyone about any address but the one they just typed.

**Proof (dev project `imautqjkwvabsmsvovqa`, live GoTrue, via `scripts/trustfix-audit.mjs`):**
- Admin-created a confirmed user, then called the compiled backend's signUp with the same email → `alreadyRegistered === true`, `needsConfirmation === false`, `session === null`. ✅
- The confirmed account still signs in normally afterwards. ✅
- Cleanup asserted: all test users deleted via the Admin API; dev project holds zero trustfix test users. ✅
- **Honest limit:** a live FRESH signup through the backend could not be completed during the proof — the dev project's built-in mailer is at its hourly send cap ("email rate limit exceeded"), so GoTrue refused the fresh signup before returning a user object. The fresh flow is unchanged by construction (the new branch fires only on an empty `identities` array, which a fresh signup never returns — it carries the new identity; the Trust Sweep observed the fresh-signup path on this project earlier the same day) and by the unit contract in the audit script. A live fresh-signup proof belongs with the sitting's production email verification (see the rider below), where the mailer is production-configured.

## TS-L3-02 (S3) — Sign-in error mapping + resend confirmation → FIXED

**Was:** `lib/auth.tsx` swallowed every Supabase sign-in error into "Sign-in failed. Try again." — including `email_not_confirmed`, whose user looped with no explanation and no resend path anywhere in the app.

**Fix:**
- `webapp/lib/auth.supabase.ts` — new `AuthApiError` (an Error carrying GoTrue's `code`), `signInErrorCopy(code)`, and `resendErrorCopy(code)`. `signIn` now throws AuthApiError with the mapped copy instead of a bare message:
  - `invalid_credentials` → "Email or password didn't match. Check both and try again." (the friendly string that already existed in dev mode)
  - `email_not_confirmed` → "Confirm your email first — check your inbox for the confirmation link we sent when you signed up. If it's not there, resend it below."
  - `over_request_rate_limit` → "Too many sign-in attempts just now — wait a minute, then try again."
  - anything else → "Sign-in failed. Try again."
- `webapp/lib/auth.tsx` — signIn passes AuthApiError copy through (duck-typed on `.code`); for `email_not_confirmed` it also returns `unconfirmedEmail`. New context method `resendConfirmation(email)` (Supabase: backend call; dev mode: an explanatory error — dev accounts are confirmed automatically, so nothing pretends to send).
- `webapp/lib/auth.supabase.ts` — new backend `resendConfirmation` wired to GoTrue's resend (`sb.auth.resend({ type: "signup", email })`, i.e. POST /auth/v1/resend); failures throw AuthApiError with resend copy — the hourly-cap case (`over_email_send_rate_limit`) names the wait and the spam folder instead of pretending another send will help.
- `webapp/components/ResendConfirmation.tsx` (new) — button + honest result states, used in three places: **login page** (renders only when sign-in failed as unconfirmed, for that address), **signup confirmation state** ("No email in a few minutes? Check spam — or resend it:"), and **signup already-registered state** ("Signed up before but never clicked the confirmation link? Resend it:"). No auth state is a dead end: each names what happened and the next action.

**Enumeration safety — preserved and proven:** wrong-password and unknown-email sign-ins return the identical code AND byte-identical message; the forgot-password anti-enumeration copy is untouched; resend is offered only for an address the user themselves just submitted.

**Proof (dev project, live GoTrue, via `scripts/trustfix-audit.mjs`):**
- Unit: all copy mappings asserted exactly; AuthApiError carries its code; static checks pin the page wiring (signup branches on `res.alreadyRegistered`, resend present in both signup end states, login renders the resend only on `unconfirmedEmail`, component calls `resendConfirmation(email)`). ✅
- Wrong password → typed `invalid_credentials` with the friendly message; unknown email → identical code + message. ✅
- Unconfirmed account + correct password → typed `email_not_confirmed` whose message names the cause and the resend next step. ✅
- **Resend, honestly capped:** the resend call reached GoTrue and was refused by the dev mailer's hourly cap — GoTrue's typed `over_email_send_rate_limit` — and the backend translated it to the cap copy. The wiring is therefore proven against the API's real response; a successful *send* could not be proven on dev because the built-in mailer is capped at test volume. That successful-send proof is exactly what the records rider below adds to the sitting hard gate for production. ✅ (wiring) / carried (live send → sitting)

## TS-L5-01 (S4) — "Save 45%" → "Save 47%" → FIXED (7 printed instances)

All-Access: list $948 → $499 = $449 saved = **47.36%**. Every printed instance corrected to 47%:
1. `tmp-build/buy_gen.py` — buy.html catalog JSON blurb: "Save 47% versus list." (regenerates `files/site/buy.html`; build-tooling copy synced, cmp-clean)
2. `tmp-build/gen_certs.py` — the sample-report footer on all six cert pages: "All-Access saves 47%" (build-tooling copy synced, cmp-clean)
3. `files/site/products.html` — bundles intro: "and All-Access saves 47%."
4. `files/site/products.html` — All-Access card: "Save $449 (47%)" (the $449 was always right; only the percent was wrong)
5. `files/app/pricing.html` — "and All-Access saves 47%."
6. `files/app/tests.html` — pricing-math expectation text: "All-Access $499/−47%"
7. `webapp/app/cert/[slug]/page.tsx` — "Bundles save up to 47%" (the identical-class instance the census found beyond the sweep's two: the deepest bundle saving IS All-Access at 47.36%, so "up to 45%" misstated the same figure)

Post-pipeline verification: zero residual "45%" All-Access claims on any baked view or source surface; the corrected 47% renders across visitor/member baked views (products ×2, all six cert pages, buy).

**Family spot-check (computed, this loop):** Guides Bundle $36/$118 = 30.5% → printed 30% · Systems Bundle $79/$198 = 39.9% → printed 40% · Career Track $129/$316 = 40.8% → printed 40% · Crew-5 save $150 exact (5×$99 − $345) · Crew-10 save $401 exact (10×$99 − $589) · Voucher Bundle save $33 exact ($262 − $229) · fi1 staged-vs-Track "saves $49" exact ($236 − $187). All within rounding distance of the true figure and consistent with the Trust Sweep's line-by-line trace — **All-Access was the only miscompute; no second error found.**
**Observed, deliberately NOT edited:** two internal records still mention "−45%" — `files/Catalog Roadmap.md` (a dated Oct 15, 2026 pricing-update note, historical record alongside other since-superseded figures) and `files/Grand Consensus Audit - Charter - 2026-10-17.md` (the "−45% class" as a check-category name). Neither is a customer surface or printed claim; editing dated records would falsify them. Finder lane may rule otherwise.

## TS-L4-04 (S4) — Wayback USFA link → DEAD; link REMOVED cleanly

**Re-verification (this loop):**
- The linked snapshot (`web.archive.org/web/20230101031410/https://www.usfa.fema.gov/nfa/coffee-break/`): the Wayback availability API — the archive's own index — returns NO snapshot at or near the linked timestamp for that URL (closest indexed capture: 2014), which is consistent with the Trust Sweep's one clean **HTTP 404** observation from web.archive.org for this exact URL. (A direct fetch this loop died at the network level and is counted as evidence of nothing.)
- The live original is also gone: `https://www.usfa.fema.gov/nfa/coffee-break/` returns **HTTP 404** today, and no current live USFA Coffee Break index page could be found — the series survives as scattered bulletin PDFs in other archives (UNT CyberCemetery, EPA NRT), with no verified live collection page to repoint to.
- A 2014 Wayback snapshot of the page does exist in the index, but it predates years of the series and its own outbound links are 2014-era captures — repointing to it would swap a dead link for a materially staler one.

**Disposition: REMOVED.** In `files/app/departments.html`, the USFA Coffee Break Training card no longer links out: "The bulletin archive is a drill-topic quarry." — the descriptive text stands on its own, no placeholder, no dead target. (The card's claim is about the bulletins, which exist; it simply no longer sends the reader anywhere.)

## Records rider — Launch Tap-Through Pack hard gate → ADDED

`files/Launch Tap-Through Pack - 2026-10-17.md`, hard-gate area (immediately after the A1 account-before-buy BLOCKING item), a new ⛔ BLOCKING item — **production email verification**: "Production email verification: confirm-email setting ON + real confirmation email received + real reset email received end-to-end + production send quota/SMTP headroom verified (the built-in mailer capped at test volume on dev — TS finding)." — expanded with the how: real-inbox signup confirmation + link sign-in, real reset email + completed reset, and quota/SMTP headroom confirmed for launch volume, citing the dev cap evidence (429 `over_email_send_rate_limit` under sweep-test volume). This rider also carries the two live-send proofs TS-L3-01/02 could not complete against the capped dev mailer (fresh-signup confirmation delivery; a successful resend send).

## Verification battery

- `scripts/trustfix-audit.mjs` (new): UNIT 13/13 + LIVE dev-GoTrue proofs — **ALL GREEN** (with the two cap recordings above).
- Pipeline `build_all.py`: **BUILD OK — all suites green** (generators → qa → app tests → bake F1/F3 guards → baked a11y 154 pages → ZIPs); baked views verified carrying the 47% corrections and the unlinked departments card text.
- Webapp `npm run build`: green. `npm run lint`: clean.
- Standing audits: tei **106/106** · tutor **74/74** · voucher **22/22** · account-deletion **39/39** · runstate **52/52** · retention **ALL GREEN** · missdeck **ALL GREEN**. One honest note: the tutor audit's first run this loop reported 72/74, failing E3 ("provider calls for the day = cap (got 0)") and F2 ("qotd cache row exists") — both are reads of the persistent `.devdb-tutor.json` taken immediately after server writes, on a run that followed a killed batch process; the identical audit re-run clean passed 74/74 with no code change in between. Recorded as a store-flush timing flake in the audit's read path, not a product defect — no tutor/store code was touched by this loop (zero file overlap).

## Commits

- `c2330b4` — TS-L3-01/02 auth: `webapp/lib/auth.supabase.ts`, `webapp/lib/auth.tsx`, `webapp/app/login/page.tsx`, `webapp/app/signup/page.tsx`, `webapp/components/ResendConfirmation.tsx` (new), `webapp/scripts/trustfix-audit.mjs` (new).
- `29a78bd` — TS-L5-01 pricing text: generators (`hidden_files/build-tooling/buy_gen.py`, `gen_certs.py` — synced from `~/workspace/tmp-build`, cmp-clean), `files/site/products.html`, `files/app/pricing.html`, `files/app/tests.html`, `webapp/app/cert/[slug]/page.tsx`, + the pipeline-regenerated site pages (`buy.html` + six cert pages).
- `a3cf3ff` — TS-L4-04: `files/app/departments.html` (Wayback link removed).
- The records commit (Tap-Through Pack rider + this file) follows as the next commit on top; its hash is in the loop's report to the Coordinator. Working tree left clean of this loop's files (parent-side modifications — Desk Team.md, desk logs, brand files — were pre-existing and untouched).

---

## FINDER RECHECK — Oct 18, 2026 (independent lane; baseline HEAD 5ad7fa9)

Verified from the artifacts (source code, baked views, the fix commits) — not from the builder's summaries above. Read-only; no edits, no builds. (The live dev-GoTrue proofs were not re-run: they mutate a shared dev project and the two mailer-cap carries belong to the sitting hard gate, as the rider below already records.)

- **TS-L3-01 — CONFIRMED.** Copy read verbatim in `webapp/app/signup/page.tsx` (already-registered state): "You already have an account — **{email}** already has an account — so no new account was created, and no confirmation email was sent. Log in with your password … — or reset your password if you've forgotten it." Buttons: **Go to log in** (return-to-buy `next` preserved via `authHref`), **Reset it here** → /forgot-password, plus the resend control for the never-confirmed case. Every clause is truthful — no account was created, no email was sent, and both named actions exist on the page. Detection: `supabaseBackend.signUp` branches on `Array.isArray(data.user.identities) && data.user.identities.length === 0` and **only** there — a fresh signup returns its new identity (non-empty array), so the branch cannot fire for one; the result is `session: null, needsConfirmation: false, alreadyRegistered: true`. In `lib/auth.tsx` the provider returns `alreadyRegistered` **before** the needsConfirmation branch (signed-out state applied first), so the false "we sent a confirmation link" state is unreachable for a duplicate.
- **TS-L3-02 — CONFIRMED.** `signInErrorCopy` in `lib/auth.supabase.ts` covers the required map, each with cause + next step: `invalid_credentials` → "Email or password didn't match. Check both and try again." · `email_not_confirmed` → "Confirm your email first — check your inbox for the confirmation link we sent when you signed up. If it's not there, resend it below." · `over_request_rate_limit` → "Too many sign-in attempts just now — wait a minute, then try again." · default → "Sign-in failed. Try again." `signIn` throws `AuthApiError` carrying GoTrue's `code`; `lib/auth.tsx` passes the mapped copy through (duck-typed on `.code`) and returns `unconfirmedEmail` only for `email_not_confirmed`. `resendErrorCopy` covers `over_email_send_rate_limit` with the name-the-wait copy (+ spam folder) and an honest default with the HereToHelp fallback. **Resend reachable in all three states**, verified in the pages: login renders `<ResendConfirmation email={unconfirmedEmail}>` only after an unconfirmed failure; signup confirmation state includes it ("No email in a few minutes? Check spam — or resend it:"); signup already-registered state includes it ("Signed up before but never clicked the confirmation link? Resend it:"). The component calls `resendConfirmation(email)` → `sb.auth.resend({type:"signup"})`; dev mode answers with an explanatory error instead of pretending to send. **Enumeration safety intact in the code paths:** copy is keyed on the error code only — wrong-password and unknown-email both arrive as `invalid_credentials` and render the identical string; the resend is offered only for an address the user themselves just submitted; the forgot-password anti-enumeration copy is untouched (commit c2330b4 touched exactly the 6 files this record lists — no forgot-password file among them).
- **TS-L5-01 — CONFIRMED.** Full-bake census for `45%` across visitor/member/plus/app: **zero residual All-Access claims**. Every hit classified: (1) EMT sample question answer options ("27% / 18% / 36% / 45%", rule-of-nines) in `emt.html` ×3 tiers + `app/diagdata.js` — exam content, not a claim; (2) the heat-gradient stop `#B3271E 45%` in `styles.css` — CSS, not a claim; (3) one test-fixture string in `files/app/checks.js` — the All-Access check is still *named* "saves ~45% (47.3%, as published)" (assertion enforces ≥46%; the name self-corrects). Item (3) is internal QA tooling, not a printed claim, and is folded into defect **RC-1** in the Tier Funnel recheck (same file, same return loop). The corrected figure renders: baked `products.html` "and All-Access saves 47%" + "Save $449 (47%)", the sample-report footer "All-Access saves 47%" on the baked cert pages. The two historical-record instances are confirmed in place and internal-only: `files/Catalog Roadmap.md` (1 × "−45%", a dated Oct 15 pricing note) and `files/Grand Consensus Audit - Charter - 2026-10-17.md` (1 × "−45%", a check-category name) — neither is a customer surface and neither string appears in any bake. **This lane concurs: dated records stay unedited.**
- **TS-L4-04 — CONFIRMED.** Zero `web.archive.org` / wayback references in **all four** baked views (visitor/member/plus/app). Source card (`files/app/departments.html`): "USFA Coffee Break Training" — "The bulletin archive is a drill-topic quarry." stands as the card's closing text with **no anchor, no placeholder, no dead target**; the card reads complete without the link. Baked app `departments.html` carries the unlinked text and zero `coffee-break` URLs (the remaining `usfa` hits are the other cards' live NFA links, untouched and correct).

### Standing battery — re-run by this lane, OBSERVED counts

tei **106 passed, 0 failed** · tutor **74 passed, 0 failed** (clean on the first run for this lane — the store-flush flake noted above did not recur) · voucher **22 passed, 0 failed** · account-deletion **39 passed, 0 failed** · runstate **52 passed, 0 failed** · retention **ALL GREEN** · missdeck **ALL GREEN**.

**Trust loop verdict: 4/4 items CONFIRMED.** One shared hygiene defect (RC-1, test-fixture strings in `files/app/checks.js`) is recorded in the Tier Funnel Fix Loop recheck and covers this loop's checks.js instance.
