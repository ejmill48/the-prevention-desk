/**
 * Practice-item lineage label — Website Construction Increment 16
 * (original-pool layer).
 *
 * Client-safe by construction (no data imports): lib/canonical.ts
 * is server-only (node:fs), so the face wording lives here and both
 * the canonical layer and the lesson reader component read it from
 * this one place.
 *
 * The original-bank wording is the Row 3 layered-layer label
 * (ruled Dec 24 2026, confirmed Dec 26 2026): every original
 * item carries its layer of origin on the face. Seating never
 * upgrades approval state — DEV_ONLY_UNVERIFIED, SME pending.
 */
export function practiceItemLayerLabel(item: {
  layer: "recovered" | "original";
  attributionGrain: "academy" | "module" | "lesson";
  registryId?: string;
}): string {
  const grain =
    item.attributionGrain === "academy"
      ? "academy-level binding"
      : `${item.attributionGrain}-level binding`;
  if (item.layer !== "original") return `Recovered bank · ${grain}`;
  /* Per-track ruling attribution: Row 3 ruled ff2/fi2 only; FI-I
   * (Dec 26 2026) and EMT seat under their own rulings and must
   * not wear the Row 3 label. */
  const id = item.registryId ?? "";
  if (id.startsWith("origpool:fi1-"))
    return `Original bank — layered layer of record (FI-I ruling Dec 26 2026) · ${grain}`;
  if (id.startsWith("origpool:emt-"))
    return `Original bank — layered layer of record (EMT ruling Dec 26 2026) · ${grain}`;
  return `Original bank — layered layer of record (Row 3) · ${grain}`;
}
