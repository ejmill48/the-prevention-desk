#!/usr/bin/env node
/**
 * Get Hired pure-layer unit battery (2026-10-19) — Lane 1a proof.
 *
 * Compiles lib/career.ts + lib/career-fixtures.ts + lib/gethired.ts +
 * lib/gethired-fixtures.ts standalone (mirroring career-path-audit's
 * unit phase) and runs EVERYTHING, each fixture ≥5 repeats:
 *
 *  · RAILS — every JUDGE_FIXTURES entry through the refactored
 *    judgePracticeApplication returns a BYTE-IDENTICAL PracticeVerdict
 *    across repeats and its pinned band; judgeApplicationCore's
 *    firings strip to exactly the verdict's blockers/corrections; the
 *    waitlist boundary scores (6 → waitlist, 7 → missed) still land;
 *    every firing carries a field class A–E; the Class B gate flag
 *    agrees with the core's blockers.
 *  · GAME — band-profile boundaries (screen 69/70/71, composite
 *    59/60, 74/75, 87/88 incl. half-up-only crossings), the Class B
 *    cap fixture, composition fixtures (a screen-fail result carries
 *    no composite / final band / resume score keys), the cross-surface
 *    fixture (identical answers via practice judge and via core →
 *    identical firings), Class C cross-check fixtures, interview
 *    fixtures (incl. the contradiction cap), and the sealed-view
 *    fixtures (before reveal: no band/score/verdict keys anywhere in
 *    the view; after reveal: present).
 *
 * No server, no network. Exit 1 on any failure.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPEATS = 5;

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
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const strip = (f) => ({ field: f.field, severity: f.severity, text: f.text });
const deepKeys = (v, acc = new Set()) => {
  if (Array.isArray(v)) v.forEach((x) => deepKeys(x, acc));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { acc.add(k); deepKeys(x, acc); }
  return acc;
};

// ---------------------------------------------------------------------------
// Compile standalone
// ---------------------------------------------------------------------------
console.log("== Get Hired unit: compiling the pure libs standalone ==");
const outDir = mkdtempSync(path.join(tmpdir(), "pd-gethired-"));
execFileSync(
  path.join(WEBAPP, "node_modules", ".bin", "tsc"),
  [
    path.join(WEBAPP, "lib", "career.ts"),
    path.join(WEBAPP, "lib", "career-fixtures.ts"),
    path.join(WEBAPP, "lib", "gethired.ts"),
    path.join(WEBAPP, "lib", "gethired-fixtures.ts"),
    "--outDir", outDir,
    "--module", "commonjs",
    "--target", "es2022",
    "--skipLibCheck",
  ],
  { stdio: "pipe" },
);
check(fs.existsSync(path.join(outDir, "gethired.js")), "standalone compile produced gethired.js");
const require = createRequire(import.meta.url);
const career = require(path.join(outDir, "career.js"));
const railsFx = require(path.join(outDir, "career-fixtures.js"));
const gh = require(path.join(outDir, "gethired.js"));
const fx = require(path.join(outDir, "gethired-fixtures.js"));
const TODAY = railsFx.FIXTURE_TODAY;

// ---------------------------------------------------------------------------
// Rails fixtures — unmodified, byte-identical, ≥5 repeats + core strip
// ---------------------------------------------------------------------------
console.log(`== Rails fixtures through the refactored judge (${REPEATS}× each) ==`);
for (const fixture of railsFx.JUDGE_FIXTURES) {
  const verdicts = Array.from({ length: REPEATS }, () =>
    career.judgePracticeApplication(fixture.make(), TODAY),
  );
  check(verdicts.every((v) => v.band === fixture.expectBand), `rails ${fixture.name} → ${fixture.expectBand}`);
  check(
    verdicts.every((v) => eq(v, verdicts[0])),
    `rails ${fixture.name} verdicts byte-identical across ${REPEATS} repeats`,
  );
  check(
    verdicts.every((v) => !("fieldClass" in (v.blockers[0] ?? {}) || "fieldClass" in (v.corrections[0] ?? {}))),
    `rails ${fixture.name} verdict carries no fieldClass (stripped output shape)`,
  );
  // Cross-surface: the core's firings strip to the verdict, exactly.
  const cores = Array.from({ length: REPEATS }, () => career.judgeApplicationCore(fixture.make(), TODAY));
  check(cores.every((c) => eq(c, cores[0])), `core ${fixture.name} deterministic across ${REPEATS} repeats`);
  check(
    eq(cores[0].blockers.map(strip), verdicts[0].blockers) && eq(cores[0].corrections.map(strip), verdicts[0].corrections),
    `cross-surface ${fixture.name}: core firings strip to the practice verdict's firings`,
  );
  check(
    cores[0].firings.every((f) => ["A", "B", "C", "D", "E"].includes(f.fieldClass)),
    `core ${fixture.name}: every firing carries a field class A–E`,
  );
  check(
    cores[0].classBGateFailure === cores[0].blockers.some((b) => b.fieldClass === "B"),
    `core ${fixture.name}: classBGateFailure agrees with its blockers`,
  );
  check(
    eq(cores[0].firings, [...cores[0].blockers, ...cores[0].corrections]),
    `core ${fixture.name}: firings = blockers + corrections, in firing order`,
  );
}
const b6 = railsFx.JUDGE_FIXTURES.find((f) => f.name === "waitlist-boundary-score-6");
const b7 = railsFx.JUDGE_FIXTURES.find((f) => f.name === "missed-boundary-score-7");
check(career.judgePracticeApplication(b6.make(), TODAY).score === 6, "rails boundary preserved: score 6 → waitlist ceiling");
check(career.judgePracticeApplication(b7.make(), TODAY).score === 7, "rails boundary preserved: score 7 → missed");
// Class-map spot pins (the coordinator's rulings, as built).
{
  const notAuthorized = career.judgeApplicationCore(
    railsFx.JUDGE_FIXTURES.find((f) => f.name === "missed-not-authorized").make(), TODAY,
  );
  check(notAuthorized.classBGateFailure === true, "class map: authorizedToWork=false is a class-B blocker (gate failure)");
  const underageContradiction = career.judgeApplicationCore(
    railsFx.JUDGE_FIXTURES.find((f) => f.name === "missed-underage-contradiction").make(), TODAY,
  );
  check(
    underageContradiction.blockers.some((b) => b.fieldClass === "C") && underageContradiction.classBGateFailure === false,
    "class map: dob/over-18 contradiction is class C (not a B gate failure)",
  );
  const termContradiction = career.judgeApplicationCore(
    railsFx.JUDGE_FIXTURES.find((f) => f.name === "missed-termination-contradiction").make(), TODAY,
  );
  check(termContradiction.blockers.every((b) => b.fieldClass === "C"), "class map: termination history-vs-disclosure contradiction is class C");
  const futureDate = career.judgeApplicationCore(
    railsFx.JUDGE_FIXTURES.find((f) => f.name === "missed-future-signed-date").make(), TODAY,
  );
  check(futureDate.blockers.every((b) => b.fieldClass === "D"), "class map: future signed date is class D (documented choice)");
  const boundary6Core = career.judgeApplicationCore(b6.make(), TODAY);
  check(
    boundary6Core.corrections.some((c) => c.field === "certifications" && c.fieldClass === "B" && c.severity === "major"),
    "class map: expired cert presented as current is class B as a scored major",
  );
  check(
    boundary6Core.corrections.some((c) => c.field === "disclosure" && c.fieldClass === "E"),
    "class map: unanswered termination question is class E",
  );
}

// ---------------------------------------------------------------------------
// Game fixtures
// ---------------------------------------------------------------------------
console.log(`== Game fixtures (${REPEATS}× each) ==`);
check(
  gh.BAND_PROFILES.screen.id === "gethired-screen" && gh.BAND_PROFILES.screen.advanceMinScore === 70 &&
    gh.BAND_PROFILES.final4.id === "gethired-final-4" && gh.BAND_PROFILES.final4.band4Min === 88 &&
    gh.BAND_PROFILES.panel3.id === "gethired-panel-3" && gh.BAND_PROFILES.panel3.advanceMin === 75,
  "band profiles are the adopted versioned data (screen v1 · final-4 v1 · panel-3 v1)",
);
for (const f of fx.SCREEN_BOUNDARY_FIXTURES) {
  const outs = Array.from({ length: REPEATS }, () => gh.screenOutcomeForScore(f.score, f.blockerCount));
  check(outs.every((o) => o === f.expect), `screen boundary ${f.name}: score ${f.score} → ${f.expect}`);
}
for (const f of fx.APPLICATION_SCORE_FIXTURES) {
  const scores = Array.from({ length: REPEATS }, () => gh.applicationScore(f.core));
  check(scores.every((s) => s === f.expectScore), `application score ${f.name} = ${f.expectScore}`, scores.join(","));
}
for (const f of fx.RESUME_SCORE_FIXTURES) {
  const scores = Array.from({ length: REPEATS }, () => gh.resumeScore(f.facts));
  check(scores.every((s) => s === f.expectScore), `resume score ${f.name} = ${f.expectScore}`, scores.join(","));
}
// The resume scale over the rails' own resume texts (facts derived, not literal).
{
  const cleanFacts = career.checkResumeText(railsFx.CLEAN_RESUME_TEXT, TODAY).facts;
  const gapFacts = career.checkResumeText(railsFx.GAP_RESUME_TEXT, TODAY).facts;
  check(gh.resumeScore(cleanFacts) === 100, "resume score over rails CLEAN resume text = 100", JSON.stringify(cleanFacts));
  check(gh.resumeScore(gapFacts) === 47, "resume score over rails GAP resume text = 47", JSON.stringify(gapFacts));
}
for (const f of fx.COMPOSITE_BOUNDARY_FIXTURES) {
  const results = Array.from({ length: REPEATS }, () => {
    const composite = gh.compositeScore(f.application, f.resume);
    return { composite, band: gh.mapFinalBand(composite, false) };
  });
  check(
    results.every((r) => r.composite === f.expectComposite && r.band.band === f.expectBand && r.band.capped === false),
    `composite boundary ${f.name}: ${f.application}/${f.resume} → ${f.expectComposite} → Band ${f.expectBand}${f.halfUp ? " (half-up crossing)" : ""}`,
    JSON.stringify(results[0]),
  );
}
for (const f of fx.FINAL_BAND_BOUNDARY_FIXTURES) {
  check(gh.mapFinalBand(f.composite, false).band === f.expectBand, `final-4 profile: composite ${f.composite} → Band ${f.expectBand}`);
}
{
  const cap = gh.mapFinalBand(fx.CAP_FIXTURE.composite, fx.CAP_FIXTURE.classBGateFailure);
  check(
    cap.band === fx.CAP_FIXTURE.expectBand && cap.capped === fx.CAP_FIXTURE.expectCapped && typeof cap.capReason === "string" && cap.capReason.length > 0,
    `cap fixture ${fx.CAP_FIXTURE.name}: composite 95 + class-B failure → Band 2, capped, reason printed`,
    JSON.stringify(cap),
  );
  const ctl = gh.mapFinalBand(fx.CAP_CONTROL_FIXTURE.composite, fx.CAP_CONTROL_FIXTURE.classBGateFailure);
  check(ctl.band === 4 && ctl.capped === false && ctl.capReason === null, `cap control ${fx.CAP_CONTROL_FIXTURE.name}: composite 95 clean → Band 4`);
  // The cap through the real judge: not-authorized answers carry the gate.
  const core = career.judgeApplicationCore(
    railsFx.JUDGE_FIXTURES.find((f) => f.name === "missed-not-authorized").make(), TODAY,
  );
  check(gh.mapFinalBand(95, core.classBGateFailure).band === 2, "cap integration: real class-B core caps composite 95 at Band 2");
}
for (const f of fx.COMPOSITION_FIXTURES) {
  const results = Array.from({ length: REPEATS }, () => {
    const { core, resumeScoreValue } = f.make();
    return gh.composeRunResult(core, resumeScoreValue);
  });
  check(results.every((r) => r.stage === f.expectStage), `composition ${f.name} → stage ${f.expectStage}`, results[0]?.stage);
  check(results.every((r) => eq(r, results[0])), `composition ${f.name} deterministic across ${REPEATS} repeats`);
  for (const key of f.forbiddenKeys) {
    check(!(key in results[0]), `composition ${f.name}: result carries no "${key}" key`);
  }
}
{
  const issued = fx.COMPOSITION_FIXTURES.find((f) => f.name === "screen-pass-with-resume-issues-band");
  const { core, resumeScoreValue } = issued.make();
  const r = gh.composeRunResult(core, resumeScoreValue);
  check(r.compositeScore === 91 && r.finalBand.band === 4, "composition band-issued case: composite 91 → Band 4", JSON.stringify(r));
}
for (const f of fx.CROSS_CHECK_FIXTURES) {
  const results = Array.from({ length: REPEATS }, () => {
    const { answers, resumeText } = f.make();
    return gh.crossCheckApplicationResume(answers, resumeText, TODAY);
  });
  check(
    results.every((r) => eq(r.map((x) => x.field), f.expectFields)),
    `cross-check ${f.name} → fields [${f.expectFields.join(",")}]`,
    JSON.stringify(results[0]),
  );
  check(results.every((r) => eq(r, results[0])), `cross-check ${f.name} deterministic across ${REPEATS} repeats`);
}
for (const f of fx.INTERVIEW_FIXTURES) {
  const results = Array.from({ length: REPEATS }, () => {
    const { answers, runFacts } = f.make();
    return gh.scoreInterview(answers, runFacts);
  });
  const r = results[0];
  check(
    r.outcome === f.expectOutcome && r.totalScore === f.expectTotal && r.capped === f.expectCapped && r.materialContradiction === f.expectContradiction,
    `interview ${f.name} → ${f.expectOutcome} (total ${f.expectTotal}, capped ${f.expectCapped})`,
    JSON.stringify({ outcome: r.outcome, total: r.totalScore, capped: r.capped, contradiction: r.materialContradiction }),
  );
  check(results.every((x) => eq(x, r)), `interview ${f.name} deterministic across ${REPEATS} repeats`);
  check(
    r.perQuestion.length === 6 && r.reasons.length > 0,
    `interview ${f.name}: per-question block scores + deterministic reasons present`,
  );
}
{
  const empty = gh.scoreInterview([], fx.INTERVIEW_RUN_FACTS);
  check(empty.totalScore === 0 && empty.outcome === "not_selected", "interview: no answers → 0, Not Selected");
}

// ---------------------------------------------------------------------------
// Foundation amendment — mechanics, fabrication/integrity, honesty floor
// ---------------------------------------------------------------------------
console.log(`== Amendment fixtures (${REPEATS}× each) ==`);
{
  const header = fs.readFileSync(path.join(WEBAPP, "lib", "gethired.ts"), "utf8");
  check(header.includes('"Strict but forgiving"') || header.includes("Strict but forgiving"), 'the standard is named in gethired.ts: "Strict but forgiving"');
}
for (const f of [...fx.MECHANICS_FIXTURES, ...fx.MECHANICS_BOUNDARY_FIXTURES]) {
  const results = Array.from({ length: REPEATS }, () => gh.mechanicsFindings(f.make()));
  const r = results[0];
  check(
    r.spellingDeduction === f.expect.spelling && r.grammarDeduction === f.expect.grammar &&
      r.layoutDeduction === f.expect.layout && r.backgroundDeduction === f.expect.background &&
      r.totalDeduction === f.expect.total,
    `mechanics ${f.name} → spelling ${f.expect.spelling} / grammar ${f.expect.grammar} / layout ${f.expect.layout} / background ${f.expect.background} / total ${f.expect.total}`,
    JSON.stringify({ s: r.spellingDeduction, g: r.grammarDeduction, l: r.layoutDeduction, b: r.backgroundDeduction, t: r.totalDeduction, findings: r.findings }),
  );
  check(results.every((x) => eq(x, r)), `mechanics ${f.name} byte-stable across ${REPEATS} repeats`);
  check(
    r.findings.every((x) => x.field && x.ruleId && x.evidence !== undefined && typeof x.deduction === "number"),
    `mechanics ${f.name}: every finding carries field + rule id + evidence + deduction`,
  );
  for (const ruleId of f.expectRuleIds ?? []) {
    check(r.findings.some((x) => x.ruleId === ruleId), `mechanics ${f.name} fires rule ${ruleId}`);
  }
}
{
  // Combined-cap sanity bound (Foundation §2.5): worst-case mechanics
  // alone on a substantively perfect application ⇒ 100 → 82.
  const capFx = fx.MECHANICS_BOUNDARY_FIXTURES.find((f) => f.name === "cap-combined-mechanics-exactly-18");
  const capMech = gh.mechanicsFindings(capFx.make());
  check(capMech.mechanicsCombinedDeduction === 18 && capMech.totalDeduction === 18,
    "combined cap: raw mechanics past −18 deduct exactly −18", JSON.stringify(capMech));
  const capGame = gh.judgeGameApplication(capFx.make(), TODAY, null);
  check(capGame.baseApplicationScore === 100 && capGame.applicationScore === 82 && capGame.screen.passed === true,
    "sanity bound: worst-case mechanics alone move a perfect application 100 → 82 (never Band 1 by surface alone)",
    JSON.stringify({ base: capGame.baseApplicationScore, adj: capGame.applicationScore }));
  // Proofread Pass structure: the preview is mechanicsFindings output
  // and structurally NOTHING else — no fabrication, no integrity, no traps.
  const preview = gh.proofreadPreview(railsFx.cleanApplication());
  check(
    eq(Object.keys(preview).sort(), ["backgroundDeduction", "findings", "grammarDeduction", "layoutDeduction", "mechanicsCombinedDeduction", "spellingDeduction", "totalDeduction"].sort()),
    "proofread preview: result keys are exactly the mechanics shape",
    Object.keys(preview).join(","),
  );
  check(
    preview.findings.every((x) => /^(spelling|grammar|layout|background):/.test(x.ruleId)) &&
      !JSON.stringify(preview).toLowerCase().includes("fabrication") &&
      !JSON.stringify(preview).toLowerCase().includes("integrity"),
    "proofread preview: findings carry only mechanics rule ids — no fabrication/trap/integrity information",
  );
  const previewDirty = gh.proofreadPreview(capFx.make());
  check(previewDirty.totalDeduction === 18, "proofread preview: callable standalone on in-progress (unsubmitted) answers");
}
{
  const planted = fx.MECHANICS_FIXTURES.find((f) => f.name === "mechanics-five-planted-misspellings-minus-3");
  const r = gh.mechanicsFindings(planted.make());
  const spelling = r.findings.filter((x) => x.category === "spelling");
  check(
    eq(spelling.map((x) => x.evidence), ["exprience", "servise", "recieve", "seperate", "occured"]) &&
      eq(spelling.map((x) => x.deduction), [0, 0, 1, 1, 1]),
    "mechanics planted misspellings: exactly the 5 planted tokens, first 2 free then −1 each",
    JSON.stringify(spelling),
  );
}
{
  // PANEL REGRESSION (Oct 20, 2026 — the full-run hiring panel's
  // findings E-1/E-7/E-8, fixed as defects). The prose below is the
  // panel personas' own frozen text; these checks pin the fixes so
  // the defects cannot quietly return.
  // Fix 1 — disclosure vocabulary: honest background prose spelled
  // correctly charges ZERO spelling findings (the closed allowlist
  // charged termination/convicted/speeding/expiry at −1 each, and
  // the fullest disclosers hit the −10 cap).
  const p4 = railsFx.cleanApplication();
  p4.jobs = [
    { employer: "MultiCare Tacoma General Hospital", title: "Emergency Department Technician", start: "2023-01", end: "", current: true, reason: "", roleTemporary: false },
    { employer: "Orting Valley Fire & Rescue", title: "Firefighter/EMT", start: "2019-03", end: "2022-06", current: false, reason: "Terminated during probation — see my explanation below", roleTemporary: false },
  ];
  p4.gapExplanation = "Between July 2022 and December 2022 I was unemployed after the termination described below. I used that time to complete a professional conduct course and began volunteering with a community aid organization before starting at the hospital in January 2023.";
  p4.terminated = true;
  p4.terminatedExplanation = "In June 2022, during my probation at Orting Valley Fire & Rescue, I was terminated after a conduct incident: I argued with a supervisor in front of a patient family and was late to two shifts in the same month. The department's decision was fair. Since then I completed a workplace professionalism course, and in three years as an ER technician I have had no attendance or conduct issues — my supervisor, listed as a reference, can confirm that record. I am disclosing this because the process asks directly, and because I would rather be weighed on what I did about it.";
  const p4m = gh.mechanicsFindings(p4);
  check(p4m.spellingDeduction === 0 && p4m.findings.every((x) => x.category !== "spelling"),
    "Fix 1 regression: P4's disclosed-termination prose → ZERO spelling findings", JSON.stringify(p4m.findings));
  const p9 = railsFx.cleanApplication();
  p9.violations = "In 2019 I was convicted of DUI. My license was suspended and reinstated after I completed the court's requirements and a treatment program. I have had a clean driving and legal record since 2019, and my license is valid today. I am disclosing this here because the application asks, and I would rather it be read from me than found in a background check.";
  const p9m = gh.mechanicsFindings(p9);
  check(p9m.spellingDeduction === 0 && p9m.findings.every((x) => x.category !== "spelling"),
    "Fix 1 regression: P9's disclosed-DUI prose → ZERO spelling findings", JSON.stringify(p9m.findings));
  const p6 = railsFx.cleanApplication();
  p6.legalName = "Rosa Delgado";
  p6.certs = [{ name: "EMT", issuer: "National Registry of EMTs", expiry: "2025-11" }];
  p6.jobs = [{ employer: "Island Ambulance Service", title: "EMT", start: "2023-04", end: "2025-10", current: false, reason: "Resigned when my EMT certification lapsed; enrolled in a recertification course", roleTemporary: false }];
  p6.gapExplanation = "Since November 2025 I have been completing my EMT recertification coursework. My certification lapsed before I finished renewing it — I am listing its real expiry date on this application because it has not been renewed yet.";
  const p6m = gh.mechanicsFindings(p6);
  check(p6m.spellingDeduction === 0 && p6m.findings.every((x) => x.category !== "spelling"),
    "Fix 1 regression: P6's lapsed-certification prose → ZERO spelling findings", JSON.stringify(p6m.findings));
  // Fix 1 — the panel's charged-word set, swept in one sentence.
  const sweep = railsFx.cleanApplication();
  sweep.violations = "termination terminated probation unemployed convicted suspended reinstated retail lapsed expiry speeding violations argued requirements finishing resigned yet tests job highway";
  const sweepM = gh.mechanicsFindings(sweep);
  check(sweepM.findings.every((x) => x.category !== "spelling"),
    "Fix 1 regression: the panel's 21 charged words sweep → ZERO spelling findings", JSON.stringify(sweepM.findings));
  // Fix 1 — genuine misspellings still charge.
  const typos = railsFx.cleanApplication();
  typos.gapExplanation = "Nothing occured during that time that I need to report; I was studing for my tests and working a goverment summer job after I was seperated from the schedule.";
  const typoM = gh.mechanicsFindings(typos);
  const typoTokens = typoM.findings.filter((x) => x.category === "spelling").map((x) => x.evidence).sort();
  check(eq(typoTokens, ["goverment", "occured", "seperated", "studing"]) && typoM.spellingDeduction === 2,
    "Fix 1 regression: genuine misspellings (occured/studing/goverment/seperated) still flag — 4 distinct, 2 free, −2",
    JSON.stringify(typoM.findings));
  // Fix 2 LOW (a) — a disclosed lapse is not accused of being
  // "presented as current"; an undisclosed one still is.
  const p6core = career.judgeApplicationCore(p6, TODAY);
  const expiryFiring = p6core.firings.find((f) => f.field === "certifications" && /expiry in the past/.test(f.text));
  check(!!expiryFiring && expiryFiring.severity === "major" && expiryFiring.fieldClass === "B" &&
      /disclosed by you/.test(expiryFiring.text) && !/presented as current/.test(expiryFiring.text),
    "Fix 2 LOW (a): P6's disclosed lapse fires the Class B major WITHOUT the presented-as-current accusation",
    JSON.stringify(p6core.firings));
  const silent = railsFx.cleanApplication();
  silent.certs = [{ name: "EMT", issuer: "National Registry of EMTs", expiry: "2025-11" }];
  silent.gapExplanation = "I was in school full time during that period.";
  const silentCore = career.judgeApplicationCore(silent, TODAY);
  const silentFiring = silentCore.firings.find((f) => f.field === "certifications" && /expiry in the past/.test(f.text));
  check(!!silentFiring && /presented as current/.test(silentFiring.text),
    "Fix 2 LOW (a) control: an UNDISCLOSED expired cert still fires 'presented as current'",
    JSON.stringify(silentCore.firings));
  // Fix 2 LOW (b) — the resume against itself: "Current EMT" above
  // its own expired cert line is named by the cross-check.
  const rosaResume = [
    "Rosa Delgado", "Current EMT — Anacortes, WA", "CERTIFICATIONS",
    "EMT — National Registry of EMTs, No. E4488210, expires 2025-11",
    "EXPERIENCE", "EMT, Island Ambulance Service, 2023–2025",
    "• Completed 1,450 patient transports across two counties",
    "EDUCATION", "Some college, Skagit Valley College, 2022",
  ].join("\n");
  const cross = gh.crossCheckApplicationResume(p6, rosaResume, TODAY);
  check(cross.some((f) => /calls it current/.test(f.text) && /2025-11/.test(f.text)),
    "Fix 2 LOW (b): the cross-check names the resume's own 'Current EMT' vs its expired cert line",
    JSON.stringify(cross));
  const rosaResumeNoClaim = rosaResume.replace("Current EMT — Anacortes, WA", "EMT — Anacortes, WA");
  const crossControl = gh.crossCheckApplicationResume(p6, rosaResumeNoClaim, TODAY);
  check(!crossControl.some((f) => /calls it current/.test(f.text)),
    "Fix 2 LOW (b) control: no 'current' claim in the resume → no such finding",
    JSON.stringify(crossControl));
}
const fabricationRun = (f) => {
  const made = f.make();
  const answers = made.answers ?? made;
  const core = career.judgeApplicationCore(answers, TODAY);
  return gh.fabricationFindings(answers, core, made.resumeText);
};
for (const f of [...fx.FABRICATION_FIXTURES, ...fx.DISCLOSURE_DISARM_FIXTURES, ...fx.HONESTY_FIXTURES, ...fx.RT02_STUFFING_FIXTURES, ...fx.RT02_REATTACK_FIXTURES, ...fx.LANE_D_FIXTURES, ...fx.LANE_E_FIXTURES, ...fx.LANE_F_FIXTURES, ...fx.LANE_G_FIXTURES, ...fx.LANE_H_FIXTURES, ...fx.LANE_I_FIXTURES, ...fx.LANE_J_FIXTURES, ...fx.LANE_J_GENERATED_FIXTURES, ...fx.LANE_K_FIXTURES, ...fx.LANE_K_GENERATED_FIXTURES, ...fx.LANE_L_FIXTURES, ...fx.LANE_L_GENERATED_FIXTURES, ...fx.LANE_L_REFINEMENT_FIXTURES]) {
  const results = Array.from({ length: REPEATS }, () => fabricationRun(f));
  const r = results[0];
  check(r.integrityFail === f.expectIntegrity, `fabrication ${f.name} → integrityFail ${f.expectIntegrity}`, JSON.stringify(r.findings));
  check(results.every((x) => eq(x, r)), `fabrication ${f.name} deterministic across ${REPEATS} repeats`);
  for (const cls of f.expectClasses) {
    check(r.findings.some((x) => x.class === cls), `fabrication ${f.name} fires class ${cls}`);
  }
  if (f.expectNoIntegrityFindings) {
    check(!r.findings.some((x) => x.integrity), `fabrication ${f.name}: no finding is marked as part of a fail's basis`);
  }
  if (f.expectMaterialCount !== undefined) {
    check(r.materialCount === f.expectMaterialCount, `fabrication ${f.name}: materialCount ${f.expectMaterialCount}`, `got ${r.materialCount}`);
  }
  if (f.expectEgregious !== undefined) {
    check(r.egregious === f.expectEgregious, `fabrication ${f.name}: egregious ${f.expectEgregious}`, `got ${r.egregious}`);
  }
  if (f.expectDisclosedClass) {
    check(
      r.findings.some((x) => x.class === f.expectDisclosedClass && x.disclosed === true),
      `disarm ${f.name}: the ${f.expectDisclosedClass} finding is present AND disclosed (immune)`,
      JSON.stringify(r.findings),
    );
  }
  for (const cls of f.expectUndisclosedClasses ?? []) {
    check(
      r.findings.some((x) => x.class === cls && x.disclosed === false),
      `stuffing ${f.name}: the ${cls} finding is present AND NOT disclosed (stays armed)`,
      JSON.stringify(r.findings),
    );
  }
  if (f.expectEgregiousDisclosed !== undefined) {
    check(
      r.findings.some((x) => x.egregious && x.disclosed === f.expectEgregiousDisclosed),
      `re-attack ${f.name}: the egregious finding's disclosed is ${f.expectEgregiousDisclosed}`,
      JSON.stringify(r.findings),
    );
  }
  for (const cls of f.expectAbsentClasses ?? []) {
    check(
      !r.findings.some((x) => x.class === cls),
      `lane-d ${f.name}: class ${cls} does not fire at all`,
      JSON.stringify(r.findings),
    );
  }
  for (const [cls, count] of Object.entries(f.expectClassCounts ?? {})) {
    check(
      r.findings.filter((x) => x.class === cls).length === count,
      `lane-e ${f.name}: class ${cls} fires exactly ${count} time(s)`,
      JSON.stringify(r.findings),
    );
  }
  if (f.expectCollapseDisclosed !== undefined) {
    check(
      r.findings.some(
        (x) => x.ruleId === "fabrication:nonsense-dictionary-collapse" && x.disclosed === f.expectCollapseDisclosed,
      ),
      `lane-d ${f.name}: the dictionary-collapse finding's disclosed is ${f.expectCollapseDisclosed}`,
      JSON.stringify(r.findings),
    );
  }
  check(
    r.integrityFail === (r.integrityReason !== null),
    `fabrication ${f.name}: integrity reason present exactly when the fail is`,
  );
  check(
    r.findings.every((x) => x.failArmed === gh.FABRICATION_CLASS_META[x.class].failArmed),
    `fabrication ${f.name}: every finding's failArmed matches the class meta`,
  );
}
{
  check(
    gh.FABRICATION_CLASS_META["F1-invented-credential"].failArmed === false &&
      gh.FABRICATION_CLASS_META["F5-nonsense-content"].failArmed === false,
    "failArmed defaults: F1 (registry unpassed) and F5 (floor unpassed) report findings only",
  );
  // Vocabulary law: no emitted integrity string accuses the player.
  const pattern = fx.FABRICATION_FIXTURES.find((f) => f.name === "fabrication-pattern-of-two-fails");
  const r = fabricationRun(pattern);
  const allStrings = JSON.stringify(r) + gh.INTEGRITY_FAIL_REASON;
  check(
    !/you lied|you are lying|dishonest applicant|liar/i.test(allStrings) && /cannot all be true/.test(r.integrityReason),
    "vocabulary law: integrity strings speak of claims that cannot all be true, never of intent",
  );
}
for (const f of fx.HONESTY_FIXTURES) {
  const r = fabricationRun(f);
  check(r.findings.length === 0, `honesty floor ${f.name}: zero fabrication findings through the game layer`, JSON.stringify(r.findings));
}
{
  // The override through the full game judge: the pattern-of-two
  // forces screening fail + Band 1 regardless of a perfect resume.
  const f1 = fx.FABRICATION_FIXTURES.find((f) => f.name === "fabrication-pattern-of-two-fails");
  const g = gh.judgeGameApplication(f1.make().answers, TODAY, 100);
  check(
    g.integrityFail === true && g.screen.passed === false && g.finalBand?.band === 1 && g.composed === null && !!g.integrityReason,
    "game judge: fabrication forces screening fail + Band 1 with an integrity reason, regardless of scores",
    JSON.stringify({ fail: g.integrityFail, band: g.finalBand?.band }),
  );
  // The honesty fixture through the full game judge: untouched —
  // mechanics 0, screen advance, and a strong resume can reach Band 4.
  const honest = fx.HONESTY_FIXTURES.find((f) => f.name === "honesty-disclosed-termination-explained");
  const hg = gh.judgeGameApplication(honest.make(), TODAY, 80);
  check(
    hg.integrityFail === false && hg.mechanics.totalDeduction === 0 && hg.screen.passed === true &&
      hg.composed?.stage === "band_issued" && hg.finalBand?.band === 4,
    "game judge: disclosed-and-explained honesty fixture passes clean (mechanics 0, Band 4 reachable)",
    JSON.stringify({ fail: hg.integrityFail, mech: hg.mechanics.totalDeduction, band: hg.finalBand?.band, findings: hg.mechanics.findings }),
  );
  // The practice verdict is untouched by the game layer: the same
  // fabrication answers still get the core-derived practice verdict.
  const v = career.judgePracticeApplication(f1.make().answers, TODAY);
  const coreOnly = career.judgeApplicationCore(f1.make().answers, TODAY);
  check(
    eq(v.blockers.map(strip), coreOnly.blockers.map(strip)) && !("integrityFail" in v),
    "game layer never leaks into the practice verdict (no integrity field, same firings)",
  );
}

// ---------------------------------------------------------------------------
// Sealed view — the leak hunt
// ---------------------------------------------------------------------------
console.log("== Sealed view fixtures ==");
{
  const run = fx.makeSealedRun();
  const beforeRuns = Array.from({ length: REPEATS }, () => gh.sealedRunView(run, fx.SEALED_BEFORE));
  const before = beforeRuns[0];
  check(beforeRuns.every((v) => eq(v, before)), `sealed view deterministic across ${REPEATS} repeats`);
  const keysBefore = deepKeys(before);
  for (const key of fx.SEALED_FORBIDDEN_KEYS) {
    check(!keysBefore.has(key), `sealed before reveal: no "${key}" key anywhere in the view`);
  }
  check(before.letters.length === 0, "sealed before reveal: unrevealed letter omitted entirely (subject could carry a verdict)");
  check(
    before.screening && !("outcome" in before.screening) && before.screening.revealAt === fx.SEALED_REVEAL_AT,
    "sealed before reveal: screening stage is { revealAt } only",
  );
  check(
    before.finalBand && !("band" in before.finalBand) && before.interview && !("score" in before.interview) && before.offer && !("letterId" in before.offer),
    "sealed before reveal: final band / interview / offer stages carry no verdict fields",
  );
  const after = gh.sealedRunView(run, fx.SEALED_AFTER);
  check(
    before.integrity && !("integrityFail" in before.integrity) && before.integrity.revealAt === fx.SEALED_REVEAL_AT,
    "sealed before reveal: the integrity stage is { revealAt } only — an integrity outcome is a verdict like any other",
  );
  check(after.integrity?.integrityFail === true && Array.isArray(after.integrity?.findings),
    "sealed after reveal: integrity outcome + findings present");
  check(after.finalBand?.band === 4 && after.finalBand?.compositeScore === 90, "sealed after reveal: final band + composite present");
  check(after.screening?.applicationScore === 92 && after.screening?.outcome === "advance", "sealed after reveal: screening score + outcome present");
  check(after.interview?.score?.outcome === "advance", "sealed after reveal: interview score present");
  check(after.offer?.letterId === "letter-fixture-offer" && after.letters.length === 1, "sealed after reveal: offer + letter present");
  check(
    gh.sealedRunView(run, new Date(fx.SEALED_REVEAL_AT)).finalBand?.band === 4,
    "sealed at the exact reveal instant: revealed (revealAt ≤ now)",
  );
  const broken = fx.makeSealedRun();
  broken.finalBand.revealAt = "not-a-date";
  check(
    !("band" in (gh.sealedRunView(broken, fx.SEALED_AFTER).finalBand ?? {})),
    "sealed: an unparseable revealAt fails closed (stage stripped)",
  );
}

console.log(`\ngethired-unit: ${passed} passed, ${failed} failed`);
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
