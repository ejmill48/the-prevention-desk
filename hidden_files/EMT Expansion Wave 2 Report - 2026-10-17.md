# EMT Expansion Wave 2 Report — 2026-10-17

**Status: DRAFTS ONLY.** 50 new original questions (W2-01…W2-50) appended to the EMT master (`files/sample-pack/Free Sample Pack NREMT EMT v1 - DRAFT.md`, new closing section "Wave 2 drafts (W2-01…W2-50) — DRAFT — FOR ERIC'S REVIEW — NOT FOR PUBLICATION"). Nothing is integrated, nothing ships, no bank count changes anywhere in this pass. Eric's accuracy review gates all 50, exactly as Wave 1 was gated.

Master after append: 2,145 lines / 188,514 bytes (was 1,464 / 126,079) — wc + tail verified, section closing line intact.

## Composition math (verified by script against the file, not by hand count)

Starting point at n=100 (90 live + 10 Wave 1 TEI pilots, which integrate through the TEI pass): Scene 17 · Primary 41 · Secondary 7 · Treatment 23 · Operations 12.

| Domain | n=100 | Wave 2 adds | n=150 | % at 150 | Official band | In band |
|---|---|---|---|---|---|---|
| Scene Size-Up & Safety | 17 | +9 | 26 | 17.3% | 15–19% | ✓ |
| Primary Assessment | 41 | +20 | 61 | 40.7% | 39–43% | ✓ |
| Secondary Assessment | 7 | +3 | 10 | 6.7% | 5–9% | ✓ |
| Patient Treatment & Transport | 23 | +12 | 35 | 23.3% | 20–24% | ✓ |
| Operations | 12 | +6 | 18 | 12.0% | 10–14% | ✓ |
| **Total** | **100** | **+50** | **150** | | | |

Every domain lands inside its band at n=150 with margin on both sides (nearest edge: Treatment 23.3% vs the 24% ceiling; Secondary 6.7% mid-band). No domain sits on a boundary, so a small number of Eric-directed cuts at his review will not push the composition out of band — cutting up to ~4 Treatment items or ~5 Scene items stays legal; cutting Primary is the most sensitive (floor reached after ~4 cuts) and should be backfilled if he cuts there.

## Key balance (script-counted from the answer lines)

Standard lettered items (40): **A ×10 · B ×10 · C ×10 · D ×10** — exactly even, no position above 25% (limit 40%).
TEI keys (exempt from letter balance, stated in full):
- Ordering (key = full correct sequence): W2-14 → 2→1→3→4→5 (option B) · W2-15 → 2→3→5→1→4 (option D) · W2-33 → 3→2→5→4→1 (option A) · W2-45 → 2→3→4→5→1 (option C).
- Multi-select (key = set): W2-05 {B,C,E} · W2-16 {A,B,D,E} · W2-30 {A,B,C,D,E} · W2-34 {A,C,D,E} · W2-35 {B,C,D,F} · W2-46 {A,B,D,E}.

## Format mix

40 standard four-option items + 10 TEI items (4 ordering, 6 multi-select), mirroring Wave 1's TEI ratio and format exactly: TEI items carry the bracketed header (domain — TEI (type) — held for the TEI integration pass), ordering items present numbered steps with lettered sequence options and the full sequence spelled out in the answer line (consumable by the TEI engine's `correctOrder` field), multi-select items state the full key set. Ordering pilots from Wave 1 needed re-authoring at integration because they were written in "which option" form; Wave 2's were written engine-ready to avoid that step.

## Pediatric share

7 of 50 = **14%**: W2-11 (epiglottitis), W2-16 (pediatric shock findings, TEI), W2-22 (infant fever threshold), W2-25 (newborn resuscitation), W2-31 (Pediatric Assessment Triangle), W2-36 (weight-banded epinephrine auto-injector), W2-47 (child restraint in transport). Spread across four domains and all three formats, matching the exam's integrated-pediatric model.

## ⚠️ VERIFY flags — exactly 1

