# Implementation Report 56 — Identity fields state their purpose; phone fields state their type; placeholder-only controls named (21 purpose + 5 tel + 3 name sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `1e2d996`
(Increment 55) verified first-hand before any edit; tree clean apart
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

Broad semantics census first (`inc56-logs/census-broad.txt`,
`census2.txt`, `census-inputs.txt`, `census-controls.txt`), then the
provable classes pinned (`inc56-logs/census.py`,
`census-before.txt` from baseline HEAD bytes):

- **Identity input purpose (WCAG 1.3.5): 0 of 21.** The four
  helper-rendered member forms — background packet, Get Hired run
  room, practice application, resume builder — render the learner's
  own Full legal name / Email / Phone / City / State / Date of birth
  (resume: Full name / Phone / Email) with no `autoComplete` purpose
  token, while the pattern of record elsewhere carries it (signup
  name/email, login email/current-password, profile display name
  `autoComplete="name"`, forgot/reset email/new-password). The four
  field helpers could not even forward the attribute.
- **Phone type: 0 of 5.** Every Phone field in those forms (4
  identity + 1 background-packet reference) rendered `type="text"`
  by helper default, while Email fields already state
  `type="email"` and Date of birth `type="date"` — phone was the
  one identity field not stating its type (no tel keyboard, no
  tel semantics).
- **Placeholder/shared-label-only names: 3 controls.** Estate
  textarea census (39): exactly 1 unnamed — ReviewerSection's
  public-review textarea, named only by its placeholder (which
  becomes the learner's own prior review text when one exists).
  Label census: exactly 1 label wrapping two labelable controls —
  MissJournalEntryForm's "The two things I mixed up" pair, where a
  label element labels only its first descendant, leaving the
  second input placeholder-named ("Second thing").
- Checked and clean, not cured: select naming (40/40 wrap/for/aria),
  input naming (138/145; 5 hidden + 2 honeypots aria-hidden-fenced),
  iframe titles (4/4), track kind/label/srcLang (3/3), details/
  summary pairing (33/33 rendered; 34th is a code comment), nav
  naming (108/108), img alt (42/42), th scope (14/14), radio name
  grouping (4/4), file accept + aria-label (2/2), htmlFor and
  static aria-ref targets (0 dangling), positive tabIndex (0),
  role=status/alert (implicit live regions, explicit aria-live
  would be redundant).

Rendered before-proof (fresh production build, GATE_ENABLED=0, exit 0,
558 pages, BOUNDARIES HOLD; `inc56-logs/playwright-before.log`,
playwright-core + headless Chrome 159, signed-out, 0 page errors):
130-face probe with an input/textarea type+autocomplete+aria-label
field added. None of the cured surfaces render signed-out (member
forms behind the login wall; reviewer/miss-journal interaction
surfaces) — rendered state for the cure is NOT TESTED, proved at
source/journey grain only, labeled as such. The before probe pins
the signed-out estate the after probe must match exactly.

## 2. Cure — semantics only, visible copy unchanged

- The 4 field helpers gained an `autoComplete` option forwarded to
  the rendered input; `autoComplete={undefined}` renders no
  attribute, so every non-identity helper field is byte-identical
  in the DOM.
- 21 identity call sites state their purpose token: name (4),
  email (4), tel (4), address-level2/City (3),
  address-level1/State (3), bday (3). Residence-history City/State,
  reference Name/Phone/Email, employer/school rows and signature
  rows carry NO purpose token — they are not the learner's current
  identity data, and autofilling them would be wrong.
- 5 Phone call sites state `type: "tel"` (4 identity, which also
  carry the tel token; 1 reference, type only). Mixed-purpose
  "Phone or email" contact fields stay text.
- ReviewerSection review textarea gained
  `aria-label="Your public review — in your own words"` — its own
  visible heading, verbatim.
- MissJournal pair inputs gained `aria-label="First thing"` /
  `"Second thing"` — their own placeholders, verbatim.

No label, href, order, style, class, handler or visible copy changed:
strip-verify (`inc56-logs/strip-verify.txt`) shows every changed line
reduces to its baseline line by removing only the cure insertions,
plus 3 pure-insertion lines (2 pair aria-labels, 1 resume-helper
autoComplete forward). Census after (`inc56-logs/census-after.txt`):
**identity purpose 21/21, phone type 5/5, unnamed textareas 0,
shared-label pair named**.

After (fresh production build, same probe): 130 faces, 0 page
errors; field-by-field diff (`inc56-logs/playwright-diff.txt`):
**0 faces changed, 0 fields** — body text SHA, metadata SHA, HTTP
status, heading skips (13 filed), dup ids, dangling refs, empty
names, unlabeled controls, img alt, tokens, h1 count, mains, nav
landmark names, pressed buttons, button types, blank-link
announcements, expanded-controls state, media names, typeless-input
state and input/textarea purpose state identical on all 130 faces
before/after, as expected for member surfaces that do not render
signed-out. Probe port 3199 clear after; orphan next-servers left
by this increment's shipped-port probes (3120–3123) killed, ports
clear. (First leak/gate rerun on the after build hit EADDRINUSE
from those orphans; killed and rerun clean — both results logged.)

## 3. Verification (logs in `inc56-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **543/0** (+5 J-input-purpose, incl. census pins 21 tokens / 5 tel / 0 unnamed textareas; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (shipped script, after build, ports 3120 free on rerun) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (shipped script, after build, ports 3121–3123 free on rerun) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, problem set identical to Inc55 (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after, `inc56-logs/data-pin-*.txt`).
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP evidence only, labeled as such).
  Signed-in render NOT TESTED (signed-out census; all cured
  surfaces proved at source/journey grain only). Autofill behavior
  itself NOT TESTED (no browser profile exercised). Independent
  acceptance (Slappy2) still owed for Increments 11–56 (Inc11
  payloads PASS / Build-Journey HOLD as recorded).

Files changed (6 app/component files + journey harness + this
report). `inc56-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6 (website increments): replace the Inc55 line with:
"Inc56 landed locally (isolated tree, no push/merge/deploy):
identity fields state their purpose (21 autoComplete tokens across
background packet / run room / practice application / resume;
residence/reference rows deliberately token-free), 5 phone fields
state type=tel, review textarea and miss-journal pair named from
their heading/placeholders, journey 543/0, lint 21 zero-new, build
558 pages, data pin unchanged. Browser/device/screen-reader/
signed-in/autofill NOT TESTED; Slappy2 acceptance owed Inc11–56."

Card 16 (verification state): append:
"Inc56: headless 130-face before/after 0 faces / 0 fields changed
(cured surfaces are member-only, do not render signed-out);
purpose/tel/name cure source/journey grain only, rendered NOT
TESTED."

## 5. Filed, not cured

- Resume "City, State" combined field: no single purpose token
  fits a combined field (address-level2 would autofill city alone
  into it) — filed, not guessed.
- Signature rows ("type your full legal name"), other/prior names,
  ReviewerSection first name / last initial, teen display name,
  CompPersonas candidate name: purpose tokens here are a design/
  policy call (signature autofill, partial-name, fictional-persona
  cases) — filed.
- "Phone or email" mixed contact fields (2): correctly stay text.
- Search-purpose fields without autoComplete="off" (LibraryClient
  search, CollectionDetailClient find-the-question): the
  LearnerSearch off-pattern exists but extending it is a
  consistency call, filed with the earlier search-landmark item.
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
  duplicate static ids in mutually exclusive branches (cert lab,
  library collections/glossary, reset password/confirm, TgCasebook
  cb-text — source census, rendered dup-id probe clean),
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
