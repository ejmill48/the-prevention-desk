/**
 * Field Mode — the WASHINGTON overlay (Run #5, Oct 27, 2026).
 *
 * The reference implementation for every Class II overlay that
 * follows: the method, a delta map of field stops, the numbering
 * collisions, and a set of lookup drills — all of it the Desk's OWN
 * original field-reference material, written in the Desk's words.
 *
 * THE HARD BOUNDARY, applied line by line: nothing in this module
 * reproduces ICC, IFC/IBC, WAC, or any other code text. A stop names
 * a section by number and title, says what kind of field question
 * routes there and how Washington's placement changes the lookup,
 * and links OUT — to ICC's own free reader for the base (through
 * the estate's verified resolver, lib/codebook.ts) and to the
 * state's own free WAC chapters for the delta. A drill grades BOOK
 * BEHAVIOUR: which book, which layer, which number, in what order.
 * It never asks what a section requires, and its explanations never
 * state a requirement — the answer to that question lives in the
 * book the drill sends you to.
 *
 * VERIFICATION OF RECORD: every WAC cite and title below was read
 * first-hand from the tables of contents of WAC 51-54A and WAC
 * 51-50 at app.leg.wa.gov on Oct 27, 2026. Base titles are the
 * estate's verified citation titles (the bank corpus and
 * lib/codebook-registry.ts subject pins). Placement facts (mirror
 * numbering, reserved slots, the IEBC series inside WAC 51-50) are
 * organizational facts visible on those tables of contents.
 *
 * DRILL KEYING (the research pass's rule): every drill is keyed to
 * (state, edition, section). Its correct book behaviour was checked
 * against the wells named above — never against a scraped or
 * third-party copy, and never against UpCodes.
 */

export interface FieldStopBase {
  doc: "IFC" | "IBC";
  edition: 2021;
  section: string;
  /** Section title as the estate's verified citations print it. */
  title: string;
}

export interface FieldStop {
  id: string;
  /** The field topic, in the Desk's words. */
  topic: string;
  base: FieldStopBase;
  /** Washington's amendment home for this stop: cite + the title
   *  the WAC table of contents prints for it. */
  wa: { cite: string; title: string; chapterUrl: string };
  /** Desk words: what to look at, and how Washington's placement
   *  changes the picture. Organization and routing only — never
   *  what the section requires. */
  fieldNote: string;
}

export interface FieldCollision {
  id: string;
  /** The trap, named in the Desk's words. */
  title: string;
  /** Desk words: why the trap catches people, and the habit that
   *  avoids it. Placement facts only. */
  note: string;
}

export interface FieldDrill {
  id: string;
  /** The drill key: (state, edition, section). */
  key: { state: "WA"; edition: 2021; section: string };
  /** An original field situation, in the Desk's words. */
  scenario: string;
  prompt: string;
  /** Four book behaviours. Exactly one is the right first move. */
  options: string[];
  answerIndex: number;
  /** Desk words: why the right move is right — routing and
   *  placement only, never a statement of what the code requires. */
  why: string;
  /** The on-the-job pace this lookup deserves, in seconds. */
  targetSeconds: number;
  /** The delta-map stop this drill trains. */
  stopId: string;
}

const WAC_FIRE = "https://app.leg.wa.gov/wac/default.aspx?cite=51-54A";
const WAC_BUILDING = "https://app.leg.wa.gov/wac/default.aspx?cite=51-50";

/** The lookup method, in the Desk's words. Rendered as the overlay's
 *  opening — the order of operations a Washington inspector runs
 *  before any section is opened. */
