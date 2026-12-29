import { NextResponse } from "next/server";
import { isCertSlug } from "@/lib/certs";
import { gradeAttempt, gradeClassC1PretestAttempt, gradeDriverOperatorAttempt, gradeHazmatAttempt } from "@/lib/grading";
import { hasTrainingDivisionMembership } from "@/lib/entitlements";
import { bankForMode, isHazmatDesk, isHeldFromSeatingBankItem } from "@/lib/questions";
import { examRoster, isExamId } from "@/lib/exam-sets";
import { practiceExclusions } from "@/lib/measurement.server";
import { pilotByPresentationId } from "@/lib/pilots.server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { recordAttempt } from "@/lib/attempts.server";
import { recordPilotResponses } from "@/lib/pilot-stats.server";
import { durationFromDwell } from "@/lib/memberdata";
import { sanitizeAnswerInput } from "@/lib/tei";
import { gradeInspection, type InspectionFlag } from "@/lib/inspection";
import { scenarioById } from "@/lib/inspection.server";
import { clearRunState, getRunState } from "@/lib/runstate.server";
import {
  boundSubmissionId,
  identityClaimsMatch,
  rosterHashOf,
  runTokenHash,
  verifyRunToken,
} from "@/lib/run-identity.server";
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

  const { cert, mode, answers, dwell, submissionId, scenarioId, desk, exam, runToken } =
    (body ?? {}) as {
      cert?: unknown;
      mode?: unknown;
      answers?: unknown;
      dwell?: unknown;
      submissionId?: unknown;
      scenarioId?: unknown;
      desk?: unknown;
      exam?: unknown;
      runToken?: unknown;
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

  /* Inc225-QA01 — grading identity for NEW submissions. A historic
   * authorized replay is answered from its grade mark first,
   * verbatim, before any new-submission validation (idempotency and
   * historic grades never move). A new submission must then name a
   * real draw: empty, duplicate, malformed, held (ff2-099), and
   * extraneous ids reject fail-closed with no key or rationale;
   * a system submission ties to the exact exam identity of its
   * verified persisted run — the saved run's exam governs, a
   * client label that disagrees rejects, and a client-asserted
   * exam label alone (no saved run standing) never authorizes a
   * new review (Inc385 expanded-regrade residual, 14/15). It
   * grades on the server-derived eligible draw (roster ∩ edition
   * bank − exclusions − held) as the full denominator, omitted
   * items included. EMT pilot presentation ids stay segregated:
   * allowed beside the draw, never in the scored denominator. */
  const earlySubId =
    typeof submissionId === "string" && submissionId.length > 0 && submissionId.length <= 120
      ? submissionId
      : null;
  // Inc394: a token-carrying system submission replays only under
  // its own run identity (the mark key is scoped to the token hash),
  // so a replay under a different run's token never returns this
  // run's review — it falls through to identity validation and
  // rejects. The raw key remains reachable only on the no-token
  // historic replay path (pre-Inc394 marks, same user only — the
  // mark store is keyed by user).
  const presentedToken =
    typeof runToken === "string" && runToken.length >= 32 && runToken.length <= 128
      ? runToken
      : null;
  const earlyMarkId =
    mode === "system" && presentedToken && earlySubId
      ? boundSubmissionId(runTokenHash(presentedToken), earlySubId)
      : earlySubId;
  if (access.user && earlyMarkId && (mode === "system" || mode === "sim" || mode === "cite")) {
    const recorded = await getGradeMark(access.user, earlyMarkId);
    if (recorded) return NextResponse.json(recorded);
  }
  const reject = (error: string) => NextResponse.json({ error }, { status: 400 });
  if (clean.length === 0) return reject("A submission with no answers cannot be graded.");
  if (clean.length !== answers.length) return reject("A submission carried a malformed answer entry.");
  const submittedIds = clean.map((a) => a.questionId);
  if (new Set(submittedIds).size !== submittedIds.length)
    return reject("A submission carried duplicate question ids.");
  const modeBank = bankForMode(cert, mode as Parameters<typeof bankForMode>[1], access.editionYearFor(cert));
  const bankById = new Map(modeBank.map((q) => [q.id, q]));
  if (submittedIds.some((id) => { const q = bankById.get(id); return q !== undefined && isHeldFromSeatingBankItem(q); }))
    return reject("A submission carried an item held from seating.");
  let eligibleIds: ReadonlySet<string> | undefined;
  if (mode === "system") {
    if (exam !== undefined && (typeof exam !== "string" || !isExamId(exam)))
      return reject("Unknown exam identity.");
    const claimedExam = typeof exam === "string" && isExamId(exam) ? exam : null;
    const savedRun = access.user ? await getRunState(access.user, cert, "system") : null;
    const savedExam = savedRun?.exam && isExamId(savedRun.exam) ? savedRun.exam : null;
    if (claimedExam && savedExam && claimedExam !== savedExam)
      return reject("The submission's exam identity does not match the saved run.");
    // Fail closed without the persisted run: the claimed label is
    // a cross-check, never an authorization. The engine flushes
    // its run save before grading, so a legitimate submission
    // always has its run standing here; a retry of an already
    // graded submission was answered from its grade mark above.
    if (!savedExam)
      return reject("A system submission must carry its saved run — a claimed exam alone cannot be graded.");
    // Inc394 — immutable identity: the standing run must carry its
    // server-issued identity, the submission must present that
    // run's token, and the bound claims (user/cert/edition/exam/
    // roster-hash/seed/startedAt) must match the saved run and the
    // current roster exactly. Missing, forged, other-run, or
    // drifted identity rejects 400 with zero review entries. A
    // pre-Inc394 legacy save has no identity and is not gradeable
    // as a scored system exam — start a fresh run. The submission
    // identity is bound to the run too: seed|startedAt of the
    // issued claims, never a mismatched prior run's.
    const identity = savedRun?.runIdentity ?? null;
    const editionYear = access.editionYearFor(cert) ?? null;
    if (
      !identity ||
      !access.user ||
      !verifyRunToken(presentedToken, identity) ||
      !identityClaimsMatch(identity, {
        userId: access.user.id,
        cert,
        editionYear,
        exam: savedExam,
        rosterHash: rosterHashOf(examRoster(cert, savedExam, editionYear ?? undefined)),
        seed: savedRun?.seed ?? -1,
        startedAt: savedRun?.startedAt ?? "",
      }) ||
      earlySubId !== `${identity.seed}|${identity.startedAt}`
    )
      return reject(
        "A system submission must carry its saved run's issued identity — a claimed exam alone cannot be graded.",
      );
    const examId = savedExam;
    const excluded = await practiceExclusions(access.user ?? null, cert);
    eligibleIds = new Set(
      examRoster(cert, examId, access.editionYearFor(cert)).filter(
        (id) => bankById.has(id) && !excluded.has(id) && !isHeldFromSeatingBankItem(bankById.get(id)!),
      ),
    );
    const extraneous = submittedIds.some(
      (id) => !eligibleIds!.has(id) && !(cert === "emt" && pilotByPresentationId(id)),
    );
    if (extraneous) return reject("A submission carried items outside its exam draw.");
  } else if (submittedIds.some((id) => !bankById.has(id))) {
    return reject("A submission carried items outside its set.");
  }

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
  const rawSubId =
    typeof submissionId === "string" && submissionId.length > 0 && submissionId.length <= 120
      ? submissionId
      : null;
  // Inc394: the claimed mark for a token-bound system grade is scoped
  // to the run identity, matching the early-replay key above.
  const subId =
    mode === "system" && presentedToken && rawSubId
      ? boundSubmissionId(runTokenHash(presentedToken), rawSubId)
      : rawSubId;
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
    gradeAttempt(cert, mode as Parameters<typeof gradeAttempt>[1], effectiveAnswers, access.editionYearFor(cert), eligibleIds);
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
