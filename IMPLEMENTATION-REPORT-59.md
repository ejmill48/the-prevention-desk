# Implementation Report 59 — Orphan group labels become fieldset/legend; non-control label headings become styled paragraphs (4 group + 2 heading sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `51f4733`
(Increment 58) verified first-hand before any edit; tree clean apart
from preserved untracked items (SLAPPY2-ACCEPTANCE/, inc11-logs/,
prior inc*-logs/). Local commit only — no push, no merge, no deploy,
no spend, no deletions, no permission changes.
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

Census (`inc59-logs/census.py`, `census-before.txt` from baseline
HEAD bytes; block comments stripped, every `<label>` in app +
components classified):

- **214 labels: 79 htmlFor, 129 wrapping a control, 6 orphan** — a
  `<label>` with no `htmlFor` that wraps no input/select/textarea
  labels nothing: clicking it focuses nothing, and assistive tech
  gets no association from it. The estate already groups question
  controls natively elsewhere (11 `<fieldset>`/`<legend>` pairs,
  e.g. ErgDrill, ErgWalk, IbcQuiz, PumpPanel), so the pattern of
  record exists; these six sites do not follow it.
- **Four orphans head checkbox groups**: signup "Which exam are you
  taking?" (6 cert checkboxes), signup "Waiting on a desk that's
  still building?" (3 interest checkboxes), signup "Sprint
  Challenge waitlist" (1 checkbox), profile "Certifications I'm
  working toward" (cert checkboxes). Tabbing into the checkboxes,
  a screen-reader user hears each option's own label but never the
  group question the sighted user reads above them.
- **Two orphans head no control at all**: signup "Join The Team"
  (a membership link block) and CollectionDetailClient "Question"
  (the picked-question display with a Change button) — label
  element misuse for a visual heading.

Rendered before-proof (fresh production build, GATE_ENABLED=0, exit
0, 558 pages, BOUNDARIES HOLD): the 130-face signed-out probe
(`inc59-logs/playwright-before.log`, playwright-core + headless
Chrome 159, 0 page errors) renders the signup age screen, so the
orphans sit one step in. A signup step-through probe
(`inc59-logs/signup-step-probe.mjs`, adult test values entered
locally, nothing submitted) rendered step 2: **4 orphan labels
(`label.control` null, no `for`), 0 fieldsets**, with group-head
geometry captured for every `.field` head. Profile and
CollectionDetailClient surfaces are signed-in/member — rendered
state for those two sites is NOT TESTED, proved at source/journey
grain only, labeled as such.

## 2. Cure — semantics only, visible copy unchanged

- The four checkbox-group `.field` divs become
  `<fieldset className="field">` and their orphan labels become
  `<legend>` in the same visible words, so the group question is
  announced on entering the group. Checkbox inputs, ids, names,
  handlers and option labels unchanged.
- "Join The Team" and "Question" become
  `<p className="field-label">` in the same visible words — a
  heading that labels no control is no longer a label element.
- CSS parity in `globals.css`: `.field legend` and `.field-label`
  join the `.field label` rule (same display/weight/size);
  `fieldset.field` resets the UA border/padding/inline-margin/
  min-inline-size; `p.field-label` zeroes the paragraph top margin.
  Legend spacing needed one measured correction: a legend's
  margin-bottom does not collapse with the following
  `.cert-checks` margin-top the way a label's did (gap grew 5px
  per group), so `.field legend` sets `margin-bottom: 0` and the
  three cite paragraphs that follow a legend in SignupForm carry
  `margin: "5px 0 8px"` (was `"0 0 8px"`) to restore the exact
  5px gap the label margin used to provide.

No label text, href, order, handler or visible copy changed:
strip-verify (`inc59-logs/strip-verify.txt`) shows every changed
line is a tag-name swap (div→fieldset, label→legend,
label→p.field-label), one of the three cite-margin restorations,
or the four CSS parity lines. Census after
(`inc59-logs/census-after.txt`): **orphan labels 0 (was 6),
htmlFor 79 and wrapping 129 unchanged, fieldset/legend 15/15
(was 11/11)**.

