# HM_TECHNICIAN-M2-L02 — Permeation/Degradation Charts & Suit Pressure Testing

**Status:** Curriculum development: COMPLETE DRAFT | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** HazMat Technician | **Authority Pin:** `NFPA 470 (2022) Ch. 11 / IFSTA HazMat Tech 3rd Ed. (2023) [DEV ONLY / NOT SETTLED]`
**Track / Hold Flag:** HAZMAT TECHNICIAN HOLD — DEV ONLY / NOT SETTLED — PENDING SME — NOT GRANTED
**Building Orientation Standard:** Side A = Front / Address, Side B = Left, Side C = Back, Side D = Right.

## 1. Advanced Operational Principles
Chemical Protective Clothing (CPC) fails by three distinct mechanisms: **(1) Penetration** (bulk flow through pinholes, seams, zippers, or tears), **(2) Degradation** (visible physical breakdown—softening, swelling, cracking, stiffening, or discoloration on contact), and **(3) Permeation** (invisible **molecular-level diffusion** straight through intact suit fabric—measured by **Breakthrough Time** in minutes and **Permeation Rate**). Always select Level A/B/C ensembles strictly from **manufacturer-specific ASTM F739 permeation charts** matched to the **exact chemical**—never guess by color! Before deploying a **Level A vapor-protective suit**, perform an **ASTM F1052 positive-pressure integrity test** to confirm zero seam/valve leaks.

## 2. Equipment Identification & Functionality
- **ASTM F1052 Suit Pressure-Test Kit:** Inflates sealed Level A suit with clean air via regulated manifold, monitors calibrated pressure gauge drop over test hold window.
- **Manufacturer Chemical Compatibility / Permeation Matrix:** Lists exact `Breakthrough Time (min)`, `Permeation Rate`, and `Degradation Rating` for each elastomer/polymer layer.
- **Level A Encapsulating Suit (Vapor-Protective):** Fully encapsulates responder + SCBA; positive internal pressure, dual exhaust valves, vapor-tight zipper.

## 3. Worked Calculations & Practical Examples
**Mission Time vs. Breakthrough Time Check:**
- **Chemical:** Concentrated aromatic solvent — Manufacturer chart shows `Fabric X` Breakthrough Time = **`28 minutes`**.
- **Planned Entry + Work + Technical Decon:** `5 min entry + 15 min leak patch + 10 min decon = 30 min total`.
- **Result:** **`30 min > 28 min` → UNSAFE!** Even with zero visible tears, **molecular permeation** risks dermal exposure before decon completes. **Action:** Upgrade to a higher-rated polymer (`BT > 60 min` / `>480 min`) or cut work window well below breakthrough with margin.

## 4. Realistic Decision-Making Exercise
During a pre-entry **ASTM F1052** pressure test, a Level A suit's gauge drops more than the manufacturer's maximum allowable pressure loss within 4 minutes. Visual inspection shows no obvious rip. **Decision Point:** **TAG THE SUIT OUT OF SERVICE IMMEDIATELY**—do **not** apply duct tape or 'just make a quick entry.' Select a backup suit that passes pressure testing completely.

## 5. Interactive Inspection & Emergency Response Scenario
**Chart-to-Suit Selection & Leak Test Lab:**
- Read excerpt permeation chart (`Butyl`, `Viton`, `Tychem/Multi-layer`), pick suit matching `>60 min` breakthrough for target chemical, then run simulated `ASTM F1052` inflation hold test.

## 6. Substantive Practice Questions & Individual Option Rationales (A–D)
**Q1 (`HM_TECHNICIAN-M2-L02-Q01`):** Which CPC failure mode occurs at the molecular level through intact material with NO visible rip, crack, or hole?
- A. Penetration — *Bulk flow through visible openings, seams, or zippers.*
- B. Permeation **(Correct)** — *Correct. Permeation is invisible molecular diffusion measured by breakthrough time.*
- C. Thermal radiation — *Heat transfer, not chemical transport.*
- D. Abrasion — *Mechanical surface wear.*
**Q2 (`HM_TECHNICIAN-M2-L02-Q02`):** A permeation chart lists Breakthrough Time = 25 minutes for your chosen Level A suit, but entry, repair, and decon will take 32 minutes. What is the correct decision?
- A. Proceed because 7 minutes over is negligible — *Unacceptable dermal toxicity risk before decon finishes.*
- B. Reject the suit selection and select a material with breakthrough time safely exceeding total exposure duration **(Correct)** — *Correct. Breakthrough time must comfortably exceed total hot/warm-zone exposure time.*
- C. Spray the suit with water first to stop diffusion — *Does not halt molecular permeation.*
- D. Wrap the sleeves in masking tape — *Masking tape provides zero vapor barrier.*
**Q3 (`HM_TECHNICIAN-M2-L02-Q03`):** What is the purpose of an ASTM F1052 test on a Level A encapsulating suit?
- A. Verify positive-pressure vapor-tight integrity (seams, valves, zippers) before deployment **(Correct)** — *Correct. Confirms suit holds internal air pressure without excessive leak-down.*
- B. Test radio battery charge — *Unrelated to suit integrity.*
- C. Measure firefighter lung capacity — *Medical/SCBA test, not suit pressure test.*
- D. Neutralize acid on boot soles — *Decon function, not integrity test.*

