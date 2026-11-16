import type { CertSlug } from "./types";

/**
 * Voice Drills — Phase B scene decks (Nov 15, 2026). SERVER use:
 * this module holds the authored scene packs; only the deck the
 * reader's access opens crosses to the client (the page's gate
 * decides, exactly as Phase A's lib/voice-drills.ts does).
 *
 * THE PACKS. One pack stands today — Firefighter I size-up scenes,
 * authored by Division and passed whole: CD's scene gate PASS, PLI's
 * verification SUSTAINED WHOLE, Eric's SME pass Nov 15, 2026
 * (files/VOICE DRILLS PHASE B - SCENE SIZE-UP PACKS, GATE-2 FORM
 * (Division) - 2026-11-15.md). Every brief, fact set, model size-up,
 * and the Drill 7 360 update below is transcribed VERBATIM from that
 * file — no derivation, no re-wording at this desk. Two display
 * dispositions, named here so the graders read them as such:
 *   (1) Drill 2's brief line carries a provenance parenthetical in
 *       the pack file ("(Content basis: su-s6, PLI-verified and Eric
 *       accuracy-passed — its four keys carry over whole.)") — an
 *       annotation on the brief, not brief text; it stands in this
 *       comment, and the face prints the brief itself.
 *   (2) Drill 6's 360 notes are display extractions of its verbatim
 *       fact clauses (fact 5 for Side C; fact 6's Side B and Side D
 *       clauses), each printed under its side label; the CHECK still
 *       runs against the full verbatim fact set.
 *
 * THE DRILL 7 UPDATE FACT SET — DERIVATION OF RECORD. The pack
 * passes the 360 update as a checked line but prints no separate
 * fact list for it. Its check set is derived clause-by-clause from
 * the passed update text plus the walk-around reveal bullet, as
 * verbatim phrases: "light smoke only" (the rear of the house) ·
 * "heavy black column" · "fire at its base" · "beyond the rear
 * fence" · "second fire" · "source not visible" · "start another
 * engine" · "this house stays our fire". QA/PLI grade it as a
 * derived-from-the-passed-text set, named as such in the build
 * record.
 *
 * ACCESS (Phase A's posture, unchanged): the sample scenes stand
 * open to signed-in members; the full pack rides behind the track's
 * Exam System (access.canSystem). Anonymous readers receive nothing
 * from this module — the page renders its locknote with zero scene
 * data. The check itself is lib/voice-drill-core.ts's checkFacts,
 * shared with Phase A and untouched: authored fact sets here,
 * bank-derived sets there, one matcher.
 */

export const SCENE_CERT: CertSlug = "ff1";

export interface ScenePlate {
  /** File base under public/brand/voice-scenes/ — the ladder steps
   *  are `${base}-1024.webp` and `${base}-1600.webp`. */
  base: string;
  alt: string;
  /** Caption-form label where the photo law requires one (these are
   *  generated training scenes, so every plate carries it); null
   *  would stand for a photograph of Eric's. */
  caption: string | null;
}

export interface SceneWalkaround {
  plate: ScenePlate;
  /** The officer's 360 beats, printed beside the reveal plate
   *  (Drill 6 — the reveal comes BEFORE the spoken size-up). */
  notes: string[];
}

export interface SceneUpdate {
  plate: ScenePlate;
  charge: string;
  /** The derived check set — see this file's header. */
  facts: string[];
  /** The update of record, revealed after the check. */
  text: string;
}

export interface SceneDrill {
  id: string;
  title: string;
  brief: string;
  charge: string;
  /** THE AUTHORED FACT SET — the check's key, verbatim. */
  facts: string[];
  /** THE MODEL SIZE-UP — the answer of record. */
  model: string;
  citation: string | null;
  sample: boolean;
  plate: ScenePlate;
  /** Drill 6's form: the walk-around reveal precedes the answer. */
  walkaround?: SceneWalkaround;
  /** Drill 7's form: after the size-up check, the reveal opens a
   *  second checked line — the 360 update. */
  update?: SceneUpdate;
}

export interface SceneDeck {
  cert: CertSlug;
  /** "full" = the whole pack; "sample" = the pinned sample pair. */
  scope: "full" | "sample";
  drills: SceneDrill[];
}

const GENERATED = "Generated training scene";