- **W2-15 (adult FBAO ordering):** the key uses the current AHA sequence — effective cough encouraged first, then cycles of 5 back blows + 5 abdominal thrusts, CPR when unresponsive, look-before-ventilating. The back-blows step is the flag: some EMT course texts still teach abdominal thrusts alone. Eric to confirm the sequence against the current course text before the key ships. The item is sound under either teaching only if the key matches the course text — hence the flag rather than a silent choice.

Everything else was drafted inside settled national-standard teaching (AHA BLS/NRP sequences, GCS arithmetic, the 100.4°F under-3-months fever rule, junior auto-injector weight band 15–30 kg, status epilepticus at 5 minutes, XABC hemorrhage-first order). Where a decision is protocol-dependent (W2-28 ALS intercept), the item tests the mainstream principle and the rationale carries the local-protocol caveat in the rationale, per Wave 1 style — no flag needed.

## Overlap check method

Before drafting, every existing stem was inventoried: the 90 shipping questions (Q1–Q90 as assembled), the 8 benched drill-pool items (DP1–DP8), the reserve draft (P2), the 9 remap drafts folded into Assembly A, and the 10 Wave 1 TEI pilots (W1-07/10/19/22/25/28/34/39/45/49). Each Wave 2 item was then assigned a decision that does not appear in that inventory. Deliberate near-neighbors (same topic family, different tested decision — the blueprint warrants revisiting core skills, not repeating items):

- W2-03 (restaurant cluster → recognize the multi-patient incident + request resources) vs. Q54 (household CO → recognition) and Q45 (bus crash triage): different decision — incident scale and resource request.
- W2-09 (lightning victim carries no charge) vs. Q36 (downed power line): opposite sides of electrical safety — scene hazard vs. patient myth.
- W2-12 (asthma gone silent → ventilate) vs. Q8/W1 items on inadequate breathing: the tested turn is distress→failure recognition in asthma specifically; Q8's decision was naloxone-vs-ventilation sequencing in overdose.
- W2-19 (partial FBAO, effective cough → encourage, don't intervene) vs. Q62 (complete obstruction recognition) and W2-15 (the full FBAO sequence): recognition of when NOT to act.
- W2-28 (ALS intercept en route) vs. Q10/Q13/Q66/W1-18 (nitroglycerin decisions): transport logistics, not medication; the BP floor appears only as a distractor rationale.
- W2-38 (nitroglycerin × sildenafil interaction) vs. W1-18 (systolic floor 110) and Q66 (protocol floor): a different contraindication axis — interaction, not pressure.
- W2-42 (postpartum hemorrhage, fundal massage) vs. Q32/Q33 (labor, prolapsed cord): post-delivery phase, untested in the bank.
- W2-50 (second unit reports to IC) vs. W2-03/Q45: command discipline vs. first-unit recognition/triage.

Flagged-item territory from Eric's Wave 1 review was NOT re-drafted: no nitroglycerin BP-floor item, no frostbite rewarming item (Q85 stands), no heat-exhaustion fluids item (Q84/W1-42 stand), no TB respirator item (W1-03 stands), no ~20-ft fall MOI item (Q73 stands), no door-intrusion item (Q44 stands).

## What Eric's review pass needs to decide

1. All 50 keys/ rationales (standard accuracy pass).
2. The single ⚠️ VERIFY flag (W2-15, FBAO sequence vs. course text).
3. Any cuts: composition survives small cuts everywhere except Primary (see the composition note) — if he cuts Primary items, replacement drafts in-domain keep n=150 in band.

## Integration note (for the later pass, not this one)

Wave 2 joins only through the same integration machinery as Wave 1: master → generator import → bank JSON → counts/QOTD/tutor-corpus lockstep, with the composition re-verified from the shipped artifact. The 10 TEI items are written to drop into the TEI engine's schema without re-authoring. Until Eric approves, every printed EMT number (90 live, 100 composed with pilots) stays exactly as it is today.

**ERIC APPROVAL — Oct 17, 2026 (~10:55 PM PDT): EMT Wave 2 bank APPROVED as drafted (flags as ruled; see hidden_files/Eric Wave 2 Accuracy Pass - Decisions - 2026-10-17.md). Integration is a later gated wave.**
