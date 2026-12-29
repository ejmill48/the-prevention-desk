# Implementation Report 132 — Client loading-line status cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `b1963d6`
(Increment 131, journey 917/0) verified first-hand before any edit.
Authorization: <redacted>
local-only). Inc131 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–131 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of visible loading lines, Kids/ERG fenced
(`inc132-logs/census-before.txt`): exactly **23** in-scope
loading lines rendered with no live-region role and no live
ancestor — a screen-reader user heard silence while "Stand by —
loading your account…" / "Loading…" sat on screen. Inc117 cured
49 Suspense loading lines, but its single-line
`fallback={<p…>}` sweep could not see these shapes: 4
section-wrapped Suspense fallbacks (the get-hired interview /
offer / run-room / path pages, `<section><h1>…<p
className="lede">Loading…`), 10 get-hired/inbox client
early-return and conditional loading lines, and 9 component
loading lines (CollectionDetailClient, CollectionsClient,
MemberDates, OrientationStamp, ResumeVault, TgFixWork,
DiagnosticReps, ResetPasswordForm, SupportPlanTool — whose
saved-plan span lacked the role="status" its three sibling
wellbeing tools already carry). The standing correct pattern
was already in the tree: LoadingShape and the Inc117-cured
fallbacks render loading notes as role="status".

Excluded, verified: ERG-drill and junior-fire-academy
fallbacks (fences), homepage QOTD descriptive fallback (not a
loading line), LoadingShape/QotdFallback and LearnerSearch /
Shift/Sleep/Stress tools (already role="status"),
DispatchChatBox and QuizEngine sync line (aria-live),
OralBoardRecorder consent line (aria-live article ancestor),
busy-button label swaps (button name, separate class),
`fallback={null}` sites (no visible text).

## 2. Cure — role="status" on every in-scope loading line

- All 23 lines gained `role="status"` and nothing else: diff
  purity verified (each added line equals its removed line
  plus ` role="status"`). Visible words unchanged; no new
  copy, claim, or address. 19 source files + journey harness +
  this report.
- Journey pins J-client-loading-status (+5, none weakened):
  section-wrapped fallbacks, get-hired/inbox clients,
  component lines, SupportPlanTool sibling parity, and the
  ERG/Kids fenced remainder unchanged.

Census after (`inc132-logs/census-after.txt`): in-scope
loading lines without status **23 → 0**.

## 3. Verification (logs in `inc132-logs/`)

| Check | Result |
|---|---|
| Journey battery | **922/0** (+5 J-client-loading-status; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc131 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0** (19 files; 3 pre-existing warnings in touched get-hired files, none introduced) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc131** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NO LEAKS FOUND** (ports 3120/3121 freed after restart; retry completed) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; the status
  announcement itself not driven in a browser).
  Slappy2 acceptance still owed Inc11–132.

Files changed (19 source files + journey harness + this
report). `inc132-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc132 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): client loading-line status — fresh census found
exactly 23 visible loading lines without role=status that Inc117's
Suspense sweep could not see (4 section-wrapped get-hired fallbacks,
10 get-hired/inbox client lines, 9 component lines incl.
SupportPlanTool sibling parity); all now role=status only, words
unchanged, no new copy/claim/address; loading lines without status
23→0, journey 922/0, data unchanged; tsc exit 0, changed-file ESLint
exit 0 (3 pre-existing warnings), whole-ESLint completed 112 log
identical to Inc131, production build exit 0 558/558 (config
restored byte-exact), served smoke 19/0, prerender 17/0;
delivery-leak NO LEAKS + gate-posture ALL POSTURES on port-free
retry. Browser/device/screen-reader NOT TESTED; Slappy2 acceptance
owed Inc11–132."

## 5. Filed, not cured

Loading-line remainder: busy-button label swaps (aria-busy on
busy buttons), status announcement timing on insertion, and
the ERG/Kids/homepage-QOTD fallbacks (fences/design). Inc131
§5 remainder carried whole: one-way reveal notes and
launch-note role=status announcement timing; inert-chip
second-archetype selection state, hydration status
announcement timing, other aria-hidden loading glyphs,
skip-target focus outline, other fragment targets (28),
global-error main, reorder end-of-list no-ops + spoken
move-confirmation, bad-email signup generic error,
Twitter-descriptor Kids/ERG string form, og-image asset
absent, og:locale, ErgDrill locked reason (ERG fence),
clipboard failure announcement, form-result non-form-class
lines, error-boundary announcement/focus, modal inert
background, Kids heading skips, practice italic/code
markdown, share-card excluded 14, Kids/ERG OpenGraph/Twitter,
viewport themeColor, CSS scroll regions, form accessible
names (27), table captions, 9 pages without metadata,
new-tab announcement, external same-tab rel, autoCorrect
prose, enterKeyHint non-search, FlowMediaPlayer track
default, iframe sandbox/referrerPolicy, fetchPriority, img
loading Kids/plates/avatar, absent-page fragments, Kids
decorative SVGs, arrow glyphs (648), kids-consent inputMode,
site-map 48, lint remainder, red-token conflict, brand-image
404s, img width/height 24, autoplay-without-muted,
DeleteAccount autoFocus, div onClick surfaces, contrast.
Kids Corner move/root, F2/F3, seating/bank-of-record,
pricing, R-02, plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
