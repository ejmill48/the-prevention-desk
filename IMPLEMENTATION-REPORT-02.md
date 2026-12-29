# IMPLEMENTATION REPORT 02 — Website Construction, Second Increment

**Date:** 2026-12-19 · **Directive:** Batch 16 continuation — Increment 01's named next jobs
(Defects §4 QOTD, §6 site-map census, §5 kids-corner)
**Posture:** isolated development build only. CLOSURE_ACTIVE · RC1 HOLD · Main frozen · $0 spent ·
nothing deployed, merged, or published. Repository of record and mirror untouched.
Talk to Dispatch stays dark. No pricing touched.

## Files changed (complete list, with before/after sha256)

| File | Before sha256 | After sha256 | Change |
|---|---|---|---|
| `webapp/scripts/check-qotd-pool.mjs` | `36a383f68da3b5e58fbe1f9b2365e3170cb13988e9e2878808f8f3fc506affea` | `8411750f46e00f17eded16863b279a6717e7cc0a873cafcc07936c67da7161f1` | Stale pin updated to the ruled 608 pin (see §1) |
| `webapp/lib/tutor/site-map.ts` | `e6092cfa6eb8c21b863d26f4d261fb4b30e59a8a303c25f9ffbdc5f529f2199d` | `95956fe5f3d1ad8c482004cccd9eb6090715b3e1c3deb068882076aead436096` | 3 entries added (inspection, subject-flashcards, managing-officer); `SITE_MAP_VERSION` 2026-12-19.1 → 2026-12-19.2 |

**Explicitly unchanged:** `webapp/data/qotd-pool.json` — sha256
`8798c21173f09d08f6d729630ba55a2c428dd0671c22a63211fa1e4d7e8b05df` before and after.
Pool ID set preserved exactly: 608 ids, 608 unique; sorted-set sha256
`b76d4f64bf959257beb87c36e52af0cbb5ef514e126de68dca99c6be8527a1c4`, ordered-list sha256
`adcc482f8e15102c15e5ee832b6c348f195434e3701a45a4873aa8c8b5151483` (identical before/after —
the file was not edited). No question invented or removed. No new files in the webapp tree.

## Isolated build location

`~/workspace/website-construction-2026-12-19/webapp/` (same tree as Increment 01).
Build command: `npm run build` (= `node assemble.mjs && next build`).

## 1. QOTD pool — diagnosis refutes the premise; the harness was stale, the pool is correct

**Reproduced failure (before):** `node scripts/check-qotd-pool.mjs` → **exit 1, 12 failures**:
pool length 608 ≠ 609; every cert block "not in order"; both appendix blocks misaligned;
block accounting 609 of 608; anchor day 20748 → fi2-ibc-012, expected fi2-ibc-011.

**Diagnosis from the data itself:** the appendix is **not** out of bank order. The pool's runs are
ff1 **149** (ff1-001…ff1-150 with ff1-143 absent) · emt 130 · ff2 50 · fi1 50 · fi2 50 · cfi 50 ·
fi1-ibc 44 (= ibc-fi1 bank order exactly) · fi2-ibc 85 (= ibc-fi2 bank order exactly) = 608.
Every block after ff1 is exact; all 12 failures cascade from the single missing ff1-143 shifting
every later block by one. And ff1-143 is absent **by Eric's ruling**: `lib/questions.ts` (FF-I
hold note + QOTD block) records the Oct 31, 2026 hold — the item never loads, "the QOTD pool
re-pinned without it (609 → 608)", anchor day 20748 → fi2-ibc-012 under N=608, and states
`scripts/check-qotd-pool.mjs` "re-proves the pin (608 ids, order, anchors, full-cycle draw)".
The harness was never updated to the re-pin. ff1-143 also exists in **no bank file** in the tree.

**Candidate repairs:**
- **(A) Insert ff1-143 into the pool (the "data-only" repair as framed) — REJECTED.** It would
  violate Eric's standing hold, break exact ID-set preservation, and still fail the harness
  ("unknown question id": the item is in no bank). Restoring it is a hold-lift decision for Eric
  on pinpoint evidence, not a data repair.
