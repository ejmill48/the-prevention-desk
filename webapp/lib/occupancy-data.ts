/**
 * Training Lab — "The Occupancy, Worked" (the `occupancy` kind).
 * Five-concept build line, Concept C-2 — Eric's ruling (Nov 7,
 * 2026): the build line OPENS, Occupancy first, as recommended.
 * Design of record: the Division's five-concept proposal
 * (files/Lab Games Rebuild - FIVE-CONCEPT PROPOSAL — 2026-11-07.md,
 * Concept 2) + the Walkthrough Hunt round shape (Daily Discovery
 * 2026-11-07, Finding 1: five identification sources · a 10-action
 * scarcity budget, labeled as borrowed from the HazFinder pattern ·
 * severity × exposure prioritization · the EXAMiner debrief field
 * set). App's feasibility read: engine instance + authored stock,
 * never a new engine class; Level 1 lands as the round itself.
 *
 * LEVEL 1 (this build): single room, single visit — a scene, a
 * 10-action budget spent across the five sources, a find log,
 * the prioritization step, and the EXAMiner debrief (finds green ·
 * misses red · the two diagnostic numbers: finds per source ·
 * actions spent per source). Levels 2–3 (multi-room movement ·
 * cross-visit state · track-keyed citation scoring) are the sim
 * tier's later builds on this same data shape.
 *
 * ★ CONTENT POSTURE: scenes are AUTHORED STOCK. A scene's finding
 * pool is Division-authored, PLI-verified (mix + keys + pinpoint
 * citations), and SME-passed before it enters this file — per the
 * proposal's §8 escalation rule, a finding that cannot be pinned
 * is excluded, and NOTHING in a scene asserts a citation the pool
 * does not carry. The sets array below stands EMPTY until the
 * first verified pool lands (Scene 1 landed Nov 7, 2026 — see
 * the set below); the engine ships complete behind it
 * (Presence Law: the card exists, the face states the gate
 * honestly). The budget number (10) is a design parameter
 * borrowed from the HazFinder pattern and labeled as such on the
 * face — never a corpus fact.
 *
 * Pathway: fi1 first per the proposal's §2 (ICC Fire Inspector I
 * candidates first; FI-II and CFI distinctly at their levels;
 * FF learners meet the same engine second as size-up search).
 */
import type { LabProvenance } from "./lab-data";

/** The five identification sources (the HazFinder pattern's five,
 *  in the proposal's inspector form). */
export type OccupancySource =
  | "records"
  | "inspect"
  | "operation"
  | "history"
  | "occupant";

export const OCCUPANCY_SOURCES: { id: OccupancySource; label: string; verb: string }[] = [
  { id: "records", label: "Records", verb: "Collect information — permits, prior reports, the file on this occupancy" },
  { id: "inspect", label: "Inspect", verb: "Inspect the space as found — walk it and look" },
  { id: "operation", label: "Operation", verb: "Observe systems in operation — watch them run" },
  { id: "history", label: "History", verb: "Investigate incident history — what has happened here" },
  { id: "occupant", label: "Ask the occupant", verb: "Involve the occupant — ask the people who live with the space" },
];

/** One findable condition in a scene's pool. Every field is
 *  authored stock: the finding is reachable from exactly the
 *  sources named (source-gating is the mechanic); its key carries
 *  the severity × exposure ranking position (1 = ranked first,
 *  imminent hazard first) and its pinpoint citation under the
 *  scene's track keying. `reveal` is what the source action shows
 *  when the finding is made from that source. */
export interface OccupancyFinding {
  id: string;
  /** Short name for the log and the debrief. */
  name: string;
  /** The sources from which this finding can be made. */
  sources: OccupancySource[];
  /** What the learner sees when they make this find. */
  reveal: string;
  /** The debrief's explanation: what it is, when it matters. */
  explain: string;
  /** The pinpoint citation under the track's keying (proposal §8:
   *  at pinpoint grain or not at all). */
  citation: string;
  /** Severity × exposure rank key: 1 ranks first. Unique per scene. */
  rank: number;
}

