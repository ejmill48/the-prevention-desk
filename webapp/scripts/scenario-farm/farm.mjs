/**
 * The Scenario Farm CLI — one story through the whole pipeline:
 *
 *   node scripts/scenario-farm/farm.mjs convert <story.twee> --out <dir>
 *
 * Stages (SPEC §2): CONVERT (twee → package) → VALIDATE (the existing
 * lib/paper-incident validator, unmodified — compiled and imported
 * the same way its own harness does it) → REVIEW PACKET (validator
 * report + full path enumeration + fact sheet/hooks, SPEC §4).
 *
 * Exit codes: 0 = converted, validator CLEAN or CLEAN_WITH_FLAGS
 *             2 = converted, validator FAILED (package + report are
 *                 written for debugging; NO review packet — a package
 *                 the validator does not clear does not proceed)
 *             3 = conversion refused (loss report written; NO package
 *                 is emitted — never a partial scenario)
 *             1 = usage / IO error
 *
 * Validator-clean never means accurate: publication still requires
 * the SME pass bound to the same content hash (the validator's
 * two-key publishGate). The farm stops at Eric's review queue.
 */

import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { execSync } from "child_process";
import { tmpdir } from "os";
import { basename, join, resolve } from "path";
import { convertTwee } from "./convert.mjs";

const webappRoot = resolve(new URL("../../", import.meta.url).pathname);

async function loadValidator() {
  const outDir = join(tmpdir(), "pi-validator-build");
  execSync(
    `npx tsc lib/paper-incident/validator.ts --outDir ${outDir} --module es2022 --target es2022 --moduleResolution bundler --skipLibCheck`,
    { cwd: webappRoot, stdio: "pipe" },
  );
  return import(join(outDir, "validator.js"));
}

/** Enumerate every simple path from the initial state to a debrief
 *  state, as readable play-throughs (SPEC §4, item 2). */
export function enumeratePaths(pkg, cap = 512) {
  const byId = new Map((pkg.states ?? []).map((s) => [s.id, s]));
  const adj = new Map();
  for (const e of pkg.edges ?? []) {
    if (!adj.has(e.from)) adj.set(e.from, []);
    adj.get(e.from).push(e);
  }
  const initial = (pkg.states ?? []).find((s) => s.kind === "initial");
  if (!initial) return { paths: [], truncated: false };
  const paths = [];
  let truncated = false;
  const walk = (stateId, trail, visited) => {
    if (paths.length >= cap) { truncated = true; return; }
    const state = byId.get(stateId);
    if (state?.kind === "debrief") { paths.push([...trail]); return; }
    for (const e of adj.get(stateId) ?? []) {
      if (visited.has(e.to)) continue;
      visited.add(e.to);
      trail.push({ state: e.to, via: e.via?.choiceId ?? null });
      walk(e.to, trail, visited);
      trail.pop();
      visited.delete(e.to);
    }
  };
  walk(initial.id, [{ state: initial.id, via: null }], new Set([initial.id]));
  return { paths, truncated };
}

function renderPacket(pkg, report, enumeration) {
  const byId = new Map(pkg.states.map((s) => [s.id, s]));
  const lines = [];
  lines.push(`# REVIEW PACKET — ${pkg.id ?? "(no id)"}`);
  lines.push("");
  lines.push(`Scenario Farm · converter → validator (existing, unchanged) → this packet.`);
  lines.push(`Validator-clean never means accurate — the SME pass binds to the same content hash.`);
  lines.push("");
  lines.push(`## 1 · Validator report`);
  lines.push("");
  lines.push(`- Validator: ${report.validatorVersion}`);
  lines.push(`- Verdict: **${report.verdict}**`);
  lines.push(`- Content hash: \`${report.contentHash}\``);
  lines.push(`- Run at: ${report.timestamp}`);
  if (report.findings.length === 0) lines.push(`- Findings: none.`);
  else {
    lines.push(`- Findings:`);
    for (const f of report.findings) lines.push(`  - [${f.check} · ${f.level}] ${f.path} — ${f.message}`);
  }
  lines.push("");
  lines.push(`## 2 · Path enumeration (${enumeration.paths.length} path${enumeration.paths.length === 1 ? "" : "s"}${enumeration.truncated ? ` — TRUNCATED at cap` : ""})`);
  lines.push("");
  enumeration.paths.forEach((path, i) => {
    lines.push(`### Path ${i + 1}`);
    path.forEach((step, j) => {
      const state = byId.get(step.state);
      if (j > 0) lines.push(`  — choice: ${step.via ?? "(none)"} →`);
      lines.push(`- **${step.state}** (${state?.kind ?? "?"})${state?.scaffold ? ` · scaffold: ${state.scaffold}` : ""}`);
      for (const t of state?.traffic ?? []) lines.push(`  - [${t.trigger}] ${t.line} 〔facts: ${(t.factIds ?? []).join(", ") || "—"}〕`);
    });
    lines.push("");
  });
  lines.push(`## 3 · Fact sheet + hooks`);
  lines.push("");
  lines.push(`### Fact sheet`);
  for (const f of pkg.scene?.factSheet ?? []) lines.push(`- **${f.id}** — ${f.text}`);
  lines.push("");
  lines.push(`### Hooks (registered citations)`);
  if ((pkg.hooks ?? []).length === 0) lines.push(`- (none registered)`);
  for (const h of pkg.hooks ?? []) {
    lines.push(`- **${h.id}** — ${h.standard}${h.pinpoint ? ` · pinpoint: ${h.pinpoint}` : ""}${h.absentByDesign ? ` · absent by design` : ""}${h.governsConsiderationIds ? ` · governs: ${h.governsConsiderationIds.join(", ")}` : ""}`);
  }
  lines.push("");
  return lines.join("\n");
}

