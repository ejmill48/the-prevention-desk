import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  deleteRecording,
  getConsentState,
  listRecordings,
  saveRecording,
} from "@/lib/recordings.server";
import {
  isTranscriptSource,
  isTranscriptState,
  practiceQuestionById,
} from "@/lib/recordings";

/**
 * Interview recordings — the shelf door (AI Oral Board, practice
 * door; D-OB-1, Oct 27, 2026; design §§2–3).
 *
 *   GET            → { consent, recordings: RecordingEntry[] }
 *                    (metadata only — bytes move only through the
 *                    playback route, §4.1)
 *   POST           → multipart form: field "file" (the take) +
 *                    "questionId" (a practice-pool id — the prompt
 *                    snapshot is re-derived server-side from the
 *                    pool, never trusted from the payload) +
 *                    "durationSec" (client-reported, stored labeled
 *                    as reported) + "transcriptText" /
 *                    "transcriptSource" / "transcriptState" (the
 *                    member-corrected transcript, or the declined
 *                    state). Consent-gated, magic-byte judged,
 *                    capped (lib/recordings.server.ts).
 *   DELETE ?id=    → remove one recording (object + row: audio,
 *                    transcript, and coaching together, R-5)
 *
 * Identity comes ONLY from the server access seam; a recording id
 * from another account is indistinguishable from a missing one
 * (404). Nothing here logs transcript or coaching text (§3.5).
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your recordings." }, { status: 401 });
  }
  const [consent, recordings] = await Promise.all([
    getConsentState(access.user),
    listRecordings(access.user),
  ]);
  return NextResponse.json({ consent, recordings });
}

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to record an answer." }, { status: 401 });
  }
  let file: File | null = null;
  let questionId: unknown = null;
  let durationRaw: unknown = null;
  let transcriptText: unknown = null;
  let transcriptSource: unknown = null;
  let transcriptState: unknown = null;
  try {
    const form = await request.formData();
    const raw = form.get("file");
    if (raw instanceof File) file = raw;
    questionId = form.get("questionId");
    durationRaw = form.get("durationSec");
    transcriptText = form.get("transcriptText");
    transcriptSource = form.get("transcriptSource");
    transcriptState = form.get("transcriptState");
  } catch {
    return NextResponse.json({ error: "That recording didn't arrive — try again." }, { status: 400 });
  }
  if (!file) {
    return NextResponse.json({ error: "Record an answer first." }, { status: 400 });
  }
  const question = practiceQuestionById(questionId);
  if (!question) {
    return NextResponse.json({ error: "That question isn't in the practice pool." }, { status: 400 });
  }
  if (!isTranscriptState(transcriptState) || transcriptState === "pending") {
    return NextResponse.json(
      { error: "Tell us how the transcript stands — corrected, or none for this recording." },
      { status: 400 },
    );
  }
  if (transcriptState === "corrected" && !isTranscriptSource(transcriptSource)) {
    return NextResponse.json({ error: "Tell us where the transcript came from." }, { status: 400 });
  }
  const durationSec = typeof durationRaw === "string" ? Number(durationRaw) : NaN;
  const bytes = Buffer.from(await file.arrayBuffer());
  const saved = await saveRecording(access.user, {
    bytes,
    reportedDurationSec: durationSec,
    questionId: question.id,
    questionPrompt: question.prompt,
    transcriptText: typeof transcriptText === "string" ? transcriptText : null,
    transcriptSource: transcriptState === "declined" ? "none" : (transcriptSource as "on_device" | "cloud_opt_in"),
    transcriptState,
  });
  if (!saved.ok) {
    const status = saved.code === "consent" ? 403 : saved.code === "store" ? 500 : 400;
    return NextResponse.json({ error: saved.reason }, { status });
  }
  return NextResponse.json({ ok: true, entry: saved.entry });
}

export async function DELETE(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to manage your recordings." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Which recording?" }, { status: 400 });
  }
  const removed = await deleteRecording(access.user, id);
  if (!removed) {
    return NextResponse.json({ error: "That recording isn't on your shelf." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
