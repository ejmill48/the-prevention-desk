# Implementation Report 57 — Month fields state their type; search pattern completed; numeric fields state their keyboard; field styling parity for tel/search/month (12 month + 2 search + 9 inputMode sites + CSS)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `a76261e`
(Increment 56) verified first-hand before any edit; tree clean apart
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

Census (`inc57-logs/census.py`, `census-before.txt` from baseline
HEAD bytes):

- **Month type: 0 of 12 cure-scope.** The four helper-rendered member
  forms carry 14 YYYY-MM-labelled fields. 12 state the format with no
  free-text alternative in label or placeholder (background packet
  residence From/To, job Start/End, cert Expiry; run room cert Expiry,
  job Start/End; practice application cert Expiry, job Start/End;
  resume experience Start) yet rendered `type="text"` by helper
  default, while Date of birth / Date signed already state
  `type="date"` and the native month control's value format is exactly
  the labelled YYYY-MM. The other 2 are free-text by design and stay
  text: resume cert Expiry (placeholder "2028-03 — or 'does not
  expire'") and resume experience End ("YYYY-MM, or 'present'").
  Current-job/residence "present" state already has its own checkbox
  in the three strict forms.
- **Search pattern: 1 of 3 complete.** LearnerSearch states
  `type="search"` + `autoComplete="off"`; LibraryClient's "Search your
  library" states the type but no autocomplete-off; CollectionDetail
  "Find the question" (placeholder "Search by topic…") rendered
  `type="text"` with neither. (Inc56 filed the autocomplete half as a
  consistency call; with the type half also incomplete the pattern of
  record is now completed whole, no new copy.)
- **Numeric keyboard: 0 of 9.** Five year fields (background Start/
  End year with 2022/2024 placeholders, practice + run-room Graduation
  year, resume education Year) rendered plain text with no
  `inputMode`, while signup birthYear already states
  `inputMode="numeric"`. The four remaining `type="number"` fields
  (3 calculator Floor area, TheCall self-set clock minutes) stated no
  keyboard mode either. The 4 field helpers could not forward
  `inputMode` at all.
- **Field styling parity: tel/search/month missing from both
  `.field` selector groups (0 occurrences each; text/email/password/
  date/number have 2 each).** Inc56's new `type="tel"` phone fields
  and LibraryClient's pre-existing `type="search"` therefore render
  without the field width/padding/border/background every sibling
  field carries — a parity defect in the estate's own CSS, cured by
  adding the three types to both existing selector groups with the
  identical declarations. No declaration changed.

Rendered before-proof (fresh production build, GATE_ENABLED=0, exit 0,
558 pages, BOUNDARIES HOLD; `inc57-logs/playwright-before.log`,
playwright-core + headless Chrome 159, signed-out, 0 page errors):
130-face probe with a `.field input` type/inputMode/autocomplete/
computed-padding/border/width field added. None of the cured surfaces
render signed-out (member forms, library, calculators and collection
surfaces are gated/empty signed-out; only auth faces render `.field`
inputs) — rendered state for the cure is NOT TESTED, proved at
source/journey grain only, labeled as such. The before probe pins the
signed-out estate the after probe must match exactly.

## 2. Cure — semantics only, visible copy unchanged

- 12 strict YYYY-MM call sites state `{ type: "month" }`; resume
  Expiry/End free-text fields unchanged.
- CollectionDetail pickQ states `type="search"` +
  `autoComplete="off"`; LibraryClient libSearch gains
  `autoComplete="off"`. All 3 search fields now match the
  LearnerSearch pattern.
- The 4 field helpers gained an `inputMode` option forwarded to the
  rendered input; `inputMode={undefined}` renders no attribute, so
  every non-numeric helper field is byte-identical in the DOM.
  5 year call sites state `inputMode: "numeric"` (type stays text —
  a year is not a number-spinner field; existing placeholder opts
  preserved and merged).
- 3 calculator Floor-area fields state `inputMode="decimal"`,
  TheCall clock states `inputMode="numeric"` (signup birthYear
  pattern).
- `globals.css`: `.field input[type="tel"]`, `[type="search"]` and
  `[type="month"]` added to both existing `.field` selector groups —
  same declarations, no new style values.

No label, href, order, handler or visible copy changed: strip-verify
(`inc57-logs/strip-verify.txt`) shows all 28 removed lines reduce to
their baseline by removing only the cure insertions (plus 10
pure-insertion lines). Census after (`inc57-logs/census-after.txt`):
**month 12/12 cure-scope, search 3/3 type+off, year inputMode 5/5,
number inputMode 4/4, CSS tel/search/month 2 selector occurrences
each, helpers forward inputMode 4/4**.

After (fresh production build, same probe): 130 faces, 0 page
errors; field-by-field diff (`inc57-logs/playwright-diff.txt`):
**0 faces changed, 0 fields** — body text SHA, metadata SHA, HTTP
status, heading skips (13 filed), dup ids, dangling refs, empty
names, unlabeled controls, img alt, tokens, h1 count, mains, nav
landmark names, pressed buttons, button types, blank-link
announcements, expanded-controls state, media names, typeless-input
state, input purpose state and `.field` input state identical on all
130 faces before/after, as expected for surfaces that do not render
signed-out. Probe/leak/gate orphan next-servers (3120–3123) killed,
ports clear.

## 3. Verification (logs in `inc57-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **548/0** (+5 J-month-search-numeric, incl. census pins 12 month / 3 search / 5 year / CSS parity; none weakened; F2/F3 pin untouched) |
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
| check-site-map | 48 problems, problem set identical to Inc56 (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after, `inc57-logs/data-pin-*.txt`).
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP evidence only, labeled as such).
  Signed-in render NOT TESTED (signed-out census; all cured
  surfaces proved at source/journey grain only). Native month-picker
  and mobile-keyboard behavior NOT TESTED (no device exercised);
  a legacy stored value outside YYYY-MM in a cured month field would
  render blank in the native control while remaining in state —
  filed below, not silently migrated. Independent acceptance
  (Slappy2) still owed for Increments 11–57 (Inc11 payloads PASS /
  Build-Journey HOLD as recorded).

