/**
 * "Read the Imager" — THERMAL TREATMENT PIPELINE runner (Scene
 * Rebuild, Nov 11, 2026). Renders treated composites from truth
 * records (lib/tic-data.ts + lib/tic-data-step6-staged.ts) through
 * the treatment core (lib/tic-treatment.ts) and custodies them for
 * CD's per-composite gate + PLI's fact limb.
 *
 * THE LAW (CD gate read, Nov 11, 2026): heat renders from the truth
 * record — sources, bodies, flow paths as data — NEVER from a
 * photographic base's luminance. This runner proves the law three
 * ways, and exits non-zero if any proof fails:
 *   1. TRACEABILITY — every composite's heat is sampled back inside
 *      each record entity's VISIBLE region (per-shape masks in paint
 *      order) and must recover the record's own intensity; tap-centre
 *      samples ride alongside. A composite whose heat cannot be
 *      traced to record fields is a FAIL, reported, not smoothed.
 *   2. NEGATIVE PROOF — the same canvas treated two ways: from the
 *      record, and from the photographic base's luminance (CD's
 *      form-proof method). The two fields must demonstrably differ,
 *      at named points and across the whole canvas.
 *   3. FORM AGREEMENT — the pipeline's treatment of the base plate
 *      (FORM ONLY — the geometry layer, luminance-mapped exactly as
 *      CD's gated form proof) is compared against CD's proof
 *      4f39a2c2… and the agreement measured, not asserted.
 *
 * Pins are asserted before a byte renders; a pin mismatch stops the
 * run. Composites custody at ~/workspace/tmp-build/tic-shots/ with a
 * proof-manifest.json naming every composite's truth record.
 *
 * Usage: node scripts/tic-treatment.mjs
 */
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const webapp = resolve(here, "..");
const goalRoot = resolve(webapp, "..");
const require = createRequire(join(webapp, "package.json"));
const ts = require("typescript");
const sharp = require("sharp");

const SHOTS = join(homedir(), "workspace/tmp-build/tic-shots");
mkdirSync(SHOTS, { recursive: true });

/* --------------------------- pin assertions ------------------------ */

const PINS = [
  {
    name: "Imager Base Plate 1 (photographic base)",
    path: join(goalRoot, "files/brand/scene-rebuilds-2026-11-11/Imager Base Plate 1 - Living Room, Photo Base (CD) - 2026-11-11.png"),
    pin: "a3b36397dfad342c05d1f9a4ac44540753daaeb14b5ffd45bc7d8d50940f7c4c",
  },
  {
    name: "CD Treatment Proof 1 (form proof — luminance method, form only)",
    path: join(goalRoot, "files/brand/scene-rebuilds-2026-11-11/Imager Treatment Proof 1 - Living Room, Thermal Form (CD) - 2026-11-11.png"),
    pin: "4f39a2c27d1a97735f3d6326769b7934c99ba8b6cbd8e430dade42ef5cbbd1a2",
  },
  {
    name: "lib/tic-data.ts",
    path: join(webapp, "lib/tic-data.ts"),
    pin: "df168f61ffcafda88dfdf858fd3e10163549d0882d78051f1b0a42652709ea31",
  },
  {
    name: "lib/tic-data-step6-staged.ts",
    path: join(webapp, "lib/tic-data-step6-staged.ts"),
    pin: "979a404877b049700d7b5ce259e8ae93ee816541d2d334fcd0df8569417c3516",
  },
];

function sha256(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

let failed = false;
const pinResults = [];
for (const p of PINS) {
  const actual = sha256(p.path);
  const ok = actual === p.pin;
  if (!ok) failed = true;
  pinResults.push({ name: p.name, pin: p.pin, actual, ok });
  console.log(`PIN ${ok ? "OK  " : "FAIL"} ${p.name} ${actual.slice(0, 8)}…`);
}
if (failed) {
  console.error("Pin assertion failed — refusing to render against unasserted inputs.");
  process.exit(1);
}
const treatmentPin = sha256(join(webapp, "lib/tic-treatment.ts"));
console.log(`PIN self lib/tic-treatment.ts ${treatmentPin.slice(0, 8)}… (pin of this build, for the record)`);

/* ------------------------------ load TS ---------------------------- */

function loadTs(absPath, fakeRequire) {
  const src = readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: absPath,
  });
  const mod = { exports: {} };
  new Function("module", "exports", "require", outputText)(mod, mod.exports, fakeRequire || require);
  return mod.exports;
}

