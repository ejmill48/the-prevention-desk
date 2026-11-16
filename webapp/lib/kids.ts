/**
 * Kids Corner — Junior Fire Academy — content data (Dev Tranches 1–3,
 * 2026-10-22/23, built under Eric's tempo and no-stall orders).
 *
 * WHAT THIS FILE IS: the single data source for the Kids Corner
 * homepage (Phase 2 spec), Spot the Fire Hazard (all five rooms),
 * the complete twenty-sheet coloring library, and the character
 * system — all DEV-environment builds. Gate Block G gates
 * PUBLICATION only: nothing in this file is presented as published
 * or final, and every child-directed teaching line below is drawn
 * from the canon-verified side of the Junior Firefighter packet
 * (115 verified lines; the 5 ⛔ stay-out lines are absent by
 * construction — SA-08, SD-08, NH-06, C9-13, and CC-09's caption)
 * and carries its Phase 18 record (sources, age group, objectives,
 * version, review status) in data.
 *
 * BINDING CONSTRAINTS CARRIED HERE (Development Plan §4):
 *  - free always; guest/local-first; no child accounts, no child PII;
 *  - no timers, no scores on safety behaviour, no harm-fail states;
 *    progression is completion-based and local only;
 *  - no AI/Dispatch access from any Kids surface;
 *  - external links live in grown-up areas only (Fence 4) — the child
 *    surfaces below carry internal doors only;
 *  - Conflict A as RULED (Eric, Oct 22, 19:21 PDT): one bounded
 *    picture-only match item lives only inside the Gear Match game
 *    component. This data file, the homepage, and every coloring
 *    sheet remain outside that exception;
 *  - Conflict B default: no teen-directed content inside the room.
 */

export const KIDS_TAGLINE = "Little Learners. Big Safety Skills.";
export const KIDS_ROOM_PATH = "/kids-corner";

/* ------------------------------------------------------------------ */
/* Phase 2 homepage — the ten navigation cards                          */
/* ------------------------------------------------------------------ */

export interface KidsNavCard {
  id: string;
  title: string;
  blurb: string;
  emoji: string;
  /** Internal route when the destination exists in this tranche. */
  href?: string;
  /** In-page anchor for grown-up framed areas on the landing itself. */
  anchor?: string;
  /** Honest slot state when the destination is not built yet. */
  pending?: string;
  /** Grown-up framed areas carry Fence-4 link discipline. */
  grownUp?: boolean;
}

export const KIDS_NAV_CARDS: KidsNavCard[] = [
  {
    id: "play-games",
    title: "Play Games",
    blurb: "Five games are ready: Spot the Fire Hazard, Gear Match, Escape Plan Challenge, Drive the Fire Truck, and Junior Fire Inspector.",
    emoji: "🎮",
    href: `${KIDS_ROOM_PATH}/games/spot-the-fire-hazard`,
  },
  {
    id: "coloring-station",
    title: "Coloring Station",
    blurb: "Color sheets right here on the screen, or print them for crayons — all twenty Academy sheets are on the shelf.",
    emoji: "🖍️",
    href: `${KIDS_ROOM_PATH}/coloring`,
  },
  {
    id: "explore-station",
    title: "Explore the Fire Station",
    blurb: "A tour of the station, room by room, with the crew.",
    emoji: "🚒",
    href: `${KIDS_ROOM_PATH}/station-tour`,
  },
  {
    id: "safety-academy",
    title: "Fire Safety Academy",
    blurb: "Short lessons with the crew, one safety idea at a time.",
    emoji: "🎓",
    href: `${KIDS_ROOM_PATH}/lessons`,
  },
  {
    id: "meet-the-crew",
    title: "Meet the Crew",
    blurb: "Captain Blaze, Rescue, Inspector Ember, Medic Max, and The Rookie.",
    emoji: "👋",
    href: `${KIDS_ROOM_PATH}/meet-the-crew`,
  },
  {
    id: "passport",
    title: "Junior Firefighter Passport",
    blurb: "Collect a stamp for every activity you finish.",
    emoji: "📕",
    href: `${KIDS_ROOM_PATH}/passport`,
  },
  {
    id: "escape-plan",
    title: "Family Escape Plan",
    blurb: "Build your family's escape plan together and print it for the fridge.",
    emoji: "🗺️",
    href: `${KIDS_ROOM_PATH}/escape-plan`,
  },
  {
    id: "safety-stories",
    title: "Safety Stories",
    blurb: "Stories about the crew and the safety ideas they practice.",
    emoji: "📖",
    href: "/kids-corner/stories",
  },
  {
    id: "parents-teachers",
    title: "Parents & Teachers",
    blurb: "For grown-ups: worksheets, checklists, lesson plans, and printable classroom resources.",
    emoji: "🧑‍🏫",
    href: "/kids-corner/library",
    grownUp: true,
  },
  {
    id: "fd-resources",
    title: "Fire Department Resources",
    blurb: "For grown-ups: the Fire Department Educator Toolkit — school-visit plans, tour sheets, and open-house materials.",
    emoji: "🏛️",
    href: "/kids-corner/educators",
    grownUp: true,
  },
];

