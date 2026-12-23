// FI-II Module 4 journey — PROMOTED to lesson grain Dec 22, 2026:
// bodies and practice seated from the Gemini FI2-M4 package of record
// (PLI primary audit PASS, 449th — the custody set cleared for
// seating), with the PLI 410th L02 CURE file substituted for the
// package's L02 (practice 8/8 verbatim from the FI-II bank of
// record). Objectives: Division draft, PLI PASS, Eric SME PASS
// Dec 21, 2026 21:09 PST — OBJECTIVES SME-passed only. Lessons were
// NOT VERIFIED until Dec 23, 2026, when Eric passed all three
// (lesson-grain SME pass) — lessons VERIFIED, verified-complete
// 12 of 152. The named shortfalls stay on the faces.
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
  poolPractice: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string }[];
  seatNote: string;
};

export const FI2_M4_LESSONS: Fi2M4Lesson[] = [
  {
    "id": "FI2-M4-L01",
    "title": "Witnessing Sprinkler Hydrostatic, Main-Drain & Waterflow Tests",
    "body": "## Section 1 — The Witness-Only Boundary (§4.1)\n\nDuring acceptance witnessing, the licensed installing contractor operates the valves, test panels, gauges, and software. The Fire Inspector II never rewires panels, never tampers with retard chambers, and never performs contractor labor. The inspector's work is different in kind: verify performance against the approved plans, witness live signal transmission as it happens, document objective pass/fail readings, and withhold final sign-off until critical deficiencies are corrected and re-tested. Holding this boundary is the lesson's first discipline — an inspector who starts turning valves has stopped witnessing, and a test the inspector performed cannot be independently judged by the same hands. Every acceptance activity in this module is read through that boundary: the contractor acts, the inspector observes, records, and judges.\n\n## Section 2 — The Sprinkler Acceptance Document Set (§4.2 item 1)\n\nBefore sign-off, the inspector reviews the sprinkler acceptance document set: the signed Contractor's Material and Test Certificate, which carries the hydrostatic test certificate and the underground flush certificate, and the hydraulic nameplate checked against the approved calculations (2021 IFC §903 [UNVERIFIED]). The title of this lesson names hydrostatic witnessing, but the source body teaches the hydrostatic test at certificate-review grain only — no live hydrostatic procedure, pressure, or duration appears in the module, and none is asserted here. That content stands PENDING at its pinned referenced-standard locus. What the inspector can do today is verify that the certificate set is complete, signed, and consistent with the approved calculations before any live test is witnessed.\n\n## Section 3 — Waterflow, Tamper, and the Main Drain (§4.2 item 1)\n\nThe inspector witnesses the inspector's test connection (ITC) waterflow alarm: the audible local bell and the central-station signal must activate within the required window as adopted — the body's stated form is 90 seconds or less per the referenced standard [UNVERIFIED]. The body gives the judgment case directly: a 95-second activation fails, and requires vane-switch retard adjustment and re-test before sign-off. The inspector also witnesses the valve tamper supervisory signal, which must arrive within two turns of closing the OS&Y or butterfly control valve [UNVERIFIED], and verifies the system restores fully to normal afterward. Finally, the inspector witnesses the 2-inch main drain test and records the static, residual, and recovery pressures — those three readings become the baseline every later test is compared against, which is why they are recorded, not merely observed.\n\n## Scenario Exercises — Recovered Pool\n\n*Seated from the recovered journey-fi2-m4-data.ts pool of record (recovered-fi2.json, 154,811 B, SHA-256 ee25e51c…) under Eric's Dec 22, 2026 pool-seating ruling — academy-level binding, carried as the pool carries them.*\n\n### Scenario 1 — FI-II Field Scenario 01 — FDC & riser room\n\n**Location:** Side A (Front)\n\n**Situation:** During an Inspector II audit at Side A (Front), a deficiency affects FDC & riser room with incomplete ITM documentation.\n\n**Action:** Document facts and photos, issue written NOV citing applicable 2021 IFC/IBC section, require fire watch if impaired, and schedule reinspection.\n\n*Evidence label: UNVERIFIED · Pool item FI2-SC01*\n\n### Scenario 2 — FI-II Field Scenario 02 — Fire-barrier penetrations\n\n**Location:** Side B (Left)\n\n**Situation:** During an Inspector II audit at Side B (Left), a deficiency affects Fire-barrier penetrations with incomplete ITM documentation.\n\n**Action:** Document facts and photos, issue written NOV citing applicable 2021 IFC/IBC section, require fire watch if impaired, and schedule reinspection.\n\n*Evidence label: UNVERIFIED · Pool item FI2-SC02*",
    "practiceItemCount": 8,
    "objectivesState": "SME-passed (Eric, Dec 21, 2026); lesson VERIFIED — Eric passed Dec 23, 2026",
    "objectives": [
      "Maintain the witness-only boundary during acceptance testing: distinguish the licensed installing contractor's work — operating valves, test panels, gauges, and software — from the Inspector II's work of verifying performance against approved plans, witnessing live signal transmission, documenting objective pass/fail readings, and withholding final sign-off until critical deficiencies are corrected and re-tested; never rewire panels, tamper with retard chambers, or perform contractor labor.",
      "Review the sprinkler acceptance document set before sign-off: the signed Contractor's Material and Test Certificate, including the hydrostatic test certificate and underground flush certificate, and the hydraulic nameplate checked against the approved calculations (2021 IFC §903 [UNVERIFIED]).",
      "Witness and judge the inspector's test connection (ITC) waterflow alarm and the valve tamper supervisory signal: verify audible local bell and central-station activation within the required window as adopted (body's stated form: ≤ 90 seconds per referenced standard [UNVERIFIED]) and judge the body's worked condition — a 95-second activation — as a failure requiring vane-switch retard adjustment and re-test; verify the tamper signal arrives within two turns of closing the OS&Y/butterfly control valve [UNVERIFIED] and that the system restores fully to normal.",
      "Witness the 2-inch main drain test and record the static, residual, and recovery pressures as the baseline for later comparison."
    ],
    "quizItems": [],
    "flashcards": [],
    "bankItems": [],
    "seatNote": "Practice EMPTY, as the package of record carries it: zero core items are mapped to this lesson in the mapping of record, and the one companion candidate (fi2-qp-008) was NOT ADMITTED by PLI — wrong domain, wrong edition, inverse key. Assessment follows the authored-new route after the lesson-grain audit. Nothing invented. Recovered-pool seating (Dec 22, 2026, Eric's ruling, form A): the pool of record's canonical practice sample (8 items) rides as the Practice — Recovered Pool group and its first two scenarios close the body — academy-level binding; per-lesson narrowing is PLI's reconcile. The pool's flashcards and checks do not seat under this form.",
    "poolPractice": [
      {
        "stem": "[Set 1] Which document inventories hazardous materials by hazard class and quantity per control area?",
        "choices": [
          "HMIS",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "HMIS is required to verify code compliance and defensible enforcement (2021 IFC Ch. 50 — UNVERIFIED).",
        "citation": "2021 IFC Ch. 50",
        "bankId": "FI2-Q01",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What must accompany a sprinkler system impairment exceeding 4 hours in an occupied building?",
        "choices": [
          "Fire watch and impairment tag/notification",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Fire watch and impairment tag/notification is required to verify code compliance and defensible enforcement (2021 IFC 901.7 — UNVERIFIED).",
        "citation": "2021 IFC 901.7",
        "bankId": "FI2-Q02",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] Which test verifies fire pump flow and pressure performance against curve specs?",
        "choices": [
          "Annual/acceptance churn and flow test",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Annual/acceptance churn and flow test is required to verify code compliance and defensible enforcement (2021 IFC 913 — UNVERIFIED).",
        "citation": "2021 IFC 913",
        "bankId": "FI2-Q03",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What is required when a tenant converts a storage room into a 120-person assembly space?",
        "choices": [
          "Change-of-use and egress/system review",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Change-of-use and egress/system review is required to verify code compliance and defensible enforcement (2021 IFC 102 — UNVERIFIED).",
        "citation": "2021 IFC 102",
        "bankId": "FI2-Q04",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] Which device supervises a sprinkler control valve's open position?",
        "choices": [
          "Tamper switch / supervisory circuit",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Tamper switch / supervisory circuit is required to verify code compliance and defensible enforcement (2021 IFC 901.7 — UNVERIFIED).",
        "citation": "2021 IFC 901.7",
        "bankId": "FI2-Q05",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What must be verified on a Type I commercial hood suppression system?",
        "choices": [
          "Nozzle coverage, interlocks, and service tag",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Nozzle coverage, interlocks, and service tag is required to verify code compliance and defensible enforcement (2021 IFC 904 — UNVERIFIED).",
        "citation": "2021 IFC 904",
        "bankId": "FI2-Q06",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] Why are FDC caps and plugs required during inspections?",
        "choices": [
          "Prevent debris, corrosion, and blockages",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Prevent debris, corrosion, and blockages is required to verify code compliance and defensible enforcement (2021 IFC 912 — UNVERIFIED).",
        "citation": "2021 IFC 912",
        "bankId": "FI2-Q07",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What is the primary purpose of a fire barrier?",
        "choices": [
          "Resist fire and smoke spread between fire areas",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Resist fire and smoke spread between fire areas is required to verify code compliance and defensible enforcement (2021 IBC 707 — UNVERIFIED).",
        "citation": "2021 IBC 707",
        "bankId": "FI2-Q08",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      }
    ]
  },
  {
    "id": "FI2-M4-L02",
    "title": "Fire Alarm NAC/SLC/Supervisory & Kitchen Hood Interlock Acceptance",
    "body": "## Section 1 — The Alarm Panel's Starting State (§4.2 item 2)\n\nFire alarm acceptance begins from a verified starting state: the panel shows zero Trouble, zero Supervisory, and zero Disabled or Bypassed zones. An acceptance test run on a panel that starts dirty proves nothing, because a new signal cannot be distinguished from a pre-existing condition. The inspector confirms the secondary battery standby and alarm load calculation and reads the physical battery date codes on the batteries themselves (2021 IFC §907 [UNVERIFIED]). Only from that clean, documented starting state does device-by-device witnessing begin — the panel's condition is the baseline the whole acceptance stands on, in the same way the main-drain pressures are the sprinkler baseline in the companion lesson.\n\n## Section 2 — Initiating Devices and System Responses (§4.2 item 2)\n\nThe inspector witnesses initiating-device activation and each system response it must produce: Notification Appliance Circuit (NAC) horn and strobe output, judged for candela and audibility; duct-detector shutdown of the HVAC system it protects; and elevator recall where the building's design makes it applicable. Each response is witnessed live, not inferred from the panel display — the acceptance question is never whether the panel believes a device fired, but whether the building actually did what the approved design requires when it fired. The step-by-step NAC, SLC, and supervisory acceptance sequence in the referenced standard as adopted stands PENDING beyond this checklist grain, as does sensitivity testing at §907.8.3 beyond its pinpoint; neither is filled here.\n\n## Section 3 — Kitchen Hood Suppression Acceptance (§4.2 item 3)\n\nThe hood suppression acceptance set has three witnessed elements. First, the balloon or puff test, confirming clean nozzle discharge paths and cap blow-off — the agent must be able to reach the hazard, and the test proves the path is open. Second, automatic shutoff of the gas or electric cooking fuel beneath the hood when the system operates. Third, make-up air shutdown with the exhaust fan continuing to run — the fan keeps drawing heat and products away while the make-up air that would feed the fire is cut (2021 IFC §904.13 [UNVERIFIED], the re-cited locus of record; the §904.12 form is superseded). The inspector also verifies the manual pull station's position along the egress path at compliant mounting height, and a Class K portable extinguisher within the body's stated travel distance of 30 feet [UNVERIFIED].\n\n## Scenario Exercises — Recovered Pool\n\n*Seated from the recovered journey-fi2-m4-data.ts pool of record (recovered-fi2.json, 154,811 B, SHA-256 ee25e51c…) under Eric's Dec 22, 2026 pool-seating ruling — academy-level binding, carried as the pool carries them.*\n\n### Scenario 1 — FI-II Field Scenario 01 — FDC & riser room\n\n**Location:** Side A (Front)\n\n**Situation:** During an Inspector II audit at Side A (Front), a deficiency affects FDC & riser room with incomplete ITM documentation.\n\n**Action:** Document facts and photos, issue written NOV citing applicable 2021 IFC/IBC section, require fire watch if impaired, and schedule reinspection.\n\n*Evidence label: UNVERIFIED · Pool item FI2-SC01*\n\n### Scenario 2 — FI-II Field Scenario 02 — Fire-barrier penetrations\n\n**Location:** Side B (Left)\n\n**Situation:** During an Inspector II audit at Side B (Left), a deficiency affects Fire-barrier penetrations with incomplete ITM documentation.\n\n**Action:** Document facts and photos, issue written NOV citing applicable 2021 IFC/IBC section, require fire watch if impaired, and schedule reinspection.\n\n*Evidence label: UNVERIFIED · Pool item FI2-SC02*",
    "practiceItemCount": 16,
    "objectivesState": "SME-passed (Eric, Dec 21, 2026); lesson VERIFIED — Eric passed Dec 23, 2026",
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
    "seatNote": "Practice seated from the CURED L02 file (PLI 410th correction): 8 of 8 mapping core items located verbatim in the FI-II bank of record (fi2-010, fi2-049, fi2-052, fi2-121, fi2-122, fi2-157, fi2-158, fi2-179), closing the original package’s 6-ID custody gap. Review state as the bank carries it: fi2-157/158/179 eric-approved; fi2-052/121/122 authored, awaiting PLI verification + Eric’s SME pass. Recovered-pool seating (Dec 22, 2026, Eric's ruling, form A): the pool of record's canonical practice sample (8 items) rides as the Practice — Recovered Pool group and its first two scenarios close the body — academy-level binding; per-lesson narrowing is PLI's reconcile. The pool's flashcards and checks do not seat under this form.",
    "poolPractice": [
      {
        "stem": "[Set 1] Which document inventories hazardous materials by hazard class and quantity per control area?",
        "choices": [
          "HMIS",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "HMIS is required to verify code compliance and defensible enforcement (2021 IFC Ch. 50 — UNVERIFIED).",
        "citation": "2021 IFC Ch. 50",
        "bankId": "FI2-Q01",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What must accompany a sprinkler system impairment exceeding 4 hours in an occupied building?",
        "choices": [
          "Fire watch and impairment tag/notification",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Fire watch and impairment tag/notification is required to verify code compliance and defensible enforcement (2021 IFC 901.7 — UNVERIFIED).",
        "citation": "2021 IFC 901.7",
        "bankId": "FI2-Q02",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] Which test verifies fire pump flow and pressure performance against curve specs?",
        "choices": [
          "Annual/acceptance churn and flow test",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Annual/acceptance churn and flow test is required to verify code compliance and defensible enforcement (2021 IFC 913 — UNVERIFIED).",
        "citation": "2021 IFC 913",
        "bankId": "FI2-Q03",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What is required when a tenant converts a storage room into a 120-person assembly space?",
        "choices": [
          "Change-of-use and egress/system review",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Change-of-use and egress/system review is required to verify code compliance and defensible enforcement (2021 IFC 102 — UNVERIFIED).",
        "citation": "2021 IFC 102",
        "bankId": "FI2-Q04",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] Which device supervises a sprinkler control valve's open position?",
        "choices": [
          "Tamper switch / supervisory circuit",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Tamper switch / supervisory circuit is required to verify code compliance and defensible enforcement (2021 IFC 901.7 — UNVERIFIED).",
        "citation": "2021 IFC 901.7",
        "bankId": "FI2-Q05",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What must be verified on a Type I commercial hood suppression system?",
        "choices": [
          "Nozzle coverage, interlocks, and service tag",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Nozzle coverage, interlocks, and service tag is required to verify code compliance and defensible enforcement (2021 IFC 904 — UNVERIFIED).",
        "citation": "2021 IFC 904",
        "bankId": "FI2-Q06",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] Why are FDC caps and plugs required during inspections?",
        "choices": [
          "Prevent debris, corrosion, and blockages",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Prevent debris, corrosion, and blockages is required to verify code compliance and defensible enforcement (2021 IFC 912 — UNVERIFIED).",
        "citation": "2021 IFC 912",
        "bankId": "FI2-Q07",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What is the primary purpose of a fire barrier?",
        "choices": [
          "Resist fire and smoke spread between fire areas",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Resist fire and smoke spread between fire areas is required to verify code compliance and defensible enforcement (2021 IBC 707 — UNVERIFIED).",
        "citation": "2021 IBC 707",
        "bankId": "FI2-Q08",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      }
    ]
  },
  {
    "id": "FI2-M4-L03",
    "title": "Code Modifications, Appeals & FI-II Full Capstone",
    "body": "## Section 1 — No Verbal Field Waivers (§4.3)\n\nWhen a property owner proposes an alternate material or method, the Inspector II does not grant a verbal field waiver. That refusal is the lesson's core act, and it protects everyone in the chain: a waiver spoken in the field has no record, no analysis behind it, and no authority — the inspector in the field is not the approval. Under PLI's adjudication of record (execution form, Dec 22, 2026), the proposal governs under 2021 IFC §104.10, Alternative materials, design and methods of construction and equipment; §104.9 is the adjacent Modifications act. The body's own text carries both sections as [UNVERIFIED], and the pin is PLI's, recorded here as adjudicated, not as primary-read by this lane.\n\n## Section 2 — The Written Equivalency Route (§4.3)\n\nWhat the inspector requires instead is a written equivalency submittal backed by engineering analysis, test reports, or a fire-protection engineering evaluation. The submittal — not a conversation — is what gets considered, because it can be read, checked, and kept. The inspector routes the submittal to the Fire Code Official for formal written approval; the determination comes back in writing or it does not exist. Through the whole route the inspector preserves full audit traceability: who proposed what, on what evidence, who decided, and on what basis. A determination that cannot be traced cannot be defended, and defensible enforcement is the standard this module's capstone title points at.\n\n## Section 3 — Named Gaps: Appeals and Capstone (§4.3, gaps of record)\n\nTwo parts of this lesson's registered title are not taught by the source body, and this lesson does not pretend otherwise. Appeals: the word 'appeal' appears zero times in module_04. PLI's execution-form adjudication produces the locus — 2021 IFC §111, Means of Appeals / Board of Appeals — but appeals objectives and body text author only after a PLI §111 primary read at the lesson-grain audit; until then appeals stands PENDING, named, not filled. Capstone: module_04 contains no capstone exercise, scenario, or synthesis section. A capstone is not a fact question and no code locus governs it; its scope is a build decision for the seat and Division, and PLI grades the exercise when one is authored. The two mapped bank items carried in this lesson's practice (fi2-045, fi2-046) test the appeals route at item grain — they are preserved as mapped, and they do not substitute for the missing body text.\n\n## Scenario Exercises — Recovered Pool\n\n*Seated from the recovered journey-fi2-m4-data.ts pool of record (recovered-fi2.json, 154,811 B, SHA-256 ee25e51c…) under Eric's Dec 22, 2026 pool-seating ruling — academy-level binding, carried as the pool carries them.*\n\n### Scenario 1 — FI-II Field Scenario 01 — FDC & riser room\n\n**Location:** Side A (Front)\n\n**Situation:** During an Inspector II audit at Side A (Front), a deficiency affects FDC & riser room with incomplete ITM documentation.\n\n**Action:** Document facts and photos, issue written NOV citing applicable 2021 IFC/IBC section, require fire watch if impaired, and schedule reinspection.\n\n*Evidence label: UNVERIFIED · Pool item FI2-SC01*\n\n### Scenario 2 — FI-II Field Scenario 02 — Fire-barrier penetrations\n\n**Location:** Side B (Left)\n\n**Situation:** During an Inspector II audit at Side B (Left), a deficiency affects Fire-barrier penetrations with incomplete ITM documentation.\n\n**Action:** Document facts and photos, issue written NOV citing applicable 2021 IFC/IBC section, require fire watch if impaired, and schedule reinspection.\n\n*Evidence label: UNVERIFIED · Pool item FI2-SC02*\n\n## Appeals & Capstone — Pool Body (FI2-M4-L04)\n\n*Seated as-is from the recovered pool copy FI2-M4-L04__FI2-M4-L04.md (7,559 B, SHA-256 3f68f5f2…; authority pin: ICC Exam 67 — 2021 IFC / 2021 IBC, strictly separate from NFPA; instructional approval PENDING SME — NOT GRANTED, carried as the copy carries it) under Eric's Dec 22, 2026 ruling.*\n\n# FI2-M4-L04 — Code Modifications, Appeals & FI-II Full Capstone\n\n**Status:** Curriculum development: COMPLETE DRAFT | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)\n**Academy:** Fire Inspector II (Flagship Academy) | **Authority Pin:** `ICC Exam 67 — 2021 IFC / 2021 IBC (STRICTLY SEPARATE FROM NFPA)`\n**Track / Hold Flag:** ICC Exam 67 — 2021 IFC §104.9 / §113 (STRICTLY SEPARATE FROM NFPA!) — 152/152 MILESTONE!\n**Building Orientation Standard:** Side A = Front / Address, Side B = Left, Side C = Back, Side D = Right.\n\n## 1. Advanced Operational Principles\n**152 / 152 CANONICAL CURRICULUM COMPLETE — 100% OF ALL ELEVEN ACADEMIES BOUND!** **ICC Exam 67 (`2021 IFC §104.9 Modifications, §104.10 Alternative Materials & Methods, §113 Board of Appeals` — STRICTLY SEPARATE FROM NFPA!):** **1. Individual Practical Difficulty (`§104.9`):** The **Fire Code Official** (*NOT an inspector unilaterally in the field!*) may grant a written **modification** only when **strict compliance is impractical**, the modification **does NOT lessen health, life safety, or fire protection**, and is **recorded permanently** in department files! **2. Alternative Materials & Methods (`§104.10`):** Applicant must submit **technical data / engineering proof** showing **at least EQUIVALENT** quality, strength, effectiveness, fire resistance, durability, and safety! **3. Board of Appeals (`§113`):** Owner's formal due-process avenue to appeal a code official's **interpretation** (NOT to simply **waive safety**!). The board has **NO authority to waive code requirements**!\n\n## 2. Equipment Identification & Functionality\n- **Formal Modification / Alt-Method Review Packet:** Tracks engineering calculations, UL/listing reports, Fire Code Official signature, and permanent archive ID.\n- **Board of Appeals Determination Log:** Documents exact code section appealed, testimony, findings of fact, and formal ruling.\n\n## 3. Worked Calculations & Practical Examples\n**Worked Alternative-Method Review (`Historic Brick Theater — Low Truss Clearance`):**\n- **Request:** Owner cannot meet standard corridor width at one **1895 granite archway** (`39 in` vs `44 in`) without destroying structural load-bearing arch.\n- **Proposed Equivalency (`§104.10`):** Add **secondary wide exit (`72 in`) 20 ft away**, **upgraded voice-evac alarm**, **full NFPA 13/13R-equivalent sprinkler coverage**, and **lower posted occupant load**.\n- **Proper Path:** Submit **stamped engineering analysis** → **Fire Code Official** reviews equivalency & signs written record (**NEVER verbal field waiver!**).\n\n## 4. Realistic Decision-Making Exercise\nA developer asks you—an FI-II inspector—to **verbally waive a required sprinkler system** on a **3-story wood apartment** because `'it costs too much'`. **Decision Point:** **Decline politely and firmly!** Financial cost **alone** does **NOT** justify reducing life safety, **inspectors cannot verbally waive code**, and **even the Board of Appeals cannot waive requirements**! Point the applicant cleanly to **formal `§104.9 / §104.10` equivalency review** (engineered equivalent protection) or **code interpretation appeal (`§113`)**.\n\n## 5. Interactive Inspection & Emergency Response Scenario\n**FI-II Capstone & Appeals Tribunal:** Complete a final **full-building code review** uniting `Types I–V`, `Firestopping/Dampers`, `Ch. 50 MAQ ×4`, `Multi-Story Reduction`, `Cryo O₂`, `Acceptance Hydro/Interlocks`, and rule on 3 **`Modification / Alt-Method / Appeals`** requests!\n\n## 6. Substantive Practice Questions & Individual Option Rationales (A–D)\n**Q1 (`FI2-M4-L04-Q01`):** Who holds the legal authority under 2021 IFC §104.9 to approve a written modification for individual practical difficulty (provided safety is NOT lessened)?\n- A. The Fire Code Official (in writing, archived permanently — never an informal verbal field waiver) **(Correct)** — *Correct. Requires documented technical equivalency preserving health, life safety, and fire protection.*\n- B. Any inspector verbally at a coffee shop — *Exceeds field inspector authority and creates zero record.*\n- C. The building painter — *No authority.*\n- D. Nobody may ever document alternative methods — *IFC §104.9/§104.10 explicitly provide formal written pathways.*\n**Q2 (`FI2-M4-L04-Q02`):** Under 2021 IFC §113, what is the Board of Appeals PROHIBITED from doing?\n- A. Waiving requirements of the fire code (it reviews true intent/interpretation or equivalent alternatives) **(Correct)** — *Correct. Appeals boards interpret code and equivalency; they cannot simply waive mandatory safety.*\n- B. Holding a formal hearing — *Holding hearings is its core function.*\n- C. Reviewing whether the code official properly interpreted a section — *Core board jurisdiction.*\n- D. Issuing a written determination — *Standard closing output.*\n**Q3 (`FI2-M4-L04-Q03`):** Does 'it costs too much' by itself qualify as an acceptable reason to approve a lower level of fire protection under §104.10?\n- A. No — alternative methods must prove at least EQUIVALENT effectiveness, fire resistance, and life safety **(Correct)** — *Correct. Economic preference alone never permits reducing life safety.*\n- B. Yes — any budget objection deletes all sprinklers — *Dangerously false.*\n- C. Yes, if requested on a sticky note — *Absurd.*\n- D. Yes, on weekends only — *No.*\n\n## 7. Active-Recall Flashcards\n- **Card 1:** **Q:** IFC §104.9 vs §104.10? | **A:** §104.9 = practical-difficulty modification | §104.10 = equivalent alternative material/method.\n- **Card 2:** **Q:** Can Board of Appeals waive code? | **A:** NO — strictly interpretation & equivalency (§113).\n- **Card 3:** **Q:** Cost alone justifies less safety? | **A:** NO — must prove equivalent life/fire safety.\n- **Card 4:** **Q:** MILESTONE ACHIEVED! | **A:** 152/152 CANONICAL LESSONS — ALL 11 ACADEMIES 100% BOUND!\n\n## 8. Detailed Visual & Graphic Specification (SVG/Vector)\nGrand milestone SVG: `FI-II Appeals & Equivalency Flow (§104.9 / §104.10 / §113)` crowned with an **`11/11 ACADEMIES • 152/152 CANONICAL LESSONS BOUND`** ribbon (draft / pending SME).\n\n## 9. Narration-Ready Script & Captions Spec\n- **Target Duration:** 2:30–3:30 | **Format:** WebVTT captions + clean transcript (no synthetic voice claiming SME certification).\n- **Script Hook & Core Beats:** Congratulations — you just completed Fire Inspector II under ICC Exam 67 AND bound all 152 canonical lessons across all eleven academies of The Prevention Desk! Always protect life safety equivalency, document modifications in writing, and honor strict ICC vs. NFPA boundaries.\n\n## 10. Native Mobile Learning & Offline Activity Spec\n- **Offline Package:** Cached Markdown body, SVG diagram bundle, flashcards, and 3-question quiz synced to local SQLite/Career Passport queue.\n- **Mobile Micro-Drill:** Offline `FI-II §104.9/§104.10/§113` reference + `152/152` completion badge!\n\n## 11. Playable LIMITLESS UE 5.8 Scenario & Career Passport Spec\n- **Scenario Hook:** Full FI-II Capstone & Appeals Hearing in LIMITLESS: run multi-story Ch. 50 + smoke-control review, decline verbal sprinkler waiver, and document historic arch equivalency.\n- **Career Passport Binding:** Awards `25 XP` practice credit on completion (`scoredSimulationEligible: false`, local isolated branch only; no live dispatch or scoring certification).\n",
    "practiceItemCount": 10,
    "objectivesState": "SME-passed (Eric, Dec 21, 2026); lesson VERIFIED — Eric passed Dec 23, 2026",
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
    "seatNote": "Practice THIN — 2 core items (fi2-045, fi2-046), both on the appeals route. The appeals body text and the capstone exercise remain ABSENT in the source module, as the package names them; the items do not substitute for them. Recovered-pool seating (Dec 22, 2026, Eric's ruling, form A): the pool of record's canonical practice sample (8 items) rides as the Practice — Recovered Pool group and its first two scenarios close the body — academy-level binding; per-lesson narrowing is PLI's reconcile. The pool's flashcards and checks do not seat under this form. The FI2-M4-L04 appeals & capstone pool body seats at the close of this lesson, as-is, SME pending.",
    "poolPractice": [
      {
        "stem": "[Set 1] Which document inventories hazardous materials by hazard class and quantity per control area?",
        "choices": [
          "HMIS",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "HMIS is required to verify code compliance and defensible enforcement (2021 IFC Ch. 50 — UNVERIFIED).",
        "citation": "2021 IFC Ch. 50",
        "bankId": "FI2-Q01",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What must accompany a sprinkler system impairment exceeding 4 hours in an occupied building?",
        "choices": [
          "Fire watch and impairment tag/notification",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Fire watch and impairment tag/notification is required to verify code compliance and defensible enforcement (2021 IFC 901.7 — UNVERIFIED).",
        "citation": "2021 IFC 901.7",
        "bankId": "FI2-Q02",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] Which test verifies fire pump flow and pressure performance against curve specs?",
        "choices": [
          "Annual/acceptance churn and flow test",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Annual/acceptance churn and flow test is required to verify code compliance and defensible enforcement (2021 IFC 913 — UNVERIFIED).",
        "citation": "2021 IFC 913",
        "bankId": "FI2-Q03",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What is required when a tenant converts a storage room into a 120-person assembly space?",
        "choices": [
          "Change-of-use and egress/system review",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Change-of-use and egress/system review is required to verify code compliance and defensible enforcement (2021 IFC 102 — UNVERIFIED).",
        "citation": "2021 IFC 102",
        "bankId": "FI2-Q04",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] Which device supervises a sprinkler control valve's open position?",
        "choices": [
          "Tamper switch / supervisory circuit",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Tamper switch / supervisory circuit is required to verify code compliance and defensible enforcement (2021 IFC 901.7 — UNVERIFIED).",
        "citation": "2021 IFC 901.7",
        "bankId": "FI2-Q05",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What must be verified on a Type I commercial hood suppression system?",
        "choices": [
          "Nozzle coverage, interlocks, and service tag",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Nozzle coverage, interlocks, and service tag is required to verify code compliance and defensible enforcement (2021 IFC 904 — UNVERIFIED).",
        "citation": "2021 IFC 904",
        "bankId": "FI2-Q06",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] Why are FDC caps and plugs required during inspections?",
        "choices": [
          "Prevent debris, corrosion, and blockages",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Prevent debris, corrosion, and blockages is required to verify code compliance and defensible enforcement (2021 IFC 912 — UNVERIFIED).",
        "citation": "2021 IFC 912",
        "bankId": "FI2-Q07",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "[Set 1] What is the primary purpose of a fire barrier?",
        "choices": [
          "Resist fire and smoke spread between fire areas",
          "Cosmetic signage only",
          "Verbal assurance without records",
          "Deferred to next decade"
        ],
        "key": 0,
        "rationale": "Resist fire and smoke spread between fire areas is required to verify code compliance and defensible enforcement (2021 IBC 707 — UNVERIFIED).",
        "citation": "2021 IBC 707",
        "bankId": "FI2-Q08",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      }
    ]
  }
];

export const FI2_M4_CAPSTONE: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string; origin: string }[] = [
  {
    "stem": "An owner proposes an alternative material and method that is not specifically prescribed by the fire code. Under Section 104.9, the fire code official may approve the alternative where:",
    "choices": [
      "The owner shows the alternative is equivalent to what the code prescribes in quality, strength, effectiveness, fire resistance, durability and safety",
      "The alternative costs less than the prescribed method",
      "The jurisdiction has used the same alternative on a previous project",
      "A registered design professional stamps the proposal, without any showing of equivalence"
    ],
    "key": 0,
    "rationale": "Section 104.9 lets the official approve alternatives not specifically prescribed by the code, but only where the proposed design is satisfactory and complies with the code's intent — and the material, method or work offered is, for the purpose intended, at least the equivalent of what is prescribed in quality, strength, effectiveness, fire resistance, durability and safety. Cost and past practice are not the test; equivalence is.",
    "citation": "2021 IFC §104.9",
    "bankId": "fi2-140",
    "servesObjective": "L03-OBJ-1",
    "origin": "VERBATIM"
  },
  {
    "stem": "An owner shows that a special individual reason makes the strict letter of the fire code impractical in one specific case, and the proposed modification complies with the code's intent and purpose without lessening health, life or fire safety. The fire code official may:",
    "choices": [
      "Waive the requirement for that occupancy class across the jurisdiction",
      "Refer the request to the board of appeals, which alone may modify the code",
      "Grant a modification for that individual case, recording the details of the action in the department's files",
      "Deny the request, because the official has no authority to depart from the strict letter of the code"
    ],
    "key": 2,
    "rationale": "Section 104.8 gives the fire code official authority to grant modifications for individual cases where practical difficulties exist, on the findings the stem recites — a special individual reason, compliance with the code's intent and purpose, and no lessening of health, life and fire safety — with the details of the action recorded and entered in the department files. A modification is case-specific relief; it is not a waiver of the requirement, and it does not belong exclusively to the board of appeals.",
    "citation": "2021 IFC §104.8",
    "bankId": "fi2-135",
    "servesObjective": "L03-OBJ-1",
    "origin": "VERBATIM"
  },
  {
    "stem": "Where the fire code official requires a technical opinion and report to decide a code question, that opinion and report must be provided:",
    "choices": [
      "By the jurisdiction, at the jurisdiction's expense",
      "By the owner or the owner's authorized agent, without charge to the jurisdiction",
      "By the board of appeals, as a condition of any appeal",
      "By the fire code official personally"
    ],
    "key": 1,
    "rationale": "Section 104.7.2 puts the cost of technical assistance on the party whose project raises the question: the owner or agent furnishes the opinion and report, and the jurisdiction is not charged for it.",
    "citation": "2021 IFC §104.7.2",
    "bankId": "fi2-104",
    "servesObjective": "L03-OBJ-2",
    "origin": "VERBATIM"
  },
  {
    "stem": "Under the official-records provision, the fire code official must keep official records of:",
    "choices": [
      "Applications received, permits and certificates issued, fees collected, reports of inspections, and notices and orders issued",
      "Permits and certificates of occupancy only",
      "Records approved for retention by the jurisdiction's attorney only",
      "Records only until the certificate of occupancy is issued"
    ],
    "key": 0,
    "rationale": "Section 104.6 makes the official's file the jurisdiction's memory: applications, permits and certificates, fees, inspection reports, and the notices and orders issued under the code.",
    "citation": "2021 IFC §104.6",
    "bankId": "fi2-103",
    "servesObjective": "L03-OBJ-3",
    "origin": "VERBATIM"
  },
  {
    "stem": "A contractor asks what a section of the fire code means as applied to his project. The authority to render interpretations of the code rests with:",
    "choices": [
      "The board of appeals, in every case",
      "The fire code official, acting in conformance with the intent and purpose of the code",
      "The contractor's design professional",
      "The state fire marshal, exclusively"
    ],
    "key": 1,
    "rationale": "Section 104.2 authorizes the fire code official to render interpretations of the code and to adopt policies and procedures to clarify its application. Those interpretations, policies and procedures must conform to the intent and purpose of the code — the official interprets; the official does not rewrite.",
    "citation": "2021 IFC §104.2",
    "bankId": "fi2-141",
    "servesObjective": "L03-OBJ-3",
    "origin": "VERBATIM"
  },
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
    "bankId": "fi2-045",
    "servesObjective": "APPEALS-111",
    "origin": "VERBATIM"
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
    "bankId": "fi2-046",
    "servesObjective": "APPEALS-111",
    "origin": "VERBATIM"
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
    "bankId": "fi2-049",
    "servesObjective": "BODY-ONLY",
    "origin": "VERBATIM"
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
    "bankId": "fi2-122",
    "servesObjective": "L02-OBJ-3",
    "origin": "VERBATIM"
  },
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
    "bankId": "fi2-010",
    "servesObjective": "L02-OBJ-2",
    "origin": "VERBATIM"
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
    "bankId": "fi2-179",
    "servesObjective": "L02-OBJ-2",
    "origin": "VERBATIM"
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
    "bankId": "fi2-052",
    "servesObjective": "BODY-ONLY",
    "origin": "VERBATIM"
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
    "bankId": "fi2-121",
    "servesObjective": "BODY-ONLY",
    "origin": "VERBATIM"
  },
  {
    "stem": "During a site visit, a property owner proposes an alternate material that is not specifically prescribed by the fire code and asks the Inspector II to approve it verbally on the spot so the project can stay on schedule. What must the Inspector II do?",
    "choices": [
      "Refuse the verbal approval — an Inspector II does not grant verbal field waivers; the proposal follows the written equivalency route",
      "Approve it verbally, provided the inspector notes the approval in the inspection report afterward",
      "Approve it verbally if the material appears equivalent to the prescribed material",
      "Reject the material outright, because alternate materials are prohibited by the fire code"
    ],
    "key": 0,
    "rationale": "Module_04 §4.3 states the rule directly: when a property owner proposes an alternate material or method, an Inspector II does not grant verbal field waivers. The code provides a route for alternates — a written equivalency submittal — but the field conversation is not it.",
    "citation": "2021 IFC §104.9 / §104.10 [UNVERIFIED] as carried in module_04 §4.3 — AUTHORED by Division (Dec 23, 2026) against module_04 §4.3 only; PLI first read owed",
    "bankId": "fi2-m4-cap-01",
    "servesObjective": "L03-OBJ-1",
    "origin": "AUTHORED"
  },
  {
    "stem": "An owner submits a one-page letter stating that a proposed alternate method \"is equivalent to the code\" and asking for approval. Standing alone, why is the submittal incomplete, and what must back it?",
    "choices": [
      "It is complete as filed; a signed owner statement is sufficient backing",
      "It must be backed by engineering analysis, test reports, or a fire-protection engineering evaluation in a written equivalency submittal",
      "It must be accompanied by the manufacturer’s sales literature for the proposed method",
      "It must be notarized and filed with the board of appeals before it can be considered"
    ],
    "key": 1,
    "rationale": "Section 4.3 fixes the backing: a written equivalency submittal backed by engineering analysis, test reports, or a fire-protection engineering evaluation. An unsupported assertion of equivalence is the verbal waiver in written dress.",
    "citation": "2021 IFC §104.9 / §104.10 [UNVERIFIED] as carried in module_04 §4.3 — AUTHORED by Division (Dec 23, 2026) against module_04 §4.3 only; PLI first read owed",
    "bankId": "fi2-m4-cap-02",
    "servesObjective": "L03-OBJ-2",
    "origin": "AUTHORED"
  },
  {
    "stem": "A complete written equivalency submittal for an alternate method has been received and reviewed. Who grants the formal approval, and in what form?",
    "choices": [
      "The Inspector II, by signing the inspection record at the next site visit",
      "The Fire Code Official, by formal written approval",
      "The board of appeals, in every case, at a public hearing",
      "The plans examiner, by an informal email to the applicant"
    ],
    "key": 1,
    "rationale": "The submittal is routed to the Fire Code Official for formal written approval (§4.3). The Inspector II’s role is to require the submittal and route it — the approval is the Fire Code Official’s, and it is written.",
    "citation": "2021 IFC §104.9 / §104.10 [UNVERIFIED] as carried in module_04 §4.3 — AUTHORED by Division (Dec 23, 2026) against module_04 §4.3 only; PLI first read owed",
    "bankId": "fi2-m4-cap-03",
    "servesObjective": "L03-OBJ-3",
    "origin": "AUTHORED"
  },
  {
    "stem": "After the Fire Code Official issues a determination on an alternate-methods submittal, what record duty attaches to the determination?",
    "choices": [
      "Only the approval letter is filed; the underlying submittal may be discarded",
      "Full audit traceability of the determination must be preserved",
      "The determination is recorded only where the proposal was denied",
      "The inspector keeps the determination in personal working notes until the project closes"
    ],
    "key": 1,
    "rationale": "Section 4.3 closes the route with the record: the determination is preserved with full audit traceability — the submittal, its backing, and the written approval together form the auditable chain.",
    "citation": "2021 IFC §104.9 / §104.10 [UNVERIFIED] as carried in module_04 §4.3 — AUTHORED by Division (Dec 23, 2026) against module_04 §4.3 only; PLI first read owed",
    "bankId": "fi2-m4-cap-04",
    "servesObjective": "L03-OBJ-3",
    "origin": "AUTHORED"
  },
  {
    "stem": "While witnessing acceptance testing, the installing contractor asks the Inspector II to accept a substituted component that is not the prescribed one, so the test can be signed off that day. What is the correct course?",
    "choices": [
      "Witness the test and sign off, noting the substitution as approved on the test certificate",
      "Give a verbal field waiver for this test only, and require paperwork afterward",
      "Refuse the field approval — the substitution is an alternate-material/method proposal and follows the written equivalency route to the Fire Code Official; it is not approved as part of the witnessing",
      "Cancel the acceptance permanently, because a substitution request voids the installation"
    ],
    "key": 2,
    "rationale": "The setting does not change the rule: an Inspector II does not grant verbal field waivers (§4.3). A substituted component is a proposed alternate material or method; it requires a written equivalency submittal routed to the Fire Code Official for formal written approval, and the witnessing role confers no approval authority over it.",
    "citation": "2021 IFC §104.9 / §104.10 [UNVERIFIED] as carried in module_04 §4.3 — AUTHORED by Division (Dec 23, 2026) against module_04 §4.3 only; PLI first read owed",
    "bankId": "fi2-m4-cap-05",
    "servesObjective": "L03-OBJ-1",
    "origin": "AUTHORED"
  }
];
