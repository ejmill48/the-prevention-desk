import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { COMPONENT_KINDS } from "@/lib/components";
import { ownedComponents, revealComponentCode } from "@/lib/component-codes.server";
import type { ComponentKind } from "@/lib/types";

/**
 * Reveal the signed-in buyer's own shirt code (migration 0029; Ruling
 * Sheet — Material Plus Shirt Bundle §2/§5). The reveal stamps
 * revealed_at once; every later call returns the same code with the
 * ORIGINAL timestamp. Reveal is NOT the shirt leg's point of no return
 * — redemption (the store order) is — so this route changes no refund
 * state; it only delivers the code to its owner.
 *
 * Gate order, fail closed at every step:
 *   401 — no verified session.
 *   400 — the component named in the body is not a known component.
 *   403 — signed in but not an owner of a bundle granting that
 *         component. The response carries no code data of any kind.
 *   200 — the owner's view: "revealed" (code + stamp), "redeemed" when
 *         the store order already exists, or "preparing" when the pool
 *         is empty (an honest state, never a fake code).
 */
export async function POST(req: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to reveal your code." }, { status: 401 });
  }
  let component: unknown = null;
  try {
    const body = (await req.json()) as { component?: unknown };
    component = body?.component;
  } catch {
    component = null;
  }
  if (typeof component !== "string" || !(COMPONENT_KINDS as string[]).includes(component)) {
    return NextResponse.json({ error: "Unknown component." }, { status: 400 });
  }
  const kind = component as ComponentKind;
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!ownedComponents(access.entitlements).includes(kind)) {
    return NextResponse.json(
      { error: "That shirt code belongs to a material + shirt bundle this account doesn't own." },
      { status: 403 },
    );
  }
  const view = await revealComponentCode(access.user, access.entitlements, kind);
  return NextResponse.json(view);
}
