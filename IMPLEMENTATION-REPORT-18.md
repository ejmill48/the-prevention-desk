# Implementation Report — Increment 18: accessibility audit + cures

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `848bb82` (Increment 17,
verified first-hand before starting). Local commit only — no push, no
merge, no deploy. Authority: Standing Development Authorization
(isolated development, defect correction, design, testable artifacts)
under Eric Miller's Dec 23, 2026 "Dont stop working all day." Scope:
the learner surfaces — academy index, lesson reader, practice,
flashcards (canonical deck + /flashcards player), scenarios,
exercises, Career Passport (plus remediation/breadcrumb chrome those
faces carry). Method: source audit of the shipped components/pages +
computed WCAG contrast from the design tokens as they stand in
`webapp/app/globals.css` + a data census (titles, body-markdown
features, SVG assets). **Browser behavior NOT TESTED. Screen-reader
behavior NOT TESTED.** Every claim below is headless: source,
arithmetic, prerendered HTML, and the regression batteries. Posture
unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152, pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch DARK, ERG
quarantine fenced, FO1 recovered set untouched, original-pool seating
gate closed (manifest `rulingReference` null, untouched), no bank/body
bytes changed.

## 1. Audit findings by surface (severity) and cures applied

Severity: **High** = blocks or misleads an AT/keyboard learner;
**Medium** = degrades the path or breaks the estate's own standard;
**Low** = verbosity/ambiguity. WCAG references are 2.2 AA unless noted.

### Flashcards — /flashcards player (`components/FlashcardsPlayer.tsx`)

- **High — answer exposed to AT before the flip.** Both card faces
  stand in the DOM; `backface-visibility:hidden` is visual only, so a
  screen reader could read the answer/why/citation before flipping.
  Cure: hidden face `aria-hidden` (toggles with flip state).
- **High — card was a div `role="button"`** whose `aria-label`
  swallowed the question/answer content, a second tab stop beside
  the real Flip button. Cure: card is no longer a button/tab stop;
  **Flip card** is the keyboard/AT path, card click remains a
  pointer shortcut, content stays readable; stage is a polite live
  region so flip/advance announces the card now showing.
- **High — focus dropped to page body** at every self-unmounting
  control (Flip→Know it, mark→next card, completion), and deck pick
  left focus in the picker while the stage appeared below (keyboard
  learner tabbed through every remaining deck button). Cure: focus
  managed — pick→stage, flip→Know it, mark→Flip, finish→completion
  block (SC 2.4.3).
- **Medium — JS smooth scroll ignored reduced motion.**
  `scrollIntoView({behavior:"smooth"})` is not overridden by the
  stylesheet's reduced-motion kill switch (SC 2.3.3/2.2.2 posture).
  Cure: `matchMedia("(prefers-reduced-motion: reduce)")` gate.
- **Low — decorative symbols in names** (▶ ⏰ ✓ ↻ 💾 🛡️): now
  `aria-hidden`; score line reads in words.

### Flashcards — canonical deck (`components/CanonicalFlashcards.tsx`)

- **High — card changes silent to AT.** Flip/advance/shuffle/mark
  changed the card with no announcement (only the counts line was a
  live region). Cure: card face is `aria-live="polite" aria-atomic`.
- **High — focus dropped** when the control just used disabled
  itself (mark buttons after marking; Previous/Next landing on a
  bound; Reset after restoring bound order; empty-review recovery
  unmounting its button). Cure: focus moves to Flip (review toggle
  fallback when the card itself unmounts).
- **Medium — disabled mark buttons unexplained to AT.** The
  flip-first hint was visual only. Cure: `aria-describedby` to the
  hint while disabled.
- **Low — control rows separated by text spaces** (adjacent targets
  touching). Cure: flex rows with 0.5rem gaps.

### Lesson + practice (`CanonicalLessonReader.tsx`, lesson page)

- **Medium — option groups named but not described.** Group label
  was "Options for item N"; the question was unassociated. Cure:
  `aria-describedby` to the question (same cure in scenarios and
  exercises, prompt/title).
- **Medium — finalize success dropped focus** (button unmounted,
  confirmation appeared). Cure: focus lands on the confirmation
  (`tabIndex={-1}`); failure path already kept the Retry button +
  `role="alert"`.
- **Low — ✓/✗ in option names** duplicated the status line
  ("Correct." / "Not quite — the key is X."). Now `aria-hidden`.
- **Low — option tap width not guaranteed** (`display:block` on a
  button; width behavior NOT TESTED in a browser). Cure:
  `width:"100%"` — full-card target either way (also scenarios,
  exercises).
