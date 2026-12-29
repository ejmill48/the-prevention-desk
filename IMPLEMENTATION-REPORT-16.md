# Implementation Report — Increment 16: original-pool layer, seating gate closed

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `32614e3` (Increment 15,
verified first-hand before building). Local commit only — no push, no
merge, no deploy. Authority: Standing Development Authorization
(isolated development, design, testable artifacts) under Eric Miller's
Dec 22, 2026 23:38 PST standing order, building the design of record
`original-pool-layer-design-2026-12-23.md` (Slippy lane) from the split
records `ff2-legacy-stem-split-2026-12-23.md` (FF-II 150 = 150 distinct)
and `fi2-484-stem-split-2026-12-22.md` (FI-II 484 gross = 191 distinct).
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152,
pricing DEFERRED, scoredSimulationEligible:false, Talk to Dispatch DARK,
ERG quarantine fenced, FO1 recovered set untouched, recovered pins
unmoved, no legacy or recovered bank bytes changed.

## 1. What was built

**Layer data** (`webapp/data/canonical/original/`, built deterministically
by `webapp/scripts/build-original-pool-layer.mjs` — same sources in, same
bytes out, no clocks):

- `original-ff2.json` — 150 envelopes, 269,377 B,
  sha256 `0acb11c84826482314e0557eb078000870faf471a9257e707ecc19f0ace83d87`
- `original-fi2.json` — 191 envelopes, 339,505 B,
  sha256 `52f7fbe0c2d071bf596b6f295c422dd4abae28dbff57478b6e05b519bbcfe5b9`
- `original-manifest.json` — 4,867 B,
  sha256 `59126444e58f2a8dff92655922246e7b105999765a9f38486941f8b5bb843cc6`;
  per-track file/bytes/SHA-256 pin, counts by kind, source files with
  their pins (all seven match the split records exactly), transform
  description, named decisions pending, and **`rulingReference: null`,
  `bankOfRecord: "candidate"` on both tracks — no ruling is recorded,
  because none has been given.**

Each envelope mirrors the recovered shape (`registryId` `origpool:<id>`,
`sourceId`, `kind`, `bucket`, `academy`, `namespace: "origpool"`,
`sourceFile`) plus the design §4 provenance fields (`sourceSha256`,
`alsoIn`, `lineage: "legacy-bank"`, `access: DEV_ONLY_UNVERIFIED`,
`smeStatus: "PENDING SME — NOT GRANTED"`, `bankOfRecord: "candidate"`,
`attribution: {grain: "academy"}`). The `item` payload is the legacy
record **verbatim** — verified envelope-by-envelope against its carrier
source; wrapping is a container change, not a content change, and
`reviewStatus` labels ride along un-upgraded. FI-II dedupe is by record,
not deletion: 191 envelopes, 293 duplicate copies recorded in `alsoIn`,
all 484 gross records accounted exactly once. The carrier payload is the
first occurrence in split-record source order (2021 files first) — a
custody carrier choice only, recorded in the manifest as **edition NOT
RULED**. The two 2021-only stems (`fi2-037`, `fi2-timed-037`) are carried
explicitly; `ff2-099` (empty citation) and `ff2-111` (cross-track reuse
≡ baseline `do-071`) are named in the manifest as pending decisions.
Tracks without a split original pool get no file; the 698 baseline is
not a layer input.

**Reader** (`webapp/lib/canonical.ts`, additive only):

- `readOriginalBank(trackId)` mirrors `readRecoveredBank` and returns
  **null while the manifest's `rulingReference` for the track is null** —
  the seating gate is a code fact: layer files exist and are custodied,
  and cannot serve until Eric's bank-of-record ruling is recorded.
- `servableOriginalItems` reuses the quarantine fence, the dialect
  normalizer (legacy `stem` + `options[]` + camelCase `answerIndex`
  added as one more bank-own spelling; `explanation` carried as
  rationale), and the Increment 15 integer guard unchanged.
- `PracticeItem` gains `layer` + `attributionGrain`; recovered items are
  `"recovered"`/`"academy"` exactly as before. `practiceItemsFor`
  appends the original rotating window **after** recovered items only
  when ruled on; checks/flashcards/scenarios/exercises unchanged
  (legacy pools are questions-only).
- `academyLayerTotals` reports layers separately, never summed;
  original totals stand null while the gate is closed. (Design §5.5
  named `academyBankTotals` for this; its return shape feeds the lesson
  face today, so the layered report is an additive sibling and
  `academyBankTotals` is byte-for-byte the recovered totals it was —
  zero face change while unruled. The face switch belongs to the
  seating increment.)
