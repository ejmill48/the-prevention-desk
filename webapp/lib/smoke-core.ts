/**
 * Reading Smoke — the pure machinery (blueprint §3, Steps 1–3).
 * Seeded composition over the three axes (structure archetype ×
 * fire placement × smoke-truth preset, condition flags as
 * modifiers), the per-side render model, the filing fields, and
 * attribute scoring. Everything here is a pure function of the
 * seed: a scenario code reproduces the identical composition, so a
 * crew all runs the same fire and a re-test changes one axis.
 *
 * TRUTH CARRIAGE LAW (§3 Step 2): the composition RETURNS the
 * smoke-truth record; the renderer (components/SmokeScene.tsx)
 * derives every side's slice from that record through
 * smokePlume()/smokeSideOpenings(), and the filing fields
 * (smokeFields) key from the same record. Rendered attributes ==
 * recorded truth is machine-checked across the axis space in
 * scripts/smoke-audit.mjs.
 *
 * The flow-path derivation below is GENERATOR ARITHMETIC — the
 * construction that makes fixture reads true by construction. It
 * is not doctrine and prints nowhere as doctrine; authored
 * scenarios (Step 5) carry their own passed truths.
 */
import type { LabRadioField } from "./lab-data";
import { scoreTransmission } from "./lab-core";
import {
  SMOKE_ARCHETYPES, SMOKE_CONDITIONS, SMOKE_PALETTES, SMOKE_PLANE_ORDER, SMOKE_PRESETS,
  SMOKE_COLOR_ORDER,
  type NeutralPlaneKey, type SmokeArchetype, type SmokePlacement, type SmokePreset,
  type SmokeServedPhotoRecord, type SmokeSideId, type SmokeTruth,
} from "./smoke-data";

/* ------------------------- seeded RNG ----------------------------- */

