// Rail #44/#45 audit harness (Oct 27, 2026) — proves, end to end:
//   A. lib/fsrs.ts reproduces the reference implementation's outputs
//      (py-fsrs, Scheduler(learning_steps=(), relearning_steps=(),
//      enable_fuzzing=False)) on the filed differential vectors
//      (scripts/fsrs-vectors.json): stability, difficulty, due offsets.
//   B. Two members with distinct graded histories, fed through the
//      REAL feed path (addMisses → reviewAnswer on pd_missdeck_v1),
//      hold due queues that match an independent replay of their
//      event scripts through reviewFsrs — and differ from each other.
//   C. Ladder-era entries migrate: synthesized FSRS state, due days
//      preserved byte-for-byte.
//   D. The Next-Rep Rail's armed Fork 2 behavior (domain primacy in
//      buildRailPayload's diagnosis slot) and its FENCED free
//      fallback behave identically against the FSRS-driven due
//      count — including the fallback's known due-count-0 firing,
//      which Rail #44 does NOT cure (named, preserved, asserted).
//   E. The Anki export (lib/anki-export.ts) parses back under Anki's
//      documented text-import rules to EXACTLY the exporting
//      member's own misses — count, ids, answers, citations — with
//      zero cross-member leakage, a valid header-only file for an
//      empty pile, and field integrity under tabs/newlines/quotes.
// Run: node scripts/fsrs-missdeck-audit.mjs
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
// Under the webapp root (not os.tmpdir) so the compiled server
// modules resolve the app's node_modules; removed at the end.
const tmp = fs.mkdtempSync(path.join(root, ".fsrs-audit-"));
const tscBin = path.join(root, "node_modules", ".bin", "tsc");
const tscArgs = [
  "lib/fsrs.ts",
  "lib/missdeck.ts",
  "lib/anki-export.ts",
  "lib/next-rep.ts",
  "lib/next-rep-engine.ts",
  "lib/rail-payload.server.ts",
  "--outDir",
  tmp,
  "--module",
  "commonjs",
  "--target",
  "es2020",
  "--moduleResolution",
  "node10",
  "--skipLibCheck",
  "--esModuleInterop",
];
const tscRun = spawnSync(tscBin, tscArgs, { cwd: root, encoding: "utf8" });
for (const f of ["fsrs.js", "missdeck.js", "anki-export.js", "next-rep-engine.js", "rail-payload.server.js"]) {
  if (!fs.existsSync(path.join(tmp, f))) {
    console.error(`COMPILE FAILED — ${f} not emitted\n${tscRun.stdout}\n${tscRun.stderr}`);
    process.exit(1);
  }
}
void execFileSync; // (kept for parity with the estate's other harnesses)

const require = createRequire(import.meta.url);
const { reviewFsrs, retrievability, dayDiff, FSRS6_PARAMETERS, initialStability, initialDifficulty } = require(path.join(tmp, "fsrs.js"));
const { domainGap, bookGap } = require(path.join(tmp, "rail-payload.server.js"));

// ── device-local storage shim (the deck's house pattern) ────────────
function makeStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    _map: m,
  };
}
global.window = global;

const missdeck = require(path.join(tmp, "missdeck.js"));
const anki = require(path.join(tmp, "anki-export.js"));
const { evaluateRail } = require(path.join(tmp, "next-rep-engine.js"));
const { addDays, loadMissStore, saveMissStore, addMisses, reviewAnswer, dueEntries, dueCount, MISS_STORE_KEY } =
  missdeck;

let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail = "") {
  if (cond) {
    pass++;
    console.log(`  PASS ${name}`);
  } else {
    fail++;
    failures.push(name);
    console.log(`  FAIL ${name} ${detail}`);
  }
}
const approx = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

