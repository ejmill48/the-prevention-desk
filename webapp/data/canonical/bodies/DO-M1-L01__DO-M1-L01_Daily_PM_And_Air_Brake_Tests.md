# DO-M1-L01 — Daily Preventive Maintenance & Air-Brake Pop-Out Tests

**Status:** Curriculum Development: ACTIVE | Instructional Approval: PENDING SME — NOT GRANTED | Technical Integration: NOT INTEGRATED | Public Launch: NOT AUTHORIZED (`scoredSimulationEligible: false`)

## 1. Learning Objectives
1. Perform a systematic walk-around daily preventive maintenance (PM) inspection on fire apparatus.
2. Execute the complete three-part air-brake inspection: low-air warning, spring-brake pop-out, and leak-down rate.
3. Determine immediate out-of-service thresholds vs. minor non-critical maintenance notes.

## 2. Comprehensive Instructional Explanations
Reliable apparatus starts before the tones drop. A structured **circle-check** moves continuously around the apparatus (typically Side A cab → Side B pump panel/compartments → Side C rear/hose bed → Side D compartments/ladders) checking fluid levels, belts/hoses, tires/wheels (lug nuts, inflation, tread), lights/sirens, SCBA mounts, and pump drain/valve seals.

The **Air-Brake System Test** verifies three distinct fail-safe thresholds (verify exact manufacturer/local DOT thresholds for specific chassis):
1. **Static / Applied Air-Leak Rate:** With air built to governor cut-out (approx. 120–130 psi), chock wheels, release parking brake, shut off engine, and turn ignition ON. After initial drop stabilizes, pressure loss over 1 minute should **not exceed ~2 psi (single vehicle)** unapplied or **~3 psi** with service brake held firmly.
2. **Low-Air Warning Signal:** Fan down the brake pedal repeatedly. The **audible/visual low-air warning** must activate **before pressure drops below ~55–60 psi** (verify chassis spec).
3. **Emergency / Spring-Brake Pop-Out:** Continue fanning brake pedal. The **parking/spring-brake control valve must pop out automatically**, typically between **20 and 45 psi**, mechanically applying spring brakes.

## 3. Equipment & Operational Principles
- **Wheel Chocks:** Mandatory before releasing parking brakes during static/leak-down air tests.
- **Air-Tank Drains:** Bleed moisture daily to prevent valve icing or corrosion in air lines.
- **Out-of-Service (OOS) Rule:** Any failed air-brake warning, failed pop-out, excessive leak rate, steering defect, or cracked brake chamber places the apparatus **Out of Service** immediately until repaired and signed off by fleet maintenance.

## 4. Worked Example
During morning truck check on Engine 4, air builds to 125 psi. With wheels chocked and engine off, you release the parking brake and apply firm pressure to the service pedal for 60 seconds: pressure drops from 118 psi to 112 psi (**6 psi loss in 1 minute**).
- **Assessment:** **FAIL** (exceeds ~3 psi/min single-vehicle applied limit).
- **Action:** Tag Engine 4 **OUT OF SERVICE**, notify Company Officer/Fleet Maintenance immediately, log exact gauge readings, and switch readiness to reserve apparatus.

## 5. Practical Decision Scenario
The low-air buzzer activates at 60 psi and the yellow parking brake knob pops out cleanly at 35 psi, **but** you observe a visible puddle of red transmission fluid underneath Side A after pulling slightly forward.
- **Correct Decision:** Do **not** assume it is harmless condensation; inspect transmission dipstick and underside lines, document the leak immediately, and notify the officer/mechanic to determine whether the unit remains in service or must be swapped to reserve.

## 6. Original Practice Questions with Individual Option Rationales
**Q1 (DO-M1-Q01):** Before releasing the parking brake inside the apparatus bay to run an applied air-leak test, what is the **mandatory first safety step**?
- A. Raise the aerial/ladder slightly — *Incorrect: Unrelated to air-brake testing and unsafe inside a bay.*
- B. Place wheel chocks securely around the tires — *Correct: Wheel chocks prevent unintended apparatus movement once parking brakes are released.*
- C. Open the pump tank-to-pump valve — *Incorrect: Pump priming valves are unrelated to chassis air-brake testing.*
- D. Disconnect the battery master switch — *Incorrect: Ignition must remain ON to read gauges and verify warning signals.*

**Q2 (DO-M1-Q02):** During a spring-brake pop-out check, at what approximate pressure range should the parking brake button automatically pop out on standard fire apparatus air systems?
- A. 95–110 psi — *Incorrect: Normal operating range; brakes must not pop out during normal driving.*
- B. 65–80 psi — *Incorrect: Above the low-air warning threshold.*
- C. 20–45 psi — *Correct: Standard spring-brake pop-out occurs between approximately 20 and 45 psi (confirm exact chassis manual).*
- D. 0–5 psi — *Incorrect: Too low; spring brakes must engage well before total air depletion.*

## 7. Meaningful Flashcards
- **Front:** Typical applied air-leak max (single vehicle)? | **Back:** ~3 psi per minute after stabilization (verify chassis spec).
- **Front:** When must the low-air warning trigger? | **Back:** Before pressure drops below ~55–60 psi.
- **Front:** Three-part air-brake test sequence? | **Back:** Leak-down rate → Low-air warning → Spring-brake pop-out.

## 8. Graphic & Media Requirements
- **SVG-DO-M1-01:** Interactive air-pressure gauge dial marking green operating zone (100–130 psi), amber low-air warning (~55–60 psi), and red spring-brake pop-out band (20–45 psi).

## 9. Interactive Training Specifications
- **Exercise:** Simulated brake-pedal fan-down gauge where learner clicks "Warning Triggered" and "Pop-Out Expected" at correct psi zones.
- **Mode:** Practice-only (`scoredSimulationEligible: false`).

## 10. Reference & Edition Metadata
- Primary Reference: **IFSTA Pumping Apparatus Driver/Operator Handbook** alignment; exact chassis OEM manual and WA/local fleet SOPs govern service thresholds.

## 11. Website / Android / LIMITLESS Integration Mappings
- **Web Route:** `/academies/driver-operator/m1-l01`
- **Android Offline Bundle:** `do_m1_l01.md`
- **LIMITLESS Cue:** Pre-trip apparatus bay walk-around + animated cab air-gauge pop-out check.
- **Flags:** `smeStatus: PENDING SME — NOT GRANTED`, `integrationStatus: NOT INTEGRATED`, `scoredSimulationEligible: false`.
