/**
 * FF-II Module 1 journey data — bodies assembled verbatim by script from
 * Division’s journey slice of record (Session 14 Module 1 sections +
 * Session 04 IFSTA 8th-edition guide extracts: Ch. 1 §1.1/§1.2 + §8.1),
 * Dec 22, 2026. Objectives: Division seated-objectives draft in seated
 * form (Traced tails stripped), PLI review PASS, Eric SME pass
 * Dec 22, 2026 — objectives only; lessons NOT VERIFIED. No graded
 * assessment sets exist for FF2-M1 yet; practice stands at 0.
 * Carried notes (Division draft, not resolved here): L02’s register
 * title names vertical ventilation while the bodies teach vertical
 * and horizontal openings under one coordination rule; L03’s package
 * title adds Mayday support but no M1 body teaches a Mayday
 * procedure — readiness and softening only; the gap stands named.
 */
export type Ff2M1Lesson = {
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

export const FF2_M1_LESSONS: Ff2M1Lesson[] = [
 {
  "id": "FF2-M1-L01",
  "title": "CAN Progress Reports & Command Transfers",
  "body": "## Lesson 1.1 (FF2-M1-L01): ICS Company Support, CAN Reports & Transfer of Command\nFirefighter II personnel serve as senior firefighters able to coordinate fire attack teams and support initial Command (`IFSTA 8th Ed. Ch. 18 [UNVERIFIED]`; `NFPA 1010 (2024) FF-II JPR [UNVERIFIED]`). Standardize every interior update into a crisp **CAN report**:\n- **C — Conditions:** Visible fire/smoke/heat status and structural cues (\"Zero visibility, moderate heat, fire darkening down on Side B\").\n- **A — Actions:** What the crew is doing right now (\"Advancing 1-3/4 in. attack line down center hallway\").\n- **N — Needs:** Specific resource or tactical support (\"Need backup line at Side A door and horizontal vent at Side B window on my mark\").\n\n### 1.1 Establishing, Operating, and Transferring Command (NIMS-ICS 200)\nWhen first on scene of a working emergency, establish command clearly on the radio:\n1. **Arrive and identify:** State unit designation, exact location, and brief size-up (building height/occupancy, Side A–D conditions visible, smoke/fire location, life-safety hazards).\n2. **Name command:** Assign a clear geographic name (e.g., \"Main Street Command\") rather than a unit number that changes when command transfers.\n3. **Declare mode:** Choose **offensive** (interior rescue/suppression), **defensive** (exterior exposure/master streams due to untenable collapse or life-safety risk), or **investigative** mode.\n4. **Maintain span of control:** Delegate tasks into divisions (floors/levels) or groups (functional tasks like Search, Ventilation, Water Supply) keeping 3–7 reports per supervisor.\n5. **Transfer command formally:** Provide the relieving officer with a structured briefing—current incident status, location/progress of active companies on Sides A–D, unaddressed hazards, water supply status, accountability/PAR status, and pending tactical needs—then announce transfer of command over the radio so all crews know who holds command authority.\n\n### 8.1 Incident Action Planning & Size-Up Progression (FF-II Chapter 1)\nWhen assuming initial command under NIMS-ICS 200, use a repeatable decision sequence so radio reports stay crisp under stress. First, state **arrival conditions** (construction type, number of stories, occupancy, visible smoke/fire volume and color, location on Sides A–D, and known occupant rescues). Second, establish **strategic priorities** in order: life safety, incident stabilization, and property conservation. Third, assign **clear tactical objectives**—never tell a company only to \"help out.\" Assign a specific geographic division (such as Division 2) or functional group (such as Search Group, Ventilation Group, or Water Supply Group), name the supervisor responsible, and verify radio channel discipline. Maintain a written tactical worksheet or board tracking crew entry times, cylinder pressures, and **Personnel Accountability Report (PAR)** benchmarks after any major operational milestone (knockdown, collapse warning, evacuation signal, or transfer of command).\n\nDuring **transfer of command**, face-to-face communication is ideal when safe. Walk the incoming officer through: (1) incident address, occupancy, and hazards; (2) tactical mode (offensive, defensive, or investigative); (3) location and progress of every assigned company on Sides A–D; (4) confirmed water supply and backup line status; (5) known victims, rescues completed, or unsearched compartments; and (6) immediate resource requests already en route. Once the briefing concludes, the **incoming officer** announces assumption of command over the primary channel so every operating unit recognizes the single point of authority.",
  "objectives": [
   "Transmit a CAN progress report in the body’s fixed structure — Conditions (visible fire/smoke/heat status and structural cues), Actions (what the crew is doing right now), Needs (the specific resource or tactical support required) — keeping every interior update in that form.",
   "Establish initial command on arrival: state unit designation and exact location with a brief size-up (building height/occupancy, visible conditions, smoke/fire location, life-safety hazards), name command by a clear geographic name rather than a unit number, and declare the operating mode — offensive, defensive, or investigative.",
   "Organize assigned companies into geographic divisions or functional groups, each with a named supervisor, keeping span of control at three to seven reports per supervisor, and assign specific tactical objectives rather than general help.",
   "Transfer command formally: brief the relieving officer on current incident status, the location and progress of every active company, unaddressed hazards, water supply status, and accountability/PAR status — tracking PAR benchmarks on a tactical worksheet after major milestones (knockdown, collapse warning, evacuation signal, transfer of command) — and complete the transfer by announcement over the radio so all crews know who holds command authority."
  ],
  "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
  "practiceItemCount": 0,
  "quizItems": [],
  "flashcards": [],
  "bankItems": [],
  "seatNote": "No graded assessment set exists for this lesson yet — practice stands at 0, stated, not padded. Sets follow the standing pattern: Division cuts from the mapped pool, PLI grades, App seats as graded."
 },
 {
  "id": "FF2-M1-L02",
  "title": "Coordinating Interior Attack with Vertical Ventilation",
  "body": "## Lesson 1.2 (FF2-M1-L02): Coordinating Multi-Company Interior Attack & Tactical Ventilation\nSynchronize attack, backup, search, and ventilation companies so air movement works *for* interior crews (`IFSTA 8th Ed. Ch. 18–19 [UNVERIFIED]`). Never vent an exhaust opening until the interior attack team confirms water on the seat of the fire or immediate readiness—uncoordinated vertical or horizontal venting converts ventilation-limited smoke into rapid fire growth across search crews.\n\n### 1.2 Coordinating Interior Attack & Incident Reports\nWhen coordinating an interior structure fire attack, verify **two-in/two-out** Rapid Intervention Team (RIT) readiness, confirm continuous water supply, synchronize ventilation with nozzle advancement, and track crew air reserves. After returning to quarters, complete accurate, factual **incident reports** (such as NFIRS/NERIS-compatible records per AHJ): document observed facts—times, arrival conditions, actions taken, injuries, exposures, and equipment used—**never** opinions, speculation, or unverified blame.",
  "objectives": [
   "Synchronize attack, backup, search, and ventilation companies so air movement works for the interior crews rather than against them.",
   "Hold any exhaust opening — vertical or horizontal — until the interior attack team confirms water on the seat of the fire or immediate readiness, and explain why uncoordinated venting converts ventilation-limited smoke into rapid fire growth across search crews.",
   "Verify, while coordinating the attack, the body’s support checks: two-in/two-out rapid-intervention readiness, continuous water supply, ventilation synchronized with nozzle advancement, and crew air reserves tracked."
  ],
  "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
  "practiceItemCount": 0,
  "quizItems": [],
  "flashcards": [],
  "bankItems": [],
  "seatNote": "No graded assessment set exists for this lesson yet — practice stands at 0, stated, not padded. Sets follow the standing pattern: Division cuts from the mapped pool, PLI grades, App seats as graded."
 },
 {
  "id": "FF2-M1-L03",
  "title": "Fireground Rapid Intervention Readiness",
  "body": "## Lesson 1.3 (FF2-M1-L03): Rapid Intervention Crew Readiness & Mayday Support\nA dedicated Rapid Intervention Crew (RIC) stages outside Side A/C with forcible entry irons, thermal imager, search rope, spare SCBA/RIT pack (universal air connection + spare mask), and ground ladders placed at upper-floor escape windows. Conduct continuous **360 softening** (unlocking Side C doors, removing bars, pre-throwing ladders) so egress options exist before a Mayday occurs.\n\n### 1.2 Coordinating Interior Attack & Incident Reports\nWhen coordinating an interior structure fire attack, verify **two-in/two-out** Rapid Intervention Team (RIT) readiness, confirm continuous water supply, synchronize ventilation with nozzle advancement, and track crew air reserves. After returning to quarters, complete accurate, factual **incident reports** (such as NFIRS/NERIS-compatible records per AHJ): document observed facts—times, arrival conditions, actions taken, injuries, exposures, and equipment used—**never** opinions, speculation, or unverified blame.",
  "objectives": [
   "Stage a dedicated Rapid Intervention Crew outside the structure with its full kit as the body lists it: forcible-entry irons, thermal imager, search rope, and a spare SCBA/RIT pack with universal air connection and spare mask, with ground ladders placed at upper-floor escape windows.",
   "Conduct continuous 360 softening of the structure — unlocking rear doors, removing bars, and pre-throwing ladders — so egress options exist before a Mayday occurs.",
   "Verify two-in/two-out rapid-intervention readiness as a precondition of interior operations, as the chapter body seats it alongside attack coordination."
  ],
  "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
  "practiceItemCount": 0,
  "quizItems": [],
  "flashcards": [],
  "bankItems": [],
  "seatNote": "No graded assessment set exists for this lesson yet — practice stands at 0, stated, not padded. Sets follow the standing pattern: Division cuts from the mapped pool, PLI grades, App seats as graded."
 }
];
