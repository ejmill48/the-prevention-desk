# Grand Consensus Audit — L10 (Profile & Library) + L11 (Payments & Store) incl. L11-L (License Enforcement) — 2026-10-17

**Auditor:** L10/L11 audit agent (Coordinator-run) · **Date:** 2026-10-17 · **Tree:** HEAD `8f46638`, clean at audit start (git status after the run: only this report added).
**READ-ONLY on product:** findings only; no product code was changed. All build/boot/probe sequences ran inside single `flock -w 1800 /tmp/pd-webapp-boot.lock` holds, sequential in the webapp tree; stale servers killed with the `next-serve[r]` bracket pattern. Dev stores were backed up before the run and restored after (audits restore their own; the wrapper restored the pre-run `.devdb.json` / `.devdb-tutor.json`).

**Charters read in full before starting:** Grand Consensus Audit Charter §2 L10, L11 incl. the L11-L amendment; `hidden_files/License Enforcement Audit and Hardening Spec - 2026-10-17.md` (incl. §(f) license text, §(g) census); `files/Refund Ops Runbook.md`; `hidden_files/Fix Loop B - Vault Key Split and Unlock Identity - 2026-10-17.md`; the payments/voucher/deletion build + cross-verification records in `hidden_files/`; `webapp/AGENTS.md`.

---

## Verdicts at a glance

| Lane | Verdict | Findings |
|---|---|---|
| L10 Profile & Library | **PASS** | 1 × S4 (observation) + named production-only residuals (not findings) |
| L11 Payments & Store | **FAIL** | 1 × S2, 1 × S3, 1 × S4 — plus capped by L11-L (below) |
| L11-L License Enforcement | **FAIL** | 1 × S2 — census criteria (1)(2)(4)(5) PASS, criterion (3) FAIL |

**Per the charter amendment, the L11-L FAIL caps L11 and L13** — L11 could not sign above FAIL on this bake even if its own findings were cleared, until L11L-1 is fixed and re-checked.

---

## L10 — Profile & Library

### Method / instruments

- Fresh sequential `npm run build` inside the flock hold → **exit 0**; `npm run lint` → **clean**.
- Three fresh boots of the production build (`next start`): dev mode (port 3199), dev + webhook-secret/variant-map (3200), simulated Supabase mode against an unreachable host (3201).
- Auditor's own probe rig (`/tmp/pd-audit-probe.mjs`): **53 checks emitted — 52 pass, 1 "fail" that is a probe-method artifact** (see L10 note A). Fresh accounts per state (visitor / free member / packet owner / PLUS) created per state via `/api/dev/register` + server-seam sessions; assertions against live responses AND the on-disk dev store.
- `scripts/account-deletion-audit.mjs` re-run by this lane: **39 passed, 0 failed** (baseline 39/39 — matches).
- Source verification for the browser-form layer (this subagent has no live browser): signup form, profile form, countdown, Mission/Marks components, reset pages read line-by-line against the chartered questions.

### What was proven