export const WA_METHOD: readonly string[] = [
  "Name the book before the number. Operational and existing-occupancy questions open the fire code; construction questions open the building code. Washington amends both, in two different WAC chapters, and the same section number can sit in each — so the book comes first, every time.",
  "Then run the mirror. Washington's amendment chapters number their sections to match the model section they amend: the state delta for a fire-code section, when one exists, sits at the same number in WAC 51-54A, and the building-code delta at the same number in WAC 51-50. Open the state section at your number first — it tells you whether Washington changed the picture before you read a word of the model text.",
  "Read in order: the state section, then the model section it amends, then wherever the section sends you next. Field Mode links out for all three — to the state's own WAC chapters and to ICC's own free reader — because the Desk trains the lookup, it does not carry the text.",
  "Mind the edition. Washington's current pair is the 2021 IFC and IBC as amended, effective March 15, 2024. That is the book set this overlay keys to — not the edition a neighbouring state runs, and not the next cycle's books.",
];

export const WA_STOPS: readonly FieldStop[] = [
  {
    id: "sprinklers",
    topic: "Sprinkler questions in an existing occupancy",
    base: { doc: "IFC", edition: 2021, section: "903", title: "Automatic Sprinkler Systems" },
    wa: { cite: "WAC 51-54A-0903", title: "Automatic sprinkler systems", chapterUrl: WAC_FIRE },
    fieldNote:
      "Washington amends this section, at this number, in the fire chapter. On an inspection the state section opens first: it is where Washington's changes to the sprinkler picture live, and the model section is read as amended from there. For a building still in construction the same topic sits on the building side — see the construction twin below.",
  },
  {
    id: "alarm",
    topic: "Fire alarm and detection questions",
    base: { doc: "IFC", edition: 2021, section: "907", title: "Fire Alarm and Detection Systems" },
    wa: { cite: "WAC 51-54A-0907", title: "Fire alarm and detection systems", chapterUrl: WAC_FIRE },
    fieldNote:
      "Amended at the mirror number in the fire chapter. Alarm questions split by phase: an operating building's system runs through this fire-chapter stop, while a system being installed under permit runs through the building chapter's twin at the same number — name the phase before you pick the chapter.",
  },
  {
    id: "access-roads",
    topic: "Fire apparatus access roads",
    base: { doc: "IFC", edition: 2021, section: "503", title: "Fire Apparatus Access Roads" },
    wa: { cite: "WAC 51-54A-0503", title: "Fire apparatus access roads", chapterUrl: WAC_FIRE },
    fieldNote:
      "Chapter 5 of the fire code is the site chapter — access, water supply, command, responder radio — and Washington amends its stops at the mirror numbers. This is also the estate's favourite trap: section 503 in the building code is a different subject entirely (see the collisions). The number means nothing until the book is named.",
  },
  {
    id: "water-supply",
    topic: "Fire protection water supplies",
    base: { doc: "IFC", edition: 2021, section: "507", title: "Fire Protection Water Supplies" },
    wa: { cite: "WAC 51-54A-0507", title: "Fire protection water supplies", chapterUrl: WAC_FIRE },
    fieldNote:
      "The site chapter again, amended at the mirror number. Water-supply questions arrive wearing other costumes — a hydrant complaint, a sprinkler demand question, a new-development review — and they route here: the fire chapter's water stop, with the state section opened first.",
  },
  {
    id: "responder-radio",
    topic: "Emergency responder communication coverage",
    base: { doc: "IFC", edition: 2021, section: "510", title: "Emergency Responder Communication Coverage" },
    wa: { cite: "WAC 51-54A-0510", title: "Emergency responder communication coverage", chapterUrl: WAC_FIRE },
    fieldNote:
      "Washington amends this stop on BOTH sides of the house — the fire chapter here, and the building chapter carries its own entry for the same topic. Which chapter governs depends on the building's phase, so the lookup starts by naming the phase, then opens the matching state section at 510.",
  },
  {
    id: "occupant-load",
    topic: "Occupant load and egress sizing questions",
    base: { doc: "IFC", edition: 2021, section: "1004", title: "Occupant Load" },
    wa: { cite: "WAC 51-54A-1004", title: "Occupant load", chapterUrl: WAC_FIRE },
    fieldNote:
      "Chapter 10 is the egress chapter in both books, and Washington's fire chapter carries an amendment entry for nearly every stop in its front half — occupant load, sizing, exits, illumination, doors, stairs, travel distance. An egress question in Washington is never answered from the model chapter alone: run the mirror number in WAC 51-54A as a matter of habit.",
  },
  {
    id: "existing-buildings",
    topic: "Fire safety in buildings that predate the current code",
    base: { doc: "IFC", edition: 2021, section: "1103", title: "Fire Safety Requirements for Existing Buildings" },
    wa: { cite: "WAC 51-54A-1103", title: "Fire safety requirements for existing buildings", chapterUrl: WAC_FIRE },
    fieldNote:
      "The fire code carries its own existing-buildings chapter, and Washington amends its opening stops. This is the fire-side door for old-building questions. The building side keeps a different existing-buildings book — the IEBC series inside WAC 51-50 — and the two answer different questions; the collisions below draw that line.",
  },
  {
    id: "energy-storage",
    topic: "Stationary energy storage systems",
    base: { doc: "IFC", edition: 2021, section: "1207", title: "Electrical Energy Storage Systems" },
    wa: { cite: "WAC 51-54A-1207", title: "Electrical energy storage systems", chapterUrl: WAC_FIRE },
    fieldNote:
      "Chapter 12 is where the newer energy topics live in the fire code, and Washington amends this stop. Note the asymmetry before you trust the mirror blindly: the building chapter's slot at this same number is marked Reserved — a placement fact with a rule of its own, in the collisions.",
  },
  {
    id: "food-trucks",
    topic: "Mobile food preparation vehicles",
    base: { doc: "IFC", edition: 2021, section: "319", title: "Mobile Food Preparation Vehicles" },
    wa: { cite: "WAC 51-54A-0319", title: "Mobile food preparation vehicles", chapterUrl: WAC_FIRE },
    fieldNote:
      "Food trucks live in Chapter 3 of the fire code, and Washington carries the topic at the mirror number. Chapter 3 is also where Washington writes state sections of its own — the lithium and micromobility stops just below this one — so a Chapter 3 lookup in Washington always checks the state chapter's own table of contents, not just the model's.",
  },
  {
    id: "lithium",
    topic: "Lithium batteries and powered micromobility devices",
    base: { doc: "IFC", edition: 2021, section: "322", title: "Storage of Lithium Batteries" },
    wa: { cite: "WAC 51-54A-0322", title: "Lithium batteries", chapterUrl: WAC_FIRE },
    fieldNote:
      "Washington writes its own lithium-battery section at 51-54A-0322 and a powered-micromobility section right behind it at 0323 — state-authored stops sitting in the model chapter's numbering. The field habit: at any Chapter 3 number in Washington, the state section is the first read, because the state chapter is where this topic's Washington picture is drawn.",
  },
  {
    id: "co-detection",
    topic: "Carbon monoxide detection",
    base: { doc: "IFC", edition: 2021, section: "915", title: "Carbon Monoxide Detection" },
    wa: { cite: "WAC 51-54A-0915", title: "Carbon monoxide detection", chapterUrl: WAC_FIRE },
    fieldNote:
      "A Chapter 9 stop amended at the mirror number in the fire chapter — and, like sprinklers and alarms, it has a building-chapter twin at the same number for construction-phase work. CO questions also arrive from outside the code pair entirely (a manufacturer's instructions, a local ordinance); the state-code answer starts here.",
  },
  {
    id: "construction-safeguards",
    topic: "Fire safety safeguards while construction runs in an occupied building",
    base: { doc: "IFC", edition: 2021, section: "Chapter 33", title: "Fire Safety During Construction and Demolition" },
    wa: { cite: "WAC 51-54A-3303", title: "Administrative safety controls", chapterUrl: WAC_FIRE },
    fieldNote:
      "Washington's fire chapter carries this topic in a state-written run that starts at 3303 and works section by section down the chapter — administrative controls, ignition sources, site access, impaired systems, safeguards for occupied buildings. When a state's chapter runs this deep on a topic, the state run is the map: open it at the top and walk it, rather than sampling the model chapter.",
  },
  {
    id: "construction-sprinklers",
    topic: "Sprinklers on the construction side of the house",
    base: { doc: "IBC", edition: 2021, section: "903", title: "Automatic Sprinkler Systems" },
    wa: { cite: "WAC 51-50-0903", title: "Section 903—Automatic sprinkler systems", chapterUrl: WAC_BUILDING },
    fieldNote:
      "The building chapter's sprinkler stop, kept beside its fire-chapter twin on purpose. Same topic, same number, different book, different chapter of the WAC — the pair is the mirror rule in miniature, and the phase of the building decides which one opens.",
  },
];

