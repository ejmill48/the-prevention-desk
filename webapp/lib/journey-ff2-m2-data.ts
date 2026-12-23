/**
 * FF-II Module 2 journey data — bodies assembled verbatim by script from
 * Division’s journey slice of record (Session 14 Module 2 sections +
 * Session 04 IFSTA 8th-edition guide extracts: Ch. 3 + §8.3, riding
 * whole with each lesson as the slice assigns them), Dec 22, 2026.
 * Objectives: Division seated-objectives draft in seated form (Traced
 * tails stripped), PLI review PASS, Eric SME pass Dec 22, 2026 —
 * objectives only; lessons NOT VERIFIED. No graded assessment sets
 * have been cut for this module yet; practice arrays stand empty with
 * the state named per lesson.
 * Carried notes (Division slice, not resolved here): the register
 * carries THREE lessons for this module; Session 14’s §2.4 (Technical
 * Rescue Support) has no register seat and no mapping row — it is NOT
 * delivered as a lesson, and its adjudication is PLI/Secretary’s. The
 * Flow v2 deep bodies for these lessons are not in estate custody;
 * the brief S14 bodies + S04 chapter support are what custody holds,
 * and no substitute was fabricated. FF2-Q38 (NFPA 1962) stands HELD
 * for re-citation and is used nowhere in this module.
 */
