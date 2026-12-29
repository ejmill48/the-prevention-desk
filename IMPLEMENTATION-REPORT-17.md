# Implementation Report — Increment 17: study-journey polish

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `6b544b7` (Increment 16,
verified first-hand before building). Local commit only — no push, no
merge, no deploy. Authority: Standing Development Authorization
(isolated development, design, testable artifacts) under Eric Miller's
Dec 23, 2026 "Dont stop working all day." CX lane: flashcard study
session, practice session summary with miss-journal surfacing, Career
Passport empty-state guidance — each extending the existing surface and
store, no duplicate systems. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152, pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch DARK, ERG quarantine
fenced, FO1 recovered set untouched, original-pool seating gate closed
(manifest `rulingReference` null, untouched), no bank/body bytes changed.

## 1. What was built

**Flashcard study session** (`webapp/components/CanonicalFlashcards.tsx`
+ `webapp/lib/practice-state.ts`). The full bound deck seated in
Increment 14 is now a study session: **Shuffle deck** (seedable
Fisher–Yates, `shuffledFlashcardOrder` — a true permutation, bound
order never mutated) with **Reset to bound order**; flip a card, then
mark it **I know this** / **Still learning** (marking is disabled until
the card is flipped — mark honestly, not blind); **Review still-learning
cards** filters the deck to the unknown set; session counts (known /
still learning / unmarked of total) stand on the face, with an
all-marked completion line. Marks record in the **existing
practice-state store's envelope** (`flashcardMarks`, beside
events/practiceDetails — `recordFlashcardMark` / `loadFlashcardMarks` /
`currentFlashcardMarks`): latest mark per card wins, history kept,
every mark `serverVerified: false` / `credentialAward: false`, no
credit and no score ride on a mark (proven: practice XP and finalized
events unchanged). Identity validation fails closed (unknown
track/lesson or a mark outside known/unknown records nothing); a
throwing storage write returns `{saved: false, saveError}` and the face
shows a `role="alert"` — never a silent success. The deck reads marks
through `useSyncExternalStore` (the Passport panels' pattern), so marks
written here or in another tab re-render the deck; the prerendered face
carries no device state.

**Practice session summary + miss-journal surfacing**
(`webapp/components/CanonicalLessonReader.tsx` +
`practiceSessionSummary` in `lib/practice-state.ts`). Once at least one
bound item is answered, the lesson face carries a summary in counts
only — answered of total, matched the bound key, missed, not yet
answered (unanswered is neither correct nor missed) — no percentage, no
score. Missed items surface **by registryId only**, with their bound
rationale/citation standing above and the remediation surface named.
The Miss Journal is surfaced at its ruled shape: at most
`MISS_JOURNAL_SESSION_CAP` (3, imported from `lib/miss-journal.ts`, not
re-stated) short entries per practice session in the member's own
words, this session's candidate ids listed, link to
`/profile/miss-journal` — and the face says plainly that nothing is
written to the journal for the member and no question text is copied
into it (an entry references the item by its id only). No journal write
path was added; the journal's privacy fence is untouched.

**Career Passport empty-state guidance**
(`webapp/components/PassportAcademyProgress.tsx`). When no lesson
carries a finalized attempt on this device (`totalCompleted === 0`),
the Passport now says so as an honest empty state — nothing pre-filled,
no progress invented, a preserved legacy balance (when present) named
as carrying no per-lesson record — and walks the three steps that fill
it: pick an academy/first lesson, work the lesson + practice + flashcard
deck, finalize (first finalized attempt 1 practice XP, replays zero),
with the Miss Journal named for write-ups. The boundary stands on the
card: device-only practice state, `serverVerified: false`,
`credentialAward: false`, clearing site data clears it. The same panel
now also surfaces the device's flashcard mark counts (known / still
learning, marks earn no credit) from the same store envelope — the
tracking built above is readable where the learner's record lives.
Per-academy counts, resume links, and the no-blended-percentage rule
are unchanged.

## 2. Verification (logs in `inc17-logs/`)

- Journey battery **307/0** (291 + 16 new J-study checks, none
  weakened): shuffle is a permutation of the real ff1 deck (65 cards),
  seed-deterministic, reorders, different seed deals differently, bound
  order unmutated; marks record/latest-wins/history-kept with boundary
  flags false; marks grant no credit (XP + events unchanged); invalid
  track/lesson/mark fail closed; throwing storage returns
  `{saved:false}` and records nothing; session summary counts;
  practice summary counts with unanswered never a miss; miss-journal
  candidates are missed ids only, capped at the session cap; summary
  carries no percentage/score; face contracts for all three surfaces
  including holds (no Talk to Dispatch surface added,
  scoredSimulationEligible never true on touched faces).
- Build exit 0, 555 pages (boundary check inside the chain: BOUNDARIES
  HOLD, 188 accounted). Prerendered Passport HTML carries the
  empty-state guidance; prerendered lesson faces carry the shuffle
  session.
- Canonical route check ALL CHECKS PASSED, census 152/152 ·
  practice-state 65/0 · Delivery Guard 33/0 · miss-journal 46/0 ·
  engines 48/48 · ingestion gate 18/0/0 · unified gate battery 15/0 ·
  leak probe NO LEAKS · gate posture AS SPECIFIED · served smoke 19/0 ·
  tsc 0 · ESLint on touched files 0/0.
- **No bank/body bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` taken before and after the increment is
  byte-identical (manifest sha256
  `0aad95b2a78a0f3566d1459be9b861eba86c5ee87f27560c029343341e966502`
  both times); `git diff --stat` touches only the five code files
  below plus this report and `inc17-logs/`.
- Note: the leak/gate probes' hardcoded ports (3120–3123) were held by
  stale `next-server` processes left by the Increment 16 probe run
  (started 00:46 PST, before this increment); those four stale probe
  servers were stopped so the probes could boot, and the servers this
  increment's probes left behind were stopped after — ports clear at
  close. No other process was touched.
- Browser-level behavior NOT TESTED. Independent acceptance (Slappy2)
  still owed for Increments 12–17.

Files changed: `webapp/lib/practice-state.ts`,
`webapp/components/CanonicalFlashcards.tsx`,
`webapp/components/CanonicalLessonReader.tsx`,
`webapp/components/PassportAcademyProgress.tsx`,
`webapp/scripts/journey-academies-harness.mjs`, this report,
`inc17-logs/` (14 logs).

## 3. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced in every reader ·
FO1 recovered set untouched · original-pool gate closed
(`rulingReference` null on both tracks, manifest untouched) ·
pricing DEFERRED, nothing re-priced · Inc03 R2 rejected package
preserved untouched · untracked tree items (`SLAPPY2-ACCEPTANCE/`,
`inc11-logs/`, `incoming/increment-12-inc03r2-bank/`) preserved
unstaged · no push/merge/deploy; this tree's HEAD is local-only.
