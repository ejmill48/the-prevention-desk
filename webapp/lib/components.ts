import type { ComponentKind } from "./types";

/**
 * Pure component-code catalog data — the client-safe twin of
 * lib/component-codes.server.ts (the estate's pure/server split, as in
 * lib/entitlements.ts vs lib/entitlements.server.ts). A "component" is a
 * physical leg of a bundle delivered as a pre-generated, single-use
 * Shopify discount code revealed in the buyer's library (Ruling Sheet —
 * Material Plus Shirt Bundle, Oct 21, 2026; Option A adopted at the seat
 * Oct 22, 2026; inventory in migration 0029).
 */

export interface ComponentSpec {
  /** Fixed code amount = the garment's straight shelf anchor. A
   *  fixed-amount code leaves exactly the labeled size step + shipping
   *  due at the store checkout; a percentage code would silently eat
   *  the step, so it is never used. */
  amountCents: number;
  /** Buyer-facing garment name. */
  garmentLabel: string;
  /** Catalog slugs whose purchase grants this component. */
  grantingSlugs: string[];
}

export const COMPONENT_SPECS: Record<ComponentKind, ComponentSpec> = {
  "emt-shirt-tee": {
    amountCents: 2999,
    garmentLabel: "EMT-1 EMT STUDENT tee",
    grantingSlugs: ["emt-material-tee-bundle", "emt-full-boat-bundle"],
  },
  "emt-shirt-crew": {
    amountCents: 3999,
    garmentLabel: "EMT-1 EMT STUDENT crewneck",
    grantingSlugs: ["emt-material-crew-bundle"],
  },
};

export const COMPONENT_KINDS = Object.keys(COMPONENT_SPECS) as ComponentKind[];

/** The shirt component a catalog slug grants, if any. */
export function componentForSlug(slug: string): ComponentKind | null {
  for (const kind of COMPONENT_KINDS) {
    if (COMPONENT_SPECS[kind].grantingSlugs.includes(slug)) return kind;
  }
  return null;
}

/** Slugs whose purchase includes the NREMT voucher leg: the Voucher
 *  Bundle itself, and the Full Boat Bundle (A2), whose voucher leg rides
 *  the 0005 voucher inventory and reveal. The server fence is
 *  ownsVoucherGrant in lib/vouchers.server.ts; this list is its single
 *  statement, shared with client display gates. */
export const VOUCHER_GRANT_SLUGS: string[] = ["emt-voucher-bundle", "emt-full-boat-bundle"];