Files changed (9 app/component/CSS files + journey harness + this
report). `inc57-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6 (website increments): replace the Inc56 line with:
"Inc57 landed locally (isolated tree, no push/merge/deploy):
12 strict YYYY-MM fields state type=month (resume free-text
expiry/end stay text), search pattern completed 3/3
(type=search + autoComplete=off), 5 year fields + 4 number fields
state numeric/decimal inputMode, .field CSS parity for
tel/search/month (Inc56 tel + library search were unstyled by the
field rules), journey 548/0, lint 21 zero-new, build 558 pages,
data pin unchanged. Browser/device/screen-reader/signed-in/
month-picker NOT TESTED; Slappy2 acceptance owed Inc11–57."

Card 16 (verification state): append:
"Inc57: headless 130-face before/after 0 faces / 0 fields changed
(cured surfaces do not render signed-out); month/search/inputMode/
CSS-parity cure source/journey grain only, rendered NOT TESTED."

## 5. Filed, not cured

- Resume cert Expiry ("does not expire") and experience End
  ("present"): free-text by placeholder/label design — stay text;
  converting them would delete a stated option.
- Legacy non-YYYY-MM stored values in cured month fields: native
  control renders them blank (value remains in state, not deleted);
  any migration/normalization is a data call, not guessed.
- "Years known" (background references): could honestly be "10+" —
  numeric keyboard would fight the plus; filed.
- Credential number / license fields: alphanumeric by nature, no
  inputMode guessed. Citation/section fields already decimal where
  numeric (InspectionGame).
- Resume "City, State" combined field, signature/prior-names/
  reviewer-name/teen-display-name/persona-name purpose tokens,
  "Phone or email" mixed fields: unchanged from Inc56 filing.
- WordGames typeless letter input (1), WordGames grids and Kids
  grid/list required-children, Kids selected/correct state, Kids
  generic-div aria-labels (5): unchanged, Kids/WordGames surfaces
  untouched by this lane's fence.
- Disclosure toggles whose button text already changes and Buy/Give
  note reveals: `aria-expanded` would be a design call, not guessed.
- Success legacy tab rows (6) and WellbeingW4Draft tab row:
  unchanged.
- `aria-disabled` on a generic span (DataExport status chip),
  unnamed complementary landmark (InspectionGame aside), search
  inputs outside a search landmark/form, other scrollable wrappers
  outside the Inc52 data-table class, `right`/`wrong` closer
  buttons, LabSequencer `placed` chips, SizeUp visited-side chip:
  unchanged, design/structure calls.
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
