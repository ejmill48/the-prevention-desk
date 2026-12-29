/**
 * Track door art — the display art a cert's door/hero fallback slot
 * carries while no adopted emblem cover holds it (CertCover's COVERS
 * map displaces this component the moment a cover exists; no surface
 * ever carries both).
 *
 * Mark Law Amendment 6 (LOCKED.md; seat adoption Oct 22, 2026) Q4:
 * doors fly the TRACK EMBLEM system; coins leave door duty. Applied
 * at the Amendment 4 wave:
 *  - ff1 → "The Curb" and ff2 → "The Command Board" (Eric's
 *    adoption of Oct 24, 2026; wired in the launch wave's placement
 *    pass, Night Order Oct 26, 2026 — masters at
 *    files/brand/unique-emblems-2026-10-22/strikes/, served
 *    byte-identical). Both also hold CertCover hero duty; the door
 *    rows carry the same emblems of record so no fallback ever
 *    serves retired art. Displaced here, not deleted: the cadet
 *    emblem keeps its own cadet/passport duty, and the Fire Track
 *    badge keeps the products-wall tile Eric assigned it (Oct 22,
 *    2026). Strand F's cure stands in substance: no desk flies
 *    another desk's art.
 *  - emt → the EMT cover (also in COVERS; kept here for direct
 *    TrackCoin callers on EMT surfaces)
 *  - fi1 → Eric's uploaded ICC Fire Inspector I emblem (the visor
 *    piece, designated Oct 22, 2026) — also in COVERS
 *  - fi2 → Eric's uploaded ICC Fire Inspector II emblem (the
 *    clipboard piece, designated Oct 22, 2026) — also in COVERS
 * NAMED RESIDUE (Amendment 4 §4 R-2, as narrowed Oct 23, 2026):
 * hazmat-awareness · hazmat-operations · driver-operator gained
 * adopted hero covers in CertCover (their Eric-upload / approved
 * emblems), so the coin below now serves their DOOR duty only.
 * cfi → the dedicated CFI COVER (seat ruling, Oct 26, 2026):
 * this door/hero fallback slot carries the same art as the desk
 * hero — the photographic cover adopted as struck Oct 25, 2026
 * (master: files/brand/cfi-cover-2026-10-25/cfi-cover.png).
 * "The Seal" (the Oct 24, 2026 adoption) is the CFI EMBLEM of
 * record and keeps emblem/mark duties only (packet emblem +
 * product-line seal); on the Oct 26 ruling it serves as the
 * hero nowhere, so no door/hero wiring references it (the
 * placement-pass checker enforces it).
 * G-14 supersession (Oct 29, 2026): Candidate B — the shield
 * (/brand/nfpa-cfi-emblem.png) — is the CFI emblem of record;
 * The Seal is superseded and serves nowhere. This door slot is
 * unchanged: the dedicated cover holds it.
 *
 * FLOOR (standing display law): door art is DISPLAY duty only —
 * never render under 96 px wide; never in chrome, nav, footer,
 * favicon, or avatar positions.
 */
const DOORS: Record<
  string,
  { src: string; track: string; kind: "emblem" | "coin" | "cover"; ratio?: number }
> = {
  ff1: { src: "/brand/ff1-curb.png", track: "Firefighter I", kind: "emblem", ratio: 816 / 2512 },
  ff2: { src: "/brand/ff2-command-board.png", track: "Firefighter II", kind: "emblem", ratio: 1280 / 1920 },
  fi1: { src: "/brand/icc-fi1-emblem.png", track: "Fire Inspector I", kind: "emblem" },
  fi2: { src: "/brand/icc-fi2-emblem.png", track: "Fire Inspector II", kind: "emblem" },
  emt: { src: "/brand/emt-cover.png", track: "EMT", kind: "emblem" },
  cfi: { src: "/brand/cfi-cover.png", track: "NFPA Certified Fire Inspector", kind: "cover" },
  "hazmat-awareness": { src: "/brand/coin-fire.png", track: "HazMat Awareness", kind: "coin" },
  "hazmat-operations": { src: "/brand/coin-fire.png", track: "HazMat Operations", kind: "coin" },
  "driver-operator": { src: "/brand/coin-fire.png", track: "Driver/Operator", kind: "coin" },
  "fire-officer-1": { src: "/brand/coin-fire.png", track: "Fire Officer I", kind: "coin" },
};

export function coinFor(slug: string) {
  return DOORS[slug] ?? null;
}

export default function TrackCoin({
  slug,
  width = 176,
}: {
  slug: string;
  width?: number;
}) {
  const door = DOORS[slug];
  if (!door) return null;
  // Display floor: door art never renders under 96 px wide (see header).
  const w = Math.max(96, width);
  return (
    /* eslint-disable-next-line @next/next/no-img-element -- locked display masters, display duty only */
    <img
      src={door.src}
      alt={`${door.track} ${door.kind} — The Prevention Desk`}
      className="track-coin"
      width={w}
      height={Math.round(w * (door.ratio ?? 1))}
      loading="lazy"
      decoding="async"
    />
  );
}
