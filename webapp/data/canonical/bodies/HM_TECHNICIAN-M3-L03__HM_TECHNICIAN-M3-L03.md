# HM_TECHNICIAN-M3-L03 — Flammable Transfer Grounding & Bonding Physics

**Status:** Curriculum development: COMPLETE DRAFT | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** HazMat Technician | **Authority Pin:** `NFPA 470 (2022) Ch. 11 / IFSTA HazMat Tech 3rd Ed. (2023) [DEV ONLY / NOT SETTLED]`
**Track / Hold Flag:** DEV ONLY / NOT SETTLED — HazMat Technician track pending owner settlement (`PENDING SME — NOT GRANTED`)
**Building Orientation Standard:** Side A = Front / Address, Side B = Left, Side C = Back, Side D = Right.

## 1. Advanced Operational Principles
During flammable liquid **product transfer (hot-tapping, stinger, or pump-off)**, moving fuel through hoses generates **static electrical charges** capable of producing an ignition spark inside an explosive vapor cloud! `[DEV ONLY / NOT SETTLED]` **Bonding** connects **two conductive containers together** (`tank A ↔ tank B`) using a copper cable + clamps to **equalize electrical potential** between them so NO spark jumps across the gap during transfer. **Grounding** connects **the bonded system to earth** (driven copper ground rod or verified grounded structure) to **drain accumulated static charge safely into the ground**. **Golden Rule:** **Bond BEFORE opening valves/transferring, and Ground the system continuously!** Always check continuity (`low ohms`) with an intrinsically safe meter and **never attach clamps to painted/rusty surfaces**.

## 2. Equipment Identification & Functionality
- **Heavy-Gauge Braided Copper Bonding Cables & Brass Alligator Clamps:** Creates low-resistance metallic path directly between donor tank, transfer pump, and receiver tank.
- **Copper-Clad Earth Grounding Rod & Hammer:** Driven into moist soil (`≥ 3–4 ft` typical per SOP) to provide reliable earth-ground reference away from vapor pockets.
- **Intrinsically Safe Continuity / Resistance Meter:** Verifies clean metal-to-metal electrical continuity (`< 10–25 ohms` typical target per SOP/NFPA 77) before starting pump.
- **Non-Sparking Beryllium-Copper / Brass Tools:** Reduces mechanical friction spark risk near Class I flammable atmospheres.

## 3. Worked Calculations & Practical Examples
**Worked Bonding vs. Grounding Continuity Check (`DOT-406 Transfer`):**
- **Path:** `Damaged DOT-406 Bare Metal` —(**Bond Cable 1**)→ `Transfer Pump Frame` —(**Bond Cable 2**)→ `Receiver Tank Bare Metal` —(**Ground Cable**)→ `Driven Copper Rod`.
- **Paint Trap:** Clamping onto glossy white tank paint yields `> 1 MΩ` resistance (OPEN circuit — **ZERO protection!**). Scrape down to bare aluminum/steel and verify continuity `< 10 Ω`.
- **Disconnect Order:** **Stop pump → Close valves → Allow vapor clearing → Disconnect ground/bond LAST**!

## 4. Realistic Decision-Making Exercise
A gasoline tanker rolled into a dry ditch. Techs attach a bonding clamp to **thick powder-coated paint** on the receiver tank and skip checking continuity before starting the transfer pump. **Decision Point:** **STOP transfer startup!** Scrape both clamp points to **bare clean metal**, connect **Tank-to-Tank bond + Pump bond + Earth ground rod**, verify **low-ohm continuity**, confirm **LEL monitoring + charged hose backup**, and only then begin flow.

## 5. Interactive Inspection & Emergency Response Scenario
**Static-Control Wiring Lab:** Connect donor tank, air-operated diaphragm pump, receiver tank, and ground rod in the correct sequence; test a `Painted Surface` vs. `Bare Metal` clamp with an ohmmeter.

