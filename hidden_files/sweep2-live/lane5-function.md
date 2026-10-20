# Sweep #2 — Lane 5: FUNCTION (Platform & Ops + QA)

**Target:** LIVE preview https://the-prevention-desk.vercel.app (DEV Supabase backend, Lemon Squeezy TEST mode, tutor recorded-demo, noindex)
**Date:** Mon 2026-10-19 (America/Los_Angeles) · **Mode:** AUDIT ONLY — no fixes, no commits, no purchases completed
**Deploy record read first:** `hidden_files/Preview Deploy - Vercel - 2026-10-19.md` (Signal Colors redeploy dpl_7rrj483VWTLrWGEyYRCyEKH9Qb6h, tree 688826a)

---

## METHODS NOTE — what was exercised live vs verified from source

**Exercised LIVE via curl against the deployed site / LS API (this lane, this session):**
- HTTP status + headers for `/` and 34 internal routes (all home/cert/lab/products links), incl. `X-Robots-Tag: noindex` on `/`.
- `POST /api/dev/register`, `GET /api/dev/entitlements`, `POST /api/dev/owner-grant` — live responses.
- `GET /api/app/unlock` unauthenticated and with forged `pd_session` / `pd_ent` / `pd_sb_token` cookies.
- `POST /api/grade`: EMT sample played end-to-end through the API (empty submission → review harvested; all-correct submission → 15/15, pct 100; rotated all-wrong submission → 0/15); paid `system` mode unauthenticated and with forged cookies; `sim` on a non-FI-II cert; unknown cert; malformed JSON; 201-answer oversized payload.
- `GET /api/qotd/today` twice + stem comparison against the live `/qotd` page HTML.
- Unauthenticated **and** forged-cookie probes of every member/PLUS API: `/api/member/dates|editions|export|favorites`, `/api/runs`, `/api/attempts`, `/api/vouchers`, `POST /api/vouchers/reveal`, `POST /api/questions/flag`, `POST /api/account/delete`, all five tutor routes (`chat|explain|plan|history|reeval`), and `POST /api/webhooks/lemonsqueezy` with no signature.
- Lemon Squeezy: the exact checkout URLs the app constructs were fetched (GET only, **no purchase**); the LS API (registered connector, read-only GETs) returned variant records for price/test-mode/UUID verification; the correct-format buy URL was followed through its 302 to the hosted checkout cart page (GET only).
- Deployed JS bundles downloaded and inspected: live variant map (29 variants), checkout-URL template, PLUS10 discount code, BuyButton logic as shipped.
- Live HTML of `/practice/emt`, `/practice/emt/system`, `/cert/fi1`, `/lab`, `/lab/ladder`, `/lab/<bogus>`, `/products`, `/calculators`.

**Verified from SOURCE only (no live exercise claimed):**
- Signup/sign-in form validation and flow (`app/signup/page.tsx`, `app/login` flow via `lib/auth.tsx` → `lib/auth.supabase.ts`): password ≥ 8 chars, confirm-match, exam-target required, confirmation-email state, already-registered state. **A full signup/sign-in round-trip was NOT performed by this lane**: the deploy record names a test account (`preview.smoke@thepreventiondesk.com`) but records **no password** for it, so per the lane brief the endpoint-contract path was used instead. The deploy record's own Oct 19 smoke (admin-created confirmed test user signs in; public signup exercised) is the deploy team's evidence, not this lane's.
- Client-side interactive behaviour that needs a browser session: Edition Tab switching, Calculators input→result, MissDeck review run, Lab activity play (labeling/sequencer/gate-circuit/radio), QuizEngine client sample flow. For each, the component source was read and the server side (gates, payloads, route status) was exercised live where one exists.
- The webapp sample's *primary* grading path is client-side by design (see L5-05); the server `/api/grade` sample path was exercised live as the brief directed and returns identical-shape results.

---

## FINDINGS

