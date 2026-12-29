# Implementation Report 53 — Wellbeing section tab row announces the current page (17 callers)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `73070c1`
(Increment 52) verified first-hand before any edit; tree clean apart
from preserved untracked items (SLAPPY2-ACCEPTANCE/, inc11-logs/,
incoming/increment-12-inc03r2-bank/ gate-rejected untouched, prior
inc*-logs/). Local commit only — no push, no merge, no deploy, no
spend, no deletions, no permission changes.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED (nothing re-priced),
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced (HM_AWARENESS-M2-L02, 5 items, not rewritten), FO1 70 governs /
165 candidate only, original-pool gate closed, Kids Corner entangled
filed not executed (move NOT made), journey-audit F2/F3 untouched
(Eric/policy), seating/bank-of-record untouched, heading-order 13 /
site-map 48 / lint-21 / brand 404 / contrast untouched (filed, not
guessed).

## 1. Audit — reproduced first

Candidates checked and found already cured or fenced, not re-worked:
disclosure `aria-expanded` (8 sites; remaining toggles change their
button text — Fact sheet/Hide, Reveal/Hide answers, Zoom in/out — or
reveal a `role="alert"`/`role="note"` on a Buy/Give attempt, where
expanded would misstate the control), progress bars (2 proper
`role="progressbar"`; QuizEngine timerbar and GuidedBreathing bar
`aria-hidden` with text equivalents; domain bars carry adjacent
`correct/total · pct%` text; BottleGame gauge carries psi status
text), details/summary (33/32, the one apparent gap is a comment),
dialogs (3, all labelled), breadcrumb rows (all `nav
aria-label="Breadcrumb"` with `aria-current` span), Main tab row and
hiring-road stage row (both already `aria-current`), nav landmarks
(all labelled in the 130-face census), positive tabindex (0),
`href="#"` (0), iframe titles (4/4), decorative SVG (the 2 home
glyphs sit inside `aria-hidden` parents), invalid ARIA
attributes/roles (none — full census), `role="presentation"` (5, all
`aria-hidden` glyphs).

Defect class cured: source census of every `.tabs` section tab row
(`inc53-logs/census.py`, `census-before.txt` from baseline HEAD
bytes): **10 rows estate-wide** — Main (ChromeNav, `aria-current`
via `isCurrent`), The Road In stage rooms (`aria-current` on the
current stage), **Mental Health Debriefing — pages (WellbeingTabs,
16 tabs, no `aria-current` anywhere in the component, 17 callers
passing nothing)**, 6 Set Yourself Up for Success rows, and the
WellbeingW4Draft row. The designed current-location cue already
exists in CSS — `.tabs .tab[aria-current="page"]` (ember background
+ amber ring, FIX-16/NAV-2) — but never fired on the wellbeing row:
a screen-reader learner got no current-page announcement from the
row, and a sighted learner got no visual distinction either (every
tab rendered ink `rgb(13, 14, 17)`).

Scope ruling from the rendered before-probe: the 6 success faces
answer **HTTP 404** signed-out — `next.config.ts` permanent-redirects
`/profession/success` → `/profile/success` and the canonical
`app/profile/success` tree is absent in the isolated copy (Inc40
mirrorGap / success old-tree class). Those rows are non-served legacy
and are **filed unchanged, not cured**. The W4Draft row is a staged
draft whose page is not among its 3 tabs — correctly no current,
filed unchanged.

Fresh production build at baseline (GATE_ENABLED=0, exit 0, 558
pages, BOUNDARIES HOLD) + 130-face headless probe
(`inc53-logs/playwright-before.log`, playwright-core + headless
Chrome 159, signed-out, 0 page errors): **16 wellbeing faces render
the 16-link tab row, self link present in the row 16/16,
`aria-current` on 0/16**.

## 2. Cure — semantics only, visible copy unchanged