- Audited clean: heading order (body markdown demotes #→h2, so one
  h1 stands), iframe player `title`, breadcrumb `aria-current`,
  prev/next links named by id + title, SVG assets carry
  `role="img"` + label/title/desc, guided-practice overlay `alt`,
  bound bodies use only the renderer's subset (151 bodies censused:
  0 tables, 0 images, 0 links, 0 h4+ — no renderer defect).

### Scenarios / exercises (`CanonicalScenarios.tsx`, `CanonicalExercises.tsx`)

- **Low — reveal button** had `aria-expanded` but no
  `aria-controls`/region id. Cure: wired by id.
- Option-group/symbol/width cures as practice above. Feedback
  `role="status"`, `aria-pressed`, safety-trigger and citation text
  already stood.

### Academy index (`app/academies/page.tsx`)

- **Medium — primary navigation targets ~22px tall.** Lesson links
  are heading text (1.22rem × 1.15 line-height ≈ 22px), under both
  SC 2.5.8's 24px floor (heading link is not inline-in-sentence) and
  the estate's 44px standard (`--tap`, chip precedent). Cure in
  globals: `.card h3 a` min-height 44px (all card heading links —
  passport ledger, prev/next, guided cards included).
- **Low — link names title-only** in a links list. Census: all 152
  titles distinct (no duplicate-text defect); cure adds the
  lessonId to the accessible name anyway.
- **Low — breadcrumb links ~23px, separator read aloud.** Cure:
  11px block padding (≥44px), `›` `aria-hidden` (all four learner
  pages: academies, lesson, passport, remediation).

### Career Passport (`app/academies/passport/page.tsx`, `PassportPractice.tsx`)

- **Medium — dimension state symbol-only.** S17 ●/○ may read as
  nothing (SC 1.4.1/1.3.3). Cure: symbol `aria-hidden`, state in
  words via new `.sr-only` utility (the sheet had none):
  "claimed in the S17 self-report" / "not carried".
- **Low — ledger/practice links named by bare lessonId.** Cure:
  accessible name id + title (ledger) / "Open lesson …" (practice
  panel).
- Audited clean: counts in words, no color-only state, boundary
  flags on the face, heading order h1→h2→h3, resume links named.

### Global (`app/globals.css`, Increment 18 block appended)

- **Medium — focus ring under 3:1 on flashcard/option controls.**
  `.fc-pick`/`.fc-card`/`.optbtn` focus outlines were ember-d
  `#8c1d15`: **2.17:1 on paper, 1.94:1 on a card pocket** (SC
  1.4.11, 2.4.7) — the carbon block had already ruled ember-d too
  dim as a ring (amber house ring) but these later rules overrode
  it. Cure: amber `#e39b2d` (**8.47:1 paper, 7.58:1 pocket**).
- **Medium — `.btn` had no height floor** (padding-derived; shrinks
  in small-font contexts). Cure: `min-height:44px`.
- **Low — long `.chip` text could overflow 320px** (reflow, SC
  1.4.10). Cure: `max-width:100%`, `overflow-wrap:anywhere`.
- **Low — `.fc-pick:hover` lift survived reduced motion** (its
  transition was killed, the transform was not). Cure: added to
  the reduced-motion kill list.
- Contrast audited clean (computed, token values as shipped):
  body `#cfcbc2` 12.22:1 on paper / 10.94:1 on pocket; ink-hi
  16.31/14.61; slate `#9ba1ac` 7.62/6.82; ember-lit link `#f0765b`
  7.02/6.28 (links also underlined — not color-only, SC 1.4.1);
  white on `.btn` heat stops 9.12 (`#8c1d15`) to 5.19 (`#c1411e`);
  white on `.btn.alt` ink 19.30. All text pairs ≥ AA. Focus amber
  7.58–8.47 on learner grounds. No `outline:none` anywhere; no
  positive `tabindex`; `lang="en"`, skip link, `main#main-content`,
  labeled navs stand. Global reduced-motion kill switch stands.

## 2. Filed for design ruling (not cured, not guessed)

1. **Button boundary contrast (SC 1.4.11 reading).** `.btn.alt`
   ground `#0d0e11` against card pocket/paper measures **1.09:1 /
   1.02:1**; picked (heat) boundary 1.94:1. The text label
   identifies the control (19.30:1), picked state is perceivable
   (fill change + `aria-pressed` + status words), and the focus
   ring is strong — but the unpicked button's shape is nearly
   invisible on the card. A border token (e.g. slate at 6.82:1)
   cures it and changes the house look on every card; that is a
   design ruling, filed with these numbers.
