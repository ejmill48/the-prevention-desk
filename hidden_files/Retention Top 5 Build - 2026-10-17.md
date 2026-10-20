# Retention & Delight Top 5 — Build Report (2026-10-17)

**Scope:** RD-1 Today's Mission · RD-2 Due at the Desk · RD-3 Desk Marks · RD-4 QOTD Streak Freeze · RD-5 The Readout — built as one interlocking build across all three surfaces (webapp, static site, app PWA). Working tree only; nothing committed, published, or sent. Coordinator review pending.

**Result: everything shipped and verified.** Full pipeline `build_all.py` green (BUILD OK — generation, site QA incl. new retention harness, app tests 65/65, bake, baked QA: 104 pages, aria-live regions 142 ≥ floor 132, ZIPs fresh). Webapp `npm run build` green, `npm run lint` green (0 errors, 0 warnings). Deterministic retention audit: 47 checks, all green. Claim census on baked output: zero hits in new copy.

## Shared core (why the five interlock)

One semantics, implemented once per surface and pinned to the same fixture matrix everywhere:

- **Webapp:** `webapp/lib/retention.ts` (pure TS) — day math, freeze, marks, mission, instructor bank.
- **Static site:** `files/site/retention.js` (`window.PDRetention`) — identical logic/copy for site pages; the QOTD pool engine (`tmp-build/qotd_pool.py`) carries its own freeze copy because it is generated standalone, and qa.py runs the SAME freeze matrix against both and asserts they agree field-for-field.
- **App:** `PDDesk` in `files/app/app.js` — identical logic/copy; fixtures in `files/app/checks.js`.

The instructor-line bank (10 lines) and all rule/label copy are byte-identical on the three surfaces.

---

## RD-1 — Today's Mission

**Composition (identical everywhere):** segments in order — ① Today's rep: Question of the Day (checks when answered) ② "Your drag is {weakest domain} — 8 questions" (omitted until a weakest domain exists) ③ "{N} flashcard(s) due when you're ready" (only when dues exist; an unknown count omits the segment — never invented) ④ PLUS + exam within 14 days: "Exam's close — one timed Sim block at real pace". One primary button starts the first open segment; when all check: **"Done for today. The standard's met — tomorrow's rep posts at 5 PM."** Countdown line where an exam date is known: "Exam in N days", plus " — this pace holds" only when the Desk Check verdict for the attempt set is literally "On pass pace" (parity-pinned against `readiness.server.ts` in the audit — the pace flag aggregates domains by name exactly like the canonical verdict, so the Mission can never disagree with the Desk Check).

