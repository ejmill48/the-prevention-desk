# Website Construction — Implementation Report 08 (2026-12-19)

**Order:** Sprint Block 3 of Eric's 12-hour production sprint (owner mail
1444441198762864, 2026-12-19 20:28 PST) — navigation, Career Passport,
functional testing, and the final sprint evidence package — extended by the
Block 3 custody steer (Batches 20–25), the production-complete steer
(CB26–CB32 + AdvExp01; owner mail 1444486022091715, 21:03 PST), the AdvExp01
UN1005 quarantine steer (21:21 PST), its correction-status steer (21:28 PST),
and the P0 ERG quarantine-expansion steer (21:30 PST). Queue of record:
`~/workspace/proactivity/sprint-12h-queue-2026-12-19.md`.

**Posture (all standing, none lifted):** CLOSURE_ACTIVE · RC1 HOLD · Main
frozen (not contacted) · $0 additional spend · no production deployment · no
destructive changes · clinical/SME holds (SME NOT GRANTED 0/152) ·
scoredSimulationEligible false · Talk to Dispatch DARK · no new Codex
dependency · no invented credentials. Work inside
`~/workspace/website-construction-2026-12-19/` under Eric's standing chat
approval for build/test/git in this tree.

## 1. Isolated branch / build location

- Tree: `~/workspace/website-construction-2026-12-19/webapp/` (isolated copy;
  the repo of record and its mirror are untouched; nothing deployed).
- Branch: `isolated/integration-2026-12-19` · parent commit
  `1cace195db7589b9cc5bee2d7e6b382bd00fd89a` (Increment 07). This increment's
  commit: **see §10** (stated in the return message and the package's
  COMMIT.txt).
- Census movement this increment: **64 → 151 BODY_BOUND** of 152 slots
  (registry 5 + supplemental 146) · 0 fail-closed · **1 not-integrated**
  (FO1-M2-L01 — §5.3). One bound body is presentation-fenced under the P0
  ERG quarantine (§7): the binding stands; the rendering does not.

## 2. Miss-journal — the seam existed; the card route is built

Increment 03 recorded the miss-journal storage seam as a mirror gap. That
framing was **incomplete**, corrected here on first-hand evidence: the tree's
dev store (`webapp/lib/store.server.ts`) already implements the journal verbs
(insert with the in-process session-cap check, list, update, delete, purge;
the `missJournalEntries` collection in the DbShape). Only the seam module and
the API routes were missing. The client contract was derived first-hand from
the in-tree components before anything was built.

Built:

- `webapp/lib/miss-journal.server.ts` (NEW) — the house seam pattern (as in
  career.server.ts / flags.server.ts): Supabase unconfigured → the dev file
  store, fully functional; configured → Supabase admin against
  `miss_journal_entries` (migration 0065, **not in this tree**) failing soft
  to *unavailable* on any error including a missing table. The owner id is
  projected OFF every read; cause labels snapshot via `missCauseLabel`; the
  session cap surfaces as `capped`; a retry append re-derives `dueAt` via
  `missJournalRetryDueAt`; log lines carry user id + message only, never
  entry text.
- `webapp/app/api/miss-journal/route.ts` (NEW) — GET → 200 `{entries}` / 503
  unavailable; POST → `{entry}` / 401 signed-out / 409 cap / 503; unparsable
  bodies 400 via `parseMissJournalEntry`.
- `webapp/app/api/miss-journal/entry/route.ts` (NEW) — `act:"delete"` (404
  when nothing was removed); `act:"retry"` `{held}` appends the outcome (404
  missing / 503 unavailable / 400 unknown act). No in-tree client calls
  `retry` yet; it is the seam's natural completion and is documented as such.
- `webapp/components/MissJournalFace.tsx` (NEW) — sessions via
  `groupMissJournalSessions`; entries as the ruled five-field records; retry
  marks when due; remove acts; per-session add-under-cap through
  `MissJournalEntryForm`; the pattern view via `missJournalPattern` (counts
  only); honest loading / unavailable / error faces.
