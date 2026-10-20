# Prevention Updates — State Snapshot

Created Oct 19, 2026 by the weekly Keeper run (prevention-desk-weekly-update).
This file did not exist before this run; it was created from the current
contents of `files/site/updates.html` plus the verified facts in
`files/Catalog Roadmap.md` and `hidden_files/ET-1 Catalog Pull - 2026-10-19.md`,
per the Keeper spec §1 fallback.

## Verified baseline (official ICC / NFPA sources)

### ICC
- Exam 66 (Fire Inspector I): 60 Q · 2 hrs · open book · fee $320 (ICC shop,
  verified Oct 19, 2026, ET-1). 2021 edition refs: 2021 IFC + 2021 IBC +
  IFSTA FICE 9th ed.; blueprint 18/48/17/17. 2024 edition ALSO live:
  2024 IFC + 2024 IBC + FICE 9th (ICC 2024 study guide, $79). 2024 blueprint
  % split UNVERIFIED (GAP-07).
- Exam 67 (Fire Inspector II): 50 Q · 2 hrs · open book · scaled pass 75 ·
  fee $320 · prerequisite Fire Inspector I. 2021 edition confirmed live
  (2021 IFC/IBC + FICE 9th). 2024 edition existence UNVERIFIED (GAP-06) —
  no Desk surface may state or imply a 2024 Exam 67 until ET-1 or the
  sitting's live Catalog check closes it.
- ICC 2024 certification exams began launching Oct 1, 2024 (ICC press
  release, Sep 17, 2024); exams are code-year selectable; no retirement
  date for the 2021 code-year exams has been announced.
- The Desk's ICC products prepare for the 2021-code Exams 66/67 — edition
  matching to the candidate's registration is the standing guidance on
  updates.html.

### NFPA
- CFI (current program): NFPA 1030 (2024) Ch. 7 · eligibility HS diploma ·
  72 Q · 3 hrs · open book · Prometric CBT · English only · practicum
  17 activities (4 Admin, 2 Legal, 8 Field Inspection, 3 Plans Review),
  12-month window · refs NFPA 1 (2024), 13 (2022), 25 (2023), 72 (2022),
  101 (2024) + IFSTA FICE 9th · blueprint Admin 24% / Legal 5% /
  Field Inspection 55% / Plans Review 16% · fee $499 · recert 3-year,
  60 points/cycle. (CFI Program Overview 2025, re-checked Oct 19, 2026.)
- CFRI: NFPA 1030 (2024) Ch. 6 · HS diploma + HazMat/WMD awareness
  training · 73 Q · 3 hrs · open book · practicum 10 activities
  (3 Admin, 1 Legal, 6 Field Inspection) · blueprint Admin 38% /
  Legal 2% / Field Inspection 60% · fee $499. (CFRI Program Overview
  V1, 2026 — pulled Oct 19, 2026; specs match the Catalog Roadmap
  record, no change.)
- CFI-I / CFI-II (NFPA 1031, 2014): CLOSED to new applications
  June 30, 2026; accepted candidates finish inside their 12-month
  windows (tail to ~June 30, 2027). CFI-I was 100 Q · 4 hrs + 17-activity
  practicum; CFI-II 100 Q · 4 hrs + 14-activity practicum.
- CFPS: keyed entirely to Fire Protection Handbook, 21st ed. · 100 Q ·
  3 hrs · open book · tiered eligibility (degree+experience up to
  HS+6 yrs) · fee $499 · recert 3-year, 50 points + annual renewal.
- CFPE: updated to NFPA 1030 (2024); HS diploma; cognitive exam +
  practicum; question count/time UNVERIFIED.

## Check log

- 2026-10-19 — Keeper run. Sources checked: ICC shop Exam 66 study-guide
  page (2024, $79, refs as above), ICC shop Exam 67 product page
  ($320 · 2:00 · 50 Q — unchanged), NFPA CFI Program Overview 2025
  (72 Q / 3 hrs / 1030 — unchanged), NFPA CFRI Program Overview V1 2026
  (73 Q / 3 hrs / blueprint 38-2-60 — matches record, no change), plus
  the same-day ET-1 Catalog Pull. Outcome: **No ICC/NFPA changes
  verified.** updates.html "Last verified" date updated to
  October 19, 2026 only; no new update card added; no stale-claim flags
  raised (site claims match the verified baseline above).

## Puzzle rotation tracking (§3)

Terms used BEFORE this run (do not repeat):
- Crossword №1 (through Oct 18): SPRINKLER, SMOKE, HAZARD, OCCUPANT,
  CORRIDOR, STANDPIPE, EGRESS, EXTINGUISHER, FIREWALL, ALARM, HYDRANT, EXIT
- Crossword №2 (standing, unchanged this run): LOAD, DISCHARGE, AREA,
  RISER, DEFLECTOR, PERMIT, VALVE, TRAVEL, SEPARATION, DETECTOR, PUMP, WATCH
- Word-search bank (through Oct 18): EGRESS, HYDRANT, ALARM, SPRINKLER,
  EXIT, SMOKE, CORRIDOR, HAZARD, DETECTOR, STANDPIPE, FIREWALL, OCCUPANT,
  TRAVEL, PERMIT, WATCH, VALVE, RISER, DEFLECTOR, DISCHARGE, EXTINGUISHER