### L5-01 — S1 — Every Buy button's checkout URL is dead: wrong host + numeric variant ID → Lemon Squeezy 404
- **Route/code:** `lib/checkout.ts` `checkoutUrl()` (single construction point, consumed only by `components/BuyButton.tsx`); live on every `/products`, `/cert/*`, `/kit/*` buy surface for signed-in users.
- **Evidence (live):** The app builds `https://app.lemonsqueezy.com/checkout/buy/<numericVariantId>` (template confirmed verbatim in the deployed bundle, chunk `3gvgen0r3qd7i.js`). Fetching that exact URL form returns **HTTP 404** from Lemon Squeezy for variant 2261769 (fi2-guide) and 2261786 (plus-3mo), with and without the app's `checkout[custom]` params; the numeric ID on the store subdomain (`thepreventiondesk.lemonsqueezy.com/checkout/buy/2261769`) also 404s.
- **Evidence (what correct looks like):** LS docs give the format `https://[STORE].lemonsqueezy.com/checkout/buy/[VARIANT_ID]` where the ID in buy links is the variant's **UUID slug**. The LS API record for variant 2261769 shows `slug: a61e88b4-ea82-4c9f-8bef-19b765f6380b`, `test_mode: true`, price 5900. GET (no purchase) on `https://thepreventiondesk.lemonsqueezy.com/checkout/buy/a61e88b4-ea82-4c9f-8bef-19b765f6380b` → **302 → 200 checkout cart page titled "ICC Fire Inspector II — Study Guide + Flashcards - Checkout"** — i.e. the store, variant, and test checkout all work; only the app's URL construction is wrong (host `app.` instead of the store slug, and the numeric API id instead of the variant UUID).
- **Impact:** Signed-out visitors never see the anchor (account gate, verified in source + no LS href in signed-out SSR), but a **signed-in buyer clicking any Buy button lands on a Lemon Squeezy 404 — zero purchases can complete** through the webapp. On this preview that burns the whole "try the actual website" purpose for the buy flow; the identical code is what the production sitting would ship. The variant *map* itself is correct (29/29 slugs present in the live bundle, matching the deploy record); the failure is purely URL construction. `lsStoreId()` is read only as a configured/not-configured gate and never used in the URL.

### L5-02 — S3 — Systems Bundle test variant charges $135 vs $119 displayed
- **Route:** Buy surface for `systems-bundle` (variant 2261781).
- **Evidence (live):** LS API variant 2261781: `price: 13500`, `test_mode: true`. Site displays **$119** (`lib/products.ts` + live `/products` payload). A buyer who could check out would be charged $16 more than the shelf price.
- **Note:** Pre-known — the deploy record flags exactly this stale test price. Still open at sweep time; recorded here so it is not lost. Test-mode only; no live money at risk on this deployment, but the live variant map must not be cloned from this test map without re-verification.

### L5-03 — S3 — EMT Voucher Bundle test variant charges $259 vs $229 displayed
- **Route:** Buy surface for `emt-voucher-bundle` (variant 2261791).
- **Evidence (live):** LS API variant 2261791: `price: 25900`, `test_mode: true`. Site displays **$229**. $30 overcharge vs shelf price if checked out.
- **Note:** Same pre-known stale-price pair as L5-02 (deploy record). All other spot-checked variants match the displayed price exactly: fi2-guide 5900=$59, plus-3mo 3900=$39, plus-1yr 8900=$89, all-access 49900=$499, career-track 18700=$187, guides-bundle 8200=$82, fi2-exam-room-kit 16900=$169, ff1-exam-room-kit 16900=$169 (LS API vs live `/products` payload).

### L5-04 — S4 — Bogus Lab activity slug returns HTTP 200 with a streamed 404 page (soft-404 status)
- **Route:** `GET /lab/definitely-not-real-xyz` → **200**, body streams the correct not-found UI ("404 — not at this Desk / That page isn't here") from `app/lab/[activity]/page.tsx`'s `notFound()` inside a Suspense boundary.
- **Evidence:** bogus-slug payload contains the 404 template; `/cert/<bogus>` and `/practice/<bogus>` return true 404s by contrast. Content behaviour is correct; only the status code is wrong. Minor on a noindex preview; worth a note for the production deploy where crawlers/health checks read status codes.

