# FF-I Expansion Wave 2 Report — 2026-10-17

**Task:** Draft 50 new original Firefighter I questions (live bank 100 → drafted 150), continuing the parity trajectory Eric ruled Oct 17, 2026 (FF-I to 300 in waves; Wave 1 took the bank 50 → 100 and is live).
**Status:** DRAFTS APPENDED, uncommitted, awaiting Eric's accuracy pass. **Nothing ships, nothing is integrated, no published count changes anywhere in this pass.**
**Location:** Appended to `files/sample-pack/Free Sample Pack Firefighter I v1 - DRAFT.md` as a new end-of-file section, "Wave 2 drafts (F2W-01…F2W-50) — DRAFT — FOR ERIC'S REVIEW — NOT FOR PUBLICATION" (master lines 1073–1612). Format matches the bank exactly: stem, four options, **Answer**, **Why** with the strongest-distractor failure, and a *Citation* line in the bank's established NFPA 1010 §6.1/§6.2/§6.3 granularity — every draft's citation line carries the `DRAFT — FOR ERIC'S REVIEW` marker, as Wave 1's drafts did. Git verification: **540 insertions, 0 deletions** — the 100 live questions, their stems, keys, and the Wave 1 integration record are byte-untouched.
**Machine verification of the drafts:** 50 items, 50 answer lines, 50 DRAFT-marked citation lines, 3 ⚠️ VERIFY flags.

## Per-area composition

Design rule from the brief: shore up the thinnest areas (A11 at 4; A13 at 5; A10/A12 at 6; A3/A7/A8 at 7), keep every area represented, and land no area below 5% or above 11% at n=150.

| JPR area (NFPA 1010 Ch. 6) | Live at 100 | Wave 2 | Drafted at 150 | % at 150 |
|---|---|---|---|---|
| A1. Organization & communication | 8 | 4 | 12 | 8.0% |
| A2. Fire behavior | 10 | 4 | 14 | 9.3% |
| A3. Building construction | 7 | **5** | 12 | 8.0% |
| A4. PPE & SCBA | 10 | 4 | 14 | 9.3% |
| A5. Ladders | 8 | 4 | 12 | 8.0% |
| A6. Hose, water supply & fire streams | 12 | 3 | 15 | 10.0% |
| A7. Ventilation | 7 | **5** | 12 | 8.0% |
| A8. Search & rescue | 7 | **5** | 12 | 8.0% |
| A9. Fire suppression, overhaul & salvage | 10 | 2 | 12 | 8.0% |
| A10. Forcible entry basics | 6 | **4** | 10 | 6.7% |
| A11. Ropes & knots | 4 | **4** | 8 | 5.3% |
| A12. Hazmat awareness interface | 6 | 3 | 9 | 6.0% |
| A13. Fire & life-safety basics | 5 | 3 | 8 | 5.3% |
| **Total** | **100** | **50** | **150** | 100% |

**Reasoning:**
- **Thin-area shore-up takes 24 of the 50 drafts (48%):** A11 doubles (4→8) — the bank's thinnest area had only bowline/life-vs-utility/handcuff/hoisting keyed, leaving the figure-eight family, sheet bend, clove hitch, and rope care untested. A13 rises 5→8 (EDITH, stop-drop-roll, get-out/stay-out — the prevention curriculum's core messages were unkeyed). A10 rises 6→10 (door swing consequence, saw blades, security bars, overhead doors). A3/A7/A8 each rise 7→12, the largest in-wave adds alongside A11's doubling, because construction hazards (Type IV, voids, loads, I-joists, fire walls), ventilation technique (trench, kerf, wind, roof positioning, existing openings), and search method (secondary, wide-area, benchmarks, wall discipline, floor checks) all had deep unkeyed fact inventories at 7.
- **Core areas get maintenance depth, not bulk:** A1/A2/A4/A5 take 4 each — enough to key their remaining headline facts (incident priorities, transfer of command, convection, flash point, smoke reading, decay, HUD, DRD, RIT pack, roof ladder, tormentor poles) without pushing any above 9.3%.
- **Already-heavy areas are deliberately restrained:** A6, the bank's largest at 12, takes only 3 (Higbee cut, steam expansion, straight-vs-solid stream) and lands at exactly 10.0% — still the largest area, justified because A6 carries two JPR families (hose/water supply *and* fire streams) in one area, as in both prior waves. A9 takes only 2 (transitional attack, gas cooling — the two modern attack techniques the bank lacked) and settles to 8.0%.
- Every area lands inside the 5–11% band with no exception needing justification beyond A6's noted dual-family weight.

## Answer-key balance
Machine-counted. Live bank at 100 (recounted this pass, matches the Wave 1 record): **A26 / B24 / C26 / D24**.
Wave 2 drafts: **A ×12, B ×13, C ×12, D ×13** (max position 26%, well under the 40% guard).
Composed bank at 150: **A38 / B37 / C38 / D37 = 25.3% / 24.7% / 25.3% / 24.7%** — near-even, no position above 26% at either level.
Wave 2 key sequence: BDACACBD CADB ABCD BADC DBAC CDBA ACDB BACD DCAB ADBC CBDA BD — no run of the same letter exceeds 2 (machine-checked, zero 3-runs).

## Flag list — for Eric's eye first (3 flags, all inline ⚠️ VERIFY in the master)

