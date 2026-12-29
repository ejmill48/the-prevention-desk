/**
 * Kids Corner — Junior Fire Academy — THE AGE FRAMEWORK as data
 * (Junior Fire Academy Design, Oct 26, 2026, §2 + §5.2 + §7 Stage 1;
 * built Oct 26, 2026 under Eric's Stage 1 charge).
 *
 * WHAT THIS FILE IS: the band model made mechanical. Four bands —
 * A · Little Explorers (3–5) · B · Junior Firefighters (6–8) ·
 * C · Safety Cadets (9–12) inside the room, and D · Fire
 * Cadets (13–15), which is NOT in the room at all: Ruling B-1
 * (Eric, Oct 23, 2026) placed 13–15 on the adult-side bridge,
 * permanently. Every Academy content item carries its band set
 * here (CONTENT_BANDS), transcribed from the design's §2.2
 * capability table and §5.2 content map — the census harness
 * (scripts/kids-band-census.mjs) machine-checks this file against
 * an independent encoding of those same two tables.
 *
 * THE DOCTRINE THIS FILE SERVES (Eric, Oct 26, 2026): learning is
 * never gated at any age. A band is something a GROWN-UP selects,
 * on this device only. It shapes which doors the room presents
 * first (the band shelf) and applies the design's two hard rules
 * (the Lesson 5 speaking script and Junior Fire Inspector are
 * ages 6+). It never locks the guest room: with no band selected,
 * every surface behaves exactly as the room has always behaved,
 * and selecting a band collects nothing — no name, no age, and
 * NEVER a birth date. A birth date is not asked, stored, or
 * derivable anywhere in this stage (design §2.1); the honest
 * consequence stands: the Academy cannot know when a child ages
 * out of a band, and band changes are a grown-up's act.
 *
 * STAGE DISCIPLINE: this is Stage 1 (age framework) only. There is
 * no consent mechanism here (Stage 2) and no profile here
 * (Stage 3): the selection below is a device-local presentation
 * preference a grown-up sets, and the affordance Stage 2's consent
 * flow will hang from. The selection is stored under ONE key
 * (KIDS_BAND_KEY) holding only the band letter — nothing about any
 * child — and it is never transmitted anywhere: no code in this
 * file makes a network call (fence-asserted).
 */

export type KidsBandId = "A" | "B" | "C" | "D";

/** The bands that live inside the room (all under 13). */
export type KidsRoomBandId = Exclude<KidsBandId, "D">;

export interface KidsBandDef {
  id: KidsBandId;
  /** Band name of record (master prompt Phase 11, via design §2.1). */
  name: string;
  ages: string;
  /** True for A/B/C; Band D lives on the adult-side bridge. */
  inRoom: boolean;
  /** Grown-up-facing one-liner, shown in the band selector. */
  blurb: string;
}

export const KIDS_BANDS: KidsBandDef[] = [
  {
    id: "A",
    name: "Little Explorers",
    ages: "Ages 3–5",
    inRoom: true,
    blurb:
      "Stories and activities led by a grown-up. Lessons are listen-along — no review questions, and the Call 911 practice script waits for older kids.",
  },
  {
    id: "B",
    name: "Junior Firefighters",
    ages: "Ages 6–8",
    inRoom: true,
    blurb:
      "The full built room: every lesson with its questions, every game, including Junior Fire Inspector and the Call 911 practice script.",
  },
  {
    id: "C",
    name: "Safety Cadets",
    ages: "Ages 9–12",
    inRoom: true,
    blurb:
      "The full room — Junior Fire Inspector fits Cadets best today. The honest note below travels with this band.",
  },
  {
    id: "D",
    name: "Fire/EMS Cadets",
    ages: "Ages 13–15",
    inRoom: false,
    blurb:
      "Not a Kids Corner band. Teenagers hold their own teen account on the adult side — it opens at signup, and a parent is told it is open. No junior profile, nothing carried over.",
  },
];

/**
 * The Band C honesty label (design §2.3 owed item 2 + DP-6, RULED
 * Oct 26, 2026: profiles launch on the built base with Band C
 * honestly labeled as tuned younger). Printed wherever a grown-up
 * chooses or views the Cadet band. It claims nothing the built
 * base cannot cash.
 */
export const BAND_C_HONEST_LABEL =
  "An honest note for Cadets: the Academy's lessons and games were built first for younger kids (about ages 4–8), so a Cadet's shelf is the full room as it stands today — Junior Fire Inspector and the preparedness lessons fit Cadets best. Lessons written for Cadets' own depth are a separate build on the Academy's list; nothing here pretends they already exist.";

