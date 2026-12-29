# Implementation Report 133 — Busy-button aria-busy cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `5497ca4`
(Increment 132, journey 922/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ website increments,
local-only). Inc132 §5 filed busy-button label swaps first; this
class came from that remainder, verified first-hand before curing.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of busy label-swap buttons, Kids/ERG fenced
(`inc133-logs/census-before.txt`): exactly **57** buttons whose
label swaps to a busy form (`{busy ? "Working…" : …}` and the
equality forms — `savingNote === item.id`, `state === "sending"`,
`phase === "filing"`, `busy === "story"`, `state.kind ===
"loading"`, etc.) with **zero** carrying `aria-busy` — the only
`aria-busy` in the tree was on three divs (LoadingDoor,
QotdSection, QuizEngine gated region). A screen-reader user got
the label change only if focus stayed on the (usually disabled)
button; nothing announced the busy state. One further nested
case verified by hand: MiniDiagnostic's next/finish button
(`busy ? "Grading…"` nested inside the last-question ternary).
Excluded, verified: 4 non-button busy lines (QuizEngine gate
line, Shift/Sleep/Stress `!loaded` lines — loading lines already
role="status" per Inc132); Kids/ERG label swaps: none found.

## 2. Cure — aria-busy on every busy label-swap button

- All 57 census buttons plus the nested MiniDiagnostic button
  (**58 sites, 41 source files**) gained
  `aria-busy={<the same condition that swaps the label>}` and
  nothing else: diff purity verified (each added line equals its
  removed line plus the aria-busy attribute; 58/58). Visible
  words unchanged; no new copy, claim, or address.
- Journey pins J-busy-button (+5, none weakened): all 57 census
  buttons busy-state, 4 excluded lines remain excluded,
  MiniDiagnostic both buttons, QuizEngine submit pair + gated
  region unchanged, session retry button.

Census after (`inc133-logs/census-after.txt`): label-swap buttons
without aria-busy **57 → 0** (58 sites incl. nested case).

## 3. Verification (logs in `inc133-logs/`)

| Check | Result |
|---|---|
| Journey battery | **927/0** (+5 J-busy-button; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | ALL CHECKS PASSED |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc132 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 6 problems, **all pre-existing** on untouched lines (3 errors DiagnosticRunner/IbcQuiz/QuizEngine, 3 warnings get-hired; none introduced) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc132** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied** by other-lane process, not killed; owed on port-free retry |
| Gate posture probe | **NOT RUN — port 3121 occupied** by other-lane process, not killed; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; the busy-state
  announcement itself not driven in a browser).
  Slappy2 acceptance still owed Inc11–133.

Files changed (41 source files + journey harness + this report).
`inc133-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc133 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): busy-button aria-busy — census found exactly 57
busy label-swap buttons with no aria-busy (only 3 divs carried it);
all 57 plus nested MiniDiagnostic button (58 sites, 41 files) now
aria-busy={label condition} only, words unchanged, no new
copy/claim/address; label-swap buttons without aria-busy 57→0,
journey 927/0, data unchanged; tsc exit 0, changed-file ESLint 6
pre-existing none introduced, whole-ESLint completed 112 log
identical to Inc132, production build exit 0 558/558 (config
restored byte-exact), served smoke 19/0, prerender 17/0;
delivery-leak/gate-posture NOT RUN, ports 3120/3121 occupied
other-lane, owed port-free retry. Browser/device/screen-reader
NOT TESTED; Slappy2 acceptance owed Inc11–133."

## 5. Filed, not cured

Busy remainder: busy buttons whose label does not swap (disabled
only, ~100 sites — separate class), busy-state announcement
timing. Inc132 §5 remainder carried whole: status announcement
timing on insertion, ERG/Kids/homepage-QOTD fallbacks
(fences/design), one-way reveal notes and launch-note
role=status announcement timing; inert-chip second-archetype
selection state, hydration status announcement timing, other
aria-hidden loading glyphs, skip-target focus outline, other
fragment targets (28), global-error main, reorder end-of-list
no-ops + spoken move-confirmation, bad-email signup generic
error, Twitter-descriptor Kids/ERG string form, og-image asset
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