/** A noise result: what a source action returns when it turns up
 *  nothing in this scene — authored so a spent action still reads
 *  like inspection, and a false trail never reads as a find. */
export interface OccupancyNoise {
  source: OccupancySource;
  text: string;
}

export interface OccupancyScene {
  id: string;
  /** Room name as the learner meets it ("Back-of-house storage —
   *  Mercantile"). */
  room: string;
  /** The scene plate: a rendered 2D plate at the fidelity
   *  standard, honestly labeled (the proposal's §5 fallback form;
   *  the 3D layer, if it ever lands, changes how the space is
   *  seen, never what is keyed). Absent until CD's plate for the
   *  scene lands — the engine renders the brief without it. */
  plate?: { src: string; alt: string };
  /** The visit brief: what the learner is told on entry. */
  brief: string;
  findings: OccupancyFinding[];
  noise: OccupancyNoise[];
}

export interface OccupancySet {
  id: string;
  pathway: string;
  tier: string;
  title: string;
  pair: string;
  pairline: string;
  brief: string;
  /** The action budget per visit — a design parameter borrowed
   *  from the HazFinder pattern (10), labeled as borrowed on the
   *  face; never a corpus fact. */
  budget: number;
  scenes: OccupancyScene[];
  provenance: LabProvenance;
}

/** The set of record at Level 1. SCENE 1 STANDS LANDED (Nov 7,
 *  2026): the Division's Scene 1 pool (a restaurant dining room,
 *  Group A-2), PLI-verified (mix, keys, citations — 12 findings,
 *  11 distinct pinpoints, 26 reachability assignments) and
 *  SME-passed whole by Eric (ranking as authored), integrated
 *  verbatim from the pool filing of record. The noise reserves
 *  authored for later forms stay in that filing; the engine
 *  serves one primary noise line per source. Later scenes land
 *  by the same route; nothing here is invented at the build
 *  chair. The face plays behind LAUNCH_HIDDEN_LAB, ahead of
 *  Eric's sight pass. */
