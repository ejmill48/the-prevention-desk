# Implementation Report — Increment 38: dangling aria-controls, heading-duplicate landmarks, plain closure chip

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `99c339b` (Increment 37,
verified first-hand before any tree write). Local commit only — no push,
no merge, no deploy, no sends, no spend, no deletions. Authority: Batch 40
item 1 under the Standing Development Authorization, Eric Miller.
Filed from: Increment 23 §4.5 (axe incomplete — hamburger
`aria-controls="cert-menu"` while the popup is closed), Increment 18 §2.4
(landmark proliferation — heading-duplicating section `aria-label`s, the
class Increment 34 cured on the Passport), and Increment 36 F5 (plain
language — one raw `CLOSURE_ACTIVE` chip left on a learner face). Posture
unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies elsewhere, never collapsed),
pricing DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, original-pool gate closed, Kids Corner move NOT
executed (Eric ruling pending), journey-audit F2/F3 untouched
(Eric/policy), Inc28/29 packages NOT attempted.

## 1. Reproduced first

Fresh production build at baseline (GATE_ENABLED=0, headless Chrome 159,
10 faces, 0 page errors; `inc38-logs/playwright-before.log`):

- **Dangling `aria-controls` on every face**: `cert-menu` and
  `dispatch-chat-box` referenced while closed/unmounted (targets absent
  from the DOM); lesson face additionally `scenario-0-actions` /
  `scenario-1-actions` while collapsed. Source census: exactly 4
  `aria-controls` sites in app+components (HamburgerMenu, DispatchChatBox,
  HoverTutor, CanonicalScenarios), all unconditional, all targets
  conditionally mounted.
- **Heading-duplicate section labels**: academies 3 exact + 11
  heading-lead duplicates of 15 labeled sections; objectives 11/11;
  lesson 1 exact; assembly 1; engines 1; miss-journal 1 lead;
  miss-card 2 exact. Each makes the section a region landmark whose name
  repeats the heading AT users meet immediately inside it.
- **Raw closure flag**: flow-media chip "Development build only —
  CLOSURE_ACTIVE", the sole learner-facing raw closure flag outside bound
  body bytes (the lesson face's one occurrence sits inside byte-exact
  bound body text and is preserved untouched).

## 2. Cures — rendering/behavior-identical or honesty-label only

- `aria-controls` is now present only while its target is mounted
  (`open ? … : undefined` / `mounted ? …` / `isRevealed ? …`) at all 4
  sites. Closed state loses only a reference to a nonexistent id; open
  state is unchanged (interaction probe below).
- Heading-duplicating section `aria-label`s removed at 14 source sites
  (academies index ×4 incl. per-track sections, objectives per-academy,
  lesson objectives + reading components, assembly caption scaffold,
  engines embedded FI-I, miss-journal cause list, miss-card ×2,
  CanonicalLessonReader practice summary, MissJournalFace sessions).
  Headings retained verbatim; heading navigation carries the same words
  without a duplicate region landmark. Near-duplicate labels (e.g.
  "Bound flashcards") and legacy-face labels (home "How the Desk works")
  retained and filed unchanged — house-pattern/design scope, not churned.
- Flow-media chip now reads "Development build only — public site
  closed" (Increment 36 plain-words pattern). Quoted status labels
  elsewhere (`DRAFT_PENDING_SME_AND_AUDIO_SYNC`,
  `PRACTICE_KEY_PENDING_SME_APPROVAL`) are provenance values of record
  and stay filed, not glossed by guess.

## 3. Verification (logs in `inc38-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 10 faces, **0 page errors both
runs**; body-text diffs fully accounted
(`inc38-logs/body-text-diff-accounting.txt`): **9 of 10 faces body-SHA
identical**, flow-media 4738→4742 (+4 = the chip wording exactly),
metadata SHA identical on all 10. Dangling `aria-controls` 2–4 per face
→ **0 on all 10**. Section labels: academies 15→1, objectives 11→0,
lesson 7→6, assembly 2→1, engines 3→2, miss-journal 1→0, miss-card 2→0;
home control unchanged at 6 (filed legacy labels). Interaction probe
(headless): closed — attribute and target both absent; hamburger open —
`aria-controls="cert-menu"` with target present; scenario reveal —
`aria-controls="scenario-0-actions"` with target present; 0 page errors.

Full regression on the after build, all exit 0:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0 ×2, 558 pages, BOUNDARIES HOLD |
| Journey battery | **453/0** (+5 J-a11y-refs; J-a11y.6 pin updated to conditional form, none weakened) |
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
| ESLint (app+components+lib) | **21 (17E/4W, 12 files) — zero new** vs baseline (problem-key set difference empty both ways) |

- **No content bytes changed**: SHA-256 manifest of all 235 files under
  `webapp/data/` identical before/after and to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`.
- Holds intact: zero `origpool:` in prerendered academies faces;
  gate-on signed-out 401. Orphaned `next-server` processes on ports
  3120–3123 (probe pattern) killed; ports verified clear.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as such).
  Independent acceptance (Slappy2) still owed for Increments 12–38.

Files changed (15 source + report): `HamburgerMenu`, `DispatchChatBox`,
`HoverTutor`, `CanonicalScenarios`, `CanonicalLessonReader`,
`MissJournalFace`, academies index/lesson/objectives/engines pages,
flow-media + assembly-observation guided pages, miss-journal + card
pages, journey harness (+5 pins, 1 updated), plus this report.
`inc38-logs/` untracked, as prior increments.

## 4. Filed, not cured

- Near-duplicate and legacy-face section labels (home exact duplicate
  included): house-pattern/design ruling per Increment 18 §2.4.
- Quoted status labels `DRAFT_PENDING_SME_AND_AUDIO_SYNC` /
  `PRACTICE_KEY_PENDING_SME_APPROVAL`: provenance values; plain gloss is
  a wording choice, not guessed here.
- Tutor site-map 53 stale/unmapped entries (Increment 37 filing):
  blurbs/route rulings, Kids Corner limb entangled with the pending
  move ruling — not touched.
- Lint remainder 21 (Increment 35 filing), button-boundary contrast and
  red-token conflict (Increment 18 §2.1–2.2), brand-image 404s
  (Increment 23 §4.1): unchanged, Eric/design/product scope.

## 5. Holds

SME 0/152 tree · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed · pricing DEFERRED, nothing
re-priced · Kids Corner move not executed · F2/F3 filed uncured ·
Inc28/29 packages not attempted · untracked tree items preserved
unstaged · no push/merge/deploy; this tree's HEAD is local-only.
