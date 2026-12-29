# Implementation Report 138 — Hero fetchPriority cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `e3236d1`
(Increment 137, journey 947/0) verified first-hand before any edit.
Class from Inc137 §5 filed remainder ("fetchPriority"), verified
first-hand before curing. Local commit only — no push, no merge,
no deploy, no spend, no deletions, no permission changes. Posture
unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner entangled
filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census, Kids/ERG fenced (`inc138-logs/census-before.txt`):
**zero** `fetchPriority` anywhere in-scope; five `loading="eager"`
images — cadet emblem, get-hired hero, HeroFilm poster, Logo,
LogoCompact. Eager tells the browser to load now; without priority
the hero competes equally with every other eager/script resource.
Two filed classes verified stale and NOT cured: "9 pages without
metadata" (6 profile subpages already carry segment-layout titles
from the LS-2 cure, forgot-password/profile own layouts, lab/studio
is a 308 redirect) and "global-error main" (already present);
enterKeyHint sits only on type=search inputs (3).

## 2. Cure — priority on hero content images only

- `fetchPriority="high"` added beside existing `loading="eager"` on
  exactly three content heroes: `app/cadet/page.tsx` emblem,
  `app/get-hired/page.tsx` hero, `components/HeroFilm.tsx` poster.
- Logo/LogoCompact deliberately excluded — small, every page;
  priority there would compete with the hero it should yield to.
- No src/alt/size/copy change; Kids/ERG files unedited.
- Journey pins J-fetch-priority (+5, none weakened): three sites,
  logos excluded, exactly 3 estate-wide with zero in Kids/ERG.
- Built HTML carries `fetchPriority="high"` on cadet + get-hired
  hero imgs (verified in `.next/server/app/*.html`).

Census after (`inc138-logs/census-after.txt`): fetchPriority
**0 → 3**.

## 3. Verification (logs in `inc138-logs/`)

| Check | Result |
|---|---|
| Journey battery | **952/0** (+5 J-fetch-priority; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc137 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (4 files) |
| ESLint whole-estate | **112 problems, log identical to Inc137** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied** other-lane, not killed; owed port-free retry |
| Gate posture probe | **NOT RUN — port 3121 occupied** other-lane, not killed; owed port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing pin carried).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, HTTP-probe evidence only; LCP effect not
  measured on device). Slappy2 acceptance owed Inc11–138.

Files changed (3 hero sites + journey harness + this report).
`inc138-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc138 landed locally (isolated tree, no push/merge/deploy):
hero fetchPriority — census zero fetchPriority, 5 eager imgs;
fetchPriority=high on cadet emblem, get-hired hero, HeroFilm poster,
logos excluded, Kids/ERG unedited; 0→3, journey 952/0, data
unchanged; tsc 0, changed ESLint 0, whole 112 identical Inc137,
build 558/558 config restored, smoke 19/0, prerender 17/0;
leak/gate NOT RUN ports 3120/3121 occupied, owed retry.
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–138."

## 5. Filed, not cured

Inc137 §5 remainder carried whole minus fetchPriority, minus
verified-stale 9-pages-metadata and global-error-main classes.
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing,
R-02, plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
