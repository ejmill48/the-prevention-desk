import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { getStoryGoal, saveStoryGoal } from "@/lib/career-record.server";
import { sanitizeGoal, sanitizeStory } from "@/lib/career-record";

/**
 * Professional record story + goal (E2/E3) — the member's own
 * story prompts and their one structured, member-declared goal.
 *
 *   GET → { story, goal }
 *   PUT { story?, goal? } → { ok: true, story, goal }
 *
 * Identity comes ONLY from the server access seam; signed-out gets
 * a 401 and writes nothing. This data is PRIVATE row data under
 * ED-10 separation: no entitlement gate, Bridge, or department code
 * reads it — the access seam is used here for identity alone.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your professional record." }, { status: 401 });
  }
  const { story, goal } = await getStoryGoal(access.user);
  return NextResponse.json({ story, goal });
}

export async function PUT(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to save your professional record." }, { status: 401 });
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
  const raw = body as { story?: unknown; goal?: unknown };
  const patch: Parameters<typeof saveStoryGoal>[1] = {};
  if (raw.story !== undefined) {
    const story = sanitizeStory(raw.story);
    if (!story) {
      return NextResponse.json({ error: "That story didn't save — try again." }, { status: 400 });
    }
    patch.story = story;
  }
  if (raw.goal !== undefined) {
    const goal = sanitizeGoal(raw.goal);
    if (!goal) {
      return NextResponse.json({ error: "That goal didn't save — try again." }, { status: 400 });
    }
    patch.goal = goal;
  }
  if (patch.story === undefined && patch.goal === undefined) {
    return NextResponse.json({ error: "Nothing to save." }, { status: 400 });
  }
  const saved = await saveStoryGoal(access.user, patch);
  if (!saved) {
    return NextResponse.json({ error: "That didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, story: saved.story, goal: saved.goal });
}
