#!/usr/bin/env node
/**
 * Field Mode — acceptance harness (Run #5, Oct 27, 2026).
 *
 * Runs the REAL registry, overlay, gate, grading, entitlement, and
 * catalog modules and asserts the build's acceptance terms:
 *
 *   (a) registry integrity — the ruled sequence WA → OH → GA → MN,
 *       WA built, OH/GA/MN registered-not-built, editions of record;
 *   (b) the TWO-KEY GATE — resolveFieldModeView against synthetic
 *       entries and overlay tables: content alone can never flip a
 *       jurisdiction live, a built claim without content fails
 *       closed to the registered face, an unknown id is refused;
 *   (c) overlay integrity — stops/collisions/drills counts, every
 *       drill keyed (WA, 2021, section), every drill's stop resolves;
 *   (d) the public drill shape carries NO key material (no
 *       answerIndex, no why) — grading is server-side only;
 *   (e) grading — every WA drill grades right at its key and wrong
 *       off it; unbuilt/unknown jurisdictions, invented drills, and
 *       malformed choices all grade null (the API's refusal);
 *   (f) link discipline — every emitted base link is an ICC-host
 *       URL behind its book-edition label or an honest text result;
 *       NO URL anywhere in the data is an NFPA or UpCodes URL;
 *       delta links exist only where verified at registry build
 *       (WA + GA linked; OH + MN named-only);
 *   (g) the boundary census — ZERO code-language markers anywhere
 *       in the registry or overlay data (regulatory-voice phrases
 *       that would signal reproduced code text);
 *   (h) catalog + entitlement posture — the field-mode entry's
 *       grant-binding construction (kind, price-0 sentinel,
 *       pilot-path gate), count 44 → 45, canFieldMode's exact
 *       semantics, and the gift fence.
 *
 * Loading mechanism mirrors scripts/codebook-harness.mjs: modules
 * are transpiled in memory with the repo's own TypeScript and
 * relative specifiers are rewritten to data: URLs, recursively.
 * Read-only: the harness writes nothing. Exit 1 on any failure.
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve as pathResolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "../node_modules/typescript/lib/typescript.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cache = new Map();

function loadModule(absPath) {
  if (cache.has(absPath)) return cache.get(absPath);
  const source = readFileSync(absPath, "utf8");
  let js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const dir = dirname(absPath);
  js = js.replace(/from\s+"(\.[^"]+)"/g, (m, spec) => {
    const dep = pathResolve(dir, spec.endsWith(".ts") ? spec : `${spec}.ts`);
    return `from "${loadModule(dep)}"`;
  });
  const url = `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
  cache.set(absPath, url);
  return url;
}

const lib = (name) => loadModule(join(root, "lib", name));
const registry = await import(lib("fieldmode-registry.ts"));
const fm = await import(lib("fieldmode.ts"));
const wa = await import(lib("fieldmode-wa.ts"));
const entitlements = await import(lib("entitlements.ts"));
const products = await import(lib("products.ts"));
const gifts = await import(lib("gifts.ts"));

let failures = 0;
const fail = (msg) => { failures++; console.log(`  FAIL: ${msg}`); };
const ok = (msg) => console.log(`  ok: ${msg}`);

// ── (a) registry integrity ──────────────────────────────────────
console.log("(a) registry integrity");
const seq = registry.FIELD_MODE_SEQUENCE;
JSON.stringify(seq) === JSON.stringify(["wa", "oh", "ga", "mn"])
  ? ok("sequence is WA → OH → GA → MN")
  : fail(`sequence is ${JSON.stringify(seq)}`);
const byId = Object.fromEntries(registry.FIELD_MODE_JURISDICTIONS.map((j) => [j.id, j]));
byId.wa?.status === "built" ? ok("WA built") : fail("WA not built");
for (const id of ["oh", "ga", "mn"]) {
  byId[id]?.status === "registered" ? ok(`${id.toUpperCase()} registered-not-built`) : fail(`${id} status ${byId[id]?.status}`);
  byId[id]?.scopeClass === "II" ? null : fail(`${id} scope class not II`);
}
const editions = { wa: 2021, oh: 2021, ga: 2024, mn: 2018 };
for (const [id, ed] of Object.entries(editions)) {
  byId[id]?.baseEdition === ed ? null : fail(`${id} base edition ${byId[id]?.baseEdition} != ${ed}`);
}
registry.FIELD_MODE_JURISDICTIONS.every((j, i) => j.sequence === i + 1)
  ? ok("sequence numbers run 1..4 in order")
  : fail("sequence numbers out of order");

// ── (b) the two-key gate ────────────────────────────────────────
console.log("(b) two-key gate");
const builtEntry = { ...byId.oh, status: "built" };
const stubOverlay = { jurisdictionId: "oh", method: [], stops: [], collisions: [], drills: [] };
const cases = [
  ["built + overlay → built", fm.resolveFieldModeView(builtEntry, stubOverlay).state, "built"],
  ["built, no overlay → registered (fail-closed)", fm.resolveFieldModeView(builtEntry, undefined).state, "registered"],
  ["registered + overlay → registered (content cannot flip)", fm.resolveFieldModeView(byId.oh, stubOverlay).state, "registered"],
  ["registered, no overlay → registered", fm.resolveFieldModeView(byId.oh, undefined).state, "registered"],
  ["no entry + overlay → unregistered", fm.resolveFieldModeView(undefined, stubOverlay).state, "unregistered"],
  ["built + wrong-id overlay → registered", fm.resolveFieldModeView(builtEntry, { ...stubOverlay, jurisdictionId: "wa" }).state, "registered"],
];
for (const [name, got, want] of cases) got === want ? ok(name) : fail(`${name}: got ${got}`);
fm.fieldModeView("wa").state === "built" ? ok("real table: WA built") : fail("real table: WA not built");
for (const id of ["oh", "ga", "mn"]) {
  fm.fieldModeView(id).state === "registered" ? ok(`real table: ${id} registered`) : fail(`real table: ${id} ${fm.fieldModeView(id).state}`);
  fm.fieldModeOverlayFor(id) === null ? null : fail(`overlay leaked for unbuilt ${id}`);
}
for (const id of ["tx", "ca", "ny", "", "washington"]) {
  fm.fieldModeView(id).state === "unregistered" ? null : fail(`"${id}" resolved ${fm.fieldModeView(id).state}, expected unregistered`);
}
ok("real table: unregistered ids refused (tx, ca, ny, empty, full-name)");

// ── (c) overlay integrity ───────────────────────────────────────
console.log("(c) overlay integrity");
const overlay = wa.WA_OVERLAY;
overlay.stops.length === 13 ? ok("13 stops") : fail(`${overlay.stops.length} stops`);
overlay.collisions.length === 5 ? ok("5 collisions") : fail(`${overlay.collisions.length} collisions`);
overlay.drills.length === 8 ? ok("8 drills") : fail(`${overlay.drills.length} drills`);
const stopIds = new Set(overlay.stops.map((s) => s.id));
stopIds.size === overlay.stops.length ? null : fail("duplicate stop ids");
for (const stop of overlay.stops) {
  stop.wa.cite.startsWith("WAC 51-5") ? null : fail(`stop ${stop.id}: cite ${stop.wa.cite}`);
  ["https://app.leg.wa.gov/wac/default.aspx?cite=51-54A", "https://app.leg.wa.gov/wac/default.aspx?cite=51-50"].includes(stop.wa.chapterUrl)
    ? null : fail(`stop ${stop.id}: unverified chapter URL ${stop.wa.chapterUrl}`);
}
for (const d of overlay.drills) {
  d.key.state === "WA" && d.key.edition === 2021 && d.key.section ? null : fail(`drill ${d.id}: key ${JSON.stringify(d.key)}`);
  d.options.length === 4 ? null : fail(`drill ${d.id}: ${d.options.length} options`);
  Number.isInteger(d.answerIndex) && d.answerIndex >= 0 && d.answerIndex < 4 ? null : fail(`drill ${d.id}: answerIndex ${d.answerIndex}`);
  stopIds.has(d.stopId) ? null : fail(`drill ${d.id}: stopId ${d.stopId} does not resolve`);
  d.targetSeconds >= 30 && d.targetSeconds <= 120 ? null : fail(`drill ${d.id}: target ${d.targetSeconds}s`);
}
ok("every drill keyed (WA, 2021, section), 4 options, stop resolves, sane target");

// ── (d) public shape carries no key ─────────────────────────────
console.log("(d) public drill shape");
const pub = fm.publicDrills(overlay);
pub.length === 8 ? null : fail(`public drills ${pub.length}`);
for (const p of pub) {
  "answerIndex" in p ? fail(`public drill ${p.id} leaks answerIndex`) : null;
  "why" in p ? fail(`public drill ${p.id} leaks why`) : null;
}
ok("no answerIndex, no why in the public shape");

// ── (e) grading ─────────────────────────────────────────────────
console.log("(e) grading");
for (const d of overlay.drills) {
  const right = fm.gradeFieldDrill("wa", d.id, d.answerIndex);
  right?.correct === true ? null : fail(`drill ${d.id}: key choice graded ${JSON.stringify(right)}`);
  const wrong = fm.gradeFieldDrill("wa", d.id, (d.answerIndex + 1) % 4);
  wrong?.correct === false ? null : fail(`drill ${d.id}: off-key choice graded ${JSON.stringify(wrong)}`);
  right?.why && right.stop?.topic ? null : fail(`drill ${d.id}: grade missing why/stop`);
}
ok("all 8 drills grade right at the key, wrong off it, with why + stop");
const nullGrades = [
  ["oh", "wa-d1", 1], ["tx", "wa-d1", 1], ["wa", "invented", 0],
  ["wa", "wa-d1", 9], ["wa", "wa-d1", -1], ["wa", "wa-d1", "1"], ["wa", "wa-d1", null],
];
for (const [s, d, c] of nullGrades) {
  fm.gradeFieldDrill(s, d, c) === null ? null : fail(`grade(${s}, ${d}, ${JSON.stringify(c)}) graded, expected null`);
}
ok("unbuilt/unknown/malformed all grade null");

// ── (f) link discipline ─────────────────────────────────────────
console.log("(f) link discipline");
for (const stop of overlay.stops) {
  const link = fm.stopBaseLink(stop);
  if (link.kind === "link") {
    link.url.startsWith("https://codes.iccsafe.org/") ? null : fail(`stop ${stop.id}: base URL off ICC host: ${link.url}`);
    link.label === `${stop.base.doc} ${stop.base.edition}` ? null : fail(`stop ${stop.id}: label ${link.label}`);
  } else {
    link.reason ? null : fail(`stop ${stop.id}: text result without a reason`);
  }
}
const allData = JSON.stringify(registry.FIELD_MODE_JURISDICTIONS) + JSON.stringify(wa.WA_OVERLAY);
for (const banned of ["up.codes", "nfpa.org", "linkinghub"]) {
  allData.toLowerCase().includes(banned) ? fail(`banned link host in data: ${banned}`) : null;
}
ok("no NFPA / UpCodes URL anywhere in registry or overlay data");
byId.wa.deltaSources.every((s) => s.url?.startsWith("https://app.leg.wa.gov/")) ? ok("WA delta sources linked (verified)") : fail("WA delta source unlinked or off-host");
byId.ga.deltaSources[0].url === "https://rules.sos.ga.gov/gac/120-3-3" ? ok("GA delta source linked (verified)") : fail("GA delta URL moved");
byId.oh.deltaSources.every((s) => s.url === null) && byId.mn.deltaSources.every((s) => s.url === null)
  ? ok("OH + MN delta sources named-only (links pin at their builds)")
  : fail("an unverified delta link is being carried");

// ── (g) boundary census: zero code text ─────────────────────────
console.log("(g) boundary census");
const MARKERS = [
  [/\bshall\b/i, "shall"], [/in accordance with/i, "in accordance with"],
  [/not less than/i, "not less than"], [/not more than/i, "not more than"],
  [/is required to\b/i, "is required to"], [/as follows:/i, "as follows:"],
];
let markerHits = 0;
for (const [re, name] of MARKERS) {
  const m = allData.match(new RegExp(re, "gi"));
  if (m) { markerHits += m.length; fail(`code-language marker "${name}" × ${m.length}`); }
}
markerHits === 0 ? ok("zero code-language markers in registry + overlay data") : null;

// ── (h) catalog + entitlements ──────────────────────────────────
console.log("(h) catalog + entitlements");
products.PRODUCTS.length === 42 ? ok("catalog count 42 (47 − the 5 retired BYOB entries — Pricing Simplification Move 3, Oct 28, 2026; the pin moves with the ruled catalog delta, per the Catalog Pin Rule)") : fail(`catalog count ${products.PRODUCTS.length}`);
const fmp = products.productBySlug("field-mode");
fmp?.kind === "field-mode" && fmp.price === 0 && fmp.gated === "pilot-path"
  ? ok("field-mode entry: kind field-mode, price-0 sentinel, pilot-path gated")
  : fail(`field-mode entry: ${JSON.stringify(fmp && { kind: fmp.kind, price: fmp.price, gated: fmp.gated })}`);
for (const cert of ["ff1", "ff2", "fi1", "fi2", "cfi", "emt"]) {
  products.productsForCert(cert).some((p) => p.slug === "field-mode") ? fail(`field-mode renders on cert shelf ${cert}`) : null;
}
ok("field-mode renders on no cert shelf");
const now = new Date();
const row = (slug, expiresAt) => ({ productSlug: slug, grantedBy: "harness", grantedAt: now.toISOString(), expiresAt });
entitlements.canFieldMode([], now) === false ? null : fail("canFieldMode([]) true");
entitlements.canFieldMode([row("field-mode", null)], now) === true ? ok("active field-mode grant opens") : fail("active field-mode grant refused");
entitlements.canFieldMode([row("field-mode", new Date(now.getTime() - 1000).toISOString())], now) === false ? ok("expired field-mode grant refused") : fail("expired field-mode grant opened");
entitlements.canFieldMode([row("diagnostic-2021", null)], now) === false ? null : fail("diagnostic grant implies field mode");
entitlements.canFieldMode([row("all-access", null)], now) === false ? null : fail("all-access implies field mode");
entitlements.canFieldMode([row("plus-annual", null)], now) === false ? ok("no other grant implies field mode") : fail("a plus row implies field mode");
gifts.isGiftableProduct("field-mode") === false ? ok("field-mode not giftable") : fail("field-mode giftable");
gifts.isGiftableProduct("diagnostic-2021") === false ? null : fail("control failed: diagnostic giftable");
const giftableControl = products.PRODUCTS.find(
  (p) => p.kind === "packet" && p.slug !== "gethired-run-pack" && gifts.isGiftableProduct(p.slug),
);
giftableControl ? ok(`gift control: ${giftableControl.slug} giftable`) : fail("no giftable packet control found");

console.log(failures === 0 ? "\nHARNESS: ALL CHECKS PASSED" : `\nHARNESS: ${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
