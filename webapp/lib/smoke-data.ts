/**
 * Training Lab — "Reading Smoke" (the `smoke` kind; blueprint
 * ASSEMBLY 2026-10-31 §3, ruled whole by Eric Oct 31, 2026, 13:32 PDT
 * — "Pass all of them"). Hand-written data beside the generated
 * lib/lab-data.ts slices, on the lib/tic-data.ts precedent: no
 * generator change to lib/lab-data.ts.
 *
 * THE KIND'S SHAPE (§3.1): the smoke-truth record is a REQUIRED
 * structured field of the kind — the four attributes (volume ·
 * velocity · density · color) plus neutral-plane behavior and
 * flow-path truth, as data. Every side's render derives from that
 * record (components/SmokeScene.tsx via lib/smoke-core.ts), and the
 * generator keys from the same field — a render can never show an
 * attribute the truth record does not carry. Two schema laws ride
 * the kind: velocity is motion or it is not graded (the plume is
 * animated from the truth's velocity band; no velocity read keys off
 * a still), and density is redundantly encoded (opacity PLUS
 * texture/edge degradation), never color alone.
 *
 * THE GATE (blueprint §3, Step 5): authored scenario content —
 * attribute truths per preset, model size-ups, teaching notes — is
 * authored/GREY content and batches to Eric's accuracy pass PER
 * ARCHETYPE after Steps 1–4 verify the instrument. `scenarios`
 * below is therefore EMPTY and stays empty until that pass loads
 * passed content (the TIC Step 7 pattern). The instrument verifies
 * and serves on FIXTURE truths only: the fixtures in this file are
 * synthetic test data whose correct reads are true BY CONSTRUCTION
 * (the generator's own arithmetic, re-derived in
 * scripts/smoke-audit.mjs) — they teach nothing and key to no
 * doctrine claim.
 *
 * THE PASS + THE LOAD (Nov 12, 2026): Eric passed Tranche 1
 * whole — six photographic archetypes (S1-A/B · S2-A/B · S3-A/B),
 * per-archetype, at 14:41 PST ("Pass it — load the Smoke
 * stock") — and this build is the load, in the TIC Step 7 form:
 * `scenarios` below seats the passed records from
 * lib/smoke-data-step5-staged.ts (the field-by-field carriage
 * under SMOKE_SET — the staged file stands in place as the
 * provenance copy, its bytes unmoved), `plates` points at the
 * staged registry, and the gate data read passed at the load —
 * it reads COMPLETED since QA's served verification of the
 * loaded stock landed (Nov 12, 2026), the closing act the
 * passed face named. The fixtures
 * remain in this file as the audit's test corpus; the player no
 * longer serves them. ONE FIELD DOES NOT SEAT: the staged
 * records' preset-layer `banking` flag (Division's conform
 * rider, Nov 12, 2026 — `banking` is a SmokePreset-layer
 * shorthand, never a SmokeTruth field, and it does not enter
 * the served type). The banked-pane behavior it keyed in the
 * proof renderer re-keys to the truth's own fields at the load
 * (lib/smoke-core.ts's smokePhotoBankedPane — S3-A is the
 * tranche's only low-plane glass record with an empty intake);
 * scripts/smoke-audit.mjs proves the re-key selects exactly the
 * records the flag marked. The doctrine base this product will teach from is
 * Field Training Topic 8's ERIC-PASSED claim set (Dodson PRACTICE ·
 * the FSRI science floor · the ff1 exam three); no fixture prints
 * it, and PRACTICE prints Dodson, never Lewis.
 *
 * NO FSRI anything (ruling 4): the wells are NIST + Commons +
 * labeled simulation; this build ships labeled simulation only.
 * NOTHING IS PRICED anywhere in this build (ruling 3): no price
 * text, no SKU language — the commercial number is deferred to
 * Eric's pricing gate.
 */
import type { LabProvenance, LabRadioField } from "./lab-data";
import {
  SMOKE_PHOTO_PLATES, SMOKE_PHOTO_RECORDS_STAGED,
} from "./smoke-data-step5-staged";
import type {
  SmokePhotoPlate, SmokePhotoRecord,
} from "./smoke-data-step5-staged";

export type SmokeSideId = "A" | "B" | "C" | "D";
export const SMOKE_SIDES: SmokeSideId[] = ["A", "B", "C", "D"];

