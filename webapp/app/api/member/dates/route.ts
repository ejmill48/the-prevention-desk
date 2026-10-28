import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { addMemberDate, deleteMemberDate, listMemberDates } from "@/lib/memberdata.server";
import { sanitizeMemberDateInput } from "@/lib/memberdata";
import { sanitizeCredentialInput } from "@/lib/career-record";

/**
 * Member-entered career dates (MDOC-8, rank 8) — certifications held
 * + renewal dates, and training dates, for the Training Calendar
 * view (VDOC-5).
 *
 *   GET            → { dates: MemberDateEntry[] } (wallet fields ride along)
 *   POST { name, kind, date } → { ok: true, entry }
 *   POST wallet form { credentialKey, name?, issuer?, credentialNumber?,
 *     issuedDate?, date } → { ok: true, entry } (Cert Wallet, E6 —
 *     a certification entry carrying the 0025 wallet fields)
 *   DELETE ?id=    → { ok: true }
 *
 * Identity comes ONLY from the server access seam; signed-out gets
 * a 401 and writes nothing. Deletes are owner-scoped in the store —
 * another member's id deletes nothing and reads as not-found. The
 * dates are the member's own statements about themselves; the Desk
 * stores them verbatim (sanitized for shape only) and never asserts
 * or verifies them.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your dates." }, { status: 401 });
  }
  return NextResponse.json({ dates: await listMemberDates(access.user) });
}

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to add a date." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  // Wallet form: a payload carrying any wallet field is a Cert
  // Wallet entry and sanitizes through the credential shape; plain
  // dates keep the original member-date shape exactly.
  const hasWalletField =
    !!body &&
    typeof body === "object" &&
    !Array.isArray(body) &&
    ["credentialKey", "issuer", "credentialNumber", "issuedDate"].some(
      (k) => (body as Record<string, unknown>)[k] !== undefined,
    );
  const input = hasWalletField ? sanitizeCredentialInput(body) : sanitizeMemberDateInput(body);
  if (!input) {
    return NextResponse.json(
      { error: "Give the date a name, a kind, and a valid day." },
      { status: 400 },
    );
  }
  const entry = await addMemberDate(access.user, input);
  if (!entry) {
    return NextResponse.json({ error: "That date didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, entry });
}

export async function DELETE(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to change your dates." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing date id." }, { status: 400 });
  }
  const removed = await deleteMemberDate(access.user, id);
  if (!removed) {
    return NextResponse.json({ error: "That date isn't on your calendar." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
