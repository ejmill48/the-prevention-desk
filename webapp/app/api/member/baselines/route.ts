import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { getBaselines, setBaseline } from "@/lib/memberdata.server";
import { sanitizeBaselineSave } from "@/lib/memberdata";

/**
 * Member baselines (Baseline Pair, Nov 14, 2026; migration 0074:
 * profiles.baselines) — the Intro units' Stage 1 baseline answers,
 * following the member.
 *
 *   GET                     → { baselines: MemberBaselines }
 *   PUT { unit, answers }   → { ok: true, baselines }
 *
 * Identity comes ONLY from the server access seam; signed-out gets
 * a 401 and writes nothing (the unit keeps its answers on the
 * device and carries them up on the first signed-in mount — the
 * Exam-Edition Tab's discipline). Payloads are fenced by
 * lib/memberdata.ts BASELINE_UNIT_COUNTS: intro-1..intro-4 carry
 * four answers, intro-5 three; any other unit is refused. The
 * answers are PRIVATE row data under ED-10 separation: no
 * entitlement gate reads them.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your baseline." }, { status: 401 });
  }
  return NextResponse.json({ baselines: await getBaselines(access.user) });
}

export async function PUT(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to save your baseline." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const save = sanitizeBaselineSave(body);
  if (!save) {
    return NextResponse.json(
      { error: "That baseline isn't one this desk keeps." },
      { status: 400 },
    );
  }
  const baselines = await setBaseline(access.user, save.unit, save.answers);
  if (!baselines) {
    return NextResponse.json({ error: "That didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, baselines });
}
