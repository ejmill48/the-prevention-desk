/**
 * Paper Incident validator harness — fixture proofs, run with plain node.
 * The estate's TS sources use extensionless imports; this harness bundles
 * validator.ts by stripping its import line (node:crypto is re-provided).
 */
import { readFileSync, writeFileSync } from "fs";
import { createHash } from "crypto";
import { execSync } from "child_process";
import { tmpdir } from "os";
import { join } from "path";

const outDir = join(tmpdir(), "pi-validator-build");
execSync(`npx tsc lib/paper-incident/validator.ts --outDir ${outDir} --module es2022 --target es2022 --moduleResolution bundler --skipLibCheck`, { cwd: new URL("../../", import.meta.url).pathname, stdio: "pipe" });
const { validatePackage, publishGate, contentHash } = await import(join(outDir, "validator.js"));

const validPkg = {
  id: "pi-structure-001", version: "0.1", class: "structure", level: 1,
  scene: { images: [], factSheet: [
    { id: "f1", text: "Single-story wood-frame residence, smoke from the eaves on side A." },
    { id: "f2", text: "One engine on scene, second engine two minutes out, hydrant at the corner." },
    { id: "f3", text: "Occupants reported out by the neighbor who called it in." },
  ]},
  scaffold: { elements: [
    { key: "conditions", label: "Conditions", prompt: "What do you see, and what is it doing?" },
    { key: "actions", label: "Actions", prompt: "What is underway, and what did you order?" },
    { key: "needs", label: "Needs", prompt: "What do you need that you do not have yet?" },
  ]},
  states: [
    { id: "s0", kind: "initial", traffic: [ { line: "Dispatch: report of smoke from a residence; occupants reported out.", trigger: "on-entry", factIds: ["f1", "f3"] } ] },
    { id: "s1", kind: "developed", traffic: [ { line: "The second engine is two minutes out and asking for an assignment.", trigger: "on-decision", choiceId: "assign-e2", factIds: ["f2"] } ] },
    { id: "s2", kind: "debrief", traffic: [] },
  ],
  edges: [
    { from: "s0", via: { choiceId: "assign-e2" }, to: "s1" },
    { from: "s0", via: { choiceId: "hold" }, to: "s2" },
    { from: "s1", via: { choiceId: "wrap" }, to: "s2" },
  ],
  considerations: [
    { id: "c1", text: "Smoke from the eaves points at the attic space; the report names what is visible before what is assumed.", factIds: ["f1"] },
    { id: "c2", text: "The second engine gets an assignment before it arrives, not after it parks.", factIds: ["f2"], floor: true },
  ],
  hooks: [
    { id: "h1", standard: "NFPA 1561", pinpoint: "incident management system — command established and announced", governsConsiderationIds: ["c2"] },
  ],
  artifact: { template: "PAPER INCIDENT — SESSION ARTIFACT\nSimulation — training artifact. Not an operational record, not a qualification.\n[session record]" },
  surfaces: {
    header: { template: "THE PAPER INCIDENT — an educational simulation of judgment. [session]" },
    traffic: { template: "SIMULATED TRAFFIC — an educational simulation of judgment. [lines]" },
    scaffold: { template: "THE REPORT SCAFFOLD — an educational simulation of judgment. [elements]" },
    reveal: { template: "WHAT THE SIZE-UP HAD TO CARRY — an educational simulation of judgment.\nStandards basis: the considerations rest on the references named in the package hook list, verified at the SME pass.\n[considerations]" },
  },
  scaffoldVariants: [
    { id: "lcan", elements: [ { key: "location", additive: true }, { key: "conditions" }, { key: "actions" }, { key: "needs" } ] },
  ],
  meta: { author: "webapp-lane-draft", doorId: "sizeup1",
    imagery: { source: "Desk-illustrated scene (synthetic, labeled)", rightsId: "n/a — Desk-produced illustration", makersLicense: "Desk-produced; no third-party maker", personsReleases: "no persons depicted", marksLocationPermission: "no identifiable marks or locations", sensitivityReviewer: "checker-lane" } },
};

let pass = 0, fail = 0;
const expect = (name, cond) => { if (cond) { pass++; } else { fail++; console.log("MISS:", name); } };
const has = (r, check, level = "FAIL") => r.findings.some((f) => f.check === check && f.level === level);
const clone = (o) => JSON.parse(JSON.stringify(o));

const r0 = validatePackage(validPkg);
expect("valid package is CLEAN or CLEAN_WITH_FLAGS(no FAIL)", r0.verdict !== "FAILED");
if (r0.verdict === "FAILED") console.log(JSON.stringify(r0.findings, null, 1));

let p = clone(validPkg); delete p.hooks;
expect("V-1 absent hooks fails", has(validatePackage(p), "V-1"));
p = clone(validPkg); p.considerations[0].factIds = [];
expect("V-2 untraced consideration fails", has(validatePackage(p), "V-2"));
p = clone(validPkg); p.considerations[0].text += " Per NFPA 1021, command is established.";
expect("V-2 unlisted citation fails", has(validatePackage(p), "V-2"));
p = clone(validPkg); p.edges = p.edges.filter((e) => e.to !== "s2");
expect("V-3 unreachable debrief fails", has(validatePackage(p), "V-3"));
p = clone(validPkg); p.level = 2;
expect("V-3 level-2 without escalated fails", has(validatePackage(p), "V-3"));
p = clone(validPkg); p.states[0].traffic[0].trigger = "whenever";
expect("V-3 bad trigger fails", has(validatePackage(p), "V-3"));
p = clone(validPkg); p.considerations[0].text += " Completing this certifies you for command.";
expect("V-4 banned claim fails", has(validatePackage(p), "V-4"));
p = clone(validPkg); p.artifact.template = "artifact without the sentence";
expect("V-4 missing boundary fails", has(validatePackage(p), "V-4"));
p = clone(validPkg); delete p.considerations[1].floor;
expect("V-5 unmarked governed consideration FLAGs (not FAIL)", has(validatePackage(p), "V-5", "FLAG") && validatePackage(p).verdict !== "FAILED");
p = clone(validPkg); p.considerations[0].text += " Crews staged at 214 Pine Street.";
expect("V-6 address fails", has(validatePackage(p), "V-6"));
p = clone(validPkg); p.states[0].traffic[0].line = "Dispatch: Engine 1, report of smoke from a residence.";
expect("V-6 unit number fails uncleared", has(validatePackage(p), "V-6"));
p.meta.humanClearances = [{ hitId: "states[0].traffic[0].line:Engine 1", clearedBy: "SME of record", date: "2026-10-25" }];
expect("V-6 human clearance clears the hit", !has(validatePackage(p), "V-6"));
p = clone(validPkg); p.meta.label = { text: "about 6 minutes", telemetryRuns: 2 };
expect("V-7 label below floor fails", has(validatePackage(p), "V-7"));
p = clone(validPkg); p.scaffoldVariants[0].elements.push({ key: "resources" });
expect("V-8 unmapped non-additive key fails", has(validatePackage(p), "V-8"));

const h = contentHash(validPkg);
expect("gate closed without keys", publishGate(validPkg, null, null).open === false);
expect("gate opens with both current keys", publishGate(validPkg, { contentHash: h, verdict: "CLEAN" }, { contentHash: h, passer: "Eric", date: "2026-10-25" }).open === true);
const edited = clone(validPkg); edited.considerations[0].text += " One more fact to weigh.";
expect("any edit invalidates both keys", publishGate(edited, { contentHash: h, verdict: "CLEAN" }, { contentHash: h, passer: "Eric", date: "2026-10-25" }).open === false);

console.log(`validator harness: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
