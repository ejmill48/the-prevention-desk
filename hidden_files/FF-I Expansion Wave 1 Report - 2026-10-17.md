# FF-I Expansion Wave 1 Report — 2026-10-17

**Task:** Draft 50 new original Firefighter I questions (bank 50 → 100), per Eric's Oct 17, 2026 ruling (FF-I to 100 in waves; parity trajectory continues after).
**Status:** DRAFTS APPENDED, uncommitted, awaiting Eric's accuracy pass. Nothing ships from Wave 1 until Eric reviews.
**Location:** Appended to `files/sample-pack/Free Sample Pack Firefighter I v1 - DRAFT.md` in two marked sections — Batch A (F1W-01…F1W-25) and Batch B (F1W-26…F1W-50). Every question carries a `DRAFT — FOR ERIC'S REVIEW` marker in its citation line. Git verification: 562 insertions, 0 deletions — the original 50 questions, stems, and keys are byte-untouched.

## Why this wave matters
A 100-question bank unlocks an honest academy-length full simulation claim for the FF-I Exam System ("timed practice exams drawn from the cert's full bank" — at 100, a full-length run mirrors real academy/IFSAC-style written exam length). That claim cannot be made at 50.

## Per-area distribution

| JPR area (NFPA 1010 Ch. 6) | Original 50 | Wave 1 | Bank at 100 |
|---|---|---|---|
| 1. Organization & communication | 5 | 3 | 8 |
| 2. Fire behavior | 5 | **5** | 10 |
| 3. Building construction | 4 | 3 | 7 |
| 4. PPE & SCBA | 5 | **5** | 10 |
| 5. Ladders | 4 | **4** | 8 |
| 6. Hose, water supply & fire streams | 6 | **6** | 12 |
| 7. Ventilation | 3 | **4** | 7 |
| 8. Search & rescue | 4 | 3 | 7 |
| 9. Fire suppression, overhaul & salvage | 5 | **5** | 10 |
| 10. Forcible entry basics | 2 | **4** | 6 |
| 11. Ropes & knots | 2 | 2 | 4 |
| 12. Hazmat awareness interface | 3 | 3 | 6 |
| 13. Fire & life-safety basics | 2 | 3 | 5 |
| **Total** | **50** | **50** | **100** |

## Weighting rationale
- The brief's high-emphasis areas carry the load: fire behavior 5, PPE/SCBA 5, hose/nozzles/appliances + water supply 6 (Area 6 holds both hose work and water supply, as in the original bank), suppression 5, ladders 4, forcible entry 4, ventilation 4. Together the emphasis areas take 33 of 50 (66%).
- Forcible entry doubles (2→4 in-wave) because the original bank underweights a heavily tested academy topic (it had only the irons + try-before-you-pry).
- Ventilation rises 3→4 (door control / flow path is core modern FF-I doctrine and the original bank tested only objectives, vertical, and PPV).
- Organization, construction, search & rescue, hazmat, and life safety are held at 3 each — maintenance depth, enough to keep the 15-question sample draw proportional across all 13 areas after expansion.
- Ropes & knots stays at 2: a real but narrow JPR area; two more solid items (handcuff knot, hoisting) exhaust the entry-level facts that aren't already keyed in the original bank.