- **Visitor fails closed:** `/api/attempts` 401, `/api/app/unlock` 401, `/api/vouchers` 401, `/api/grade` system mode 403 (never 500). Free member opening `/practice/fi2/system` receives the locked upsell with **zero `answerIndex`** in the payload.
- **Profile setup (advanced):** signup requires a target exam (or an in-development-desk interest) and passes `targetCerts` into the account (`signUp` → Supabase metadata → 0003 trigger → `profiles.target_certs`; dev mirror carries the same fields). Profile form edits name / target certs / exam date; the countdown renders from `profile.examDate` with day-distance branches (future / tomorrow / today / past) — all source-verified in `app/profile/page.tsx`; the exam-date and target fields are the same state the save handler persists via `updateProfile`.
- **Status label is COMPUTED, never hand-set:** `memberLabel()` / `isPlus()` in `lib/entitlements.ts` derive FREE MEMBER / PAID MEMBER / PLUS purely from active entitlements; the profile renders the computed caps labels on the tierline ("FREE MEMBER" · "PAID MEMBER" · "PAID MEMBER — PLUS" + term expiry for PLUS) and the badge from the same computation. No stored/hand-set label exists anywhere in the seam.
- **Library shelving:** profile library lists owned entitlements with a working study door per product shape (`studyLinks`: guide → desk home, system → Exam System, kits → concierge + system, bundles → their member doors, PLUS → Sim + QOTD archive); free shelf lists all six 15-Q samples + calculators + QOTD; purchased content opens **in-account, online only** — no download path exists (see L11-L (2)). Locked paid practice renders as an upsell teaser with zero question data.
- **Attempts persist / reload; Desk Check history truthful:** owner graded a FI-II system run via `/api/grade` (200, real total) → `GET /api/attempts` returned exactly 1 row (cert `fi2`, mode `system`) → a second read returned the **same row id** (persistence across reload). Free member grading a system run = 403; PLUS grading the Sim = 200; owner-without-PLUS grading the Sim = 403.
- **Account deletion (cross-verified spec):** re-ran `scripts/account-deletion-audit.mjs` myself → **39/39 actual**. Gates (401 signed-out; 400 wrong/missing/cross-account confirmation; refused deletes leave all three stores byte-identical), happy path (200, outcome counts: 1 unrevealed voucher released, 1 revealed detached, 1 order retained anonymized; all three session cookies expired), disk completeness (session-id **and** mirror-id user/profile/entitlement/attempt rows gone; other user byte-intact; orders retained with `userId: null`, amount/status intact; tutor rows gone, shared explanation cache survives), session death + re-register (fresh id, zero attempts, voucher state `"none"` — nothing resurrects), and the configured-but-unreachable Supabase desk phase (delete fails closed, 401 before any mutation, dev DB byte-identical).
- **Adversarial — expired token on first load:** in simulated Supabase mode, a garbage/expired `pd_sb_token` → 401 on `/api/attempts` — fails closed, no data, no phantom lockout state created server-side (the client self-heal is the `auth.tsx` refresh-retry reload-once, source-verified; the live reload loop itself is a browser behavior — see residuals).
- **Adversarial — forged state in simulated Supabase mode:** hand-forged `pd_session`/`pd_ent` cookies claiming `all-access` → attempts 401, unlock 401, grade 403 — **nothing granted** (the seam never reads dev cookies in Supabase mode). Malformed / wrong-shape cookies in dev mode degrade to no-access 403, never a 500 or a grant.
- **Empty states:** fresh free account → attempts `[]`, voucher state `"none"`. Webapp Mission on zero attempts composes the honest-empty line ("No runs yet — finish any free sample and the Mission starts composing itself around your weakest domain"); Desk Marks render from real attempt evidence only (0 earned on a new account, unearned marks as outline teasers with their requirements, no pre-rendered earned marks, no placeholder streak numbers in the webapp).

### Findings

- **L10-1 (S4 — observation, static preview surface):** the baked static `profile.html` (all three preview tiers) carries the labeled sample member "Alex Carter" with illustrative figures (QOTD streak 6 days, Member Sprint best 19/25, Exam Sim "scaled 78"). It is explicitly labeled on the page ("Preview profile — Alex Carter is a sample member so you can see…", "In this preview your edits are shown, not stored"), so it does not present as a real new-account state — but a strict empty-state census over baked member pages will keep tripping on these numbers. Recorded for L2/L15 awareness; the webapp (the system of record for real accounts) is honest-empty as proven above. No fix demanded by this lane.

### Named residuals (not exercisable in this environment — stated honestly, NOT silently absorbed)

- **Password reset end-to-end:** routes render 200 (`/forgot-password`, `/reset-password`); the flow is source-complete (Supabase mode: `resetPasswordForEmail` with `redirectTo` → `/reset-password` → recovery session → `updateUser`; dev mode: one-time token against the browser-local store). The email loop itself (real inbox → link → new password → login) cannot execute without the live Supabase project + mailbox, and the dev reset is browser-local by design. **Owed proof: one live reset on the production stack at the sitting.**
- **Browser form layer:** signup/profile/countdown were verified at the server seam + source, not by driving the rendered forms (no live browser available to this subagent). The API-level lifecycle (register → entitlements → grade → history → delete) was exercised end-to-end on the fresh boot.
- **Token self-heal reload:** the expired-token first-load recovery (SDK refresh + single reload) is client behavior, source-verified in `lib/auth.tsx` / `lib/auth.supabase.ts`; the server half (fails closed, grants nothing) is probe-proven above.

