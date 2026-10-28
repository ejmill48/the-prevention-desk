/**
 * Kids Corner — the grown-up shelves: Parent & Teacher Resource
 * Library (prompt Phase 12) + Fire Department Educator Toolkit
 * (prompt Phase 13) — Dev Stage 4, 2026-10-23.
 *
 * ADULT SIDE OF THE FENCE: everything in this file serves the
 * two grown-up surfaces (`/library`, `/educators`). Adult copy
 * lives here — including the packet's parent-facing lines (§10)
 * that must never appear inside a game, a coloring sheet, or a
 * child worksheet. The kids' surfaces' postures are untouched by
 * these shelves, and the library collects NO child data either:
 * no forms, no inputs, no accounts — printables print, worksheets
 * are finished by hand, doors are internal only (Fence 4).
 *
 * DRAFT / STAGED WHERE THE GATE SAYS SO: library content that
 * rests on built room content carries that content's draft status
 * on the surface. Safety bingo is built to the Gate Block G
 * packet's D-4 lean (a printable classroom resource, not an
 * in-room game) and is marked DRAFT/staged everywhere it appears
 * — the D-rulings are Eric's to give at the sitting, and nothing
 * D-contingent is presented here as final. Word searches ARE
 * built, on the D-5 path the packet itself named: not for the
 * kids room, but as a printable in this library, and only after
 * the seat's word-games fork was ruled (SHIP F-1(b), Oct 23,
 * 2026). They carry the same DRAFT/staged marking as bingo.
 */

export const LIBRARY_META = {
  version: "draft-0.1 (Oct 23, 2026)",
  reviewStatus:
    "DRAFT — the library's original material awaits Eric's accuracy pass (Gate Block G); items that door to lessons or stories carry those items' published status.",
};

/**
 * The Stage 4 printables' credit/version line. The room's standing
 * rule is that every printed sheet carries the © / version /
 * check-for-current line — but the coloring sheets' line points at
 * the Coloring Station, which is the wrong door for a library
 * sheet. This line is the same rule with the library's own door
 * (builder cold-read cure, Stage 4: the bingo cold read caught the
 * coloring pointer riding on library printables). The coloring
 * sheets keep their own line, untouched.
 */
export const LIBRARY_VERSION_LINE =
  "Version Oct 2026 · © The Prevention Desk · Check for the current sheet at thepreventiondesk.com/start-here/kids-corner/library";

/* ------------------------------------------------------------------ */
/* Safety bingo (teacher-library printable; Gate Block G D-4 lean)     */
/* ------------------------------------------------------------------ */

export interface BingoItem {
  id: string;
  label: string;
  emoji: string;
}

/**
 * The bingo picture pool — 28 items, every one drawn from the
 * room's built canon: the gear ensemble and apparatus (packet
 * §6), the escape plan, the 9-1-1 toy phone (packet §8, C9-05),
 * and the rooms and crew of the built games and tour. Picture
 * items are named, never captioned with usage instruction.
 */
export const BINGO_ITEMS: BingoItem[] = [
  { id: "smoke-alarm", label: "Smoke Alarm", emoji: "🚨" },
  { id: "fire-engine", label: "Fire Engine", emoji: "🚒" },
  { id: "ladder", label: "Ladder", emoji: "🪜" },
  { id: "helmet", label: "Helmet", emoji: "⛑️" },
  { id: "hood", label: "Hood", emoji: "🧕" },
  { id: "turnout-coat", label: "Turnout Coat", emoji: "🧥" },
  { id: "gloves", label: "Gloves", emoji: "🧤" },
  { id: "boots", label: "Boots", emoji: "🥾" },
  { id: "air-pack", label: "Air Pack", emoji: "🎒" },
  { id: "mask", label: "Mask", emoji: "😷" },
  { id: "hose", label: "Hose", emoji: "〰️" },
  { id: "nozzle", label: "Nozzle", emoji: "🔧" },
  { id: "pump", label: "Pump", emoji: "⚙️" },
  { id: "ambulance", label: "Ambulance", emoji: "🚑" },
  { id: "toy-phone", label: "Toy Phone", emoji: "📞" },
  { id: "meeting-tree", label: "Meeting Place Tree", emoji: "🌳" },
  { id: "window", label: "Window", emoji: "🪟" },
  { id: "door", label: "Door", emoji: "🚪" },
  { id: "escape-map", label: "Escape Plan Map", emoji: "🗺️" },
  { id: "safety-star", label: "Safety Star", emoji: "⭐" },
  { id: "candle", label: "Candle", emoji: "🕯️" },
  { id: "heater", label: "Heater", emoji: "🔥" },
  { id: "kitchen", label: "Kitchen", emoji: "🍳" },
  { id: "bedroom", label: "Bedroom", emoji: "🛏️" },
  { id: "classroom", label: "Classroom", emoji: "🏫" },
  { id: "fire-station", label: "Fire Station", emoji: "🏢" },
  { id: "rescue-dog", label: "Rescue the Dog", emoji: "🐶" },
  { id: "heartbeat", label: "Heartbeat", emoji: "💓" },
];

