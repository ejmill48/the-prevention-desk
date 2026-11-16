/**
 * "Read the Imager" — THERMAL TREATMENT PIPELINE core (Scene Rebuild,
 * Nov 11, 2026). Pure, deterministic, side-effect-free — the
 * lib/tic-core.ts idiom: the runner (scripts/tic-treatment.mjs) owns
 * rasterization and files; everything here is a function of its
 * inputs, so a record always treats to the same composite.
 *
 * THE RULE OF RECORD (CD gate read, Nov 11, 2026 — the form passes;
 * production heat follows it or the composite fails CD's
 * per-composite gate and PLI's fact limb alike):
 *
 *   Heat fields render from each scene's TRUTH RECORD — heat
 *   sources, bodies, and flow paths as DATA over the geometry —
 *   never derived from a photographic base's luminance. Luminance
 *   is not data. CD's form proof (4f39a2c2…) follows brightness only
 *   because it proves FORM (palette · sensor resolution · geometry
 *   registration); its method is a named form-proof limit, never a
 *   production form.
 *
 * THE FORM (CD's script of record, build_thermal_proof.py, gated by
 * QA's G-1 cold read + CD's gate read):
 *   - Palette: the iron ramp below, total — no photographic color
 *     survives a treated composite.
 *   - Resolution: sensor-level, never photo-sharp — a field renders
 *     at its sensor grid (the scene's native viewBox resolution; the
 *     photographic base at 640 px wide) and upscales soft to display.
 *   - Grain: gaussian, sigma 5/255, seeded deterministically per
 *     composite so a render is reproducible byte-for-byte.
 *   - Registration: geometry never moves — the treatment changes
 *     values, not positions.
 *
 * WHAT A TRUTH RECORD IS (lib/tic-data.ts): a TicSceneDef's entities
 * — each an SVG `shape` in the scene's viewBox space carrying a
 * scene-relative `intensity` (Core §2.1) and a `role` (fire/hazard =
 * heat sources · victim = bodies · layer = the thermal layer/flow
 * band · structure/container/nuisance as authored). The field this
 * module builds paints entities in array order, exactly as
 * components/TicScene.tsx paints them, with the layer entity drawn
 * as the band rect per that component's own convention — one field,
 * two renderers, no drift.
 *
 * THE PHOTO-PLACEMENT CONTRACT (below): placing a record over a
 * photographic base needs geometry the loaded records do not carry —
 * entity shapes live in each scene's own drawn viewBox, and a base
 * plate is a different room. A conforming record (Division, on
 * PLI/QA placement findings) supplies PLACEMENT ONLY — an entity's
 * outline in the plate's pixel space. Intensity always comes from
 * the scene's own record. Placement says where; the record says how
 * hot; nothing in the chain reads the photograph's brightness.
 */
import type { TicSceneDef } from "./tic-data";

/* ------------------------- the iron ramp --------------------------- */

/** CD's iron-bow stops of record (build_thermal_proof.py): rendered
 *  intensity 0..1 → RGB. Total: every treated pixel takes its color
 *  from this ramp and nowhere else. */
export const TIC_TREATMENT_IRON_STOPS: [number, [number, number, number]][] = [
  [0.0, [0, 0, 0]],
  [0.18, [38, 0, 64]],
  [0.36, [110, 0, 90]],
  [0.52, [196, 28, 44]],
  [0.68, [240, 110, 20]],
  [0.82, [250, 190, 40]],
  [0.93, [255, 240, 170]],
  [1.0, [255, 255, 255]],
];

export function treatmentIronColor(v: number): [number, number, number] {
  const t = v < 0 ? 0 : v > 1 ? 1 : v;
  for (let i = 1; i < TIC_TREATMENT_IRON_STOPS.length; i++) {
    const [hi, hc] = TIC_TREATMENT_IRON_STOPS[i];
    if (t <= hi) {
      const [lo, lc] = TIC_TREATMENT_IRON_STOPS[i - 1];
      const f = hi === lo ? 0 : (t - lo) / (hi - lo);
      return [
        Math.round(lc[0] + (hc[0] - lc[0]) * f),
        Math.round(lc[1] + (hc[1] - lc[1]) * f),
        Math.round(lc[2] + (hc[2] - lc[2]) * f),
      ];
    }
  }
  return [255, 255, 255];
}

/* --------------------------- sensor form --------------------------- */

/** Sensor grids of record. A field scene's sensor grid is its native
 *  viewBox resolution (a 400×300 field is already sensor-coarse);
 *  the photographic base treats at 640 px wide (CD's script of
 *  record on the 1920×1280 plate). Display upscale is soft (bilinear)
 *  in both cases — the treatment must not stay photo-sharp. */
export const TIC_SENSOR = {
  /** Display upscale factor for field composites (sensor → display). */
  fieldDisplayScale: 3,
  /** Sensor width for a photographic base plate, px. */
  photoSensorWidth: 640,
  /** Instrument grain: gaussian sigma on the 0..255 scale (CD: 5). */
  grainSigma: 5,
} as const;

/* ----------------- deterministic grain (seeded) -------------------- */

/** FNV-1a hash of a composite's identity — the grain seed derives
 *  from WHAT is rendered, never from when, so renders reproduce. */
