# FI2-M1-L01 — Net vs. Gross Floor Area & Multi-Space Load Totals

**Status:** Curriculum development: ACTIVE | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)

## 1. Learning Objectives
1. Differentiate **net floor area** from **gross floor area** under `2021 IBC / 2021 IFC` Chapter 10 occupant load calculations.
2. Compute occupant loads accurately for single-use and multi-space mixed-occupancy floors.
3. Round fractional occupant load results consistently according to model code practice.

## 2. Comprehensive Instructional Explanations
Occupant load (`OL = Floor Area / Occupant Load Factor`) drives exit count, exit width, and fire alarm/sprinkler thresholds.
- **Gross Floor Area:** Total area within the **inside perimeter** of exterior walls, including corridors, restrooms, stairwells, mechanical closets, and interior walls (used for categories such as Business = `150 gross` or Mercantile = `60 gross` in `2021 IBC Table 1004.5`).
- **Net Floor Area:** Actual occupied floor area **excluding** unoccupied accessory spaces such as walls, shafts, stairways, corridors, and restrooms (used for categories such as Assembly unconcentrated tables/chairs = `15 net` or Standing space = `5 net`).
For **multi-space floors** (e.g., an assembly dining room adjoining a kitchen and small office), compute each distinct functional space separately using its exact factor, then **sum** the loads.

## 3. Equipment & Operational Principles
- **Architectural Floor Plan (to scale)** + **Laser Distance Meter** + **Table 1004.5 Quick-Reference Card** (verify exact adopted edition table values!).

## 4. Worked Example
A community center has:
- Dining room (Assembly — unconcentrated tables/chairs): **1,500 sq ft net** ÷ `15` = **100 occupants**
- Office (Business): **600 sq ft gross** ÷ `150` = **4 occupants**
- Commercial kitchen: **600 sq ft gross** ÷ `200` = **3 occupants**
**Total Combined Occupant Load:** `100 + 4 + 3` = **107 occupants**. *(Always check if combined load crosses thresholds such as ≥50 assembly or ≥100 alarm/exit criteria.)*

## 5. Practical Decision Scenario
A venue operator divides the entire building's **gross** footprint by `15 net` and claims the resulting number allows extra tables inside the dining room.
- **Decision:** Re-measure **actual net dining area** (excluding kitchen, restrooms, and fixed bars) and recalculate each distinct area separately so egress exits are not under-sized.

## 6. Original Practice Questions with Individual Option Rationales
**Q1 (FI2-M1-Q01):** Which spaces are **excluded** when calculating **net floor area** under the `2021 IFC / 2021 IBC` occupant load rules?
- A. Movable tables and chairs — *Incorrect: Movable furniture occupies net assembly floor area.*
- B. Interior walls, stairways, corridors, shafts, and restrooms — *Correct: Net area measures only the actual occupied space excluding unoccupied accessory areas.*
- C. Open standing floor near a stage — *Incorrect: Standing assembly area counts as net area.*
- D. Dining booths — *Incorrect: Seated dining space is part of net occupied area.*

**Q2 (FI2-M1-Q02):** A floor combines a 900 sq ft gross office (factor `150 gross`) and a 750 sq ft net conference room (factor `15 net`). What is the combined occupant load?
- A. 11 occupants — *Incorrect: Fails to divide each space by its proper factor.*
- B. 56 occupants — *Correct: `(900 / 150 = 6) + (750 / 15 = 50) = 56 occupants`.*
- C. 110 occupants — *Incorrect: Applies the 15 net factor to the entire combined area.*
- D. 44 occupants — *Incorrect: Subtracts rather than adds the two spaces.*

## 7. Meaningful Flashcards
- **Front:** Formula for Occupant Load? | **Back:** `Floor Area ÷ Occupant Load Factor (Table 1004.5)`.
- **Front:** Gross vs. Net key distinction? | **Back:** Gross includes corridors/restrooms/walls inside exterior walls; Net excludes them.

## 8. Graphic & Media Requirements
- **SVG-FI2-M1-01:** Color-coded floor plan shading `Net` occupied dining room vs `Gross` office/corridor/restroom exclusions.

## 9. Interactive Training Specifications
- **Simulator:** `fi2_conversational_simulator.html` (Session 26) — Interactive floor-area load calculator drill.

## 10. Reference & Edition Metadata
- Authority Pin: `ICC Exam 67 — 2021 IFC / 2021 IBC` (**Strictly separate from NFPA**).

## 11. Website / Android / LIMITLESS Integration Mappings
- **Web:** `/academies/fi2/m1-l01` | **Android:** `fi2_m1_l01.md` | **LIMITLESS:** Blueprint measure-and-calculate occupancy check.