2. **Red conflict `#B3271E` vs token `#C1272D`** — untouched, still
   Eric's ruling. Contrast input for that ruling: white text on
   `#B3271E` = **6.51:1**, on `#C1272D` = **5.84:1** (both AA);
   either red as text on carbon fails (3.04 / 3.39) — learner
   surfaces already use ember-lit for red text, so neither value
   is load-bearing for AA on these faces.
3. **Option pattern.** Options are toggle buttons (`aria-pressed`),
   each a tab stop. The APG radio-group pattern would cut tab
   stops but selects on arrow-key pass — here selection answers
   immediately and reveals feedback, so arrowing would answer
   questions the learner was only browsing. Retained as-is; a
   pattern change is a UX/design ruling.
4. **Landmark proliferation + chip affordance.** Nearly every
   section carries `aria-label`, making each a region landmark
   (11+ on the academy index alone) — landmark navigation gets
   noisy; and non-interactive `.chip` pills are 44px button-shaped
   status text that looks tappable. Both are house-pattern
   decisions; filed, not churned.
5. **Bound player/body interiors.** Player bodies render in an
   iframe (titled) and markdown bodies are byte-exact; interior
   heading order, keyboard paths, and media alternatives inside
   bound bytes are **NOT TESTED** and cannot be cured in this lane
   without touching preserved bytes.

## 3. Verification (logs in `inc18-logs/`)

- Journey battery **323/0** (307 + 16 new J-a11y checks, none
  weakened): computed token contrast ≥ AA with the ember-d ring
  defect pinned below 3:1 so it cannot silently return; globals
  cures present; live regions / describedby / aria-controls /
  hidden-face / focus-management / reduced-motion source contracts;
  Passport dimension words; breadcrumb separators; chrome contract;
  152 distinct lesson titles; holds on touched faces.
- Build exit 0, 555 pages (boundary check inside the chain:
  BOUNDARIES HOLD, 188 accounted). Prerendered Passport HTML
  carries the sr-only dimension words; prerendered lesson HTML
  (FF1-M1-L01) carries `aria-describedby="practice-item-0-question"`,
  the flashcard live region, and scenario `aria-controls`.
- Canonical route check ALL CHECKS PASSED, census 152/152 ·
  practice-state 65/0 · Delivery Guard 33/0 · miss-journal 46/0 ·
  engines 48/48 · ingestion gate 18/0/0 · unified gate battery
  15/0 · leak probe NO LEAKS · gate posture AS SPECIFIED · served
  smoke 19/0 · tsc 0.
- ESLint on touched files: 0/0 except `FlashcardsPlayer.tsx`, which
  carries 2 `react-hooks/set-state-in-effect` errors — verified
  **identical at baseline HEAD 848bb82** (same rule, same count,
  pre-existing; not introduced or worsened by this increment, and
  not cured here as it is a behavior refactor outside the a11y
  scope). Raw log kept as run.
- **No bank/body bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` (`find data -type f | sort | xargs sha256sum
  | sha256sum`) identical before/after:
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`.
- Probe servers left on ports 3120–3123 by the leak/gate/smoke
  probes were stopped after the run (the Increment 17 pattern);
  ports clear at close. No other process touched.
- **Browser NOT TESTED. Screen reader NOT TESTED.** Focus moves,
  live-region announcements, and target sizes are source-computed;
  independent acceptance (Slappy2) still owed for Increments 12–18.

Files changed: `webapp/app/globals.css` (Increment 18 block),
`webapp/components/CanonicalFlashcards.tsx`,
`webapp/components/CanonicalLessonReader.tsx`,
`webapp/components/CanonicalScenarios.tsx`,
`webapp/components/CanonicalExercises.tsx`,
`webapp/components/FlashcardsPlayer.tsx`,
`webapp/components/PassportPractice.tsx`,
`webapp/app/academies/page.tsx`,
`webapp/app/academies/[lessonId]/page.tsx`,
`webapp/app/academies/passport/page.tsx`,
`webapp/app/academies/remediation/page.tsx`,
`webapp/app/flashcards/page.tsx`,
`webapp/scripts/journey-academies-harness.mjs`, this report,
`inc18-logs/` (14 logs).

## 4. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced in every reader ·
FO1 recovered set untouched · original-pool gate closed
(`rulingReference` null on both tracks, manifest untouched) ·
pricing DEFERRED, nothing re-priced · red token conflict untouched
(filed §2.2) · Inc03 R2 rejected package preserved untouched ·
untracked tree items (`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