/** FNV-1a over the seed string — the composition's identity. */
export function seedHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(a: number): () => number {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CODE_ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** A scenario code reproduces the composition (the studioEncode
 *  idiom): the code carries the FULL 32-bit seed hash — 7 base-31
 *  digits (31^7 > 2^32) + a 2-char check tail — so a crew typing
 *  the code composes the identical fire. */
export function smokeCode(seed: string): string {
  const h = seedHash(seed);
  let n = h, out = "";
  do { out = CODE_ALPHA[n % 31] + out; n = Math.floor(n / 31); } while (n > 0);
  while (out.length < 7) out = "A" + out;
  const tail = CODE_ALPHA[(h >>> 7) % 31] + CODE_ALPHA[(h >>> 13) % 31];
  return "RS-" + out + tail;
}

/** Decode a code back to its seed hash, or null when malformed or
 *  the check tail disagrees. composeFromHash(decoded) is then the
 *  identical composition smokeCode's seed produced — the audit
 *  proves the round-trip across the fixture set + a seed sweep. */
export function smokeHashFromCode(code: string): number | null {
  const m = /^RS-([A-Z2-9]{9})$/.exec(code.trim().toUpperCase());
  if (!m) return null;
  const body = m[1];
  let n = 0;
  for (let i = 0; i < 7; i++) {
    const d = CODE_ALPHA.indexOf(body[i]);
    if (d < 0) return null;
    n = n * 31 + d;
  }
  const tail = CODE_ALPHA[(n >>> 7) % 31] + CODE_ALPHA[(n >>> 13) % 31];
  return body.slice(7) === tail ? n : null;
}

/* --------------------------- structure ---------------------------- */

export interface SmokeOpening {
  id: string;
  side: SmokeSideId;
  kind: "door" | "window" | "garage";
  label: string;
  floor: number;
  /** ViewBox geometry (stage 400×300, ground line y=262). */
  x: number; y: number; w: number; h: number;
  /** Assigned by the composition: this opening's flow-path role. */
  role: "exhaust" | "intake" | "closed";
}

export const SMOKE_GROUND_Y = 262;
export const SMOKE_FLOOR_H = 78;

/** The archetype's openings, by arithmetic: the front door on the
 *  door side, the garage door where the archetype carries one, and
 *  a window grid per floor per side. Ids are stable: side + kind +
 *  floor + index (A-door, B-win-0-2, …). */
export function archetypeOpenings(arch: SmokeArchetype): SmokeOpening[] {
  const out: SmokeOpening[] = [];
  const bx = (400 - arch.width) / 2;
  const sides: SmokeSideId[] = ["A", "B", "C", "D"];
  for (const side of sides) {
    if (side === arch.doorSide) {
      out.push({
        id: `${side}-door`, side, kind: "door", label: "front door", floor: 0,
        x: bx + arch.width / 2 - 18, y: SMOKE_GROUND_Y - 76, w: 36, h: 76, role: "closed",
      });
    }
    if (arch.garageSide && side === arch.garageSide) {
      out.push({
        id: `${side}-garage`, side, kind: "garage", label: "garage door", floor: 0,
        x: bx + 26, y: SMOKE_GROUND_Y - 64, w: 74, h: 64, role: "closed",
      });
    }
    for (let f = 0; f < arch.floors; f++) {
      const top = SMOKE_GROUND_Y - (f + 1) * SMOKE_FLOOR_H;
      for (let i = 0; i < arch.windowsPerFloor; i++) {
        const cx = bx + ((i + 1) * arch.width) / (arch.windowsPerFloor + 1);
        out.push({
          id: `${side}-win-${f}-${i}`, side, kind: "window",
          label: f === 0 ? "window" : "upper window", floor: f,
          x: cx - 17, y: top + 18, w: 34, h: 44, role: "closed",
        });
      }
    }
  }
  return out;
}

/* -------------------------- composition --------------------------- */

export interface SmokeScenario {
  seedHash: number;
  code: string;
  archetype: SmokeArchetype;
  preset: SmokePreset;
  placement: SmokePlacement;
  condition: string;
  openings: SmokeOpening[];
  truth: SmokeTruth;
}

/** The neutral plane, by generator arithmetic on the preset:
 *  nothing showing has no plane; banking smoke sits at the floor;
 *  denser smoke rides lower; a hard push lifts the visible plane
 *  one step at medium density. Fixture arithmetic — Step 5's
 *  authored scenarios carry passed truths instead. */
export function deriveNeutralPlane(preset: SmokePreset): NeutralPlaneKey {
  if (preset.volume === 0) return "none-showing";
  if (preset.banking) return "at-floor";
  if (preset.density === 3) return "low";
  if (preset.density === 2) return preset.velocityBand >= 2 ? "mid" : "low";
  if (preset.density === 1) return preset.velocityBand >= 2 ? "mid" : "high";
  return "high";
}

export function composeFromHash(h: number): SmokeScenario {
  const rnd = mulberry32(h);
  const archetype = SMOKE_ARCHETYPES[Math.floor(rnd() * SMOKE_ARCHETYPES.length)];
  const preset = SMOKE_PRESETS[Math.floor(rnd() * SMOKE_PRESETS.length)];
  const placement = archetype.placements[Math.floor(rnd() * archetype.placements.length)];
  const condition = SMOKE_CONDITIONS[Math.floor(rnd() * SMOKE_CONDITIONS.length)];
  const openings = archetypeOpenings(archetype);

  /* Flow-path truth, by construction: exhaust = the fire side's
   * openings at or above the fire floor (nothing shows when the
   * volume is zero); intake = the front door, unless the door is
   * itself exhaust. */
  const exhaust: string[] = [];
  if (preset.volume > 0) {
    for (const o of openings) {
      if (o.side === placement.side && o.floor >= placement.floor) exhaust.push(o.id);
    }
  }
  const door = openings.find((o) => o.kind === "door");
  const intake: string[] =
    preset.volume > 0 && door && !exhaust.includes(door.id) ? [door.id] : [];
  for (const o of openings) {
    o.role = exhaust.includes(o.id) ? "exhaust" : intake.includes(o.id) ? "intake" : "closed";
  }

  const truth: SmokeTruth = {
    volume: preset.volume,
    velocityBand: preset.velocityBand,
    turbulence: preset.turbulence,
    density: preset.density,
    color: preset.color,
    neutralPlane: deriveNeutralPlane(preset),
    exhaust,
    intake,
  };
  return {
    seedHash: h,
    code: "", // filled by composeScenario; code-from-hash runs print their own
    archetype, preset, placement, condition, openings, truth,
  };
}

export function composeScenario(seed: string): SmokeScenario {
  const sc = composeFromHash(seedHash(seed));
  sc.code = smokeCode(seed);
  return sc;
}

/* ------------------------- render model --------------------------- */

/** Velocity as motion (§3 law): the band IS an animation rate.
 *  riseMs = one puff's rise duration; drift = horizontal push in
 *  viewBox units across the rise. */
export const SMOKE_VELOCITY: { riseMs: number; drift: number }[] = [
  { riseMs: 2600, drift: 4 },
  { riseMs: 1800, drift: 12 },
  { riseMs: 1150, drift: 26 },
  { riseMs: 700, drift: 44 },
];

/** Volume as footprint: puffs per exhaust opening + spread radius. */
export const SMOKE_VOLUME: { count: number; spread: number }[] = [
  { count: 0, spread: 0 },
  { count: 3, spread: 12 },
  { count: 5, spread: 26 },
  { count: 7, spread: 44 },
];

/** Density, redundantly encoded: opacity PLUS edge/texture
 *  degradation (dash) — the read survives without color vision. */
export const SMOKE_DENSITY: { opacity: number; dash: string }[] = [
  { opacity: 0.32, dash: "7 9" },
  { opacity: 0.52, dash: "4 6" },
  { opacity: 0.74, dash: "2 3" },
  { opacity: 0.94, dash: "none" },
];

export interface SmokePlume {
  riseMs: number;
  drift: number;
  count: number;
  spread: number;
  opacity: number;
  dash: string;
  color: string;
  edge: string;
  turbulent: boolean;
}

/** The plume parameters for a truth record — the ONLY channel
 *  between truth and renderer. */
export function smokePlume(truth: SmokeTruth): SmokePlume {
  const v = SMOKE_VELOCITY[truth.velocityBand];
  const vol = SMOKE_VOLUME[truth.volume];
  const den = SMOKE_DENSITY[truth.density];
  const pal = SMOKE_PALETTES[truth.color];
  return {
    riseMs: v.riseMs, drift: v.drift,
    count: vol.count, spread: vol.spread,
    opacity: den.opacity, dash: den.dash,
    color: pal.core, edge: pal.edge,
    turbulent: truth.turbulence === "turbulent",
  };
}

/** The fraction of an opening's height the smoke occupies from the
 *  top, by neutral-plane truth; null when no plane shows. */
export function planeFraction(plane: NeutralPlaneKey): number | null {
  switch (plane) {
    case "high": return 0.32;
    case "mid": return 0.55;
    case "low": return 0.8;
    case "at-floor": return 1;
    case "none-showing": return null;
  }
}

export function smokeSideOpenings(sc: SmokeScenario, side: SmokeSideId): SmokeOpening[] {
  return sc.openings.filter((o) => o.side === side);
}

/* ----------------- photographic render model --------------------- */
/* The rebuild's derivation (CD's plume specification, Nov 11,
 * 2026): the SAME truth record, rendered on a photographic base
 * plate. smokePlume() above stays the drawn kind's channel; this
 * extension adds the plate-space quantities the photo renderer
 * (components/SmokePhotoScene.tsx) needs — and nothing else. The
 * laws carry over whole: the plume derives from the truth record
 * and from nothing else; velocity is motion (riseMs + drift ride
 * the shared SMOKE_VELOCITY table); density is redundantly encoded
 * (opacity + edge dash from SMOKE_DENSITY, plus texture loss —
 * dense smoke loses its internal detail, thin smoke breaks up).
 *
 * GEOMETRY LAW (CD's Base 1 anchor qualification): plume size and
 * rise derive from the truth and the anchor ONLY — never from the
 * headroom above the anchor. A plume whose rise crosses the frame
 * top exits the frame at full cross-section; the frame clips it.
 * Nothing in this model knows the plate's ridge height. */

/** Volume as cross-section: the plume column's width at the
 *  anchor, as a multiple of the anchor's own width (a wisp from
 *  one window vs a column wider than the opening are different
 *  volumes, visibly). Wide sources (eaves, garage doors) spread
 *  their puffs along the anchor instead — the component caps the
 *  per-puff width so a wide anchor reads as a wide SOURCE, not a
 *  single balloon. */
export const SMOKE_PHOTO_WIDTH: number[] = [0, 0.9, 1.7, 2.8];

/** Rise distance per velocity band, in thousandths of frame
 *  height, one puff's travel over its rise cycle. Band 3 travels
 *  nearly the full frame height — from a high anchor it exits the
 *  frame, by the geometry law above. */
export const SMOKE_PHOTO_RISE: number[] = [240, 430, 680, 920];

/** Drift per velocity band, in thousandths of frame width across
 *  the rise — the plume's drift direction agrees with its band
 *  (the flow path's exhaust limb). Turbulent puffs alternate sign
 *  in the component (the churn), as in the drawn kind. */
export const SMOKE_PHOTO_DRIFT: number[] = [8, 22, 44, 72];

export interface SmokePhotoPlume {
  /** The drawn kind's channel, carried whole (riseMs · drift ·
   *  count · spread · opacity · dash · palette · turbulence). */
  base: SmokePlume;
  /** Plume column width at the anchor × the anchor's width. */
  widthFactor: number;
  /** One puff's rise travel, ‰ of frame height. */
  riseMille: number;
  /** Horizontal push across the rise, ‰ of frame width. */
  driftMille: number;
  /** End-of-rise scale: laminar streams stretch gently;
   *  turbulent flow mushrooms. */
  grow: number;
  /** Internal-detail loss, 0..1 by density: as density climbs
   *  the plume's own texture erases (density's third channel,
   *  after opacity + edge dash) — carried into the renderer as
   *  the gradient core fraction below. */
  textureLoss: number;
  /** The plume gradient's solid-core fraction, 0.30..0.75 by
   *  density: thin smoke is mostly falloff (a wisp — the
   *  structure reads through it and its edge dissolves); dense
   *  smoke carries a wide solid core (a mass — its silhouette
   *  reads against the sky and nothing shows through it). The
   *  falloff, not a filter, is the edge: soft-edged at every
   *  band, photographic, and cheap to raster. */
  coreFrac: number;
}

/** The photo plume parameters for a truth record — the ONLY
 *  channel between truth and the photographic renderer. */
export function smokePhotoPlume(truth: SmokeTruth): SmokePhotoPlume {
  const base = smokePlume(truth);
  return {
    base,
    widthFactor: SMOKE_PHOTO_WIDTH[truth.volume],
    riseMille: SMOKE_PHOTO_RISE[truth.velocityBand],
    driftMille: SMOKE_PHOTO_DRIFT[truth.velocityBand],
    grow: truth.turbulence === "turbulent" ? 2.3 : 1.55,
    textureLoss: truth.density / 3,
    coreFrac: 0.3 + (truth.density / 3) * 0.45,
  };
}

/** THE BANKED PANE, RE-KEYED TO THE TRUTH (Division's conform
 *  rider, Nov 12, 2026 — executed at the stock load). `banking`
 *  is a SmokePreset-layer shorthand (s6's signature: buoyant
 *  smoke losing its lift, banking down) — never a SmokeTruth
 *  field. The staged tranche carried it as a record-level flag,
 *  and the proof renderer keyed two behaviors on it: the glass
 *  layer's creep down inside the pane, and the record's
 *  exclusion from the dense-glass cure branch. The flag does
 *  not enter the served type; the behavior keys instead on the
 *  truth the record itself carries — a LOW neutral plane at a
 *  GLASS exhaust with NO intake: the layer has lost its lift
 *  and banks down behind the glazing because nothing draws air
 *  in beneath it. Census over Tranche 1 (machine-checked in
 *  scripts/smoke-audit.mjs against the staged flag): S3-A is
 *  the tranche's only record meeting the conjunction — exactly
 *  the record the flag marked — so the re-key changes no
 *  rendered result. */
export function smokePhotoBankedPane(truth: SmokeTruth, glassExhaust: boolean): boolean {
  return glassExhaust && truth.neutralPlane === "low" && truth.intake.length === 0;
}

/* ------------------------- filing fields -------------------------- */

export const SMOKE_VOLUME_OPTIONS = [
  "Nothing showing",
  "Light — a wisp, or one opening showing",
  "Moderate — several openings, a defined plume",
  "Heavy — most openings showing, the plume dominating the building",
];
export const SMOKE_VELOCITY_OPTIONS = [
  "Lazy — drifts, hangs, barely rises",
  "Steady — a working push",
  "Pushing — fast and pressurized",
  "Violent — blasting out of the openings",
];
export const SMOKE_TURBULENCE_OPTIONS = [
  "Laminar — smooth, layered, streaming",
  "Turbulent — churning, boiling, rolling",
];
export const SMOKE_DENSITY_OPTIONS = [
  "Thin — the building reads clearly through it",
  "Medium — shapes soften behind it",
  "Dense — the building is partly erased behind it",
  "Very dense — nothing reads behind it",
];
export const SMOKE_PLANE_OPTIONS = [
  "High in the opening — smoke in the top third only",
  "Mid-opening",
  "Low — smoke fills most of the opening",
  "At the floor — banking to the ground",
  "None showing — no plane to read",
];

/** The six attribute fields, keyed from a truth record alone —
 *  the shared construction both filing sets build on (the drawn
 *  kind's composed scenarios and the seated photographic
 *  records), so the two can never drift apart: the axes agree
 *  because they are the same axes. */
function smokeAttributeFields(t: SmokeTruth): LabRadioField[] {
  return [
    { id: "volume", element: "Volume", label: "Volume — how much smoke is showing", options: SMOKE_VOLUME_OPTIONS, truth: t.volume },
    { id: "velocity", element: "Velocity", label: "Velocity — how fast it moves (watch the motion)", options: SMOKE_VELOCITY_OPTIONS, truth: t.velocityBand },
    { id: "turbulence", element: "Flow character", label: "Flow character — the roll of it", options: SMOKE_TURBULENCE_OPTIONS, truth: t.turbulence === "turbulent" ? 1 : 0 },
    { id: "density", element: "Density", label: "Density — how much it erases", options: SMOKE_DENSITY_OPTIONS, truth: t.density },
    { id: "color", element: "Color", label: "Color", options: SMOKE_COLOR_ORDER.map((c) => SMOKE_PALETTES[c].label), truth: SMOKE_COLOR_ORDER.indexOf(t.color) },
    { id: "plane", element: "Neutral plane", label: "Neutral plane — where it sits in the opening", options: SMOKE_PLANE_OPTIONS, truth: SMOKE_PLANE_ORDER.indexOf(t.neutralPlane) },
  ];
}

/**
 * The filing fields, in the certified order (Form C): the smoke
 * read first — the four attributes as separate fields, the
 * flow-path call — keyed from the SAME truth record the renderer
 * derives from. The size-up fields ride after these in the player
 * (the scenario's own fields), then the free-text report.
 */
export function smokeFields(sc: SmokeScenario): LabRadioField[] {
  const openingOptions = sc.openings.map((o) => `Side ${o.side} — ${o.label}`);
  const idxOf = (ids: string[]) =>
    ids.map((id) => sc.openings.findIndex((o) => o.id === id)).filter((i) => i >= 0);
  const exhaustIdx = idxOf(sc.truth.exhaust);
  const intakeIdx = idxOf(sc.truth.intake);
  return [
    ...smokeAttributeFields(sc.truth),
    {
      id: "exhaust", element: "Exhaust openings", label: "Flow path — exhaust: smoke leaving (mark all)",
      options: [...openingOptions, "Nothing showing at any opening"], multi: true,
      truth: exhaustIdx.length ? exhaustIdx : [openingOptions.length],
    },
    {
      id: "intake", element: "Intake openings", label: "Flow path — intake: air entering (mark all)",
      options: [...openingOptions, "No intake opening identified"], multi: true,
      truth: intakeIdx.length ? intakeIdx : [openingOptions.length],
    },
  ];
}

/* ----------------- photographic filing fields ------------------- */
/* THE ASSESSMENT PHASE (Step 6 — opened at the gate's completion,
 * Nov 12, 2026): the scored read for a SEATED photographic
 * record, keyed to the record itself. The drawn kind files
 * against a composed scenario (smokeFields above); a seated
 * record carries no composition — it carries its own passed
 * truth + its own anchors — so its fields key from the record:
 * the six attribute fields are the shared construction over the
 * record's truth, and the flow-path fields offer the record's
 * anchors by their labels (every exhaust/intake id the truth
 * names stands in the record's anchor list — machine-checked
 * in scripts/smoke-audit.mjs). Scoring is smokeScore,
 * unchanged: the same three readout classes, the same cues. */
export function smokePhotoFields(record: SmokeServedPhotoRecord): LabRadioField[] {
  const anchorOptions = record.anchors.map((a) => a.label);
  const idxOf = (ids: string[]) =>
    ids.map((id) => record.anchors.findIndex((a) => a.id === id)).filter((i) => i >= 0);
  const exhaustIdx = idxOf(record.truth.exhaust);
  const intakeIdx = idxOf(record.truth.intake);
  return [
    ...smokeAttributeFields(record.truth),
    {
      id: "exhaust", element: "Exhaust openings", label: "Flow path — exhaust: smoke leaving (mark all)",
      options: [...anchorOptions, "Nothing showing at any opening"], multi: true,
      truth: exhaustIdx.length ? exhaustIdx : [anchorOptions.length],
    },
    {
      id: "intake", element: "Intake openings", label: "Flow path — intake: air entering (mark all)",
      options: [...anchorOptions, "No intake opening identified"], multi: true,
      truth: intakeIdx.length ? intakeIdx : [anchorOptions.length],
    },
  ];
}

/* ---------------------------- scoring ----------------------------- */

/** Cue types (§3): a miss queues by CUE, not just by element, and
 *  the re-test changes archetype — the queue tag is the cue. */
export const SMOKE_CUES: Record<string, string> = {
  volume: "volume",
  velocity: "velocity",
  turbulence: "flow-character",
  density: "density",
  color: "color",
  plane: "neutral-plane",
  exhaust: "flow-path",
  intake: "flow-path",
  construction: "size-up",
  occupancy: "size-up",
  lifehazard: "size-up",
  conditions: "size-up",
};

export interface SmokeElementScore {
  fieldId: string;
  name: string;
  state: "hit" | "wrong" | "missed";
  cue: string;
}

/** Score a filing against the carried truth, in the chassis's
 *  three readout classes (scoreTransmission's arithmetic, with the
 *  field ids + cue types carried through). */
export function smokeScore(
  fields: LabRadioField[],
  fieldAns: Record<string, number | number[] | null>,
): { elements: SmokeElementScore[]; hit: number; total: number; missedCues: string[] } {
  const res = scoreTransmission(fields, fieldAns);
  const elements: SmokeElementScore[] = res.elements.map((e, i) => ({
    fieldId: fields[i].id,
    name: e.name,
    state: e.state,
    cue: SMOKE_CUES[fields[i].id] ?? "size-up",
  }));
  const missedCues = [...new Set(elements.filter((e) => e.state !== "hit").map((e) => e.cue))];
  return { elements, hit: res.hit, total: res.total, missedCues };
}

/** The model reveal's truth lines — the record restated, generated
 *  from the same record the student read (never authored prose). */
export function smokeModelLines(sc: SmokeScenario): string[] {
  const t = sc.truth;
  const name = (id: string) => {
    const o = sc.openings.find((x) => x.id === id);
    return o ? `Side ${o.side} — ${o.label}` : id;
  };
  return [
    `Volume: ${SMOKE_VOLUME_OPTIONS[t.volume]}`,
    `Velocity: ${SMOKE_VELOCITY_OPTIONS[t.velocityBand]} · Flow character: ${SMOKE_TURBULENCE_OPTIONS[t.turbulence === "turbulent" ? 1 : 0]}`,
    `Density: ${SMOKE_DENSITY_OPTIONS[t.density]} · Color: ${SMOKE_PALETTES[t.color].label}`,
    `Neutral plane: ${SMOKE_PLANE_OPTIONS[SMOKE_PLANE_ORDER.indexOf(t.neutralPlane)]}`,
    `Exhaust: ${t.exhaust.length ? t.exhaust.map(name).join(" · ") : "nothing showing"} · Intake: ${t.intake.length ? t.intake.map(name).join(" · ") : "none identified"}`,
    `The fire's room (the generator's placement — the reveal, never told on the walk): ${sc.placement.room}, Side ${sc.placement.side}${sc.placement.floor ? ", upper floor" : ""} · Conditions: ${sc.condition}`,
  ];
}

/** The model reveal for a seated photographic record — its truth
 *  restated, generated from the record itself (never authored
 *  prose): the attribute lines name the record's own bands, and
 *  the flow-path line names its exhaust/intake anchors by their
 *  labels. (No placement line: a seated record carries no
 *  generator placement to reveal.) */
export function smokePhotoModelLines(record: SmokeServedPhotoRecord): string[] {
  const t = record.truth;
  const name = (id: string) => {
    const a = record.anchors.find((x) => x.id === id);
    return a ? a.label : id;
  };
  return [
    `Volume: ${SMOKE_VOLUME_OPTIONS[t.volume]}`,
    `Velocity: ${SMOKE_VELOCITY_OPTIONS[t.velocityBand]} · Flow character: ${SMOKE_TURBULENCE_OPTIONS[t.turbulence === "turbulent" ? 1 : 0]}`,
    `Density: ${SMOKE_DENSITY_OPTIONS[t.density]} · Color: ${SMOKE_PALETTES[t.color].label}`,
    `Neutral plane: ${SMOKE_PLANE_OPTIONS[SMOKE_PLANE_ORDER.indexOf(t.neutralPlane)]}`,
    `Exhaust: ${t.exhaust.length ? t.exhaust.map(name).join(" · ") : "nothing showing"} · Intake: ${t.intake.length ? t.intake.map(name).join(" · ") : "none identified"}`,
  ];
}

/* ------------------------- local records -------------------------- */

/** pd_smoke_v1 store (the tic-core store idiom): per-scenario
 *  round stats + the cumulative missed-cue counts the re-test
 *  surfacing reads. Local only — the server sees telemetry events
 *  and nothing else (no score table). */
export interface SmokeRoundStat {
  date: string;
  roundsDone: number;
  streak: number;
  cleared: boolean;
  bestStreak: number;
  lastAccuracy: number;
  lastPace: number | null;
  cuesMissed: Record<string, number>;
}

export const SMOKE_EMPTY_STAT: SmokeRoundStat = {
  date: "", roundsDone: 0, streak: 0, cleared: false, bestStreak: 0,
  lastAccuracy: 0, lastPace: null, cuesMissed: {},
};

export interface SmokeStore {
  rounds: Record<string, SmokeRoundStat>;
  drillClean: boolean;
}
