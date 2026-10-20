# Retention Top 5 — Independent Cross-Verification (2026-10-17)

**Verifier:** independent lane (did not build RD-1…RD-5). **Method:** fresh
`build_all.py` run by the verifier; every claim exercised against the
*shipped* code paths (compiled `webapp/lib/retention.ts`, `files/site/
retention.js`, the generated pool engine — source and baked — and the
app's `PDDesk`/`PDStreak` loaded in a VM exactly as `run-tests.mjs`
loads them), plus runtime censuses of the verifier's own bake. Nothing
was fixed; findings only.

## Verdicts at a glance

| # | Claim | Verdict |
|---|---|---|
| 1 | Pipeline + suites (65/65 app tests; retention-audit 47) | **CONFIRMED** |
| 2 | Streak freeze semantics (a)–(e) | **PARTIAL** — (a)(b)(c)(e) confirmed; (d) refuted at the persistence layer on webapp + app |
| 3 | Due-at-the-Desk math + old-save migration | **CONFIRMED** |
| 4 | Desk Marks thresholds, permanence, honest static subset | **CONFIRMED** (one rounding note) |
| 5 | Today's Mission composition, visitor taste, pace parity | **CONFIRMED** |
| 6 | Readout: bank identity, rotation, claim census, reduced motion, save gate | **CONFIRMED** |

## Claim 1 — pipeline and suites: CONFIRMED

- Verifier's fresh `build_all.py`: exit 0, **BUILD OK** (site QA all
  checks passed, baked a11y guard 104 pages, aria-live 142 ≥ floor 132,
  F1/F3 guards passed, ZIPs fresh).
- App tests re-run independently outside the pipeline: **65 passed,
  0 failed, 65 total** — the builder's 65/65 is exact.
