#!/usr/bin/env node
/**
 * Miss-journal ruled-logic battery — lib/miss-journal.ts (Hour 111:
 * the cause list, the session cap, the retry gap, the intake
 * parser, the session grouping, the weekly pattern view) plus the
 * Increment 08 wiring statics (the seam, the two routes, the card
 * route exist and carry their contracts).
 *
 * It compiles lib/miss-journal.ts standalone (mirroring
 * practice-state-harness.mjs) and drives the pure logic against
 * fixtures. The seam and routes are server modules (Supabase /
 * dev-store imports) and are NOT executed here: their behavior is
 * proven by the served smoke in the increment's functional pass,
 * and this battery pins the logic they are built from plus the
 * statics of their contracts. Browser behavior is NOT TESTED
 * here — Slappy2's environment owns that pass.
 *
 * Fixtures only — no shipped data is touched. No server, no
 * network. Exit 1 on any failure.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

let passed = 0;
let failed = 0;
const failures = [];
function check(cond, label, detail = "") {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    failures.push(label);
    console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

console.log("== Miss journal: compiling lib/miss-journal.ts standalone ==");
const outDir = mkdtempSync(path.join(tmpdir(), "pd-miss-journal-"));
execFileSync(
  path.join(WEBAPP, "node_modules", ".bin", "tsc"),
  [
    path.join(WEBAPP, "lib", "miss-journal.ts"),
    "--outDir", outDir,
    "--module", "commonjs",
    "--target", "es2022",
    "--skipLibCheck",
    "--resolveJsonModule",
    "--esModuleInterop",
  ],
  { stdio: "pipe" },
);
/* tsc's rootDir follows the inputs' common root: lib/miss-journal.ts
 * pulls only lib/types.ts, so the output lands at the outDir root
 * (the practice module's wider import graph puts its output under
 * lib/ — accept either). */
const compiledPath = [
  path.join(outDir, "miss-journal.js"),
  path.join(outDir, "lib", "miss-journal.js"),
].find((p) => fs.existsSync(p));
check(compiledPath !== undefined, "standalone compile produced miss-journal.js");
const require = createRequire(import.meta.url);
const mj = require(compiledPath);
const {
  MISS_CAUSES,
  MISS_PAIR_CAUSE_ID,
  MISS_JOURNAL_SESSION_CAP,
  MISS_JOURNAL_RETRY_GAP_MS,
  MISS_JOURNAL_CAPS,
  missCauseLabel,
  parseMissJournalEntry,
  missJournalRetryDueAt,
  missJournalRetryState,
  groupMissJournalSessions,
  missJournalPattern,
} = mj;

/* ================= A · the ruled constants ================= */
console.log("\n== A · ruled constants ==");
check(MISS_CAUSES.length === 6, "A1 the cause list carries exactly six causes");
check(
  MISS_CAUSES.filter((c) => c.pair === true).length === 1,
  "A2 exactly one cause carries the pair mark",
);
check(MISS_PAIR_CAUSE_ID === "mixed-up-pair", "A3 the pair cause is derived, and is mixed-up-pair");
check(MISS_JOURNAL_SESSION_CAP === 3, "A4 the session cap is three (hard rule)");
check(MISS_JOURNAL_RETRY_GAP_MS === 48 * 3600 * 1000, "A5 the retry gap is 48 hours");
check(missCauseLabel("misread") === "Misread the question", "A6 cause labels resolve from the list");
check(missCauseLabel("nonsense") === "Unrecorded cause", "A7 an unknown cause reads as unrecorded, never invented");