// ── A. FSRS-6 differential vs the reference implementation ─────────
// Two tracks per scenario:
//  A1 FORMULA FIDELITY — every step is fed the reference's own
//     elapsed (py-fsrs floors the full-timestamp delta), by setting
//     the fed state's lastDay back by exactly that many days. The
//     port's S/D/due must equal py-fsrs on ALL 40 steps.
//  A2 REAL PATH — state carried through the deck's own day strings,
//     exactly as production runs it. Steps must equal py-fsrs until
//     the first step whose reference elapsed differs from the
//     day-grain elapsed (only possible after a sub-day step: the
//     reference sees e.g. 18h → 0 days where the day grain sees the
//     next calendar day → 1). Those steps are the NAMED GRAIN
//     DIVERGENCE (4 steps across the two same-day scenarios); they
//     are counted and printed, never silently passed or failed.
console.log("A. FSRS-6 differential (py-fsrs reference vectors)");
check("parameter count is 21", FSRS6_PARAMETERS.length === 21);
const vectors = JSON.parse(fs.readFileSync(path.join(here, "fsrs-vectors.json"), "utf8"));
const BASE = "2026-01-05";
let namedDivergences = 0;
let predictedDivergences = 0;
for (const sc of vectors.scenarios) {
  // A1 — formula fidelity under reference elapsed.
  let state = null;
  let prevFloat = null;
  sc.steps.forEach((st, i) => {
    const today = addDays(BASE, st.at_day);
    const floatNow = st.at_day + (st.extra_hours || 0) / 24;
    let fed = state;
    if (state) {
      const refElapsed = Math.floor(floatNow - prevFloat);
      fed = { ...state, lastDay: addDays(today, -refElapsed) };
    }
    const out = reviewFsrs(fed, st.rating, today);
    const dueOffset = dayDiff(addDays(today, out.intervalDays), BASE);
    check(
      `A1 ${sc.label}[${i}] S/D/due vs py-fsrs (reference elapsed)`,
      approx(out.state.s, st.stability) &&
        approx(out.state.d, st.difficulty) &&
        dueOffset === st.due_day_offset,
      `got S=${out.state.s} D=${out.state.d} due=${dueOffset}; want S=${st.stability} D=${st.difficulty} due=${st.due_day_offset}`,
    );
    state = out.state;
    prevFloat = floatNow;
  });
  // A2 — the real day-string path.
  state = null;
  let prevDay = null;
  prevFloat = null;
  let diverged = false;
  sc.steps.forEach((st, i) => {
    const today = addDays(BASE, st.at_day);
    const floatNow = st.at_day + (st.extra_hours || 0) / 24;
    if (state && !diverged) {
      const refElapsed = Math.floor(floatNow - prevFloat);
      const grainElapsed = dayDiff(today, prevDay);
      if (refElapsed !== grainElapsed) {
        diverged = true;
        predictedDivergences += sc.steps.length - i;
      }
    }
    const out = reviewFsrs(state, st.rating, today);
    const dueOffset = dayDiff(addDays(today, out.intervalDays), BASE);
    if (!diverged) {
      check(
        `A2 ${sc.label}[${i}] real-path S/D/due vs py-fsrs`,
        approx(out.state.s, st.stability) &&
          approx(out.state.d, st.difficulty) &&
          dueOffset === st.due_day_offset,
        `got S=${out.state.s} D=${out.state.d} due=${dueOffset}; want S=${st.stability} D=${st.difficulty} due=${st.due_day_offset}`,
      );
    } else {
      namedDivergences++;
      console.log(
        `  NAMED GRAIN DIVERGENCE ${sc.label}[${i}]: day-grain S=${out.state.s.toFixed(4)} vs timestamp-exact S=${st.stability.toFixed(4)} (sub-day step earlier in the scenario)`,
      );
    }
    state = out.state;
    prevDay = today;
    prevFloat = floatNow;
  });
}
check(
  "named grain divergences == predicted (4: the steps after a sub-day review)",
  namedDivergences === 4 && predictedDivergences === 4,
  `named=${namedDivergences} predicted=${predictedDivergences}`,
);
const probe = vectors.retrievability_probe;
for (const p of probe.values) {
  check(
    `retrievability(elapsed=${p.elapsed})`,
    approx(retrievability(probe.stability_after_first_good, p.elapsed), p.r),
    `got ${retrievability(probe.stability_after_first_good, p.elapsed)} want ${p.r}`,
  );
}

