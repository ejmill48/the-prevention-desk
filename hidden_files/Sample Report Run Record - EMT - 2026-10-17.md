# Sample Report Run Record — EMT — 2026-10-17

**Surface:** The Prevention Desk webapp, free 15-question EMT sample (the deterministic `sampleFor('emt')` set every visitor gets, drawn from the 90-question bank assembled to the current NREMT test-plan domains).
**Operator:** an internal Desk Team reviewer, not a candidate.
**Mode:** profile mode per Proof Plan §3B — the operator answered as the specified candidate profile (strong on Primary Assessment, shaky on Scene Size-Up & Safety). Misses: all three Scene Size-Up & Safety questions, the first Operations question, and the first Patient Treatment & Transport question. One attempt; the numbers below are the run's output, unedited.
**Wrong-answer rule:** each miss chose the option after the keyed answer ((answerIndex + 1) mod options) — recorded here so the run is exactly regenerable.

**Result: 10 of 15 (67%)** — Desk Check verdict state "Close — one domain is dragging" (rendered on the sample end screen as "Close. The breakdown below is your study map.").
**Strongest domain:** Primary Assessment (6/6). **Weakest domain, named by the report:** Scene Size-Up & Safety (0/3).

| # | Question | Domain | Chosen | Keyed | Result |
|---|---|---|---|---|---|
| 1 | emt-060 | Primary Assessment | 2 | 2 | ✓ |
| 2 | emt-077 | Primary Assessment | 2 | 2 | ✓ |
| 3 | emt-002 | Primary Assessment | 2 | 2 | ✓ |
| 4 | emt-008 | Primary Assessment | 1 | 1 | ✓ |
| 5 | emt-019 | Primary Assessment | 3 | 3 | ✓ |
| 6 | emt-031 | Primary Assessment | 1 | 1 | ✓ |
| 7 | emt-085 | Patient Treatment & Transport | 0 | 3 | ✗ |
| 8 | emt-017 | Patient Treatment & Transport | 0 | 0 | ✓ |
| 9 | emt-065 | Patient Treatment & Transport | 1 | 1 | ✓ |
| 10 | emt-037 | Operations | 1 | 0 | ✗ |
| 11 | emt-070 | Operations | 0 | 0 | ✓ |
| 12 | emt-034 | Secondary Assessment | 2 | 2 | ✓ |
| 13 | emt-043 | Scene Size-Up & Safety | 3 | 2 | ✗ |
| 14 | emt-048 | Scene Size-Up & Safety | 3 | 2 | ✗ |
| 15 | emt-054 | Scene Size-Up & Safety | 0 | 3 | ✗ |

## Per-domain results

- Primary Assessment: 6/6
- Patient Treatment & Transport: 2/3
- Operations: 1/2
- Secondary Assessment: 1/1
- Scene Size-Up & Safety: 0/3

Pattern check (§3B): total 10/15 ✓ · at least one domain at 100% ✓ · at least one domain below 50% ✓ · weakest named ✓ · verdict state "Close — one domain is dragging" ✓.

**Regeneration note:** this record supersedes the earlier Oct 17, 2026 run of the same surface — the bank changed under it the same day (FF-I Wave 1 and EMT Assembly A + Wave 1 integrated on Eric's adoption of the Desk Packet), which changed the deterministic sample, so the published artifact was regenerated from this run per the §3B regenerability rule.