/* ------------------------------------------------------------------ */
/* Game 2 — Spot the Fire Hazard (adopted G-1; first playable game)     */
/* ------------------------------------------------------------------ */

export interface KidsHazard {
  id: string;
  /** Short name shown after it is found. */
  name: string;
  /** Simple child-facing explanation, shown on find. Canon-tied. */
  explanation: string;
  /** The action the game always routes to (prompt Phase 5 posture). */
  action: string;
  /** Hotspot rectangle over the room scene, in % of the scene box. */
  spot: { x: number; y: number; w: number; h: number };
  /** Phase 18 record-keeping. */
  canon: string;
}

export interface KidsDecoy {
  id: string;
  name: string;
  note: string;
  spot: { x: number; y: number; w: number; h: number };
}

export interface KidsRoom {
  id: string;
  name: string;
  intro: string;
  hazards: KidsHazard[];
  decoys: KidsDecoy[];
}

const TELL_A_GROWN_UP = "Tell a trusted adult — grown-ups fix hazards, kids spot them.";

export const SPOT_HAZARD_META = {
  title: "Spot the Fire Hazard",
  ageGroup: "Ages 4–8, with a grown-up nearby",
  objectives:
    "Recognize common household fire hazards in cartoon rooms and practice the one safe response: tell a trusted adult.",
  version: "dev-0.2 (Oct 23, 2026) — all five rooms built",
  reviewStatus:
    "Teaching lines drawn from the packet's canon-verified set.",
  instructions:
    "Look around each room. Tap or click anything that could hurt someone or start a fire. When you find them all, the room is checked!",
};