// ── B. Two members, real feed path, independent replay ─────────────
console.log("B. Two-member simulation through addMisses/reviewAnswer");
const D0 = "2026-02-01";
const D1 = "2026-02-02";
const D2 = "2026-02-03";
const item = (cert, qid, extra = {}) => ({
  cert,
  qid,
  stem: `STEM ${qid} — what governs this situation?`,
  options: [`${qid} wrong one`, `${qid} the keyed answer`, `${qid} wrong two`, `${qid} wrong three`],
  answerIndex: 1,
  why: `WHY ${qid}: the rationale as graded.`,
  citation: `CITE ${qid} §1.1`,
  domain: qid.startsWith("Q-A") ? "Fire Prevention" : "Suppression",
  cls: "knowledge",
  ...extra,
});
// Event scripts — the ONLY inputs. The expectation below replays
// these through reviewFsrs directly (never through missdeck), then
// applies the pile's documented contract (retire at interval >= 30
// on a correct review) to project each member's store state.
const scripts = {
  A: [
    { day: D0, type: "miss", it: item("fi1", "Q-A1", { shot: "sure" }) },
    { day: D0, type: "miss", it: item("fi1", "Q-A2") },
    { day: D0, type: "miss", it: item("emt", "Q-A3") },
    { day: D1, type: "review", qid: "Q-A1", cert: "fi1", correct: true },
    { day: D1, type: "review", qid: "Q-A2", cert: "fi1", correct: false },
  ],
  B: [
    { day: D0, type: "miss", it: item("fi1", "Q-B1") },
    { day: D0, type: "miss", it: item("ff1", "Q-B2") },
    { day: D2, type: "review", qid: "Q-B1", cert: "fi1", correct: true },
  ],
};
function replay(script) {
  const proj = {}; // key -> { state, due }
  for (const ev of script) {
    if (ev.type === "miss") {
      const k = `${ev.it.cert}:${ev.it.qid}`;
      const prev = proj[k]?.state ?? null;
      const out = reviewFsrs(prev, 1, ev.day);
      proj[k] = { state: out.state, due: addDays(ev.day, out.intervalDays) };
    } else {
      const k = `${ev.cert}:${ev.qid}`;
      const out = reviewFsrs(proj[k].state, ev.correct ? 3 : 1, ev.day);
      if (ev.correct && out.intervalDays >= missdeck.FSRS_RETIRE_INTERVAL_DAYS) delete proj[k];
      else proj[k] = { state: out.state, due: addDays(ev.day, out.intervalDays) };
    }
  }
  return proj;
}
const stores = {};
const projections = {};
for (const who of ["A", "B"]) {
  global.localStorage = makeStorage();
  for (const ev of scripts[who]) {
    if (ev.type === "miss") addMisses([ev.it], ev.day);
    else reviewAnswer(loadMissStore(), `${ev.cert}:${ev.qid}`, ev.correct, ev.day);
  }
  stores[who] = loadMissStore();
  projections[who] = replay(scripts[who]);
  const censusDay = D2;
  const expectedDue = Object.entries(projections[who])
    .filter(([, v]) => v.due <= censusDay)
    .map(([k]) => k)
    .sort();
  const actualDue = dueEntries(stores[who], censusDay)
    .map((e) => `${e.cert}:${e.qid}`)
    .sort();
  check(
    `member ${who}: due queue on ${censusDay} == FSRS replay`,
    JSON.stringify(actualDue) === JSON.stringify(expectedDue),
    `got ${JSON.stringify(actualDue)} want ${JSON.stringify(expectedDue)}`,
  );
  for (const [k, v] of Object.entries(projections[who])) {
    const [cert, qid] = k.split(":");
    const e = stores[who][k];
    check(
      `member ${who}: ${qid} state/due == replay`,
      !!e && e.due === v.due && approx(e.fsrs.s, v.state.s) && approx(e.fsrs.d, v.state.d),
      e ? `got due=${e.due} S=${e.fsrs?.s} D=${e.fsrs?.d}; want due=${v.due} S=${v.state.s} D=${v.state.d}` : "entry missing",
    );
    void cert;
    void qid;
  }
}
const dueA = dueEntries(stores.A, D2).map((e) => e.qid).sort();
const dueB = dueEntries(stores.B, D2).map((e) => e.qid).sort();
check("the two members' due queues DIFFER", JSON.stringify(dueA) !== JSON.stringify(dueB), `A=${dueA} B=${dueB}`);
// A review visibly re-schedules: Q-A1 entered due D1; after the Good
// review on D1 it must sit at the FSRS-computed later day.
const a1 = stores.A["fi1:Q-A1"];
check(
  "review event re-schedules (Q-A1: due 2026-02-02 on entry → FSRS day after Good review)",
  a1.due === projections.A["fi1:Q-A1"].due && a1.due > D1,
  `Q-A1 due=${a1.due}`,
);
console.log(`    Q-A1 before/after: entry due ${D1} → after Good review due ${a1.due} (S=${a1.fsrs.s.toFixed(4)}, D=${a1.fsrs.d.toFixed(4)})`);
const a2 = stores.A["fi1:Q-A2"];
console.log(`    Q-A2 before/after: entry due ${D1} → after Again review due ${a2.due} (S=${a2.fsrs.s.toFixed(4)}, D=${a2.fsrs.d.toFixed(4)})`);
check("lapse re-spaces Q-A2 back to tomorrow", a2.due === D2, `got ${a2.due}`);