- **(B) Update the stale harness to the ruled pin — APPLIED.** `EXPECTED_BLOCKS.ff1` 150→149,
  length 609→608, anchor fi2-ibc-011→fi2-ibc-012, header restated with the hold cited. This is a
  deviation from the task's "data-only" framing, taken because the evidence is unambiguous that
  the data is the ruled state and the checker is the defect; the pool file is byte-untouched.

**After:** `node scripts/check-qotd-pool.mjs` → **exit 0**:
`QOTD pin ✓ — 608 ids · master blocks ff1 149/emt 130/ff2 50/fi1 50/fi2 50/cfi 50 + Fork 1 appendix fi1-ibc 44/fi2-ibc 85 · anchors 20742→ff1-001, 20748→fi2-ibc-012 · full-cycle draw verified`

## 2. Site-map staleness census — 53 → 49, every entry classified

**Before:** `check-site-map.mjs` exit 1, **53 problems** (83 entries, 174 routes) =
14 forward-stale entries + 39 unmapped routes. **After:** exit 1, **49 problems**
(86 entries, 174 routes: R1 50 · EXCLUDED 6 · R2 10 · R4 60 · R3 1 · R5 7 · SD 1 · R6 4).

The governing pattern, proven from `next.config.ts` + the tree: the mirror mixes **new canonical
paths** (map + permanent redirects point at them) with **old page trees** (the pages still sit at
the pre-move locations, and the config redirects *away* from them to the absent canonicals).
Repointing map entries at the old trees would send members into 308→404. So class (a)/(c)
repoints: **zero** — every forward entry is class (b), a mirror-completeness gap, left in place:

