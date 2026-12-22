# HazMat Technician Academy — Module 1: Chemical/Physical Properties & Detection Strategy (Lessons HM_TECHNICIAN-M1-L01 to L03)

**Separate Track Authority:** **NFPA 470 (2022) Chapter 11** (Technician-Level Competencies), **IFSTA *Hazardous Materials Technician*, 3rd Edition**, and **ERG 2024** — strictly separated from HazMat Awareness and HazMat Operations tracks (`ICC != NFPA`).
**Verification Status:** Exact sensor tolerances, OSHA/NIOSH exposure values, and NFPA 470 clauses are labeled `[UNVERIFIED]` until audited against licensed primary standards.

---

## Lesson 1.1 (HM_TECHNICIAN-M1-L01): Vapor Density, Specific Gravity, Flash Point & LEL/UEL
Offensive mitigation depends on predicting exact physical behavior (`NFPA 470 (2022) Ch. 11 / IFSTA Tech 3rd Ed. [UNVERIFIED]`):
- **Vapor Density (Air = 1.0):** Gases with $VD < 1.0$ (methane, ammonia, hydrogen) rise and collect in ceilings/upper floors; gases with $VD > 1.0$ (propane, chlorine, gasoline vapors) sink into basements, trenches, and storm sewers—creating hidden asphyxiation and explosion pockets!
- **Specific Gravity (Water = 1.0):** Liquids with $SG < 1.0$ float on water (gasoline, diesel); liquids with $SG > 1.0$ sink (carbon disulfide, many halogenated solvents).
- **Flash Point vs. Autoignition Temp:** Flash point is the lowest temperature at which a liquid produces enough vapor to flash briefly with an external ignition source; autoignition requires zero external spark.
- **Flammable Range (LEL to UEL):** Vapor-air mixtures burn ONLY between the **Lower Explosive Limit (LEL)** and **Upper Explosive Limit (UEL)**. Below LEL = too lean; above UEL = too rich (**WARNING:** ventilating a "too-rich" compartment above UEL brings it *straight back through the explosive range*!). Action threshold for flammable atmospheres is commonly **10% of LEL** (`[UNVERIFIED]`).

## Lesson 1.2 (HM_TECHNICIAN-M1-L02): Multi-Gas Meter Physics ($O_2$ Dependency on Catalytic LEL)
Standard 4-gas meters combine **Oxygen ($O_2$)**, **Catalytic Bead LEL**, **Carbon Monoxide (CO)**, and **Hydrogen Sulfide ($H_2S$)** sensors (`IFSTA Tech 3rd Ed. [UNVERIFIED]`):
- **Critical Catalytic LEL Limitation:** A catalytic bead LEL sensor literally burns sample gas on a heated filament—it **REQUIRES sufficient oxygen** (commonly $\ge 10\%–16\%$ $O_2$ depending on manufacturer `[UNVERIFIED]`). Inside an oxygen-deficient tank or sewer ($O_2 < 10\%$), a **catalytic LEL sensor reads falsely LOW or ZERO** even when explosive gas sits at 80% concentration! Always read the **$O_2$ channel FIRST** (`Normal 20.9%`; deficient $<19.5\%$; enriched $>23.5\%$ `[UNVERIFIED]`).
- **Sensor Poisoning & Correction Factors:** Silicones, leaded compounds, and high $H_2S$ can poison catalytic beads; apply the manufacturer's **correction factor** whenever sampling a gas different from the calibration gas (commonly pentane or methane).

## Lesson 1.3 (HM_TECHNICIAN-M1-L03): PIDs, pH Paper, Colorimetric Tubes & Stratified Sampling
- **Photoionization Detector (PID):** Detects low-ppm Volatile Organic Compounds (VOCs) whenever the chemical's **Ionization Potential (IP)** is *lower* than the PID lamp energy (commonly **10.6 eV** `[UNVERIFIED]` — detects benzene/toluene/ammonia, will NOT detect methane or CO whose IPs exceed 10.6 eV).
- **pH Paper / Strips:** Wet dry paper slightly with distilled water to test vapor/solid acidity (`pH 0–2` strong acid; `pH 7` neutral; `pH 12–14` strong base/caustic).
- **Stratified Air Sampling:** Sample **Top (ceiling/overhead)**, **Middle (breathing zone)**, and **Bottom (floor/sump)** systematically using an extension wand to catch both light ($VD < 1$) and heavy ($VD > 1$) gases without entering blindly.
