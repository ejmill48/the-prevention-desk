# Website Construction — Implementation Report 06 (2026-12-19)

**Order:** Eric's 12-hour production sprint directive (owner mail
1444441198762864, 2026-12-19 20:28 PST), Sprint Block 1 — Canonical Lesson
Integration (Increment 06): custody + verify Gemini Batches 12–19, bind every
body passing the Increment 03/05 code + topic gate byte-exact from archive
custody, record every considered-not-bound body with its specific reason.
Build/test/git authority: Eric's in-chat approval 19:20 PST, which covers
this increment. A mail-lane arbitration on the FO1-M1-L02 dual-body conflict
(2026-12-19 20:38 PST) was applied as written (§4.1).
**Posture:** isolated development build only. CLOSURE_ACTIVE · RC1 HOLD ·
Main frozen · $0 spent · nothing deployed, merged, or published. Repository
of record (ejmill48/the-prevention-desk, f8da0384…) and the mirror untouched.
Talk to Dispatch stays dark (no Dispatch content exists in Batches 11–19 —
grep-verified). No pricing touched. No bank bytes edited; no body bytes
edited.

## 1. Isolated branch / build location

- Tree: `~/workspace/website-construction-2026-12-19/` (webapp inside).
- Branch: `isolated/integration-2026-12-19` · parent commit
  `3189f98d300295d680437329f3d4ff0b04baa803` (Increment 05) · this
  increment's commit: **see §9** (stated in the return message and the zip's
  COMMIT.txt).
- Local only — no push exists or was made.

## 2. Custody + verification of the new batches

- **Batches 11–16** were already in custody (`~/workspace/gemini-session11-custody/`)
  via the Drive watch, internal manifests verified there (B11 7/7, B12 10/10,
  B13 10/10, B14 10/10, B15 10/10, B16 11/11). At binding time this lane
  re-verified every lesson member's sha256 against its package
  MANIFEST.sha256 and every ZIP's sha256 against the custody record — all
  match.
- **Batches 17–19** had landed on Drive Gemini Deliveries at ~20:32 PST but
  were not yet custodied. This lane downloaded them via the Drive CLI
  (`files get`, alt=media — the first attempt without alt=media returned
  0-byte files, the known transfer defect; the alt=media route delivered
  full bytes): Batch 17 36,169 B, MD5 `9c5829e9…` = Drive md5Checksum,
  sha256 `c07e6170…`, internal manifest 10/10; Batch 18 33,349 B, MD5
  `7adaf6e7…` = Drive, sha256 `ae4613bf…`, manifest 10/10; Batch 19
  35,541 B, MD5 `d2ccddf1…` = Drive, sha256 `49d1396d…`, manifest 11/11.
- **The packages were read, not trusted from their notices.** Gemini's
  Batch 19 reconciliation claims all 21 Batch 17–19 lessons were
  "genuinely unbound" with "zero duplicates" and counts 65 slots bound
  after Batches 17–19. Both claims fail against this build's actual state:
  Batch 19's HM_AWARENESS-M2-L02 is a second body for a slot the candidate
  registry already binds (§4.3), and the production-side "65 bound" count
  is not this build's census (§3). The website census is computed from the
  build's own slot data, as always.

## 3. Integrated this increment — 58 bodies bound; census moves 6 → 64

**New slot census: 152 slots · 64 BODY_BOUND (registry 5 + supplemental 59)
· 0 fail-closed · 88 not-integrated.**

Every bound body passed the standing gate, applied first-hand at this
increment: (a) its stated code exists in the S27 canonical index; (b) its
title is the slot's title verbatim; (c) its taught content is the slot's
topic — verified by full read for the three refusal-adjacent bodies
(Batch 14 FO1-M1-L02, Batch 15 HM_OPERATIONS-M2-L01, Batch 13 EMT-M1-L04)
and by title + learning objectives + complete section structure for the
remaining 55 (every body carries the full envelope: objectives, core
instruction, worked example, decision scenario, individually-rationaled
practice questions, flashcards); (d) copied **byte-exact from the ZIP
custody** — never from the Google-Doc mirror exports — with the member
sha256 verified against the package MANIFEST.sha256 at copy time and
re-verified at the destination. All bindings are website-lane supplemental
(`data/canonical/supplemental-bodies.json → bodies`); the candidate
registry copy was not edited. Provenance and labels ride on every record:
DEV_ONLY_UNVERIFIED / SME NOT GRANTED / scored NOT AUTHORIZED.

