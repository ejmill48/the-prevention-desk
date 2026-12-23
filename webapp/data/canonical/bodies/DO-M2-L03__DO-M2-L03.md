# DO-M2-L03 — Two-Stage Transfer Valve (Parallel Volume vs. Series Pressure)

**Status:** Curriculum development: COMPLETE DRAFT | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** Driver/Operator | **Authority Pin:** `IFSTA Pumping & Aerial Apparatus Driver/Operator 4th Ed. (2021)`
**Track / Hold Flag:** Standard SME Hold — PENDING SME — NOT GRANTED
**Building Orientation Standard:** Side A = Front / Address, Side B = Left, Side C = Back, Side D = Right.

## 1. Advanced Operational Principles
Two-stage centrifugal fire pumps contain two impellers connected by a **transfer valve** that shifts flow routing between two modes: **Parallel (Volume) Mode** splits incoming water evenly so both impellers discharge simultaneously into the manifold—delivering **100% rated capacity at lower pressure (up to ~150–200 psi)**. **Series (Pressure) Mode** routes discharge from the first impeller straight into the eye of the second impeller—cutting flow capacity roughly in **half (50% rated capacity)** while **multiplying pressure** for high-rise standpipes, long relay lays, or wildland hose packs. **Critical Safety Rule:** Never flip the transfer valve while pump discharge pressure exceeds **50 psi** (risks severe clapper-valve slam, water hammer, and impeller damage)—idle down to ≤50 psi first.

## 2. Equipment Identification & Functionality
- **Transfer Valve Control (Manual Lever / Power Toggle):** Redirects flow between parallel (VOLUME) and series (PRESSURE) paths; placarded directly on pump panel.
- **Clapper Valve (Check Valve Inside Housing):** Automatically seals off the unused bypass path when shifting into series mode; vulnerable to hammer damage during high-pressure shifts.
- **Master Intake & Master Discharge Gauges:** Confirm pressure drop before shifting and verify doubled head pressure once switched into series.
- **Pressure Governor / Relief Valve:** Limits pressure spikes during mode transitions and hose shutoffs.

## 3. Worked Calculations & Practical Examples
**Pump Capacity & Pressure Shift Calculation (1,500 gpm Two-Stage Pump):**
- **Parallel (Volume) Mode Rating:** `1,500 gpm @ 150 psi` (or `1,050 gpm @ 200 psi`).
- **Series (Pressure) Mode Rating:** `750 gpm @ 250 psi` (or `500 gpm @ 300+ psi`).
- **High-Rise Example:** Floor 12 standpipe needs `250 gpm` at `235 psi` PDP (`150 psi` nozzle/PRV + `55 psi` elevation + `30 psi` FL).
  - **Mode Choice:** Shift to **Series (Pressure)** after idling down to ≤50 psi because `250 gpm` is well under `750 gpm` and high discharge pressure (`235 psi`) is much easier on engine RPM in Series mode!

## 4. Realistic Decision-Making Exercise
You are pumping two 1¾-in attack lines (`300 gpm` total) at `135 psi` in Parallel mode when Command orders a second crew onto the **10th-floor standpipe** requiring `240 psi` PDP. **Decision Point:** Warn interior crews via radio (`Brief pressure dip for transfer valve shift`), throttle down until **discharge pressure ≤50 psi**, shift transfer valve cleanly to **Series (Pressure)**, then throttle back smoothly to target PDP while confirming steady intake pressure.

## 5. Interactive Inspection & Emergency Response Scenario
**Pump Panel Transfer Valve Lab:**
- Step 1: Diagnose scenario demand (`High GPM @ 120 psi` vs `Low GPM @ 260 psi`).
- Step 2: Check current discharge gauge (`140 psi` — shift button locked with warning buzzer until throttled down ≤50 psi).
- Step 3: Notify attack crew, shift to Series, ramp smoothly to `260 psi`.

