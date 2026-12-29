# Implementation Report 11 — Increment 11: Isolated Integration

**Date:** Dec 21, 2026 · **Tree:** `~/workspace/website-construction-2026-12-19/` · **Branch:** `isolated/integration-2026-12-19` · **Baseline:** `db87cad2` (Increment 10) · **This increment:** `b0482238` (gate) + `d382d96` (binding + reconciliation) + this report's commit.

**Order executed:** Eric's EXECUTION ORDER — ISOLATED INTEGRATION (Dec 21, 2026, 15:22 PST). Isolated tree only. No main merge, no GitHub push, no deployment, no spend. Fences held throughout: CLOSURE_ACTIVE · RC1 HOLD · Talk to Dispatch DARK · scoredSimulationEligible: false · SME 0/152 · originals preserved.

**States, kept distinct:** built (below) / verified (by the battery in §6, all run first-hand in this tree) / approved (nothing — SME 0/152, independent acceptance still owed by Slappy2).

---

## Task 1 — Branch / Codex reconciliation

Full report committed at `BRANCH-CODEX-RECONCILIATION-11.md`. Headlines:

- Repo `ejmill48/the-prevention-desk`: **85 branches** inspected via the GitHub connector; `main` head `f8da0384e573f8534a2854778d26ebaca1123af5` — unchanged (no drift). Families: `slippy/*` (~37), `app/*`, `app-hunt/*`, `copilot/*`, `dependabot/*`. **No `codex/*` branch exists**; the claimed branch `isolated/codex-passport-08` and commit `174d64cc…` exist on no reachable surface.
- Isolated tree: HEAD `db87cad2` at task start, history = Slippy increments 01–10 only.
- **Codex changes in reachable custody: records + one patch, zero code.** `~/workspace/codex-outputs-2026-12-20/` holds 11 routing records (37,164 B) about Codex work; the Receipt 08 patch crossed via Drive (17,456 B, SHA-256 `429332a432830e7c0f044c7ec507c78fb9d4a82839cb4283e2a683d2`, Drive id `1xayhwC8MamsGULLTp5DDKq_DmqqBiqI7`, not applied). Web.zip, Assembly.zip, IA006 source/APK, LIMITLESS-Cascadia.zip, Engineering-SHA256.txt, and the full Passport-Receipt-08.zip (14,066,202 B, pin `4808fb584402dd5851655de30ddddac9000fc19a2a9f30164658434bdb457e97`) remain **device-side on Miller, sender-stated hashes, NOT VERIFIED**. No merges were invented for changes that do not exist in custody.

## Task 2 — Unified ingestion gate v3, installed in the actual ingestion path

**Layer 1 — content gate fixed** (`webapp/scripts/ingestion-gate.mjs`): the item normalizer now accepts the estate's observed spellings (`correctOption`/`correct_option`/`correctAnswer`, `rationales` object/array, `domain`/`source`/`sourceEdition` provenance). New substantive checks: **DUPLICATE_OPTION_TEXT**, **ACTIVE_CONTENT** (script/iframe/object/embed/form, `javascript:` URLs, inline event handlers — rejected, never sanitized), **ledger consistency** (LEDGER_KEY_DISAGREEMENT, LEDGER_MAPPING_INCONSISTENT). Semantic-duplication findings are aggregated (one reason with pair count).