| Slot | S27 canonical title | Source | Member sha256 (= package manifest = copied file) |
|---|---|---|---|
| CFI-M1-L01 | NFPA 1030 (2024) Ch. 7 Competency Framework | Batch 12 | `d433f296ef0ca4c2c798921731709760e75967de2582fc38164cac3ed78179c7` |
| CFI-M1-L02 | NFPA 1 Enforcement, Consent & Administrative Warrants | Batch 13 | `3a517324a41a6ceb40939ceaee481ebbd7676724e31513b354cd7d7f6467815c` |
| CFI-M1-L03 | Strict Separation: NFPA Codes vs. ICC Model Codes | Batch 15 | `3ab55812a3e11bfbad3cdea22b3235b00814286fd09799a0e5fd0883f8f142e3` |
| CFI-M2-L01 | Navigating Paired New & Existing NFPA 101 Chapters | Batch 15 | `45154097b05a0553a8530b63cbf55f390cf1b59d0c2302521f30c3b11e87579e` |
| CFI-M2-L02 | Means of Egress Capacity, Travel Distance & Vertical Openings | Batch 18 | `5b54ea8a52c4efba1d5d381b8fe165849f379d41fd63d06c0fa5c1ac2f606dca` |
| CFI-M2-L03 | Interior Finish, Compartmentation & NFPA 80 Fire Door Assemblies | Batch 18 | `bbf388f82d6b4e109ad7b3d42d0fcd22dc34a5fb6048fed8b8723f26eb323b29` |
| DO-M1-L01 | Daily Preventive Maintenance & Air-Brake Pop-Out Tests | Batch 11 | `fedc8b198defc2125e8969d38e9b9b097f0f1d9313d608d20ffb2b2419024d42` |
| DO-M1-L02 | Intersection Clearing, Weight Transfer & Backing Spotters | Batch 14 | `ef917447b9a64ef913b44a502a64e8c4b9079898323938bb5d4484fa30cdd38a` |
| DO-M1-L03 | Fireground Spotting & 1.5x Collapse Zone Discipline | Batch 16 | `be858e7bf16f0a373f7f368879024b02f1382b4986fe67d284f1d12c44ff9944` |
| DO-M2-L02 | Friction Loss Coefficients, Appliances & Elevation (+/- 0.5 psi/ft) | Batch 14 | `7edc358b71b4093d2cc12ba430ce20778b7a57dfa52a6119f3b90dccbea3f339` |
| DO-M2-L03 | Two-Stage Transfer Valve (Parallel Volume vs. Series Pressure) | Batch 17 | `1d1bd126e97b2013c08bf5380fa2df1d8abef1ee79e5261548d6746f118b2592` |
| DO-M3-L01 | Tank-to-Hydrant Smooth Transition Without Water Hammer | Batch 19 | `c5decd2fc4421dac6d1669abb9cf8ff13cd898a7e9a98f4de5d2adfd2f05f1ba` |
| EMT-M1-L01 | EMS Systems, Workforce Safety & Standard Precautions | Batch 17 | `571fe409492a085f43cf099940893695c113322ce535501b06771065dd6b6e30` |
| EMT-M1-L02 | Scene Size-Up, MOI/NOI & Resource Requests | Batch 16 | `98944c8613d52dc34ee7147195697a3ac6c556705b0ca1219dedb09940016f06` |
| EMT-M1-L03 | Primary Assessment & Exsanguinating Hemorrhage (XABCDE) | Batch 12 | `8229de150117db75e0218764a200cad074fc5dbcfe4870d95503f8cfbd172335` |
| EMT-M1-L04 | Manual Airway Maneuvers & Cervical Stabilization | Batch 13 | `717c3d8c90db7a265ed74e6c702aeff032b3f0d99accfce1550788be2c5c48ed` |
| EMT-M1-L05 | Breathing, Circulation, Disability & Rapid Transport Triggers | Batch 16 | `afc1588c3572000e5ce527e4c50673a64fdd81b5fe3d59e59b9325b11a4dc880` |
| EMT-M2-L02 | Baseline & Trending Vital Signs (Adult) | Batch 18 | `8432422cf206dcac4591ca028826b1bc406010e165ca7df3711fb21f89c46ad5` |
| EMT-M2-L04 | Perfusion & Compensated vs. Decompensated Shock | Batch 19 | `336db74c5ced5403bc33e0aef25d64778bb1bcb8c0649f8cb92d2a4ae68b707b` |
| FF1-M1-L01 | Fire Service Organization, Wellness & Scene Accountability | Batch 17 | `681ec9f20f3892a5491559e419506d83791ad19775d2dc20239074b47a036865` |
| FF1-M1-L02 | Fireground Communications & Radio Discipline | Batch 13 | `7e2661e30aab7f20a2586c85efc0d74aca6b5ea90826a46ee1aeef4d59625456` |
| FF1-M1-L03 | Structural PPE Inspection, Donning & Thermal Limits | Batch 16 | `52a8dffd6b17bb6495b1638cecbafd0250cec4463b6762850d27f29b3bc19ad5` |
| FF1-M1-L05 | SCBA Emergency Procedures & Firefighter Survival Basics | Batch 12 | `96008288313b3b5d85c3a8baf6f1a72772ac098a1122e6d2dfc3a3095bcee1e1` |
| FF1-M2-L02 | Ventilation-Limited Fires, Flow Paths & Door Control | Batch 14 | `19c78321e4b45395cbe12980919ac598e45345936dd01ee10363438c56d881f4` |
| FF1-M2-L03 | Building Construction Types I–V & Collapse Indicators | Batch 17 | `d227e781136671db37ef37f2f66605ce19db85af9ee5f4ba2d229b468579d79f` |
| FF2-M1-L01 | ICS Company Support, CAN Reports & Transfer of Command | Batch 12 | `2240a6b5b93463dc3f5b4825358cd236e3d474d2af1308cf670a02a80418e71b` |
| FF2-M1-L02 | Coordinating Multi-Company Interior Attack & Tactical Ventilation | Batch 17 | `f4a333ac153997779eb322cff929ac3f6660767a94f6aae0abdfb6701da4c0ca` |
| FF2-M1-L03 | Rapid Intervention Crew Readiness & Mayday Support | Batch 13 | `85f60584569a46b9180f95c56d939882852e70434c1024b6fad555afeb692230` |
| FF2-M2-L02 | SRS Peel-and-Peek, Hybrid/EV High-Voltage & Alternative Fuels | Batch 16 | `cb6d3d36d6bd7e8f71d89b89c54cfab78aa0dcfe415e310990495539b1e055a7` |
| FI1-M1-L01 | 2021 IFC Administrative Scope & Adopted Local Amendments | Batch 12 | `864c979517a6f5d7d12368e164b7a21e3dc47fb5f8175592f67cd63b282677ce` |
| FI1-M1-L02 | Right of Entry, Operational Permits & Imminent Hazards | Batch 13 | `72ed24aa614fcd06c45113457a078843060bfdd3a86463994184ca508e3cfaac` |
| FI1-M1-L03 | Writing Objective, Fact-Based Inspection Notices | Batch 15 | `b689fb969ea0485857d1e0c622c1782575063e60d99d4c890f2fc84e9e77b4f8` |
| FI1-M1-L04 | Inspection Recordkeeping, Appeals & Ethics | Batch 18 | `a943a9ef5b081e4b67abe21c28517ad5cf5e052a26c6d272f0609b9ff2a8a06e` |
| FI1-M2-L01 | Exit Access, Exit & Exit Discharge Continuity | Batch 18 | `7f58d0dee1b94da074f334f92a30b697f9f37a9173d1d7a3dc5568f9bfe8a102` |
| FI2-M1-L01 | Net vs. Gross Floor Area & Multi-Space Load Totals | Batch 12 | `7c971dcf00001e0e1f340b535731dbce2877f68241fbe5d8ef2a1182e6079bd4` |
| FI2-M1-L02 | Required Exit Count & Diagonal Separation (1/2 vs. 1/3 Rule) | Batch 13 | `bc8d5e0a75b72ed898d4b93bc95934a73ba56dc4412e50a1a93ce9703ae32428` |
| FI2-M1-L03 | Egress Capacity Width, Common Path & Dead-End Audits | Batch 15 | `4af36e75ec4cb61185d9c9f1c516ff8a626d75a482c5b266e22405ec05b5ef9c` |
| FI2-M1-L04 | Stairway Enclosures, Exit Passageways & Horizontal Exits | Batch 18 | `153a56bdac69ca767fb9c7fd72756247a3d09ee14cfe31649993e482ae0e5673` |
| FI2-M2-L01 | Separated vs. Non-Separated Mixed Occupancy Rules | Batch 18 | `d775d9f0ef06d4c99e49efac7ed674b354f6d4ec589e7b505d7657072a284863` |
| FO1-M1-L01 | Supervising Former Peers & Ethical Role Modeling | Batch 14 | `5c15e39ea6715fabcf5eee74cf493e9f3d9071da86c3c84b5bf789a81aa4520c` |
| FO1-M1-L02 | Unity of Command, Span of Control (3–7) & Delegation | Batch 14 | `ad2c6b9eee055316465d5a2deec15ebeb3c9fde24d19c979996ebb222d0c76e5` |
| FO1-M1-L03 | Progressive Discipline, Private Coaching & Objective Records | Batch 15 | `4ce9df76f9e44fe209a91d55f483b90dd0f042fb5c405530dca30a8f553e5ce2` |
| FO1-M2-L02 | 360-Degree Walkaround & Walk-Out Basement Detection | Batch 17 | `af04ff60cba84bd4bb4b9f4e92ce6e5aec3511c9a152d7d746aa89f028bf9358` |
| FO1-M2-L03 | Risk Management Tenets & Transfer of Command | Batch 17 | `a09e63f6c95c6ddf958c09a6188b1e416efa1bc8c428d414da44cf04e2829a5a` |
| HM_AWARENESS-M1-L01 | Six Recognition Clues, DOT Classes 1–9 & Placards | Batch 11 | `b404ec945a4e77597850d16f5ca9b4c8f7e5ce74f3478b33a5410af39724ceb8` |
| HM_AWARENESS-M1-L02 | NFPA 704 Diamond & GHS Signal Markings | Batch 14 | `b4ef2066248eff45a85e27fa045a9b5c677c4792c2bb7c8b12f83eb7be1c7b26` |
| HM_AWARENESS-M2-L01 | 4-Digit UN/NA (Yellow), Name (Blue) & Orange Guides / Guide 111 | Batch 15 | `759e773198f7f267959161205860afd07fad90c7de656f55a5d80cc5067e683a` |
| HM_AWARENESS-M3-L01 | Upwind/Uphill/Upstream Staging, Isolation & Non-Intervention | Batch 19 | `5ff2e152b48d89bb2c4525022e1f8f4ad62b436f1e40a1a132aecaf1887beb76` |
| HM_OPERATIONS-M1-L01 | Analyze-Plan-Implement-Evaluate-Terminate (APIET) | Batch 11 | `4fe21c72add1dc55f5606defc50bb0ab377d2f0fc6e5729d4494732684c59306` |
| HM_OPERATIONS-M1-L02 | Hot, Warm & Cold Zone Geometry & Wind Monitoring | Batch 14 | `7da541e1c44fdc27a2e54bf44639fbac152b02de5b4628d0f1b5422df08125f6` |
| HM_OPERATIONS-M1-L03 | Defensive Operations Scope vs. Offensive Tech Boundary | Batch 19 | `62a6366c5200699efa060752495a69ccb9e10b9ea04c227a7141137d72f72a36` |
| HM_OPERATIONS-M2-L01 | Diking, Damming, Diverting & Retention | Batch 15 | `1771a6786bc16b734844cdebaac822da1b88f1905711151fafcc6f5301a75d95` |
| HM_OPERATIONS-M2-L02 | Absorption, Vapor Dispersion & Remote Shutoffs | Batch 19 | `0dd174453d9e87f9b8576f38e8ec3c477cc08ae806adc57b6cf5e79a23f31a33` |
| HM_TECHNICIAN-M1-L01 | Vapor Density, Specific Gravity, Flash Point & LEL/UEL | Batch 12 | `53c4049f9bf03d11e04ce1749365e63f548f380d5f88f44c860e7de426fce830` |
| HM_TECHNICIAN-M1-L02 | Multi-Gas Meter Physics (O2 Dependency on Catalytic LEL) | Batch 13 | `4de614d24b8b695cebf01917f1ffcce88376636398e693f9c9227b42d511e408` |
| HM_TECHNICIAN-M1-L03 | PIDs, pH Paper, Colorimetric Tubes & Stratified Sampling | Batch 16 | `8e634a76b9b3b8b7b5384ec392d73dc88a9385c1f5c070f12bf12d3a9f1e500f` |
| HM_TECHNICIAN-M2-L01 | Level A Totally Encapsulating vs. Level B Splash Selection | Batch 16 | `7baaa622e5f5cf75b04a5a3495695737775caa83f17fe9976ff981401fbe6a14` |
| HM_TECHNICIAN-M2-L02 | Permeation/Degradation Charts & Suit Pressure Testing | Batch 19 | `98896d28bf06608d7ea61786543f389f889099baab9284fe710f4b8901260899` |
Per-academy movement: CFI 0→6 · D/O 2→8 · EMT 1→8 · FF-I 2→7 · FF-II 0→4 ·
FI-I 0→5 · FI-II 0→5 · FO-I 0→5 · HazMat Awareness 1→5 · HazMat Operations
0→5 · HazMat Technician 0→5 (bound counts include the pre-existing registry
and Increment 03 bindings where applicable).

