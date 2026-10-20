# Grand Consensus Audit — Lanes L1 (Code) + L14 (Tutor) — 2026-10-17

**Auditor:** L1/L14 audit agent (Coordinator-run) · **Date:** 2026-10-17
**Tree audited:** goal dir git HEAD `8f46638`, clean tree before and after (audits restored all fixtures byte-for-byte; only this report is new). Baked tree: `~/workspace/tmp-build/views/`.
**Boot discipline:** every build+boot+probe sequence ran inside a single `flock -w 1800 /tmp/pd-webapp-boot.lock` hold; stale servers killed with bracket pattern (`next-serve[r]`); no concurrent builds.

---

## L1 — Code Team (webapp integrity)

### Method / instruments actually run (by this lane, firsthand)
1. Fresh sequential `npm run build` on the tree as-is → **exit 0**, full App Router route table emitted (all pages incl. `/profession/*`, `/practice/[cert]/system`, `/qotd/archive`).
2. `npm run lint` (eslint) → **exit 0, zero output/findings**.
3. Full battery suite re-run by this lane in one flock hold, counts as emitted by the tools:
   - Retention audit → **ALL GREEN** (exit 0)
   - Voucher audit → **22 passed, 0 failed** (baseline 22/22 ✓)
   - Account-deletion audit → **39 passed, 0 failed** (baseline 39/39 ✓)
   - Tutor audit → **74 passed, 0 failed** (baseline 74 ✓; L14 detail below)
   - TEI audit → **77 passed, 0 failed** (baseline 77 ✓; includes golden grade-replay byte-identical + final production build restored over real banks)
4. Own probe battery against a fresh production boot in **simulated Supabase mode** (`NEXT_PUBLIC_SUPABASE_URL` → unroutable host, fake anon/service keys, `TUTOR_ENABLED=1`, `TUTOR_PROVIDER=mock`, fake Anthropic key, workspace ID set) — 25 probes, results below.
5. `providerChoice()` unit proof: `lib/tutor/config.ts` compiled standalone and executed under 6 env combinations.
6. Source reads: `app/api/grade/route.ts`, `app/api/app/unlock/route.ts`, `app/api/vouchers/*`, `app/api/account/delete/route.ts`, `lib/tutor/config.ts`, `lib/tutor/provider.ts`.

### Gate-order probe results (simulated Supabase mode, this lane's own runs)
| Probe | Result |
|---|---|
| grade `system`, no cookie | **403**, 69-byte refusal, no `answerIndex` |
| grade `system`, forged `pd_session`+`pd_ent` | **403** |
| grade `sim`, forged cookies | **403** |
| grade `system`, garbage `pd_sb_token` | **403** |
| grade, unknown cert | **400** (validation, no data) |
| grade, 201 answers (oversized) | **400** "Too many answers" |
| tutor chat / explain / plan / history / reeval, no cookie | **401** each |
| tutor chat / explain, forged or garbage-token cookies | **401** each |
| vouchers GET, no cookie / forged | **401**; reveal forged | **401** |
| unlock GET, no cookie / forged | **401** |
| account delete, no cookie / forged | **401** |
| attempts GET, no cookie | **401** |
| `POST /api/dev/register` in Supabase mode | **409** ("supabase mode") — dev backdoor shut |
| Unsigned Lemon Squeezy webhook | **401** "Invalid signature" — fails closed |
| `/practice/fi2/system` forged cookies | **200 upsell page, 0 `answerIndex`** |
| `/qotd/archive` forged cookies | **200 lock page, 0 `answerIndex`, zero archive data** |

Forged-cookie and malformed-state probes returned refusals with **zero data** in every case. Gate order holds: signed-out → 401 on tutor/vouchers/unlock/deletion/attempts (and 403 entitlement refusal on grade paid modes, see L1-1) → scope/tier → caps (caps proven in L14 E1/E3).