export const WA_COLLISIONS: readonly FieldCollision[] = [
  {
    id: "same-number-two-books",
    title: "Same number, two books: 503",
    note: "Section 503 in the fire code is fire apparatus access roads. Section 503 in the building code is general building height and area limitations — a different subject in a different book that happens to wear the same number. Every Field Mode citation names its book first for exactly this reason, and every lookup on site should too.",
  },
  {
    id: "state-written-sections",
    title: "State-written sections wear model numbers",
    note: "Washington writes its own sections into the fire chapter — lithium batteries at 51-54A-0322, powered micromobility devices at 0323, a full state-carried run of construction safeguards down Chapter 33. A number existing in the state chapter does not mean the model chapter carries the same stop. When the topic is new or local, the state chapter's table of contents is the map to trust.",
  },
  {
    id: "reserved-is-an-answer",
    title: "A Reserved slot is an answer, not a gap",
    note: "Washington's amendment chapters mark some numbers Reserved — the building chapter's slot at 1207 is one. Reserved means the state carries no delta at that number: the model section, as adopted, is the whole picture there. Chasing a state amendment that the chapter itself marks Reserved burns the one resource a field lookup cannot spare — the minutes while someone waits.",
  },
  {
    id: "existing-building-fork",
    title: "Two existing-building books, two different questions",
    note: "The fire code's Chapter 11 answers how an existing building is kept fire-safe in operation. The building side carries the International Existing Building Code inside WAC 51-50, in a 480000-series run of its own, answering how work on an existing building is done. Old-building questions fork at the door: operations to the fire chapter, construction to the IEBC series — and citing one book for the other's question is the classic wrong answer.",
  },
  {
    id: "chapters-beyond-the-model-map",
    title: "The state chapter runs past the everyday map",
    note: "Washington's fire chapter carries chapters a model-code habit might skip — marinas in Chapter 36, fixed guideway transit and passenger rail in Chapter 49, medical gas in Chapter 53. Before concluding a topic has no state home, read the state chapter's own table of contents end to end. It is one page, and it is free.",
  },
];