export type Ff2M2Lesson = {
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

export const FF2_M2_LESSONS: Ff2M2Lesson[] = [
  {
    "id": "FF2-M2-L01",
    "title": "Scene Traffic Protection & Cribbing Stabilization",
    "body": "# Firefighter II Academy — Module 2: Vehicle Extrication & Technical Rescue Support (Lessons FF2-M2-L01 to L04)\n\n**Instructional Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition; **NFPA 1010 (2024)** underlying JPR mapping only.\n\n---\n\n## Lesson 2.1 (FF2-M2-L01): Traffic Blocking, Scene Stabilization & Cribbing Systems\nEvery roadway rescue starts with high-visibility vests, angled apparatus traffic blocking upstream, charged fire protection line, and wheel chocking (`IFSTA 8th Ed. Ch. 20 [UNVERIFIED]`). Stabilize vehicles on wheels with step chocks/cribbing before touching doors; stabilize side-resting or roof-resting vehicles with tensioned struts and box cribbing so chassis movement cannot injure pinned occupants or rescuers.\n\n# Firefighter II — Full Product Lesson Guide (IFSTA *Essentials of Fire Fighting*, 8th Edition, Chapters 1–7)\n\n**Program:** The Prevention Desk — Firefighter II Track (Session 04)  \n**Primary Curriculum Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition (2024), **Firefighter II, Chapters 1–7** (`PRIMARY-READ` for published chapter titles and NIMS-ICS 200 placement; instructional prose is original and does not reproduce copyrighted textbook passages).  \n**Underlying JPR Standard:** NFPA 1010 (2024), *Standard on Professional Qualifications for Firefighters*, Chapter 7 (referenced only as the underlying job performance requirement standard, including new standalone **Thermal Imaging JPR 7.3.3**).  \n**Lane Separation:** NFPA/IFSTA firefighter track only. Strictly separated from ICC model code tracks.  \n**Scene Orientation Standard:** Side A = Front (address side), Side B = Left, Side C = Back (rear), Side D = Right.\n\n## Curriculum Overview & Chapter Map (IFSTA 8th Ed. — Firefighter II)\n\nThis guide structures Firefighter II content directly around the 7 Firefighter II chapters of *Essentials of Fire Fighting*, 8th Edition. Each chapter below lists its operational objectives, field application principles, and underlying NFPA 1010 (2024) Chapter 7 JPR basis.\n\n| IFSTA 8th Ed. FF-II Chapter | Title | Underlying NFPA 1010 (2024) JPR Basis |\n| --- | --- | --- |\n| Chapter 1 | Incident Scene Operations *(includes NIMS-ICS 200)* | 7.1.1, 7.1.2, 7.2.1, 7.2.2 |\n| Chapter 2 | Building Materials, Structural Collapse, and Effects of Fire Suppression | 7.3.2, 7.3.3 (TIC) |\n| Chapter 3 | Technical Rescue Support and Vehicle Extrication Operations | 7.4.1, 7.4.2 |\n| Chapter 4 | Foam Fire Fighting, Liquid Fires, and Gas Fires | 7.3.1, 7.3.3 (TIC) |\n| Chapter 5 | Fire Origin and Cause Determination | 7.3.4 |\n| Chapter 6 | Maintenance and Testing Responsibilities | 7.5.1, 7.5.2 |\n| Chapter 7 | Community Risk Reduction | 7.5.1, 7.5.2 (pre-incident & CRR) |\n\n*Evidence Note:* Chapter titles and the placement of NIMS-ICS 200 in FF-II Chapter 1 are `PRIMARY-READ` from published IFSTA 8th Edition listings. Local AHJ SOPs, foam proportioning percentages, and hose test intervals remain `UNVERIFIED` pending verification against your adopted policies and manufacturer data.\n\n[chapter map table in whole file]\n\n## Chapter 3 — Technical Rescue Support and Vehicle Extrication Operations\n**Objectives:** Support technical rescue specialists safely inside controlled operational perimeters; stabilize passenger vehicles; manage SRS airbags, high-voltage EV/hybrid hazards, and hydraulic/electric extrication tools.\n\n### 3.1 Supporting Technical Rescue Incidents\nFirefighter II personnel support specialized rescue teams (high-angle rope, trench, confined space, water/ice, structural collapse) **outside** the specialized hazard perimeter unless certified to that specific technical rescue level:\n- Establish **hot, warm, and cold zones** clearly with barrier tape and accountability control.\n- Manage **staging, lighting, air supply, tool staging, and utility isolation** so technical specialists can focus uninterrupted on patient extrication.\n- **Never** enter an unshored trench or permit-required confined space without specialist authorization, air monitoring, retrieval harness, and dedicated standby rescue.\n\n### 3.2 Vehicle Extrication & Scene Stabilization\nApproach modern vehicle collisions systematically:\n1. **Size-up & scene safety:** Block traffic safely, wear reflective high-visibility vests + extrication PPE (helmet with eye/face shield, extrication gloves, turnout coat/pants or rescue ensemble), deploy a charged protection line, and check for fuel leaks, downed power lines, or cargo hazards.\n2. **Stabilization:** Always stabilize the vehicle **before** inserting rescuers or cutting structure. Chock wheels, place step chocks/cribbing under sturdy frame points, and use stabilization struts for side-resting or roof-resting vehicles. Deflate tires only if ordered and clear of personnel.\n3. **Hazard isolation:** Identify **Supplemental Restraint Systems (SRS / airbags)**—peel interior trim to inspect for un-deployed inflator cylinders (\"**peek before you cut**\"), disconnect the 12-volt battery (negative cable first, then positive), and manage **hybrid/electric vehicle (EV)** high-voltage systems (bright **orange** insulated cabling—never cut or pierce orange cables or battery packs; follow vehicle Emergency Response Guides).\n4. **Access & extrication:** Work from \"try before you pry\" (unlocked doors) to glass management (tape/score laminated windshields, punch tempered side glass from corners while shielding patients), door pops, roof flaps/removals, and dash displacements using hydraulic/battery-powered spreaders, cutters, and rams.\n\n### 8.3 Extrication Tactical Phases & Rescue Support Logistics (FF-II Chapter 3)\nEffective vehicle extrication moves sequentially so rescuers never create avoidable delays or secondary injuries:\n1. **Size-up & hazard control:** Stabilize traffic with angled blocking apparatus, verify zero downed electrical lines, check undercarriage for leaking fuel or battery thermal runaway (hissing, popping, sweet chemical odor, or white vapor cloud on EV packs), and place a charged protection handline ready.\n2. **Stabilization:** Achieve zero perceptible rock or shift before putting tools or limbs inside the vehicle. Use wheel chocks, step chocks, box cribbing, and tensioned struts matched to vehicle weight.\n3. **Patient access & glass management:** Tape laminated windshields before sawing, shatter tempered side panes away from the patient with a spring-loaded punch while shielding the occupant with a hard board or blanket, and unlock doors from inside whenever possible before prying.\n4. **Disentanglement:** Follow clear tool commands between operator and safety officer (\"Ready,\" \"Moving,\" \"Stop\"). Cut away from the patient whenever geometry allows, avoid crushing **A-, B-, or C-pillar airbag inflators**, and keep hydraulic hoses clear of sharp sheared metal edges.\n5. **Packaging & transfer:** Coordinate smoothly with receiving medical providers so spinal motion restriction and hemorrhage control stay continuous during removal from the vehicle.",
    "practiceItemCount": 10,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Protect** the roadway scene before any extrication work: don high-visibility vests, position apparatus angled as traffic blocking upstream, and deploy a charged fire protection line.",
      "**Stabilize** a vehicle resting on its wheels — wheel chocking, then step chocks/cribbing under sturdy frame points — before touching doors or inserting rescuers, achieving zero perceptible rock or shift before tools or limbs go inside the vehicle.",
      "**Stabilize** a side-resting or roof-resting vehicle with tensioned struts and box cribbing matched to vehicle weight, so chassis movement cannot injure pinned occupants or rescuers."
    ],
    "quizItems": [
      {
        "stem": "You arrive first at a two-car crash with entrapment. Before extrication work begins, the scene hazards that must be identified and controlled include traffic, fuel leaks, undeployed airbags, and:",
        "choices": [
          "The patients' insurance status",
          "The vehicles' resale value",
          "Bystander video recording at the scene",
          "Stored and live energy — vehicle electrical systems, hybrid/EV high-voltage systems, and fuel systems that can energize or ignite during cutting"
        ],
        "key": 3,
        "rationale": "Rescuers get hurt by the vehicle itself: stored energy in restraint systems, high-voltage cabling, and fuel under pressure. Hazard recognition and control — at the awareness level every firefighter is trained to — come before tools touch the car, and this pack's questions test that judgment, not hands-on tool certification.",
        "citation": "NFPA 1010 §7.4.1 (vehicle rescue operations); NFPA 1006 (awareness-level vehicle rescue support)",
        "bankId": "ff2-016",
        "servesObjective": "OBJ-1"
      },
      {
        "stem": "A car rests on its side with a trapped occupant, and rescuers must enter the vehicle to package the patient. Before anyone goes inside:",
        "choices": [
          "Only the battery needs to be disconnected; nothing else is required before rescuers climb inside to package the patient for removal from the car by the rescue crew",
          "The vehicle must be stabilized — cribbing and struts placed so it cannot shift — and stabilization must be rechecked as cutting and lifting change the load",
          "All four tires must be deflated first",
          "The engine must be restarted so the power windows work"
        ],
        "key": 1,
        "rationale": "\"Lift an inch, crib an inch,\" and no rescuer works inside or under an unstabilized load. A vehicle that settles during entry crushes patients and rescuers, and stabilization is a continuing assignment, not a one-time setup.",
        "citation": "NFPA 1010 Ch. 7 (vehicle stabilization for rescue)",
        "bankId": "ff2-017",
        "servesObjective": "OBJ-3"
      },
      {
        "stem": "An electric vehicle involved in a crash sits silent and apparently off in the roadway, doors open and wheels unblocked. The silent vehicle is still a hazard because:",
        "choices": [
          "Electric vehicles always roll downhill when damaged",
          "The vehicle's silence means its battery is fully discharged and safe",
          "Only the vehicle's color indicates whether it can move",
          "An EV that appears off can be ready to move silently if it is still in a drive-ready state — the vehicle must be secured against movement and shut down following its emergency response guidance"
        ],
        "key": 3,
        "rationale": "Silent is not off. Rescuers chock and secure the vehicle, confirm its state, and follow the manufacturer's emergency response guide — the same discipline applied to a running gasoline vehicle, adjusted for a drivetrain that gives no audible warning.",
        "citation": "NFPA 1010 §7.4.1 (vehicle extrication — vehicle hazards and stabilization)",
        "bankId": "ff2-069",
        "servesObjective": "OBJ-2"
      }
    ],
    "flashcards": [
      {
        "front": "During extrication on a hybrid vehicle, you find thick orange cabling running under the rocker panel exactly where you planned to cut. You should:",
        "back": "Treat the orange cabling as the high-voltage system — do not cut it; move the cut and follow the vehicle's emergency response guidance — Orange identifies high-voltage cabling across manufacturers, and structural gloves are not electrical protective equipment. The high-voltage system gets disabled by procedure, never by a cutter — reroute the cut and keep the system intact.",
        "bankId": "ff2-018",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "The fire is out, and the investigator will not arrive until morning, so the scene must be held overnight. Securing the scene means:",
        "back": "Controlling access — the scene stays secured against re-entry and tampering, with any entry documented, until the investigator releases it — Evidence chains break at unsecured scenes. Controlled, documented access protects the investigation, the property owner's rights, and the department's credibility if the case goes further.",
        "bankId": "ff2-029",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "Before committing crews at a crash, the officer walks a complete circle of the scene — the inner and outer survey. Its purpose is to:",
        "back": "Find all patients, hazards, and access problems — including hazards outside the immediate wreck — and size up the resources the incident actually needs before tools are committed — The survey is where the plan comes from: patients in the second vehicle, the fuel leak under the third, the power line across the road. Crews committed before the survey are committed on partial information.",
        "bankId": "ff2-065",
        "servesObjective": "OBJ-1"
      },
      {
        "front": "A lifting bag is being used to raise a vehicle enough to free a trapped leg. The non-negotiable rule while the load is on the bag is:",
        "back": "No part of any rescuer goes under a load supported only by air bags — cribbing is built up as the lift progresses so the load is captured if the bag fails — \"Lift an inch, crib an inch\" applies to bags exactly as to jacks: air bags shift, slip, and fail, and the crib stack is the only thing between a patient or rescuer and a falling load. Maximum pressure is never the goal — control is.",
        "bankId": "ff2-066",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "The fire is out and the scene is being held for an investigator. The homeowner asks to go back inside briefly to retrieve medication. The correct response is:",
        "back": "Entry happens only with the approval of the officer or investigator controlling the scene, escorted if allowed, and the entry is documented — Scene control does not end at knockdown. Authorized, escorted, documented entry protects the investigation and the owner's own interests; informal trips inside — by anyone — break the chain the scene is being held to preserve.",
        "bankId": "ff2-078",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "A rescue crew builds a 2×2 box crib — four contact points — from 4×4 timbers to support a load during a lift. Using the standard capacity figure for 4×4 cribbing, the most this crib should be asked to carry is:",
        "back": "24,000 pounds — 6,000 pounds per contact point across the crib's four contact points — Cribbing capacity lives at the contact points — the crossings where the load actually passes from timber to timber. A 4×4 stack is rated at 6,000 pounds per contact point, so a four-point (2×2) box crib carries 24,000 pounds, and a crib with more points carries proportionally more. Stacking the same crib higher adds height, not capacity; when the load needs more than the points provide, the answer is a wider crib with more contact points, not a taller one.",
        "bankId": "ff2-218",
        "servesObjective": "OBJ-3"
      }
    ],
    "bankItems": [
      {
        "stem": "A lift needs more height than one air lifting bag can give, so the crew stacks bags under the load. The stacking rules that keep the lift within the bags' ratings are:",
        "choices": [
          "Up to four bags may be stacked if each bag is centered on the one below it; the stack's capacity is the sum of the rated capacities of all the bags in it, provided the bags share a pressure rating",
          "Any number of bags may be stacked as long as the largest bag is placed on top",
          "Never stack more than two bags, place the smaller bag on top of the larger, and rate the stack at the smaller bag's capacity — stacking buys height, not capacity",
          "Two bags may be stacked only when they are the same size and model"
        ],
        "key": 2,
        "rationale": "Manufacturers' guidance (Enerpac, Vetter) and fire-service practice agree on the geometry: the load bears on the top bag first, so the smallest bag in a stack sets what the stack can lift, and a third bag adds instability faster than height. Capacity is increased the other way — bags placed side by side add their ratings together. In a stack, the bottom, larger bag is inflated first to bring the smaller top bag into contact with the load.",
        "citation": "Manufacturer lifting-bag guidance (Enerpac / Vetter — stacking limits) via IFSTA Essentials 8e (FF-II volume); NFPA 1006 (lifting and stabilization)",
        "bankId": "ff2-222",
        "servesObjective": "BODY-ONLY"
      }
    ],
    "seatNote": "Graded assessment set seated (PLI 458th): 10 items (quiz 3 · flashcards 6 · bank 1) — the mapped pool cut whole; the shortfall against 15 is pool size, not selection. Coverage: OBJ-1 ×2 · OBJ-2 ×1 · OBJ-3 ×2 · body-only ×5 — every objective served. Chapter seat carried: S14 cites Essentials Ch. 20 [UNVERIFIED] for this matter; the PLI-sustained map seat and the Session 04 guide seat the module at FF-II Ch. 3 — the pinpoint is PLI’s to settle at the eLibrary well, and no objective keys to the Ch. 20 seat. Lessons not yet SME-verified."
  },
  {
    "id": "FF2-M2-L02",
    "title": "SRS Peel-and-Peek & Hybrid/EV High-Voltage Safety",
    "body": "## Lesson 2.2 (FF2-M2-L02): SRS Peel-and-Peek, Hybrid/EV High-Voltage & Alternative Fuels\nModern vehicles hide pressurized **Supplemental Restraint System (SRS)** airbag inflators, seatbelt pretensioners, ultra-high-strength boron steel, and **orange high-voltage EV/hybrid cabling** (300–800V DC `[UNVERIFIED]`).\n- **Peel-and-Peek Rule:** Before placing hydraulic cutters on ANY A-, B-, or C-pillar or roofline, strip back interior plastic trim to expose hidden gas cylinders and wiring.\n- **EV / Hybrid Shutdown:** Place vehicle in Park, turn ignition OFF, move proximity key fob at least 15–20 ft away (`[UNVERIFIED]`), chock wheels, and NEVER cut orange high-voltage conduits or puncture underbody lithium-ion battery packs.\n\n# Firefighter II — Full Product Lesson Guide (IFSTA *Essentials of Fire Fighting*, 8th Edition, Chapters 1–7)\n\n**Program:** The Prevention Desk — Firefighter II Track (Session 04)  \n**Primary Curriculum Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition (2024), **Firefighter II, Chapters 1–7** (`PRIMARY-READ` for published chapter titles and NIMS-ICS 200 placement; instructional prose is original and does not reproduce copyrighted textbook passages).  \n**Underlying JPR Standard:** NFPA 1010 (2024), *Standard on Professional Qualifications for Firefighters*, Chapter 7 (referenced only as the underlying job performance requirement standard, including new standalone **Thermal Imaging JPR 7.3.3**).  \n**Lane Separation:** NFPA/IFSTA firefighter track only. Strictly separated from ICC model code tracks.  \n**Scene Orientation Standard:** Side A = Front (address side), Side B = Left, Side C = Back (rear), Side D = Right.\n\n## Curriculum Overview & Chapter Map (IFSTA 8th Ed. — Firefighter II)\n\nThis guide structures Firefighter II content directly around the 7 Firefighter II chapters of *Essentials of Fire Fighting*, 8th Edition. Each chapter below lists its operational objectives, field application principles, and underlying NFPA 1010 (2024) Chapter 7 JPR basis.\n\n| IFSTA 8th Ed. FF-II Chapter | Title | Underlying NFPA 1010 (2024) JPR Basis |\n| --- | --- | --- |\n| Chapter 1 | Incident Scene Operations *(includes NIMS-ICS 200)* | 7.1.1, 7.1.2, 7.2.1, 7.2.2 |\n| Chapter 2 | Building Materials, Structural Collapse, and Effects of Fire Suppression | 7.3.2, 7.3.3 (TIC) |\n| Chapter 3 | Technical Rescue Support and Vehicle Extrication Operations | 7.4.1, 7.4.2 |\n| Chapter 4 | Foam Fire Fighting, Liquid Fires, and Gas Fires | 7.3.1, 7.3.3 (TIC) |\n| Chapter 5 | Fire Origin and Cause Determination | 7.3.4 |\n| Chapter 6 | Maintenance and Testing Responsibilities | 7.5.1, 7.5.2 |\n| Chapter 7 | Community Risk Reduction | 7.5.1, 7.5.2 (pre-incident & CRR) |\n\n*Evidence Note:* Chapter titles and the placement of NIMS-ICS 200 in FF-II Chapter 1 are `PRIMARY-READ` from published IFSTA 8th Edition listings. Local AHJ SOPs, foam proportioning percentages, and hose test intervals remain `UNVERIFIED` pending verification against your adopted policies and manufacturer data.\n\n[chapter map table in whole file]\n\n## Chapter 3 — Technical Rescue Support and Vehicle Extrication Operations\n**Objectives:** Support technical rescue specialists safely inside controlled operational perimeters; stabilize passenger vehicles; manage SRS airbags, high-voltage EV/hybrid hazards, and hydraulic/electric extrication tools.\n\n### 3.1 Supporting Technical Rescue Incidents\nFirefighter II personnel support specialized rescue teams (high-angle rope, trench, confined space, water/ice, structural collapse) **outside** the specialized hazard perimeter unless certified to that specific technical rescue level:\n- Establish **hot, warm, and cold zones** clearly with barrier tape and accountability control.\n- Manage **staging, lighting, air supply, tool staging, and utility isolation** so technical specialists can focus uninterrupted on patient extrication.\n- **Never** enter an unshored trench or permit-required confined space without specialist authorization, air monitoring, retrieval harness, and dedicated standby rescue.\n\n### 3.2 Vehicle Extrication & Scene Stabilization\nApproach modern vehicle collisions systematically:\n1. **Size-up & scene safety:** Block traffic safely, wear reflective high-visibility vests + extrication PPE (helmet with eye/face shield, extrication gloves, turnout coat/pants or rescue ensemble), deploy a charged protection line, and check for fuel leaks, downed power lines, or cargo hazards.\n2. **Stabilization:** Always stabilize the vehicle **before** inserting rescuers or cutting structure. Chock wheels, place step chocks/cribbing under sturdy frame points, and use stabilization struts for side-resting or roof-resting vehicles. Deflate tires only if ordered and clear of personnel.\n3. **Hazard isolation:** Identify **Supplemental Restraint Systems (SRS / airbags)**—peel interior trim to inspect for un-deployed inflator cylinders (\"**peek before you cut**\"), disconnect the 12-volt battery (negative cable first, then positive), and manage **hybrid/electric vehicle (EV)** high-voltage systems (bright **orange** insulated cabling—never cut or pierce orange cables or battery packs; follow vehicle Emergency Response Guides).\n4. **Access & extrication:** Work from \"try before you pry\" (unlocked doors) to glass management (tape/score laminated windshields, punch tempered side glass from corners while shielding patients), door pops, roof flaps/removals, and dash displacements using hydraulic/battery-powered spreaders, cutters, and rams.\n\n### 8.3 Extrication Tactical Phases & Rescue Support Logistics (FF-II Chapter 3)\nEffective vehicle extrication moves sequentially so rescuers never create avoidable delays or secondary injuries:\n1. **Size-up & hazard control:** Stabilize traffic with angled blocking apparatus, verify zero downed electrical lines, check undercarriage for leaking fuel or battery thermal runaway (hissing, popping, sweet chemical odor, or white vapor cloud on EV packs), and place a charged protection handline ready.\n2. **Stabilization:** Achieve zero perceptible rock or shift before putting tools or limbs inside the vehicle. Use wheel chocks, step chocks, box cribbing, and tensioned struts matched to vehicle weight.\n3. **Patient access & glass management:** Tape laminated windshields before sawing, shatter tempered side panes away from the patient with a spring-loaded punch while shielding the occupant with a hard board or blanket, and unlock doors from inside whenever possible before prying.\n4. **Disentanglement:** Follow clear tool commands between operator and safety officer (\"Ready,\" \"Moving,\" \"Stop\"). Cut away from the patient whenever geometry allows, avoid crushing **A-, B-, or C-pillar airbag inflators**, and keep hydraulic hoses clear of sharp sheared metal edges.\n5. **Packaging & transfer:** Coordinate smoothly with receiving medical providers so spinal motion restriction and hemorrhage control stay continuous during removal from the vehicle.",
    "practiceItemCount": 0,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Peel and peek** before any cut: strip back interior plastic trim to expose hidden SRS inflator cylinders, seatbelt pretensioners, and wiring before placing hydraulic cutters on any A-, B-, or C-pillar or roofline.",
      "**Shut down** a hybrid/EV in the body’s sequence: place the vehicle in Park, turn the ignition OFF, move the proximity key fob at least 15–20 ft away [UNVERIFIED — body-asserted distance], and chock the wheels.",
      "**Refuse** the two prohibited cuts: never cut orange high-voltage conduits, and never puncture underbody lithium-ion battery packs.",
      "**Isolate** the 12-volt system in order — disconnect the negative cable first, then the positive — as part of hazard isolation before cutting."
    ],
    "quizItems": [],
    "flashcards": [],
    "bankItems": [],
    "seatNote": "No practice items seat for this lesson (PLI 458th, pool-scope adjudication): the entire mapped pool is Area 8 company-level inspection / public-education matter serving none of this lesson's objectives (OBJ-1–4 all ×0), so it returns to pool adjudication for its correct home rather than seat mislabeled under this lesson; the lesson's real gaps (SRS, peel-and-peek, hybrid-EV coverage) stand as its cure queue at the wells. The pool contains ff2-038, whose identity against the HELD FF2-Q38 (NFPA 1962, held for re-citation) is open PLI adjudication — it is used nowhere in this lesson. GAP NAMED: the package title form adds “& Alternative Fuels,” but no M2 body teaches an alternative-fuels topic — no objective was authored for it; it stands PENDING body text. Lessons not yet SME-verified."
  },
  {
    "id": "FF2-M2-L03",
    "title": "Hydraulic Rescue Tool Sequencing",
    "body": "## Lesson 2.3 (FF2-M2-L03): Hydraulic Rescue Tool Sequencing & Patient Packaging\nCreate space safely around the patient rather than pulling the patient through jagged metal: manage glass cleanly (laminated vs. tempered), protect the occupant with a hard shield and soft blanket, sequence door removal (hinge/latch purchase points), third-door conversion, roof flap/removal, or dash lift/roll as required, and coordinate spinal/trauma packaging with EMS.\n\n# Firefighter II — Full Product Lesson Guide (IFSTA *Essentials of Fire Fighting*, 8th Edition, Chapters 1–7)\n\n**Program:** The Prevention Desk — Firefighter II Track (Session 04)  \n**Primary Curriculum Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition (2024), **Firefighter II, Chapters 1–7** (`PRIMARY-READ` for published chapter titles and NIMS-ICS 200 placement; instructional prose is original and does not reproduce copyrighted textbook passages).  \n**Underlying JPR Standard:** NFPA 1010 (2024), *Standard on Professional Qualifications for Firefighters*, Chapter 7 (referenced only as the underlying job performance requirement standard, including new standalone **Thermal Imaging JPR 7.3.3**).  \n**Lane Separation:** NFPA/IFSTA firefighter track only. Strictly separated from ICC model code tracks.  \n**Scene Orientation Standard:** Side A = Front (address side), Side B = Left, Side C = Back (rear), Side D = Right.\n\n## Curriculum Overview & Chapter Map (IFSTA 8th Ed. — Firefighter II)\n\nThis guide structures Firefighter II content directly around the 7 Firefighter II chapters of *Essentials of Fire Fighting*, 8th Edition. Each chapter below lists its operational objectives, field application principles, and underlying NFPA 1010 (2024) Chapter 7 JPR basis.\n\n| IFSTA 8th Ed. FF-II Chapter | Title | Underlying NFPA 1010 (2024) JPR Basis |\n| --- | --- | --- |\n| Chapter 1 | Incident Scene Operations *(includes NIMS-ICS 200)* | 7.1.1, 7.1.2, 7.2.1, 7.2.2 |\n| Chapter 2 | Building Materials, Structural Collapse, and Effects of Fire Suppression | 7.3.2, 7.3.3 (TIC) |\n| Chapter 3 | Technical Rescue Support and Vehicle Extrication Operations | 7.4.1, 7.4.2 |\n| Chapter 4 | Foam Fire Fighting, Liquid Fires, and Gas Fires | 7.3.1, 7.3.3 (TIC) |\n| Chapter 5 | Fire Origin and Cause Determination | 7.3.4 |\n| Chapter 6 | Maintenance and Testing Responsibilities | 7.5.1, 7.5.2 |\n| Chapter 7 | Community Risk Reduction | 7.5.1, 7.5.2 (pre-incident & CRR) |\n\n*Evidence Note:* Chapter titles and the placement of NIMS-ICS 200 in FF-II Chapter 1 are `PRIMARY-READ` from published IFSTA 8th Edition listings. Local AHJ SOPs, foam proportioning percentages, and hose test intervals remain `UNVERIFIED` pending verification against your adopted policies and manufacturer data.\n\n[chapter map table in whole file]\n\n## Chapter 3 — Technical Rescue Support and Vehicle Extrication Operations\n**Objectives:** Support technical rescue specialists safely inside controlled operational perimeters; stabilize passenger vehicles; manage SRS airbags, high-voltage EV/hybrid hazards, and hydraulic/electric extrication tools.\n\n### 3.1 Supporting Technical Rescue Incidents\nFirefighter II personnel support specialized rescue teams (high-angle rope, trench, confined space, water/ice, structural collapse) **outside** the specialized hazard perimeter unless certified to that specific technical rescue level:\n- Establish **hot, warm, and cold zones** clearly with barrier tape and accountability control.\n- Manage **staging, lighting, air supply, tool staging, and utility isolation** so technical specialists can focus uninterrupted on patient extrication.\n- **Never** enter an unshored trench or permit-required confined space without specialist authorization, air monitoring, retrieval harness, and dedicated standby rescue.\n\n### 3.2 Vehicle Extrication & Scene Stabilization\nApproach modern vehicle collisions systematically:\n1. **Size-up & scene safety:** Block traffic safely, wear reflective high-visibility vests + extrication PPE (helmet with eye/face shield, extrication gloves, turnout coat/pants or rescue ensemble), deploy a charged protection line, and check for fuel leaks, downed power lines, or cargo hazards.\n2. **Stabilization:** Always stabilize the vehicle **before** inserting rescuers or cutting structure. Chock wheels, place step chocks/cribbing under sturdy frame points, and use stabilization struts for side-resting or roof-resting vehicles. Deflate tires only if ordered and clear of personnel.\n3. **Hazard isolation:** Identify **Supplemental Restraint Systems (SRS / airbags)**—peel interior trim to inspect for un-deployed inflator cylinders (\"**peek before you cut**\"), disconnect the 12-volt battery (negative cable first, then positive), and manage **hybrid/electric vehicle (EV)** high-voltage systems (bright **orange** insulated cabling—never cut or pierce orange cables or battery packs; follow vehicle Emergency Response Guides).\n4. **Access & extrication:** Work from \"try before you pry\" (unlocked doors) to glass management (tape/score laminated windshields, punch tempered side glass from corners while shielding patients), door pops, roof flaps/removals, and dash displacements using hydraulic/battery-powered spreaders, cutters, and rams.\n\n### 8.3 Extrication Tactical Phases & Rescue Support Logistics (FF-II Chapter 3)\nEffective vehicle extrication moves sequentially so rescuers never create avoidable delays or secondary injuries:\n1. **Size-up & hazard control:** Stabilize traffic with angled blocking apparatus, verify zero downed electrical lines, check undercarriage for leaking fuel or battery thermal runaway (hissing, popping, sweet chemical odor, or white vapor cloud on EV packs), and place a charged protection handline ready.\n2. **Stabilization:** Achieve zero perceptible rock or shift before putting tools or limbs inside the vehicle. Use wheel chocks, step chocks, box cribbing, and tensioned struts matched to vehicle weight.\n3. **Patient access & glass management:** Tape laminated windshields before sawing, shatter tempered side panes away from the patient with a spring-loaded punch while shielding the occupant with a hard board or blanket, and unlock doors from inside whenever possible before prying.\n4. **Disentanglement:** Follow clear tool commands between operator and safety officer (\"Ready,\" \"Moving,\" \"Stop\"). Cut away from the patient whenever geometry allows, avoid crushing **A-, B-, or C-pillar airbag inflators**, and keep hydraulic hoses clear of sharp sheared metal edges.\n5. **Packaging & transfer:** Coordinate smoothly with receiving medical providers so spinal motion restriction and hemorrhage control stay continuous during removal from the vehicle.",
    "practiceItemCount": 15,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Manage glass** by type before cutting: tape/score laminated windshields, and punch tempered side glass from the corners while shielding the patient, shattering tempered panes away from the occupant.",
      "**Protect** the occupant with a hard shield and soft blanket before and during tool work, creating space safely around the patient rather than pulling the patient through jagged metal.",
      "**Sequence** the space-creation evolutions — door removal at hinge/latch purchase points, third-door conversion, roof flap/removal, dash lift/roll — working “try before you pry” first, cutting away from the patient whenever geometry allows, and running clear tool commands between operator and safety officer (“Ready,” “Moving,” “Stop”).",
      "**Coordinate** spinal/trauma packaging and transfer with EMS so spinal motion restriction and hemorrhage control stay continuous during removal from the vehicle."
    ],
    "quizItems": [
      {
        "stem": "The driver-side airbag deployed in the crash, but the passenger airbag did not. While working through the passenger side, the rescuer's rule is to:",
        "choices": [
          "Puncture the undeployed airbag to make it safe",
          "Rely on battery disconnection — it disables the airbag instantly and completely, so the passenger side is safe to work once the cables are off the battery",
          "Stay out of the undeployed airbag's deployment path — disconnecting the battery does not instantly drain the restraint system's reserve energy",
          "Cover the airbag with a turnout coat and lean against it to hold it down"
        ],
        "key": 2,
        "rationale": "Supplemental restraint systems can hold reserve electrical energy after the battery is disconnected, and discharge times vary by manufacturer. The defense that always works is positioning: no part of a rescuer's body in the deployment path of an undeployed bag.",
        "citation": "NFPA 1010 Ch. 7 (supplemental restraint systems)",
        "bankId": "ff2-019",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "Your engine is sent to support a trench-collapse rescue being run by a technical rescue team, and you are not a trench technician. Your correct role is to:",
        "choices": [
          "Enter the trench and begin digging while the team sets up its systems",
          "Stand at the trench lip to hand tools down to the rescuers",
          "Take over directing the operation because your company arrived first",
          "Work outside the hazard zone, in the support tasks you are trained for — spoil-pile management, equipment staging, and assigned monitoring support — while keeping untrained personnel out of the trench"
        ],
        "key": 3,
        "rationale": "Technical rescues kill would-be rescuers who work beyond their training. Firefighter II support means disciplined help at your own certification level; the trench itself belongs to technicians, and a written question bank can teach that judgment but can never certify the skill.",
        "citation": "NFPA 1006 (awareness/operations support roles); NFPA 1010 Ch. 7 (technical rescue support)",
        "bankId": "ff2-020",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "Before a hydraulic cutter opens the roof of a wrecked car, the trapped patient must be protected by:",
        "choices": [
          "Removing the patient's seat belt and sliding them to the far door",
          "Asking the patient to turn their head away during each cut",
          "Covering the patient — a blanket or shield between the patient and the cutting, glass, and debris, with someone assigned to the patient's protection and communication throughout",
          "Inflating the vehicle's remaining airbags to cushion the interior"
        ],
        "key": 2,
        "rationale": "Cutting throws glass, metal, and noise into the patient compartment. A dedicated protection assignment — covering, shielding, and talking the patient through it — is part of the extrication plan, not a courtesy added at the end.",
        "citation": "NFPA 1010 Ch. 7 (patient protection during extrication)",
        "bankId": "ff2-067",
        "servesObjective": "OBJ-2"
      }
    ],
    "flashcards": [
      {
        "front": "Two hose lays of the same diameter and length supply identical nozzles. Lay B flows twice as much water as Lay A. Compared with Lay A, the friction loss in Lay B is approximately:",
        "back": "Four times as much — friction loss rises with the square of the flow — This is the rule that runs pump panels: in the same hose, doubling the flow roughly quadruples the friction loss. It is why moving big water takes big hose or shorter lays, not simply more throttle.",
        "bankId": "ff2-041",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "A standard fog nozzle on a handline is typically operated at a nozzle pressure of:",
        "back": "100 psi — Standard fog nozzles are rated at 100 psi nozzle pressure, while smooth-bore handline nozzles run lower, at 50 psi. Many departments now also issue low-pressure fog nozzles rated at 75 psi — a different rating, not a different rule — so the number that governs is the rating of the nozzle actually on the line. Either way, the operator has to know which nozzle is on the line before calculating what the pump must deliver.",
        "bankId": "ff2-042",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "Your crew must supply a handline working on the fifth floor of a building. The elevation pressure that must be overcome is approximately:",
        "back": "About 5 psi per floor — roughly 25 psi for five floors — Water costs about 0.434 psi per foot of elevation gain, which the field rounds to roughly 5 psi per story. Forget it and the fifth-floor line arrives weak; count it twice and the line is over-pressurized and hard to handle.",
        "bankId": "ff2-043",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "During a hydrant flow test, the gauge capping one hydrant outlet reads the pressure while a neighboring hydrant is flowing. That reading is the:",
        "back": "Residual pressure — the pressure remaining in the system while water is flowing — Static pressure is the no-flow reading; residual pressure is what remains while the system is flowing. The static/residual pair, together with the amount flowed, is how available fire flow gets calculated — a pre-incident planning input, not just a drill.",
        "bankId": "ff2-044",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "While pumping, your discharge pressure falls, engine RPM races upward without a matching rise in pressure, and the intake reading drops toward vacuum. The pump is most likely:",
        "back": "Cavitating — running out of water — so throttle back and fix the water supply before the pump damages itself — Cavitation is the pump outrunning its water supply: noise, vibration, racing RPM, and falling pressure. The cure is to throttle back and restore the supply — more throttle only makes the damage worse.",
        "bankId": "ff2-045",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "Your cut plan calls for removing a roof pillar. Built into several pillars on modern vehicles are stored-gas inflators for curtain airbags. Before cutting any pillar, the rescuer should:",
        "back": "Check the pillar for an inflator and, where one is present, expose and verify its location so the cut avoids the pressurized cylinder — A cutter through a stored-gas inflator can rupture a pressurized cylinder at face height. Trim gets peeled and the pillar checked before the cut — on every vehicle, because inflators are now ordinary equipment, not a luxury option.",
        "bankId": "ff2-068",
        "servesObjective": "BODY-ONLY"
      }
    ],
    "bankItems": [
      {
        "stem": "A 200-foot hoselay is extended to 400 feet of the same diameter hose, flowing the same amount of water through the same nozzle. The friction loss in the longer lay is approximately:",
        "choices": [
          "The same; length does not affect friction loss, which depends only on the flow and the hose diameter in the lay used",
          "Twice the original friction loss — at a given flow, friction loss increases in direct proportion to hose length",
          "Four times the original; length is squared like flow",
          "Half the original, because the pump works less hard"
        ],
        "key": 1,
        "rationale": "Two different rules run the pump panel and they must not be merged: flow is squared, length is linear. Double the flow quadruples loss; double the length merely doubles it.",
        "citation": "IFSTA Driver/Operator Handbook, 4th ed., Ch. 4",
        "bankId": "ff2-090",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "A handline's fog nozzle is rated at 50 psi nozzle pressure. The calculated friction loss in the lay is 45 psi, and the nozzle works four floors above the pump — about 20 psi of elevation pressure. The pump discharge pressure should be approximately:",
        "choices": [
          "95 psi — nozzle pressure plus friction loss only, since elevation is already counted in the friction figure",
          "50 psi — the pump only needs to produce the nozzle pressure",
          "25 psi — elevation helps the pump on upper floors",
          "115 psi — nozzle pressure plus friction loss plus elevation pressure (50 + 45 + 20)"
        ],
        "key": 3,
        "rationale": "Pump discharge pressure is a sum: what the nozzle needs, plus what friction takes, plus what elevation takes. Leaving elevation out starves upper-floor lines; the four floors here cost about 5 psi each.",
        "citation": "IFSTA Driver/Operator Handbook, 4th ed., Ch. 6",
        "bankId": "ff2-091",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "A hydrant flow test's results are used to calculate the water available for firefighting at a standard residual pressure. That standard basis pressure is:",
        "choices": [
          "0 psi residual; the system may be drained completely",
          "The full static pressure, whatever the flow — available flow is expressed at the pressure the system shows at rest in the main on the day",
          "20 psi residual — available fire flow is expressed as the flow the system can deliver while still holding 20 psi in the mains",
          "100 psi residual in all systems"
        ],
        "key": 2,
        "rationale": "The 20 psi floor keeps the distribution system safe — below it, mains can be pulled into vacuum and contaminated. Available-flow figures that ignore the floor describe water the department may not actually take.",
        "citation": "NFPA 291 §4.2.1",
        "bankId": "ff2-092",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "Your engine must draft from a pond for a working fire that will need sustained high flow. The only position on the bank puts the pump about 20 feet above the water. As the acting officer, your soundest water-supply decision is to:",
        "choices": [
          "Reposition the engine to a lower drafting point or bring the water up to it in portable tanks — at a 20-foot lift the pump can prime, but it will deliver only about 60 percent of its rated capacity",
          "Draft from the high position and flow the planned attack — a pump in good condition can lift water the full theoretical 34 feet and still deliver its rated capacity through the lines to the fire above",
          "Draft from the high position and keep the primer running throughout the operation — continuous priming holds the vacuum against the extra lift so the pump can maintain its full rated flow",
          "Draft from the high position using a soft suction hose in place of hard suction — the flexible hose seals more tightly at its couplings and lets the pump pull harder against the lift"
        ],
        "key": 0,
        "rationale": "Pump capacity is not a fixed number — it is rated at a 10-foot lift through 20 feet of hard suction hose, and it falls as lift grows: about 70 percent of rated capacity at a 15-foot lift and about 60 percent at 20 feet, before strainer submergence and hose losses take their share. The 34-foot figure is the theoretical ceiling the atmosphere allows at sea level, not a working lift, and the primer changes none of this — it evacuates air to establish the draft, is not built for continuous running, and adds no lifting power. The cure is geometric: get the pump lower, shorten the lift, or bring the water to the pump. That is an officer's positioning decision, and it has to be made before the attack lines are committed to a supply that cannot feed them.",
        "citation": "IFSTA Driver/Operator Handbook, 4th ed., Ch. 10",
        "bankId": "ff2-093",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "A fire is 2,500 feet from the hydrant — farther than one engine can lay and pump effectively. The water-supply method built for this problem is:",
        "choices": [
          "Asking the hydrant for more pressure by opening it further",
          "Laying the full distance with the smallest hose on the apparatus",
          "Drafting from the hydrant with a hard suction hose",
          "Relay pumping — pumpers placed in series along the lay, each boosting the water to the next, so supply reaches the fireground over a distance no single pumper could serve"
        ],
        "key": 3,
        "rationale": "Relay is a distance tool: each pumper in the chain hands pressure to the next. Hydrant pressure is fixed by the system, small hose multiplies friction loss, and a hydrant is a pressurized source — it is not drafted.",
        "citation": "IFSTA Driver/Operator Handbook, 4th ed., Ch. 11",
        "bankId": "ff2-094",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "At a vehicle extrication (§7.4.1), before rescuers begin working in or on the vehicle, the first physical priority is to:",
        "choices": [
          "Remove all glass from the vehicle and clear the work area before anything else is done",
          "Disconnect the battery and cut the seat belts as the very first step, before the vehicle is made stable",
          "Stabilize the vehicle — chock the wheels and crib it so it cannot move or settle during operations",
          "Pull the ignition keys and hand them to the officer and file them with the run report"
        ],
        "key": 2,
        "rationale": "Stability precedes access: a vehicle on its wheels can still roll or settle, and cribbing/chocking makes the platform the rescuers and patient will share — done before glass, doors, or entry work. Airbag disarming is a real step but not the first physical one, glass management waits for stability, and pulling keys alone does nothing to stop a vehicle from shifting under load.",
        "citation": "NFPA 1010 (2024) §7.4.1",
        "bankId": "ff2-116",
        "servesObjective": "BODY-ONLY"
      }
    ],
    "seatNote": "Graded assessment set seated as amended (PLI 458th): 15 items (quiz 3 · flashcards 6 · bank 6) — ff2-067 serves OBJ-2; the other 14 ride as labeled body-only context. OBJ-1 (glass management by type), OBJ-3 and OBJ-4 stand at ×0 — the lesson's real gaps, named. Title/body note: the register title names tool sequencing only; the bodies teach sequencing plus glass management and patient packaging, and the objectives are authored at the bodies’ grain — narrowing is PLI/register adjudication, not done here. Lessons not yet SME-verified."
  }
];
