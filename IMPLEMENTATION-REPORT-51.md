# Implementation Report 51 — New-tab links announce the new tab (14 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `46f8a58`
(Increment 50) verified first-hand before any edit; tree clean apart
from preserved untracked items (SLAPPY2-ACCEPTANCE/, inc11-logs/,
incoming/increment-12-inc03r2-bank/ gate-rejected untouched, prior
inc*-logs/). Local commit only — no push, no merge, no deploy, no
spend, no deletions, no permission changes.
This increment executes the Increment 50 §4 filing: 14
`target="_blank"` links that announce no new tab. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons at their own grains, never collapsed),
pricing DEFERRED (nothing re-priced), scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced (HM_AWARENESS-M2-L02,
5 items, not rewritten), FO1 70 governs / 165 candidate only,
original-pool gate closed, Kids Corner entangled filed not executed
(move NOT made), journey-audit F2/F3 untouched (Eric/policy),
seating/bank-of-record untouched, heading-order 13 / site-map 48 /
lint-21 / brand 404 / contrast untouched (filed, not guessed).

## 1. Audit — reproduced first

Source census of every `target="_blank"` anchor in `app/` +
`components/` (`inc51-logs/census.py`, `census-before.txt` from
baseline HEAD bytes): **14 anchors, 0 announcing the new tab, 14
silent**; all 14 carry `rel` noopener/noreferrer, so opener
isolation was never the defect — only the missing announcement
(WCAG 3.2.5 / G200 practice: warn before a change of context). 13
are content-named (source/citation/edition links); 1 is
aria-label-named (SocialFollow chips, rendered 6×). No
`window.open` call sites exist in app/components, so the 14 are the
whole new-context surface.

Fresh production build at baseline (GATE_ENABLED=0, exit 0, 558
pages, BOUNDARIES HOLD) + 130-face headless probe
(`inc51-logs/playwright-before.log`, playwright-core + headless
Chrome 159, signed-out, 0 page errors): **28 new-tab links render
at initial signed-out render on 5 faces** (maps 14, home 6 social
chips, edition-checker 5, dump-vs-desk 2, cert/hazmat-awareness/
test-day 1), **0 of 28 announcing** in the live DOM accessible
name. The remaining source sites are interaction- or route-gated
at signed-out initial render (field-mode state pages, citation
chips, inspection game, AskTheDesk, field-mode drills).

## 2. Cure — semantics only, visible copy unchanged

`(opens in new tab)` added to the accessible name at the **14
sites**: 13 content-named links gained
`<span className="sr-only">(opens in new tab)</span>` (the existing
`.sr-only` utility from Increment 18; no new CSS), and the
aria-label-named SocialFollow chip carries the suffix inside its
`aria-label` template, since a content span would be overridden by
the label. No href, rel, class, handler or visible copy changed:
strip-verify (`inc51-logs/strip-verify.txt`) proves removing the
inserted lines/suffix restores baseline HEAD bytes exactly in all
10 files. Census after (`inc51-logs/census-after.txt`): **14/14
announcing, 0 silent**, rel intact 14/14.

After (fresh production build, same probe,
`inc51-logs/playwright-after.log`): 130 faces, **0 page errors**;
rendered new-tab links 28, suffix present in the accessible name
(slice-truncated at 60 chars in the probe field for long source
names; full-name presence proven by the face-text strip check
below). Field-by-field diff (`inc51-logs/playwright-diff.txt`):
exactly 5 faces changed — home in `blankLinks` only (aria-label
suffix, body text identical); the other 4 in `len`/`sha`/
`blankLinks`, where body-text length grew by exactly 19 chars per
rendered link (the clipped sr-only suffix is in `innerText`) and
stripping `(opens in new tab)` restores the before face text
byte-exact on all 4 — no other visible-text change. Metadata SHA,
HTTP status, title, heading skips (13 filed), dup ids, dangling
refs, empty names, unlabeled controls, img alt, tokens, h1 count,
mains, nav landmark names, pressed buttons and button types —
**identical on all 130 faces** before/after. Probe port 3197 clear
after.

## 3. Verification (logs in `inc51-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **518/0** (+5 J-blank-links, incl. census pin 14/14 announcing and rel 14/14; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS 48/48 contracts |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (168 served responses; port-remapped copy 3202 — shipped port 3120 held by another lane's server, script unmodified) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (port-remapped copy 3203–3205 — 3121–3123 likewise held, script unmodified) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, problem set identical to Inc50 (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after).
- Orphan next-servers from this increment's port-remapped probes
  (3202–3205) killed, ports clear; the other lane's 3120–3123
  servers untouched.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as
  such). Signed-in render NOT TESTED (signed-out census).
  Independent acceptance (Slappy2) still owed for Increments 11–51
  (Inc11 payloads PASS / Build-Journey HOLD as recorded).

Files changed (10 source files + journey harness + this report).
`inc51-logs/` untracked, as prior increments.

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