### L5-05 — S4 — Free sample answer keys ship in the client payload — by design, stated here so no lane mistakes it for a paid-bank leak
- **Route:** `GET /practice/emt` (and every `/practice/<cert>`).
- **Evidence (live):** The page payload contains all 15 sample items **with `answerIndex` and full explanations** (15 `answerIndex` occurrences; first item emt-080, answerIndex 1). Source is explicit that this is intended: `app/practice/[cert]/page.tsx` — "Free content grades client-side with immediate feedback — the answers for these 15 are public by design (they're the lead magnet)"; `components/QuizEngine.tsx` documents client grading for samples vs server grading for paid sets. The brief's "answers grade server-side" premise holds for the API path (exercised, see Verified) and for all paid modes; the sample's *primary* in-browser path grades client-side against those public 15.
- **Boundary confirmed:** this exposure is exactly the 15 public sample items per cert and nothing more — the anonymous paid Exam System page (`/practice/emt/system`) serializes **zero** `answerIndex` and no paid questions, and paid grading without entitlement fails closed (L5-V3).

---

## VERIFIED WORKING (evidence-backed passes)

- **L5-V1 — Dev backdoors closed on this deployment class.** `POST /api/dev/register` → **409 `{"ok":false,"reason":"supabase mode"}`**; `GET /api/dev/entitlements` → **409** same body; `POST /api/dev/owner-grant` → **409** (GET → 405). Source gate: each refuses whenever `NEXT_PUBLIC_SUPABASE_URL` is set (`app/api/dev/*/route.ts`). The dev mirror cannot create users or sync entitlements here.
- **L5-V2 — Forged/absent auth grants nothing.** `GET /api/app/unlock` → **401** `{"error":"Sign in first — the app vault opens for account holders."}` both with no cookies and with forged `pd_session`+`pd_ent` (base64 "plus/all-access" claims) + forged `pd_sb_token`. Member APIs all **401** unauthenticated and forged: `/api/member/dates` ("Sign in to see your dates."), `/api/member/editions`, `/api/member/export`, `/api/member/favorites`, `/api/runs`, `/api/attempts`, `/api/vouchers`, `POST /api/vouchers/reveal`, `POST /api/questions/flag`, `POST /api/account/delete`. Supabase mode verifies the token server-side and never reads the dev cookies (`lib/entitlements.server.ts` via `app/api/app/unlock/route.ts` source).
- **L5-V3 — Grading contract (server path).** `POST /api/grade` EMT sample: empty answers → `total 15, correct 0, pct 0`, 15-item review, 5 domain rows; all-correct → **15/15, pct 100**; rotated-wrong → **0/15**. Response shape is exactly `{cert, mode, total, correct, pct, scaledScore, passed, domains[], review[{questionId, chosen, correctIndex, correct, explanation, citation}]}` — correct answers appear **only** in the post-submission review, per design; no bank dump (payload answers are graded against the submitted IDs only). Paid modes fail closed: `system` unauthenticated → **403** "This practice set requires the matching purchase or PLUS."; same with forged cookies → **403**. Validation: `sim` on ff1 → **400** (FI-II only), unknown cert → **400**, malformed JSON → **400**, 201 answers → **400** "Too many answers."
- **L5-V4 — Daily Size-Up one-question law.** `GET /api/qotd/today` → **200** `{"day":20745, item:{c:"emt", …}}` twice with identical content (Cache-Control public max-age=300); the item's stem matches the live `/qotd` page verbatim (the 22-kg anaphylaxis question, answer index 2, citation present, `tutor: null` — no fabricated tutor text). Same canonical `qotdToday()` source for API, page, and app pool (`app/api/qotd/today/route.ts`).
- **L5-V5 — Tutor demo face is honest.** Homepage SSR contains the TutorDemo block labeled **"▶ Recording — a sample exchange, not a live chat"** (`components/TutorDemo.tsx`: "visitors get NO live AI… clearly labeled as a recording; the live tutor is a member feature"). All tutor APIs fail closed for visitors: `POST /api/tutor/chat|plan|reeval` → **401** "Sign in to ask the Desk.", `POST /api/tutor/explain` → **401**, `GET /api/tutor/history` → **401**. No surface pretends a live AI answered. (Per the deploy record no Anthropic key is wired on this preview; member-side tutor behaviour was not exercisable without a session — see Methods.)
- **L5-V6 — Checkout gating & variant map (other than L5-01's URL defect).** Signed-out SSR of `/products` contains **zero** `lemonsqueezy.com/checkout/buy` hrefs — buy surfaces render account-first CTAs per `buyAction()` (`lib/checkout.ts`): configured+signed-in → checkout, configured+signed-out → account, unmapped → honest note. Live bundle carries the full **29-variant test map** (ff1/emt/ff2/fi1/fi2/cfi guide+system+upgrade, fi2-guide-upgrade, guides-bundle, systems-bundle 2261781, career-track, all-access, plus-3mo 2261786 / plus-6mo / plus-1yr, both exam-room kits, emt-voucher-bundle 2261791) and the **PLUS10** discount code, applied only on PLUS-price scope (bundle logic matches `lib/checkout.ts`). Spot-checked LS prices match displayed prices except L5-02/L5-03. **No purchase was completed or attempted through payment.**
- **L5-V7 — Webhook fails closed.** `POST /api/webhooks/lemonsqueezy` with an unsigned `order_created` body → **401** `{"error":"Invalid signature."}` — no entitlement can be forged by POSTing an order.
- **L5-V8 — Every door on home + cert pages resolves.** All 34 internal routes linked from home/cert/lab pages returned **200** (`/app/` 308→200 by design; `/plus` 404 by design — PLUS sells via `/products`, per deploy record). All 15 Lab activity doors from `/lab` (aerial, airway, hose, ladder, mws, mwsseq, oxygen, ppe, pumppanel, radio1–3, scba, skeleton) → 200. Anonymous `/lab/ladder` renders the server-side lock note with **zero activity data** serialized (gate inside Suspense, `app/lab/[activity]/page.tsx`). FI-I cert page SSR contains the **Edition Tab** (2021/2024) — FI-I only, per `components/EditionTab.tsx`'s fence; the 2024 Delta Brief renders on tab selection (client state, source-verified). `/calculators` renders the three code calculators whose source computes real results (occupant load `ceil(area/factor)`, sprinkler heads `ceil(area/coverage)`, etc., `components/Calculators.tsx`). MissDeck ("Due at the Desk") and AskTheDesk mount on `/profile` (source lines 518/526); their data routes are the 401-verified member APIs above. Homepage carries working doors to `/lab`, `/calculators`, `/practicals`, `/qotd` + archive, all four track cert families, `/start-here`, and `/departments` — no dead, decorative, or erroring button/tab was found among server-rendered elements; purely client-side widgets (calculator inputs, tab switches, deck review) are source-verified real, not click-verified (see Methods).

---

## SEVERITY COUNTS

| Severity | Count | IDs |
|---|---|---|
| S1 | 1 | L5-01 |
| S2 | 0 | — |
| S3 | 2 | L5-02, L5-03 |
| S4 | 2 | L5-04, L5-05 |
| **Total findings** | **5** | plus 8 verified-working groups (L5-V1…V8) |

**Headline:** The platform's security posture is sound — every auth gate, grading gate, webhook, and vault door failed closed under forged/absent credentials. The one critical defect is commercial, not security: **the checkout URL every signed-in buyer receives 404s at Lemon Squeezy (L5-01)**, so the buy flow cannot complete for anyone until `lib/checkout.ts` builds store-subdomain + variant-UUID buy URLs.
