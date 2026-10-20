# Finder Recheck — Sim Hard-Deadline + Hunt #1 Fixes — 2026-10-18

**QA lane, independent of the builder. Verified from the artifacts at HEAD `305c438`, never from the builder's summary.**
Builder's record: `hidden_files/Sim Hard-Deadline and Hunt1 Fixes - Results - 2026-10-18.md` · Hunt: `hidden_files/Proactive Issues Hunt 1 - Printed Facts - 2026-10-18.md`.

**Verdict: 6 of 7 items CONFIRMED. ONE defect (S4): the H1-3 fix is incomplete — the webapp catalog still prints per-month PLUS equivalents, rendered on live pages.** The deadline model itself is fully confirmed, including two independent re-runs (runstate audit 62/62, played rig 18/18) and two hand-worked derivation examples.

---

## (1) Deadline model — CONFIRMED

Read directly: `webapp/lib/runstate.ts`, `webapp/lib/types.ts:269`, `webapp/lib/runstate.server.ts:142`, `webapp/components/QuizEngine.tsx`, `webapp/app/practice/[cert]/sim/page.tsx`.

- **Stored deadline wins.** `deadlineOf` (runstate.ts:138–149) returns `Date.parse(state.deadlineAt)` first; derivation is only reached when no valid stored deadline exists. `sanitizeRunState` carries `deadlineAt` (valid ISO survives; junk → null, so derivation can still save the run). `stripOwner` carries it server-side.
- **Legacy derivation.** No stored deadline → `startedAt + timeLimitSec×1000`. No migration needed (rides the 0008 JSON state) — confirmed in the code path.
- **Remaining = deadline − now, floored at 0.** `simRemainingSeconds`: `Math.max(0, Math.floor((deadline − nowMs)/1000))`; falls back to stored `secondsLeft` only when no deadline is knowable at all.
- **Worked example A (stored wins, away time charged):** startedAt 10:00:00Z, limit 7200s, stored deadlineAt 12:00:00Z, stored secondsLeft 6900 (the old model's frozen figure). At now = 10:30:00Z → deadline 12:00:00Z − 10:30:00Z = **5400s**, NOT 6900. Matches the audit fixture exactly.
- **Worked example B (legacy parity + expiry floor):** no deadlineAt, startedAt 10:00:00Z, limit 7200 → derived deadline 12:00:00Z → at 10:30 also **5400s** (stored/derived parity — a pre-ruling save is honored to the same honest figure, neither extended nor cut). At now = 12:00:01Z → raw −1 → floored to **0**. Never negative.
- **Resume gate tells the truth before the prompt renders** (QuizEngine.tsx:435): a Sim candidate's `secondsLeft` is recomputed via `simRemainingSeconds` at load; `applyResume` restores the run's OWN `deadlineOf` (never buys time); the live tick re-derives from the deadline every second (line 646–648).
- **Expired-Sim prompt copy (QuizEngine.tsx:1173–1176), verbatim:** "⏱ **Time ran out on this Exam Sim while you were away** — {n} of {N} answered. The Sim runs on a hard deadline, like the real exam: the clock kept running. Submit it as it stands and the answers you gave are graded — nothing more can be added." Action relabeled **"Submit the run as it stands"** (line 1190); pickup lands at 0:00 and the F-GAME S2-3 auto-submit (line 840) grades exactly what was answered. Sim page lede + in-run sync line (line 1234) print the same deadline truth; the old "the clock runs only while you do" is gone.

## (2) Scope discipline — CONFIRMED

- Commit 305c438 touches exactly 14 files: the runstate trio, types, QuizEngine, the sim page, the qotd archive page, the runstate audit, buy_gen.py + buy/products/profile HTML (site+app), the social calendar, and the results record. **No Exam System, sample, sprint, or timed-bank file was touched.**
- The Exam System page (`webapp/app/practice/[cert]/system/page.tsx`) passes NO `timeLimitSec` — it is untimed and carries no deadline behavior. QuizEngine's non-sim timed shapes keep the plain countdown branch (line 649–651).
- **Mid-run silence intact:** every in-run feedback render is gated `isClient && currentRevealed` (client-graded practice shapes only); the Sim is `grading="server"` (sim page:82–84). Correct answers/citations render only inside the post-submit result review (line ~1136). Played-proof A4/A9 below confirm no rationale exists in the DOM before submit and the review appears only after.

## (3) Independent re-runs — CONFIRMED

- **runstate audit, re-run by this lane: `62 passed, 0 failed`** — matches the builder's claimed 62/62 exactly (new count, +10 deadline checks over the old 52).
- **Played rig, re-run by this lane against this HEAD's compiled component: `18 passed, 0 failed`.** Expired path played end to end: A1 truth-telling prompt · A2 "3 of 5 answered" · A3 frozen 30:00 never presented as time left · A4 silence before submit · A5 "Submit the run as it stands" · A6 exactly ONE /api/grade POST · A7 POST carries exactly the saved answers (0/2/1), rest unanswered · A8 graded end screen ("3 / 5 correct") · A9 review renders only now · A10 spent mirror save cleared. Controls: B (live Sim resumes at deadline-derived ~30:00, the save's frozen 115:00 nowhere, submits nothing) · C (system run: classic prompt, no clock language, submits nothing).

