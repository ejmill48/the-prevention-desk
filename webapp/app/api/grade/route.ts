import { NextResponse } from "next/server";
import { isCertSlug } from "@/lib/certs";
import { gradeAcademyAttempt, gradeAttempt, gradeClassC1PretestAttempt, gradeDriverOperatorAttempt, gradeFi1EgressCheckAttempt, gradeHazmatAttempt, gradePackageAttempt, gradePretestAttempt } from "@/lib/grading";
import { isPretestServedTrack, isPretestTrack } from "@/lib/pretest";
import { packageById } from "@/lib/training-packages";
import { academyBankPin, moduleById, modulesForAcademy } from "@/lib/academies";
import { academyModuleState } from "@/lib/academy-types";
import { listAcademyProgress, recordAcademyCompletion } from "@/lib/academy-progress.server";
import { hasTrainingDivisionMembership } from "@/lib/entitlements";
import { isHazmatDesk } from "@/lib/questions";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { recordAttempt } from "@/lib/attempts.server";
import { recordPilotResponses } from "@/lib/pilot-stats.server";
import { durationFromDwell } from "@/lib/memberdata";
import { sanitizeAnswerInput } from "@/lib/tei";
import { gradeInspection, type InspectionFlag } from "@/lib/inspection";
import { scenarioById } from "@/lib/inspection.server";
import { clearRunState, getRunState } from "@/lib/runstate.server";
import { claimGradeMark, getGradeMark } from "@/lib/grademarks.server";
import {
  SIM_GRADE_GRACE_SEC,
  SIM_TIME_LIMIT_SEC,
  answerInputsFromState,
  deadlineOf,
} from "@/lib/runstate";
import type { AnswerInput, GradeResult } from "@/lib/types";

