# HM_TECHNICIAN-M1-L03 — PIDs, pH Paper, Colorimetric Tubes & Stratified Sampling

**Status:** Curriculum development: ACTIVE | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Track / Hold Flag:** `DEV ONLY / NOT SETTLED` — Pending final authority settlement.

**Academy:** HazMat Technician | **Authority Pin:** `NFPA 470 (2022) Ch. 11 / IFSTA HazMat Tech 3rd Ed. (2023) [DEV ONLY / NOT SETTLED]`

## 1. Learning Objectives
1. Explain how a **Photoionization Detector (PID)** detects volatile organic compounds (VOCs) using **ionization potential (eV)**.
2. Interpret **pH paper (`0–14` scale)** and **colorimetric detector tubes** safely.
3. Apply **stratified sampling** (low, breathing zone, high) based on vapor density.

## 2. Comprehensive Instructional Explanations
A **PID** uses UV lamp energy (commonly `10.6 eV`) to ionize airborne vapors whose **ionization potential (IP)** is **equal to or lower than the lamp's eV**. If a gas's IP exceeds the lamp (e.g., methane `12.6 eV` vs `10.6 eV` lamp), the **PID reads ZERO** even in explosive air! Always combine tools: **pH paper** (moisten slightly for dry fumes; `0–6` acidic, `7` neutral, `8–14` basic/caustic), **colorimetric tubes** (gas-specific stain length, verify cross-sensitivities), and **stratified sampling** (**floor / knee, waist / breathing zone, ceiling**).

## 3. Equipment & Operational Principles
- PID (`10.6 eV` lamp + Correction Factor chart), pH strips, Colorimetric Pump/Tubes — Always verify expiry dates and tube seal integrity.
- Air-Sampling Order — Always start **clean → suspect**, **low/middle/high** per VD.

## 4. Worked Example
A technician holds a `10.6 eV` PID near a suspected **methane leak (`IP = 12.6 eV`)** and gets `0.0 ppm`. **Action:** Recognize lamp-energy physics—`12.6 > 10.6` means **invisible to this PID**! Cross-check immediately with a **4-gas LEL meter**.

## 5. Practical Decision Scenario
pH strip dipped into an unknown liquid turns dark blue/violet (**pH 13**). **Decision:** Classify as **strongly basic/caustic** corrosive—avoid aluminum/incompatible metals and match PPE accordingly.

## 6. Original Practice Questions with Individual Option Rationales
**Q1 (HM_TECHNICIAN-M1-L03-Q01):** Why can a **`10.6 eV` PID** read **`0 ppm`** inside a high concentration of **methane (`IP = 12.6 eV`)**?
- A. Methane is not flammable — *Incorrect: Methane is highly flammable.*
- B. Methane's ionization potential (12.6 eV) exceeds the lamp energy (10.6 eV), so the UV lamp cannot ionize it — *Correct: Core PID detection limit.*
- C. The PID measures only pH — *Incorrect.*
- D. Methane dissolves glass — *Incorrect.*

**Q2 (HM_TECHNICIAN-M1-L03-Q02):** On the standard **`pH 0–14` scale**, what does a reading of **`pH 13`** indicate?
- A. Strong acid — *Incorrect: Acids are below 7 (0–6).*
- B. Neutral water — *Incorrect: Neutral is 7.*
- C. Strong base / caustic — *Correct: Readings well above 7 (8–14) are basic/alkaline.*
- D. Radioactive decay — *Incorrect.*

## 7. Meaningful Flashcards
- **Front:** PID detection rule? | **Back:** Gas IP must be `<=` UV lamp eV rating.
- **Front:** Three levels of stratified sampling? | **Back:** Low (floor/trench), Middle (breathing zone), High (ceiling).

## 8. Nine-Lane Production Requirements Mapping
- **Website lesson integration:** Canonical route `/academies/hm-tech/m1-l03`; render Markdown sections, collapsible A–D rationales, and persistent `scoredSimulationEligible: false` badge.
- **Native Android learning:** Bundle inside track offline content pack with scrollable sections, font scaling, and bookmark support.
- **Offline study:** Package plain-text lesson `.md`, flashcard JSON pairs, and practice quiz state into local SQLite/AsyncStorage cache (reconcile safely against Increment 04 hardened practice store).
- **Equipment graphics:** `SVG-HMT-M1-03: 0–14 pH strip gradient + eV lamp threshold comparator graphic` (high-contrast SVG, accessible `<title>`/`<desc>`, color-independent labels).
- **Narration and captions:** 2–4 min narrator script (140–150 WPM, neutral calm tone, check existing credits only — `$0` spend) + synchronized WebVTT captions.
- **Interactive video:** `2-min animated demo: Stratified sampling & PID blind-spot trap`
- **Practical simulations:** `Interactive instrument-matrix selector (PID vs 4-Gas vs pH vs Tube)` (`scoredSimulationEligible: false`, practice-only).
- **LIMITLESS gameplay:** `Unknown drum sampling-height & meter selection lab`
- **Career Passport practice records:** Log non-scored practice completion events (`mode: "practice"`, `scoredSimulationEligible: false`, `smeStatus: "PENDING SME — NOT GRANTED"`); never mint scored credentials.

## 9. Reference & Edition Metadata
- Primary Reference / Edition Pin: `NFPA 470 (2022) Ch. 11 / IFSTA HazMat Tech 3rd Ed. (2023) [DEV ONLY / NOT SETTLED]`
- Separation Rules: `ICC != NFPA != NREMT` | `Side A=Front / B=Left / C=Back / D=Right` | `EMT-M2-L01` remains owned by `SAMPLE & OPQRST`.