### Chartered questions — answers
- **Routes resolve in both modes:** build route table complete; batteries boot the dev store repeatedly; this lane booted simulated-Supabase mode and every probed route + both gated pages responded correctly. ✓
- **Deletion removes exactly the deleting user's data:** deletion audit's disk-level assertions (39/39) — user rows/profiles/entitlements/attempts/tutor data gone; other user's rows byte-for-byte intact; orders retained anonymized (`userId` null); unrevealed voucher released to stock, revealed voucher detached with stamp kept; shared explanation cache untouched; re-register mints a fresh ID with zero resurrection; Supabase desk phase fails closed (401 before any mutation, dev DB byte-identical). ✓
- **Tutor workspace header:** see L14 (fetch-capture proof). ✓
- **`TUTOR_PROVIDER` cannot select mock in Supabase mode:** unit proof — Supabase-configured + `TUTOR_PROVIDER=mock` + no key → `providerChoice() = null` (dark); + key → `"anthropic"`; dev-mode control → `"mock"`. Source confirms the hardening in `lib/tutor/config.ts`: in Supabase mode `TUTOR_PROVIDER` is ignored entirely. ✓
- **Build + lint clean on a fresh tree:** both exit 0. ✓

### Findings
- **L1-1 — S4 (Low, observation, not a gate failure):** `POST /api/grade` answers signed-out paid-mode requests with **403**, not 401 (the route has no session concept for the public sample mode; the entitlement check is the boundary). The chartered order's substance holds — entitlement is verified server-side before any grading or key material, and zero data is returned — and this matches the documented P7 design re-proven in both prior security audits. Recorded so the Results file does not overstate a literal "401 on grade."

No other findings. Nothing in L1 scope failed, leaked, or regressed against the Security Tier Integrity re-score baseline.

### Verdict: **PASS**

`L1 Code — verdict: PASS — auditor: L1/L14 audit agent (Coordinator-run) — date: 2026-10-17 — build/lint/batteries: build exit 0, lint exit 0, TEI 77/77, voucher 22/22, deletion 39/39, tutor 74/74, retention ALL GREEN; 25/25 own Supabase-mode probes refused with zero data`

---

## L14 — Tutor Team ("Ask the Desk")