2026-10-19 rotation:
- Crossword №1 REPLACED (16 words, generated programmatically in
  `~/workspace/keeper-scratch/gen_cw.py`, every crossing letter verified
  by grid rebuild before writing): Across — DELUGE, FOAM, VENTILATION,
  VENT, SPANNER, BACKFLOW, LADDER, TAMPER; Down — SIAMESE, DRYPIPE,
  WETPIPE, PREACTION, COUPLING, NOZZLE, EMBER, CHIMNEY.
  "This week's puzzle set: October 19, 2026" line added to the №1 card;
  card copy updated Twelve → Sixteen terms. Crossword №2 unchanged.
  Build-tooling note: tier_scrub.py census marker M_CW updated to the
  new grid's distinctive row (`".VENTILATION..I..."`) — the old marker
  named the retired SPRINKLER row; the scrub's fail-closed census now
  checks the new dataset.
- Word-search bank REPLACED (20 terms, all new vs the old bank):
  BACKFLOW, PREACTION, SIAMESE, JOCKEY, DELUGE, TAMPER, NOZZLE,
  COUPLING, SPANNER, CHIMNEY, DRYPIPE, WETPIPE, GAUGE, LADDER, FOAM,
  VENT, EMBER, FLAME, HEAT, FIREESCAPE.

## Tip of the Week tracking (§2)

- Week of Oct 19, 2026: "Run the occupant-load math until it is boring"
  (calculation fluency) — first Tip of the Week block, created at the
  top of the advice section of inspector-career.html.
Topics still unused in the rotation: timed code-lookup drills,
tab/highlight systems, blueprint-weighted study planning, NFPA
practicum preparation, exam-day procedure, recertification/points
maintenance, career-ladder sequencing, study-session structure for
working inspectors. (Weak-domain diagnosis remains available; the
occupant-load tip touches step-diagnosis only in passing.)

## Persona error-hunt (§5)

- 2026-10-19 — Persona **P4** (working inspector studying FI-II between
  calls) · Surface: **static site**. Next in weighted cycle: **P5**.
  Next surface in rotation: static app.
  Tasks walked: (1) FI-II exam facts on fi2.html — $320 fee, 50 Q,
  2 hrs, scaled 75, 2021 IFC/IBC + FICE, FI-I prerequisite — all match
  the verified baseline; (2) Mini-Exam pace on games.html — 10 Q at
  2.4 min/Q = 24 min, matches Exam 67's real pace; (3) Lookup Racer
  keys spot-checked (§907 alarm, §903 sprinklers, §906 extinguishers —
  correct); (4) calculators.html occupant-load worksheet — ceil
  (area/factor), exit-count thresholds, and egress-width factors
  behave correctly on the default inputs.
  Defects: **none mechanical found.** No edits shipped from this hunt.
  Empathy pass (P4): *Likes* — exam facts stated once, plainly, with
  the fee and pace on the cert page itself; calculators that show the
  worksheet, not just an answer. *Doesn't like* — nothing surfaced
  this walk that is broken; the 18-column crossword on a phone is a
  sideways scroll (pre-existing pattern, same as Crossword №2).
  *Missing that would help* — a between-calls 5-question sprint entry
  point named on the FI-II page (exists as the 10-question sprint card;
  naming/depth call, judgment-grade → not taken here). *Better for
  him* — keep the one-topic-one-home discipline; he found everything
  in the first place he looked.

## Specialist evolution lane (§5b)

- 2026-10-19 — Lane: **Designer** (first in the rotation; next:
  Code Professional). Scope honored: styles.css / design system only;
  no in-lane edits shipped.
  First-act re-check: no previous Keeper lane fixes exist on record
  (state file newly created), so the re-check covered the standing
  design system in the rebuilt output — baked views carry the current
  styles.css, heading/type scale intact, baked a11y guard passed
  (175 pages).
  Headline: the rotated Crossword №1 is now 18 columns wide, same as
  №2; the existing `.xw` mobile rule (block + overflow-x auto, 24px
  minimum cells) handles it identically — no regression vs the №2
  pattern. One taste-level idea deposited in the evolution backlog
  (proposed): shrink wide-crossword cell minimums on small screens so
  an 18-column grid fits more of a 360px phone without scrolling.

## Learning Loop (§5c)
- Learning Loop: pre-launch, no data.

## Requests triage (§5e)
- Requests: pre-launch, no intake. (Ledger stands at zero rows;
  `hidden_files/requests-intake-ledger.md` unchanged.)

## Competitor watch (§5d)
- 2026-10-19 weekly pulse: VFA CFI Primer page re-checked — $495,
  NFPA 1030, same claims as the Oct 19 Gold record (no delta). BGR
  FI-II page re-checked — $85.99–$109.49, 1,120 Q, 2024 refs
  (no delta vs the corrected Oct 19 record). Guardian closure
  (Oct 31, 2026) already on record from Oct 19; no new event.
  No backlog deposits (no-change rule).

## Consumer Voice (§5f)
- Consumer Voice: no signal above threshold. Round 2
  (`files/Consumer Voice Round 2 - 2026-10-19.md`) was completed
  earlier today (Oct 19) with its GOLD-R2 deposits; nothing new has
  accumulated since that round within this run's window.

## Integrity sweep (§4)
- 2026-10-19: first pipeline pass STOPPED at the corpus-freshness gate
  (16 tutor chunks stale vs refreshed banks, 4 certs — the Oct 18→19
  staleness window the gate was built to close; unrelated to this
  run's edits). Remedy per the gate's own instruction: rebuilt the
  tutor corpus (`webapp/scripts/build-tutor-corpus.mjs`, corpus hash
  e89b8e5c…). Second pass: **BUILD OK** — site QA all checks passed,
  app tests 141/141, baked a11y guard passed, F1/F3 guards passed,
  ZIPs fresh. Webapp `npm run build` compiles clean.