## 6. Substantive Practice Questions & Individual Option Rationales (A–D)
**Q1 (`HM_TECHNICIAN-M3-L03-Q01`):** What is the specific difference between BONDING and GROUNDING during a flammable liquid transfer?
- A. Bonding connects two containers to equalize electrical potential between them; grounding connects the system to the earth **(Correct)** — *Correct. Both work together to eliminate spark hazards from static electricity.*
- B. Bonding means gluing a leak shut; grounding means parking on grass — *Incorrect definitions.*
- C. Grounding uses plastic rope while bonding uses fiberglass — *Both require conductive metallic cables.*
- D. They are prohibited by NFPA 77 — *NFPA 77 specifically recommends bonding and grounding.*
**Q2 (`HM_TECHNICIAN-M3-L03-Q02`):** Why must bonding clamps be attached to bare, clean metal rather than painted or rusted tank panels?
- A. Paint and heavy rust act as insulators that block electrical continuity and defeat static equalization **(Correct)** — *Correct. Always scrape to bright metal and verify low-ohm continuity.*
- B. Clamps scratch nice truck paint too loudly — *Safety overrides cosmetic paint.*
- C. Bare metal prevents gasoline from evaporating — *No effect on evaporation.*
- D. Paint conducts electricity too fast — *Paint resists current flow.*
**Q3 (`HM_TECHNICIAN-M3-L03-Q03`):** When should bonding and grounding cables be disconnected after a flammable liquid transfer is completed?
- A. After stopping the pump, closing valves, and verifying transfer lines are secured/vapor-safe (last step) **(Correct)** — *Correct. Keep static protection active until all flow and residual draining stop.*
- B. Right before turning the pump on — *Eliminates protection during the highest static-generation phase.*
- C. Midway through pumping at peak GPM — *Creates an immediate spark gap during peak flow.*
- D. Never disconnect even when driving away — *Damages hardware and risks spark/pull-away hazards.*

## 7. Active-Recall Flashcards
- **Card 1:** **Q:** Bonding purpose? | **A:** Equalize electrical potential BETWEEN two conductive containers.
- **Card 2:** **Q:** Grounding purpose? | **A:** Drain static charge from bonded system safely TO EARTH.
- **Card 3:** **Q:** Common clamp mistake? | **A:** Clamping onto paint/rust → open circuit / zero protection.
- **Card 4:** **Q:** Disconnect order? | **A:** Stop pump → close valves → verify safe → disconnect bond/ground LAST.

## 8. Detailed Visual & Graphic Specification (SVG/Vector)
Vector SVG circuit diagram connecting `DOT-406 Donor` ↔ `Diaphragm Pump` ↔ `Receiver Tank` ↔ `Earth Ground Rod`, with `PAINT = OPEN (RED)` vs `BARE METAL = <10 Ω (GREEN)` meter callouts.

## 9. Narration-Ready Script & Captions Spec
- **Target Duration:** 2:30–3:30 | **Format:** WebVTT captions + clean transcript (no synthetic voice claiming SME certification).
- **Script Hook & Core Beats:** Flowing fuel builds static fast. Bond tanks together to equalize charge, ground the system to earth, scrape to bare metal, verify continuity, and keep cables connected until every valve is shut.

## 10. Native Mobile Learning & Offline Activity Spec
- **Offline Package:** Cached Markdown body, SVG diagram bundle, flashcards, and 3-question quiz synced to local SQLite/Career Passport queue.
- **Mobile Micro-Drill:** Quick `Bond vs. Ground` sequence checklist + paint/continuity tap-test.

## 11. Playable LIMITLESS UE 5.8 Scenario & Career Passport Spec
- **Scenario Hook:** Ditch-rolled DOT-406 gasoline pump-off in LIMITLESS `[DEV ONLY]`: scrape paint, attach bond + ground cables, verify `<10 Ω`, stage foam protection, and execute transfer.
- **Career Passport Binding:** Awards `25 XP` practice credit on completion (`scoredSimulationEligible: false`, local isolated branch only; no live dispatch or scoring certification).
