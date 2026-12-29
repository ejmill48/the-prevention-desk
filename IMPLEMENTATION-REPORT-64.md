# Implementation Report 64 — Auth controls gain name attributes (15 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `0a4074e`
(Increment 63) verified first-hand before any edit; tree clean apart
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

Inc63 filed: auth id-without-name. Census
(`inc64-logs/census-before.txt`, baseline HEAD bytes): **15 auth
controls carrying `id` with no `name`** — login email/password (2),
forgot-password email (1), reset-password password/confirm in both
form variants (4), signup birthMonth select, birthYear, name, email,
parentEmail, password, confirm, examDate (8). Signup checkbox groups
already carry `name="targets"`/`name="interests"`. All 15 are
controlled inputs in onSubmit-handled forms; labels already wired by
htmlFor, autoComplete tokens already present where applicable.

## 2. Cure — semantics only, visible copy unchanged

Each of the 15 controls gains `name` equal to its existing `id`
(standard form/autofill/password-manager semantics). No handler,
validation, copy, styling, or submission behavior changed; forms
remain controlled with onSubmit handlers.

Census after (`inc64-logs/census-after.txt`): **15/15 named,
name equals id, id-without-name 15 → 0** in the auth files.

## 3. Verification (logs in `inc64-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **583/0** (+5 J-auth-name census pins; none weakened) |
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
| check-site-map | 48 problems, log identical to Inc63 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new**, problem keys identical to Inc63 |

- Leak/gate probes ran from untracked copies in `inc64-logs/`
  differing from the Inc63 alternate-port copies only in port
  literals (3144–3147), avoiding parallel-lane servers; tracked
  scripts untouched.
- **No content bytes changed**: 235 files under `webapp/data/`,
  manifest SHA `9943d190…a32426d` identical before/after.
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–64.

Files changed (4 auth files + journey harness + this report).
`inc64-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc64 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes Dec 24 18:45 PST): 15 auth controls gain name=id,
journey 583/0, lint 21 zero-new, build 558 pages, data pin
unchanged; leak NO LEAKS + gate ALL POSTURES on alternate ports
3144–3147. Browser/device/screen-reader NOT TESTED; Slappy2
acceptance owed Inc11–64."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + WordGames typeless letter input (1) + grid
required-children + Kids selected/correct state, breadcrumb ol/li,
arrow glyphs, form error association, text-changing disclosure
toggles, success legacy tab rows + WellbeingW4Draft row, non-table
scroll wrappers, right/wrong closer + placed chips, SizeUp visited
chip, resume free-text expiry/end + legacy month values, Years-known,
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
