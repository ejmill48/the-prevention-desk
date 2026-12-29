# CFI-M3-L04 — Fire Pump & Standpipe NFPA 25 Record Audits

**Status:** Curriculum development: COMPLETE DRAFT | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** NFPA Certified Fire Inspector | **Authority Pin:** `NFPA 1030 (2024) Ch. 7 / NFPA 1, 13, 25, 72, 101 (STRICTLY SEPARATE FROM ICC)`
**Track / Hold Flag:** NFPA 1030 (2024) Ch. 7 / NFPA 25 (STRICTLY SEPARATE FROM ICC!)
**Building Orientation Standard:** Side A = Front / Address, Side B = Left, Side C = Back, Side D = Right.

## 1. Advanced Operational Principles
**NFPA 25 Fire Pump & Standpipe Record Audits (`STRICTLY SEPARATE FROM ICC!`):** High-rise and large industrial buildings rely completely on **fire pumps and standpipes** when municipal mains alone can't push high pressure! **1. Fire Pump Churn Tests:** **Electric** fire pumps run **`10 min` weekly** (`monthly` allowed for certain modern listed pumps per NFPA 25!) | **Diesel** fire pumps run **`30 min` weekly** (verify battery charge, cooling water, **≥ 2/3 fuel tank!**). **Annual FULL-FLOW pump test** must verify **`100%` rated flow/pressure AND `150%` rated flow at `≥ 65%` rated pressure**, plus churn ≤ `140%`! **2. Standpipe Systems:** Verify **annual visual + 5-year hydrostatic (`200 psi` or `50 psi` above max) & full-flow test** at the **most hydraulically remote hose connection**!

## 2. Equipment Identification & Functionality
- **Annual Fire Pump Flow-Test Curve (Pitot Data):** Plots `0% Churn`, `100% Rated`, and `150% Overload` points against original manufacturer factory curve (`≤ 5%` degradation check!).
- **Standpipe 5-Year Hydro & Flow Certificate:** Confirms dry/wet standpipe piping integrity, PRV flow checks, and clean hose-valve caps.

## 3. Worked Calculations & Practical Examples
**Worked Fire Pump Annual Curve Check (`1,000 GPM @ 100 psi` Rated Pump):**
- **`0%` Churn:** Max allowed = `140%` × `100 psi` = **`≤ 140 psi`**.
- **`100%` Rated (`1,000 GPM`):** Must deliver **`≥ 100 psi`**.
- **`150%` Overload (`1,500 GPM`):** Must deliver **`≥ 65%` × `100 psi` = `≥ 65 psi`**! *(If pump drops to `52 psi` at `1,500 GPM` → **FAIL — investigate impeller/suction/driver!**)*

## 4. Realistic Decision-Making Exercise
Reviewing a **diesel fire pump room**, you find **fuel gauge at `35%`**, **weekly `30-min` run logs missing for 4 months**, and **starting batteries corroded**. **Decision Point:** Cite **`NFPA 25` deficiencies immediately**: fuel must stay **`≥ 2/3` (`66%`) full**, weekly `30-min` no-flow churn logs must resume immediately, and **battery/starter readiness** must be serviced by a qualified technician!

## 5. Interactive Inspection & Emergency Response Scenario
**Pump Curve & Log Verifier:** Plot `Churn / 100% / 150%` test readings onto a live curve envelope, flag `<65%` pressure failure, and catch `Diesel < 2/3 fuel` + missing `30-min` logs.

## 6. Substantive Practice Questions & Individual Option Rationales (A–D)
**Q1 (`CFI-M3-L04-Q01`):** Under NFPA 25, what is the standard weekly no-flow (churn) run duration for a DIESEL-driven fire pump versus a standard ELECTRIC fire pump?
- A. Diesel = 30 minutes weekly; Electric = 10 minutes weekly (where weekly applies) **(Correct)** — *Correct. Diesel drivers require longer run times to reach operating temperature and verify cooling/fuel/battery systems.*
- B. Diesel = 1 second; Electric = 24 hours — *Backwards and unrealistic.*
- C. Both run once every 10 years — *Severe NFPA 25 violation.*
- D. Fire pumps never need churn tests — *Regular exercising prevents seizing and detects faults.*
**Q2 (`CFI-M3-L04-Q02`):** During an annual fire pump flow test, what minimum pressure must the pump deliver at 150% of its rated flow capacity?
- A. At least 65% of rated pressure **(Correct)** — *Correct. Standard 3-point curve verification (0% churn ≤140%, 100% ≥100%, 150% ≥65%).*
- B. 0 psi — *Indicates total pump failure.*
- C. 250% of rated pressure — *Exceeds physical centrifugal pump capability.*
- D. 10% of rated pressure — *Far too low for firefighting streams.*
**Q3 (`CFI-M3-L04-Q03`):** How often are standpipe systems generally required to undergo hydrostatic/flow testing under NFPA 25?
- A. Every 5 years **(Correct)** — *Correct. Verifies high-pressure standpipe integrity and remote hose-outlet flow performance.*
- B. Every 50 years — *Far too infrequent.*
- C. Every morning — *Disruptive and unnecessary.*
- D. Never after construction — *Violates NFPA 25.*

## 7. Active-Recall Flashcards
- **Card 1:** **Q:** Weekly churn run times? | **A:** Diesel = 30 min | Electric = 10 min (check NFPA 25 monthly allowance).
- **Card 2:** **Q:** Pump 3-point curve targets? | **A:** 0% ≤ 140% | 100% ≥ 100% | 150% ≥ 65% rated pressure.
- **Card 3:** **Q:** Diesel fuel minimum tank level? | **A:** ≥ 2/3 full (check every inspection!).
- **Card 4:** **Q:** Standpipe flow/hydro interval? | **A:** Every 5 years.

## 8. Detailed Visual & Graphic Specification (SVG/Vector)
Clean SVG pump performance curve plotting `0% Churn (≤140%)`, `100% Rated (100%)`, and `150% Overload (≥65%)` with a `Diesel 30-min / 2/3 Fuel` badge.

## 9. Narration-Ready Script & Captions Spec
- **Target Duration:** 2:30–3:30 | **Format:** WebVTT captions + clean transcript (no synthetic voice claiming SME certification).
- **Script Hook & Core Beats:** Check the three magic fire-pump curve points—churn at or under 140, rated at 100, overload at least 65 percent—keep diesel tanks two-thirds full, and verify 5-year standpipe flow certificates.

## 10. Native Mobile Learning & Offline Activity Spec
- **Offline Package:** Cached Markdown body, SVG diagram bundle, flashcards, and 3-question quiz synced to local SQLite/Career Passport queue.
- **Mobile Micro-Drill:** Quick `Pump Curve 140-100-65` calculator & diesel checklist.

## 11. Playable LIMITLESS UE 5.8 Scenario & Career Passport Spec
- **Scenario Hook:** High-rise pump-room audit in LIMITLESS: spot `35%` diesel tank, corroded battery, and failing `52 psi @ 150%` annual flow curve.
- **Career Passport Binding:** Awards `25 XP` practice credit on completion (`scoredSimulationEligible: false`, local isolated branch only; no live dispatch or scoring certification).