1. **F2W-23 (steam expansion, Area 6)** — the stem keys "on the order of 1,700 cubic feet of steam per cubic foot of water at 212°F," the standard taught value. Published figures range roughly 1,600–1,700 depending on source rounding. Flag asks Eric to confirm the house number he teaches (1,700) or soften the stem to "more than a thousand cubic feet."
2. **F2W-24 (straight stream vs. solid stream, Area 6)** — the distinction keyed (a fog nozzle's straight stream is a broken droplet pattern, not a true solid stream) is IFSTA's terminology; some texts use the terms loosely. Flag asks Eric to confirm his course materials draw the same distinction before this ships.
3. **F2W-40 (inverted-V cut in a roll-up door, Area 10)** — widely taught, but departments vary (square cut, lock/chain attack, different handling for thin residential sectional doors). Flag asks Eric to confirm the house technique he wants keyed, or generalize the stem to "cut a person-sized opening in the door panel."

Everything else was drafted inside certainty on purpose — established doctrine and definitions also carried by the live bank's own rationales (NFPA 1010 §6.1/§6.2/§6.3 topics; NFPA 470 awareness competencies for the hazmat items; ERG structure). No new pinpoint subsection numbers were invented: the only pinpoints used are the master's own established ones (§6.3.10 streams/attack, §6.3.13 overhaul, §6.3.14 salvage).

## Overlap-check method
All 100 live stems, keys, and rationales were read in full before drafting and inventoried by keyed fact. Each Wave 2 item was then written to a fact absent from that inventory and re-checked against it after drafting. Rules applied (the Wave 1 rules): same JPR area is fine; the same tested fact in a new costume is not; a fact merely *mentioned inside a live rationale or used as a distractor* is not the live item's keyed fact — but every such case is disclosed below rather than hidden.

**Near-miss log (disclosed, judged non-overlapping):**
1. **F2W-03 (incident priorities)** — Q73 keys salvage/property conservation as a mission. F2W-03 keys the *ordering* of the three priorities, a fact no live item tests.
2. **F2W-05 (convection)** — Q13 keys conduction; convection appears there only as a named alternative. F2W-05 keys convection itself.
3. **F2W-06 (flash point)** — Q16 uses autoignition temperature as a distractor. F2W-06 keys flash point and deliberately separates the two definitions.
4. **F2W-08 (decay stage)** — Q14 keys the incipient stage and names the other stages in distractors. F2W-08 keys decay's characteristics and re-intensification risk.
5. **F2W-10 (concealed voids)** — Q22 keys the Type III definition. F2W-10 keys Type III's characteristic spread hazard (void travel), not the definition.
6. **F2W-19 (climbing-angle field check)** — Q37 keys the quarter-length rule that *produces* the angle. F2W-19 keys the body check that *verifies* it after the raise.
7. **F2W-20 (pawls engaged)** — Q36 names the pawls' locking role inside a parts rationale. F2W-20 keys the pre-climb verification habit.
8. **F2W-30 (secondary search)** — Q63 keys the primary search; the secondary is described in its rationale. F2W-30 keys the secondary directly (different crew, after control, formal completion report).
9. **F2W-33 (wall-contact pattern)** — Q67 keys the oriented search's anchor member. F2W-33 keys the individual searcher's wall discipline underneath that method.
10. **F2W-37 (outward-swinging door)** — Q81's rationale notes exposed hinges suggest outward swing during try-before-you-pry size-up. F2W-37 keys the forcing consequence (hinge/latch attack, door opens toward the crew).
11. **F2W-42 (sheet bend)** and **F2W-43 (clove hitch)** — both knots are named in live items (Q88 rationale names the sheet bend family; Q86/Q88 offer the clove hitch as a distractor). Neither is keyed anywhere in the live bank; both are keyed here.
12. **F2W-45 (ERG Table 1)** / **F2W-46 (warm zone)** — Q91 keys the ERG's overall job; Q94 keys the hot zone and describes the warm-zone decon corridor in its rationale. F2W-45/46 key those two sub-facts directly.
13. **F2W-50 (get out, stay out)** — Q69 keys children's hiding behavior from the searcher's side. F2W-50 keys the occupant-side alarm-response message (close doors, meeting place, call from outside, never re-enter).

## Eric's review list
1. All 50 keys and rationales, in F2W order (the section is grouped by JPR area for batch reading).
2. The three flagged items — F2W-23 first (the only hard number under a flag).
3. The 13 near-miss judgments in the overlap log — veto any you read as duplicates; replacements will be drafted to the same area/key slot.
4. The weighting calls: A11 and A13 shored to just above the 5% floor rather than to parity — intentional (narrow JPR areas), but confirm you agree before Wave 3 plans around them.

**After approval:** integration (bank JSON regeneration, renumbering into JPR areas, sample re-draw, QOTD pool math, printed counts) happens at the Coordinator's integration step — not in this wave. Parity trajectory note: FF-I is now *drafted* to 150 (100 live + 50 awaiting review); Wave 3 (150→200) should draft only after Wave 2 clears Eric's pass, and the road to 300 continues from the n=150 per-area table above.

**ERIC APPROVAL — Oct 17, 2026 (~10:55 PM PDT): FF-I Wave 2 bank APPROVED as drafted (flags as ruled; see hidden_files/Eric Wave 2 Accuracy Pass - Decisions - 2026-10-17.md). Integration is a later gated wave.**
