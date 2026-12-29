#!/usr/bin/env node
/**
 * UNIFIED INGESTION GATE — Website Construction Increment 11.
 *
 * The actual ingestion path of this tree runs BOTH gate layers:
 *
 *  Layer 1 — the content gate (scripts/ingestion-gate.mjs):
 *  integrity (MANIFEST.sha256), registry identity + title, status
 *  labels, held/quarantined content by hash and signature, the ERG
 *  routing pattern, bank quality (incl. duplicate option text),
 *  correction-ledger presence AND ledger↔master consistency,
 *  member-type allowlist, active-content rejection.
 *
 *  Layer 2 — Gemini's Mandatory Ingestion Gate v3
 *  (gates/mandatory_gate.py, installed byte-exact under its own
 *  MANIFEST.sha256), driven by gates/run_gate_v3_host.py, which
 *  supplies the HOST-PINNED inputs Slappy2's Dec 19 HOLD required:
 *  inventory computed from the package's actual bytes, canonical
 *  lessons pinned from this tree's registry, and an original-bank
 *  reconstruction from the package's own correction ledger (the
 *  shipped CLI passes None for both and can never fire C06/C08).
 *
 * Verdict semantics (fail closed):
 *  - REJECT (exit 1) when layer 1 rejects, OR layer 2 reports any
 *    SUBSTANTIVE failure (C02/C03/C05/C06/C07/C09/C10, and C08 for
 *    items that carry a lesson mapping), OR either layer errors.
 *  - ACCEPT (exit 0) otherwise — a pre-check pass only, exactly as
 *    before: binding still requires the standing human binding
 *    gate, and SME approval stands 0/152 regardless.
 *  - PROVENANCE: layer 2's C01/C04 controls require a protected
 *    independent reviewer packet (--reviewer-packet <path>). This
 *    wrapper NEVER fabricates one. Without a verified packet the
 *    verdict line states PROVENANCE: NOT ESTABLISHED — no binding
 *    in this tree may be represented as independently reviewed.
 *
 * Usage: node scripts/unified-ingestion-gate.mjs <package.zip|dir>
 *        [--reviewer-packet <packet.json>]
 * Exit:  0 = ACCEPT (both layers clear of rejects/substantive
 *        failures) · 1 = REJECT (fail closed)
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = process.argv[2];
const rpIdx = process.argv.indexOf("--reviewer-packet");
const reviewerPacket = rpIdx >= 0 ? process.argv[rpIdx + 1] : null;

if (!target || !existsSync(target)) {
  console.error("usage: node scripts/unified-ingestion-gate.mjs <package.zip | directory> [--reviewer-packet <packet.json>]");
  process.exit(1);
}

let failed = false;

console.log("── Layer 1 — content gate (ingestion-gate.mjs) ──");
const l1 = spawnSync(process.execPath, [path.join(WEBAPP, "scripts", "ingestion-gate.mjs"), target], { encoding: "utf8" });
process.stdout.write(l1.stdout ?? "");
process.stderr.write(l1.stderr ?? "");
if (l1.status !== 0) failed = true;

console.log("── Layer 2 — Gate v3 (mandatory_gate.py via host driver) ──");
const driverArgs = [path.join(WEBAPP, "gates", "run_gate_v3_host.py"), "--package", target];
if (reviewerPacket) driverArgs.push("--reviewer-packet", reviewerPacket);
const l2 = spawnSync("python3", driverArgs, { encoding: "utf8" });
process.stdout.write(l2.stdout ?? "");
process.stderr.write(l2.stderr ?? "");
let l2report = null;
try { l2report = JSON.parse(l2.stdout); } catch { /* handled below */ }
if (!l2report || l2.status === 2) {
  console.log("REJECT  GATE_V3_DRIVER_ERROR  the Gate v3 host driver failed to produce a report — fail closed");
  failed = true;
} else {
  for (const f of l2report.substantive_failures ?? []) console.log(`REJECT  GATE_V3_SUBSTANTIVE  ${f}`);
  for (const f of l2report.schema_absence ?? []) console.log(`NOTED   GATE_V3_SCHEMA_ABSENCE  ${f}`);
  console.log(
    l2report.provenance_established
      ? "PROVENANCE: ESTABLISHED — independent reviewer packet supplied and verified by Gate v3 C01/C04"
      : "PROVENANCE: NOT ESTABLISHED — no verified independent reviewer packet (Gate v3 C01/C04 absence recorded); no independent review is claimed and SME stands 0/152",
  );
  if ((l2report.substantive_failures ?? []).length > 0) failed = true;
}

if (failed) {
  console.log("VERDICT  REJECT — unified ingestion gate, fail closed, nothing ingested");
  process.exit(1);
}
console.log("VERDICT  ACCEPT — unified ingestion gate pre-check pass (binding still requires the standing human binding gate; SME 0/152)");
process.exit(0);
