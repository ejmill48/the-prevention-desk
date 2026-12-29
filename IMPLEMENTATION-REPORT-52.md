# Implementation Report 52 — Scrollable data-table regions named and keyboard-focusable (5 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `00cbb52`
(Increment 51) verified first-hand before any edit; tree clean apart
from preserved untracked items (SLAPPY2-ACCEPTANCE/, inc11-logs/,
incoming/increment-12-inc03r2-bank/ gate-rejected untouched, prior
inc*-logs/). Local commit only — no push, no merge, no deploy, no
spend, no deletions, no permission changes.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain, pricing DEFERRED (nothing re-priced),
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced (HM_AWARENESS-M2-L02, 5 items, not rewritten), FO1 70 governs /
165 candidate only, original-pool gate closed, Kids Corner entangled
filed not executed (move NOT made), journey-audit F2/F3 untouched
(Eric/policy), seating/bank-of-record untouched, heading-order 13 /
site-map 48 / lint-21 / brand 404 / contrast untouched (filed, not
guessed).

## 1. Audit — reproduced first

Candidates checked and found already cured or fenced, not re-worked:
identity-input autocomplete (18/18 email/password/name inputs carry a
token; recipient/member `off` intentional), ignored `aria-label` on
generic divs (5 sites, all Kids-fenced), iframe titles (4/4), positive
tabindex (0), dangling label/aria refs (0), `href="#"` (0).

Defect class cured: source census of every `<table>` in `app/` +
`components/` (`inc52-logs/census.py`, `census-before.txt` from
baseline HEAD bytes): **7 tables — 5 data tables** (th `scope`/thead,
Inc47) **and 2 WordGames grids** (aria-label named, input cells,
filed grid semantics untouched). All 5 data tables sit in
`overflowX: "auto"` scroll wrappers that were **neither named nor
keyboard-focusable (0/5 named region, 0/5 tabIndex)** and the tables
themselves carry no caption/aria-label — a keyboard-only learner
cannot scroll the region when it overflows at narrow widths, and a
screen-reader learner entering the table gets no name for what it is
(WCAG 2.1.1 Keyboard / 1.3.1 Info and Relationships; axe
scrollable-region-focusable practice).

Fresh production build at baseline (GATE_ENABLED=0, exit 0, 558
pages, BOUNDARIES HOLD) + 130-face headless probe
(`inc52-logs/playwright-before.log`, playwright-core + headless
Chrome 159, signed-out, 0 page errors): **5 data tables render at
initial signed-out render on 2 faces** (library/posters 4,
practicals 1), **0 of 5** with a named/focusable wrapper in the live
DOM. The remaining source sites are route- or interaction-gated at
signed-out initial render (dev/benchmark 404s without dev routes;
RookiePackRuns/LabRookieRuns study cards are hydration/interaction
gated).

## 2. Cure — semantics only, visible copy unchanged

Each of the **5 wrappers** gained `role="region"`, an `aria-label`
reusing existing on-page copy, and `tabIndex={0}` (the named-region
scroll pattern; the table inside stays unnamed to avoid duplicate
announcement): practicals "Which desks test hands-on" (its h2),
posters `poster.title` (each poster's h2, rendered 4×), benchmark
"Lookup Benchmark — machinery preview" (its h1), LabRookieRuns
"SC-1 · The Family Card — study first" (its status line),
RookiePackRuns `${cardLabel} · ${cardTitle} — study first` (its
status line). No style, class, handler, table content or visible
copy changed: strip-verify (`inc52-logs/strip-verify.txt`) proves
removing the inserted attributes restores baseline HEAD bytes exactly
in all 5 files. Census after (`inc52-logs/census-after.txt`):
**5/5 named region, 5/5 focusable**, WordGames grids untouched.

After (fresh production build, same probe,
`inc52-logs/playwright-after.log`): 130 faces, **0 page errors**;
rendered data tables 5, all 5 wrappers now `role="region"` with the
expected labels ("Numbers That Fail Inspections", "Hot Work
Numbers", "Egress Essentials", "Extinguisher Basics", "Which desks
test hands-on") and `tabindex="0"`. Field-by-field diff
(`inc52-logs/playwright-diff.txt`): exactly 2 faces changed, both in
`tableRegions` only — body text, metadata SHA, HTTP status, title,
heading skips (13 filed), dup ids, dangling refs, empty names,
unlabeled controls, img alt, tokens, h1 count, mains, nav landmark
names, pressed buttons, button types and blank-link announcements —
**identical on all 130 faces** before/after. Probe port 3198 clear
after.

## 3. Verification (logs in `inc52-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **523/0** (+5 J-table-regions, incl. census pin 5/5 named+focusable; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, all contracts |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (168 served responses; port-remapped copy 3212 — shipped port 3120 held by another lane's server, script unmodified) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (port-remapped copy 3213–3215 — 3121–3123 likewise held, script unmodified) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, problem set identical to Inc51 (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after).
- Orphan next-servers from this increment's port-remapped probes
  (3212–3215) killed, ports clear; the other lane's 3120–3123
  servers untouched.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as
  such). Signed-in render NOT TESTED (signed-out census).
  Independent acceptance (Slappy2) still owed for Increments 11–52
  (Inc11 payloads PASS / Build-Journey HOLD as recorded).

Files changed (5 source files + journey harness + this report).
`inc52-logs/` untracked, as prior increments.

## 4. Filed, not cured

- Other scrollable wrappers outside the data-table class: lesson
  body, assembly-observation, InspectionGame scene, SignInFilmPopup,
  WordGames grids, and CSS-class scrollers (certbar, ob-deck,
  ob-rubric-wrap, fc-face) — unchanged; whether each needs a named
  focusable region is a per-surface call, not guessed here.
- `right`/`wrong` closer buttons and LabSequencer `placed` chips:
  disabled post-answer/placed state; pressed exposure for a locked
  answer is a design call, not guessed.
- SizeUp visited-side chip (Inc48): unchanged, needs visited-vs-
  current design call.
- WordGames crossword/word-search tables and Kids
  grid/list required-children, Kids `is-correct`/`is-checked`/
  `is-found` selected/correct state, Kids generic-div aria-labels
  (5): unchanged, Kids surfaces untouched by this lane's fence.
- Dynamic-route titles (4), heading-order skips (13 faces),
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
