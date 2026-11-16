/**
 * app/api/member/fire-rescue/route.ts — the Fire & Rescue character
 * service's route (Stage 2, Nov 10, 2026).
 *
 * Identity ONLY from the server access seam (getServerAccess) —
 * a payload can never name another member (the estate's member
 * route pattern, app/api/member/record/route.ts). Signed-out
 * reads nothing and writes nothing (401).
 *
 * GET  → { character } — the member's record, or null.
 * PUT  { character } → sanitized through the pure module
 *        (lib/fr-character.ts); a payload with no usable name is
 *        refused (400); a store write that does not land answers
 *        502 with an honest error — the face never claims a save
 *        the store didn't keep (migration 0070 is STAGED; until
 *        it applies, production writes report exactly that).
 */
import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { createFrCharacter } from "@/lib/fr-character";
import { getFrCharacter, saveFrCharacter } from "@/lib/fr-character.server";

export async function GET() {
  const { user } = await getServerAccess();
  if (!user) return NextResponse.json({ character: null }, { status: 401 });
  const character = await getFrCharacter(user.id);
  return NextResponse.json({ character });
}

export async function PUT(req: Request) {
  const { user } = await getServerAccess();
  if (!user) return NextResponse.json({ error: "Sign in to save your firefighter." }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "That save could not be read — nothing was recorded." }, { status: 400 });
  }
  const payload = (body as { character?: unknown } | null)?.character;
  const existing = await getFrCharacter(user.id);
  // An update keeps the standing record's career/training arms:
  // creation writes identity + uniform; progression (later
  // stages) writes career and training — never this route's form.
  const merged = existing
    ? { ...(payload as Record<string, unknown>), career: existing.career, training: existing.training, createdAt: existing.createdAt }
    : payload;
  const character = createFrCharacter(merged);
  if (!character) {
    return NextResponse.json({ error: "A character starts with a name — nothing was recorded." }, { status: 400 });
  }
  const kept = await saveFrCharacter(user.id, character);
  if (!kept) {
    return NextResponse.json(
      { error: "The save did not land — the record store is not keeping writes yet, and nothing was recorded." },
      { status: 502 },
    );
  }
  return NextResponse.json({ character: kept });
}