- `webapp/components/MissJournalControl.tsx` — minimal edit:
  `applyCreated`/`applyDeleted` exported, `applyUpdated` added, for the
  face's shared store.
- `webapp/app/profile/miss-journal/page.tsx` — rewritten: mounts
  MissJournalFace; the stale seam-absent copy is removed; the card route is
  linked.
- **`webapp/app/profile/miss-journal/card/page.tsx` (NEW) — the card route.**
  The site map's own blurb names `/profile/miss-journal/card` ("Its printable
  session card (and blank cards) stand at /profile/miss-journal/card"). It
  server-renders the owner's most recent session as five-field cards (What I
  missed · What I thought · Where it went sideways · the pair · One thing
  I'll do differently) through the seam when signed in, plus two blank cards
  with the six-cause check-off column in ruled order; honest signed-out /
  empty / unavailable states; no entries invented. The first build failed
  prerender under Next 16 Cache Components ("uncached or runtime data during
  prerendering"); fixed with the tree's own pattern — an async section
  starting `await connection()` (next/server) behind `<Suspense>`; the
  static shell prerenders (route ◐ partial prerender).
- `webapp/scripts/miss-journal-harness.mjs` (NEW) — **46/46 PASS**: ruled
  constants, the parser allowlist (an owner id in the body is ignored, the
  stem field is dropped, pair-cause rules, caps), retry derivation, session
  grouping, pattern ties/pairs, and the Increment 08 wiring statics.

**Outcome, stated exactly:** the card route and the full journal face are
BUILT and functional on this tree's dev posture (dev file store; no Supabase
keys configured, so the dev backend is the live one). The production
(Supabase / migration 0065) branch is implemented to fail soft and is NOT
TESTED — the table and the configuration are not in this tree. The signed-in
journal round-trip is NOT TESTED — no credentials were invented and the
/api/dev fence stands untouched; the served smoke proves the signed-out
posture (401s) only.

## 3. Site-map residuals — re-audited; delta 48 → 48, version 2026-12-19.5

Every residual was re-audited against the current build. Baseline re-run:
**48 problems = 13 FORWARD + 35 UNMAPPED**, unchanged in count, and this time
each closure candidate was investigated and refused on evidence:

- The kids-corner family (22 UNMAPPED) and the /profession/success family
  (7 UNMAPPED): the pages RENDER content in this tree, but the tree's own
  `next.config.ts` carries permanent (308) redirects
  /start-here/kids-corner(+:path*) → /kids-corner and
  /profession/success(+:path*) → /profile/success, and neither canonical tree
  stands in the mirror — those routes serve a redirect into a 404. Listing
  or repointing them would be fabrication; they stand.
- The 6 /lab routes stand in LAUNCH_HIDDEN_LAB (`lib/launch-state.ts`,
  verified); the map's own rule says listing waits on the unhide. They stand.
- All 13 FORWARD entries already carry explicit `mirrorGap` annotations
  (13/13 verified): field-mode, field-mode-state, nims-training,
  second-attempt, app-games, corrections-report, hiring-road, interviews,
  store, station-store, test-your-knowledge,
  prevention-community-education, kids-corner.

Edit made: the `MIRROR_GAP_UNMAPPED` register header now carries the
Increment 08 re-audit note (redirects + hidden set verified this increment;
the card route is covered by the pre-existing miss-journal blurb — no entry
change needed), and **SITE_MAP_VERSION 2026-12-19.4 → 2026-12-19.5** (the
file's own bump-on-every-edit rule). Final check line, verbatim: *Site map
v2026-12-19.5 — 90 entries checked against the trees; 180 routes in the app
table: R1 55 · EXCLUDED 6 · R2 10 · R4 61 · R3 1 · R5 7 · SD 1 · R6 4* —
R4 rose 60 → 61 (the card route); the checker's standing verdict is *STALE —
48 problem(s)*, each problem carrying its reason in the data.

## 4. Career Passport — audited end-to-end; one gap found and fixed

Verified standing (no change needed): the ledger is keyed by lessonId and
renders the candidate register's own fields (state, moduleId, access,
smeStatus, wired flag, bindingSource, authorityPin); the practice panel is
the Increment 04 hardened store (legacy-balance line labeled, failed-save
contract in the reader, once-only credit); no blended percentages;
serverVerified:false / credentialAward:false chips throughout; reachability
verified (academies hub card, ChromeNav entry, CanonicalLessonReader link,
site-map entry).

