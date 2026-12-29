# Implementation Report 55 — Media players name themselves; typeless inputs state their type (2 media + 20 input sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `ff171c3`
(Increment 54) verified first-hand before any edit; tree clean apart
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

Broad semantics census first (`inc55-logs/census-broad.txt`), then the
two provable classes pinned (`inc55-logs/census.py`,
`census-before.txt` from baseline HEAD bytes):

- **Media elements: 5 estate-wide (2 audio, 3 video), 3 named,
  2 unnamed.** Named already (pattern of record): HeroFilm and
  SignInFilmPopup videos (`aria-label="The Prevention Desk — front
  page film"`), InterviewHistory audio (`aria-label={title}`).
  **Unnamed (the defect)**: FlowMediaPlayer scene video and
  OralBoardRecorder playback audio — native-controls players a
  screen-reader learner reached as an unnamed video/audio, while the
  other three players already announce what they are.
- **Input elements: 145 estate-wide, 21 typeless** (no `type`
  attribute, implicit text by HTML missing-value default — the input
  analogue of the Inc50 typeless-button sweep). 20 in cure scope
  (interview-client 3, BureauSessionCapture 2, CompPersonas 2,
  ReadingSmoke 1, ReviewerSection 10, RosterAssignForm 1,
  TgClearPath 1); 1 in WordGames, filed untouched under the standing
  WordGames fence. None of the 20 carries spread props that could set
  or override `type`; every value/onChange pair is string-typed, so
  explicit `type="text"` states the already-rendered type. Helper
  inputs with dynamic `type={opts?.type ?? "text"}` count as typed
  and were not touched.
- Checked and clean, not cured: identity autocomplete (every
  email/password field already carries `autoComplete`), honeypot
  inputs (already `aria-hidden` wrapper + `tabIndex={-1}`), the 2
  unnamed-source SVGs on the home face (already inside
  `aria-hidden="true"` spans), fieldset/legend pairing (11/11),
  progressbar naming/values (2/2), role=region table wrappers (5/5
  named), aria-haspopup (1, paired with expanded/controls).

Rendered before-proof (fresh production build, GATE_ENABLED=0, exit 0,
558 pages, BOUNDARIES HOLD; `inc55-logs/playwright-before.log`,
playwright-core + headless Chrome 159, signed-out, 0 page errors):
130-face probe with media-name and typeless-input fields added —
`/academies/guided-practice/flow-media` rendered
`video:(unnamed)`, the only media element on the 130 signed-out
faces. The recorder audio and all 20 typeless inputs are member/
interaction surfaces that do not render signed-out — rendered state
for those is NOT TESTED, proved at source/journey grain only,
labeled as such. (First before-probe run was killed by a service
restart at ~105 faces; rerun complete 130/130, 0 page errors.)

## 2. Cure — semantics only, visible copy unchanged

- FlowMediaPlayer video gained `aria-label={scene.title}` — the same
  scene title its pressed scene-picker buttons already show.
- OralBoardRecorder playback audio gained
  `aria-label="Hear yourself first"` — its own visible heading,
  verbatim.
- The 20 cure-scope inputs gained explicit `type="text"` as the first
  attribute; nothing else on any line changed.

No label, href, order, style, class, handler or visible copy changed:
strip-verify (`inc55-logs/strip-verify.txt`) shows every changed
component line differs only by a `type="text"` insertion, the audio
`aria-label`, or the one added video `aria-label` line. Census after
(`inc55-logs/census-after.txt`): **media 5/5 named, 0 unnamed;
typeless inputs 1 estate-wide (the filed WordGames site), 0 in cure
scope**.

After (fresh production build, same probe): 130 faces, 0 page
errors; field-by-field diff (`inc55-logs/playwright-diff.txt`):
**exactly 1 face changed, exactly 1 field** — flow-media
`mediaNames` `video:(unnamed)` → `video:Assembly / Banquet Hall`
(the default scene's title). Body text SHA, metadata SHA, HTTP
status, heading skips (13 filed), dup ids, dangling refs, empty
names, unlabeled controls, img alt, tokens, h1 count, mains, nav
landmark names, pressed buttons, button types, blank-link
announcements, expanded-controls state and typeless-input state
identical on all 130 faces before/after. Probe port 3199 clear
after; orphan next-servers from this increment's shipped-port probes
(3120–3123, started during the probe run) killed, ports clear.

## 3. Verification (logs in `inc55-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **538/0** (+5 J-media-input-types, incl. census pins media 5/5 named and typeless 0 cure-scope / 1 filed WordGames; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (shipped script, shipped port 3120 free this run) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (shipped script, ports 3121–3123 free this run) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, problem set identical to Inc54 (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after, `inc55-logs/data-pin-*.txt`).
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP evidence only, labeled as such).
  Signed-in render NOT TESTED (signed-out census; recorder audio and
  the 20 typeless inputs proved at source/journey grain only).
  Independent acceptance (Slappy2) still owed for Increments 11–55
  (Inc11 payloads PASS / Build-Journey HOLD as recorded).

Files changed (9 component/app files + journey harness + this
report). `inc55-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6 (website increments): replace the Inc54 line with:
"Inc55 landed locally (isolated tree, no push/merge/deploy): media
players name themselves (FlowMediaPlayer video takes its scene
title, OralBoardRecorder playback takes its visible heading; census
5/5 named) and 20 typeless inputs state type=text explicitly (1
WordGames input filed untouched), journey 538/0, lint 21 zero-new,
build 558 pages, data pin unchanged. Browser/device/screen-reader/
signed-in NOT TESTED; Slappy2 acceptance owed Inc11–55."

Card 16 (verification state): append:
"Inc55: headless 130-face before/after exactly 1 face / 1 field
changed (flow-media video unnamed → scene title); recorder audio and
typeless inputs source/journey grain only, rendered NOT TESTED."

## 5. Filed, not cured

- WordGames typeless letter input (1), WordGames grids and Kids
  grid/list required-children, Kids selected/correct state, Kids
  generic-div aria-labels (5): unchanged, Kids/WordGames surfaces
  untouched by this lane's fence.
- Disclosure toggles whose button text already changes
  (Fact sheet/Hide, Reveal/Hide answers, Zoom in/out) and Buy/Give
  note reveals (`role="alert"`/`role="note"`): `aria-expanded`
  would be a design call, not guessed.
- Success legacy tab rows (6, redirect-source tree, faces 404,
  canonical absent in isolated copy) and WellbeingW4Draft tab row
  (staged draft, no tab is its page): unchanged.
- `aria-disabled` on a generic span (DataExport status chip):
  single site, text conveys the state, filed.
- Unnamed complementary landmark (InspectionGame aside, 1 of 3
  asides; the other two are named): single aside per face needs no
  name, naming copy would be invented — filed.
- Search inputs (LibraryClient, LearnerSearch) outside a
  search landmark/form: landmark addition is a structure call,
  filed.
- Other scrollable wrappers outside the Inc52 data-table class:
  lesson body, assembly-observation, InspectionGame scene,
  SignInFilmPopup, WordGames grids, CSS-class scrollers — unchanged.
- `right`/`wrong` closer buttons, LabSequencer `placed` chips,
  SizeUp visited-side chip: unchanged, design calls.
- Dynamic-route titles (4), heading-order skips (13 faces),
  honeypot `input[name=website]` (already aria-hidden-fenced),
  signed-in first-render branches: unchanged, filed.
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