After (fresh production build, same probes): signup step-through —
**orphan labels 4 → 0, fieldsets 0 → 3** (6/3/1 checkboxes, legend
text verbatim, border 0/none, padding 0, margin-left 0); body text
SHA identical; **geometry exact** — every group head, cert-checks
block, submit button and scroll height at identical x/y/w/h as
before (legend element width shrinks to its text, 462 → text width,
with no background/border, so nothing visible moves). 130-face
probe: **0 faces changed in any field** — body text SHA and
metadata SHA identical on all 130 faces, as are HTTP status,
heading skips (13 filed), dup ids, dangling refs, empty names,
unlabeled controls, img alt, tokens, h1 count, mains, nav landmark
names, pressed buttons, button types, blank-link announcements,
expanded-controls state, media names, typeless-input state, input
purpose state, `.field` input state, breadcrumb separators and
valuetext state. Probe/gate orphan next-servers: none of this
lane's left running (fixed ports 3120–3123 were held by a sibling
lane's servers during the regression window — see §3).

## 3. Verification (logs in `inc59-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out plus
the signup step-through.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **558/0** (+5 J-group-legend, incl. census pins 0 orphan / 79 htmlFor / 129 wrapping / 15 fieldset+legend; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (port-shifted copy 3120→3220, only the port literal changed, copy kept in `inc59-logs/`; shipped fixed port 3120 was held by a sibling lane's next-server, not killed) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (port-shifted copy 3121–3123→3221–3223, same reason) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, problem set identical to Inc58 (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after, `inc59-logs/data-pin-*.txt`).
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP evidence only, labeled as such).
  Signed-in render NOT TESTED (profile cert group and
  CollectionDetailClient Question heading proved at source/journey
  grain only; the four signup sites rendered-proved through the
  age screen step-through, nothing submitted). Independent
  acceptance (Slappy2) still owed for Increments 11–59 (Inc11
  payloads PASS / Build-Journey HOLD as recorded).

Files changed (4 app/component/CSS files + journey harness + this
report). `inc59-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6 (website increments): replace the Inc58 line with:
"Inc59 landed locally (isolated tree, no push/merge/deploy):
6 orphan labels cured — 4 checkbox groups (signup exam/desk/
Sprint, profile certifications) are fieldset/legend in their
visible words (fieldset/legend 11→15), 2 non-control label
headings (Join The Team, picked Question) are styled paragraphs,
orphan labels 6→0, journey 558/0, lint 21 zero-new, build 558
pages, data pin unchanged. Browser/device/screen-reader/
signed-in NOT TESTED; Slappy2 acceptance owed Inc11–59."

Card 16 (verification state): append:
"Inc59: headless 130-face before/after — 0 faces changed in any
field, body+meta SHA identical all 130; signup step-through
rendered orphan labels 4→0 / fieldsets 0→3 with exact geometry;
profile + collection sites signed-in (source/journey grain only,
rendered NOT TESTED); leak + gate-posture probes passed on
port-shifted copies (sibling lane held fixed ports 3120–3123)."

## 5. Filed, not cured

- Hint text under grouped controls (the cite paragraphs inside the
  new fieldsets) is not wired as `aria-describedby` on the group:
  it remains readable in browse order inside the fieldset; adding
  description association is a further semantics call, filed.
- Other checkbox/radio clusters whose heading is a styled
  paragraph or heading element rather than an orphan label were
  not censused as defects in this increment; the orphan-label
  class is exact (6/6) and closed, wider group-heading structure
  is filed, not guessed.
- Kids Corner generic-div aria-labels (5), breadcrumb separators
  (61 bare), WordGames typeless letter input (1), WordGames/Kids
  grid required-children, Kids selected/correct state: unchanged.
- Breadcrumb list structure (`ol`/`li` per ARIA breadcrumb
  pattern): filed at Inc58, unchanged.
- Arrow glyphs in link/button text (`→`): no aria-hidden-arrow
  pattern of record; filed at Inc58, unchanged.
- Auth/identity controls with `id` but no `name` attribute,
  form error association (`aria-invalid`/`aria-describedby`),
  disclosure toggles whose button text already changes, Buy/Give
  note reveals: unchanged, filed at Inc58.
- Success legacy tab rows (6) and WellbeingW4Draft tab row:
  unchanged.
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
