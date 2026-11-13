import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { createRun, getLiveRun, listRuns } from "@/lib/gethired.server";
import { accessFor } from "@/lib/gethired-access.server";
import { GH_POSTINGS, postingPublic } from "@/lib/gethired-bank";
import { abandonBudget, reconcileRunStatuses } from "@/lib/gethired-loop.server";

/**
 * Draw a posting (Wave 2a). POST → { ok, runId, posting }
 *
 * Guards (each a 4xx with NO state change):
 *  · signed-out → 401.
 *  · a live non-terminal run already exists → 409 (one live run).
 *  · no access door open → 409 with the next available DATE (draw
 *    itself spends nothing — consumption is at submit only — but a
 *    player with no door open is told so before they invest in a
 *    form; eligibility is checked AGAIN at submit, which governs).
 *  · the RT-09 abandon budget is spent (3 abandons in a rolling
 *    24h) → 409 with the DATE/TIME the next draw opens — a date,
 *    never a countdown.
 *
 * Draw-without-replacement: postings the player has EVER drawn are
 * excluded — abandoned postings included — until the whole pool has
 * cycled; then a fresh cycle opens over all 12.
 *
 * RT-08: the pick inside the eligible pool is a true server-side
 * random draw (crypto randomInt). The old build took pool[0] in
 * bank order — every account's loop 1 was the same posting, so one
 * leaked "perfect packet" was a permanent answer key for everyone's
 * first cycle. Exclusion stays exact (the battery proves the pool
 * rules on the SET of draws); WHICH eligible posting lands is chance.
 */
export async function POST() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, error: "Sign in to draw a posting." }, { status: 401 });
  }
  const user = access.user;

  // Finished loops release the slot before the live check (Addendum
  // 2: a restart is a normal draw through the normal access check —
  // it consumes the next try/tag like any run; no free rerun).
  await reconcileRunStatuses(user);
  const live = await getLiveRun(user);
  if (live) {
    return NextResponse.json(
      { ok: false, error: "You already have a run in progress — finish it or abandon it before drawing again.", runId: live.id },
      { status: 409 },
    );
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  const info = await accessFor(user, access);
  if (!info.eligible) {
    return NextResponse.json(
      {
        ok: false,
        error: info.nextFreeDate
          ? `Your next free loop opens ${info.nextFreeDate}. Draws open again then — or with a Run Pack token.`
          : "No loop is available right now.",
        nextFreeDate: info.nextFreeDate,
      },
      { status: 409 },
    );
  }

  // RT-09: costless draw→abandon cycling enumerated the whole pool.
  // The posting itself is a public job ad; instant cycling is not
  // free. 3 abandons per rolling 24h, server-stamped on the runs.
  const budget = await abandonBudget(user);
  if (budget.nextDrawAt) {
    const opensLabel = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(budget.nextDrawAt));
    return NextResponse.json(
      {
        ok: false,
        error: `You've set aside ${budget.limit} drawn postings in the last 24 hours. The next draw opens ${opensLabel}.`,
        abandonBudgetUsed: budget.used,
        abandonBudgetLimit: budget.limit,
        nextDrawAt: budget.nextDrawAt,
        nextDrawDate: opensLabel,
      },
      { status: 409 },
    );
  }

  const runs = await listRuns(user, 200);
  const drawnIds = new Set(runs.map((r) => r.postingId));
  let pool = GH_POSTINGS.filter((p) => !drawnIds.has(p.id));
  if (pool.length === 0) pool = [...GH_POSTINGS]; // the pool cycles
  const posting = pool[randomInt(pool.length)];
  const loopNumber = runs.filter((r) => r.status === "abandoned" || r.consumedAt).length + 1;

  const outcome = await createRun(user, {
    postingId: posting.id,
    loop: loopNumber,
    access: info.via ?? "free",
    status: "in_application",
  });
  if (outcome.kind === "conflict") {
    // The one-live-run rule refused at the insert (a racer won the
    // slot between the check above and here) — the in-progress
    // sentence is a fact in exactly this case, and only this case.
    return NextResponse.json(
      { ok: false, error: "The draw didn't land — a run may already be in progress. Reload and try again." },
      { status: 409 },
    );
  }
  if (outcome.kind === "failed") {
    // A plain failure (store/schema/transport): nothing was saved,
    // and no claim is made about a run existing — there may be none.
    return NextResponse.json(
      { ok: false, error: "The draw didn't land — nothing was saved. Reload and try again." },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true, runId: outcome.run.id, posting: postingPublic(posting) });
}
