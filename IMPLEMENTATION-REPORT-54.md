# Implementation Report 54 — Disclosure toggles name their panel (aria-expanded / aria-controls pairing, 4 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `3be5cb3`
(Increment 53) verified first-hand before any edit; tree clean apart
from preserved untracked items (SLAPPY2-ACCEPTANCE/, inc11-logs/,
incoming/increment-12-inc03r2-bank/ gate-rejected untouched, prior
inc*-logs/). Local commit only — no push, no merge, no deploy, no
spend, no deletions, no permission changes.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED (nothing re-priced),
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced (HM_AWARENESS-M2-L02, 5 items, not rewritten), FO1 70 governs /
165 candidate only, original-pool gate closed, Kids Corner entangled
filed not executed (move NOT made), journey-audit F2/F3 untouched
(Eric/policy), seating/bank-of-record untouched, heading-order 13 /
site-map 48 / lint-21 / brand 404 / contrast untouched (filed, not
guessed).

## 1. Audit — reproduced first

Source census of every `aria-expanded` disclosure site in app +
components (`inc54-logs/census.py`, `census-before.txt` from baseline
HEAD bytes): **8 sites estate-wide, 4 paired with `aria-controls`,
4 with none**:

- Paired already (pattern of record, conditional so the reference is
  never dangling while the panel is unmounted): DispatchChatBox,
  HamburgerMenu, HoverTutor, CanonicalScenarios.
- **Unpaired (the defect)**: QuizEngine question-map toggle,
  InspectionRunner hotspot toggles, InterviewHistory recording-card
  toggle, TrainingOfficerLookup "Run it" run-sheet toggle. A
  screen-reader learner heard "expanded/collapsed" with no programmatic
  link to the panel that appeared — the relationship the other four
  sites already expose.

Rendered before-proof (fresh production build, GATE_ENABLED=0, exit 0,
558 pages, BOUNDARIES HOLD; `inc54-logs/interaction-before.log`,
playwright-core + headless Chrome 159, signed-out, 0 page errors):
on `/practice/ff1` the Question map toggle opened its nav panel with
`aria-expanded="true"` and **`aria-controls` absent (null)**.
The other three toggles do not render signed-out (inspection walk and
recording shelf are member surfaces; the training-officer lookup shelf
rendered no run card signed-out) — rendered state for those three is
NOT TESTED, proved at source/journey grain only, labeled as such.
130-face headless probe before (`inc54-logs/playwright-before.log`):
130 faces, 0 page errors.

Hotspot-id safety checked before use: scenario-1 carries 13 hotspots,
13 unique, all slug-safe (`[a-z0-9-]+`), so `hotspot-<id>-panel`
cannot collide within a walk.

## 2. Cure — semantics only, visible copy unchanged

Each unpaired toggle gained the pattern-of-record conditional
`aria-controls` (present only while its panel is mounted, so it never
dangles) and its panel gained the matching `id`:

- QuizEngine: `aria-controls={mapOpen ? mapPanelId : undefined}`,
  panel `<nav className="runmap" id={mapPanelId} aria-label="Question map">`;
  `mapPanelId` is `useId`-minted (the PlacardRender/CanonicalLessonReader
  pattern), unique per engine mount.
- InspectionRunner: `aria-controls={open ? \`hotspot-${h.id}-panel\` : undefined}`,
  panel `<div id={\`hotspot-${h.id}-panel\`}>`.
- InterviewHistory RecordingCard: `aria-controls={open ? panelId : undefined}`,
  panel `<div id={panelId}>`, `panelId` `useId`-minted per card.
- TrainingOfficerLookup: `aria-controls={openId === item.id ? \`run-sheet-${item.id}\` : undefined}`;
  TrainingRunSheetView gained an optional `id` prop rendered on its
  root div — the other two callers (TrainingPlanRun, training-officer
  page seed) pass nothing and render byte-identical markup.

No label, href, order, style, class, handler or visible copy changed:
strip-verify (`inc54-logs/strip-verify.txt`) shows every changed
component line is an `aria-controls` attribute, a panel `id`, a
`useId` import/mint, or the optional-id prop — nothing outside that
vocabulary. Census after (`inc54-logs/census-after.txt`): **8/8
sites paired, 0 unpaired**.
One prior journey pin updated at equal strength: J-aria-roles.2 named
the question-map nav string verbatim; it now pins the same nav with
its `id={mapPanelId}` (label/class assertion unchanged).

