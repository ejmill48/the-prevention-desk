# Implementation Report 186 — Pre overflow-wrap cure (INC185-QA-01)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `c7b27eb`
(Increment 185, journey 1190/0) verified first-hand before any edit.
**Defect source:** Slappy2 Inc185 rerun 192/192, defect INC185-QA-01 —
mobile pre-wrap 64-hex overflow. Inc185's global `pre { white-space:
pre-wrap; }` gives an unbroken token no soft-wrap opportunity, so a
64-hex hash inside a pre still overflows narrow screens. **HOLD — no
blanket pass:** this cure is builder/QA-grain only until Slappy2
re-grades INC185-QA-01; Inc185 acceptance is not claimed by this
increment. Local-only; no push/merge/deploy. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk to
Dispatch dark, ERG quarantine fenced, Kids/teen surfaces fenced
unedited, seating/bank-of-record untouched.

## 1. Cure — minimal, 3/3 surfaces

One declaration added beside the Inc185 rule in `webapp/app/globals.css`:

```css
pre {
  overflow-wrap: anywhere;
}
```

All 3 pre surfaces verified first-hand (background packet inline
pre-wrap, inbox inline pre-wrap, resume export scoped `.resume-doc
pre`) — none sets `overflow-wrap` inline or scoped, so the global
declaration covers 3/3. No sizing, layout, copy, or behavior changes
beyond the break opportunity. Journey harness +5 J-pre-overflow
checks (selector stated, declaration present, Inc185 pre-wrap intact,
scoped resume rule intact, no fenced selector).

**Fixture supply:** `inc185-qa-01-fixture.html` (390px column, real
64-hex SHA-256 tokens, before/after) filed with the QA return and
placed in the Resource Catalog for Slappy2's re-grade.

## 2. Verification (logs in `inc186-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1195/0** (+5 J-pre-overflow; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc185 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems** (17e/95w), same as Inc185 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NO LEAKS FOUND** (static 8,731 files, served 168 responses; ports free, orphans cleaned) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** (16/16) |

**No content bytes changed**: diff is globals.css +16 / harness +17,
insertions only. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — the mobile
overflow cure itself is owed a real-browser/device pass at Slappy2's
re-grade. Slappy2 acceptance owed Inc11–186; INC185-QA-01 re-grade
owed specifically.

Files changed (globals.css, journey harness, this report).
`inc186-logs/` untracked, as prior increments.

## 3. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc186 landed locally (isolated tree, no push/merge/deploy):
pre overflow-wrap cure for INC185-QA-01 (Slappy2 Inc185 rerun 192/192
defect — 64-hex token overflowed mobile pre-wrap; overflow-wrap:
anywhere on the global pre rule, 3/3 surfaces); journey 1195/0, data
unchanged; tsc 0, ESLint whole 112 same, build 558/558 config
restored, smoke 19/0, prerender 17/0, leak NO LEAKS + gate ALL
POSTURES cleared at Inc186 HEAD. HOLD no blanket pass — Slappy2
re-grade of INC185-QA-01 owed; browser/device/screen-reader NOT
TESTED; acceptance owed Inc11–186."

## 4. Filed, not cured

Inc185 §5 remainder carried whole (browser proof, High Contrast,
touch/hybrid/sticky-hover, autofill, native-control, caption,
invalid-state, placeholder, disclosure, disabled-state,
textarea-resize, form-control font, media aspect, embedded-content,
fieldset-shrink, cursor, label cursor, figure margin, table
border-collapse, blockquote margin, pre-wrap passes; design-gated and
policy/Eric-gated items as filed there). Nothing in that remainder is
advanced by this increment.
