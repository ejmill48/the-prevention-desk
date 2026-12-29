# Implementation Report 113 — Cert pathway-door JS-string entity cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `cc80eef`
(Increment 112, journey 822/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ isolated-tree scope); the
Inc112 §5 remainder was all filed/Eric-gated, so this class came
from a fresh census, verified first-hand before curing, as
Inc92–112 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of HTML entities inside quoted strings across
`app/` + `components/` + `lib/` (`inc113-logs/census-before.txt`).
Most of the estate's 1,839 entities sit in JSX text, where they
decode correctly. The defect class is an entity inside a JS
string that is later rendered as JSX text — React escapes the
ampersand, so the entity itself shows. Exactly **8 in-scope
sites**, all in `app/cert/[slug]/page.tsx` `PATHWAY_DOORS`
`line:` fields (ff1 ×6, ff2 ×2): `desk&apos;s` ×6 and
`line&apos;s` ×2, rendered via `{d.line}`. Confirmed first-hand
in the Inc112 prerendered HTML: `desk&amp;apos;s fire-behavior
questions` etc. on `/cert/ff1` and `/cert/ff2`.
Excluded, correct as-is: JSX-text entities in the same file
(20, decode in JSX), gate-page HTML-template entities
(`&rsquo;`/`&hellip;` interpolated into an HTML string, decode
in the browser), and entity literals in escape functions
(anki-export, gate-page, canonical — they produce entities on
purpose).

## 2. Cure — 8 door lines render a real apostrophe

- Each `&apos;` in the 8 JS-string `line:` fields replaced with
  an escaped apostrophe (`desk\'s`, `line\'s`) — the character
  the entity denotes, in the string's own quoting. Words
  unchanged; no new copy, claim, or address. JSX-text entities
  untouched.
- Diff: 8 lines changed in 1 page file (plus the journey harness
  and this report).
- Journey pins J-cert-door-entities (+5, none weakened): door
  JS-string entities 8 → 0; six `desk's` and two `line's` lines
  carry a real apostrophe; JSX-text entities remain; door words
  otherwise unchanged.

Census after (`inc113-logs/census-after.txt`): **door entities
8 → 0; no `amp;apos` remains in prerendered `/cert/ff1` or
`/cert/ff2` HTML; `desk&#x27;s fire-behavior questions` and
`line&#x27;s search work` confirmed with the intended
apostrophe.**

## 3. Verification (logs in `inc113-logs/`)

| Check | Result |
|---|---|
| Journey battery | **827/0** (+5 J-cert-door-entities; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc112 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (2 changed files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc112** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Prerendered doors | no literal `&apos;` remains in built `/cert/ff1` + `/cert/ff2` HTML; intended apostrophes confirmed |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, prerender, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–113.

Files changed (1 page file + journey harness + this report).
`inc113-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc113 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): cert pathway-door JS-string entity cured — all 8
HTML entities inside PATHWAY_DOORS line strings on cert/[slug]
(ff1 ×6, ff2 ×2; rendered literal &apos; via {d.line}) replaced
with a real apostrophe, words unchanged, no new copy/claim/address;
door entities 8→0, JSX-text entities remain (they decode), journey
827/0, data unchanged; tsc exit 0, changed-file ESLint exit 0,
whole-ESLint completed 112 identical to Inc112, production build
exit 0 558/558 (config restored byte-exact), served smoke 19/0,
prerender 17/0, intended apostrophes confirmed and no literal
&apos; in prerendered /cert/ff1 + /cert/ff2 HTML; delivery-leak +
gate-posture probes NOT completed (fixed ports 3120/3121 occupied
by other-lane servers) — owed on port-free retry.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–113."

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
(behavior/design call, not changed), DeleteAccount autoFocus
(1 site — focus-management behavior call), div onClick surfaces
(FlashcardsPlayer card, InspectionGame zoom, HoverTutor scrim,
Kids coloring stage — interaction-pattern/Kids calls), contrast:
unchanged, Eric/design/product scope. Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
