# Rank 10 — Onboarding Finish + Score-Interpretation Block — Results — 2026-10-18

**Scope:** Next Cycle rank 10 — COMP2-1 finish (exam-date-first onboarding) + COMP2-4 half 1 (score-interpretation block). Tree started at HEAD `6b26b42`, pipeline FULL GREEN; left FULL GREEN. Untouched per the brief: the Guardian note, brand assets, PR-3 drafts.

## Dispositions

| Item | Disposition |
|---|---|
| COMP2-1 — dated countdown plan from the published pace standard | **BUILT** (webapp — the account surface; see scope note) |
| COMP2-1 — exam date collected at join | **BUILT** (optional signup field, both auth backends) |
| COMP2-4 half 1 — interpretation block on every graded run | **BUILT** (webapp + static + app, all graded end screens) |
| COMP2-4 half 2 — Guided Path sequences | **NOT BUILT** (out of scope per brief; remains `proposed` in the backlog; the never-lock-an-owner-out law is recorded with it) |

## What was built

### COMP2-1 — the dated plan (webapp)
- `lib/countdownPlan.ts` — pure builder. The plan is built FROM the Desk Check published standard (`lib/readiness.server.ts` cut logic: last-three measured runs averaging ≥75%, every domain ≥60%): coverage days rotate the cert's blueprint domains; **the last 3 study days before exam eve are measured-run days** — exactly the runs the standard reads; exam eve is light review only; the exam-day row closes the plan. Every row carries its date. A short runway is stated in numbers (domains covered of N before the measure window). Rotation starts at the member's weakest measured domain for that cert (aggregated across their attempts; a domain at 100% is never named weakest — F-GAME S2-1) and wraps the blueprint. `CERTS[cert].domains` (new field on `lib/certs.ts`) holds each bank's domain list in bank order — audit-proven equal to `data/questions/*.json`, never hand-trusted.
- `components/CountdownPlan.tsx` — renders on the profile directly under the existing countdown line (the join landing and the page every run starts from): header with exam date + days out, the pace-standard line ("Pace, not a promise — the plan schedules the work; it never predicts a score"), how a domain day works, rotation-start line, short-runway line when it applies, today's row pinned in a callout, the first 7 day-rows, and the full countdown in a `<details>` expander. States: no target cert → pick-the-exam prompt; past date → set-the-next-date prompt; no date → nothing renders (no plan pressure).
- Join: the signup form gains an **optional** exam-date field ("When is your exam? (optional)"). Supabase mode: the date rides signup metadata (`exam_date`; the 0003 trigger ignores it, like `interest`) and `loadSession` backfills it onto `profiles.exam_date` when null. Dev mode: both dev stores (`DevLocalStore`, `DevFileStore`) carry it from `createUser` onto the profile.

### COMP2-4 half 1 — the interpretation block (all surfaces)
- One builder, three implementations with identical math + copy templates: `webapp/lib/interpretation.ts` (authoritative), `PDMiss.interpretationHTML` in `files/site/missdeck.js` and `files/app/app.js`. Three lines: (1) the standing — this run/sample read against the published standard (75% line; a sample is "a snapshot, not a verdict"); (2) the domain read — every domain against the 60% floor, drags named with their numbers, ties named as ties, a perfect run names no weakest; (3) what to do next, ending at the weakest-domain door.
- **Composition with the Run Autopsy (rank 4):** the block renders **immediately before** the autopsy on every graded end screen. Interpretation reads the score as a whole; the autopsy classifies the misses. Neither duplicates nor contradicts the other — both end at the weakest domain by construction.
- **Save-gate (samples):** mirrors the autopsy's own gate — before the report is saved, the weakest domain is named openly and **no other domain's number prints**; saving flips the block to the full per-domain read (wired on all three surfaces, including the app's save handler).
- **Doors (funnel law):** the block carries **no paid pointer of its own**. On sample screens its last line names the screen's existing Fix CTA (the cert's Study Guide) as the door. On run screens it closes on a member door: webapp → the Due pile (`/profile#miss-deck`) when the weakest domain has a single-answer miss from this run in the pile, else that cert's practice page; static → `flashcards.html#missdesk`; app → `demo.html#missdeck`. On a perfect run there is no door (no weakest exists).
- Call sites: webapp `QuizEngine` (sample + every run mode, immediately before the autopsy snapshot render); static — all 6 cert sample pages (via `gen_certs.py`, tooling copy cmp-synced), `timed-test.html`, `members.html`, `games.html` Mini-Exam; app — `demo.html` timed modes, Mini-Exam, and the diagnostic card (`#diag-interp`, sibling of `#diag-autopsy`).

## Proofs (all observed, this build)

