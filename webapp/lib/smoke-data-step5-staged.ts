/**
 * "Reading Smoke" — STEP 5 STAGED PHOTOGRAPHIC CONTENT (NOT LOADED).
 *
 * The photographic rebuild's authored stock: CD's three clear-
 * condition base plates (gate-passed Nov 11, 2026 — CD gate read +
 * QA G-1 cold read PASS ×3) and Division's six authored truth
 * records (Tranche 1, PLI-verified, pin 806be136… — "Scene Content
 * - READING SMOKE (SmokeScene) TRANCHE 1", files/; supersedes
 * 7d354d38…, whose only difference is S2-A's anchor text, conformed
 * on CD's sight read — diffed at integration, every truth field
 * identical), staged in the
 * Step-7 form of the TIC precedent: this file is imported by
 * NOTHING in the served path. lib/smoke-data.ts's SMOKE_SET stays
 * exactly as built (scenarios EMPTY, fixtures serving, gate open),
 * and the player (components/ReadingSmoke.tsx) is untouched. The
 * renderer this stock feeds is components/SmokePhotoScene.tsx,
 * driven by lib/smoke-core.ts's smokePhotoPlume() — exercised in
 * proof arms only until the chain closes (PLI grade · QA motion
 * play-through · CD look verdict · Eric's per-archetype accuracy
 * pass + sight) and a seating build wires it.
 *
 * THE RECORDS ARE THE TRANCHE'S, IN THE SCHEMA'S OWN FIELDS
 * (SmokeTruth: volume · velocityBand · turbulence · density ·
 * color · neutralPlane · exhaust · intake). The tranche keys a
 * neutral plane only where the read carries one (S1-A · S2-B ·
 * S3-A); the other three carry "none-showing" — the record's null,
 * inert for exterior plumes. Intake is keyed by no record in the
 * tranche and stands empty throughout. Anchor geometry is
 * INTEGRATION data (CD's spec: "each fixture names its anchor in
 * plate coordinates at integration"), measured on the native
 * plates at integration (grounding pass, Nov 11, 2026) and carried
 * as fractions of frame width/height.
 *
 * INTEGRATION CHOICES, NAMED (not the tranche's text):
 *  - S1-A's "one second-floor window" seats at the front-center
 *    upper window — the face's most legible single opening.
 *  - S1-B's "eaves/roofline" seats as the side eave line anchor
 *    under CD's gate-read ruling (eave line, not the ridge).
 *  - S2-A's issue seats at the garage door's PANEL SEAMS + the
 *    GARAGE EAVE LINE, per the tranche's conformed anchor (CD's
 *    sight read, Nov 11, 2026: Base 2's garage volume has NO
 *    window — the overhead door is solid-paneled; integration's
 *    own grounding concurs, finding no garage window on the
 *    plate). The living picture window stays CLEAR — the
 *    separation read is smoke's presence AND its absence.
 *  - S2-B's "living-side windows" seats at the picture window +
 *    the entry door's lite, both smoke-stained, in-glass.
 *  - S3-A's "one bay" seats at Bay 4 (536–764‰ — the widest,
 *    tallest glazing; the low plane reads at display size).
 *  - S3-B's roof point seats on the parapet above Bay 3, the
 *    rooftop HVAC cluster as its landmark, per the tranche.
 */
import type { NeutralPlaneKey, SmokeColorKey, SmokeTruth } from "./smoke-data";

/* ------------------------------ plates ---------------------------- */

export interface SmokePhotoPlate {
  id: "base-1" | "base-2" | "base-3";
  label: string;
  /** The seated WebP (public/), derived from the PNG of record. */
  src: string;
  webpPin: string;
  /** sha256 of the PNG of record in CD's custody. */
  sourcePin: string;
  width: 1920;
  height: 1280;
  /** CD's measured geometry (gate read, QA file measurement —
   *  file space governs): the headroom facts the composites were
   *  built against. */
  geometryNote: string;
}