export type SmokeColorKey =
  | "white" | "light-grey" | "grey" | "grey-brown"
  | "dark-grey" | "black" | "brown" | "yellowish-grey";

/** Filing order for the color field — the palette table's key order. */
export const SMOKE_COLOR_ORDER: SmokeColorKey[] = [
  "white", "light-grey", "grey", "grey-brown", "dark-grey", "black", "brown", "yellowish-grey",
];

/** Color is palette-as-data, never decorative (§3): core = the plume
 *  body, edge = its broken/solid edge treatment. */
export const SMOKE_PALETTES: Record<SmokeColorKey, { label: string; core: string; edge: string }> = {
  "white": { label: "White / whitish-grey", core: "#EDEBE4", edge: "#CFCCC2" },
  "light-grey": { label: "Light grey", core: "#C9CCCE", edge: "#A3A7A9" },
  "grey": { label: "Grey", core: "#9BA0A3", edge: "#71767A" },
  "grey-brown": { label: "Grey-brown", core: "#8A7A68", edge: "#615343" },
  "dark-grey": { label: "Dark grey", core: "#5B6063", edge: "#383C3F" },
  "black": { label: "Black", core: "#232527", edge: "#0E0F10" },
  "brown": { label: "Brown", core: "#7A5A3E", edge: "#523C27" },
  "yellowish-grey": { label: "Yellowish-grey", core: "#B3A77F", edge: "#8A7F5C" },
};

export type NeutralPlaneKey = "high" | "mid" | "low" | "at-floor" | "none-showing";
export const SMOKE_PLANE_ORDER: NeutralPlaneKey[] = ["high", "mid", "low", "at-floor", "none-showing"];

/**
 * THE SMOKE-TRUTH RECORD — the kind's required structured field.
 * Bands are 0..3 indices into the filing options lib/smoke-core.ts
 * builds; exhaust/intake carry OPENING IDS from the composed
 * structure (the flow-path truth). A render derives from this
 * record and from nothing else.
 */
export interface SmokeTruth {
  volume: 0 | 1 | 2 | 3;
  velocityBand: 0 | 1 | 2 | 3;
  turbulence: "laminar" | "turbulent";
  density: 0 | 1 | 2 | 3;
  color: SmokeColorKey;
  neutralPlane: NeutralPlaneKey;
  exhaust: string[];
  intake: string[];
}

/** A smoke-truth preset: the attribute half of the truth record.
 *  The flow-path half (neutral plane · exhaust · intake) is composed
 *  against the structure + placement in lib/smoke-core.ts. Labels
 *  are the LabStudio configurator's own smoke labels (lib/lab-data.ts
 *  STUDIO_DATA.smokes s0..s8), carried by value — the axes agree
 *  because they are the same axes. */
export interface SmokePreset {
  id: string;
  label: string;
  volume: 0 | 1 | 2 | 3;
  velocityBand: 0 | 1 | 2 | 3;
  turbulence: "laminar" | "turbulent";
  density: 0 | 1 | 2 | 3;
  color: SmokeColorKey;
  /** s6's signature: buoyant smoke losing its lift, banking down. */
  banking?: boolean;
}

export const SMOKE_PRESETS: SmokePreset[] = [
  { id: "s0", label: "Light grey · lazy · thin", volume: 1, velocityBand: 0, turbulence: "laminar", density: 0, color: "light-grey" },
  { id: "s1", label: "Grey-brown · moderate push · medium density", volume: 2, velocityBand: 1, turbulence: "laminar", density: 1, color: "grey-brown" },
  { id: "s2", label: "Dark grey · pushing · dense", volume: 2, velocityBand: 2, turbulence: "laminar", density: 2, color: "dark-grey" },
  { id: "s3", label: "Black · turbulent · very dense", volume: 3, velocityBand: 3, turbulence: "turbulent", density: 3, color: "black" },
  { id: "s4", label: "Brown · steady flow · medium density", volume: 2, velocityBand: 1, turbulence: "laminar", density: 1, color: "brown" },
  { id: "s5", label: "Whitish-grey · fast · thin", volume: 1, velocityBand: 2, turbulence: "laminar", density: 0, color: "white" },
  { id: "s6", label: "Dark · low and banking down", volume: 2, velocityBand: 0, turbulence: "laminar", density: 2, color: "dark-grey", banking: true },
  { id: "s7", label: "Yellowish-grey · pushing · dense", volume: 2, velocityBand: 2, turbulence: "turbulent", density: 2, color: "yellowish-grey" },
  { id: "s8", label: "Nearly none showing", volume: 0, velocityBand: 0, turbulence: "laminar", density: 0, color: "light-grey" },
];