/* ================= B · the intake parser ================= */
console.log("\n== B · intake parser (the allowlist is the fence) ==");
const goodQuestion = {
  sessionId: "ses_1",
  cert: "fi1",
  mode: "system",
  itemRef: { kind: "question", questionId: "fi1-q-001" },
  thought: "I read it as the occupant load factor.",
  causeId: "misread",
  fix: "Read the stem twice before the options.",
};
const parsed = parseMissJournalEntry(goodQuestion);
check(parsed !== null, "B1 a well-formed question entry parses");
check(
  parsed && !("ownerId" in parsed) && !("owner_id" in parsed),
  "B2 the parsed record carries no owner field — the seam derives the owner",
);
check(
  parseMissJournalEntry({ ...goodQuestion, ownerId: "someone-else" }) !== null &&
    !("ownerId" in parseMissJournalEntry({ ...goodQuestion, ownerId: "someone-else" })),
  "B3 an owner id in the body is ignored by construction",
);
check(
  parseMissJournalEntry({
    ...goodQuestion,
    itemRef: { kind: "topic", text: "Egress capacity factors" },
  }) !== null,
  "B4 a topic-line entry parses",
);
check(
  parseMissJournalEntry({ ...goodQuestion, causeId: "mixed-up-pair" }) === null,
  "B5 the pair cause without its pair cannot stand",
);
check(
  parseMissJournalEntry({
    ...goodQuestion,
    causeId: "mixed-up-pair",
    pairA: "15 net",
    pairB: "15 gross",
  })?.pairA === "15 net",
  "B6 the pair cause with its pair parses and keeps the pair",
);
const pairOnWrongCause = parseMissJournalEntry({
  ...goodQuestion,
  pairA: "x",
  pairB: "y",
});
check(
  pairOnWrongCause !== null && pairOnWrongCause.pairA === null && pairOnWrongCause.pairB === null,
  "B7 a pair riding another cause is forced null — the shape is the fence",
);
check(parseMissJournalEntry({ ...goodQuestion, causeId: "unknown" }) === null, "B8 an unknown cause is refused");
check(parseMissJournalEntry({ ...goodQuestion, cert: "nope" }) === null, "B9 an unknown cert is refused");
check(parseMissJournalEntry({ ...goodQuestion, thought: "   " }) === null, "B10 an empty thought is refused");
check(parseMissJournalEntry({ ...goodQuestion, fix: "" }) === null, "B11 an empty fix is refused");
check(parseMissJournalEntry(null) === null && parseMissJournalEntry("x") === null, "B12 non-object bodies are refused");
const longThought = parseMissJournalEntry({
  ...goodQuestion,
  thought: "x".repeat(500),
});
check(
  longThought !== null && longThought.thought.length === MISS_JOURNAL_CAPS.thought,
  "B13 overlong text is capped at the field cap, never stored whole beyond it",
);
const withStem = parseMissJournalEntry({ ...goodQuestion, stem: "the copied question text" });
check(
  withStem !== null && !("stem" in withStem),
  "B14 a stem field in the body is dropped — there is no stem-paste path",
);

/* ================= C · retry derivation ================= */
console.log("\n== C · retry derivation (the single rule) ==");
const T0 = "2026-12-01T00:00:00.000Z";
const t0ms = new Date(T0).getTime();
check(
  missJournalRetryDueAt(T0, []) === new Date(t0ms + MISS_JOURNAL_RETRY_GAP_MS).toISOString(),
  "C1 no outcomes yet → due at createdAt + 48h",
);
const shaky = [{ at: "2026-12-03T00:00:00.000Z", held: false }];
check(
  missJournalRetryDueAt(T0, shaky) ===
    new Date(new Date(shaky[0].at).getTime() + MISS_JOURNAL_RETRY_GAP_MS).toISOString(),
  "C2 a still-shaky retry re-dues at +48h from that retry",
);
const heldHist = [
  { at: "2026-12-03T00:00:00.000Z", held: false },
  { at: "2026-12-05T00:00:00.000Z", held: true },
];
check(
  missJournalRetryDueAt(T0, heldHist) ===
    new Date(new Date(heldHist[0].at).getTime() + MISS_JOURNAL_RETRY_GAP_MS).toISOString(),
  "C3 a held outcome takes the entry out of rotation — the due moment that brought the member to it stands",
);
const entry = (over) => ({
  id: "mjr_x",
  ownerId: "u1",
  sessionId: "ses_1",
  cert: "fi1",
  mode: "system",
  itemRef: { kind: "topic", text: "t" },
  thought: "t",
  causeId: "misread",
  causeLabel: "Misread the question",
  pairA: null,
  pairB: null,
  fix: "f",
  createdAt: T0,
  retry: { dueAt: missJournalRetryDueAt(T0, []), history: [] },
  ...over,
});
check(
  missJournalRetryState(entry({}), new Date(t0ms + 1000)) === "waiting",
  "C4 before the gap the state is waiting",
);
check(
  missJournalRetryState(entry({}), new Date(t0ms + MISS_JOURNAL_RETRY_GAP_MS + 1000)) === "due",
  "C5 after the gap the state is due",
);
check(
  missJournalRetryState(
    entry({ retry: { dueAt: missJournalRetryDueAt(T0, heldHist), history: heldHist } }),
    new Date(t0ms + 365 * 24 * 3600 * 1000),
  ) === "held",
  "C6 a last-held entry reads held at any clock — state derives from history, never a stored flag",
);

/* ================= D · sessions + pattern ================= */
console.log("\n== D · session grouping + the pattern view ==");
const mk = (id, sessionId, createdAt, causeId, causeLabel, pairA = null, pairB = null) =>
  entry({ id, sessionId, createdAt, causeId, causeLabel, pairA, pairB, retry: { dueAt: missJournalRetryDueAt(createdAt, []), history: [] } });
