# Implementation Report — Increment 39: near-duplicate/legacy section labels, provable subset

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `bd352ee` (Increment 38,
verified first-hand before any tree write). Local commit only — no push,
no merge, no deploy, no sends, no spend, no deletions. Authority: Batch 41
item 1 under the Standing Development Authorization, Eric Miller.
Filed from: Increment 38 §4 (near-duplicate and legacy-face section
labels retained unchanged, home exact duplicate included) and
Increment 18 §2.4 (landmark proliferation). Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain, pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark, ERG
quarantine fenced, original-pool gate closed, Kids Corner untouched
(move NOT executed, labels not churned), journey-audit F2/F3 untouched
(Eric/policy), Inc28/29 packages NOT attempted.

## 1. Reproduced first, and the provable rule

Source census of every non-Kids `<section aria-label>` in app+components:
**65 sites** (`inc39-logs/source-section-label-audit.txt`), each read
against its section's first heading. Fresh production build at baseline
(GATE_ENABLED=0, headless Chrome 159, 13 faces, 0 page errors;
`inc39-logs/playwright-before.log`; one recorded miss seeded so the
remediation focused/missed sections render):

- **Provable rule (mechanical, no policy guess):** a label is cured only
  where *every content word of the label already appears in the
  section's first heading* (leading emoji, `&`/`and`, case and
  punctuation normalized). The label then adds no word heading
  navigation does not already carry, and the duplicate region landmark
  is pure noise. Any label carrying a word its heading lacks, and any
  label with no heading to carry it, is retained unchanged.
- **15 of 65 sites meet the rule.** Rendered before: home 1
  ("How the Desk works", exact duplicate of its `<h2>`), lesson 2
  ("Bound flashcards", "Bound scenarios"), quarantined lesson 3 (those
  two + "Lesson body — quarantined"), cedar-hall 1 ("Hotspots" ⊂ "The
  four hotspots"), panel-evidence-lab 1 ("Evidence regions" ⊂ "The
  three evidence regions"), remediation 2 ("Focused practice draw"
  heading-lead, "Missed items and bound remediation"). The remaining 5
  are the signed-in profile room labels ("Practice and Play", "My
  Progress", "My Library", "Career", "My Record and Dates"), each exact
  against its emoji-prefixed `<h2>` at source; the signed-out profile
  face renders 0 sections, so their rendered form is source-verified
  only (signed-in render NOT TESTED, stated).
- Empty-state branches meet the rule too: "Flashcards — none bound yet
  for this academy" / "Scenarios — none bound yet…" carry both label
  words (and the old label asserted "bound" over a none-bound heading).

## 2. Cure — label removal only

The 15 `aria-label`s removed at 8 files (home, profile ×5 with anchor
ids retained, lesson quarantined section, cedar-hall,
panel-evidence-lab, CanonicalFlashcards ×2, CanonicalScenarios ×2,
RemediationPanel ×2). Headings, ids, styles and all visible text
verbatim; nothing renamed, nothing reworded.

Retained and filed unchanged (50 sites), examples: "Bound practice
items" (`items` not in heading), "Bound exercises for this lesson",
"Observation checkpoints", "Engine academy pages", "Wired engine
lessons outside the canonical index" (`canonical` not in heading),
"Interactive engine practice for this lesson", home legacy labels
"Find your training" / "Test Your Knowledge" / "Study on any device" /
"The cost of an attempt" / "Reader reviews", "The two stores",
"Welcome Back — your doors", and every no-heading label (NextRepRail,
LearnerSearch, FlowMediaPlayer, OccupancyWorked, …). Whether those
landmarks should exist at all is the house-pattern/design ruling of
Increment 18 §2.4 — not guessed here. Kids Corner labels untouched.

## 3. Verification (logs in `inc39-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 13 faces, **0 page errors both
runs**; **body-text SHA-256 identical on all 13 faces and metadata SHA
identical on all 13** (`inc39-logs/body-text-diff-accounting.txt`).
Subset-duplicate labels on probed faces **10 → 0**; section labels:
home 6→5, lesson 6→4, quarantined lesson 6→3, cedar-hall 3→2,
panel-evidence-lab 2→1, remediation 3→1; controls unchanged
(academies 1, engines 2, assembly 1, products 1, objectives/passport/
profile-signed-out 0). Dangling `aria-controls` empty both runs.

Full regression on the after build, all exit 0:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0 ×2, 558 pages, BOUNDARIES HOLD |
| Journey battery | **458/0** (+5 J-a11y-labels; J-a11y-refs.3 pin updated to the cured state, none weakened; F2/F3 pin J-journey-polish.6 untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND |
| Gate posture probe | ALL POSTURES AS SPECIFIED |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W, 12 files) — zero new** (problem-key set identical to Increment 38 after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files under
  `webapp/data/` identical before/after and to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`.
- Holds intact: zero `origpool:` in prerendered academies face;
  gate-on signed-out 401. Orphaned `next-server` processes on ports
  3120–3123 (probe pattern) killed; ports verified clear.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as such;
  signed-in profile render likewise NOT TESTED). Independent
  acceptance (Slappy2) still owed for Increments 12–39.

Files changed (8 source + journey harness + report): home + profile
pages, lesson page, cedar-hall + panel-evidence-lab guided pages,
`CanonicalFlashcards`, `CanonicalScenarios`, `RemediationPanel`,
journey harness (+5 pins, 1 updated), plus this report. `inc39-logs/`
untracked, as prior increments.

## 4. Filed, not cured

- The 50 retained section labels above: house-pattern/design ruling
  per Increment 18 §2.4 (landmark proliferation as a pattern).
- Quoted status labels `DRAFT_PENDING_SME_AND_AUDIO_SYNC` /
  `PRACTICE_KEY_PENDING_SME_APPROVAL` (Increment 38 filing): provenance
  values; plain gloss is a wording choice, not guessed here.
- Tutor site-map 53 stale/unmapped entries (Increment 37 filing),
  lint remainder 21 (Increment 35 filing), button-boundary contrast
  and red-token conflict (Increment 18 §2.1–2.2), brand-image 404s
  (Increment 23 §4.1): unchanged, Eric/design/product scope.

## 5. Holds

SME 0/152 tree · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed · pricing DEFERRED, nothing
re-priced · Kids Corner untouched, move not executed · F2/F3 filed
uncured · Inc28/29 packages not attempted · untracked tree items
preserved unstaged · no push/merge/deploy; this tree's HEAD is
local-only.