After (fresh production build, same probes): interaction probe
(`inc54-logs/interaction-after.log`) — Question map opens with
`aria-expanded="true"`, `aria-controls="question-map-<useId>"`, panel
exists and is the `nav` labelled "Question map"; closed state carries
no `aria-controls` (never dangling), 0 page errors. 130-face probe
after: 130 faces, 0 page errors; field-by-field diff
(`inc54-logs/playwright-diff.txt`): **0 faces changed** — body text
SHA, metadata SHA, HTTP status, heading skips (13 filed), dup ids,
dangling refs, empty names, unlabeled controls, img alt, tokens, h1
count, mains, nav landmark names, pressed buttons, button types,
blank-link announcements and expanded-controls state identical on all
130 faces before/after (closed-state faces are byte-identical by the
conditional pattern; the open-state change is the interaction probe).
Probe ports 3199/3200 clear after; orphan next-servers from this
increment's port-remapped probes (3212–3215) killed, ports clear; the
other lane's 3120–3123 servers untouched.

## 3. Verification (logs in `inc54-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out, plus the
interaction probe above.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **533/0** (+5 J-expanded-controls, incl. census pin 8/8 paired; J-aria-roles.2 pin updated at equal strength; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (port/path-remapped copy 3212 — shipped port 3120 held by another lane's server, shipped script unmodified) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (port/path-remapped copy 3213–3215 — 3121–3123 likewise held, shipped script unmodified) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, problem set identical to Inc53 (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after, `inc54-logs/data-pin-*.txt`).
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP evidence only, labeled as such).
  Signed-in render NOT TESTED (signed-out census; inspection-hotspot,
  recording-card and run-sheet toggles proved at source/journey grain
  only). Independent acceptance (Slappy2) still owed for Increments
  11–54 (Inc11 payloads PASS / Build-Journey HOLD as recorded).

Files changed (5 component files + journey harness + this report).
`inc54-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6 (website increments): replace the Inc53 line with:
"Inc54 landed locally (isolated tree, no push/merge/deploy): disclosure
toggles name their panel — 4 unpaired aria-expanded sites cured
(QuizEngine question map, InspectionRunner hotspots, InterviewHistory
recording card, TrainingOfficerLookup run sheet), census 8/8 paired,
journey 533/0, lint 21 zero-new, build 558 pages, data pin unchanged.
Browser/device/screen-reader/signed-in NOT TESTED; Slappy2 acceptance
owed Inc11–54."

Card 16 (verification state): append:
"Inc54: headless 130-face before/after 0 faces changed closed-state,
interaction probe proves open question-map aria-controls → nav panel;
member-surface toggles source/journey grain only, rendered NOT TESTED."

## 5. Filed, not cured

- Disclosure toggles whose button text already changes
  (Fact sheet/Hide, Reveal/Hide answers, Zoom in/out) and Buy/Give
  note reveals (`role="alert"`/`role="note"`): `aria-expanded`
  would be a design call, not guessed.
- Success legacy tab rows (6, redirect-source tree, faces 404,
  canonical absent in isolated copy) and WellbeingW4Draft tab row
  (staged draft, no tab is its page): unchanged.
- `aria-disabled` on a generic span (DataExport status chip):
  single site, text conveys the state, filed.
- Other scrollable wrappers outside the Inc52 data-table class:
  lesson body, assembly-observation, InspectionGame scene,
  SignInFilmPopup, WordGames grids, CSS-class scrollers — unchanged.
- `right`/`wrong` closer buttons, LabSequencer `placed` chips,
  SizeUp visited-side chip: unchanged, design calls.
- WordGames grids and Kids grid/list required-children, Kids
  selected/correct state, Kids generic-div aria-labels (5):
  unchanged, Kids surfaces untouched by this lane's fence.
- Dynamic-route titles (4), heading-order skips (13 faces),
  honeypot `input[name=website]`, signed-in first-render branches:
  unchanged, filed.
- Residual 48 site-map problems, duplicate-path door pairs
  (`/profile`, `/library`), 50 retained section labels (Inc39),
  lint remainder 21, button-boundary contrast / red-token conflict
  (#B3271E vs #C1272D) and brand-image 404s: unchanged,
  Eric/design/product scope. Kids Corner move/root, F2/F3, seating /
  bank-of-record, pricing, R-02, plate E1–E9: policy/Eric-gated,
  not executed.

## 6. Holds

SME 0/152 tree (416 objectives / 12 lessons / 0 tree) ·
DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false · Talk to
Dispatch dark · ERG quarantine fenced · FO1 recovered set untouched ·
original-pool gate closed · pricing DEFERRED, nothing re-priced ·
Kids Corner entangled filed not executed, move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
