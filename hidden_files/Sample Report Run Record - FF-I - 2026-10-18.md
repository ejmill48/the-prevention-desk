# Sample Report Run Record — FF-I — 2026-10-18

**Surface:** The Prevention Desk webapp, free 15-question FF-I sample (the deterministic `sampleFor('ff1')` set every visitor gets, drawn from the 150-question bank).
**Operator:** an internal Desk Team reviewer, not a candidate.
**Mode:** profile mode per Proof Plan §3B — the operator answered as the specified candidate profile (studied some, guessed some: strong on the core material, shaky on Building Construction). Misses: the Building Construction, Ladders, Fire Suppression, and HazMat questions, and the second Hose, Water Supply & Fire Streams question. One attempt; the numbers below are the run's output, unedited.
**Wrong-answer rule:** each miss chose the option after the keyed answer ((answerIndex + 1) mod options) — recorded here so the run is exactly regenerable.

**Result: 10 of 15 (67%)** — Desk Check verdict state "Close — one domain is dragging" (rendered on the sample end screen as "Close. The breakdown below is your study map.").
**Strongest domain:** Area 1 — Fire Department Organization & Communication (1/1). **Weakest domain, named by the report:** Area 3 — Building Construction (0/1).

| # | Question | Domain | Chosen | Keyed | Result |
|---|---|---|---|---|---|
| 1 | ff1-004 | Area 1 — Fire Department Organization & Communication | 1 | 1 | ✓ |
| 2 | ff1-022 | Area 2 — Fire Behavior | 3 | 3 | ✓ |
| 3 | ff1-015 | Area 2 — Fire Behavior | 1 | 1 | ✓ |
| 4 | ff1-030 | Area 3 — Building Construction | 0 | 3 | ✗ |
| 5 | ff1-050 | Area 4 — PPE & SCBA | 2 | 2 | ✓ |
| 6 | ff1-054 | Area 5 — Ladders | 3 | 2 | ✗ |
| 7 | ff1-068 | Area 6 — Hose, Water Supply & Fire Streams | 0 | 0 | ✓ |
| 8 | ff1-075 | Area 6 — Hose, Water Supply & Fire Streams | 3 | 2 | ✗ |
| 9 | ff1-085 | Area 7 — Ventilation | 2 | 2 | ✓ |
| 10 | ff1-092 | Area 8 — Search & Rescue | 3 | 3 | ✓ |
| 11 | ff1-112 | Area 9 — Fire Suppression, Overhaul & Salvage | 2 | 1 | ✗ |
| 12 | ff1-123 | Area 10 — Forcible Entry Basics | 2 | 2 | ✓ |
| 13 | ff1-129 | Area 11 — Ropes & Knots | 3 | 3 | ✓ |
| 14 | ff1-138 | Area 12 — Hazardous Materials Awareness Interface | 1 | 0 | ✗ |
| 15 | ff1-148 | Area 13 — Fire & Life-Safety Basics | 0 | 0 | ✓ |

## Per-domain results

- Area 1 — Fire Department Organization & Communication: 1/1
- Area 2 — Fire Behavior: 2/2
- Area 3 — Building Construction: 0/1
- Area 4 — PPE & SCBA: 1/1
- Area 5 — Ladders: 0/1
- Area 6 — Hose, Water Supply & Fire Streams: 1/2
- Area 7 — Ventilation: 1/1
- Area 8 — Search & Rescue: 1/1
- Area 9 — Fire Suppression, Overhaul & Salvage: 0/1
- Area 10 — Forcible Entry Basics: 1/1
- Area 11 — Ropes & Knots: 1/1
- Area 12 — Hazardous Materials Awareness Interface: 0/1
- Area 13 — Fire & Life-Safety Basics: 1/1

Pattern check (§3B): total 10/15 ✓ · at least one domain at 100% ✓ · at least one domain below 50% ✓ · weakest named ✓ · verdict state "Close — one domain is dragging" ✓.

**Regeneration note:** this record supersedes the Oct 17, 2026 run of the same surface — the bank changed under it (Wave 2 Integration, Oct 18, 2026: FF-I bank 100 → 150), which changed the deterministic sample, so the published artifact was regenerated from this run per the §3B regenerability rule.
