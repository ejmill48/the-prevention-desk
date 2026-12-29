# Implementation Report 158 — Viewport safe-area activation cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `d3c86c7`
(Increment 157, journey 1050/0) verified first-hand before any edit.
Inc157 §5 remainder (browser proof of framed sandbox behavior;
string-context/helper/computation dates filed with reason;
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing,
R-02, plate E1–E9 policy/Eric-gated) is not executable in this
lane and stays filed; this increment takes the next executable
class verified first-hand: viewport safe-area activation.
Local-only; no push/merge/deploy. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain
(416 objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids/teen surfaces
fenced unedited, seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand in source: `app/globals.css` carries **17
`env(safe-area-inset-bottom)` terms** (sticky CTA + spacer,
tutor/dispatch drawers and FABs, bottom sheets) written to clear
the iOS home indicator. The root viewport export (Increment 137)
declared only `themeColor`; the prerendered head read
`width=device-width, initial-scale=1` with **no
`viewport-fit=cover`** — and without it iOS resolves every
safe-area inset to 0, so all 17 padding terms were dead code and
fixed bottom surfaces sat on the home-indicator line. Second gap
in the same export: `globals.css` pins `:root { color-scheme:
dark }` for the carbon face, but no `color-scheme` meta stated
the scheme before CSS loads, leaving scrollbars, form controls,
and the pre-CSS canvas to the OS default on first paint.

## 2. Cure — two viewport fields, root layout only

`app/layout.tsx` viewport export gains `viewportFit: "cover"`
(activates the 17 existing inset terms exactly as written; no
CSS, copy, layout, or logic changed) and `colorScheme: "dark"`
(states the scheme the CSS already pins; no new color
introduced, themeColor untouched). No `maximumScale`/
`userScalable` restriction is introduced — pinch zoom stays
available. Exactly one viewport export estate-wide (root
layout); Kids/ERG surfaces unedited and inherit the same head.

Journey pins J-viewport-fit (+5, none weakened): cover present,
colorScheme matches CSS pin, 17 inset terms live, themeColor
intact with no zoom restriction, single export + Kids fence.

## 3. Verification (logs in `inc158-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1055/0** (+5 J-viewport-fit; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | ALL CHECKS PASSED |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc157 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **0 problems** |
| ESLint whole-estate | **112 problems**, same count as Inc157 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Prerendered head | `viewport-fit=cover` + `<meta name="color-scheme" content="dark">` on 457 prerendered pages; `_global-error` shell (own html, no layout) bare, filed |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only) —
safe-area behavior is source/prerender-reasoned, not
device-proven; the home-indicator clearance itself needs the
real-device pass. Slappy2 acceptance owed Inc11–158.

Files changed (layout, journey harness, this report).
`inc158-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc158 landed locally (isolated tree, no push/merge/deploy):
viewport safe-area activation cure — root viewport gains
viewportFit cover (17 env(safe-area-inset-bottom) terms in
globals.css were dead code without it; iOS resolved insets to 0)
+ colorScheme dark matching the CSS pin; no CSS/copy/layout
change, no zoom restriction; journey 1055/0, data unchanged;
tsc 0, changed ESLint 0, whole ESLint 112 same as Inc157, build
558/558 config restored, prerendered head carries both metas on
457 pages, smoke 19/0, prerender 17/0, leak/gate NOT RUN ports
3120/3121 occupied other-lane retry owed (Inc157 cleared both).
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–158."

## 5. Filed, not cured

Viewport class closed at source/prerender grain. Filed with
reason: `_global-error` shell carries no layout viewport
(error boundary renders its own html; adding metas there is a
separate surface decision); manifest `background_color`
#E8ECF0 (light) vs carbon `--paper` #0a0a0c splash mismatch —
visual identity, Eric/design-gated, not changed; landscape
side-notch insets (`safe-area-inset-left/right`) unused in CSS —
cover exposes edge content in landscape, needs device pass to
judge. Inc157 §5 remainder otherwise carried: browser proof of
framed sandbox behavior owed with the real-browser pass;
string-context/helper/computation dates filed. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02, plate
E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