**Posture notes on specific bindings** (also carried on each record in
supplemental-bodies.json):

- **HazMat Technician (5 bodies)** binds with its development-track
  posture intact: outside the ruled sequence, the bodies' own
  DEV ONLY / NOT SETTLED labels ride unchanged.
- **EMT-M1-L02** binds under its standing **clinical SME hold** (Eric's
  clinical review; crosswalk row 24): the binding is DEV_ONLY integration
  only — the hold is not lifted and no SME approval is implied.
- **FO-I bodies** keep the WA baseline (NFPA 1021 / Company Officer 6e)
  separate from the national development references (NFPA 1020 (2025) /
  7e) on their faces, per the standing ruling. The Batch 16 FO-I addendum's
  WAC two-in/two-out summary matches the statutory text exactly (mail-lane
  grading — no action).
- **FF1-M1-L05 (SCBA)** was grep-checked for the retired SCBA pressures:
  2,216 / 4,500 / 5,500 psi appear nowhere in any of the 59 bodies; the
  only psi figures in the SCBA body are scenario gauge readings (2,600 /
  2,800 psi in a regulator-failure worked example), not pressure-standard
  assertions.

## 4. Considered and NOT bound — new records this increment

All stand in `supplemental-bodies.json → consideredNotBound`; the route
check asserts each stays unbound. (The ten Increment 05 records stand
unchanged except §4.1.)

