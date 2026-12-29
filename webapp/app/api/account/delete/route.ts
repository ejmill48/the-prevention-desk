import { NextResponse } from "next/server";
import { deleteOwnAccount } from "@/lib/account.server";
import { ENTITLEMENTS_COOKIE, SB_TOKEN_COOKIE, SESSION_COOKIE } from "@/lib/cookies";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * Self-serve account deletion (Apple 5.1.1(v) hygiene; good practice
 * regardless). Gate order:
 *   401 — nobody signed in (identity comes ONLY from the server access
 *         seam: a verified Supabase token in production, the dev session
 *         cookie locally; a client-supplied user id is never accepted).
 *   400 — the typed confirmation does not match the account's own email.
 *   502 — the deletion itself failed; the account was NOT deleted
 *         (deletion fails closed — see lib/account.server.ts).
 * On success every session cookie is expired on the response, so the
 * browser's session dies with the account.
 */
export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to delete your account." }, { status: 401 });
  }

  let body: { confirmEmail?: unknown };
  try {
    body = (await request.json()) as { confirmEmail?: unknown };
  } catch {
    return NextResponse.json({ error: "That request didn't parse. Try again." }, { status: 400 });
  }
  const confirmEmail =
    typeof body.confirmEmail === "string" ? body.confirmEmail.trim().toLowerCase() : "";
  if (!confirmEmail || confirmEmail !== access.user.email.trim().toLowerCase()) {
    return NextResponse.json(
      { error: "Type your account email exactly to confirm the deletion." },
      { status: 400 },
    );
  }

  try {
    const outcome = await deleteOwnAccount(access.user);
    const res = NextResponse.json({ ok: true, ...outcome });
    for (const name of [SESSION_COOKIE, ENTITLEMENTS_COOKIE, SB_TOKEN_COOKIE]) {
      res.cookies.set(name, "", { path: "/", maxAge: 0, sameSite: "lax" });
    }
    return res;
  } catch (e) {
    // P2-8 (Website Audit Phase 25): the failure log carries the error
    // only — never the account email (the success path was already
    // email-free; this path now matches it).
    console.error(
      `[account] deletion failed: ${e instanceof Error ? e.message : String(e)}`,
    );
    return NextResponse.json(
      {
        error:
          "Deletion didn't complete, and your account is still active. Try again in a moment — " +
          "if it keeps failing, email HereToHelp@thepreventiondesk.com and we'll delete it for you.",
      },
      { status: 502 },
    );
  }
}
