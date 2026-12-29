# Implementation Report 161 — Prefers-contrast support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `fc3b2e0`
(Increment 160, journey 1065/0) verified first-hand before any edit.
Inc160 §5 remainder (browser proof incl. forced root-layout crash
and a real High Contrast pass; manifest splash color and landscape
insets design/device-gated; string/helper/computation dates filed;
decorative scene/plate palette remapping design-gated; Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02, plate
E1–E9 policy/Eric-gated) is not executable in this lane and stays
filed. This increment takes the next executable class verified
first-hand: prefers-contrast support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: `prefers-contrast` occurs **zero** times
estate-wide (app, components, lib, globals.css, scripts). A user
who explicitly asks the OS for more contrast therefore received
the standard palette unchanged. Measured weakest points on the
carbon ground (`--paper` #0a0a0c, `--surface` #14151a):

1. **Borders** — `--line` #2b2d34 measures **1.44:1** on `--paper`
   (57 `var(--line)` uses in globals.css: card, field, tab, and
   divider boundaries were near-invisible to a more-contrast user).
2. **Secondary text** — `--slate` #9ba1ac measures 7.62:1 on
   `--paper` / 7.02:1 on `--surface` (76 uses, much of it small
   text); `--body`/`--ink-soft` #cfcbc2 measure 12.22:1.
3. **Placeholders** — no author `::placeholder` rule anywhere;
   placeholders took the UA's dimmed default.
4. **Disabled dimming** — `.btn:disabled` opacity .7,
   `.gbtn:disabled` .65, `.labmode:disabled` .55, `.btn-wait` .5
   stack further dimming on already-muted controls; focus outline
   is 3px.

Filed with reason, not cured here: `prefers-contrast: less` (no
evidence of demand; softening is a design call), per-track accent
re-mapping (design-gated), and the Inc160 §5 remainder above.

## 2. Cure — one media-scoped block, globals.css only

A single `@media (prefers-contrast: more)` block appended to
`app/globals.css`. Token bumps inside the query lift every
consumer at once: `--line` → #5a5e6a (**3.06:1** on `--paper`),
`--slate` → #c9ced8 (**12.53:1** / 11.55:1), `--body` and
`--ink-soft` → #ece9e2 (**16.31:1**). Placeholders are stated at
full opacity in the lifted slate; disabled/wait opacity is
floored at .85 (state still reads via cursor and aria); the
`:focus-visible` outline thickens to 4px. Normal-mode rendering
is byte-for-byte the prior cascade outside the media query; no
copy, layout, logic, or content changed.

Journey pins J-prefers-contrast (+5, none weakened): exactly one
block; border/secondary tokens lift with normal tokens intact;
body tokens lift; placeholder full-opacity; disabled floor plus
focus thickening.

## 3. Verification (logs in `inc161-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1070/0** (+5 J-prefers-contrast; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | ALL CHECKS PASSED |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc160 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **0 problems** |
| ESLint whole-estate | **112 problems**, same count as Inc160 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (static scan 8,727 files ran; Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — contrast
ratios are computed from token values; a real more-contrast pass
is owed with the real-browser pass. Slappy2 acceptance owed
Inc11–161.

Files changed (globals.css, journey harness, this report).
`inc161-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc161 landed locally (isolated tree, no push/merge/deploy):
prefers-contrast support cure — zero prefers-contrast rules
estate-wide, so an explicit more-contrast request got the standard
palette (--line borders 1.44:1 on paper, 57 uses; slate secondary
7.62:1; placeholders UA-dimmed; disabled opacity .55–.7); one
media-scoped block lifts tokens (--line 3.06:1, --slate 12.53:1,
--body 16.31:1), states placeholders full-opacity, floors disabled
opacity at .85, thickens focus to 4px, normal mode untouched;
journey 1070/0, data unchanged; tsc 0, changed ESLint 0, whole
ESLint 112 same as Inc160, build 558/558 config restored, smoke
19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121 occupied
other-lane retry owed (Inc157 cleared both). Browser/device/
screen-reader NOT TESTED; Slappy2 owed Inc11–161."

## 5. Filed, not cured

Prefers-contrast class closed at source/build grain for the
token/placeholder/disabled/focus surfaces above. Inc160 §5
remainder otherwise carried: browser proof of framed sandbox
behavior, a forced root-layout crash, a real High Contrast pass,
and now a real more-contrast pass owed with the real-browser
pass; manifest `background_color` #E8ECF0 vs carbon `--paper`
splash mismatch — visual identity, Eric/design-gated; landscape
side-notch insets unused — device pass to judge;
string-context/helper/computation dates filed; decorative
scene/plate palette remapping and `prefers-contrast: less`
design-gated. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