### 4.1 FO1-M1-L02 dual-body conflict — RESOLVED by binding Batch 14; the Batch 10B record is updated, not removed

Two bodies claimed the code. Judged independently in this lane and in the
mail lane's arbitration (2026-12-19 20:38 PST, verified against the S27
index), with the same result:

- **Batch 14's FO1-M1-L02 — BOUND.** Full read: it teaches unity of
  command, span of control (3–7, optimal 5), and delegation with retained
  accountability — the slot's exact topic, under the WA baseline pin.
- **Batch 10B's FO1-M1-L02 — MIS-CODED; stays considered-not-bound.** Its
  record's reason is updated per the arbitration: its content (initial
  size-up, transfer of command, radio discipline) sits closest to
  FO1-M2-L01, whose own 10B body is also off-title — the recode is the
  production lane's to return. Both bodies and the conflict record are
  preserved; neither body was deleted or renamed. (Batch 19's own audit
  reaches the same disposition and adds that the 10B body is cross-linked
  as reference material inside Batch 17's FO1-M2-L03 — a cross-reference
  inside a bound body; it binds nothing.)

### 4.2 HM_OPERATIONS-M2-L01 — the slot receives its body from Batch 15

Batch 15's HM_OPERATIONS-M2-L01, read in full, teaches diking, damming,
diverting and retention — the slot's own topic — and is **bound** (§3).
The Batch 10B HMO-M2-L01 body remains unbound under its own non-canonical
code; its Increment 03/05 record stands unchanged.
**Content flag recorded at binding (bytes unedited):** the Batch 15 §2
parenthetical assigns underflow dams to sinking (SG > 1) liquids, while
the body's own keyed Q2 and its flashcard teach the reverse (underflow
traps floating SG < 1) — an internal inconsistency for the SME /
production lane to correct; it does not change the body's topic match.

