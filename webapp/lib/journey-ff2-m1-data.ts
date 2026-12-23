/**
 * FF-II Module 1 journey data — bodies assembled verbatim by script from
 * Division’s journey slice of record (Session 14 Module 1 sections +
 * Session 04 IFSTA 8th-edition guide extracts: Ch. 1 §1.1/§1.2 + §8.1),
 * Dec 22, 2026. Objectives: Division seated-objectives draft in seated
 * form (Traced tails stripped), PLI review PASS, Eric SME pass
 * Dec 22, 2026 — objectives only; lessons NOT VERIFIED. Graded
 * assessment sets seated Dec 22, 2026 (PLI 441st): L01 13/15
 * (ff2-096 + ff2-097 struck) · L02 seats nothing (total gap) ·
 * L03 1/15 (pool-scope adjudicated — ff2-208 only).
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
  "practiceItemCount": 13,
  "quizItems": [
   {
    "stem": "Command of a working fire is being transferred to the incoming chief. A proper transfer-of-command briefing covers the incident status and conditions, the objectives and strategy in progress, assignments and resources committed or en route, and known safety hazards. It does NOT include:",
    "choices": [
     "Current incident status and conditions",
     "Objectives, strategy, and assignments in progress",
     "Resources committed, resources en route, and known safety hazards",
     "Personal opinions about the property owner's cooperation"
    ],
    "key": 3,
    "rationale": "A transfer briefing is a factual handoff — situation, objectives, assignments, resources, hazards — delivered face-to-face when possible and complete only when the incoming officer accepts command. Commentary about the owner is not a briefing element and does not belong in one.",
    "citation": "NFPA 1010 §7.3 (transfer of command)",
    "bankId": "ff2-002",
    "servesObjective": "OBJ-4"
   },
   {
    "stem": "Command asks your crew, working inside, for a progress report. A useful interior report follows the LCAN format:",
    "choices": [
     "Guesses, assumptions, and neighbor comments",
     "Colors, apparatus numbers, and arrival times",
     "Costs, attitudes, and news value — what the incident has cost, how the crews feel, and what the neighbors are saying about it",
     "Location, Conditions, Actions, Needs — where you are, what you are seeing, what you are doing, and what you need"
    ],
    "key": 3,
    "rationale": "Essentials 8e (FF-II Ch. 1, Incident Scene Operations) teaches the progress report as LCAN — Location, Conditions, Actions, Needs. The CAN form drops the element command needs first: where the reporting crew is. An LCAN report gives command decision-grade information in seconds: location, conditions found, actions underway, and the resources or relief needed. Clear, structured radio traffic is a team-leader skill, and Firefighter II is where it is tested. FF-II Ch. 1 serves NFPA 1010 §7.2, the communications JPR.",
    "citation": "IFSTA Essentials 8e, FF-II Ch. 1 (Incident Scene Operations — LCAN progress report)",
    "bankId": "ff2-047",
    "servesObjective": "OBJ-1"
   },
   {
    "stem": "When an acting officer determines that additional resources are needed (§7.2.2 — request support), the request must communicate:",
    "choices": [
     "A general call for 'everything available' and hope the right resources are sent",
     "The specific resource needed (type and kind), the quantity, the urgency or time needed, and where it should report or stage",
     "The name of the officer making the request and their rank so the request carries the weight of rank behind it, and nothing about what is actually needed",
     "A request for mutual aid only, never for additional alarms, so staging and accountability are left to chance"
    ],
    "key": 1,
    "rationale": "A support request that names the resource (type and kind), the count, the urgency, and where it should report lets command and dispatch fill it without a second conversation; 'send everything' and rank-based requests waste the resource system, and a request without a reporting location sends help to the wrong place even when the right units roll.",
    "citation": "NFPA 1010 (2024) §7.2.2",
    "bankId": "ff2-104",
    "servesObjective": "OBJ-1"
   }
  ],
  "flashcards": [
   {
    "front": "The incident report for a working fire is due, and the call was complicated. The rule for that report is that it must be:",
    "back": "Complete, factual, and finished within the department's required timeframe — incident reports are official records that investigators, insurers, and courts may read — The report is the incident's permanent record: times, conditions found, actions taken, and observations — complete and factual, including the parts that did not go well. An edited memory poisons investigations and after-action reviews alike.",
    "bankId": "ff2-046",
    "servesObjective": "BODY-ONLY"
   },
   {
    "front": "A television reporter at a fatal fire asks you what caused it. The correct response is to:",
    "back": "Decline to speculate and refer the reporter to the incident commander or the public information officer — Cause is the investigator's determination, made from evidence — and a firefighter's offhand theory on camera can compromise an investigation and wound a grieving family. Media inquiries route to the commander or PIO, every time.",
    "bankId": "ff2-049",
    "servesObjective": "BODY-ONLY"
   },
   {
    "front": "During cleanup you find a section of attack line with a cut jacket that nobody noticed during the fire. Before the apparatus goes back in service, you should:",
    "back": "Report the damage, document it, and take the length out of service for testing or repair per department procedure — Damage found at cleanup is how departments prevent the next fireground failure. Report it, write it down, take the length out of service, and let inspection and testing decide its fate — the same documentation discipline that runs hose records, incident reports, and the whole Firefighter II job.",
    "bankId": "ff2-050",
    "servesObjective": "BODY-ONLY"
   },
   {
    "front": "A chief arrives at your incident, listens to your transfer briefing, and says she wants two more minutes of information before she decides. Until she accepts command, the incident is commanded by:",
    "back": "You — command transfers only when the incoming officer accepts it after the briefing; until then the original commander remains in command — Arrival does not transfer command; acceptance does. The briefing informs the decision, and until the incoming officer accepts, responsibility stays exactly where it was — there is never a vacancy in command.",
    "bankId": "ff2-054",
    "servesObjective": "OBJ-4"
   },
   {
    "front": "A week after an incident, you discover an error in a report you already submitted. The correct way to fix the official record is to:",
    "back": "File a supplement or addendum that identifies the error and states the correction, leaving the original report intact — Official records are corrected transparently: the original stands, and the addendum shows what changed, when, and by whom. A silently rewritten record destroys the credibility of every other record the department keeps.",
    "bankId": "ff2-095",
    "servesObjective": "BODY-ONLY"
   },
   {
    "front": "During a face-to-face transfer of command, the outgoing incident commander must brief the incoming commander on:",
    "back": "Situation status (what has happened and conditions found), actions taken and resources committed, and current needs or problems — Transfer works only when the incoming commander receives the whole picture in one disciplined pass — what the incident is doing, what is already committed and where, and what is needed next. Radio-chatter summaries, rank alone, and a bare 'you have it' each leave the incoming officer commanding a picture they have not actually been given.",
    "bankId": "ff2-100",
    "servesObjective": "OBJ-4"
   }
  ],
  "bankItems": [
   {
    "stem": "In incident reports and size-up discussions, describing a crew member's actions as 'freelancing' means the member was:",
    "choices": [
     "Working independently, outside the incident action plan and without an assignment or accountability — regardless of how hard or well-intentioned the work was",
     "Working a second job while off duty",
     "Volunteering without pay on a day off",
     "Assigned to the staging area with no task yet"
    ],
    "key": 0,
    "rationale": "Freelancing names an accountability failure, not a motivation failure: a firefighter command cannot locate, supervise, or protect. The term carries no judgment about effort — some of the hardest work on a fireground is still freelancing if nobody assigned it.",
    "citation": "NFPA 1550 §21.5",
    "bankId": "ff2-098",
    "servesObjective": "BODY-ONLY"
   },
   {
    "stem": "After a dramatic rescue, a firefighter wants to post scene photographs from a personal phone to a personal social media account. Under standard department practice and professional ethics, the correct course is:",
    "choices": [
     "Post them if no faces are visible",
     "Post them after the incident report is filed",
     "Do not post them — incident imagery is department-controlled documentation, and posting it can violate the privacy of the people the department served; only authorized releases go out, through the public information function",
     "Post them to a private account, which makes them non-public"
    ],
    "key": 2,
    "rationale": "The people in those photographs did not consent to become content, and 'private account' screenshots travel. Scene documentation belongs to the incident record and the department's release process — the same referral-to-the-PIO discipline that governs reporters' questions.",
    "citation": "UNVERIFIED",
    "bankId": "ff2-099",
    "servesObjective": "BODY-ONLY"
   },
   {
    "stem": "The narrative portion of an incident report (§7.2.1) must be:",
    "choices": [
     "Only the checkboxes — the narrative is optional; a written narrative adds nothing the checkboxes do not already say, so the narrative section is left blank as a matter of routine",
     "A factual, complete, and chronological account of the incident and the unit's actions, without personal opinions or conclusions",
     "A persuasive argument for the department's position in any dispute before the facts are in",
     "Completed only when someone is injured or charged, however serious the incident was"
    ],
    "key": 1,
    "rationale": "The incident report is a legal and operational record: complete, chronological, and confined to observed fact — opinions and conclusions corrupt its evidentiary value and its usefulness to the next reader. The narrative is where the facts live (not the checkboxes), it is written whether or not anyone is charged, and the involved officer's own account is the most valuable, not a conflict to avoid.",
    "citation": "NFPA 1010 (2024) §7.2.1",
    "bankId": "ff2-146",
    "servesObjective": "BODY-ONLY"
   },
   {
    "stem": "Under the incident management system's communications discipline, radio traffic uses:",
    "choices": [
     "Ten-codes are preferred because they are shorter on every incident, including multi-agency ones",
     "Agency-specific codes should be used so mutual-aid companies can identify the speaker's home agency, stamping every transmission with the agency that sent it",
     "Clear text (plain language) — avoiding ten-codes and agency-specific jargon so all agencies understand the message",
     "Codes are required to keep radio traffic confidential and efficiency requires it"
    ],
    "key": 2,
    "rationale": "Plain language is an interoperability rule, not a style preference: on a multi-agency incident, a ten-code that means one thing in one county and something else in the next is a hazard wearing a uniform — NIMS communications run on clear text so every listener decodes the same message. Codes are not encryption, brevity does not require them, and dispatch does not own a translation duty.",
    "citation": "IFSTA Essentials 8e (FF-II volume)",
    "bankId": "ff2-147",
    "servesObjective": "BODY-ONLY"
   }
  ],
  "seatNote": "Graded set seated Dec 22, 2026 (Division filing · PLI 441st): 13 of 15 — quiz 3 · flashcards 6 · bank 4. ff2-096 STRUCK (duplicate of ff2-147; the IFSTA-cited form rides) and ff2-097 STRUCK (Mayday transmission keyed to a procedure no M1 body teaches — the Mayday-procedure gap stands module-level, unfilled, as named in this data file's header). OBJ-2 and OBJ-3 draw zero items across the whole pool — sustained as pool fact; the shortfall is the pool, not a seating choice."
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
  "seatNote": "Seats NOTHING (PLI 441st): the pool holds one item (THIN) and it serves none of this lesson's objectives — the total-gap empty frame, as graded; the item holds in the pool. Cure route: pool read / post-well authoring, not seating. No graded set is seated for this lesson."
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
  "practiceItemCount": 1,
  "quizItems": [
   {
    "stem": "At a working structure fire, command designates one crew as the rapid intervention crew (RIC). What defines that assignment?",
    "choices": [
     "It is a dedicated crew whose only assignment is the rescue of firefighters — positioned outside the hazard area, trained and equipped, ready to deploy the moment a firefighter is lost, trapped, or in distress",
     "It is the next-arriving crew, given fire attack duties on arrival and reassigned to rescue work only if a MAYDAY is called — the crew closest to the door becomes the rescue crew when the call comes",
     "It is any two firefighters standing outside the building who can be sent in if someone gets in trouble",
     "It is the crew assigned to overhaul and salvage, which doubles as the rescue crew if a firefighter goes down, since overhaul crews are already working throughout the building"
    ],
    "key": 0,
    "rationale": "Dedication is the whole design. A crew that must first be pulled off an assignment, re-briefed, and re-equipped spends the trapped firefighter's remaining air before it moves; the RIC is held out of the work precisely so that none of that assembly stands between the MAYDAY and the rescue. NFPA 1407 defines the crew by that dedication — assigned for rapid deployment to rescue lost or trapped members — and a RIC given another task is a rescue crew in name only.",
    "citation": "NFPA 1407 (rapid intervention crew — dedicated crew definition); IFSTA Essentials 8e, FF-II Ch. 1 (Incident Scene Operations); NFPA 1010 (2024) §7.3",
    "bankId": "ff2-208",
    "servesObjective": "OBJ-1"
   }
  ],
  "flashcards": [],
  "bankItems": [],
  "seatNote": "Seats 1 of 15 (PLI 441st, pool-scope adjudicated): ff2-208 only, at OBJ-1. The set's other items are Driver/Operator hydraulics and apparatus matter the mapping seated at a rapid-intervention lesson; PLI returned that family to pool adjudication — its home is the D/O lane's pools — rather than mislabel it as RI instruction, so it does not seat here. OBJ-2 and OBJ-3 draw zero items — the lesson's real gaps, named."
 }
];
