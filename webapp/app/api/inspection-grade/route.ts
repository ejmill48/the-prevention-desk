import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { sceneById } from "@/lib/inspection.server";
import { gradeSceneRead, type SceneJudgment } from "@/lib/inspection-scenes";

/**
 * Walk the Inspection — the SCENE READ grade route (Kling
 * inspection seatings, Nov 13, 2026). The scene kind's own seam:
 * the shared /api/grade "inspection" branch grades the citation
 * engine and persists GradeResult-shaped attempts; a scene read's
 * result is not that shape and forcing it through would corrupt
 * the attempt record — so the scene grade stands here, on the
 * inspection line, under the same access discipline as the
 * inspection branch, verbatim: signed-out → 401 (the surface is
 * member-only by construction) · a scene whose tier the account
 * does not hold → 403 · the degraded-entitlements response rides
 * the same helper. The key never leaves the server: the payload is
 * calls only (readId + saidPresent), grading is
 * lib/inspection-scenes.ts gradeSceneRead.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const b = (body ?? {}) as { sceneId?: unknown; judgments?: unknown };
  if (typeof b.sceneId !== "string" || !b.sceneId) {
    return NextResponse.json({ error: "Unknown scene." }, { status: 400 });
  }
  const scene = sceneById(b.sceneId);
  if (!scene) {
    return NextResponse.json({ error: "Unknown scene." }, { status: 400 });
  }

  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { error: "Walk the Inspection is for members — join free to walk it." },
      { status: 401 },
    );
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.canInspection(scene.accessTier)) {
    return NextResponse.json(
      { error: "This scene requires PLUS or an inspector packet." },
      { status: 403 },
    );
  }

  const known = new Set(scene.reads.map((r) => r.id));
  const judgments: SceneJudgment[] = [];
  if (Array.isArray(b.judgments)) {
    for (const j of b.judgments) {
      const jj = (j ?? {}) as { readId?: unknown; saidPresent?: unknown };
      if (
        typeof jj.readId === "string" &&
        known.has(jj.readId) &&
        typeof jj.saidPresent === "boolean"
      ) {
        judgments.push({ readId: jj.readId, saidPresent: jj.saidPresent });
      }
    }
  }

  const grade = gradeSceneRead(scene, judgments);
  return NextResponse.json(grade);
}
