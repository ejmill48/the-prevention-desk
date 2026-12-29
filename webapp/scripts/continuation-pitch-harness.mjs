// In-Track Continuation Pitch — keying harness (Oct 26, 2026).
// Fixtures: hand-built Form B reports (hand-computed expectations)
// PLUS end-to-end runs through the real paceProfile → prescribeFix
// pipeline, so the keying is proven against the report's actual
// diagnosis machinery, not a parallel invention.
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
const fi1Json = readFileSync(`${W}/data/questions/fi1.json`, "utf8");
const ibcJson = readFileSync(`${W}/data/questions/ibc-fi1.json`, "utf8");
const stubs = {
  types: `export {};`,
  questions: `const fi1 = ${fi1Json}; export const bankFor = (c) => (c === "fi1" ? fi1 : []);`,
  ibc: `const ibcFi1 = ${ibcJson}; export const ibcPool = (c) => (c === "fi1" ? ibcFi1 : []);`,
};
const diagUrl = asUrl(tr("diagnostic.ts", [
  ['from "@/lib/types"', `from "${asUrl(stubs.types)}"`],
  ['from "@/lib/questions"', `from "${asUrl(stubs.questions)}"`],
  ['from "@/lib/ibc-data"', `from "${asUrl(stubs.ibc)}"`],
  ['from "@/lib/sprint-2024-dispositions"', `from "${asUrl('export const DISPOSITIONS_2024 = []; export const DISPOSITION_COUNTS = {}; export const SERVED_2024_VARIANTS = {};')}"`],
]));
const D = await import(diagUrl);
const P = await import(asUrl(tr("continuation-pitch.ts", [
  ['from "@/lib/diagnostic"', `from "${diagUrl}"`],
])));

let pass = 0, fail = 0;
const check = (n, c, extra = "") => { if (c) { pass++; } else { fail++; } console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };

// ── verbatim copy fences ─────────────────────────────────────────
check("OPENER verbatim (design + charge)", P.PITCH_OPENER ===
  "Your results end here. What follows is an offer — skip it freely; nothing about your report changes either way.");
check("FOLLOW-UP LINE verbatim (design draft copy)", P.FOLLOW_UP_LINE ===
  "Your Day 14 plan is still in your account whenever you want it — same track, picked up from your own results.");
check("HEADING names the track in full", P.PITCH_HEADING === "KEEP TRAINING — SAME TRACK: FIRE INSPECTOR I");
check("CLOSING verbatim (design draft copy)", P.PITCH_CLOSING ===
  "No new track. No starting over. The work you just measured continues in the same direction.");

// ── hand-built fixtures ──────────────────────────────────────────
const prof = (quadrant, quadrantLine) => ({
  correct: 30, total: 60, pct: 50, medianTimeCorrectSec: 100, withinBudgetPct: 50,
  p90TimeSec: 200, unfinished: 0, quadrant, quadrantLine, byDomain: {},
  failureModes: { "wrong-book": 0, "table-footnote": 0, "polarity-misread": 0, "ran-out-of-time": 0 },
  lookupLeaks: [],
});
const fix = (kind, weakDomains) => ({ kind, headline: "h", lines: [], weakDomains });

const content = P.continuationPitchFor({
  profile: prof("slow-wrong", D.QUADRANT_LINES["slow-wrong"]),
  fix: fix("content-first", ["Means of Egress", "Fire Protection Systems"]),
});
check("content fixture → content variant", content?.variant === "content");
check("content bottleneck names BOTH gap areas from the report",
  content?.bottleneckLine.includes("Means of Egress") && content?.bottleneckLine.includes("Fire Protection Systems"),
  content?.bottleneckLine ?? "");
check("content bottleneck carries the member's own quadrant line",
  content?.bottleneckLine.includes("Content gap first — the study route comes before pace work."));
check("content body is the study route (Guide and System)",
  content?.body.includes("Guide and System") && content?.body.includes("study, not more testing"));
check("content link routes same-track", content?.linkHref === "/cert/fi1");

const pace = P.continuationPitchFor({
  profile: prof("slow-right", D.QUADRANT_LINES["slow-right"]),
  fix: fix("sprint-drills", ["General Provisions"]),
});
check("pace fixture → pace variant", pace?.variant === "pace");
check("pace body is the PLUS layer + Timed Runs + full bank",
  pace?.body.includes("PLUS adds the drill-and-game layer") && pace?.body.includes("Timed Runs") &&
  pace?.body.includes("full Fire Inspector I question bank"));
check("pace bottleneck names the gap area", pace?.bottleneckLine.includes("General Provisions"));

const mixed = P.continuationPitchFor({
  profile: prof("fast-wrong", D.QUADRANT_LINES["fast-wrong"]),
  fix: fix("mixed", ["Means of Egress"]),
});
check("mixed fixture → NO block (design silent; no third pitch invented)", mixed === null);

