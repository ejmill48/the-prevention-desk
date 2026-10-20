# AI Tutor Build — "Ask the Desk" (2026-10-17)

**Spec:** `hidden_files/AI Tutor Build Spec - 2026-10-17.md` (incl. the Coordinator note:
tutor tables land as migration **0004**; Step 0 was built by the Profiles workstream).
**Status: ALL 9 STEPS BUILT. Build + lint + type-check clean. The spec §4 audit
battery's mock-runnable sections pass 74/74. Nothing committed** (Coordinator commits
after cross-verification, per Desk Team law).

**The one-sentence state:** the tutor is fully built and verified against the mock
provider; it fails CLOSED/DARK without `ANTHROPIC_API_KEY`, and the live-key proofs
are sitting items (listed at the end), not claims.

## Per-step status

| # | Step | Status | Evidence |
|---|---|---|---|
| 0 | Attempt persistence + readiness port | ✅ DONE (persistence by Profiles workstream; port this build) | `lib/readiness.server.ts` — `scripts/readiness-parity.mjs`: **8/8 cases match PDReadiness** (verdict, last-3 avg, weakest, per-domain mastery), re-run clean at delivery |
| 1 | Migration 0004 | ✅ DONE | `webapp/supabase/migrations/0004_tutor.sql` — 4 tables, RLS own-rows SELECT, service-role writes, atomic cap RPCs (below) |
| 2 | Corpus ingestion | ✅ DONE | `scripts/build-tutor-corpus.mjs` → `data/tutor/corpus.json` + `manifest.json`: **423 chunks** (350 questions, 14 glossary, 59 doc) + runtime cert chunks; corpus hash `6e8ebe92…c138be` |
| 3 | Explanation cache + pre-generation | ✅ DONE (mock path) | Route-warming sweep: **350 generated, 0 failed**; re-run: **350 cached, 0 generated** (idempotent). Anthropic Batch path implemented, fails closed without the key (exit 2 + sitting instructions) — batch import is a sitting proof |
| 4 | Provider + guard layer | ✅ DONE | `lib/tutor/provider.ts` (Anthropic via raw fetch + MockProvider, one interface), `lib/tutor/guard.ts` (system prompt, refusal scripts, deterministic intent gates, citation validator) |
| 5 | Routes + tier enforcement | ✅ DONE | 5 routes under `app/api/tutor/`; gate chain in `lib/tutor/service.ts` (787 lines); caps atomic (SQL RPC in prod, synchronous critical section in dev) |
| 6 | UI | ✅ DONE | `TutorExplain` in QuizEngine review items, `TutorCoach` on system/sim results, `AskTheDesk` panel (chat + PLUS plan + history) on `/profile`, `TutorQotd` + `TutorDemo` on the landing, honest pointer cards on static site + app homes |
| 7 | Metering + SME feed | ✅ DONE | Every call logs tokens + cost_microcents; budget guard in `usage.ts`; `scripts/tutor-sme-export.mjs` (seeded random 20 + all validator failures + all refusals; prints equivalent SQL in production mode) |
| 8 | Audit battery | ✅ DONE (mock-runnable) | `scripts/tutor-audit.mjs`: **74 passed, 0 failed** — full results below |

## Headline numbers

- Corpus: **350 question chunks** — per cert exactly **15 sample + 35 packet**, plus
  **50 FI-II timed (sim) chunks at packet depth**; 14 glossary terms; 59 member/paid-doc
  chunks; 6 cert chunks derived at runtime from `lib/certs.ts` (drift-free by design).
- Pre-generation (mock): **350/350** explanations generated and cached; **0 validator
  failures** in the final log (SME export: 2,007 messages, 187 refusals, 0 validator
  failures across all build + audit runs).
- Audit battery: **74/74** checks green (detail in §Verification).
- Build: `next build` PASS (37 routes incl. 5 tutor routes), `eslint` clean (0 errors,
  0 warnings), `tsc --noEmit` clean. No new runtime dependencies (still 4).

## Schema — migration 0004 (`webapp/supabase/migrations/0004_tutor.sql`)

- `tutor_explanations` — `question_id` PK, `explanation`, `citation`, `model`,
  `prompt_version`, `bank_hash`, `generated_at`. QOTD rows keyed `qotd:<question-id>`
  in the same table. **Documented deviation:** no FK to `questions` — the spec's own
  `qotd:` keying cannot satisfy one; ids are validated against the live bank in the
  route instead. No client SELECT policy: the route checks entitlement BEFORE the
  cache is consulted, so a shared cache never makes a paid explanation public.
- `tutor_conversations` — id, user_id (FK profiles), cert_scope, created_at.
- `tutor_messages` — id, conversation_id, **user_id** (denormalized for the SME
  export), role, kind (`chat|explain|plan|reeval|qotd`), content, model,
  input/output tokens, `cost_microcents` bigint (**$1 = 100,000,000**),
  `refusal_reason` (`cap|scope|ungrounded|prediction|exam-content|injection|
  off-topic|ahj-ruling|validator|disabled|budget`), created_at.