## 6. Substantive Practice Questions & Individual Option Rationales (A–D)
**Q1 (`DO-M2-L03-Q01`):** Which transfer-valve setting provides 100% rated pump volume at lower discharge pressures?
- A. Series (Pressure) mode — *Series cuts maximum flow capacity in half to boost discharge pressure.*
- B. Parallel (Volume) mode **(Correct)** — *Correct. Parallel mode feeds both impellers simultaneously to deliver full rated gpm.*
- C. Tank-to-pump closed mode — *Tank-to-pump governs water source, not impeller staging.*
- D. Primer engage mode — *Priming removes air for drafting.*
**Q2 (`DO-M2-L03-Q02`):** Before shifting a two-stage pump transfer valve from Parallel to Series, what maximum pump pressure threshold must you drop to?
- A. ≤ 50 psi (per manufacturer/IFSTA safety practice) **(Correct)** — *Correct. Throttling down to ≤50 psi prevents severe clapper slam and water-hammer damage.*
- B. 150 psi — *Too high; risks mechanical shock and pressure spikes to nozzle operators.*
- C. 225 psi — *Causes dangerous hammer and possible pump/hose failure.*
- D. No pressure reduction is needed — *High-pressure shifts violate pump operation safety standards.*
**Q3 (`DO-M2-L03-Q03`):** A 1,500 gpm two-stage pump supplies a single 250 gpm standpipe line requiring 260 psi PDP. Which mode is most appropriate?
- A. Parallel (Volume) mode at high idle — *Requires excessive engine RPM to reach 260 psi in Parallel.*
- B. Series (Pressure) mode **(Correct)** — *Correct. Flow demand (250 gpm) is far below 50% capacity (750 gpm), and high pressure fits Series mode efficiently.*
- C. Bypass drafting mode — *Not a valid pump staging mode.*
- D. Foam eductor recirculation mode — *Unrelated to standpipe pressure staging.*

## 7. Meaningful Flashcards (Spaced-Repetition Ready)
1. **Front:** Parallel (Volume) routing? | **Back:** Water splits 50/50 to BOTH impellers simultaneously → max GPM.
2. **Front:** Series (Pressure) routing? | **Back:** Impeller 1 discharges into Impeller 2 → max PSI, ~50% GPM.
3. **Front:** Shift pressure ceiling? | **Back:** Idle down to ≤50 psi before toggling transfer valve.
4. **Front:** Mandatory radio step before shifting? | **Back:** Notify interior crews before momentary pressure drop.
5. **Front:** When to stay in Parallel? | **Back:** Any time demand exceeds 50% rated capacity or multiple high-flow lines need ≤150 psi.

## 8. Detailed Visual Instruction & Graphic Specifications
**Graphic ID:** `SVG-DO-M2-L03-XFER`
- Split cutaway diagram of two-stage impeller housing: **Left = Parallel (Volume)** showing dual blue input arrows summing to output; **Right = Series (Pressure)** showing Stage 1 → Clapper → Stage 2 high-pressure red output arrow.

## 9. Narration-Ready Script & Captions Cues
`[00:00–00:18]` *Visual: Cutaway of two impellers.* "Think of a two-stage pump like gears on a truck. In Parallel—Volume mode—both impellers pull together for maximum flow. In Series—Pressure mode—one feeds the other to double your push."
`[00:18–00:40]` *Visual: Pump panel gauge dropping to 45 psi.* "Never shift under load. Warn your nozzle crew, throttle down to 50 psi or less, flip the valve cleanly, then climb smoothly to target pressure."
`[00:40–00:52]` *Visual: High-rise standpipe chart.* "Low flow and high pressure? Shift to Series."

## 10. Native Mobile Learning Activities (Offline Android Pack)
**Interactive Shift-Gate Quiz (Offline):** Sliders set GPM and PSI demand; learner picks Parallel vs. Series and executes safe idle-down shift sequence.

## 11. Playable LIMITLESS Scenario Requirements (Unreal Engine 5.8) & Nine-Lane Mapping
**UE 5.8 Scenario (`VFS-01/do-transfer-valve`):**
- **Environment:** Nighttime high-rise lobby FDC supply panel with live tactile gauges, throttle knob, and audible diesel RPM curve.
- **Player Objective:** Supply 2nd-alarm standpipe demand at `245 psi` without triggering clapper-valve slam or interior pressure surge.

### Nine-Lane Production Mapping
- **Website lesson integration:** Canonical route `/academies/do/m2-l03`; render all 11 sections, collapsible A–D rationales, formula callout, and persistent `scoredSimulationEligible: false` badge.
- **Native Android learning:** Offline bundle `offline-packs/do/do-m2-l03` with font scaling, dark/night shift theme, bookmarking, and local practice log.
- **Offline study:** Downloadable Markdown + JSON quiz payload with SHA-256 integrity manifest; zero network dependency for reading or flashcards.
- **Equipment graphics:** Dedicated vector/SVG diagram per Section 8 with Side A–D markers and alt-text transcripts.
- **Narration & captions:** Word-for-word WebVTT caption track synchronized to Section 9 script timestamps (max 42 chars/line, 2 lines).
- **Interactive video:** Branching pause checkpoints tied to Sections 4 and 5 decision gates.
- **Practical simulations:** Unscored formative lab aligned to `scoredSimulationEligible: false`.
- **LIMITLESS gameplay:** Unreal Engine 5.8 scenario blueprint parameters defined above (no automatic production merge; Miller C: disk alert honored).
- **Career Passport practice records:** Log completion timestamp, quiz accuracy, and replay-guard idempotency key (`session28b` reconciled contract — never overwrite hardened Increment 04 store).