## 7. Meaningful Flashcards (Spaced-Repetition Ready)
1. **Front:** Penetration vs. Degradation vs. Permeation? | **Back:** Penetration = holes/seams | Degradation = physical breakdown | Permeation = invisible molecular diffusion.
2. **Front:** Key metric for permeation? | **Back:** Breakthrough Time (minutes) per ASTM F739 chart.
3. **Front:** Level A pressure test standard? | **Back:** ASTM F1052 positive-pressure inflation hold test.
4. **Front:** Failed suit pre-entry rule? | **Back:** Tag out of service immediately—NEVER tape and enter.
5. **Front:** Suit color myth? | **Back:** Color means NOTHING—select strictly from manufacturer chemical compatibility chart.

## 8. Detailed Visual Instruction & Graphic Specifications
**Graphic ID:** `SVG-HMT-M2-L02-CPC`
- Three magnified fabric cross-sections side by side (**Penetration** jagged tear arrow | **Degradation** bubbling surface | **Permeation** molecule dots diffusing through intact barrier), plus `ASTM F1052` gauge hold graphic.

## 9. Narration-Ready Script & Captions Cues
`[00:00–00:18]` *Visual: Magnified suit fabric cross-sections.* "Three ways your chemical suit betrays you: penetration through a hole, degradation that visibly wrecks the fabric, and permeation—silent molecules walking right through an intact layer."
`[00:18–00:40]` *Visual: Breakthrough chart & clock.* "Never pick a suit by color. Match the exact chemical to the manufacturer chart and make sure breakthrough time beats entry, work, and decon combined."
`[00:40–00:52]` *Visual: F1052 gauge dropping.* "Fails the F1052 pressure test? Tag it out. Never tape it up."

## 10. Native Mobile Learning Activities (Offline Android Pack)
**CPC Chart Comparator (Offline):** Compare 3 materials against a target chemical + mission timer; auto-flag `SAFE MARGIN` vs `PERMEATION FAIL`.

## 11. Playable LIMITLESS Scenario Requirements (Unreal Engine 5.8) & Nine-Lane Mapping
**UE 5.8 Scenario (`VFS-01/hmt-cpc-test` — DEV ONLY / NOT SETTLED):**
- **Environment:** Cold-zone tech-prep tent.
- **Player Objective:** Read ASTM F739 excerpt chart, reject incompatible fabric, attach F1052 air manifold, spot pressure drop & swap to passing backup suit.

### Nine-Lane Production Mapping
- **Website lesson integration:** Canonical route `/academies/hm_technician/m2-l02`; render all 11 sections, collapsible A–D rationales, formula callout, and persistent `scoredSimulationEligible: false` badge.
- **Native Android learning:** Offline bundle `offline-packs/hm_technician/hm_technician-m2-l02` with font scaling, dark/night shift theme, bookmarking, and local practice log.
- **Offline study:** Downloadable Markdown + JSON quiz payload with SHA-256 integrity manifest; zero network dependency for reading or flashcards.
- **Equipment graphics:** Dedicated vector/SVG diagram per Section 8 with Side A–D markers and alt-text transcripts.
- **Narration & captions:** Word-for-word WebVTT caption track synchronized to Section 9 script timestamps (max 42 chars/line, 2 lines).
- **Interactive video:** Branching pause checkpoints tied to Sections 4 and 5 decision gates.
- **Practical simulations:** Unscored formative lab aligned to `scoredSimulationEligible: false`.
- **LIMITLESS gameplay:** Unreal Engine 5.8 scenario blueprint parameters defined above (no automatic production merge; Miller C: disk alert honored).
- **Career Passport practice records:** Log completion timestamp, quiz accuracy, and replay-guard idempotency key (`session28b` reconciled contract — never overwrite hardened Increment 04 store).
