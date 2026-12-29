# Implementation Report 09 — Authoritative Website Integration + Delivery Guard & Ingestion Corrective

**Date:** Dec 20, 2026 · **Tree:** `~/workspace/website-construction-2026-12-19/` · **Branch:** `isolated/integration-2026-12-19` · **Parent commit:** `00aa0587954f31abf577d67fb78febe02614d38e` (Increment 08)

**Directives executed:** Eric's AUTHORITATIVE WEBSITE INTEGRATION directive (Dec 20, 2026, 07:37 PST, seven items) as governed by the ADDITIONAL OWNER DIRECTIVE — MANDATORY CORRECTIVE ENGINEERING: DELIVERY GUARD & INGESTION (Dec 20, 2026, ~07:40 PST). The DG-01..DG-12 assurance report was searched for in `~/workspace/gemini-session11-custody/`, `~/workspace/increment02-hold-2026-12-19/`, and this tree — **NOT FOUND**. The corrective was implemented against Eric's own enumeration in the directive; the DG-number mapping used is documented in `webapp/scripts/delivery-guard-harness.mjs` and labeled a construction wherever reported. The submitted source candidate line (candidate registry correction-2026-12-19.4 / nav-v4 of record) is preserved untouched; everything below is a new, separately identified revision (Increment 09) on the isolated branch. No push, no merge, no deployment.

**Fences held throughout:** CLOSURE_ACTIVE · RC1 HOLD · $0 spend · originals byte-exact · no replacement banks · Talk to Dispatch DISABLED · HazMat Technician development-only · scoredSimulationEligible: false · SME 0/152 unchanged · no bound body's bytes edited.

---

## Item 1 — Canonical identity & content verification (152 slots)

The canonical route check (`webapp/scripts/canonical-route-check.mjs`) now verifies content, not just pins — 25 new Increment 09 assertions, all PASS. Census from the check itself: **slots=152 · bound=151 (registry 5 + supplemental 146) · fail-closed=0 · not-integrated=1**. The one not-integrated slot is **FO1-M2-L01** — unchanged, external blocker (below).

New assertions: no two bound bodies share a content hash (151 pins distinct); all 149 lesson-md bodies state their own canonical code, carry the SME hold label (`PENDING SME`), meet a 2,000 B substance floor (smallest bound body of record: 2,300 B), and carry their slot's canonical title in the head under dash/&/case normalization; every slot's registry record carries `DEV_ONLY_UNVERIFIED` + `PENDING SME — NOT GRANTED`; no orphan files in `data/canonical/bodies`.

**Finding (reported, never byte-fixed):** three bodies carry title *wording* variants against their slot titles — FF1-M2-L01 (topic prefix, drops "Stages"), FF1-M1-L04 ("Exit Discipline" vs slot "Exit Protocol"), DO-M3-L02 (different title wording, same topic per the Increment 03 binding). They stand in the check as a named, reasoned allowlist; a fourth variant fails the check. The two player bodies are verified by pin + presence (one is the quarantined HM_AWARENESS-M2-L02 player, fenced).

## Item 2 — EMT-M2-L01 reconciliation (verified, not rebuilt)

Route-check assertions now pin the reconciliation on every run: EMT-M2-L01 remains bound in the candidate registry to the SAMPLE & OPQRST standalone body at sha256 `e0f03087c3dc73a66b3834e3b416aaaa96c8a1592026f87849dd1651dc6a6ea0`; its registry provenance note stands (production-lane EXPANSION from the Session 15 module_02 §2.1 seed — NOT the recovered original standalone body; original recovery remains open); the uncoded S28 Airway body (sha256 `9e4babf7bb7199152d1f43e35ce7cbe1b4055ef1d1d045562a995f6d0fa61007`) is bound to no lesson under no code; EMT-M1-L02's clinical SME hold stands (asserted by the Delivery Guard battery, DG-05).

## Item 3 — Delivery-layer enforcement

