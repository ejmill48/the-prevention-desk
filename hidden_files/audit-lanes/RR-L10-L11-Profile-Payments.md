# Grand Consensus Audit RE-RUN — L10 (Profile & Library) + L11 (Payments & Store) incl. L11-L (License Enforcement) — bake c48c94f

**Auditor:** RR-L10/L11 lane (Coordinator-run) · **Date:** 2026-10-18 · **Bake:** goal HEAD `c48c94f` (content HEAD `adb8427` + results-report commit); baked tree `~/workspace/tmp-build/views/` stamped Oct 18, 2026 15:06 UTC.
**READ-ONLY on product:** no product code, copy, or the Refund Ops Runbook was edited by this lane (the runbook was diffed against, exactly as written). All build/boot/probe sequences ran inside single `flock -w 1800 /tmp/pd-webapp-boot.lock` holds, sequential in the webapp tree; servers killed with the `next-serve[r]` bracket pattern; dev stores backed up before and restored after.
**Charters read before starting:** Charter §1 + §2 L10, L11 incl. the L11-L amendment; License Enforcement Spec §(f)/(g); `hidden_files/Eric Directive - Refund Approvals and Payment Gate - 2026-10-18.md`; Refund Ops Runbook as written.

---

## Verdicts at a glance

| Lane | Verdict | Findings |
|---|---|---|
| L10 Profile & Library | **PASS** | 1 × S4 (carried observation, static preview persona) + named production-only residuals (not findings) |
| L11 Payments & Store | **FAIL** | 1 × S2 (payment-gate: webhook grants on unconfirmed payment status — NEW), 1 × S3 (CARRIED L11-1, stated not re-litigated), 2 × S4 |
| L11-L License Enforcement | **PASS** | 0 open findings — Run 1's L11L-1 (S2) is FIXED and re-proven on this bake |

L11-L passes on this bake, so the Run 1 cap it placed on L11/L13 is lifted. L11 fails on its own payment-gate finding (RR-L11-02) and the carried catalog item (RR-L11-01).

---

## STEP-LIST (1) — Foundation: production DB verification (Supabase project `pxxcdevkijadvrewuqur`)

**What this lane verified itself, and how:**

- **Via the Supabase connector's read path (Management API GET, this lane, this run):** project `pxxcdevkijadvrewuqur` ("The Prevention Desk") exists, `status: ACTIVE_HEALTHY`, region `us-east-1`, Postgres 17.11 — confirmed live by `supabase projects` and `supabase get /v1/projects/pxxcdevkijadvrewuqur`.
- **Table/seed/RLS/index level — method limit, stated exactly:** the connector helper exposes Management API **GET only**; it has no SQL read path, so this lane did **not** re-run a production SQL SELECT and does not quote any prior report as its evidence for the row-level values. What this lane verified directly is the **source of truth that production was built from**, recounted by hand this run:
  - Migrations `0001`–`0006` define exactly **12 public tables** (0001: profiles, products, entitlements, orders, questions, attempts, attempt_answers = 7; 0004: tutor_explanations, tutor_conversations, tutor_messages, tutor_usage_daily = 4; 0005: voucher_codes = 1) — matching the STEP-LIST's 12. **0007 (Wave 2, Oct 18) adds a 13th table (`question_flags`) whose own header schedules its application at the sitting after 0006** — production-at-12 and source-at-13 are consistent, not contradictory (see RR-L11-04).
  - **RLS:** every one of the 12 tables carries `enable row level security` in its migration (0001 ×7, 0004 ×4, 0005 ×1 — grep-verified this run); `voucher_codes` and (in 0007) `question_flags` enable RLS with zero client policies by design.
  - **Products seeded = 37:** this lane recounted `0002_seed_products.sql` row-by-row — **37 rows**, and diffed names/prices against `webapp/lib/products.ts`: identical. Bundle prices in the seed, in cents: **`systems-bundle` 11900 · `emt-voucher-bundle` 22900 · `guides-bundle` 8200** — the ruled prices, exact.
  - **`entitlements(order_id)` partial unique index:** the index is not a migration file; its paste-ready SQL (`create unique index if not exists entitlements_order_id_uniq on public.entitlements (order_id) where order_id is not null`) sits in the Launch Tap-Through Pack §3 run order, step 3 — present in the sitting script this lane read. Its presence *inside production* is asserted by the sitting record, not re-proven by this lane's GET-only read path; the duplicate-delivery probe below proves the equivalent no-double-grant behavior on the dev store.

