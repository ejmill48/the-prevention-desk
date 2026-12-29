// Diagnostic Stage 1, Build 1 — data-layer harness.
// Proves: tag derivation against the real pools · weighted disjoint
// Form A/B assembly (60/60, zero overlap, actual mixes printed) ·
// determinism by candidate seed.
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const tr = (f, reps = []) => {
  let js = ts.transpileModule(readFileSync(`${W}/lib/${f}`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [a, b] of reps) js = js.split(a).join(b);
  return js;
};
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;

// Minimal stand-ins for the two server imports diagnostic.ts uses:
// the pools are read straight from the bank JSONs (the same bytes).
const fi1Json = readFileSync(`${W}/data/questions/fi1.json`, "utf8");
const ibcJson = readFileSync(`${W}/data/questions/ibc-fi1.json`, "utf8");
const questionsStub = `
  const fi1 = ${fi1Json};
  export const bankFor = (cert) => (cert === "fi1" ? fi1 : []);
`;
const ibcStub = `
  const ibcFi1 = ${ibcJson};
  export const ibcPool = (cert) => (cert === "fi1" ? ibcFi1 : []);
`;
const typesStub = `export {};`;
const dispStubUrl = asUrl(`export const DISPOSITIONS_2024 = []; export const DISPOSITION_COUNTS = {}; export const SERVED_2024_VARIANTS = {};`);
const diagUrl = asUrl(
  tr("diagnostic.ts", [
    ['from "@/lib/sprint-2024-dispositions"', `from "${dispStubUrl}"`],
    ['from "@/lib/types"', `from "${asUrl(typesStub)}"`],
    ['from "@/lib/questions"', `from "${asUrl(questionsStub)}"`],
    ['from "@/lib/ibc-data"', `from "${asUrl(ibcStub)}"`],
  ]),
);
const D = await import(diagUrl);

let pass = 0, fail = 0;
const check = (n, c, extra = "") => { if (c) { pass++; } else { fail++; } console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };

const pool = D.diagnosticPool();
console.log(`pool: ${pool.length} items`);
check("pool = 139 unique items (fi1.json embeds the 44 module items; dedupe holds)", pool.length === 139 && new Set(pool.map((q) => q.id)).size === 139);

// Tag census + spot checks against known citations.
const census = { book: {}, lookup: {}, table: 0 };
for (const q of pool) {
  const t = D.tagItem(q);
  census.book[t.book] = (census.book[t.book] || 0) + 1;
  census.lookup[t.lookup] = (census.lookup[t.lookup] || 0) + 1;
  if (t.table) census.table++;
}
console.log("tag census:", JSON.stringify(census));
const byId = new Map(pool.map((q) => [q.id, q]));
const t1 = D.tagItem(byId.get("fi1-ibc-001")); // "2021 IBC Table 504.3"
check("IBC table item tags book=IBC lookup=table", t1.book === "IBC" && t1.lookup === "table" && t1.table === true, JSON.stringify(t1));
const ifsta = pool.find((q) => /^IFSTA/.test(q.citation ?? "") && !/§/.test(q.citation ?? ""));
const t2 = D.tagItem(ifsta);
check("IFSTA-only item tags book=IFSTA lookup=recall", t2.book === "IFSTA" && t2.lookup === "recall", `${ifsta.id} ${JSON.stringify(t2)}`);
check("every item tags (no nulls)", pool.every((q) => { const t = D.tagItem(q); return t.book && t.lookup; }));

// Assembly: sizes, disjointness, determinism, mixes.
const { A, B } = D.assembleForms(pool, "cand-001");
console.log("A mix:", JSON.stringify(A.mix), "target:", JSON.stringify(A.targetMix));
console.log("B mix:", JSON.stringify(B.mix));
check("both forms are 60", A.itemIds.length === 60 && B.itemIds.length === 60);
check("forms are disjoint per candidate", new Set([...A.itemIds, ...B.itemIds]).size === 120);
check("mix sums to 60 on both", Object.values(A.mix).reduce((a, b) => a + b, 0) === 60 && Object.values(B.mix).reduce((a, b) => a + b, 0) === 60);
const again = D.assembleForms(pool, "cand-001");
check("same seed → identical forms", JSON.stringify(again.A.itemIds) === JSON.stringify(A.itemIds) && JSON.stringify(again.B.itemIds) === JSON.stringify(B.itemIds));
const other = D.assembleForms(pool, "cand-002");
check("different seed → different forms", JSON.stringify(other.A.itemIds) !== JSON.stringify(A.itemIds));
check("targets come from the weights record (18/48/17/17 of 60)", A.targetMix["General Inspection Administration"] === 11 && A.targetMix["General Provisions for Fire Safety"] === 29 && A.targetMix["Occupancies"] === 10 && A.targetMix["Regulated Materials and Processes"] === 10, JSON.stringify(A.targetMix));
check("all form items are pool items", [...A.itemIds, ...B.itemIds].every((id) => byId.has(id)));

// Audit-cure cases (F-02 spread · F-11 per-enrolment seeds).
for (const [name, form] of [["A", A], ["B", B]]) {
  const first30 = form.itemIds.slice(0, 30).map((id) => D.tagItem(byId.get(id)));
  check(`form ${name}: §3.2 spread — first 30 carry recall + table lookups (F-02)`,
    first30.some((t) => t.lookup === "recall") && first30.some((t) => t.lookup === "table"),
    JSON.stringify(first30.map((t) => t.lookup)));
}
const enrol1 = D.assembleForms(pool, "user-x:diag_1");
const enrol2 = D.assembleForms(pool, "user-x:diag_2");
check("per-enrolment seeds give one user different forms (F-11)",
  JSON.stringify(enrol1.A.itemIds) !== JSON.stringify(enrol2.A.itemIds));

console.log(`DIAGNOSTIC HARNESS: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
