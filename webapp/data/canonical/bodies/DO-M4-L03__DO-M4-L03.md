# DO-M4-L03 — Elevated Master Stream Limits & D/O Capstone

**Status:** Curriculum development: COMPLETE DRAFT | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** Driver/Operator | **Authority Pin:** `IFSTA Pumping & Aerial Apparatus Driver/Operator 4th Ed. (2024, 21 ch.) [DEV ONLY / LAUNCH HOLD]`
**Track / Hold Flag:** Standard SME Hold — PENDING SME — NOT GRANTED
**Building Orientation Standard:** Side A = Front / Address, Side B = Left, Side C = Back, Side D = Right.

## 1. Advanced Operational Principles
**Elevated master streams** deliver huge water flows (`500–1,000+ GPM`) for defensive/exposures—**never over-pressurize** or operate unpinned beyond the **manufacturer tip-load & angle envelope**! Low horizontal angles dramatically increase **nozzle-reaction leverage** on the ladder fly; always verify **nozzle reaction (`NR = 1.57 × d² × NP` smooth-bore or `0.0505 × Q × √NP` fog)** stays within rated capacity. **Capstone Rule (100% Driver/Operator Complete):** Smooth **slow starts/stops** prevent destructive **water hammer** and structural whip. Never aim an elevated master stream blindly **into windows where interior crews are working** (pushes steam/fire onto firefighters!).

## 2. Equipment Identification & Functionality
- **Ladder Pipe / Pre-Piped Waterway Monitor:** Delivers `500–1,000+ GPM`; check relief valve, waterway drains, and maximum inlet pressure (`≤ 150–200 psi` typical per spec).
- **Flowmeter & Waterway Pressure Gauge:** Confirms GPM matches apparatus pump supply without starving or over-pressurizing aerial plumbing.
- **Turntable Tip-Load / Angle Chart:** Limits allowable weight and nozzle sweep left/right of centerline (`± 15°–20°` typical on older unpinned pipes!).

## 3. Worked Calculations & Practical Examples
**Worked Elevated Master-Stream Nozzle Reaction & PDP:**
- **Setup:** `1¾-in` smooth-bore tip flowing at **`80 psi` NP** (`~800 GPM` class!).
- **Nozzle Reaction (Smooth Bore):** $NR = 1.57 \times (1.75)^2 \times 80 = 1.57 \times 3.0625 \times 80 \approx \mathbf{385\text{ lbf}}$ backward thrust!
- **Supply Check:** Add aerial **waterway friction loss** (~`50–80 psi` typical at high flow per test chart!) + **elevation head pressure** (`5 ft = 2.17 psi` → **`70 ft` height ≈ `30 psi`!**) + `NP (80)` = ~`160–190 psi` pump discharge (verify against manufacturer max!).

## 4. Realistic Decision-Making Exercise
During a **fully involved warehouse defensive fire**, Command orders an elevated `1,000 GPM` master stream into the roof collapse zone while **two companies exit Side C**. **Decision Point:** Confirm **100% PAR / exterior withdrawal** BEFORE opening the monitor! Open **slowly** to avoid ladder whip/water hammer, monitor **ground bearing + angle chart**, and maintain **≥ 20 psi** supply intake.

## 5. Interactive Inspection & Emergency Response Scenario
**D/O Capstone Elevation & Reaction Simulator:** Combine **elevation head (`0.5 psi/ft`)**, **smooth-bore NR (`1.57×d²×NP`)**, **outrigger bearing pad check**, and **10 ft wire standoff** in one scored multi-phase defensive setup.

## 6. Substantive Practice Questions & Individual Option Rationales (A–D)
**Q1 (`DO-M4-L03-Q01`):** Using the fire-service elevation head rule of thumb (~0.5 psi per foot), approximately how much pressure is required simply to lift water to an aerial tip 70 feet above the pump?
- A. About 35 psi (exact ~30.4 psi using 0.434 psi/ft) **(Correct)** — *Correct. 70 × 0.434 ≈ 30.4 psi (rule of thumb 0.5 psi/ft ≈ 35 psi).*
- B. 2 psi — *Grossly underestimates gravity head pressure.*
- C. 150 psi — *Confuses total PDP with elevation head alone.*
- D. 0 psi — *Water requires energy to overcome vertical gravity.*
**Q2 (`DO-M4-L03-Q02`):** Why should an elevated master stream NEVER be directed into a structure while interior crews are actively advancing inside that compartment?
- A. High-volume streams can push superheated gas, steam, and fire directly onto interior firefighters and disrupt thermal balance **(Correct)** — *Correct. Master streams are defensive tools unless Command confirms full coordination/evacuation.*
- B. Water evaporates before entering windows — *High GPM streams penetrate powerfully.*
- C. It drops hydrant pressure to 500 psi — *Incorrect physics.*
- D. Nozzles lock shut automatically — *Incorrect.*
**Q3 (`DO-M4-L03-Q03`):** Why must pump operators open and close large master-stream valves SLOWLY?
- A. To prevent dangerous water hammer, hose whip, and sudden dynamic torque on the aerial ladder **(Correct)** — *Correct. Sudden starts/stops create shockwaves that damage pumps, mains, and aerial structural welds.*
- B. To drain the water tank faster — *Incorrect.*
- C. Slow opening triples nozzle pressure — *Pressure depends on flow/pump RPM, not valve speed.*
- D. Because fire hoses cannot bend — *Incorrect.*

## 7. Active-Recall Flashcards
- **Card 1:** **Q:** Smooth-bore nozzle reaction formula? | **A:** NR = 1.57 × d² × NP (lbf).
- **Card 2:** **Q:** Elevation head pressure per foot? | **A:** 0.434 psi/ft exact (~0.5 psi/ft rule of thumb / 5 psi per floor).
- **Card 3:** **Q:** Elevated master stream crew rule? | **A:** Confirm interior crews withdrawn (defensive!) before firing high GPM.
- **Card 4:** **Q:** Track Milestone achieved? | **A:** 100% Driver/Operator canonical track complete!

## 8. Detailed Visual & Graphic Specification (SVG/Vector)
Elevation-view SVG ladder truck feeding a `70-ft` waterway monitor showing vertical head arrows (`~30–35 psi`), smooth-bore reaction arrow (`385 lbf`), angle limit arc, and `PAR CONFIRMED` badge.

## 9. Narration-Ready Script & Captions Spec
- **Target Duration:** 2:30–3:30 | **Format:** WebVTT captions + clean transcript (no synthetic voice claiming SME certification).
- **Script Hook & Core Beats:** Celebrate completing 100% of Driver/Operator by uniting all four pillars: solid bearing, clear wires, exact elevation/reaction math, and calm valve control protecting crews on the ground.

## 10. Native Mobile Learning & Offline Activity Spec
- **Offline Package:** Cached Markdown body, SVG diagram bundle, flashcards, and 3-question quiz synced to local SQLite/Career Passport queue.
- **Mobile Micro-Drill:** Quick `Elevation + NR + Waterway FL` capstone calculator.

## 11. Playable LIMITLESS UE 5.8 Scenario & Career Passport Spec
- **Scenario Hook:** Full D/O Capstone in LIMITLESS: spot clear of vaults and wires, deploy pads, draft/relay `≥20 psi`, verify PAR, and open `1,000 GPM` master stream smoothly.
- **Career Passport Binding:** Awards `25 XP` practice credit on completion (`scoredSimulationEligible: false`, local isolated branch only; no live dispatch or scoring certification).
