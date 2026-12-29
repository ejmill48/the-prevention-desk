import type { CertSlug, Product } from "./types";

/**
 * The pathway layer (Pathway Theming Spec, adopted Oct 24, 2026): four
 * pathways above the nine cert shades. Pathway primaries dress SHARED
 * surfaces (hub/catalog headers, products-grid chips); cert shades keep
 * cert-owned surfaces. Decisions of record: D-2 Fire Inspector primary
 * = CFI code blue · D-3 Driver/Operator is an adjunct shade inside
 * Firefighter, not a fifth pathway · D-4 HazMat primary = Operations
 * green, the placard diamond the pathway device · D-5 an accent never
 * travels alone — the pathway NAME is always printed with its color.
 */
export type PathwayKey = "firefighter" | "inspector" | "emt" | "hazmat";

export interface PathwayInfo {
  key: PathwayKey;
  /** The printed name — chips and bands carry this verbatim (D-5).
   *  The primary itself is bound in CSS: globals.css aliases the
   *  --pw-* tokens to the cert tokens (--c-*), one source of truth. */
  name: string;
}

export const PATHWAYS: Record<PathwayKey, PathwayInfo> = {
  firefighter: { key: "firefighter", name: "FIREFIGHTER PATHWAY" },
  inspector: { key: "inspector", name: "FIRE INSPECTOR PATHWAY" },
  emt: { key: "emt", name: "NREMT / EMT PATHWAY" },
  hazmat: { key: "hazmat", name: "HAZMAT PATHWAY" },
};

export const CERT_PATHWAY: Record<CertSlug, PathwayKey> = {
  ff1: "firefighter",
  ff2: "firefighter",
  fi1: "inspector",
  fi2: "inspector",
  cfi: "inspector",
  emt: "emt",
};

/** Cert-shade keys a band edge can take — the six catalog certs plus the
 *  three HazMat shades (their desks live on their own routes; the
 *  Technician shade is structure ahead of any Technician desk). */
export type ShadeKey = CertSlug | "hazaw" | "hazop" | "haztech";

/** Bundles whose contents sit inside ONE pathway even though the bundle
 *  itself carries no single cert: the inspector ladder bundles. */
const PRODUCT_PATHWAY_OVERRIDES: Record<string, PathwayKey> = {
  "guides-bundle": "inspector",
  "systems-bundle": "inspector",
  "career-track": "inspector",
};

/**
 * The pathway a product's card may name — or null, when the product
 * spans pathways (All-Access, PLUS, crew, career tools): a shared
 * surface never wears one pathway's color for a cross-pathway product
 * (spec discipline rule 4 — one primary per shared surface, and only
 * where the surface is truly that pathway's).
 */
export function pathwayForProduct(product: Product): PathwayKey | null {
  if (product.cert) return CERT_PATHWAY[product.cert];
  return PRODUCT_PATHWAY_OVERRIDES[product.slug] ?? null;
}
