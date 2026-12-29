# Implementation Report — Increment 22: remediation study loop

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `2defde2` (Increment 21,
verified first-hand before building). Local commit only — no push, no
merge, no deploy. Authority: Standing Development Authorization
(isolated development, design, testable artifacts) under Eric Miller's
Dec 23, 2026 batch direction. CX lane: connect Miss Journal →
remediation catalog → practice, so a journaled miss is one tap from
its academy's remediation set and a focused practice draw.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152,
pricing DEFERRED, scoredSimulationEligible:false, Talk to Dispatch
dark, ERG quarantine fenced, FO1 recovered set untouched,
original-pool seating gate closed (manifest `rulingReference` null,
untouched), no bank/body bytes changed. **Browser NOT TESTED** —
build output, headless batteries, and served HTTP checks only.

## 1. What was built

**One shared loop module** (`webapp/lib/remediation-loop.ts`, pure and
client-safe): the focus link, fragment parsing, catalog resolution,
draw seating, catalog counts, and the counts-only draw summary. The
journal face, lesson reader, and remediation panel all read it, so
the three surfaces cannot disagree about what a focused draw is.

**Journal → remediation, one tap.** Each question entry on the Miss
Journal face now carries a "Focused practice draw for \<registryId\>"
link (44px floor) to `/academies/remediation#focus=<registryId>`. The
id rides the URL **fragment**, which browsers do not send to the
server: no stem, no journal words, no cause or fix text ever rides
the link. The journal privacy fence is untouched — `lib/miss-journal.ts`
is unmodified, the loop module never reads journal entries, and an
entry still references its item by id only. Topic entries carry no
bound item id, so they get no focused draw and the face says why,
with doors to the Academies index and the remediation surface.

**Remediation catalog → focused practice.** The remediation panel
reads the fragment on mount and on `hashchange`, resolves the id
against the catalog it already holds (the full servable bank per
academy, quarantine-filtered in `lib/canonical.ts`: **887 items —
778 questions + 109 checks — across 11 academies**, registryIds
unique across academies, battery-pinned), and seats a focused draw
at the top of the face: the journaled item first, as a retry without
help, then the academy's catalog in its bound order, wrapping at the
end — 5 items, or the whole catalog when smaller. Chips state the
academy's remediation-set count and the draw count. Answering shows
each item's own bound rationale and citation (Increment 18 option
pattern: `aria-pressed`, group described by its question, decorative
✓/✗, 44px floors); the heading takes focus on arrival. The summary
is **counts only** — answered / matched / missed / unanswered,
unanswered never a miss — and the summary shape has no score, grade,
or percentage field to render. Draw answers stay on the face: no
lesson attempt is invented for them, nothing is recorded, and the
journal retry mark stays in the journal, linked from the draw.
Each recorded miss in the existing remediation list also gains its
own focused-draw link, and each missed registryId in the lesson
reader's session summary (Increment 17) now links to its draw.

**Honest not-in-catalog face.** An id outside the servable catalog —
a legacy question id, an unknown id, or a fenced ERG item — resolves
to null and seats nothing: the face names the id, states the catalog
searched (887 items, 11 academies), and shows no substitute item.
Quarantined ids are absent by construction, so the loop cannot seat
one and does not confirm anything about the fenced set.

**Holds on every face.** The remediation page, journal page, draw
section, and not-in-catalog face all carry DEV_ONLY_UNVERIFIED ·
SME 0/152 · scoredSimulationEligible:false; counts-only wording
stands on each. Remediation prerender is 524,083 B (was 523,251 B at
Increment 19; inside the J-perf 560,000 B budget).

## 2. Filed, not guessed

1. **Journal cert vocabulary covers 6 of 11 academies.**
   `parseMissJournalEntry` accepts only `fi1, fi2, cfi, ff1, ff2, emt`;
   HazMat Awareness/Operations/Technician, Driver/Operator, and Fire
   Officer I misses cannot be filed as journal entries at all today.
   The loop resolves by registryId regardless of cert, so it works
   the moment entries exist — but widening the cert allowlist is a
   schema/ruling act on the ruled journal shape, not guessed here.
2. **Legacy question ids do not resolve.** Journal entries filed from
   the legacy quiz surfaces carry legacy question ids, not
   registryIds; they land on the honest not-in-catalog face. A
   legacy→registry crosswalk would be invented mapping without a
   ruling of record.
3. **Draw answers are not recorded.** Recording them would need a
   lesson attribution the draw does not have (items bind at academy
   level) and a credit policy; both are rulings. The retry mark
   remains the member's own act in the journal.
4. **Draw composition is catalog order, not cause-targeted.** No
   per-lesson/section mapping exists in the binding, and targeting
   by journal cause would be invented tutoring. Cause- or
   topic-targeted draws are an SME/product ruling after Eric's pass.

## 3. Verification (logs in `inc22-logs/`, 17 logs)

- Journey battery **381/0** (366 + 15 new J-remediation-loop, none
  weakened): catalog census 887/11, registryId uniqueness, all 887
  items resolve to their own academy with themselves first in the
  draw, deterministic draw order + wrap + small-catalog seating,
  quarantined/unknown ids resolve null, fragment link id-only +
  malformed fragments, counts-only summary shape, journal/panel/
  reader face contracts, holds on every face, journal privacy fence
  untouched, prerender holds + zero `origpool:` strings.
- Build exit 0, **558 pages** (unchanged; remediation and journal
  static ○; boundary check BOUNDARIES HOLD, 188 accounted).
- Canonical route check ALL CHECKS PASSED, census 152/152 ·
  practice-state 65/0 · Delivery Guard 33/0 · miss-journal 46/0 ·
  engines 48/48 · ingestion gate 18/0/0 · unified gate battery 15/0 ·
  leak probe NO LEAKS · gate posture AS SPECIFIED · served smoke
  19/0 · tsc 0 · ESLint 0/0 on touched files.
- Served loop check (`served-remediation-loop-check.log`): gate-on
  signed-out `/academies/remediation` and `/profile/miss-journal`
  both 401 with zero `origpool:` strings; gate-off both 200 carrying
  the holds, remediation carrying the loop wording, zero `origpool:`
  strings anywhere served. Probe servers stopped; ports clear.
- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after:
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (the Increment 19/20/21 pin, unchanged).
- **Browser NOT TESTED.** Independent acceptance (Slappy2) still owed
  for Increments 12–22.

Files changed: `webapp/lib/remediation-loop.ts` (new),
`webapp/components/RemediationPanel.tsx` (fragment focus + draw +
not-in-catalog face + per-miss draw links),
`webapp/components/MissJournalFace.tsx` (one-tap draw links, topic
honesty), `webapp/components/CanonicalLessonReader.tsx` (missed-id
draw links), `webapp/app/academies/remediation/page.tsx` (holds +
loop wording), `webapp/app/profile/miss-journal/page.tsx` (holds
chip), `webapp/scripts/journey-academies-harness.mjs`
(J-remediation-loop + compile list), this report, `inc22-logs/`
(17 logs). `webapp/lib/miss-journal.ts` unmodified.

## 4. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced in the catalog, the
draw, and every reader · FO1 recovered set untouched ·
original-pool gate closed (`rulingReference` null on both tracks,
manifest untouched; zero origpool in source/prerender/served) ·
journal privacy fence untouched (registryId only, fragment-carried,
no stem or journal words in any link) · pricing DEFERRED, nothing
re-priced · Inc03 R2 rejected package preserved untouched · untracked
tree items (`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
