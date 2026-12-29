# Implementation Report — Increment 23: axe-core + Lighthouse resource audit and cures

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `7d3eee2` (Increment 22,
verified first-hand before building). Local commit only — no push, no
merge, no deploy. Authority: Eric Miller, Dec 23, 2026, "Make sure we
use resources when needed" (Batch 20 item 2). Both tools free, no
account, no spend: **axe-core 4.14.1** and **Lighthouse 13.9.1**
installed into scratch `~/workspace/batch20-item2-tools/` (outside the
tree), driven against the locally served production build
(`next start`, `GATE_ENABLED=0` development posture, 127.0.0.1 only,
servers stopped after). Headless Chrome for Testing
159.0.8154.112 (chrome-headless-shell, free download into scratch;
the VM's `/opt/meta-chromium/chrome` refuses direct launch —
"Hatch WebGL domain policy is required" — so it was not used).
**Browser/screen-reader NOT TESTED** — headless tool evidence only,
labeled as such. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152, pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, original-pool gate closed (`rulingReference` null, untouched),
no content bytes changed.

## 1. Audit set and method

Eight representative learner faces, each HTTP 200 gate-off:
academy hub `/academies`, lesson `/academies/FF1-M1-L01`, practice
`/practice/ff1`, flashcards `/flashcards`, search
`/academies/search`, passport `/academies/passport`, objectives
`/academies/objectives`, remediation `/academies/remediation`.
axe-core ran in real headless Chrome (puppeteer-core, 1280×900,
full default ruleset — color-contrast enabled, unlike the Oct 23
jsdom lane). Lighthouse ran its default mobile config (simulated
throttling) with performance / accessibility / best-practices / SEO.
Full before/after logs: `inc23-logs/axe-lighthouse-before.log`,
`inc23-logs/axe-lighthouse-after.log`; raw JSON in scratch
`results-before/` and `results/`.

## 2. Findings before cures

**axe-core: 17 violation nodes across 8 faces** (2 rules × 8 faces,
plus 1 on practice; 37–44 passing rules per face):

| Face | Violation rules | Nodes |
|---|---|---|
| academy hub, lesson, flashcards, search, passport, objectives, remediation | label-content-name-mismatch (serious), region (moderate) | 2 each |
| practice | label-content-name-mismatch, region, heading-order (moderate) | 3 |

- `label-content-name-mismatch` — the header brand link's
  `aria-label="The Prevention Desk — home"` did not contain its
  visible text (wordmark + tagline), on every face.
- `region` — the dev ribbon (`div role="note"`) sat outside every
  landmark, on every face (dev posture only; it renders only when
  auth mode is local-dev).
- `heading-order` — practice: QuizEngine title was an `h3` directly
  under the page `h1`.
- Incomplete (needs review, not violations), 2 rules per face:
  `aria-valid-attr-value` 1 node (hamburger `aria-controls="cert-menu"`
  while the popup is closed — axe cannot confirm the referenced id);
  `color-contrast` 55–3,782 nodes per face (passport 3,782) where axe
  cannot determine the background. Lighthouse's color-contrast audit
  scored 1.0 on all 8 faces, so no contrast violation is evidenced;
  the incomplete mass is filed, not claimed cured.

**Lighthouse before:** performance 59–81, accessibility 98–100
(practice 98, rest 100), best-practices 96, SEO 100 on all faces.
LCP 1.1–1.7 s except flashcards 5.0 s; TBT 800–3,150 ms (simulated
mobile throttling on localhost — run-to-run variance is large);
CLS 0 except lesson 0.057; total transfer 553–683 KiB except search
1,261 KiB (the 715,818 B search index fetched on the search face,
as filed at Increment 20). Practice also failed `unsized-images`
(track-band photo had no width/height). Best-practices 96 on every
face is `errors-in-console`: `/brand/header-badge-dark-96.png` 404
on every face (plus `/brand/track-bands/ff-interior-1024.webp` 404
on practice) and the two `/_vercel/*` insight scripts 404ing
locally (a localhost artifact — they exist only on Vercel).

## 3. Cures (all in isolation, no content bytes)

1. **Brand link name from content** (`app/layout.tsx`): removed the
   overriding `aria-label`; the link's accessible name is now its
   visible wordmark + tagline. (Two aria-label variants containing
   the visible text were tested first and axe still flagged them —
   its text segmentation never matched; name-from-content is the
   cure axe passes and the WCAG 2.5.3-preferred form.)
2. **Dev ribbon landmark** (`components/DevRibbon.tsx`):
   `div role="note"` → `aside aria-label="Development mode notice"`
   (labeled complementary landmark; same class, same words).