/**
 * Server-side grading for paid sets (Exam System + Timed Run) — and the free
 * sample, for a uniform result shape. The bank, including every answer key,
 * never leaves the server; the client submits choices and receives scores,
 * a per-domain breakdown, and a post-attempt review.
 *
 * POST { cert, mode: "sample" | "system" | "sim",
 *        answers: [{ questionId, chosen }] }
 * HazMat practice mode (Q-4 corpus load, Oct 29, 2026) rides the same
 * seam with its own payload, like Inspection below:
 *        POST { mode: "hazmat", desk: "hazmat-awareness" |
 *               "hazmat-operations", answers: [{ questionId, chosen }] }
 * Driver/Operator practice mode (D/O Served-Draw Cure, Nov 1, 2026)
 * rides the same seam in the HazMat shape — one desk, no desk field:
 *        POST { mode: "driver-operator",
 *               answers: [{ questionId, chosen }] }
 * Class C-1 pre-test mode (Lesson Flow Step 2, Nov 9, 2026)
 * rides the same seam in the HazMat shape:
 *        POST { mode: "class-c1-pretest",
 *               answers: [{ questionId, chosen }] }
 * The class face is Training Division content, so the branch's
 * access rule is the face's own: signed-out → 401, signed in
 * without the Training Division membership → 403. Grading
 * fences to the submitted draw inside the C-1 population
 * (lib/grading.ts gradeClassC1PretestAttempt).
 * FI-I egress check mode (the "Measuring the Means of Egress"
 * lesson's check, Nov 14, 2026) rides the same seam in the
 * Class C-1 shape:
 *        POST { mode: "fi1-egress-check",
 *               answers: [{ questionId, chosen }] }
 * The lesson face serves to a signed-in member, so the
 * branch's access rule is the face's own: signed-out → 401.
 * Grading fences to the submitted set inside the fi1 bank's
 * 17-item egress cluster (lib/grading.ts
 * gradeFi1EgressCheckAttempt).
 * Cert-door pre-test mode (Pre-Test Step build, Nov 11, 2026)
 * rides the same seam in the HazMat shape, one track field
 * naming any banked track in lib/pretest.ts's table:
 *        POST { mode: "pretest", track,
 *               answers: [{ questionId, chosen }] }
 * The spot stands on the desk face itself, so the branch's
 * access rule is the face's own pattern — the member-free
 * desks' rule: a signed-in member (signed-out → 401), and the
 * track must stand SERVED in the table (a withheld door's
 * pre-test refuses here exactly as its face withholds).
 * Grading fences to the track's drawn ten
 * (lib/grading.ts gradePretestAttempt).
 * Training Library package mode (Package Machinery — Form 1
 * build, Nov 11, 2026) rides the same seam in the pre-test
 * shape, one packageId field naming a seated package in
 * lib/training-packages.ts's registry:
 *        POST { mode: "package", packageId,
 *               answers: [{ questionId, chosen }] }
 * The practice stands inside the package's lesson face, so
 * the branch's access rule is the face's own: a signed-in
 * member (signed-out → 401). Grading fences to the package's
 * own fifteen (lib/grading.ts gradePackageAttempt), so keys
 * return only for the items the member actually attempted —
 * and the review teaches from the package's own stock, never
 * its bank.
 * Academy module check mode (Academy Seating Machinery build,
 * Nov 12, 2026) rides the same seam in the package shape, one
 * moduleId field naming a seated module in lib/academies.ts's
 * registry:
 *        POST { mode: "academy", moduleId,
 *               answers: [{ questionId, chosen }] }
 * The check stands inside the module's lesson face, behind the
 * Academy's chain: the branch re-reads the member's completion
 * record and refuses a LOCKED module here exactly as its face
 * serves no check (403) — the face's gate is presentation, this
 * is the fence. Grading fences to the module's roster
 * (lib/grading.ts gradeAcademyAttempt). A completed attempt
 * RECORDS the module's completion in academy_progress
 * (migration 0072 — module ID · bank pin · learner) and the
 * response carries `recorded` for what the write did: the face
 * prints "recorded" only on a true return (the completeness
 * rider's honesty rule).
 * The HazMat banks are member-free content with no products: the
 * branch's access rule is a signed-in member (signed-out → 401, the
 * inspection precedent), and grading fences to the submitted draw, so
 * keys return only for items the member actually attempted.
 * Inspection mode (Walk the Inspection, Oct 27, 2026) rides the same
 * seam with its own payload:
 *        POST { cert: "fi1", mode: "inspection", scenarioId,
 *               answers: [{ questionId: hotspotId, chosen: pickIndex }],
 *               submissionId }
 * Only FLAGGED hotspots are submitted; an absent hotspot was left
 * alone. Grading is lib/inspection.ts gradeInspection — deterministic,
 * server-authoritative; the scenario's key never leaves the server.
 * TEI items submit their shape instead of `chosen`:
 *        answers: [{ questionId, selected: number[] }]   (multi)
 *        answers: [{ questionId, order: number[] }]      (order)
 * All entries pass through lib/tei.ts sanitizeAnswerInput — the wire is
 * never trusted, and a payload carrying TEI fields for a single-answer
 * item (or vice versa) grades by the item's own type only.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { cert, mode, answers, dwell, submissionId, scenarioId, desk, track, packageId, moduleId } = (body ?? {}) as {
    cert?: unknown;
    mode?: unknown;
    answers?: unknown;
    dwell?: unknown;
    submissionId?: unknown;
    scenarioId?: unknown;
    desk?: unknown;
    track?: unknown;
    packageId?: unknown;
    moduleId?: unknown;
  };

  /* HazMat practice branch (Q-4, Oct 29, 2026). Its own payload, its
   * own access rule, its own engine — it shares this seam and the
   * access read with the bank modes, and nothing else: the HazMat
   * desks are not CertSlugs, no HazMat entitlement exists (there are
   * no HazMat products), and the attempts store is CertSlug-typed, so
   * a HazMat practice grade is returned, never recorded there. Access:
   * a signed-in member — signed-out → 401 (the inspection precedent:
   * member-only by construction). Grading fences to the submitted
   * draw (lib/grading.ts gradeHazmatAttempt), so this route hands
   * back keys only for items the member actually attempted — never
   * the bank. */
  if (mode === "hazmat") {
    if (typeof desk !== "string" || !isHazmatDesk(desk)) {
      return NextResponse.json({ error: "Unknown HazMat desk." }, { status: 400 });
    }
    if (!Array.isArray(answers)) {
      return NextResponse.json({ error: "answers must be an array." }, { status: 400 });
    }
    if (answers.length > 200) {
      return NextResponse.json({ error: "Too many answers." }, { status: 400 });
    }
    const access = await getServerAccess();
    if (!access.user) {
      return NextResponse.json(
        { error: "HazMat practice is for members — join free to practice." },
        { status: 401 },
      );
    }
    const degraded = entitlementsDegradedResponse(access);
    if (degraded) return degraded;
    const clean = answers
      .map((a) => sanitizeAnswerInput(a))
      .filter((a): a is AnswerInput => a !== null);
    return NextResponse.json(gradeHazmatAttempt(desk, clean));
  }

  /* Driver/Operator practice branch (D/O Served-Draw Cure, Nov 1,
   * 2026). The HazMat branch's shape, for the same reason: the D/O
   * desk is not a CertSlug, no D/O entitlement exists (there are no
   * D/O products — products are a separate ruled act), and the
   * attempts store is CertSlug-typed, so a D/O practice grade is
   * returned, never recorded there. Access: a signed-in member —
   * signed-out → 401 (the HazMat precedent: member-only by
   * construction). Grading fences to the submitted draw
   * (lib/grading.ts gradeDriverOperatorAttempt), so this route hands
   * back keys only for items the member actually attempted — never
   * the bank. */
  if (mode === "driver-operator") {
    if (!Array.isArray(answers)) {
      return NextResponse.json({ error: "answers must be an array." }, { status: 400 });
    }
    if (answers.length > 200) {
      return NextResponse.json({ error: "Too many answers." }, { status: 400 });
    }
    const access = await getServerAccess();
    if (!access.user) {
      return NextResponse.json(
        { error: "Driver/Operator practice is for members — join free to practice." },
        { status: 401 },
      );
    }
    const degraded = entitlementsDegradedResponse(access);
    if (degraded) return degraded;
    const clean = answers
      .map((a) => sanitizeAnswerInput(a))
      .filter((a): a is AnswerInput => a !== null);
    return NextResponse.json(gradeDriverOperatorAttempt(clean));
  }

  /* Class C-1 pre-test branch (Lesson Flow Step 2, Nov 9, 2026).
   * The HazMat branch's shape, with the class face's own access
   * rule: the face serves only to a Training Division member,
   * so the grade does too — signed-out → 401, signed in without
   * the membership → 403. The pre-test is a formative baseline
   * (a mirror, not a gate), so the grade is returned, never
   * recorded in the CertSlug-typed attempts store. Grading
   * fences to the submitted draw inside the C-1 population, so
   * keys return only for items the member actually attempted. */
  if (mode === "class-c1-pretest") {
    if (!Array.isArray(answers)) {
      return NextResponse.json({ error: "answers must be an array." }, { status: 400 });
    }
    if (answers.length > 200) {
      return NextResponse.json({ error: "Too many answers." }, { status: 400 });
    }
    const access = await getServerAccess();
    if (!access.user) {
      return NextResponse.json(
        { error: "Class C-1 is Training Division content — sign in to run its pre-test." },
        { status: 401 },
      );
    }
    const degraded = entitlementsDegradedResponse(access);
    if (degraded) return degraded;
    if (!hasTrainingDivisionMembership(access.entitlements)) {
      return NextResponse.json(
        { error: "Class C-1 is Training Division content — the membership carries the classes." },
        { status: 403 },
      );
    }
    const clean = answers
      .map((a) => sanitizeAnswerInput(a))
      .filter((a): a is AnswerInput => a !== null);
    return NextResponse.json(gradeClassC1PretestAttempt(clean));
  }

  /* FI-I egress check branch (the "Measuring the Means of
   * Egress" lesson's check, Nov 14, 2026). The Class C-1
   * branch's shape, with the lesson face's own access rule:
   * the face serves to a signed-in member, so the grade does
   * too — signed-out → 401. The check is the lesson's closing
   * formative read, so the grade is returned, never recorded
   * in the CertSlug-typed attempts store. Grading fences to
   * the submitted set inside the bank's 17-item egress
   * cluster, so keys return only for items the member
   * actually attempted. */
  if (mode === "fi1-egress-check") {
    if (!Array.isArray(answers)) {
      return NextResponse.json({ error: "answers must be an array." }, { status: 400 });
    }
    if (answers.length > 200) {
      return NextResponse.json({ error: "Too many answers." }, { status: 400 });
    }
    const access = await getServerAccess();
    if (!access.user) {
      return NextResponse.json(
        { error: "Measuring the Means of Egress is member content — sign in to run its check." },
        { status: 401 },
      );
    }
    const degraded = entitlementsDegradedResponse(access);
    if (degraded) return degraded;
    const clean = answers
      .map((a) => sanitizeAnswerInput(a))
      .filter((a): a is AnswerInput => a !== null);
    return NextResponse.json(gradeFi1EgressCheckAttempt(clean));
  }

  /* Cert-door pre-test branch (Pre-Test Step build, Nov 11,
   * 2026). The HazMat branch's shape, for the same reason: the
   * spot stands on the desk face itself — no pre-test product
   * or entitlement exists — and the attempts store is
   * CertSlug-mode typed, so a pre-test grade is returned, never
   * recorded there. The track names any row of
   * lib/pretest.ts's table; its door state is the serving
   * fence: a track whose door stands withheld (Fire Officer I,
   * HazMat Technician) refuses here exactly as its face
   * withholds, before any access read. Access: a signed-in
   * member — signed-out → 401 (the HazMat precedent:
   * member-only by construction). Grading fences to the
   * track's drawn ten (lib/grading.ts gradePretestAttempt), so
   * this route hands back keys only for the drawn items the
   * member actually attempted — never the bank. */
  if (mode === "pretest") {
    if (typeof track !== "string" || !isPretestTrack(track)) {
      return NextResponse.json({ error: "Unknown pre-test track." }, { status: 400 });
    }
    if (!isPretestServedTrack(track)) {
      return NextResponse.json(
        { error: "That pre-test opens with its desk." },
        { status: 400 },
      );
    }
    if (!Array.isArray(answers)) {
      return NextResponse.json({ error: "answers must be an array." }, { status: 400 });
    }
    if (answers.length > 200) {
      return NextResponse.json({ error: "Too many answers." }, { status: 400 });
    }
    const access = await getServerAccess();
    if (!access.user) {
      return NextResponse.json(
        { error: "Pre-tests are for members — join free to take yours." },
        { status: 401 },
      );
    }
    const degraded = entitlementsDegradedResponse(access);
    if (degraded) return degraded;
    const clean = answers
      .map((a) => sanitizeAnswerInput(a))
      .filter((a): a is AnswerInput => a !== null);
    return NextResponse.json(gradePretestAttempt(track, clean));
  }

  /* Training Library package branch (Package Machinery —
   * Form 1 build, Nov 11, 2026). The pre-test branch's shape,
   * for the same reason: Part 4 stands inside the package's
   * lesson face — no package product or entitlement exists —
   * and the attempts store is CertSlug-typed, so a package
   * grade is returned, never recorded there. The packageId
   * names a row of lib/training-packages.ts's registry; an
   * unseated package refuses here exactly as its face does
   * not exist, before any access read. Access: a signed-in
   * member — signed-out → 401 (the HazMat precedent:
   * member-only by construction). Grading fences to the
   * package's own fifteen (lib/grading.ts
   * gradePackageAttempt), so this route hands back keys only
   * for the items the member actually attempted — never the
   * package. */
  if (mode === "package") {
    if (typeof packageId !== "string" || !packageById(packageId)) {
      return NextResponse.json({ error: "Unknown package." }, { status: 400 });
    }
    if (!Array.isArray(answers)) {
      return NextResponse.json({ error: "answers must be an array." }, { status: 400 });
    }
    if (answers.length > 200) {
      return NextResponse.json({ error: "Too many answers." }, { status: 400 });
    }
    const access = await getServerAccess();
    if (!access.user) {
      return NextResponse.json(
        { error: "Package practice is for members — join free to work the package." },
        { status: 401 },
      );
    }
    const degraded = entitlementsDegradedResponse(access);
    if (degraded) return degraded;
    const clean = answers
      .map((a) => sanitizeAnswerInput(a))
      .filter((a): a is AnswerInput => a !== null);
    return NextResponse.json(gradePackageAttempt(packageId, clean));
  }

  /* Academy module check branch (Academy Seating Machinery
   * build, Nov 12, 2026). The package branch's shape, with the
   * Academy's two extra limbs: the CHAIN (the branch re-reads
   * the member's completion record and refuses a locked module
   * — the face never serves its check, and the route does not
   * grade it either) and the RECORD (a completed attempt writes
   * the module's completion into academy_progress, migration
   * 0072, and the response says whether the write landed).
   * Access: a signed-in member — signed-out → 401 (the package
   * precedent: the check stands inside a member face). */
  if (mode === "academy") {
    const mod = typeof moduleId === "string" ? moduleById(moduleId) : null;
    if (!mod) {
      return NextResponse.json({ error: "Unknown module." }, { status: 400 });
    }
    if (mod.check.length === 0) {
      return NextResponse.json(
        { error: "This module carries no check — it completes at its lesson's exit." },
        { status: 400 },
      );
    }
    if (!Array.isArray(answers)) {
      return NextResponse.json({ error: "answers must be an array." }, { status: 400 });
    }
    if (answers.length > 200) {
      return NextResponse.json({ error: "Too many answers." }, { status: 400 });
    }
    const access = await getServerAccess();
    if (!access.user) {
      return NextResponse.json(
        { error: "Academy checks are for members — sign in to work the module." },
        { status: 401 },
      );
    }
    const degraded = entitlementsDegradedResponse(access);
    if (degraded) return degraded;

    let rows;
    try {
      rows = await listAcademyProgress(access.user.id, mod.academy);
    } catch {
      return NextResponse.json(
        { error: "Your Academy record could not be read — nothing was graded or recorded. Try again." },
        { status: 500 },
      );
    }
    const ordered = modulesForAcademy(mod.academy);
    const completed = new Set(rows.map((r) => r.moduleId));
    if (academyModuleState(ordered, mod, completed) === "locked") {
      const gate = ordered.find((m) => m.number < mod.number && !completed.has(m.id));
      return NextResponse.json(
        {
          error: gate
            ? `Module T-${mod.number} opens when Module T-${gate.number} stands complete on your Academy record.`
            : `Module T-${mod.number} is not open on your Academy record yet.`,
        },
        { status: 403 },
      );
    }

    const clean = answers
      .map((a) => sanitizeAnswerInput(a))
      .filter((a): a is AnswerInput => a !== null);
    const result = gradeAcademyAttempt(mod.id, clean);

    /* D1: a completed attempt records the module's completion —
     * no score gate; the band reads the score, it does not gate
     * the record. A run that graded nothing (an empty or wholly
     * foreign submission) records nothing. The write's failure
     * is reported, never smoothed: the grade stands, `recorded`
     * says false, and the face names it. */
    let recorded = false;
    if (result.total > 0) {
      try {
        await recordAcademyCompletion({
          userId: access.user.id,
          academy: mod.academy,
          moduleId: mod.id,
          score: result.pct,
          band: result.band,
          lessonOnly: false,
          bankPin: academyBankPin(mod.academy),
        });
        recorded = true;
      } catch {
        recorded = false;
      }
    }
    return NextResponse.json({ ...result, recorded });
  }

  if (typeof cert !== "string" || !isCertSlug(cert)) {
    return NextResponse.json({ error: "Unknown certification." }, { status: 400 });
  }
  if (mode !== "sample" && mode !== "system" && mode !== "sim" && mode !== "simtaste" && mode !== "cite" && mode !== "inspection") {
    return NextResponse.json({ error: "Unknown grading mode." }, { status: 400 });
  }
  if ((mode === "sim" || mode === "simtaste") && cert !== "fi2") {
    return NextResponse.json({ error: "The Timed Run exists for Fire Inspector II only." }, { status: 400 });
  }
  // Run #33 (Oct 26, 2026): the Code-Lookup Timed Run exists for the
  // two ICC inspector certs only — the drills train IFC/IBC lookup.
  if (mode === "cite" && cert !== "fi1" && cert !== "fi2") {
    return NextResponse.json({ error: "The Code-Lookup Timed Run exists for Fire Inspector I and II only." }, { status: 400 });
  }
  if (!Array.isArray(answers)) {
    return NextResponse.json({ error: "answers must be an array." }, { status: 400 });
  }
  // The largest banks hold 150 questions (FF-I and EMT, since Oct 18,
  // 2026); a payload far beyond that is malformed or abusive, and grading cost
  // should never scale with it.
  if (answers.length > 200) {
    return NextResponse.json({ error: "Too many answers." }, { status: 400 });
  }

  /* Walk the Inspection branch (Oct 27, 2026). Its own payload, its
   * own engine, its own access rule — it shares this seam, the access
   * read, the TDOC-2 grade-mark discipline, and attempt persistence
   * with the bank modes, and nothing else. Scenario 1 is free to
   * members: signed-out → 401 (the simtaste precedent — the surface
   * is member-only by construction); a scenario whose tier the
   * account does not hold → 403. */
  if (mode === "inspection") {
    if (typeof scenarioId !== "string" || !scenarioId) {
      return NextResponse.json({ error: "Unknown scenario." }, { status: 400 });
    }
    const scenario = scenarioById(scenarioId);
    if (!scenario || scenario.cert !== cert) {
      return NextResponse.json({ error: "Unknown scenario." }, { status: 400 });
    }
    const access = await getServerAccess();
    if (!access.user) {
      return NextResponse.json(
        { error: "Walk the Inspection is for members — join free to walk it." },
        { status: 401 },
      );
    }
    const degraded = entitlementsDegradedResponse(access);
    if (degraded) return degraded;
    if (!access.canInspection(scenario.accessTier)) {
      return NextResponse.json(
        { error: "This scenario requires PLUS or an inspector packet." },
        { status: 403 },
      );
    }
    const flags: InspectionFlag[] = answers
      .map((a) => sanitizeAnswerInput(a))
      .filter((a): a is AnswerInput => a !== null)
      .filter((a) => a.chosen !== null)
      .map((a) => ({ hotspotId: a.questionId, pickIndex: a.chosen as number }));

    const grade = gradeInspection(scenario, flags);
    const zoneDomains = scenario.zones.map((z) => {
      const inZone = grade.verdicts.filter((v) => v.zoneName === z.name);
      const total = inZone.filter((v) => v.correctLabel !== null).length;
      const correct = inZone.filter((v) => v.outcome === "cited").length;
      return {
        domain: z.name,
        total,
        correct,
        pct: total > 0 ? Math.round((correct / total) * 100) : 0,
      };
    });
    const result: GradeResult = {
      cert: scenario.cert,
      mode: "inspection",
      total: grade.findingsTotal,
      correct: grade.citationsCorrect,
      pct: grade.pct,
      bookSplit: null,
      scaledScore: null,
      passed: null,
      domains: [
        {
          domain: "Field Inspection",
          total: grade.findingsTotal,
          correct: grade.citationsCorrect,
          pct: grade.pct,
        },
        ...zoneDomains,
      ],
      review: grade.verdicts.map((v) => {
        const hotspot = scenario.zones
          .flatMap((z) => z.hotspots)
          .find((h) => h.id === v.hotspotId);
        return {
          questionId: v.hotspotId,
          chosen:
            v.pickedLabel !== null && hotspot
              ? hotspot.options.indexOf(v.pickedLabel)
              : null,
          correctIndex: hotspot?.finding ? hotspot.finding.correctOption : -1,
          correct: v.outcome === "cited" || v.outcome === "left-alone",
          explanation: v.note,
          citation: v.correctLabel,
        };
      }),
      inspection: {
        scenarioId: grade.scenarioId,
        points: grade.points,
        maxPoints: grade.maxPoints,
        findingsTotal: grade.findingsTotal,
        findingsFound: grade.findingsFound,
        citationsCorrect: grade.citationsCorrect,
        falseAlarms: grade.falseAlarms,
        bandKey: grade.band.key,
        bandLabel: grade.band.label,
        bandNote: grade.band.note,
        verdicts: grade.verdicts,
      },
    };

    // TDOC-2, same discipline as the paid bank runs: one submission
    // identity per filed report; the first grade is claimed in the
    // grade-mark store and a retry is answered from the record.
    const subId =
      typeof submissionId === "string" && submissionId.length > 0 && submissionId.length <= 120
        ? submissionId
        : null;
    let finalResult = result;
    let shouldRecord = true;
    if (subId) {
      const recorded = await getGradeMark(access.user, subId);
      if (recorded) {
        finalResult = recorded;
        shouldRecord = false;
      } else {
        const claim = await claimGradeMark(access.user, scenario.cert, "inspection", subId, result);
        if (claim.status === "existing") {
          finalResult = claim.result;
          shouldRecord = false;
        } else if (claim.status === "unavailable") {
          shouldRecord = false;
        }
      }
    }
    if (shouldRecord) {
      await recordAttempt(access.user, finalResult, null, {
        entitlements: access.entitlements,
      });
    }
    return NextResponse.json(finalResult);
  }

  // The paid banks' answer keys live behind this route: gradeAttempt returns
  // the correct index + explanation for EVERY bank question, so grading a
  // paid mode without the matching entitlement would hand out the whole key
  // to anyone who can POST. The page gates are not a boundary — this check
  // is. It mirrors the page predicates exactly (canSystem / canSim), so no
  // legitimate flow changes. (P7 audit, Oct 16, 2026.)
  // One access read serves both the paid-mode gate below and the attempt
  // persistence after grading (Step 0: a signed-in user's graded runs are
  // recorded so the profile can show real diagnostics and the tutor has a
  // record to read).
  const access = await getServerAccess();
  // The Sim taste (TASTE F-1 / SALES-01, Phase 2 Lane E2): 10 of the
  // Sim's 50, free to signed-in members. Grading runs ONLY against the
  // taste subset (bankForMode "simtaste"), so its review can never
  // reach the other 40 items' keys. Signed-out → 401: the taste is a
  // member surface, and its payload is member-only by construction.
  if (mode === "simtaste" && !access.user) {
    return NextResponse.json(
      { error: "The Timed Run taste is for members — join free to run it." },
      { status: 401 },
    );
  }
  if (mode === "system" || mode === "sim" || mode === "cite") {
    // The cite drill rides the Timed Runs' PLUS gate (canSim) — it is
    // a Timed Runs family surface, not an Exam System surface.
    const degraded = entitlementsDegradedResponse(access);
    if (degraded) return degraded;
    const allowed = mode === "system" ? access.canSystem(cert) : access.canSim();
    if (!allowed) {
      return NextResponse.json(
        { error: "This practice set requires the matching purchase or PLUS." },
        { status: 403 },
      );
    }
  }

  const clean: AnswerInput[] = answers
    .map((a) => sanitizeAnswerInput(a))
    .filter((a): a is AnswerInput => a !== null);

  // TDOC-2 — two server-side guarantees for the paid run shapes:
  //
  // (1) NO DOUBLE-GRADE. The engine sends one submission identity per
  // run (seed | startedAt), reused across retries. The first grade of
  // a submission records its result as a DURABLE MARK
  // (lib/grademarks.server.ts — its own store, keyed by the
  // submission identity, independent of the run record's lifetime).
  // A retry finds the mark and is answered with the RECORDED result
  // verbatim — never re-graded, never recorded again. The mark's
  // independence is the RC-1 repair: the anchored grade below
  // consumes the run in the same request that writes the mark, and
  // F2's original mark, stored inside the run record, died with it —
  // a retry then re-graded the POSTed answers as-sent and wrote a
  // second attempt (the matrix's (b)×(c) composition).
  //
  // F-D1 closes the remaining simultaneous-request window: computing
  // a grade is pure, so the completed result is atomically CLAIMED
  // in the grade-mark store before any attempt is recorded. Only
  // the claim winner records the attempt (and consumes an anchored
  // run); a concurrent loser is answered from the winner's claimed
  // result. The initial read below remains the sequential-retry fast
  // path — it is no longer the race guard.
  //
  // (2) THE SIM'S DEADLINE IS ANCHORED HERE, not merely asserted by
  // the client. If the run's saved state exists and its (server-
  // clamped) deadline passed beyond the grace window, the grade runs
  // on the SAVED answers — the run as it stands at its deadline —
  // and the saved run is consumed. Answers a late POST adds are not
  // graded. Within the grace window the POST grades as sent (the
  // auto-submit fires at the deadline; its round trip is legitimate).
  const subId =
    typeof submissionId === "string" && submissionId.length > 0 && submissionId.length <= 120
      ? submissionId
      : null;
  const paidRun = access.user && (mode === "system" || mode === "sim" || mode === "cite");
  let duplicate = false;
  let recordedResult: GradeResult | null = null;
  let effectiveAnswers = clean;
  let effectiveDwell: unknown = dwell;
  let anchored = false;
  if (paidRun && access.user) {
    if (subId) {
      recordedResult = await getGradeMark(access.user, subId);
      duplicate = recordedResult !== null;
    }
    if (!duplicate && mode === "sim") {
      const saved = await getRunState(access.user, cert, "sim");
      if (saved) {
        const deadline = deadlineOf(saved, SIM_TIME_LIMIT_SEC);
        if (deadline !== null && Date.now() > deadline + SIM_GRADE_GRACE_SEC * 1000) {
          effectiveAnswers = answerInputsFromState(saved)
            .map((a) => sanitizeAnswerInput(a))
            .filter((a): a is AnswerInput => a !== null);
          effectiveDwell = saved.dwell;
          anchored = true;
        }
      }
    }
  }

  // The inspection mode returned in its branch above, so the mode
  // reaching the bank grader is always a bank mode.
  let result =
    recordedResult ??
    gradeAttempt(cert, mode as Parameters<typeof gradeAttempt>[1], effectiveAnswers, access.editionYearFor(cert));
  // Persist for the signed-in user (anonymous sample grading stays
  // unpersisted — there is no one to attach the row to). Best-effort:
  // recordAttempt logs its own failures and never throws, so the grade
  // response below is exactly the contract clients already consume.
  if (access.user) {
    // VDOC-1: the attempt also carries the run's measured practice
    // time when the client sent the engine's dwell map — computed
    // here from graded ids only (lib/memberdata.durationFromDwell),
    // capped per question and per run. No dwell → no duration: the
    // row stays unmeasured and never enters the practice-time sum.
    const durationSeconds = durationFromDwell(
      effectiveDwell,
      new Set(result.review.map((r) => r.questionId)),
    );
    let shouldRecordAttempt = !duplicate;
    if (!duplicate && paidRun && subId) {
      const claim = await claimGradeMark(
        access.user,
        result.cert,
        mode as "system" | "sim" | "cite",
        subId,
        result,
      );
      if (claim.status === "existing") {
        // Concurrent duplicate: the claim winner owns the one attempt
        // record and any anchored-run consumption. Answer from its
        // recorded result, exactly as a sequential retry would.
        result = claim.result;
        duplicate = true;
        shouldRecordAttempt = false;
      } else if (claim.status === "unavailable") {
        // The claim is the race guard. If it cannot be established,
        // return the earned grade but do not write an attempt that a
        // simultaneous request could duplicate.
        shouldRecordAttempt = false;
      }
    }
    if (shouldRecordAttempt) {
      // Bureau Console Stage 1: the claim winner's call is the ONE
      // tagging moment (S0-1) — the winner's entitlement list resolves
      // the run's source inside recordAttempt. Retries and claim
      // losers never reach this line, so a run is tagged exactly
      // once. No org surface exists yet to stamp entry context, so
      // unstamped both-cover runs resolve "ambiguous" by law.
      await recordAttempt(access.user, result, durationSeconds, {
        entitlements: access.entitlements,
      });
      // EMT pilot items (seat ruling, Oct 27, 2026, limb 4): the
      // claim winner's call is also the ONE pilot-response write —
      // it sits inside the same shouldRecordAttempt block, so
      // retries and claim losers never reach it and a run's pilot
      // responses are recorded exactly once, beside its attempt.
      // No-ops unless the result carries a pilot limb.
      await recordPilotResponses(access.user, result);
      if (anchored) {
        // The anchored grade consumed the run: its save is spent, so
        // nothing about it can be resumed or re-graded later.
        await clearRunState(access.user, cert, "sim");
      }
    }
  }
  return NextResponse.json(result);
}