export const SPOT_HAZARD_ROOMS: KidsRoom[] = [
  {
    id: "kitchen",
    name: "The Kitchen",
    intro: "Captain Blaze cooks here. Can you spot what could hurt someone?",
    hazards: [
      {
        id: "kitchen-towel",
        name: "A towel on the stove",
        explanation:
          "Things that can catch fire must stay away from the stove. A towel on the stove could catch fire.",
        action: TELL_A_GROWN_UP,
        spot: { x: 41, y: 58, w: 19, h: 24 },
        canon: "NFPA cooking safety — keep anything that can catch fire away from the stovetop.",
      },
      {
        id: "kitchen-cord",
        name: "A hurt cord",
        explanation:
          "This toaster cord is torn and broken. Hurt cords can spark and start a fire. Grown-ups replace them.",
        action: TELL_A_GROWN_UP,
        spot: { x: 70, y: 62, w: 9, h: 24 },
        canon: "NFPA electrical safety — damaged cords are replaced, never used.",
      },
      {
        id: "kitchen-matches",
        name: "Matches where kids can reach",
        explanation:
          "Matches and lighters are grown-up tools. They are not toys. If you see one, do not pick it up.",
        action: "Tell a grown-up right away: “I found matches.” The grown-up will move them to a safe place.",
        spot: { x: 18, y: 58, w: 16, h: 10 },
        canon:
          "Packet ML-01 / ML-04 / ML-05 — USFA: matches and lighters are grown-up tools; do not pick them up; tell a grown-up, who moves them out of reach.",
      },
    ],
    decoys: [
      {
        id: "kitchen-alarm",
        name: "The smoke alarm",
        note: "Good looking! This smoke alarm is right where it belongs — on the ceiling, watching over the room.",
        spot: { x: 11, y: 3, w: 8, h: 12 },
      },
      {
        id: "kitchen-fruit",
        name: "The fruit bowl",
        note: "Apples are a snack, not a hazard. Good checking!",
        spot: { x: 32, y: 56, w: 11, h: 13 },
      },
    ],
  },
  {
    id: "living-room",
    name: "The Living Room",
    intro: "The crew rests here between calls. Look carefully — what could hurt someone?",
    hazards: [
      {
        id: "living-candle",
        name: "A candle too close to the curtain",
        explanation:
          "A candle flame can catch a curtain. Candles stay far away from things that can burn, and grown-ups blow them out when they leave the room.",
        action: TELL_A_GROWN_UP,
        spot: { x: 25, y: 26, w: 12, h: 36 },
        canon: "NFPA candle safety — keep candles at least 12 inches (1 foot) from anything that can burn.",
      },
      {
        id: "living-heater",
        name: "A blanket too close to the heater",
        explanation:
          "Heaters get very hot. Blankets and clothes must stay at least 3 feet away — as far as a grown-up's big steps.",
        action: TELL_A_GROWN_UP,
        spot: { x: 74, y: 63, w: 13, h: 28 },
        canon: "NFPA heating safety — keep anything that can burn at least 3 feet away from heating equipment.",
      },
      {
        id: "living-door",
        name: "Boxes blocking the door",
        explanation:
          "If there is a fire, everyone needs to get out fast. Doors and exits must stay clear, always.",
        action: TELL_A_GROWN_UP,
        spot: { x: 87, y: 64, w: 13, h: 27 },
        canon: "NFPA escape planning — keep exits and the paths to them clear.",
      },
    ],
    decoys: [
      {
        id: "living-alarm",
        name: "The smoke alarm",
        note: "Good looking! This smoke alarm is right where it belongs.",
        spot: { x: 46, y: 3, w: 9, h: 11 },
      },
      {
        id: "living-screen",
        name: "The fireplace screen",
        note: "The screen is closed, keeping sparks inside the fireplace. That is the safe way.",
        spot: { x: 7, y: 57, w: 16, h: 35 },
      },
    ],
  },
  {
    id: "bedroom",
    name: "The Bedroom",
    intro: "Rookie sleeps here. Every bedroom needs to be a safe place to sleep — check it well!",
    hazards: [
      {
        id: "bedroom-alarm",
        name: "A missing smoke alarm",
        explanation:
          "Every bedroom needs its own smoke alarm. This ceiling spot is empty — this room is missing one!",
        action: TELL_A_GROWN_UP,
        spot: { x: 46, y: 2, w: 8, h: 14 },
        canon: "Packet SA-03 — NFPA smoke alarm tips: install smoke alarms in every sleeping room.",
      },
      {
        id: "bedroom-window",
        name: "A dresser blocking the window",
        explanation:
          "A window can be a second way out. Furniture must never block a window or a door.",
        action: TELL_A_GROWN_UP,
        spot: { x: 68, y: 57, w: 25, h: 35 },
        canon: "NFPA escape planning — know two ways out of every room; keep exits clear.",
      },
      {
        id: "bedroom-cord",
        name: "A cord under the rug",
        explanation:
          "Cords hiding under rugs get stepped on and hurt, and hurt cords can start a fire. Cords stay where grown-ups can see them.",
        action: TELL_A_GROWN_UP,
        spot: { x: 65, y: 83, w: 8, h: 12 },
        canon: "NFPA electrical safety — do not run cords under rugs; damaged cords can ignite.",
      },
    ],
    decoys: [
      {
        id: "bedroom-lamp",
        name: "The nightstand lamp",
        note: "This lamp is standing up straight with nothing on it. Good checking!",
        spot: { x: 5, y: 50, w: 9, h: 20 },
      },
      {
        id: "bedroom-teddy",
        name: "The teddy bear",
        note: "Teddy is a friend, not a hazard. Good checking!",
        spot: { x: 30, y: 45, w: 8, h: 19 },
      },
    ],
  },
  {
    id: "garage",
    name: "The Garage",
    intro: "Medic Max keeps tools and the car here. Garages hold strong, hot, and sharp things — check carefully!",
    hazards: [
      {
        id: "garage-cans",
        name: "Paint and gasoline cans next to the water heater",
        explanation:
          "Paint and gasoline can catch fire very easily. A water heater gets hot and has a small flame inside. Cans like these must never sit next to it.",
        action: TELL_A_GROWN_UP,
        spot: { x: 70, y: 76, w: 8, h: 15 },
        canon: "NFPA heating safety — keep anything that can burn at least 3 feet away from heating equipment; flammable liquids are stored away from heat sources.",
      },
      {
        id: "garage-door",
        name: "Boxes piled in front of the door",
        explanation:
          "If there is a fire, everyone needs to get out fast. Doors must stay clear, always — even garage doors people walk through.",
        action: TELL_A_GROWN_UP,
        spot: { x: 87, y: 72, w: 12, h: 20 },
        canon: "NFPA escape planning — keep exits and the paths to them clear.",
      },
      {
        id: "garage-cord",
        name: "A hurt cord",
        explanation:
          "This cord is torn and broken. Hurt cords can spark and start a fire. Grown-ups replace them — nobody plugs them in.",
        action: TELL_A_GROWN_UP,
        spot: { x: 66, y: 60, w: 9, h: 26 },
        canon: "NFPA electrical safety — damaged cords are replaced, never used.",
      },
    ],
    decoys: [
      {
        id: "garage-bicycle",
        name: "The bicycle and helmet",
        note: "Good looking! The bicycle is parked neatly, and the helmet is ready for a safe ride. Not a hazard.",
        spot: { x: 8, y: 64, w: 22, h: 24 },
      },
      {
        id: "garage-hose",
        name: "The coiled garden hose",
        note: "This hose is coiled and hung up where it belongs, out of the walkway. Good checking!",
        spot: { x: 47, y: 23, w: 10, h: 19 },
      },
    ],
  },
  {
    id: "classroom",
    name: "The Classroom",
    intro: "Inspector Ember visits classrooms like this one. A safe classroom lets everyone get out fast — what can you spot?",
    hazards: [
      {
        id: "classroom-door",
        name: "Backpacks and boxes blocking the door",
        explanation:
          "The classroom door is a way out. Backpacks and boxes in front of it would slow everyone down. The doorway must stay clear.",
        action: TELL_A_GROWN_UP,
        spot: { x: 86, y: 70, w: 13, h: 21 },
        canon: "NFPA escape planning — keep exits and the paths to them clear.",
      },
      {
        id: "classroom-heater",
        name: "Paper artwork hanging over the heater",
        explanation:
          "Paper burns easily. Artwork and paper must never hang over or rest on a heater — heaters need lots of clear space around them.",
        action: TELL_A_GROWN_UP,
        spot: { x: 60, y: 36, w: 18, h: 28 },
        canon: "NFPA heating safety — keep anything that can burn at least 3 feet away from heating equipment.",
      },
      {
        id: "classroom-cord",
        name: "A hurt cord",
        explanation:
          "This cord is torn where it runs across the floor. Hurt cords can spark and start a fire, and cords across a walkway can trip someone too.",
        action: TELL_A_GROWN_UP,
        spot: { x: 33, y: 72, w: 12, h: 18 },
        canon: "NFPA electrical safety — damaged cords are replaced, never used; do not run cords where they will be stepped on.",
      },
    ],
    decoys: [
      {
        id: "classroom-alarm",
        name: "The smoke alarm",
        note: "Good looking! This smoke alarm is right where it belongs — on the ceiling, watching over the room.",
        spot: { x: 46, y: 2, w: 8, h: 14 },
      },
      {
        id: "classroom-plant",
        name: "The class plant",
        note: "The plant sits on the windowsill getting sunshine. It is a decoration, not a hazard. Good checking!",
        spot: { x: 80, y: 36, w: 7, h: 14 },
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Game 5 — Junior Fire Inspector: its own inspection rooms (NF-5)     */
/*                                                                     */
/* Junior works Ember's checklist in the same two venue frames (a      */
/* home kitchen, a classroom) but inspects its OWN rooms: every        */
/* hazard is a state an inspector verifies, authored for this game     */
/* alone (Division's NF-5 cure content, Nov 13, 2026). No hazard,      */
/* name, explanation, or canon line repeats any Spot room, and         */
/* SPOT_HAZARD_ROOMS above is never imported by the Junior face.       */
/* ------------------------------------------------------------------ */

export const JUNIOR_INSPECTOR_ROOMS: KidsRoom[] = [
  {
    id: "kitchen",
    name: "A Home Kitchen",
    intro: "Ember's first stop is a family's kitchen. Work the checklist — check each thing the way an inspector would.",
    hazards: [
      {
        id: "junior-kitchen-handles",
        name: "Pot handles sticking out over the edge",
        explanation:
          "The pot handles stick out past the stove's edge, where a sleeve or a small hand could bump them and spill hot food. Inspectors check that handles are turned in, toward the back of the stove.",
        action: TELL_A_GROWN_UP,
        spot: { x: 38, y: 52, w: 20, h: 18 },
        canon: "NFPA cooking safety — turn pot and pan handles inward, away from the stove's edge.",
      },
      {
        id: "junior-kitchen-strip",
        name: "A power strip plugged into another power strip",
        explanation:
          "One strip is plugged into the other, chain-style, with lots of plugs crowded in. Strips are made to plug straight into the wall — chaining them can overload them and start a fire.",
        action: TELL_A_GROWN_UP,
        spot: { x: 68, y: 66, w: 14, h: 16 },
        canon: "NFPA electrical safety — power strips plug directly into wall outlets, never into each other.",
      },
      {
        id: "junior-kitchen-alarm",
        name: "The smoke alarm's cover is open and its battery is out",
        explanation:
          "This smoke alarm can't watch over the kitchen — its battery is sitting beside it. An alarm only protects a home when it is whole, closed, and powered.",
        action: "Tell a grown-up right away: “The smoke alarm needs its battery.” The grown-up will put it back and test the alarm.",
        spot: { x: 12, y: 4, w: 10, h: 13 },
        canon: "NFPA smoke alarm safety — alarms need working batteries; a disabled alarm protects no one.",
      },
    ],
    decoys: [
      {
        id: "junior-kitchen-extinguisher",
        name: "The fire extinguisher",
        note: "Good checking! The extinguisher stands by the door, easy to reach, with nothing piled in front of it. That is where it belongs.",
        spot: { x: 84, y: 58, w: 9, h: 24 },
      },
      {
        id: "junior-kitchen-timer",
        name: "The stove timer",
        note: "Good looking! The timer is set while food cooks — a cook who uses a timer never forgets what's on the stove.",
        spot: { x: 52, y: 44, w: 9, h: 10 },
      },
    ],
  },
  {
    id: "classroom",
    name: "A Classroom",
    intro: "Next, a classroom. Same checklist habit: check each thing carefully, and tell the grown-up in charge.",
    hazards: [
      {
        id: "junior-classroom-sign",
        name: "The exit sign over the door is dark",
        explanation:
          "The sign that shows the way out is not lit. In smoke or darkness, a lit exit sign is how everyone finds the door. Inspectors check that every exit sign glows.",
        action: TELL_A_GROWN_UP,
        spot: { x: 84, y: 8, w: 13, h: 12 },
        canon: "NFPA life safety — exit signs stay lit so the way out is always visible.",
      },
      {
        id: "junior-classroom-plugs",
        name: "Too many plugs in one strip at the teacher's desk",
        explanation:
          "The desk's strip is crowded — a heater, a charger, and more all in one strip. Too many plugs in one strip can overload it. Big heaters belong straight in the wall.",
        action: TELL_A_GROWN_UP,
        spot: { x: 30, y: 64, w: 16, h: 14 },
        canon: "NFPA electrical safety — do not overload power strips; heaters plug directly into wall outlets.",
      },
      {
        id: "junior-classroom-extinguisher",
        name: "A book cart parked in front of the fire extinguisher",
        explanation:
          "The extinguisher is behind the book cart, where nobody could grab it fast. Extinguishers are checked on every inspection: they must be visible, and the way to them must be clear.",
        action: TELL_A_GROWN_UP,
        spot: { x: 58, y: 58, w: 16, h: 26 },
        canon: "NFPA fire extinguisher safety — keep extinguishers visible and the path to them clear.",
      },
    ],
    decoys: [
      {
        id: "junior-classroom-map",
        name: "The fire drill map by the door",
        note: "Good checking! The map hangs right by the door, showing the class its way out. That is exactly where it belongs.",
        spot: { x: 76, y: 30, w: 9, h: 16 },
      },
      {
        id: "junior-classroom-sprinkler",
        name: "The sprinkler in the ceiling",
        note: "Good looking! Nothing hangs on the sprinkler and nothing is stacked under it. Sprinklers need clear space to do their job.",
        spot: { x: 46, y: 3, w: 8, h: 11 },
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Phase 4 — the complete twenty coloring pages                        */
/* ------------------------------------------------------------------ */

export interface KidsColoringPage {
  id: string;
  title: string;
  /** Prompt Phase 4 list number. */
  promptNumber: number;
  blurb: string;
  /** Category — Eric's coloring-categories concept (Oct 22, 2026). */
  category: string;
}

/**
 * The Coloring Station's category frame. Eric's concept tiles name
 * the first four verbatim; the Phase 4 list carries subjects his
 * four tiles don't hold (station, smoke alarm, badge, hydrant,
 * meeting place, escape plan, graduation), so two working groups
 * complete the frame — reconciled in the Dev Tranche 1 record,
 * neither source dropped. `planned` counts the full Phase 4 list.
 */
export const COLORING_CATEGORIES: { name: string; planned: number; note: string }[] = [
  { name: "Fire Trucks", planned: 3, note: "Engines, ladders, and the truck at the station." },
  { name: "Firefighters", planned: 7, note: "Gear, hoses, helping, and the inspector's rounds." },
  { name: "Ambulances & EMTs", planned: 2, note: "The ambulance and the EMTs who help." },
  { name: "Firehouse Animals", planned: 1, note: "Rescue and the station's animal friends." },
  { name: "Station & Home Safety", planned: 5, note: "The station, hydrant, smoke alarm, meeting place, and escape plan." },
  { name: "Junior Fire Academy", planned: 2, note: "Your badge and the graduation scene." },
];

export const COLORING_PAGES: KidsColoringPage[] = [
  { id: "fire-engine", title: "Fire Engine", promptNumber: 1, category: "Fire Trucks", blurb: "The engine that carries the water and the hose." },
  { id: "ladder-truck", title: "Ladder Truck", promptNumber: 2, category: "Fire Trucks", blurb: "The truck with the tall ladder for reaching high places." },
  { id: "protective-gear", title: "Firefighter in Protective Gear", promptNumber: 3, category: "Firefighters", blurb: "A firefighter dressed in protective gear from helmet to boots." },
  { id: "helping-a-family", title: "Firefighter Helping a Family", promptNumber: 4, category: "Firefighters", blurb: "A firefighter helping a family at their meeting place." },
  { id: "fire-station", title: "Fire Station", promptNumber: 5, category: "Station & Home Safety", blurb: "The station house where the crew lives and works." },
  { id: "firehouse-dog", title: "Firehouse Dog", promptNumber: 6, category: "Firehouse Animals", blurb: "Rescue, the big fluffy firehouse dog, ready to say hello." },
  { id: "fire-hydrant", title: "Fire Hydrant", promptNumber: 7, category: "Station & Home Safety", blurb: "The hydrant that gives firefighters water for their hose." },
  { id: "helmet-and-boots", title: "Firefighter Helmet and Boots", promptNumber: 8, category: "Firefighters", blurb: "A helmet and a sturdy pair of firefighter boots." },
  { id: "holding-a-hose", title: "Firefighter Holding a Hose", promptNumber: 9, category: "Firefighters", blurb: "A firefighter holding the big hose with both hands." },
  { id: "ambulance", title: "Ambulance", promptNumber: 10, category: "Ambulances & EMTs", blurb: "The ambulance that carries EMTs and their medical gear." },
  { id: "emt-helping", title: "EMT Helping Someone", promptNumber: 11, category: "Ambulances & EMTs", blurb: "Medic Max helping a neighbor feel safe and cared for." },
  { id: "smoke-alarm", title: "Smoke Alarm", promptNumber: 12, category: "Station & Home Safety", blurb: "The little round guard that watches while you sleep." },
  { id: "meeting-place", title: "Family Meeting Place", promptNumber: 13, category: "Station & Home Safety", blurb: "A family meeting outside by the big tree." },
  { id: "escape-plan", title: "Home Fire Escape Plan", promptNumber: 14, category: "Station & Home Safety", blurb: "A home plan with doors, windows, alarms, and two ways out." },
  { id: "fire-inspector", title: "Fire Inspector with Clipboard", promptNumber: 15, category: "Firefighters", blurb: "Inspector Ember checking a home with a clipboard and magnifier." },
  { id: "firefighter-equipment", title: "Firefighter Equipment", promptNumber: 16, category: "Firefighters", blurb: "Important firefighter equipment, arranged in a neat grid." },
  { id: "truck-at-station", title: "Fire Truck at the Station", promptNumber: 17, category: "Fire Trucks", blurb: "A fire truck parked in front of the station, ready for the crew." },
  { id: "safety-superhero", title: "Fire Safety Superhero", promptNumber: 18, category: "Firefighters", blurb: "A young safety hero in a cape, helmet, and boots." },
  { id: "academy-badge", title: "Junior Fire Academy Badge", promptNumber: 19, category: "Junior Fire Academy", blurb: "Your own Junior Fire Academy badge to color and keep." },
  { id: "academy-graduation", title: "Junior Fire Academy Graduation", promptNumber: 20, category: "Junior Fire Academy", blurb: "The crew celebrating at Junior Fire Academy graduation." },
];

export const COLORING_BRAND_LINE = "Junior Fire Academy · The Prevention Desk";
export const COLORING_VERSION_LINE =
  "Version Oct 2026 · © The Prevention Desk · Check for the current sheet at thepreventiondesk.com/kids-corner/coloring";

/* ------------------------------------------------------------------ */
/* Phase 3 — the character system                                      */
/* ------------------------------------------------------------------ */

export interface KidsCharacter {
  id: string;
  name: string;
  role: string;
  /** Trait set — from Eric's lineup poster of record (Oct 22, 2026). */
  traits: string;
  /** Description — Eric's lineup poster of record, verbatim. */
  description: string;
  /** Accessible text description of the artwork (Phase 3 requirement). */
  artDescription: string;
  /** Palette anchors for consistent future art. */
  colors: string;
  art: string;
  icon: string;
}

export const CHARACTERS: KidsCharacter[] = [
  {
    id: "captain-blaze",
    name: "Captain Blaze",
    role: "Firefighter instructor",
    traits: "Leads · Teaches · Inspires",
    description:
      "Captain Blaze is the leader of the Junior Fire Academy. He teaches fire safety, shows kids what firefighters do, and helps everyone learn how to stay safe.",
    artDescription:
      "Captain Blaze, a smiling fire captain in a red helmet and navy turnout coat with yellow stripes, holding a picture book.",
    colors: "Firefighter red helmet · navy coat · yellow reflective stripes",
    art: "/kids/characters/captain-blaze.png",
    icon: "/kids/characters/captain-blaze-icon.png",
  },
  {
    id: "rescue",
    name: "Rescue",
    role: "Firehouse dog",
    traits: "Finds · Teaches · Encourages",
    description:
      "Rescue is the friendly firehouse dog who helps kids spot hazards, learn fire safety, and make smart choices. He's always ready for an adventure!",
    artDescription:
      "Rescue, a big fluffy white Samoyed dog with a curled tail and upright ears, wearing a red fire helmet and a red bandana, waving hello with one paw raised.",
    colors: "Thick white Samoyed coat · red helmet · red bandana — modeled on Lilly, Eric's dog",
    art: "/kids/characters/rescue.png",
    icon: "/kids/characters/rescue-icon.png",
  },
  {
    id: "inspector-ember",
    name: "Inspector Ember",
    role: "Fire prevention inspector",
    traits: "Spots · Solves · Prevents",
    description:
      "Inspector Ember helps kids identify fire hazards, learn how to make their homes and schools safer, and understand the importance of prevention.",
    artDescription:
      "Inspector Ember, a smiling inspector in a navy uniform with a clipboard and a magnifying glass.",
    colors: "Navy uniform · gold badge · clipboard in hand",
    art: "/kids/characters/inspector-ember.png",
    icon: "/kids/characters/inspector-ember-icon.png",
  },
  {
    id: "medic-max",
    name: "Medic Max",
    role: "EMT",
    traits: "Helps · Explains · Cares",
    description:
      "Medic Max shows kids how EMTs help people, when to call 911, and what to do in an emergency. He makes learning about medical safety fun and easy to understand.",
    artDescription:
      "Medic Max, a friendly EMT in a blue uniform carrying a red medical bag with a white heartbeat line on it.",
    colors: "EMT blue uniform · red medical bag",
    art: "/kids/characters/medic-max.png",
    icon: "/kids/characters/medic-max-icon.png",
  },
  {
    id: "rookie",
    name: "The Rookie",
    role: "Junior firefighter",
    traits: "Learns · Explores · Grows",
    description:
      "The Rookie is a junior firefighter who learns alongside the kids. He asks questions, tries new things, and shows that everyone can learn to be a safety hero!",
    artDescription:
      "Rookie, a young junior firefighter in a red academy t-shirt and a junior helmet, holding a notebook and pencil.",
    colors: "Academy red shirt · junior red helmet · notebook in hand",
    art: "/kids/characters/rookie.png",
    icon: "/kids/characters/rookie-icon.png",
  },
];
