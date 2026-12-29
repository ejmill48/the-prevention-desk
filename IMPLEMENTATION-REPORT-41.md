# Implementation Report 41 — Raw status tokens in plain words (quoted status + census)

Date: Dec 23, 2026 (Batch 43 item 1). Tree:
`~/workspace/website-construction-2026-12-19/`, baseline HEAD
`dca30df` (Increment 40) verified first-hand before any edit.
Filed from: Increment 38/39 §4 (quoted status labels
`DRAFT_PENDING_SME_AND_AUDIO_SYNC` /
`PRACTICE_KEY_PENDING_SME_APPROVAL`) and the residual-labels filing.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain, pricing DEFERRED, scoredSimulationEligible:false, Talk to
Dispatch dark, ERG quarantine fenced, original-pool gate closed, Kids
Corner entangled filed not executed (move NOT made), journey-audit
F2/F3 untouched (Eric/policy), Inc28/29 packages NOT attempted.

## 1. Audit — reproduced first

Fresh production build (GATE_ENABLED=0), Playwright headless probe,
12 faces (home, academies hub, engines, assembly-observation,
panel-evidence-lab, fi1-journey, flow-media, cedar-hall, lesson
FF1-M1-L01, passport, search, objectives), 0 page errors
(`inc41-logs/playwright-before.log`). Learner-facing raw
SCREAMING_SNAKE status tokens on 9 of 12 faces:

- `DEV_ONLY_UNVERIFIED` — hub, lesson (chip via `lesson.access` +
  4 prose branches + metadata), passport (152 access renders +
  prose + metadata), search, objectives, panel-evidence chip;
  same class in source on remediation page/panel, LearnerSearch,
  miss-journal.
- `DEV_ONLY` — `stateLabel` BODY_BOUND arm (hub, lesson, passport).
- Quoted status (the filing): engines chip + prose
  `PRACTICE_KEY_PENDING_SME_APPROVAL`; assembly caption scaffold
  `DRAFT_PENDING_SME_AND_AUDIO_SYNC`.
- Dynamic recorded values rendered verbatim: rubric
  `DEV_ONLY_PENDING_SME`; FI-I bundle
  `EDUCATIONAL_INPUTS_READY_NOT_RUNTIME_INTEGRATED`, entry
  `COMPLETE_DRAFT`, slot raw `BODY_BOUND`, standing hold
  `CLOSURE_ACTIVE`.
- Identifiers, not status (retained): lessonIds `HM_AWARENESS…`,
  `MANIFEST_SHA256`, `TPD_ENGINES`, the unresolved media placeholder
  name (already in `<code>`), tokens inside bound body bytes and the
  quoted binding-provenance note (data pin / SME grain).
- Wide audit same probe: duplicate ids 0, h1 count 1, dangling
  aria-controls/describedby/labelledby 0, unlabeled controls 0,
  img-without-alt 0 on all 12 faces. Empty-name links were a probe
  artifact (innerText inside closed `<details>`; textContent names
  present) — probe fixed, no defect. One heading skip: flow-media
  h1→h3 "Observation checkpoints" (FlowMediaPlayer) — filed, not
  cured (h3→h2 changes rendered size; design call).

## 2. Cure — mechanical de-underscore only

Every cure is the recorded token's own words with underscores
removed; no new claim, no gloss invented. Exact token retained in
`<code>` only where it is quoted provenance (engines key status,
assembly caption status). Data/access values, registry, and bound
bodies unchanged.

- Posture: `DEV_ONLY_UNVERIFIED` → "development only — unverified"
  (sentence-case at line start) at 20+ render sites across hub,
  lesson, passport, search, objectives, remediation, miss-journal,
  LearnerSearch, RemediationPanel, panel-evidence chip, and the
  metadata descriptions of hub/lesson/passport/search/objectives/
  remediation. New `accessLabel()` in `lib/canonical.ts` maps the
  dynamic `lesson.access` renders (lesson chip, 152 passport rows);
  unknown values verbatim.
- `stateLabel` BODY_BOUND arm: "Body bound — development only, SME
  not reviewed".
- Quoted status: engines chip "Keys: practice key pending SME
  approval", prose plain + exact token in `<code>`; assembly
  "draft pending SME and audio sync" + exact token in `<code>`.
- Dynamic: local known-value maps on assembly (`plainStatus`) and
  FI-I journey (`plainStatus`/`plainHold`: bundle/entry statuses,
  `CLOSURE_ACTIVE` → "public closure active"); FI-I slot state now
  renders via the existing `stateLabel` instead of the raw enum.
  Unknown recorded values render verbatim (fail honest).
- Journey pins asserting the old rendered strings updated to the
  plain equivalents (same honesty, none weakened; data/access pins
  untouched).

After (`inc41-logs/playwright-after.log`, 0 page errors): status
tokens gone from every face except the two retained `<code>`
provenance tokens, identifiers, and bound-body/note bytes on the
lesson face. Body text changed on exactly the 9 token faces,
identical on home/flow-media/cedar-hall; metadata changed only
where its description carried the token.

## 3. Verification (logs in `inc41-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 12 faces as above.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **468/0** (+5 J-plain-status; 7 rendered-string pins updated to plain equivalents, none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS 48/48 contracts |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND |
| Gate posture probe | ALL POSTURES AS SPECIFIED |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, exactly the filed classes (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (key set identical to Increment 40 after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after and to the standing
  pin `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`.
- Probe ports verified clear; no orphan servers.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as
  such). Independent acceptance (Slappy2) still owed for
  Increments 12–41.

Files changed (14 source + journey harness + report): academies
hub/lesson/passport/search/objectives/remediation/engines pages,
assembly-observation, fi1-journey, panel-evidence-lab,
profile/miss-journal, LearnerSearch, RemediationPanel,
`lib/canonical.ts` (`accessLabel`, `stateLabel`), journey harness
(+5 pins, 7 updated), plus this report. `inc41-logs/` untracked, as
prior increments.

## 4. Filed, not cured

- Tokens inside bound body bytes / quoted binding-provenance note
  (lesson face): data pin + SME grain, not render copy.
- Tutor site-map blurbs still carry `DEV_ONLY_UNVERIFIED` (tutor
  data, Talk to Dispatch dark; rewording is a map-content call).
- Flow-media h1→h3 heading skip: design/visual call.
- Residual 48 site-map problems (13 mirrorGap, Kids 22 + canonical
  entry, success 7, launch-hidden Lab 6), duplicate-path door pairs
  (`/profile`, `/library`), 50 retained section labels (Inc39),
  lint remainder 21 (Inc35), button-boundary contrast / red-token
  conflict and brand-image 404s (Inc18/23): unchanged,
  Eric/design/product scope. Kids Corner, F2/F3 XP/legacy labels:
  policy, not executed.

## 5. Holds

SME 0/152 tree · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed · pricing DEFERRED, nothing
re-priced · Kids Corner entangled filed not executed, move not made ·
F2/F3 filed uncured · Inc28/29 packages not attempted · untracked tree
items preserved unstaged · no push/merge/deploy; this tree's HEAD is
local-only.