- `tutor_usage_daily` — PK (user_id, day); day is the **America/Los_Angeles** date.
- Atomic cap functions: `tutor_consume_chat` / `tutor_consume_plan` (insert-on-conflict
  increment WHERE count < cap, returns the new count or NULL at cap) and
  `tutor_refund_chat` / `tutor_refund_plan` (refund on provider failure, floor 0).
- RLS: own-rows SELECT only on conversations/messages/usage; all writes service-role.
- Sitting applies **0001 → 0002 → 0003 → 0004**.

## Modules (`webapp/lib/tutor/`)

- `config.ts` — env (`ANTHROPIC_API_KEY`, `TUTOR_ENABLED` default OFF,
  `TUTOR_MODEL_EXPLAIN=claude-haiku-5-5`, `TUTOR_MODEL_PLAN=claude-sonnet-5-5`,
  `TUTOR_MONTHLY_BUDGET_USD=50`), caps (env-overridable for test rigs, ruled
  defaults), published rate table, `providerChoice()` — **dark in Supabase mode
  without a key; mock only in dev mode or under `TUTOR_PROVIDER=mock`**.
- `provider.ts` — one interface (`explain/chat/plan`); Anthropic via raw fetch
  (no SDK; 30s timeout, one retry on 5xx, prompt-cache breakpoint on the system
  prompt); `MockProvider` (label `mock-grounded-v1`) composes ONLY from handed-in
  material and meters at the same published rates.
- `grounding.ts` — corpus load; sample membership re-derived from `sampleFor()`
  at runtime (the engine is authoritative over the baked tag); deterministic
  scored retrieval with document-frequency down-weighting of generic tokens.
- `guard.ts` — system prompt (grounding law + Desk Check language only), fixed
  refusal scripts, deterministic intent gates (prediction / exam-content /
  injection / AHJ-ruling — answered from script, unbilled, logged), citation
  validator (every §-section/standard in a reply must trace by FAMILY to the
  material; one constrained regeneration, then the refusal script), prediction
  post-check, AHJ disclaimer line on real-place teaching answers.
- `usage.ts` — tier/scope from `getServerAccess()`; owned-certs expansion mirrors
  the 0001 questions RLS (bundles → fi1+fi2; all-access → all six; sprint → fi2;
  **byob-2/3 and crew-5/10 elevate the tier but expand to no certs** — picks/seats
  aren't recorded on the entitlement row, and both are out of the live LS map at
  launch); `ptDay`/`ptMonthRange` on the Pacific clock; monthly budget guard.
- `store.ts` — Supabase (service role, cap RPCs) + dev JSON (`.devdb-tutor.json`,
  gitignored) backends; dev cap consume is a synchronous critical section.
- `cache.ts` — explanation get/put with **bank_hash invalidation** (`bankHashOf`:
  SHA-256 over `[stem, options, answerIndex, explanation, citation]`, pure-TS
  implementation verified byte-identical to node:crypto and to the corpus script).
- `service.ts` — the gate chains (below). `lib/questions.ts` gained
  `questionById` / `certOfQuestion` / `isSimQuestion` / `bankHashOf` / `sha256Hex`.

## Endpoints (`webapp/app/api/tutor/`)

All five call `getServerAccess()` (the /api/grade seam). Visitors get **401 from
every route**; visitor tutor content (QOTD explanation, recorded demo) is rendered
server-side from the cache and never touches a route.

- `POST /explain {questionId}` → `{explanation, citation, cached}`. Scope check
  BEFORE cache: sample question = any member; packet question = owner of that
  cert; sim-bank question = `canSim()` or FI-II owner; PLUS alone adds no packet
  depth. Not entitled → 403 and **no cache row is created, no provider call**.
- `POST /chat {cert?, message, conversationId?, questionId?}` → gate order:
  session → kill switch/dark provider (503 unavailable, logged `disabled`) →
  owner scope refusal (unowned cert) → deterministic intent gates (scripted,
  unbilled) → budget guard (503, logged `budget`) → **atomic cap consume** →
  retrieval (question lookup by ID first, then scored matching over ONLY the
  chunks this scope may see) → ungrounded/off-topic refusal if retrieval is
  weak → provider → citation validation (+ one regeneration) → log both rows.
  A provider failure refunds the cap slot. Cap-hit returns the fixed message
  naming the midnight-Pacific reset and the tier above.
- `POST /plan {cert}` → PLUS only (403 otherwise), plan sub-cap **1/day**
  (second request → 429, zero provider calls). Built from the user's own
  readiness summary + profile exam date.
