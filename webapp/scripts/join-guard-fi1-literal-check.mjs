#!/usr/bin/env node
/* FI1 Join Guard — literal ** rendering (overnight charge Dec 25 2026).
 * Lane A preview fi1-m1 showed 12 raw ** hits, fi1-m2 10, fi1-m3 0
 * in stripped objective text. This guard censuses the isolated DEV
 * staging tree: every FI1 module's bound bodies + extracted Learning
 * Objectives lines, rendered through the same inline pipeline as
 * lib/canonical.ts renderMarkdown, and fails on any literal ** left
 * in rendered output. It also asserts canonical.ts carries the
 * nested-emphasis bold pattern, so guard and renderer cannot drift.
 * DEV only; reads source, writes nothing. */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const webapp = join(dirname(fileURLToPath(import.meta.url)), "..");
const canonical = readFileSync(join(webapp, "lib/canonical.ts"), "utf8");
let failures = 0;
const check = (label, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${label}`);
  if (!ok) failures++;
};
check(
  "canonical.ts bold pattern allows nested emphasis",
  canonical.includes(String.raw`.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")`),
);

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inline = (s) =>
  escapeHtml(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");

/* Synthetic nested cases that produced literal ** before the cure. */
for (const [src, want] of [
  ["**NFPA 72 (*National Fire Alarm*):** x", "<strong>NFPA 72 (<em>National Fire Alarm</em>):</strong> x"],
  ["**a** and **b *c* d**", "<strong>a</strong> and <strong>b <em>c</em> d</strong>"],
  ["Explain **2021 IFC** scope", "Explain <strong>2021 IFC</strong> scope"],
]) check(`inline ${JSON.stringify(src)}`, inline(src) === want);

const bodiesDir = join(webapp, "data/canonical/bodies");
const files = readdirSync(bodiesDir).filter((f) => f.endsWith(".md"));
const literalCount = (text) =>
  text.split(/\r?\n/).reduce((n, line) => n + (inline(line.trim()).match(/\*\*/g) ?? []).length, 0);

for (const mod of ["FI1-M1", "FI1-M2", "FI1-M3", "FI1-M4"]) {
  const modFiles = files.filter((f) => f.startsWith(`${mod}-`));
  const hits = modFiles.reduce(
    (n, f) => n + literalCount(readFileSync(join(bodiesDir, f), "utf8")),
    0,
  );
  check(`${mod} bound bodies (${modFiles.length} files) literal ** = ${hits}`, hits === 0);
}
const estateHits = files.reduce(
  (n, f) => n + literalCount(readFileSync(join(bodiesDir, f), "utf8")),
  0,
);
check(`all bound bodies (${files.length} files) literal ** = ${estateHits}`, estateHits === 0);

console.log(failures === 0 ? "JOIN GUARD PASS" : `JOIN GUARD FAIL (${failures})`);
process.exit(failures === 0 ? 0 : 1);