**Gap found:** the v2 frame (frames/v2-03-career-passport-lessonid.svg)
carries nine per-lesson dimension columns (Written · Graphics · Video ·
Interact · Assess · Gameplay · Integ. · QA · Source verif.) that the page
did not render and neither in-tree register carries. The dimension data was
located in custody: the IKS canonical curriculum register
(`instructional-knowledge-system-2026-12-19/reusable/canonical-curriculum-register.json`,
152 rows, field `dimensions_gemini_s17_self_reported` — the register's own
record states the dimensions are S17 SELF-REPORTED).

Fix: the register is copied BYTE-EXACT to
`webapp/data/canonical/canonical-curriculum-register.json` (sha256
`d3b10ff493b25e20be240aa62c62f57a09dac62ed38b8f59d46768eea6d9a352`,
destination hash verified); a NEW server-side-only module
`webapp/lib/canonical-dimensions.ts` (kept out of lib/canonical.ts so the
113 KB register stays out of client bundles) exposes dimensionsFor/coverage;
the Passport renders per-lesson dimension dots (● claimed in S17 self-report
· ○ not carried) with the frame's legend and the self-reported label on the
face. The register's per-lesson completion percentage field is NEVER read or
rendered (frame rule P-11: standing in words, never a score) — the route
check now asserts the pin, the 152/152 coverage, and the percentage field's
absence from the Passport path.

**Design-only vs functioning, stated:** the ledger, the dimension join, and
the practice panel FUNCTION in this build (server-rendered from custody data
plus the device-local practice store). The dimensions are a self-reported
record shown as-is — they are NOT verification (source verification stands
0/152). Nothing about the Passport is server-verified or credential-bearing.

## 5. Batches 20–32 + AdvExp01 — verified, bound; census 64 → 151

Full record: `BATCHES-20-25-BINDING-RECORD.md` in this tree's root (the file
covers all fourteen packages; its name predates the scope extension).

### 5.1 Verification

All fourteen packages' internal `MANIFEST.sha256` were verified read-only in
this lane (member hashes recomputed from the archive streams; package code
never run). Batches 20–25 came from watch-lane custody (whole-file hashes in
`addendum-batches20-25-increment06-2026-12-19.md`; recomputed = addendum).
CB26–CB32 + AdvExp01 were custodied by this lane's own Drive CLI alt=media
downloads: local size = Drive size and local MD5 = Drive md5Checksum for all
eight. Verdicts: B20 10/10 `08d4514a…` · B21 10/10 `5f4e739e…` · B22 10/10
`94b50cf3…` · B23 10/10 `28bc8dde…` · B24 10/10 `d54ff700…` · B25 10/10
`e4e965fc…` · CB26 10/10 `34aa2bd0…` · CB27 10/10 `f476322f…` · CB28 10/10
`1f7c7437…` · CB29 10/10 `b9919224…` · CB30 10/10 `a1b3d502…` · CB31 10/10
`9a160bf7…` · CB32 6/6 `f04d06af…` · AdvExp01 4/4 `6867724f…`. No package is
held-unverified.

### 5.2 Binding (Increment 06 standard: code in S27 index + title verbatim + topic)

