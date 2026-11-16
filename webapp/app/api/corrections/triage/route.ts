import { NextResponse } from "next/server";
import {
  closeCorrectionReport,
  correctionsTriageUser,
  listCorrectionsQueue,
} from "@/lib/corrections.server";
import {
  CORRECTION_CAPS,
  type CorrectionDisposition,
} from "@/lib/corrections";

/**
 * /api/corrections/triage — QA's working end of the corrections
 * queue (Hour 87). OWNER-GATED on the owner-comp marker
 * (correctionsTriageUser): reporter keys and note addresses
 * exist on these responses and nowhere else — identity never
 * leaves triage.
 *
 *   GET  → the queue: open checks in D4's working order, each
 *          with its folded filings + distinct-members signal
 *          (D5), plus the recently-closed record.
 *   POST { reportId, disposition, verdictNote, correctedNote? }
 *        → a verdict: the disposition lands, the D6 note issues
 *          (recorded with its delivery state), and a verified-
 *          error verdict's corrected note becomes the Register's
 *          dated entry (D8). No verdict can touch a score (D7) —
 *          this route has no path to grading.
 *
 * A store that isn't there yet (migration 0063 staged) answers
 * 503 on both verbs — an unavailable queue is stated, never
 * rendered as an empty one.
 */

const DISPOSITIONS: CorrectionDisposition[] = [
  "verified-error",
  "verified-correct",
  "duplicate",
  "no-pinpoint",
];

export async function GET() {
  const user = await correctionsTriageUser();
  if (!user) {
    return NextResponse.json({ error: "Triage is worked by the Desk." }, { status: 403 });
  }
  const queue = await listCorrectionsQueue();
  if (queue === null) {
    return NextResponse.json(
      { error: "The report store isn't available yet." },
      { status: 503 },
    );
  }
  return NextResponse.json(queue, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await correctionsTriageUser();
  if (!user) {
    return NextResponse.json({ error: "Triage is worked by the Desk." }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const b = (body ?? {}) as {
    reportId?: unknown;
    disposition?: unknown;
    verdictNote?: unknown;
    correctedNote?: unknown;
  };
  const reportId = typeof b.reportId === "string" ? b.reportId : "";
  const disposition = DISPOSITIONS.find((d) => d === b.disposition);
  const verdictNote =
    typeof b.verdictNote === "string" ? b.verdictNote.trim().slice(0, CORRECTION_CAPS.verdictNote) : "";
  const correctedNote =
    typeof b.correctedNote === "string"
      ? b.correctedNote.trim().slice(0, CORRECTION_CAPS.correctedNote) || null
      : null;
  if (!reportId || !disposition) {
    return NextResponse.json({ error: "A report and a disposition are required." }, { status: 400 });
  }
  if (verdictNote === "") {
    return NextResponse.json(
      { error: "Every verdict carries its close-the-loop note (D6) — the note is required." },
      { status: 400 },
    );
  }
  const ok = await closeCorrectionReport({ id: reportId, disposition, verdictNote, correctedNote });
  if (!ok) {
    return NextResponse.json(
      { error: "That verdict didn't land — the report may already be closed, or the store is unavailable." },
      { status: 409 },
    );
  }
  return NextResponse.json({ ok: true });
}