- **Delivery Guard built** — `webapp/lib/delivery-guard.ts`: a pure policy engine over the records of record (candidate registry + supplemental bindings + quarantine overlay). Roles resolve from trusted server-side records (`resolveRoleFromRecords` over the tree's auth posture + session record; unknown posture → no role). Fail-closed on unknown role, operation, lesson identity, approval state. Rules: Talk to Dispatch denies for every role/mode; quarantined body denies READ/PRACTICE for all roles (development INSPECT reaches the record only, body bytes never delivered); CLOSURE_ACTIVE denies learner READ/PRACTICE; HazMat Technician is development-only; the EMT-M1-L02 clinical hold denies learners and rides on the face of development decisions; a scored request denies everywhere; an unbound slot delivers nothing; SME-not-granted practice rides the unscored / serverVerified:false / credentialAward:false constraint. The registry's recorded alias (HMA-M2-L02) resolves; near-miss substitutions deny — no fuzzy matching.
- **Wired:** the lesson page computes the guard's learner + development verdicts server-side and renders them on the page face ("Delivery guard: learner delivery BLOCKED — CLOSURE_ACTIVE…; development inspection allowed (…)"). The proxy closure gate remains the edge enforcement (defaults enabled, fail-closed without GATE_PASSWORD — asserted in the route check).
- **Behavioral fence proof:** the route check exercises the quarantine filter semantics against the real recovered HazMat Awareness bank — the unfiltered bank contains all five fenced items (the fence is load-bearing) and the filter removes every one across all item kinds. QOTD pool (608 pinned IDs, original estate namespace) intersects the fence nowhere and carries no ERG signature. The AdvExp carrier signatures (FIG-HZ-ERG-01, FC-HMA-002, SUPP-HMO-004, SIM-CASC-002) appear nowhere in the servable tree outside the quarantine ledger. Practice sampling remains wired only through `practiceItemsFor`/`isQuarantinedItem` in `lib/canonical.ts`.
- **Battery:** `scripts/delivery-guard-harness.mjs` — **32 passed, 0 failed** (positive, negative, adversarial cases mapped to DG-01..DG-12 as documented in the harness header).

## Item 4 — Slippy's own mandatory ingestion gate

**Built:** `webapp/scripts/ingestion-gate.mjs` (read-only; never writes to the package or the tree) + `webapp/scripts/ingestion-gate-harness.mjs`. Gemini's Gate v3 and the 10r1 `ingestion_gate_v5.py` were **NOT installed** (both under independent-verification HOLD; the 10r1 gate was read for reference only). The gate is content-based and fail-closed: manifest + member hashes; empty/unreadable archive rejection; canonical code + head-title + topic match against the registry; scoredSimulationEligible:true rejection anywhere asserted; held/quarantined content rejection by content hash and by signature; ERG routing-defect pattern (UN1005 + 300 ft + Table 1 + no Table 3); unknown lesson identities; false status claims; trivial bodies; bank checks — answer identity, option integrity, key concentration, grouped rationales, repeated choice sets, semantic duplication (stem Jaccard ≥ 0.85), substantive item-level rationales, correction-ledger requirement when corrections are carried, trusted citation provenance. Member-type allowlist: content only, never code.

**Battery: 17 passed, 0 failed, 1 blocked.** Fixtures: F1 ruled SAMPLE package ACCEPTED; F2 genuine custodied AdvExp01 archive REJECTED on the ERG defect's content; F3 FO-I regression derived from the custodied QA doc export (ground truth re-derived first-hand: 20 items, keys A12/B8/C0/D0) REJECTED on key concentration despite "balanced" metadata; F4 flipped byte → manifest mismatch; F5 scored:true → rejected; F6 quarantined player bytes renamed → rejected by content hash; F7 empty archives → rejected; F8 unknown code → rejected; F9 substituted title → rejected; F10 grouped rationales → rejected; F11 registry comparison against the preserved nav-v4 archive (tree registry byte-identical, sha256 `3f56235d…`; ordered 152-identity set equal — none missing, additional, duplicated, or substituted).

**F12 BLOCKED (external custody):** the authentic rejected FO-I archive (sha256 `670728f0…`) is **not in this VM** — last recorded in the owner's Library custody. The harness carries a ready fixture slot that reports this one execution BLOCKED; no archive was fabricated and no rebuilt copy substituted.

## Item 5 — Connections (no functioning component replaced)

- **FI-I capstone:** the Integration Support Pack's journey bundle members are preserved byte-exact at `webapp/data/fi1-journey/` (JSON sha256 `195ef8e5057c38f764fd7029105583ffcc95ca3cd78c97ef2bdf63fc3e0cc6b0`; MD sha256 `7b848afe2a10e7150cd3b8480bd2fc32f650459e2ec3f4f76a193cbc7499b0cd`; route-check pinned). New surface `/academies/guided-practice/fi1-journey` links the bundle's 16 canonical lessons, in bundle order, to their bound routes; the bundle's own status (`EDUCATIONAL_INPUTS_READY_NOT_RUNTIME_INTEGRATED`) is stated on its face and **not upgraded** — linkage is not runtime integration. The bundle's serial acceptance test (offline attempt → force-terminate → duplicated sync → instructor observation vs AdvExp08 LAB-FI1-01 → exactly 4 Passport record types → exactly 1 Miss Journal follow-up) requires the joined Expo build, which is not this tree: recorded on the page as **owed, NOT RUN** — not simulated or approximated. Supporting assets remain Drive references; their bytes are not in this tree.
- **Hub:** FI-I journey card added to `/academies`. **Cross-links:** Career Passport → Miss Journal and Miss Journal → Career Passport (both directions, route-check asserted). **FI1-M3-L04** lesson page links the Panel Evidence Lab via a `GUIDED_PRACTICE_LINKS` entry labeled "guided practice surface — media binding NOT made (collision unresolved)". **Media player:** the Assembly observation surface's media reference remains the placeholder; **no player exists and none was fabricated** — navigation/linkage only, gap stated.

## Item 6 — Increment 10 receiving seam

Built at `incoming/increment-10/` (tree root, OUTSIDE the servable webapp): the 10r1 bundle staged byte-exact (22,054 B, sha256 `e51797230542caa6714c04a8ea98f5077eb747011b02de25837261994701924d`, copy hash re-verified at staging), `INTAKE.md` (intake path, staging location, gate hookup: independent verification first, then this tree's gate for content; code travels the engineering review path), and `RECEIPT-2026-12-20.md`. **Recorded gate verdict on the staged bundle: REJECT (exit 1)** — no `MANIFEST.sha256` (JSON manifest instead) + 8 executable members off the content allowlist. That is the seam working as designed: the bundle is an engineering delivery whose components integrate only after independent verification, which remains HOLD. The route check asserts on every run that no 10r1 component filename exists under `webapp/`. **The original Increment 10 bundle is NOT in custody** (sender-reported only) — noted, not substituted.

**Practice-store binding extension (corrective spec, Increment 10 integration clause):** `lib/practice-state.ts` — `finalizePracticeAttempt` now validates canonical lesson identity + track match (unknown/mismatched identities record NOTHING, fail closed), is idempotent per attempt identity (same attempt id finalizes exactly once), and binds every new event to attempt identity, content version (the bound body's SHA-256, passed by the reader), and the store's learner identity of record. Posture stated plainly: this isolated tree has no authenticated server learner, so `learnerKey` carries the device-local store's boundary key (`tpd_practice_state_v1`) — the record is bound to this store's identity and the field upgrades when server auth lands. The Increment 04 contract is unregressed: battery **65 passed, 0 failed** (53 standing + 12 new G-section cases).

## Item 7 — Test battery, commit, package

All run Dec 20, 2026, in this tree (exit codes 0 unless stated):

| Check | Result |
|---|---|
| Canonical route check (incl. 25 new Inc09 assertions) | ALL CHECKS PASSED — census 152 / 151 bound / 0 fail-closed / 1 not-integrated |
| Candidate v4 suite (integration tree) | ALL PASS (XP policy + web launch tests) |
| Practice-state harness | 65 passed, 0 failed |
| Miss-journal harness | 46 passed, 0 failed |
| Engines harness | 48/48 exercises contract-valid, PASS |
| QOTD pin | ✓ 608 ids |
| Ingestion gate harness | 17 passed, 0 failed, 1 blocked (F12, custody) |
| Delivery guard harness | 32 passed, 0 failed |
| tsc --noEmit | exit 0 |
| ESLint (all touched files) | clean (0 errors, 0 warnings) |
| Production build (`npm run build`) | exit 0 |
| Served smoke (`scripts/served-smoke.mjs`, new) | 14 passed, 0 failed |

Served smoke evidence (production build, GATE_ENABLED=0 dev posture): hub + journey card 200; FF1-M1-L01 guard verdict renders (learner BLOCKED — CLOSURE_ACTIVE); EMT-M2-L01 SAMPLE served; FO1-M2-L01 explicit not-integrated; HM_AWARENESS-M2-L02 fence served, no player frame, quarantined player URL 404; FI-I journey + Panel Lab 200; Passport ↔ Journal cross-links served; signed-out journal POST → 401; QOTD 200.

**Screenshots: NOT TESTED** (standing instrument limit — headless Chromium blocked by domain policy). Real-browser, keyboard, and screen-reader behavior: **NOT TESTED** — Slappy2's environment.

## Source diff (files changed)

Modified: `webapp/app/academies/[lessonId]/page.tsx` · `webapp/app/academies/page.tsx` · `webapp/app/academies/passport/page.tsx` · `webapp/app/profile/miss-journal/page.tsx` · `webapp/components/CanonicalLessonReader.tsx` · `webapp/lib/practice-state.ts` · `webapp/scripts/canonical-route-check.mjs` · `webapp/scripts/practice-state-harness.mjs`

New: `webapp/lib/delivery-guard.ts` · `webapp/scripts/ingestion-gate.mjs` · `webapp/scripts/ingestion-gate-harness.mjs` · `webapp/scripts/delivery-guard-harness.mjs` · `webapp/scripts/served-smoke.mjs` · `webapp/app/academies/guided-practice/fi1-journey/page.tsx` · `webapp/data/fi1-journey/TPD_FI1_Integrated_Journey_Bundle.json` · `webapp/data/fi1-journey/TPD_FI1_Integrated_Journey_Bundle.md` · `incoming/increment-10/INTAKE.md` · `incoming/increment-10/RECEIPT-2026-12-20.md` · `incoming/increment-10/tpd_engineering_increment_10r1_bundle.zip` · this report.

## External blockers (unchanged by this increment)

1. **FO1-M2-L01** — no gate-passing body exists in any custodied package; Gemini production lane owes a correctly-coded body, or Eric rules a recode. Not bound, not invented.
2. **F12 authentic FO-I archive** (sha256 `670728f0…`) — owner's Library custody, not in this VM; gate fixture slot stands ready.
3. **ERG correction** — corrected Scenario 1 learner text (Table 3 row itself, per Eric's ruling) + PHMSA p.340 source receipt still owed; quarantine stands, five propagation surfaces OPEN_HELD.
4. **Increment 10r1 components** — independent verification HOLD; original Increment 10 bundle not in custody.
5. **SME approval 0/152** — nothing in this increment changes it; all content remains DEV_ONLY_UNVERIFIED.
