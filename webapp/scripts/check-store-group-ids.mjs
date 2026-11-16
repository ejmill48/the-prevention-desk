#!/usr/bin/env node
/**
 * STORE GROUP ID SET — parity + predicate check (F-1 cure,
 * Nov 2, 2026; see lib/route-validity.ts, the /store bullet).
 *
 * /store/[group] resolves through lib/product-groups.ts
 * (PRODUCT_GROUPS — the twelve group doors behind the Digital
 * Products door). The proxy's slug guard needs that same slug
 * set to answer a true 404 for an unknown group — but
 * lib/product-groups.ts imports lib/products.ts (the whole
 * catalog), and the proxy bundle must never carry the catalog
 * (the same bundle reason the Lab ids, the Hiring Road stages,
 * and the Field Training topics stand in lib/route-validity.ts
 * as literal copies). The literal copy is only safe with its
 * tie mechanized — a hand-kept set with no derivation proof is
 * how the Voice Drills gap happened (Nov 1, 2026) — so this
 * script is that tie:
 *
 *   1. DERIVATION PARITY — the slug set is re-derived from
 *      lib/product-groups.ts (the PRODUCT_GROUPS array's slug
 *      fields, cross-checked against the GroupSlug union type,
 *      plus the GROUP_SLUG_ALIASES keys — SS-010, Nov 4, 2026:
 *      the registered "awareness" alias for the hazmat-awareness
 *      group) and compared both ways against the STORE_GROUP_IDS
 *      literal in lib/route-validity.ts. Any drift fails.
 *   2. PREDICATE CENSUS — the REAL isInvalidDynamicSlug (the
 *      module transpiled and loaded with its real import-light
 *      dependencies) is exercised over the /store family: every
 *      derived group slug passes the guard; bogus, suffixed,
 *      and case-variant slugs are refused; the /store index
 *      itself passes. Control families (cert · lab) are probed
 *      alongside to show their behavior is unchanged.
 *
 * The script never writes. Run it after any edit to
 * lib/product-groups.ts or lib/route-validity.ts.
 *
 * Usage:
 *   node scripts/check-store-group-ids.mjs   → exit 0 = pass.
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

/* == Derivation: the mapping of record (lib/product-groups.ts) == */
section("Derivation — lib/product-groups.ts");
const pgSrc = readFileSync(join(webapp, "lib/product-groups.ts"), "utf8");

const arrayStart = pgSrc.indexOf("export const PRODUCT_GROUPS");
const arrayEnd = pgSrc.indexOf("\n];", arrayStart);
const arrayBlock = arrayStart >= 0 && arrayEnd > arrayStart ? pgSrc.slice(arrayStart, arrayEnd) : "";
const derivedFromArray = [...arrayBlock.matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);

const unionStart = pgSrc.indexOf("export type GroupSlug =");
const unionEnd = pgSrc.indexOf(";", unionStart);
const unionBlock = unionStart >= 0 && unionEnd > unionStart ? pgSrc.slice(unionStart, unionEnd) : "";
const derivedFromUnion = [...unionBlock.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);

check("PRODUCT_GROUPS array located and non-empty", derivedFromArray.length > 0,
  `${derivedFromArray.length} slug fields`);
check("GroupSlug union located and non-empty", derivedFromUnion.length > 0,
  `${derivedFromUnion.length} members`);
const derived = [...new Set(derivedFromArray)].sort();
check("the mapping's two derivations agree (array ≡ union)",
  JSON.stringify(derived) === JSON.stringify([...new Set(derivedFromUnion)].sort()),
  `array ${derivedFromArray.length} · union ${derivedFromUnion.length}`);
check("the derived set is the twelve doors of record", derived.length === 12,
  derived.join(" · "));

const aliasStart = pgSrc.indexOf("export const GROUP_SLUG_ALIASES");
const aliasEnd = pgSrc.indexOf("};", aliasStart);
const aliasBlock = aliasStart >= 0 && aliasEnd > aliasStart ? pgSrc.slice(aliasStart, aliasEnd) : "";
const derivedAliases = [...new Set([...aliasBlock.matchAll(/^\s*"?([a-z0-9-]+)"?\s*:/gm)].map((m) => m[1]))].sort();
check("GROUP_SLUG_ALIASES located (SS-010 alias of record)",
  aliasBlock.length > 0 && derivedAliases.length > 0,
  derivedAliases.join(" · ") || "none derived");
check("every alias resolves to a group of record",
  derivedAliases.every((a) => {
    const m = aliasBlock.match(new RegExp(`"?${a}"?\\s*:\\s*"([a-z0-9-]+)"`));
    return m && derived.includes(m[1]);
  }),
  "alias targets must be derived groups");
check("no alias shadows a group slug",
  derivedAliases.every((a) => !derived.includes(a)),
  derivedAliases.filter((a) => derived.includes(a)).join(", ") || "none shadow");
const guardSet = [...new Set([...derived, ...derivedAliases])].sort();

/* == The guard's literal copy (lib/route-validity.ts) == */
section("Parity — STORE_GROUP_IDS in lib/route-validity.ts");
const rvSrc = readFileSync(join(webapp, "lib/route-validity.ts"), "utf8");
const setStart = rvSrc.indexOf("STORE_GROUP_IDS = new Set([");
const setEnd = rvSrc.indexOf("])", setStart);
const setBlock = setStart >= 0 && setEnd > setStart ? rvSrc.slice(setStart, setEnd) : "";
const manifest = [...new Set([...setBlock.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]))].sort();
check("STORE_GROUP_IDS literal present in lib/route-validity.ts", setBlock.length > 0,
  `${manifest.length} slugs`);
check("manifest ≡ derived groups ∪ aliases (no slug missing from the guard)",
  guardSet.every((s) => manifest.includes(s)),
  guardSet.filter((s) => !manifest.includes(s)).join(", ") || "none missing");
check("derived groups ∪ aliases ≡ manifest (no slug in the guard the mapping does not name)",
  manifest.every((s) => guardSet.includes(s)),
  manifest.filter((s) => !guardSet.includes(s)).join(", ") || "none extra");

/* == Predicate census: the real guard over the /store family == */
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

for (const slug of guardSet) {
  check(`/store/${slug} passes the guard (valid group or registered alias serves)`, invalid(`/store/${slug}`) === false);
}
for (const bogus of ["bogus", "ff1-extra", "hazmat", "inspector", "store"]) {
  check(`/store/${bogus} is refused (unknown group)`, invalid(`/store/${bogus}`) === true);
}
check("/store/FF1 is refused (case variant is not a slug)", invalid("/store/FF1") === true);
check("/store itself passes (the index has no group segment)", invalid("/store") === false);
check("/store/ff1/ (trailing slash) passes as the valid group", invalid("/store/ff1/") === false);

/* == Controls: the standing families behave as before == */
section("Controls — standing families unchanged");
check("/cert/<bogus> is refused (standing)", invalid("/cert/not-a-cert") === true);
check("/cert/fi1 passes (standing)", invalid("/cert/fi1") === false);
check("/lab/voice-drills passes (standing static sibling)", invalid("/lab/voice-drills") === false);
check("/lab/<bogus> is refused (standing)", invalid("/lab/not-an-activity") === true);
check("/field-training/<bogus> is refused (standing)", invalid("/field-training/not-a-topic") === true);

console.log(lines.join("\n"));
console.log(`\nSTORE GROUP IDS CHECK: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