### 4.3 HM_AWARENESS-M2-L02 (Batch 19) — second body for an already-bound slot

Code AND topic both match (title verbatim; §1 is the slot's ERG Table 1 /
TIH content; member sha256 `0e84852b…` manifest-verified). NOT bound for
one reason only: the slot is already BODY_BOUND by the candidate
registry's own body (the Session 22 player, hash-pinned in the registry),
and slot resolution gives the registry body precedence — binding a second
full body would create two bodies of record for one slot. The body stays
byte-exact in Gemini custody for Eric/Slappy2 disposition (e.g. a future
registry revision). This is the counterexample to Gemini's "zero
duplicates" claim (§2).

### 4.4 Batch 11 FO-I QA remediation package — not a lesson body

The Batch 11 FO-I component is a question-set remediation (corrected
FO1-CMD items + report), not instructional prose for any single slot;
banks bind in this build at academy level from the integration tree.
Recorded as considered-not-bound (not a body); the package stays in
custody for the bank lane and Slappy2's FO-I verification — the four FO-I
Google Docs in verified custody remain the FO-I set's source of record
(mail-lane grading). Batch 11's three canonical lessons were judged on
the normal standard and are bound (§3).

### 4.5 EMT-M1-L04 and the Airway exclusion — stated explicitly

