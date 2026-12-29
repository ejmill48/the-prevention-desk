# FI2-M1-L02 — Required Exit Count & Diagonal Separation (1/2 vs. 1/3 Rule)

**Status:** Curriculum development: ACTIVE | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)

## 1. Learning Objectives
1. Determine minimum required **exit count** (`2`, `3`, or `4`) by occupant load under `2021 IBC / 2021 IFC` Chapter 10.
2. Apply the **1/2 Diagonal Rule** (non-sprinklered) and **1/3 Diagonal Rule** (fully sprinklered) to verify exit remoteness.
3. Explain why **closely grouped exits** can still fail code even when total exit count is met.

## 2. Comprehensive Instructional Explanations
Exits must be **both sufficient in number and remote from one another** so a single fire cannot block both paths:
- **Standard Minimum Exit Counts (`2021 IBC Section 1006.3.3`):** `1–500` occupants generally require **2 exits** (where 2 are required by load/story); `501–1,000` require **3 exits**; **`>1,000`** require **4 exits**.
- **Remoteness / Diagonal Separation (`2021 IBC Section 1007.1.1`):**
  - **Non-sprinklered building:** Two required exits must be separated by at least **1/2 the maximum overall diagonal** of the building or area served.
  - **Fully sprinklered building (`NFPA 13 / 13R` as applicable):** Separation may reduce to **1/3 the maximum overall diagonal**.
  - Measure in a **straight line** between the nearest edges of the two exit doors (or along the path of travel inside an exit-access corridor where permitted by code).

## 3. Equipment & Operational Principles
- **Scaled Plan Set + Architectural Scale / Laser Measurer:** Calculate overall diagonal: `D = sqrt(L^2 + W^2)`.

## 4. Worked Example
A rectangular meeting room measures **80 ft × 60 ft**.
- **Diagonal (`D`):** `sqrt(80^2 + 60^2) = sqrt(6400 + 3600) =` **100 ft**.
- **If Non-Sprinklered (1/2 Rule):** Required separation = `100 × 0.5 =` **50 ft minimum**.
- **If Fully Sprinklered (1/3 Rule):** Required separation = `100 / 3 =` **33.3 ft minimum**.

## 5. Practical Decision Scenario
Two exits serve an **unsprinklered** 100-ft-diagonal room, placed **40 ft apart**.
- **Decision:** **NON-COMPLIANT.** Even though two exits exist, `40 ft < 50 ft` (fails the 1/2 diagonal rule). One exit must be relocated farther apart or full automatic sprinkler protection evaluated under code.

## 6. Original Practice Questions with Individual Option Rationales
**Q1 (FI2-M1-Q03):** A non-sprinklered rectangle has an overall diagonal of **120 ft**. What is the **minimum straight-line separation** required between two exits under the `2021 IBC/IFC` 1/2 rule?
- A. 20 ft — *Incorrect: Far below even 1/3.*
- B. 40 ft — *Incorrect: That is the 1/3 sprinklered separation (`120 / 3`).*
- C. 60 ft — *Correct: Non-sprinklered buildings require 1/2 the diagonal (`120 × 0.5 = 60 ft`).*
- D. 120 ft — *Incorrect: Full diagonal is not required.*

**Q2 (FI2-M1-Q04):** Under standard `2021 IBC/IFC` thresholds, how many exits are required for an assembly floor with **750 occupants**?
- A. 1 exit — *Incorrect: Unsafe and non-compliant.*
- B. 2 exits — *Incorrect: Two exits serve up to 500 occupants.*
- C. 3 exits — *Correct: `501–1,000` occupants require a minimum of 3 exits.*
- D. 6 exits — *Incorrect: Exceeds the code minimum.*

## 7. Meaningful Flashcards
- **Front:** Exit count for `501–1,000` occupants? | **Back:** 3 exits minimum (`>1,000` = 4 exits).
- **Front:** 1/2 Rule vs. 1/3 Rule trigger? | **Back:** Non-sprinklered = `1/2` diagonal; Fully sprinklered = `1/3` diagonal.

## 8. Graphic & Media Requirements
- **SVG-FI2-M1-02:** `80×60` room (`D = 100 ft`) comparing red non-compliant `40 ft` gap vs green `50 ft` (non-sprinklered) and `33.3 ft` (sprinklered).

## 9. Interactive Training Specifications
- **Exercise:** Interactive blueprint slider moving Exit B until separation passes `1/2` or `1/3` diagonal check.

## 10. Reference & Edition Metadata
- Authority Pin: `ICC Exam 67 — 2021 IFC / 2021 IBC` (**Strictly separate from NFPA**).

## 11. Website / Android / LIMITLESS Integration Mappings
- **Web:** `/academies/fi2/m1-l02` | **Android:** `fi2_m1_l02.md` | **LIMITLESS:** Blueprint diagonal exit-spacing verifier.