/**
 * The precursor a Band A device serves in place of Lesson 5's
 * speaking script (design §2.2: "Band A learns the precursor only:
 * get out first, tell a grown-up" — the lesson's own built age
 * note, lib/kids-lessons.ts lesson-5 ageGroup, says the same).
 */
export const LESSON5_BAND_A_PRECURSOR =
  "For Little Explorers, this lesson is one big idea: get out first, and tell a grown-up. The practice-the-words script is for ages 6 and up — a grown-up can open it any time by choosing an older band.";

/**
 * The Band A completion-activity variant (Stage 1 Audit §1.1,
 * Element 1 — the SF-1 cure, executed as Secretary work-through
 * G-6, Oct 27, 2026). Lesson 5's passed completion activity
 * directs the family to say the withheld rehearsal script out
 * loud and to learn the whole home address by heart — the
 * withheld dialogue's core exchange — so under Band A the reader
 * serves this variant in its place. The audit's three invariants:
 * (a) no reference to the rehearsal script, to practicing its
 * words, or to any part of the withheld dialogue; (b) it replaces
 * BOTH sentences of the passed activity, not only the first;
 * (c) it practices the precursor itself — get out first, tell a
 * grown-up — as a do-together act, in the precursor's own
 * register. The passed data file is not edited (the stage's
 * presentation-layer precedent). WORDING: composed in-lane (G-6)
 * to the audit's specification; it rides Eric's accuracy-pass
 * queue, and Lesson 5's Band A face remains publication-barred
 * until his pass — the bar stands exactly as audit §1.2 fixed it.
 */
export const LESSON5_BAND_A_ACTIVITY =
  "Walk out with a grown-up to your meeting place and tell them you got out together.";

/**
 * The Band A narration-pointer variant (Stage 1 Audit §1.1,
 * Element 2 — verify N-1, riding the same cure). Lesson 5's
 * narration ¶4 ("Below is the script to practice — read it out
 * loud with a grown-up") points, under Band A, at a rehearsal
 * block that is not below; what stands below instead is the
 * Little Explorers precursor box. This variant keeps the
 * paragraph's question, answers it with the precursor, and points
 * at what actually follows. Narration is the single source for
 * both the printed script and the Listen transcript (the reader's
 * spoken text is title + narration), so this one variant cures
 * both carriers. WORDING: composed in-lane (G-6) to the audit's
 * specification; Eric's accuracy pass governs it before any
 * publication, as above.
 */
export const LESSON5_BAND_A_POINTER =
  "How do you practice, then? Practice the big idea: get out first, and tell a grown-up. The practice-the-words script is for ages 6 and up. Below is the Little Explorers version — read it together with a grown-up.";

/* ------------------------------------------------------------------ */
/* The per-content band map — design §2.2 + §5.2 made mechanical       */
/* ------------------------------------------------------------------ */

export type KidsContentKind =
  | "room"
  | "hub"
  | "lesson"
  | "story"
  | "game"
  | "coloring"
  | "sheet"
  | "tour"
  | "escape-plan"
  | "passport"
  | "certificate"
  | "crew"
  | "grown-up"
  | "bridge";

export interface KidsContentBand {
  id: string;
  kind: KidsContentKind;
  title: string;
  href: string;
  /**
   * Room bands this item is presented in. Empty for grown-up
   * surfaces (they belong to grown-ups, not to a child's band) and
   * for the Band D bridge entry (Band D is never a room band).
   */
  bands: KidsRoomBandId[];
  /** Per-band presentation mode, where design §2.2 differentiates. */
  modes?: Partial<Record<KidsRoomBandId, string>>;
  /** The design's two hard rules, named where they bite. */
  hardRule?: "lesson5-speaking-script" | "junior-inspector-ages-6-plus";
  emoji?: string;
}

const ALL: KidsRoomBandId[] = ["A", "B", "C"];
const R = "/kids-corner";

