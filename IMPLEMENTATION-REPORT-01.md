# IMPLEMENTATION REPORT 01 — Website Construction, First Increment

**Date:** 2026-12-19 · **Directive:** Eric Miller — Website Construction Directive (16:59 PST) +
Batch 16 extension (17:08 PST) + Batch 12 defect fold-in (17:14 PST)
**Posture:** isolated development build only. CLOSURE_ACTIVE · RC1 HOLD · Main frozen · $0 spent ·
nothing deployed, merged, or published. The source-of-record repo and its mirror are untouched.

## Existing source files changed (complete list)

| File | Change |
|---|---|
| `components/ByobPicker.tsx` | Removed the undeclared `byobPicks` prop pass to `BuyButton` (pre-existing TS2322 that failed `next build`), with the defect documented in a comment at the site. No behavior invented; the picks-to-checkout gap is a recorded repair item (Defects §3). |
| `components/ChromeNav.tsx` | Added the **Academies** tab (`/academies`) at the head of the main nav row — the canonical curriculum's front door. The ruled homepage composition is otherwise untouched. |
| `lib/tutor/site-map.ts` | Added the 3 academies entries (`/academies`, `/academies/<lessonId>`, `/academies/guided-practice/cedar-hall`) in the same change as the routes, per the map's own discipline; `SITE_MAP_VERSION` bumped 2026-11-04.1 → 2026-12-19.1. |

**New files (all additive):** `lib/canonical.ts` (canonical data layer + minimal markdown renderer) ·
`components/CanonicalLessonReader.tsx` (lesson reader — see below) · `app/academies/page.tsx` (hub) ·
`app/academies/[lessonId]/page.tsx` (lesson launch) · `app/academies/guided-practice/cedar-hall/page.tsx` ·
`scripts/canonical-route-check.mjs` (route-resolution verification) · `data/canonical/canonical-registry.json`
(candidate v3 registry) · `data/canonical/curriculum.json` (integration registry v2026-12-19.4) ·
`data/canonical/bodies/` (2 markdown bodies) · `data/canonical/recovered/` (3 academy banks) ·
`public/canonical-bodies/` (2 player bodies) · `data/cedar-hall/hotspots.json` · `public/cedar-hall/`
(demo + SVG + render, byte-exact from custody) · `app/fonts/` (10 woff2 — see Defects §5).

## Isolated build location

`~/workspace/website-construction-2026-12-19/webapp/` — a byte-exact copy of the mirror webapp
(`~/workspace/charge4-lint/the-prevention-desk-main/webapp/`) taken before any change; dependencies
are the mirror's own `node_modules` copied with it (no downloads beyond the font files in §5 of
Defects; $0 spend). Build command: `npm run build` (= `node assemble.mjs && next build`).

## Features actually functioning

1. **The foundation builds clean** — Next.js 16.4.2 production build, exit 0, **544 static pages**
   generated (389 foundation + 152 canonical lesson pages + academies hub + Cedar Hall + route
   growth), TypeScript check passing.
2. **Canonical academy structure** — `/academies` lists all **152 canonical slots** in 11 track
   groups (ruled-sequence order first; Driver/Operator, Fire Officer I, HazMat Technician flagged
   outside the ruled sequence), each slot showing its real state. Data-driven end-to-end from
   candidate v3's registry (`correction-2026-12-19.3`, zip sha256 `c3ab3887…`) joined with the
   integration registry v2026-12-19.4 — no lesson content is hardcoded.
3. **Lesson launch in the lesson reader** — the site's only pre-existing "LessonReader" is the
   Kids Corner component, bound to the kids data model (age bands, kids progress, KidsLesson
   type); no academy lesson reader existed. The minimal **CanonicalLessonReader** was built: a
   bound body opens in it (player bodies in their frame, byte-exact; markdown bodies rendered),
   with the academy's **bound questions/checks rendering below from the registry data** —
   tap-to-answer, rationale + citation on answer, explicitly PRACTICE (unscored, not
   server-verified, nothing leaves the device). The reader states on its face that items bind at
   academy level (a per-lesson split does not exist in the binding).
4. **Fail-closed states render, by name** — EMT-M2-L01 opens to its ruled fail-closed page
   (SAMPLE identity, MISSING_BODY, the ruling cited, "no substitute content"); the 147 unbound
   slots open to an explicit NOT INTEGRATED state naming what unblocks them. No blank pages, no
   placeholder content, anywhere in the 152.
5. **Cedar Hall guided practice** — `/academies/guided-practice/cedar-hall`: the custody demo
   served byte-exact, its 4 hotspots listed with their observations, and the **recorded deltas
   against canonical Frame 08 printed on the page** (4 vs 6 hotspots with the A≈1/C≈2/D≈5
   mapping, B uncanonical, canonical 3/4/6 unmapped; 1200×850 vs 1200×800; OSHA basis vs the
   owed IFC/IBC pin; SME unverified). Integrated as guided practice per Eric's order — not as
   the Frame 08 plate, not silently "fixed."
