# Wave 2 Integrations — Results — 2026-10-18

Executed under Eric's Oct 17, 2026 approvals: both Wave 2 banks as drafted
(~10:55 PM) and all 10 EMT W2 TEI keys explicitly (~11:01 PM); W2-15 KEY
STANDS ruling applied. Integration was EXACTLY as drafted — no item
required improvisation; nothing was stopped for content reasons.
One sequential pipeline in the tree throughout; logical commits:
`e1a3282` (masters) · `a2a5e5f` (banks + surfaces) · `611a2f7` (TEI
go-live + sample reports) · `c401e7b` (tutor corpus resync) · `8b7c6ef`
(Learning Loop instrumentation) · tooling re-sync commit (this report's
companion).

## 1. Final bank sizes + domain bands

| Bank | Before | After | Composition |
|---|---|---|---|
| EMT | 90 | **150** | Assembly A (90) + W2 standard drafts as Q91–Q130 + 20 TEI |
| FF-I | 100 | **150** | 100 live, content-identical; 92 items renumbered on the disclosed JPR-area fold + 50 F2W folded into JPR areas |
| FI-I / FI-II / FF-II / CFI-I | 50 each | 50 each | unchanged |
| FI-II timed | 50 | 50 | unchanged |
| **Corpus** | 440 | **550** (500 bank + 50 timed) | |

**EMT composed distribution (150) — all domains inside official bands:**
Scene Size-Up & Safety 26 (17.3%) · Primary Assessment & Airway 61
(40.7%) · Secondary Assessment 10 (6.7%) · Treatment & Transport 35
(23.3%) · EMS Operations 18 (12.0%). Single-answer key balance
A33 / B34 / C32 / D31.

**FF-I per-area at 150:** A1 12 · A2 14 · A3 12 · A4 14 · A5 12 · A6 15 ·
A7 12 · A8 12 · A9 12 · A10 10 · A11 8 · A12 9 · A13 8.

**Fidelity (draft ↔ shipped diff = 0 unexplained):** EMT Q1–Q90
byte-identical to the prior master; Q91–Q130 equal the approved W2
standard drafts verbatim (renumber only); the 20 TEI items equal their
drafts modulo the bracket phrase and the W2-15 flag-line removal (Eric's
KEY STANDS ruling). FF-I: the 100 live items byte-identical after the
fold; the 50 F2W items equal their drafts modulo the citation-suffix
strip and 3 resolved VERIFY-line removals. The 13 disclosed FF-I
near-misses remain disclosed in the bank record — none was silently
"fixed" during integration.

## 2. TEI items live — 20 (emt-131 … emt-150)

Rendered and scored (all-or-nothing, `lib/tei.ts`) on full-bank surfaces
(Exam System / practice). The free sample and QOTD stay single-only by
design (guards in `sampleFor` + the QOTD pool filter, both audited).

W1 pilots (integrated in master order):
- emt-131 order — 2→6→3→5→1→4 · emt-132 multi {B,C,D} · emt-133 multi
  {A,C,D,E,F} · emt-134 multi {B,C,D,F} · emt-135 order 2→4→3→1→5 ·
  emt-136 multi {B,C,D,E} · emt-137 order 2→3→5→4→1 · emt-138 multi
  {B,C,E,F} · emt-139 multi {B,C,E,F} · emt-140 order 2→3→1→4

W2 TEI (Eric-passed keys, verbatim):
- emt-141 multi {B,C,E} · emt-142 order 2→1→3→4→5 · emt-143 order
  2→3→5→1→4 · emt-144 multi {A,B,D,E} · emt-145 multi {A,B,C,D,E} ·
  emt-146 order 3→2→5→4→1 · emt-147 multi {A,C,D,E} · emt-148 multi
  {B,C,D,F} · emt-149 order 2→3→4→5→1 · emt-150 multi {A,B,D,E}

(Ordering keys are written here in the authored 1-based step notation of
the approval record; the bank stores the equivalent 0-based sequences.
The TEI audit asserts every one of the 20 against this table.)

## 3. Sample / diagnostic pediatric re-draw (audit L5-02 — closed)

Was 0/15 pediatric on both EMT sample surfaces. A gated floor now runs
inside the draw (after key balancing): the census set of pediatric items
in the composed bank (21 question numbers) guarantees representation
without disturbing the domain allocation or key balance.

- Static sample + app diagnostic (same draw): **2/15 pediatric** —
  emt-006 + emt-049; domain allocation 3/6/1/3/2 preserved exactly;
  answer keys 4/4/4/3.
- Webapp sample (`sampleFor`): **2/15 pediatric** — emt-080 + emt-006;
  allocation unchanged. The webapp draw also gained the single-only
  guard (an unfiltered draw had pulled 3 TEI items into a one-pick
  surface, contradicting the design).
- All four Desk Check sample reports (EMT + FF-I × static + webapp)
  were regenerated from real profile-mode runs of the new samples —
  every run 10/15, verdict "Close. The breakdown below is your study
  map." Run records: `Sample Report Run Record - * - 2026-10-18.md`
  (four files, full per-question tables).

## 4. QOTD constants — final state