## (4) H1-3 per-month equivalents — ⚠️ DEFECT (S4, fix incomplete)

The surfaces the builder named are clean and their disclosures intact:
- Generator `buy_gen.py` includes list is term-only; regenerated `files/site/buy.html` carries "locked terms only — your rate is locked for the whole term" ✓
- `files/site/products.html` PLUS card: "**3 months $39 · 6 months $65 · 1 year $89**. Pick a term and your rate is **locked for the whole term** — no mid-term surprises." ✓
- `files/site/profile.html` + `files/app/profile.html`: "$13/mo, locked" family → "One payment, locked" (×3 each); "no auto-renew surprises" disclosure intact ✓

**But the sweep missed the webapp catalog.** `webapp/lib/products.ts` still prints the equivalents in the PLUS term blurbs:
- `:253` (plus-3mo): "…one exam cycle. **$13/mo**, rate locked for the whole term — no monthly plan, no surprises."
- `:267` (plus-6mo): "Two exam cycles of PLUS. **$10.83/mo**, rate locked for the whole term."
- `:281` (plus-1yr): "A full year of PLUS at **$7.42/mo** — the best rate, locked for the whole term."

These RENDER: confirmed present in the built output (`.next/server/app/products.html`, homepage `index` segments, `library.html`; blurbs render via `app/products/page.tsx:26` and `app/cert/[slug]/page.tsx:214`). This contradicts the session's own completion principle ("PLUS prints term prices only, everywhere" — the principle the builder itself invoked to extend the fix to products.html). **Severity S4** (the figures are arithmetically exact and carry locked-term disclosures — same content class as the original H1-3), but it is a genuine completeness defect: three customer-facing webapp pages still frame PLUS monthly. Fix: term-only blurbs in `webapp/lib/products.ts` + rebuild.

*Hygiene note (same family, not separately counted):* `files/app/tests.html:25` and `files/app/checks.js:33–34` still describe/verify a "PLUS per-month price" ($13 → $10.83 → $7.42) as a computed property of the term data. Inert test-fixture strings, never rendered to customers — the same adjudicated class as the earlier checks.js RC-1 (S4 hygiene). Worth aligning the check name when the blurbs are fixed, so no future surface quotes it.

*Adjudicated clean:* `files/Catalog Roadmap.md` ($13/mo at :258) carries its own supersession note (:285, term-locked figures) — dated historical record. `files/Pricing Review - Team Consensus - 2026-10-17.md` — internal dated decision record. Neither is a customer surface.

## (5) H1-4 archive wording — CONFIRMED (both halves)

- Fixed wording verified in source (`webapp/app/qotd/archive/page.tsx:61`) AND in the built output — the compiled SSR chunk (`.next/server/chunks/ssr/app_qotd_archive_page_tsx_…js`) carries verbatim: "every daily question since the archive opened on October 16, 2026, with its answer, explanation, and its source citation." (The locknote renders at request time for non-PLUS visitors, so it lives in the server chunk rather than the prerendered shell — the correct place.)
- The hunt's cited surface truly does not exist, independently confirmed: no `emt` route under `webapp/app/` (cert pages live under `cert/[slug]`), `git log --all` for `webapp/app/emt*` is EMPTY (never existed in history), and the string "back to the start" appears NOWHERE in the tree. The hunt's location/quote was a paraphrase error; the builder's correction to the one real surface with the same unqualified claim was the right call.