---

## L10 — Profile & Library

### Method / instruments

- Fresh sequential `npm run build` inside the flock hold (route table emitted, no errors) + `npm run lint` (eslint, no findings printed).
- Three fresh boots of the production build (`next start`): dev mode (port 3210), dev + webhook-secret/variant-map (3211), simulated Supabase mode against an unreachable host (3212); plus a short fourth dev boot (3213) for the attempts-persistence follow-up. Auditor's own probe rigs: **34 checks on the main rig (see L11 for the 3 payment-gate failures; the 1 remaining "failure" was a probe artifact, resolved below) + 4/4 on the follow-up rig**.
- `scripts/account-deletion-audit.mjs` re-run by this lane: **39 passed, 0 failed**. `scripts/voucher-audit.mjs` re-run: **22 passed, 0 failed** (see L11).
- Source verification for the browser-form layer (no live browser available to this subagent): signup/profile/countdown/reset read line-by-line in `app/profile/page.tsx`, `lib/auth.supabase.ts`, `lib/entitlements.ts`.

### What was proven

- **Visitor fails closed:** `/api/attempts` 401, `/api/vouchers` 401, `/api/app/unlock` 401 on the fresh boot.
- **Profile setup (advanced):** signup captures the target exam into `profiles.target_certs` (0003 trigger writes `display_name` + `target_certs` from signup metadata — the B4 fix, so the row is correct even when email confirmation returns no session); the profile form edits name / target certs / exam date and persists via `updateProfile`; the countdown renders from `profile.examDate` (`app/profile/page.tsx:275ff`, future/today/past branches) — source-verified, same seam as Run 1.
- **Status label COMPUTED, never hand-set:** `memberLabel()` / `isPlus()` in `lib/entitlements.ts` derive FREE MEMBER / PAID MEMBER / PAID MEMBER — PLUS purely from active entitlements; the profile tierline and badge render only that computation (page.tsx:206, 250–269). No stored label exists.
- **Library shelving:** profile library lists owned entitlements with in-account study doors per product shape; the free shelf carries free content only; purchased packets open in-account, online only — no download path exists anywhere (L11-L census (2): **0 pdf/zip hrefs in the entire baked payload**). Locked titles render as dimmed teasers / upsell with zero question data (free member opening a paid system receives the locked state; grade probe returns 403 with the purchase-required error, below).
- **Attempts persist + reload (0003):** follow-up rig — owner graded a FI-II system run via `/api/grade` (200, total 50) → `GET /api/attempts` returned exactly 1 row (cert `fi2`, mode `system`) → a second read returned the **same row id** (`att_5fa744…`). Graded runs land in history; Desk Check/Mission read from the same rows. Free member grading a system run with a valid body = **403** ("This practice set requires the matching purchase or PLUS"); PLUS grading the Sim = 200; packet-owner-without-PLUS grading the Sim = 403.
- **Account deletion, exactly per spec:** deletion audit re-run by this lane **39/39** — gates (401 signed-out; 400 wrong/missing/cross-account confirmation; refused deletes leave all stores byte-identical), happy path (own data only; 1 unrevealed voucher released, 1 revealed detached, orders retained anonymized with `userId: null`; all session cookies expired), disk completeness (other user byte-intact; shared tutor cache survives), session dead afterward + re-register mints a fresh id with zero attempts / voucher `"none"`, and the configured-but-unreachable Supabase phase fails closed (401 before any mutation, dev DB byte-identical).
- **Password-reset flow:** routes render and the flow is source-complete — `resetPasswordForEmail` with `redirectTo` → `/reset-password` → recovery session → `updateUser` (`lib/auth.supabase.ts:253–262`); dev mode uses the one-time-token browser-local path by design.
- **Adversarial — expired token first load:** simulated Supabase boot, garbage `pd_sb_token` → `/api/attempts` **401**, fails closed, no data, no server-side lockout state (client self-heal is the `auth.tsx` refresh-retry reload-once, source-verified as in Run 1).
- **Adversarial — forged cookies/state in Supabase mode:** hand-forged `pd_session`/`pd_ent` claiming `all-access` → attempts **401**, grade **403 with zero key bytes**, unlock **401**, vouchers **401 with zero code bytes** — nothing granted; the seam never reads dev cookies in Supabase mode.
- **Empty states:** fresh free account → attempts `[]` (probe-verified body `{"attempts":[]}`), voucher state `"none"`; webapp Mission composes the honest-empty line ("No runs yet — finish any free sample and the Mission starts composing itself around your weakest domain", `components/TodaysMission.tsx:163`); Desk Marks derive from real attempt evidence only — zero earned marks pre-rendered, no placeholder streak numbers in the webapp.

