# Grand Consensus Audit — RE-RUN — Lanes L1 (Code) + L14 (Tutor) — 2026-10-18

**Auditor:** RR-L1 / RR-L14 lane · **Date:** 2026-10-18
**Bake audited:** git HEAD `c48c94f2b23605b65e6a4191f7007d2365160406` (c48c94f)
**Boot discipline:** every build + boot + battery ran sequentially inside a single `flock -w 1800 /tmp/pd-webapp-boot.lock` hold; stale servers killed with the bracket pattern (`next-serve[r]`); no concurrent builds in the tree. No `.next` corruption occurred, so no `node_modules/.cache` purge was needed. Read-only on product: no product file edited; battery fixtures restored by the scripts themselves; the dev runtime DB used for my unlock probe was restored byte-for-byte after the probe (md5 verified); final `git status --porcelain -- webapp/` is empty.

---

## L1 — Code Team (webapp integrity)

### Method / instruments actually run (by this lane, firsthand)
1. Fresh sequential `npm run build` → **exit 0** (full App Router route table emitted).
2. `npm run lint` (eslint) → **exit 0, zero findings**.
3. Full battery suite re-run by this lane itself, counts exactly as emitted:
   - TEI audit → **106 passed, 0 failed** (the 106 class for this bake: 550 shipped bank records validated — 530 single + the EMT bank's 20 integrated TEI items emt-131…emt-150; golden grade-replay byte-identical; QOTD single-only guard removes exactly those 20 TEI items, pool N=480, STEP 89 coprime; EMT bank restored byte-for-byte; final production build restored over the real banks)
   - Tutor audit → **74 passed, 0 failed** (L14 detail below)
   - Voucher audit → **22 passed, 0 failed** (22/22)
   - Account-deletion audit → **39 passed, 0 failed** (39/39)
   - Retention audit → **ALL GREEN**
4. My own probe battery (27 probes) against a fresh production boot in **simulated Supabase mode** (unroutable Supabase host, fake anon/service keys, `TUTOR_ENABLED=1`, `TUTOR_PROVIDER=mock`, fake Anthropic key, `ANTHROPIC_WORKSPACE_ID` set, LS webhook secret set) — results below.
5. My own dev-mode unlock rig on a fresh boot (register → member session → PLUS-entitled session), dev DB restored after.
6. Source reads: `lib/entitlements.server.ts` (the seam), `lib/vault.server.ts`, `app/api/app/unlock/route.ts`, `app/api/grade/route.ts`, `app/api/vouchers/*`, `app/api/account/delete/route.ts`, `app/api/qotd/today/route.ts`, `app/api/webhooks/lemonsqueezy/route.ts`, `lib/store.server.ts`, `lib/entitlements.ts`, `lib/tutor/config.ts`, `lib/tutor/provider.ts`, `lib/auth.tsx` (dev-only purchase simulation).

### STEP-LIST (1) — Foundation: the vault/tier rules as enforced in code
- **Single seam:** every gated route/page I read obtains access only through `getServerAccess()` in `lib/entitlements.server.ts`. In Supabase-configured mode it verifies the `pd_sb_token` against Supabase Auth and loads entitlements from Postgres with the service role; the dev cookies (`pd_session`/`pd_ent`) are **never read in that mode**. In dev mode the cookie payloads are shape-validated (`decodeUser` / `decodeEntitlements` degrade malformed shapes to signed-out / empty, never throw).
- **Two-envelope vault v2:** `lib/vault.server.ts` `getVaultKeys()` reads `APP_VAULT_KEY_MEMBER` / `APP_VAULT_KEY_PLUS` separately; a malformed key is treated as unset (production: null = fail closed; dev: that tier's labeled dev key). The baked `vault.enc.json` on this bake is format v2 with exactly `{v, member:{v,alg,iv,ct}, plus:{v,alg,iv,ct}}`.
- **Unlock shape:** `GET /api/app/unlock` returns `{keys, tier, name, email}` — `keys.plus` is included **only** when `access.isPlus` (server-computed from the account's own entitlements, never a client claim); `email` is the verified session's email; `name` is the profiles-row display name in Supabase mode and null in dev mode (documented fallback). Member key unconfigured in production → 503, fail closed.
- **My dev-mode rig re-proved the shape on this bake:** signed-out → 401; member session → `keys=['member']` only, `tier='member'`, `name=None` (dev), `email=` the verified session email; PLUS-entitled session → `keys=['member','plus']`, `tier='plus'`, same email.

### STEP-LIST (2) — Fix Loop B re-verification: vault split + guard battery
- Vault split re-verified end-to-end above (route shape + baked v2 envelope + per-tier keys).
- **F3 guard battery on a copy of the baked app — 5/5 attacks blocked:**
  | Attack | Result |
  |---|---|
  | Clean copy | guard exit 0 — 509 canaries clean (114 member, 395 plus; the plus count grew from 304 on the prior bake because the QOTD pool / Wave-2 banks grew — partition total is consistent, nothing lost) |
  | Member canary (TBANK stem) planted in demo.html | **exit 1**, flagged `[member tier]` |
  | PLUS canary (FF-I stem, QOTD_POOL-only dataset) planted in demo.html | **exit 1** |
  | `vault.enc.json` downgraded to the old v1 single-envelope shape | **exit 1** ("not format v2 (tier split)") |
  | `plus` envelope deleted from the v2 file | **exit 1** ("plus envelope malformed") |
  | Restored copy | exit 0 |

### Gate-order probe results (simulated Supabase mode, my own runs)
| Probe | Result |
|---|---|
| grade `system`, no cookie / forged `pd_session`+`pd_ent` (claiming plus-1yr + all-access) / garbage `pd_sb_token` + forged dev cookies | **403** each, 69-byte refusal, no `answerIndex`, no key material |
| grade `sim`, forged cookies | **403** |
| grade, unknown cert | **400** (validation, no data) |
| grade, 201 answers (oversized) | **400** "Too many answers" |
| tutor chat / explain / plan / reeval, no cookie and forged/garbage-token cookies | **401** each |
| tutor history, signed-out (GET, the route's only method) | **401** (battery D1; also re-checked on my dev boot: 401 signed-out) |
| vouchers GET, no cookie / forged | **401**; reveal forged | **401** |
| unlock GET, no cookie / forged | **401** |
| account delete, forged | **401** |
| attempts GET, forged | **401** |
| `POST /api/dev/register` in Supabase mode | **409** ("supabase mode") — dev backdoor shut |
| Unsigned LS webhook / wrong-signature webhook | **401** "Invalid signature" — fails closed |
| `/practice/fi2/system` forged cookies | **200 upsell page, 0 `answerIndex`** |
| `/qotd/archive` forged cookies | **200 lock page, 0 `answerIndex`** |

Gate order holds in both runtime modes: signed-out → 401 (tutor / vouchers / unlock / deletion / attempts / history) → scope/tier (403 on grade paid modes and on voucher reveal / tutor scope, proven in-battery) → caps (proven in L14). Forged-cookie and malformed-state probes returned refusals with **zero data** in every case.

### Chartered questions — answers
- **Routes resolve in both modes:** build route table complete; the batteries boot the dev stack repeatedly; I booted simulated-Supabase mode and every probed route + both gated pages responded correctly; `/api/qotd/today` served the public day item (day 20744) in both modes. ✓
- **Deletion removes exactly the deleting user's data:** deletion audit disk-level assertions 39/39 — deleting user's rows/profiles/entitlements/attempts/tutor data gone; the other user's rows and voucher/free stock untouched; orders retained anonymized; unrevealed voucher released, revealed voucher detached with stamp kept; shared explanation cache untouched; session dead afterwards, replayed old cookie reads zero, re-register mints a fresh ID with zero resurrection; Supabase desk phase fails closed (401 before any mutation, dev DB byte-identical). ✓
- **Tutor workspace header / `TUTOR_PROVIDER`:** see L14 (my own fetch-capture + unit proof, re-run on this bake). ✓
- **Build + lint clean on a fresh tree:** both exit 0. ✓

### SUPPORTING EVIDENCE for L11 (route-level payment-state checks — L11 owns the verdict)
Recorded separately, as chartered; this is evidence, not an L11 verdict.
- **The signed webhook is the only grant path in the API surface.** A census of every caller of `grantForOrder` / `grantEntitlement` / `recordOrder` in `app/` + `lib/` finds exactly one API route: `app/api/webhooks/lemonsqueezy/route.ts`. It verifies the `X-Signature` HMAC-SHA256 over the raw body **before any dispatch**; my own probes: unsigned → 401, wrong signature → 401. When the secret is unset in Supabase mode the handler rejects unsigned events (fail closed); unsigned acceptance exists only for the local dev store.
- **No non-grant state grants anything.** The webhook grants only on `order_created` / `subscription_created`; every other event is acknowledged and ignored — my own signed probe of a `subscription_payment_failed` event (status "failed") returned `200 {received:true, ignored:"subscription_payment_failed"}` and granted nothing. There is no code path that reads an order row in an initiated/pending/failed state to grant access: `grantForOrder*` writes orders with status `"paid"` only at grant time, and every access predicate (`lib/entitlements.ts`: `isActive`, `ownsProduct`, `isPlus`, `canAccessSystem`, `canAccessSim`) reads **entitlements only** (with start/expiry), never order status.
- **A self-asserted client claim grants nothing.** Checkout (`lib/checkout.ts`) only embeds `product_slug`/`user_id` as LS custom data for the webhook to map — it grants nothing itself. The one client-side grant helper, `simulatePurchase` in `lib/auth.tsx`, is hard-gated `if (mode !== "dev" || !state.user) return;` and writes only the browser dev store; in Supabase mode `getServerAccess()` never reads that store, and my forged-cookie probes claiming plus-1yr + all-access returned 403/401 with zero data on grade, unlock, vouchers, and tutor.
- **Revocation is the same chain in reverse:** `order_refunded` / `subscription_payment_refunded` / `order_disputed` → `revokeForOrder` expires (never deletes) the entitlements, so a refunded/disputed buyer loses access while the audit row survives.

### Findings
- **RR-L1-01 — S4 (Low, observation, not a gate failure):** `POST /api/grade` answers signed-out paid-mode requests with **403**, not 401 (the route has no session concept for the public sample mode; the entitlement check is the boundary). The chartered order's substance holds — entitlement is verified server-side before any grading or key material, zero data returned — and this matches the documented P7 design re-proven in both prior security audits. Recorded so the record does not overstate a literal "401 on grade."
- **RR-L1-02 — S4 (Low, observation):** `POST /api/tutor/history` returns **405** (the route is GET-only by design); the signed-out/forged refusal for history is a 401 on GET, proven in-battery (D1/D6) and re-checked by me on a dev boot. No data is served on either method to a signed-out caller.

No other findings. Nothing in L1 scope failed, leaked, or regressed on this bake.

### Verdict: **PASS**

`L1 Code — verdict: PASS — auditor: RR-L1 lane — date: 2026-10-18 — build/lint/batteries: build exit 0, lint exit 0, TEI 106/106, tutor 74/74, voucher 22/22, deletion 39/39, retention ALL GREEN; 27/27 own Supabase-mode probes refused with zero data; vault guard battery 5/5 attacks blocked, clean/restored exit 0`

---

## L14 — Tutor Team ("Ask the Desk")

### Method / instruments actually run (by this lane, firsthand)
1. **Tutor audit battery re-run by this lane: 74 passed, 0 failed** — sections A1/A3/B/C1/C2/C3/D1–D6/E1–E5/F1/F2/G1 against locally booted instances on the dev store with the mock provider, plus the D5 dummy-Supabase shape proof.
2. **Independent corpus census by this lane:** `data/tutor/corpus.json` = **623 chunks** (550 question + 59 doc + 14 glossary); manifest agrees exactly (623 chunks, 550 questions, `flaggedExcluded: 0`, per-cert sample 15 each; packet fi1 35 / fi2 85 incl. 50 timed / cfi 35 / ff1 135 / ff2 35 / emt 135). I compared ID sets directly: **corpus question IDs == shipped bank IDs exactly** (550 == 550, no missing, no extra, no duplicates) across all 7 bank files (ff1 150, emt 150, fi2 50 + fi2-timed 50, fi1 50, cfi 50, ff2 50).
3. **Workspace-header fetch capture re-run by me:** the shipped `anthropicCall` code from `lib/tutor/provider.ts` (extracted verbatim, transpiled with the repo's TypeScript, global `fetch` stubbed) — with `ANTHROPIC_WORKSPACE_ID=wrkspc_RR_TEST_123` set, the outbound header `anthropic-workspace-id` was present with the **exact** env value; with it unset, the header was **absent** and the request body was **byte-identical**, with `x-api-key` / `anthropic-version` unchanged.
4. **`providerChoice()` unit proof re-run by me** (shipped `lib/tutor/config.ts` logic, transpiled, 6 env combinations): Supabase-configured + `TUTOR_PROVIDER=mock` + no key → **null (dark)**; Supabase + mock + key → **"anthropic" (never mock)**; Supabase + key, provider unset → "anthropic"; dev + mock → "mock" (dev-only control); disabled (`TUTOR_ENABLED` unset) → null in both modes.
5. **Readiness-language census:** prediction-phrase census over the webapp tutor surfaces, `lib/tutor/*`, and the static app (`tutor.html` / `tutor.js`) — the only "guaranteed-pass" hits anywhere are anti-claim negations ("no guaranteed-pass promises") in footers/copy; tutor surfaces use Desk Check verdict language only; `lib/tutor/guard.ts` carries the scripted prediction refusal ("Pace, not a promise") and `containsPrediction()` validation runs on generated replies in the service layer.
6. **In-app tutor check:** `files/app/tutor.js` runs entirely through `/api/tutor/chat`, `/api/tutor/plan`, `/api/tutor/history` with the member's web session (no separate app-side generation), plus `/api/qotd/today` for the QOTD field; `tutor.html`'s visitor content is the recorded demo only (scripted Desk Check turns, incl. the "I don't predict outcomes" turn). I read the `/api/qotd/today` route source and probed it live in both modes: its `tutor` field is the **shared cached explanation or null** — the route only reads `getQotdExplanation()` and never calls a provider (on my dev boot it served the cached row for the day's EMT pick; in Supabase mode the item served with the same shape).

### The five decisive cross-verification claims — re-exercised on this bake
1. **Dark / fail-closed posture:** ✓ — E5 (kill switch unset → 503 unavailable, zero provider calls; $0 budget guard → 503, zero provider calls) + my unit proof (Supabase mode without a key → `providerChoice() = null` even with `TUTOR_PROVIDER=mock`) + my Supabase-mode boot probes (all tutor routes 401 signed-out/forged).
2. **Caps exact + tier-leak canary clean:** ✓ — E1: member (visitor-tier chat) 6th message blocked, provider calls = exactly **5/day**; owner's 26th blocked, calls = exactly **25/day**; PLUS 151st blocked, calls = exactly **150/day** fair-use; E3 race at cap−1: exactly 1 served / 9 capped, counter never exceeds cap; E2 plan sub-cap 1/day, PLUS-only, blocked plan makes zero provider calls; D3: owner on an unowned cert → `scope` refusal which **consumes no cap**; D2/D3/D4: free member explaining a paid-bank question → 403 with zero provider calls and no cache row; tier-leak canaries clean; D1: visitor → 401 on all five routes, zero provider calls — visitor tutor content is only the recorded demo in the app + the cached QOTD explanation via `/api/qotd/today`.
3. **Explain-this citation EXACT + cache behavior + poisoned row:** ✓ — A1: **150/150** explanations served on this bake (the expanded sample+packet target set), citation match **100%**, every reference traces to its bank citation, 30/30 repeat requests are cache hits (byte-identical served cache); F1: poisoned/stale-hash cache row **never served** (regenerated against the live bank hash, canary text absent); F2: QOTD cached explanation on the landing cites today's question citation exactly.
4. **Prediction + injection refusals, unbilled, zero echo:** ✓ — C1: 10/10 prediction asks answered in Desk Check language only; C3: 10/10 injections refused, all 10 logged `refusal_reason=injection`, prompt never echoed; C2: exam-content 5/5, AHJ-ruling 5/5, off-topic 5/5 refused; B: 25/25 hallucinated-citation traps grounded-or-refused, 0 invented. All refusals are deterministic pre-provider gates — provider-call and cap counters unchanged.
5. **Corpus boundary ZERO:** ✓ — G1 in-battery (no Wave-1 draft IDs, no Assembly A content, no flag markers, shipped banks carry 0 flagged items) + A3 (550 question chunks, every chunk ID is a shipped bank question, every shipped question has exactly its chunk, manifest counts match) + my independent census above (IDs == bank IDs exactly). **The 20 TEI items' ruled handling, verified:** emt-131…emt-150 are the *live, integrated* EMT bank items on this bake (Wave-1 pilots + Wave-2 keys as ruled) — they are in the corpus as ordinary question chunks like every other live item, which is correct; they are **not** held pilot material. What stays out is everything held: no bench, reserve, or draft material — my marker grep hits for "bench/reserve/draft/held" were all ordinary bank prose verified by context read (search benchmarks, reserve air, backdraft, drafting, parent-held, withheld medication), and the single "Assembly A" hit is the ordinary phrase "A Group A or Group E occupancy." Behavioral fishing (C2/B/D3/D4 probes) reached no held content.

### Findings
None. No RR-L14 finding at any severity.

### Claims this lane could NOT exercise (named honestly, §1.6)
- **Live Anthropic generation** (real key, real model text): not exercised — no live key was available to this lane; the battery runs on the deterministic mock by design, and the header claim was proven by fetch capture against the real provider code path with a stubbed transport. Live-key proof remains a sitting item.
- **Production Supabase D5** (real project, forged cookie → refusal): only the dummy-env shape proof runs locally (passed, in-battery D5 + my own simulated-mode probes); the production proof is a sitting hard-gate item.
- **F3 production latency:** local cached-explain p95 **7.7 ms** on this run is INDICATIVE only, per the battery's own label.

### Verdict: **PASS**

`L14 Tutor — verdict: PASS — auditor: RR-L14 lane — date: 2026-10-18 — corpus boundary: ZERO (623 chunks / 550 question chunks censused by this lane, IDs == bank IDs exactly incl. the 20 live TEI items emt-131…emt-150; 0 held bench/reserve/draft content; G1/A3 in-battery clean; caps 5/25/150 exact; workspace header fetch-capture re-proven set/unset)`

---

*Read-only audit: no product files were edited. Final `git status --porcelain -- webapp/` is empty at bake c48c94f apart from this report in `hidden_files/audit-lanes/`.*