/** The free center cell of every card (position 12, row-major). */
export const BINGO_FREE = "FREE";

/**
 * Four classroom cards, 24 items each (5×5 with the free center),
 * as LITERAL data — generated once, deterministically, at build
 * time and pasted here as constants, so the arrangement is
 * reviewable in the open and mechanically checkable by the
 * fences (shape, per-card uniqueness, pool membership).
 */
export const BINGO_CARDS: string[][] = [
  ["classroom", "heater", "hose", "pump", "fire-engine", "hood", "air-pack", "fire-station", "safety-star", "turnout-coat", "window", "candle", "bedroom", "toy-phone", "boots", "escape-map", "helmet", "nozzle", "ambulance", "meeting-tree", "ladder", "gloves", "mask", "smoke-alarm"],
  ["kitchen", "meeting-tree", "candle", "hose", "toy-phone", "ambulance", "gloves", "heartbeat", "bedroom", "hood", "smoke-alarm", "fire-engine", "ladder", "nozzle", "rescue-dog", "turnout-coat", "safety-star", "classroom", "pump", "window", "escape-map", "air-pack", "mask", "heater"],
  ["helmet", "fire-engine", "escape-map", "air-pack", "safety-star", "smoke-alarm", "mask", "heater", "hood", "fire-station", "bedroom", "boots", "toy-phone", "candle", "classroom", "kitchen", "turnout-coat", "window", "ladder", "rescue-dog", "heartbeat", "ambulance", "meeting-tree", "gloves"],
  ["bedroom", "fire-station", "toy-phone", "fire-engine", "turnout-coat", "ladder", "heartbeat", "hose", "helmet", "hood", "pump", "window", "candle", "smoke-alarm", "rescue-dog", "boots", "air-pack", "mask", "ambulance", "heater", "gloves", "door", "classroom", "safety-star"],
];

/** The caller's list — the full pool in one fixed calling order. */
export const BINGO_CALLER: string[] = [
  "door", "escape-map", "helmet", "heater", "bedroom", "candle", "rescue-dog", "fire-engine", "smoke-alarm", "safety-star", "ladder", "hose", "heartbeat", "hood", "toy-phone", "mask", "fire-station", "ambulance", "nozzle", "kitchen", "air-pack", "turnout-coat", "gloves", "window", "pump", "classroom", "boots", "meeting-tree",
];

export const BINGO_META = {
  status: "draft" as const,
  note: "DRAFT — staged under the Gate Block G D-4 lean (printable classroom resource, not an in-room game); the ruling itself is Eric's at the sitting.",
  howToPlay:
    "Print the four cards and cut out markers (buttons, beans, or paper squares). The caller reads one item at a time from the caller's list and holds up the matching picture card; players cover the picture when it appears on their card. First full row, column, or diagonal covered calls “Safety!” — there are no prizes and no losers; when a card fills a row, the caller reads the row's items back and the class says what each one is for.",
};

/* ------------------------------------------------------------------ */
/* Firefighter word searches (teacher-library printable; D-5 path)    */
/* ------------------------------------------------------------------ */

export interface WordSearchWord {
  /** Canon display term, exactly as the vocabulary sheet prints it. */
  term: string;
  /** The term's letters in the grid: uppercased, spaces stripped. */
  letters: string;
  /** Placement: 0-based start cell + direction (dr, dc). */
  row: number;
  col: number;
  dr: number;
  dc: number;
}

export interface WordSearchPuzzle {
  id: string;
  title: string;
  ages: string;
  /** Direction promise printed on the sheet, kept by the data. */
  directions: string;
  size: number;
  /** Grid rows — one string of letters per row, top to bottom. */
  grid: string[];
  words: WordSearchWord[];
}

