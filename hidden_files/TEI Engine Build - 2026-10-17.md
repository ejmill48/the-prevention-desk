# TEI Engine Build — 2026-10-17

**Scope as ordered:** engine + tests ONLY. The 10 held EMT TEI pilots (W1-07/25/34/49 ordering; W1-10/19/22/28/39/45 multi-select) were read in the EMT master to design faithful formats; **none of their text ships anywhere** — all test fixtures are invented synthetic content. No pilot was integrated, no bank file changed (the EMT bank is byte-identical after the audit's temporary fixture swap — SHA-256 verified by the audit itself), no printed bank count, QOTD constant, or marketing copy changed. Working tree only — **not committed**.

## What shipped

### Schema (lib/types.ts)
- `QuestionType = "single" | "multi" | "order"`. On `Question`: optional `type` (absent = "single"), optional `answerIndices` (multi key — the complete correct set), optional `correctOrder` (order key — option indices in correct sequence, a full permutation).
- For TEI items `answerIndex` carries the **sentinel -1**; the real key lives only in the type-specific field. Every pre-TEI record (no `type`, no TEI fields, real `answerIndex`) validates unchanged.
- `PublicQuestion` gains a required `type` — presentation data (which control to render). The shape still has **no key field of any format**, so no projection of a paid question can leak a key.
- `AnswerInput` gains optional `selected` (multi) and `order` (order); `chosen` unchanged.
- `GradeReviewItem`: single items return the exact pre-TEI field set (byte-identical responses — proven below). TEI items additionally carry `type`, the student's submitted shape, and the key, revealed only post-grading under the existing entitlement gate.

### Engine core (lib/tei.ts, new)
Pure module, zero runtime imports, shared by the server grader (lib/grading.ts), the client grader (QuizEngine `finishClient`), and the audit (imported directly under Node type stripping) — the scoring rule exists in exactly one place.
- `validateQuestion()` — full schema rules per type (TEI keys present/absent exactly where they belong, unique in-range set, true permutation, -1 sentinel).
- `sanitizeAnswerInput()` — the wire is never trusted: non-integers dropped, `selected` de-duplicated, both arrays capped at 16, out-of-range values kept (they can only grade wrong). /api/grade now cleans every entry through it; single-answer behavior is unchanged (same drop/coerce semantics as the inline code it replaced).
- `gradeQuestionAnswer()` / `isCorrectAnswer()` / `isAnswered()` / `keyIndices()`.

### Scoring rule — all-or-nothing, both new formats
- **multi:** correct iff the student's set **equals** the key set — a missing OR extra selection scores the item wrong. No partial credit.
- **order:** correct iff the sequence matches position-for-position.
- **single:** unchanged. Unanswered (any format) is wrong.

Reasoning: (1) the Desk's readiness math (Desk Check verdicts, the Exam Sim scaled-75 readout) is built on binary items; partial credit would inflate the pace signal the brand promises to keep honest ("pace, not a promise"); (2) it matches the pass rules the shipped samples already use; (3) it is the conservative read for certification prep, and it is stated to the student in the UI before they answer ("Scored all-or-nothing — the full correct set / the exact sequence earns the point").

### Rendering (components/QuizEngine.tsx, app/globals.css)
- **Multi:** real checkbox inputs in `.optbtn`-styled labels (picked/right/wrong states incl. dark mode), a live "N of M selected" count with `aria-live`, the select-all-that-apply + scoring-rule line, and — in client-graded samples — an explicit **Check answer** button (a set can't auto-reveal on a single pick); reveal locks the set.
- **Order:** a list of rows in the student's current sequence with position numbers, **drag** (mouse) plus **↑ / ↓ buttons** on every row (the keyboard/touch path; HTML drag doesn't fire reliably on touch), `aria-label`s naming the option being moved, focus-visible outlines matching the existing system, per-position right/wrong styling after a sample reveal.
- All TEI state lives in **original bank index space**, translated at the render/pick boundary through the existing shuffle permutations — an untouched order item submits the arrangement the student was first shown (the shuffled display order), exactly like single picks surviving the shuffle.
- Results review renders per type: selected set vs correct set (letters + full texts), your order vs correct order (full sequence), single lines untouched. Answer counting, the unanswered warning, and the timer treat TEI items correctly (an order item always presents an arrangement, so it counts as answered; a multi item counts once ≥1 box is checked).

### Attempts persistence + migration 0006
- `attempt_answers` (0001) holds one integer per answer — a set/sequence cannot fit. **New migration `supabase/migrations/0006_tei_attempts.sql`** (additive only): `chosen_index` becomes nullable; adds `chosen_set integer[]`, `chosen_order integer[]`, `question_type` (default 'single') with a shape check tying the populated column to the type; the `questions` table gains `question_type` / `answer_indices` / `correct_order` with the same shape discipline (existing rows default to valid 'single'; TEI rows use the -1 sentinel, keeping `answer_index` NOT NULL).
- **Sitting order update: 0001 → 0002 → 0003 → 0004 → 0005 → 0006 → entitlements(order_id) index.**
- lib/attempts.server.ts writes TEI rows in the new shape (single rows exactly as before). The dev store persists attempt summaries only (as it always has — there is no per-answer dev table), and the audit proves TEI run summaries land there. The SQL is desk-checked against the 0001/0003 patterns; like 0005, it has not run against live Postgres (no Supabase project yet) — the sitting's test-order sweep should take a TEI-bearing run through grading once pilots are live (that sweep item belongs to the integration pass, §Integration).

### QOTD guard (lib/questions.ts)
`QOTD_POOL` now also requires effective type "single" — the QOTD card renders one-pick options against `answerIndex`, so a TEI item in the pool would render unanswerable. **Proven a no-op today**: the audit derives the pool from the raw bank files with and without the guard and compares the full id sequence — identical, N = 390, epoch anchor and day-20743 pick unchanged, STEP 89 still coprime. No QOTD constant changed.

## Tests — scripts/tei-audit.mjs (new), plus golden fixtures

Golden fixtures (`scripts/fixtures/grade-golden-*.json`) were captured from the **pre-change build** before any edit: the exact request payloads and raw response bodies for EMT sample, FI-I sample, and FF-I system grading.

**tei-audit: 77 passed, 0 failed.**
- *Phase 1 — unit (38 checks):* all **440** shipped bank records (390 cert + 50 timed) validate unchanged and read as effective "single"; the 6 synthetic fixtures validate; 6 malformed TEI shapes are rejected; the scoring rule holds (exact set, unsorted set, missing, extra, empty, foreign-field, adjacent swap, reverse, missing/extra step); sanitization drops junk, de-dupes, caps at 16; a single review item's key set/order is exactly the pre-TEI shape.
- *Phase 2 — golden regression:* production build + `next start`; all three golden grade responses are **byte-identical** to the pre-TEI build.
- *Phase 4 — QOTD data:* pool id sequence identical with/without the guard; N = 390; anchor + pick + coprimality hold.
- *Phase 3 — end-to-end (fixture bank swapped into a dev server, restored byte-for-byte after):* the owner system page serves TEI questions with `type` in the payload and **no key field of any format anywhere in the page**; a non-owner gets zero question data on the page and **403** from /api/grade with no key material in the body; all-correct run scores 6/6 with keys revealed in the post-grade review; missing/extra/swapped answers all fail (2/6 — only the untouched items); empty submission 0/6; forged payloads (string instead of array, junk entries, a 40-entry set, TEI fields aimed at single items) grade safely at 0 with the persisted set capped; attempt summaries for the 6/6 and 0/6 runs persist in the dev store; the sample page SSR-renders the multi checkbox UI (bank A) and the ordering UI with move buttons (bank B, order item first).

**Existing suites re-run on the changed tree:**
- `npm run build` ✓ (also the audit's final rebuild over the real banks) · `npm run lint` ✓ clean · `npx tsc --noEmit` ✓ clean.
- Voucher audit: **22 passed, 0 failed.**
- Readiness parity: **all cases match.**
- Tutor audit: **74 passed, 0 failed** on the confirming re-run. (The first run showed 72/74 — E3 provider-call count and the F2 QOTD cache-row check, both inside tutor-internal state: the suite shares a mutable dev tutor DB across its server boots, and the QOTD pick the F2 check keys on is proven identical with/without this build's guard. The identical suite passed 74/74 immediately after, with this build's changes in place. Recorded here rather than smoothed over: if E3/F2 recur on a future run, treat them as tutor-suite state flakiness to be run down by the Keeper, not as a TEI regression signal.)

## Files changed

Modified: `webapp/lib/types.ts` (schema), `webapp/lib/grading.ts` (shared per-item grader), `webapp/lib/questions.ts` (toPublic type + QOTD guard), `webapp/app/api/grade/route.ts` (sanitize via tei.ts), `webapp/lib/attempts.server.ts` (TEI answer rows), `webapp/components/QuizEngine.tsx` (rendering, state, client grading, review), `webapp/app/globals.css` (TEI control styles + dark mode + focus).
New: `webapp/lib/tei.ts`, `webapp/supabase/migrations/0006_tei_attempts.sql`, `webapp/scripts/tei-audit.mjs`, `webapp/scripts/fixtures/tei-bank.json` (synthetic), `webapp/scripts/fixtures/grade-golden-{sample-emt,sample-fi1,system-ff1}.json` (pre-change captures).
Untouched, deliberately: every bank JSON, the QOTD constants, `bankHashOf`, the tutor corpus + provider, all printed counts and copy outside the engine's own control labels.

## Integration checklist — flipping the 10 pilots live (LATER pass, not this build)

1. **Convert the pilots to bank records.** Multi pilots map 1:1 (options A–F as authored; `answerIndices` = the keyed set; `answerIndex: -1`; `type: "multi"`). Ordering pilots were authored as "which option gives the correct order?" with the steps numbered in the stem — convert each to a true `order` record: `options` = the numbered steps in their authored (numbered) order, `correctOrder` = the keyed sequence as option indices, and the stem rewritten to drop the now-redundant numbered list + "which option" framing (the UI numbers the rows itself). SME (Eric) re-reads the converted stems before they ship — the conversion changes what the student sees.
2. **Append to `webapp/data/questions/emt.json`** (and the static/app banks via the normal generator pipeline — three-surface parity is a separate workstream's habit; the webapp is this build's surface). EMT 90 → **100**. Verify every converted record with `validateQuestion` (the audit's Phase 1 pattern) before commit.
3. **Distribution check vs the NREMT bands** at n=100. The pilots' domains, counted from the master: Primary +4 (W1-07, W1-10, W1-34, W1-39), Treatment +3 (W1-19, W1-22, W1-45), Operations +2 (W1-25, W1-49), Scene +1 (W1-28), Secondary +0. Added to the live 90 (Scene 16 · Primary 37 · Secondary 7 · Treatment 20 · Operations 10): Scene 17 (17.0%, band 15–19 ✓), Primary 41 (41.0%, band 39–43 ✓), Secondary 7 (7.0%, band 5–9 ✓), Treatment 23 (23.0%, band 20–24 ✓), Operations 12 (12.0%, band 10–14 ✓). All in band — but re-verify from the shipped file at integration, not from this note.
4. **Printed counts:** every surface that prints 90/390/440 changes (cert data `bankSize`, hero corpus line, product copy) through the normal count-update path — printed numbers must equal the live count exactly, per standing rule.
5. **QOTD:** N 390 → **400** (the pool is derived, not hard-coded — the number moves on its own when the records land). STEP 89: gcd(89, 400) = 1, so the full-cycle property survives; still re-run the exhaustive cycle proof at N=400 and re-anchor the archive expectations (picks re-anchor from the flip day, as designed). The pilots enter the pool only because they are EMT bank records — note the pool guard keys on *type*, not provenance: TEI items stay OUT of the pool (the guard holds) until a deliberate QOTD-format decision is made. Decide explicitly: leave the guard (QOTD stays single-only — recommended; the QOTD card has no TEI rendering) or build QOTD TEI rendering first. **Do not let the pilots drift into the pool by removing the guard casually.**
6. **EMT 15-Q sample composition — recommendation: DO change it, deliberately.** The sample is drawn proportionally from the bank by `sampleFor`, so its composition shifts on its own when the bank grows; whether a TEI item lands in the 15 depends on the domain allocation + spread picks. Decide on purpose: (a) let the draw fall where it falls and regenerate the sample weak-spot reports from real runs of the new sample (the standing regenerability rule — required if the sample's questions change at all), or (b) pin the sample to the current 15 single items and add ONE TEI item by swapping a same-domain single out — the stronger marketing/teaching move ("current-format questions, free to try"), at the cost of a hand-pinned sample. Either way the static site + app samples must match (three-surface parity), and the sample reports regenerate from real runs.
7. **Tutor corpus — pilots stay EXCLUDED until this step is done.** Before any TEI record enters `data/tutor/corpus.json`: extend `bankHashOf` in lib/questions.ts **and** scripts/build-tutor-corpus.mjs in lockstep so the hash covers the TEI key (today it hashes `answerIndex` = -1 for TEI, so a key edit would not invalidate cached explanations); fix the corpus text composition (`q.options[q.answerIndex]` is meaningless at -1 — compose the key set/sequence as text); and handle lib/tutor/provider.ts, which reads `q.answerIndex` for its "Correct answer" line and distractor filter. Then rebuild the corpus + re-run the tutor pregenerate/audit.
8. **Supabase import:** migration **0006** must be applied (sitting order above) and the questions import extended to carry `question_type` / `answer_indices` / `correct_order`; take one TEI-bearing graded run through the production attempt write as a sitting proof (the 0006 shape check will reject a mis-shaped row loudly, by design).
9. **Marketing claims:** only after 1–8 verify may any surface claim TEI / "current-format" / multi-select / ordering practice. The TEI engine's existence alone does not make that claim true.
10. **Static site + app parity:** the static engines (site + app) are separate code — this build covers the webapp only. The pilots must not go live on the webapp alone if the surfaces would disagree on the EMT bank; sequence the static/app TEI rendering in the same integration or gate the webapp bank flip on it.

## Honest limits of this build
- Interactive UI behavior (checkbox toggling, drag, button reordering) is proven by SSR markup + the props/state contract + the shared-grader unit tests; there is no jsdom/browser harness in this repo's test approach, so no synthetic "click" test exists. A human pass over a fixture bank (the audit's Phase 3 setup) is the current ceiling.
- Migration 0006 is desk-checked, not yet run against live Postgres (no Supabase project exists yet) — same status as 0005.
- The FI-II timed bank and the sim carry no TEI items and need none; `bankForMode` handles TEI uniformly if that ever changes.
