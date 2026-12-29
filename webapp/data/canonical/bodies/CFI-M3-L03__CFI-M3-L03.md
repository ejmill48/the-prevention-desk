# CFI-M3-L03 — NFPA 72 Fire Alarm Testing, Troubles & Impairment Tagging

**Status:** Curriculum development: COMPLETE DRAFT | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** NFPA Certified Fire Inspector | **Authority Pin:** `NFPA 1030 (2024) Ch. 7 / NFPA 1, 13, 25, 72, 101 (STRICTLY SEPARATE FROM ICC)`
**Track / Hold Flag:** NFPA 1030 (2024) Ch. 7 / NFPA 72 (STRICTLY SEPARATE FROM ICC!)
**Building Orientation Standard:** Side A = Front / Address, Side B = Left, Side C = Back, Side D = Right.

## 1. Advanced Operational Principles
**NFPA 72 (*National Fire Alarm and Signaling Code* — STRICTLY SEPARATE FROM ICC!):** Fire alarm integrity relies on **three distinct signal types** plus disciplined **impairment tagging**! **1. `ALARM` (Red):** Active fire/smoke/waterflow trigger → **full evacuation & FD dispatch!** **2. `SUPERVISORY` (Yellow/Amber):** Abnormal off-normal condition on a **fire-protection system** (e.g., **closed sprinkler valve tamper switch**, low dry-pipe air pressure, fire-pump running!) → **immediate corrective investigation!** **3. `TROUBLE` (Yellow/Amber):** Electrical or power **fault in the alarm system itself** (open SLC wire, low backup battery, ground fault, lost communicator!). **Impairment Tagging (`Red Tag`):** Whenever a system goes offline **`> 4 hours` in a 24-hr period**, notify **AHJ / monitoring / Impairment Coordinator**, post **visible red tags**, and implement **approved Fire Watch**!

## 2. Equipment Identification & Functionality
- **NFPA 72 Inspection & Testing Record Form:** Documents exact smoke sensitivity, pull station, horn/strobe candela, battery load, and central-station signal verification.
- **Red Impairment Tag & Fire-Watch Log:** Tracks exact out-of-service time, affected zones, patrolling person, and restoration sign-off.

## 3. Worked Calculations & Practical Examples
**Worked Signal Classification Check:**
- **Heat detector hits `135°F`:** → **`ALARM` (Red)**.
- **Tamper switch trips because maintenance closed Floor 3 valve:** → **`SUPERVISORY` (Yellow)**.
- **24V standby battery fails load test:** → **`TROUBLE` (Yellow)**.
- **Offline > `4 hrs`:** → **Fire Watch + AHJ Notification + Red Tag**!

## 4. Realistic Decision-Making Exercise
A hotel front-desk clerk says they taped a **business card over the FACU `'SILENCE'` button** because the **yellow `TROUBLE` beep kept annoying guests** for 9 days! **Decision Point:** Cite **unaddressed `NFPA 72` trouble signal** (check exact code — e.g., **dead backup battery or open SLC loop!**), prohibit defeating/silencing fault warnings permanently, require **licensed alarm tech service immediately**, and confirm **fire watch if protection is impaired `> 4 hrs`**.

## 5. Interactive Inspection & Emergency Response Scenario
**FACU Signal Triage Trainer:** Match 6 real alerts (`tamper switch closed`, `waterflow vane`, `ground fault`, `low battery`, `smoke head active`, `low dry-pipe air`) to `ALARM / SUPERVISORY / TROUBLE` + trigger `>4 hr` impairment protocol.

## 6. Substantive Practice Questions & Individual Option Rationales (A–D)
**Q1 (`CFI-M3-L03-Q01`):** On an NFPA 72 fire alarm system, a closed sprinkler control valve tamper switch generates which type of signal?
- A. Supervisory signal **(Correct)** — *Correct. Supervisory signals flag off-normal states in monitored fire-protection systems (not alarm faults).*
- B. Normal green signal — *A closed valve is an abnormal impairment hazard.*
- C. Trouble signal (battery only) — *Trouble indicates alarm system hardware/wiring faults.*
- D. Silent comfort chime — *Incorrect.*
**Q2 (`CFI-M3-L03-Q02`):** What indicates a TROUBLE signal on an NFPA 72 fire alarm panel?
- A. A fault affecting the fire alarm system's own wiring, power, battery, or communication path **(Correct)** — *Correct. E.g., open circuit, ground fault, AC power loss, or failing standby battery.*
- B. Active roaring flames in the lobby — *Generates an Alarm signal.*
- C. A closed valve tamper switch — *Generates a Supervisory signal.*
- D. 100% healthy normal status — *Green Normal LED only.*
**Q3 (`CFI-M3-L03-Q03`):** If a fire-protection or fire-alarm system is impaired and out of service for more than 4 hours in a 24-hour period, what key safeguard is generally required?
- A. Implement impairment tagging, notify the AHJ/Impairment Coordinator, and institute an approved fire watch until restored **(Correct)** — *Correct. Bridges the protection gap while repairs are completed.*
- B. Turn off all exit signs too — *Worsens life safety.*
- C. Wait silently until next year's inspection — *Leaves occupants unprotected.*
- D. Tape over the trouble LED and ignore it — *Dangerous violation.*

## 7. Active-Recall Flashcards
- **Card 1:** **Q:** 3 NFPA 72 signal classes? | **A:** ALARM (fire/waterflow), SUPERVISORY (valve/system off-normal), TROUBLE (alarm fault).
- **Card 2:** **Q:** Impairment threshold for fire watch? | **A:** > 4 hours in a 24-hour period (notify AHJ + tag!).
- **Card 3:** **Q:** Closed valve tamper switch = ? | **A:** SUPERVISORY signal.
- **Card 4:** **Q:** Dead backup battery / open SLC = ? | **A:** TROUBLE signal.

## 8. Detailed Visual & Graphic Specification (SVG/Vector)
Vector SVG FACU bezel displaying 3 distinct LED zones (`RED ALARM`, `YELLOW SUPERVISORY`, `YELLOW TROUBLE`) + `>4 HR IMPAIRMENT RED TAG` workflow card.

## 9. Narration-Ready Script & Captions Spec
- **Target Duration:** 2:30–3:30 | **Format:** WebVTT captions + clean transcript (no synthetic voice claiming SME certification).
- **Script Hook & Core Beats:** Learn to read an NFPA 72 panel in three seconds: red Alarm means fire or waterflow, Supervisory means a protection valve or system went off-normal, and Trouble means the alarm itself has a fault.

## 10. Native Mobile Learning & Offline Activity Spec
- **Offline Package:** Cached Markdown body, SVG diagram bundle, flashcards, and 3-question quiz synced to local SQLite/Career Passport queue.
- **Mobile Micro-Drill:** Quick `Alarm vs. Supervisory vs. Trouble` flashcard sorter.

## 11. Playable LIMITLESS UE 5.8 Scenario & Career Passport Spec
- **Scenario Hook:** Hotel desk FACU audit in LIMITLESS: uncover taped silence buzzer, decode valve tamper (`Supervisory`) vs. dead battery (`Trouble`), and trigger impairment log.
- **Career Passport Binding:** Awards `25 XP` practice credit on completion (`scoredSimulationEligible: false`, local isolated branch only; no live dispatch or scoring certification).
