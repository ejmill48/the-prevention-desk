# Implementation Report — Increment 21: objectives-coverage honesty surface

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `7eed239` (Increment 20,
verified first-hand before building). Local commit only — no push, no
merge, no deploy. Authority: Standing Development Authorization
(isolated development, design, testable artifacts) under Eric Miller's
Dec 23, 2026 "Dont stop working all day." CX lane: surface what the
bound sources state about learning objectives, honestly, for Eric's
SME pass. **No objectives were authored** — authoring is SME content
and stays Eric's pass. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152, pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 recovered set untouched, original-pool seating gate closed
(manifest `rulingReference` null, untouched), no bank/body bytes
changed. **Browser NOT TESTED** — build output, headless batteries,
and served HTTP checks only.

## 1. Census correction first: 43, not 42

Increment 20 filed stated objectives at 42/152. Auditing every bound
body first-hand for this increment found its extractor only recognized
markdown headings (`## 1. Learning Objectives`) and missed
**FO1-M2-L01**, whose bound body states four objectives under a plain
numbered heading (`1.1 Learning Objectives`, section ending at
`1.2 Standardized Building Orientation`). The corrected census, by
grain:

- **43/152** lessons state a Learning Objectives section in the bound
  body itself (132 objective lines).
- **1/152** states objectives only in a bound reading component:
  DO-M2-L01's bound player body states none (no "Learning Objectives"
  in the player), its bound comprehensive reading states 3 lines.
  Surfaced and labeled at reading-component grain, never as the bound
  body's.
- **108/152** surface none: 107 bodies state no Learning Objectives
  section, plus HM_AWARENESS-M2-L02, whose bound body is quarantined —
  no objectives are presented from a fenced body and no claim is made
  about what it states.

Total surfaced verbatim: **135 objective lines across 44 lessons**.
Counting rule, stated on the coverage face: a Learning Objectives
section in a bound source. Twenty bodies carry a "Player Objective:"
game line; none is reclassified as a learning objective (battery
J-objectives.8 pins all 20). No other objective-statement format
exists in the bound bodies (learning outcomes / terminal objectives /
"by the end" / "will be able to": zero hits). No content bytes
changed — only the reader was corrected, and search, lesson faces,
and the coverage view now share that one reader
(`lib/objectives-coverage.ts`) so they cannot disagree.

## 2. What was built