export const CONTENT_BANDS: KidsContentBand[] = [
  /* The room itself and its hubs */
  { id: "room-home", kind: "room", title: "Kids Corner — the room", href: R, bands: ALL },
  { id: "lessons-hub", kind: "hub", title: "Fire Safety Academy — lessons hub", href: `${R}/lessons`, bands: ALL, emoji: "🎓" },
  { id: "stories-hub", kind: "hub", title: "Safety Stories — stories hub", href: `${R}/stories`, bands: ALL, emoji: "📖" },

  /* Lessons 1–10 — §2.2: A listen/read-along, no review questions ·
     B full incl. review questions · C full. Hosts per §5.1/§5.2. */
  { id: "lesson-1", kind: "lesson", title: "Lesson 1: Meet Your Firefighters", href: `${R}/lessons/lesson-1`, bands: ALL, modes: { A: "Listen/read-along with a grown-up; no review questions served" } },
  { id: "lesson-2", kind: "lesson", title: "Lesson 2: Smoke Alarms Save Lives", href: `${R}/lessons/lesson-2`, bands: ALL, modes: { A: "Listen/read-along with a grown-up; no review questions served" } },
  { id: "lesson-3", kind: "lesson", title: "Lesson 3: Get Outside, Stay Outside", href: `${R}/lessons/lesson-3`, bands: ALL, modes: { A: "Listen/read-along with a grown-up; no review questions served" } },
  { id: "lesson-4", kind: "lesson", title: "Lesson 4: Two Ways Out", href: `${R}/lessons/lesson-4`, bands: ALL, modes: { A: "Listen/read-along with a grown-up; no review questions served" } },
  {
    id: "lesson-5", kind: "lesson", title: "Lesson 5: Call 911", href: `${R}/lessons/lesson-5`, bands: ALL,
    hardRule: "lesson5-speaking-script",
    modes: {
      A: "Precursor only — get out first, tell a grown-up; the speaking script is NOT served; no review questions served",
      B: "Full, incl. the speaking script (built for ages 6+)",
      C: "Full, incl. the speaking script",
    },
  },
  { id: "lesson-6", kind: "lesson", title: "Lesson 6: Kitchen Fire Safety", href: `${R}/lessons/lesson-6`, bands: ALL, modes: { A: "Listen/read-along with a grown-up; no review questions served" } },
  { id: "lesson-7", kind: "lesson", title: "Lesson 7: Matches, Lighters & Candles", href: `${R}/lessons/lesson-7`, bands: ALL, modes: { A: "Listen/read-along with a grown-up; no review questions served" } },
  { id: "lesson-8", kind: "lesson", title: "Lesson 8: Meet the EMTs", href: `${R}/lessons/lesson-8`, bands: ALL, modes: { A: "Listen/read-along with a grown-up; no review questions served" } },
  { id: "lesson-9", kind: "lesson", title: "Lesson 9: Weather & Emergency Preparedness", href: `${R}/lessons/lesson-9`, bands: ALL, modes: { A: "Listen/read-along with a grown-up; no review questions served", C: "C-leaning (design §5.2)" } },
  { id: "lesson-10", kind: "lesson", title: "Lesson 10: Become a Fire Safety Hero", href: `${R}/lessons/lesson-10`, bands: ALL, modes: { A: "Listen/read-along with a grown-up; no review questions served", B: "B capstone", C: "C review" } },

  /* Stories 1–9 — §2.2: all nine in every band, host-led.
     Stories 6–9 joined Oct 31, 2026 (CD drafts of record;
     Eric's SME pass) in the same rail form. */
  { id: "story-1", kind: "story", title: "Story 1: The Night the Alarm Chirped", href: `${R}/stories/story-1`, bands: ALL, modes: { A: "Host-led, grown-up reads" } },
  { id: "story-2", kind: "story", title: "Story 2: Rescue Finds a Lighter", href: `${R}/stories/story-2`, bands: ALL, modes: { A: "A core (built ages 3–7); host-led, grown-up reads" } },
  { id: "story-3", kind: "story", title: "Story 3: The Rookie's Two Ways Out", href: `${R}/stories/story-3`, bands: ALL, modes: { A: "A (upper), host-led, grown-up reads" } },
  { id: "story-4", kind: "story", title: "Story 4: Breakfast at the Station", href: `${R}/stories/story-4`, bands: ALL, modes: { A: "Host-led, grown-up reads" } },
  { id: "story-5", kind: "story", title: "Story 5: Medic Max and the Rainy-Day Kit", href: `${R}/stories/story-5`, bands: ALL, modes: { A: "Host-led, grown-up reads" } },
  { id: "story-6", kind: "story", title: "Story 6: The Helper on the Phone", href: `${R}/stories/story-6`, bands: ALL, modes: { A: "A (upper), host-led, grown-up reads" } },
  { id: "story-7", kind: "story", title: "Story 7: The Storm Night", href: `${R}/stories/story-7`, bands: ALL, modes: { A: "Host-led, grown-up reads" } },
  { id: "story-8", kind: "story", title: "Story 8: The Big Friendly Giant", href: `${R}/stories/story-8`, bands: ALL, modes: { A: "A core (built ages 3–7); host-led, grown-up reads" } },
  { id: "story-9", kind: "story", title: "Story 9: Medic Max Comes to Help", href: `${R}/stories/story-9`, bands: ALL, modes: { A: "Host-led, grown-up reads" } },

  /* Games ×5 — §2.2. Junior Fire Inspector carries hard rule 2. */
  { id: "game-spot-hazard", kind: "game", title: "Spot the Fire Hazard", href: `${R}/games/spot-the-fire-hazard`, bands: ALL, emoji: "🔎", modes: { A: "With a grown-up (tap-only)" } },
  { id: "game-gear-match", kind: "game", title: "Firefighter Gear Match", href: `${R}/games/firefighter-gear-match`, bands: ALL, emoji: "🧤", modes: { A: "Grown-up-led" } },
  { id: "game-escape-challenge", kind: "game", title: "Escape Plan Challenge", href: `${R}/games/escape-plan-challenge`, bands: ALL, emoji: "🗺️", modes: { A: "Grown-up-led" } },
  { id: "game-drive-truck", kind: "game", title: "Drive the Fire Truck", href: `${R}/games/drive-the-fire-truck`, bands: ALL, emoji: "🚒", modes: { A: "Grown-up-led" } },
  {
    id: "game-junior-inspector", kind: "game", title: "Junior Fire Inspector", href: `${R}/games/junior-fire-inspector`, bands: ["B", "C"], emoji: "🔍",
    hardRule: "junior-inspector-ages-6-plus",
    modes: { B: "Full (checklist reading load)", C: "Deepest current fit (design §5.2)" },
  },

  /* Coloring Station — §2.2: every band. Band A's simplified
     controls (prompt Phase 4, via design §2.2) are carried here as
     the mode of record; the control change itself is Stage 4
     presentation scope and is named as such in the Stage 1 record
     — it is NOT silently dropped and NOT built in this stage. */
  { id: "coloring-station", kind: "coloring", title: "Coloring Station", href: `${R}/coloring`, bands: ALL, emoji: "🖍️", modes: { A: "Simplified controls (design §2.2; control build is Stage 4 scope)" } },

  /* The twenty sheets — one entry per sheet; each sheet serves two
     URLs (the sheet page and its online coloring page), both under
     this entry's band set. IDs/titles mirror lib/kids.ts
     COLORING_PAGES; the census harness asserts the mirror. */
  ...[
    ["fire-engine", "Fire Engine"], ["ladder-truck", "Ladder Truck"],
    ["protective-gear", "Firefighter in Protective Gear"], ["helping-a-family", "Firefighter Helping a Family"],
    ["fire-station", "Fire Station"], ["firehouse-dog", "Firehouse Dog"],
    ["fire-hydrant", "Fire Hydrant"], ["helmet-and-boots", "Firefighter Helmet and Boots"],
    ["holding-a-hose", "Firefighter Holding a Hose"], ["ambulance", "Ambulance"],
    ["emt-helping", "EMT Helping Someone"], ["smoke-alarm", "Smoke Alarm"],
    ["meeting-place", "Family Meeting Place"], ["escape-plan", "Home Fire Escape Plan"],
    ["fire-inspector", "Fire Inspector with Clipboard"], ["firefighter-equipment", "Firefighter Equipment"],
    ["truck-at-station", "Fire Truck at the Station"], ["safety-superhero", "Fire Safety Superhero"],
    ["academy-badge", "Junior Fire Academy Badge"], ["academy-graduation", "Junior Fire Academy Graduation"],
  ].map(([id, title]): KidsContentBand => ({
    id: `sheet-${id}`, kind: "sheet", title: `Coloring sheet: ${title}`, href: `${R}/coloring/${id}`, bands: ALL,
  })),

  /* Tour, builder, Passport, certificate, crew — §2.2. */
  { id: "station-tour", kind: "tour", title: "Explore the Fire Station (7 areas)", href: `${R}/station-tour`, bands: ALL, emoji: "🚒", modes: { A: "With a grown-up" } },
  { id: "escape-plan-builder", kind: "escape-plan", title: "Family Escape Plan builder", href: `${R}/escape-plan`, bands: ALL, emoji: "🗺️", modes: { A: "Grown-up builds; the child places the meeting-place star", B: "With a grown-up", C: "With a grown-up" } },
  { id: "passport", kind: "passport", title: "Junior Firefighter Passport (10 stamps)", href: `${R}/passport`, bands: ALL, emoji: "📕", modes: { A: "Completion stamps only" } },
  { id: "certificate", kind: "certificate", title: "Junior Firefighter Certificate", href: `${R}/certificate`, bands: ALL, emoji: "🎓", modes: { A: "A grown-up prints; the name is local", B: "A grown-up prints; the name is local", C: "A grown-up prints; the name is local" } },
  { id: "meet-the-crew", kind: "crew", title: "Meet the Crew", href: `${R}/meet-the-crew`, bands: ALL, emoji: "👋" },

  /* Grown-up surfaces — not banded; they belong to grown-ups, and
     the Parents & Teachers area is where band selection lives. */
  { id: "grownup-library", kind: "grown-up", title: "Parent & Teacher Resource Library", href: `${R}/library`, bands: [] },
  { id: "grownup-vocabulary", kind: "grown-up", title: "Library: Vocabulary", href: `${R}/library/vocabulary`, bands: [] },
  { id: "grownup-meeting-place-worksheet", kind: "grown-up", title: "Library: Meeting-Place Worksheet", href: `${R}/library/meeting-place-worksheet`, bands: [] },
  { id: "grownup-home-safety-checklist", kind: "grown-up", title: "Library: Home Safety Checklist", href: `${R}/library/home-safety-checklist`, bands: [] },
  { id: "grownup-bingo", kind: "grown-up", title: "Library: Safety Bingo (printable)", href: `${R}/library/bingo`, bands: [] },
  { id: "grownup-word-search", kind: "grown-up", title: "Library: Word Search (printable)", href: `${R}/library/word-search`, bands: [] },
  { id: "grownup-educators", kind: "grown-up", title: "Fire Department Educator Toolkit", href: `${R}/educators`, bands: [] },
  { id: "grownup-tour-activity-sheet", kind: "grown-up", title: "Educators: Tour Activity Sheet", href: `${R}/educators/tour-activity-sheet`, bands: [] },

  /* Band D — the bridge. Never a room band, never a room door:
     the entry points OUT of the room to the adult Start Here page
     (the teen bridge of record; accounts are the teen's own,
     under the Desk's ordinary adult-side rules). */
  { id: "band-d-bridge", kind: "bridge", title: "Fire/EMS Cadets bridge (ages 13–15, adult side)", href: "/start-here", bands: [] },
];

