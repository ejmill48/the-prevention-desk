# Sample Report Run Record — EMT — 2026-10-18

**Surface:** The Prevention Desk webapp, free 15-question EMT sample (the deterministic `sampleFor('emt')` set every visitor gets, drawn from the 150-question bank assembled to the current NREMT test-plan domains — 130 single-answer items; the bank's 20 TEI items serve in the full-bank surfaces and stay out of the sample draw, as on every surface).
**Operator:** an internal Desk Team reviewer, not a candidate.
**Mode:** profile mode per Proof Plan §3B — the operator answered as the specified candidate profile (strong on Primary Assessment, shaky on Scene Size-Up & Safety). Misses: all three Scene Size-Up & Safety questions, the first Operations question, and the first Patient Treatment & Transport question. One attempt; the numbers below are the run's output, unedited.
**Wrong-answer rule:** each miss chose the option after the keyed answer ((answerIndex + 1) mod options) — recorded here so the run is exactly regenerable.

**Result: 10 of 15 (67%)** — Desk Check verdict state "Close — one domain is dragging" (rendered on the sample end screen as "Close. The breakdown below is your study map.").
**Strongest domain:** Primary Assessment (6/6). **Weakest domain, named by the report:** Scene Size-Up & Safety (0/3).

| # | Question | Domain | Chosen | Keyed | Result |
|---|---|---|---|---|---|
| 1 | emt-080 | Primary Assessment | 1 | 1 | ✓ |
| 2 | emt-106 | Primary Assessment | 2 | 2 | ✓ |
| 3 | emt-115 | Primary Assessment | 2 | 2 | ✓ |
| 4 | emt-009 | Primary Assessment | 2 | 2 | ✓ |
| 5 | emt-025 | Primary Assessment | 2 | 2 | ✓ |
| 6 | emt-006 | Primary Assessment | 3 | 3 | ✓ |
| 7 | emt-119 | Patient Treatment & Transport | 1 | 0 | ✗ |
| 8 | emt-013 | Patient Treatment & Transport | 0 | 0 | ✓ |
| 9 | emt-066 | Patient Treatment & Transport | 3 | 3 | ✓ |
| 10 | emt-088 | Operations | 3 | 2 | ✗ |
| 11 | emt-016 | Operations | 1 | 1 | ✓ |
| 12 | emt-063 | Secondary Assessment | 0 | 0 | ✓ |
| 13 | emt-093 | Scene Size-Up & Safety | 2 | 1 | ✗ |
| 14 | emt-043 | Scene Size-Up & Safety | 3 | 2 | ✗ |
| 15 | emt-052 | Scene Size-Up & Safety | 1 | 0 | ✗ |

## Per-domain results

- Primary Assessment: 6/6
- Patient Treatment & Transport: 2/3
- Operations: 1/2
- Secondary Assessment: 1/1
- Scene Size-Up & Safety: 0/3

Pattern check (§3B): total 10/15 ✓ · at least one domain at 100% ✓ · at least one domain below 50% ✓ · weakest named ✓ · verdict state "Close — one domain is dragging" ✓.

**Pediatric note (audit L5-02):** this sample carries two pediatric items (emt-080, emt-006) under the pediatric floor added to the draw in the Wave 2 Integration — 2/15 against the composed bank's 21/150 (14.0%).

**Regeneration note:** this record supersedes the Oct 17, 2026 run of the same surface — the bank changed under it (Wave 2 Integration, Oct 18, 2026: EMT bank 90 → 150 with the 20 TEI items integrated), which changed the deterministic sample, so the published artifact was regenerated from this run per the §3B regenerability rule.