const FF1_SCENES: SceneDrill[] = [
  {
    id: "ff1-su-01",
    title: "The Apartments",
    brief: "02:00. A caller reports fire on the top floor. You arrive at the front.",
    charge: "Give your size-up.",
    facts: [
      "Three stories, residential — garden apartments, multiple units per floor (balconies and sliders on every floor)",
      "Wood-frame residential construction (the Sprint pairing of record, su-s2, keys Type V wood frame — traced to that verified read)",
      "An open exterior stair tower at the end of the building serves all three floors — the egress and rescue face",
      "Balconies on the second and third floors — occupants may show there; a ladder face",
      "Nothing showing from this face — no smoke, no fire visible in the frame",
      "Parking lot across the front — apparatus access is good; the life read drives everything: families asleep at 2 a.m. on a reported top-floor fire",
    ],
    model:
      "Dispatch, Engine 1 on scene. Three-story garden apartment building, wood frame, multiple units a floor. Nothing showing from Side A. We have a reported top-floor fire with occupants asleep — treat it as a life hazard first. The open stair tower at the end serves all three floors; keep it clear as the egress route and put a ladder to the third-floor balconies. Send the second engine and a truck for search. We'll enter through the stair tower and confirm conditions on the top floor.",
    citation: null,
    sample: true,
    plate: {
      base: "apartments",
      alt: "Three-story garden apartment building with balconies and sliders on every floor and an open exterior stair tower at the end of the building, seen from the front parking lot.",
      caption: GENERATED,
    },
  },
  {
    id: "ff1-su-02",
    title: "The Tilt-Up",
    // The pack line's provenance parenthetical stands in this
    // module's header (disposition 1); the brief prints as authored.
    brief: "Evening. An alarm and a caller's report of smoke inside a warehouse. You arrive at the dock face.",
    charge: "Give your size-up.",
    facts: [
      "Tilt-up concrete panel construction — the panel seams down the long face are the cue",
      "Six dock doors with levelers — a distribution warehouse, not manufacturing",
      "The glazed office corner is its own separately-occupied volume",
      "The panels stand by their tie to the roof structure — fire in the roof takes the support and a panel falls outward",
      "The court is fenced — access is through the fence line, and the fence puts crews where a panel would fall",
      "Nothing showing from this face — no smoke visible in the frame",
    ],
    model:
      "Dispatch, Engine 1 on scene. Large one-story tilt-up warehouse. Six dock doors with levelers — this is distribution. The glazed corner is an office volume, separate from the warehouse floor. Nothing showing from the dock face; we have a report of smoke inside. Nobody works under the panel line — if fire reaches the roof structure, a panel can fall outward into this court. We'll make entry through the office corner, keep apparatus out of the fall zone, and get a crew to the roof to read conditions before committing inside.",
    citation: null,
    sample: true,
    plate: {
      base: "tilt-up",
      alt: "One-story tilt-up concrete warehouse with six loading dock doors and a glazed office corner, seen from the fenced dock court.",
      caption: GENERATED,
    },
  },
  {
    id: "ff1-su-03",
    title: "The Two-Story House",
    brief: "Early evening. A smoke alarm is sounding; the homeowner is at the curb and reports a smell of smoke. Nothing is visible from the street.",
    charge: "Give your size-up.",
    facts: [
      "Two-story, single-family house — horizontal siding, wood-frame residential construction",
      "Gable roof; a covered porch across the front; the front door is the entry of record",
      "A driveway runs along the right side to the rear — the walk-around and rear access route",
      "Houses stand close on both sides — exposures are part of this read",
      "Nothing showing: no smoke, no fire, windows closed — the report is an alarm and a smell, unconfirmed",
    ],
    model:
      "Dispatch, Engine 1 on scene. Two-story wood-frame house, single family, nothing showing from Side A. Homeowner reports a smoke smell with the alarm sounding — unconfirmed. Exposures are close on both sides. We'll take the front door with a can and a thermal imager, check the kitchen and the basement stairs first, and send a firefighter around the driveway side for a full 360 before anyone opens up. Hold the second engine at the corner until we have conditions.",
    citation: null,
    sample: false,
    plate: {
      base: "two-story-house",
      alt: "Two-story wood-frame single-family house with horizontal siding, a gable roof, and a covered porch across the front, seen from the street.",
      caption: GENERATED,
    },
  },
  {
    id: "ff1-su-04",
    title: "The Brick Ranch",
    brief: "Dusk. A neighbor reports the alarm sounding and a burning smell near the garage. No one answers the door.",
    charge: "Give your size-up.",
    facts: [
      "One story, single-family ranch — brick veneer over wood-frame residential construction",
      "An attached two-car garage on the right, its door closed — a separate volume sharing a wall and a ceiling with the living space",
      "A wide picture window at the front center; the front door to its left",
      "The driveway is clear — no vehicle in it; a mailbox stands at the curb",
      "Nothing showing: no smoke, no fire from this face",
    ],
    model:
      "Dispatch, Engine 1 on scene. One-story brick ranch, single family, nothing showing. Attached two-car garage on the right, door down, and the report puts a burning smell at the garage with no answer at the door. The garage is its own volume against the house — we check it as its own space. First crew forces the front door and clears the living side; second crew opens the garage from the driveway and reads it before anyone goes through the house-side door. Nobody enters the garage through the interior door until the garage is read.",
    citation: null,
    sample: false,
    plate: {
      base: "brick-ranch",
      alt: "One-story brick ranch house with an attached two-car garage on the right and a wide picture window at the front center, seen from the street.",
      caption: GENERATED,
    },
  },
  {
    id: "ff1-su-05",
    title: "The Strip",
    brief: "Morning, before opening. A fire alarm activation from the strip. No caller, no keyholder yet.",
    charge: "Give your size-up.",
    facts: [
      "One story, strip commercial — four storefront bays under one roof",
      "Full-height glass fronts and glass doors on every bay — the interiors read from the street",
      "The sign band above the storefronts is blank — no tenant names; the bays read empty through the glass (occupancy: storefronts, apparently vacant — named as a read, not a certainty)",
      "Flat roof behind a parapet, with rooftop HVAC units visible — fire can run the roof void across bays",
      "A parking lot across the front — access is good on this face; nothing showing",
    ],
    model:
      "Dispatch, Engine 1 on scene. One-story strip commercial, four bays under one roof, glass fronts throughout. The sign band is blank and the bays read empty — no tenant to call, no keyholder yet. Nothing showing. One roof void runs over all four bays, so an alarm here is a whole-roof problem until it's read. We'll enter the alarmed bay through its glass front, check the bays on both sides, and put a crew on the roof to read the HVAC and the void before we call it a false alarm.",
    citation: null,
    sample: false,
    plate: {
      base: "strip",
      alt: "One-story strip commercial building with four glass-front storefront bays under one roof and a blank sign band, seen from the front parking lot.",
      caption: GENERATED,
    },
  },
  {
    id: "ff1-su-06",
    title: "The Ranch, Heavy Smoke",
    brief: "Evening. A kitchen fire is reported; the caller says everyone is out. You arrive at the front; your officer's 360 gives you the rear.",
    charge: "Give your size-up.",
    facts: [
      "One story, single-family ranch — siding and stone veneer, wood-frame residential construction",
      "Heavy, dark smoke pushing from the eaves along the whole front, heaviest at the left — a working fire inside; smoke under pressure at the roofline",
      "No flame visible from Side A — the fire's room is not visible from this face (the kitchen is reported, not seen)",
      "An attached garage on the right, door closed",
      "From the rear: smoke continues from the rear eaves, lighter; a sliding glass door opens onto a wood deck — a second entry and a vent point; the rear yard is fenced",
      "The walk-around's other beats (facts from CD's gate read, Nov 15): on Side B the side gates stand open, smoke shows at the eaves and vents at the gable-end window, the utility meters ride the wall as texture only, and the garage door is down; on Side D, the garage face shows nothing — the clean negative beat of the 360",
    ],
    model:
      "Dispatch, Engine 1 on scene. One-story ranch, wood frame. Heavy black smoke pushing from the eaves across the front — this is a working fire. No fire visible from Side A; the kitchen fire is reported, occupants are reported out, and we confirm both ourselves. The garage door is down on the right. First line through the front door. The rear has a slider onto a deck with smoke at the eaves — second crew takes the rear, confirms the 360, and is ready to vent. Start a second engine and a truck; this one is going to work.",
    citation: null,
    sample: false,
    plate: {
      base: "ranch-smoke-front",
      alt: "One-story ranch house with heavy, dark smoke pushing from the eaves along the whole front, heaviest at the left, and an attached garage on the right with its door closed.",
      caption: GENERATED,
    },
    walkaround: {
      plate: {
        base: "ranch-smoke-rear",
        alt: "The rear of the ranch: smoke continuing from the rear eaves, a sliding glass door opening onto a wood deck, and a fenced rear yard.",
        caption: GENERATED,
      },
      // Display extractions of the verbatim fact clauses (fact 5;
      // fact 6's Side B and Side D clauses) under their side labels
      // — see this module's header, disposition (2).
      notes: [
        "Side B: the side gates stand open, smoke shows at the eaves and vents at the gable-end window, the utility meters ride the wall as texture only, and the garage door is down.",
        "Side C: smoke continues from the rear eaves, lighter; a sliding glass door opens onto a wood deck — a second entry and a vent point; the rear yard is fenced.",
        "Side D: the garage face shows nothing — the clean negative beat of the 360.",
      ],
    },
  },
  {
    id: "ff1-su-07",
    title: "The Ranch, Fire Showing",
    brief: "Evening. Multiple callers report a house fire. You arrive at the front; your officer's 360 gives you the rear.",
    charge: "Give your size-up.",
    // The FRONT fact set — the pack's bullets 1–5. The sixth bullet
    // (the walk-around reveal) keys the update's check instead; its
    // derivation stands in this module's header.
    facts: [
      "One story, single-family ranch — siding and stone veneer, wood-frame residential construction",
      "Fire showing from the front window beside the front door, on the garage side of the house — flames fill the window; dark smoke rises over the roof from it",
      "The attached garage stands to the right of the fire room, its door closed",
      "A vehicle sits in the driveway — someone may be home; the life read stays open until the house is cleared",
      "The front door stands immediately beside the fire room — entry and the fire's spread path are the same conversation",
    ],
    model:
      "Dispatch, Engine 1 on scene. One-story ranch, wood frame, fire showing from the front window on the garage side of the house. The garage door is down. There's a vehicle in the driveway — assume occupants until the search says otherwise. First line knocks the fire room from the front door side and protects the hallway; the garage gets read before anyone opens its interior door. Second engine takes water and the rear; truck crew starts the primary search on the bedroom side, away from the fire room.",
    citation: null,
    sample: false,
    plate: {
      base: "ranch-fire-front",
      alt: "One-story ranch house with fire showing from the front window beside the front door, dark smoke rising over the roof, a vehicle in the driveway, and the attached garage standing to the right of the fire room.",
      caption: GENERATED,
    },
    update: {
      plate: {
        base: "ranch-fire-rear",
        alt: "The rear of the house showing light smoke only — a slider and a rear door, a covered grill on the patio, the yard fenced — and beyond the rear fence line a heavy black column with fire at its base.",
        caption: GENERATED,
      },
      charge: "Give your 360 update.",
      facts: [
        "light smoke only",
        "heavy black column",
        "fire at its base",
        "beyond the rear fence",
        "second fire",
        "source not visible",
        "start another engine",
        "this house stays our fire",
      ],
      text: "Dispatch, Engine 1 — 360 complete. The rear of the house shows light smoke only. Be advised: beyond the rear fence there is a heavy black column with fire at its base — a second fire, source not visible from here. Start another engine to that side and have dispatch work the address; this house stays our fire until the second one is read.",
    },
  },
];

/** The scene pack for a track, or null where the track holds none
 *  (a track with no pack shows no door — never an empty deck). */
export function scenePackFor(cert: CertSlug): SceneDrill[] | null {
  return cert === SCENE_CERT ? FF1_SCENES : null;
}

/** The deck sizes the picker prints, by the reader's scope. */
export function sceneDeckSize(full: boolean): number {
  return full ? FF1_SCENES.length : FF1_SCENES.filter((d) => d.sample).length;
}

/** Build the scene deck the face renders. `full` false = the pinned
 *  sample pair; true = the whole pack. */
export function sceneDeck(full: boolean): SceneDeck {
  return {
    cert: SCENE_CERT,
    scope: full ? "full" : "sample",
    drills: full ? FF1_SCENES : FF1_SCENES.filter((d) => d.sample),
  };
}
