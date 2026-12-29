# Implementation Report 50 — Typeless buttons cured (implicit-submit default removed, 55 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `4cbc82c`
(Increment 49) verified first-hand before any edit; tree clean apart
from preserved untracked items (SLAPPY2-ACCEPTANCE/, inc11-logs/,
incoming/increment-12-inc03r2-bank/ gate-rejected untouched, prior
inc*-logs/). Local commit only — no push, no merge, no deploy, no
spend, no deletions, no permission changes.
This increment executes the Increment 49 §4 filing: 55 buttons
without a `type` attribute, filed then because none was proven
inside a form. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain, pricing DEFERRED
(nothing re-priced), scoredSimulationEligible:false, Talk to
Dispatch dark, ERG quarantine fenced (HM_AWARENESS-M2-L02, 5 items,
not rewritten), FO1 70 governs / 165 candidate only, original-pool
gate closed, Kids Corner entangled filed not executed (move NOT
made), journey-audit F2/F3 untouched (Eric/policy), seating/
bank-of-record untouched, heading-order 13 / site-map 48 / lint-21 /
brand 404 / contrast untouched (filed, not guessed).

## 1. Audit — reproduced first

Brace-aware source census of every `<button>` in `app/` +
`components/` (`inc50-logs/census.py`, `census-before.txt` from
baseline HEAD bytes): **762 buttons — 681 `type="button"`,
26 `type="submit"`, 55 typeless**. All 55 typeless carry an
`onClick` handler (55/55), none sits in a file containing a
`<form>` (0/55), and the components' only parent pages
(daily-board, ibc quiz/test, inspection scenario, lab casebook /
clear-path / fix-the-work / mark-stem / right-hospital) plus the
root layout and both error faces are likewise form-free — so none
is a form submit today, and none relies on submit behavior. The 55
span 10 files: TgClearPath 10, DailyBoardGame 9, TgFixWork 9,
TgCasebook 8, TgRightHospital 6, TgMarkStem 5, InspectionRunner 4,
IbcQuiz 2, app/error 1, app/global-error 1.

The defect: a typeless `<button>` defaults to `type="submit"` in
HTML. It is inert only while no ancestor form exists; nesting any
of these controls in a form later (a filter form, a settings card)
would silently turn a game/board click into a form submission and
page reload. The tree's established pattern is already explicit
type everywhere else (707/762).

Fresh production build at baseline (GATE_ENABLED=0, exit 0, 558
pages, BOUNDARIES HOLD) + 130-face headless probe
(`inc50-logs/playwright-before.log`, playwright-core + headless
Chrome 159, signed-out, 0 page errors): **16 typeless buttons
render at initial signed-out render on 3 faces** (lab/casebook 12,
lab/right-hospital 3, lab/fix-the-work 1), every one reporting
`typeProp=submit` with `inForm=false` in the live DOM — the
implicit-submit default reproduced rendered, not just in source.
The remaining 39 are interaction- or route-gated at signed-out
initial render.

## 2. Cure — semantics only, no copy invented

`type="button"` added at the **55 sites**, immediately after
`<button`. No class, handler, copy or layout changed: the diff is
exactly 55 insertions of `type="button"` (with its separating
space) and nothing else, verified mechanically per file
(`inc50-logs/strip-verify.txt`). Census after
(`inc50-logs/census-after.txt`): 762 buttons, **0 typeless** —
736 `type="button"` / 26 `type="submit"`; the 26 genuine form
submits are untouched. Because no cured control is inside a form,
the change is a provable no-op today; it only removes the
implicit-submit trap if one is ever nested in a form.

After (fresh production build, same probe,
`inc50-logs/playwright-after.log`): 130 faces, **0 page errors**;
typeless rendered buttons **16 → 0**. Field-by-field diff
(`inc50-logs/playwright-diff.txt`): exactly 3 faces changed, only
in `typelessBtns`/`buttonTypes` (casebook NONE 12 → button 14,
fix-the-work NONE 1 → button 3, right-hospital NONE 3 → button 5);
body-text SHA-256, metadata SHA, HTTP status, title, heading skips
(13 filed), dup ids, dangling refs, empty names, unlabeled
controls, img alt, tokens, h1 count, mains, nav landmark names and
rendered pressed buttons — **identical on all 130 faces**
before/after. Probe port 3197 clear after.

## 3. Verification (logs in `inc50-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **513/0** (+5 J-button-type, incl. estate census pin 762/0 and 736/26 split; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS 48/48 contracts |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (168 served responses; port-remapped copy 3198 — shipped port 3120 held by another lane's server, script unmodified) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (port-remapped copy 3199–3201 — 3121–3123 likewise held, script unmodified) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, byte-identical problem set to Inc49 (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after).
- Orphan next-servers from this increment's port-remapped probes
  (3198–3201) killed, ports clear; the other lane's 3120–3123
  servers untouched.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as
  such). Signed-in render NOT TESTED (signed-out census).
  Independent acceptance (Slappy2) still owed for Increments 11–50
  (Inc11 payloads PASS / Build-Journey HOLD as recorded).

Files changed (10 source files + journey harness + this report).
`inc50-logs/` untracked, as prior increments.

## 4. Filed, not cured

- `right`/`wrong` closer buttons (ErgWalk, GateCircuit, LabLabeling,
  LabSequencer, TgMarkStem autopsy) and LabSequencer `placed`
  chips: disabled post-answer/placed state; whether pressed is the
  right exposure for a locked answer is a design call, not guessed.
- SizeUp visited-side chip (Inc48): unchanged, needs visited-vs-
  current design call.
- WordGames crossword/word-search tables and Kids
  grid/list required-children, Kids `is-correct`/`is-checked`/
  `is-found` selected/correct state: unchanged, Kids surfaces
  untouched by this lane's fence.
- `target="_blank"` links (14 source sites, all carrying
  `rel` noopener/noreferrer) still announce no new tab;
  dynamic-route titles (4), heading-order skips (13 faces),
  honeypot `input[name=website]`, signed-in first-render branches:
  unchanged, filed.
- Residual 48 site-map problems, duplicate-path door pairs
  (`/profile`, `/library`), 50 retained section labels (Inc39),
  lint remainder 21, button-boundary contrast / red-token conflict
  (#B3271E vs #C1272D) and brand-image 404s: unchanged,
  Eric/design/product scope. Kids Corner move/root, F2/F3, seating /
  bank-of-record, pricing, R-02, plate E1–E9: policy/Eric-gated,
  not executed.

## 5. Holds

SME 0/152 tree · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed · pricing DEFERRED, nothing
re-priced · Kids Corner entangled filed not executed, move not made ·
F2/F3 filed uncured · untracked tree items preserved unstaged ·
no push/merge/deploy; this tree's HEAD is local-only.