export const WA_DRILLS: readonly FieldDrill[] = [
  {
    id: "wa-d1",
    key: { state: "WA", edition: 2021, section: "903" },
    scenario:
      "Annual inspection, existing warehouse. The owner's sprinkler contractor is on speakerphone asking which sprinkler section governs this building in Washington, and he wants the section, not a summary.",
    prompt: "Where do you open first?",
    options: [
      "The IFC 2021's Section 903 on ICC's free reader, read as printed",
      "Washington's amendment at WAC 51-54A-0903, then the model section it amends",
      "The building code's Section 903, since sprinklers are a construction system",
      "The sprinkler standard itself — the requirement question lives there",
    ],
    answerIndex: 1,
    why: "The mirror rule. Washington amends Section 903 at the same number in the fire chapter, so the state section opens first and the model section is read as amended. The building code's twin governs the construction phase, not an operating warehouse — and a referenced standard answers how a system is built, not which code section governs the building.",
    targetSeconds: 60,
    stopId: "sprinklers",
  },
  {
    id: "wa-d2",
    key: { state: "WA", edition: 2021, section: "322" },
    scenario:
      "A retailer has started stocking lithium batteries and e-bikes in a back room, and the store manager asks whether Washington's fire code speaks to it at all. You have never looked this topic up in the state book.",
    prompt: "What is the first move?",
    options: [
      "Open the fire code's Chapter 32 — the number 32 is in play, so the chapter is too",
      "Check the health and food codes first; battery retail is a merchandising question",
      "Read Washington's own Chapter 3 sections in WAC 51-54A — the state chapter carries its own lithium stop at 0322",
      "Conclude the model code is silent and treat it as a housekeeping conversation",
    ],
    answerIndex: 2,
    why: "Washington writes state sections into Chapter 3 of its fire chapter — lithium batteries at 51-54A-0322, powered micromobility right behind it. A section number is not a chapter number, and the state chapter's table of contents is the first read whenever a topic might be state-carried. Silence is a conclusion you reach after that read, never before it.",
    targetSeconds: 75,
    stopId: "lithium",
  },
  {
    id: "wa-d3",
    key: { state: "WA", edition: 2021, section: "1103" },
    scenario:
      "A 1970s mercantile building, no renovation planned — the owner asks what fire safety requirements apply to a building that predates the current code, and pushes back: 'That book is for new buildings.'",
    prompt: "Which door do you open?",
    options: [
      "The fire code's existing-buildings chapter — Chapter 11, checking Washington's amendments at 51-54A-1103",
      "The IEBC series inside WAC 51-50 — existing buildings live there",
      "The egress chapter alone; old buildings are an egress conversation",
      "The edition in force when the building was built, from the office archive",
    ],
    answerIndex: 0,
    why: "The existing-building fork. Operations questions about an existing building open the fire code's own existing-buildings chapter, and Washington amends its opening stops at the mirror numbers. The IEBC series answers how construction work on an old building is done — a different question, in the other book, and no renovation is planned here.",
    targetSeconds: 75,
    stopId: "existing-buildings",
  },
  {
    id: "wa-d4",
    key: { state: "WA", edition: 2021, section: "503" },
    scenario:
      "A site-plan reviewer and a developer are arguing about fire apparatus access roads for a new subdivision, and the developer's engineer keeps citing 'Section 503' — from a printout about building height and area limits.",
    prompt: "What settles the citation fight?",
    options: [
      "The engineer's citation — 503 is 503, and height limits shape access anyway",
      "The local zoning code; access roads are a land-use question first",
      "Naming the book: access roads are the fire code's Section 503, amended at WAC 51-54A-0503 — the printout is the building code's 503, a different subject",
      "The fire code's appendix on access; appendices carry the detail sections omit",
    ],
    answerIndex: 2,
    why: "Same number, two books — the estate's favourite trap, live in the wild. Building height and area is the building code's Section 503; apparatus access is the fire code's, and Washington amends it at 51-54A-0503. And an appendix only speaks where it has been adopted — it is never the first door for a section question.",
    targetSeconds: 60,
    stopId: "access-roads",
  },
  {
    id: "wa-d5",
    key: { state: "WA", edition: 2021, section: "1207" },
    scenario:
      "A property manager is installing a stationary battery energy storage system in a parking garage and asks where Washington's requirements sit. A colleague shrugs: 'Just read the model section, the state doesn't touch that one.'",
    prompt: "Do you take the shrug?",
    options: [
      "Yes — newer topics are usually carried unamended",
      "No — check the fire chapter's amendment at 51-54A-1207 first; Washington does amend this stop",
      "Skip both and open the energy storage standard; it is the newest document in the room",
      "Check the building chapter's slot at 1207 first, since the garage is a structure",
    ],
    answerIndex: 1,
    why: "Never take the shrug — run the mirror. Washington's fire chapter carries an amendment entry at 1207, so the state section is the first read and the model section follows as amended. The building chapter's slot at this number is marked Reserved, which is its own answer. And the standard a section points to is read third, in the order the method sets: state, model, then the referral.",
    targetSeconds: 75,
    stopId: "energy-storage",
  },
  {
    id: "wa-d6",
    key: { state: "WA", edition: 2021, section: "319" },
    scenario:
      "A fair organiser asks what Washington's fire code has to say about the row of food trucks booked for the weekend — permits, placement, the lot. The trucks arrive Friday.",
    prompt: "Where does the lookup start?",
    options: [
      "The fire code's tent and membrane-structure sections — temporary event structures set the frame",
      "The county health code; food service is a health permit with a truck attached",
      "The fire code's Chapter 3 stop for mobile food preparation vehicles, at Washington's mirror entry, 51-54A-0319",
      "The special-events chapter of the building code",
    ],
    answerIndex: 2,
    why: "Mobile food preparation vehicles carry their own stop in the fire code's Chapter 3, and Washington holds the topic at the mirror number in WAC 51-54A. Tents are the neighbouring topic, not this one — adjacent numbers are a trap of their own — and a health permit answers food questions, not fire-code ones.",
    targetSeconds: 60,
    stopId: "food-trucks",
  },
  {
    id: "wa-d7",
    key: { state: "WA", edition: 2021, section: "907" },
    scenario:
      "Acceptance walk for a fire alarm upgrade in an occupied elementary school — the work was permitted, the building never closed. The installer asks which alarm section the acceptance is judged under in Washington.",
    prompt: "Which chapter of the WAC do you open, and why that one first?",
    options: [
      "WAC 51-54A at 0907 — the fire chapter's alarm stop, because the building is occupied and operating",
      "WAC 51-50 at 0907 — the building chapter's alarm stop, because the work was permitted construction",
      "Whichever the installer brought; acceptance follows the installer's paperwork",
      "Neither — alarm acceptance is judged purely against the alarm standard",
    ],
    answerIndex: 0,
    why: "Phase names the chapter. Both WAC chapters carry an alarm stop at 907, and the honest answer respects the fork: an occupied, operating school is judged as an operating building, so the fire chapter's stop leads — with the permitted work's construction record read beside it, not instead of it. The standard governs how the system performs; the code section is what acceptance is judged under.",
    targetSeconds: 75,
    stopId: "alarm",
  },
  {
    id: "wa-d8",
    key: { state: "WA", edition: 2021, section: "3303" },
    scenario:
      "Mid-renovation of an occupied office building, you are called about fire safety safeguards during the work — blocked exits near the job site, protection systems impaired by the contractor's schedule.",
    prompt: "Where does Washington keep this topic?",
    options: [
      "In the model fire code's construction chapter alone — a standard topic, lightly amended everywhere",
      "In the building code's safeguards chapter; construction safety is a building topic",
      "Down Washington's own Chapter 33 run in WAC 51-54A — the state chapter carries the topic section by section, starting at 3303",
      "In the contractor's site safety plan, which supersedes the code pair on an active site",
    ],
    answerIndex: 2,
    why: "Chapter 33 is where Washington's fire chapter runs deep: the state carries the construction-safeguards topic in its own section-by-section run from 3303 onward, covering exactly this ground — safeguards in occupied buildings among them. A state-carried run like this is why the method reads the state chapter's table of contents before assuming the model chapter is the whole map. A contractor's plan implements the code; it never supersedes it.",
    targetSeconds: 75,
    stopId: "construction-safeguards",
  },
];

export const WA_OVERLAY = {
  jurisdictionId: "wa",
  method: WA_METHOD,
  stops: WA_STOPS,
  collisions: WA_COLLISIONS,
  drills: WA_DRILLS,
} as const;