| Class | Count | Entries / routes |
|---|---|---|
| (b) canonical absent, old tree present but redirects to the absent canonical | 5 entries | field-mode, field-mode-state (`/field-mode` tree → 308 → `/bureau/training-officer/field-mode*`), hiring-road, interviews (`/profession/success/*` tree → 308 → `/profile/success/*`), kids-corner (`/start-here/kids-corner` tree → 308 → `/kids-corner`) |
| (b) intended route linked from served pages, no tree at all | 8 entries | nims-training, second-attempt, corrections-report, miss-journal, store, station-store, test-your-knowledge, prevention-community-education (`/fire-education`) |
| (b) Desk-app file absent (`files/app` / baked `public/app` not in mirror) | 1 entry | app-games (`/app/demo.html`) |
| (b) unmapped old trees redirecting to absent canonicals | 29 routes | `/start-here/kids-corner/**` ×22, `/profession/success/**` ×7 — listing them would point site-help at redirecting paths; not listed |
| Launch-hidden, held | 6 routes | `/lab/erg-walk`, `/lab/incident-commander`, `/lab/pump-panel`, `/lab/rookie-hose`, `/lab/rookie-scba`, `/lab/technician-walk` — all in `LAUNCH_HIDDEN_LAB` (`lib/launch-state.ts`), awaiting accuracy/review unhide; not map-listed while hidden (unhide is the review chain's act). The checker has no launch-hidden exclusion class — a checker gap, recorded, not patched around |
| **Genuine map gaps — FIXED** | **4 routes, 3 entries** | `/inspection` + `/inspection/[scenario]` (new `inspection` entry, scenario pattern named in blurb), `/practice/[cert]/subjects/[subject]/flashcards` (new `subject-flashcards` entry), `/bureau/training-officer/managing-officer` (new `managing-officer` entry). Blurbs derived from the pages' own faces; no prices, no promises |

Also recorded: the checker's R3b hiring-road enumeration still expects stage rooms named under
`/profession/success/hiring-road/*` — stale against the ruled `/profile/success/*` home; it
self-clears when the canonical tree lands and the map's stage blurbs resolve. Not patched.

## 3. Kids-corner redirect — verified broken in the isolated tree, left as-is

Canonical `/kids-corner` tree is **absent** (`app/kids-corner` does not exist); the old tree
stands at `app/start-here/kids-corner/**` and `next.config.ts` permanently redirects it (308,
root + `:path*`) to the absent canonical. `lib/kids.ts` `KIDS_ROOM_PATH = "/kids-corner"` and the
site map agree on the canonical; `/fire-education` (its parent door) is likewise absent.
Served check (production build, gate kill switch on): `/start-here/kids-corner` → **308 →
`/kids-corner`**; `/kids-corner` → **404**; `/fire-education` → **404**. The corner is
unreachable in this tree. No target improvised; closes when the real repo's `/kids-corner` and
`/fire-education` trees land (mirror-completeness, Increment 01 Defect §5 stands).

## Functioning features (this increment)

1. **QOTD pin check passes** against the ruled 608 pool — blocks, appendix bank-order, anchors,
   coprime full-cycle draw all re-proven; the Daily Size-Up serves (`/qotd` → 200 in smoke).
2. **Site map covers 4 previously-denied doors** — Walk the Inspection (+ scenarios),
   subject-deck flashcards, Managing Officer Pathway are now answerable by site-help
   (which itself stays dark with Talk to Dispatch; the map is the record, not a launch).
   Smoke: `/inspection` → 200, `/bureau/training-officer/managing-officer` → 200.
3. Everything from Increment 01 stands unchanged (canonical route check re-run below).

## Instructional bodies integrated

**None new** (as expected). Bound bodies remain 4 of 152; census unchanged:
`slots=152 bound=4 fail-closed=1 not-integrated=147`.

## Test results (verbatim counts)

- `node scripts/check-qotd-pool.mjs` → **exit 0** (was exit 1, 12 failures). Output in §1.
- `node scripts/check-site-map.mjs` → **exit 1, 49 problems** (was 53): 14 forward class-(b) +
  29 old-tree unmapped + 6 launch-hidden. 86 entries, 174 routes.
- `node scripts/canonical-route-check.mjs` → **exit 0, ALL CHECKS PASSED** (24 checks;
  census line `slots=152 bound=4 fail-closed=1 not-integrated=147`).
- `npx eslint lib/tutor/site-map.ts scripts/check-qotd-pool.mjs` → **exit 0**.
- `npm run build` → **exit 0**; compiled 30.9s, TypeScript finished, static pages **544/544**.
- Served smoke (gate kill switch): `/qotd` 200 · `/inspection` 200 ·
  `/bureau/training-officer/managing-officer` 200 · `/start-here/kids-corner` 308→`/kids-corner` ·
  `/kids-corner` 404 · `/fire-education` 404.
- **Screenshots: NOT TESTED** — standing instrument limit (headless rendering blocked);
  no substitute offered. Slappy2's inspection owns the visual/accessibility pass.

## Remaining defects and next executable work

1. **Mirror-completeness gaps (49 site-map problems + kids-corner 404)** — all close from the
   real repo's trees (`/kids-corner`, `/fire-education`, `/profile/success/**`,
   `/bureau/training-officer/{field-mode,nims-training}`, `/second-attempt`, `/store`,
   `/station-store`, `/test-your-knowledge`, `/corrections/report`, `/profile/miss-journal`,
   baked `public/app`), not from this lane. When they land, the map needs no edit — it already
   names the canonicals; the checker should fall to the 6 launch-hidden routes only.
2. **Launch-hidden Lab ×6 unmapped** — resolves by the review chain's unhide act per game
   (then list in the map in the same change), or by adding an explicit launch-hidden exclusion
   class to `check-site-map.mjs` — a checker-design decision for the seat, not taken here.
3. **ff1-143 hold** — stands; the QOTD harness now encodes it. On hold-lift, re-pin pool +
   harness together (609, anchor fi2-ibc-011) in one change.
4. Carried from Increment 01, untouched: FI1-M3-L04 media collision (bound neither), BYOB
   picks-to-checkout gap, Panel Evidence Lab package NOT FOUND, 147 slots await bodies,
   fonts/`public/app` mirror gaps, NOT TESTED rendering/accessibility/devices.
5. **Next executable in this lane:** bind any newly delivered registry-envelope bodies by data
   copy (routes/reader already stand); or, if the canonical trees cross, re-run the site-map
   census and close Defect §6 whole.