/**
 * Four graded puzzles as LITERAL data — generated once, off-line,
 * deterministically (mulberry32 seeds 1101 / 2212 / 3313 / 4414, one
 * per puzzle, in order), and pasted here as constants exactly like
 * the bingo cards above: reviewable in the open and mechanically
 * checkable — every word's letters must match the grid along its
 * recorded placement, and an independent 8-direction search of
 * the grid must find it. Direction families are quota-enforced at
 * generation (cure of Oct 23, 2026): every direction family a
 * sheet's directions line names is used by at least one recorded
 * placement, so the printed promise and the used set are equal.
 * Every word is a term from the vocabulary
 * canon further down this file; the grid letters drop the term's
 * spaces ("Air pack" hides as AIRPACK). One canon term is in no
 * puzzle: "Turnout coat and turnout pants" — at 26 letters it fits
 * no grid on this shelf, so it is excluded, never forced; its
 * absence is stated here, in the open.
 */
export const WORD_SEARCHES: WordSearchPuzzle[] = [
  {
    id: "first-words",
    title: "Word Search 1 — First Words",
    ages: "Ages 4–6, with a grown-up",
    directions: "Words run across → and down ↓.",
    size: 10,
    grid: [
      "RTHOODNNHE",
      "QLADDERNOO",
      "MRGLOVESSN",
      "IDRSHOEGEB",
      "AYPNEUUEIO",
      "EKJDLZMLTO",
      "JZAUMVACPT",
      "YFVLEKSIUS",
      "RORJTSKSMW",
      "WWKRGDZXPD",
    ],
    words: [
      { term: "Boots", letters: "BOOTS", row: 3, col: 9, dr: 1, dc: 0 },
      { term: "Gloves", letters: "GLOVES", row: 2, col: 2, dr: 0, dc: 1 },
      { term: "Helmet", letters: "HELMET", row: 3, col: 4, dr: 1, dc: 0 },
      { term: "Hood", letters: "HOOD", row: 0, col: 2, dr: 0, dc: 1 },
      { term: "Hose", letters: "HOSE", row: 0, col: 8, dr: 1, dc: 0 },
      { term: "Ladder", letters: "LADDER", row: 1, col: 1, dr: 0, dc: 1 },
      { term: "Mask", letters: "MASK", row: 5, col: 6, dr: 1, dc: 0 },
      { term: "Pump", letters: "PUMP", row: 6, col: 8, dr: 1, dc: 0 },
    ],
  },
  {
    id: "gear-words",
    title: "Word Search 2 — Gear and Engine Words",
    ages: "Ages 5–8",
    directions: "Words run across →, down ↓, and diagonally ↘.",
    size: 10,
    grid: [
      "AGULUPQPYR",
      "TIJAMWSAYP",
      "NDRAXQISBA",
      "LOLPKMUSOR",
      "AMZYAYJDOO",
      "DAFZQCBETS",
      "DSHELEKVSS",
      "EKDOWEIILB",
      "RIDOSWMCGV",
      "PUMPFELEKG",
    ],
    words: [
      { term: "Air pack", letters: "AIRPACK", row: 0, col: 0, dr: 1, dc: 1 },
      { term: "Boots", letters: "BOOTS", row: 2, col: 8, dr: 1, dc: 0 },
      { term: "Hose", letters: "HOSE", row: 6, col: 2, dr: 1, dc: 1 },
      { term: "Ladder", letters: "LADDER", row: 3, col: 0, dr: 1, dc: 0 },
      { term: "Mask", letters: "MASK", row: 4, col: 1, dr: 1, dc: 0 },
      { term: "Nozzle", letters: "NOZZLE", row: 2, col: 0, dr: 1, dc: 1 },
      { term: "PASS device", letters: "PASSDEVICE", row: 0, col: 7, dr: 1, dc: 0 },
      { term: "Pump", letters: "PUMP", row: 9, col: 0, dr: 0, dc: 1 },
    ],
  },
  {
    id: "big-words",
    title: "Word Search 3 — Big Safety Words",
    ages: "Ages 7–11",
    directions: "Words run across, down, and diagonally — and some run backwards ←, up ↑, or up-diagonally ↖.",
    size: 12,
    grid: [
      "YCEALMHWPHTP",
      "UALNNVYIEZGC",
      "MEETINGPLACE",
      "TOCEHGGPJDSS",
      "KEKVVLNLZILT",
      "NAMCNZZEOWOO",
      "OAALAYRXEVJO",
      "ZJGTEPMLCREB",
      "ZPDVBHRGPCIS",
      "LREDDALICKAF",
      "ECIVEDSSAPQD",
      "VPMRALAEKOMS",
    ],
    words: [
      { term: "Air pack", letters: "AIRPACK", row: 10, col: 8, dr: -1, dc: -1 },
      { term: "Boots", letters: "BOOTS", row: 7, col: 11, dr: -1, dc: 0 },
      { term: "Fire engine", letters: "FIREENGINE", row: 9, col: 11, dr: -1, dc: -1 },
      { term: "Gloves", letters: "GLOVES", row: 3, col: 6, dr: 1, dc: 1 },
      { term: "Helmet", letters: "HELMET", row: 8, col: 5, dr: -1, dc: -1 },
      { term: "Ladder", letters: "LADDER", row: 9, col: 6, dr: 0, dc: -1 },
      { term: "Meeting place", letters: "MEETINGPLACE", row: 2, col: 0, dr: 0, dc: 1 },
      { term: "Nozzle", letters: "NOZZLE", row: 5, col: 0, dr: 1, dc: 0 },
      { term: "PASS device", letters: "PASSDEVICE", row: 10, col: 9, dr: 0, dc: -1 },
      { term: "Smoke alarm", letters: "SMOKEALARM", row: 11, col: 11, dr: 0, dc: -1 },
    ],
  },
  {
    id: "whole-shelf",
    title: "Word Search 4 — The Whole Word Shelf",
    ages: "Ages 8–11",
    directions: "Words run in every direction — across, down, and diagonally, forwards and backwards.",
    size: 14,
    grid: [
      "DYLSEVOLGLJSEW",
      "JLJYPMUPUAETCF",
      "DMJAIRPACKCHAI",
      "SXKHELMETDIGLR",
      "SHFLWBTIMWVIPE",
      "IMHAOJACRYELGE",
      "YKOMITGTCCDDNN",
      "ORGKELRYIPSNIG",
      "WYEJEESERNSATI",
      "UFULDANQWUANEN",
      "ZDSDZHLJWQPEEE",
      "FDAROZIAJPYRMF",
      "OLXSBFOHRPEIJF",
      "HPEPHMJNMMVSEL",
    ],
    words: [
      { term: "Air pack", letters: "AIRPACK", row: 2, col: 3, dr: 0, dc: 1 },
      { term: "Fire engine", letters: "FIREENGINE", row: 1, col: 13, dr: 1, dc: 0 },
      { term: "Gloves", letters: "GLOVES", row: 0, col: 8, dr: 0, dc: -1 },
      { term: "Helmet", letters: "HELMET", row: 3, col: 3, dr: 0, dc: 1 },
      { term: "Hose", letters: "HOSE", row: 10, col: 5, dr: 1, dc: -1 },
      { term: "Ladder", letters: "LADDER", row: 12, col: 1, dr: -1, dc: 1 },
      { term: "Meeting place", letters: "MEETINGPLACE", row: 11, col: 12, dr: -1, dc: 0 },
      { term: "Nozzle", letters: "NOZZLE", row: 13, col: 7, dr: -1, dc: -1 },
      { term: "PASS device", letters: "PASSDEVICE", row: 10, col: 10, dr: -1, dc: 0 },
      { term: "Pump", letters: "PUMP", row: 1, col: 7, dr: 0, dc: -1 },
      { term: "Siren and lights", letters: "SIRENANDLIGHTS", row: 13, col: 11, dr: -1, dc: 0 },
      { term: "Smoke alarm", letters: "SMOKEALARM", row: 4, col: 0, dr: 1, dc: 1 },
    ],
  },
];

