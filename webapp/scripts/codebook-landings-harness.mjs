// F2 settlement — landings harness. codebookLandings (from the real
// CitationLinks module, transpiled with its codebook chain) is checked
// against an INDEPENDENT counter written from the resolver's raw
// outcomes (per-citation URL dedupe, rung tally) across four corpora.
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";
const tr = (s) => ts.transpileModule(s, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const url = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
const regUrl = url(tr(readFileSync("lib/codebook-registry.ts", "utf8")));
const cbUrl = url(tr(readFileSync("lib/codebook.ts", "utf8").replace('from "./codebook-registry"', `from "${regUrl}"`)));
const cb = await import(cbUrl);
let clSrc = readFileSync("components/CitationLinks.tsx", "utf8");
clSrc = clSrc.replace('from "@/lib/codebook"', `from "${cbUrl}"`);
const cl = await import(url(ts.transpileModule(clSrc, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React } }).outputText.replace(/import\s+React[^;]*;?/, "")));
function independent(citations) {
  let section = 0, chapter = 0;
  for (const c of citations) {
    if (!c) continue;
    const seen = new Set();
    for (const seg of cb.resolveCitation(c)) for (const o of seg.outcomes) {
      if (o.kind !== "link" || seen.has(o.url)) continue;
      seen.add(o.url);
      if (o.rung === "chapter") chapter++; else section++;
    }
  }
  return { section, chapter };
}
let pass = 0, fail = 0;
const check = (n, c) => { if (c) { pass++; } else { fail++; console.log("FAIL:", n); } };
const corpora = {
  "ibc-fi1": JSON.parse(readFileSync("data/questions/ibc-fi1.json", "utf8")),
  "ibc-fi2": JSON.parse(readFileSync("data/questions/ibc-fi2.json", "utf8")),
  "fi2": JSON.parse(readFileSync("data/questions/fi2.json", "utf8")),
  "fi2-timed": JSON.parse(readFileSync("data/questions/fi2-timed.json", "utf8")),
};
for (const [name, items] of Object.entries(corpora)) {
  const cites = items.map((q) => q.citation);
  const a = cl.codebookLandings(cites);
  const b = independent(cites);
  check(`${name}: landings match independent count (${a.section}s/${a.chapter}c)`, a.section === b.section && a.chapter === b.chapter);
}
const ibcAll = cl.codebookLandings([...corpora["ibc-fi1"], ...corpora["ibc-fi2"]].map((q) => q.citation));
check("IBC pools: 13 total landings", ibcAll.section + ibcAll.chapter === 13);
check("empty set → zeros", JSON.stringify(cl.codebookLandings([])) === JSON.stringify({ section: 0, chapter: 0 }));
check("nulls tolerated", JSON.stringify(cl.codebookLandings([null, undefined])) === JSON.stringify({ section: 0, chapter: 0 }));
console.log(`LANDINGS HARNESS: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
