// FF-I Module 2 journey — bodies assembled verbatim from Division's
// journey slice (hidden_files/journey-slice-ff1-m2): Session 14 Module 2
// per-lesson sections + Session 03 IFSTA 8th-edition guide chapter
// extracts (Ch. 5, Ch. 12, Ch. 4). Objectives: Division seated-objectives
// draft (Dec 21, 2026), PLI review PASS, Eric SME pass Dec 22, 2026
// (pass-all) — OBJECTIVES only. Lessons NOT VERIFIED. Basis: IFSTA
// Essentials 8th edition; NFPA 1010 is the underlying JPR standard only.
// House-rule fence: the side lettering A=front · B=left · C=back ·
// D=right is Eric's house rule, never an Essentials clause — it is
// carried as the location vocabulary only, per Division's fence.
// Register note: the source module numbers five lessons (S14 §2.1–2.5,
// internal headers offset by one from the register); this journey seats
// the slice's three register lessons. Named gaps stand: L02 carries no
// collapse-withdrawal threshold (none in the bodies); L03's assessment
// pool is ZERO at source. No graded assessment set exists for FF1-M2
// yet — practice stands at 0, honestly.
export const FF1_M2_LESSONS = [
 {
  "id": "FF1-M2-L01",
  "title": "Ventilation-Limited Fire Dynamics & Flow Paths",
  "body": "**Instructional Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition (primary instructional text); **NFPA 1010 (2024)** referenced strictly as underlying Job Performance Requirement (JPR) mapping only.\n**Verification Status:** Exact chapter/page and JPR clause references are labeled `[UNVERIFIED]` until audited against licensed primary texts.\n\n---\n\n## Lesson 2.2 (FF1-M2-L02): Ventilation-Limited Fires, Flow Paths & Door Control\nModern synthetic furnishings consume room oxygen quickly, driving most residential fires into a **ventilation-limited** state before apparatus arrive. Heavy, dark, turbulent, pulsing smoke at a closed doorway or window signals fuel-rich, oxygen-starved gases ready to erupt when given fresh air.\n- **Flow Path Discipline:** Heat and smoke move from high-pressure fire compartments toward lower-pressure exhaust openings while cool air draws inward toward the fire.\n- **Door Control:** Keep entry doors closed or tightly chocked until the charged hoseline is flaked, bled of air, and ready to flow water—unplanned door opening or premature window breaking accelerates flashover directly onto crews.\n\n---\n\n## Chapter 5 — Fire Dynamics\n**Objectives:** Explain the fire tetrahedron, heat transfer modes, stages of fire development, flow paths, and rapid fire development hazards.\n\nSustained flaming combustion requires four elements (**fire tetrahedron**): fuel, oxygen (oxidizing agent), heat, and an uninhibited chemical chain reaction. Heat moves by **conduction** (direct contact), **convection** (heated fluid/gas movement), and **radiation** (electromagnetic waves across space).\n\nModern residential structures frequently shift from **fuel-limited** to **ventilation-limited** conditions early because tight building envelopes trap heat while synthetic furnishings release high heat loads. Key operational concepts include:\n- **Neutral plane:** Boundary between buoyant outflowing hot gases and cooler inflowing air at an opening.\n- **Flow path:** Volume between an inlet (fresh air source) and an outlet (exhaust opening); crews operating directly inside a hot exhaust flow path face extreme thermal risk.\n- **Flashover indicators:** Dark turbulent smoke banking low, high heat forcing crews to the floor, **rollover** (intermittent flames igniting in the upper smoke layer), and pulsing smoke pressure.\n- **Backdraft indicators:** Tightly sealed building, hot dark smoke pulsing in and out (\"breathing\") from small gaps, blackened windows, and little visible flame.\n\n## Chapter 12 — Tactical Ventilation\n**Objectives:** Coordinate horizontal and vertical ventilation with fire attack to improve tenability without triggering flashover or backdraft.\n\nNever ventilate a ventilation-limited fire **before** water is ready to apply.\n- **Horizontal ventilation:** Natural openings (doors/windows) or mechanical fans (positive-pressure ventilation — PPV — or negative-pressure ejectors). Verify downwind exhaust opening and clear crew exit path before starting PPV blowers.\n- **Vertical ventilation:** Cut openings directly above the fire on the roof. Place **two ladders** on opposite sides when feasible (primary access and secondary escape), sound the roof ahead of every step, work upwind, cut a clean rectangular opening (typically ≥ 4 ft × 4 ft) without cutting main rafters, and **pull the ceiling below** with a pike pole so buoyant gases escape freely. *(Underlying JPRs: NFPA 1010, 2024 §§6.3.11, 6.3.12.)*\n\n*Body of record: Session 14 Module 2 extract + Session 03 IFSTA 8th-edition guide extracts (Division journey slice, journey-slice-ff1-m2), seated verbatim.*",
  "practiceItemCount": 5,
  "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
  "objectives": [
   "Recognize a ventilation-limited fire from its smoke indicators: heavy, dark, turbulent, pulsing smoke at a closed doorway or window signaling fuel-rich, oxygen-starved gases ready to erupt when given fresh air — the condition modern synthetic furnishings produce as they consume room oxygen before apparatus arrive.",
   "Describe the flow path: heat and smoke move from the high-pressure fire compartment toward lower-pressure exhaust openings while cool air draws inward toward the fire, across the neutral plane at an opening — and state why a crew operating inside a hot exhaust flow path faces extreme thermal risk.",
   "Apply door control: keep entry doors closed or tightly chocked until the charged hoseline is flaked, bled of air, and ready to flow water; never open a door unplanned, break windows prematurely, or ventilate a ventilation-limited fire before water is ready to apply.",
   "Distinguish the rapid-fire-development indicator sets: flashover (dark turbulent smoke banking low, high heat forcing crews to the floor, rollover flames igniting in the upper smoke layer) versus backdraft (tightly sealed building, hot dark smoke pulsing in and out of small gaps, blackened windows, little visible flame)."
  ],
  "quizItems": [
   {
    "stem": "A room has been closed up and burning with limited ventilation: dense black smoke under pressure, little visible flame, smoke-stained windows, and air being pulled inward at small gaps. These are warning signs of:",
    "choices": [
     "A Class D fire involving combustible metals in the compartment",
     "A backdraft when oxygen is suddenly introduced",
     "Flashover",
     "A fully extinguished fire"
    ],
    "key": 1,
    "rationale": "A ventilation-limited fire leaves the compartment full of heated, fuel-rich gases starved of oxygen. Opening the wrong door or breaking the wrong window feeds it air all at once, and the mixture can ignite explosively — a backdraft (smoke explosion). The correct response is coordinated ventilation and charged lines before or as openings are made, never a lone, unannounced entry.",
    "citation": "NFPA 1010 §6.3 (fire behavior — ventilation-limited fires)",
    "bankId": "ff1-015",
    "servesObjective": "OBJ-4"
   },
   {
    "stem": "Normal air contains about 21% oxygen. As a compartment fire consumes oxygen and levels fall toward roughly 16% or below, the fire will typically:",
    "choices": [
     "Burn noticeably hotter and faster as the available oxygen is used up by the fire around it, flaming harder the lower the oxygen falls in the room",
     "Ignite the smoke layer immediately",
     "Turn its smoke white and thin",
     "Die down in open flaming — while still producing large amounts of toxic, fuel-rich smoke that can ignite if air is suddenly admitted"
    ],
    "key": 3,
    "rationale": "Flaming combustion needs oxygen; starve the fire of it and visible flame subsides — but the fuel keeps pyrolyzing in the heat, so the compartment fills with carbon monoxide and unburned gases. That is precisely the setup that punishes an uncoordinated opening: the fire looks \"down\" while it is actually loaded. Less flame in a sealed building is a condition to respect, not a victory to announce.",
    "citation": "NFPA 1010 §6.3 (fire behavior — ventilation-limited fires)",
    "bankId": "ff1-022",
    "servesObjective": "OBJ-1"
   },
   {
    "stem": "Until a charged attack line is in position and ready, a crew making entry should practice door control, meaning:",
    "choices": [
     "Remove the door from its hinges for a faster exit",
     "Wedge the door fully open so it cannot close on the hoseline, and leave it wedged for the whole interior operation until the fire is out and overhauled by the crew inside",
     "Open the door once, fully, and leave it open",
     "Keep the entry door as closed as possible — limiting the air track feeding the fire and slowing the flow path that an open door creates toward the crew's opening"
    ],
    "key": 3,
    "rationale": "A modern fuel load in a closed house is usually ventilation-limited: the door the crew opens becomes the fire's air supply and its exhaust track, and fire will grow toward that opening on the new air. Controlling the door — opening only as much as needed, only when the line is ready — keeps the fire's growth on the crew's schedule instead of the fire's. Wedging it wide open (B) or removing it (A) hands the fire unlimited air and a permanent flow path.",
    "citation": "NFPA 1010 §6.3 (ventilation — door control and flow path)",
    "bankId": "ff1-086",
    "servesObjective": "OBJ-3"
   }
  ],
  "bankItems": [],
  "flashcards": [
   {
    "front": "Before committing firefighters onto a roof for vertical ventilation, the roof is sounded — struck with a tool — because sounding tells the crew:",
    "back": "Whether the decking is solid underfoot or spongy and fire-weakened — a roof that sounds and feels soft is telling the crew it may not hold them — Fire attacks a roof from underneath, where the crew cannot see it: decking can be burned to a shell that looks intact from above. Sounding is the crew's way of asking the structure a question before trusting it with their weight — solid decking answers firm; fire-weakened decking answers hollow and spongy. The tool strike is a load test at walking scale, and its answer decides where feet go.",
    "bankId": "ff1-311",
    "servesObjective": "BODY-ONLY"
   },
   {
    "front": "A louver cut for vertical ventilation is made by:",
    "back": "Cutting a series of parallel kerfs within a framed opening so the decking strips fold down like louver slats — opening the hole in sections while keeping the cut controlled — The louver answers a control problem: a ventilation hole must open fully, but the firefighter making it is standing on the structure being cut. Working in parallel strips inside a framed outline lets the crew open the hole section by section, folding each strip down as it frees — the roof opens progressively, the cutters keep their footing and their outline, and the hole's size stays a decision instead of an accident.",
    "bankId": "ff1-313",
    "servesObjective": "BODY-ONLY"
   }
  ],
  "seatNote": "Assessment set seated as graded (PLI 427th, Dec 22, 2026): 5 of 15 — quiz 3 · flashcards 2 · bank draft 0. Shortfall sustained as pool-size; the empty slots stand empty and are not backfilled."
 },
 {
  "id": "FF1-M2-L02",
  "title": "Construction Types I–V & Collapse Indicators",
  "body": "**Instructional Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition (primary instructional text); **NFPA 1010 (2024)** referenced strictly as underlying Job Performance Requirement (JPR) mapping only.\n**Verification Status:** Exact chapter/page and JPR clause references are labeled `[UNVERIFIED]` until audited against licensed primary texts.\n\n---\n\n## Lesson 2.3 (FF1-M2-L03): Building Construction Types I–V & Collapse Indicators\nRecognize all five structural construction classifications (`IFSTA 8th Ed. Ch. 3 [UNVERIFIED]`):\n- **Type I (Fire-Resistive):** Protected concrete/steel; high heat retention.\n- **Type II (Noncombustible):** Unprotected steel bar joists—elongates and fails rapidly under fire heat.\n- **Type III (Ordinary):** Masonry exterior walls with combustible wood-joist interior framing (hidden void fire spread).\n- **Type IV (Heavy Timber):** Large-dimension solid/laminated timber; resists early collapse better than lightweight framing.\n- **Type V (Wood Frame):** Lightweight engineered trusses and OSB I-joists—prone to **rapid early floor/roof collapse** (especially above basement fires).\n\n---\n\n## Chapter 4 — Building Construction\n**Objectives:** Identify the five primary building construction types, load-bearing elements, roof designs, and collapse warning signs impacting firefighter safety.\n\nUnderstanding how structures react to fire directs both attack strategy and crew exit triggers:\n- **Type I (Fire-Resistive):** Protected steel or reinforced concrete; resists structural collapse longest but retains intense heat and heavy smoke inside compartments.\n- **Type II (Noncombustible):** Unprotected steel or concrete; unprotected steel members lose strength rapidly at elevated fire temperatures (~1,000°F–1,100°F) and can fail suddenly under roof loads.\n- **Type III (Ordinary):** Noncombustible exterior masonry walls with wood-frame interior floors/roofs; watch for concealed void-space fire travel and unstable masonry parapets.\n- **Type IV (Heavy Timber):** Masonry exterior walls with large-dimension solid or laminated wood columns, beams, and decking; chars slowly before losing section.\n- **Type V (Wood Frame):** Combustible framing throughout; modern **lightweight engineered trusses** (wood I-joists, gusset-plate roof trusses) fail far faster under direct fire impingement than legacy solid-sawn joists.\n\nAlways watch for collapse indicators: sagging rooflines or floors, cracking masonry walls, bulging exteriors, unusual creaking/popping noises, and smoke or water pushing directly out of mortar joints or soffits.\n\n*Body of record: Session 14 Module 2 extract + Session 03 IFSTA 8th-edition guide extracts (Division journey slice, journey-slice-ff1-m2), seated verbatim.*",
  "practiceItemCount": 12,
  "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
  "objectives": [
   "Identify the five building construction classifications and state each type's structural system in the bodies' terms: Type I fire-resistive (protected concrete/steel), Type II noncombustible (unprotected steel), Type III ordinary (masonry exterior walls, combustible wood-joist interior), Type IV heavy timber (large-dimension solid/laminated timber), Type V wood frame (lightweight engineered trusses and OSB I-joists).",
   "State the fire-behavior weakness the bodies assign to each type: Type I retains intense heat and heavy smoke; unprotected Type II steel elongates and fails rapidly under fire heat; Type III hides void-space fire spread behind masonry; Type IV chars slowly and resists early collapse better than lightweight framing; Type V lightweight framing is prone to rapid early floor/roof collapse, especially above basement fires.",
   "Recognize collapse indicators on scene: sagging rooflines or floors, cracking masonry walls, bulging exteriors, unusual creaking or popping noises, and smoke or water pushing directly out of mortar joints or soffits."
  ],
  "quizItems": [
   {
    "stem": "The most common type of construction for single-family homes — a wood frame with no inherent fire resistance — is classified as:",
    "choices": [
     "Type V, wood frame",
     "Type IV, heavy timber",
     "Type III, ordinary",
     "Type I, fire-resistive"
    ],
    "key": 0,
    "rationale": "Type V is wood frame: the structure itself is fuel. It is the construction firefighters meet most often in residential work and the one that tolerates the least fire involvement before structural failure — a fact that shapes how aggressively crews can work inside.",
    "citation": "NFPA 1010 §6.3 (building construction types)",
    "bankId": "ff1-027",
    "servesObjective": "OBJ-1"
   },
   {
    "stem": "In balloon-frame construction, the feature that most changes fire behavior compared with modern platform framing is:",
    "choices": [
     "The absence of a basement",
     "Wiring run through steel conduit",
     "The use of brick veneer on the exterior, which changes how the walls carry heat and how the building is classified for the response plan",
     "Wall studs that run continuously from the foundation to the roof, leaving open channels that let fire travel vertically inside walls"
    ],
    "key": 3,
    "rationale": "Balloon framing (common in older homes) has no built-in firestopping at each floor: fire in a first-floor wall can run the open stud channel straight to the attic, appearing two floors away from where it started. Platform framing builds one floor at a time, and the top and bottom plates act as natural firestops. Finding balloon framing changes the overhaul priority — check walls on every floor and the attic.",
    "citation": "NFPA 1010 §6.3 (wood-frame construction)",
    "bankId": "ff1-028",
    "servesObjective": "OBJ-2"
   },
   {
    "stem": "Type III (ordinary) construction is characterized by:",
    "choices": [
     "A steel frame fully protected with spray-on fireproofing on every member, inside and out of the building",
     "Interior and exterior walls both of solid heavy timber",
     "Prefabricated metal panels over foam insulation",
     "Exterior walls of masonry (noncombustible) with interior structural members, floors, and roof of wood"
    ],
    "key": 3,
    "rationale": "Ordinary construction is the classic main-street building: brick or block walls that look substantial, hiding combustible wood joists inside — often resting in pockets in the masonry wall, so a floor collapse can pull the wall down with it. The masonry shell is not a promise about the interior.",
    "citation": "NFPA 1010 §6.3 (building construction types)",
    "bankId": "ff1-030",
    "servesObjective": "OBJ-1"
   }
  ],
  "bankItems": [
   {
    "stem": "Older commercial buildings with bowstring truss roofs are a recognized collapse concern because:",
    "choices": [
     "They are always framed with unprotected lightweight wood",
     "The curved top chord always conceals a cockloft fire",
     "The wide, open floor area depends on a truss system that, once weakened by fire, can fail suddenly across the whole span — a pattern behind multiple firefighter line-of-duty deaths in mercantile buildings",
     "A ventilation crew can never work on one under any conditions"
    ],
    "key": 2,
    "rationale": "The bowstring's virtue — a big column-free sales floor — is its hazard: the entire roof rides on a small number of trusses spanning wall to wall, so fire destroying one truss or its connections can drop the roof across the whole occupancy at once, often early and without the localized sagging of conventional joists. Recognizing the profile from the street (the arched roofline) is Firefighter I size-up information that gets reported, not admired.",
    "citation": "NFPA 1010 §6.3 (structural systems and hazards — truss roofs)",
    "bankId": "ff1-032",
    "servesObjective": "BODY-ONLY"
   },
   {
    "stem": "On the fireground, the building's contents — furniture, stock, stored materials — plus the occupants themselves are classified as:",
    "choices": [
     "Part of the dead load, because they are inside the structure and the structure carries them permanently",
     "A load the building code ignores entirely",
     "Counterweights that stabilize the structure",
     "Live load — weight the structure carries in addition to its own permanent weight (the dead load)"
    ],
    "key": 3,
    "rationale": "Loads decide how much punishment a fire-weakened structure can still take: dead load is the building itself and its permanent fixtures; live load is everything added and changeable — contents, people, and, during a fire, the considerable weight of water the crews are putting in. A stock-heavy occupancy (D's case) stresses a weakened floor far sooner than the same building empty, which is why contents are size-up information, not scenery.",
    "citation": "NFPA 1010 §6.3 (building construction fundamentals — loads)",
    "bankId": "ff1-036",
    "servesObjective": "BODY-ONLY"
   },
   {
    "stem": "A true fire wall's fireground significance is that it:",
    "choices": [
     "Is a rated, structurally independent wall designed to stop fire from passing between sections of a building or between attached buildings — a boundary crews can plan around when deciding where fire can and cannot travel",
     "Is any wall that has been painted with fire-retardant paint",
     "Must be removed by the first crew to open the building",
     "Guarantees fire can never cross it under any circumstances"
    ],
    "key": 0,
    "rationale": "A fire wall is a planned fire boundary — self-supporting even if the construction on one side collapses — so finding one in the building's layout tells command where a defensive stand is realistic. The guarantee in D is exactly what the wall is not: unprotected openings, penetrations, and a fire that goes over or around the top defeat it, which is why crews verify the boundary instead of trusting the label.",
    "citation": "NFPA 1010 §6.3 (building construction — fire walls and separations)",
    "bankId": "ff1-038",
    "servesObjective": "BODY-ONLY"
   }
  ],
  "flashcards": [
   {
    "front": "Lightweight wood trusses are a serious fireground concern primarily because they:",
    "back": "Fail early under fire conditions — the metal gusset plates holding their chords together lose grip as the wood chars, often with little warning — A truss is an engineered system of small members joined by toothed metal gusset plates. Fire attacking the shallow chords or heating the plates (which sit at the wood's surface) can collapse the whole assembly far faster than solid joists — and trusses fail as a system, not one joist at a time. Suspected truss involvement is reported up the chain immediately and argues against roof operations over a working fire.",
    "bankId": "ff1-029",
    "servesObjective": "OBJ-2"
   },
   {
    "front": "Type II (noncombustible) construction uses structural members of noncombustible or limited-combustible material, but its unprotected steel is a fireground concern because steel:",
    "back": "Loses strength as it heats — on the order of half its strength near 1,000°F — and lengthens and pushes against its connections as it expands — Steel does not burn and does not need to melt to fail: heated steel weakens progressively (course materials commonly cite roughly half its room-temperature strength lost near 1,000°F), and a long beam also grows in length as it heats, shoving walls and connections. Unlike wood, which telegraphs failure by charring, unprotected steel can sag or twist with little surface evidence — one reason Type II warehouse fires punish crews that overstay under a loaded roof.",
    "bankId": "ff1-031",
    "servesObjective": "OBJ-2"
   },
   {
    "front": "Type I (fire-resistive) construction is designed so that:",
    "back": "The structural frame is protected so the building itself remains stable for a rated period; fires in Type I buildings are typically contents fires — though heat and smoke still travel through shafts, openings, and unprotected penetrations from floor to floor — Fire-resistive construction protects the skeleton, not the contents: the furniture, stock, and finishes burn exactly like they would anywhere else, producing the same smoke and heat — the building just stands while it happens. Shafts, pipe chases, and open doors still move that smoke vertically through a high-rise, which is why \"fire-resistive\" never means \"safe to breathe\" (D) and why sprinkler and standpipe systems remain central to the type (C).",
    "bankId": "ff1-033",
    "servesObjective": "OBJ-1"
   },
   {
    "front": "Type IV (heavy timber) construction is built from:",
    "back": "Large-dimension solid wood members that char slowly and predictably, traditionally with masonry exterior walls — the \"mill construction\" of older factories and warehouses — Heavy timber trades many small members for a few massive ones: big wood chars at a slow, predictable rate and keeps working while it chars, which is why legacy mill buildings earn respect rather than the automatic suspicion lightweight trusses deserve (ff1-029). It is not a house frame scaled up (D) — the member sizes, connections, and fire behavior are a different system entirely.",
    "bankId": "ff1-034",
    "servesObjective": "OBJ-1"
   },
   {
    "front": "In ordinary (Type III) construction, concealed void spaces — cocklofts, pipe chases, and the spaces between ceiling and floor above — are a primary fireground hazard because they:",
    "back": "Let fire spread unseen past the room of origin and reappear in distant parts of the building, defeating crews who only open up where flame is visible — Ordinary construction hides a second, invisible building inside the visible one: fire that enters a joist channel or cockloft travels horizontally and vertically behind intact-looking walls and ceilings and breaks out rooms away. That is why overhaul in Type III buildings opens ceilings and checks voids with a thermal imager as a matter of course, not thoroughness theater. ff1-030 keys the Type III definition; this item keys its characteristic spread hazard — a different fact, exercised on every main-street fire.",
    "bankId": "ff1-035",
    "servesObjective": "OBJ-2"
   },
   {
    "front": "Modern residential floor systems built with engineered wood I-joists are a recognized collapse concern because:",
    "back": "The thin manufactured web (often OSB) between the top and bottom flanges can burn through quickly when exposed to fire from below, so the floor assembly can fail early — well ahead of solid dimensional lumber — An I-joist gets its strength from a web that is only a fraction as thick as a solid joist: expose that thin web to a basement fire and the floor's working section is consumed in minutes, sometimes with the floor above still showing normal conditions. The bank's truss item (ff1-029) keys roof assemblies; this item keys the floor counterpart — the pair of lightweight systems a firefighter actually stands and works on.",
    "bankId": "ff1-037",
    "servesObjective": "OBJ-2"
   }
  ],
  "seatNote": "Assessment set seated as graded (PLI 427th, Dec 22, 2026): 12 of 15 — quiz 3 · flashcards 6 · bank draft 3. Shortfall sustained as pool-size; the empty slots stand empty and are not backfilled."
 },
 {
  "id": "FF1-M2-L03",
  "title": "Standardized Side A/B/C/D Orientation",
  "body": "**Instructional Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition (primary instructional text); **NFPA 1010 (2024)** referenced strictly as underlying Job Performance Requirement (JPR) mapping only.\n**Verification Status:** Exact chapter/page and JPR clause references are labeled `[UNVERIFIED]` until audited against licensed primary texts.\n\n---\n\n## Lesson 2.4 (FF1-M2-L04): Standardized Side A/B/C/D Orientation & 360 Support\nEvery firefighter reads structures clockwise from the street/address frontage: **Side A = Front**, **Side B = Left**, **Side C = Back**, **Side D = Right**. During arrival support, report smoke/flame volume, color, velocity, and location precisely (e.g., *\"Turbulent dark smoke pulsing from Division 2, Side B window\"*). Never overlook Side C grade drops indicating a walk-out basement beneath the Side A entry floor.\n\n---\n\n**Scene Orientation Standard:** Side A = Front (address side), Side B = Left, Side C = Back (rear), Side D = Right.\n\n*Body of record: Session 14 Module 2 extract + Session 03 IFSTA 8th-edition guide extracts (Division journey slice, journey-slice-ff1-m2), seated verbatim.*",
  "practiceItemCount": 0,
  "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
  "objectives": [
   "Report exterior conditions precisely during arrival and 360 support — smoke and flame volume, color, velocity, and location — in the form the body models (e.g., “Turbulent dark smoke pulsing from Division 2, Side B window”), using the Desk's standardized side designations as the location vocabulary.",
   "Check the rear (Side C) during the 360 for grade drops indicating a walk-out basement beneath the front (Side A) entry floor, and never overlook that condition before entry."
  ],
  "quizItems": [],
  "bankItems": [],
  "flashcards": [],
  "seatNote": "Assessment adjudicated at grade (PLI 427th, Dec 22, 2026): 0 of 15 — the source pool for this lesson is ZERO. Nothing seats for L03 until the recovery census of the Session 11 orientation material lands; the absence is named here, not filled."
 }
];