/** A fire placement the archetype allows (§3 axis 2): the room, the
 *  side its openings face, and its floor (0 = ground). */
export interface SmokePlacement { roomId: string; room: string; side: SmokeSideId; floor: number }

/** A structure archetype (§3 axis 1 — the shipped LabStudio set).
 *  Openings are derived from this spec by arithmetic in
 *  lib/smoke-core.ts (archetypeOpenings), never hand-drawn per
 *  scenario, so structure truth is construction truth. */
export interface SmokeArchetype {
  id: string;
  name: string;
  floors: number;
  /** Building width in viewBox units (stage is 400 wide). */
  width: number;
  doorSide: SmokeSideId;
  garageSide?: SmokeSideId;
  windowsPerFloor: number;
  construction: string;
  placements: SmokePlacement[];
}

export const SMOKE_ARCHETYPES: SmokeArchetype[] = [
  {
    id: "ranch", name: "Single-story ranch", floors: 1, width: 300, doorSide: "A", garageSide: "B",
    windowsPerFloor: 3, construction: "Wood-frame, single-story",
    placements: [
      { roomId: "kitchen", room: "Kitchen", side: "C", floor: 0 },
      { roomId: "bedroom", room: "Bedroom", side: "B", floor: 0 },
      { roomId: "living", room: "Living room", side: "A", floor: 0 },
      { roomId: "garage", room: "Garage", side: "B", floor: 0 },
    ],
  },
  {
    id: "colonial", name: "Two-story colonial", floors: 2, width: 260, doorSide: "A",
    windowsPerFloor: 3, construction: "Wood-frame, two-story",
    placements: [
      { roomId: "kitchen", room: "Kitchen", side: "C", floor: 0 },
      { roomId: "bedroom-up", room: "Upstairs bedroom", side: "D", floor: 1 },
      { roomId: "living", room: "Living room", side: "A", floor: 0 },
      { roomId: "bedroom-b", room: "Upstairs bedroom (Side B)", side: "B", floor: 1 },
    ],
  },
  {
    id: "splitlevel", name: "Split-level", floors: 2, width: 300, doorSide: "A", garageSide: "A",
    windowsPerFloor: 3, construction: "Wood-frame, split-level",
    placements: [
      { roomId: "kitchen", room: "Kitchen", side: "C", floor: 0 },
      { roomId: "bedroom-up", room: "Upper bedroom", side: "B", floor: 1 },
      { roomId: "garage", room: "Garage", side: "A", floor: 0 },
      { roomId: "living", room: "Living room", side: "D", floor: 0 },
    ],
  },
  {
    id: "garden", name: "Garden apartment", floors: 2, width: 340, doorSide: "A",
    windowsPerFloor: 4, construction: "Wood-frame over a concrete podium, two-story",
    placements: [
      { roomId: "kitchen", room: "Kitchen", side: "B", floor: 0 },
      { roomId: "bedroom", room: "Bedroom", side: "C", floor: 0 },
      { roomId: "living", room: "Living room", side: "A", floor: 0 },
    ],
  },
  {
    id: "stripmall", name: "Strip mall", floors: 1, width: 360, doorSide: "A",
    windowsPerFloor: 4, construction: "Noncombustible, single-story",
    placements: [
      { roomId: "retail", room: "Retail bay", side: "A", floor: 0 },
      { roomId: "stockroom", room: "Stockroom", side: "C", floor: 0 },
      { roomId: "restaurant", room: "Restaurant kitchen", side: "B", floor: 0 },
    ],
  },
];

/** Condition flags (§3: they ride as modifiers, never as axes). */
export const SMOKE_CONDITIONS: string[] = [
  "Day · occupants reported out",
  "Night · occupants reported inside",
  "Day · occupancy unknown",
  "Night · occupants reported out",
];

/**
 * A fixture scenario: a fixed seed + the composition it is DESIGNED
 * to land on (archetype · preset · room, asserted by the audit
 * against the generator) + fixture filing fields whose truths key
 * to facts the fixture's own brief states. Test data: it teaches
 * nothing, keys to no doctrine claim, and its model line says so.
 */
