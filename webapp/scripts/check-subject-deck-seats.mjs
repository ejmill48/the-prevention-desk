#!/usr/bin/env node
/**
 * SUBJECT DECK SEAT PAIRS — parity + predicate check (soft-404
 * rider cure, Nov 14, 2026; see lib/route-validity.ts, the
 * /practice/[cert]/subjects/[subject]/flashcards bullet).
 *
 * The subject decks face resolves a (cert, subject) pair through
 * SUBJECT_DECK_SEATS (lib/subject-decks-data.ts), seated from
 * data/subject-decks.json. The proxy's slug guard needs that same
 * seat set to answer a true 404 for an unseated pair — but
 * lib/subject-decks-data.ts imports the deck file itself (stems,
 * answers, whys, citations), and the proxy bundle must never
 * carry deck content (the same bundle reason the Lab ids, the
 * Hiring Road stages, the Field Training topics, and the store
 * groups stand in lib/route-validity.ts as literal copies). The
 * literal copy is only safe with its tie mechanized — so this
 * script is that tie:
 *
 *   1. DERIVATION PARITY — the seat pairs are re-derived from
 *      lib/subject-decks-data.ts (the SUBJECT_DECK_SEATS
 *      registry's cert/subject fields), cross-checked against
 *      the keys of data/subject-decks.json (a seat whose deck
 *      does not stand in the file resolves nothing), and
 *      compared both ways against the SUBJECT_DECK_PAIRS
 *      literal in lib/route-validity.ts. Any drift fails.
 *   2. PREDICATE CENSUS — the REAL isInvalidDynamicSlug (the
 *      module transpiled and loaded with its real import-light
 *      dependencies) is exercised over the whole family: the
 *      seated pair passes; unseated pairs on real certs are
 *      refused; a bogus cert is refused at the cert check;
 *      control families are probed alongside to show their
 *      behavior is unchanged.
 *
 * The script never writes. Run it after any edit to
 * lib/subject-decks-data.ts, data/subject-decks.json, or
 * lib/route-validity.ts.
 *
 * Usage:
 *   node scripts/check-subject-deck-seats.mjs   → exit 0 = pass.
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const webapp = resolve(here, "..");
const require = createRequire(join(webapp, "package.json"));
const ts = require("typescript");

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

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

/* == Derivation: the registry of record (lib/subject-decks-data.ts) == */
section("Derivation — lib/subject-decks-data.ts + data/subject-decks.json");
const sdSrc = readFileSync(join(webapp, "lib/subject-decks-data.ts"), "utf8");

const regStart = sdSrc.indexOf("export const SUBJECT_DECK_SEATS");
const regEnd = sdSrc.indexOf("};", regStart);
const regBlock = regStart >= 0 && regEnd > regStart ? sdSrc.slice(regStart, regEnd) : "";
const seatEntries = [...regBlock.matchAll(/"([a-z0-9-]+)":\s*\{\s*cert:\s*"([a-z0-9]+)",\s*subject:\s*"([a-z0-9-]+)"\s*\}/g)]
  .map((m) => ({ slug: m[1], cert: m[2], subject: m[3], pair: `${m[2]}/${m[3]}` }));

check("SUBJECT_DECK_SEATS registry located and non-empty", seatEntries.length > 0,
  `${seatEntries.length} seat(s)`);
const derivedPairs = [...new Set(seatEntries.map((e) => e.pair))].sort();

const deckKeys = Object.keys(JSON.parse(readFileSync(join(webapp, "data/subject-decks.json"), "utf8"))).sort();
check("every seated slug's deck stands in data/subject-decks.json",
  seatEntries.every((e) => deckKeys.includes(e.slug)),
  seatEntries.filter((e) => !deckKeys.includes(e.slug)).map((e) => e.slug).join(", ") || "all stand");
check("every deck in the file is seated in the registry",
  deckKeys.every((k) => seatEntries.some((e) => e.slug === k)),
  deckKeys.filter((k) => !seatEntries.some((e) => e.slug === k)).join(", ") || "none unseated");