Batch 13's EMT-M1-L04 is **bound**. The standing Airway exclusion covers
the UNCODED Session 28 comprehensive airway body (sha256 `9e4babf7…`),
which remains bound nowhere and absent from this build (route-check hash
scan passes). EMT-M1-L04 is a different artifact: a canonical slot whose
S27 topic IS "Manual Airway Maneuvers & Cervical Stabilization," read in
full — head-tilt/chin-lift vs jaw-thrust, airway cues, inline
stabilization, EMT-Basic scope only, clinical-hold labels on its face.
Binding it adopts no part of the unruled S28A airway-mapping proposal,
and the uncoded body stays exactly where Eric's ruling put it.

**Standing exclusions honored throughout:** combined FI1/FI2 material —
none appeared in Batches 11–19; HazOps-labeled content keeps its
development posture; no body upgrades any SME/scored status.

## 5. Source files changed

| File | Change |
|---|---|
| `webapp/data/canonical/bodies/*.md` | 58 NEW files — byte-exact Batch 11–19 lesson members (names + hashes in §3; each destination hash re-verified after copy) |
| `webapp/data/canonical/supplemental-bodies.json` | 58 binding records added (`bodies`: 1 → 59); FO1-M1-L02 (Batch 10B) record reason updated per the arbitration (§4.1); 2 records added to `consideredNotBound` (§4.3, §4.4); `note` extended with the Increment 06 record |
| `webapp/lib/canonical.ts` | Header comment only: the supplemental file's provenance note now records Increment 06. No behavior change (slot resolution already preferred registry bodies, then supplemental) |

No registry bytes changed; no bank bytes changed; no other source files
touched.

## 6. Functional evidence (all first-hand, this increment)

- `node scripts/canonical-route-check.mjs` → **exit 0, ALL CHECKS PASSED**
  — census line: `slots=152 bound=64 (registry 5 + supplemental 59)
  fail-closed=0 not-integrated=88`; every supplemental body (59) exists +
  hash-verified + does not shadow the registry; all 12 considered-not-bound
  records stay unbound; Airway hash scan clean; held pocket-card hash scan
  clean; FI1-M3-L04 media slot still unbound.