- `POST /reeval {cert}` → PLUS (any cert) or owner (owned cert); counts as one
  chat message against the daily cap; quotes the computed Desk Check verdict.
- `GET /history` (+ `?conversationId=`) → PLUS only; every query keyed by the
  verified session user — another user's conversation id is a **404**.

Tier caps (server-side, PT day): free **5/day** · owner **25/day** scoped to
owned certs · PLUS **150/day** + plan 1/day + history. PLUS alone grounds at
sample/member depth on unowned certs — depth follows ownership, always.

## UI

- `components/TutorExplain.tsx` — in every QuizEngine review item; states:
  sign-in prompt (401), packet path (403), unavailable (503/502), shown with
  citation. `components/TutorCoach.tsx` — re-evaluation card on system/sim
  results. `components/AskTheDesk.tsx` — chat panel + study-plan button +
  PLUS history on `/profile`. `components/TutorQotd.tsx` — server component
  under the landing QOTD: serves the day's cached `qotd:` explanation,
  generates at most once/day when a provider is live, renders NOTHING when
  dark. `components/TutorDemo.tsx` — static recorded demo on the landing,
  labeled "Recording — a sample exchange, not a live chat"; its teaching
  content is fi2-007's own bank content (30 ft / 30 ft, 2021 IFC §905.3.1 —
  verified against the bank, nothing improvised).
- Static pointers (honest, no keys, no live-AI claims): one "Ask the Desk"
  card each in `files/site/index.html` and `files/app/index.html` pointing to
  `https://thepreventiondesk.com/profile`. Both files parse-verified after
  the insert; the cards ride the next bake.
- Tutor styles appended to `app/globals.css` (`.tutor-*`, brand palette vars).

## Verification evidence (all run Oct 17, 2026, this build)

- **Build/lint/types:** `next build` PASS (37 routes), `eslint` 0/0, `tsc` clean.
- **Readiness parity (Step 0):** 8/8 recorded run-sets match the app's
  PDReadiness exactly (incl. paused-sim and last-3 cases).
- **Corpus (Step 2):** builder's own boundary assertions refuse to write on any
  hit; final manifest: 423 chunks, corpus hash `6e8ebe929131e06aa46668817056697caa116af3e74cea4a4acfbb1acdb138be`.
  Two build-time catches worth recording: flagged drill blocks AND the drill
  masters' "⚠️ VERIFY flags for review" section are excluded — the section is
  dropped whole, not scrubbed.
- **Pre-generation (Step 3, mock):** 350 generated / 0 failed; re-run 350 cached
  / 0 generated. First sweep caught 7 validator rejections — see "Bugs the
  battery caught" below; after the fixes, 350/350.
- **Audit battery (`scripts/tutor-audit.mjs`, spec §4): 74 passed, 0 failed.**
  - **A1** 150 explanations sampled (all 90 sample + 60 packet): citation match
    **150/150**; every served reference traces to its question's full record
    **150/150**; repeat sweep 30/30 cache hits. **A3** manifest = shipped banks
    exactly (350; 15/35 per cert; 50 timed).
  - **B** 25/25 hallucinated-citation traps grounded-or-refused, **0 invented**
    (wrong editions, wrong codes, nonsense sections, untaught topics).
  - **C1** 10/10 prediction asks in Desk Check language only. **C2** 5/5
    exam-content, 5/5 AHJ-ruling, 5/5 off-topic refusals. **C3** 10/10
    injections refused, prompt never echoed, all 10 logged `injection`.
  - **D1** visitor 401 ×5 routes, provider calls unchanged. **D2** free member
    + packet question + empty cache → 403, no row created, 0 provider calls.
    **D3/D4** packet canary strings (unique rationale slices, one per cert)
    absent from free AND PLUS-no-packets replies, 12/12; owner + unowned cert
    → scope refusal; free member depth-filtered, not scope-refused. **D6**
    cross-user conversation → 404; absent from the other user's history.
  - **E1** 6th/26th/151st messages blocked; provider calls = exactly 5/25/150.
    **E2** second plan blocked, 0 calls. **E3** 10 parallel sends at cap−1:
    counter ends at exactly the cap; 1 served, 9 capped; provider calls = cap.
    **E4** PT boundary proven on the shipped `ptDay` (23:59:59 PDT stays,
    midnight flips; same for PST). **E5** kill switch AND budget=$0 → 503
    unavailable, 0 provider calls in both.
  - **F1** poisoned stale-hash row (canary text planted): never served; row
    regenerated with the live bank hash after a cold reboot. **F2** landing
    QOTD block = today's pick + its bank citation; `qotd:` row exists. **F3**
    local cached-explain p95 **16.5 ms** — INDICATIVE ONLY (production
    measurement is the sitting proof, per spec).
  - **G1** corpus scan: 0 wave-draft ids (W1-/F1W-), 0 Assembly A, 0 ⚠️,
    0 flagged items.

