/**
 * Scenario Farm self-proof — plain node, run from the webapp root:
 *   node scripts/scenario-farm/proof.mjs
 *
 * Proves, end to end:
 *  0. The validator beside the farm is the estate's validator,
 *     byte-identical to the tree of record (shas pinned below) —
 *     the farm judges with the existing validator, unmodified.
 *  A. A hand-authored Twee fixture converts and validates CLEAN
 *     through the real validator; the packet enumerates its paths.
 *  B. A fixture carrying unrepresentable constructs is REFUSED,
 *     every construct named in the loss report, no package emitted.
 *  C. A malformed fixture fails cleanly at intake, no package.
 *  D. A state tagged BOTH debrief and escalated is REFUSED, named
 *     (VF-1): the converter never silently precedence-resolves a
 *     kind conflict — at the converter and through the real CLI
 *     (exit 3, loss report names the passage and both tags).
 *  T. The authoring template itself converts and validates CLEAN.
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "fs";
import { createHash } from "crypto";
import { execSync, spawnSync } from "child_process";
import { tmpdir } from "os";
import { join, resolve } from "path";
import { convertTwee } from "./convert.mjs";
import { enumeratePaths } from "./farm.mjs";

const here = resolve(new URL(".", import.meta.url).pathname);
const webappRoot = resolve(here, "../../");
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

let pass = 0, fail = 0;
const expect = (name, cond) => { if (cond) { pass++; } else { fail++; console.log("MISS:", name); } };

/* 0 — validator of record, untouched */
expect("validator.ts byte-identical to the estate's",
  sha(join(webappRoot, "lib/paper-incident/validator.ts")) === "000d9e29c44104d7793a07398976aa0b5d12482deaae2afca11396aa44b65fd5");
expect("validator harness byte-identical to the estate's",
  sha(join(webappRoot, "lib/paper-incident/harness.mjs")) === "cba2180fa1d3c0353aafa74415df26cbcc47bbe70b358d72478d11137840be30");

/* Load the real validator the way its own harness does. */
const outDir = join(tmpdir(), "pi-validator-build");
execSync(`npx tsc lib/paper-incident/validator.ts --outDir ${outDir} --module es2022 --target es2022 --moduleResolution bundler --skipLibCheck`, { cwd: webappRoot, stdio: "pipe" });
const { validatePackage, contentHash } = await import(join(outDir, "validator.js"));

const readFixture = (n) => readFileSync(join(here, "fixtures", n), "utf8");

/* A — clean conversion through the real validator */
const a = convertTwee(readFixture("fixture-a-clean.twee"));
expect("A converts", a.ok === true);
if (a.ok) {
  const r = validatePackage(a.pkg);
  expect("A validates CLEAN", r.verdict === "CLEAN");
  expect("A carries zero findings", r.findings.length === 0);
  expect("A report hash is the validator's content hash", r.contentHash === contentHash(a.pkg));
  expect("A mapped 4 states", a.report.mapped.states === 4);
  expect("A mapped 5 edges", a.report.mapped.edges === 5);
  expect("A mapped 4 facts / 2 hooks / 2 considerations", a.report.mapped.facts === 4 && a.report.mapped.hooks === 2 && a.report.mapped.considerations === 2);
  expect("A recorded 2 consideration attachments", a.report.attachments.length === 2);
  expect("A bare link derivation is logged, not silent",
    a.report.derivations.some((d) => d.kind === "choice-id-derived" && /to-s2/.test(d.detail)));
  const s0 = a.pkg.states.find((s) => s.id === "s0");
  const s1 = a.pkg.states.find((s) => s.id === "s1");
  const s3 = a.pkg.states.find((s) => s.id === "s3");
  expect("A scaffold tags landed on states", s0.scaffold === "conditions" && s1.scaffold === "actions" && s3.scaffold === "needs");
  expect("A start passage is the initial state", s0.kind === "initial");
  expect("A on-decision trailer lifted", s1.traffic[0].trigger === "on-decision" && s1.traffic[0].choiceId === "advance-stair");
  expect("A after-delay trailer lifted", s1.traffic[1].trigger === "after-delay" && s1.traffic[1].delaySec === 45);
  const en = enumeratePaths(a.pkg);
  expect("A enumerates exactly 3 paths to debrief", en.paths.length === 3 && en.truncated === false);
  console.log(`A: verdict ${r.verdict} · hash ${r.contentHash.slice(0, 12)}… · paths ${en.paths.length}`);
}

