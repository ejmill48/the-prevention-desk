import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";
const tr = (s) => ts.transpileModule(s, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const url = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
const L = new URL("./lib/", `file://${process.cwd()}/`).pathname;
const reg = await import(url(tr(readFileSync(`${L}codebook-registry.ts`, "utf8"))));
let cbSrc = readFileSync(`${L}codebook.ts`, "utf8");
cbSrc = cbSrc.replace(/from "\.\/codebook-registry"/, `from "${url(tr(readFileSync(`${L}codebook-registry.ts`, "utf8")))}"`);
const cb = await import(url(tr(cbSrc)));
for (const pool of ["ibc-fi1", "ibc-fi2"]) {
  const items = JSON.parse(readFileSync(`data/questions/${pool}.json`, "utf8"));
  let lit = 0; const chapters = {};
  for (const q of items) {
    const segs = cb.resolveCitation(q.citation);
    const links = segs.flatMap((s) => s.outcomes).filter((o) => o.kind === "link");
    if (links.length) { lit++; for (const l of links) { const m = l.url.match(/chapter[_-]?(\d+)|CH(\d+)/i); } }
  }
  console.log(`${pool}: ${lit}/${items.length} link-bearing`);
}
