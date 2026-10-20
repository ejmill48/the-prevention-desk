#!/usr/bin/env node
/**
 * rank10-audit.mjs — Rank 10 (COMP2-1 finish + COMP2-4 half 1), Oct 18, 2026.
 *
 * Proves, on the real sources:
 *   1. UNIT — lib/interpretation.ts (the score read against the published
 *      Desk Check standard) and lib/countdownPlan.ts (the dated plan built
 *      FROM that standard): line/floor math, tie handling, the perfect
 *      run, the sample save-gate (weakest named, NO other domain number),
 *      plan date math (rotation from the weakest domain, the last-3
 *      measured-run window, exam eve, short runways stated in numbers).
 *   2. CERTS.domains deep-equals the question banks' own domain lists
 *      (derived here from data/questions/*.json, never hand-trusted).
 *   3. JOIN — the dev store carries the exam date from createUser onto
 *      the profile (the flow the profile plan reads); the Supabase path
 *      is source-asserted (metadata + loadSession backfill) — the live
 *      Supabase join proof rides the launch sitting, the standing carry
 *      for environment-gated proofs.
 *   4. RENDER — ScoreInterpretation + CountdownPlan render to HTML with
 *      the standing lines, the dated rows, and the weakest-domain door.
 *   5. CENSUS — zero probability/prediction language across every
 *      builder output, plan line, and rendered block.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, symlinkSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let passed = 0;
let failed = 0;
const failures = [];
function check(cond, label, detail) {
  if (cond) { passed += 1; console.log(`  ✓ ${label}`); }
  else { failed += 1; failures.push(label); console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`); }
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------------------------------------------------------------------------
// Compile the libs + components standalone (tmp dir with react linked in
// and "@/…" + next/link stubbed to the compiled output / a plain anchor).
// ---------------------------------------------------------------------------
const outDir = mkdtempSync(path.join(tmpdir(), "pd-rank10-"));
try {
  // A temp tsconfig (not the CLI) so the "@/*" path alias from the app
  // tsconfig resolves for the components; rootDir pins the output layout
  // to lib/ + components/ under outDir.
  const tsconfigPath = path.join(outDir, "tsconfig.json");
  writeFileSync(tsconfigPath, JSON.stringify({
    compilerOptions: {
      module: "commonjs",
      target: "es2022",
      jsx: "react-jsx",
      esModuleInterop: true,
      skipLibCheck: true,
      moduleResolution: "node",
      baseUrl: WEBAPP,
      paths: { "@/*": ["./*"] },
      outDir,
      rootDir: WEBAPP,
      types: [],
    },
    files: [
      path.join(WEBAPP, "lib", "interpretation.ts"),
      path.join(WEBAPP, "lib", "countdownPlan.ts"),
      path.join(WEBAPP, "lib", "certs.ts"),
      path.join(WEBAPP, "lib", "store.ts"),
      path.join(WEBAPP, "components", "ScoreInterpretation.tsx"),
      path.join(WEBAPP, "components", "CountdownPlan.tsx"),
    ],
  }));
  execFileSync(
    path.join(WEBAPP, "node_modules", ".bin", "tsc"),
    ["-p", tsconfigPath],
    { stdio: "pipe" },
  );
} catch (e) {
  console.log("COMPILE FAILED:\n" + (e.stdout?.toString() || "") + (e.stderr?.toString() || ""));
  process.exit(1);
}
{
  const nm = path.join(outDir, "node_modules");
  mkdirSync(path.join(nm, "@", "lib"), { recursive: true });
  mkdirSync(path.join(nm, "next"), { recursive: true });
  symlinkSync(path.join(WEBAPP, "node_modules", "react"), path.join(nm, "react"), "junction");
  symlinkSync(path.join(WEBAPP, "node_modules", "react-dom"), path.join(nm, "react-dom"), "junction");
  for (const m of ["interpretation", "countdownPlan", "certs"]) {
    writeFileSync(path.join(nm, "@", "lib", m + ".js"), `module.exports = require("../../../lib/${m}.js");\n`);
  }
  writeFileSync(path.join(nm, "next", "package.json"), JSON.stringify({ name: "next", version: "0.0.0", main: "index.js" }));
  writeFileSync(path.join(nm, "next", "link.js"),
    "const React = require('react');\n" +
    "function Link(props) { const p = Object.assign({}, props); const kids = p.children; delete p.children; return React.createElement('a', p, kids); }\n" +
    "module.exports = Link; module.exports.default = Link;\n");
}
const require = createRequire(path.join(WEBAPP, "package.json"));
const interp = require(path.join(outDir, "lib", "interpretation.js"));
const plan = require(path.join(outDir, "lib", "countdownPlan.js"));
const certs = require(path.join(outDir, "lib", "certs.js"));
const store = require(path.join(outDir, "lib", "store.js"));

// ---------------------------------------------------------------------------
// Phase 1 — CERTS.domains vs the banks themselves
// ---------------------------------------------------------------------------
console.log("== Phase 1: CERTS.domains derived from the banks ==");
for (const slug of Object.keys(certs.CERTS)) {
  const bank = JSON.parse(readFileSync(path.join(WEBAPP, "data", "questions", `${slug}.json`), "utf8"));
  const seen = [];
  for (const q of bank) if (!seen.includes(q.domain)) seen.push(q.domain);
  check(eq(certs.CERTS[slug].domains, seen), `${slug}: CERTS.domains == bank domain order`, JSON.stringify(certs.CERTS[slug].domains));
}

// ---------------------------------------------------------------------------
// Phase 2 — interpretation builder
// ---------------------------------------------------------------------------
console.log("== Phase 2: interpretation builder ==");
const censusPool = [];
{
  // Run above the line with one domain dragging under the floor.
  const r = interp.buildInterpretation({
    score: 41, total: 50, kind: "run", full: true,
    domains: [
      { domain: "Alpha", correct: 10, total: 10 },
      { domain: "Bravo", correct: 9, total: 15 },
      { domain: "Charlie", correct: 22, total: 25 },
    ],
  });
  censusPool.push(...r.lines);
  check(r.pct === 82 && r.weakestNames.length === 1 && r.weakestNames[0] === "Bravo", "above-line run: pct + weakest correct");
  check(r.lines[0].includes("at or above the Desk Check line of 75%"), "above-line run: L1 reads against the 75 line");
  check(r.lines[1].includes("Bravo (60%)") === false && r.lines[1].includes("under the 60% floor") === false,
    "a domain AT the floor is not a drag (60 is not under 60)");
  check(r.lines[1].includes("every domain in this run is at or over the 60% floor") && r.lines[1].includes("lowest is Bravo at 60%"),
    "no-drag run: floor line names the lowest honestly");

  // Run below the line with a real drag.
  const r2 = interp.buildInterpretation({
    score: 30, total: 50, kind: "run", full: true,
    domains: [
      { domain: "Alpha", correct: 8, total: 10 },
      { domain: "Bravo", correct: 4, total: 15 },
      { domain: "Charlie", correct: 18, total: 25 },
    ],
  });
  censusPool.push(...r2.lines);
  check(r2.lines[0].includes("below the Desk Check line of 75%"), "below-line run: L1 says so plainly");
  check(r2.drags.length === 1 && r2.lines[1].includes("One domain is") && r2.lines[1].includes("Bravo (27%)"),
    "drag line: the under-floor domain prints with its number");
  check(r2.lines[2].includes("put the next study hour into Bravo") && r2.lines[2].includes("clears the 60% floor"),
    "next step: the hour goes to the weakest until it clears the floor");

  // Every domain under the floor.
  const r3 = interp.buildInterpretation({
    score: 10, total: 30, kind: "run", full: true,
    domains: [
      { domain: "Alpha", correct: 5, total: 10 },
      { domain: "Bravo", correct: 5, total: 20 },
    ],
  });
  censusPool.push(...r3.lines);
  check(r3.lines[1].startsWith("Every domain in this run is under the 60% floor:"), "all-drag run: stated as a starting map");

  // Perfect run — no weakest, no door (component-side), stack-runs next step.
  const r4 = interp.buildInterpretation({
    score: 25, total: 25, kind: "run", full: true,
    domains: [{ domain: "Alpha", correct: 25, total: 25 }],
  });
  censusPool.push(...r4.lines);
  check(r4.perfect && r4.weakestNames.length === 0, "perfect run: no weakest named");
  check(r4.lines[1].includes("No weak domain in this run") && r4.lines[2].includes("stack measured runs"),
    "perfect run: copy holds the standard, invents no weakness");

  // A tie for weakest is named as a tie.
  const r5 = interp.buildInterpretation({
    score: 25, total: 40, kind: "run", full: true,
    domains: [
      { domain: "Alpha", correct: 5, total: 10 },
      { domain: "Bravo", correct: 5, total: 10 },
      { domain: "Charlie", correct: 15, total: 20 },
    ],
  });
  censusPool.push(...r5.lines);
  check(eq(r5.weakestNames, ["Alpha", "Bravo"]) && r5.lines[2].includes("Alpha and Bravo"),
    "tied weakest: both named, never a silent pick");

  // Sample, save-gate closed: weakest named, NO other domain's number.
  const s1 = interp.buildInterpretation({
    score: 12, total: 15, kind: "sample", full: false, guideName: "EMT Study Guide",
    domains: [
      { domain: "Primary Assessment", correct: 4, total: 4 },
      { domain: "Operations", correct: 2, total: 5 },
      { domain: "Scene Size-Up & Safety", correct: 6, total: 6 },
    ],
  });
  censusPool.push(...s1.lines);
  const gated = s1.lines.join(" ");
  check(s1.lines[0].includes("a snapshot, not a verdict") && s1.lines[0].includes("last three timed runs averaging 75%"),
    "sample L1: snapshot vs the published standard");
  check(gated.includes("Your weakest domain here is Operations") && gated.includes("named openly"),
    "gated sample: the weakest is named openly");
  const stripped = gated.replaceAll("75%", "").replaceAll("60%", "");
  check(!/\d+%/.test(stripped), "gated sample: NO other number prints before the save", gated);
  check(s1.lines[2].includes("The door for it on this screen is the EMT Study Guide"),
    "gated sample: the door line names the screen's own Fix CTA");

  // Sample, saved (full): the drag read prints.
  const s2 = interp.buildInterpretation({
    score: 12, total: 15, kind: "sample", full: true, guideName: "EMT Study Guide",
    domains: [
      { domain: "Primary Assessment", correct: 4, total: 4 },
      { domain: "Operations", correct: 2, total: 5 },
      { domain: "Scene Size-Up & Safety", correct: 6, total: 6 },
    ],
  });
  censusPool.push(...s2.lines);
  check(s2.lines[1].includes("Operations (40%)"), "saved sample: full per-domain read prints");
}

// ---------------------------------------------------------------------------
// Phase 3 — countdown plan builder (fixed clock: today = Sat Oct 18, 2026)
// ---------------------------------------------------------------------------
console.log("== Phase 3: countdown plan ==");
{
  const TODAY = "2026-10-18";
  const p = plan.buildCountdownPlan({ cert: "fi2", examDate: "2026-10-31", today: TODAY, weakestDomain: null });
  censusPool.push(plan.PACE_STANDARD_LINE, plan.PLAN_HOW_LINE);
  check(p && p.daysOut === 13 && p.days.length === 14, "plan: 13 study days + the exam-day row", `daysOut=${p?.daysOut} rows=${p?.days.length}`);
  const kinds = p.days.map((d) => d.kind);
  check(kinds.filter((k) => k === "measure").length === 3, "plan: exactly 3 measured-run days (the runs the standard reads)");
  check(p.days[12].kind === "eve" && p.days[12].date === "2026-10-30", "plan: exam eve is the last study day, light review only");
  check(p.days[13].kind === "exam" && p.days[13].date === "2026-10-31" && p.days[13].today === false, "plan: exam day closes the plan");
  check(p.days[0].today === true && p.days[0].kind === "coverage" && p.days[0].domain === "General Provisions for Fire Safety",
    "plan: today is a coverage day in the first blueprint domain (no history)");
  check(kinds.filter((k) => k === "coverage").length === 9 && p.coveredDomains === 4 && !p.shortRunway,
    "plan: 9 coverage days cover all 4 domains before the measure window");
  const covDomains = p.days.filter((d) => d.kind === "coverage").map((d) => d.domain);
  check(eq(covDomains.slice(0, 4), certs.CERTS.fi2.domains), "plan: coverage cycles the blueprint in bank order");

  // Rotation starts at the member's weakest measured domain.
  const pw = plan.buildCountdownPlan({ cert: "fi2", examDate: "2026-10-31", today: TODAY, weakestDomain: "Occupancies" });
  check(pw.days[0].domain === "Occupancies" && pw.days[1].domain === "Regulated Materials and Processes" && pw.days[3].domain === "General Provisions for Fire Safety",
    "plan: rotation starts at the weakest domain and wraps the blueprint");

  // Short runway is stated in numbers, never hidden.
  const ps = plan.buildCountdownPlan({ cert: "fi2", examDate: "2026-10-23", today: TODAY, weakestDomain: null });
  check(ps.daysOut === 5 && ps.days.filter((d) => d.kind === "coverage").length === 1 && ps.coveredDomains === 1 && ps.shortRunway === true,
    "plan: a 5-day runway covers 1 of 4 domains before the measure window — and says so");

  // Exam day itself, past dates, junk.
  const pe = plan.buildCountdownPlan({ cert: "fi2", examDate: TODAY, today: TODAY, weakestDomain: null });
  check(pe.daysOut === 0 && pe.days.length === 1 && pe.days[0].kind === "exam" && pe.days[0].today === true, "plan: exam day renders the exam row alone");
  const pp = plan.buildCountdownPlan({ cert: "fi2", examDate: "2026-10-17", today: TODAY, weakestDomain: null });
  check(pp.daysOut === -1 && pp.days.length === 0, "plan: a past date renders no plan (the card asks for the next date)");
  check(plan.buildCountdownPlan({ cert: "fi2", examDate: "not-a-date", today: TODAY, weakestDomain: null }) === null, "plan: a junk date is refused");

  // weakestDomainForCert — measured history only, 100% never weakest.
  const attempts = [
    { cert: "fi2", domainScores: [
      { domain: "Occupancies", correct: 1, total: 4 },
      { domain: "General Provisions for Fire Safety", correct: 4, total: 4 },
    ] },
    { cert: "fi2", domainScores: [
      { domain: "Occupancies", correct: 2, total: 4 },
      { domain: "General Provisions for Fire Safety", correct: 3, total: 4 },
    ] },
    { cert: "emt", domainScores: [{ domain: "Operations", correct: 0, total: 5 }] },
  ];
  check(plan.weakestDomainForCert(attempts, "fi2") === "Occupancies", "weakest: aggregated across the member's runs for that cert");
  check(plan.weakestDomainForCert(attempts, "emt") === "Operations", "weakest: another cert's history never leaks in");
  check(plan.weakestDomainForCert([], "fi2") === null, "weakest: no history → null (rotation starts at the blueprint's first domain)");
  const perfectHistory = [{ cert: "fi2", domainScores: [{ domain: "Occupancies", correct: 4, total: 4 }] }];
  check(plan.weakestDomainForCert(perfectHistory, "fi2") === null, "weakest: a domain at 100% is never named (F-GAME S2-1)");
}

// ---------------------------------------------------------------------------
// Phase 4 — join flow (dev store) + Supabase wiring (source assertions)
// ---------------------------------------------------------------------------
console.log("== Phase 4: join flow ==");
{
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  const dev = new store.DevLocalStore();
  const user = await dev.createUser("New Member", "new@member.co", "pw-not-checked-here", ["fi2"], "interest note", "2026-12-05");
  const prof = await dev.getProfile(user.id);
  check(prof && prof.examDate === "2026-12-05", "join: the exam date set at signup lands on the profile", JSON.stringify(prof?.examDate));
  check(prof && eq(prof.targetCerts, ["fi2"]), "join: target certs ride along (the plan keys to the first)");
  const user2 = await dev.createUser("No Date", "nodate@member.co", "pw-not-checked-here", ["emt"]);
  check((await dev.getProfile(user2.id))?.examDate === null, "join: the date stays optional — no date, no plan pressure");

  const supa = readFileSync(path.join(WEBAPP, "lib", "auth.supabase.ts"), "utf8");
  check(supa.includes("exam_date: examDate"), "supabase join: the date rides signup metadata (0003 trigger stores certs; the date backfills)");
  check(supa.includes("meta.exam_date") && supa.includes("patch.examDate = metaExamDate"), "supabase join: loadSession lands the metadata date on profiles.exam_date");
  const signupSrc = readFileSync(path.join(WEBAPP, "app", "signup", "page.tsx"), "utf8");
  check(signupSrc.includes('id="examDate"') && signupSrc.includes("When is your exam? (optional)"), "signup form: the optional exam-date field is on the join form");
  const profileSrc = readFileSync(path.join(WEBAPP, "app", "profile", "page.tsx"), "utf8");
  check(profileSrc.includes("<CountdownPlan"), "profile: the countdown plan renders under the countdown line");
  const quizSrc = readFileSync(path.join(WEBAPP, "components", "QuizEngine.tsx"), "utf8");
  check(quizSrc.includes("<ScoreInterpretation") && quizSrc.includes('kind={result.mode === "sample" ? "sample" : "run"}'),
    "quiz: every graded end screen renders the interpretation block (sample + run)");
}

// ---------------------------------------------------------------------------
// Phase 5 — component renders
// ---------------------------------------------------------------------------
console.log("== Phase 5: renders ==");
{
  const React = require("react");
  const { renderToString } = require("react-dom/server");
  const ScoreInterpretation = require(path.join(outDir, "components", "ScoreInterpretation.js")).default;
  const CountdownPlan = require(path.join(outDir, "components", "CountdownPlan.js")).default;
  // React SSR separates dynamic text nodes with <!-- --> comments;
  // strip them so sentence-level substring checks read like the page.
  const norm = (h) => h.replace(/<!--[\s\S]*?-->/g, "");

  const html = norm(renderToString(React.createElement(ScoreInterpretation, {
    score: 30, total: 50, kind: "run", full: true,
    domains: [
      { domain: "Alpha", correct: 8, total: 10 },
      { domain: "Bravo", correct: 4, total: 15 },
      { domain: "Charlie", correct: 18, total: 25 },
    ],
    door: { href: "/profile#miss-deck", label: "Review your Bravo misses in the Due pile" },
  })));
  censusPool.push(html.replace(/<[^>]+>/g, " "));
  check(html.includes("What this score means") && html.includes("Bravo (27%)"), "render: the block prints the read + the drag");
  check(html.includes('href="/profile#miss-deck"') && html.includes("Review your Bravo misses in the Due pile"),
    "render: the block ENDS at the weakest-domain door");

  const gatedHtml = norm(renderToString(React.createElement(ScoreInterpretation, {
    score: 12, total: 15, kind: "sample", full: false, guideName: "EMT Study Guide",
    domains: [
      { domain: "Primary Assessment", correct: 4, total: 4 },
      { domain: "Operations", correct: 2, total: 5 },
      { domain: "Scene Size-Up & Safety", correct: 6, total: 6 },
    ],
  })));
  censusPool.push(gatedHtml.replace(/<[^>]+>/g, " "));
  check(gatedHtml.includes("weakest domain here is Operations") && !gatedHtml.includes("(40%)"),
    "render: gated sample names the weakest, prints no other number");
  check(!gatedHtml.includes("<a"), "render: the sample block carries NO anchor of its own (the screen's one paid pointer is untouched)");

  const planHtml = norm(renderToString(React.createElement(CountdownPlan, {
    cert: "fi2", examDate: "2026-10-31", today: "2026-10-18", attempts: null,
  })));
  censusPool.push(planHtml.replace(/<[^>]+>/g, " "));
  check(planHtml.includes("Your countdown plan") && planHtml.includes("October 31, 2026") && planHtml.includes("13 days out"),
    "render: the dated plan heads the card");
  check(planHtml.includes("Pace, not a promise") && planHtml.includes("last three measured runs"),
    "render: the published pace standard prints on the plan");
  check(planHtml.includes("Domain focus: General Provisions for Fire Safety") && planHtml.includes("Measured run"),
    "render: day rows carry dates, foci, and the measured-run window");
  check(planHtml.includes("Exam day — walk in ready") && planHtml.includes("the full countdown (14 days)"),
    "render: exam day closes the plan; the full countdown is one tap open");

  const weakHtml = norm(renderToString(React.createElement(CountdownPlan, {
    cert: "fi2", examDate: "2026-10-31", today: "2026-10-18",
    attempts: [{ cert: "fi2", domainScores: [{ domain: "Occupancies", correct: 1, total: 4 }] }],
  })));
  check(weakHtml.includes("starts at Occupancies — your weakest measured domain"),
    "render: with history, the plan says where the rotation starts and why");

  const noCert = norm(renderToString(React.createElement(CountdownPlan, { cert: null, examDate: "2026-10-31", today: "2026-10-18", attempts: null })));
  check(noCert.includes("pick the exam you&#x27;re working toward"), "render: a date with no target cert asks for the exam");
  const past = norm(renderToString(React.createElement(CountdownPlan, { cert: "fi2", examDate: "2026-10-17", today: "2026-10-18", attempts: null })));
  check(past.includes("has passed"), "render: a past date asks for the next one — no dead plan");
}

// ---------------------------------------------------------------------------
// Phase 6 — claim census: zero probability / prediction language
// ---------------------------------------------------------------------------
console.log("== Phase 6: claim census ==");
{
  const banned = /probab|odds|likely to|guarantee|will pass|pass rate|readiness (score|estimate|rating)|chances of|forecast/i;
  const corpus = censusPool.join("\n");
  const hit = corpus.match(banned);
  check(!hit, "census: zero probability/prediction language in every new line, plan, and render", hit ? `hit: ${hit[0]}` : "");
  // "predict" may appear ONLY inside the standing negations ("never
  // predicts a score" / "not a prediction") — the disclaimers
  // themselves, never a claim. Count both: they must be equal.
  const predictHits = (corpus.match(/predict\w*/gi) || []).length;
  const negations = (corpus.match(/never predicts|not a prediction/gi) || []).length;
  check(predictHits === negations && predictHits > 0,
    "census: every 'predict' occurrence is a negation, never a claim", `predict=${predictHits} negations=${negations}`);
  check(corpus.includes("Pace, not a promise"), "census corpus actually contains the new copy (the census is not vacuous)");
}

rmSync(outDir, { recursive: true, force: true });
console.log(`\nRANK10 AUDIT: ${passed} passed, ${failed} failed`);
if (failures.length) console.log("FAILURES:\n - " + failures.join("\n - "));
process.exit(failed ? 1 : 0);
