# DO-M2-L02 — Friction Loss Coefficients, Appliances & Elevation (+/- 0.5 psi/ft)

**Status:** Curriculum development: ACTIVE | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** Driver / Operator | **Authority Pin:** `IFSTA Pumping Apparatus Driver/Operator Handbook (Baseline Alignment)`

## 1. Learning Objectives
1. Calculate Pump Discharge Pressure (`PDP = NP + FL + APP + ELEV`).
2. Apply standard friction-loss coefficients (`FL = C × (Q/100)^2 × (L/100)`).
3. Adjust elevation loss/gain accurately (`0.5 psi per foot` or `5 psi per story` above/below pump).

## 2. Comprehensive Instructional Explanations
Accurate hydraulics protects nozzle crews from whipping lines or limp streams. Master the core **PDP formula**:
- **`PDP = NP + FL + APP + ELEV`**
- **`FL = C × (Q/100)² × (L/100)`**, where `C` = hose coefficient (commonly `15.5` for 1.75" DJ, `2` for 2.5" DJ, `0.08` for 5" LDH — verify local department hose test charts!), `Q` = GPM, `L` = hose length in feet.
- **Appliances (`APP`):** Typically **25 psi** for gated wyes/monitors/standpipes when flowing `>= 350 GPM` (check department chart).
- **Elevation (`ELEV`):** **`+0.5 psi per foot`** uphill/above pump (or **`+5 psi` per floor above ground**); **`-0.5 psi per foot`** downhill below pump.

## 3. Equipment & Operational Principles
- Pump Panel Compound & Discharge Gauges — Verify intake residual never crashes toward cavitation.
- Laminated Department Hydraulics Chart — Always prioritize tested hose coefficients over generic textbook estimates.

## 4. Worked Example
Flow **200 GPM** through **200 ft of 1.75" hose** (`C = 15.5`) with a **100 psi fog nozzle** up to the **3rd floor** (`+20 ft` above ground; `0 psi` appliance):
- `FL = 15.5 × (200/100)² × (200/100) = 15.5 × 4 × 2 =` **124 psi**
- `ELEV = 20 ft × 0.5 =` **+10 psi**
- **`PDP = 100 + 124 + 0 + 10 = 234 psi`**.

## 5. Practical Decision Scenario
A nozzleman operating on a steep **downhill slope 40 ft below** the engine requests more pressure because you forgot to subtract elevation. **Decision:** Subtract `40 × 0.5 = 20 psi` from PDP and confirm comfortable reaction force with the crew.

## 6. Original Practice Questions with Individual Option Rationales
**Q1 (DO-M2-L02-Q01):** Calculate the **elevation pressure adjustment** for a nozzle operating **40 feet above** the fire pump.
- A. -20 psi — *Incorrect: Subtract only when below the pump.*
- B. +20 psi — *Correct: `40 ft × 0.5 psi/ft = +20 psi` added to overcome gravity.*
- C. +40 psi — *Incorrect: Uses 1.0 psi/ft instead of 0.5 psi/ft (0.434 exact).*
- D. +5 psi — *Incorrect: That represents only ~10 ft / 1 story.*

**Q2 (DO-M2-L02-Q02):** Using `FL = C × (Q/100)² × (L/100)`, what happens to **friction loss** if flow rate (`Q`) **doubles** in the same hoseline?
- A. It stays the same — *Incorrect.*
- B. It doubles (2×) — *Incorrect: Friction loss scales with the square of flow.*
- C. It quadruples (4×) — *Correct: `(2Q)² = 4Q²`.*
- D. It drops by half — *Incorrect.*

## 7. Meaningful Flashcards
- **Front:** Standard PDP formula? | **Back:** PDP = NP + FL + APP + ELEV.
- **Front:** Elevation rule of thumb? | **Back:** ±0.5 psi/ft (≈ ±5 psi per floor above/below pump).

## 8. Nine-Lane Production Requirements Mapping
- **Website lesson integration:** Canonical route `/academies/driver-operator/m2-l02`; render Markdown sections, collapsible A–D rationales, and persistent `scoredSimulationEligible: false` badge.
- **Native Android learning:** Bundle inside track offline content pack with scrollable sections, font scaling, and bookmark support.
- **Offline study:** Package plain-text lesson `.md`, flashcard JSON pairs, and practice quiz state into local SQLite/AsyncStorage cache (reconcile safely against Increment 04 hardened practice store).
- **Equipment graphics:** `SVG-DO-M2-02: Elevation pump-to-nozzle schematic showing +0.5 psi/ft uphill vs -0.5 psi/ft downhill` (high-contrast SVG, accessible `<title>`/`<desc>`, color-independent labels).
- **Narration and captions:** 2–4 min narrator script (140–150 WPM, neutral calm tone, check existing credits only — `$0` spend) + synchronized WebVTT captions.
- **Interactive video:** `3-min whiteboard video: Step-by-step 200 GPM PDP calculation`
- **Practical simulations:** `Interactive pump-panel hydraulics slider & cavitation alert lab` (`scoredSimulationEligible: false`, practice-only).
- **LIMITLESS gameplay:** `Live engine pump-panel throttle & discharge valve balancing task`
- **Career Passport practice records:** Log non-scored practice completion events (`mode: "practice"`, `scoredSimulationEligible: false`, `smeStatus: "PENDING SME — NOT GRANTED"`); never mint scored credentials.

## 9. Reference & Edition Metadata
- Primary Reference / Edition Pin: `IFSTA Pumping Apparatus Driver/Operator Handbook (Baseline Alignment)`
- Separation Rules: `ICC != NFPA != NREMT` | `Side A=Front / B=Left / C=Back / D=Right` | `EMT-M2-L01` remains owned by `SAMPLE & OPQRST`.
