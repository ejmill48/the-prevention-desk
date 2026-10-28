import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { addPracticeSubmission, listPracticeSubmissions } from "@/lib/career.server";
import { isEmptyPracticeAnswers, judgePracticeApplication, sanitizePracticeAnswers } from "@/lib/career";

/**
 * The practice application (Career Path Deep Build, 2026-10-19).
 *
 *   GET  → { submissions: PracticeSubmissionRecord[] } (theirs only)
 *   POST { answers } → judges the practice artifact with the
 *        deterministic rubric in lib/career.ts, stores the submission
 *        + verdict in the member's private record, returns both.
 *
 * THE JUDGING LAW: the band comes only from judgePracticeApplication —
 * fixed rules, fixed thresholds, same answers → same band. No AI
 * touches the band. The verdict is a PRACTICE verdict on a practice
 * artifact, labeled as such on the surface, and never a prediction
 * about any real process.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your practice applications." }, { status: 401 });
  }
  return NextResponse.json({ submissions: await listPracticeSubmissions(access.user) });
}

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to submit a practice application." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const answers = sanitizePracticeAnswers(
    typeof body === "object" && body !== null ? (body as Record<string, unknown>).answers : null,
  );
  if (!answers) {
    return NextResponse.json({ error: "That application didn't parse — nothing was judged." }, { status: 400 });
  }
  // Emptiness gate (Stage 7 cure, 2026-10-22): an all-blank
  // application is not a submission — it is not judged and nothing is
  // stored. (A thin-but-real application — even a name alone — is
  // judged on its merits; see isEmptyPracticeAnswers.)
  if (isEmptyPracticeAnswers(answers)) {
    return NextResponse.json(
      { error: "That application is empty — nothing was judged. Fill in the form and submit again." },
      { status: 400 },
    );
  }
  const verdict = judgePracticeApplication(answers, new Date());
  const record = await addPracticeSubmission(access.user, answers, verdict);
  if (!record) {
    return NextResponse.json({ error: "The judging ran but didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, submission: record });
}