export const SMOKE_PHOTO_PLATES: SmokePhotoPlate[] = [
  {
    id: "base-1",
    label: "Base 1 — two-story wood-frame house, clear",
    src: "/lab/scenes/smoke-base-1.webp",
    webpPin: "aac70283df4a7b1b3aed00c3d84a9cf5635d6c1230d1c150d44207033ed7aa57",
    sourcePin: "3d92e0c5d1dde579ef1f7bfa9f8fa0fc12311176c256b63b38dbe2f826c8a0a6",
    width: 1920, height: 1280,
    geometryNote: "Ridge only ~7% below the frame top (peak measured at 84‰); eave line ~25%. Plumes anchor at windows and eaves; a ridge-anchored plume carries OUT OF FRAME — the renderer never compresses a plume to fit headroom.",
  },
  {
    id: "base-2",
    label: "Base 2 — ranch with attached garage, clear",
    src: "/lab/scenes/smoke-base-2.webp",
    webpPin: "eee2a319744d158a39e36663b068b784154b38a2394221de96853cda7aee3782",
    sourcePin: "441129386b7f1a8096448d36d0fb5e4c8b5bdb412d8aee34f0ee8d8e3a7e4930",
    width: 1920, height: 1280,
    geometryNote: "Ridge headroom generous (~28% below frame top). The garage volume reads separate from the living volume at a glance — the separation S2-A/S2-B teach against.",
  },
  {
    id: "base-3",
    label: "Base 3 — strip commercial, clear",
    src: "/lab/scenes/smoke-base-3.webp",
    webpPin: "1d93c853165c34a51eabdf4a7fae3fead1edd26cf2fb4bcc11b2f4d82290481e",
    sourcePin: "9b69f769733f1456cf2d15d91af59db72fa90c6390a3c4527a2bb4a028b420fc",
    width: 1920, height: 1280,
    geometryNote: "~15% of frame above the parapet — workable; a high-volume column exiting frame is photographically honest for the class. Four storefront bays; rooftop HVAC behind the parapet.",
  },
];

/* ------------------------------ anchors --------------------------- */

/** An opening on a base plate, in fractions of frame width/height
 *  (grounding-measured on the native plates, Nov 11, 2026). */
export interface SmokePhotoAnchor {
  id: string;
  kind: "window" | "eave" | "garage-door" | "door-lite" | "glazing" | "roof-point" | "ridge-point";
  label: string;
  x: number; y: number; w: number; h: number;
  /** How the smoke shows at this anchor: "plume" issues outside
   *  the opening; "glass" banks/shows inside the glazing. */
  render: "plume" | "glass";
  /** Smoke-stained glazing (S2-B's signature, keyed in the record). */
  stain?: boolean;
}

const B1_WINDOWS: SmokePhotoAnchor[] = [
  { id: "b1-win-f2-l", kind: "window", label: "front upper window, left", x: 0.231, y: 0.341, w: 0.043, h: 0.137, render: "plume" },
  { id: "b1-win-f2-c", kind: "window", label: "front upper window, center", x: 0.336, y: 0.318, w: 0.051, h: 0.149, render: "plume" },
  { id: "b1-win-f2-r", kind: "window", label: "front upper window, right", x: 0.458, y: 0.295, w: 0.053, h: 0.156, render: "plume" },
  { id: "b1-win-s2-a", kind: "window", label: "side upper window, near", x: 0.606, y: 0.305, w: 0.031, h: 0.155, render: "plume" },
  { id: "b1-win-s2-b", kind: "window", label: "side upper window, mid", x: 0.702, y: 0.358, w: 0.023, h: 0.117, render: "plume" },
  { id: "b1-win-s2-c", kind: "window", label: "side upper window, far", x: 0.751, y: 0.386, w: 0.021, h: 0.124, render: "plume" },
  { id: "b1-eave-side", kind: "eave", label: "side eave line", x: 0.580, y: 0.290, w: 0.230, h: 0.020, render: "plume" },
];

/* ------------------------------ records --------------------------- */

