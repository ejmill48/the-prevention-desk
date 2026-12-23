# DO-M3-L01 — Tank-to-Hydrant Smooth Transition Without Water Hammer

**Status:** Curriculum development: COMPLETE DRAFT | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** Driver/Operator | **Authority Pin:** `IFSTA Pumping & Aerial Apparatus Driver/Operator 4th Ed. (2021)`
**Track / Hold Flag:** Standard SME Hold — PENDING SME — NOT GRANTED
**Building Orientation Standard:** Side A = Front / Address, Side B = Left, Side C = Back, Side D = Right.

## 1. Advanced Operational Principles
Switching from the **onboard booster tank** to a **pressurized fire hydrant** without losing nozzle pressure or creating a **water-hammer pressure surge** requires strict valve sequencing and intake-pressure monitoring. **Golden Sequence:** (1) Connect supply line (`LDH` or `2½-in–3-in`) and bleed trapped air **before** opening intake gate fully; (2) Crack/open hydrant **slowly** to fill supply line; (3) Open pump intake valve **slowly** while watching master intake gauge rise and drop RPM slightly as pressurized water arrives; (4) **Close Tank-to-Pump valve** ONLY **after** positive hydrant intake pressure stabilizes (`≥20 psi` residual rule!) so you never cavitate the pump or pressurize/overflow the booster tank.

## 2. Equipment Identification & Functionality
- **Tank-to-Pump Valve:** Connects onboard booster tank to pump suction eye; must close cleanly once hydrant pressure takes over (leave closed unless tank-refill valve is carefully managed).
- **LDH / Intake Gate Valve with Air Bleeder:** Bleeds trapped air pockets out of the supply line before hitting the spinning impeller—preventing cavitation and sudden surge.
- **Master Intake Compound Gauge:** Reads both vacuum (`inHg`) and positive pressure (`psi`); keep **≥20 psi residual** during hydrant supply.
- **Hydrant Wrench & Gate Valve:** Opens hydrant stem slowly counterclockwise to full open (avoids partially open weeping through drain valve).

## 3. Worked Calculations & Practical Examples
**Residual Intake Pressure Check (Rule of Thumb):**
- **Static Hydrant Pressure:** `75 psi` (before flowing lines).
- **Flowing 1st Attack Line (`180 gpm`):** Intake gauge settles at `62 psi` residual (**17% drop** → plenty of extra supply capacity!).
- **Flowing 3 Lines (`750 gpm`):** Intake drops to `18 psi` (**<20 psi threshold!**) → **DO NOT** pull extra attack lines off this hydrant; establish secondary water supply / relay!

## 4. Realistic Decision-Making Exercise
While transitioning from tank to hydrant with two active interior crews, you notice the master intake gauge suddenly **bouncing toward `0 psi`** and hear gravel-like popping inside the pump housing (**cavitation**). **Decision Point:** Check immediately for **air pocket / kinked LDH / hydrant not fully open**, throttle **down** smoothly to stop cavitation damage, re-open bleeder briefly, and re-open **Tank-to-Pump** as emergency backup supply until hydrant pressure recovers ≥20 psi.

## 5. Interactive Inspection & Emergency Response Scenario
**6-Step Tank-to-Hydrant Valve Trainer:**
- Interactive pump panel with audio diesel engine pitch, intake bleeder hiss, compound gauge needle, and animated warning for `Closed Tank-to-Pump Too Early` (starves interior crew!) or `Opened Hydrant Too Fast` (water hammer spike!).

## 6. Substantive Practice Questions & Individual Option Rationales (A–D)
**Q1 (`DO-M3-L01-Q01`):** When transitioning from the onboard booster tank to a hydrant, when should you close the Tank-to-Pump valve?
- A. Immediately upon arriving on scene before attaching the hose — *Interrupts water to active interior attack crews.*
- B. Only AFTER the supply line is bled and positive hydrant intake pressure has stabilized **(Correct)** — *Correct. Maintains uninterrupted flow and prevents pump cavitation/air lock.*
- C. Never—leave it open permanently — *Pressurized hydrant flow can overfill/rupture the booster tank or recirculate poorly.*
- D. Before opening the hydrant — *Leaves the pump completely dry.*
**Q2 (`DO-M3-L01-Q02`):** What minimum residual intake pressure is the standard guideline to protect municipal mains and prevent apparatus pump cavitation?
- A. 0 psi — *Risk of negative pressure, main collapse, and cavitation.*
- B. 5 psi — *Below safe margin for backflow prevention and suction stability.*
- C. 20 psi **(Correct)** — *Correct. Maintain ≥20 psi residual intake pressure on municipal hydrants.*
- D. 100 psi — *Exceeds many typical residual hydrant pressures.*
**Q3 (`DO-M3-L01-Q03`):** What is the primary purpose of bleeding air from an LDH supply hose before opening the pump intake gate fully?
- A. To keep the hoses lighter to pick up — *Air bleeding is about pump physics, not hose weight.*
- B. To prevent a compressed air slug from causing cavitation, gauge bounce, and pressure surge inside the pump **(Correct)** — *Correct. Compressed air slams impellers and interrupts interior nozzle pressure.*
- C. To cool the engine radiator — *Unrelated to cooling.*
- D. To flush rust into the attack lines — *Should be avoided.*