// ── C. Migration of ladder-era entries ──────────────────────────────
console.log("C. Ladder-era migration (due days preserved exactly)");
global.localStorage = makeStorage();
const legacy = {
  "fi1:LEG-0": { cert: "fi1", qid: "LEG-0", stem: "legacy 0", options: ["a", "b"], answerIndex: 0, why: "", citation: null, domain: "X", cls: "knowledge", stage: 0, due: "2026-02-05", misses: 2, lastDay: "2026-02-01" },
  "fi1:LEG-1": { cert: "fi1", qid: "LEG-1", stem: "legacy 1", options: ["a", "b"], answerIndex: 0, why: "", citation: null, domain: "X", cls: "knowledge", stage: 1, due: "2026-02-03", misses: 1, lastDay: "2026-02-01" },
  "fi1:LEG-2": { cert: "fi1", qid: "LEG-2", stem: "legacy 2", options: ["a", "b"], answerIndex: 0, why: "", citation: null, domain: "X", cls: "knowledge", stage: 2, due: "2026-02-09", misses: 3, lastDay: "2026-02-01" },
};
global.localStorage.setItem(MISS_STORE_KEY, JSON.stringify(legacy));
const mig = loadMissStore();
check("stage 0 → fresh-Again state (S=w[0], D=D0(1))", approx(mig["fi1:LEG-0"].fsrs.s, initialStability(1)) && approx(mig["fi1:LEG-0"].fsrs.d, initialDifficulty(1)), JSON.stringify(mig["fi1:LEG-0"].fsrs));
check("stage 1 → S=3, D=D0(3)", mig["fi1:LEG-1"].fsrs.s === 3 && approx(mig["fi1:LEG-1"].fsrs.d, initialDifficulty(3)), JSON.stringify(mig["fi1:LEG-1"].fsrs));
check("stage 2 → S=7, D=D0(3)", mig["fi1:LEG-2"].fsrs.s === 7 && approx(mig["fi1:LEG-2"].fsrs.d, initialDifficulty(3)), JSON.stringify(mig["fi1:LEG-2"].fsrs));
check(
  "migration preserves every due day byte-for-byte",
  mig["fi1:LEG-0"].due === "2026-02-05" && mig["fi1:LEG-1"].due === "2026-02-03" && mig["fi1:LEG-2"].due === "2026-02-09",
);
check("migration persists back to the store", (global.localStorage.getItem(MISS_STORE_KEY) || "").includes('"fsrs"'));
const migOut = reviewAnswer(loadMissStore(), "fi1:LEG-1", true, "2026-02-03");
const migExpect = reviewFsrs(mig["fi1:LEG-1"].fsrs, 3, "2026-02-03");
check(
  "a migrated entry's next review is pure FSRS",
  migOut === "advanced" && loadMissStore()["fi1:LEG-1"].due === addDays("2026-02-03", migExpect.intervalDays),
  `outcome=${migOut}`,
);