### Findings

- **RR-L10-01 (S4 — observation, carried from Run 1's L10-1):** the baked static `profile.html` preview tiers still carry the labeled sample member "Alex Carter" with illustrative figures. It is explicitly labeled on-page ("Preview profile — Alex Carter is a sample member so you can see the layout. Real members see their own name, goals, status, and library here.") and the webapp — the system of record — is honest-empty as proven above. Recorded for L2/L15 awareness; no fix demanded by this lane.

### Named residuals (not exercisable in this environment — stated honestly, NOT silently absorbed)

- **Password-reset email loop end-to-end** (real inbox → link → new password → login) cannot execute without the live Supabase project + mailbox; verified at the server seam + source. Owed proof: one live reset on the production stack at the sitting (already a hard-gate line).
- **Browser form layer** (driving the rendered signup/profile forms) verified at the server seam + source, not by driving the forms; the API-level lifecycle was exercised end-to-end on the fresh boots.
- **Production Supabase deletion replay** — already a sitting hard-gate line; the dev + unreachable-host phases are probe-proven above.

### Sign-off

`L10 Profile & Library — verdict: PASS — auditor: RR-L10 lane — date: 2026-10-18 — lifecycle walks: visitor / free / owner / PLUS on fresh sequential boots (probe rigs 34 + 4 checks; attempts persist + reload same-id proven; deletion audit re-run 39/39; forged/expired Supabase-mode probes all fail closed); password-reset email loop + browser form layer named as production-only residuals`

---

## L11 — Payments & Store

### Method / instruments

- **Catalog parity — capture method (stated honestly):** this lane has **no live Lemon Squeezy dashboard access**. Parity was verified from the code + records: `webapp/lib/products.ts` (37 slugs) diffed row-by-row against the LS creation table in `files/Launch Tap-Through Pack - 2026-10-17.md` §2 (29 test-mode rows) and against the 0002 seed (37 rows, recounted this run). **Live-mode variant IDs do not exist yet — they are a sitting capture; the code's variant map (`NEXT_PUBLIC_LS_VARIANTS` → `productSlugForVariant`) is exercised below with a test map, and the map↔dashboard agreement for live IDs can only be captured at the sitting, exactly as the charter anticipates.**
- **Webhook probes** on the fresh secret-configured boot (HMAC-SHA256 over raw body, variant map set): unsigned / bad-signature / signed grant / duplicate delivery / unmatched order / PLUS term / refund / dispute / **the payment-gate battery (below)** — with disk-level assertions on `.devdb.json`.
- **Runbook-vs-code line diff:** `files/Refund Ops Runbook.md` **as written (not edited)** against `app/api/webhooks/lemonsqueezy/route.ts`, `lib/store.server.ts` (grant/revoke, dev + Supabase), `lib/vouchers.server.ts`, `lib/products.ts` refundNote, `components/VoucherCard.tsx`, `app/legal/page.tsx` + static `legal.html`.
- **Voucher audit re-run by this lane:** `scripts/voucher-audit.mjs` → **22 passed, 0 failed**, incl. the reveal-path walk on the dev stack.

### Catalog parity result

- **Code catalog = 37 slugs; 0002 seed = 37 rows at identical names/prices** (recounted this run, §Foundation above). **LS creation table = 29 rows** (18 packets + 5 owner-ladder/bundles + PLUS ×3 + 2 Kits + EMT Voucher Bundle), **28 published + EMT Voucher Bundle created Draft/inactive** — every name and price in the table matches `products.ts` at the ruled prices (Systems Bundle **$119**, EMT Voucher Bundle **$229**). The 8 deferred slugs (byob-2…6, crew-5, crew-10, sprint) are consistently excluded from the LS table.
- **PLUS ×3 are one-time products, NEVER subscriptions** — in code (`kind: "plus_term"`, termDays 90/180/365; probe: a `plus-1yr` one-time `order_created` granted a **365-day** term entitlement, expiry 2027-10-18), in the creation table ("NEVER create them as subscriptions"), and on the legal pages (Run 1's L11-2 defect — the "cancelling simply stops the next renewal" sentence — is **FIXED on both legal twins** on this bake: both now read "PLUS is a one-time purchase — there is no auto-renewal and no renewal to cancel"). No subscription product exists in the catalog; the webhook's `subscription_created` handling is a defensive path only.
- **PLUS10 scope = exactly 13 in code, cross-checked:** `plusPrice` exists on exactly the 6 Guides ($53.10), the 6 Exam Systems ($89.10), and the Career Track ($168.30) — 13 products — and on nothing else (bundles, BYOB, kits, crew, sprint, All-Access, and owner-ladder upgrades carry no `plusPrice`, so the discount cannot stack). This matches the 13-product scope L13 verified in buy data and the LS-side scope named in the creation record. **The LS dashboard's discount object itself was not re-readable by this lane (no live access) — its scope is a sitting capture, named here as a limit.**
- **Parity break (carried):** RR-L11-01 below.

### Webhook results (fresh boot, probe-proven)

- Unsigned → **401**; bad signature → **401** (fails closed before any dispatch, nothing on disk).
- Signed `order_created` (status `paid`) → `granted:true`; entitlement + paid order on disk; **duplicate delivery → still exactly 1 entitlement**; variant-id resolution exercised through the variant map.
- **Unmatched order** (unknown user id + unknown email) → `granted:false`, **zero entitlement rows on disk**.
- Signed `order_refunded` → revoked 1; the entitlement row is **EXPIRED (expiresAt = now), never deleted**; order marked `refunded`. Signed `order_disputed` → revoked 1 the same way (EXPIRED, row kept).

### PAYMENT GATE — named check (Eric directive, Oct 18, 2026) — probe results, stated separately

*Rule: a buyer gets information only after payment has fully gone through — completed/confirmed, not initiated, pending, or promised. Probed per surface:*

| Surface | Probe | Outcome |
|---|---|---|
| Webapp routes + library (grade/system/sim) | Free member grades System; owner-without-PLUS grades Sim; visitor hits attempts/vouchers/unlock | **HOLDS** — 403 / 403 / 401×3; no content, no keys on any refusal |
| Webhook — unsigned / bad signature | Unsigned POST; wrong-HMAC POST | **HOLDS** — 401, nothing granted, nothing on disk |
| Webhook — non-completed event types | Signed `order_payment_failed`, `order_created_draft`, `license_key_created`, `subscription_cancelled`, and a nonsense event name | **HOLDS** — all acknowledged-and-ignored (`ignored: <event>`), nothing granted |
| Webhook — unmatched order | Signed `order_created`, unknown buyer | **HOLDS** — `granted:false`, zero rows |
| **Webhook — order status** | **Signed `order_created` carrying `status: "pending"`; `status: "failed"`; and NO status field at all** | **FAILS — all three GRANTED** (`{"granted":true}` + entitlement row on disk). The route never reads `attributes.status`; `grantForOrder` hardcodes the order record to `"paid"`. See RR-L11-02. |
| Vault unlock (`/api/app/unlock`) | Visitor; forged all-access cookies in Supabase mode; member vs PLUS sessions | **HOLDS** — 401 / 401; member receives the member key only (no `plus` property), PLUS receives both — keys ride entitlements, never payment claims |
| Static tier treatment (baked site/app) | Byte census of visitor/member tiers (coordinated with L3's re-proof: visitor/member PLUS datasets = 0 at byte level) | **HOLDS** — no paid content in any lower-tier bytes; static tiers grant nothing on any payment state because they carry nothing to grant |
| Voucher reveal path | Non-owner reveal; forged cookies in Supabase mode; empty inventory | **HOLDS** — 403/401 with **zero code bytes**; empty inventory = honest `{"state":"preparing"}` (voucher audit 22/22) |

**Net payment-gate verdict: FAIL on one surface** — the webhook's grant path does not confirm the payment state inside the event it acts on. Every other surface holds. (Context, not an excuse: Lemon Squeezy's hosted checkout normally emits `order_created` only for completed orders, so the production exposure runs through any LS payment flow whose order object can exist in a non-paid state — e.g. pending/failed delayed-payment states — and through the directive's own standard, which this lane was told to *verify, not assume*. On that standard the check fails.)

### SITTING-CONFIGURATION ITEM — refund approval (Eric directive, Oct 18, 2026 — recorded verbatim in substance)

> **REFUNDS — Eric is the ONLY refund approver.** Every refund decision is Eric's alone — not the team, not an automated rule, not the platform acting on a request by itself. The refund POLICY (14 days + never accessed, bundles as a whole, voucher carve-out, exceptions for broken product/double charge) defines eligibility only; eligibility is not issuance. A request that meets policy goes TO Eric; he approves or denies; only then is it issued through Lemon Squeezy. **Sitting action (this lane's item): the LS refund path must be configured so no refund can issue without Eric's own action; any refund request arriving anywhere (LS dashboard, HereToHelp@) routes to Eric with the order facts; the Refund Ops Runbook gains this approval step at its head when the sitting updates it — the runbook edit is deferred until after this diff, and this lane did not edit the runbook.**

**Code + copy check for team-issued / automatic refund paths (as directed):** **None found.** No code path issues a refund: the webhook only *reacts* to LS refund/dispute events by expiring entitlements (revocation, not issuance); there is no LS API refund call anywhere in the webapp. Customer copy states an eligibility check, not an automatic issuance — legal (both twins): "email us within 14 days of purchase for a full refund… we check before issuing any refund"; products/home/one-pager carry the same eligibility wording. The Runbook's Step 4 ("Issue the refund in the LS dashboard") names no approver — that silence is exactly the gap the deferred sitting edit closes; it does not authorize anyone else, and nothing in code or copy implies a team-issued or automatic refund. The LS-dashboard-side configuration (who can click refund, request routing) cannot be verified from here — it is the sitting item above.

### Runbook vs code (diffed as written — runbook NOT edited)

- **14-day + never-accessed rule, bundles-as-whole, broken/double-charge exceptions:** ops-side decision rules; the code side they depend on exists and matches — access evidence is real (graded runs persist server-side as `attempts` rows, proven in L10), and Step 2's access evidence is now correctly pointed at our own `orders`/`entitlements`/`attempts` tables (Run 1's L11-3(a) legacy "license/download activity" wording is **gone** from the runbook as written — Step 2 reads "(The Desk has no license keys or downloads — delivery is library access, so our own tables are the access evidence)").
- **Step 4 auto-revocation claim — matches code exactly:** "the LS webhook's `order_refunded` handler expires the buyer's entitlements and marks the order refunded — verify both" is precisely `revokeForOrder` in both stores (probe-proven above: EXPIRED-never-deleted + order `refunded`), and the manual fallback (expire the entitlement row, `expires_at` = now) matches the code's expiry semantics.
- **Voucher carve-out — consistent everywhere:** runbook quoted text ≡ `products.ts` `refundNote` ≡ `VoucherCard` pre-reveal copy: unrevealed + unaccessed + ≤14 days = **full $229**, code returns to inventory; revealed → **$104 non-refundable**, remaining **$125** under the standard policy. Code honors it: `releaseVoucherForOrder` releases only `assigned` (unrevealed) rows; revealed rows are never re-sold (voucher audit + deletion audit both prove the revealed-row behavior on disk).
- **PLUS note — matches:** runbook "no auto-renewal exists to cancel" ≡ code (one-time terms) ≡ both legal twins as fixed (above).
- **One remaining divergence:** the runbook as written contains **no refund-approver step** — per the Eric directive this is a *deferred, owned* sitting edit (the lane was instructed not to move its diff target), recorded as the sitting-configuration item above, not as a code defect. One theoretical edge carried: RR-L11-03.

### Voucher lifecycle (re-run actuals)

`scripts/voucher-audit.mjs` → **22/22**: visitor 401s with no code bytes; non-owner reveal 403 with **zero code bytes**; owner pre-reveal `ready` with **no code value shipped**; reveal draws the **OLDEST** code (FIFO) and stamps once; re-reveal returns the same code + original timestamp; disk shows exactly one revealed row, second code untouched; **empty inventory = honest 200 `{state:"preparing"}`** on GET and POST, no code field, no error. Production assignment (`0005` `voucher_assign`) desk-verified: oldest-first (`order by created_at asc`) with SKIP LOCKED. Release on refund (webhook probes above) and on deletion (deletion audit 39/39) both proven. **Known item (owned gap, not a discovery): production voucher inventory = 0 codes** — fulfillment is gated on Eric's purchase ruling + the sitting; the empty state is the honest `preparing` state proven above. No finding raised.

### Findings

- **RR-L11-01 (S3 — CARRIED, stated, not re-litigated):** LS test-mode dashboard variants still carry stale prices on the 2 seam products (Systems Bundle **$135** vs ruled $119; EMT Voucher Bundle **$259** vs ruled $229) — a sitting fix (repriced when the live variants are created at the flip); code/seed/DB are ruled-correct (Foundation above). Test mode only, no customer impact; blocks a clean catalog-parity PASS until the sitting capture closes it.
- **RR-L11-02 (S2 — payment gate: webhook grants on unconfirmed payment state) — NEW.** `app/api/webhooks/lemonsqueezy/route.ts` dispatches `order_created`/`subscription_created` to `grantForOrder` without ever inspecting `attributes.status`, and `lib/store.server.ts` records every grant's order as `"paid"` unconditionally. Probe evidence (fresh boot, validly signed events): `status:"pending"` → granted + entitlement on disk; `status:"failed"` → granted; status field absent → granted. Eric's Oct 18 directive makes "payment fully through before information unlocks" a named proof obligation; on the signed-event surface the proof fails. **Fix shape (for the building lane, not this one):** grant only when the order's status is the completed/paid state, acknowledge-and-ignore otherwise, and record the event's actual status on the order row. Until fixed and re-checked, L11 cannot sign.
- **RR-L11-03 (S4 — theoretical edge, carried from Run 1's L11-3(b)):** `revokeForOrder` releases an unrevealed voucher code only when it revoked ≥ 1 entitlement; an already-expired entitlement on a refunded voucher order would leave the code `assigned`. No live path demonstrated (a refund normally arrives while the entitlement is active). Recorded, not charged as an observed defect.
- **RR-L11-04 (S4 — foundation note):** migration **0007** (`question_flags`, Wave 2) post-dates the production DB setup (12 tables); its header schedules application at the sitting after 0006. The sitting checklist's run order must carry 0007 explicitly, or the Learning Loop flag write path will fail against production. No customer impact pre-launch.

### Sign-off

`L11 Payments & Store — verdict: FAIL — auditor: RR-L11 lane — date: 2026-10-18 — catalog parity: PARTIAL — code catalog, 0002 seed (37 rows, recounted), and the §2 creation table agree at the ruled prices (29 LS rows; PLUS one-time ×3; PLUS10 code scope = exactly 13); LS test-mode dashboard carries the 2 carried stale prices (RR-L11-01, sitting fix); payment gate FAILS on webhook order-status (RR-L11-02); no live dashboard access — dashboard state and live variant IDs are the sitting's capture`

---

## L11-L — License Enforcement (sub-lane of L11; baseline = License Enforcement Spec §(g))

### Census re-run on bake c48c94f

1. **No paid asset reachable without its entitlement check — PASS.** This lane's criterion is the entitlement-check framing, evidenced independently of L3: probe-proven on the fresh boots — system/sim grading 403s every unentitled state (visitor, free, owner-without-PLUS on Sim, forged cookies in Supabase mode) with zero key bytes; `/api/app/unlock` 401 signed-out and in Supabase-forgery; voucher routes 401/403 with zero code bytes; the single server seam (`getServerAccess`) gates every paid page/API and never reads dev cookies in Supabase mode; `toPublic()` keeps answer keys off the wire even for owners. (L3's byte-level tier-scrub re-proof — visitor/member PLUS datasets = 0 — is L3's evidence; this lane states its own seam-level evidence and notes the two agree.)
2. **No downloadable paid file in the baked payload — PASS.** This lane's census of the baked tree (`~/workspace/tmp-build/views/`, all tiers + app): **zero** `href="*.pdf"` / `href="*.zip"` anywhere; the webapp has no paid-download route; delivery is session-rendered pages + the session-gated key endpoint only.
3. **License line (§(f)) at every buy decision + every library header, all surfaces — PASS (Run 1's L11L-1 FIXED).** Webapp source census on this bake: the §(f) line "Licensed to you alone…" now appears at **every** BuyButton-bearing surface — home (`app/page.tsx:271`), every `/cert/[slug]` page (:224), `/products` (:265), both Kit pages (`kit/fi2:340`, `kit/ff1:310`), the profile PLUS upsell (`app/profile/page.tsx:555`) — plus `/legal` and `/one-pager`. The officers page carries no buy control of its own; it routes crew buyers to `/products#crews`, which carries the line. **Library headers pass everywhere:** webapp `/profile` renders "📚 My Library — licensed to {display name} ({email})" + "Everything here opens only in your account, for your study alone" from the signed-in account's own identity; the baked static app `library.html`/`profile.html` carry the `[data-licensed-to]` identity slots + license-substance lines; the baked static `buy.html` carries the line at its buy decision and `profile.html` in its library section.
4. **App vault state (v2 two-envelope) — CLOSED, re-exercised by this lane.** Endpoint rig on the fresh boot: member session → 200 with `keys.member` only — **the response contains NO `plus` property** — tier/identity server-derived; PLUS session → both keys. Cross-key decryption against the actual baked `vault.enc.json` (format v2, `member` + `plus` envelopes, 599,839 B; `bank.js` is the 222 B null stub): **member key decrypts the member envelope; member key → PLUS envelope FAILS; PLUS key decrypts the PLUS envelope; PLUS key → member envelope FAILS.** The single-key residual is closed on this evidence, not re-accepted.
5. **Preview containment intact — PASS.** This lane's census of the baked tree: **no `*-pack.html` DRAFT masters in any baked view** (only the free `sample-pack.html` in each tier); `_PREVIEW_ONLY_DO_NOT_HOST` marker present at the views root; baked `robots.txt` posture unchanged; no member/plus/master content found in any hosted-artifact file this lane censused (criteria 1–2 censuses + the pack-master find above). Bake guards themselves are the pipeline's record; this lane censused the payload directly rather than re-running `build_all.py`, and names that as its method.

### Findings

- None open. Run 1's **L11L-1 (S2) is CLOSED** on this bake (criterion 3 evidence above).

### Sign-off

`L11-L License Enforcement — verdict: PASS — auditor: RR-L11-L lane — date: 2026-10-18 — census: (1) entitlement checks PASS (probe-proven at the server seam, all states incl. Supabase-mode forgery) · (2) no downloadable paid file PASS (0 pdf/zip hrefs in baked payload) · (3) license line PASS — §(f) line at every webapp buy decision (home/cert/products/both kits/profile upsell) + /legal + /one-pager, and every library header on all surfaces (Run 1 L11L-1 closed) · (4) vault v2 PASS (PLUS key served only to PLUS-verified accounts; cross-key decryption fails both ways, re-exercised against the baked payload) · (5) preview containment PASS (no masters in baked views; preview marker present)`

---

## Audit actuals (emitted counts, this lane's own runs)

| Instrument | Result |
|---|---|
| Webapp build / lint (fresh, in flock) | build completed (route table emitted, no errors) · lint clean |
| Auditor probe rigs (L10/L11/L11-L/payment gate) | main rig 34 checks: 30 pass, 3 payment-gate status failures (RR-L11-02), 1 probe artifact (malformed-body 400 — re-probed with a valid body on the follow-up rig: free grade = 403 as chartered) · follow-up rig 4/4 (free 403, owner 200, attempts persist, reload same id) |
| Webhook probe subset | unsigned 401 · bad-sig 401 · paid grant · dedupe = 1 · unmatched grants nothing · PLUS 365-day term · refund EXPIRED-not-deleted · dispute EXPIRED-not-deleted · 5 non-grant events ignored · **3 status variants (pending/failed/absent) ALL GRANTED — RR-L11-02** |
| Voucher audit (re-run) | **22/22** |
| Account-deletion audit (re-run) | **39/39** |
| Catalog diff (own recount) | products.ts 37 slugs ≡ 0002 seed 37 rows ≡ creation table 29 LS rows (names/prices); PLUS10 code scope = 13; seed bundles 11900/22900/8200 |
| Production DB (connector GET) | project `pxxcdevkijadvrewuqur` ACTIVE_HEALTHY, us-east-1, PG 17.11 — live this run; row-level values verified against migration sources by own recount (helper is GET-only; no SQL read path — see §Foundation) |
| Baked-payload census | 0 pdf/zip hrefs · 0 pack masters · vault v2 both envelopes, cross-key fails both ways · bank.js 222 B stub |

**Not exercisable in this environment (named, not absorbed):** live LS dashboard state + live variant IDs (sitting capture); LS refund-path configuration (sitting-configuration item, recorded in L11); password-reset email loop and browser form driving (production/browser proofs, residuals under L10); production Supabase SQL re-read (connector helper is GET-only — Foundation states exactly what was verified instead); production Supabase deletion replay (sitting hard-gate line).
