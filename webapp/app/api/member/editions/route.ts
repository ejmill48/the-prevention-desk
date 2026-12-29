import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { getExamEditions, setExamEdition } from "@/lib/memberdata.server";
import { sanitizeEditionSelection } from "@/lib/memberdata";

/**
 * Declared exam editions (Exam-Edition Tab, Oct 19, 2026; migration
 * 0011: profiles.exam_editions).
 *
 *   GET                    → { editions: ExamEditions }
 *   POST { cert, edition } → { ok: true, editions }
 *
 * Identity comes ONLY from the server access seam; signed-out gets a
 * 401 and writes nothing (the tab keeps the pick locally on the
 * device and carries it into signup instead). Selections are fenced
 * by lib/memberdata.ts EDITIONS_BY_CERT: a cert carries an edition
 * only where two exam editions are verified live — today FI-I alone.
 * The declaration is a study target; no entitlement gate reads it.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your editions." }, { status: 401 });
  }
  return NextResponse.json({ editions: await getExamEditions(access.user) });
}

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to save your edition." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const selection = sanitizeEditionSelection(body);
  if (!selection) {
    return NextResponse.json(
      { error: "That edition isn't one this desk offers." },
      { status: 400 },
    );
  }
  const editions = await setExamEdition(access.user, selection.cert, selection.edition);
  if (!editions) {
    return NextResponse.json({ error: "That pick didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, editions });
}