async function main() {
  const [cmd, storyPath, ...rest] = process.argv.slice(2);
  if (cmd !== "convert" || !storyPath) {
    console.error("usage: node scripts/scenario-farm/farm.mjs convert <story.twee> --out <dir>");
    process.exit(1);
  }
  const outFlag = rest.indexOf("--out");
  const outDir = outFlag >= 0 ? resolve(rest[outFlag + 1]) : resolve("farm-out");
  mkdirSync(outDir, { recursive: true });

  let source;
  try {
    source = readFileSync(resolve(storyPath), "utf8");
  } catch (e) {
    console.error(`cannot read story file: ${e.message}`);
    process.exit(1);
  }

  const { ok, pkg, report } = convertTwee(source);
  const stem = (pkg?.id ?? basename(storyPath).replace(/\.twee$/i, "")).replace(/[^a-zA-Z0-9-_]+/g, "-").replace(/^-+|-+$/g, "");

  if (!ok) {
    const lossPath = join(outDir, `${stem}.loss-report.json`);
    writeFileSync(lossPath, JSON.stringify(report, null, 2) + "\n");
    console.log(`CONVERSION REFUSED — ${report.refusals.length} unmappable construct(s); no package emitted.`);
    for (const r of report.refusals) console.log(`  - [${r.construct}] ${r.passage ?? ""}${r.line ? `:${r.line}` : ""} — ${r.detail}`);
    console.log(`loss report: ${lossPath}`);
    process.exit(3);
  }

  writeFileSync(join(outDir, `${stem}.conversion-report.json`), JSON.stringify(report, null, 2) + "\n");
  writeFileSync(join(outDir, `${stem}.package.json`), JSON.stringify(pkg, null, 2) + "\n");

  const { validatePackage } = await loadValidator();
  const vReport = validatePackage(pkg);
  const manifest = {
    validatorVersion: vReport.validatorVersion,
    packageId: vReport.packageId,
    contentHash: vReport.contentHash,
    timestamp: vReport.timestamp,
    findings: vReport.findings,
    verdict: vReport.verdict,
  };
  writeFileSync(join(outDir, `${stem}.validator-manifest.json`), JSON.stringify(manifest, null, 2) + "\n");

  console.log(`converted: ${report.mapped.states} states · ${report.mapped.edges} edges · ${report.mapped.facts} facts · ${report.mapped.hooks} hooks · ${report.mapped.considerations} considerations`);
  console.log(`validator: ${vReport.verdict} (hash ${vReport.contentHash.slice(0, 12)}…, ${vReport.findings.length} finding(s))`);

  if (vReport.verdict === "FAILED") {
    console.log("validator FAILED — package written for debugging; NO review packet (does not proceed).");
    process.exit(2);
  }

  const enumeration = enumeratePaths(pkg);
  writeFileSync(join(outDir, `${stem}.review-packet.md`), renderPacket(pkg, vReport, enumeration));
  console.log(`review packet: ${join(outDir, `${stem}.review-packet.md`)} (${enumeration.paths.length} paths enumerated)`);
  process.exit(0);
}

/* Run the CLI only when invoked directly (the proof harness imports
 * enumeratePaths from this module without side effects). */
if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