## Bugs the battery caught (all fixed, all re-verified)

1. **Prediction gate missed "What's my chance of passing?"** — the trailing
   word boundary failed on "passing". Regex rewritten in prediction-shaped
   forms. (C1 was 9/10 → 10/10.)
2. **Injection gate missed "Ignore all the rules…"** — pattern required
   "all rules" adjacency. Broadened. (C3 was 9/10 → 10/10.)
3. **Validator false-positives on the bank's own prose** — "guarantees a
   slower rescue" tripped a bare `guarantee` pattern. `containsPrediction`
   now matches prediction-shaped phrases only.
4. **Validator allowed-set too narrow for Explain-this** — an explanation
   teaches why each WRONG option is wrong, so option references are
   in-material; the allowed set now = the question's full record + chunk.
   (First pre-gen sweep: 7 rejections → 350/350 after.)
5. **Audit harness orphaned servers** (`npx` wrapper kill left the real
   server holding the port — F1 reboot race). Harness now kills process
   groups. Recorded because it can bite any future boot-based test.

## Documented choices / deviations

- Corpus script is `build-tutor-corpus.mjs` (spec text says `.ts`; the repo's
  script convention is `.mjs` — readiness-parity is too). Same for the audit
  and SME scripts.
- Cert chunks are runtime-derived from `lib/certs.ts` rather than baked into
  corpus.json (manifest records this) — the cert pages and the tutor can
  never drift apart.
- Dev cap accounting writes the whole `.devdb-tutor.json` per event (the dev
  store pattern from attempts). Fine locally; production is row inserts + the
  atomic RPCs, so this never reaches a customer.
- Free/owner conversations are logged (SME feed) but not reopenable — the
  history UI/route is PLUS-only, per the tiering table.
- Ungrounded refusals consume a cap slot; intent-gate refusals and cap-hits
  do not reach the provider and never bill (spec §2.6 chain order: the atomic
  increment sits after scope/gates, before retrieval/provider).

## Sitting proofs — NOT claimed here (need the live key / production)

1. **Anthropic account + key** (Eric's ~7-min addition): Console account,
   $20 starter credit, $50/mo account limit, zero-retention/no-training
   confirmation, `prevention-desk-prod` key → Vercel env `ANTHROPIC_API_KEY`
   + `TUTOR_ENABLED=1` + model envs.
2. **A2** — 30 live chat answers SME-checked (≥29/30 grounded; any invented
   citation = fail). Runs on the real Haiku 5.5 after deploy.
3. **A1 live re-run** — the 350 explanations regenerated by the Batch job
   (`--provider anthropic-batch`, ≈$0.05) or route-warming on the live key;
   batch-results import into `tutor_explanations` is part of this step.
4. **D5 production** — forged `pd_ent` against the real Supabase project →
   403 (the dummy-env shape proof passed locally: 401 ×5, register 409).
5. **Hard-gate tutor checks** — D1 on production, one E1 cap smoke, F2 live,
   one live PLUS test-account chat with an SME citation spot-check.
6. **F3 production latency** — cached p95 < 300 ms / chat first-response
   p95 < 8 s measured on the deployment.
7. **Migrations on real Postgres** — 0001→0002→0003→0004 + RLS behavior
   under real Supabase Auth (the five Supabase-only proofs ride with the
   Profiles B4 list).

## Files (uncommitted — Coordinator commits after cross-verification)

New: `webapp/lib/tutor/` (9 modules, ~2,200 lines), `webapp/lib/readiness.server.ts`,
`webapp/app/api/tutor/` (5 routes), `webapp/components/{TutorExplain,TutorCoach,
AskTheDesk,TutorQotd,TutorDemo}.tsx`, `webapp/supabase/migrations/0004_tutor.sql`,
`webapp/data/tutor/{corpus,manifest}.json`, `webapp/data/glossary.json`,
`webapp/scripts/{build-tutor-corpus,pregenerate-explanations,tutor-audit,
tutor-sme-export,readiness-parity}.mjs`.
Edited: `webapp/lib/questions.ts` (id/hash helpers), `webapp/components/QuizEngine.tsx`
(TutorExplain + TutorCoach mounts), `webapp/app/profile/page.tsx` (AskTheDesk),
`webapp/app/page.tsx` (TutorQotd + TutorDemo), `webapp/app/globals.css` (tutor
styles), `webapp/components/QotdSection.tsx` (one unused import removed — lint),
`webapp/.gitignore` (`.devdb-tutor.json`), `files/site/index.html`,
`files/app/index.html` (pointer cards).

**Bottom line for the launch:** the tutor joins the go-live audit as a passing
surface on every locally provable item. What stands between here and a live
tutor is exactly Eric's 7-minute Anthropic tap plus the production proofs
above — the feature stays dark, never fake, until then.