### Sign-off

`L10 Profile & Library — verdict: PASS — auditor: L10/L11 audit agent (Coordinator-run) — date: 2026-10-17 — lifecycle walks: visitor / free / owner / PLUS on a fresh boot (probe rig 52 substantive checks pass) + account-deletion audit re-run 39/39; password-reset email loop + browser form layer named as production-only residuals`

---

## L11 — Payments & Store

### Method / instruments

- **Catalog parity — capture method (stated honestly):** this lane has **NO live Lemon Squeezy dashboard access**. Parity was verified from the repo's own records + code: `webapp/lib/products.ts` (37 slugs) diffed row-by-row against the LS creation table in `files/Launch Tap-Through Pack - 2026-10-17.md` §2 (the 29-row test-mode creation record), against the 0002 seed (`supabase/migrations/0002_seed_products.sql`, 37 rows), and against the sitting records (`files/Launch Sitting Checklist.md` incl. its F-20 production price read-back; `hidden_files/Fix Loop A…` flags). **Limit: the LS dashboard's current state cannot be independently re-read by this lane; where the repo's records describe the dashboard, this report says so. Live-mode variant IDs do not exist yet — they are the sitting's to capture, exactly as the charter anticipates.**
- **Webhook probes** on the fresh secret-configured boot (HMAC-SHA256 over raw body, variant map set): unsigned / bad-signature / signed grant / duplicate delivery / variant-only resolution / unmatched order / PLUS term / refund / dispute — 14 checks, **14 pass**, with disk-level assertions on `.devdb.json`.
- **Runbook-vs-code line diff:** `files/Refund Ops Runbook.md` against `app/api/webhooks/lemonsqueezy/route.ts`, `lib/store.server.ts` (grant/revoke, dev + Supabase), `lib/vouchers.server.ts`, `lib/products.ts` refundNote, `components/VoucherCard.tsx`, `app/legal/page.tsx`.
- **Voucher audit re-run by this lane:** `scripts/voucher-audit.mjs` → **22 passed, 0 failed** (baseline 22/22 — matches), incl. the reveal-path walk on the dev stack.

### Catalog parity result

- **Code catalog = 37 slugs** (18 per-cert packets + `fi2-guide-upgrade` + 12 bundles/BYOB + 3 PLUS terms + 2 crew + sprint), and the **0002 seed carries all 37 at identical names/prices** — recounted row-by-row in this audit.
- **LS creation table (§2) = 29 rows** (18 packets + owner-ladder/guides/systems/career/all-access 5 + PLUS ×3 + 2 Kits + EMT Voucher Bundle), **28 published + EMT Voucher Bundle created Draft/inactive** — every name and price in the table matches `products.ts`, including the ruled **Systems Bundle $119** and **EMT Voucher Bundle $229**. The **8 deferred slugs** (byob-2…6, crew-5, crew-10, sprint) are consistently excluded in the table, the checklist, and the seed header.
- **PLUS ×3 are one-time products, NEVER subscriptions** — in code (`kind: "plus_term"`, termDays 90/180/365; webhook probe: a `plus-1yr` `order_created` granted a 365-day term entitlement), in the creation table ("NEVER create them as subscriptions"), and in the checklist. No subscription product exists anywhere in the catalog.
- **PLUS10 scope = exactly 13 in code:** `plusPrice` exists on exactly the 6 Guides ($53.10), the 6 Exam Systems ($89.10), and the Career Track ($168.30) — and on nothing else (upgrades, bundles, BYOB, kits, crew, sprint, All-Access are structurally excluded, so the discount cannot stack). This matches the Tap-Through §2 discount record naming the same 13 for the LS-side scope. **The LS dashboard's actual discount scope was not re-readable by this lane (no live access) — parity on the dashboard object itself is a sitting capture, named here as a limit.**
- **Production DB prices** (repo record, F-20 read-back, SELECT-only, Oct 17): `systems-bundle` 11900 · `emt-voucher-bundle` 22900 — the ruled prices. This lane did not re-query production.
- **Parity break:** see L11-1.

