# Sample Report Run Record — EMT (static site sample) — 2026-10-17

**Surface:** The Prevention Desk **static site**, free 15-question EMT sample as served on-page in `files/site/emt.html` (sample data: `tmp-build/packdata/emt.json`, drawn from the EMT bank by `build_pack.py`). The static selection is not the webapp's `sampleFor('emt')` set; each surface carries its own run and record. (The earlier static EMT artifact cited the webapp run record; this dedicated static record closes that gap.)
**Operator:** an internal Desk Team reviewer, not a candidate.
**Mode:** profile mode per Proof Plan §3B — the operator answered as the specified candidate profile (strong on Primary Assessment, shaky on Scene Size-Up & Safety). Misses: all three Scene Size-Up & Safety questions, the first Operations question, and the first Patient Treatment & Transport question. One attempt; the numbers below are the run's output, unedited.
**Wrong-answer rule:** each miss chose the option after the keyed answer ((answerIndex + 1) mod options) — recorded here so the run is exactly regenerable.

**Result: 10 of 15 (67%)** — Desk Check verdict state "Close — one domain is dragging" (rendered on the sample end screen as "Close. The breakdown below is your study map.").
**Strongest domain:** Primary Assessment (6/6). **Weakest domain, named by the report:** Scene Size-Up & Safety (0/3).

| # | Question (short title) | Domain | Chosen | Keyed | Result |
|---|---|---|---|---|---|
| 1 | A 67-year-old man with COPD is sitting… | Primary Assessment | 1 | 1 | ✓ |
| 2 | You find an unresponsive 40-year-old man on… | Primary Assessment | 2 | 2 | ✓ |
| 3 | During transport of an unconscious patient, you… | Primary Assessment | 1 | 1 | ✓ |
| 4 | A 22-year-old was struck in the face… | Primary Assessment | 2 | 2 | ✓ |
| 5 | During a witnessed adult cardiac arrest, the… | Primary Assessment | 1 | 1 | ✓ |
| 6 | A worker's deep groin laceration from machinery… | Primary Assessment | 1 | 1 | ✓ |
| 7 | A 58-year-old man complains of crushing substernal… | Patient Treatment & Transport | 0 | 3 | ✗ |
| 8 | A roofer collapses on a 100°F day.… | Patient Treatment & Transport | 0 | 0 | ✓ |
| 9 | A cook splashed hot oil across his… | Patient Treatment & Transport | 2 | 2 | ✓ |
| 10 | At a nursing home, staff hand you… | Operations | 2 | 1 | ✗ |
| 11 | Hours after a call, you realize you… | Operations | 0 | 0 | ✓ |
| 12 | An adult patient was burned when a… | Secondary Assessment | 0 | 0 | ✓ |
| 13 | You arrive first at a car-versus-pole crash.… | Scene Size-Up & Safety | 3 | 2 | ✗ |
| 14 | You are dispatched to an assault victim.… | Scene Size-Up & Safety | 0 | 3 | ✗ |
| 15 | A motorcyclist struck a car and was… | Scene Size-Up & Safety | 1 | 0 | ✗ |

## Per-domain results

- Primary Assessment: 6/6
- Patient Treatment & Transport: 2/3
- Operations: 1/2
- Secondary Assessment: 1/1
- Scene Size-Up & Safety: 0/3

Pattern check (§3B): total 10/15 ✓ · at least one domain at 100% ✓ · at least one domain below 50% ✓ · weakest named ✓ · verdict state "Close — one domain is dragging" ✓.

**Regeneration note:** this record supersedes the earlier Oct 17, 2026 run of the same surface — the bank changed under it the same day (FF-I Wave 1 and EMT Assembly A + Wave 1 integrated on Eric's adoption of the Desk Packet), which changed the deterministic sample, so the published artifact was regenerated from this run per the §3B regenerability rule.