// ── end-to-end through the real diagnosis pipeline ───────────────
const pool = D.diagnosticPool();
const byId = new Map(pool.map((q) => [q.id, q]));
const items = pool.slice(0, 6);
const T = (itemId, over) => ({
  itemId, answerIndex: 0, correct: false, timeSec: 60, firstActionSec: 5,
  route: "index", firstBookRight: true, footnoteChecked: true,
  exceptionChecked: true, flagged: false, secondPassCorrect: null,
  confidence: "unsure", ...over,
});
const e2e = (tele) => {
  const profile = D.paceProfile(tele, byId);
  return { profile, fix: D.prescribeFix(profile), pitch: null };
};
// slow + wrong → content
{
  const tele = items.map((q, i) => T(q.id, { correct: i < 2, timeSec: i < 2 ? 150 : 100 }));
  const r = e2e(tele);
  check("E2E slow-wrong quadrant", r.profile.quadrant === "slow-wrong", r.profile.quadrant);
  check("E2E slow-wrong fix kind", r.fix.kind === "content-first", r.fix.kind);
  const pitch = P.continuationPitchFor(r);
  check("E2E slow-wrong → content pitch", pitch?.variant === "content");
  check("E2E content bottleneck names the fix's own weak domains",
    r.fix.weakDomains.every((d) => pitch.bottleneckLine.includes(d)), pitch?.bottleneckLine ?? "");
}
// slow + right → pace
{
  const tele = items.map((q, i) => T(q.id, { correct: i < 5, timeSec: i < 5 ? 150 : 90 }));
  const r = e2e(tele);
  check("E2E slow-right quadrant", r.profile.quadrant === "slow-right", r.profile.quadrant);
  const pitch = P.continuationPitchFor(r);
  check("E2E slow-right → pace pitch", pitch?.variant === "pace");
}
// fast + wrong → mixed → no block
{
  const tele = items.map((q, i) => T(q.id, { correct: i < 2, timeSec: 45 }));
  const r = e2e(tele);
  check("E2E fast-wrong quadrant", r.profile.quadrant === "fast-wrong", r.profile.quadrant);
  check("E2E fast-wrong fix kind = mixed", r.fix.kind === "mixed", r.fix.kind);
  check("E2E fast-wrong → no pitch", P.continuationPitchFor(r) === null);
}

// ── NEVER DEFAULT DOWN (keying rule, Oct 26, 2026) ────────────────
check("content offer carries BOTH rungs at full standing",
  content?.rungs?.length === 2 &&
  content.rungs.some((r) => r.name === "Fire Inspector I Exam System" && r.price === 99) &&
  content.rungs.some((r) => r.name === "Fire Inspector I Study Guide" && r.price === 59),
  JSON.stringify(content?.rungs));
check("System-prescribed fixture resolves to the System offer at its rung",
  (content?.priceLine ?? "").includes("Fire Inspector I Exam System $99"));
check("no default-down framing anywhere in the pitch strings",
  !/just the guide|only the guide|start with the guide|cheaper|budget option|step up to the system/i.test(
    [content?.body ?? "", content?.priceLine ?? "", content?.linkLabel ?? ""].join("\n")));

// ── FIT THE PLUS TERM TO THE EXAM DATE (keying rule, Oct 26, 2026) ─
const NOW = new Date("2026-10-26T12:00:00Z");
const paceFit = (examDate) => P.continuationPitchFor(
  { profile: prof("slow-right", D.QUADRANT_LINES["slow-right"]), fix: fix("sprint-drills", ["General Provisions"]) },
  { examDate, now: NOW });
const fit152 = paceFit("2027-03-27"); // 152 days out — a five-month runway
check("152-day runway keys the 1-year term (Money's worked example)",
  fit152?.termFit?.termLabel === "1 year" && fit152?.termFit?.price === 99,
  JSON.stringify(fit152?.termFit));
check("fitted price line names the fitted term only",
  fit152?.priceLine === "PLUS — $99 for 1 year", fit152?.priceLine ?? "");
check("fit line states the date as a fact", (fit152?.termFit?.line ?? "").includes("March 27, 2027") &&
  (fit152?.termFit?.line ?? "").includes("covers that whole runway"), fit152?.termFit?.line ?? "");
check("fit line carries NO pressure framing",
  !/before your exam|hurry|only \d|left|countdown|expires|deadline|act now/i.test(fit152?.termFit?.line ?? ""));
const fit60 = paceFit("2026-12-25"); // 60 days out
check("60-day runway keys the 3-month term", fit60?.termFit?.termLabel === "3 months" && fit60?.termFit?.price === 39);
const fit120 = paceFit("2027-02-23"); // 120 days out
check("120-day runway keys the 6-month term", fit120?.termFit?.termLabel === "6 months" && fit120?.termFit?.price === 65);
const fitNone = paceFit(null);
check("no exam date → filed flat shape (all three terms print)",
  fitNone?.termFit === null && (fitNone?.priceLine ?? "").includes("$39 for 3 months") &&
  (fitNone?.priceLine ?? "").includes("$65 for 6 months") && (fitNone?.priceLine ?? "").includes("$99 for 1 year"));