- **`webapp/scripts/rank10-audit.mjs` — 60 passed, 0 failed.** Unit: CERTS.domains deep-equals all 6 banks; interpretation battery (above/below the line, floor-exact 60 is not a drag, all-drag, perfect, tie named as tie, gated sample prints no number beyond the standard's own 75/60); plan date math pinned to a fixed clock (today Oct 18 → exam Oct 31: 13 study days, 9 coverage, exactly 3 measured-run days Oct 27–29, eve Oct 30, exam Oct 31; rotation start/wrap from a weakest domain; 5-day runway covers 1 of 4 and says so; exam-day and past-date states); dev-store join (createUser with a date → profile carries it; without → null); component renders to HTML with the standing lines, dated rows, and the door; claim census (below).
- **Played rig `tmp-build/rig/rank10_proofs.mjs` — 32 passed, 0 failed** (jsdom, baked views): site EMT sample played with 3 known misses — block present, before the autopsy, gated pre-save (weakest named, zero non-standard numbers), flips full on save, exactly one block after the re-render; site Sprint + site Mini-Exam — block with the weakest domain(s) computed from the actual run and the Due-pile door, before the autopsy; app EMT diagnostic — block inside the report card, gated, save flips it full; app Sprint — same read + door. Every played block text fed the census.
- **Claim census — zero.** Every builder output, plan line, component render, and every played block: no probability/predict/odds/likely/guarantee/will-pass/pass-rate/readiness-estimate language. The word "predict" occurs only inside the standing negations ("never predicts a score", "not a prediction") — counted and proven equal on both corpora.
- **Pipeline: FULL BUILD OK** (154 baked pages; site QA green; app tests **129/129**).
- **Webapp:** `npm run build` ✓ · `npm run lint` ✓ · `npx tsc --noEmit` ✓.
- **Standing battery, all at standing counts:** tei 106 · tutor 74 · voucher 22 · account-deletion 39 · runstate 52 · retention ALL GREEN · missdeck ALL GREEN + rig 18/18 · tierfix 38 · trustfix ALL GREEN · profile-library 76/76.

## Scope notes, descopes, and honest limits

- **The plan is webapp-only — by machinery, not by omission.** The webapp is the only surface with accounts and a stored exam date; the static site's FI-II study-plan page (device-local, fixed 8-week plan) and the app hold no member exam date to build a personal countdown from. Parity was delivered where the brief's sync rule applies — the interpretation block, which needs only the run itself. If a future item gives the app/static surfaces a stored exam date, the builder's math is surface-free and ports directly.
- **Live Supabase join proof rides the launch sitting.** The metadata + backfill wiring is source-asserted and the identical flow is unit-proven on the dev store; a live signup against production Supabase belongs to the sitting's hard gate (same standing carry as the trustfix fresh-signup proof). No migration was needed — 0003 already carries `exam_date`.
- **App Sprint played on the app sources.** jsdom has no IndexedDB, so the baked app's vault loader cannot decrypt TBANK in this harness (the same reason the app test suite runs on sources). The baked app was played end-to-end via the diagnostic (same `interpretationHTML`, same end-screen pattern); the Sprint call site is proven on the sources the app suite itself runs.
- **Paid-pointer baseline, corrected on evidence.** The sample end screen's standing design carries three buy anchors (the report's Fix CTA and the guide CTA — both the same Guide — plus the System upsell). The rank-10 law as built and proven is that the interpretation block **adds zero** and names the existing Fix CTA as its door; the rig asserts the baseline multiset is unchanged. (An earlier design note framed this as "exactly one paid pointer per end screen"; the shipped baseline does not match that framing, and changing the standing readout's CTAs was outside this rank's scope.)
- **Next Cycle list left untouched.** `hidden_files/Next Cycle Build List - 2026-10-18.md` is untracked parent bookkeeping; rank 10's built status is recorded here and in `evolution-backlog.md` (COMP2-1 → `done`; COMP2-4 → `half 1 done`, half 2 still `proposed`).

## Files

Webapp: `lib/interpretation.ts`, `lib/countdownPlan.ts`, `components/ScoreInterpretation.tsx`, `components/CountdownPlan.tsx` (new) · `lib/certs.ts` (domains) · `components/QuizEngine.tsx`, `app/profile/page.tsx`, `app/signup/page.tsx`, `app/globals.css` · `lib/auth.tsx`, `lib/auth.supabase.ts`, `lib/store.ts`, `lib/store.server.ts` · `scripts/rank10-audit.mjs` (new).
Static: `files/site/missdeck.js`, `files/site/styles.css`, `files/site/timed-test.html`, `files/site/members.html`, `files/site/games.html`, 6 cert pages regenerated · tooling `hidden_files/build-tooling/gen_certs.py` (cmp-synced with `tmp-build/gen_certs.py`).
App: `files/app/app.js`, `files/app/demo.html`, `files/app/styles.css`.
Proofs: `webapp/scripts/rank10-audit.mjs` (60/60) · `tmp-build/rig/rank10_proofs.mjs` (32/32).