3. **Quiz heading level** (`components/QuizEngine.tsx`): title and
   results headings `h3` → `h2` in all four states (quiz head,
   results, expired, held), under the page `h1`; `app/globals.css`
   `.game h2` joins the standing `.game h3` size/color rule so
   nothing moves visually.
4. **Track-band dimensions** (`components/TrackBand.tsx`): photo
   plate `width={1600} height={600}` (the 16:6 band's source size),
   curing `unsized-images`.

**After cures: axe-core 0 violation rules / 0 nodes on all 8 faces**
(passes unchanged 37–44; the 2 incomplete rules per face remain as
filed). **Lighthouse accessibility 100 and SEO 100 on all 8 faces**
(practice 98 → 100), best-practices 96 (unchanged — the 404s below),
performance 61–80 (within the observed TBT variance; no performance
cure is claimed).

## 4. Filed, not guessed

1. **Brand images missing from the isolated tree.**
   `/brand/header-badge-dark-96.png` 404s on every face and
   `/brand/track-bands/*` on practice; `webapp/public/brand/` holds
   only two emblem SVGs (27 tracked public files total), while
   `Logo.tsx`/`LogoCompact.tsx`/`TrackBand.tsx` reference the badge,
   covers, and track-band derivatives as copied into `public/brand/`.
   No logo master is designated (standing NO FILES ruling) and no
   image was fabricated or substituted. Unblocker: Eric names the
   approved masters / the custody copy lands in the tree; the
   console-error and best-practices deductions close with it.
2. **Flashcards LCP 4.6–5.0 s** across three runs while FCP is
   1.2 s — the largest paint lands late on that face. Not cured
   here; needs its own look (what paints last) before any change.
3. **Performance mass:** TBT 570–3,150 ms under simulated mobile
   throttling, unused CSS (~24 KiB) and JS (~24–54 KiB) per face,
   render-blocking savings 270–460 ms, search index 716 KB on the
   search face, passport main-thread work 6.7 s. These are
   bundle/architecture acts (Increment 19 already filed the
   2.37 MB all-banks chunk for a ruled server redesign), not safe
   one-line cures; numbers above are the evidence for that ruling.
4. **Intermittent CLS** (lesson 0.057, objectives 0.113 in one run
   each, 0 in others) — likely the dev ribbon / auth chrome
   resolving after first paint in dev posture. Filed with the
   layout-shift node (`main#main-content`); not chased in this
   increment.
5. **axe incomplete:** color-contrast background-indeterminate
   nodes (55–3,782/face) and the hamburger aria-controls popup
   reference. Lighthouse color-contrast passes everywhere; a
   screen-reader pass remains NOT TESTED and is the real check.

## 5. Verification (logs in `inc23-logs/`, 18 logs)

- Journey battery **387/0** (381 + 6 new J-resource-audit, none
  weakened): brand name-from-content, ribbon landmark, quiz h2,
  track-band dimensions, CSS parity, holds in touched sources.
- Build exit 0, **558 pages** (boundary check BOUNDARIES HOLD,
  188 accounted). Canonical route check ALL CHECKS PASSED,
  census 152/152 · practice-state 65/0 · Delivery Guard 33/0 ·
  miss-journal 46/0 · engines 48/48 · ingestion gate 18/0/0 ·
  unified gate battery 15/0 · leak probe NO LEAKS · gate posture
  ALL POSTURES AS SPECIFIED · served smoke 19/0 · tsc 0.
- ESLint 0/0 on touched files except `QuizEngine.tsx`, which
  carries 1 error + 3 warnings on untouched lines (568/578/633/
  1438, react-hooks) — pre-existing at HEAD, not introduced or
  worsened by the heading cure; recorded in `inc23-logs/eslint.log`.
- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after:
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (the Increment 19–22 pin, unchanged).
- Re-audit after cures on the rebuilt tree: axe 0/0 on 8/8 faces,
  Lighthouse a11y/SEO 100 on 8/8 (logs above). Probe servers
  stopped; ports 3109/3120–3124 clear. (The gate-posture probe
  leaves its boot servers running — they were stopped by hand;
  first leak/gate rerun collided with them, rerun clean.)
- **Browser/screen-reader NOT TESTED.** Independent acceptance
  (Slappy2) still owed for Increments 12–23.

Files changed: `webapp/app/layout.tsx`,
`webapp/components/DevRibbon.tsx`, `webapp/components/QuizEngine.tsx`,
`webapp/components/TrackBand.tsx`, `webapp/app/globals.css`,
`webapp/scripts/journey-academies-harness.mjs` (J-resource-audit),
this report, `inc23-logs/` (18 logs). Tooling stayed in scratch
outside the tree; nothing was added to `package.json`.

## 6. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed (`rulingReference` null,
untouched) · pricing DEFERRED, nothing re-priced · untracked tree
items (`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
