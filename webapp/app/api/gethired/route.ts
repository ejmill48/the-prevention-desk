import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { ensureProfileTag, getInterview, getLiveRun, listLetters, listRuns } from "@/lib/gethired.server";
import { accessFor, consumptionStatement } from "@/lib/gethired-access.server";
import { sealedRunViewForStored } from "@/lib/gethired-view";
import { postingById, postingPublic } from "@/lib/gethired-bank";
import { reconcileRunStatuses, restartForRun } from "@/lib/gethired-loop.server";

/**
 * Get Hired dashboard state (Wave 2a).
 *   GET → { ok, access, profileTag, activeRun, history, inboxUnread }
 * profileTag is the profile-completion tag's state (Addendum B §B1):
 * { complete, missing, earned } from the server-verified checklist.
 * Every run rides as a SEALED view (lib/gethired-view.ts adapter →
 * sealedRunView) — a raw stored record never crosses this seam.
 * Signed-out → 401 { ok:false, error }.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, error: "Sign in to open Get Hired." }, { status: 401 });
  }
  const user = access.user;
  await reconcileRunStatuses(user);
  // Profile-completion tag (Addendum B §B1): checked BEFORE access is
  // computed, so a tag earned by the member's already-saved profile +
  // resume is visible in THIS response's token count. Server-verified
  // from stored data only; fails closed (no grant) on any partial read.
  const profileTag = await ensureProfileTag(user);
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  const info = await accessFor(user, access);
  const [live, runs, letters] = await Promise.all([getLiveRun(user), listRuns(user, 50), listLetters(user)]);
  const now = new Date();

  const viewFor = async (run: typeof runs[number]) => {
    const runLetters = letters.filter((l) => l.runId === run.id);
    const interview = await getInterview(user, run.id);
    return sealedRunViewForStored(run, runLetters, interview, now);
  };

  const activeRun = live
    ? { view: await viewFor(live), posting: (() => { const p = postingById(live.postingId); return p ? postingPublic(p) : null; })(), restart: await restartForRun(user, live) }
    : null;
  const history = [];
  for (const run of runs) {
    if (live && run.id === live.id) continue;
    history.push({ view: await viewFor(run), posting: (() => { const p = postingById(run.postingId); return p ? postingPublic(p) : null; })(), restart: await restartForRun(user, run) });
  }
  const inboxUnread = letters.filter((l) => !l.readAt && Date.parse(l.revealAt) <= now.getTime()).length;

  return NextResponse.json({
    ok: true,
    access: {
      eligible: info.eligible,
      via: info.via,
      isPlus: info.isPlus,
      tokenCount: info.tokenCount,
      nextFreeDate: info.nextFreeDate,
      nextPlusDate: info.nextPlusDate,
      statement: consumptionStatement(info),
    },
    profileTag: {
      complete: profileTag.complete,
      missing: profileTag.missing,
      earned: profileTag.earned,
    },
    activeRun,
    history,
    inboxUnread,
  });
}