**87 bodies bound** — 42 from Batches 20–25, 45 from CB26–CB32 — each copied
byte-exact and recorded in `supplemental-bodies.json` (bodies 59 → 146;
consideredNotBound 13 → 16; assets +11 records; engineLinks 16 → 48). Full
reads were made for EMT-M3-L01/L02/L03/L04/L05 and FI1-M3-L04 — all on-topic.
The Session 28A airway mapping was NOT adopted; the uncoded airway body
(sha256 `9e4babf7…`) is absent from the tree (route-check hash scan clean).
SCBA retired pressures (2,216 / 4,500 / 5,500 psi): **zero occurrences** in
all 87 bodies.

**Delivered-for-slot vs bound-in-build, kept distinct:** Batches 20–25
delivered gate-passing bodies for 42 slots; all 42 bound. CB26–CB32
delivered gate-passing bodies for 45 slots; all 45 bound (no second bodies
anywhere in the increment). AdvExp01 delivered **0** slot bodies — its three
components are recorded considered-not-bound (worked-calculations compendium:
cross-academy, no S27 code; equipment laboratories + instructor guide: spans
six academies, no single slot; HazMat Awareness practical scenarios:
expansion, no single-slot code — and now quarantined, §7.1). Gemini's
"152/152 delivered" claim does NOT verify against custody: gate-passing
bodies were delivered for **151 of 152** slots, and 151 are bound in this
build.

### 5.3 The one remaining slot

**FO1-M2-L01** is the build's only not-integrated slot. The only body ever
delivered under that code is the Batch 10B body, which is off-topic for the
slot and stands considered-not-bound (Increments 05/06). No gate-passing body
for it exists in any custodied package through CB32 + AdvExp01. The
production lane owes a correctly-coded body; nothing was substituted.

### 5.4 Graphics and engine links completed by the sweep

All five held Session 20 graphics are now wired byte-exact (pins
re-verified) on the package's own mappings: commercial_floorplan_sides.svg →
FI1-M2-L02 / FI1-M3-L01 / FI2-M2-L02; fire_alarm_facp_diagram.svg →
FI1-M3-L04 / CFI-M3-L03; hazmat_control_area_layout.svg → FI2-M3-L03 /
CFI-M4-L01; kitchen_suppression_hood.svg → FI2-M4-L02 / CFI-M4-L02;
sprinkler_riser_assembly.svg → FI2-M4-L03 / CFI-M3-L01. Engine links rose
32 → **48/48**: every Session 20 exercise's lesson is now bound and linked
(the route-check count assertion was updated 16 → 48; nothing was weakened).
FI1-M3-L04's BODY now binds (CB29); its Flow-media collision stays
unresolved and unbound as media — the two records are distinct.

### 5.5 Content flags (bytes unedited in every case)

1. Six of the seven Batch 22–23 FO-I bodies cite only the national
   development references (NFPA 1020 (2025) / Company Officer 7e, DEV ONLY)
   on their faces, without stating the WA baseline (NFPA 1021 / Company
   Officer 6e) separately. Not a conflation; flagged per record; a
   production-lane correction is owed.
2. HazMat Technician bodies keep their DEV ONLY / NOT SETTLED labels
   (development track, outside the ruled sequence) — bound as delivered.
3. The Batch 15 HM_OPERATIONS-M2-L01 §2 underflow/overflow inconsistency
   (Increment 06 flag) stands; unaffected by this increment.

## 6. Full functional pass (all first-hand, this increment, on the final tree)

- **Canonical route check** — `node scripts/canonical-route-check.mjs` →
  exit 0, **508 PASS lines, RESULT: ALL CHECKS PASSED**; census line:
  `slots=152 bound=151 (registry 5 + supplemental 146) fail-closed=0
  not-integrated=1`.
- **Candidate v4 suite** (its own tree) — run_tests.js exit 0: `ALL TESTS
  PASS: 19` · `XP POLICY TESTS PASS` · `WEB LAUNCH TESTS PASS`, 0 FAIL;
  test_v4_regressions.js exit 0: `V4 REGRESSIONS: 7 PASS` (the TS-fixture
  limb reports SKIP — .build/canonical-nav.js not present, the file's own
  design; prior increments' "24/24" headline counted the suite differently —
  the verbatim lines are reported here, not a blended fraction).
