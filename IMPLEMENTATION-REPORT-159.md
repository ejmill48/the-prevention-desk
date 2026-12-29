# Implementation Report 159 — Global-error shell head parity cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `76f1cbb`
(Increment 158, journey 1055/0) verified first-hand before any edit.
Inc158 §5 remainder (browser proof; manifest splash color and
landscape insets design/device-gated; string/helper/computation
dates filed; Kids Corner move/root, F2/F3, seating/bank-of-record,
pricing, R-02, plate E1–E9 policy/Eric-gated) is not executable in
this lane and stays filed, except the one item Inc158 filed as a
separate surface: the `_global-error` shell head. This increment
takes that class, verified first-hand. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand in source: exactly two `<html>` shells estate-wide
— root `app/layout.tsx` and `app/global-error.tsx`. The global
boundary replaces the root layout when it fires (root-layout crash),
so it inherits no head at all: the file carried **no `<head>`, no
document title, no viewport meta, no color-scheme, no theme-color**.
Consequences on the crash page itself: tab/screen-reader announced
the URL instead of a title; mobile rendered at desktop width
zoomed out (no viewport); light browser chrome framed a dark page
(body `#111111`, no color-scheme/theme-color stated). Inc158 cured
viewport/colorScheme on the root layout; the one shell that bypasses
that layout kept none of it.

## 2. Cure — head parity, global-error only

`app/global-error.tsx` gains a `<head>` whose values match the root
layout exactly: title "That page hit a snag — The Prevention Desk"
(page heading + brand, no new copy claim), viewport
`width=device-width, initial-scale=1, viewport-fit=cover`,
`color-scheme: dark`, `theme-color: #B3271E` (root themeColor). No
body copy, layout, style, or logic changed; reporting and focus
behavior untouched; no `maximum-scale`/`user-scalable` restriction
introduced — pinch zoom stays available.

Journey pins J-global-error-head (+5, none weakened): title present,
viewport with cover, color-scheme matches root, theme-color matches
root exactly, no zoom restriction + single shell/lang intact.

## 3. Verification (logs in `inc159-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1060/0** (+5 J-global-error-head; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | ALL CHECKS PASSED |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc158 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **0 problems** |
| ESLint whole-estate | **112 problems**, same count as Inc158 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — crash-shell
head behavior is source/build-reasoned; forcing a root-layout crash
in a real browser is owed with the real-browser pass. Slappy2
acceptance owed Inc11–159.

Files changed (global-error, journey harness, this report).
`inc159-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc159 landed locally (isolated tree, no push/merge/deploy):
global-error shell head parity cure — the crash shell that replaces
the root layout carried no head at all (no title, viewport,
color-scheme, or theme-color); head added matching root layout
exactly (title from heading+brand, viewport-fit cover, dark,
#B3271E), body copy/layout/logic unchanged, no zoom restriction;
journey 1060/0, data unchanged; tsc 0, changed ESLint 0, whole
ESLint 112 same as Inc158, build 558/558 config restored, smoke
19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121 occupied
other-lane retry owed (Inc157 cleared both). Browser/device/
screen-reader NOT TESTED; Slappy2 owed Inc11–159."

## 5. Filed, not cured

Crash-shell head class closed at source/build grain. Inc158 §5
remainder otherwise carried: browser proof of framed sandbox
behavior and a forced root-layout crash owed with the real-browser
pass; manifest `background_color` #E8ECF0 vs carbon `--paper`
splash mismatch — visual identity, Eric/design-gated; landscape
side-notch insets unused — device pass to judge; string-context/
helper/computation dates filed. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9: policy/
Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