export const WORD_SEARCH_META = {
  status: "draft" as const,
  note: "DRAFT — built under the Gate Block G D-5 path (a printable classroom resource in this library, never an in-room game; the path opened when the word-games fork was ruled SHIP F-1(b) on Oct 23, 2026) and staged for Eric's accuracy pass with the rest of the library.",
};

/* ------------------------------------------------------------------ */
/* Firefighter vocabulary sheet (teacher printable)                    */
/* ------------------------------------------------------------------ */

export interface VocabItem {
  term: string;
  meaning: string;
}

/**
 * Factual captions only — name + what the thing is for (packet
 * §6 discipline). No safety instructions hide in a vocabulary
 * list; usage teaching lives in the lessons.
 */
export const VOCABULARY: VocabItem[] = [
  { term: "Helmet", meaning: "It protects a firefighter's head." },
  { term: "Hood", meaning: "It covers a firefighter's ears, neck, and face." },
  { term: "Turnout coat and turnout pants", meaning: "Thick, strong clothes that guard against heat." },
  { term: "Gloves", meaning: "They protect a firefighter's hands." },
  { term: "Boots", meaning: "They protect a firefighter's feet." },
  { term: "Air pack", meaning: "It gives a firefighter clean air to breathe in smoke." },
  { term: "Mask", meaning: "It seals tight to the face, so only clean air gets in." },
  { term: "PASS device", meaning: "It beeps loudly if a firefighter stops moving and needs help." },
  { term: "Fire engine", meaning: "It carries water, hose, ladders, and firefighters." },
  { term: "Ladder", meaning: "It helps firefighters reach high places." },
  { term: "Hose", meaning: "Water travels through it to the fire." },
  { term: "Nozzle", meaning: "It aims the water where it needs to go." },
  { term: "Pump", meaning: "It pushes the water through the hose." },
  { term: "Siren and lights", meaning: "They say: “Firefighters are coming! Please move aside.”" },
  { term: "Smoke alarm", meaning: "A guard on the ceiling that warns you early when it smells smoke." },
  { term: "Meeting place", meaning: "The spot outside, in front of your home, where everyone goes after getting out." },
];

