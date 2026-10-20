# Sample Report Run Record — EMT (static site sample) — 2026-10-18

**Surface:** The Prevention Desk **static site**, free 15-question EMT sample as served on-page in `files/site/emt.html` (sample data: `tmp-build/packdata/emt.json`, drawn from the EMT bank by `build_pack.py`). The static selection is not the webapp's `sampleFor('emt')` set; each surface carries its own run and record. The app diagnostic (`files/app/diagdata.js`) carries this same delivered 15.
**Operator:** an internal Desk Team reviewer, not a candidate.
**Mode:** profile mode per Proof Plan §3B — the operator answered as the specified candidate profile (strong on Primary Assessment, shaky on Scene Size-Up & Safety). Misses: all three Scene Size-Up & Safety questions, the first Operations question, and the first Patient Treatment & Transport question. One attempt; the numbers below are the run's output, unedited.
**Wrong-answer rule:** each miss chose the option after the keyed answer ((answerIndex + 1) mod options) — recorded here so the run is exactly regenerable.

**Result: 10 of 15 (67%)** — Desk Check verdict state "Close — one domain is dragging" (rendered on the sample end screen as "Close. The breakdown below is your study map.").
**Strongest domain:** Primary Assessment (6/6). **Weakest domain, named by the report:** Scene Size-Up & Safety (0/3).

| # | Question | Domain | Chosen | Keyed | Result |
|---|---|---|---|---|---|
| 1 | emt-001 | Primary Assessment | 1 | 1 | ✓ |
| 2 | emt-002 | Primary Assessment | 2 | 2 | ✓ |
| 3 | emt-003 | Primary Assessment | 1 | 1 | ✓ |
| 4 | emt-006 | Primary Assessment | 3 | 3 | ✓ |
| 5 | emt-011 | Primary Assessment | 3 | 3 | ✓ |
| 6 | emt-081 | Primary Assessment | 2 | 2 | ✓ |
| 7 | emt-010 | Patient Treatment & Transport | 0 | 3 | ✗ |
| 8 | emt-035 | Patient Treatment & Transport | 0 | 0 | ✓ |
| 9 | emt-087 | Patient Treatment & Transport | 1 | 1 | ✓ |
| 10 | emt-016 | Operations | 2 | 1 | ✗ |
| 11 | emt-088 | Operations | 2 | 2 | ✓ |
| 12 | emt-023 | Secondary Assessment | 0 | 0 | ✓ |
| 13 | emt-036 | Scene Size-Up & Safety | 3 | 2 | ✗ |
| 14 | emt-049 | Scene Size-Up & Safety | 1 | 0 | ✗ |
| 15 | emt-091 | Scene Size-Up & Safety | 1 | 0 | ✗ |

## Per-domain results

- Primary Assessment: 6/6
- Patient Treatment & Transport: 2/3
- Operations: 1/2
- Secondary Assessment: 1/1
- Scene Size-Up & Safety: 0/3

Pattern check (§3B): total 10/15 ✓ · at least one domain at 100% ✓ · at least one domain below 50% ✓ · weakest named ✓ · verdict state "Close — one domain is dragging" ✓.

**Pediatric note (audit L5-02):** this draw is the re-drawn sample — it carries two pediatric items (emt-006, emt-049) under the pediatric floor added to `build_pack.py` in the Wave 2 Integration (the previous draw carried none, then one; the composed bank's pediatric share is 21/150 = 14.0%, and 2/15 = 13.3%).

**Regeneration note:** this record supersedes the Oct 17, 2026 run of the same surface — the bank changed under it (Wave 2 Integration, Oct 18, 2026: EMT bank 90 → 150), which changed the deterministic sample, so the published artifact was regenerated from this run per the §3B regenerability rule.
