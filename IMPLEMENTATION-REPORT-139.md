# Implementation Report 139 — Iframe referrerPolicy cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `fa35cb3`
(Increment 138, journey 952/0) verified first-hand before any edit.
Eric direct yes Dec 25, 2026 11:03 PST, exact scope: verify
fa35cb3, fresh census (Kids/ERG fenced), local-only cure of the
remainder, build/ESLint, leak/gate retry if ports 3120/3121 free,
centralize report + Secretary. No push/merge/deploy. Class from
Inc137 §5 filed remainder ("iframe sandbox/referrerPolicy"),
verified first-hand before curing. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner
entangled filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census, Kids/ERG fenced (`inc139-logs/census-before.txt`):
exactly **4** `<iframe>` estate-wide in-scope, all same-origin src
(lesson player `/canonical-bodies/…`, cedar-hall demo,
panel-evidence-lab frame, engines FI1 page), **zero**
`referrerPolicy`, **zero** `sandbox`. Without an explicit policy
the browser default decides what referrer the framed document
receives; the framed surfaces are same-origin Desk content, so
`same-origin` pins the intended boundary with no behavior change
for these srcs and no referrer if a src ever moves cross-origin.
`sandbox` deliberately NOT added: lesson-player bodies are
scripted same-origin content; an allow-scripts+allow-same-origin
sandbox would be cosmetic, and tighter tokens risk breaking
player state — filed, not guessed.

## 2. Cure — referrerPolicy on every iframe

- `referrerPolicy="same-origin"` added beside existing
  `loading="lazy"` on all 4 iframes:
  `app/academies/[lessonId]/page.tsx`,
  `app/academies/guided-practice/cedar-hall/page.tsx`,
  `app/academies/guided-practice/panel-evidence-lab/page.tsx`,
  `app/academies/engines/page.tsx`.
- No src/title/style/copy change; Kids/ERG files unedited.
- Journey pins J-iframe-referrer (+5, none weakened): four sites,
  exactly 4/4 iframes policied estate-wide, zero in Kids/ERG.
- Built HTML carries `referrerPolicy="same-origin"` on cedar-hall,
  panel-evidence-lab, engines, and lesson pages (verified in
  `.next/server/app/academies/*.html`).

Census after (`inc139-logs/census-after.txt`): referrerPolicy
**0 → 4**, iframes 4/4 covered.

## 3. Verification (logs in `inc139-logs/`)

| Check | Result |
|---|---|
| Journey battery | **957/0** (+5 J-iframe-referrer; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc138 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (5 files) |
| ESLint whole-estate | **112 problems, log identical to Inc138** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied** other-lane, not killed; owed port-free retry |
| Gate posture probe | **NOT RUN — port 3121 occupied** other-lane, not killed; owed port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/`.
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, HTTP-probe evidence only). Slappy2 acceptance
  owed Inc11–139.

Files changed (4 iframe sites + journey harness + this report).
`inc139-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc139 landed locally (isolated tree, no push/merge/deploy):
iframe referrerPolicy — census 4 iframes all same-origin, zero
policy; referrerPolicy=same-origin on lesson player, cedar-hall,
panel-evidence-lab, engines, sandbox filed not guessed, Kids/ERG
unedited; 0→4, journey 957/0, data unchanged; tsc 0, changed
ESLint 0, whole 112 identical Inc138, build 558/558 config
restored, smoke 19/0, prerender 17/0; leak/gate NOT RUN ports
3120/3121 occupied, owed retry. Browser/device/screen-reader
NOT TESTED; Slappy2 owed Inc11–139."

## 5. Filed, not cured

Inc137 §5 remainder carried whole minus fetchPriority (Inc138),
minus iframe referrerPolicy (this increment), minus verified-stale
9-pages-metadata and global-error-main classes; iframe sandbox
tokens filed (scripted same-origin players, needs design pass).
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing,
R-02, plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