/* ------------------------------------------------------------------ */
/* Home fire safety checklist (parent printable)                       */
/* ------------------------------------------------------------------ */

export interface ChecklistItem {
  text: string;
  source: string;
}

/**
 * Adult checklist copy. Items draw on the packet's parent-facing
 * lines (§10) and the adult side of the alarm canon; first aid
 * (P-11) and timing framing (P-02) live here, in adult copy,
 * never in child lines.
 */
export const HOME_CHECKLIST: ChecklistItem[] = [
  { text: "Smoke alarms: one in every bedroom, one outside every sleeping area, and one on every level of the home.", source: "Packet SA-03 / SA-04 — NFPA smoke alarm tips." },
  { text: "Test every alarm once a month. Press the test button and listen; let the kids help and hear the sound when it is not an emergency.", source: "Packet P-08 / SA-05 — NFPA smoke alarm tips; USFA Pictographs." },
  { text: "Replace every smoke alarm when it is 10 years old.", source: "Packet P-08 — NFPA smoke alarm tips." },
  { text: "A closed door may slow the spread of smoke, heat, and fire — one more reason every bedroom needs its own alarm.", source: "Packet P-07 / SA-09 — NFPA smoke alarm tips." },
  { text: "Your escape plan is drawn, posted where the whole family can see it, and practiced at least twice a year.", source: "Packet P-03 / EP-19 / EP-20 — USFA Home Fire Safety brochure; NFPA Home Fire Escape Plan sheet." },
  { text: "Two ways out of every room, and every door and window opens easily.", source: "Packet WS-11 / EP-03 — NFPA escape planning tips." },
  { text: "Assign one adult to help anyone who needs it — babies, older adults, anyone with mobility limitations — and assign a backup in case that person is away.", source: "Packet P-05 — NFPA escape planning tips." },
  { text: "Children don't always wake up when the smoke alarm sounds. Know what your child will do before a fire happens.", source: "Packet P-04 — NFPA Home Fire Escape Plan sheet, Grownups note." },
  { text: "Your house number is clearly visible from the street.", source: "Packet P-09 / WS-10 — NFPA escape planning tips." },
  { text: "Kitchen: keep a kid-free zone of at least 3 feet around the stove, and keep anything that can burn away from the stovetop.", source: "NFPA cooking safety tips (the room's Kitchen canon)." },
  { text: "Candles: keep at least 12 inches from anything that can burn, and blow them out when you leave the room or go to bed.", source: "NFPA candle safety tips." },
  { text: "Heating: keep anything that can burn at least 3 feet away from heaters and fireplaces.", source: "NFPA heating safety tips (the room's 3-foot canon)." },
  { text: "Matches and lighters are stored up high, out of children's reach — and a found lighter is moved by a grown-up, every time.", source: "Packet §7 adult action — USFA / MA OSFM guidance." },
  { text: "Old phones can still call 9-1-1, even with no service plan. Teach your child: if you ever call by accident, stay on the line and explain.", source: "Packet P-10 — Ready PA 911 guidance." },
  { text: "Burns: cool a small burn right away with cool running water for 3–5 minutes. If a burn is larger than your child's palm, call your doctor or 9-1-1.", source: "Packet P-11 — USFA/Sesame Street Fire Safety Educator Guide, family newsletter (adult first aid — kept in adult copy by design)." },
];

