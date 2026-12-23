# DO-M4-L01 — Firm Bearing, Outrigger Pads & Avoiding Subsurface Vaults

**Status:** Curriculum development: COMPLETE DRAFT | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** Driver/Operator | **Authority Pin:** `IFSTA Pumping & Aerial Apparatus Driver/Operator 4th Ed. (2024, 21 ch.) [DEV ONLY / LAUNCH HOLD]`
**Track / Hold Flag:** Standard SME Hold — PENDING SME — NOT GRANTED
**Building Orientation Standard:** Side A = Front / Address, Side B = Left, Side C = Back, Side D = Right.

## 1. Advanced Operational Principles
**Aerial apparatus stability** depends entirely on **ground bearing capacity** beneath the **outriggers/stabilizers**—one collapsed subsurface void can overturn an entire `75,000+ lb` aerial device instantaneously! Never set outriggers on **soft mud, freshly backfilled trenches, storm-drain grates, manhole covers, hollow sidewalks, or underground parking/utility vaults**. Always use **heavy-duty supplemental stabilizer pads (cribbing plates)** under every outrigger float—even on dry concrete or asphalt—to **multiply contact area and drastically reduce ground bearing pressure (psi)**! Verify **slope limits** (`≤ 5°` lateral grade typical per manufacturer—never exceed!), **full horizontal outrigger extension** (short-jacking severely restricts/locks envelope!), and **zero tire lift-off excessive distortion** while maintaining firm even bearing.

## 2. Equipment Identification & Functionality
- **Supplemental Stabilizer Pads (Composite/Steel/Hardwood):** Spreads concentrated outrigger load (`20–50+ tons`) across a wider surface area, dropping psi exerted on asphalt/soil.
- **Inclinometer / Level Bubble Indicators:** Monitors truck cab/chassis side-to-side and fore-aft slope against manufacturer safe operating limits.
- **Hydraulic Interlock & Short-Jacking Indicators:** Restricts aerial rotation on the short-jacked side; **never bypass safety interlocks!**
- **Wheel Chocks:** Always placed cleanly on rear axles before engaging PTO/aerial hydraulics.

## 3. Worked Calculations & Practical Examples
**Worked Ground-Bearing Pressure Calculation:**
$\text{Ground Pressure (psi)} = \frac{\text{Outrigger Load (lb)}}{\text{Pad Contact Area (in}^2\text{)}}$
- **Example:** Outrigger load = **`40,000 lb`**.
  - Bare float (`12 × 12 in = 144 in²`): $\frac{40,000}{144} \approx \mathbf{278\text{ psi}}$ → **crushes asphalt!**
  - With supplemental pad (`30 × 30 in = 900 in²`): $\frac{40,000}{900} \approx \mathbf{44.4\text{ psi}}$ → **over 6× pressure reduction!**
- **Takeaway:** Always deploy supplemental pads under **ALL** outriggers.

## 4. Realistic Decision-Making Exercise
Spotting a ladder truck on **Side A** of an older downtown building, you notice a **cast-iron coal-chute/utility vault cover** directly under your planned **right-side outrigger pad**, while soft grass sits behind the curb. **Decision Point:** **REPOSITION 6 feet forward/back** onto verified solid roadway base away from the vault cover—**never bridge a hollow vault with a pad alone**! Confirm level slope, deploy supplemental pads, and verify full lock indicators.

## 5. Interactive Inspection & Emergency Response Scenario
**Aerial Bearing Calculator & Pad-Placement Map:** Slide outrigger load (`20k–60k lb`) and pad size (`12×12` vs `24×24` vs `36×36 in`) to watch ground psi drop; drag an aerial footprint onto a downtown street avoiding **marked sewer grates, vaults, and freshly paved trenches**.

## 6. Substantive Practice Questions & Individual Option Rationales (A–D)
**Q1 (`DO-M4-L01-Q01`):** An outrigger carries 36,000 lb onto a 30×30-inch supplemental pad (900 in²). What approximate ground bearing pressure does the pad exert?
- A. 40 psi **(Correct)** — *Correct. 36,000 lb ÷ 900 in² = 40 psi.*
- B. 360 psi — *Off by a factor of 9 (forgets full 900 in² area).*
- C. 4 psi — *Off by a factor of 10.*
- D. 1,200 psi — *Incorrect calculation.*
**Q2 (`DO-M4-L01-Q02`):** Why must supplemental stabilizer pads be used under outriggers even when parked on seemingly solid asphalt?
- A. They spread the concentrated load over a larger area, dramatically lowering psi to prevent pavement punching or sinkage **(Correct)** — *Correct. Asphalt softens under heat and weight; supplemental pads cut psi 4×–6×.*
- B. They insulate the truck from radio interference — *Unrelated.*
- C. They allow safely parking over open manhole shafts — *Never place outriggers over hollow vaults or manholes.*
- D. They eliminate the need for wheel chocks — *Wheel chocks remain mandatory.*
**Q3 (`DO-M4-L01-Q03`):** What is the safest response if an outrigger lands directly above an underground utility vault cover?
- A. Reposition the apparatus onto verified solid structural ground before extending the aerial **(Correct)** — *Correct. Subsurface vaults can collapse unexpectedly under aerial loads.*
- B. Extend the aerial at double speed — *Dynamic loads increase collapse risk.*
- C. Bypass the hydraulic interlock sensor — *Never bypass safety interlocks.*
- D. Place traffic cones on the vault cover and raise anyway — *Cones add zero load support.*

## 7. Active-Recall Flashcards
- **Card 1:** **Q:** Ground bearing pressure formula? | **A:** Pressure (psi) = Load (lb) ÷ Pad Area (in²).
- **Card 2:** **Q:** Name 4 hazards to avoid under outriggers? | **A:** Manholes/vaults, storm grates, soft mud/fresh trenches, hollow sidewalks.
- **Card 3:** **Q:** Supplemental pad rule? | **A:** Always deploy under ALL outriggers—even on asphalt/concrete.
- **Card 4:** **Q:** Short-jacking rule? | **A:** Never bypass hydraulic interlocks; follow manufacturer envelope restrictions.

## 8. Detailed Visual & Graphic Specification (SVG/Vector)
Cross-section SVG contrasting bare float (`278 psi` punching into asphalt) vs. `30×30` supplemental pad (`44 psi` distributing wide load) alongside a red-flagged hollow subsurface utility vault.

## 9. Narration-Ready Script & Captions Spec
- **Target Duration:** 2:30–3:30 | **Format:** WebVTT captions + clean transcript (no synthetic voice claiming SME certification).
- **Script Hook & Core Beats:** Show the math that turns a `278 psi` pavement-crushing spike into a safe `44 psi` footprint, and make scanning for manholes, vaults, and fresh trenches a reflex before a single outrigger touches down.

## 10. Native Mobile Learning & Offline Activity Spec
- **Offline Package:** Cached Markdown body, SVG diagram bundle, flashcards, and 3-question quiz synced to local SQLite/Career Passport queue.
- **Mobile Micro-Drill:** Quick `Load ÷ Area` psi checker + spot-the-vault street photo quiz.

## 11. Playable LIMITLESS UE 5.8 Scenario & Career Passport Spec
- **Scenario Hook:** Downtown Side A aerial setup in LIMITLESS: learner spots a sidewalk vault cover, repositions 8 ft clear, drops supplemental pads on all four corners, and checks level indicators green.
- **Career Passport Binding:** Awards `25 XP` practice credit on completion (`scoredSimulationEligible: false`, local isolated branch only; no live dispatch or scoring certification).
