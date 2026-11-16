import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { qotdDayNumber, qotdToday } from "@/lib/questions";
import { parseQotdSubmitInput } from "@/lib/qotd-submit";
import {
  listQotdSubmissionsForMember,
  recordQotdSubmission,
} from "@/lib/qotd-submit.server";

/**
 * The Daily Size-Up's graded-submission door (QOTD gate-at-submit
 * conform, Eric's ruling via the seat, Oct 30, 2026: REQUIRE
 * SIGN-IN TO SUBMIT).
 *
 * The disposition of record: anonymous visitors may view and try
 * the day's question; the graded submission requires a signed-in
 * account. THIS route is the gate — a signed-out POST is refused
 * 401 and records nothing (no score, no streak artifact, no log
 * row); the widget's client state is a courtesy copy of this
 * boundary, never the boundary itself.
 *
 *   POST { picked } → { recorded: true, correct, day }
 *     The member and the question are resolved HERE: the member
 *     from the server access seam, the question from the canonical
 *     qotdToday() — the body carries only the pick (grammar:
 *     lib/qotd-submit.ts), so no payload can submit against another
 *     day, another question, or another member. The grade is the
 *     server's own computation against the day's key; scoring
 *     semantics are the widget's own (the pick is right or it is
 *     not), unchanged.
 *
 *   GET → { submissions } — the member's own read-back, their
 *     graded submissions in recorded order, nobody else's.
 *
 * Write posture is the house rule (the rep log's): a failed record
 * write answers 500 not-recorded — the caller hears the truth
 * instead of a silent drop. (Migration 0060, the production table,
 * is STAGED-NOT-APPLIED until the Launch Sitting; the dev face is
 * the JSON log beside the dev store.)
 */
export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { recorded: false, error: "Sign in to submit your answer." },
      { status: 401 },
    );
  }
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { recorded: false, error: "body must be JSON" },
      { status: 400 },
    );
  }
  const parsed = parseQotdSubmitInput(raw);
  if (!parsed.ok) {
    return NextResponse.json(
      { recorded: false, error: parsed.error },
      { status: 400 },
    );
  }
  const q = qotdToday();
  if (parsed.input.picked >= q.options.length) {
    return NextResponse.json(
      { recorded: false, error: "picked is not one of today's options" },
      { status: 400 },
    );
  }
  const correct = parsed.input.picked === q.answerIndex;
  const recorded = await recordQotdSubmission({
    memberKey: access.user.id,
    day: qotdDayNumber(),
    questionId: q.id,
    picked: parsed.input.picked,
    correct,
  });
  if (!recorded) {
    return NextResponse.json(
      { recorded: false, error: "the submission write failed" },
      { status: 500 },
    );
  }
  return NextResponse.json({ recorded: true, correct, day: qotdDayNumber() });
}

export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { error: "Sign in to read your submissions." },
      { status: 401 },
    );
  }
  return NextResponse.json({
    submissions: await listQotdSubmissionsForMember(access.user.id),
  });
}