const sessions = groupMissJournalSessions([
  mk("a", "ses_1", "2026-12-10T00:00:00.000Z", "misread", "Misread the question"),
  mk("b", "ses_1", "2026-12-10T01:00:00.000Z", "rushed", "Rushed / time"),
  mk("c", "ses_1", "2026-12-10T02:00:00.000Z", "rushed", "Rushed / time"),
  mk("d", "ses_2", "2026-12-11T00:00:00.000Z", "guessed", "Guessed"),
]);
check(sessions.length === 2, "D1 entries group by session");
const ses1 = sessions.find((s) => s.sessionId === "ses_1");
check(ses1.standing === 3 && ses1.room === 0, "D2 the cap counts standing entries — a full session has no room");
check(sessions[0].sessionId === "ses_2", "D3 sessions order newest first by latest entry");

const now = new Date("2026-12-12T00:00:00.000Z");
check(
  missJournalPattern([mk("a", "s", "2026-12-11T00:00:00.000Z", "rushed", "Rushed / time")], now).kind === "empty",
  "D4 one entry in the window is never a pattern",
);
const pat = missJournalPattern(
  [
    mk("a", "s", "2026-12-11T00:00:00.000Z", "rushed", "Rushed / time"),
    mk("b", "s", "2026-12-11T01:00:00.000Z", "rushed", "Rushed / time"),
    mk("c", "s", "2026-12-11T02:00:00.000Z", "misread", "Misread the question"),
    mk("old", "s", "2026-11-01T00:00:00.000Z", "guessed", "Guessed"),
  ],
  now,
);
check(pat.kind === "ready" && pat.windowEntries === 3, "D5 the window is the rolling 7 days — older entries stand outside it");
check(
  pat.kind === "ready" && pat.topCauses.length === 1 && pat.topCauses[0].causeId === "rushed" && pat.topCauses[0].count === 2,
  "D6 the top cause is the member's own most frequent, counted",
);
const tie = missJournalPattern(
  [
    mk("a", "s", "2026-12-11T00:00:00.000Z", "rushed", "Rushed / time"),
    mk("b", "s", "2026-12-11T01:00:00.000Z", "misread", "Misread the question"),
  ],
  now,
);
check(
  tie.kind === "ready" && tie.topCauses.length === 2,
  "D7 ties are named whole — every cause at the maximum count is returned",
);
const pairPat = missJournalPattern(
  [
    mk("a", "s", "2026-12-11T00:00:00.000Z", "mixed-up-pair", "Mixed up a pair", "Net", "Gross"),
    mk("b", "s", "2026-12-11T01:00:00.000Z", "mixed-up-pair", "Mixed up a pair", "net", "gross"),
  ],
  now,
);
check(
  pairPat.kind === "ready" && pairPat.topPairs !== null && pairPat.topPairs.length === 1 && pairPat.topPairs[0].count === 2,
  "D8 pairs group on the member's own words, trimmed and case-folded",
);

/* ================= E · Increment 08 wiring statics ================= */
console.log("\n== E · Increment 08 wiring statics ==");
const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
check(fs.existsSync(path.join(WEBAPP, "lib/miss-journal.server.ts")), "E1 the seam stands at lib/miss-journal.server.ts");
check(fs.existsSync(path.join(WEBAPP, "app/api/miss-journal/route.ts")), "E2 the collection route stands");
check(fs.existsSync(path.join(WEBAPP, "app/api/miss-journal/entry/route.ts")), "E3 the entry-act route stands");
check(fs.existsSync(path.join(WEBAPP, "app/profile/miss-journal/card/page.tsx")), "E4 the card route stands at /profile/miss-journal/card");
const seam = read("lib/miss-journal.server.ts");
check(
  seam.includes("ownerId: _ownerId") || seam.includes("project("),
  "E5 the seam projects ownerId off every read",
);
check(
  seam.includes("listMissJournalEntries") && seam.includes("insertMissJournalEntry"),
  "E6 the seam's dev branch rides the store's journal verbs",
);
const route = read("app/api/miss-journal/route.ts");
check(
  route.includes("status: 401") && route.includes("status: 409") && route.includes("status: 503"),
  "E7 the collection route carries the components' contract: 401 sign-in · 409 cap · 503 unavailable",
);
const entryRoute = read("app/api/miss-journal/entry/route.ts");
check(
  entryRoute.includes('b.act === "delete"') && entryRoute.includes('b.act === "retry"'),
  "E8 the entry route carries the delete + retry acts",
);
const card = read("app/profile/miss-journal/card/page.tsx");
check(
  card.includes("BlankCard") && card.includes("MISS_CAUSES"),
  "E9 the card page renders blank cards from the ruled cause list",
);
const face = read("app/profile/miss-journal/page.tsx");
check(
  !face.includes("storage seam is\n            not present") && !face.includes("storage seam is not present"),
  "E10 the journal face no longer claims the seam is absent",
);

console.log(`\n== Miss-journal battery: ${passed} passed, ${failed} failed ==`);
if (failed > 0) {
  console.log("FAILURES:\n" + failures.map((f) => `  - ${f}`).join("\n"));
  process.exit(1);
}
console.log("ALL CHECKS PASSED");
