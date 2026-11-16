import { NextResponse } from "next/server";
import { moduleById, modulesForAcademy } from "@/lib/academies";
import { academyModuleState } from "@/lib/academy-types";
import { listAcademyProgress, recordAcademyCompletion } from "@/lib/academy-progress.server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";

/**
 * POST /api/academy/complete — THE LESSON-ONLY COMPLETION ACT
 * (Academy Seating Machinery build, Nov 12, 2026; the design
 * of record §4.2–§4.3, D3).
 *
 * A module whose authored §2 carries NO check (T-9 · T-11)
 * completes at its lesson's own exit — no check is invented
 * for it, and no other module completes here: a checked
 * module's completion is its graded attempt's act, in the
 * grade route's academy branch. This route is that exit's
 * record act and nothing else:
 *
 *        POST { moduleId }
 *     → { recorded: true, moduleId }        the row landed
 *     → { recorded: true, already: true }   the row already stood
 *     → 400 the module is unknown, or carries a check
 *     → 401 signed out · 403 the module is locked for this
 *       member (a predecessor stands incomplete — the chain
 *       is re-read here, not trusted from the face)
 *     → 500 the record read or write failed — NOTHING was
 *       recorded, and the response says so (the completeness
 *       rider's honesty rule: a face prints "recorded" only
 *       on a true return).
 *
 * The row is the lesson-only shape of migration 0072:
 * lesson_only true, score/band/bank_pin null — no check
 * graded, so no pin binds.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const { moduleId } = (body ?? {}) as { moduleId?: unknown };

  const mod = typeof moduleId === "string" ? moduleById(moduleId) : null;
  if (!mod) {
    return NextResponse.json({ error: "Unknown module." }, { status: 400 });
  }
  if (mod.check.length > 0) {
    return NextResponse.json(
      { error: "This module completes through its check, not at the lesson's exit." },
      { status: 400 },
    );
  }

  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { error: "Academy modules are for members — sign in to work the module." },
      { status: 401 },
    );
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;

  let rows;
  try {
    rows = await listAcademyProgress(access.user.id, mod.academy);
  } catch {
    return NextResponse.json(
      { error: "Your Academy record could not be read — nothing was recorded. Try again." },
      { status: 500 },
    );
  }
  const ordered = modulesForAcademy(mod.academy);
  const completed = new Set(rows.map((r) => r.moduleId));
  const state = academyModuleState(ordered, mod, completed);
  if (state === "complete") {
    return NextResponse.json({ recorded: true, already: true, moduleId: mod.id });
  }
  if (state === "locked") {
    const gate = ordered.find((m) => m.number < mod.number && !completed.has(m.id));
    return NextResponse.json(
      {
        error: gate
          ? `Module T-${mod.number} opens when Module T-${gate.number} stands complete on your Academy record.`
          : `Module T-${mod.number} is not open on your Academy record yet.`,
      },
      { status: 403 },
    );
  }

  try {
    await recordAcademyCompletion({
      userId: access.user.id,
      academy: mod.academy,
      moduleId: mod.id,
      score: null,
      band: null,
      lessonOnly: true,
      bankPin: null,
    });
  } catch {
    return NextResponse.json(
      { error: "The completion could not be recorded — your Academy record does not show this module yet. Try again." },
      { status: 500 },
    );
  }
  return NextResponse.json({ recorded: true, moduleId: mod.id });
}
