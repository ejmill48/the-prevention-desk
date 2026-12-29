# Implementation Report 46 — Landmark, group-name and page-title semantics

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `99dba07`
(Increment 45) verified first-hand before any edit. Local commit only —
no push, no merge, no deploy, no spend, no deletions.
Fresh expanded audit at HEAD (130 faces, headless) reproduced three
provable semantics classes; only mechanical cures with no policy,
design or copy guesses were made, the rest filed (§4). Posture
unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain
(416 objectives / 12 lessons / 0 tree bodies — separate grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk to
Dispatch dark, ERG quarantine fenced (HM_AWARENESS-M2-L02, 5 items),
FO1 70 governs / 165 candidate only, original-pool gate closed, Kids
Corner entangled filed not executed (move NOT made), journey-audit
F2/F3 untouched (Eric/policy), heading-order 13 / site-map 48 /
lint-21 / red-token / brand 404 / contrast untouched (filed, not
guessed).

## 1. Audit — reproduced first

Fresh production build at baseline (GATE_ENABLED=0, exit 0, 558
pages, BOUNDARIES HOLD), expanded 130-face headless probe
(`inc46-logs/playwright-before.log`, playwright-core + headless
Chrome 159, signed-out, 0 page errors) plus source census:

- **Duplicate `<main>` landmark, 6 faces.** `/gift` and the five
  wellbeing tool faces (grounding, guided-breathing, shift-recovery,
  sleep-routine, stress-reflection) rendered 2 mains each: the
  layout's `<main id="main-content">` plus a page-level
  `<main className="page|wrap">` nested inside it. A document must
  have one main landmark. Source census: exactly those 6 page-level
  mains; `.page`/`.wrap` carry no CSS rules, and the globals.css
  layout-integrity comment assigns the 44px right-padding reservation
  to "the layout's `<main>`" — the nested mains double-applied it
  (measured inner padding-right 44px at 1280px, 0 at 390px;
  `inc46-logs/main-geometry-before.log`).
- **`aria-label` on generic/paragraph elements, 15 non-Kids source
  sites.** Naming is prohibited on generic (div/span) and paragraph
  roles, so the authored label is not exposed to assistive tech.
  Rendered signed-out: 5 instances on 5 faces (`.strip` "Desk facts"
  ×3, home staged minidoor span, qotd `.cards`). Source census adds
  the cert-slug `.strip`, offer letter card, EditionTab `.dmarks`
  ×2, ReadTheImager ×2, ReadingSmoke ×2, TutorDemo and
  TutorDemoRecording. Named `section`/`article` instances (22) are
  region/article landmarks, not generic — retained as built.
- **Inherited home page title, 5 rendered faces.** `/diagnostic`,
  `/diagnostic/orientation`, `/diagnostic/orientation-2024`,
  `/diagnostic/reps` and `/inspection` carried robots-only metadata,
  so their document title was the root "The Prevention Desk — Fire
  Inspector & Firefighter Exam Prep", identical to home and naming
  none of those faces. `/field-mode` is the same class at source
  grain (404 in this signed-out census). Titles elsewhere in the
  tree follow "<face name> — The Prevention Desk".

Expanded audit otherwise clean at baseline: positive tabindex 0,
nested interactive 0, aria-hidden focusable 0 (honeypot tabIndex -1
as filed), invalid list children 0, filename/"image of" alt 0,
email/password/tel autocomplete missing 0, unlabeled nav 0, empty
headings 0, dup ids 0, dangling refs 0, empty names 0, img-no-alt 0,
lang en / viewport zoomable on all 128 non-404 faces. The two
unhidden home SVGs sit inside `aria-hidden` spans (probe artifact);
header `aria-expanded` buttons carry conditional `aria-controls`
only while open, by design (no dangling ref).

## 2. Cure — semantics only, no copy invented

- Six page-level `<main className="page|wrap">` → `<div>` with the
  same class, closing tag matched. Layout main stands alone.
- `role="group"` added at the 15 generic/paragraph label sites —
  the pattern the tree already uses for named groups (cert-menu,
  labmodes, opts) — labels verbatim, nothing renamed.
- Six static faces gained `title: "<their own H1 verbatim> — The
  Prevention Desk"` in existing metadata; `robots: noindex`
  retained exactly. No description/OG invented.

After (fresh production build, same probe,
`inc46-logs/playwright-after.log`):

- 130 faces, **0 page errors**; body-text SHA-256, metadata SHA,
  HTTP status, heading skips (13 filed), dup ids, dangling refs,
  empty names, unlabeled controls, img alt, tokens, h1 count —
  **identical on all 130 faces** before/after.
- Mains: the 6 faces 2 → 1; 128 faces exactly 1 (2 dev 404s 0, as
  before). Geometry at 1280/390px: h1 width and document scroll
  width identical on all 6 faces; the double 44px reservation is
  gone (single layout-main reservation, per the CSS comment).
- Generic/paragraph labels rendered: 5 → 0. Titles: exactly the 5
  rendered faces changed, to their H1-derived titles; `/field-mode`
  title is source-grain only (face 404s signed-out here).

## 3. Verification (logs in `inc46-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces + main geometry at
two widths. Ports 3120–3123 were held by pre-existing servers not
started by this lane; the leak and gate-posture probes were run
from scratch copies remapped to 3220–3223 (logic unmodified,
copies in `inc46-logs/`), and this lane's servers were stopped
after. The 3120–3123 servers were not touched.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **493/0** (+5 J-landmark-names; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS 48/48 contracts |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (port-remapped scratch copy) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (port-remapped scratch copy) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, exactly the filed classes (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after).
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as
  such). Signed-in render NOT TESTED (signed-out census).
  Independent acceptance (Slappy2) still owed for Increments 12–46.

Files changed (24 source files + journey harness + this report).
`inc46-logs/` untracked, as prior increments.

## 4. Filed, not cured

- Kids generic-label sites, 5 (coloring frame, CompletionCertificate
  crew, DriveTruck pad, GearMatch target, JuniorInspector picker):
  same prohibited-naming class, Kids surfaces untouched by this
  lane's fence — filed for the Kids ruling lane, not guessed.
- Dynamic-route titles still inherited: `/field-mode/[state]`,
  `/inspection/[scenario]`, `/practice/[cert]/cite`,
  `/practice/[cert]/sim` (robots-only metadata; a title needs
  generateMetadata from route params — design, not mechanical).
- `target="_blank"` links, 28 instances on 5 rendered faces, none
  announcing a new tab in its accessible name: naming change is a
  copy/design call — filed.
- Table header cells without `scope`, 13 source sites (practicals,
  dev benchmark, RookiePackRuns, LabRookieRuns): thead position
  already implies column scope to AT; explicit scope is a
  belt-and-braces design call — filed.
- Heading-order skips, 13 faces (Increment 43 remainder); honeypot
  `input[name=website]` in `aria-hidden` `.hp` with tabIndex -1;
  signed-in first-render branches NOT TESTED.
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
F2/F3 filed uncured · Inc28/29 packages not attempted · untracked tree
items preserved unstaged · no push/merge/deploy; this tree's HEAD is
local-only.