export interface SmokeFixture {
  id: string;
  seed: string;
  archId: string;
  presetId: string;
  roomId: string;
  title: string;
  /** States every fact the size-up fields key on. The smoke itself
   *  is never described here — describing it would file the read
   *  for the student. */
  brief: string;
  sizeupFields: LabRadioField[];
  /** The fixture's model line — the truth record restated, labeled. */
  model: string;
}

/** A seated photographic scenario: the staged record carried in
 *  the schema's own fields — every field the staged file carries
 *  (id · title · plateId · truth · anchors · reads · keying),
 *  except the preset-layer `banking` flag, which does not enter
 *  the served type (Division's conform rider — see the header). */
export type SmokeServedPhotoRecord = Omit<SmokePhotoRecord, "banking">;

/** THE LOAD (Nov 12, 2026): Tranche 1's staged records, seated
 *  field by field — truth identical, anchors and plate
 *  references as the staged file carries them. The one field
 *  not carried is `banking` (S3-A's flag): it stays behind in
 *  the provenance copy, and the behavior it keyed re-keys to
 *  the truth (lib/smoke-core.ts's smokePhotoBankedPane). */
const SMOKE_SCENARIOS_LOADED: SmokeServedPhotoRecord[] =
  SMOKE_PHOTO_RECORDS_STAGED.map((r) => ({
    id: r.id,
    title: r.title,
    plateId: r.plateId,
    truth: r.truth,
    anchors: r.anchors,
    reads: r.reads,
    keying: r.keying,
  }));

export interface SmokeSet {
  id: string;
  pathway: string;
  tier: string;
  title: string;
  pair: string;
  pairline: string;
  brief: string;
  domain: string;
  provenance: LabProvenance;
  /** The Step 5 accuracy gate, carried as data so the face prints
   *  its true state from the same source the build record cites.
   *  The state walks open → passed (Eric's accuracy pass + the
   *  load) → completed (QA's served verification of the loaded
   *  stock landed — the closing act the passed face named; the
   *  face prints its completed form and the assessment phase —
   *  the scored read, keyed per record — opens). */
  gate: { step: number; state: "open" | "passed" | "completed"; note: string };
  /** AUTHORED scenarios — the Step 5 passed stock, LOADED
   *  Nov 12, 2026 (see the header): Tranche 1's six photographic
   *  records, seated from lib/smoke-data-step5-staged.ts by the
   *  carriage above. */
  scenarios: SmokeServedPhotoRecord[];
  /** CD's base plates the seated scenarios render on — the
   *  staged registry, pointed at, never copied. */
  plates: SmokePhotoPlate[];
  /** Fixture (test-data) scenarios the instrument verifies on —
   *  since the load, the audit's test corpus; the player serves
   *  the seated scenarios instead (the TIC Step 7 shape). */
  fixtures: SmokeFixture[];
}

const SMOKE_PROVENANCE: LabProvenance = {
  authority: "Doctrine base of record: Field Training Topic 8's passed claim set — Dodson, “The Art of Reading Smoke,” Fire Engineering (Sept 1, 2005), PRACTICE tier · the FSRI science floor · exam anchors NFPA 1010 §6.3 (ff1-025 · ff1-015 · ff1-021). The panel carries the doctrine; this Lab carries the reps.",
  source: "Scenario content for this product is authored content: it batches to the founder's accuracy pass per archetype (blueprint §3, Step 5) and serves only after that pass. The instrument below is verified on fixture truths — synthetic test data whose reads are true by construction.",
  closers: "Fixtures teach nothing and key to no teaching point. Wells for served imagery, when content loads: NIST + Wikimedia Commons + labeled simulation — no FSRI footage (its terms are non-commercial only).",
};

const FIXTURE_MODEL =
  "Fixture model — test data. The truth record below is this check's whole model: the reads are true by construction under the generator's arithmetic, and a fixture teaches nothing. Authored model size-ups arrive with the passed scenario batches (Step 5).";