## 7. Meaningful Flashcards (Spaced-Repetition Ready)
1. **Front:** Valve sequence for tank-to-hydrant? | **Back:** Open hydrant slowly → bleed air → open intake slowly → close Tank-to-Pump once stable.
2. **Front:** Minimum hydrant residual pressure? | **Back:** 20 psi (protects mains & prevents cavitation).
3. **Front:** Sound of pump cavitation? | **Back:** Gravel/marbles rattling inside the pump housing.
4. **Front:** Why open hydrant ALL the way? | **Back:** Closes the underground drain valve so soil isn't undermined.
5. **Front:** What causes water hammer? | **Back:** Slamming hydrants/valves/nozzles open or shut instantaneously.

## 8. Detailed Visual Instruction & Graphic Specifications
**Graphic ID:** `SVG-DO-M3-L01-TRANS`
- Sequential 4-panel pump-flow schematic showing `Tank Supply` → `Air Bleed` → `Stable Hydrant ≥20 psi` → `Tank-to-Pump Closed` with pressure-gauge icon and yellow water-hammer alert arrow.

## 9. Narration-Ready Script & Captions Cues
`[00:00–00:18]` *Visual: Hydrant spinning open.* "Slam a hydrant or close the tank too early and you either hammer the main or drop water right on your interior crew."
`[00:18–00:42]` *Visual: Bleeder stream & compound gauge.* "Open slow, bleed every bit of air, crack the intake gate, and watch that compound gauge settle above 20 psi residual. Only then close Tank-to-Pump—smooth hands keep your nozzle steady."
`[00:42–00:52]` *Visual: Cavitation warning icon.* "Hear marbles inside the pump? Throttle back and chase your air leak or supply drop."

## 10. Native Mobile Learning Activities (Offline Android Pack)
**Valve-Order Tap Drill (Offline):** Execute 6 tank-to-hydrant controls in exact order while keeping interior discharge needle inside green `130–140 psi` band.

## 11. Playable LIMITLESS Scenario Requirements (Unreal Engine 5.8) & Nine-Lane Mapping
**UE 5.8 Scenario (`VFS-01/do-tank-to-hydrant`):**
- **Environment:** Residential street pump panel with audio diesel governor and connected LDH hydrant line.
- **Player Objective:** Transition seamlessly from `500-gal` tank to `65 psi` hydrant without cavitation or >15 psi interior fluctuation.

### Nine-Lane Production Mapping
- **Website lesson integration:** Canonical route `/academies/do/m3-l01`; render all 11 sections, collapsible A–D rationales, formula callout, and persistent `scoredSimulationEligible: false` badge.
- **Native Android learning:** Offline bundle `offline-packs/do/do-m3-l01` with font scaling, dark/night shift theme, bookmarking, and local practice log.
- **Offline study:** Downloadable Markdown + JSON quiz payload with SHA-256 integrity manifest; zero network dependency for reading or flashcards.
- **Equipment graphics:** Dedicated vector/SVG diagram per Section 8 with Side A–D markers and alt-text transcripts.
- **Narration & captions:** Word-for-word WebVTT caption track synchronized to Section 9 script timestamps (max 42 chars/line, 2 lines).
- **Interactive video:** Branching pause checkpoints tied to Sections 4 and 5 decision gates.
- **Practical simulations:** Unscored formative lab aligned to `scoredSimulationEligible: false`.
- **LIMITLESS gameplay:** Unreal Engine 5.8 scenario blueprint parameters defined above (no automatic production merge; Miller C: disk alert honored).
- **Career Passport practice records:** Log completion timestamp, quiz accuracy, and replay-guard idempotency key (`session28b` reconciled contract — never overwrite hardened Increment 04 store).