- Candidate v4 suite → **24/24 PASS** (re-run in the candidate tree).
- Practice-state harness → **53/53 PASS** (store untouched).
- `tsc --noEmit` → **exit 0**. ESLint on the changed code file
  (`lib/canonical.ts`) → **clean**.
- `npm run build` → **exit 0**.
- Served smoke (production build, GATE_ENABLED=0, `next start`): **16/16
  PASS** — newly bound lessons return 200 with content markers verified in
  served HTML: /academies/FO1-M1-L02 ("Unity of Command", "Span of
  Control"), /academies/HM_OPERATIONS-M2-L01 ("Diking", "Damming"),
  /academies/EMT-M1-L04 ("Manual Airway", "Jaw-Thrust"),
  /academies/EMT-M1-L02 ("Scene Size-Up"), /academies/DO-M1-L01
  ("Air-Brake"), /academies/CFI-M1-L01 ("NFPA 1030"),
  /academies/HM_TECHNICIAN-M1-L01 ("Vapor Density"),
  /academies/FF1-M1-L01 ("Fire Service Organization"),
  /academies/FI2-M2-L01 ("Mixed Occupancy"), /academies/HM_AWARENESS-M3-L01
  ("Upwind"); /academies/HM_AWARENESS-M2-L02 → 200 (registry body still
  serves; no duplicate); /academies/EMT-M2-L01 → 200 ("SAMPLE");
  /academies → 200; /academies/passport → 200. Negative checks:
  /academies/FO1-M2-L01 → 200 with the explicit "Not integrated" state and
  the refused Batch 10B walkthrough body does NOT appear on the page;
  /academies/FI1-M3-L04 → 200 "Not integrated".
- **Screenshots: NOT TESTED** — standing instrument limit (headless
  rendering blocked by the Hatch WebGL domain policy). Interactive
  browser behavior, keyboard/screen-reader: NOT TESTED (Slappy2's pass
  owns them).

## 7. Remaining defects and next executable work

1. **88 slots still await bodies.** Batches 11–19 delivered 59 bodies;
   Gemini's announced Batches 20–22+ are the production lane's to deliver.
   The binding pipeline takes them in the same act as they land in
   custody, on the same standard.
2. **Recodes still owed by the production lane:** the Batch 10B FO1-M1-L02
   body (mis-coded; §4.1), the Batch 10B FO1-M2-L01 body (off-title), the
   Batch 10B HMO-M2-L01 body (non-canonical code).
3. **Content flag:** the Batch 15 HM_OPERATIONS-M2-L01 §2 underflow/
   overflow inconsistency (§4.2) — production-lane correction; SME review
   covers all 64 bound bodies in any case (SME 0/152 stands; row 42's
   master gate is unchanged).
4. **Batch 19 HM_AWARENESS-M2-L02 second body** (§4.3) awaits an
   Eric/Slappy2 disposition (registry revision or retirement of the
   player body) — not this lane's call.
5. Carried, untouched: SAMPLE original recovery OPEN; site-map residuals
   (48); miss-journal storage seam + card route (Sprint Block 3);
   pocket-card responsive rework (Sprint Block 2); per-engine
   verification; real (Supabase) auth NOT TESTED; HazOps bank label
   reconciliation (Eric).

**Next executable task (this lane):** Sprint Block 2 — interactive
training + graphics (Session 20 engines deeper integration/verification;
graphics wiring for bound lessons incl. the pocket-card responsive
rework or hold-with-reason; Assembly surface assets per the rubric;
Cedar Hall / Panel Evidence Lab polish within their stated deltas). In
parallel, bind Batches 20–22 bodies in the same act as they custody, on
this increment's standard.

## 8. Commit + package

- Commit: on `isolated/integration-2026-12-19`, immediately after this
  report — SHA stated in the return message and in the package's
  COMMIT.txt.
- Package: `website-construction-increment-06-2026-12-19.zip` — the
  increment's changed source files only (no node_modules, no .next),
  with MANIFEST.sha256 + COMMIT.txt inside; report + zip to Drive Gemini
  Deliveries, zip also to the Slappy2 evidence route
  (SLAPPY2-EVIDENCE- prefix).
