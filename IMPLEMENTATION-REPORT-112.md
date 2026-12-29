# Implementation Report 112 — Wellbeing body JSX-escape cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `d1a5c50`
(Increment 111, journey 817/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ isolated-tree scope); the class
was the Inc111 §5 filed remainder (wellbeing resources body JSX-text
unicode escapes rendering literal backslash-u text), verified
first-hand before curing, as Inc92–111 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Census (`inc112-logs/census-before.txt`) of
`app/profession/wellbeing/resources/page.tsx`: 46 `\uXXXX` escapes
total — 5 in the metadata block (JS strings, correct, Inc111) and
**41 in the body**: 27 in JSX text and 14 in JSX attribute strings
(`name=`/`what=`/`who=` props). Neither JSX text nor JSX attribute
string literals process backslash escapes, so all 41 rendered the
literal text `\u2014` / `\u00B7` / `\u2019` / `\u2013` —
confirmed first-hand in the Inc111 prerendered HTML (e.g. "Call or
text 988 \\u00B7 chat at … \\u2014 free, confidential, 24/7.").
Body breakdown: `\u2014` ×18, `\u00B7` ×15, `\u2019` ×6,
`\u2013` ×2. Estate-wide, every other `\uXXXX` occurrence is a
correct JS-string escape (lib data, TutorExplain, QuizEngine
expression) or the intentional layout JSON-LD `\\u003c` — untouched.

## 2. Cure — 41 body sites render intended characters

- Each body escape replaced with the character it denotes
  (— · ’ –), in JSX text and attribute strings alike. The words are
  unchanged; only the literal escape text becomes the authored
  punctuation. No new copy, claim, or address. Metadata 5
  JS-string escapes untouched.
- Diff: 27 lines changed in 1 page file (plus the journey harness
  and this report).
- Journey pins J-wellbeing-body-escapes (+5, none weakened): body
  literal escapes 41 → 0; metadata escapes remain 5; apostrophes,
  middle dots/en dashes, and attribute-string em dashes render as
  intended characters.

Census after (`inc112-logs/census-after.txt`): **body escapes
41 → 0; metadata escapes 5; intended characters present in body
(— ×19 incl. 1 pre-existing, · ×15, ’ ×6, – ×2).**

## 3. Verification (logs in `inc112-logs/`)

| Check | Result |
|---|---|
| Journey battery | **822/0** (+5 J-wellbeing-body-escapes; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc111 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (2 changed files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc111** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Prerendered body | no literal `\u00B7`/`\u2014`/`\u2019`/`\u2013` remains in built wellbeing-resources HTML; "Who it’s for" and "Call or text 988 · chat at" confirmed with intended characters |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, prerender, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–112.

Files changed (1 page file + journey harness + this report).
`inc112-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc112 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): wellbeing body JSX-escape cured — all 41 literal
unicode escapes in the profession/wellbeing/resources body (27 JSX
text + 14 attribute strings; crisis-line entries had rendered
literal backslash-u2014/u00B7/u2019/u2013) replaced with the
intended characters — · ’ –, words unchanged, no new
copy/claim/address; body escapes 41→0, metadata JS-string escapes
remain 5, journey 822/0, data unchanged; tsc exit 0, changed-file
ESLint exit 0, whole-ESLint completed 112 identical to Inc111,
production build exit 0 558/558 (config restored byte-exact),
served smoke 19/0, prerender 17/0, intended characters confirmed
and no literal escapes in prerendered HTML; delivery-leak +
gate-posture probes NOT completed (fixed ports 3120/3121 occupied
by other-lane servers) — owed on port-free retry.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–112."

## 5. Filed, not cured

Excluded share-card remainder
(14: junior-fire-academy consent 1, profile miss-journal private
2, academies DEV_ONLY faces 11 — public share card is a product
call), Kids form-control name (1, Kids fence), controls without
id (name would need an invented identifier — not guessed), Kids
OpenGraph image type/url/type+siteName/Twitter alt (26 bare sites
each, Kids fence), ERG same four (2 bare sites each, ERG fence),
layout OpenGraph url (no layout canonical; a layout url would
misclaim fallback pages), viewport themeColor export (manifest
theme_color `#B3271E` has no matching layout viewport export —
chrome-color/design call, not guessed), CSS-class scroll regions
(`.tutor-log` — Talk to Dispatch dark fence; `.fc-face` flashcard
faces — aria-hidden flip pattern; `.cert-menu`/`.certbar` —
focusable children carry keyboard access; `.ob-rubric-wrap`/
`.ob-deck` — no JSX usage found, dead CSS), form accessible names
(27 forms unnamed — form-landmark naming is a rotor-noise/product
call), visible table captions (copy/design call; region naming
already carries the name), 9 pages without metadata export
(forgot-password, lab/studio, profile + 6 profile children —
client components, layout-wrapper + title copy call), new-tab
announcement copy on the 14 non-SocialFollow anchors
(visible/aria copy call, not guessed), external same-tab link rel
(no rel needed same-tab), autoCorrect on prose/search inputs,
enterKeyHint on non-search inputs (form-flow call), FlowMediaPlayer
captions track without `default` (descriptive-captions-not-
transcript labeling makes default-on a product call, not guessed),
iframe sandbox/referrerPolicy (behavior/security call),
fetchPriority on eager hero images (LCP call), img loading
remainder: Kids 6 (Kids fence) + InspectionGame/KnotGame/TicScene
scene plates and ProfilePhoto avatar (position-dependent),
absent-page fragment links + `/profile#ask-the-desk` (Inc94 §5),
Kids decorative SVGs (8), ERG-drill breadcrumb pair (ERG fence),
WellbeingW4Draft row + success legacy tab rows (correctly
unchanged, Inc53), Kids Corner generic-div aria-labels (5) +
breadcrumb separators (61 bare) + grid required-children + Kids
selected/correct state, arrow glyphs (648, design call), ErgWalk
right/wrong closer (ERG fence), kids-consent email inputMode
(1 site, Kids fence), site-map 48, lint remainder 21
(app+components; 112 at `eslint .` grain), red-token conflict
(#B3271E vs #C1272D), brand-image 404s, img width/height missing
on 24 (intrinsic heights not measurable in isolated copy — brand
files absent; not guessed), hero/popup video autoplay-without-muted
(behavior/design call, not changed), contrast: unchanged,
Eric/design/product scope. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9: policy/
Eric-gated, not executed.


## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