**Layer 2 — Gate v3 installed byte-exact** (`webapp/gates/`): `mandatory_gate.py` (14,261 B, `10db8fa1…`), its test file (`ae778cf9…`), the CI yml (`645dda46…`), and its MANIFEST.sha256 — all verified against the archive's own manifest; source archive `TPD_Mandatory_Ingest_Gate_v3_20261219.zip` SHA-256 `5a27b57c…` = sender pin. Install record: `webapp/gates/README-GATE-V3-INSTALL.md`, including Slappy2's HOLD findings and how each is answered. **The shipped CLI was NOT used as the path** — it passes `original_question_bank=None` / `canonical_lessons=None`, so C06/C08 can never fire from it (the HOLD's caller-trust defect). Instead `webapp/gates/run_gate_v3_host.py` supplies host-pinned inputs: inventory parsed host-side from the package's own MANIFEST.sha256, canonical lessons pinned from this tree's registry, original bank reconstructed from the package's own correction ledger. The driver never fabricates a reviewer packet.

**Unified path:** `webapp/scripts/unified-ingestion-gate.mjs` runs both layers; REJECT if either layer rejects or v3 reports a substantive failure (C02/C03/C05/C06/C07/C09/C10; C08 where the item carries a lesson mapping). C01/C04 absence prints **PROVENANCE: NOT ESTABLISHED** on every run — it blocks any claim of independent review, never hidden. The boundary check (`ingestion-boundary-check.mjs` §3) now invokes the unified gate, so the unified path is enforced by the route check and the build chain.

**Fail-closed battery** (`webapp/scripts/unified-gate-battery.mjs`, log in package): **15/15 pass.**

| Case | Fixture / mutation | Verdict |
|---|---|---|
| U0 positive control | ruled EMT-M2-L01 SAMPLE body package + FIXTURE reviewer packet anchored to host-emitted digests | ACCEPT, PROVENANCE: ESTABLISHED (fixture) |
| U0b positive, no packet | same package, no packet | ACCEPT, PROVENANCE: NOT ESTABLISHED |
| U1 (a) authentic negative | FO1 bundle `670728f0…` from `~/workspace/f12-fixture-2026-12-20/` | **REJECT** — DUPLICATE_OPTION_TEXT on FO1-CMD-033 (A≡D) and FO1-CMD-055 (A≡C); LEDGER_MAPPING_INCONSISTENT 85/110; 27 reasons total; **zero** ANSWER_IDENTITY/MISSING_RATIONALE schema artifacts (the Dec 20 run's 871-reason flood is gone) |
| U2a (b) tamper | positive package, one body byte flipped | REJECT — MANIFEST_MISMATCH (layer 1) + C02 (layer 2) |
| U2b (b) tamper | positive package, one manifest hash altered | REJECT — MANIFEST_MISMATCH |
| U3 (c) unsafe content | positive package + manifest-listed .html carrying `<script>` | REJECT — ACTIVE_CONTENT |
| U4 (d) missing evidence | SAMPLE body zip with no MANIFEST.sha256 | REJECT — MISSING_MANIFEST |

Gate v3's own bundled tests: **8/10 pass**; the 2 failures are its negative-fixture tests pointing at the producer's hardcoded `/working_dir/…` output path (fixtures absent there) — both fixture packages (AdvExp01 original + R1) were instead run from Gemini custody through the host driver: v3 raw verdict FAIL on both, as designed. The existing content-gate harness now executes F12 for real (scan dirs extended): **18 passed, 0 failed, 0 blocked** (was 17/0/1-blocked).

## Task 3 — Defects

**3a Navigation (Inc 10 assembled experience).** Inspected first-hand: lesson page progression + breadcrumbs, Academies hub links, ResumeTraining, Fi1JourneyRuntime/journey-state, RemediationPanel, guided-practice surfaces; plus a mechanical audit of 239 distinct literal hrefs against the 272-route table. Within the Increment 10 surfaces, **no broken wiring was found** — progression names each neighbour's real binding state, resume derives only from the device practice store, remediation links resolve through the recording lesson with an index fallback. (The audit's raw NO-ROUTE hits are legacy-mirror paths and `public/` assets outside the Inc-10 experience — pre-existing mirror surface, not Inc-10 wiring; not altered.) Two consequential wiring updates were required by the Task 3b state change and are recorded under 3b. Real-browser/keyboard/screen-reader behavior remains **NOT TESTED** (standing instrument limit).

**3b FO1-M2-L01 binding — BOUND.** The Inc03 R2 Part 1 body was assembled as tree-precedent header + verbatim Part 1 (source preserved unchanged), staged at `incoming/increment-11-fo1-binding/` with MANIFEST.sha256 (body 11,926 B, SHA-256 `04703fe0cb736e3a11569ee4eb3cdc2fd7d049264c39b2c8fd5b032dba7cab7b`), and run through the unified gate in the actual ingestion path: **Layer 1 ACCEPT · Layer 2 no substantive failures · unified ACCEPT, PROVENANCE: NOT ESTABLISHED**. Bound byte-exact at `webapp/data/canonical/bodies/FO1-M2-L01__FO1-M2-L01.md`, recorded in `supplemental-bodies.json` only (147 supplemental bodies) — the canonical registry stays byte-identical to the preserved nav-v4 registry of record (harness F11). **Census: 152/152 BODY_BOUND in isolation · SME 0/152 · DEV_ONLY_UNVERIFIED.** The authority pin (IFSTA 7e/NFPA 1020 vs WA SFMO 6e/NFPA 1021) is **NOT RESOLVED and recorded as not blocking**: the body asserts no single-edition alignment and carries both pathways labeled, per the ruled dual-pathway handling; the pin ruling itself remains Eric's for the SME phase. Seam receipt: `incoming/increment-11-fo1-binding/RECEIPT.md`. Consequential updates: served-smoke's FO1 assertion now checks the bound body; Delivery Guard case DG-07 (whose unbound-slot fixture was FO1-M2-L01) re-pointed — development READ now allowed (guard sees the body), learner READ still denied under CLOSURE_ACTIVE (guard battery 33/33).

**3c Practice credit.** Audited the full wiring: the sole finalize caller (`CanonicalLessonReader` → `finalizePracticeAttempt(lessonId, trackId, {attemptId, contentVersion: body.sha256})`), the store's once-only credit bound to (lesson, attempt, content version), per-item detail recording under the same attemptId, and every consumer (PassportPractice, ResumeTraining, Fi1JourneyRuntime, RemediationPanel). **No integration defect found**; nothing was rewired. Eric's hard constraint verified standing: `scoredSimulationEligible` stays false (content gate hard-rejects any `true` anywhere; Delivery Guard DG-06/DG-09 deny scored requests; guard posture probe passes). Practice harness 65/65.

## Task 4 — CI reality check

Audited the load-bearing suite for surrogate/mock logic. **Before:** the harnesses already exercise the shipped implementations — practice-state, delivery-guard, and miss-journal harnesses compile the actual `lib/*.ts` modules with tsc and require the compiled output; the engines harness executes the actual served `engines.js` in a vm; the tutor-gate imports built lib closures and reuses `lib/tutor/guard.ts` scorers; the ingestion harnesses execute the shipped gate scripts as subprocesses against authentic custody fixtures. A sweep for local redefinitions of shipped exports (`evaluateDelivery`, `finalizePracticeAttempt`, `recordPracticeDetail`, `practiceItemsFor`, `slotById`, …) across `scripts/` found **none**. Environment doubles (a localStorage stub for the store harness, fixture packages) supply inputs/environments, not logic. The known surrogate pattern from the Inc 15 review (`validateDgFixture`) exists only in custody material, **not** in this tree's suite. **After:** no rewiring was required — nothing in the suite grades a model of the code instead of the code; the full suite was re-run (§6) with the counts below. This is reported as an audit result, not padded into a change.

## Task 5 — Build + regression (all run Dec 21, 2026, in this tree; logs in the package)

| Check | Result |
|---|---|
| Production build (`npm run build` — assemble + boundary check + next build) | exit 0 |
| Canonical route check | ALL CHECKS PASSED — census 152/152 bound, 0 fail-closed, 0 not-integrated |
| Practice-state harness | 65 passed, 0 failed |
| Delivery Guard harness | 33 passed, 0 failed (was 32; DG-07 gained the closure-denial assertion) |
| Miss-journal harness | 46 passed, 0 failed |
| Engines harness | PASS — 48/48 exercises contract-valid |
| Ingestion gate harness | 18 passed, 0 failed, 0 blocked (F12 executes) |
| Unified gate battery | 15 passed, 0 failed |
| Ingestion boundary check | BOUNDARIES HOLD (185 servable files accounted) |
| Delivery leak probe | NO LEAKS |
| Gate posture probe | ALL POSTURES AS SPECIFIED |
| Served smoke | 19 passed, 0 failed |
| tsc --noEmit | exit 0 |
| ESLint (touched files) | 0 errors, 0 warnings |

**Diff (baseline `db87cad2` → HEAD):** 21 files, +1,631 / −20 (plus this report). New: `webapp/gates/*` (v3 install + host driver + install record), `webapp/scripts/unified-ingestion-gate.mjs`, `webapp/scripts/unified-gate-battery.mjs`, the FO1 bound body + staging package, `BRANCH-CODEX-RECONCILIATION-11.md`. Changed: content gate, boundary check, gate harness, guard harness (DG-07), served smoke (FO1), `lib/canonical.ts` (header record), `supplemental-bodies.json` (FO1 entry), `.gitignore` (`__pycache__/`).

## Unresolved dependencies

1. **Codex artifacts on Miller** — Web.zip / Assembly.zip / IA006 / LIMITLESS-Cascadia / Engineering-SHA256.txt / full Passport-Receipt-08.zip: holder upload into Drive Gemini Deliveries is the only route; until then CLAIMED, NOT VERIFIED, nothing to integrate.
2. **FO1 authority pin** — IFSTA 7e/NFPA 1020 vs WA SFMO 6e/NFPA 1021: Eric's ruling, needed for the SME phase (not for the isolated binding, per §3b).
3. **PLI / Slappy2 grades** — Inc03 R2 PLI receipt and any SME roster do not exist (confirmed Dec 21); the FO1 binding carries no independent review (PROVENANCE: NOT ESTABLISHED) and SME stands 0/152.
4. **Slappy2 independent acceptance** of Increments 09–11 remains owed; this report asserts nothing about it.
5. **Gate v3's independent-acceptance state** is unchanged by this install: Slappy2's HOLD stands for the joined estate; the install is isolated-lane only, under Eric's Dec 21 order.
6. **Browser-level verification** (screenshots, keyboard, screen reader, real media playback) remains NOT TESTED — standing instrument limit on this VM.

## Package

`website-construction-increment-11-2026-12-21.zip` — this report, `BRANCH-CODEX-RECONCILIATION-11.md`, COMMIT.txt, the increment's changed files, the bound FO1 body, the staged binding package, and the full log set (`inc11-logs/`), with an internal MANIFEST.sha256. Routed to the Slappy2 evidence folder (Drive id / bytes / MD5 in the coordinator's return). Uploaded ≠ acknowledged.