**Lesson faces** (all 152): a "Learning objectives" section under the
lesson header, in four honest grains — *stated in bound body*:
"Learning objectives — as stated in the source", lines reproduced
verbatim (list markers stripped; the body's own bold/code kept),
labeled source-stated with DEV_ONLY_UNVERIFIED / SME-pending (0/152)
and "surfacing them is not SME approval"; *reading-component only*
(DO-M2-L01): same verbatim list, labeled reading-component grain with
the bound body's absence stated; *not stated* (107): "Learning
objectives not stated in source … objectives are not invented or
inferred from other sections. Authoring them is an SME content act.";
*quarantined* (HM_AWARENESS-M2-L02): "Learning objectives not
surfaced" above the existing quarantine fence. Every grain links to
the coverage view. (For markdown bodies the stated section also
appears in the body below; the labeled section at the top is the
honesty surface, not a second copy of record.)

**Coverage view** (`/academies/objectives`, card on the academies hub,
static prerender, behind the site gate like every academy surface):
the SME-pass worklist. Census chips (43 stated in bound body / 1
reading-component only / 108 not stated), the counting rule, the
Inc20 42→43 correction stated on the face, then per academy: counts
stated/absent and the full lesson list split into "Stated (n)" and
"Not stated — SME worklist (n)", each row status-labeled (including
line counts and the quarantined flag) and linked to its lesson face.

| Academy | Lessons | Stated in bound body | Reading only | Not stated |
| --- | ---: | ---: | ---: | ---: |
| Firefighter I | 18 | 6 | 0 | 12 |
| NREMT EMT | 20 | 5 | 0 | 15 |
| HazMat Awareness | 6 | 3 | 0 | 3 (incl. 1 quarantined) |
| HazMat Operations | 10 | 3 | 0 | 7 |
| Firefighter II | 14 | 3 | 0 | 11 |
| ICC Fire Inspector I | 16 | 3 | 0 | 13 |
| ICC Fire Inspector II | 18 | 3 | 0 | 15 |
| NFPA Certified Fire Inspector | 14 | 4 | 0 | 10 |
| HazMat Technician | 12 | 4 | 0 | 8 |
| Driver/Operator | 12 | 5 | 1 | 6 |
| Fire Officer I | 12 | 4 | 0 | 8 |
| **Total** | **152** | **43** | **1** | **108** |

**Search agreement**: the Increment 20 index builder now reads
objectives through the same module; `objectivesCovered` is 44
(43 + 1), FO1-M2-L01 and DO-M2-L01 are findable by their stated
objectives, and the search face states the corrected grain with a
link to the coverage view. Index census otherwise unchanged (1,947
entries); payload 714,779 B raw / 88,186 B gzip (was 713,786 / 87,776
— the two newly-read objective sections).

## 3. Filed, not guessed

1. **108 lessons need authored objectives** (107 not stated + the
   quarantined lesson once its correction lands). That is the SME
   worklist this increment scopes; no objective text was drafted,
   inferred from other sections, or promoted from "Player Objective:"
   game lines.
2. **Coverage page prerender is 179,110 B** (152 lesson rows). It is
   a worklist surface, not a learner first-load path; no learner
   budget moved (lesson first-load JS unchanged at 763,239 B,
   J-perf.5). Filed with numbers; trimming is a ruled redesign if
   wanted.
3. Whether stated objectives should also drive study-plan/checkpoint
   surfaces is an SME/product ruling after Eric's pass, not assumed
   here.

## 4. Verification (logs in `inc21-logs/`, 17 logs)

- Journey battery **366/0** (351 + 15 new J-objectives, none
  weakened; J-search.3/J-search.16 updated to the corrected grain
  with exact pins, not loosened): census 43/1/108 + 135 lines,
  per-academy exact counts, verbatim containment of all 135 lines in
  their source text, FO1-M2-L01 correction, DO-M2-L01 reading grain,
  quarantine not-surfaced, 20 Player Objective lines unreclassified,
  extractor spellings/terminators, search agreement for all 152,
  face contracts, prerender grains + zero `origpool:` strings,
  holds. J-perf budgets hold (lesson JS 763,239 B unchanged).
- Build exit 0, **558 pages** (557 + `/academies/objectives`, static
  ○; boundary check BOUNDARIES HOLD, 188 accounted).
- Canonical route check ALL CHECKS PASSED, census 152/152 ·
  practice-state 65/0 · Delivery Guard 33/0 · miss-journal 46/0 ·
  engines 48/48 · ingestion gate 18/0/0 · unified gate battery 15/0 ·
  leak probe NO LEAKS · gate posture AS SPECIFIED · served smoke
  19/0 · tsc 0 · ESLint 0/0 on touched files.
- Served objectives check (`served-objectives-check.log`): gate-on
  signed-out `/academies/objectives`, `/academies/search`,
  `/academies/search-index`, and a stated-objectives lesson all 401;
  gate-off objectives 200 with the 43/108 census, all four lesson
  grains 200 on their faces, served index `objectivesCovered` 44,
  zero `origpool:` strings anywhere served. Probe servers stopped;
  ports clear.
- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after:
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (the Increment 19/20 pin, unchanged).
- **Browser NOT TESTED.** Independent acceptance (Slappy2) still owed
  for Increments 12–21.

Files changed: `webapp/lib/objectives-coverage.ts` (new),
`webapp/app/academies/objectives/page.tsx` (new),
`webapp/app/academies/[lessonId]/page.tsx` (objectives section),
`webapp/app/academies/page.tsx` (hub card),
`webapp/lib/learner-search-index.ts` (shared reader),
`webapp/lib/learner-search.ts` + `webapp/app/academies/search/page.tsx`
+ `webapp/components/LearnerSearch.tsx` (corrected-grain wording),
`webapp/scripts/journey-academies-harness.mjs` (J-objectives + compile
list), this report, `inc21-logs/` (17 logs).

## 5. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced in every reader, in
search membership, and on the objectives surface · FO1 recovered set
untouched (FO1-M2-L01's body read, never edited) · original-pool gate
closed (`rulingReference` null on both tracks, manifest untouched;
zero origpool in source/prerender/served) · pricing DEFERRED, nothing
re-priced · Inc03 R2 rejected package preserved untouched · untracked
tree items (`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