const staged = loadTs(join(webapp, "lib/tic-data-step6-staged.ts"), () => ({}));
const ticData = loadTs(join(webapp, "lib/tic-data.ts"), (id) =>
  id === "./tic-data-step6-staged" ? staged : {});
const treat = loadTs(join(webapp, "lib/tic-treatment.ts"), () => ({}));

const SET = ticData.TIC_SET;
console.log(`Loaded: ${SET.scenes.length} authored scenes · ${SET.items.length} items · ${SET.fixtures.scenes.length} fixture scenes`);

/* --------------------------- render helpers ------------------------ */

/** Rasterize a field SVG at its native viewBox size → float field. */
async function rasterizeField(svg, w, h) {
  const { data, info } = await sharp(Buffer.from(svg))
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.width !== w || info.height !== h) {
    throw new Error(`raster size ${info.width}×${info.height} ≠ field ${w}×${h}`);
  }
  const field = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) field[i] = data[i] / 255;
  return field;
}

/** Sample a field at a viewBox point (3×3 mean — antialias-safe). */
function sampleAt(field, w, h, vb, px, py) {
  const cx = Math.round(px - vb.x);
  const cy = Math.round(py - vb.y);
  let sum = 0;
  let n = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const x = cx + dx;
      const y = cy + dy;
      if (x >= 0 && x < w && y >= 0 && y < h) {
        sum += field[y * w + x];
        n++;
      }
    }
  }
  return n ? sum / n : NaN;
}

/** Treat a float field: iron LUT at sensor size → soft upscale →
 *  seeded instrument grain at display size → PNG file. `exact` pins
 *  the display dimensions (the base plate's own size) when the
 *  scale factor would round a pixel off. */
async function treatField(field, w, h, scale, seedIdentity, outPath, exact) {
  const rgb = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const [r, g, b] = treat.treatmentIronColor(field[i]);
    rgb[i * 3] = r;
    rgb[i * 3 + 1] = g;
    rgb[i * 3 + 2] = b;
  }
  const dw = exact ? exact.w : w * scale;
  const dh = exact ? exact.h : h * scale;
  const { data } = await sharp(rgb, { raw: { width: w, height: h, channels: 3 } })
    .resize(dw, dh, { kernel: "linear" })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rng = treat.treatmentRng(treat.treatmentSeed(seedIdentity));
  const out = Buffer.alloc(data.length);
  for (let p = 0; p < dw * dh; p++) {
    const noise = treat.treatmentGaussian(rng) * treat.TIC_SENSOR.grainSigma;
    for (let c = 0; c < 3; c++) {
      const v = data[p * 3 + c] + noise;
      out[p * 3 + c] = v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
    }
  }
  await sharp(out, { raw: { width: dw, height: dh, channels: 3 } }).png().toFile(outPath);
  return { width: dw, height: dh };
}

/* --------------------- proof band: record renders ------------------ */

const composites = [];
const traceFailures = [];

/** Rasterize ONE field shape alone (white on black) → coverage mask.
 *  Painting the masks in field order builds a topmost-shape index:
 *  the visible region of a shape is exactly where it is topmost. */