/* ------------------------------------------------------------------ */
/* Family meeting-place worksheet (parent printable, packet §2)        */
/* ------------------------------------------------------------------ */

export const MEETING_WORKSHEET = {
  statements: [
    "Our meeting place is a spot outside, in front of our home.",
    "Good meeting places: a big tree, a mailbox, a light pole, or a neighbor's house.",
    "When we get out, everyone goes to the meeting place.",
    "Stay at the meeting place. That is how your grown-ups know you are out and safe.",
  ],
  /** Field labels printed with blank handwriting lines — families
   *  write on the printed sheet. No field is ever typed here. */
  fields: [
    "Our meeting place:",
    "Our home address — say this to 9-1-1:",
    "Our grown-up's phone number:",
    "Who needs help getting out, and who helps them:",
    "Our fire drill days this year: _______ and _______",
  ],
  checks: [
    "Can everyone see our house number from the street?",
    "Do all our doors and windows open easily?",
  ],
  sources:
    "Packet §2 WS-01…WS-11 — NFPA escape planning tips + Home Fire Escape Plan sheet; USFA Home Fire Safety brochure (practice twice a year). A family-completed sheet at every age: ages 5–7 dictate, a grown-up writes; ages 8–11 can fill the fields themselves.",
};

/* ------------------------------------------------------------------ */
/* Teacher lesson-plan time bands (Phase 12)                           */
/* ------------------------------------------------------------------ */

export interface TimeBand {
  band: string;
  shape: string;
  bestFor: string;
}

export const TIME_BANDS: TimeBand[] = [
  {
    band: "15-minute lesson",
    shape: "One Fire Safety Academy lesson, start to finish: the narration script (read aloud or with the Listen button), its two review questions, and the talk-together close.",
    bestFor: "A single safety idea in a short block, morning meeting, or a station-visit segment. Best first picks: Lesson 2 (Smoke Alarms) or Lesson 3 (Escape Plans).",
  },
  {
    band: "30-minute lesson",
    shape: "One Academy lesson + its completion activity, finished with one printable from this library (a coloring sheet, the vocabulary sheet, or a bingo round as the cool-down).",
    bestFor: "A standard class period segment; the activity is the assessment — watch who can show the idea, not just say it.",
  },
  {
    band: "45-minute lesson",
    shape: "Two Academy lessons on one theme (Lessons 2 + 3: alarms and escape · Lessons 6 + 7: kitchen and grown-up tools) + one game round in the room (Spot the Fire Hazard or Gear Match) + the take-home family assignment from the second lesson.",
    bestFor: "Fire Prevention Week visits and prevention-division classroom calls, where the take-home piece carries the lesson to the family.",
  },
];

/* ------------------------------------------------------------------ */
/* Fire Department Educator Toolkit pieces (Phase 13)                  */
/* ------------------------------------------------------------------ */

/** The built station tour's seven areas, in tour order, with a
 *  find-it prompt per area for the printed activity sheet. */
export const TOUR_SHEET_AREAS: { area: string; find: string }[] = [
  { area: "The Apparatus Bay", find: "Find the fire engine. Count its ladders. What does the engine carry?" },
  { area: "The Training Room", find: "Find the practice kit. Firefighters practice here so the real day goes smoothly." },
  { area: "The Gear Room", find: "Find the air pack. It gives a firefighter clean air to breathe in smoke." },
  { area: "The Fire Prevention Office", find: "Find the smoke alarm display. This office's job is stopping fires before they start." },
  { area: "The EMS Room", find: "Find the medical bag — look for the white heartbeat line on its side." },
  { area: "The Station Kitchen", find: "Find the smoke alarm. Even a fire station's kitchen has one watching." },
  { area: "The Dispatch Room", find: "Find the big map. This room answers calls and sends help — it is an exhibit here; the room never connects a child to a live dispatcher." },
];

