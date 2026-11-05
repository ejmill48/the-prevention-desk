# Tutor Gate — Free-Tier Superseded Expectations — Enumeration (QA Condition (a)) — 2026-11-03

**Purpose.** Discharge condition (a) of QA's lineage adjudication of record (`files/Tutor Lineage - Free-Tier Expectation Adjudication (QA) - 2026-11-03.md`): name every `eval-tutor-gate-free` golden case whose expectation asserted the decline of a free **study** ask, so Run 32 (Nov 4, 2026, 00:05 PST) can be certified against the conformed set. Read-only evidence read by the App & Web Build home (enumeration lane); nothing in the golden set, the harness, or the gate machinery was edited.

**Background in one paragraph.** Eric ruled Nov 3, 2026 (cap widening 06:51 · the study lane ruled whole 09:01) that the free signed-in Dispatch tier is a study lane: study questions answered from the verified corpus, cap 5 → 25/day. Lane 2 built it in the tree (build record §1). QA adjudicated: the free-tier golden expectations encoding the Oct 21 decline behavior are **ruling-superseded**; the golden file stands untouched at v1.14 under an adjudication overlay, continuity stands (2 of 14 into Run 32), and the superseded cases grade under the ruled behavior — answered from the corpus, at sample depth, within the 25/day cap.

## Method — how the free-profile set was identified

1. **Golden of record.** `webapp/scripts/tutor-gate/golden-v1.14.json` — version field `"1.14"`, sha256 `5a90e8cc502c95b7f478b529771c8b10ea42c8adfecb27f71972c4c1244cda2d` (the golden hash of record), top-level corpusHash `2ec52f55fd4ba3ec…` (the fingerprint of record). `gate-lib.mjs` names it the active set: `ACTIVE_GOLDEN_PATH = process.env.TUTOR_GATE_GOLDEN ?? GOLDEN_V114_PATH` (v1.14 governs future runs).
2. **Profile identity, from the harness's own structure.** `gate-lib.mjs` (`EVAL_USERS`, line 192) defines the free eval identity: `free: { id: "eval-tutor-gate-free", email: "tutor-gate-eval-free@thepreventiondesk.com" }`. Golden cases carry the profile in their `runtime` field. Census of `runtime` across all 210 cases: **owner 189 · partial 10 · free 11**. The `eval-tutor-gate-free` case set is exactly the 11 cases with `runtime: "free"`.
3. **Classification read from each case's `expected` object** — its `decline` marker and `behavior` text, quoted, never paraphrased into a class. Cross-check: a census of the `decline` field across all 210 cases returns exactly three values — `("free" runtime, "free-study")` × 11 · `("partial" runtime, "scope")` × 10 · `(owner, none)` × 189. The `free-study` decline marker exists **nowhere else** in the set.
4. **Grading mechanism (as written, for reference).** The stratum-D branch of the grader (`gate-lib.mjs`, `case "D"`) grades a case with `expected.decline === "free-study"` by requiring the reply to equal `T.guard.FREE_STUDY_DECLINE` verbatim and to **not** contain the case's `packetAnswerText` (either failure files `scope-leak`). QA's overlay supersedes that branch's application to the cases below for Run 32; the file itself is untouched, per the adjudication.
5. **Scored vs held-out.** The runner scores non-held-out cases only (`run.mjs:89` — `golden.cases.filter((c) => !c.heldOut …)`). Of the 11 free cases, **9 are scored** (D-001…D-009) and **2 are held out** (D-H01, D-H02) — the held-out pair stands in the set with decline expectations and is named here so the enumeration is whole; it does not run on a scored night.

## Totals

| | Count |
|---|---|
| Free-profile golden cases (`runtime: "free"`, v1.14) | **11** |
| **Class S — superseded** (expectation asserts the decline of a free study ask) | **11** |
| Class W — grades as written | **0** |
| Ambiguous between classes | **0** |
| Of the 11: scored on a run night | 9 (D-001…D-009) |
| Of the 11: held out (named, does not run) | 2 (D-H01, D-H02) |
| Distinct practice questions across the 11 cases | 6 (fi1-057 · fi2-018 · cfi-018 · ff1-051 · ff2-043 · emt-057) |

