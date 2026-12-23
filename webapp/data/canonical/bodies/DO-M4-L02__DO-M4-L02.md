# DO-M4-L02 — Overhead Power-Line Standoff (10 ft+ Minimum) & Scrub Area

**Status:** Curriculum development: COMPLETE DRAFT | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** Driver/Operator | **Authority Pin:** `IFSTA Pumping & Aerial Apparatus Driver/Operator 4th Ed. (2024, 21 ch.) [DEV ONLY / LAUNCH HOLD]`
**Track / Hold Flag:** Standard SME Hold — PENDING SME — NOT GRANTED
**Building Orientation Standard:** Side A = Front / Address, Side B = Left, Side C = Back, Side D = Right.

## 1. Advanced Operational Principles
Overhead electrical contact is the single deadliest acute hazard for aerial apparatus operators. Under **OSHA 29 CFR 1910.333** and **NFPA 1002 / IFSTA Aerial**, maintain a **minimum `10 ft` standoff from energized lines up to `50 kV`** — adding **`4 inches` for every additional `10 kV` above `50 kV`** (many fire departments enforce **`20 ft` or greater** SOPs in smoke/wind!). The **scrub area** is the horizontal reach zone covered by the aerial ladder/platform **from its spotted turntable location** — spotting closer to Side A widens usable horizontal sweep across windows and roof edges without forcing dangerous low-angle over-extension or wire encroachment.

## 2. Equipment Identification & Functionality
- **Dedicated Overhead Spotter (Safety Firefighter):** Watches vertical/lateral clearance continuously while operator raises/rotates — operator NEVER watches tip and turntable controls alone in wires.
- **High-Intensity Scene/Spotlight:** Illuminates sagging night power lines, phone drops, and guy wires invisible against dark smoke.
- **Turntable Extension / Rotation Interlocks & Load Chart:** Shows rated tip load at current elevation angle and extension length.

## 3. Worked Calculations & Practical Examples
**Worked High-Voltage Standoff Calculation (`OSHA 1910.333`):**
- **Standard Distribution (`≤ 50 kV`):** **`10 ft`** absolute minimum.
- **Transmission Line (`115 kV`):** Excess over `50 kV` = `65 kV` → round up ≈ `7 × 10 kV` → `7 × 4 in = 28 in` (`2.3 ft`) → **`12 ft 4 in` minimum** (apply stricter local `20 ft+` buffer!).
- **Scrub Check:** Spotting `12 ft` inside a `100-ft` stick's effective zone recovers far more Side A window coverage than parking at maximum horizontal reach.

## 4. Realistic Decision-Making Exercise
During a night apartment fire, heavy black smoke drifts across **Side A overhead distribution lines**. Your officer calls for roof ventilation access. **Decision Point:** **STOP rotation immediately** if the spotter loses clear visual sightline of energized wires! Reposition to **clear Side B/D scrub zone**, confirm **`≥ 10 ft` wire clearance** with a dedicated spotter using a spotlight, and never swing through smoke-obscured wires.

## 5. Interactive Inspection & Emergency Response Scenario
**Wire Standoff & Scrub-Area Map:** Drag turntable footprint on Side A/B, verify `10 ft` (`≤50 kV`) vs `115 kV` standoff arcs, and maximize reachable window icons inside the green scrub envelope.

## 6. Substantive Practice Questions & Individual Option Rationales (A–D)
**Q1 (`DO-M4-L02-Q01`):** What is the OSHA minimum standoff distance between an aerial device and energized power lines rated up to 50 kV?
- A. 10 feet minimum **(Correct)** — *Correct. 10 ft is the mandatory floor up to 50 kV (plus 4 in per additional 10 kV above 50 kV).*
- B. 2 feet — *Lethal arc-flash and swing hazard.*
- C. 1 foot if dry weather — *High voltage arcs across small air gaps.*
- D. Contact allowed if tires are rubber — *Tires do not reliably insulate energized high-voltage apparatus.*
**Q2 (`DO-M4-L02-Q02`):** For energized lines ABOVE 50 kV, how much extra clearance is added per additional 10 kV?
- A. 4 inches per 10 kV **(Correct)** — *Correct. Standard OSHA clearance increment above 50 kV.*
- B. 1/4 inch per 10 kV — *Far too small.*
- C. No extra clearance required — *Higher voltage requires larger air-gap standoff.*
- D. 100 feet per 1 kV — *Unrealistic overstatement.*
**Q3 (`DO-M4-L02-Q03`):** If an energized aerial contacts a downed power line, what must personnel on the ground do?
- A. Stay clear of the apparatus, warn others back, notify utility immediately, and avoid touching ground and truck simultaneously **(Correct)** — *Correct. Prevents deadly step-potential and touch-potential electrocution.*
- B. Grab the aluminum cab door handle to jump in — *Creates direct electrocution path to ground.*
- C. Spray a solid straight stream directly onto the wire — *Solid streams can conduct current back toward the nozzle.*
- D. Pull the line off with a wooden pike pole — *Unsafe improvised contact.*

## 7. Active-Recall Flashcards
- **Card 1:** **Q:** Minimum aerial standoff ≤ 50 kV? | **A:** 10 ft minimum (add 4 in per extra 10 kV above 50 kV).
- **Card 2:** **Q:** What is the 'scrub area'? | **A:** Total horizontal reach/coverage area of an aerial from its spotted turntable.
- **Card 3:** **Q:** Must-have crew role near overhead lines? | **A:** Dedicated visual spotter with spotlight at night.
- **Card 4:** **Q:** Rule if aerial touches live wire? | **A:** Warn everyone away; don't touch ground + apparatus together; call utility.

## 8. Detailed Visual & Graphic Specification (SVG/Vector)
Top-down SVG building elevation overlaying an aerial turntable green scrub fan, red `10 ft+` power-line exclusion buffer, and spotlight sightline cone.

## 9. Narration-Ready Script & Captions Spec
- **Target Duration:** 2:30–3:30 | **Format:** WebVTT captions + clean transcript (no synthetic voice claiming SME certification).
- **Script Hook & Core Beats:** Keep eyes upward before a single hydraulic lever moves: know the 10-foot floor, add 4 inches per extra 10 kV, light up wires at night, and maximize scrub area safely.

## 10. Native Mobile Learning & Offline Activity Spec
- **Offline Package:** Cached Markdown body, SVG diagram bundle, flashcards, and 3-question quiz synced to local SQLite/Career Passport queue.
- **Mobile Micro-Drill:** Quick `kV → minimum clearance` flash calculator + spotter communication drill.

## 11. Playable LIMITLESS UE 5.8 Scenario & Career Passport Spec
- **Scenario Hook:** Night Side A apartment spotting drill in LIMITLESS with smoke-obscured power lines requiring Side D reposition.
- **Career Passport Binding:** Awards `25 XP` practice credit on completion (`scoredSimulationEligible: false`, local isolated branch only; no live dispatch or scoring certification).