### Webhook results (fresh boot, all probe-proven)

- Unsigned → **401**; bad signature → **401** (fails closed, before any dispatch).
- Signed `order_created` → `granted:true`; entitlement + paid order on disk for the resolved buyer; **duplicate delivery → still exactly 1 entitlement** (no double grant); variant-id-only order resolves through the variant map → granted.
- **Unmatched order** (unknown user id + unknown email) → `granted:false` and **zero entitlement rows on disk** (Supabase path records the order unmatched with `user_id NULL` for reconciliation — source-verified).
- Signed `order_refunded` → revoked ≥ 1; the entitlement row is **EXPIRED (expiresAt = now), never deleted**; order marked `refunded`. Signed `order_disputed` → revoked ≥ 1 the same way.

### Runbook vs code

- 14-day + never-accessed decision, bundles-as-whole, broken/double-charge exceptions: ops-side decision rules; the code side they depend on exists and matches — access evidence is real (graded runs persist as `attempts` rows server-side), and the runbook's Step 4 claim ("revocation is automatic: the webhook expires the entitlements and marks the order refunded — verify both") is exactly what `revokeForOrder` does in both stores, with the manual fallback (expire the entitlement row) matching the code's expiry semantics.
- **Voucher carve-out — consistent everywhere:** runbook quoted text ≡ `products.ts` `refundNote` ≡ `VoucherCard` pre-reveal copy: unrevealed + unaccessed + ≤ 14 days = **full $229** with the code returning to inventory; revealed → **$104 non-refundable**, remaining **$125** under the standard policy. Code honors it: `releaseVoucherForOrder` releases only `assigned` (unrevealed) rows; revealed rows are never re-sold (voucher audit + deletion audit both prove the revealed-row behavior on disk).
- One inconsistency found: see L11-2.

### Voucher lifecycle (re-run actuals)

`scripts/voucher-audit.mjs` → **22/22**: visitor 401s with no code bytes; non-owner reveal 403 with **zero code bytes**; owner pre-reveal `ready` with **no code value shipped**; reveal draws the **OLDEST** code (FIFO) and stamps once; re-reveal returns the same code + original timestamp; disk shows exactly one revealed row bound to the owner, second code untouched; **empty inventory = honest 200 `{state:"preparing"}`** on both GET and POST, no code field, no error. Production assignment (`0005` `voucher_assign`) desk-verified: oldest-first (`order by created_at asc`) with **SKIP LOCKED** per the migration. Release on refund (webhook, above) and on deletion (deletion audit, 39/39) both proven.
**KNOWN ITEM (owned gap, judged as such — not a discovery): voucher inventory = 0 codes.** Fulfillment is gated on Eric's purchase ruling + the sitting; the empty state is the honest `preparing` state proven above. No finding raised.

### Findings