## Answer-key balance
Verified by machine count over the appended sections only: **A ×13, B ×12, C ×13, D ×12** (max position 26%, well under the 40% guard; deliberately mirrors the original bank's verified 13/12/13/12). Keys in sequence: BACDABCDAC BDACBADCBADCBACD ABCDABCDACBADBCABDCABDCD. No run of the same letter exceeds 2.

## Overlap-check method
Every original stem and keyed fact was inventoried before drafting (all 50 read in full). Each Wave 1 item was then written to a fact absent from that inventory, and re-checked against it after drafting. Rules applied: same JPR area is fine; same tested fact in a new costume is not; a fact merely *mentioned inside an original rationale* is not the original's keyed fact, but every such near-miss is disclosed below rather than hidden.

**Near-miss log (disclosed, judged non-overlapping):**
1. **F1W-13 (two-in/two-out)** — Q18's rationale mentions "two-in/two-out buddy discipline" in one clause while keying on SCBA limitations. F1W-13 keys on the rule's structure itself (2-in + 2 dedicated outside), a fact the original bank never tests. New item, different keyed fact.
2. **F1W-29 (negative-pressure ventilation)** — Q32 (PPV) used "fan in the exhaust opening pulling smoke out" as a *distractor*. F1W-29 keys on NPV's correct setup and its efficiency/dirty-airstream tradeoffs. Keyed fact is new; the pairing actually teaches the PPV/NPV contrast across the bank.
3. **F1W-50 (P.A.S.S. extinguisher technique)** — shares an acronym with Q16 (PASS *device*). Different subject entirely (public extinguisher education vs. SCBA alarm hardware); the rationale names the distinction explicitly so the sample never reads as a duplicate.
4. **F1W-08 (oxygen depletion)** — adjacent to Q8 (backdraft signs) but keys on the ~16% flaming threshold and the loaded-compartment mechanism, not the sign list. Q8's signs are neither repeated nor re-keyed.
5. **F1W-22 (friction-loss square law)** — also appears as a customer-facing study *tip* on site surfaces (one of the six shared cert tips). A tip card is not a bank item; the question teaches it at exam depth. Consistent, not duplicative.

## Citations approach
Same granularity as the original bank: NFPA 1010 (2024) §6.1/§6.2/§6.3 with a topic parenthetical, reusing only the master's own established pinpoints (§6.3.10 streams/attack, §6.3.13 overhaul, §6.3.14 salvage — all confirmed in the Oct 16 flag resolutions). **No new pinpoint subsection numbers were invented.** Items resting on companion doctrine say so in the rationale (OSHA 29 CFR 1910.134(g) for two-in/two-out; NFPA 291 for hydrant colors; NFPA 470 awareness competencies for hazmat, mirroring the original bank's own citations).

## Flagged uncertain — for Eric's eye first
1. **F1W-09** — "roughly half its strength near 1,000°F" for heated steel. This is the figure as commonly taught in IFSTA-based curricula (often stated as ~50% strength loss at 1,000–1,100°F), but it is a rule-of-thumb number, not an NFPA 1010 pinpoint. Wording is hedged ("on the order of") in both stem and rationale. Eric: confirm you're comfortable shipping the hedged figure or soften to "loses strength rapidly as it heats."
2. **F1W-26** — NFPA 291 hydrant color classes (light blue ≥1,500 / green 1,000–1,499 / orange 500–999 / red <500 gpm) are the standard recommended code and the rationale discloses that not every system paints to it. Confirm the ranges against your course materials.
3. **F1W-32** — search-marking (single slash = in progress, X = complete) is a widely taught convention but is department-SOP-dependent; the stem hedges with "a common search-marking convention." Confirm that's the convention you want taught, or localize.
4. **F1W-24** — practical drafting lift stated qualitatively ("well below the theoretical ~34 ft") rather than as a hard number, deliberately. No action needed unless you want a numeric range added.

## Eric's review list
1. All 50 keys and rationales (read in batch order; Batch A first if time is split).
2. The four flagged items above — F1W-09 first.
3. The five near-miss judgments in the overlap log — veto any you read as duplicates; replacements will be drafted to the same area/key slot.
4. Confirm the two judgment calls in weighting: forcible entry at 4 and ventilation at 4 (both above the original bank's proportions).

**After approval:** integration (bank JSON regeneration, sample re-draw, Exam System bank size) happens at the Coordinator's integration step — not in this wave. Parity trajectory note: FF-I is now drafted to 100; further waves (toward competitor counts) build on the same per-area table.