/* == The guard's literal copy (lib/route-validity.ts) == */
section("Parity — SUBJECT_DECK_PAIRS in lib/route-validity.ts");
const rvSrc = readFileSync(join(webapp, "lib/route-validity.ts"), "utf8");
const setStart = rvSrc.indexOf("SUBJECT_DECK_PAIRS = new Set([");
const setEnd = rvSrc.indexOf("])", setStart);
const setBlock = setStart >= 0 && setEnd > setStart ? rvSrc.slice(setStart, setEnd) : "";
const manifest = [...new Set([...setBlock.matchAll(/"([a-z0-9]+\/[a-z0-9-]+)"/g)].map((m) => m[1]))].sort();
check("SUBJECT_DECK_PAIRS literal present in lib/route-validity.ts", setBlock.length > 0,
  `${manifest.length} pair(s)`);
check("manifest ≡ derived seat pairs (no seat missing from the guard)",
  derivedPairs.every((p) => manifest.includes(p)),
  derivedPairs.filter((p) => !manifest.includes(p)).join(", ") || "none missing");
check("derived seat pairs ≡ manifest (no pair in the guard the registry does not seat)",
  manifest.every((p) => derivedPairs.includes(p)),
  manifest.filter((p) => !derivedPairs.includes(p)).join(", ") || "none extra");

/* == Predicate census: the real guard over the subjects/flashcards family == */
section("Predicate census — isInvalidDynamicSlug (real module)");
const certs = loadTs(join(webapp, "lib/certs.ts"));
const ibc = loadTs(join(webapp, "lib/ibc.ts"));
const registry = loadTs(join(webapp, "lib/fieldmode-registry.ts"));
const rv = loadTs(join(webapp, "lib/route-validity.ts"), (id) =>
  id === "./certs" ? certs
  : id === "./ibc" ? ibc
  : id === "./fieldmode-registry" ? registry
  : id.endsWith("source-question-ids.json")
    ? JSON.parse(readFileSync(join(webapp, "data/source-question-ids.json"), "utf8"))
  : {});
const invalid = rv.isInvalidDynamicSlug;

for (const e of seatEntries) {
  check(`/practice/${e.cert}/subjects/${e.subject}/flashcards passes the guard (seated pair serves)`,
    invalid(`/practice/${e.cert}/subjects/${e.subject}/flashcards`) === false);
}
for (const [cert, subject] of [["ff1", "fire-behavior"], ["emt", "administration"], ["fi2", "fire-behavior"], ["ff1", "administration"], ["cfi", "administration"]]) {
  check(`/practice/${cert}/subjects/${subject}/flashcards is refused (unseated pair on a real cert)`,
    invalid(`/practice/${cert}/subjects/${subject}/flashcards`) === true);
}
check("/practice/not-a-cert/subjects/administration/flashcards is refused (bogus cert, any depth)",
  invalid("/practice/not-a-cert/subjects/administration/flashcards") === true);
check("/practice/fi2/subjects/administration/flashcards/ (trailing slash) passes as the seated pair",
  invalid("/practice/fi2/subjects/administration/flashcards/") === false);
check("/practice/fi2/subjects/administration (no flashcards leaf) is not the guard's business",
  invalid("/practice/fi2/subjects/administration") === false);

/* == Controls: the standing families behave as before == */
section("Controls — standing families unchanged");
check("/cert/<bogus> is refused (standing)", invalid("/cert/not-a-cert") === true);
check("/cert/fi1 passes (standing)", invalid("/cert/fi1") === false);
check("/lab/voice-drills passes (standing static sibling)", invalid("/lab/voice-drills") === false);
check("/lab/<bogus> is refused (standing)", invalid("/lab/not-an-activity") === true);
check("/store/<bogus> is refused (standing)", invalid("/store/not-a-group") === true);
check("/practice/fi2/study-plan passes (standing)", invalid("/practice/fi2/study-plan") === false);
check("/practice/ff1/sim is refused (standing FI-II-only)", invalid("/practice/ff1/sim") === true);
check("/practice/fi2/ibc/flashcards passes (standing)", invalid("/practice/fi2/ibc/flashcards") === false);
check("/practice/fi2/ibc/quiz/<bogus> is refused (standing)", invalid("/practice/fi2/ibc/quiz/not-a-section") === true);

console.log(lines.join("\n"));
console.log(`\nSUBJECT DECK SEATS CHECK: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