- **L11-1 (S3 — catalog parity, test mode):** the repo's own records state the two **LS test-mode dashboard variants still carry pre-ruling prices — Systems Bundle $135 (ruled $119) and EMT Voucher Bundle $259 (ruled $229)** (`Fix Loop A` sitting flags; Sitting Checklist F-20 annotation: the test variants "are repriced when the live variants are created at the flip"). Code, seed, creation table, and the production DB all carry the ruled prices; the break is confined to the test-mode dashboard objects, has no customer impact (test mode), and has a tracked sitting fix. It is nevertheless a parity break against the charter question ("Does the LS test-mode catalog match the ruled catalog exactly") on the evidence available to this lane, and it blocks a clean PASS under the no-open-findings rule. Capture limit: dashboard state taken from repo records — this lane could not re-read the dashboard itself.
- **L11-2 (S2 — runbook/surface inconsistency on the governing terms page):** both legal twins state that for PLUS, "cancelling simply stops the next renewal" (`webapp/app/legal/page.tsx` Refunds section; `files/site/legal.html` Refunds card). **No next renewal exists:** PLUS is sold as one-time terms only (creation table, checklist, code), the Runbook's own Notes say "no auto-renewal exists to cancel," and the home / one-pager / app pricing surfaces all state "it never renews on its own." A customer reading the legal page — the governing terms surface — is told a billing mechanic that does not exist. The runbook-vs-code line diff therefore fails on this line, on both surfaces carrying it.
- **L11-3 (S4 — ops wording / theoretical edge):** (a) Runbook Step 2 points the access check at LS "license/download activity" — no downloads or license keys exist in this delivery model; the operative evidence is our own `orders`/`entitlements`/`attempts` rows, which the same step also names. Legacy wording, ops-side only. (b) `revokeForOrder` releases an unrevealed voucher code only when it revoked ≥ 1 entitlement; an already-expired entitlement on a refunded voucher order would leave the code `assigned` — no live path to it was demonstrated (a refund event normally arrives while the entitlement is active); recorded as a theoretical edge, not an observed defect.

### Sign-off

`L11 Payments & Store — verdict: FAIL — auditor: L10/L11 audit agent (Coordinator-run) — date: 2026-10-17 — catalog parity: PARTIAL — code catalog, 0002 seed, and the §2 creation table agree at the ruled prices (37 slugs / 29 LS rows / PLUS10 scope 13 in code); LS test-mode dashboard carries 2 stale prices per repo records (L11-1); no live dashboard access — dashboard state and live variant IDs are the sitting's capture`

---

## L11-L — License Enforcement (sub-lane of L11; baseline = License Enforcement Spec §(g))

### Census re-run on this bake

1. **No paid asset reachable without its entitlement check — PASS.** Probe-proven on the fresh boot: system pages serve zero question data to free/visitor sessions; `/api/grade` 403s every unentitled paid mode (visitor, free, owner-without-PLUS on Sim, forged cookies in Supabase mode, malformed cookies); `/api/app/unlock` 401 signed-out; voucher routes 401/403 with zero code bytes; the single server seam (`getServerAccess`) gates every paid page/API and never reads dev cookies in Supabase mode; `toPublic()` keeps answer keys off the wire even for owners (owner system page carries no `answerIndex`).
2. **No downloadable paid file in the baked payload — PASS.** Census over all baked views (`~/workspace/tmp-build/views/`): **zero** `href="*.pdf"` / `href="*.zip"` in any view; the webapp has no paid-download route; delivery is session-rendered pages + the session-gated key endpoint only.
3. **License line at every buy decision + every library header, all surfaces — FAIL.** See L11L-1. Library headers pass everywhere (below); webapp buy decisions outside `/products` do not carry the line.
4. **App vault v2 state — PASS (Gap 2 CLOSED, re-exercised by this lane).** Endpoint rig on the fresh boot: member session → 200 with `keys.member` only — **the response contains NO `plus` property** — tier `member`, identity email = the verified session email; PLUS session → both keys, tier `plus`. Cross-key decryption against the actual baked `vault.enc.json` (format v2, `member` + `plus` envelopes): member key decrypts the member envelope (TBANK present, **no QOTD_POOL inside**); **member key → PLUS envelope FAILS; PLUS key → member envelope FAILS**; PLUS key decrypts the PLUS envelope. The single-key residual is closed, not re-accepted — the lane reports it closed on this evidence.
5. **Preview containment intact — PASS.** Direct census of the baked tree: **no `*-pack.html` DRAFT masters in any baked view** (only the free `sample-pack.html`); `_PREVIEW_ONLY_DO_NOT_HOST` marker present in every view; baked `robots.txt` is Disallow-all; the QOTD pool ships keyless in all four views (5,760 B, sha256 prefix `0bbe578e…`, byte-identical, **0 `answerIndex`**) per the F-08 ruling; `timed-bank.js` is keyless in visitor/member/plus (0 `answerIndex`); the app `bank.js` is the 222 B null stub and keyed datasets exist only as vault ciphertext. Bake guards (F1 pack-master guard, F3 guard — 418 canaries) are recorded green in the trigger bake's pipeline record; this lane re-censused the payload itself rather than re-running `build_all.py`, and names that as its method.

