# Implementation Report 58 — Breadcrumb separators hidden from assistive tech; slider and progressbars state their value in words (102 separator + 3 aria-valuetext sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `c685767`
(Increment 57) verified first-hand before any edit; tree clean apart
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

Census (`inc58-logs/census.py`, `census-before.txt` from baseline
HEAD bytes):

- **Breadcrumb separators: 11 of 113 cure-scope hidden.** The
  academies faces already wrap the breadcrumb separator glyph in
  `<span aria-hidden="true">›</span>` (11 sites), so assistive tech
  reads the trail as named links plus the `aria-current="page"`
  span, without announcing the decorative glyph between every
  crumb. The other 102 breadcrumb separators outside Kids
  (54 files) were bare text `›`, announced (or stumbled over) by
  screen readers between crumbs — the estate's own pattern,
  incompletely applied. One further aria-hidden `›` exists as an
  InspectionGame toggle glyph (not a breadcrumb), making 12
  hidden glyphs estate-wide before the cure. Kids Corner carries
  61 bare breadcrumb separators — filed untouched under the Kids
  fence, counted so the cure scope is exact.
- **Value in words: 0 of 3.** `aria-valuetext` occurred nowhere in
  the estate. The one native range slider (CrewCalculator seats,
  1–15) announced a bare number while its visible label reads
  "8 seats". Both `role="progressbar"` bars announced only a
  number/percentage while their visible counts read
  "N of M found" (InspectionGame violations) and "N of M tasks
  done" (StudyPlanChecklist). The words already exist on screen;
  the accessible value did not state them.

Rendered before-proof (fresh production build, GATE_ENABLED=0, exit 0,
558 pages, BOUNDARIES HOLD; `inc58-logs/playwright-before.log`,
playwright-core + headless Chrome 159, signed-out, 0 page errors):
130-face probe with a breadcrumb-separator field (bare vs
aria-hidden `›` text nodes inside `nav[aria-label="Breadcrumb"]`,
plus aria-current values) and a range/progressbar value field
added. 37 breadcrumb navs rendered signed-out: **59 bare
separators, 9 hidden**, every nav carrying `aria-current="page"`.
None of the three valuetext surfaces render signed-out on the
probed faces (crew calculator, inspection game, study plan are
gated/interactive) — rendered state for valuetext is NOT TESTED,
proved at source/journey grain only, labeled as such.

## 2. Cure — semantics only, visible copy unchanged

- All 102 bare breadcrumb separators outside Kids wrapped in
  `<span aria-hidden="true">›</span>` — the academies pattern
  byte-for-byte, surrounding spaces and `{" "}` untouched, glyph
  still visible, links and `aria-current` spans unchanged.
- CrewCalculator slider states
  `aria-valuetext={`${seats} seat${seats > 1 ? "s" : ""}`}` —
  its visible label's exact words.
- InspectionGame progressbar states
  `aria-valuetext={`${found.length} of ${findings.length} violations found`}`
  — its `aria-label` ("Violations found") plus visible count.
- StudyPlanChecklist progressbar states
  `aria-valuetext={`${done} of ${total} tasks done`}` — its
  visible status line verbatim. `aria-valuenow/min/max`
  unchanged on all three.

No label, href, order, handler or visible copy changed:
strip-verify (`inc58-logs/strip-verify.txt`) shows all 101 removed
lines (102 sites; one line carries two separators) reduce to
their baseline by removing only the cure insertions, plus 3
pure-insertion valuetext lines. Census after
(`inc58-logs/census-after.txt`): **bare non-Kids separators 0,
aria-hidden separator glyphs 114 (102 cured + 11 academies
pattern + 1 inspection toggle), Kids bare 61 untouched,
aria-valuetext 3/3 (estate total 3, was 0)**.

After (fresh production build, same probe): 130 faces, 0 page
errors; field-by-field diff (`inc58-logs/playwright-diff.txt`):
**rendered breadcrumb separators bare 59 → 0, hidden 9 → 68**
(37 navs, aria-current="page" on all, before and after);
**0 faces changed outside the separator field** — body text SHA
and metadata SHA identical on all 130 faces, as are HTTP status,
heading skips (13 filed), dup ids, dangling refs, empty names,
unlabeled controls, img alt, tokens, h1 count, mains, nav
landmark names, pressed buttons, button types, blank-link
announcements, expanded-controls state, media names, typeless-
input state, input purpose state and `.field` input state.
Probe/gate orphan next-servers: none left running.