export function treatmentSeed(identity: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < identity.length; i++) {
    h ^= identity.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 — small deterministic PRNG for the grain field. */
export function treatmentRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One gaussian sample (Box–Muller over the seeded stream). */
export function treatmentGaussian(rng: () => number): number {
  const u = Math.max(rng(), 1e-12);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* ------------- the truth record → intensity field (SVG) ------------ */

export interface TicFieldShape {
  entityId: string;
  role: string;
  /** SVG path in the field's viewBox space. */
  shape: string;
  /** 0..1, scene-relative — FROM THE RECORD, never measured. */
  intensity: number;
}

export function parseFieldVb(vb: string): { x: number; y: number; w: number; h: number } {
  const [x, y, w, h] = vb.split(/\s+/).map(Number);
  return { x: x || 0, y: y || 0, w: w || 400, h: h || 300 };
}

/** The scene's field shapes in paint order — TicScene.tsx's own
 *  convention, shared so the treated composite and the live field
 *  render can never disagree about the field: entities paint in
 *  array order; the layer entity is NOT painted by its marker shape
 *  — the band is drawn as a rect whose height is data (the layer
 *  shape's V extent on a static render; the sweep clock's
 *  startHeight fraction where the scene carries a clock). */
export function fieldShapes(scene: TicSceneDef): TicFieldShape[] {
  const full = parseFieldVb(scene.vb);
  const out: TicFieldShape[] = [];
  for (const e of scene.entities) {
    if (e.role !== "layer") {
      out.push({ entityId: e.id, role: e.role, shape: e.shape, intensity: e.intensity });
    }
  }
  const layerEntity = scene.entities.find((e) => e.role === "layer");
  if (layerEntity) {
    let bandH = 0;
    if (scene.layer) {
      bandH = scene.layer.startHeight * full.h;
    } else {
      const m = /V(\d+(?:\.\d+)?)/.exec(layerEntity.shape);
      bandH = m ? Number(m[1]) : 0;
    }
    if (bandH > 0) {
      out.push({
        entityId: layerEntity.id,
        role: "layer",
        shape: `M${full.x} ${full.y} H${full.x + full.w} V${full.y + bandH} H${full.x} Z`,
        intensity: layerEntity.intensity,
      });
    }
  }
  return out;
}

function grayHex(intensity: number): string {
  const g = Math.round((intensity < 0 ? 0 : intensity > 1 ? 1 : intensity) * 255);
  const h = g.toString(16).padStart(2, "0");
  return `#${h}${h}${h}`;
}

/** A grayscale SVG document of the field: every shape filled at its
 *  record intensity. Rasterizing this document IS sampling the truth
 *  record — the raster's gray value at any point is the intensity of
 *  the topmost record entity covering it, by construction. */
export function fieldSvg(shapes: TicFieldShape[], vb: string): string {
  const { x, y, w, h } = parseFieldVb(vb);
  const paths = shapes
    .map((s) => `<path d="${s.shape}" fill="${grayHex(s.intensity)}" data-entity="${s.entityId}"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${paths}</svg>`;
}

/** A scene's own field, in its own viewBox space. */
export function sceneFieldSvg(scene: TicSceneDef): string {
  return fieldSvg(fieldShapes(scene), scene.vb);
}

/* ---------------- the photo-placement contract --------------------- */

/** One placement: an entity's outline in a base plate's native pixel
 *  space. GEOMETRY ONLY — a placement carries no intensity, no
 *  color, no heat claim of any kind. */
export interface TicPhotoPlacement {
  entityId: string;
  /** SVG path in the base plate's pixel space. */
  shape: string;
}

/** A conforming record for one base plate: the plate it registers
 *  to, and where each of a scene's entities stands in it. Supplied
 *  by Division on PLI/QA placement findings; absent from the loaded
 *  stock today (the build record names the gap). */
export interface TicPhotoRecord {
  /** Base plate identity (custody filename). */
  basePlate: string;
  /** The plate's sha256 pin the placements were measured against. */
  basePin: string;
  plateWidth: number;
  plateHeight: number;
  placements: TicPhotoPlacement[];
}

/** The field over a photographic base: shapes from the placements,
 *  intensities looked up from the SCENE'S OWN RECORD by entity id.
 *  A placement naming an entity the record does not carry is dropped
 *  and reported (returned in `missing`), never estimated. */
export function photoFieldShapes(
  scene: TicSceneDef,
  record: TicPhotoRecord,
): { shapes: TicFieldShape[]; missing: string[] } {
  const byId = new Map(scene.entities.map((e) => [e.id, e]));
  const shapes: TicFieldShape[] = [];
  const missing: string[] = [];
  for (const p of record.placements) {
    const e = byId.get(p.entityId);
    if (!e) {
      missing.push(p.entityId);
      continue;
    }
    shapes.push({ entityId: e.id, role: e.role, shape: p.shape, intensity: e.intensity });
  }
  return { shapes, missing };
}

export function photoFieldSvg(scene: TicSceneDef, record: TicPhotoRecord): string {
  const { shapes } = photoFieldShapes(scene, record);
  return fieldSvg(shapes, `0 0 ${record.plateWidth} ${record.plateHeight}`);
}