- **Webapp /profile:** full card (`components/TodaysMission.tsx`) under the exam countdown — QOTD state from the on-device streak record, drill-done = any attempt today, weakest from server attempt history (weakest-domain rule matches the Desk Check aggregation — no evidence floor, deliberately, for coherence), PLUS sim segment when the exam is ≤14 days out.
- **Webapp landing:** `MissionSlot` — signed-in members get the composed card; visitors get the honest taste card (today's free rep + a free sample) with the member Mission described as what it is. No fake personalization.
- **Static site home + profile:** card filled from on-device stores (QOTD streak store, latest saved Desk Check `pd_diag_<cert>` for the weakest domain + drill-done, flashcard piles for dues). No countdown line — the static profile has no exam-date store (see Scope-downs).
- **App home:** same composition from PDStore runs + PDReadiness weakest + app piles; drill deep-links to the demo's Domain Drill surface (demo.html).

## RD-2 — Due at the Desk

**Rules (the slate's, printed on both flashcard hubs in one sentence):** "Still-learning cards resurface in 1 day, then 3 days, then 7 — and a card you know cold at its review graduates off the schedule. Due cards lead the deck when their day comes."

- Mark **Still learning** → due tomorrow, stage 0. Mark **Know** at/after its due day → stage 0: +3 days (stage 1); stage 1: +7 days (stage 2); stage 2: **graduates** (schedule cleared). Mark Know early or unscheduled → schedule unchanged. A missed Know at review (marked Learn) restarts at +1 day/stage 0. Know-pile cards with a live schedule still resurface on their due day for confirmation reviews — that is what stages 1–2 are.
- **Schema:** pile entries gain `due: {idx: day}` + `stage: {idx: 0|1|2}` alongside the untouched `know`/`learn` arrays, in the existing stores (`pd_flashcards_v1` site, `pd_app_flashcards_v1` app). **Migration:** on first load, still-learning cards without a schedule become due today at stage 0. Pre-change saves load unchanged otherwise — proven by fixture on both engines (old-shape store JSON → dues compute sanely, Know pile never scheduled).
- **Surfaces:** due cards lead the session queue in due order (site flashcards.js, app demo fcBuildQueue) with a "⏰ N due when you're ready" count on every deck in the picker, a ⏰ marker on due cards in-session, and the total due count feeding Today's Mission. Copy never shames: always "due when you're ready", never "overdue".

## RD-3 — Desk Marks

**Launch set (the slate's):** First Rep · 100 Questions Answered · 500-Question Club · Domain Leveled (per domain) · 7-Day Streak · Full Sim Finished (PLUS; complete 50-question Exam Sim, any score) · Deck Cleared. Earned marks are permanent, carry the earned date, render as the brand shield (filled, track accent for domain marks) on the profile; unearned marks show as outline teasers with the honest requirement. No points, no totals beyond the count line, nothing comparative, nobody else sees them.

**Thresholds chosen where the slate left them open (documented per instructions):**
- **Domain Leveled = a domain at ≥75% across ≥10 answered questions** (aggregate). The slate said "the Desk Check mastery line"; the Desk Check publishes 75 as its pass-pace line, so 75% is the mastery line — and the 10-question floor keeps a 4/5 fluke from "leveling" a domain. Conservative on both axes.
- **Full Sim Finished = a completed sim of ≥50 questions** (the Exam Sim's size), any score.
- **First Rep = first graded run.** Recorded sample diagnostics count — the canonical readiness math counts every recorded run, so marks do too (parity over novelty).
- **Earned dates:** webapp attempt-marks carry the TRUE crossing date computed from attempt history (e.g. the 100-club stamps the day the cumulative total crossed 100). Device-evidence marks (streak, deck) stamp the first-observed date into a permanent on-device record (`pd_marks_v1` site/webapp, `PDStore.marks` app) — first date wins, never un-earns.

- **Webapp /profile** (`components/DeskMarks.tsx`): full set earnable — attempts (First Rep, q100/q500, Domain Leveled per cert+domain, Full Sim) + on-device streak (7-Day). Deck Cleared shows as a teaser captioned to the decks (the webapp has no piles — honest caption, see Scope-downs). Non-PLUS viewers see the Full Sim mark with the house 🔒 teaser.
- **App profile:** full set earnable from PDStore runs (First Rep, q100/q500, Domain Leveled per domain, Exam Sim finish), streak, and piles (Deck Cleared, totals from the deck globals when unlocked).
- **Static profile + flashcards page:** First Rep (earliest saved Desk Check), 7-Day Streak, Deck Cleared (earned on the flashcards page, which holds the deck totals; the shared `pd_marks_v1` record makes it appear on the profile strip too). q100/q500/Domain Leveled/Full Sim render as teasers with a printed note that they are tracked where full run history lives — the account library and the app (see Scope-downs).

## RD-4 — QOTD Streak Freeze

**Final semantics (identical on every streak surface):** one missed day per calendar month is covered automatically. Answer after exactly one missed day → the freeze applies: streak +2 (missed day + today), freeze stamped to the **missed day and its month** (a Jan 31 miss answered Feb 1 spends January's freeze; a February miss later that month is still covered). A second miss in the same month, or a gap of 2+ missed days, resets the streak to 1 — the freeze never stacks and is never sold or granted. A backwards clock is a no-op ("never punish"). The rule prints on the streak chip itself, exact copy: **"One freeze a month — life happens. It covers a missed day automatically."** When a freeze fires: "🧊 Freeze used — streak held at N. Yesterday got covered; the chain is intact."

- **Webapp** (`QotdWidget` + `lib/retention.ts` advanceStreak): store `pd_qotd_streak` gains `fzMonth`/`fzDay`; the held message also restores on later same-day visits.
- **Static site + app QOTD pool** (`qotd_pool.py` engine → both pool variants): `pdStreakAdvance`/`pdStreakTouch`, store `pd_qotd_streak_v1` gains the same fields; render shows the freeze-held, keep-alive, and freeze-holding states plus the rule line.
- **App** (`PDStreak.touch` → `PDDesk.advanceStreak`): `PDStore.qotd` gains the same fields while `last` stays a `toDateString()` so every existing reader keeps working; renderQOTD shows the same states and copy.

**Proof:** the freeze matrix (start/continue/freeze/spent-reset/gap-reset/Jan-31→Feb-1 rollover/February-still-covered/month-boundary continue/backwards-clock/standing reads) runs green in all three suites (webapp audit, app checks, qa.py harness — the harness also asserts the site retention.js and the generated pool engine agree field-for-field on every case). An end-to-end simulation through the shipped `pdStreakTouch` with a controlled clock (answer → skip a day → answer = freeze, streak 3, correct fzDay/fzMonth; skip again → answer = reset; same-day = no-op) passes.

## RD-5 — The Readout

**What ships:** a readiness ring (SVG, cert accent on webapp/static sample pages, FI-II ember in the app's FI-II engines) + per-domain bars that fill in sequence + one rotating instructor line, on the results screens. The 10 instructor lines (identical bank everywhere): "Fast is fine. Findable is what passes." · "You don't rise to the exam. You fall to your tabs." · "The code book isn't the obstacle. It's the tool — learn where it keeps things." · "A wrong answer with a citation is a lesson. A right answer without one is a rumor." · "Inspectors don't cram. They rehearse." · "Read the stem twice. The points hide in plain words." · "A weak domain isn't a verdict. It's an assignment." · "Show up again tomorrow — a streak is just showing up, counted." · "Know why the other three are wrong, and the right one takes care of itself." · "Tab it, find it, cite it. That's the job, and that's the exam." Rotation never repeats the previous line for the same user (last index kept on-device under `pd_instructor_last` on all surfaces); the slate's weakest-line-last holds (bars sort strongest→weakest, the existing Fix CTA follows).

- **Webapp QuizEngine results** (`components/Readout.tsx`): both branches — the member results (ring + animated bars replace the static bars) and the visitor sample report (ring + instructor line for everyone; bars only after the report is saved — the save gate is untouched: pre-save, per-domain scores stay blurred exactly as before). The webapp review list already expands every rationale, so "first missed CODE CHECK expanded by default" was already true there — no change needed.
- **Static cert sample end screens** (gen_certs): ring + instructor line in both states; animated bars replace the text rows in the saved state only; unsaved keeps the blur gate. The qa fi2 click-path harness (which asserts the literal end-screen strings incl. "Sample complete: 15 of 15.") stays green.
- **App demo:** timed tests + Mini-Exam results get ring + bars + instructor line; the sample diagnostic (the app conversion moment) gets the ring + line for everyone and bars inside the saved report (behind the same save gate as the scores); the save-handler swaps in the bars too. **First-miss change (all app timed results):** the first missed question now renders expanded by default with its CODE CHECK rationale; remaining misses stay behind the review toggle (relabeled "Review your other misses (N)").
- **Motion/a11y:** animation is a mount-time fill (values render at 0, transition to final); the global `prefers-reduced-motion` rules on all three surfaces kill the transitions so reduced-motion users get the static final state; rings carry `role="img"` + aria-label with the same numbers as text; bars keep their text values; nothing animated is interactive or carries meaning the text doesn't.

---

## Verification (all on the final tree)

| Check | Result |
|---|---|
| `build_all.py` (gen → site QA → app tests → bake → baked QA → ZIPs) | **BUILD OK** |
| App tests (`run-tests.mjs`, in pipeline) | **65/65** (14 new RD checks incl. old-save fixture) |
| Webapp `npm run build` / `npm run lint` | **green / green** (0 errors, 0 warnings) |
| `webapp/scripts/retention-audit.mjs` (new) | **47 checks, all green** — freeze matrix, marks crossings, mission composition, pace-flag parity vs the canonical Desk Check verdict on shared fixtures, instructor no-repeat + banned-language scan |
| qa.py retention harness (new) | green in-pipeline — site retention.js vs generated pool engine agree on the whole freeze matrix; due intervals/graduation/migration; static marks; mission |
| Baked a11y guard | 104 pages, **aria-live 142 ≥ floor 132** |
| Baked census — presence | freeze rule (exact string) in every tier (site visitor/member/plus + app); "Today's Mission" every tier; "Desk Marks" every tier; due-rule sentence on both flashcard hubs; done line + instructor bank present per surface |
| Baked census — claims | **zero hits** for guarantee/prediction language in new copy (banned-pattern scan restricted to new-copy files; the only "predicts" hit in the corpus is a pre-existing EMT bank rationale about trauma mechanisms — question data, not new copy). Instructor bank separately regex-scanned in all three suites |
| Old-save compatibility | fixture-proven twice (app checks + qa harness): pre-change pile store (no `due`/`stage`) loads, migrates, dues compute sanely |
| Freeze behavior | matrix-proven on all 4 implementations + end-to-end `pdStreakTouch` clock simulation (miss → freeze; second miss same month → reset) |

## Deliberately scoped down vs the slate (with reasons)

1. **Static site: no exam-date countdown in the Mission, and no q100/q500/Domain Leveled/Full Sim marks earned locally.** The static architecture has no exam-date store and no run-history store — its evidence is saved Desk Checks (one per cert, latest only), the streak, and the piles. Inventing the missing evidence would violate the "real evidence only" law, so those marks render as teasers with a printed pointer to the account/app, and the Mission omits the countdown. Everything the static stores CAN prove is earned there (First Rep, 7-Day Streak, Deck Cleared, full Mission with drill + dues).
2. **Webapp Mission has no flashcards-due segment.** The piles live on the static site and in the app; the webapp has no deck store. The segment is omitted (never faked), and both surfaces that own piles carry it.
3. **Webapp Deck Cleared is a teaser, not earnable there** — same reason (no piles in the webapp); its caption says where decks live.
4. **App Readout accent is FI-II ember** in the timed/Mini-Exam engines (those banks are FI-II); the sample diagnostic uses ember for all certs rather than per-cert accents — the app diagnostic data carries no accent field. The webapp + static sample pages do use per-cert accents.
5. **First Rep counts recorded sample diagnostics** (readiness parity) — a judgment call where the slate's "first graded run" was ambiguous; recorded samples are graded runs in the house's own accounting. Signed-out samples are never recorded and never earn anything.
6. **Mission drill-done on the webapp = any attempt today** (the mission can't distinguish a drill run from any other run in the attempt record; the segment names the weakest domain and links its practice desk, and any graded work there today checks it).

## Files

- **Webapp:** `lib/retention.ts` (new), `components/Readout.tsx` / `TodaysMission.tsx` / `DeskMarks.tsx` / `MissionSlot.tsx` (new), `components/QotdWidget.tsx`, `components/QuizEngine.tsx`, `app/profile/page.tsx`, `app/page.tsx`, `app/globals.css`, `scripts/retention-audit.mjs` (new).
- **Static site:** `files/site/retention.js` (new), `files/site/index.html`, `files/site/profile.html`, `files/site/flashcards.js`, `files/site/styles.css`; generators `tmp-build/qotd_pool.py` (freeze engine), `tmp-build/gen_certs.py` (Readout end screen), `tmp-build/gen_flashcards.py` (rule copy + marks strip + retention.js load), `tmp-build/qa.py` (retention harness).
- **App:** `files/app/app.js` (PDDesk + freeze-aware PDStreak/renderQOTD), `files/app/demo.html`, `files/app/index.html`, `files/app/profile.html`, `files/app/styles.css`, `files/app/checks.js` (+13 fixtures), `files/app/tests/run-tests.mjs` (PDDesk global + structural check).

Not mine / untouched: `hidden_files/evolution-backlog.md` and `files/Gaps and Firsts - Innovation Slate - 2026-10-17.md` show as modified/untracked in git status — they were already in the tree from other work; this build did not touch them. Nothing in this build was committed.

---

## Correction addendum — Oct 17, 2026 (RD-4 wrapper persistence defect)

**Defect (found by independent cross-verification, §2(d) of the Cross-Verification report):** the streak RULE (`advanceStreak`) was a correct backwards-clock no-op on every surface, but two persistence WRAPPERS overwrote the result: `files/app/app.js` `PDStreak.touch()` stored `last: today` (the device's current day, in the store's Date#toDateString format) unconditionally, and `webapp/components/QotdWidget.tsx` `answer()` did the same with the ISO day. An answer made with the device clock rolled back therefore regressed the stored `last`; the next on-time answer manufactured a 2-day gap whose "missed day" was actually answered — a phantom reset (streak 8 → 1, reproduced by the verifier) or, with the freeze unspent, a phantom freeze consumption. The static pool engine (`pdStreakTouch`) already persisted `adv.state` verbatim and was correct.

**Call-site census (every consumer of `advanceStreak` / every streak-state writer):**

| Site | Role | Verdict |
|---|---|---|
| `tmp-build/qotd_pool.py` → `pdStreakTouch` (site + app `qotd-pool.js`) | wrapper | CORRECT — persists `JSON.stringify(adv.state)` verbatim |
| `files/app/app.js` `PDStreak.touch()` | wrapper | **DEFECTIVE → FIXED** |
| `webapp/components/QotdWidget.tsx` `answer()` | wrapper | **DEFECTIVE → FIXED** |
| `files/site/retention.js` `PDRetention.advanceStreak` | rule copy | No persistence wrapper exists on the site — nothing persists its result; the site's only streak writer is the pool engine above |
| `webapp/components/DeskMarks.tsx`, `TodaysMission.tsx` | readers of `pd_qotd_streak` | Read-only (`getItem`); cannot regress `last` |
| `files/app/index.html`, `profile.html` | readers via `PDStreak.get()` | Read-only |
| `files/app/checks.js`, `webapp/scripts/retention-audit.mjs` (pre-existing fixtures) | tests | Exercise the pure rule directly — the coverage gap this addendum closes |

**Fixes (wrappers only — no rule changes, no other behavior changes):**

1. `files/app/app.js` — `PDStreak.touch()` now persists the advance result verbatim: `streak`/`fzMonth`/`fzDay` from `adv.state` (as before) and `last` from `adv.state.last`, converted from the ISO day key back through a local-midnight `Date` into the store's Date#toDateString format (the format existing readers compare against). With the clock rolled back, `advanceStreak` returns its input state, so the stored `last` now survives untouched.
2. `webapp/components/QotdWidget.tsx` — `answer()` persists `last: adv.state.last ?? today`. Runtime-verbatim in every reachable case: every `advanceStreak` return path stands on a real day (`started` sets `last: today`; `already`/`continued`/`freeze`/`reset` all carry a non-null `last`), so the `?? today` is unreachable — it exists only because the lib types `StreakStateLike.last` as `string | null` while the widget's stored shape requires `string` (the type error `next build` raised on the first re-prove run; the one-token fallback resolves it without touching the rule).

**Regression coverage (new fixtures drive the SHIPPED WRAPPER paths, not the pure function):**

- **App** (`files/app/tests/run-tests.mjs`, +6 checks): a dedicated VM sandbox (in-memory `PDStore`, controlled `Date`) drives `PDStreak.touch()` through two chains. Variant A (the verifier chain): seed last=Mar 12 / streak 7 / freeze unspent → Mar 13 answer continues to 8 → clock back to Mar 12, answer: event `already`, **stored `last` unchanged** → Mar 14 answer: `continued`, **streak 9, no reset, no freeze consumption**. Variant B (the verifier's exact reproduction): seed last=Mar 11 / streak 6 → Mar 13 answer spends the freeze on Mar 12's miss (streak 8, `fzDay` stamped) → rolled-back answer leaves `last` unchanged → Mar 14 `continued` to 9, freeze spent exactly once. Negative control: with the pre-fix line restored in a throwaway copy, the same harness reproduces the regression (stored `last` falls back to Mar 12; Mar 14 goes wrong) — the fixtures bite.
- **Webapp** (`webapp/scripts/retention-audit.mjs`, +6 checks, new "RD-4 wrapper" section): the compiled `QotdWidget` component itself is rendered through a minimal hook harness (fake `react` with real `useState` semantics + snapshot `useSyncExternalStore`, in-memory `localStorage`, controlled clock), its rendered option button is clicked, and the persisted `pd_qotd_streak` payload is asserted through the same two chains (streak 9 at Mar 14 in both; freeze spent exactly once in B, never in A; `last` never regresses). Harness-only concession: the emitted `require("@/lib/retention")` specifier is rewritten to the emitted lib path so plain node can load it — the executed logic is the shipped component.

**Re-prove (final tree):**

- `python3 ~/workspace/tmp-build/build_all.py` → **BUILD OK** (site QA green, baked a11y guard passed, F1/F3 guards passed); the baked `views/app/app.js` carries the fixed wrapper.
- App tests: **71 passed, 0 failed** (65 + 6 new wrapper fixtures), both standalone and inside the pipeline.
- Webapp: `npm run build` exit 0 (type check green), `npm run lint` exit 0, no findings.
- `node webapp/scripts/retention-audit.mjs` → **ALL GREEN, 53 emitted checks** (47 + 6 new widget-path fixtures).
- Verifier's chain re-run against all three surfaces' shipped paths: app wrapper (run-tests fixtures), webapp widget (audit fixtures), static pool engine (unchanged, already verbatim; its `pdStreakAdvance` harness inside `qa.py` green in the pipeline) → correct end-to-end everywhere. Claim 2's "identical semantics on every streak surface" is now true of the shipped behavior, not just the rule.

**Tooling:** this pass changed no `tmp-build` tooling. The cmp sweep did surface pre-existing drift from the RD build itself — `gen_certs.py`, `gen_flashcards.py`, `qa.py`, `qotd_pool.py` in `hidden_files/build-tooling/` were still the pre-RD copies (zero retention markers) — so all four were re-synced from the live `tmp-build` (the versions that just baked BUILD OK) and the full tooling cmp sweep now verifies clean.

Nothing committed, published, or sent.