## 3. Verification (logs in `inc58-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **553/0** (+5 J-crumb-valuetext, incl. census pins 0 bare / 114 hidden / 61 Kids / 3 valuetext; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (shipped script, after build) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (shipped script, after build) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, problem set identical to Inc57 (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after, `inc58-logs/data-pin-*.txt`).
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP evidence only, labeled as such).
  Signed-in render NOT TESTED (signed-out census; valuetext
  surfaces proved at source/journey grain only, breadcrumb cure
  rendered-proved signed-out). Independent acceptance (Slappy2)
  still owed for Increments 11–58 (Inc11 payloads PASS /
  Build-Journey HOLD as recorded).

Files changed (57 app/component files + journey harness + this
report). `inc58-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6 (website increments): replace the Inc57 line with:
"Inc58 landed locally (isolated tree, no push/merge/deploy):
102 breadcrumb separators outside Kids wrapped aria-hidden
(academies pattern completed; Kids 61 filed untouched), crew
slider + both progressbars state aria-valuetext in their visible
words (estate 0→3), journey 553/0, lint 21 zero-new, build 558
pages, data pin unchanged. Browser/device/screen-reader/
signed-in NOT TESTED; Slappy2 acceptance owed Inc11–58."

Card 16 (verification state): append:
"Inc58: headless 130-face before/after — rendered breadcrumb
separators bare 59→0 / hidden 9→68, body+meta SHA identical all
130 faces, 0 faces changed outside the separator field;
valuetext surfaces do not render signed-out (source/journey
grain only, rendered NOT TESTED)."

## 5. Filed, not cured

- Kids Corner breadcrumb separators (61 bare): Kids surfaces
  untouched by this lane's fence; same one-line wrap when Kids
  opens. Kids generic-div aria-labels (5), WordGames typeless
  letter input (1), WordGames/Kids grid required-children, Kids
  selected/correct state: unchanged.
- Breadcrumb list structure (`ol`/`li` per ARIA breadcrumb
  pattern): the estate pattern is nav + p + links + aria-current
  on all 86 breadcrumb navs; restructuring to a list is a
  structure call beyond completing the separator pattern, filed.
- Arrow glyphs in link/button text (`→`, 648 occurrences): no
  aria-hidden-arrow pattern of record exists in the estate, and
  some arrows carry direction meaning in prose; not guessed.
- Auth/identity controls with `id` but no `name` attribute
  (login/signup/forgot/reset and member forms): password-manager
  heuristics already key on type+autocomplete (Inc56/57); adding
  names is a form-semantics call with submission implications
  per form, filed not guessed.
- Form error association (`aria-invalid`/`aria-describedby`):
  estate errors are form-level alerts, not field-level; wiring
  them to specific fields would misattribute, filed.
- Disclosure toggles whose button text already changes and Buy/Give
  note reveals: `aria-expanded` would be a design call, not guessed.
- Success legacy tab rows (6) and WellbeingW4Draft tab row:
  unchanged (its 2 breadcrumb separators cured with the pattern;
  the draft stays not-live/not-linked).
- `aria-disabled` on a generic span (DataExport status chip),
  unnamed complementary landmark (InspectionGame aside), search
  inputs outside a search landmark/form, other scrollable wrappers
  outside the Inc52 data-table class, `right`/`wrong` closer
  buttons, LabSequencer `placed` chips, SizeUp visited-side chip:
  unchanged, design/structure calls.
- Resume cert Expiry / experience End free-text fields, legacy
  non-YYYY-MM month values, "Years known", credential/license
  inputMode, combined "City, State", signature/prior-names/
  reviewer-name purpose tokens, "Phone or email" mixed fields:
  unchanged from Inc56/57 filings.
- Dynamic-route titles (4), heading-order skips (13 faces),
  honeypot `input[name=website]`, duplicate static ids in mutually
  exclusive branches, signed-in first-render branches: unchanged,
  filed.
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
