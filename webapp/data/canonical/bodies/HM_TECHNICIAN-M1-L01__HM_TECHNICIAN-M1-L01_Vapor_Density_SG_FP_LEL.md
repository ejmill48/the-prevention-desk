# HM_TECHNICIAN-M1-L01 — Vapor Density, Specific Gravity, Flash Point & LEL/UEL

**Status:** Curriculum development: ACTIVE | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Track Flag:** `DEV ONLY / NOT SETTLED` (Awaiting final authority settlement before scored use)

## 1. Learning Objectives
1. Predict vapor movement using **Vapor Density (VD)** relative to air (`VD = 1.0`).
2. Predict liquid floating/sinking behavior in water using **Specific Gravity (SG)** relative to water (`SG = 1.0`).
3. Evaluate ignition risk using **Flash Point (FP)** and the **Flammable Range (LEL to UEL)**.

## 2. Comprehensive Instructional Explanations
Technician-level chemistry drives tactical placement:
- **Vapor Density (VD vs. Air = 1.0):** Gases/vapors with `VD > 1.0` (e.g., propane `~1.5`, gasoline `~3–4`) **sink and pool** in basements, trenches, and storm drains. Those with `VD < 1.0` (e.g., methane `~0.6`, ammonia `~0.6`) **rise and dissipate** outdoors unless trapped under ceilings.
- **Specific Gravity (SG vs. Water = 1.0):** Liquids with `SG < 1.0` (e.g., diesel/gasoline `~0.7–0.8`) **float on water**; liquids with `SG > 1.0` (e.g., many chlorinated solvents) **sink beneath water**.
- **Flash Point (FP):** Lowest temperature at which a liquid produces enough vapor to ignite momentarily when exposed to an ignition source.
- **LEL / UEL:** Below the **Lower Explosive Limit (LEL)** the mixture is **too lean** to burn; above the **Upper Explosive Limit (UEL)** it is **too rich** to burn—**yet diluting a too-rich plume with fresh air brings it straight back into the explosive range!**

## 3. Equipment & Operational Principles
- **Multi-Gas Meter (O2 / LEL / CO / H2S):** Verify calibration, bump test, and O2 level before trusting LEL readings!
- **Chemical Reference Guide (SDS / NIOSH Pocket Guide):** Cross-check VD, SG, FP, and LEL/UEL before entry.

## 4. Worked Example
A tanker leaks a hydrocarbon liquid with `SG = 0.74`, `VD = 3.5`, `FP = -40°F`, `LEL = 1.4%`, `UEL = 7.6%`.
- **Tactical Meaning:** Liquid **floats** on runoff water (`0.74 < 1.0`), vapors **hug the ground** and enter low drains (`3.5 > 1.0`), ignition risk exists even in freezing winter air (`FP = -40°F`), and **even a 1.0% reading isn't "safe"** if a confined space hasn't been ventilated and monitored thoroughly.

## 5. Practical Decision Scenario
A Technician reads `>100% LEL` on a confined-space monitor. A crew member says "Great, it's too rich to explode."
- **Decision:** Stop work immediately! A **too-rich** atmosphere crosses directly through the entire explosive window as soon as ventilation introduces fresh oxygen/air. Eliminate ignition sources and treat as extreme explosion hazard.

## 6. Original Practice Questions with Individual Option Rationales
**Q1 (HMT-M1-Q01):** A gas has a **Vapor Density of 2.6**. Where will it accumulate indoors in still air?
- A. Along the ceiling rafters — *Incorrect: Only gases with VD < 1.0 rise.*
- B. In low-lying areas, basements, trenches, and floor drains — *Correct: VD > 1.0 means heavier than air.*
- C. Dispersed uniformly inside the HVAC supply only — *Incorrect: Density pulls heavier vapors downward first.*
- D. It instantly freezes into a solid — *Incorrect: Vapor density describes relative gas weight, not phase change.*

**Q2 (HMT-M1-Q02):** A fuel mixture is **below its LEL**. Which term describes this atmosphere?
- A. Too rich — *Incorrect: Too rich describes concentrations above the UEL.*
- B. Too lean — *Incorrect: Below LEL lacks sufficient fuel vapor to propagate flame — Correct!*
- C. At stoichiometric peak — *Incorrect: Peak lies inside the LEL–UEL window.*
- D. Auto-ignition state — *Incorrect: Unrelated to concentration limit.*

## 7. Meaningful Flashcards
- **Front:** VD > 1.0 vs. VD < 1.0? | **Back:** `>1.0` sinks/pools low; `<1.0` rises.
- **Front:** SG > 1.0 vs. SG < 1.0? | **Back:** `>1.0` sinks in water; `<1.0` floats on water.
- **Front:** Why is a "too rich (>UEL)" vapor cloud still deadly? | **Back:** Adding fresh air dilutes it right through the explosive LEL–UEL range.

## 8. Graphic & Media Requirements
- **SVG-HMT-M1-01:** Flammability ladder diagram (`0% -> Too Lean -> LEL -> Explosive Range -> UEL -> Too Rich -> 100%`).

## 9. Interactive Training Specifications
- **Exercise:** Interactive VD/SG/FP hazard predictor matching chemical property cards to indoor elevation & water-column layers.

## 10. Reference & Edition Metadata
- Authority Pin: `NFPA 470 (2022) Ch. 11` / `IFSTA HazMat Tech 3rd Ed. (2023)` **[DEV ONLY / NOT SETTLED]**.

## 11. Website / Android / LIMITLESS Integration Mappings
- **Web:** `/academies/hm-tech/m1-l01` | **Android:** `hm_tech_m1_l01.md` | **LIMITLESS:** Ground-level vs ceiling vapor plume visualization.
