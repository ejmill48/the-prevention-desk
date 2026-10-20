import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { deleteResumeDoc, getResumeDoc, saveResumeDoc } from "@/lib/career.server";
import { EMPTY_RESUME_DOC, sanitizeResumeDoc } from "@/lib/career";

/**
 * The member's private resume document (Career Path Deep Build,
 * 2026-10-19) — the guided outline + pasted draft + E5(c) self-check
 * state, saved in the member's own account space ("turn it in").
 *
 *   GET    → { doc: ResumeDoc }   (the empty document when never saved)
 *   PUT    { doc } → { ok: true, doc }
 *   DELETE → { ok: true }         (the member removes their document)
 *
 * Identity comes ONLY from the server access seam; signed-out gets a
 * 401 and writes nothing. The document is the member's private career
 * material (E4 privacy): account-scoped, never shared, never read by
 * any other feature, and never logged — this route handles counts and
 * shapes only.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to open your resume builder." }, { status: 401 });
  }
  const doc = await getResumeDoc(access.user);
  return NextResponse.json({ doc: doc ?? EMPTY_RESUME_DOC });
}

export async function PUT(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to save your resume." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const doc = sanitizeResumeDoc(
    typeof body === "object" && body !== null ? (body as Record<string, unknown>).doc : null,
  );
  if (!doc) {
    return NextResponse.json({ error: "That resume didn't parse — nothing was saved." }, { status: 400 });
  }
  const saved = await saveResumeDoc(access.user, doc);
  if (!saved) {
    return NextResponse.json({ error: "That resume didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, doc: (await getResumeDoc(access.user)) ?? doc });
}

export async function DELETE() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to change your resume." }, { status: 401 });
  }
  const removed = await deleteResumeDoc(access.user);
  if (!removed) {
    return NextResponse.json({ error: "There's no saved resume to remove." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
