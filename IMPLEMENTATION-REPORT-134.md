# Implementation Report 134 — External same-tab rel cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `ac58daa`
(Increment 133, journey 927/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ website increments,
local-only). Class from Inc133 §5 filed remainder ("external
same-tab rel"), verified first-hand before curing.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of external anchors, Kids/ERG fenced
(`inc134-logs/census-before.txt`): exactly **53** literal
`href="https://…"` same-tab anchors (no `target`) with **zero**
carrying `rel` — wellbeing resources 17, departments 11, kit/fi2 9,
BookExam 5, managing-officer 3, kit/ff1 3, start-here 2,
HamburgerMenu 2 (Station Store / Etsy), wellbeing families 1.
Kids/ERG fenced literal external same-tab anchors: 0. The one
literal external new-tab anchor (hazmat-awareness test-day) already
carried full rel plus the sr-only new-tab announcement (Inc100
class, unchanged). Three further dynamic anchors verified
always-external from their data definitions and included:
BookExam `book.btn.href` (ICC/NFPA/NREMT exam-booking),
ManagingOfficerTracker `item.link.href` (NFA/FEMA), SkillSheetCard
`sheet.officialPointer.href` (WA SFMO packet PDF). Excluded,
verified: checkout action anchors (BuyButton/GiftForm
`action.url`, Stripe — checkout logic fenced), todays-briefing
source anchors (mixed internal/external data), internal dynamic
anchors (engines, lesson engine link, remediation, studio,
diagnostic, member-files download). Same-tab navigation sent the
full page URL as Referer to every destination — including the 17
wellbeing crisis-resource links, where the referring page itself
is sensitive context.

## 2. Cure — rel on every external same-tab anchor

- All 53 literal plus 3 dynamic anchors (**56 sites, 11 source
  files**) gained `rel="noopener noreferrer"` and nothing else:
  diff purity verified 11/11 files (stripping the attribute
  restores HEAD byte-exact; `inc134-logs/diff-purity.txt`).
  Visible words, hrefs, and navigation behaviour unchanged; no
  new copy, claim, or address. No anchor gained `target` — the
  same-tab behaviour members already have is preserved; only the
  Referer/opener exposure is removed.
- Journey pins J-external-rel (+5, none weakened): 53/53 literal
  same-tab anchors carry rel, the 1 literal new-tab anchor
  unchanged, BookExam/ManagingOfficerTracker/SkillSheetCard
  dynamic anchors carry rel.
- Two prior census pins repaired/updated, assertions not
  weakened: J-blank-rel.2 full-rel census 15 → 71 (15 new-tab +
  56 Inc134 same-tab); J-busy-button.1 tag-end scan fixed to
  respect brace depth — the Inc133 pin stopped at the first `>`
  (inside `onClick={() => …}`), so it failed at HEAD `ac58daa`
  independent of this increment (verified on a clean HEAD
  archive: swaps 57, busied 32 by the flawed scan; all 57 buttons
  do carry aria-busy). Same 57/57 assertion, correct scan.

Census after (`inc134-logs/census-after.txt`): literal external
same-tab anchors without rel **53 → 0** (56 sites incl. dynamic).

## 3. Verification (logs in `inc134-logs/`)

| Check | Result |
|---|---|
| Journey battery | **932/0** (+5 J-external-rel; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | ALL CHECKS PASSED (46/0) |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc133 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (12 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc133** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied** by other-lane process, not killed; owed on port-free retry |
| Gate posture probe | **NOT RUN — port 3121 occupied** by other-lane process, not killed; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; referrer
  suppression itself not driven in a browser).
  Slappy2 acceptance still owed Inc11–134.

Files changed (11 source files + journey harness + this report).
`inc134-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc134 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): external same-tab rel — census found exactly 53
literal external same-tab anchors with no rel (17 wellbeing crisis
links among them) plus 3 verified dynamic external anchors; all 56
sites (11 files) now rel=noopener noreferrer only, words/hrefs/
same-tab behaviour unchanged, no new copy/claim/address; external
same-tab anchors without rel 53→0, journey 932/0, data unchanged;
tsc exit 0, changed-file ESLint 0 problems, whole-ESLint completed
112 log identical to Inc133, production build exit 0 558/558
(config restored byte-exact), served smoke 19/0, prerender 17/0;
delivery-leak/gate-posture NOT RUN, ports 3120/3121 occupied
other-lane, owed port-free retry. Browser/device/screen-reader
NOT TESTED; Slappy2 acceptance owed Inc11–134."

## 5. Filed, not cured

External-link remainder: checkout action anchors rel (Stripe,
fenced with checkout logic), todays-briefing mixed source
anchors, Link-component external hrefs if any appear. Inc133 §5
remainder carried whole: busy buttons disabled-only (~100),
busy-state announcement timing, status announcement timing on
insertion, ERG/Kids/homepage-QOTD fallbacks (fences/design),
one-way reveal notes and launch-note role=status announcement
timing; inert-chip second-archetype selection state, hydration
status announcement timing, other aria-hidden loading glyphs,
skip-target focus outline, other fragment targets (28),
global-error main, reorder end-of-list no-ops + spoken
move-confirmation, bad-email signup generic error,
Twitter-descriptor Kids/ERG string form, og-image asset absent,
og:locale, ErgDrill locked reason (ERG fence), clipboard
failure announcement, form-result non-form-class lines,
error-boundary announcement/focus, modal inert background, Kids
heading skips, practice italic/code markdown, share-card
excluded 14, Kids/ERG OpenGraph/Twitter, viewport themeColor,
CSS scroll regions, form accessible names (27), table captions,
9 pages without metadata, new-tab announcement (verified
complete this increment for literal anchors), autoCorrect prose,
enterKeyHint non-search, FlowMediaPlayer track default, iframe
sandbox/referrerPolicy, fetchPriority, img loading
Kids/plates/avatar, absent-page fragments, Kids decorative
SVGs, arrow glyphs (648), kids-consent inputMode, site-map 48,
lint remainder, red-token conflict, brand-image 404s, img
width/height 24, autoplay-without-muted, DeleteAccount
autoFocus, div onClick surfaces, contrast. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02, plate
E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