- Face labeling: `lib/practice-item-label.ts` (client-safe; canonical.ts
  is server-only) holds the label wording, re-exported from canonical.ts;
  `CanonicalLessonReader` renders it only for `layer === "original"`
  items — present in code, unreachable while the gate is closed.

**Gate path** (design §6.2/§7): the layer files were run through the
unified ingestion gate as a staged package (MANIFEST.sha256 + three
layer files; log `inc16-logs/original-layer-unified-gate.log`). Two
normalizer gaps of the schema-artifact class the gate already rejects
for were cured additively, same bank-own-spelling rule as the reader:
the content gate and the Gate v3 host driver now accept the numeric
key-index spellings (`answer_index` / `correct_index` / `answerIndex`,
integer-guarded — a fractional `answerIndex: 0.5` fixture rejects
ANSWER_IDENTITY, integer siblings pass), the host driver unwraps
envelope-shaped banks (it previously declared zero items for any
envelope bank) and reads academy identity from the envelope/`cert`.
Result on the layer package: **content gate REJECT with exactly one
reason — `UNTRUSTED_CITATION` on `origpool:ff2-099`** (the empty
citation, a named pending decision; the record is carried verbatim, not
edited to pass). **Gate v3: 341 items declared, zero substantive
failures**; provenance NOT ESTABLISHED (C01/C04 — standing posture, no
reviewer packet fabricated); C08 schema absence ×682 (academy-level
bank items carry no lesson_id/lesson_body — the driver's classified
absence). The layer is therefore custodied **not servable**, which is
also its gate-closed state; nothing was weakened to force a pass.
`ingestion-boundary-check.mjs` now accounts `data/canonical/original/`
against the manifest pins (188 files accounted in the build chain) and
fences direct original-bank reads and the `rulingReference` gate in the
sampling-path check.

## 2. Verification (logs in `inc16-logs/`)

- Journey battery **291/0** (277 + 14 new J-orig checks, none weakened):
  gate closed on shipped data (manifest null/candidate; `readOriginalBank`
  null; zero origpool items on any academy face; every served item
  recovered/academy); manifest↔file pins; counts 150/150 and
  191/484/293; verbatim payloads + source pins + exact-once accounting;
  envelope fences; layered totals null-original. Shadow fixture only
  (never the shipped manifest): null ruling seats nothing with the file
  present; a fixture ruling seats originals after recovered, labeled
  candidate/academy; `answerIndex` 0.5 / −1 / out-of-range / string
  never serve; quarantine fence excludes a fenced-sourceId origpool
  item; rotating windows seat all servable originals; totals separate.
- Build exit 0, 555 pages (boundary check inside the chain: BOUNDARIES
  HOLD). Prerendered academy faces contain zero `origpool:` strings.
  (Legacy stems on the pre-existing `/cert/ff2` + `/practice/ff2` faces
  are the baseline legacy surfaces reading `data/questions/` since the
  tree's baseline commit — not this layer.)
- Canonical route check ALL CHECKS PASSED, census 152/152 · practice-state
  65/0 · Delivery Guard 33/0 · miss-journal 46/0 · engines 48/48 ·
  ingestion gate 18/0/0 · unified gate battery 15/0 · leak probe
  NO LEAKS · gate posture AS SPECIFIED · served smoke 19/0 · tsc 0 ·
  ESLint on touched files 0/0.
- Browser-level behavior NOT TESTED. Independent acceptance (Slappy2)
  still owed for Increments 12–16. Key correctness / citation accuracy
  of the 341 carried items NOT VERIFIED — SME/PLI grading is its own
  track; seating (when ruled) is not grading.

## 3. Held parts — what waits on Eric's ruling (named exactly)

Nothing in the design was unbuildable except the seating itself, which
is the ruling's act. Held, recorded in the manifest per track:
bank-of-record per track (FF-II, FI-II); FI-II edition choice per pool
(carrier is first-occurrence/2021-first, not a ruling); `fi2-037` +
`fi2-timed-037` carry/drop; `ff2-099` empty citation seat-flagged vs
hold-for-PLI (the one content-gate reject); `ff2-111` cross-track reuse;
seating shape (window / separate mode / cap); attribution grain beyond
academy. Until then: gate closed, faces unchanged, recovered pins stable.

## 4. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced in every reader ·
FO1 recovered set untouched · Inc03 R2 rejected package preserved
untouched · untracked tree items (`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged ·
no push/merge/deploy; this tree's HEAD is local-only.
