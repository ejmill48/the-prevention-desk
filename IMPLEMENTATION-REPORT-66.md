# Implementation Report 66 — Auth form-error association (4 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `3000417`
(Increment 65) verified first-hand before any edit; tree clean apart
from preserved untracked items. Authorization: Eric Row 21 yes
Dec 24, 2026 18:45 PST, verbatim "Row 21: Yes — Inc60 runs in the
isolated tree." (relayed Slappy), Inc61+ scope. Local commit only —
no push, no merge, no deploy, no spend, no deletions, no permission
changes. Row 2 acceptance packages lane separate, not collided with.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, original-pool gate closed, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Inc65 filed: form error association. Census
(`inc66-logs/census-before.txt`, baseline HEAD bytes): **4 bare
`<p className="form-error">{error}</p>` sites estate-wide** — login,
forgot-password, reset-password (live form), DeleteAccount. None
carried an id, `role="alert"`, or any field association; the fields
they describe carried no `aria-invalid`/`aria-describedby`. Signup
already alerts and focuses its error, untouched.

## 2. Cure — semantics only, visible copy unchanged

Each error gains a stable id (`login-error`,
`forgot-password-error`, `reset-password-error`,
`delete-account-error`) and `role="alert"`. Its field(s) gain
conditional `aria-invalid={error ? true : undefined}` and
`aria-describedby={error ? "<id>" : undefined}` — login email +
password, forgot email, reset password + confirm (live form only;
the checking branch untouched), delete-confirm email. No handler,
validation, copy, styling, or behavior changed.

Census after (`inc66-logs/census-after.txt`): **bare form-error
estate 4 → 0**. The Inc60 journey pin J-hint-describedby.1, which
counted aria-describedby estate-wide, is superseded in place
10 → 16 (the 6 new associations; strengthened, not weakened).

## 3. Verification (logs in `inc66-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **593/0** (+5 J-auth-error-association census pins; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 |
| Delivery leak probe | **NO LEAKS FOUND** |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** |
| check-site-map | 48 problems, log identical to Inc65 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new**, problem keys identical to Inc65 |

- First build attempt OOM-killed under parallel-lane memory pressure
  (compiled, died generating pages); retry with capped heap
  (`--max-old-space-size=1536`) exit 0, 558/558.
- Leak/gate probes ran from untracked copies in `inc66-logs/`
  differing from the Inc65 alternate-port copies only in port
  literals (3154–3157), avoiding parallel-lane servers; tracked
  scripts untouched.
- ESLint run in three chunks (app/components/lib) with a capped
  heap — combined 21 (17E/4W), keys identical to Inc65.
- **No content bytes changed**: 235 files under `webapp/data/`,
  manifest SHA `9943d190…a32426d` identical before/after.
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–66.

Files changed (4 form files + journey harness + this report).
`inc66-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc66 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes Dec 24 18:45 PST): auth form-errors gain alert +
field association at 4 sites, bare form-error estate 4→0, journey
593/0, lint 21 zero-new, build 558 pages, data pin unchanged; leak
NO LEAKS + gate ALL POSTURES on alternate ports 3154–3157.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–66."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
breadcrumb ol/li, arrow glyphs, text-changing disclosure toggles,
success legacy tab rows + WellbeingW4Draft row, non-table scroll
wrappers, right/wrong closer + placed chips, SizeUp visited chip,
resume free-text expiry/end + legacy month values, Years-known,
credential inputMode, City-State/signature/prior-names/reviewer-name
purpose tokens, Phone-or-email fields, dynamic-route titles,
heading-order skips (13), site-map 48, lint remainder 21, red-token
conflict (#B3271E vs #C1272D), brand-image 404s, contrast: unchanged,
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