async function rasterizeMask(shape, vb) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${vb.w}" height="${vb.h}" viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}"><path d="${shape}" fill="#ffffff"/></svg>`;
  const { data } = await sharp(Buffer.from(svg))
    .flatten({ background: "#000000" })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return data;
}

async function renderScene(scene, kind) {
  const vb = treat.parseFieldVb(scene.vb);
  const shapes = treat.fieldShapes(scene);
  const svg = treat.sceneFieldSvg(scene);
  const field = await rasterizeField(svg, vb.w, vb.h);
  // Traceability, whole-record: build the topmost-shape index from
  // per-shape masks in paint order, then sample the field inside
  // each shape's VISIBLE region (nearest visible point to the
  // entity's tap centre, or to its mask centroid). A centre sample
  // alone can straddle a boundary the record itself draws (fixture
  // tic-fx-r2's container-body centre sits exactly on its fill line)
  // — the visible region is where the record says the entity shows,
  // and that is what must recover the record's intensity.
  const topIndex = new Int16Array(vb.w * vb.h).fill(-1);
  const masks = [];
  for (let i = 0; i < shapes.length; i++) {
    const mask = await rasterizeMask(shapes[i].shape, vb);
    masks.push(mask);
    for (let p = 0; p < mask.length; p++) if (mask[p] > 127) topIndex[p] = i;
  }
  const entityById = new Map(scene.entities.map((e) => [e.id, e]));
  const traced = [];
  for (let i = 0; i < shapes.length; i++) {
    const s = shapes[i];
    const e = entityById.get(s.entityId);
    let visiblePixels = 0;
    let cxSum = 0;
    let cySum = 0;
    for (let p = 0; p < topIndex.length; p++) {
      if (topIndex[p] === i) {
        visiblePixels++;
        cxSum += p % vb.w;
        cySum += Math.floor(p / vb.w);
      }
    }
    if (visiblePixels === 0) {
      traced.push({ entityId: s.entityId, role: s.role, record: s.intensity, visiblePixels: 0, occluded: true, ok: true });
      continue;
    }
    const tx = e && e.cx !== undefined ? e.cx - vb.x : cxSum / visiblePixels;
    const ty = e && e.cy !== undefined ? e.cy - vb.y : cySum / visiblePixels;
    let best = -1;
    let bestD = Infinity;
    for (let p = 0; p < topIndex.length; p++) {
      if (topIndex[p] === i) {
        const dx = (p % vb.w) - tx;
        const dy = Math.floor(p / vb.w) - ty;
        const d = dx * dx + dy * dy;
        if (d < bestD) {
          bestD = d;
          best = p;
        }
      }
    }
    const got = field[best];
    const ok = Math.abs(got - s.intensity) <= 0.03;
    const entry = {
      entityId: s.entityId,
      role: s.role,
      record: s.intensity,
      visibleSample: Number(got.toFixed(3)),
      visiblePixels,
      ok,
    };
    if (e && e.cx !== undefined && e.cy !== undefined) {
      entry.tapCentreSample = Number(sampleAt(field, vb.w, vb.h, vb, e.cx, e.cy).toFixed(3));
    }
    traced.push(entry);
    if (!ok) traceFailures.push({ scene: scene.id, entityId: s.entityId, record: s.intensity, sampled: got });
  }
  const file = `${kind}-${scene.id}-record.png`;
  const dims = await treatField(field, vb.w, vb.h, treat.TIC_SENSOR.fieldDisplayScale, `${kind}:${scene.id}`, join(SHOTS, file));
  composites.push({
    file,
    kind,
    truthRecord: scene.id,
    form: scene.form,
    title: scene.title,
    display: dims,
    entitiesTraced: traced.filter((t) => !t.occluded).length,
    entitiesPassing: traced.filter((t) => t.ok && !t.occluded).length,
    entitiesOccluded: traced.filter((t) => t.occluded).map((t) => t.entityId),
    traced,
  });
  const passed = traced.filter((t) => t.ok && !t.occluded).length;
  const visible = traced.filter((t) => !t.occluded).length;
  console.log(`RENDER ${kind} ${scene.id} → ${file} (${dims.width}×${dims.height}) traced ${passed}/${visible} visible entities${traced.some((t) => t.occluded) ? ` · occluded: ${traced.filter((t) => t.occluded).map((t) => t.entityId).join(",")}` : ""}`);
  return field;
}

const fixtureFields = {};
for (const scene of SET.fixtures.scenes) {
  try {
    fixtureFields[scene.id] = await renderScene(scene, "fixture");
  } catch (err) {
    failed = true;
    console.error(`RENDER FAIL fixture ${scene.id}: ${err.message}`);
  }
}
for (const scene of SET.scenes) {
  try {
    await renderScene(scene, "scene");
  } catch (err) {
    failed = true;
    console.error(`RENDER FAIL scene ${scene.id}: ${err.message}`);
  }
}

/* --------------------------- negative proof ------------------------ */
/* The same 400×300 canvas (fixture tic-fx-r1), treated identically
 * two ways: Field R from the truth record (rendered above) and
 * Field L from the photographic base's luminance — CD's form-proof
 * method, which production must never follow. */

const r1 = SET.fixtures.scenes.find((s) => s.id === "tic-fx-r1");
const vb1 = treat.parseFieldVb(r1.vb);
const { data: lumData } = await sharp(PINS[0].path)
  .resize(vb1.w, vb1.h, { fit: "cover" })
  .grayscale()
  .raw()
  .toBuffer({ resolveWithObject: true });
const fieldL = new Float32Array(vb1.w * vb1.h);
for (let i = 0; i < fieldL.length; i++) fieldL[i] = lumData[i] / 255;
await treatField(fieldL, vb1.w, vb1.h, treat.TIC_SENSOR.fieldDisplayScale, "negative:luminance", join(SHOTS, "negative-luminance-field.png"));

const fieldR = fixtureFields["tic-fx-r1"];
let negative = null;
if (fieldR) {
  let sumAbs = 0;
  let differ = 0;
  const diffField = new Float32Array(fieldR.length);
  for (let i = 0; i < fieldR.length; i++) {
    const d = Math.abs(fieldR[i] - fieldL[i]);
    diffField[i] = Math.min(1, d * 2);
    sumAbs += d;
    if (d > 0.1) differ++;
  }
  await treatField(diffField, vb1.w, vb1.h, treat.TIC_SENSOR.fieldDisplayScale, "negative:diff", join(SHOTS, "negative-diff.png"));
  const points = [
    { name: "fire-block centre (record's hottest, 0.95)", x: 317, y: 97 },
    { name: "cool-figure centre (record's victim, 0.38)", x: 166, y: 208 },
    { name: "canvas left — the photograph's sunlit window region (record: wall, 0.18)", x: 60, y: 120 },
    { name: "charger-dot centre (record nuisance, 0.55)", x: 208, y: 247 },
  ].map((p) => ({
    ...p,
    recordField: Number(sampleAt(fieldR, vb1.w, vb1.h, vb1, p.x, p.y).toFixed(3)),
    luminanceField: Number(sampleAt(fieldL, vb1.w, vb1.h, vb1, p.x, p.y).toFixed(3)),
  }));
  negative = {
    canvas: "tic-fx-r1 (400×300)",
    recordComposite: "fixture-tic-fx-r1-record.png",
    luminanceComposite: "negative-luminance-field.png",
    diffComposite: "negative-diff.png",
    meanAbsDifference: Number((sumAbs / fieldR.length).toFixed(4)),
    pctCellsDifferingOver0_10: Number(((differ / fieldR.length) * 100).toFixed(1)),
    points,
  };
  const distinct = negative.meanAbsDifference >= 0.1 && negative.pctCellsDifferingOver0_10 >= 25;
  console.log(`NEGATIVE PROOF mean|Δ|=${negative.meanAbsDifference} · cells differing >0.10: ${negative.pctCellsDifferingOver0_10}% → ${distinct ? "METHODS DEMONSTRABLY DIFFER" : "FAIL — methods indistinguishable"}`);
  if (!distinct) failed = true;
}

/* ------------------- form agreement (base, FORM) ------------------- */
/* The pipeline's own treatment of the photographic base — FORM ONLY:
 * the geometry layer, luminance-mapped exactly as CD's gated proof.
 * This artifact is a form check, never a fixture: no scene's heat
 * content is taken from it. */

const baseMeta = await sharp(PINS[0].path).metadata();
const sensorH = Math.round((treat.TIC_SENSOR.photoSensorWidth * baseMeta.height) / baseMeta.width);
const { data: baseLum } = await sharp(PINS[0].path)
  .resize(treat.TIC_SENSOR.photoSensorWidth, sensorH, { kernel: "lanczos3" })
  .grayscale()
  .raw()
  .toBuffer({ resolveWithObject: true });
const baseField = new Float32Array(baseLum.length);
for (let i = 0; i < baseLum.length; i++) baseField[i] = baseLum[i] / 255;
const formDims = await treatField(baseField, treat.TIC_SENSOR.photoSensorWidth, sensorH, baseMeta.width / treat.TIC_SENSOR.photoSensorWidth, "base-plate-1:form", join(SHOTS, "base-plate1-form-treatment.png"), { w: baseMeta.width, h: baseMeta.height });

const { data: mineRaw } = await sharp(join(SHOTS, "base-plate1-form-treatment.png")).grayscale().raw().toBuffer({ resolveWithObject: true });
const { data: cdRaw } = await sharp(PINS[1].path).grayscale().raw().toBuffer({ resolveWithObject: true });
let formCompare = null;
if (mineRaw.length === cdRaw.length) {
  let sumAbs = 0;
  let sumA = 0;
  let sumB = 0;
  let sumAB = 0;
  let sumA2 = 0;
  let sumB2 = 0;
  const n = mineRaw.length;
  for (let i = 0; i < n; i++) {
    const a = mineRaw[i];
    const b = cdRaw[i];
    sumAbs += Math.abs(a - b);
    sumA += a;
    sumB += b;
    sumAB += a * b;
    sumA2 += a * a;
    sumB2 += b * b;
  }
  const cov = sumAB / n - (sumA / n) * (sumB / n);
  const varA = sumA2 / n - (sumA / n) ** 2;
  const varB = sumB2 / n - (sumB / n) ** 2;
  formCompare = {
    againstPin: PINS[1].pin,
    meanAbsDiffPerChannel255: Number((sumAbs / n).toFixed(2)),
    pearsonLuminance: Number((cov / Math.sqrt(varA * varB)).toFixed(4)),
    note: "Different resamplers (sharp vs PIL) and RNG streams — agreement is measured, byte-equality is neither expected nor claimed.",
  };
  console.log(`FORM AGREEMENT vs CD proof: mean|Δ|=${formCompare.meanAbsDiffPerChannel255}/255 · r=${formCompare.pearsonLuminance}`);
} else {
  failed = true;
  console.error(`FORM AGREEMENT SKIPPED — size mismatch (mine ${mineRaw.length} vs CD ${cdRaw.length} samples). A skipped proof is a failed proof; this must be cured, not carried.`);
}

/* ------------------------------ manifest --------------------------- */

const manifest = {
  built: "2026-11-11",
  pipeline: "scripts/tic-treatment.mjs + lib/tic-treatment.ts",
  treatmentPin: treatmentPin,
  pins: pinResults,
  law: "Heat renders from truth records (entity shape + intensity) only; luminance is used solely in the FORM artifact and the NEGATIVE proof's counter-method.",
  composites,
  traceFailures,
  negativeProof: negative,
  formAgreement: formCompare,
  formArtifact: { file: "base-plate1-form-treatment.png", display: formDims, scope: "FORM ONLY — geometry layer; carries no scene's heat content." },
  gaps: [
    "PHOTO-SPACE PLACEMENT ABSENT: no loaded record carries placement over a photographic base (entity shapes live in each scene's own drawn viewBox; Base Plate 1 is a different room). Composites over the base await Division conforming records under the TicPhotoRecord contract (lib/tic-treatment.ts) — placement supplies geometry only; intensity always from the record.",
    "FLOW-PATH FIELD ABSENT AS SUCH: the truth records carry the thermal layer (role 'layer' entities + scene.layer clock) but no distinct flow-path geometry/direction field. The pipeline renders the layer band from record data; a dedicated flow-path field is a conforming-record item for Division if CD's per-composite gate requires flow paths distinct from layer bands.",
  ],
};
writeFileSync(join(SHOTS, "proof-manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`Manifest → ${join(SHOTS, "proof-manifest.json")}`);
console.log(`Composites: ${composites.length} · trace failures: ${traceFailures.length}`);
if (traceFailures.length) {
  failed = true;
  for (const f of traceFailures) console.error(`TRACE FAIL ${f.scene}/${f.entityId}: record ${f.record} sampled ${f.sampled.toFixed(3)}`);
}
process.exit(failed ? 1 : 0);