- **Practice-state harness** — `== Practice-state store battery: 53 passed,
  0 failed ==`.
- **Miss-journal harness** — 46/46 PASS, ALL CHECKS PASSED.
- **Engines harness** — exit 0: `Harness result: PASS (hashes, vm load, CSV
  cross-check, all contracts)` — 48/48 exercises contract-valid (data
  contract only; NOT browser verification; all keys
  PRACTICE_KEY_PENDING_SME_APPROVAL).
- **QOTD harness** — `QOTD pin ✓ — 608 ids · master blocks ff1 149/emt
  130/ff2 50/fi1 50/fi2 50/cfi 50 + Fork 1 appendix fi1-ibc 44/fi2-ibc 85 ·
  anchors 20742→ff1-001, 20748→fi2-ibc-012 · full-cycle draw verified`.
- **Site-map check** — v2026-12-19.5 line as §3; standing verdict `STALE —
  48 problem(s)`, each with its reason in the data.
- **tsc** — `tsc --noEmit` exit 0. **ESLint** — clean on all changed code
  files.
- **Production build** — `npm run build` exit 0, 552 pages; /academies/
  passport ○ static · /api/miss-journal ƒ dynamic · /api/miss-journal/entry
  ƒ · /profile/miss-journal ○ · /profile/miss-journal/card ◐ partial
  prerender.
- **Served smoke** — production build, GATE_ENABLED=0, `next start`:
  **33 passed, 0 failed** — the 28 route/API checks (hubs, Passport with
  dimension + boundary markers, engines 48/48 marker, Cedar Hall, Panel
  Evidence Lab, Assembly observation with placeholder-ref + DRAFT markers,
  miss-journal face + card with blank cards and the signed-out state, 13
  bound-lesson archetypes across all 11 academies serving their S27 titles,
  FO1-M2-L01's explicit Not integrated, the three signed-out API 401s) plus
  the 5 quarantine fence checks of §7.3.
- **NOT TESTED (named, never simulated):** screenshots (standing instrument
  limit); real-browser interaction — click, keyboard, screen-reader, the
  journal's signed-in loop, engine widgets in a live DOM (Slappy2's
  environment); the signed-in miss-journal round-trip (no credentials
  invented); the Supabase production branch of the journal seam (not
  configured in this tree); real Supabase auth anywhere; Android.

## 7. P0 QUARANTINE — the ERG Table 1 / Table 3 routing defect

Two quarantine actions landed in this block. The pattern in both:
**quarantine + label + route** — no content rewritten, no key edited, no
pinned byte changed; corrections are owed by the Gemini production lane and
judged fresh on arrival.

### 7.1 AdvExp01 UN1005 scenario (steers 21:21 + 21:28 PST)

Scenario 1 of the AdvExp01 HazMat Awareness practical scenarios (Rural
Highway Tanker Placard — overturned UN1005 anhydrous ammonia tanker, a large
spill) teaches a ≥300 ft minimum initial isolation and points to ERG Table 1.
The correct branch for that case is PHMSA ERG 2024 **Table 3**, with **500 ft**
initial isolation and protective action stated as condition-dependent with
its inputs (owner record:
`~/workspace/advexp01-2026-12-19/ERG-CORRECTIVE-ROUTING-UN1005-2026-12-19.md`;
Eric mail 1444490328757951). The scenario was never bound in this build (the
AdvExp01 scenarios component stands considered-not-bound); the quarantine is
now recorded **on that record itself** in supplemental-bodies.json, and a
route-check assertion scans the tree for the scenario's signature (absent —
the only occurrence of its title in the tree is inside the quarantine record
itself, which the scan excludes by name and says why). Gemini has delivered
AdvExp01 R1/R2 Safety Corrections (Priority Zero paper corrections covering
the UN1005 distances and a nozzle-reaction input error; custodied by the
watch, manifests passing) — **HELD pending SME review, Perplexity PHMSA
verification, and Slappy2 acceptance; the corrected safety content is NOT
VERIFIED**. The quarantine therefore remains in force; nothing from the
correction package is bound or rendered on its strength alone. Recorded as
**correction-delivered-verification-pending**.

