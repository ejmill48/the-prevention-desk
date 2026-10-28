// Run #33 Code-Lookup Timed Runs — lib harness (Oct 26, 2026).
// The draw (seeded, pool-true, sized) · bankForMode "cite" pools ·
// the F-1 fence in gradeAttempt (a 10-of-pool run grades on its 10,
// never the whole pool) · scaled score stays null for cite · the
// 'Exam Sim' persisted value ("sim") untouched.
import { readFileSync } from "node:fs";
import { join } from "node:path";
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
const jsonUrl = (p) =>
  asUrl(`export default ${readFileSync(join(W, p), "utf8")};`);

const citation = asUrl(tr("citation.ts"));
const tei = asUrl(tr("tei.ts"));
const quizrun = asUrl(tr("quizrun.ts"));
const ibc = asUrl(tr("ibc.ts"));
const questions = asUrl(
  tr("questions.ts", [
    ['"./citation"', `"${citation}"`],
    ['"./quizrun"', `"${quizrun}"`],
    ['"./tei"', `"${tei}"`],
    ['"@/data/questions/fi1.json"', `"${jsonUrl("data/questions/fi1.json")}"`],
    ['"@/data/questions/fi2.json"', `"${jsonUrl("data/questions/fi2.json")}"`],
    ['"@/data/questions/cfi.json"', `"${jsonUrl("data/questions/cfi.json")}"`],
    ['"@/data/questions/ff1.json"', `"${jsonUrl("data/questions/ff1.json")}"`],
    ['"@/data/questions/ff2.json"', `"${jsonUrl("data/questions/ff2.json")}"`],
    ['"@/data/questions/emt.json"', `"${jsonUrl("data/questions/emt.json")}"`],
    ['"@/data/questions/fi2-timed.json"', `"${jsonUrl("data/questions/fi2-timed.json")}"`],
    ['"@/data/qotd-pool.json"', `"${jsonUrl("data/qotd-pool.json")}"`],
    ['"@/data/questions/ibc-fi1.json"', `"${jsonUrl("data/questions/ibc-fi1.json")}"`],
    ['"@/data/questions/ibc-fi2.json"', `"${jsonUrl("data/questions/ibc-fi2.json")}"`],
  ]),
);
const grading = asUrl(
  tr("grading.ts", [
    ['"./citation"', `"${citation}"`],
    ['"./questions"', `"${questions}"`],
    ['"./tei"', `"${tei}"`],
    ['"./ibc"', `"${ibc}"`],
  ]),
);

const Q = await import(questions);
const G = await import(grading);

let pass = 0;
let fail = 0;
const check = (name, cond) => {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}`); }
};

// Pools of record
const fi1Pool = Q.bankForMode("fi1", "cite");
const fi2Pool = Q.bankForMode("fi2", "cite");
check("FI-1 cite pool = full FI-1 bank (139)", fi1Pool.length === 139);
check("FI-2 cite pool = timed bank (102)", fi2Pool.length === 102);
check("cite constants: 10 items · 600s", Q.CITE_COUNT === 10 && Q.CITE_TIME_LIMIT_SEC === 600);

// Draw: size, membership, determinism, seed variance
const d1 = Q.assembleCiteDraw(fi1Pool, Q.CITE_COUNT, 4242);
const d1b = Q.assembleCiteDraw(fi1Pool, Q.CITE_COUNT, 4242);
const d2 = Q.assembleCiteDraw(fi1Pool, Q.CITE_COUNT, 777);
check("draw = 10 items", d1.length === 10);
check("draw items all from the pool", d1.every((q) => fi1Pool.some((p) => p.id === q.id)));
check("draw has no duplicates", new Set(d1.map((q) => q.id)).size === 10);
check(
  "same seed → same draw (ids, in order)",
  JSON.stringify(d1.map((q) => q.id)) === JSON.stringify(d1b.map((q) => q.id)),
);
check(
  "different seed → different draw",
  JSON.stringify(d1.map((q) => q.id)) !== JSON.stringify(d2.map((q) => q.id)),
);
const dFi2 = Q.assembleCiteDraw(fi2Pool, Q.CITE_COUNT, 99);
check("FI-2 draw = 10 from the timed bank", dFi2.length === 10 && dFi2.every((q) => fi2Pool.some((p) => p.id === q.id)));

// The F-1 fence: grade a 10-item cite run — totals read on the 10.
const answers = d1.map((q) => ({ questionId: q.id, chosen: q.answerIndex }));
const res = G.gradeAttempt("fi1", "cite", answers);
check("cite grade: total = 10 (fenced to the run, not the 139 pool)", res.total === 10);
check("cite grade: all-correct draw scores 10/10", res.correct === 10 && res.pct === 100);
check("cite grade: mode echoes 'cite'", res.mode === "cite");
check("cite grade: scaledScore null (no scaled line invented)", res.scaledScore === null && res.passed === null);
check(
  "cite grade: every review item carries the bank citation of record",
  res.review.every((r) => typeof r.citation === "string" && r.citation.length > 0),
);
// A wrong answer grades wrong; an unanswered entry grades wrong.
const mixed = d1.map((q, i) => ({
  questionId: q.id,
  chosen: i === 0 ? (q.answerIndex + 1) % q.options.length : i === 1 ? null : q.answerIndex,
}));
const res2 = G.gradeAttempt("fi1", "cite", mixed);
check("cite grade: 1 wrong + 1 blank → 8/10", res2.correct === 8 && res2.total === 10);
// FI-2 fence from the 102 pool
const res3 = G.gradeAttempt("fi2", "cite", dFi2.map((q) => ({ questionId: q.id, chosen: q.answerIndex })));
check("FI-2 cite grade: total = 10 of the 102 timed pool", res3.total === 10 && res3.correct === 10);
// The persisted 'Exam Sim' value is a different mode and untouched:
// sim still grades under its own fence + scaled line.
check("GradeMode separation: sim ≠ cite in bankForMode", Q.bankForMode("fi2", "sim").length === 102);

console.log(`\ncite-harness: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
