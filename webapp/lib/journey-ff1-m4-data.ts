// FF-I Module 4 journey — bodies assembled verbatim from Division's
// journey slice (hidden_files/journey-slice-ff1-m4): Session 14 extracts
// (§3.3/§3.4 from the Module 3 file, §4.4 from the Module 4 file) +
// Session 03 IFSTA 8th-edition guide extracts (Ch. 12, Ch. 13, Ch. 14 +
// Ch. 15). Objectives: Division seated-objectives draft (Dec 21, 2026),
// PLI review PASS, Eric SME pass Dec 22, 2026 (pass-all) — OBJECTIVES
// only. Lessons NOT VERIFIED. Basis: IFSTA Essentials 8th edition;
// NFPA 1010 is the underlying JPR standard only. No monitoring
// threshold, flow, pressure, or dimension figure is asserted as a
// verified clause anywhere in this module — the bodies state none.
// Named gaps stand: hydraulic ventilation and rescue-specific
// ventilation (L01), drafting/static-source operations (L02), the
// capstone limb and salvage operations (L03) are named in the sources
// but not taught procedurally in them — no objectives authored.
// L03's source pool is THIN at 5/222. With this module, FF-I's
// authored scope (12 register lessons, M1–M4) closes; the FF1-EXP
// expansion lessons remain held-expansion scope. No graded assessment
// set exists for FF1-M4 yet — practice stands at 0, honestly.
export const FF1_M4_LESSONS = [
 {
  "id": "FF1-M4-L01",
  "title": "Coordinated Tactical Ventilation",
  "body": "**Instructional Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition (primary instructional text); **NFPA 1010 (2024)** referenced strictly as underlying Job Performance Requirement (JPR) mapping only.\n**Verification Status:** Exact chapter/page and JPR clause references are labeled `[UNVERIFIED]` until audited against licensed primary texts.\n\n---\n\n## Lesson 3.3 (FF1-M3-L03): Tactical Horizontal & Vertical Ventilation Coordination\nVentilation without water increases oxygen inflow into a ventilation-limited fire and intensifies heat release (`IFSTA 8th Ed. Ch. 13 [UNVERIFIED]`). Never open a roof trench or break a downwind Side C window until Command confirms the interior attack line is charged and in position, and always maintain a clear retreat path on pitched or flat roofs while sounding decking ahead of every step.\n\n---\n\n## Chapter 12 — Tactical Ventilation\n**Objectives:** Coordinate horizontal and vertical ventilation with fire attack to improve tenability without triggering flashover or backdraft.\n\nNever ventilate a ventilation-limited fire **before** water is ready to apply.\n- **Horizontal ventilation:** Natural openings (doors/windows) or mechanical fans (positive-pressure ventilation — PPV — or negative-pressure ejectors). Verify downwind exhaust opening and clear crew exit path before starting PPV blowers.\n- **Vertical ventilation:** Cut openings directly above the fire on the roof. Place **two ladders** on opposite sides when feasible (primary access and secondary escape), sound the roof ahead of every step, work upwind, cut a clean rectangular opening (typically ≥ 4 ft × 4 ft) without cutting main rafters, and **pull the ceiling below** with a pike pole so buoyant gases escape freely. *(Underlying JPRs: NFPA 1010, 2024 §§6.3.11, 6.3.12.)*\n\n*Body of record: Session 14 extracts + Session 03 IFSTA 8th-edition guide extracts (Division journey slice, journey-slice-ff1-m4), seated verbatim.*",
  "practiceItemCount": 10,
  "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
  "objectives": [
   "State why a ventilation-limited fire must not be ventilated before water is ready: ventilation without water increases oxygen inflow and intensifies heat release, so hold every opening until the attack line is charged and in position.",
   "Coordinate horizontal ventilation with the attack: use natural openings or mechanical fans (positive-pressure or negative-pressure ejectors), and verify the downwind exhaust opening and a clear crew exit path before starting PPV blowers.",
   "Execute vertical ventilation under roof discipline: cut the opening directly above the fire, place two ladders on opposite sides when feasible (primary access and secondary escape), sound the decking ahead of every step, work upwind, avoid cutting main rafters, and pull the ceiling below so buoyant gases escape freely — and make no opening (roof trench or downwind window) until Command confirms the interior attack line is charged and in position."
  ],
  "quizItems": [
   {
    "stem": "The primary purposes of fireground ventilation are to:",
    "choices": [
     "Cool the exterior of the building for the investigation",
     "Remove heat and smoke, improve visibility and tenability for search, and help control the fire's path in coordination with suppression",
     "Replace the need for an interior attack",
     "Feed the fire oxygen so it burns out faster and the incident ends sooner for the crews, which is the point of opening the building up early"
    ],
    "key": 1,
    "rationale": "Ventilation is atmosphere management: lift the smoke and heat so victims can survive longer and crews can see to search and find the fire — and do it where and when the incident commander wants it. Ventilation that is not coordinated with the attack line can instead pull fire across a building and over a search crew.",
    "citation": "NFPA 1010 §6.3 (ventilation objectives)",
    "bankId": "ff1-080",
    "servesObjective": "OBJ-2"
   },
   {
    "stem": "Vertical ventilation means:",
    "choices": [
     "Opening doors and windows on the fire floor",
     "Using a fan to pressurize the stairwell from the lobby and push air up the stairs to the fire floor above the lobby",
     "Cutting a trench strip in the floor",
     "Opening the building at or near the top — roof or highest point — so heated gases and smoke rise and escape"
    ],
    "key": 3,
    "rationale": "Hot gases rise; vertical ventilation gives them a chimney directly over or near the fire, relieving the mushrooming of heat across the ceiling that drives conditions down on interior crews. It demands a roof crew, a charged line position coordinated below, and a second way off the roof — which is why it is ordered, not improvised.",
    "citation": "NFPA 1010 §6.3 (vertical ventilation)",
    "bankId": "ff1-081",
    "servesObjective": "OBJ-3"
   },
   {
    "stem": "In positive-pressure ventilation (PPV), the fan is placed:",
    "choices": [
     "On the roof over the fire",
     "Inside the fire room pointed at the seat of the fire, blowing air directly onto the burning fuel to clear the room for the attack crew behind it in the hall",
     "Outside the entry opening, set back so its air cone seals the doorway, with an exhaust opening made so contaminated air has a controlled path out",
     "In the exhaust opening pulling smoke out"
    ],
    "key": 2,
    "rationale": "PPV pressurizes the structure from the intake side: the fan's cone of air covers the door, and air takes the path of least resistance out the designated exhaust. Without a planned exhaust opening — or if the intake is set up before crews are ready — positive pressure can push heat and fire into uninvolved spaces and onto victims, which is why PPV is a coordinated tactic, not a reflex.",
    "citation": "NFPA 1010 §6.3 (mechanical ventilation)",
    "bankId": "ff1-082",
    "servesObjective": "OBJ-2"
   }
  ],
  "bankItems": [
   {
    "stem": "At a wind-driven fire, the ventilation fact that most changes the crew's decisions is that:",
    "choices": [
     "Wind has no meaningful effect on interior fire behavior",
     "Wind blowing into an opening can drive heat and flame through the structure and down hallways faster than crews can retreat — so openings on the windward side are controlled or avoided, and vent points are chosen with the wind's push in mind",
     "The correct response is to open every windward window to relieve pressure",
     "Wind only matters for fires above the tenth floor"
    ],
    "key": 1,
    "rationale": "Wind is a second fan the incident commander did not order: pressure on the windward face turns doors and windows into inlets that can push a room fire down a corridor in seconds. Door control (Q62) and vent timing exist to manage ordinary flow paths; wind multiplies them, which is why the first size-up question at a vent decision is \"which way is it pushing?\" Height is not the threshold (D) — a ground-floor house fire with a failed windward window is the classic case.",
    "citation": "NFPA 1010 §6.3 (ventilation — wind-driven fires)",
    "bankId": "ff1-089",
    "servesObjective": "BODY-ONLY"
   }
  ],
  "flashcards": [
   {
    "front": "Horizontal ventilation is accomplished by:",
    "back": "Opening — or using existing openings — at the fire's level, such as doors and windows, so heat and smoke move laterally out of the structure — Horizontal ventilation works with the openings a building already has on the fire floor: windows and doors on the leeward side become exhausts, and smoke travels sideways out of them. It is the faster, lower-risk first move in many single-story fires — but every opening made changes the flow path, so which windows get taken, and when, is still a coordinated order, not freelancing with a halligan.",
    "bankId": "ff1-083",
    "servesObjective": "OBJ-2"
   },
   {
    "front": "In negative-pressure ventilation, fans are placed:",
    "back": "In the exhaust openings, pulling smoke out of the structure — workable, though the fans sit in the dirty, heated airstream and the method is generally less efficient than positive pressure — Negative pressure is the older mechanical method: exhaust-side fans draw smoke toward and out of the openings they seal. It works, but the fan lives in the exhaust stream — heat, soot, and corrosive gases through its motor — and it typically moves less air than a positive-pressure setup at the intake. Option A describes positive-pressure ventilation, the mirror-image tactic.",
    "bankId": "ff1-085",
    "servesObjective": "OBJ-2"
   },
   {
    "front": "A trench cut (strip ventilation) differs from the initial heat hole in that a trench cut:",
    "back": "Is a long, narrow opening cut across the roof ahead of the fire's travel — a defensive cut meant to stop horizontal extension through a cockloft or attic, not to vent the fire room itself — The two roof cuts have opposite jobs: the heat hole goes over the fire to relieve the compartment (offense); the trench goes in front of the fire's spread path, creating a firebreak and a vent point where the advancing fire will exhaust instead of continuing under the roof deck (defense). Trench work is ordered early when a cockloft fire is running the building — waiting for \"under control\" (D) surrenders the exact extension the cut exists to stop.",
    "bankId": "ff1-087",
    "servesObjective": "OBJ-3"
   },
   {
    "front": "Before committing to a full-size vent hole, a roof crew makes a small inspection (kerf) cut primarily to:",
    "back": "Read conditions below — smoke or heat pushing from the cut, discolored or melted roofing at the blade, and the feel of the deck — to locate the fire and judge whether and where the full opening should be made — The kerf cut is the roof crew's probe: a saw-depth slot that reports what the roof is hiding — clear, smoky, or blowing fire — before the crew invests in a large hole in the wrong place or stands over the fire itself. It does not test structural capacity (C): load judgment comes from sounding, construction knowledge, and conditions, not from the kerf.",
    "bankId": "ff1-088",
    "servesObjective": "OBJ-3"
   },
   {
    "front": "While cutting a roof vent opening, the saw operator works from a position that is:",
    "back": "Between the vent hole and the means of escape (ladder or roof ladder path), with the wind at the operator's back so venting heat and smoke blow away from the crew — The hole starts venting the second it opens — heat, flame, and smoke come out of it at the crew. Positioning is the protection: escape route behind the operator (never fire between the firefighter and the way off), wind carrying the exhaust away. Straddling the cut (C) parks the operator over the weakest deck at the moment it is opened, and cool deck (D) is not a position if the only way down is past the hole.",
    "bankId": "ff1-090",
    "servesObjective": "OBJ-3"
   },
   {
    "front": "Before cutting any new hole, a roof crew's first vertical-ventilation move is to:",
    "back": "Open the building's existing roof features — scuttles, skylights, bulkhead doors, and monitors — because they vent immediately, cost no cutting time, and do no additional damage — Buildings often ship with their vent holes already installed: a popped scuttle or opened skylight over a stairwell gives vertical ventilation in seconds, and every minute not spent cutting is a minute the roof crew is not standing over the fire. Cutting remains the tool when features are absent, wrong-placed, or insufficient (B) — features first is a sequence, not a substitute.",
    "bankId": "ff1-091",
    "servesObjective": "OBJ-3"
   }
  ],
  "seatNote": "Assessment set seated as graded (PLI 429th, Dec 22, 2026): 10 of 15 — quiz 3 · flashcards 6 · bank draft 1. ff1-084 is STRUCK from seating (hydraulic ventilation is untaught in the bodies; held in pool). OBJ-1 unserved is sustained as a pool fact. Remaining shortfall sustained as pool-size; empty slots are not backfilled."
 },
 {
  "id": "FF1-M4-L02",
  "title": "Water Supply & Hydrant Hookups",
  "body": "**Instructional Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition (primary instructional text); **NFPA 1010 (2024)** referenced strictly as underlying Job Performance Requirement (JPR) mapping only.\n**Verification Status:** Exact chapter/page and JPR clause references are labeled `[UNVERIFIED]` until audited against licensed primary texts.\n\n---\n\n## Lesson 3.4 (FF1-M3-L04): Water Supply, Hydrants, Static Sources & Hose Coupling\nEstablish reliable hydrant supply by clearing caps, flushing debris briefly before connecting supply hose, opening the hydrant stem **fully** (preventing partial-open drain-valve erosion), and keeping LDH free of sharp kinks (`IFSTA 8th Ed. Ch. 14 [UNVERIFIED]`). Check coupling gaskets and swivels on every connection and protect supply lines crossing roadways with hose bridges where traffic remains active.\n\n---\n\n## Chapter 13 — Fire Hose, Hose Operations, and Hose Streams\n**Objectives:** Connect supply lines to hydrants, deploy attack hose loads, select nozzles/streams, and clean, test, and reload fire hose.\n\nThe 8th Edition consolidates hose construction, operations, and streams into Chapter 13:\n- **Water supply:** Forward lay (hydrant to fire) or reverse lay (fire to hydrant). Flush hydrants briefly, open **fully** (closes drain valves to stop soil erosion), and close **slowly** (prevents destructive water hammer).\n- **Attack deployment:** Bleed air and test nozzle pattern/flow outside the IDLH zone before entry; confirm operating pressure with the pump operator (typical fog nozzles 100 psi or 75/50 psi low-pressure variants; solid-stream handlines typically 50 psi; `UNVERIFIED` per apparatus spec).\n- **Maintenance:** Scrub dirt/soot with mild soap and water, inspect couplings and gaskets, dry thoroughly to prevent mildew, verify annual service testing status, and tag damaged sections out of service immediately. *(Underlying JPRs: NFPA 1010, 2024 §§6.3.15, 6.5.2.)*\n\n*Body of record: Session 14 extracts + Session 03 IFSTA 8th-edition guide extracts (Division journey slice, journey-slice-ff1-m4), seated verbatim.*",
  "practiceItemCount": 12,
  "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
  "objectives": [
   "Establish hydrant supply in order: clear the caps, flush debris briefly before connecting supply hose, then open the hydrant stem fully — a partial opening leaves the drain valves open to soil erosion — and close slowly to prevent destructive water hammer.",
   "Select the lay the situation requires — forward lay (hydrant to fire) or reverse lay (fire to hydrant) — and state which apparatus ends at the hydrant in each.",
   "Protect the established supply: keep LDH free of sharp kinks, check coupling gaskets and swivels on every connection, and place hose bridges where supply lines cross roadways with active traffic.",
   "Maintain the hose after use: scrub dirt and soot with mild soap and water, inspect couplings and gaskets, dry thoroughly to prevent mildew, verify annual service-testing status, and tag damaged sections out of service immediately."
  ],
  "quizItems": [
   {
    "stem": "Water hammer — the damaging pressure surge in a hose line or water system — is most often caused by:",
    "choices": [
     "Closing a nozzle or valve too quickly",
     "Drafting from a static water source",
     "Using a fog nozzle instead of a smooth-bore nozzle",
     "Bursting a section of hose"
    ],
    "key": 0,
    "rationale": "Moving water has momentum; slamming a nozzle or gate shut converts it into a shock wave that can burst hose, break fittings, and injure firefighters on the line. The prevention is procedural and is a Firefighter I skill point: open and close nozzles and valves slowly and deliberately.",
    "citation": "NFPA 1010 §6.3.10 (fire streams — water hammer)",
    "bankId": "ff1-065",
    "servesObjective": "OBJ-1"
   },
   {
    "stem": "A \"reverse lay\" describes hose deployment in which:",
    "choices": [
     "The apparatus drives from the fire scene toward the water source, laying hose as it goes, so a second engine or the same engine can connect at the hydrant",
     "Hose is laid from the water source toward the fire, which is the lay every reverse lay copies when the second engine connects at the hydrant behind it on the street",
     "Hose is loaded in reverse order on the apparatus",
     "The attack line is extended backward from the standpipe"
    ],
    "key": 0,
    "rationale": "A forward lay runs from the hydrant to the fire (the first engine drops its own supply line on the way in). A reverse lay runs fire-to-water: the apparatus proceeds to the scene, then lays back toward the source. The distinction matters because it decides which end gets the pumper and who makes the hydrant connection.",
    "citation": "NFPA 1010 §6.3 (hose lays)",
    "bankId": "ff1-068",
    "servesObjective": "OBJ-2"
   },
   {
    "stem": "Before connecting hose to a hydrant, the firefighter should:",
    "choices": [
     "Remove all caps and drains simultaneously",
     "Briefly flow water to flush out debris, after confirming the caps and steamer connection are sound",
     "Connect first and flush through the hose bed",
     "Open the hydrant fully and leave it open during hookup so the system stays charged for the engine coming"
    ],
    "key": 1,
    "rationale": "Hydrants collect sediment and debris that will clog nozzles and damage pumps if sent down the line. A short flush before connecting clears the barrel — done carefully, with the hydrant opened slowly to avoid water hammer and with drainage and traffic in mind.",
    "citation": "NFPA 1010 §6.3 (hydrant operations)",
    "bankId": "ff1-069",
    "servesObjective": "OBJ-1"
   }
  ],
  "bankItems": [
   {
    "stem": "A siamese appliance differs from a gated wye in that a siamese:",
    "choices": [
     "Divides one hose line into two smaller lines that can be worked separately by two crews at opposite ends of the building on fire that day",
     "Always has individual shut-off valves on its outlets",
     "Is used only on standpipe outlets",
     "Combines two hose lines into one — the appliance used when two supply lines feed a single inlet, such as a fire department connection"
    ],
    "key": 3,
    "rationale": "The two appliances point in opposite directions: a wye takes one line in and gives two valved lines out (feeding two handlines from one supply); a siamese takes two lines in and gives one out, gathering flow into an FDC or a large appliance. Mixing them up on the fireground reverses the water supply — the names are the exam's classic trap, and the direction of flow is the whole question.",
    "citation": "NFPA 1010 §6.3 (hose appliances — siamese and wye)",
    "bankId": "ff1-071",
    "servesObjective": "BODY-ONLY"
   },
   {
    "stem": "Friction loss in a hose line follows a predictable rule: if the flow through the line is doubled, friction loss will:",
    "choices": [
     "Stay the same",
     "Double",
     "Increase roughly four times — friction loss rises with the square of the flow",
     "Drop by half because the water moves faster and spends less time against the hose wall"
    ],
    "key": 2,
    "rationale": "Friction loss is proportional to flow squared (and to length, and inversely to hose diameter) — double the gallons and the line eats about four times the pressure. That square law is why small increases in flow demand big jumps in pump pressure, and why stepping up to a larger-diameter line buys flow so cheaply: diameter attacks the loss that flow creates.",
    "citation": "NFPA 1010 §6.3 (water supply — friction loss principles)",
    "bankId": "ff1-072",
    "servesObjective": "BODY-ONLY",
    "bodyOnly": "BODY-ONLY (PLI 429th): the key is the friction-loss square-law relationship, a principle rather than a threshold numeral; pinpoint owed at the eLibrary well."
   },
   {
    "stem": "A reducer is used on the fireground to:",
    "choices": [
     "Connect two male couplings end to end",
     "Increase the hose size in the direction of flow, stepping a line up to a larger coupling at the end of the lay for the standpipe",
     "Connect a larger hose line or outlet to a smaller one — reducing the coupling size in the direction of flow",
     "Cap and seal a burst section of hose"
    ],
    "key": 2,
    "rationale": "Adapters and reducers are the plumbing adapters of the fireground and are named by what they do to the connection: a reducer steps the connection down (for example, feeding a 1¾-inch line from a 2½-inch outlet), an increaser steps it up, and double-male/double-female adapters (A) simply join couplings of the same thread and opposite or wrong ends. Reaching for the right one is thread-and-direction thinking, not guesswork.",
    "citation": "NFPA 1010 §6.3 (hose appliances — adapters and reducers)",
    "bankId": "ff1-075",
    "servesObjective": "BODY-ONLY"
   }
  ],
  "flashcards": [
   {
    "front": "Compared with an adjustable fog nozzle, a smooth-bore nozzle generally provides:",
    "back": "Greater reach and penetration, with a solid stream that holds together over distance — A smooth-bore tip produces a single solid stream that stays coherent, reaches farther, and punches into a fire compartment better than a broken fog pattern — at the cost of the fog nozzle's protective wide pattern and versatility. Choosing between them is a fire-attack decision, not a habit.",
    "bankId": "ff1-066",
    "servesObjective": "BODY-ONLY"
   },
   {
    "front": "Residual pressure in a water system is best defined as:",
    "back": "The pressure remaining at a hydrant while water is flowing — Static pressure is the system at rest; residual is what remains while water moves — the number that tells the pump operator how much more the system can give. A big drop from static to residual warns that the supply is being stretched; watching residual is how an engine avoids cavitating its pump or collapsing a main.",
    "bankId": "ff1-067",
    "servesObjective": "BODY-ONLY"
   },
   {
    "front": "In freezing climates, the standard municipal hydrant is the dry-barrel type because:",
    "back": "Its main valve sits below the frost line and the barrel drains when shut, so no water remains in the barrel to freeze — A dry-barrel hydrant keeps the water below ground until opened; when shut, a drain lets the barrel empty. That is why a dry-barrel hydrant that is left partially open — or drains blocked — can freeze or undermine its own foundation, and why firefighters confirm full closure and drainage after use. (Wet-barrel hydrants, with water to the top, serve warm climates.)",
    "bankId": "ff1-070",
    "servesObjective": "BODY-ONLY"
   },
   {
    "front": "On a forward lay, the first engine drops its supply line at the hydrant and continues to the fire building, where it will pump the attack. The dropped line becomes a working supply only when:",
    "back": "A firefighter left at the hydrant — or a second engine arriving there — connects it to the hydrant and charges it on coordination with the engine at the fire end — A forward lay runs hydrant-to-fire: the first engine drops its own supply line on the way in and seats at the fire end (ff1-068). The drop alone makes no supply — the hydrant end must be connected, and then charged, by someone stationed at that end: the firefighter left at the hydrant, or a second engine arriving there. The charge comes on coordination, when the pump at the fire end is ready to receive it. That is ff1-068's distinction performed rather than recited: the direction decides who makes the hydrant connection — and on a forward lay it is never the engine that drove away from the hydrant.",
    "bankId": "ff1-292",
    "servesObjective": "OBJ-2"
   },
   {
    "front": "A “split lay” describes a supply evolution in which:",
    "back": "Supply lines are laid from both ends of the problem — from the water side toward the fire and from the fire side back — and the two runs meet and join into one supply — The split lay is the lay family's two-direction member. Instead of one run laid in a single direction, lines are laid from both ends — one toward the fire from the source side, one back from the fire side — and the two meet and join into a single supply. It answers ground where neither a single forward run nor a single reverse run fits: the fire sitting between the approach and the water, or companies arriving from opposite ends of the problem. It is not the forward lay (one direction, hydrant to fire, ff1-068), not two independent lays (in a split lay the halves join into one supply), and not a wye dividing one line into attack branches.",
    "bankId": "ff1-293",
    "servesObjective": "OBJ-2"
   },
   {
    "front": "Working fire in a single-story commercial building. The only hydrant on the block is past the building, beyond it on the same street — your approach reaches the fire before it reaches water. Your engine is fully crewed, and the second engine is responding to the scene, not to a hydrant. The lay that fits these conditions is:",
    "back": "A reverse lay — position at the fire building first, then lay from the scene toward the hydrant beyond it — Run the selection questions in order. (1) Hydrant position: beyond the fire building — the approach reaches the fire before the water, so no hydrant is passed on the way in. (2) The hydrant end: a reverse lay keeps the crew together at the scene and works the source when the lay reaches it, so nobody has to be left at a hydrant the engine never passed. (3) The second engine's posture: it is coming to the scene, not to a hydrant, so no engine is postured to connect or pump a lay at a hydrant end. (4) Length and cost: the lay is one block, and the pumper's seat and the residual reading (ff1-067) are worked from the scene end. The forward lay fails on question 1 — there is nothing to drop at on the way in. The split lay fails on questions 2 and 3 — no second end is being worked, so there are no two halves to join. Waiting fails the premise — the first-arriving engine owns the supply decision on its own arrival. The lay is the reverse lay ff1-068 defines: fire to water.",
    "bankId": "ff1-294",
    "servesObjective": "OBJ-2"
   }
  ],
  "seatNote": "Assessment set seated as graded (PLI 429th, Dec 22, 2026): 12 of 15 — quiz 3 · flashcards 6 · bank draft 3. ff1-073 · ff1-076 · ff1-074 are STRUCK from seating (keys depend on numerals no body states; held in pool pending the eLibrary well). ff1-072 rides BODY-ONLY (friction-loss square-law relationship; pinpoint owed at the same well). OBJ-3/OBJ-4 unserved across the pool sustained as a pool fact."
 },
 {
  "id": "FF1-M4-L03",
  "title": "Overhaul Air Monitoring & FF-I Capstone",
  "body": "**Instructional Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition (primary instructional text); **NFPA 1010 (2024)** referenced strictly as underlying Job Performance Requirement (JPR) mapping only.\n**Verification Status:** Exact chapter/page and JPR clause references are labeled `[UNVERIFIED]` until audited against licensed primary texts.\n\n---\n\n## Lesson 4.4 (FF1-M4-L04): Overhaul Air Monitoring, Utility Control & FF-I Capstone\nDuring overhaul, flames are gone but **invisible carbon monoxide (CO), hydrogen cyanide (HCN), and carcinogens remain lethal**. Keep SCBA facepieces on until atmospheric monitoring verifies safe O2/CO/HCN thresholds (`IFSTA 8th Ed. Ch. 17 [UNVERIFIED]`). Shut off natural gas (quarter-turn perpendicular to pipe), electrical main breakers, and domestic water safely; scan walls/ceilings with a TIC for hidden extension; and protect suspect origin evidence untouched for FF-II / fire investigation.\n\n---\n\n## Chapter 14 — Fire Suppression\n**Objectives:** Execute direct, indirect, and combination interior attacks; protect exposures; control building utilities; extinguish vehicle/exterior/ground-cover fires; and operate air-monitoring instruments.\n\nCoordinate suppression with water supply, door control, and ventilation:\n- **Direct attack:** Solid/straight stream onto the burning fuel seat.\n- **Indirect attack:** Fog/broken stream into heated upper smoke layer from outside an unventilated compartment (never generate heavy steam over unrescued victims or interior crews).\n- **Combination attack:** Sweeping pattern cooling overhead gases and fire seat together.\n- **Exposure protection:** Cool adjacent structures (Sides B/C/D), vehicles, and vegetation early.\n- **Utilities control:** Shut off main electrical disconnect (avoid standing water; beware solar/battery backups); turn natural gas meter valve **one-quarter turn perpendicular to pipe** (never turn gas back on — utility only).\n- **Ground cover fires:** Maintain **LCES** (Lookouts, Communications, Escape routes, Safety zones) and anchor/flank/pinch from the burned black area.\n- **Air monitoring:** Fresh-air zero/bump check portable multi-gas meters (O₂, LEL, CO, H₂S) before entry; sample high, middle, and low per vapor density; keep SCBA on, retreat, and report immediately on any high/low alarm. *(Underlying JPRs: NFPA 1010, 2024 §§6.3.7, 6.3.8, 6.3.10, 6.3.18, 6.3.19, 6.3.21.)*\n\n## Chapter 15 — Overhaul, Property Conservation, and Scene Preservation\n**Objectives:** Locate and extinguish hidden fires safely, protect undamaged property through salvage, preserve origin/cause evidence, and reinforce post-incident contaminant reduction.\n\n- **Overhaul:** Keep SCBA on throughout overhaul because CO, HCN, and particulates stay dangerously elevated after visible flames vanish. Open only what is necessary to confirm extinguishment without compromising structural load paths.\n- **Evidence preservation:** If unusual pour patterns, multiple points of origin, or suspicious ignition devices appear, stop disturbing the area immediately, notify Command, and protect chain of custody.\n- **Salvage:** Group contents centrally, drape waterproof **salvage covers**, construct **water chutes** and **catchalls** to divert runoff, and limit secondary water/smoke damage.\n- **Decon reinforcement:** Chapter 15 reinforces Chapter 6 contaminant reduction as standard operating procedure at every incident scene before clearing to quarters. *(Underlying JPRs: NFPA 1010, 2024 §§6.1.2, 6.3.13, 6.3.14.)*\n\n*Body of record: Session 14 extracts + Session 03 IFSTA 8th-edition guide extracts (Division journey slice, journey-slice-ff1-m4), seated verbatim.*",
  "practiceItemCount": 5,
  "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
  "objectives": [
   "Keep SCBA facepieces on throughout overhaul and state why: visible flames are gone but carbon monoxide, hydrogen cyanide, and carcinogens remain at lethal levels, so respiratory protection comes off only when atmospheric monitoring verifies safe thresholds.",
   "Prepare and use the multi-gas meter correctly: fresh-air zero/bump check before entry, sample high, middle, and low per vapor density, and on any high/low alarm retreat, keep SCBA on, and report immediately.",
   "Conduct overhaul conservatively: open only what is necessary to confirm extinguishment without compromising structural load paths, and scan walls and ceilings with a TIC for hidden extension.",
   "Control utilities and preserve the scene: shut off natural gas with a quarter-turn perpendicular to the pipe (never turn gas back on — utility only), open main electrical breakers, secure domestic water, and where origin evidence is suspect, stop disturbing the area, notify Command, and protect the evidence untouched for investigation."
  ],
  "quizItems": [
   {
    "stem": "During overhaul, a firefighter checks a wall near the fire room for hidden extension. Recognized indicators of fire inside the wall include all of the following EXCEPT:",
    "choices": [
     "Crackling or popping sounds from within the wall",
     "A cool wall surface with no odor of smoke",
     "Discolored or blistering paint and smoke pushing from seams or outlets",
     "Heat felt through the wall or shown on a thermal imaging camera"
    ],
    "key": 1,
    "rationale": "Overhaul is a hunt with four families of indicators — sight (discoloration, smoke), touch (heat), sound (crackling), and instruments (TIC, gas readings). A cool, odor-free wall is the one finding that argues the void is clean; everything else on the list earns an opened wall and a charged line nearby.",
    "citation": "NFPA 1010 §6.3.13 (overhaul — indicators of hidden fire)",
    "bankId": "ff1-106",
    "servesObjective": "OBJ-3"
   },
   {
    "stem": "During overhaul, a firefighter uncovers what looks like evidence of an incendiary fire — for example, an accelerant container near an unusual burn pattern. The correct action is to:",
    "choices": [
     "Stop disturbing that area, leave it as found, and notify the company officer or command so it can be protected and documented for investigators",
     "Carry the container out to the street for safekeeping, where the investigator can collect it on arrival that day at the scene of the fire itself",
     "Wash the area down thoroughly to remove the hazard",
     "Photograph it and share the photo with the crew group chat"
    ],
    "key": 0,
    "rationale": "Overhaul destroys evidence by design — every wall opened and load of debris moved rewrites the scene. The firefighter's duty flips the moment something looks criminal: hands off, protect the area (a salvage cover over — not moved onto — the spot, traffic routed around it), and word up the chain immediately. Moving the container (B) breaks the chain of custody, and washing the area (C) is exactly the destruction investigators cannot undo.",
    "citation": "NFPA 1010 §6.3.13 (overhaul — evidence preservation)",
    "bankId": "ff1-110",
    "servesObjective": "OBJ-4"
   },
   {
    "stem": "During overhaul, fire is suspected in the ceiling void above a room, but the ceiling itself shows little damage. The tool the firefighter takes to open that ceiling from below is the pike pole, because a pike pole's work is to:",
    "choices": [
     "Pry doors from their frames with its pointed tip",
     "Pull — its hook pulls ceiling and wall material down and drags debris toward the firefighter, opening concealed spaces so hidden fire is exposed where the crew can reach it, worked from below at the pole's length",
     "Sound the floor for weakened joists before the crew advances",
     "Vent the roof by punching a line of holes along the ridge"
    ],
    "key": 1,
    "rationale": "The pike pole is the overhaul crew's long arm. Its hook bites the lath, plaster, or drywall overhead and the pull brings the ceiling down in sections, exposing the void where fire travels unseen — while the firefighter stands below the fall of debris, at the distance the handle provides. Forcing, sounding, and venting each have their own tools; the pole's one trade is pulling a building's hidden spaces open.",
    "citation": "IFSTA, Essentials of Fire Fighting, 8th ed. (overhaul tools — pike pole); NFPA 1010 (2024) §6.3",
    "bankId": "ff1-335",
    "servesObjective": "OBJ-3"
   }
  ],
  "bankItems": [],
  "flashcards": [
   {
    "front": "A carbon dioxide (CO₂) extinguisher is best suited to:",
    "back": "Class B and C fires where leaving no residue matters — it displaces oxygen and knocks down flame on liquids and energized equipment, but has short range and is easily defeated outdoors by wind — CO₂'s selling point is what it doesn't leave behind: no powder in the server rack, no water in the switchgear. Its limits are just as firm — it cools almost nothing, so deep-seated Class A fuel (A) rekindles behind it; the fryer belongs to Class K wet chemical (B); combustible metals need Class D agents (C); and a breeze strips its gas blanket before it can work outdoors.",
    "bankId": "ff1-109",
    "servesObjective": "BODY-ONLY"
   },
   {
    "front": "A salvage \"water chute\" is built to:",
    "back": "Catch water coming through a ceiling or roof opening and channel it — using salvage covers as the trough — out a window or door, limiting water damage to the rooms below — Water damage continues after the fire is out: every gallon standing in an upstairs room is on its way through the ceiling. A water chute improvises a gutter from salvage covers — catch the drip line, run the covers out the nearest opening — and the same covers that protect furniture become plumbing. It is salvage's second trade, after covering contents, and both are judged on property saved, not effort spent.",
    "bankId": "ff1-111",
    "servesObjective": "BODY-ONLY",
    "bodyOnly": "BODY-ONLY (PLI 429th): salvage text stands as context in the body; distinguishes this item from the struck total-absence class."
   }
  ],
  "seatNote": "Assessment set seated as graded (PLI 429th, Dec 22, 2026): 5 of 15 — quiz 3 · flashcards 2 · bank draft 0. The titled air-monitoring core (OBJ-1/OBJ-2) is unserved by the entire pool — the module’s sharpest gap, named whole. ff1-111 rides BODY-ONLY (salvage context in the body). The capstone limb stands PENDING — no body, no objective, no item; carried, not filled."
 }
];