/** The shelf doors for a band, in map order (Stage 1 shelf set). */
export function shelfEntriesFor(band: KidsRoomBandId): KidsContentBand[] {
  const SHELF_KINDS: KidsContentKind[] = [
    "hub", "game", "coloring", "tour", "escape-plan", "passport", "certificate", "crew",
  ];
  return CONTENT_BANDS.filter(
    (e) => SHELF_KINDS.includes(e.kind) && e.bands.includes(band),
  );
}

/* ------------------------------------------------------------------ */
/* The device-local selection (Stage 1's storage; Stage 2 hangs the   */
/* consent flow from this same affordance — design §7, Stage 1/2).    */
/* ------------------------------------------------------------------ */

/**
 * The ONLY storage key this stage adds. It holds one band letter
 * (a grown-up's presentation choice for this device) — never a
 * name, never an age, never a birth date, never anything about a
 * child — and it never leaves the device.
 */
export const KIDS_BAND_KEY = "kids-academy-band-v1";

/** Window event fired on this device when the selection changes. */
export const KIDS_BAND_EVENT = "pd-kids-band-changed";

export interface StoredBandRead {
  band: KidsRoomBandId | null;
  /**
   * True when the stored choice could not be established: the read
   * threw, or a non-null value is not A/B/C. This is deliberately
   * distinct from a known no-band choice, so child fences can fail
   * closed instead of treating an unreadable device as older-band.
   * A corrupt value is never auto-cleared here.
   */
  storageError: boolean;
}

export function readStoredBandState(): StoredBandRead {
  try {
    const v = window.localStorage.getItem(KIDS_BAND_KEY);
    if (v === null) return { band: null, storageError: false };
    if (v === "A" || v === "B" || v === "C") {
      return { band: v, storageError: false };
    }
    return { band: null, storageError: true };
  } catch {
    return { band: null, storageError: true };
  }
}

export function readStoredBand(): KidsRoomBandId | null {
  return readStoredBandState().band;
}

/**
 * Writes (or clears) the band only as a verified act: success is
 * reported, and same-device listeners are notified, only after a
 * read-back proves the intended value is actually stored. A throw
 * or a silent no-op write returns false and dispatches no event.
 */
export function writeStoredBand(band: KidsRoomBandId | null): boolean {
  try {
    if (band === null) window.localStorage.removeItem(KIDS_BAND_KEY);
    else window.localStorage.setItem(KIDS_BAND_KEY, band);
    if (window.localStorage.getItem(KIDS_BAND_KEY) !== band) return false;
  } catch {
    return false;
  }
  try {
    window.dispatchEvent(new Event(KIDS_BAND_EVENT));
  } catch {
    /* persistence is verified; listeners simply re-read on next mount */
  }
  return true;
}
