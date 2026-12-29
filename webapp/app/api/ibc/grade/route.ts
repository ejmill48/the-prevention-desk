import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { gradeQuestionAnswer, sanitizeAnswerInput } from "@/lib/tei";
import { cleanCitation } from "@/lib/citation";
import {
  assembleModuleTest,
  assembleSectionQuiz,
  chapterOf,
  companionPointer,
  sectionById,
  type IbcCert,
} from "@/lib/ibc";
import { ibcPool } from "@/lib/ibc-data";
import type { AnswerInput } from "@/lib/types";

/**
 * IBC Module grading (Phase 3, Oct 21, 2026). Server-side, like
 * /api/grade: the module pools' answer keys never leave the server. The
 * client submits picks for a quiz or module test; the server assembles
 * the SAME canonical set the page served (lib/ibc.ts assembly is
 * deterministic), grades against it, and returns the score, a
 * per-chapter autopsy, and a review whose feedback is the bank rationale
 * + citation + companion section pointer (brief §3.4).
 *
 * POST { cert: "fi1" | "fi2", kind: "quiz" | "test",
 *        sectionId?: "s1".."s11" (quiz only),
 *        answers: [{ questionId, chosen }] }
 *
 * Access: the module lives inside the track's Exam System (it is not a
 * separate product — brief §3.7), so grading requires canSystem(cert),
 * mirroring the page gate exactly. Without it: 403 and no key material.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { cert, kind, sectionId, answers } = (body ?? {}) as {
    cert?: unknown;
    kind?: unknown;
    sectionId?: unknown;
    answers?: unknown;
  };

  if (cert !== "fi1" && cert !== "fi2") {
    return NextResponse.json({ error: "The IBC module exists for Fire Inspector I and II only." }, { status: 400 });
  }
  if (kind !== "quiz" && kind !== "test") {
    return NextResponse.json({ error: "Unknown module run kind." }, { status: 400 });
  }
  if (kind === "quiz" && (typeof sectionId !== "string" || !sectionById(sectionId))) {
    return NextResponse.json({ error: "Unknown companion section." }, { status: 400 });
  }
  if (kind === "test" && sectionId != null) {
    return NextResponse.json({ error: "sectionId applies to section quizzes only." }, { status: 400 });
  }
  if (!Array.isArray(answers) || answers.length > 40) {
    return NextResponse.json({ error: "answers must be an array of at most 40 entries." }, { status: 400 });
  }

  const access = await getServerAccess();
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.canSystem(cert as IbcCert)) {
    return NextResponse.json(
      { error: "The IBC module is part of the Exam System — owners and PLUS members only." },
      { status: 403 },
    );
  }

  const pool = ibcPool(cert as IbcCert, access.editionYearFor(cert as IbcCert));
  const set =
    kind === "quiz"
      ? assembleSectionQuiz(pool, sectionId as string).items
      : assembleModuleTest(pool, cert as IbcCert).items;

  // Error Hunt Lane 2, F-3 cure (Oct 22, 2026): a run whose assembled
  // question set is EMPTY must not grade as a silent 200 — the old
  // response ({total:0, correct:0, pct:0}) was indistinguishable from
  // a real graded run. Five sections assemble zero questions today
  // (fi1 s1–s3, fi2 s1–s2; proven by scripts/ibc-mix-proof.mjs). The
  // honest state is named and non-success: 409 + a machine-readable
  // code; the quiz client surfaces body.error verbatim. Whether those
  // sections SHOULD have questions is a content question for Eric's
  // accuracy pass — this cure is the API's honesty only. Both kinds
  // are guarded: a module test that ever assembles empty fails the
  // same way instead of minting a 0/0 "result".
  if (set.length === 0) {
    return NextResponse.json(
      {
        error:
          kind === "quiz"
            ? "This section has no questions yet — there is nothing to grade."
            : "The module test has no questions yet — there is nothing to grade.",
        code: "no_questions",
      },
      { status: 409 },
    );
  }

  const inputs = new Map<string, AnswerInput>();
  for (const raw of answers) {
    const clean = sanitizeAnswerInput(raw);
    if (clean) inputs.set(clean.questionId, clean);
  }

  let correct = 0;
  const chapterMap = new Map<number, { total: number; correct: number }>();
  const review = set.map((q) => {
    const item = gradeQuestionAnswer(q, inputs.get(q.id));
    if (item.correct) correct += 1;
    const ch = chapterOf(q) ?? 0;
    const agg = chapterMap.get(ch) ?? { total: 0, correct: 0 };
    agg.total += 1;
    if (item.correct) agg.correct += 1;
    chapterMap.set(ch, agg);
    return {
      ...item,
      citation: cleanCitation(item.citation),
      book: "2021 IBC" as const,
      chapter: ch,
      pointer: companionPointer(cert as IbcCert, q),
    };
  });

  const chapters = [...chapterMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([chapter, agg]) => ({
      chapter,
      total: agg.total,
      correct: agg.correct,
      pct: agg.total > 0 ? Math.round((agg.correct / agg.total) * 100) : 0,
    }));

  const total = set.length;
  return NextResponse.json({
    cert,
    kind,
    sectionId: kind === "quiz" ? sectionId : null,
    total,
    correct,
    pct: total > 0 ? Math.round((correct / total) * 100) : 0,
    chapters,
    review,
  });
}