const fitPast = paceFit("2026-10-01");
check("past exam date → no fit, flat shape stands", fitPast?.termFit === null);

// ── ONE-ASK SUPPRESSION fixtures (validation gate, Oct 26, 2026) ──
const S = (...slugs) => new Set(slugs);
check("owner of fi1-system → content pitch SUPPRESSED", P.pitchSuppressed(content, S("fi1-system"), false) === true);
check("owner via system-upgrade → content SUPPRESSED", P.pitchSuppressed(content, S("fi1-system-upgrade"), false) === true);
check("owner via systems-bundle → content SUPPRESSED", P.pitchSuppressed(content, S("systems-bundle"), false) === true);
check("owner via career-track → content SUPPRESSED", P.pitchSuppressed(content, S("career-track"), false) === true);
check("owner via all-access → content SUPPRESSED", P.pitchSuppressed(content, S("all-access"), false) === true);
check("owner via fi1-exam-room-kit → content SUPPRESSED", P.pitchSuppressed(content, S("fi1-exam-room-kit"), false) === true);
check("Guide-only owner → content pitch STANDS (System genuinely unowned)",
  P.pitchSuppressed(content, S("fi1-guide"), false) === false);
check("PLUS-active (owns no route) → content pitch STANDS (PLUS is not route ownership)",
  P.pitchSuppressed(content, S("plus-3mo"), true) === false);
check("non-owner → content pitch stands", P.pitchSuppressed(content, S(), false) === false);
check("PLUS-active → pace pitch SUPPRESSED", P.pitchSuppressed(pace, S("plus-6mo"), true) === true);
check("all-access → pace pitch SUPPRESSED (practice layer included)",
  P.pitchSuppressed(pace, S("all-access"), false) === true);
check("System owner, PLUS inactive → pace pitch STANDS (different goods)",
  P.pitchSuppressed(pace, S("fi1-system"), false) === false);
check("expired PLUS (not active, slug lapsed from active set) → pace pitch stands",
  P.pitchSuppressed(pace, S(), false) === false);

// ── claim/price fences over every member-facing pitch string ─────
const allText = [P.PITCH_OPENER, P.PITCH_HEADING, P.PITCH_CLOSING, P.FOLLOW_UP_LINE, P.FOUNDING_LINE,
  content?.bottleneckLine ?? "", content?.body ?? "", content?.priceLine ?? "",
  pace?.bottleneckLine ?? "", pace?.body ?? "", pace?.priceLine ?? "",
  fit152?.termFit?.line ?? "", fit152?.priceLine ?? ""].join("\n");
check("FOUNDING LINE verbatim where prices print", P.FOUNDING_LINE ===
  "Founding prices — for the founders who join now and grow with us. When prices step up, founders keep theirs.");
check("only the ruled catalog figures print (Guide 59 · System 99 · PLUS 39/65/99)",
  (content?.priceLine ?? "") === "Fire Inspector I Study Guide $59 · Fire Inspector I Exam System $99" &&
  (pace?.priceLine ?? "") === "PLUS — $39 for 3 months · $65 for 6 months · $99 for 1 year");
check("no DIAGNOSTIC-family or retail-Sprint figure prints (no 495 · no 149 · no per-seat framing)",
  !/495|149|per seat|per cohort/.test(allText));
check("no pass promise / guarantee language", !/guarantee|you will pass|pass the exam|passing score/i.test(allText));
check("no urgency / scarcity language", !/expires|limited time|only \d+ left|hurry|deadline/i.test(allText));
// Bleed guard (reconciliation §4.2): neither product may be shortened
// to bare "Sprint" as a buyer-facing label. The design's draft copy —
// passed as filed — contains exactly ONE "Sprint" occurrence: the
// possessive "your Sprint used" (the member's own sprint, not a
// product label). Assert that is the ONLY occurrence, so any future
// bare product naming fails loudly instead of being stripped away.
const sprintHits = ([P.PITCH_OPENER, P.PITCH_HEADING, P.PITCH_CLOSING, P.FOLLOW_UP_LINE,
  content?.bottleneckLine ?? "", content?.body ?? "", content?.linkLabel ?? "",
  pace?.bottleneckLine ?? "", pace?.body ?? "", pace?.linkLabel ?? ""].join("\n").match(/Sprint/g) ?? []);
check("the only 'Sprint' in pitch copy is the design's possessive 'your Sprint used'",
  sprintHits.length === 1 && (content?.body ?? "").includes("your Sprint used"),
  `hits=${sprintHits.length}`);
check("no FI-II step-up anywhere in the pitch", !/Inspector II|FI-II|Exam 67/.test(allText));

console.log(`\n${pass} passed / ${fail} failed`);
process.exit(fail ? 1 : 0);