- Webapp `npm run build` exit 0; `npm run lint` exit 0, no findings.
- `webapp/scripts/retention-audit.mjs` re-run: exit 0, "ALL GREEN", and
  the emitted check lines count to **exactly 47** (counted from the
  run's own output, not the source). The builder's corrected count of
  47 is right.

## Claim 2 — streak freeze: PARTIAL

The rule engine is correct everywhere. The defect is in two of the
three persistence wrappers, and only on the backwards-clock path.

**(a) one miss covered, (b) second miss same month resets, (c) Jan 31
miss answered Feb 1 spends January's freeze with February's intact —
CONFIRMED** on all five shipped implementations (webapp
`advanceStreak`, site `PDRetention.advanceStreak`, pool engine
`pdStreakAdvance` source + baked-visitor, app `PDDesk.advanceStreak`):
45/45 verifier cases, including streak +2 with `fzDay`/`fzMonth`
stamped to the missed day, reset to 1 on the second same-month miss,
and a second freeze firing in February after the rollover.

**(d) backwards clock — REFUTED at the shipped persistence layer
(webapp + app); confirmed only in the pure functions and the static
pool engine.** `advanceStreak` itself is a true no-op (event
`"already"`, returned state deep-equal to input — verified on all five
implementations). But the wrappers do not persist the returned state:

- `files/app/app.js:246` (`PDStreak.touch`): stores
  `s.qotd = { last: today, streak: adv.state.streak, … }` — `last` is
  unconditionally the device's current day, discarding
  `adv.state.last`.
- `webapp/components/QotdWidget.tsx:122` (`answer()`): the
  localStorage payload likewise hard-codes `last: today` instead of
  `adv.state.last`.
- The static pool engine does it correctly:
  `pdStreakTouch` persists `JSON.stringify(adv.state)` verbatim.

Reproduction (app, controlled clock, shipped `PDStreak.touch`):
answer Mar 13 → streak 8 (freeze spent Mar 12's miss). Roll the clock
back to Mar 12 and answer → streak number survives (8), but the stored
`last` regresses to `"Thu Mar 12 2026"`. Answer Mar 14 — consecutive
with Mar 13 in reality — and the shipped code returns event `"reset"`,
**streak 8 → 1**: the regressed `last` manufactures a 2-day gap whose
"missed day" (Mar 13, actually answered) falls in the already-spent
freeze month. Had the freeze been unspent, the same phantom gap would
have consumed it instead. Trigger requires answering while the device
clock is rolled back; the "never punish" rule the pure function
implements is therefore not true end-to-end on the webapp or the app.
No existing suite covers this: the app checks call
`PDDesk.advanceStreak` directly, and the builder's end-to-end clock
simulation ran through the (correct) static engine.

**(e) freeze copy — CONFIRMED.** The ruled line "One freeze a month —
life happens. It covers a missed day automatically." is byte-identical
in `lib/retention.ts` (`FREEZE_RULE_LINE`), site `retention.js`, app
`PDDesk.FREEZE_RULE_LINE`, and the pool engine's `PD_FRZ`; the baked
freeze-held message ("🧊 Freeze used — streak held at N. Yesterday got
covered; the chain is intact.") matches across the pool engines, the
app, and the webapp component. Baked presence: exact rule string in
every tier (visitor/member/plus, 2 files each; app, 3 files).

## Claim 3 — Due at the Desk: CONFIRMED

24/24 verifier cases, identical results on app `PDDesk` and site
`PDRetention`: Learn → due +1d at stage 0; Know at the due day → +3d
(stage 1) → +7d (stage 2) → Know again graduates (schedule entries
deleted); early Know changes nothing; Know on an unscheduled card
creates no schedule; a card missed at review (marked Learn) restarts
at +1d/stage 0. Old-save migration: a fabricated pre-change entry
(`{know:[1,2], learn:[5,6]}`, no `due`/`stage` keys) loads via
`ensureSchedule` with the learn pile due today at stage 0, the know
pile never scheduled, and both piles intact — nothing lost.

## Claim 4 — Desk Marks: CONFIRMED, with a rounding note

Thresholds are exactly as claimed, in constants and in behavior
(`DOMAIN_MASTERY_PCT = 75`, `DOMAIN_MASTERY_MIN_TOTAL = 10`,
`SIM_FINISH_TOTAL = 50`): a domain at 8/10 levels, 7/10 does not, 9/9
does not (evidence floor). Full Sim = `mode "sim"` with `total ≥ 50`
at any score (a 50-question sim at 0% earns it; 49 questions does not;
a 50-question system run does not). Question clubs stamp the true
crossing day: 90 answered earns nothing, the attempt carrying the
total to 105 stamps q100 on that attempt's date (Mar 7 in the
fixture); first-rep stamps the first attempt's day; 510 answered earns
q500. Permanence: on the site store, marks merged into `pd_marks_v1`
survive complete removal of the underlying evidence. Static honesty:
`marksFromStaticEvidence` earns exactly {First Rep, 7-Day Streak,
Deck Cleared} from valid fixtures and nothing from partial evidence;
the baked member profile pre-renders zero earned marks and carries
the teaser note verbatim ("…are tracked where your full run history
lives — your account library and the app"). No invented evidence
anywhere on the static surface.

**Rounding note (not a discrepancy):** Domain Leveled compares
`Math.round(100·correct/total) ≥ 75`, so a true 74.5% aggregate
(149/200, fixture-verified) levels. This is the same rounding the
canonical Desk Check itself publishes (`readiness.server.ts` computes
domain percentages with `Math.round`, and the verdict compares the
rounded values), so the mark can never contradict the percentage the
user sees — but the effective bar is "rounded ≥ 75", worth knowing
when the threshold is quoted.

## Claim 5 — Today's Mission: CONFIRMED

`composeMission` emits segments in the claimed order — qotd, drill
(only with a weakest domain), due (only when `dueCount > 0`; a count
of 0 or null omits the segment — never invented), sim (PLUS window) —
and the countdown reads "Exam in N days" with " — this pace holds"
appended only when the pace flag is set. The flag itself,
`paceHoldsFromAttempts`, agreed with the canonical Desk Check verdict
(`readinessOverall(attempts).verdict === "On pass pace"`) on all five
adversarial fixtures, including the cross-cert trap: it aggregates
domains by name across certs exactly as the canonical verdict does,
so the Mission cannot disagree with the Desk Check. Visitor state:
the baked visitor HTML contains no "Your drag is", no "weakest", and
no "this pace holds"; the static visitor home presents the taste
(today's QOTD + a free sample) with the member Mission described as
member copy behind the member lock, and the webapp `MissionSlot`
visitor branch is the non-personalized taste card ("Today's free
rep").

## Claim 6 — The Readout + copy census: CONFIRMED

- **Bank identity:** the 10 instructor lines are byte-identical at
  runtime across the webapp lib, the site `retention.js` (source and
  all three baked tiers), and the app `PDDesk` (source and baked).
- **Rotation:** 15,750 draws across the three `pickInstructorLine`
  implementations (every seed in −25…499 × every last index) never
  return the previous line; the stateful wrappers (site, app; the
  webapp Readout shares the same `pd_instructor_last` key) alternate
  correctly even on a repeated identical seed.
- **Claim census:** the new-copy files (`retention.js`,
  `lib/retention.ts`, Readout/TodaysMission/DeskMarks/MissionSlot/
  QotdWidget) contain zero guarantee/prediction/pass-promise hits.
  The full baked corpus does contain such words, and every class of
  hit was inspected: anti-claim negations ("no guaranteed-pass
  promises", "a snapshot, not a prediction"), the pre-existing FAQ
  accuracy answer ("What we guarantee is accuracy…"), and
  question-bank rationale text (including the EMT rationale about a
  mechanism that "predicts injuries" the builder disclosed). No new
  copy carries outcome language.
- **Reduced motion:** all three stylesheets (site, app, webapp
  globals) carry the global `prefers-reduced-motion` rule
  (`transition: none !important; animation: none !important`); the
  readout's final bar/ring values are set inline, so reduced-motion
  users get the static final state.
- **Save gate:** in the shipped generator (`tmp-build/gen_certs.py`),
  `barsHTML` is invoked only in the saved branch of the sample end
  screen. Pre-save, the Readout contributes ring + instructor line
  only; per-domain scores stay behind the ruled gate (strongest open,
  weakest named, the rest blurred with `aria-hidden`) and no bar
  values render. The blurred-numbers-in-DOM pattern itself is the
  previously ruled static-site design, unchanged by this build.

## Bottom line

Five of six claims confirmed outright. The one real defect is narrow
and precisely located: the streak rule engine is correct on every
surface, but the webapp and app persistence wrappers overwrite the
advanced state's `last` with the device's current day, so an answer
made while the device clock is rolled back silently regresses the
stored last-answer day — and the next on-time answer can then consume
the freeze on a phantom miss or reset a live streak (reproduced:
8 → 1). The fix belongs to the builder's lane; the static pool
engine already shows the correct pattern (persist `adv.state`
verbatim). Until then, claim 2's "identical semantics on every
streak surface" is true of the rule, not of the shipped end-to-end
behavior on two of three surfaces.

## Manager sign-off — Coordinator, Oct 17, 2026

Retention Top 5 VERIFIED and signed off. Independent cross-verification confirmed pipeline/suites (app tests 65/65, retention audit exactly 47 green), Due-at-the-Desk math 24/24 on both engines with clean old-save migration, Desk Marks thresholds exact with no invented evidence, Today's Mission honest for visitors, and the Readout copy census zero. Its one refutation — the backwards-clock persistence defect in the app PDStreak.touch() and webapp QotdWidget.answer() wrappers — was fixed in the wrappers only (rule untouched), regression-proven through the shipped wrapper paths with a negative control (app tests 71/71, retention audit 53 green, verifier's failure chain now yields streak 9 with no reset and no phantom freeze spend on all surfaces). All five RD items ship as built, with the build report's scoped-down items standing as documented.
