# Implementation Report — Increment 20: learner search/discovery

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `b9ce764` (Increment 19,
verified first-hand before building). Local commit only — no push, no
merge, no deploy. Authority: Standing Development Authorization
(isolated development, design, testable artifacts) under Eric Miller's
Dec 23, 2026 "Dont stop working all day." CX lane: cross-academy
search/discovery over the seated bound material. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152, pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 recovered set untouched, original-pool seating gate closed
(manifest `rulingReference` null, untouched), no bank/body bytes
changed. **Browser NOT TESTED** — build output, headless batteries,
and served HTTP checks only.

## 1. What was built

**Search face** (`/academies/search`, card on the academies hub) with
an academy filter (all 11 tracks), an item-type filter (lesson /
practice question / knowledge check / flashcard / scenario /
exercise), labeled 44px controls, a polite live result count, and
honest states throughout: index loading, index load failure with
retry (nothing searched, nothing withheld), prompt state before
typing (the index is never dumped), and a no-matches state that
states the coverage and the exclusions and offers clear-filters when
a filter is on. Results cap at 50 shown with the true total stated.
Every result carries kind + academy, the seated lesson face it opens,
its attribution grain (lesson-bound vs academy-level binding seated
across faces), and `DEV_ONLY_UNVERIFIED · SME pending (0/152)`.

**Index** (`lib/learner-search-index.ts`, server-side builder;
`GET /academies/search-index`, prerendered static under Cache
Components, behind the site gate like every academy surface — served
check: 401 signed-out with the gate on, 200 gate-off). The client
face fetches it once and every query runs on the device
(`lib/learner-search.ts`: AND over normalized tokens, title-phrase >
title-token > stem ranking, lessons first on ties); nothing typed
leaves the device. Fetch-on-demand is the shape Increment 19 filed
for catalog payloads: the search page HTML is 35,646 B; the index
payload is 713,786 B raw / 87,776 B gzip, paid once only by a learner
who opens search, never serialized into other faces.

**Membership by construction** — the builder reads only through the
seated bound readers (`practiceItemsFor` / `flashcardsFor` /
`scenariosFor` full form, `exercisesFor` per lesson, canonical slots
+ bound bodies), never a bank/body file directly (boundary check
agrees: no app/component bank reads). Census: **1,947 entries** —
152 lessons, 778 questions, 109 checks, 714 flashcards, 176
scenarios, 18 exercises (the Increment 14 seating census exactly).
Lesson titles are searchable for all 152; learning objectives only
where the bound markdown body itself states a Learning Objectives
section — **42/152** — stated on the face; no objectives are invented
for the other 110 bodies (filed below). Stems only: no options, keys,
rationales, debriefs, or flashcard backs exist in the index, so
search cannot leak an answer. Rotating-window companions link to a
lesson face their window actually seats them on (computed from the
same window calls the lesson page makes; battery-verified for every
entry).

**Exclusions, proven in the battery (J-search.10–13):** the 5
ERG-quarantined bank items are absent by id and unsearchable by their
own stems, and the quarantined HM_AWARENESS-M2-L02 lesson contributes
no objectives text; FO1-CHK-01 (multi-select, no single servable key)
is absent and unsearchable; the 16 unkeyed CFI/FI-I navigation
exercises are absent (only FI-II's 18 lesson-bound keyed exercises
are indexed); the original-pool layer contributes zero entries —
manifest `rulingReference` null on both tracks, zero `origpool:`
strings in the index payload (source, prerender, and served), and an
original-pool stem search returns no original-pool result. The
builder also admits recovered-layer practice items only, so opening
the original-pool gate later cannot silently seat that layer into
search without the labeling decision that ruling carries.

## 2. Filed, not guessed

1. **Objectives coverage 42/152.** 107 bound bodies use a template
   with no Learning Objectives section and 3 more state none; their
   lessons are title-searchable only. Extracting objectives from
   other sections (or authoring them) is a content/SME act, not a
   search cure. The face states the coverage plainly.
2. **Index payload 713,786 B raw (87,776 gzip)** fetched on the
   search face. Acceptable for a dedicated discovery surface;
   trimming means field-level compression or a server query route —
   a ruled redesign if the estate wants it, filed with numbers.
3. **No query persistence/deep-linking** (`?q=`): search state is
   session-local by design in this increment; shareable search URLs
   are a UX ruling, not assumed.

## 3. Verification (logs in `inc20-logs/`, 17 logs)

- Journey battery **351/0** (333 + 18 new J-search, none weakened):
  census, posture payload, objectives coverage, title/objectives/
  stem search, academy + kind filters, empty/no-match, result cap
  with true total, ranking/normalization, quarantine/FO1-CHK-01/
  unkeyed/origpool exclusion proofs, stems-only field census, every
  href resolves + window seating, builder construction, face
  contracts, holds.
- Build exit 0, **557 pages** (555 + search + search-index, both
  static ○; boundary check BOUNDARIES HOLD, 188 accounted). First
  build attempt failed on `export const dynamic = "force-static"`
  (incompatible with Cache Components in Next 16) — removed, handler
  prerenders by construction; battery pins the absence.
- Canonical route check ALL CHECKS PASSED, census 152/152 ·
  practice-state 65/0 · Delivery Guard 33/0 · miss-journal 46/0 ·
  engines 48/48 · ingestion gate 18/0/0 · unified gate battery 15/0 ·
  leak probe NO LEAKS · gate posture AS SPECIFIED · served smoke
  19/0 · tsc 0 · ESLint 0/0 on touched files.
- Served search check (`served-search-check.log`): gate-on signed-out
  `/academies/search` and `/academies/search-index` both 401; gate-off
  both 200; served index counts match the census, zero `origpool:`
  strings. Probe servers stopped after; ports 3120–3123 clear.
- **No bank/body bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after:
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (the Increment 19 pin, unchanged).
- **Browser NOT TESTED.** Independent acceptance (Slappy2) still owed
  for Increments 12–20.

Files changed: `webapp/lib/learner-search.ts` (new),
`webapp/lib/learner-search-index.ts` (new),
`webapp/components/LearnerSearch.tsx` (new),
`webapp/app/academies/search/page.tsx` (new),
`webapp/app/academies/search-index/route.ts` (new),
`webapp/app/academies/page.tsx` (hub card),
`webapp/scripts/journey-academies-harness.mjs` (J-search + compile
list), this report, `inc20-logs/` (17 logs).

## 4. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced in every reader and in
search membership · FO1 recovered set untouched · original-pool gate
closed (`rulingReference` null on both tracks, manifest untouched;
zero origpool in index/prerender/served) · pricing DEFERRED, nothing
re-priced · Inc03 R2 rejected package preserved untouched · untracked
tree items (`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