// ── D. Fork 2 + the fenced free fallback vs the FSRS due count ─────
// Fork 2's armed behavior lives in rail-payload.server.ts: the
// payload's gap is `domainGap(attempts, focus) ?? bookGap(attempts,
// focus)` (Q3: domain primacy), and evaluateRail consumes that gap
// behind its FENCED free-fallback head. The swap changes exactly one
// input to this machinery: the provenance of freeAlt.dueCount (the
// browser merges the MissDeck's own count). Re-verification =
// (1) the precedence line stands in source, (2) the two diagnosis
// functions still exhibit domain primacy on fixtures where BOTH
// fire, (3) the engine's fallback behavior is identical when the
// due count comes from an FSRS-driven store — including at 0.
console.log("D. Next-Rep Rail — Fork 2 precedence + fenced free fallback (unchanged by the swap)");
const payloadSrc = fs.readFileSync(path.join(root, "lib", "rail-payload.server.ts"), "utf8");
check(
  "Fork 2 precedence line stands in the payload builder (domain ?? book)",
  payloadSrc.includes("domainGap(attempts, focus) ?? bookGap(attempts, focus)"),
);
const NOW_ISO = new Date().toISOString();
const attemptBoth = [
  {
    cert: "fi1",
    createdAt: NOW_ISO,
    domainScores: [{ domain: "Fire Prevention", total: 10, correct: 3 }],
    bookSplit: { ibc: { total: 10, correct: 2 }, other: { total: 10, correct: 9 } },
  },
];
const attemptBookOnly = [
  {
    cert: "fi1",
    createdAt: NOW_ISO,
    domainScores: [{ domain: "Fire Prevention", total: 3, correct: 0 }],
    bookSplit: { ibc: { total: 10, correct: 2 }, other: { total: 10, correct: 9 } },
  },
];
const gapBoth = domainGap(attemptBoth, "fi1") ?? bookGap(attemptBoth, "fi1");
check(
  "Fork 2: when domain AND book diagnoses both fire, the payload gap is the DOMAIN one",
  !!domainGap(attemptBoth, "fi1") && !!bookGap(attemptBoth, "fi1") && gapBoth?.metric === "domain_pct" && gapBoth?.domain === "Fire Prevention",
  JSON.stringify(gapBoth),
);
const gapBookOnly = domainGap(attemptBookOnly, "fi1") ?? bookGap(attemptBookOnly, "fi1");
check(
  "Fork 2: when no domain qualifies, the payload gap is the BY-BOOK one",
  domainGap(attemptBookOnly, "fi1") === null && gapBookOnly?.metric === "book_pct",
  JSON.stringify(gapBookOnly),
);
const realDueA = dueCount(stores.A, D2);
const realZero = dueCount(stores.A, "2026-01-01");
check("the FSRS-driven store yields a real due count > 0 and a real 0", realDueA > 0 && realZero === 0, `due=${realDueA} zero=${realZero}`);
const mkPayload = (gap, due) => ({
  examFocus: "fi1",
  gap,
  ownershipSkus: [],
  catalog: { orderable: true, contentsLine: "contents", bundleComposition: null },
  contentsByTarget: {},
  prices: {},
  plusTerm: null,
  freeAlt: { dueCount: due, label: "MissDeck review" },
  suppression: {
    dismissedSkus: [],
    lastPaidImpressionAt: null,
    targetImpressions30d: 0,
    recentPrimaryKinds: [],
    lastNegativeEventAt: null,
  },
  surface: "dashboard",
  examDate: null,
  taste: { state: "taken", label: null, href: null },
  plusUsage: null,
  plusTerms: null,
  bundlePrice: null,
  pairSum: null,
  now: NOW_ISO,
});
const dFree = evaluateRail(mkPayload(null, realDueA));
check("free fallback fires with the FSRS due count", dFree.kind === "free" && dFree.dueCount === realDueA, JSON.stringify(dFree));
const dGap = evaluateRail(mkPayload(gapBoth && { ...gapBoth }, realDueA));
check(
  "a payload carrying the Fork-2 gap + FSRS due count resolves through the same fenced head (no pattern armed in fixture → free, count intact)",
  dGap.kind === "free" && dGap.dueCount === realDueA,
  JSON.stringify(dGap),
);
const staleGap = { ...gapBoth, measuredAt: new Date(Date.now() - 40 * 86400_000).toISOString() };
const dStale = evaluateRail(mkPayload(staleGap, realDueA));
check("freshness gate intact: a stale gap never fires a paid pattern (falls to free)", dStale.kind === "free", JSON.stringify(dStale));
const dFree0 = evaluateRail(mkPayload(null, 0));
check(
  "KNOWN FENCED DEFECT PRESERVED (not cured): free fallback still fires at due count 0",
  dFree0.kind === "free" && dFree0.dueCount === 0,
  JSON.stringify(dFree0),
);

