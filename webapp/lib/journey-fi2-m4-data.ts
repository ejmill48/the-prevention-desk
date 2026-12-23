// FI-II Module 4 journey — PROMOTED to lesson grain Dec 22, 2026:
// bodies and practice seated from the Gemini FI2-M4 package of record
// (PLI primary audit PASS, 449th — the custody set cleared for
// seating), with the PLI 410th L02 CURE file substituted for the
// package's L02 (practice 8/8 verbatim from the FI-II bank of
// record). Objectives: Division draft, PLI PASS, Eric SME PASS
// Dec 21, 2026 21:09 PST — OBJECTIVES only. Lessons NOT VERIFIED:
// Eric's lesson-grain SME is the remaining gate for
// verified-complete, exactly as PLI's 449th carries it.
export type Fi2M4Lesson = {
  id: string;
  title: string;
  body: string;
  practiceItemCount: number;
  objectivesState: string;
  objectives: string[];
  quizItems: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string }[];
  flashcards: { front: string; back: string; bankId?: string; servesObjective?: string }[];
  bankItems: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string }[];
  seatNote: string;
};

export const FI2_M4_LESSONS: Fi2M4Lesson[] = [
 {
  "id": "FI2-M4-L01",
  "title": "Witnessing Sprinkler Hydrostatic, Main-Drain & Waterflow Tests",
  "body": "## Section 1 — The Witness-Only Boundary (§4.1)\n\nDuring acceptance witnessing, the licensed installing contractor operates the valves, test panels, gauges, and software. The Fire Inspector II never rewires panels, never tampers with retard chambers, and never performs contractor labor. The inspector's work is different in kind: verify performance against the approved plans, witness live signal transmission as it happens, document objective pass/fail readings, and withhold final sign-off until critical deficiencies are corrected and re-tested. Holding this boundary is the lesson's first discipline — an inspector who starts turning valves has stopped witnessing, and a test the inspector performed cannot be independently judged by the same hands. Every acceptance activity in this module is read through that boundary: the contractor acts, the inspector observes, records, and judges.\n\n## Section 2 — The Sprinkler Acceptance Document Set (§4.2 item 1)\n\nBefore sign-off, the inspector reviews the sprinkler acceptance document set: the signed Contractor's Material and Test Certificate, which carries the hydrostatic test certificate and the underground flush certificate, and the hydraulic nameplate checked against the approved calculations (2021 IFC §903 [UNVERIFIED]). The title of this lesson names hydrostatic witnessing, but the source body teaches the hydrostatic test at certificate-review grain only — no live hydrostatic procedure, pressure, or duration appears in the module, and none is asserted here. That content stands PENDING at its pinned referenced-standard locus. What the inspector can do today is verify that the certificate set is complete, signed, and consistent with the approved calculations before any live test is witnessed.\n\n## Section 3 — Waterflow, Tamper, and the Main Drain (§4.2 item 1)\n\nThe inspector witnesses the inspector's test connection (ITC) waterflow alarm: the audible local bell and the central-station signal must activate within the required window as adopted — the body's stated form is 90 seconds or less per the referenced standard [UNVERIFIED]. The body gives the judgment case directly: a 95-second activation fails, and requires vane-switch retard adjustment and re-test before sign-off. The inspector also witnesses the valve tamper supervisory signal, which must arrive within two turns of closing the OS&Y or butterfly control valve [UNVERIFIED], and verifies the system restores fully to normal afterward. Finally, the inspector witnesses the 2-inch main drain test and records the static, residual, and recovery pressures — those three readings become the baseline every later test is compared against, which is why they are recorded, not merely observed.",
  "practiceItemCount": 0,
  "objectivesState": "SME-passed (Eric, Dec 21, 2026) — objectives only; lesson NOT VERIFIED",
  "objectives": [
   "Maintain the witness-only boundary during acceptance testing: distinguish the licensed installing contractor's work — operating valves, test panels, gauges, and software — from the Inspector II's work of verifying performance against approved plans, witnessing live signal transmission, documenting objective pass/fail readings, and withholding final sign-off until critical deficiencies are corrected and re-tested; never rewire panels, tamper with retard chambers, or perform contractor labor.",
   "Review the sprinkler acceptance document set before sign-off: the signed Contractor's Material and Test Certificate, including the hydrostatic test certificate and underground flush certificate, and the hydraulic nameplate checked against the approved calculations (2021 IFC §903 [UNVERIFIED]).",
   "Witness and judge the inspector's test connection (ITC) waterflow alarm and the valve tamper supervisory signal: verify audible local bell and central-station activation within the required window as adopted (body's stated form: ≤ 90 seconds per referenced standard [UNVERIFIED]) and judge the body's worked condition — a 95-second activation — as a failure requiring vane-switch retard adjustment and re-test; verify the tamper signal arrives within two turns of closing the OS&Y/butterfly control valve [UNVERIFIED] and that the system restores fully to normal.",
   "Witness the 2-inch main drain test and record the static, residual, and recovery pressures as the baseline for later comparison."
  ],
  "quizItems": [],
  "flashcards": [],
  "bankItems": [],
  "seatNote": "Practice EMPTY, as the package of record carries it: zero core items are mapped to this lesson in the mapping of record, and the one companion candidate (fi2-qp-008) was NOT ADMITTED by PLI — wrong domain, wrong edition, inverse key. Assessment follows the authored-new route after the lesson-grain audit. Nothing invented."
 },
 {
  "id": "FI2-M4-L02",
  "title": "Fire Alarm NAC/SLC/Supervisory & Kitchen Hood Interlock Acceptance",
  "body": "## Section 1 — The Alarm Panel's Starting State (§4.2 item 2)\n\nFire alarm acceptance begins from a verified starting state: the panel shows zero Trouble, zero Supervisory, and zero Disabled or Bypassed zones. An acceptance test run on a panel that starts dirty proves nothing, because a new signal cannot be distinguished from a pre-existing condition. The inspector confirms the secondary battery standby and alarm load calculation and reads the physical battery date codes on the batteries themselves (2021 IFC §907 [UNVERIFIED]). Only from that clean, documented starting state does device-by-device witnessing begin — the panel's condition is the baseline the whole acceptance stands on, in the same way the main-drain pressures are the sprinkler baseline in the companion lesson.\n\n## Section 2 — Initiating Devices and System Responses (§4.2 item 2)\n\nThe inspector witnesses initiating-device activation and each system response it must produce: Notification Appliance Circuit (NAC) horn and strobe output, judged for candela and audibility; duct-detector shutdown of the HVAC system it protects; and elevator recall where the building's design makes it applicable. Each response is witnessed live, not inferred from the panel display — the acceptance question is never whether the panel believes a device fired, but whether the building actually did what the approved design requires when it fired. The step-by-step NAC, SLC, and supervisory acceptance sequence in the referenced standard as adopted stands PENDING beyond this checklist grain, as does sensitivity testing at §907.8.3 beyond its pinpoint; neither is filled here.\n\n## Section 3 — Kitchen Hood Suppression Acceptance (§4.2 item 3)\n\nThe hood suppression acceptance set has three witnessed elements. First, the balloon or puff test, confirming clean nozzle discharge paths and cap blow-off — the agent must be able to reach the hazard, and the test proves the path is open. Second, automatic shutoff of the gas or electric cooking fuel beneath the hood when the system operates. Third, make-up air shutdown with the exhaust fan continuing to run — the fan keeps drawing heat and products away while the make-up air that would feed the fire is cut (2021 IFC §904.13 [UNVERIFIED], the re-cited locus of record; the §904.12 form is superseded). The inspector also verifies the manual pull station's position along the egress path at compliant mounting height, and a Class K portable extinguisher within the body's stated travel distance of 30 feet [UNVERIFIED].",
  "practiceItemCount": 8,
  "objectivesState": "SME-passed (Eric, Dec 21, 2026) — objectives only; lesson NOT VERIFIED",
  "objectives": [
   "Verify the fire alarm panel's acceptance starting state — zero Trouble, zero Supervisory, zero Disabled/Bypassed zones — and confirm the secondary battery standby + alarm load calculation and the physical battery date codes (2021 IFC §907 [UNVERIFIED]).",
   "Witness initiating-device activation and its system responses: Notification Appliance Circuit (NAC) horn/strobe candela and audibility, duct-detector HVAC shutdown, and elevator recall where applicable.",
   "Witness and verify the kitchen hood suppression acceptance set: the balloon/puff test confirming clean nozzle discharge paths and cap blow-off; automatic gas/electric cooking fuel shutoff beneath the hood; and make-up air shutdown with exhaust fan continued operation (2021 IFC §904.13 [UNVERIFIED] — the re-cited locus of record; the §904.12 form is superseded, Batch 3 cure, PLI re-read owed).",
   "Verify the manual pull station's position along the egress path at compliant mounting height and a Class K portable extinguisher within the body's stated travel distance (30 ft [UNVERIFIED])."
  ],
  "quizItems": [],
  "flashcards": [],
  "bankItems": [
   {
    "stem": "A manual fire alarm system is required in Group A occupancies where the occupant load of the assembly occupancy is:",
    "choices": [
     "300 or more",
     "50 or more",
     "100 or more",
     "500 or more"
    ],
    "key": 0,
    "rationale": "Assembly occupancies change the problem: hundreds of people, most of them unfamiliar with the building and its exits, all needing to move at once. At 300 occupants the code stops relying on automatic detection alone and requires manual pull stations, so the person who first sees the fire can start notification for the whole building immediately — the minutes that buys are the minutes a crowd that size needs to get out. At 1,000 or more, the alarm adds voice instruction, because a crowd that large can't be managed by a bell alone.",
    "citation": "2021 IFC §907.2.1",
    "bankId": "fi2-010"
   },
   {
    "stem": "A fire alarm contractor wants permission to install and modify a fire alarm system, while a warehouse operator wants permission to conduct hot work operations. The alarm installation requires a ______ permit, and the hot work requires an ______ permit.",
    "choices": [
     "Operational / construction",
     "Construction / operational",
     "Annual / temporary",
     "Special / general"
    ],
    "key": 1,
    "rationale": "The permit system has two families: construction permits authorize installing or modifying systems and equipment (alarms, sprinklers, special suppression), while operational permits authorize conducting an operation or maintaining a condition the code regulates (hot work, hazardous materials storage, tents, places of assembly).",
    "citation": "2021 IFC §105.5–§105.6",
    "bankId": "fi2-049"
   },
   {
    "stem": "A Group E school has an occupant load of 42. Under the exception to the Group E alarm requirements, which statement is correct?",
    "choices": [
     "A manual fire alarm system is required regardless of occupant load",
     "A manual fire alarm system is not required where the occupant load is 50 or fewer",
     "An emergency voice/alarm communication system replaces sprinklers at this occupant load",
     "The sprinkler requirement is waived where the occupant load is 50 or fewer"
    ],
    "key": 1,
    "rationale": "Section 907.2.3 requires a manual fire alarm system and an emergency voice/alarm communication system in Group E, but Exception 1 waives the manual fire alarm system where the occupant load is 50 or fewer. The sprinkler requirement stands on its own section and is untouched by the exception.",
    "citation": "2021 IFC §907.2.3, Exception 1",
    "bankId": "fi2-052"
   },
   {
    "stem": "A Group R-2 apartment building contains 18 dwelling units. No unit is located three or more stories above, or more than one story below, the level of exit discharge. A manual fire alarm system is:",
    "choices": [
     "Not required, because no unit is vertically separated from the level of exit discharge",
     "Required only where the building exceeds three stories in height",
     "Required only where an interior corridor serves the dwelling units",
     "Required, because the building contains more than 16 dwelling units or sleeping units"
    ],
    "key": 3,
    "rationale": "Section 907.2.9.1 lists three independent triggers for a manual fire alarm system in Group R-2, and the third is a building containing more than 16 dwelling units or sleeping units. Any one trigger requires the system, subject to the section's stated exceptions — the two vertical-separation conditions are alternatives to the unit count, not prerequisites for it.",
    "citation": "2021 IFC §907.2.9.1",
    "bankId": "fi2-121"
   },
   {
    "stem": "For a commercial cooking fire-extinguishing system, the manual actuation device must be located at or near a means of egress from the cooking area, at a distance from the kitchen exhaust system of:",
    "choices": [
     "Not less than 10 feet and not more than 20 feet",
     "Not less than 5 feet and not more than 10 feet",
     "Not more than 25 feet, with no minimum distance",
     "Within 10 feet, measured along the cooking line"
    ],
    "key": 0,
    "rationale": "Section 904.13.1 fixes the manual actuation device between 10 and 20 feet from the kitchen exhaust system, at or near a means of egress from the cooking area, installed 42 to 48 inches above the floor and clearly identifying the hazard protected. The device must be reachable on the way out, but far enough from the hazard that the operator is not standing in it to pull. (2021 numbering: earlier editions carried this provision at §904.12.1.)",
    "citation": "2021 IFC §904.13.1",
    "bankId": "fi2-122"
   },
   {
    "stem": "Single- and multiple-station smoke alarms are required by Section 907.2.11 in which occupancies?",
    "choices": [
     "All occupancies without exception",
     "Group R-1, R-2, R-3 and R-4 occupancies and Group I-1 occupancies, in the sleeping areas the section specifies",
     "Only unsprinklered Group B occupancies",
     "Only in buildings over three stories"
    ],
    "key": 1,
    "rationale": "Smoke alarms are the residential early-warning layer: Section 907.2.11 requires single- and multiple-station smoke alarms in the residential and residential-care occupancies — Groups R-1, R-2, R-3 and R-4, and Group I-1 — where people sleep, separate from any building fire alarm system.",
    "citation": "2021 IFC §907.2.11",
    "bankId": "fi2-157"
   },
   {
    "stem": "Within a dwelling unit, smoke alarms must be installed in all of the following locations EXCEPT:",
    "choices": [
     "Inside each bedroom",
     "Outside each separate sleeping area, in the immediate vicinity of the bedrooms",
     "Inside the kitchen, directly above the range",
     "On each additional story of the dwelling, including basements"
    ],
    "key": 2,
    "rationale": "Section 907.2.11.2 fixes the locations: inside each bedroom, outside each separate sleeping area in the immediate vicinity of the bedrooms, and on each additional story including basements. Kitchens are deliberately not on the list — an alarm directly over a range would nuisance-alarm until the occupant disabled it, defeating the system.",
    "citation": "2021 IFC §907.2.11.2",
    "bankId": "fi2-158"
   },
   {
    "stem": "A manual fire alarm system is required in Group B occupancies where:",
    "choices": [
     "Any Group B building exceeds two stories",
     "The occupant load of any single room exceeds 30",
     "The building contains an atrium",
     "The combined occupant load of all floors is 500 or more, or the occupant load is more than 100 persons above or below the lowest level of exit discharge"
    ],
    "key": 3,
    "rationale": "Section 907.2.2 ties the Group B alarm trigger to scale and vertical separation: a combined occupant load of 500 or more on all floors, or more than 100 people working above or below the lowest level of exit discharge — the point where word of mouth stops being a credible warning system.",
    "citation": "2021 IFC §907.2.2",
    "bankId": "fi2-179"
   }
  ],
  "seatNote": "Practice seated from the CURED L02 file (PLI 410th correction): 8 of 8 mapping core items located verbatim in the FI-II bank of record (fi2-010, fi2-049, fi2-052, fi2-121, fi2-122, fi2-157, fi2-158, fi2-179), closing the original package’s 6-ID custody gap. Review state as the bank carries it: fi2-157/158/179 eric-approved; fi2-052/121/122 authored, awaiting PLI verification + Eric’s SME pass."
 },
 {
  "id": "FI2-M4-L03",
  "title": "Code Modifications, Appeals & FI-II Full Capstone",
  "body": "## Section 1 — No Verbal Field Waivers (§4.3)\n\nWhen a property owner proposes an alternate material or method, the Inspector II does not grant a verbal field waiver. That refusal is the lesson's core act, and it protects everyone in the chain: a waiver spoken in the field has no record, no analysis behind it, and no authority — the inspector in the field is not the approval. Under PLI's adjudication of record (execution form, Dec 22, 2026), the proposal governs under 2021 IFC §104.10, Alternative materials, design and methods of construction and equipment; §104.9 is the adjacent Modifications act. The body's own text carries both sections as [UNVERIFIED], and the pin is PLI's, recorded here as adjudicated, not as primary-read by this lane.\n\n## Section 2 — The Written Equivalency Route (§4.3)\n\nWhat the inspector requires instead is a written equivalency submittal backed by engineering analysis, test reports, or a fire-protection engineering evaluation. The submittal — not a conversation — is what gets considered, because it can be read, checked, and kept. The inspector routes the submittal to the Fire Code Official for formal written approval; the determination comes back in writing or it does not exist. Through the whole route the inspector preserves full audit traceability: who proposed what, on what evidence, who decided, and on what basis. A determination that cannot be traced cannot be defended, and defensible enforcement is the standard this module's capstone title points at.\n\n## Section 3 — Named Gaps: Appeals and Capstone (§4.3, gaps of record)\n\nTwo parts of this lesson's registered title are not taught by the source body, and this lesson does not pretend otherwise. Appeals: the word 'appeal' appears zero times in module_04. PLI's execution-form adjudication produces the locus — 2021 IFC §111, Means of Appeals / Board of Appeals — but appeals objectives and body text author only after a PLI §111 primary read at the lesson-grain audit; until then appeals stands PENDING, named, not filled. Capstone: module_04 contains no capstone exercise, scenario, or synthesis section. A capstone is not a fact question and no code locus governs it; its scope is a build decision for the seat and Division, and PLI grades the exercise when one is authored. The two mapped bank items carried in this lesson's practice (fi2-045, fi2-046) test the appeals route at item grain — they are preserved as mapped, and they do not substitute for the missing body text.",
  "practiceItemCount": 2,
  "objectivesState": "SME-passed (Eric, Dec 21, 2026) — objectives only; lesson NOT VERIFIED",
  "objectives": [
   "Refuse verbal field waivers: when a property owner proposes an alternate material or method (2021 IFC §104.9 / §104.10 [UNVERIFIED] — which section carries which act is PLI's pin, not asserted here), state that an Inspector II does not grant the waiver in the field.",
   "Require a written equivalency submittal backed by engineering analysis, test reports, or a fire-protection engineering evaluation before the proposal is considered.",
   "Route the submittal to the Fire Code Official for formal written approval and preserve full audit traceability of the determination."
  ],
  "quizItems": [],
  "flashcards": [],
  "bankItems": [
   {
    "stem": "A person who wishes to appeal a decision, notice, or order of the fire code official must file the application for appeal within ______ after the notice or order was served.",
    "choices": [
     "20 days",
     "10 days",
     "30 days",
     "60 days"
    ],
    "key": 0,
    "rationale": "Twenty days is the filing window in the model code's board of appeals section — and a missed deadline is fatal to the appeal regardless of its merits, which is why inspectors document the service date so carefully.",
    "citation": "2021 IFC §111; App. A §A101.2",
    "bankId": "fi2-045"
   },
   {
    "stem": "The board of appeals is authorized to hear and decide appeals and to grant modifications in appropriate cases, but the board does NOT have authority to:",
    "choices": [
     "Hear an appeal of a fire code official's decision",
     "Modify the application of a code provision where the intent of the code is still met",
     "Set the time period for an appellant to comply",
     "Waive the requirements of the fire code"
    ],
    "key": 3,
    "rationale": "The limits-of-authority rule is a boundary candidates must know cold: the board can interpret and, within limits, modify application — it cannot waive the code. An inspector whose notice is \"waived\" by a board should be looking at whether the action was actually a lawful modification.",
    "citation": "2021 IFC §111.2",
    "bankId": "fi2-046"
   }
  ],
  "seatNote": "Practice THIN — 2 core items (fi2-045, fi2-046), both on the appeals route. The appeals body text and the capstone exercise remain ABSENT in the source module, as the package names them; the items do not substitute for them."
 }
];
