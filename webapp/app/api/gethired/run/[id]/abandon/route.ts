import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { abandonRun, getRun } from "@/lib/gethired.server";

/**
 * Abandon a run (Wave 2a) — pre-submit ONLY. A submitted run can
 * never be withdrawn (design §3.3): consumedAt set → 409. Abandoning
 * spends nothing, and the abandoned posting stays out of the player's
 * draw pool until the whole pool cycles (the draw route reads it).
 */
type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, ctx: Ctx) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, error: "Sign in to abandon your run." }, { status: 401 });
  }
  const user = access.user;
  const { id } = await ctx.params;
  const run = await getRun(user, id);
  if (!run) {
    return NextResponse.json({ ok: false, error: "That run isn't in your record." }, { status: 404 });
  }
  if (run.consumedAt) {
    return NextResponse.json(
      { ok: false, error: "This run was submitted — a submitted run can't be withdrawn. Its letter is on its way." },
      { status: 409 },
    );
  }
  const done = await abandonRun(user, id);
  if (!done) {
    return NextResponse.json({ ok: false, error: "That abandon didn't land — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