export const SMOKE_SET: SmokeSet = {
  id: "reading-smoke",
  pathway: "ff1",
  tier: "plus",
  title: "Reading Smoke",
  pair: "The Size-Up family's smoke form — pairs with Field Training Topic 8",
  pairline: "The smoke-reading trainer of the Size-Up family. Its doctrine panel is Field Training Topic 8 — adjacent doors, separate records: the panel's pass does not gate these reps, and these reps never advance the panel.",
  brief: "Walk all four sides of a generated building, read the smoke — volume · velocity · density · color — off the moving plume, file the structured size-up (the smoke read first), and take the coverage readout: what you hit, what you missed, and what you reported but read wrong. Untimed — reading is not the Size-Up Sprint's clock. A training aid, never an evaluation.",
  domain: "size-up",
  provenance: SMOKE_PROVENANCE,
  gate: {
    step: 5,
    state: "completed",
    note: "The authored stock passed Eric's per-archetype accuracy pass whole (Nov 12, 2026) and stands loaded: Tranche 1's six photographic scenarios — S1-A/B · S2-A/B · S3-A/B — every one of them served below as the scene stock. QA's served verification of the loaded stock landed (Nov 12, 2026) — the closing act this face named: the activity stands completed, and the scored read below is open.",
  },
  scenarios: SMOKE_SCENARIOS_LOADED,
  plates: SMOKE_PHOTO_PLATES,
  fixtures: [
    {
      id: "smoke-fx-1",
      seed: "smoke-fx-1-172",
      archId: "ranch",
      presetId: "s3",
      roomId: "bedroom",
      title: "Fixture Check 1 — the ranch (test data)",
      brief: "Fixture check — synthetic test data; it teaches nothing. A single-story ranch, wood-frame, a single-family home. The occupants are reported out and accounted for. The fire's room is not told to you — walk the sides and read the smoke.",
      sizeupFields: [
        { id: "construction", element: "Construction", label: "Construction", options: ["Wood-frame", "Ordinary — masonry walls, wood joists", "Noncombustible", "Fire-resistive"], truth: 0 },
        { id: "occupancy", element: "Occupancy", label: "Occupancy", options: ["Single-family dwelling", "Multi-family / apartment", "Mercantile", "Assembly"], truth: 0 },
        { id: "lifehazard", element: "Life hazard", label: "Life hazard — as reported", options: ["Occupants reported out and accounted for", "Occupants reported inside", "Occupancy unknown — assume occupied"], truth: 0 },
      ],
      model: FIXTURE_MODEL,
    },
    {
      id: "smoke-fx-2",
      seed: "smoke-fx-2-2803",
      archId: "colonial",
      presetId: "s1",
      roomId: "kitchen",
      title: "Fixture Check 2 — the colonial (test data)",
      brief: "Fixture check — synthetic test data; it teaches nothing. A two-story colonial, wood-frame, a single-family home. Occupancy is unknown — nobody has reported. The fire's room is not told to you — walk the sides and read the smoke.",
      sizeupFields: [
        { id: "construction", element: "Construction", label: "Construction", options: ["Wood-frame", "Ordinary — masonry walls, wood joists", "Noncombustible", "Fire-resistive"], truth: 0 },
        { id: "occupancy", element: "Occupancy", label: "Occupancy", options: ["Single-family dwelling", "Multi-family / apartment", "Mercantile", "Assembly"], truth: 0 },
        { id: "lifehazard", element: "Life hazard", label: "Life hazard — as reported", options: ["Occupants reported out and accounted for", "Occupants reported inside", "Occupancy unknown — assume occupied"], truth: 2 },
      ],
      model: FIXTURE_MODEL,
    },
    {
      id: "smoke-fx-3",
      seed: "smoke-fx-3-1442",
      archId: "garden",
      presetId: "s6",
      roomId: "bedroom",
      title: "Fixture Check 3 — the garden apartment (test data)",
      brief: "Fixture check — synthetic test data; it teaches nothing. A garden apartment building, wood-frame over a concrete podium, multi-family. It is night; occupants are reported inside. The fire's room is not told to you — walk the sides and read the smoke.",
      sizeupFields: [
        { id: "construction", element: "Construction", label: "Construction", options: ["Wood-frame", "Ordinary — masonry walls, wood joists", "Noncombustible", "Fire-resistive"], truth: 0 },
        { id: "occupancy", element: "Occupancy", label: "Occupancy", options: ["Single-family dwelling", "Multi-family / apartment", "Mercantile", "Assembly"], truth: 1 },
        { id: "lifehazard", element: "Life hazard", label: "Life hazard — as reported", options: ["Occupants reported out and accounted for", "Occupants reported inside", "Occupancy unknown — assume occupied"], truth: 1 },
      ],
      model: FIXTURE_MODEL,
    },
  ],
};

export const SMOKE_SETS: SmokeSet[] = [SMOKE_SET];