6. **Navigation** — the Academies tab rides the header chrome on every route, homepage included.
7. **Fences intact** — the gate proxy is unchanged (the smoke check used the estate's own
   GATE_ENABLED=0 kill switch); Talk to Dispatch remains DARK (its chat box fails closed to the
   dark state; no key supplied); no purchase path wired live; no pricing figure touched.

## Instructional bodies integrated (named, with registry IDs)

Bound in candidate v3's registry and launched by this build — **4 of 152 slots**:

| Lesson | Registry ID (canonical) | Body | Form |
|---|---|---|---|
| Pump Operations (Driver/Operator) | `DO-M2-L01` | `bodies/DO-M2-L01__player.html` — sha256 `9ca9e5a0…` ✓ pin-verified | player, in reader |
| HazMat Awareness M2 L02 | `HM_AWARENESS-M2-L02` (alias `HMA-M2-L02`) | `bodies/HM_AWARENESS-M2-L02__player.html` — sha256 `61c50be5…` ✓ | player, in reader |
| Fire Dynamics comprehensive | `FF1-M2-L01` | `FF1-M2-L01_Fire_Dynamics_Comprehensive.md` — sha256 `9c3c9ac7…` ✓ | rendered, in reader |
| SCBA Air Management comprehensive | `FF1-M1-L04` | `FF1-M1-L04_SCBA_AirManagement_Comprehensive.md` — sha256 `cd347c48…` ✓ | rendered, in reader |

Reader practice banks bound (integration registry, academy level): `recovered-ff1.json`
(70 Q · 10 checks · 65 FC · 17 SC), `recovered-do.json` (same totals), `recovered-hm_awareness.json`
(same totals) — copied byte-exact from the integration tree's data layer; the reader samples the
first 5 questions + first 3 checks deterministically, each carrying its registryId
(`orig:FF1-Q01`, `orig:FF1-K01`, …).

Also integrated: **Cedar Hall** guided practice (custody zip sha256 `02f252e8…`; demo/SVG/render
byte-exact, hashes in the verification script). The 7 wired engine lessons outside the 152 index
(the Means of Egress FI-I pilot set, ff1-sample-pack, fi2-complex-egress) are listed on the hub
with their integration-tree status; they do not launch from this build yet.

**Panel Evidence Lab package — NOT FOUND.** Searched the workspace, the full Gemini Deliveries
listing, and Drive-wide name searches ('Panel', 'Evidence'): no such package exists in Slippy's
custody. Nothing was integrated in its place. If it crosses, it integrates as its own increment.

**Reuse, per the extension:** bound bodies and banks were reused byte-exact (never rebuilt);
the instructional engines already in the tree (QuizEngine, InspectionRunner, the Lab trainers)
stand as they were; the original Flow media in custody was **not** bound to any lesson in this
increment — see Defect §2 for the one linkage that was affirmatively held back.

## Screenshots and functional test results

**Screenshots: NOT TESTED.** Headless-browser rendering is blocked in this environment by the
standing instrument limit (the cloud browser cannot open local/file surfaces and headless
Chromium is refused by the Hatch WebGL domain policy) — the same limit recorded across the
estate's panel work. No source-manifest review is substituted for rendering evidence; Slappy2's
increment inspection owns the visual/accessibility pass.

**Functional tests — actual outputs:**

- **Build (final, with all increment work):** `npm run build` → **exit 0**; "Generating static
  pages using 3 workers (544/544)". (Foundation build before the increment: exit 0, 389/389,
  after the two isolation fixes in the inventory — fonts supplied, ByobPicker prop.)
- **Route-resolution check** (`node scripts/canonical-route-check.mjs`) → **exit 0, ALL CHECKS
  PASSED, 24 checks**: census 152 · unique · none anonymous · every slot resolves to
  `/academies/[lessonId]` · 4 bodies hash-verified against registry pins · EMT-M2-L01 fail-closed
  with no body bound · Airway body absent from the entire webapp · integration join 4 (incl.
  alias) · reader banks present for all 4 body-bound tracks · Cedar Hall assets byte-exact ·
  **no `alert(` anywhere in the navigation/lesson path** · **11 wired lessons: 4 reader launches,
  7 explicit states, 0 alert stubs** · **FI1-M3-L04 media slot unbound**. Census line:
  `slots=152 bound=4 fail-closed=1 not-integrated=147`.
- **Served smoke check** (production build served locally, gate kill switch on): `/` 200 ·
  `/academies` 200 (150,072 B) · `/academies/FF1-M2-L01` 200 — Fire Dynamics body + practice
  section present · `/academies/FF1-M1-L04` 200 — SCBA body + `orig:FF1-Q01`/`orig:FF1-K01`
  practice items present · `/academies/DO-M2-L01` 200 — player frame bound ·
  `/academies/HM_AWARENESS-M2-L02` 200 — player frame bound · `/academies/EMT-M2-L01` 200 —
  SAMPLE identity + "This lesson cannot open yet" fail-closed face · `/academies/FI1-M3-L04` 200
  — explicit NOT INTEGRATED state · `/academies/guided-practice/cedar-hall` 200 — demo +
  recorded deltas present · homepage HTML carries the Academies nav tab.
