# Implementation Report 104 — credential-number keyboard-hint cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `c186611`
(Increment 103, journey 777/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-104.md` in Drive/Catalog
(exact-name search, 0 results), no Inc104 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc60+ scope); Inc103 §5 remainder
is design/Eric/Kids/ERG-gated, so the next class was censused fresh
from source, as Inc92/94/95/96/97/98/99/100/101/102/103 did. Local commit
only — no push, no merge, no deploy, no spend, no deletions, no
permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, FO1 70 governs / 165 candidate only, Kids
Corner entangled filed not executed, F2/F3 untouched,
seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc104-logs/census-before.txt`) of credential-number
text inputs — exact-entry fields whose value must match the issued
credential exactly, where mobile autocorrect/autocapitalize/
spellcheck/autocomplete can silently corrupt the entry:

- **3 such inputs, 0 with full keyboard hints**: the resume
  certification "Credential number" input
  (`app/profile/resume/page.tsx`, opts helper, no opts passed), the
  background-packet certification "Credential number" input
  (`app/profile/background-packet/page.tsx`, opts helper, no opts
  passed), and the Cert Wallet "Credential number" input
  (`components/ProfessionalRecord.tsx`, `id="wallet-number"`,
  bare). None carried `autoComplete`, `autoCapitalize`,
  `spellCheck`, or `autoCorrect` — a phone keyboard could
  autocorrect a credential number into a wrong-but-plausible
  string, or autocomplete a stale one. The adjacent resume expiry
  field already carries the hint pattern, so this is the same
  class one field over.
- Adjacent classes checked: button without type 0, details/summary
  33/33 real (one further `<details` is a comment), search
  role=search 3/3, range input aria-valuetext 1/1, file inputs
  accept + aria-label 2/2, date inputs 11 with no birth-date
  token among them, autoFocus 1 (delete-account confirm, by
  design), click-only divs all with keyboard/AT paths or scrims,
  picture/source type+sizes present, manifest theme_color
  `#B3271E` with no viewport themeColor export (filed, §5).

## 2. Cure — keyboard hints on all three credential-number inputs

- `app/profile/resume/page.tsx`: credential-number opts gained
  `{ autoComplete: "off", autoCapitalize: "none", spellCheck:
  false, autoCorrect: "off" }`.
- `app/profile/background-packet/page.tsx`: same opts gained.
- `components/ProfessionalRecord.tsx`: wallet-number input gained
  `autoComplete="off" autoCapitalize="none" spellCheck={false}
  autoCorrect="off"`; label and maxLength kept.
- `autoCapitalize="none"`, not `"characters"`: credential numbers
  are case-bearing as issued, so the keyboard must not force case.
- No id, label, value, handler, class, style, or copy bytes changed.
- Journey pins J-credential-number-hints (+5, none weakened). Two
  census pins were expanded to include the new sites — expansions,
  not weakenings: J-autocorrect-off.1 spellCheck-false +
  autoCorrect-off sites 19 → 22 (13 direct + 9 opts), bare pin
  unchanged at 0; J-purpose-tokens.2 background-packet
  autoComplete-off count 7 → 8 (the new credential-number site).

Census after (`inc104-logs/census-after.txt`): **credential-number
inputs without full keyboard hints 3 → 0 (3/3 hinted);
spellCheck-false + autoCorrect-off sites 22, bare 0.**

## 3. Verification (logs in `inc104-logs/`)

| Check | Result |
|---|---|
| Journey battery | **782/0** (+5 J-credential-number-hints; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc103 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc103** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — server boot failed EADDRINUSE on fixed port 3120 (other-lane next-server already listening; not killed) — owed on port-free retry |
| Gate posture probe | **NOT completed** — server boot failed on fixed port 3121 (same other-lane occupancy) — owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-probe evidence only). Slappy2 acceptance still
  owed Inc11–104.

Files changed (3 source files + journey harness + this report).
`inc104-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc104 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): credential-number keyboard hints cured — the
resume, background-packet, and Cert Wallet credential-number
inputs gain autoComplete=off, autoCapitalize=none, spellCheck=false,
autoCorrect=off; credential-number inputs without full hints 3→0,
journey 782/0, data unchanged; tsc exit 0, changed-file ESLint
exit 0, whole-ESLint completed 112 identical to Inc103, production
build exit 0 558/558 (config restored byte-exact), served smoke
19/0, prerender 17/0; delivery-leak + gate-posture probes NOT
completed (fixed ports 3120/3121 occupied by other-lane servers) —
owed on port-free retry. Browser/device/screen-reader NOT TESTED;
Slappy2 acceptance owed Inc11–104."

## 5. Filed, not cured

Delivery-leak + gate-posture probe retry (ports 3120/3121 free),
viewport themeColor export (manifest theme_color `#B3271E` has no
matching layout viewport export — chrome-color/design call, not
guessed),
CSS-class scroll regions (`.tutor-log` — Talk to Dispatch dark
fence; `.fc-face` flashcard faces — aria-hidden flip pattern;
`.cert-menu`/`.certbar` — focusable children carry keyboard
access; `.ob-rubric-wrap`/`.ob-deck` — no JSX usage found, dead
CSS), form accessible names (27 forms unnamed — form-landmark
naming is a rotor-noise/product call), visible table captions
(copy/design call; region naming already carries the name),
9 pages without metadata export (forgot-password, lab/studio,
profile + 6 profile children — client components, layout-wrapper +
title copy call), new-tab announcement copy on the 14
non-SocialFollow anchors (visible/aria copy call, not guessed),
external same-tab link rel (no rel needed same-tab), autoCorrect on
prose/search inputs, enterKeyHint on non-search inputs (form-flow
call), FlowMediaPlayer captions track without `default` (HeroFilm/
SignInFilmPopup tracks carry default; descriptive-captions-not-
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