export interface SmokePhotoRecord {
  id: string;
  title: string;
  plateId: SmokePhotoPlate["id"];
  /** The truth record, in the schema's own fields. exhaust/intake
   *  carry THIS record's anchor ids. */
  truth: SmokeTruth;
  anchors: SmokePhotoAnchor[];
  /** s6's signature carried at record level (SmokePreset.banking's
   *  home is the preset; a plate record carries its own flag). */
  banking?: boolean;
  /** The scored reads, as authored in the tranche. */
  reads: string[];
  /** The doctrine keying, as authored. */
  keying: string;
}

export const SMOKE_PHOTO_RECORDS_STAGED: SmokePhotoRecord[] = [
  {
    id: "S1-A",
    title: "S1-A — the early read (Base 1)",
    plateId: "base-1",
    truth: {
      volume: 1, velocityBand: 0, turbulence: "laminar", density: 0,
      color: "light-grey", neutralPlane: "none-showing",
      exhaust: ["b1-win-f2-c"], intake: [],
    },
    anchors: B1_WINDOWS.filter((a) => a.id === "b1-win-f2-c"),
    reads: [
      "The four attributes at their low bands",
      "The call — early or distant fire (ff1-025's lazy limb): the exhaust is small because the engine is small or far from this opening",
    ],
    keying: "ff1-025 (the four attributes; velocity's double report) · NFPA 1010 §6.3",
  },
  {
    id: "S1-B",
    title: "S1-B — the same house, involved (Base 1)",
    plateId: "base-1",
    truth: {
      volume: 3, velocityBand: 3, turbulence: "turbulent", density: 3,
      color: "black", neutralPlane: "none-showing",
      exhaust: ["b1-win-f2-l", "b1-win-f2-c", "b1-win-f2-r", "b1-win-s2-a", "b1-win-s2-b", "b1-win-s2-c", "b1-eave-side"],
      intake: [],
    },
    anchors: B1_WINDOWS,
    reads: [
      "Velocity's double report at full strength — hot, well-involved, close to these openings",
      "Volume against the structure (the column exceeds its openings)",
      "Density hiding the roofline",
    ],
    keying: "ff1-025 (velocity's double report at full strength) · NFPA 1010 §6.3",
  },
  {
    id: "S2-A",
    title: "S2-A — the garage read (Base 2)",
    plateId: "base-2",
    truth: {
      volume: 2, velocityBand: 1, turbulence: "laminar", density: 1,
      color: "grey-brown", neutralPlane: "none-showing",
      exhaust: ["b2-garage-door", "b2-eave-garage"], intake: [],
    },
    anchors: [
      { id: "b2-garage-door", kind: "garage-door", label: "garage door — smoke at its panel seams", x: 0.650, y: 0.440, w: 0.208, h: 0.220, render: "plume" },
      { id: "b2-eave-garage", kind: "eave", label: "garage eave line", x: 0.642, y: 0.375, w: 0.307, h: 0.027, render: "plume" },
    ],
    reads: [
      "The separation read — the fire is in the garage volume; the living volume is not yet showing",
      "The evidence: where smoke is AND where it is not",
      "The call: garage-origin tactics, the separation defended",
    ],
    keying: "ff1-025 · NFPA 1010 §6.3 · the plate's volume separation (CD gate read)",
  },
  {
    id: "S2-B",
    title: "S2-B — the signature (Base 2)",
    plateId: "base-2",
    truth: {
      volume: 2, velocityBand: 0, turbulence: "laminar", density: 3,
      color: "black", neutralPlane: "none-showing",
      exhaust: ["b2-win-living", "b2-door-lite"], intake: [],
    },
    anchors: [
      { id: "b2-win-living", kind: "window", label: "living picture window, smoke-stained", x: 0.377, y: 0.416, w: 0.199, h: 0.155, render: "glass", stain: true },
      { id: "b2-door-lite", kind: "door-lite", label: "front door lite, smoke-stained", x: 0.283, y: 0.442, w: 0.025, h: 0.033, render: "glass", stain: true },
    ],
    reads: [
      "The signature assembled from its parts — dense black smoke under pressure, little visible flame, smoke-stained windows, air drawn in",
      "The call — do not make the opening; any ventilation of this compartment is the coordinated form, never a lone entry (ff1-015's full form)",
    ],
    keying: "ff1-015 (the backdraft signature, keyed whole) · NFPA 1010 §6.3",
  },
  {
    id: "S3-A",
    title: "S3-A — the banked bay (Base 3)",
    plateId: "base-3",
    truth: {
      volume: 2, velocityBand: 0, turbulence: "laminar", density: 2,
      color: "dark-grey", neutralPlane: "low",
      exhaust: ["b3-bay-4"], intake: [],
    },
    anchors: [
      { id: "b3-bay-4", kind: "glazing", label: "Bay 4 storefront glazing", x: 0.536, y: 0.472, w: 0.228, h: 0.220, render: "glass" },
    ],
    banking: true,
    reads: [
      "The neutral plane read at the glass — a developed fire in THIS bay, its layer pushed low",
      "The bay isolation read (three clear bays bound the fire's compartment)",
      "The tenability inference under a low plane",
    ],
    keying: "Neutral-plane behavior at the glazing — NFPA 1010 §6.3 at chapter grain, ground: PLI's book read (the tranche's named ground)",
  },
  {
    id: "S3-B",
    title: "S3-B — the roof point (Base 3)",
    plateId: "base-3",
    truth: {
      volume: 2, velocityBand: 1, turbulence: "laminar", density: 1,
      color: "brown", neutralPlane: "none-showing",
      exhaust: ["b3-roof-bay3"], intake: [],
    },
    anchors: [
      { id: "b3-roof-bay3", kind: "roof-point", label: "roof point at the parapet, Bay 3 (HVAC landmark)", x: 0.411, y: 0.234, w: 0.030, h: 0.012, render: "plume" },
    ],
    reads: [
      "The anchor read — the plume's issue point locates the fire under that bay's roof deck",
      "The steady-flow band against S1-B's turbulence",
      "Color in company (brown confirming, never keying alone)",
    ],
    keying: "ff1-025 · NFPA 1010 §6.3",
  },
];

