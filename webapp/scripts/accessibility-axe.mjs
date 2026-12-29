// Accessibility lane 2026-10-23 — axe-core structural audit over the static faces.
// Method: jsdom (scripts enabled ONLY to inject axe; page scripts are NOT loaded —
// resources:"usable" is off, so baked faces run scriptless, matching the static census).
// color-contrast is DISABLED in axe: contrast authority for this estate is the
// source-computed census (accessibility-census.mjs), because jsdom's cascade
// provably diverges from browsers on this layered stylesheet (537-rule parse,
// media-layer flattening — see the lane record). Axe here audits STRUCTURE:
// names, labels, aria validity, landmarks, heading order, duplicate ids, tab order hints.
// Usage: A11Y_SET=app|site node accessibility-axe.mjs  (appends JSONL per doc)
import { readFileSync, writeFileSync, appendFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const require2 = createRequire("/home/hatch/workspace/tmp-build/rig/package.json");
const { JSDOM } = require2("jsdom");
const axeSrc = readFileSync(join(ROOT, "webapp/node_modules/axe-core/axe.min.js"), "utf8");
const SET = process.env.A11Y_SET || "app";
const dir = SET === "app" ? join(ROOT, "files/app") : join(ROOT, "files/site");
const outPath = join(ROOT, `hidden_files/accessibility-2026-10-23/axe-${SET}-2026-10-23.jsonl`);
writeFileSync(outPath, "");

const files = readdirSync(dir).filter((f) => f.endsWith(".html")).sort();
console.log(`AXE ${SET}: ${files.length} docs`);
let totV = 0, totP = 0, totI = 0;
for (const f of files) {
  const html = readFileSync(join(dir, f), "utf8");
  try {
    const dom = new JSDOM(html, { url: "https://desk.invalid/", runScripts: "dangerously", pretendToBeVisual: true });
    const w = dom.window;
    const s = w.document.createElement("script");
    s.textContent = axeSrc;
    w.document.head.appendChild(s);
    const r = await w.axe.run(w.document, { rules: { "color-contrast": { enabled: false } } });
    const row = {
      doc: f, violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: (v.nodes[0]?.target || []).join(" ") })),
      incomplete: r.incomplete.map((v) => v.id), passes: r.passes.length,
    };
    totV += r.violations.length; totP += r.passes.length; totI += r.incomplete.length;
    appendFileSync(outPath, JSON.stringify(row) + "\n");
    console.log(`  ${f}: violations=${r.violations.length} passes=${r.passes.length} incomplete=${r.incomplete.length}`);
    w.close();
  } catch (e) {
    appendFileSync(outPath, JSON.stringify({ doc: f, error: String(e).slice(0, 160) }) + "\n");
    console.log(`  ${f}: ERROR ${String(e).slice(0, 100)}`);
  }
}
console.log(`AXE ${SET} TOTAL: violation-rules=${totV} passes=${totP} incomplete-rules=${totI}`);
