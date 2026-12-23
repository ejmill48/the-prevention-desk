// FI-II Module 3 journey slice — bodies from Division custody
// (hidden_files/journey-slice-fi2-m3, module pin MATCH, Dec 21, 2026).
// Objectives: Division draft, PLI PASS, Eric SME PASS Dec 21, 2026 21:09 PST
// (objectives). LESSONS: VERIFIED-COMPLETE Dec 22, 2026 — PLI 402nd cure
// re-grade PASS ×3 (cured set 825af1b8…/dd0d2fd0…/4ce0baf9…, §5004.2.2.3
// containment cure in L03) + Eric lesson-grain SME pass Dec 22, 2026
// 16:12 PST. Estate count 9/152. Record: FI2-M3 PROMOTION - PLI RECORD
// 9 OF 152 (PLI) - 2026-12-22.md.
// Assessment sets seated as graded Dec 22, 2026 (PLI 404th): L01 14/15
// (4b73ba6f…) · L02 8/15 (6729a937…) · L03 15/15 (245a01e2…), shortfalls
// standing as graded, scoredSimulationEligible: false.
export const FI2_M3_LESSONS = [
 {
  "id": "FI2-M3-L01",
  "title": "2021 IFC Ch. 50 Hazard Classes & MAQ Tables",
  "body": "# ICC Fire Inspector II Flagship Academy — Module 3: Hazardous Materials Control Areas & MAQ Thresholds\n\n**Pinned Code Authority:** 2021 International Fire Code (IFC) Chapter 50 & 2021 International Building Code (IBC) Chapters 3–4 — strictly separated from NFPA standards.\n\n---\n\n## 3.1 The Control Area Concept\nA **control area** is a building space bounded by fire-resistance-rated barriers and horizontal assemblies (`2021 IFC Sec. 5003.8.3 / IBC Sec. 414.2 [UNVERIFIED]`) in which hazardous materials may be stored, dispensed, or used up to the **Maximum Allowable Quantity (MAQ)** without reclassifying the building into a **Group H (High-Hazard)** occupancy.\n\n",
  "practiceItemCount": 14,
  "objectivesState": "Objectives SME-passed (Eric, Dec 21, 2026) · lesson VERIFIED-COMPLETE (PLI cure re-grade PASS, 402nd + Eric lesson-grain SME pass, Dec 22, 2026)",
  "objectives": [
   "Define a control area and state its function in an inspection: a building space bounded by fire-resistance-rated barriers and horizontal assemblies (§5003.8.3 / IBC §414.2 [UNVERIFIED]) in which hazardous materials may be stored, dispensed, or used up to the Maximum Allowable Quantity (MAQ) without reclassifying the building into a Group H occupancy.",
   "Pull the base MAQ for a material from the MAQ table (Table 5003.1.1(1) [UNVERIFIED]) by its exact hazard class (e.g., Class IB/IC flammable liquids, corrosives, oxidizers) and physical state — storage vs. use-closed vs. use-open — naming the table line used; the method is the objective, and no table numeral is asserted as verified.",
   "Audit the aggregate quantity of each hazard class inside a single control area as the unit of comparison against that class's MAQ, before any modifier is considered."
  ],
  "quizItems": [
   {
    "stem": "Control areas — the bounded spaces within a building where hazardous materials are stored and used in quantities not exceeding the MAQs — must be separated from each other and from the rest of the building by fire barriers or horizontal assemblies with a fire-resistance rating of not less than:",
    "choices": [
     "1 hour",
     "30 minutes",
     "2 hours",
     "3 hours"
    ],
    "key": 0,
    "rationale": "One-hour separation is the baseline construction requirement that makes the control-area concept work: each control area gets its own MAQ allowance because the areas are compartmented from one another.",
    "bankId": "fi2-032",
    "servesObjective": "OBJ-1",
    "citation": "2021 IFC §5003.8.3"
   },
   {
    "stem": "Before any increases allowed by the table's footnotes (sprinklers, approved storage cabinets, and similar), the base maximum allowable quantity for storage of Class IB flammable liquids in closed containers is ______ per control area.",
    "choices": [
     "30 gallons",
     "60 gallons",
     "240 gallons",
     "120 gallons"
    ],
    "key": 3,
    "rationale": "The MAQ table gives Class IB and IC liquids a 120-gallon storage quantity per control area; Class IA is limited to 30 gallons. Exceeding the MAQ is what pushes a building (or portion of it) toward Group H classification or requires additional control areas.",
    "bankId": "fi2-031",
    "servesObjective": "OBJ-2",
    "citation": "2021 IFC Table 5003.1.1"
   },
   {
    "stem": "A tenant's control area stores and uses flammable liquids in quantities above the maximum allowable quantity per control area, and none of the code's exceptions or increases apply. How must that portion of the building be treated?",
    "choices": [
     "It may remain in its current occupancy if a hazardous materials operational permit is obtained",
     "It is permitted as long as the total building inventory stays below the aggregate limits for the occupancy",
     "It must be classified as a Group H occupancy and comply with the requirements for that occupancy",
     "It must be reclassified as an incidental use and separated by a 1-hour fire barrier"
    ],
    "key": 2,
    "rationale": "Quantities of hazardous materials exceeding the maximum allowable quantity per control area drive the classification: the area is a Group H occupancy, with the construction, protection, and operational requirements that follow — a permit alone does not cure an exceedance.",
    "bankId": "fi2-draft-001",
    "servesObjective": "OBJ-1",
    "citation": "2021 IBC §307.1; 2021 IFC §5003.1"
   }
  ],
  "flashcards": [
   {
    "front": "At the first story above grade plane, the maximum number of control areas permitted in a building is:",
    "back": "Four — Table 5003.8.3.2 carries two separate limits: a percentage column, which caps the share of the maximum allowable quantity by floor, and a number column, which caps how many control areas may exist on a floor. At the first story above grade plane, the number column allows four."
   },
   {
    "front": "A control area is located on the third story above grade plane. Under Table 5003.8.3.2, the maximum percentage of the maximum allowable quantity permitted per control area at that floor level is:",
    "back": "50 percent — Table 5003.8.3.2 steps the allowance down as control areas rise: 100 percent of the maximum allowable quantity per control area at the first story above grade plane, 75 percent at the second, and 50 percent at the third, where two control areas are permitted per floor behind 1-hour fire barriers. The 12.5 percent figure belongs to the fourth through sixth stories. The +69 set keyed the table's first-story control-area count; this item keys a different row and a different column of the same table."
   },
   {
    "front": "Unless otherwise exempted by the fire code official, visible hazard identification signs as specified in NFPA 704 must be placed:",
    "back": "On stationary containers and aboveground tanks, and at entrances to locations where hazardous materials are stored, dispensed, used or handled in quantities requiring a permit — Section 5003.5 fixes the sign seats: the stationary containers and aboveground tanks themselves, plus the entrances to locations holding permit quantities. Individual packages are handled by the marking rule in the next section."
   },
   {
    "front": "Rooms or cabinets containing compressed gases must be conspicuously labeled:",
    "back": "\"COMPRESSED GAS\" — Section 5003.5.1 requires individual containers, cartons and packages to be conspicuously marked or labeled, and gives rooms and cabinets containing compressed gases their own fixed label: COMPRESSED GAS."
   },
   {
    "front": "Hazard identification signs and markings required by Sections 5003.5 and 5003.5.1 must:",
    "back": "Not be obscured or removed, be durable, and be in English as a primary language or in symbols allowed by the code — Section 5003.6 keeps required signs working: they must not be obscured or removed, must be durable, and their size, color and lettering must be approved."
   },
   {
    "front": "An indoor hazardous materials storage area is provided with mechanical exhaust ventilation. The ventilation rate must be not less than:",
    "back": "1 cubic foot per minute per square foot of floor area over the storage area — Section 5004.3.1 sets the mechanical ventilation rate at not less than 1 cubic foot per minute per square foot of floor area over the storage area, and the system must operate continuously or by an alternative approved design. The rate is figured on floor area — not on room volume, which is what an air-changes measure would use, and not on storage frontage."
   }
  ],
  "bankItems": [
   {
    "stem": "A designer is working out how much flammable liquid a sprinklered control area may hold and asks you about the increases built into the maximum allowable quantity table's footnotes. Which statement is correct?",
    "choices": [
     "The tabulated quantities may be increased 100 percent where the building is sprinklered throughout, and by a further 100 percent for liquids stored in approved storage cabinets or day boxes",
     "The tabulated quantities may be doubled exactly once, for sprinkler protection only; storing liquids in approved cabinets or day boxes, however listed, does not change the allowance in any amount",
     "The footnotes allow a 50 percent increase where the building is sprinklered throughout and a further 25 percent increase for liquids in approved cabinets, so the two increases together reach 75 percent",
     "No increases of any kind are permitted under the table's footnotes; the tabulated quantity for a control area is an absolute ceiling in every case, sprinklered or not, cabinet or not"
    ],
    "key": 0,
    "rationale": "The MAQ table's footnotes allow the tabulated quantities to be increased 100 percent for full sprinkler protection and by another 100 percent for liquids in approved storage cabinets or day boxes — the two increases stack, which is the calculation reviewers most often have to walk a designer through.",
    "bankId": "fi2-draft-002",
    "servesObjective": "OBJ-2",
    "citation": "2021 IFC Table 5003.1.1(1), footnotes a and b"
   },
   {
    "stem": "Inside a storage room you find drums of an oxidizer staged directly against drums of a flammable liquid. Beyond citing the quantities, what arrangement does the code require for incompatible materials stored in the same area?",
    "choices": [
     "They may share the area freely, in direct contact, provided each material individually stays below its own maximum allowable quantity for the control area",
     "They must be segregated — by a noncombustible barrier, by the prescribed separation distance, or in separate approved cabinets or rooms",
     "They must be separated only by open aisle space — at least 4 feet of it, kept clear at all times — between the two groups of drums, with nothing else required",
     "They must be relocated out of the room into entirely separate buildings; no arrangement of barriers, distances, or cabinets inside one room is ever permitted for incompatible materials"
    ],
    "key": 1,
    "rationale": "Incompatible materials in storage and use must be segregated so an incident involving one cannot draw in the other — accomplished by a noncombustible partition, by the prescribed horizontal separation distance (20 feet), or by storing them in separate approved cabinets or rooms.",
    "bankId": "fi2-draft-003",
    "servesObjective": "OBJ-3",
    "citation": "2021 IFC §5003.9.8"
   },
   {
    "stem": "A facility manager has filed the hazardous materials inventory statement and asks what else the code official can require for a complex operation. What is the hazardous materials management plan, and how does it differ from the inventory statement?",
    "choices": [
     "It is the same document as the inventory statement under a second name — one filing carrying two titles — so filing either one with the code official satisfies both requirements, and facilities use the terms interchangeably",
     "It replaces the inventory statement whenever the facility's quantities of any material exceed the maximum allowable quantity, so that above the threshold only the management plan is filed — and kept current — and the inventory statement falls away",
     "It is a separate plan the code official may require, setting out how the materials will be stored, handled, and managed — procedures, training, and emergency arrangements — while the inventory statement reports what is on site, where, and how much",
     "It is a federal EPA filing under the emergency planning statutes that the fire code official merely collects — and forwards — on the agency's behalf, and its contents are set by federal form rather than by the fire code"
    ],
    "key": 2,
    "rationale": "The HMIS is data — each material, its hazard class, where it is stored and used, and in what quantity. The HMMP is the operating plan the fire code official may additionally require for a facility: the management, handling, training, and emergency procedures that show the inventory will be run safely.",
    "bankId": "fi2-draft-006",
    "servesObjective": "OBJ-3",
    "citation": "2021 IFC §5001.5 (hazardous materials management plan and inventory statement)"
   },
   {
    "stem": "Spill control is required in rooms, buildings or areas used for the storage of hazardous material liquids where an individual vessel has a capacity of more than ______ or the aggregate capacity of multiple vessels exceeds ______.",
    "choices": [
     "30 gallons; 500 gallons",
     "55 gallons; 100 gallons",
     "120 gallons; 1,000 gallons",
     "55 gallons; 1,000 gallons"
    ],
    "key": 3,
    "rationale": "Section 5004.2.1 trips spill control on either measure: a single vessel over 55 gallons, or an aggregate over 1,000 gallons. The floors must then contain a spill from the largest single vessel.",
    "bankId": "fi2-078",
    "servesObjective": "OBJ-3",
    "citation": "2021 IFC §5004.2.1"
   },
   {
    "stem": "An unauthorized discharge of hazardous materials occurs at a facility. The person, firm or corporation responsible for the discharge must:",
    "choices": [
     "Notify the jurisdiction within 30 days and await its direction",
     "Remedy the discharge only where the jurisdiction shares the cost",
     "Contain the discharge; remediation is the jurisdiction's responsibility",
     "Institute and complete all actions necessary to remedy the effects of the discharge, at no cost to the jurisdiction"
    ],
    "key": 3,
    "rationale": "The discharge rule puts the whole remedy on the responsible party — sudden or gradual, the actions necessary to remedy the effects are theirs to institute and complete, and the jurisdiction bears none of the cost.",
    "bankId": "fi2-082",
    "servesObjective": "OBJ-3",
    "citation": "2021 IFC §5003.3"
   }
  ],
  "seatNote": "Assessment set seated as graded (PLI 404th, Dec 22, 2026): 14 of 15 — quiz 3 · flashcards 6 · bank draft 5. The 15th slot stands empty and is not backfilled: it completes only when a CONDITIONAL item passes PLI's well-queue read. Practice only — scoredSimulationEligible: false."
 },
 {
  "id": "FI2-M3-L02",
  "title": "Control Area Aggregation, Cabinet/Sprinkler Modifiers & Group H Triggers",
  "body": "## 3.2 MAQ Computation & Modifiers\nFor each hazard class (such as Class IB/IC flammable liquids, corrosives, or oxidizers), inspectors audit aggregate quantities inside a single control area:\n- **Base MAQ:** Pulled from `2021 IFC Table 5003.1.1(1) [UNVERIFIED]` for the exact hazard class and physical state (storage vs. use-closed vs. use-open).\n- **Approved Increases (Concept — verify exact footnotes `d` and `e` in `2021 IFC Table 5003.1.1(1) [UNVERIFIED]`):**\n  - Automatic sprinkler protection meeting adopted criteria may permit a **100% increase (×2)** for eligible materials.\n  - Storage inside approved flammable liquid storage cabinets, exhausted enclosures, or listed gas cabinets may permit a **100% increase (×2)**; where both apply and are allowed by footnote, the combined factor is **×4**.\n- **Floor-Level Reductions:** Above or below grade, both the permitted number of control areas and the percentage of MAQ per control area step down progressively (`2021 IFC Table 5003.8.3.2 [UNVERIFIED]`).\n\n### Worked Example 3A — Industrial Coatings Room (Side D Control Area Audit)\nA ground-floor industrial tenant stores **185 gallons** of Class IB/IC solvent-based coatings in sealed 5-gallon steel pails inside an open pallet rack on Side D. Assume an illustrative base storage MAQ of **60 gallons** (`[UNVERIFIED — verify exact Table 5003.1.1(1) line for Class IB vs IC combination]`) in a fully sprinklered building:\n1. **Current Condition (Sprinklered, NO approved flammable cabinets):**\n   - Adjusted MAQ = `60 gal × 2.0 =` **120.0 gallons**.\n   - Utilization = `185 ÷ 120 × 100 =` **154.17%** (`EXCEEDS MAQ by 65 gallons`).\n   - **Code Implication:** Triggers **Group H** requirements unless brought within control-area compliance.\n2. **Compliant Mitigation Path A — Approved Flammable Liquid Cabinets:**\n   - Moving containers into listed flammable storage cabinets (where footnote permits cumulative increase): Adjusted MAQ = `60 gal × 2.0 × 2.0 =` **240.0 gallons**.\n   - Utilization = `185 ÷ 240 × 100 =` **77.08%** (`COMPLIANT` within single ground-floor control area, provided incompatible oxidizers/corrosives are properly separated).\n3. **Compliant Mitigation Path B — Inventory Reduction or Second Rated Control Area:**\n   - Reduce on-site Class IB/IC stock to $\\le 120$ gallons, OR divide inventory across two properly fire-barrier-separated control areas on the ground floor (`[UNVERIFIED — verify 1-hour barrier rating under Table 5003.8.3.2]`).\n\n",
  "practiceItemCount": 8,
  "objectivesState": "Objectives SME-passed (Eric, Dec 21, 2026) · lesson VERIFIED-COMPLETE (PLI cure re-grade PASS, 402nd + Eric lesson-grain SME pass, Dec 22, 2026)",
  "objectives": [
   "Apply the approved-increase method in the body's order: determine whether automatic sprinkler protection meeting adopted criteria applies, whether storage sits inside approved flammable liquid storage cabinets, exhausted enclosures, or listed gas cabinets, and combine the increases only where the table footnotes permit (footnotes d/e [UNVERIFIED]); then apply the floor-level step-downs — above or below grade, both the permitted number of control areas and the percentage of MAQ per control area reduce progressively (Table 5003.8.3.2 [UNVERIFIED]). The factors and percentages are the body's stated form [UNVERIFIED]; the objective is the method and its order, not any factor asserted as verified.",
   "Compute utilization for a worked inventory in the body's Example 3A form — aggregate quantity ÷ adjusted MAQ × 100 — and judge whether the condition exceeds the adjusted MAQ, using the example's own figures labeled as the body labels them: 185 gal of Class IB/IC coatings against an illustrative 60-gal base [UNVERIFIED — not a table value].",
   "Formulate the compliant paths when an audit exceeds the adjusted MAQ, in the body's form: move containers into listed flammable storage cabinets where the footnote permits the cumulative increase (Path A), or reduce on-site stock to within the adjusted MAQ, or divide the inventory across properly fire-barrier-separated control areas (Path B) — and state the consequence of remaining over: Group H requirements trigger unless the condition is brought within control-area compliance."
  ],
  "quizItems": [
   {
    "stem": "A laboratory tenant wants to store hazardous materials in a control area on the fifth floor of a sprinklered building. Under Table 414.2.2, the maximum quantity permitted in that control area, as a percentage of the maximum allowable quantity per control area from Tables 307.1(1) and (2), is:",
    "choices": [
     "100 percent",
     "75 percent",
     "50 percent",
     "12.5 percent"
    ],
    "key": 3,
    "rationale": "The control-area ladder prices the valve by floor level: 100 percent at grade, 75 on floor 2, 50 on floor 3, then the steep drop to 12.5 percent on floors 4 through 6, and 5 percent above that — with control areas per floor and separation ratings shrinking and growing to match (two areas and 2-hour separation at the fifth floor).",
    "bankId": "fi2-ibc-004",
    "servesObjective": "OBJ-1",
    "citation": "2021 IBC Table 414.2.2 (control area quantities and separations)"
   },
   {
    "stem": "Control areas on adjacent floors must be separated from each other, and the floor assembly of a control area — including its supporting construction — is required by §414.2.4 to be rated not less than:",
    "choices": [
     "1 hour in all cases",
     "2 hours, with a 1-hour exception in Types II-A, III-A and V-A (and IV) where the building is sprinklered throughout and not more than three stories above grade plane",
     "3 hours",
     "The rating of Table 601 for the construction type"
    ],
    "key": 1,
    "rationale": "The base rule is 2 hours for the control area's floor assembly and its supports — the assembly that keeps one floor's MAQ event from becoming the next floor's. The 1-hour exception is narrow: listed construction types, sprinklered throughout, three stories or fewer above grade plane.",
    "bankId": "fi2-ibc-016",
    "servesObjective": "OBJ-3",
    "citation": "2021 IBC §414.2.4 (control areas, construction)"
   },
   {
    "stem": "An automatic sprinkler system is required in a Group A-2 (restaurant/banquet) fire area when the fire area exceeds ______ square feet, or when the occupant load is ______ or more.",
    "choices": [
     "12,000 sq ft / 300 occupants",
     "5,000 sq ft / 300 occupants",
     "12,000 sq ft / 100 occupants",
     "5,000 sq ft / 100 occupants"
    ],
    "key": 3,
    "rationale": "Group A-2 has the lowest sprinkler trigger of the assembly groups: 5,000 square feet or 100 occupants (a fire area located on a floor other than the level of exit discharge is a third trigger). The 12,000/300 pair belongs to Groups A-1, A-3, and A-4 — the classic mix-up.",
    "bankId": "fi2-004",
    "servesObjective": "OBJ-1",
    "citation": "2021 IFC §903.2.1.2"
   }
  ],
  "flashcards": [],
  "bankItems": [
   {
    "stem": "An automatic sprinkler system must be provided throughout a Group E (educational) fire area where the fire area exceeds:",
    "choices": [
     "5,000 square feet",
     "12,000 square feet",
     "10,000 square feet",
     "20,000 square feet"
    ],
    "key": 1,
    "rationale": "The Group E threshold is 12,000 square feet (a fire area located below the level of exit discharge is the other trigger). Keep it separate from the A-2 threshold of 5,000 square feet.",
    "bankId": "fi2-005",
    "servesObjective": "OBJ-1",
    "citation": "2021 IFC §903.2.3"
   },
   {
    "stem": "An automatic sprinkler system is required throughout a Group A-1 fire area where the fire area exceeds:",
    "choices": [
     "12,000 square feet",
     "5,000 square feet",
     "24,000 square feet",
     "50,000 square feet"
    ],
    "key": 0,
    "rationale": "Section 903.2.1.1 lists four Group A-1 sprinkler triggers; a fire area exceeding 12,000 square feet is one of them. The 5,000-square-foot figure is the Group A-2 fire-area trigger, and 24,000 square feet belongs to the factory and storage triggers.",
    "bankId": "fi2-051",
    "servesObjective": "OBJ-1",
    "citation": "2021 IFC §903.2.1.1"
   },
   {
    "stem": "An automatic sprinkler system is required in a Group F-2 fire area where the fire area exceeds:",
    "choices": [
     "12,000 square feet",
     "5,000 square feet",
     "48,000 square feet",
     "24,000 square feet"
    ],
    "key": 3,
    "rationale": "Group F-2 is the code's lightest factory category, and its single sprinkler trigger is a fire area exceeding 24,000 square feet. The 12,000-square-foot figure is the general Group S-1 fire-area trigger.",
    "bankId": "fi2-054",
    "servesObjective": "OBJ-1",
    "citation": "2021 IFC §903.2.5"
   },
   {
    "stem": "An automatic sprinkler system is required throughout a Group S-1 fire area used for the storage of commercial motor vehicles where that fire area exceeds:",
    "choices": [
     "5,000 square feet",
     "12,000 square feet",
     "24,000 square feet",
     "2,500 square feet"
    ],
    "key": 0,
    "rationale": "Section 903.2.9 carries four Group S-1 triggers; the commercial motor vehicle storage trigger trips at a fire area over 5,000 square feet, well below the 12,000-square-foot general S-1 fire-area trigger.",
    "bankId": "fi2-055",
    "servesObjective": "OBJ-1",
    "citation": "2021 IFC §903.2.9"
   },
   {
    "stem": "An automatic sprinkler system is required throughout a Group A-3 fire area where the fire area exceeds ______ or the occupant load of the fire area is ______ or more.",
    "choices": [
     "5,000 square feet; 100",
     "9,000 square feet; 200",
     "12,000 square feet; 300",
     "20,000 square feet; 500"
    ],
    "key": 2,
    "rationale": "Section 903.2.1.3 sets the A-3 triggers at a fire area over 12,000 square feet or an occupant load of 300 or more (the section also reaches A-3 areas on floors other than the level of exit discharge and areas used as exhibition/display). Assembly occupancies concentrate people; the thresholds bring suppression in before the crowd and the fire area both get large.",
    "bankId": "fi2-178",
    "servesObjective": "OBJ-1",
    "citation": "2021 IFC §903.2.1.3"
   }
  ],
  "seatNote": "Assessment set seated as graded (PLI 404th, Dec 22, 2026): 8 of 15 — quiz 3 · flashcards 0 · bank draft 5. The core items ride at §903.2.x prerequisite grain, flagged as graded; flashcards stand at 0 — cross-form reuse was refused at grade and is not manufactured here. The shortfall completes by author-new after the governing well loci return. Practice only — scoredSimulationEligible: false."
 },
 {
  "id": "FI2-M3-L03",
  "title": "Secondary Containment, Ventilation & Incompatible Separation",
  "body": "## 3.3 Mandatory Companion Field Checks\n- **Safety Data Sheets (SDS):** Current SDS binder or immediate digital access available for all stored chemicals (`2021 IFC Sec. 5003.4 [UNVERIFIED]`).\n- **Incompatible Materials:** Separate acids from bases, oxidizers from flammables, and water-reactives from wet-pipe areas by approved distance, noncombustible partitions, or separate cabinets (`2021 IFC Sec. 5003.9.8 [UNVERIFIED]`).\n- **Spill Control & Secondary Containment:** Verify berms, diked pallets, or recessed floors where individual container or aggregate liquid quantities trigger spill/containment rules (`2021 IFC Sec. 5004.2 [UNVERIFIED]`).\n",
  "practiceItemCount": 15,
  "objectivesState": "Objectives SME-passed (Eric, Dec 21, 2026) · lesson VERIFIED-COMPLETE (PLI cure re-grade PASS, 402nd + Eric lesson-grain SME pass, Dec 22, 2026)",
  "objectives": [
   "Verify that a current SDS binder or immediate digital access is available for every chemical stored in the control area (§5003.4 [UNVERIFIED]).",
   "Separate incompatible materials by an approved means the body names — approved distance, noncombustible partitions, or separate cabinets (§5003.9.8 [UNVERIFIED]) — across the body's named pairs: acids from bases, oxidizers from flammables, and water-reactives from wet-pipe areas.",
   "Verify spill control and secondary containment — berms, diked pallets, or recessed floors (§5004.2 [UNVERIFIED]) — where individual container or aggregate liquid quantities trigger the containment rules; the trigger thresholds themselves are not stated in the body and stand PENDING (gap note below).",
   "Verify mechanical exhaust ventilation where hazardous materials are stored or used and the body requires it (§5004.3 [UNVERIFIED]): continuous exhaust at a minimum of 1 cfm/ft², with exhaust pickups positioned within 12 in of the floor to capture heavier-than-air vapors — confirmed in the field by an anemometer or capture-hood flow check; ceiling-only exhaust does not meet the low-level pickup the body names."
  ],
  "quizItems": [
   {
    "stem": "Under 2021 IFC §5004.2.2.3, as the lesson body carries it, secondary containment for a hazardous-liquid storage area must be sized to contain:",
    "choices": [
     "10 percent of the aggregate volume stored, or 100 percent of the largest vessel, whichever is greater",
     "A spill from the largest individual vessel, plus a 20-minute discharge of fire protection water",
     "25 percent of the aggregate volume stored",
     "The full aggregate volume of every container in the room"
    ],
    "key": 1,
    "rationale": "The cured §5004.2.2.3 form sizes containment on the largest individual vessel's spill plus 20 minutes of fire protection water discharge. Aggregate-percentage sizing is the pre-cure form the cure struck (commonErrors limb 1).",
    "bankId": "DRAFT-FI2M3L03-Q01",
    "servesObjective": "OBJ-3",
    "citation": "2021 IFC §5004.2.2.3 (cured form, as read by PLI at primary text, Dec 22, 2026; carried in the cured body)"
   },
   {
    "stem": "Which of the following is NOT one of the approved means of separating incompatible materials named in the lesson body (§5003.9.8)?",
    "choices": [
     "Separation by at least 20 ft",
     "A noncombustible partition extending at least 18 in above and beyond the stored materials",
     "Separate approved cabinets or sumps",
     "A painted floor line marking the boundary between the two materials"
    ],
    "key": 3,
    "rationale": "The body names three means: at least 20 ft, a noncombustible partition extending at least 18 in above and beyond, or separate approved cabinets or sumps. A painted line is not among them.",
    "bankId": "DRAFT-FI2M3L03-Q02",
    "servesObjective": "OBJ-2",
    "citation": "2021 IFC §5003.9.8 (PLI-sustained locus, Batch 4 / Dec 20 verdicts; as carried in the cured body)"
   },
   {
    "stem": "For heavier-than-air vapors, the lesson body's ventilation section (§5004.3) requires mechanical exhaust pickups positioned:",
    "choices": [
     "Within 12 in of the floor",
     "At ceiling level, above the stored materials",
     "At breathing-zone height, about 5 ft above the floor",
     "Outside the room, at the exhaust discharge point"
    ],
    "key": 0,
    "rationale": "Pickups sit within 12 in of the floor to capture heavier-than-air vapors where they accumulate; ceiling-only exhaust is the deficiency the body's scenario and commonErrors name.",
    "bankId": "DRAFT-FI2M3L03-Q03",
    "servesObjective": "OBJ-4",
    "citation": "2021 IFC §5004.3 (as carried in the cured body; UNVERIFIED beyond PLI's read)",
    "bodyOnly": "Ventilation — seats against FI2-M3-L03#OBJ-4 (SME-passed by Eric, Dec 22, 2026; PLI 405th draft PASS)"
   }
  ],
  "flashcards": [
   {
    "front": "What SDS access must be available for every chemical stored in a control area?",
    "back": "A current SDS binder or immediate digital access (§5003.4)."
   },
   {
    "front": "What two components size secondary containment under §5004.2.2.3?",
    "back": "A spill from the largest individual vessel, PLUS a 20-minute discharge of fire protection water."
   },
   {
    "front": "What is the minimum separation distance between incompatible materials stored without a partition or separate cabinets/sumps?",
    "back": "At least 20 ft (§5003.9.8)."
   },
   {
    "front": "How far must a noncombustible partition extend above and beyond stored incompatible materials?",
    "back": "At least 18 in above and beyond the stored materials (§5003.9.8)."
   },
   {
    "front": "What minimum continuous mechanical exhaust rate does the body state where ventilation is required (§5004.3)?",
    "back": "1 cfm per square foot of floor area, continuous.",
    "bodyOnly": "Ventilation — seats against FI2-M3-L03#OBJ-4 (SME-passed by Eric, Dec 22, 2026; PLI 405th draft PASS)"
   },
   {
    "front": "In the worked example (4 x 55-gal drums + 1 x 275-gal tote), which vessel drives the containment calculation?",
    "back": "The 275-gal tote — the largest individual vessel. The 495-gal aggregate is inventory context only and plays no part in the §5004.2.2.3 rule."
   }
  ],
  "bankItems": [
   {
    "stem": "In a chemical room, concentrated nitric acid sits directly beside sodium hydroxide drums on a single shared 60-gal spill pallet. The separation violation, as the lesson body frames it, is:",
    "choices": [
     "The pallet is too small for the number of drums on it",
     "The two chemicals are compatible, so no violation exists",
     "Incompatible chemicals are mixed on one shared sump without at least 20 ft separation, a noncombustible partition extending at least 18 in above and beyond, or dedicated cabinets/sumps",
     "The drums are stored indoors rather than outdoors"
    ],
    "key": 2,
    "rationale": "Acid beside base on one shared sump risks a violent acid-base reaction if both leak; the body names this as violation (1) and (2) of its scenario — no 20 ft, no qualifying partition, no separate cabinets/sumps.",
    "bankId": "DRAFT-FI2M3L03-B01",
    "servesObjective": "OBJ-2",
    "citation": "2021 IFC §5003.9.8 (PLI-sustained locus, Batch 4 / Dec 20 verdicts; as carried in the cured body)"
   },
   {
    "stem": "The same chemical room is served by a ceiling exhaust fan only, over drums whose vapors are heavier than air. The ventilation deficiency is:",
    "choices": [
     "The fan exhausts too much air for a room of this size",
     "There is no exhaust pickup within 12 in of the floor, so heavier-than-air vapors are not captured at the level where they accumulate",
     "Exhaust ventilation is not permitted in chemical storage rooms",
     "The exhaust must be intermittent rather than continuous"
    ],
    "key": 1,
    "rationale": "The body requires pickups within 12 in of the floor for heavier-than-air vapors, at a minimum of 1 cfm/ft2 continuous; ceiling-only exhaust is the named deficiency (scenario violation (3); commonErrors limb 2).",
    "bankId": "DRAFT-FI2M3L03-B02",
    "servesObjective": "OBJ-4",
    "citation": "2021 IFC §5004.3 (as carried in the cured body; UNVERIFIED beyond PLI's read)",
    "bodyOnly": "Ventilation — seats against FI2-M3-L03#OBJ-4 (SME-passed by Eric, Dec 22, 2026; PLI 405th draft PASS)"
   },
   {
    "stem": "For the body's worked example — 4 x 55-gal drums plus 1 x 275-gal tote — the required secondary containment is:",
    "choices": [
     "49.5 gal, being 10 percent of the 495-gal aggregate",
     "495 gal, the full aggregate volume stored",
     "275 gal exactly, with no water component",
     "A spill from the largest individual vessel (275 gal) plus a 20-minute discharge of fire protection water; the water volume is not computed because the source states no design flow rate"
    ],
    "key": 3,
    "rationale": "Aggregate (4 x 55) + 275 = 495 gal is inventory context only. The rule keys on the largest individual vessel (275 gal) plus 20 minutes of fire protection water, whose volume the body deliberately does not compute.",
    "bankId": "DRAFT-FI2M3L03-B03",
    "servesObjective": "OBJ-3",
    "citation": "2021 IFC §5004.2.2.3 (cured form, as read by PLI at primary text, Dec 22, 2026; carried in the cured body)"
   },
   {
    "stem": "An inspector finds chemicals stored in a control area with no SDS binder on site and no digital access to safety data sheets. Under the lesson's SDS objective (§5003.4), the finding is:",
    "choices": [
     "Acceptable, provided the containers themselves are labeled",
     "A deficiency — a current SDS binder or immediate digital access must be available for every chemical stored",
     "Acceptable for any quantity below the maximum allowable quantity",
     "A deficiency only where flammable liquids are stored"
    ],
    "key": 1,
    "rationale": "The objective is availability for every chemical stored: a current binder or immediate digital access. Container labels do not substitute, and the requirement is not quantity- or class-limited in the body.",
    "bankId": "DRAFT-FI2M3L03-B04",
    "servesObjective": "OBJ-1",
    "citation": "2021 IFC §5003.4 [UNVERIFIED] (objectives draft trace: module_03 §3.3 bullet 1)"
   },
   {
    "stem": "Which storage arrangement violates the separation rule as the lesson body states it (§5003.9.8)?",
    "choices": [
     "Acids and bases separated by at least 20 ft",
     "Oxidizers kept in a separate approved cabinet away from flammables",
     "Cyanides stored directly beside acids with no separation, partition, or separate cabinets",
     "Water-reactive materials kept out of wet-pipe areas"
    ],
    "key": 2,
    "rationale": "Cyanides vs. acids is one of the body's named incompatible pairs; storing them directly beside each other with none of the three approved means violates the rule. The other arrangements are the compliant forms the body names.",
    "bankId": "DRAFT-FI2M3L03-B05",
    "servesObjective": "OBJ-2",
    "citation": "2021 IFC §5003.9.8 (PLI-sustained locus, Batch 4 / Dec 20 verdicts; as carried in the cured body)"
   },
   {
    "stem": "A facility sizes its secondary containment at 10 percent of the total aggregate volume stored. The error, per the lesson body, is:",
    "choices": [
     "None — aggregate percentage is the governing rule",
     "Containment is not sized on an aggregate percentage; it must contain a spill from the largest individual vessel plus a 20-minute discharge of fire protection water",
     "The percentage is right but must be applied to the largest vessel only",
     "Only outdoor storage requires secondary containment"
    ],
    "key": 1,
    "rationale": "Sizing on a percentage-of-aggregate basis is commonErrors limb 1 — the pre-cure form the cure struck. The §5004.2.2.3 form is largest-vessel spill plus 20 minutes of fire protection water.",
    "bankId": "DRAFT-FI2M3L03-B06",
    "servesObjective": "OBJ-3",
    "citation": "2021 IFC §5004.2.2.3 (cured form, as read by PLI at primary text, Dec 22, 2026; carried in the cured body)"
   }
  ],
  "seatNote": "Assessment set seated as graded (PLI 404th, Dec 22, 2026): 15 of 15, authored new against the cured body. Three ventilation items (Q03 · F05 · B02) first seated against this lesson's titled scope under PLI's BODY-ONLY ruling now seat against passed objective FI2-M3-L03#OBJ-4 (Eric SME pass, Dec 22, 2026; PLI 405th). Practice only — scoredSimulationEligible: false."
 }
];