/* --------------------- renderer proofs (not stock) ---------------- */

/**
 * RENDERER PROOFS — proof-only records, NOT authored stock: they
 * key to no doctrine, teach nothing, and never serve. They exist
 * so the renderer's geometry laws are exercised where the authored
 * set does not reach — here, CD's Base 1 anchor qualification: a
 * ridge-anchored plume on a plate whose ridge sits ~7% below the
 * frame top must carry OUT OF FRAME at the truth's own cross-
 * section and rise, never compressed into the headroom band.
 */
export const SMOKE_PHOTO_PROOFS: SmokePhotoRecord[] = [
  {
    id: "PROOF-RIDGE-B1",
    title: "PROOF — ridge anchor, Base 1 (renderer proof, not stock)",
    plateId: "base-1",
    truth: {
      volume: 3, velocityBand: 3, turbulence: "turbulent", density: 2,
      color: "dark-grey", neutralPlane: "none-showing",
      exhaust: ["b1-ridge"], intake: [],
    },
    anchors: [
      { id: "b1-ridge", kind: "ridge-point", label: "ridge peak (measured 348‰, 84‰)", x: 0.333, y: 0.078, w: 0.030, h: 0.012, render: "plume" },
    ],
    reads: ["Renderer proof only — the plume exits the frame top at full cross-section; nothing is compressed to fit the ~7% headroom."],
    keying: "No doctrine — CD's Base 1 anchor qualification (gate read, Nov 11, 2026) exercised as geometry.",
  },
];

/** Neutral-plane keys the tranche carries, re-exported so a reader
 *  of this file sees the plane vocabulary in one place. */
export type { NeutralPlaneKey, SmokeColorKey };