`WellbeingTabs` gained an optional `current` prop; the matching tab
renders `aria-current="page"`, all others render no attribute. All
**17 callers** pass their route (16 exact routes; the
todays-briefing/[slug] article passes its parent tab
`/profession/wellbeing/todays-briefing`, the ChromeNav prefix-match
pattern of record). No tab label, href, order, style, class, handler
or visible copy changed: strip-verify (`inc53-logs/strip-verify.txt`)
shows every changed source line is the `current` prop, the
`aria-current` attribute, or the Link-tag reformat — nothing outside
that vocabulary. Census after (`inc53-logs/census-after.txt`):
WellbeingTabs row now carries `aria-current`; 3/10 `.tabs` rows
carry it (Main, stage rooms, WellbeingTabs), the 7 filed rows
unchanged.

After (fresh production build, same probe,
`inc53-logs/playwright-after.log`): 130 faces, **0 page errors**;
**16/16 wellbeing faces** carry exactly one `aria-current="page"`
tab and it is the face's own route; the designed CSS cue now fires
(current tab background `rgb(179, 39, 30)`, was ink on all tabs).
Prerendered briefing-article face checked in build output
(`inc53-logs/slug-face-check.txt`): breadcrumb span and the
Today's Briefing parent tab both carry `aria-current="page"`.
Field-by-field diff (`inc53-logs/playwright-diff.txt`): exactly 16
faces changed, all in `tabRows` only — body text SHA, metadata SHA
and HTTP status **identical on all 130 faces** before/after, as are
heading skips (13 filed), dup ids, dangling refs, empty names,
unlabeled controls, img alt, tokens, h1 count, mains, nav landmark
names, pressed buttons, button types and blank-link announcements.
Probe port 3198 clear after.

## 3. Verification (logs in `inc53-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **528/0** (+5 J-tab-current, incl. census pin 10 rows/3 current, 17/17 callers; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (168 served responses; port/path-remapped copy 3212 — shipped port 3120 held by another lane's server, shipped script unmodified) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (port/path-remapped copy 3213–3215 — 3121–3123 likewise held, shipped script unmodified) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, problem set identical to Inc52 (exit 1 by design, check unmodified) |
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
  source, build, HTTP and prerender evidence only, labeled as such).
  Signed-in render NOT TESTED (signed-out census).
  Independent acceptance (Slappy2) still owed for Increments 11–53
  (Inc11 payloads PASS / Build-Journey HOLD as recorded).

Files changed (18 source files + journey harness + this report).
`inc53-logs/` untracked, as prior increments.

## 4. Filed, not cured

- Success legacy tab rows (6, redirect-source tree, faces 404,
  canonical absent in isolated copy) and WellbeingW4Draft tab row
  (staged draft, no tab is its page): unchanged.
- Disclosure toggles whose button text already changes
  (Fact sheet/Hide, Reveal/Hide answers, Zoom in/out) and Buy/Give
  note reveals (`role="alert"`/`role="note"`): `aria-expanded`
  would be a design call, not guessed.
- `aria-disabled` on a generic span (DataExport status chip):
  single site, text conveys the state, filed.
- Other scrollable wrappers outside the Inc52 data-table class:
  lesson body, assembly-observation, InspectionGame scene,
  SignInFilmPopup, WordGames grids, CSS-class scrollers — unchanged.
- `right`/`wrong` closer buttons, LabSequencer `placed` chips,
  SizeUp visited-side chip: unchanged, design calls.
- WordGames grids and Kids grid/list required-children, Kids
  selected/correct state, Kids generic-div aria-labels (5):
  unchanged, Kids surfaces untouched by this lane's fence.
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

SME 0/152 tree (416 objectives / 12 lessons / 0 tree) ·
DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false · Talk to
Dispatch dark · ERG quarantine fenced · FO1 recovered set untouched ·
original-pool gate closed · pricing DEFERRED, nothing re-priced ·
Kids Corner entangled filed not executed, move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
