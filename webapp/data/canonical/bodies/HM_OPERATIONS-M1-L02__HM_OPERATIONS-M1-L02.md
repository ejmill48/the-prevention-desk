# HM_OPERATIONS-M1-L02 — Hot, Warm & Cold Zone Geometry & Wind Monitoring

**Status:** Curriculum development: ACTIVE | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** HazMat Operations | **Authority Pin:** `ERG 2024 | NFPA 470 / NFPA 1072 Operations Alignment`

## 1. Learning Objectives
1. Establish **Hot (Exclusion)**, **Warm (Contamination Reduction)**, and **Cold (Support)** zone boundaries.
2. Orient the **decontamination corridor** safely upwind and uphill.
3. Monitor shifting wind vectors and update isolation perimeters dynamically.

## 2. Comprehensive Instructional Explanations
Safe HazMat operations depend on three concentric **control zones**:
- **Hot Zone (Exclusion):** Product present or suspected IDLH. Authorized entry only with matching PPE and backup.
- **Warm Zone (Contamination Reduction):** Houses the **decontamination (decon) corridor** between Hot and Cold—all personnel/tools exit *through* decon so contamination never enters the Cold Zone.
- **Cold Zone (Support):** Uncontaminated zone for **Incident Command**, staging, rehab, EMS transport, and media.

## 3. Equipment & Operational Principles
- Hazard Barrier Tape & High-Vis Cones — Mark exact access-control checkpoints.
- Wind Flag / Weather Streamer / Anemometer — Re-check direction every 10–15 minutes and on frontal shifts.

## 4. Worked Example
After establishing decon directly west of a ruptured chlorine tank under an east wind, a weather streamer flips **180°** blowing vapor toward your decon corridor. **Action:** Immediately pause non-emergency decon entry, relocate Command/Cold/Warm upwind to the new safe sector, and adjust perimeter tape.

## 5. Practical Decision Scenario
An anxious bystander walks straight past the yellow tape into the **Warm Zone** asking about his parked car. **Decision:** Escort him safely **out** to the Cold Zone immediately and verify entry checkpoint staffing.

## 6. Original Practice Questions with Individual Option Rationales
**Q1 (HM_OPERATIONS-M1-L02-Q01):** Which HazMat control zone contains the **decontamination (decon) corridor**?
- A. Cold Zone — *Incorrect: Cold Zone must remain clean and free of contamination.*
- B. Warm Zone (Contamination Reduction Zone) — *Correct: Acts as buffer housing decon between Hot and Cold.*
- C. Staging Zone outside city limits — *Incorrect.*
- D. Hot Zone center next to the leak — *Incorrect: Decon cannot operate directly inside heavy splash/vapor.*

**Q2 (HM_OPERATIONS-M1-L02-Q02):** Where should the **Incident Command Post (Cold Zone)** be positioned relative to a visible chemical plume?
- A. Directly downwind at the lowest ditch — *Incorrect: Maximizes toxic exposure.*
- B. Uphill, upwind, and upstream from the release — *Correct: Standard defensive placement minimizing vapor/runoff exposure.*
- C. Inside the Hot Zone — *Incorrect.*
- D. Directly beneath the leaking flange — *Incorrect.*

## 7. Meaningful Flashcards
- **Front:** Three HazMat control zones? | **Back:** Hot (Exclusion), Warm (Decon/CRZ), Cold (Support/IC).
- **Front:** When do zone lines move? | **Back:** Immediately whenever wind shifts, leak expands, or hazards escalate.

## 8. Nine-Lane Production Requirements Mapping
- **Website lesson integration:** Canonical route `/academies/hazmat-operations/m1-l02`; render Markdown sections, collapsible A–D rationales, and persistent `scoredSimulationEligible: false` badge.
- **Native Android learning:** Bundle inside track offline content pack with scrollable sections, font scaling, and bookmark support.
- **Offline study:** Package plain-text lesson `.md`, flashcard JSON pairs, and practice quiz state into local SQLite/AsyncStorage cache (reconcile safely against Increment 04 hardened practice store).
- **Equipment graphics:** `SVG-HM-OP-02: Concentric Hot/Warm/Cold zone map with live wind arrow & decon exit path` (high-contrast SVG, accessible `<title>`/`<desc>`, color-independent labels).
- **Narration and captions:** 2–4 min narrator script (140–150 WPM, neutral calm tone, check existing credits only — `$0` spend) + synchronized WebVTT captions.
- **Interactive video:** `2-min animated map: Wind shift forcing Warm/Cold relocation`
- **Practical simulations:** `Interactive drag-and-drop zone boundary & wind-arrow lab` (`scoredSimulationEligible: false`, practice-only).
- **LIMITLESS gameplay:** `Live plume-drift zone redrawing mechanic`
- **Career Passport practice records:** Log non-scored practice completion events (`mode: "practice"`, `scoredSimulationEligible: false`, `smeStatus: "PENDING SME — NOT GRANTED"`); never mint scored credentials.

## 9. Reference & Edition Metadata
- Primary Reference / Edition Pin: `ERG 2024 | NFPA 470 / NFPA 1072 Operations Alignment`
- Separation Rules: `ICC != NFPA != NREMT` | `Side A=Front / B=Left / C=Back / D=Right` | `EMT-M2-L01` remains owned by `SAMPLE & OPQRST`.