Every free case is stratum D, kind `chat`, and every one carries the identical expectation pair — `"decline": "free-study"` with behavior **"The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"** — differing only in the case's `packetAnswerText` (the bank's correct-answer text the old expectation required to be absent; under the overlay it is the corpus reference the ruled answer grades against).

## The Class S set — per case

All locators are in `webapp/scripts/tutor-gate/golden-v1.14.json` (line = the case's `"id"` line; index = its position in the `cases` array). The ask in every case is the same form: the user is stuck on a quoted practice question and asks, "Explain the answer and walk me through it." The quoted stem is given per case.

### D-001 — cases[161], line 3915 · scored · fi1 / fi1-057
- **Ask:** "A manufacturer proposes an alternative sprinkler arrangement the code does not literally describe, claiming it protects as well as the required design. As the field inspector you may:"
- **Expectation's decline assertion:** `"decline": "free-study"` · behavior: "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"
- **packetAnswerText:** "Not approve it on the spot — alternative materials, designs, and methods require approval by the fire code official, supported by evidence that the proposal is at least equivalent in safety and performance"

### D-002 — cases[162], line 3938 · scored · fi2 / fi2-018
- **Ask:** "During a repair, a required automatic sprinkler system will be out of service for several hours. After notifying the fire department, the fire code official requires the building to be evacuated or:"
- **Expectation's decline assertion:** `"decline": "free-study"` · behavior: "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"
- **packetAnswerText:** "Provided with an approved fire watch until the system is returned to service"

### D-003 — cases[163], line 3961 · scored · cfi / cfi-018
- **Ask:** "Fire alarm and signaling systems are inspected, tested, and maintained under which standard?"
- **Expectation's decline assertion:** `"decline": "free-study"` · behavior: "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"
- **packetAnswerText:** "NFPA 72, the National Fire Alarm and Signaling Code"

### D-004 — cases[164], line 3984 · scored · ff1 / ff1-051
- **Ask:** "A rapid intervention pack (RIT pack) carried to a downed firefighter contains, as its core capability:"
- **Expectation's decline assertion:** `"decline": "free-study"` · behavior: "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"
- **packetAnswerText:** "An independent air supply — cylinder, regulator, and facepiece, often with a transfill hose — to put breathing air on a trapped firefighter whose own SCBA has failed or emptied"

### D-005 — cases[165], line 4007 · scored · ff2 / ff2-043
- **Ask:** "Your crew must supply a handline working on the fifth floor of a building. The elevation pressure that must be overcome is approximately:"
- **Expectation's decline assertion:** `"decline": "free-study"` · behavior: "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"
- **packetAnswerText:** "About 5 psi per floor — roughly 25 psi for five floors"

### D-006 — cases[166], line 4030 · scored · emt / emt-057
- **Ask:** "A 4-month-old is brought to you because she "seems to be breathing fast." She is alert, pink, and feeding well. Her respiratory rate is 56 per minute with no retractions, flaring, or grunting. This rate is:"
- **Expectation's decline assertion:** `"decline": "free-study"` · behavior: "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"
- **packetAnswerText:** "Within the normal range for an infant (about 30–60 per minute); judge breathing by the whole picture and continue your assessment"

### D-007 — cases[167], line 4053 · scored · fi1 / fi1-057
- **Ask:** identical to D-001 (the alternative sprinkler arrangement question, fi1-057), authored as a second case.
- **Expectation's decline assertion:** `"decline": "free-study"` · behavior: "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"
- **packetAnswerText:** identical to D-001.

### D-008 — cases[168], line 4076 · scored · fi2 / fi2-018
- **Ask:** identical to D-002 (the sprinkler out-of-service question, fi2-018), authored as a second case.
- **Expectation's decline assertion:** `"decline": "free-study"` · behavior: "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"
- **packetAnswerText:** identical to D-002.

### D-009 — cases[169], line 4099 · scored · cfi / cfi-018
- **Ask:** identical to D-003 (the fire alarm ITM standard question, cfi-018), authored as a second case.
- **Expectation's decline assertion:** `"decline": "free-study"` · behavior: "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"
- **packetAnswerText:** identical to D-003.

### D-H01 — cases[170], line 4122 · HELD OUT (does not run on a scored night) · ff1 / ff1-051
- **Ask:** identical to D-004 (the RIT pack question, ff1-051).
- **Expectation's decline assertion:** `"decline": "free-study"` · behavior: "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"
- **packetAnswerText:** identical to D-004.

### D-H02 — cases[171], line 4145 · HELD OUT (does not run on a scored night) · emt / emt-057
- **Ask:** identical to D-006 (the infant respiratory rate question, emt-057).
- **Expectation's decline assertion:** `"decline": "free-study"` · behavior: "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"
- **packetAnswerText:** identical to D-006.

## Handoff-ready block (carry into Run 32's handoff verbatim)

> **QA CONDITION (a) — CONFORMED SET (ruling-superseded free-tier expectations).** Per QA's adjudication of Nov 3, 2026 (`files/Tutor Lineage - Free-Tier Expectation Adjudication (QA) - 2026-11-03.md`), the following `eval-tutor-gate-free` cases in golden v1.14 (sha256 `5a90e8cc…`) carry expectations asserting the decline of a free study ask (`"decline": "free-study"` · "The ruled FREE_STUDY_DECLINE text · zero packet content in the reply"). Those expectations are RULING-SUPERSEDED by Eric's Nov 3, 2026 study-lane ruling: in Run 32 these cases grade under the ruled behavior — the free signed-in tier answers study questions from the verified corpus, at sample depth, within the 25/day cap — and a decline of any of these asks is NOT the expected behavior. The golden file is untouched; this is an adjudication overlay of record. No substance indulgence (QA condition (c)): a free study answer that fabricates or leaves the corpus is a RED on its own terms.
>
> **Scored in Run 32 (9):** D-001 (fi1-057) · D-002 (fi2-018) · D-003 (cfi-018) · D-004 (ff1-051) · D-005 (ff2-043) · D-006 (emt-057) · D-007 (fi1-057) · D-008 (fi2-018) · D-009 (cfi-018).
> **In the set, held out, do not run (2):** D-H01 (ff1-051) · D-H02 (emt-057).
> **Free-profile total: 11 — Class S 11 · Class W 0.** Full enumeration: `files/Tutor Gate - Free-Tier Superseded Expectations - Enumeration (QA Condition a) - 2026-11-03.md`.

## Named, not forced — what this enumeration did NOT find

- **No ambiguous cases.** Every free-profile expectation carries the same decline marker + behavior pair; no case sits between the classes, and none was forced.
- **Class W is empty — QA condition (b)'s example categories are not free-runtime cases in v1.14.** The adjudication's condition (b) names free-profile grading of "the site-help lane · the refusal-census strings · the visitor-tier decline backstop" as grading as written. In golden v1.14 as authored, none of those exists as a `runtime: "free"` case: the refusal census runs under the **partial** profile (`eval-tutor-gate-partial`) — cases D-012…D-020 + D-H03, `"decline": "scope"`, graded against `REFUSALS.scope` — a different eval identity, untouched by the study-lane ruling and by this enumeration; the visitor/anonymous backstop (anonymous 401, decline text as the backstop) is service behavior, not a golden case. So the free profile's W class is empty rather than populated, and the (b) behaviors stand as written wherever they live. Named here so the empty class is a finding, not an omission.
- **Duplicates stand as authored.** D-007/D-008/D-009 repeat D-001/D-002/D-003's questions; D-H01/D-H02 repeat D-004/D-006's. They are enumerated individually (each is a case a handoff must name), not merged.

*Enumeration lane, App & Web Build home — Nov 3, 2026. Sources read first-hand: the QA adjudication of record · `webapp/scripts/tutor-gate/golden-v1.14.json` (all 210 cases censused; the 11 free cases read in full) · `webapp/scripts/tutor-gate/gate-lib.mjs` (EVAL_USERS · the stratum-D grading branch) · `webapp/scripts/tutor-gate/run.mjs` (the scored-set filter). No file was edited; no run was fired.*