## (6) H1-1 / H1-2 social drafts — CONFIRMED + adjudications

- **H1-1 (Day-9):** `files/social/Launch Posts + 14-Day Calendar.md:47` now reads: "Exam 67 game plan: **50 questions, open book, 2 hours — 2.4 minutes a question, and the 75 you need is a scaled score, not a question count**." Math verified: 120 min ÷ 50 Q = 2.4 min/Q ✓; 50 Q / 2 hrs / open book / scaled-75 matches the verified Exam 67 facts (and the sim page's own lede). The old "75 questions" line is gone (diff-confirmed); no other Day-9 math exists in the file.
- **H1-2:** both absolutes now read "source citation on every one" (Launch Posts :12 and :24; diff-confirmed as the only two instances).
- **Adjudication of the two remaining generic descriptors — CLEAN, with reasoning:**
  - *Launch Pack bio* (`Social Launch Pack.md:38`): "ICC & NFPA exam prep | Original questions + code citations."
  - *Inspector-ad primary text* (`Launch Posts…:62`): "…15 original practice questions with full code citations and instructor explanations — free."
  The RC-1/H1-2 defect class was the ABSOLUTE ("on every one") phrased as "code citation," which misdescribes the corpus because EMT answers cite clinical guidelines, not codes. Neither survivor is an absolute, and both are scoped to inspector content — the bio advertises the ICC & NFPA channels, the ad is inspector-exam copy for the inspector sample — where questions DO carry code citations (IFC/IBC/NFPA). Literally true in scope; same class the provenance recheck adjudicated "noted, not flagged" for the sitewide footer descriptor. **One condition:** if either string is ever reused on an EMT-facing channel, it becomes a defect at that moment — the accuracy holds only inside its inspector scope.

## (7) Battery spot re-runs + pipeline state as found

- **tei audit, re-run by this lane: `106 passed, 0 failed`** ✓ (standing count).
- **tutor audit (this lane's choice): first run 72/74** — failures E3 (provider-call day counter = cap, got 0) and F2 (QOTD cache row for today's pick), both time/state-dependent checks; **clean re-run: `74 passed, 0 failed`** ✓. This is the previously disclosed flake pattern (Trust Fix Loop: 72/74 → 74/74, no code change), and commit 305c438 touches no tutor code. Reported transparently; NOT a defect in this change.
- **Pipeline state as found:** the session's distribution ZIPs (`prevention-desk-site-and-app.zip`, `-app.zip`, `-views.zip`) are timestamped Oct 18 23:47 UTC, inside the builder's session and before the 23:51 commit — consistent with the claimed BUILD OK (154 pages). The webapp tree is clean at HEAD; my own audit re-runs (which build/serve the webapp from this tree) all executed without pipeline errors. Pre-existing uncommitted files elsewhere in the goal tree (Desk Team.md, desk logs, brand PNGs) are as the builder reported leaving them; the only new untracked webapp file is `.devdb-vouchers.json`, a dev-store artifact of the audit runs.

## Observation carried for the manager (not a defect in this change)

The builder disclosed it and this lane confirms it from the diff: the static/app timed test's own client-side "Exam Sim" mode keeps its pause mechanic and was NOT changed — its Desk Check copy already classifies a paused app Sim as "practice, not measurement." Whether Eric's hard-deadline ruling is meant to reach that surface is a scope call for the manager/Eric; the webapp Sim — the measured, PLUS, server-graded run — fully implements the ruling.

---
*Recheck method: source reads + full commit diff + independent re-runs (runstate 62/62 · rig 18/18 · tei 106/106 · tutor 74/74 on re-run) + built-output greps. One S4 defect (H1-3 webapp blurbs) routed back for a micro-fix; everything else confirmed.*
