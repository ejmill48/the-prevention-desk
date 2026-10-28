// Deployment-layer assembler (wave 2026-10-22) — authored for this deploy.
// Files over the deploy channel's per-file cap ship as byte-split parts in
// deploy-parts/; this rebuilds them before `next build` and verifies every
// file's SHA-1 + size against assemble-manifest.json, failing the build
// loudly on any mismatch.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const manifest = JSON.parse(readFileSync("assemble-manifest.json", "utf8"));
for (const entry of manifest) {
  const chunks = entry.parts.map((p) => readFileSync(`deploy-parts/${p}`));
  const buf = Buffer.concat(chunks);
  const sha = createHash("sha1").update(buf).digest("hex");
  if (sha !== entry.sha || buf.length !== entry.size) {
    console.error(`assemble: SHA-1 mismatch for ${entry.file}`);
    process.exit(1);
  }
  mkdirSync(dirname(entry.file), { recursive: true });
  writeFileSync(entry.file, buf);
  console.log(`assemble: ${entry.file} OK (${buf.length} bytes)`);
}
console.log(`assemble: all ${manifest.length} files rebuilt and verified`);
