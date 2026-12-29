# Implementation Report 129 — Hydration wait placeholder status

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `8122e3f`
(Increment 128, journey 902/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ scope, isolated
local-only). Inc128 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–128 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of hydration wait placeholders
(`inc129-logs/census-before.txt`): exactly **2** estate-wide —
BuyButton and GiftForm — each rendering, while
`!hydrated || !ready`, a `btn btn-wait` span carrying only "…"
with `aria-hidden="true"`. A screen-reader user therefore got no
indication anything was loading in place of the purchase/gift
control; the placeholder was invisible to assistive technology
entirely. The standing correct pattern already in-tree is the
Suspense fallbacks (`role="status"` with "Hold on…" words, Inc117).

Adjacent classes checked in the same census and found already
correct or filed: media elements 5/5 labeled with caption tracks
where video, iframes 4/4 titled, range input labeled with
aria-valuetext, scroll regions role=region + tabIndex 0, skip
target focusable (Inc128), autoFocus sole DeleteAccount (filed).

## 2. Cure — status announcement only, nothing visible changed

- Both wait placeholders gained `role="status"` and
  `aria-label="Hold on…"` (the standing fallback words, reused);
  the visible "…" moved into an inner aria-hidden span so it is
  not announced as punctuation. Visible rendering, hydration
  gate condition, and all purchase/gift logic unchanged; no new
  visible copy, claim, address, or pricing change. 2 source files
  + journey harness + this report.
- Journey pins J-wait-status (+5, none weakened).

Census after (`inc129-logs/census-after.txt`): wait placeholders
hidden from assistive technology **2 → 0**.

## 3. Verification (logs in `inc129-logs/`)

| Check | Result |
|---|---|
| Journey battery | **907/0** (+5 J-wait-status, none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc128 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (3 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc128** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; the status
  announcement itself not driven in a browser).
  Slappy2 acceptance still owed Inc11–129.

Files changed (2 source files + journey harness + this
report). `inc129-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc129 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): hydration wait placeholder status — fresh census
found the 2 estate wait placeholders (BuyButton, GiftForm) rendered
an aria-hidden ellipsis while hydrating, invisible to assistive
technology with no loading indication; both now role=status with
the standing Hold on… words, visible ellipsis unchanged, no new
visible copy/claim/address/pricing change; hidden wait placeholders
2→0, journey 907/0, data unchanged; tsc exit 0, changed-file ESLint
exit 0, whole-ESLint completed 112 log identical to Inc128,
production build exit 0 558/558 (config restored byte-exact), served
smoke 19/0, prerender 17/0; delivery-leak + gate-posture probes NOT
completed (fixed ports 3120/3121 occupied by other-lane servers) —
owed on port-free retry. Browser/device/screen-reader NOT TESTED;
Slappy2 acceptance owed Inc11–129."

## 5. Filed, not cured

Wait-placeholder remainder: whether the brief hydration status
should announce at all vs stay silent until the real control lands
(announcement-timing call, not guessed further), other
aria-hidden loading glyphs if any surface. Inc128 §5 remainder
carried whole: skip-target focus outline, other fragment targets
(28), global-error main, reorder end-of-list no-ops + spoken
move-confirmation, bad-email signup generic error,
Twitter-descriptor Kids/ERG string form, og-image asset absent,
og:locale, ErgDrill locked reason (ERG fence), clipboard failure
announcement, form-result non-form-class lines, error-boundary
announcement/focus, modal inert background, loading-fallback
ERG/Kids/homepage-QOTD, Kids heading skips, practice italic/code
markdown, share-card excluded 14, Kids/ERG OpenGraph/Twitter,
viewport themeColor, CSS scroll regions, form accessible names
(27), table captions, 9 pages without metadata, new-tab
announcement, external same-tab rel, autoCorrect prose,
enterKeyHint non-search, FlowMediaPlayer track default, iframe
sandbox/referrerPolicy, fetchPriority, img loading Kids/plates/
avatar, absent-page fragments, Kids decorative SVGs, arrow glyphs
(648), kids-consent inputMode, site-map 48, lint remainder,
red-token conflict, brand-image 404s, img width/height 24,
autoplay-without-muted, DeleteAccount autoFocus, div onClick
surfaces, contrast. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