/* B — unrepresentable constructs refuse, named, no package */
const b = convertTwee(readFixture("fixture-b-unmappable.twee"));
expect("B is refused", b.ok === false && !("pkg" in b));
const constructs = new Set(b.report.refusals.map((r) => r.construct));
for (const c of ["Twine macro", "Twine variable", "HTML tag", "prose link text"]) {
  expect(`B names the ${c}`, constructs.has(c));
}
console.log(`B: refused with ${b.report.refusals.length} named constructs: ${[...constructs].join(" · ")}`);

/* C — malformed story fails cleanly at intake */
const c = convertTwee(readFixture("fixture-c-malformed.twee"));
expect("C is refused", c.ok === false && !("pkg" in c));
expect("C names the malformation", c.report.refusals.some((r) => r.construct === "malformed Twee"));
console.log(`C: refused at intake — ${c.report.refusals[0]?.detail ?? ""}`);

/* D — dual kind tags refuse, named (VF-1). Inline test input: a
 * state claiming to be both the debrief and an escalation must be
 * refused by name, never silently precedence-resolved. */
const dualKindStory = [
  ":: StoryTitle",
  "Farm Proof — dual kind tags (inline test input; published nowhere)",
  "",
  ":: StoryData",
  '{ "ifid": "FARM-PROOF-D-0000-0000-000000000004", "format": "Harlowe", "format-version": "3.3.9", "start": "s0" }',
  "",
  ":: s0",
  "Opening traffic.",
  "[[go->s1]]",
  "",
  ":: s1 [debrief escalated]",
  "A state claiming to be both the debrief and an escalation.",
  "",
].join("\n");
const namesKindConflict = (r) =>
  r.construct === "conflicting state kind" && r.passage === "s1" && /debrief/.test(r.text) && /escalated/.test(r.text);
const d = convertTwee(dualKindStory);
expect("D is refused", d.ok === false && !("pkg" in d));
expect("D names the kind conflict, the passage, and both tags", d.report.refusals.some(namesKindConflict));
console.log(`D: refused at the converter — the kind conflict is named for s1, no silent precedence`);

/* D through the real CLI: exit 3, the loss report on disk names the
 * conflict, and no package is emitted. */
const dDir = join(tmpdir(), "pi-farm-proof-d");
rmSync(dDir, { recursive: true, force: true });
mkdirSync(dDir, { recursive: true });
const dStoryPath = join(dDir, "fixture-d-dualkind.twee");
writeFileSync(dStoryPath, dualKindStory);
const dOut = join(dDir, "out");
const dCli = spawnSync(process.execPath, [join(here, "farm.mjs"), "convert", dStoryPath, "--out", dOut], { encoding: "utf8" });
expect("D CLI exits 3 (conversion refused)", dCli.status === 3);
let dLoss = null;
try { dLoss = JSON.parse(readFileSync(join(dOut, "fixture-d-dualkind.loss-report.json"), "utf8")); } catch { /* asserted below */ }
expect("D CLI loss report names the passage and both tags", !!dLoss && dLoss.refusals.some(namesKindConflict));
expect("D CLI emits no package", !existsSync(join(dOut, "fixture-d-dualkind.package.json")));
console.log(`D (CLI): exit ${dCli.status} · loss report names s1 [debrief, escalated] · no package emitted`);

/* T — the template converts and validates */
const t = convertTwee(readFileSync(join(here, "template.twee"), "utf8"));
expect("template converts", t.ok === true);
if (t.ok) {
  const r = validatePackage(t.pkg);
  expect("template validates CLEAN", r.verdict === "CLEAN");
  console.log(`T: template verdict ${r.verdict}`);
}

console.log(`scenario-farm proof: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
