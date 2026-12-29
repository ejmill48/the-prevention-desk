import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  addApplication,
  deleteApplication,
  listApplications,
  updateApplication,
} from "@/lib/career-record.server";
import { sanitizeApplicationInput } from "@/lib/career-record";

/**
 * Application tracker (E7(a)) — the member's private career log.
 *
 *   GET            → { applications: MemberApplicationEntry[] }
 *   POST { department, position, appliedDate, status, nextStep, notes }
 *                  → { ok: true, entry }
 *   PUT  { id, ...same fields } → { ok: true, entry } (owner-scoped)
 *   DELETE ?id=    → { ok: true } (owner-scoped; cross-member = 404)
 *
 * Identity comes ONLY from the server access seam; signed-out gets
 * a 401 and writes nothing. Updates and deletes are owner-scoped in
 * the store — another member's id updates/deletes nothing and reads
 * as not-found. This log is PRIVATE row data under ED-10 separation.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your applications." }, { status: 401 });
  }
  return NextResponse.json({ applications: await listApplications(access.user) });
}

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to log an application." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const input = sanitizeApplicationInput(body);
  if (!input) {
    return NextResponse.json(
      { error: "Give the application a department and a status from the list." },
      { status: 400 },
    );
  }
  const entry = await addApplication(access.user, input);
  if (!entry) {
    return NextResponse.json({ error: "That application didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, entry });
}

export async function PUT(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to change your applications." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }
  const id = (body as { id?: unknown }).id;
  if (typeof id !== "string" || !id) {
    return NextResponse.json({ error: "Missing application id." }, { status: 400 });
  }
  const input = sanitizeApplicationInput(body);
  if (!input) {
    return NextResponse.json(
      { error: "Give the application a department and a status from the list." },
      { status: 400 },
    );
  }
  const entry = await updateApplication(access.user, id, input);
  if (!entry) {
    return NextResponse.json({ error: "That application isn't in your log." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, entry });
}

export async function DELETE(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to change your applications." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing application id." }, { status: 400 });
  }
  const removed = await deleteApplication(access.user, id);
  if (!removed) {
    return NextResponse.json({ error: "That application isn't in your log." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