**N=480 · STEP=89 · EPOCH=20742.** Pool = singles only across the six
banks in cert order (ff1, emt, ff2, fi1, fi2, cfi); the TEI guard removes
exactly the 20 EMT TEI items on both implementations (static
`qotd_pool.py` + webapp `lib/questions.ts`). Proven: static pool stems ==
webapp pool stems in identical order; pool[0] anchor intact (ff1
unity-of-command); day-20743 pick = pool[89] (inside the enlarged FF-I
bank); gcd(89,480)=1; 480 consecutive days → 480 distinct picks.
Records updated: `qotd_pool.py`, `webapp/lib/questions.ts`, and the
daily-health cron's constants note (via the cron tools).

## 5. Counts parity census

Printed counts updated everywhere they print (site + app + webapp):
certs.ts bankSize (drives products + system pages), gen_certs strings,
buy_gen + kit/ff1 page (per-area table at 150), webapp home (stat
440→**550**; FF-I + EMT cards → 150-question bank), static home Exam
System cards → 150, grade-route + qotd-route comments. Generated pages
regenerated by the pipeline.
Final census on customer surfaces: "Eric Miller" **0** · literal
$135/$259 **0** (the two LS *test* variants still carry the old prices —
a sitting item, unchanged by design) · stale 440/390/90-count strings
**0** · 150-question bank printed for both enlarged banks on all three
surfaces.

## 6. Learning Loop instrumentation — BUILT, DORMANT

- **Migration `0007_question_flags.sql`** (0005's posture): table
  `question_flags`, RLS enabled, **zero policies** — service-role write
  only. ⚠️ NOT yet applied to production: it joins the launch-sitting
  migration run list (0001→…→0006→**0007**→entitlements index).
- **Flag this question:** `POST /api/questions/flag` (session required;
  id validated against the shipped banks incl. the FI-II timed bank;
  note ≤500) → `lib/flags.server.ts` → production table / dev store.
  `FlagQuestion` renders on every QuizEngine review item. Proven
  end-to-end on the built server: anonymous **401**, unknown id **400**,
  valid flags (a TEI id + a timed-bank id) **200 and persisted**.
- **GoatCounter events:** webapp `lib/analytics.ts` + `AnalyticsLoader`
  (`quiz-start`/`quiz-complete` per cert/mode; `buy-click` +
  `checkout-start` per product in BuyButton); static site + app
  `analytics.js` gained `window.pdEvent` + a delegated buy-click
  listener. All no-ops until the codes are set at the sitting.
- **Digest:** `webapp/scripts/learning-loop-digest.mjs` (tutor-sme-export
  pattern) — dev aggregation (domain rollup + flag queue) or printed
  production SQL (attempt_answers miss rates with a minimum-attempts
  floor, flag queue, domain rollup) for the Keeper's §5c. Tutor sampling
  hooks pre-existed (`tutor-sme-export.mjs`) and were not rebuilt.
- `files/Learning Loop - 2026-10-17.md` corrected to "built, dormant"
  with this inventory.

## 7. Tutor corpus resync

Rebuilt at **623 chunks total / 550 question chunks**; chunk IDs ==
bank IDs; boundary clean (no ⚠️, no draft/bench content). TEI chunks
carry the keyed answer line (multi → keyed option texts; order → step
sequence) — the old template printed "Correct answer: undefined" for TEI
and was fixed in the builder. `bankHashOf` extended identically in
`lib/questions.ts` and the builder port with the TEI key fields, so a
TEI key edit invalidates cached explanations per the cache spec.

## 8. Verification battery — all green on the final tree

- Full pipeline `build_all.py`: **BUILD OK** (site QA, app tests
  116/116, bake, baked a11y, ZIPs).
- Webapp: `npm run build` clean · `npm run lint` clean.
- TEI audit: **106 passed, 0 failed** (re-run on the final tree after
  the QuizEngine wiring). Baseline isolation: the pre-change tree
  scored 77/77 with byte-identical goldens; the three SSR goldens were
  re-captured from this build because bank data changed by design —
  the grading engine is untouched.
- Tutor audit: **74/74** · Voucher audit: **22/22** · Account-deletion
  audit: **39/39** · Retention audit: **ALL GREEN**.
- Build-tooling copies re-synced into `hidden_files/build-tooling/`
  (7 files) and cmp-verified identical to `~/workspace/tmp-build`.

## 9. Deviations & notes

- No content deviations: every item integrated as drafted; Eric's
  item-number veto was never exercised because no item failed to
  integrate as drafted.
- The static surfaces carry no Flag control: their samples are keyless
  by design (F3 posture) and flags require identity + the SME queue,
  which live in the webapp. The Learning Loop record states this.
- Dev scratch note: the gitignored `.devdb-tutor.json` was overwritten
  by audit runs during the session; the earliest in-session backup was
  restored. No tracked file was affected.
- Carried to the sitting (unchanged): LS test variants at $135/$259 →
  ruled $119/$229 at the live flip; migration 0007 joins the run list;
  GoatCounter code + `NEXT_PUBLIC_GOATCOUNTER_CODE` set at deploy.