**Library-header detail (criterion 3, passing half):** webapp `/profile` renders the §(f) identity header verbatim in substance — "📚 My Library — licensed to {display name} ({email})" + "Everything here opens only in your account, for your study alone." — from the signed-in account's own identity; the static app library + profile carry the `[data-licensed-to]` identity slots (filled from the unlock grant's server-derived identity) plus the static license-substance lines; the static site profile carries "each purchase is licensed to you" in its library section; the webapp `/legal` route exists and carries the full §(f)-consistent terms incl. the revocation sentence.

### Findings

- **L11L-1 (S2 — license line missing at webapp buy decisions outside /products):** grep census of the webapp source (cross-checked against the built output structure): the §(f) line "Licensed to you alone…" appears on exactly three webapp surfaces — `/products` (page footer, above the refund cite), `/legal`, `/one-pager`. The other buy-decision surfaces render `BuyButton`s with **no license line on the page at all**: the home page (7 buy buttons), every `/cert/[slug]` page, both Kit pages (`/kit/fi2`, `/kit/ff1`), and the profile PLUS upsell cards. `BuyButton` itself carries no license line, so every placement outside `/products` is uncovered. The Fix Loop A scope call placed the line at "the products page (the buy-decision terms cluster)"; the chartered L11-L criterion (3) is broader — **every** buy decision, all surfaces — and on that standard the webapp fails it. (Static side passes: the static buy decision is the generated `buy.html`, which carries "Packets are licensed to you alone: no downloads, no sharing" in its post-pay panel, and app `pricing.html` carries the license substance at its buy decision.) Because license terms are a trust surface, this FAIL **caps L11 and L13** per the charter amendment.

### Sign-off

`L11-L License Enforcement — verdict: FAIL — auditor: L10/L11 audit agent (Coordinator-run) — date: 2026-10-17 — census: (1) entitlement checks PASS (probe-proven) · (2) no downloadable paid file PASS (0 pdf/zip hrefs in baked payload) · (3) license line FAIL (L11L-1 — absent at webapp home/cert/kit/profile buy decisions; present at /products, /legal, /one-pager, and every library header) · (4) vault v2 PASS (PLUS key served only to PLUS-verified accounts; cross-key decryption fails both ways, re-exercised) · (5) preview containment PASS (no masters/member-plus plaintext in baked views; F1/F3 guard posture intact)`

---

## Audit actuals (emitted counts, this lane's own runs)

| Instrument | Result |
|---|---|
| Webapp build / lint (fresh, in flock) | build exit 0 · lint clean |
| Auditor probe rig (L10/L11/L11-L) | 53 checks: 52 pass + 1 method artifact (the `/profile` visitor branch is client-rendered — the prerendered shell is "Loading your profile…"; the branch was verified in source instead). All 52 substantive checks pass |
| Webhook probe subset | 14/14 (unsigned 401 · bad-sig 401 · grant · dedupe · variant resolution · unmatched grants nothing · PLUS 365-day term · refund EXPIRED-not-deleted · dispute revoke) |
| Voucher audit (re-run) | **22/22** (baseline 22/22) |
| Account-deletion audit (re-run) | **39/39** (baseline 39/39) |
| Catalog diff | products.ts 37 slugs ≡ 0002 seed 37 rows ≡ creation table 29 LS rows (names/prices); PLUS10 code scope = 13 |
| Baked-payload census | 0 pdf/zip hrefs · 0 pack masters · qotd-pool keyless ×4 views byte-identical · vault v2 both envelopes |

**Not exercisable in this environment (named, not absorbed):** live LS dashboard state + live variant IDs (sitting capture); password-reset email loop and browser form driving (production/browser proofs, residuals listed under L10); production Supabase deletion replay (already a sitting hard-gate line); Day-0 voucher email (ops/email-platform step — no such send exists in the webapp to audit).