// ── E. Anki export — census, isolation, round-trip ──────────────────
console.log("E. Anki one-way export");
function parseAnki(text) {
  const headers = {};
  const cards = [];
  for (const line of text.split("\n")) {
    if (line === "") continue;
    if (line.startsWith("#")) {
      const m = line.match(/^#([a-z ]+):(.*)$/);
      if (m) headers[m[1].trim()] = m[2];
      continue;
    }
    const fields = [];
    let cur = "";
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQ) {
        if (ch === '"') {
          if (line[i + 1] === '"') {
            cur += '"';
            i++;
          } else inQ = false;
        } else cur += ch;
      } else if (ch === '"') inQ = true;
      else if (ch === "\t") {
        fields.push(cur);
        cur = "";
      } else cur += ch;
    }
    fields.push(cur);
    cards.push(fields);
  }
  return { headers, cards };
}
// The file format's own field transform (Anki text import): tabs
// cannot live in a field (they are the separator) and raw newlines
// become <br> under #html:true. The builder applies both at write
// time; a faithful round-trip compares against the transformed card.
const fieldForm = (s) => s.replace(/\t/g, " ").replace(/\r?\n/g, "<br>");
const expA = anki.buildAnkiExportText(stores.A);
const parsedA = parseAnki(expA);
check("headers: tab separator + html + Basic + Desk deck + tags column", parsedA.headers.separator === "Tab" && parsedA.headers.html === "true" && parsedA.headers.notetype === "Basic" && (parsedA.headers.deck || "").includes("Prevention Desk") && parsedA.headers["tags column"] === "3", JSON.stringify(parsedA.headers));
check("export A card count == A's miss count", parsedA.cards.length === Object.keys(stores.A).length, `${parsedA.cards.length} vs ${Object.keys(stores.A).length}`);
const builtA = anki.ankiCardsFor(stores.A);
check(
  "export A round-trips field-for-field (modulo the format's tab/newline transform)",
  builtA.every((c, i) => parsedA.cards[i][0] === fieldForm(c.front) && parsedA.cards[i][1] === fieldForm(c.back) && parsedA.cards[i][2] === fieldForm(c.tags)),
);
for (const e of Object.values(stores.A)) {
  const row = parsedA.cards.find((c) => c[0].includes(e.stem));
  check(
    `export A carries ${e.qid} with its keyed answer + why + citation`,
    !!row && row[1].includes(e.options[e.answerIndex]) && row[1].includes(e.why) && row[1].includes(e.citation),
  );
}
const expB = anki.buildAnkiExportText(stores.B);
const parsedB = parseAnki(expB);
const stemsA = Object.values(stores.A).map((e) => e.stem);
check("export B contains NONE of A's cards", parsedB.cards.every((c) => !stemsA.some((s) => c[0].includes(s))));
check("export B card count == B's miss count", parsedB.cards.length === Object.keys(stores.B).length);
const expEmpty = anki.buildAnkiExportText({});
const parsedEmpty = parseAnki(expEmpty);
check("zero-miss export is header-only and valid (0 cards, headers intact)", parsedEmpty.cards.length === 0 && parsedEmpty.headers.separator === "Tab");
// Attack entry: tabs, newlines, quotes, HTML in the graded text.
const evil = {
  "fi1:EVIL": {
    cert: "fi1",
    qid: "EVIL",
    stem: 'Stem with\ta tab, a "quote", and\na newline <b>bold</b>',
    options: ['Opt "quoted"', "Opt\t tabbed", "Opt\nnewline", "Plain"],
    answerIndex: 2,
    why: 'Why with "quotes" and\ta tab',
    citation: "CITE §9.9",
    domain: "Fire Prevention & Life Safety",
    cls: "knowledge",
    stage: 0,
    due: D0,
    misses: 1,
    lastDay: D0,
    fsrs: { s: 0.212, d: 6.4133, lastDay: D0, reps: 1, lapses: 1 },
  },
};
const expEvil = anki.buildAnkiExportText(evil);
const parsedEvil = parseAnki(expEvil);
const builtEvil = anki.ankiCardsFor(evil);
check(
  "attack card round-trips losslessly (tabs/newlines/quotes/HTML; modulo the format's tab/newline transform)",
  parsedEvil.cards.length === 1 && parsedEvil.cards[0][0] === fieldForm(builtEvil[0].front) && parsedEvil.cards[0][1] === fieldForm(builtEvil[0].back),
  JSON.stringify(parsedEvil.cards[0]),
);
const evilLine = expEvil.split("\n").find((l) => l && !l.startsWith("#"));
check("attack card line carries exactly 2 separator tabs", (evilLine.match(/\t/g) || []).length === 2, evilLine);
saveMissStore(stores.A); // (store helper exercised; content unused)

console.log(`\nFSRS/MISSDECK AUDIT: ${pass} PASS / ${fail} FAIL`);
if (failures.length) console.log(`failures: ${failures.join(" · ")}`);
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
