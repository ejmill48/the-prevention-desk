import { connection } from "next/server";
import type { ReactNode } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { purchaseGate } from "@/lib/library";
import { productBySlug } from "@/lib/products";
import LadderGate from "./LadderGate";

/**
 * Server-side ladder exclusion (RSC Payload Cure — Option A,
 * Oct 29, 2026; seat commission on QA's Decision Sheet - RSC
 * Payload Cure Shape): the /pricing pattern — server-side
 * exclusion — extended to the LadderGate consumers (the cert
 * template + /products). The client LadderGate alone hid a rung's
 * card from the DOM, but the card was still BUILT on the server
 * and its props (slug, name, blurb, price — the owner ladder's
 * rung structure) serialized into the RSC payload a signed-out
 * visitor's browser receives.
 *
 * This wrapper decides BEFORE anything is built for the client:
 * it reads the same server access seam every paid page reads
 * (lib/entitlements.server) and applies the same verdict the
 * client gate applies (lib/library purchaseGate). On a healthy
 * read that lands "ladder-locked", it renders nothing — the rung
 * never enters the payload at all, for signed-out visitors and
 * for signed-in non-owners alike. On any other verdict it hands
 * the card to the client LadderGate unchanged, so the account
 * the ladder belongs to meets its ladder exactly as before,
 * client verdict and all.
 *
 * A DEGRADED entitlement read never suppresses: the empty set
 * under a degraded read is unverified (QA-42), so the wrapper
 * defers to the client gate — the pre-cure behavior — rather
 * than let a read failure hide an owner's ladder.
 *
 * Renders at request time (await connection(), the QotdSection
 * pattern); wrap in <Suspense> at the call site so the host page
 * keeps its prerendered shell. Takes the rung's SLUG, never the
 * product object, so no rung data crosses into this component
 * from a call site — the lookup happens here, server-side.
 */
export default async function LadderGateServer({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  await connection();
  const product = productBySlug(slug);
  if (!product) return null;
  const access = await getServerAccess();
  if (
    access.entitlementRead.status === "ok" &&
    purchaseGate(access.entitlements, product).state === "ladder-locked"
  ) {
    return null;
  }
  return <LadderGate product={product}>{children}</LadderGate>;
}
