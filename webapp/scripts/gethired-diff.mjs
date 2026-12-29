#!/usr/bin/env node
/**
 * Get Hired differential battery (Lane K, RT10 spec (e)) — the
 * standing old-vs-new verdict gate.
 *
 * Compiles the engine at a base git ref and the working-tree
 * engine the way scripts/gethired-unit.mjs compiles standalone,
 * runs the shape corpus (scripts/gethired-diff-corpus.mjs)
 * through fabricationFindings on both, and prints a verdict-diff
 * census: every shape whose verdict changed, with its old and new
 * verdicts, grouped for pricing. The lane record must enumerate
 * and price every diff class this prints (COMMISSIONED /
 * PRICED COLLATERAL / RESIDUE); an unpriced diff fails the gate.
 *
 * Usage: node scripts/gethired-diff.mjs [baseRef]   (default e85e75a)
 * Exit 0 always — this is a measuring instrument; the census is
 * the product. Exit 1 only on harness failure (bad ref, compile
 * error, corpus error).
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildShapes } from "./gethired-diff-corpus.mjs";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO = path.resolve(WEBAPP, "..");
const BASE_REF = process.argv[2] ?? "e85e75a";
const LIBS = ["career.ts", "career-fixtures.ts", "gethired.ts", "gethired-fixtures.ts"];

function compile(libDir, tag) {
  const outDir = mkdtempSync(path.join(tmpdir(), tag));
  execFileSync(
    path.join(WEBAPP, "node_modules", ".bin", "tsc"),
    [
      ...LIBS.map((f) => path.join(libDir, f)),
      "--outDir", outDir,
      "--module", "commonjs",
      "--target", "es2022",
      "--skipLibCheck",
      "--strict",
    ],
    { stdio: "pipe" },
  );
  const require = createRequire(import.meta.url);
  return {
    career: require(path.join(outDir, "career.js")),
    railsFx: require(path.join(outDir, "career-fixtures.js")),
    gh: require(path.join(outDir, "gethired.js")),
    fx: require(path.join(outDir, "gethired-fixtures.js")),
  };
}

/* Extract the base ref's libs from git into a scratch directory. */
const baseDir = mkdtempSync(path.join(tmpdir(), "pd-gethired-diff-base-"));
for (const f of LIBS) {
  const content = execFileSync("git", ["-C", REPO, "show", `${BASE_REF}:webapp/lib/${f}`], {
    maxBuffer: 16 * 1024 * 1024,
  });
  fs.writeFileSync(path.join(baseDir, f), content);
}

console.log(`== Get Hired differential: base ${BASE_REF} vs working tree ==`);
const OLD = compile(baseDir, "pd-gethired-diff-old-");
const NEW = compile(path.join(WEBAPP, "lib"), "pd-gethired-diff-new-");
const shapes = buildShapes({ railsFx: NEW.railsFx, fx: NEW.fx });
console.log(`corpus: ${shapes.length} shapes`);

function verdict(run, shape) {
  const { answers, resumeText } = shape.make();
  const core = run.career.judgeApplicationCore(answers, run.railsFx.FIXTURE_TODAY);
  const r = run.gh.fabricationFindings(answers, core, resumeText);
  if (shape.cls === null) {
    return JSON.stringify({
      f: r.findings.map((x) => [x.class, x.disclosed]),
      mc: r.materialCount,
      fail: r.integrityFail,
    });
  }
  const f = r.findings.filter((x) => x.class === shape.cls);
  if (f.length === 0) return `none mc=${r.materialCount}`;
  return `${f.some((x) => !x.disclosed) ? "ARMED" : "DISCLOSED"}x${f.length} mc=${r.materialCount}`;
}

const diffs = [];
for (const shape of shapes) {
  const oldV = verdict(OLD, shape);
  const newV = verdict(NEW, shape);
  if (oldV !== newV) diffs.push({ id: shape.id, oldV, newV });
}

const groupOf = (id) => id.split(":").slice(0, 2).join(":");
const groups = new Map();
for (const d of diffs) {
  const g = groupOf(d.id);
  if (!groups.has(g)) groups.set(g, []);
  groups.get(g).push(d);
}
console.log(`\n== verdict-diff census: ${diffs.length} diffs over ${shapes.length} shapes, ${groups.size} classes ==`);
for (const [g, ds] of [...groups.entries()].sort()) {
  console.log(`\n-- ${g} (${ds.length}) --`);
  for (const d of ds) console.log(`  DIFF ${d.id}\n    old=${d.oldV}\n    new=${d.newV}`);
}
console.log(`\ngethired-diff: ${shapes.length} shapes, ${diffs.length} diffs, ${groups.size} diff classes`);