export const OCCUPANCY_SETS: OccupancySet[] = [
  {
    id: "the-occupancy-worked",
    pathway: "fi1",
    tier: "member",
    title: "The Occupancy, Worked — Level 1",
    pair: "SUBSTRATE",
    pairline:
      "Builds the inspection method the Fire Inspector walkthroughs perform: finds come from sources, a budget disciplines the search, and the log is ranked the way an evaluator reads it. No certification claim is made.",
    brief:
      "An inspection walkthrough worked as a process: enter the room, spend a fixed action budget across the five sources — records · inspect · operation · history · ask the occupant — log each find, then prioritize the log by severity × exposure before the debrief reads the visit back.",
    budget: 10,
    scenes: [
      {
        id: "scene-1-dining-room",
        room: "The Dining Room — Restaurant (Group A-2)",
        plate: {
          src: "/lab/scenes/scene-1-dining-room.png",
          alt: "The dining room before service: tables set for the rush, the rear exit doors chained through their panic bar, storage crowding the walls and the corridor side, the fenced courtyard beyond the glass.",
        },
        /* Plate v5 PHOTOGRAPHIC seated Nov 7, 2026 on Eric's
         * sight pass at the seat (22:04 PST) — sha256
         * 1036379851147c…; the v4 rendered plate does not
         * seat. The worked engine carries no tap regions —
         * findings are action-sourced — so the seating is
         * this field; the pool's conditions stand in the
         * plate as facts of the scene. */
        brief: "A neighborhood restaurant, forty minutes before the dinner rush. One dining room: 1,500 square feet, tables set for a hundred, a main entrance at the front and a second exit at the rear, through a short corridor past the dry-storage alcove. The building is sprinklered. You are the inspector of record, and this is a routine annual inspection. Work the room the way the job is worked — pull the file, walk the space, watch it come alive, check what has happened here before, and ask the manager your questions. Ten actions. Log what you find, then rank the log the way an evaluator would read it.",
        findings: [
          {
            id: "chained-rear-exit",
            name: "Rear exit chained and padlocked",
            sources: ["inspect", "occupant", "history"],
            reveal: "The rear exit door is chained through its panic bar and padlocked, mid-service. The manager doesn't hide it: they chain it when the kitchen gets busy so nobody walks out on a check — and a break-in last spring is why the chain never came off.",
            explain: "An exit a person inside cannot open without a key, a tool, or insider knowledge is not an exit — it is a wall with a sign on it. The rule is absolute in an occupied building: the door opens readily from the inside, in one motion, with nothing in the occupant's pocket or memory. The bank's own gloss on this section calls chains and keyed deadbolts on an occupied exit imminent-hazard violations, and that is how this one is written up — first.",
            citation: "2021 IFC §1010.2",
            rank: 1,
          },
          {
            id: "corridor-storage",
            name: "Storage in the exit access corridor",
            sources: ["inspect", "operation", "records"],
            reveal: "The short corridor to the rear exit is doing double duty as storage: cases of napkins and glassware, a spare high chair, bus tubs stacked along one wall. What's left of the corridor is a single-file squeeze — and the last inspection report in the file cited this same corridor for the same thing.",
            explain: "Egress is a maintained condition, not a feature checked once at construction. Exit access corridors stay clear for their full required width at all times the building is occupied, and they are never storage — not for an hour, not for a shift. The repeat in the file matters: this condition was cited, cleared on paper, and quietly re-stocked.",
            citation: "2021 IFC §1003.6",
            rank: 3,
          },
          {
            id: "courtyard-discharge",
            name: "Exit discharge trapped in a locked courtyard",
            sources: ["inspect", "occupant", "history"],
            reveal: "Through the rear door's window you can see where the exit actually ends: a fenced courtyard, its only gate padlocked, opening onto an alley that dead-ends short of the street. The manager confirms the gate stays locked. Last winter's alarm activation put a dining room full of people in that courtyard, in the cold, until staff worked the locks.",
            explain: "Egress is not complete at the exit door. The discharge is part of the system, and it must deliver people all the way to a public way — a fenced yard with a locked gate is a trap wearing an exit sign. Even if the rear door itself opened freely, this exit fails at its last ten feet.",
            citation: "2021 IFC §1028",
            rank: 2,
          },
          {
            id: "dark-exit-sign",
            name: "Exit sign over the rear exit is dark",
            sources: ["inspect", "operation"],
            reveal: "The exit sign over the rear door never lights. In the walkthrough it's a dead box over the door; when the house lights drop for service it's worse — the front of the room glows with its sign and the rear exit simply isn't marked in the dark.",
            explain: "Exit signs are placed and illuminated so they are visible along the exit access — a sign that doesn't light isn't a sign, it's a fixture. The bank's exit-sign items carry unlit and burned-out signs among the most frequently cited deficiencies in the field, precisely because they are this easy to verify: it lights, or it doesn't.",
            citation: "2021 IFC §1013.1",
            rank: 4,
          },
          {
            id: "painted-sprinkler",
            name: "Sprinkler head painted over",
            sources: ["inspect", "history"],
            reveal: "One sprinkler head over the dining room wears the room's new paint — a clean, even coat of the same warm gray as the ceiling, bulb and frame alike. The repaint is recent; the whole room was done after a small kitchen fire last year put smoke damage on the ceiling.",
            explain: "Paint insulates the heat-responsive element and changes how — and whether — the sprinkler operates. There is no field cleaning that restores a listed sprinkler, so the correction is never 'scrape it': the head is replaced with a new listed sprinkler of the correct type and temperature rating. Painters get told to mask heads before work starts because of this rule.",
            citation: "2021 IFC §901.6",
            rank: 5,
          },
          {
            id: "pull-station-obstructed",
            name: "Manual pull station blocked by the host stand",
            sources: ["inspect", "operation"],
            reveal: "The manual pull station by the main entrance is behind the host stand's menu tower and a potted olive tree — during service, with the host working the stand, you'd have to move furniture and explain yourself to reach it. It is the only pull station in the room.",
            explain: "Pull stations live at the exits because that is the path people take: a person who finds a fire activates the alarm on the way out. The code's placement rule carries the condition in the same breath — conspicuous and unobstructed, within 5 feet of the exit doorway. A station you have to excavate is a station the room effectively doesn't have.",
            citation: "2021 IFC §907.4.2.2",
            rank: 6,
          },
          {
            id: "sprinkler-records-unavailable",
            name: "Sprinkler inspection and test records cannot be produced",
            sources: ["records", "occupant"],
            reveal: "The file request comes back empty. No sprinkler inspection, testing, or maintenance records for this building — the manager waves it off: the contractor 'handles all that,' and nothing the contractor produces ever lands in the building's hands.",
            explain: "Maintenance is the owner's obligation, and the records are the proof. An inspector who cannot see current inspection and test records cannot verify the system is being maintained — and that is itself a citable deficiency, not a paperwork technicality. 'The contractor has it' is the sentence this finding is written about.",
            citation: "2021 IFC §901.6",
            rank: 10,
          },
          {
            id: "storage-into-sprinkler-pattern",
            name: "Storage stacked into the sprinkler pattern",
            sources: ["inspect", "occupant"],
            reveal: "In the dry-storage alcove off the corridor, cases of oil, napkins, and take-out containers climb the shelving to within a hand's width of the sprinkler head. The manager's explanation is a schedule: deliveries come Tuesdays, and by Monday the stack is at the ceiling.",
            explain: "Eighteen inches below the deflector is the clearance that lets the sprinkler's spray pattern develop and throw water over the area it protects. Storage pushed up into the pattern shadows everything under it — the system is present, charged, and unable to perform over the very stack most likely to be burning.",
            citation: "2021 IFC §315.3.1",
            rank: 7,
          },
          {
            id: "extinguisher-inspection-lapsed",
            name: "Extinguisher monthly inspections lapsed",
            sources: ["inspect", "records"],
            reveal: "The extinguisher by the kitchen pass wears its tag like a formality: the monthly inspection grid is blank for the past eight months. The file agrees — no service invoices, no inspection log, nothing since last year's annual visit.",
            explain: "Two different service rhythms apply, and merging them is the classic miss: a quick visual inspection — in place, accessible, gauge in the green, no damage — at least monthly, recorded on the tag; and a thorough annual maintenance by the service company. Eight blank months is a maintenance-program deficiency that belongs to the owner, and it is how charged, ready extinguishers quietly become decorations.",
            citation: "2021 IFC §906.2",
            rank: 11,
          },
          {
            id: "extinguisher-mounted-high",
            name: "Extinguisher mounted above the reach limit",
            sources: ["inspect"],
            reveal: "The extinguisher by the front door is mounted high over the host stand's shelf — its top is up around six feet, handle above most people's shoulder. It reads as décor. Getting it down in a hurry means stretching, on tiptoe, over a shelf of menus.",
            explain: "Extinguishers of 40 pounds or less mount with the top no higher than 5 feet — heavier units drop to 3½ — so the person who needs one can lift it off the bracket safely, in a hurry, without climbing the furniture. The unit is present, charged, and correctly tagged; it is simply mounted where the moment it is needed, it can't be used well.",
            citation: "2021 IFC §906.9.1",
            rank: 12,
          },
          {
            id: "cord-under-runner",
            name: "Extension cord under the carpet runner",
            sources: ["inspect", "operation"],
            reveal: "A carpet runner at the host stand lies suspiciously flat over a suspiciously straight line. Under it: an extension cord feeding the point-of-sale display, with an unapproved multiplug adapter splitting it to the menu board and a phone charger. When the display wakes for service, the whole arrangement goes live under foot traffic.",
            explain: "Flexible cords are for temporary, portable use — plugged straight into a permanent receptacle, visible, and protected from damage. The moment a cord becomes the wiring method — run under a covering, daisy-chained through adapters — it is an electrical hazard the inspector cites, and a runner over a cord is how the damage stays invisible until it isn't.",
            citation: "2021 IFC §603.6",
            rank: 8,
          },
          {
            id: "occupant-load-not-posted",
            name: "Occupant load not posted",
            sources: ["inspect", "records"],
            reveal: "Nowhere near the main entrance is the room's occupant load posted. The determination is in the file — 1,500 net square feet at 15 per occupant: 100 — but the wall by the door carries a framed review, a specials board, and a certificate of occupancy for the building's original tenant. Nothing in the room tells staff or patrons what this room is allowed to hold.",
            explain: "In an assembly occupancy the occupant load is posted in a conspicuous place near the main exit, so staff, patrons, and inspectors can check the room against its limit at a glance. The number existing in a drawer does the room no good — the posting is what turns a calculation into a limit people can act on, and an inspector who counts 130 heads in a room posted for 100 has an objective, documentable violation.",
            citation: "2021 IFC §1004.9",
            rank: 9,
          },
        ],
        noise: [
          { source: "records", text: "The file is in order where it counts: last year's inspection report, signed off with two minor items corrected and verified at re-inspection; the alarm monitoring contract, current; the hood suppression service sticker, in date." },
          { source: "inspect", text: "The front of the house is clean work: the main entrance swings free and latches, its panic bar firm; the extinguisher by the bar is at the right height with this month's initial on the tag; candles on the tables are the flameless kind." },
          { source: "operation", text: "Service comes up to temperature: servers run the corridor with trays at shoulder height, the kitchen pass stays clear, and the host dims the house lights in stages as the room fills. The dining room at work is busy, loud, and orderly." },
          { source: "history", text: "The building's history is quiet where it matters: no fire responses to this address in five years, no alarm activations that weren't cooking steam and a reset. The file's oldest entry is a plan approval from the build-out." },
          { source: "occupant", text: "The manager is proud of the place and mostly right to be: she walks you to the extinguisher she had serviced in spring, names her closing checklist from memory — grills down, candles out, doors checked — and means it. Nothing she says opens a new condition; most of it matches what the room already showed you." },
        ],
      },
      {
        id: "scene-2-hardware-floor",
        room: "The Sales Floor — Hardware Store (Group M)",
        plate: {
          src: "/lab/scenes/scene-2-hardware-floor.png",
          alt: "The hardware store sales floor from the front: the daylit main entrance at the front, the propane exchange cage in the front corner, paint and solvents along the rear wall running dark, garden supplies at the far end.",
        },
        /* Plate v1.1 REAR DARKENING CURE seated Nov 10, 2026
         * on Eric's sight pass at the seat (Nov 9, 2026, 20:15
         * PST, in the CD chat — "Love it") — sha256
         * 7152a8e18feec22b—; v1 PHOTOGRAPHIC (d8160e6e) does not
         * seat. Ten of the twelve findings ground in the plate
         * (CD's grounding census, PIN PROOF v1.1 3d2f9611);
         * Finding 12's scorch trace seats approximate (PLI's
         * census grades it), Finding 08's wedge reads soft, and
         * Finding 10's extinguisher station stands as an empty
         * wall cabinet in form. The worked engine carries no
         * tap regions — findings are action-sourced — so the
         * seating is this field; region boxes author against
         * the seated plate at a later touch if a region form
         * is ever charged. */
        brief: "A neighborhood hardware store, mid-morning on a delivery day. One open sales floor: paint and solvents along the rear wall, a propane exchange cage inside the front corner, garden supplies at the far end, a main entrance at the front and a second exit at the rear past the stock aisle. The building is sprinklered. You are the inspector of record, and this is a routine annual inspection. Work the room the way the job is worked — pull the file, walk the floor, watch the store work, check what has happened here before, and ask the owner your questions. Ten actions. Log what you find, then rank the log the way an evaluator would read it.",
        findings: [
          {
            id: "rear-door-swings-in",
            name: "Rear exit door swings against egress travel",
            sources: ["inspect", "operation"],
            reveal: "The rear exit door swings into the store. It serves the whole sales floor — well over fifty people on a Saturday — and it opens against the direction anyone leaving would travel, into a stock aisle that narrows the swing. During the delivery rush you watch two customers push out through it, one at a time, working against the door.",
            explain: "At an occupant load of fifty or more, an egress door swings in the direction of travel, because crowd pressure has to push the door open — not pin it shut against the people behind it. A door that opens against the crowd is a door that works on a quiet Tuesday and fails on the one crowded afternoon it is needed.",
            citation: "2021 IFC §1010.1.2.1",
            rank: 1,
          },
          {
            id: "narrow-main-door",
            name: "Main entrance clear opening is 30 inches",
            sources: ["inspect", "records"],
            reveal: "The main entrance is a single door, and measured the way the code measures — door open at ninety degrees, face of the door to the stop — its clear opening is thirty inches. The approved plan in the file shows the entrance as built; the tape in your hand is the finding.",
            explain: "Thirty-two inches of clear width is the floor for an egress door — the width a person, a wheelchair, and a firefighter moving the other way all have to pass through. A nominal door size is not a clear opening; the measurement is taken on the opening the door actually leaves, and this one is two inches short of the minimum every occupied hour.",
            citation: "2021 IFC §1010.1.1",
            rank: 2,
          },
          {
            id: "undersized-exit-letters",
            name: "Exit sign letters undersized over the rear exit",
            sources: ["inspect", "operation"],
            reveal: "The exit sign over the rear door is lit, and it is wrong: the letters stand about four inches tall, a hardware-store sign on a commercial door. From the paint aisle — the far end of the room, in the flat light of a working morning — the word is a red smudge you can find only because you already know it is there.",
            explain: "Six-inch letters with a three-quarter-inch stroke are the minimum that keeps an exit sign legible down an aisle, in smoke, to a person who does not know the building. A sign can be present, powered, and illuminated and still fail: legibility at distance is the requirement, and letter size is how the code states it.",
            citation: "2021 IFC §1013.6.1",
            rank: 4,
          },
          {
            id: "egress-lights-off",
            name: "Egress illumination switched off during open hours",
            sources: ["inspect", "operation", "occupant"],
            reveal: "The rear half of the floor runs dark in the daytime: the aisle lighting over the paint and stock aisles is off, and stays off while customers shop by the spill from the front windows. The owner is frank about it — the back lights are on a switch by the register, and the switch is an economy.",
            explain: "Means of egress illumination is maintained at all times the space is occupied — it is not a nighttime feature. Fires cut power and fill aisles with smoke at noon as readily as at midnight, and a floor whose egress lighting is an economy measure has unlit aisles on the one day they are needed most.",
            citation: "2021 IFC §1008.2",
            rank: 3,
          },
          {
            id: "emergency-lighting-duration-failed",
            name: "Emergency lighting failed its duration test — died at twenty minutes",
            sources: ["records", "history", "occupant"],
            reveal: "The emergency lighting test record in the file tells a plain story: at the last annual test the units lit on cue — and were dark again in about twenty minutes. The owner remembers the night the power went out in a storm last winter, how the back of the store went black while customers were still in it. Nothing since has been re-tested.",
            explain: "Ninety minutes is the required endurance for emergency egress illumination — long enough to evacuate and to hold the egress path through the early stages of an incident. A system that dies at twenty minutes fails its test even if every fixture lights: the test is duration, not ignition, and this system's own record is the citation.",
            citation: "2021 IFC/IBC §1008.3.4",
            rank: 5,
          },
          {
            id: "pull-station-mounted-high",
            name: "Manual pull station mounted above the reach band",
            sources: ["inspect"],
            reveal: "The pull station by the rear exit is mounted with its operable part up around fifty-eight inches — chest height on a tall man, installed over a stock shelf that has since moved. It is the room's rear station, and reaching it means reaching up, over the shelf edge, in whatever conditions made you need it.",
            explain: "The operable part of a manual alarm box sits between 42 and 48 inches above the floor — within reach of standing adults and wheelchair users alike, at a consistent height people can find by expectation in smoke. A station mounted where the installer found it convenient fails the accessibility purpose of the rule. This finding works the mounting-band limb of the same section Scene 1 worked for obstruction; the conditions are different, and so is the correction.",
            citation: "2021 IFC §907.4.2.2",
            rank: 6,
          },
          {
            id: "incompatible-storage",
            name: "Pool oxidizer stored against flammable solvents",
            sources: ["inspect", "occupant", "history"],
            reveal: "In the rear aisle, cases of pool chlorinating oxidizer are stacked directly against the solvent and paint-thinner stock — one shared pile, organized by what arrived on the same pallet. The owner stocks by delivery, not by chemistry. Two summers ago a leaking thinner can in this aisle flashed when it was knocked open; nobody was hurt, and the pile was rebuilt the same way.",
            explain: "Incompatible materials must be segregated or separated as the code requires — quantities govern how much regulation applies, but compatibility governs whether materials may sit together at all. An oxidizer feeding a flammable-liquid fire is a reaction waiting for a leak, and shelf position is not separation.",
            citation: "2021 IFC §5003.9.8",
            rank: 8,
          },
          {
            id: "cabinet-doors-propped",
            name: "Flammable-liquids cabinet doors propped open",
            sources: ["inspect", "occupant", "history"],
            reveal: "The flammable-liquids cabinet is a good listed cabinet with its doors wedged open on a paint stick, cans staged in the opening for a busy morning. The file agrees it is a habit, not an accident: the cabinet's doors were cited, in nearly these words, at the last inspection.",
            explain: "The cabinet buys time, not unlimited storage: its listed construction, its closed self-latching doors, and its quantity ceiling are what make the protection real. Propping the doors converts the cabinet into an open shelf with better paint — the protection exists on the label and nowhere else.",
            citation: "2021 IFC §5704.3.2",
            rank: 7,
          },
          {
            id: "cylinders-unsecured",
            name: "Propane exchange cylinders standing unsecured",
            sources: ["inspect", "operation"],
            reveal: "Inside the exchange cage, returned propane cylinders stand in a loose group — upright, full and empty together, nothing restraining any of them. You watch an employee set a returned cylinder down among them and steady it with a hand until it settles, the way you steady something you know wants to fall.",
            explain: "Cylinders must be secured against falling — nested, chained, strapped, or otherwise restrained — whenever they are stored or in use and not connected to a system. A falling cylinder breaks at its weakest point, the valve, and becomes a rocket; securing is not a housekeeping preference, it is the difference between a stored cylinder and a stored hazard.",
            citation: "2021 IFC §5303.5.3",
            rank: 9,
          },
          {
            id: "extinguisher-travel-exceeded",
            name: "Farthest corner beyond extinguisher travel distance",
            sources: ["inspect", "records"],
            reveal: "The garden aisle's far corner is a long walk from any extinguisher. Paced along the aisles — the path a person would actually travel — it is about a hundred and ten feet to the nearest Class A unit, by the front register. The floor plan in the file shows a second unit once stood at the rear; its bracket is still on the post, empty.",
            explain: "Seventy-five feet, measured along the actual path of travel, is the Class A ceiling in a light-hazard occupancy — not a straight line through shelving. Distribution is the requirement: an extinguisher that exists but cannot be reached within the distance might as well be at the register for the corner it was meant to protect.",
            citation: "2021 IFC Table 906.3(1)",
            rank: 11,
          },
          {
            id: "sds-not-available",
            name: "Safety data sheets not readily available on the premises",
            sources: ["records", "occupant"],
            reveal: "Ask for the safety data sheets for the solvents, oxidizers, and aerosols on the floor and the answer is a geography lesson: the binder lives at the owner's other store, across town, and 'everything's in there.' Nothing in this building answers for the materials this building sells.",
            explain: "Safety data sheets must be readily available on the premises for the regulated materials present — they are the inspector's and the first responder's source for what a material is, how it behaves in a fire, and how to handle a release. Sheets locked away at another address are useless at 2 a.m.; availability where the materials are is the requirement.",
            citation: "2021 IFC §407.2",
            rank: 12,
          },
          {
            id: "hot-work-without-clearance",
            name: "Hot work done in the rear aisle without the 35-foot clearance or a permit record",
            sources: ["occupant", "history", "records"],
            reveal: "The owner tells it as a favor done quickly: last week a welder repaired the stock-aisle racking in place, mid-morning, with the paint stock where it always stands — well inside thirty-five feet, nothing moved, nothing shielded. There is no hot work permit in the file, and no fire watch record. The scorch-bright patch on the racking's upright is still visible behind the thinner cans.",
            explain: "Before hot work, combustible materials within thirty-five feet are moved, or protected with approved covers or shields where moving is not possible — sparks and slag travel, and the radius defines the area the permit process exists to clear. Work done without the clearance, the permit, or the watch is not a paperwork lapse; it is the ignition scenario the rule is written against, run once already in this room.",
            citation: "2021 IFC §3504.1.1",
            rank: 10,
          },
        ],
        noise: [
          { source: "records", text: "The file produces what it should where it counts: last year's inspection report signed off with the rear-door closer corrected and verified, the sprinkler service record current, the alarm monitoring contract in date." },
          { source: "inspect", text: "The front of the store is clean work: the entrance's second leaf is fixed as designed and the active leaf latches true; the extinguisher by the register is at the right height with this month's initial on the tag; the front aisles run wide and clear to the doors." },
          { source: "operation", text: "The store at work is orderly: the delivery is broken down at the rear dock door and carted in by the aisle's edge, the propane exchange is a two-minute transaction with the cage latched between customers, and the register line never backs into the entrance swing." },
          { source: "history", text: "The store's history is quiet where it matters: no fire responses to this address in five years, no alarm activations that weren't a dust event and a reset. The file's oldest entry is the build-out approval." },
          { source: "occupant", text: "The owner is proud of the place and mostly right to be: he walks you to the extinguisher he had serviced in spring, names his closing routine from memory — cage latched, cabinet shut, back lights off at the switch — and means it. Nothing he says opens a new condition; most of it matches what the floor already showed you." },
        ],
      },
    ],
    provenance: { authority: "Five-concept proposal, Concept 2 (Division, Nov 7, 2026) + the Walkthrough Hunt round shape (Daily Discovery 2026-11-07, Finding 1)", source: "Engine + Level 1 form built Nov 7, 2026 on Eric's ruling opening the five-concept line (Occupancy first).", closers: "Scene finding pools are Division-authored, PLI-verified, SME-passed stock; none stands in this file until its pool passes. Scene 1 passed whole (Eric, Nov 7, 2026) and stands integrated. SCENE 2 STANDS LANDED the same day: the hardware-store sales floor (Group M), PLI DISCHARGED CLEAN (12 findings, 11 distinct pinpoints, 28 reachability assignments) and SME-passed whole by Eric (the tie at 6 and Finding 05's placement as authored; Finding 12's inclusion sustained), integrated verbatim from its pool filing of record; its plate follows the photographic standard and Eric's sight pass, as Scene 1's does." },
  },
];
