# Implementation Report 94 — dead-fragment link cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `ef18c5d`
(Increment 93, journey 727/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-94.md` in Drive/Catalog
(exact-name search, 0 results), no Inc94 commit in tree — no collision.
Authorization: Eric Row 21 scope (isolated tree, local-only), next
filed class. The Inc93 §5 filed remainder is design/Eric/Kids/ERG-
gated (arrow glyphs design call, success legacy tab rows +
WellbeingW4Draft row correctly unchanged per Inc53, red-token,
brand 404s, site-map 48, lint 21), so the next class was censused
fresh from source, as Inc92 did. Local commit only — no push, no
merge, no deploy, no spend, no deletions, no permission changes.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152
tree grain (416 objectives / 12 lessons / 0 tree bodies — three
grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG
quarantine fenced, FO1 70 governs / 165 candidate only, Kids Corner
entangled filed not executed, F2/F3 untouched, seating/bank-of-
record untouched.

## 1. Audit — censused first

Static census (`inc94-logs/census.py`, `census-before.txt`): 431
`.tsx` files under `app/`+`components/`, 197 static ids, 109
id references (`aria-describedby`/`aria-labelledby`/`aria-controls`/
`htmlFor`/in-page `href="#…"`). Every ARIA/label reference resolves;
same-file duplicate static ids (cert `lab`, library
`collections`/`glossary`, reset `password`/`confirm`, casebook
`cb-text`) are mutually exclusive render branches — no co-rendered
duplicate. One in-page anchor dangled: MissionSlot `href="#qotd"`
with no `id="qotd"` anywhere (component currently unrendered).
Cross-page fragment census found 19 fragment links; 12 dangle only
because their target pages are absent from the isolated copy
(`/store/*` ×11, `/lab/game-deposits` ×1 — mirror-gap class, filed
unchanged, canonical may serve them) and 1 is the retired
`/profile#ask-the-desk` embed (J-8 remaining limb, policy-gated,
filed). **7 dead fragments sit on pages that exist here** with an
identifiable intended section — the cured class:

- `/#tracks` ×3 (cadet, profession, profession/success) — homepage
  tracks grid is `<section id="certifications">`; no `tracks` id.
- `/profile#my-library` ×2 (Practicals) — My Career library room is
  `<section id="room-library">`; the old `my-library` section was
  retired Nov 2, 2026.
- `/products#crew` ×1 (officers) — `/products` is the two-doors
  page (Eric, Nov 2, 2026), no crew section exists there; the crew
  anchor home is the absent `/store/department#crew`.
- `#qotd` ×1 (MissionSlot) — Daily Size-Up band carried no id.

A learner following any of these landed at the top of the target
page instead of the named section; a screen-reader learner got no
section announcement at the promised destination.

## 2. Cure — retarget to the section that exists

- `/#tracks` → `/#certifications` (3 sites, copy unchanged).
- `/profile#my-library` → `/profile#room-library` (2 sites).
- `/products#crew` → `/products` (dead fragment dropped; landing
  behavior unchanged, link now honest).
- Homepage Daily Size-Up band gains `id="qotd"` (MissionSlot anchor
  resolves; band deep-linkable).
- Journey pins J-fragment-anchors (+5, none weakened).

Census after (`inc94-logs/census-after.txt`): **dead fragments on
existing pages 7 → 0**; remaining dangling are exactly the filed
absent-page (12) and J-8 (1) classes. No copy, handler, or content
bytes changed.

## 3. Verification (logs in `inc94-logs/`)

| Check | Result |
|---|---|
| Journey battery | **732/0** (+5 J-fragment-anchors; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc93 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 1024 MB) |
| ESLint changed files | exit 0, 0 problems |
| ESLint whole-estate | **completed**: 112 problems (17E/95W), log identical to Inc93 |
| Production build | **exit 0**, BOUNDARIES HOLD, 558/558 pages (single-worker temporary config after two OOM kills at 3 workers under parallel memory pressure; `next.config.ts` restored byte-exact, SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** (alt port 3601) |
| Delivery leak probe | **NO LEAKS FOUND** (alt port 3602) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** (alt ports 3603–3605) |
| Prerender-warning probe | **17/0** (alt ports 3606–3607) |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-level served evidence only). Slappy2 acceptance
  still owed Inc11–94.

Files changed (6 source files + journey harness + this report).
`inc94-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc94 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): dead-fragment links cured — /#tracks→/#certifications
×3, /profile#my-library→#room-library ×2, /products#crew dead
fragment dropped, Daily Size-Up band gains id=qotd; dead fragments
on existing pages 7→0 (absent-store/lab pages + J-8 ask-the-desk
filed), journey 732/0, data unchanged; build exit 0 (558 pages,
single-worker after OOM, config restored byte-exact), whole-ESLint
112 identical, served 19/0, leak NO LEAKS, gate ALL POSTURES,
prerender 17/0. Browser/device/screen-reader NOT TESTED; Slappy2
acceptance owed Inc11–94."

## 5. Filed, not cured

Absent-page fragment links (`/store/all-access#plus` ×3,
`/store/all-access#all-access`, `/store/bundles#career-track`,
`/store/department#crew` ×4, `#career-tools`, `#sprint-waitlist`,
`/lab/game-deposits#same-scenario-crew-run` — target pages absent
in isolated copy, mirror-gap class), `/profile#ask-the-desk`
(retired embed, J-8 remaining limb), Kids decorative SVGs (8, Kids
fence), ERG-drill breadcrumb pair (ERG fence), WellbeingW4Draft row
+ success legacy tab rows (correctly unchanged, Inc53), Kids Corner
generic-div aria-labels (5) + breadcrumb separators (61 bare) +
grid required-children + Kids selected/correct state, arrow glyphs
(648, design call), ErgWalk right/wrong closer (ERG fence),
kids-consent email inputMode (1 site, Kids fence), site-map 48,
lint remainder 21 (app+components; 112 at `eslint .` grain),
red-token conflict (#B3271E vs #C1272D), brand-image 404s,
contrast: unchanged, Eric/design/product scope. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02, plate
E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