### 7.2 Expansion — the defect is systematic (steer 21:30 PST)

The mail-lane propagation audit confirmed first-hand that the unconditional
"green highlight → Table 1" rule (never routing a large spill to Table 3)
sits on all seven surfaces of the canonical HM_AWARENESS-M2-L02, and in four
AdvExp package items. This lane audited the isolated tree for every carrier:

**Carrier 1 — the bound player body (PRESENT, fenced).**
`public/canonical-bodies/HM_AWARENESS-M2-L02__player.html` (40,753 B, sha256
`61c50be5…` = the candidate registry pin) is the lesson's registry-bound
body, served by iframe. First-hand read: "Table 1" ×7, "Table 3" ×0. Its
verified-facts block states the Table 1 applicability rule correctly (green
highlight → Table 1; not highlighted → Orange Guide) and it states **no
distance values** — the defect is the routing it teaches: the workflow, the
E04 reference-lookup items and their instructor keys (E04-1's keyed workflow
reads Table 1 by spill size and day/night, with no Table 3 branch for a large
spill), the branching scenario and its debrief ("read Table 1 because the
entry was green-highlighted"), and the scene + wind/terrain SVG overlays
("read actual values from ERG 2024 Table 1 for the identified material, spill
size, and day/night"). The audit's remaining named surfaces (flashcards,
narration script, offline drill, Unreal requirement) are **not separate
files in this tree** — they exist only inside this player or not at all; the
diagram SVG named by the audit (SVG-HMA-M2-L02-TABLE1) is not a file here;
the player's own two inline SVGs carry the rule as quoted above.

**Fence applied:** the player file was moved byte-exact out of the servable
tree to `data/canonical/quarantined/HM_AWARENESS-M2-L02__player.html`
(sha256 re-verified `61c50be5…` after the move — the registry pin still
verifies, now at the held location); the lesson page renders a quarantine
fence section in place of the body (defect, reason, status, and what remains
servable stated on the face), and the route check verifies the held bytes +
the public absence. **The binding stands** (the slot remains BODY_BOUND in
the census — a custody fact); **the presentation is fenced** pending the
production lane's correction and SME review. The other player in the tree
(DO-M2-L01) is unaffected and still serves.

**Carrier 2 — recovered-bank items (PRESENT, fenced at selection).** The
reader's academy practice items come from
`data/canonical/recovered/recovered-hm_awareness.json`. Each Table 1 item
was read and judged against the defect (items that merely define Table 1
terms or key Table 2 correctly were NOT fenced: HMA-Q37, HMA-Q39, HMA-Q41
stand). Five items teach the defective rule and are quarantined by ID in the
new overlay `data/canonical/quarantine.json`; `practiceItemsFor` now filters
quarantined IDs (by registryId and sourceId) before sampling, so no lesson
page can present them:

| Item | Kind | Why it is fenced |
|---|---|---|
| orig:HMA-Q36 | question | Key + rationale: a green highlight means consult Table 1 for TIH isolation/PADs — no Table 3 branch |
| s11a:hazmat_awareness-q-004 | question | Keyed option routes green-highlighted entries to "Table 1/2 distances" unconditionally — no Table 3 branch |
| s11a:hazmat_awareness-fc-002 | flashcard | Field cue verbatim: "Green highlight in Yellow/Blue = check Green Table 1!" |
| s11a:hazmat_awareness-sc-01 | scenario | Overturned MC-331 UN1005 tanker (large spill) keyed to "Green Table 1 for UN 1005" — the §7.1 defect class |
| supp:HMA-SCEN-01 | scenario | UN1017 chlorine checkpoint directs "Green Table 1 using NIGHT + LARGE SPILL distances" (citation self-labeled UNVERIFIED) |

The three flashcard/scenario items are data-resident in this build (no
webapp surface renders recovered flashcards or scenarios today); they are
fenced at the data layer so no surface may present them. Bank bytes are
unchanged everywhere. HM Operations and HM Technician recovered banks were
scanned: **zero** Table 1 items — no carriers there.

**Carrier 3 — the original HazMat Awareness bank (AUDITED, not fenced).**
`data/questions/hazmat-awareness.json` (consumed by the cert pages and the
diagnostic/QOTD APIs) was read item by item. It is largely correct on this
exact point: **hazaw-031** teaches the Table 1 → Table 3 referral for large
spills outright (keyed answer + rationale, ammonia named); hazaw-025/030 are
small-spill Table 1 reads, correctly keyed (Table 1 is the small-spill
table). Items hazaw-024/041/049 state Table 1 results for highlighted
materials without a spill-size qualification inside the item — incomplete
rather than the confirmed systematic rule, in a bank that elsewhere carries
the correction. They are **flagged here for the SME/production lane, not
fenced on this lane's inference**. The confirmed-defect fence covers
Carriers 1–2.

**Not in this build (verified absent by signature scan):** AdvExp03
FC-HMA-002, AdvExp04 FIG-HZ-ERG-01, AdvExp06 SUPP-HMO-004, AdvExp09
SIM-CASC-002 — none was ever imported; all four are recorded in the
quarantine overlay as do-not-import-as-written. **The AdvExp04 schematic
FIG-HZ-ERG-01 does not render anywhere in this build** — it is not present.
Also arrived in custody during this block, unprocessed and out of scope:
AdvExp02–AdvExp27 and an Integration Support Pack (watch addendum
`addendum-advexp10-27-r1-r2-integration-support-2026-12-19.md`; the pack's
own crosswalk states it is not a competing register). Any future import from
them goes through the same gate, with the ERG defect signatures checked
first.

### 7.3 Quarantine assertions + served proof

Route check (all PASS): the quarantine record carries the defect of record
and its targets; every quarantined bank item exists in the recovered bank
(the fence is real); the reader filter and the page fence are wired; the
defective E04 keyed text and the four AdvExp signatures are absent from
public/; the AdvExp01 scenario signature is absent (record self-reference
excluded by name). Served smoke (all PASS): /academies/HM_AWARENESS-M2-L02
serves the fence with no player reference and no E04 keyed text; the
quarantined player URL returns 404; the DO-M2-L01 player still serves 200.

**What remains servable for HM_AWARENESS-M2-L02:** its registry metadata,
its place in the academy index and the Passport ledger, and the academy's
non-quarantined practice items. Its body is not presented as instruction
until a corrected version arrives and passes SME review.

## 8. Source files changed

| File | Change |
|---|---|
| `webapp/lib/miss-journal.server.ts` | NEW — journal seam (dev store live; Supabase branch fail-soft) |
| `webapp/app/api/miss-journal/route.ts` | NEW — GET/POST per the in-tree client contract |
| `webapp/app/api/miss-journal/entry/route.ts` | NEW — delete / retry acts |
| `webapp/components/MissJournalFace.tsx` | NEW — journal face (sessions, five-field records, pattern view) |
| `webapp/components/MissJournalControl.tsx` | applyCreated/applyDeleted exported; applyUpdated added |
| `webapp/app/profile/miss-journal/page.tsx` | rewritten — mounts the face; card-route link |
| `webapp/app/profile/miss-journal/card/page.tsx` | NEW — the card route (session cards + blank cards) |
| `webapp/scripts/miss-journal-harness.mjs` | NEW — 46/46 |
| `webapp/lib/tutor/site-map.ts` | re-audit register note; SITE_MAP_VERSION → 2026-12-19.5 |
| `webapp/data/canonical/canonical-curriculum-register.json` | NEW — IKS register, byte-exact (Passport dimension join) |
| `webapp/lib/canonical-dimensions.ts` | NEW — server-only dimension lookup (no percentage, ever) |
| `webapp/app/academies/passport/page.tsx` | dimension dots + frame legend + self-reported label |
| `webapp/data/canonical/bodies/` (87 files) | NEW — Batches 20–32 bodies, byte-exact from manifest-verified archives |
| `webapp/data/canonical/assets/` (5 files) | NEW — the five held Session 20 graphics, byte-exact |
| `webapp/data/canonical/supplemental-bodies.json` | bodies 59 → 146; assets +11; engineLinks 16 → 48; consideredNotBound 13 → 16 (incl. the AdvExp01 quarantine amendment) |
| `webapp/data/canonical/quarantine.json` | NEW — ERG quarantine overlay (1 body, 5 bank items, 5 external records) |
| `webapp/lib/canonical.ts` | quarantine exports + practiceItemsFor filter; header comment |
| `webapp/app/academies/[lessonId]/page.tsx` | quarantine fence branch for a fenced body |
| `public/canonical-bodies/HM_AWARENESS-M2-L02__player.html` → `webapp/data/canonical/quarantined/` | MOVED byte-exact — quarantined out of the servable tree |
| `webapp/scripts/canonical-route-check.mjs` | engine-link count 48; dimensions assertions; miss-journal wiring; quarantine assertion blocks; held-location body verification |
| `BATCHES-20-25-BINDING-RECORD.md` | NEW — the fourteen-package verification + binding record |
| `IMPLEMENTATION-REPORT-08.md` | NEW — this report |

Crosswalk: `~/workspace/master-outline-crosswalk-2026-12-19/CROSSWALK-ROWS-UPDATE-08.md`
(rows 9, 10–19, 20–24, 23 MISSING → PARTIAL, 26–33, 37).

## 9. Remaining defects and next executable work

1. **FO1-M2-L01 has no gate-passing body** — production lane owes a
   correctly-coded body; the slot stands honestly not-integrated.
2. **ERG corrections owed by Gemini** — the HM_AWARENESS-M2-L02 player, the
   five fenced bank items, the AdvExp01 scenario (R1/R2 delivered,
   verification pending), and the four AdvExp items. On arrival: judge
   fresh, SME review first; the fences lift only on verified corrections.
3. **FO-I Batch 22–23 WA-baseline-on-face flag** (§5.5.1) and the Batch 15
   HM_OPERATIONS-M2-L01 §2 inconsistency — production-lane corrections owed.
4. **Miss-journal production branch** — migration 0065 + a configured
   Supabase posture are not in this tree; the signed-in round-trip needs a
   credentialed environment (Slappy2's / the real repo's), never invented
   credentials here.
5. **Site-map 48 residuals** — closable only by their named events: the
   kids-corner and /profession/success canonical trees standing in a tree
   this lane may bind, the Lab unhide, and the 13 forward mirror gaps
   closing from real-repo trees. No repointing, ever.
6. **AdvExp02–27 + Integration Support Pack** — in custody, unprocessed;
   judge on the same gate if Eric queues them (ERG signatures first).
7. **Slappy2's gates remain his**: real-browser interaction, screenshots,
   keyboard/screen-reader, Android — NOT TESTED here by standing limit.
8. SME review stands 0/152; nothing in this build is scored, approved, or
   launch-authorized. CLOSURE_ACTIVE stands.

## 10. Commit + package

- Commit: on `isolated/integration-2026-12-19`, parent
  `1cace195db7589b9cc5bee2d7e6b382bd00fd89a` — the Increment 08 commit SHA is
  stated in the return message and in the package's COMMIT.txt.
- Package: `website-construction-increment-08-2026-12-19.zip` (changed source
  files only; MANIFEST.sha256 + COMMIT.txt inside) — Drive Gemini Deliveries
  + the Slappy2 evidence route (SLAPPY2-EVIDENCE- prefix). Uploaded ≠
  acknowledged; Slappy2's inspection is owed.
- Sprint evidence package: `SPRINT-EVIDENCE-2026-12-19-20.md` in this tree's
  root + Drive Gemini Deliveries.