- **Candidate v3's own suite** (registry of record): not re-run in this lane — v3's merge report
  records 24/24 PASS at its build; this lane re-ran candidate **v2's** suite against its package:
  `node tests/run_tests.js` → **ALL TESTS PASS: 20** (incl. the four named ruling tests).
- **Cedar Hall demo harness** (`node test-demo.cjs`, from its custody directory — the harness is
  cwd-sensitive): **PASS, exit 0** ("four area controls, pointer and button selection, exclusive
  selected state, no feedback before submission, one supported and three unsupported results,
  reference reveal and reset").
- **Webapp's own harnesses (subset run):** `check-qotd-pool.mjs` → FAIL (pre-existing, identical
  in the pristine mirror — Defect §4) · `source-facts-harness.mjs` → 117 passed / 1 failed
  (identical in mirror — pre-existing) · `check-site-map.mjs` → 53 problems (identical count to
  the pristine mirror; the increment's 3 new routes are mapped, adding none) ·
  `eslint` on all new/changed files → exit 0.

## Remaining defects and next executable work

1. **Dead launch handler (Slappy2 Batch 12) — DISPOSITIONED.** Verified first-hand in candidate
   v2's `web/index.html` line 33: Launch calls `alert(...)` with the launch result instead of
   opening anything; the merge report confirms v3's web assets are byte-identical there, so it
   rides in v3. This build reuses **no** candidate web assets — only the registry data and the
   bound bodies — and launch is a real route navigation into the reader. The route-resolution
   check now carries the standing guard (no `alert(` in the path; 11/11 wired lessons resolve
   to reader content or an explicit state). The candidate packages themselves still carry the
   stub in their demo page; fixing the candidate is the nav lane's act, not this build's.
2. **FI1-M3-L04 media collision (Batch 12 / Batch 09) — HELD, bound neither.** Two Flow-media
   linkage rows candidate-map to the same lesson, `FI1-M3-L04` ("Commercial Kitchen Hood & Fire
   Alarm Basic Field Checks", ICC Fire Inspector I): **(a) the kitchen scene** and **(b) the
   alarm control room scene**. Both plausibly touch the lesson's two halves, which is exactly
   why neither was bound on a guess. The lesson's media slot stands in its explicit **unbound**
   state (the slot itself renders NOT INTEGRATED; no media field exists in its binding), and the
   route check asserts the unbound state. Resolution needs the linkage source reconciled —
   one row re-mapped or a ruled dual-binding — before any media binds.
3. **BYOB picks never reach checkout** (found this increment): `ByobPicker` computes bundle
   picks and a flat total; `BuyButton`/`lib/checkout.ts` have no picks channel. Next: design
   the picks channel (checkout custom data) behind the commerce fence — no live wiring while
   checkout is unconfigured and pricing is deferred.
4. **QOTD pool appendix misalignment** (pre-existing, verified identical in the mirror):
   ibc-fi2 appendix (entries 524–608) out of bank order; block accounting 609 vs 608; anchor
   day 20748 off by one ID. Bounded, data-only repair — next increment's first job.
5. **Mirror completeness gaps:** `app/fonts/*` absent from the mirror (this build's fonts are
   Fontsource builds of the same SIL OFL families/weights — Archivo 500 `ab74eca5…`, 700
   `abada6cd…`, 800 `c26cda24…`; Inter 400 `8909904a…`, 500 `f3779f1e…`, 600 `f9a06e79…`, 700
   `6f56409f…`; Saira Condensed 600 `d20f5b8d…`, 700 `eb1cf59a…`, 800 `5afa98ee…` — substitutes
   for the isolated build, **not** the source-of-record's files); `public/app/` baked PWA
   absent; the `/kids-corner` redirect target tree absent. All three close from the real repo,
   not from this lane's improvisation.
6. **Site-map staleness — 53 pre-existing problems** (unresolving map entries incl. field-mode
   doors, nims-training, /second-attempt, /corrections/report, /profile/miss-journal). A
   census-repair pass, queued after the QOTD repair.
7. **147 canonical slots await bodies.** The routes, reader, and fail-closed states are already
   in place; every body Gemini delivers in the registry envelope (Batch 16 routing: lesson.json
   + verbatim body + manifest) binds by data copy alone and lights up its route. EMT-M2-L01
   additionally awaits the original SAMPLE body (recovery request stands with Samsonite).
8. **NOT TESTED (owned elsewhere):** browser rendering/screenshots, responsive layouts,
   accessibility audit, physical devices — Slappy2's increment inspection. Progress continuity
   across web/native rides the same registry (v2026-12-19.4 is byte-identical in the native
   data layer of the integration tree); no native work was in this increment's scope.
