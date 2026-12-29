# Implementation Report 136 — OpenGraph locale cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `ef38c8d`
(Increment 135, journey 937/0) verified first-hand before any edit.
Authorization: Eric direct yes Dec 25, 2026 09:21 PST, exact scope:
proceed Inc136 isolated tree despite execution-risk warning, fresh
census (Kids/ERG fenced), local-only cure, build/ESLint, leak/gate
retry if ports 3120/3121 free, centralize report + Secretary.
No push/merge/deploy. Class from Inc135 §5 filed remainder
("og:locale"), verified first-hand before curing.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of OpenGraph blocks, Kids/ERG fenced
(`inc136-logs/census-before.txt`): **114** openGraph blocks total,
**zero** `locale:` anywhere. In-scope 85 + layout 1 = **86**;
Kids-fenced 26, ERG-fenced 2 (erg-drill, erg-walk) filed not cured.
Layout already declares `<html lang="en">`; og:locale was the only
missing share-card field after Inc106 type/siteName, Inc107 url,
Inc108 image type. Value `en_US` is the OpenGraph default locale
for the site's declared English/US posture — no new copy, claim,
or address.

## 2. Cure — locale line in every in-scope block

- All 86 in-scope blocks (**86 source files**) gained one
  `locale: "en_US",` line after the existing url line (layout:
  after siteName, it carries no url) and nothing else: diff is
  86 insertions, 0 deletions (`inc136-logs/diff-purity.txt`).
  Placement preserves the Inc106/107 journey regex order
  (type → siteName → url). Visible rendering unchanged (metadata).
- Journey pins J-og-locale (+5, none weakened): 86/86 cured,
  Kids 26 + ERG 2 fenced bare, layout lang match, dynamic cert site.

Census after (`inc136-logs/census-after.txt`): in-scope blocks
without locale **86 → 0**.

## 3. Verification (logs in `inc136-logs/`)

| Check | Result |
|---|---|
| Journey battery | **942/0** (+5 J-og-locale; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | ALL CHECKS PASSED (46/0) |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc135 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (87 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc135** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied** by other-lane process, not killed; owed on port-free retry |
| Gate posture probe | **NOT RUN — port 3121 occupied** by other-lane process, not killed; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; share-card
  rendering by external platforms not driven).
  Slappy2 acceptance still owed Inc11–136.

Files changed (86 source files + journey harness + this report).
`inc136-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc136 landed locally (isolated tree, no push/merge/deploy;
Eric direct yes Dec 25 09:21 PST): og:locale — census found 114
openGraph blocks, zero locale; 86 in-scope (85 + layout) gained
locale en_US, Kids 26 + ERG 2 fenced filed; in-scope without locale
86→0, journey 942/0, data unchanged; tsc exit 0, changed-file
ESLint 0 problems, whole-ESLint completed 112 log identical to
Inc135, production build exit 0 558/558 (config restored
byte-exact), served smoke 19/0, prerender 17/0; delivery-leak/
gate-posture NOT RUN, ports 3120/3121 occupied other-lane, owed
port-free retry. Browser/device/screen-reader NOT TESTED;
Slappy2 acceptance owed Inc11–136."

## 5. Filed, not cured

Inc135 §5 remainder carried whole minus og:locale: checkout
action anchors rel (Stripe fenced), todays-briefing mixed source
anchors, Link-component external hrefs if any appear, busy buttons
disabled-only (~100), busy-state announcement timing, status
announcement timing on insertion, ERG/Kids/homepage-QOTD fallbacks
(fences/design), one-way reveal notes and launch-note role=status
announcement timing; inert-chip second-archetype selection state,
hydration status announcement timing, other aria-hidden loading
glyphs, skip-target focus outline, other fragment targets (28),
global-error main, reorder end-of-list no-ops + spoken
move-confirmation, bad-email signup generic error,
Twitter-descriptor Kids/ERG string form, og-image asset absent,
Kids/ERG og:locale (26 + 2 fenced), ErgDrill locked reason (ERG
fence), clipboard failure announcement, form-result non-form-class
lines, error-boundary announcement/focus, modal inert background,
Kids heading skips, practice italic/code markdown, share-card
excluded 14, Kids/ERG OpenGraph/Twitter, viewport themeColor, CSS
scroll regions, form accessible names (27), 9 pages without
metadata, autoCorrect prose, enterKeyHint non-search,
FlowMediaPlayer track default, iframe sandbox/referrerPolicy,
fetchPriority, img loading Kids/plates/avatar, absent-page
fragments, Kids decorative SVGs, arrow glyphs (648), kids-consent
inputMode, site-map 48, lint remainder, red-token conflict,
brand-image 404s, img width/height 24, autoplay-without-muted,
DeleteAccount autoFocus, div onClick surfaces, contrast. Kids
Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
