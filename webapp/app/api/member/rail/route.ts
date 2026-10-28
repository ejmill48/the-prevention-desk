import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { mutateRailState } from "@/lib/rail-state.server";

/**
 * Rail events (Next-Rep build, Oct 24, 2026) — §5.3's event set,
 * member-side only: impression · dismiss_explicit (R-6 permanent) ·
 * dismiss_taste (T-3's DISTINCT event — never writes dismissedSkus,
 * never counts against the paid pattern) · click_product ·
 * click_free_alt · click_taste. Identity from the server access seam
 * only; signed-out posts record nothing. Clicks are accepted and
 * acknowledged without storage tonight — the §4 report's click series
 * lands with the payload builder block; impressions and dismissals,
 * which the ranker itself consumes, persist now.
 */
const EVENTS = new Set(["impression", "dismiss_explicit", "dismiss_taste", "click_product", "click_free_alt", "click_taste"]);

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  let body: { event?: unknown; patternId?: unknown; variant?: unknown; sku?: unknown; kind?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Bad body." }, { status: 400 });
  }
  const event = typeof body.event === "string" && EVENTS.has(body.event) ? body.event : null;
  if (!event) return NextResponse.json({ error: "Unknown event." }, { status: 400 });
  const userId = access.user.id;
  if (event === "impression") {
    const patternId = typeof body.patternId === "string" ? body.patternId : "";
    const variant = typeof body.variant === "string" ? body.variant : "";
    const kind = body.kind === "paid" ? "paid" : "free";
    if (patternId) {
      await mutateRailState(userId, (s) => ({
        ...s,
        impressions: [...s.impressions.slice(-199), { patternId, variant, kind, at: new Date().toISOString() }],
      }));
    }
  } else if (event === "dismiss_explicit") {
    const sku = typeof body.sku === "string" ? body.sku : null;
    if (sku) {
      await mutateRailState(userId, (s) => ({
        ...s,
        dismissedSkus: s.dismissedSkus.includes(sku) ? s.dismissedSkus : [...s.dismissedSkus, sku],
      }));
    }
  } else if (event === "dismiss_taste") {
    const sku = typeof body.sku === "string" ? body.sku : null;
    if (sku) {
      await mutateRailState(userId, (s) => ({ ...s, tasteStates: { ...s.tasteStates, [sku]: "declined" } }));
    }
  }
  return NextResponse.json({ ok: true }, { status: 202 });
}