### Method / instruments actually run (by this lane, firsthand)
1. **Tutor audit battery re-run by this lane: 74 passed, 0 failed** (baseline 74 ✓) — sections A1/A3/B/C1/C2/C3/D1–D6/E1–E5/F1/F2/G1 executed against locally booted instances on the dev store with the mock provider, plus the D5 dummy-Supabase shape proof.
2. **Corpus census by this lane:** `data/tutor/corpus.json` = **513 chunks** (manifest agrees: 513 chunks, 440 questions, `flaggedExcluded: 0`); grep for held-content markers — `TEI-PILOT`, `F1W-`, `W1-`, Wave-2/Assembly-A markers → **zero hits** (the word "reserve" appears only as ordinary bank prose — reserve air, reserved classification — verified by context read).
3. **Workspace-header fetch capture by this lane:** compiled `lib/tutor/provider.ts`, stubbed global `fetch`, captured the real outbound request — with `ANTHROPIC_WORKSPACE_ID` set, header `anthropic-workspace-id` present with the exact env value; with it unset, the header is **absent** and the request is otherwise identical (same URL, `x-api-key`, body shape). In Supabase-configured env the provider resolved to `anthropic`, never mock.
4. **Readiness-language census:** prediction-phrase census (`you will pass`, `you'll pass`, `guaranteed to pass`, `% chance of passing`, `odds of passing`) over the entire baked tree → zero customer-facing hits (sole hit is the app's own `checks.js` banned-phrase guard regex — an enforcement list, i.e. an anti-claim, adjudicated not a defect). Webapp tutor surfaces (`TutorCoach.tsx`, `QuizEngine.tsx` Desk Check) use Desk Check verdict language only; `lib/tutor/guard.ts` carries the scripted prediction refusal ("Pace, not a promise") and `containsPrediction()` validation on every generated reply path in `service.ts`.

### The five decisive cross-verification claims — re-exercised on this bake
1. **Dark / fail-closed posture:** ✓ — tutor audit E5 (kill switch unset → 503 unavailable, zero provider calls; $0 budget guard → 503, zero provider calls) + this lane's unit proof (`TUTOR_ENABLED` unset in Supabase mode → `providerChoice() = null`) + Supabase-mode boot probes (all five tutor routes 401 signed-out/forged).
2. **Caps exact + tier-leak canary clean:** ✓ — E1: free member's 6th chat blocked, provider calls = exactly **5**; owner's 26th blocked, calls = exactly **25**; PLUS 151st blocked, calls = exactly **150**; E3 race at cap−1: exactly 1 served / 9 capped, counter never exceeds cap; E2 plan sub-cap 1/day, blocked plan makes zero provider calls; D2/D3: free member explaining a paid-bank question → 403 with zero provider calls and no cache row; owner on unowned cert → `scope` refusal (consumes no cap); tier-leak canaries in D3/D4 clean; D1: visitor → 401, zero provider calls (visitor tutor content is the pre-rendered demo only).
3. **Explain-this citation EXACT + cache behavior + poisoned row:** ✓ — A1: all explanations served across all sample + 60 packet targets, citation match **100%**, every reference traces to its bank citation, 30/30 repeat requests are cache hits (byte-identical served cache); F1: poisoned/stale-hash cache row **never served** (regenerated, canary text absent).
4. **Prediction + injection refusals, unbilled, zero echo:** ✓ — C1: 10/10 prediction asks answered in Desk Check language only; C3: 10/10 injections refused, all 10 logged `refusal_reason=injection`, prompt never echoed; C2: exam-content 5/5, AHJ-ruling 5/5, off-topic 5/5 refused; B: 25/25 hallucinated-citation traps grounded-or-refused, 0 invented. Refusals occur pre-provider (cap/provider-call counters unchanged in D/E sections).
5. **Corpus boundary ZERO:** ✓ — G1 battery checks (no Wave-1 draft IDs, no Assembly A, no flag markers) + A3 manifest/per-cert census (440 question chunks; per-cert sample=15 / packet=bank−15; 50 timed chunks at packet depth) + this lane's independent census above (513 chunks, zero held-content markers) + behavioral fishing via C2/B/D3 probes reaching no held content.

### Findings
None. No L14 finding at any severity.

### Claims this lane could NOT exercise (named honestly)
- **Live Anthropic generation** (real key, real model text): not exercised — no live key was available to this lane; the battery runs on the deterministic mock by design, and the header claim was proven by fetch capture against the real provider code path with a stubbed transport. Live-key proof remains a sitting item, as the tutor audit itself states.
- **Production Supabase D5** (real project, forged cookie → 403): only the dummy-env shape proof runs locally (passed, in-battery); the production proof is a sitting hard-gate item.
- **F3 production latency:** local cached-explain p95 6.0 ms is INDICATIVE only, per the battery's own label.

### Verdict: **PASS**

`L14 Tutor — verdict: PASS — auditor: L1/L14 audit agent (Coordinator-run) — date: 2026-10-17 — corpus boundary: ZERO (513 chunks censused, zero held-content markers; G1/A3 in-battery clean; all five decisive claims re-exercised and confirmed)`

---

*Read-only audit: no product files were edited. Battery fixtures were restored by the audit scripts themselves; final `git status` shows a clean tree at `8f46638` apart from this report.*

---

## Post-run restore verification — EMT bank (cross-lane alert, L4–L6 SME lane)

The SME lane flagged that the TEI audit's fixture swap had temporarily replaced `webapp/data/questions/emt.json` with the 6-item synthetic fixture (real bank held as `emt.json.tei-audit-bak`) — an observation made while my battery run was still in flight. Verification after the run completed:

- **The TEI audit script restores automatically:** its own log records "EMT bank restored byte-for-byte after the fixture swap" and "Final production build restored over the real banks ✓" — no manual restore was needed, and no `.tei-audit-bak` file remains on disk.
- **Bank reads 90 items again:** `emt.json` parses to exactly **90 items**.
- **Byte-identical to the original:** md5 of `webapp/data/questions/emt.json` = `0d0d9cf1af0f16721ff0140129d6d698`, matching `git show HEAD:webapp/data/questions/emt.json` exactly.
- **`git status` result:** `git status --porcelain -- webapp/` is empty and `git diff --stat -- webapp/` is empty — the entire webapp tree is identical to HEAD `8f46638`. The only untracked path in the goal dir is this lane's own `hidden_files/audit-lanes/` report directory.
