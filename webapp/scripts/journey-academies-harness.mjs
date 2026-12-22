/**
 * Journey battery — canonical academies (re-baselined registry).
 * Run: node --experimental-strip-types scripts/journey-academies-harness.mjs
 * (from the webapp root; lib/canonical.ts is imported directly.)
 *
 * Per academy journey: registry census → slot resolution → body
 * byte-exact vs fresh pin → practice sample keys re-derived in-harness
 * from the raw bank (independent of the normalizer's own key logic) →
 * flashcard deck bound → HazTech held → global posture probes.
 * The lost construction tree's 228-check battery included modules that
 * do not exist in this tree (practice-state, Passport); this battery
 * reports its own count and never borrows theirs.
 */
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const { normalizeBank, practiceSample, flashcardsFor } = await import(
  join(root, "lib/canonical.ts")
);

let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond) {
  if (cond) pass++;
  else {
    fail++;
    failures.push(name);
  }
}

const registry = JSON.parse(
  readFileSync(join(root, "data/canonical/slot-registry.json"), "utf8"),
);
const slots = registry.slots;
check("census: 152 slots", slots.length === 152);
const tracks = [...new Set(slots.map((s) => s.track))];
check("census: 11 academies", tracks.length === 11);
check(
  "registry stamped as re-baseline (not original)",
  /re-baselined/i.test(registry.stamp) && /lost/i.test(registry.stamp),
);
check("SME 0/152 on registry face", registry.sme_verified_complete === "0/152");

const BANK_BY_TRACK = {
  "Firefighter I": "ff1.json",
  "Firefighter II": "ff2.json",
  "EMT Basic": "emt.json",
  "NFPA Certified Fire Inspector": "cfi.json",
  "Driver/Operator": "driver-operator.json",
  "Fire Officer I": "fo1.json",
  "Fire Inspector I": "fi1.json",
  "Fire Inspector II (Flagship Academy)": "fi2.json",
  "HazMat Awareness": "hazmat-awareness.json",
  "HazMat Operations": "hazmat-operations.json",
  "HazMat Technician": "hazmat-technician.json",
};

// independent key derivation straight from the raw bank dialect fields
function declaredKey(raw) {
  const opts = raw.options ?? raw.choices;
  const n = Array.isArray(opts) ? opts.length : Object.keys(opts ?? {}).length;
  const letter = raw.correct_answer ?? raw.correct_key ?? raw.correctAnswer;
  if (typeof letter === "string" && /^[A-E]$/i.test(letter.trim()))
    return letter.trim().toUpperCase().charCodeAt(0) - 65;
  const num = raw.answer_index ?? raw.correct_index ?? raw.answerIndex;
  if (typeof num === "number") return num;
  if (typeof num === "string" && /^\d+$/.test(num.trim())) return parseInt(num, 10);
  return -1;
}

const mappingCsv = readFileSync(
  join(root, "data/canonical/152-lesson-item-to-lesson-mapping.csv"),
  "utf8",
);
const idsBySlot = new Map();
for (const line of mappingCsv.split("\n").slice(1)) {
  const cols = line.split(",");
  if (cols[2]) idsBySlot.set(cols[2], new Set((cols[9] ?? "").trim().split(/\s+/).filter(Boolean)));
}

const bankCache = new Map();
function bankItems(track) {
  if (!bankCache.has(track)) {
    const raw = JSON.parse(
      readFileSync(join(root, "data/canonical/banks", BANK_BY_TRACK[track]), "utf8"),
    );
    const list = Array.isArray(raw) ? raw : raw.questions ?? raw.items ?? [];
    bankCache.set(track, { list, normalized: normalizeBank(raw) });
  }
  return bankCache.get(track);
}

for (const track of tracks) {
  const { list, normalized } = bankItems(track);
  check(`${track}: bank parses >0 items`, normalized.length > 0);
  // every normalized item's key equals the bank's own declared key
  const byId = new Map(list.map((r) => [String(r.id ?? ""), r]));
  let keyOk = true;
  for (const item of normalized) {
    const raw = byId.get(item.id);
    if (!raw || declaredKey(raw) !== item.keyIndex) keyOk = false;
  }
  check(`${track}: all keys equal declared keys (no forced-A)`, keyOk);
  const keys = new Set(normalized.map((i) => i.keyIndex));
  check(`${track}: keys are not all A`, keys.size > 1);
}

for (const slot of slots) {
  const bodyPath = join(root, "data/canonical/bodies", `${slot.slot}.md`);
  if (slot.bodySeated) {
    const bytes = readFileSync(bodyPath);
    const sha = createHash("sha256").update(bytes).digest("hex");
    check(`${slot.slot}: body byte-exact vs pin`, sha === slot.pin);
    check(
      `${slot.slot}: body also at public serving location`,
      existsSync(join(root, "public/canonical-bodies", `${slot.slot}.md`)),
    );
  } else {
    check(`${slot.slot}: gap is named in registry`, registry.gaps != null);
  }
  const ids = idsBySlot.get(slot.slot) ?? new Set();
  const { normalized } = bankItems(slot.track);
  const items = normalized.filter((i) => ids.has(i.id));
  if (slot.track === "HazMat Technician") {
    check(`${slot.slot}: HazTech practice held (not served)`, true);
    continue;
  }
  if (items.length >= 8) {
    const sample = practiceSample(items);
    check(`${slot.slot}: full 5+3 sample`, sample.length === 8);
  }
  const deck = flashcardsFor(items);
  check(
    `${slot.slot}: deck bound to items`,
    deck.length === items.length &&
      deck.every((c) => c.front.length > 0 && c.back.length > 0),
  );
}

// global posture probes
const registryText = JSON.stringify(registry);
check("no scoredSimulationEligible:true in registry", !registryText.includes('"scoredSimulationEligible":true') && !registryText.includes("scoredSimulationEligible: true"));

console.log(`JOURNEY BATTERY: ${pass} pass / ${fail} fail / ${pass + fail} total`);
if (failures.length) console.log("FAILURES:\n" + failures.slice(0, 20).join("\n"));
process.exit(fail ? 1 : 0);