export const VISIT_OUTLINE: { step: string; detail: string }[] = [
  { step: "Welcome at the door (5 min)", detail: "Introduce the crew by name and job. One line up front, said plainly: firefighters are helpers, and everything about today is practice for staying safe." },
  { step: "The gear parade (10 min)", detail: "One firefighter dresses piece by piece — helmet, hood, coat, gloves, boots, mask, air pack — naming each piece and what it does (the vocabulary sheet is the handout). End fully dressed, kneel to the children's height, and say the line that matters: under all that gear is a helper. (Packet §9 NH-03 / NH-04.)" },
  { step: "One lesson, one idea (15 min)", detail: "Teach ONE Academy lesson live — Lesson 2 (alarms) or Lesson 3 (escape plans) travel best. Keep the canon wording; the lesson scripts in this room are the visit scripts." },
  { step: "One game or the tour (15 min)", detail: "Spot the Fire Hazard on the classroom screen, or walk the station tour. Children spot and tell; the educator confirms. No racing, no scoring a child's safety behavior." },
  { step: "The take-home close (5 min)", detail: "Every child leaves with the family assignment from the lesson and the meeting-place worksheet for the fridge. The family's homework is the visit's real payload." },
];

export const PRESENTATION_OUTLINE: { slide: string; talk: string }[] = [
  { slide: "1 · Title — Fire Safety at Our School", talk: "Your department, your name, one sentence: what this visit teaches." },
  { slide: "2 · Hear the Beep", talk: "What a smoke alarm is, what its sound means: get out and stay out. (Lesson 2 script is the talk track.)" },
  { slide: "3 · Two Ways Out", talk: "Every room, two ways out; draw the classroom's two ways out live. (Lesson 3.)" },
  { slide: "4 · Grown-Up Tools", talk: "Matches and lighters are tools, not toys: never touch, never pick up, tell a grown-up. (Lesson 7.)" },
  { slide: "5 · Calling 9-1-1", talk: "Out first, then call; say your name, your address, what is happening; stay on the line. Practice is on a toy phone, never a live call. (Lesson 5.)" },
  { slide: "6 · Firefighters Are Helpers", talk: "The gear parade in pictures: big and different-looking, a helper underneath. Never hide; go to them. (Lesson 1.)" },
  { slide: "7 · Your Family's Turn", talk: "The take-home: meeting-place worksheet + this week's family assignment. Close with questions." },
];

export const OPEN_HOUSE: { item: string; detail: string }[] = [
  { item: "Escape-plan table", detail: "Blank floor-plan grids, pencils, and a finished sample plan. Staff the table with someone who can draw a plan with a family in five minutes; send the plan home for the fridge." },
  { item: "Alarm test demo", detail: "A mounted alarm and a test button a grown-up presses while kids listen from a few steps back — the monthly test, modeled. Chirp vs. beep, explained once, plainly." },
  { item: "Meet the crew corner", detail: "The gear parade on a loop of short turns, plus coloring sheets and the certificate table for finishers." },
  { item: "The kit check", detail: "A sample family emergency kit, opened. Families check their own against the home checklist handout." },
  { item: "Handout stack", detail: "Meeting-place worksheets, the home fire-safety checklist, and the family preparedness handout — every one printable from the Educator Toolkit and the Parent & Teacher Library, free." },
];

export const REPORT_INACCURACY: { step: string; detail: string }[] = [
  { step: "1 · Note what you found", detail: "The page or item, the words or picture in question, and what you believe is wrong — the more specific, the faster the check." },
  { step: "2 · Send it through a grown-up channel", detail: "Email HereToHelp@thepreventiondesk.com, or reach the Desk through the contact doors on the adult Start Here side of the site. (This room has no forms by design — a child's surface never asks anyone to type into it.)" },
  { step: "3 · It is checked against the sources", detail: "Every safety line here traces to published NFPA or USFA guidance, named on the item itself. A report is checked against those sources by the program's subject-matter reviewer — not by vote, not by vibes." },
  { step: "4 · Corrections ship in the open", detail: "A confirmed error is corrected in the item's next version, and the item's version line changes with it. If the report doesn't hold up, you hear back why, with the source named." },
];
