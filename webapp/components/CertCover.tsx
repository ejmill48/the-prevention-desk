/**
 * Adopted emblem covers (Emblem System — Placement Design, 2026-10-20).
 * Only covers whose art EXISTS in the adopted set render here:
 *  - fi1 → Eric's uploaded ICC Fire Inspector I emblem (the visor
 *    piece, designated by Eric Oct 22, 2026; master of record:
 *    files/brand/icc-fi1-emblem-eric-upload-2026-10-22.png)
 *  - fi2 → Eric's uploaded ICC Fire Inspector II emblem (the
 *    clipboard piece, designated by Eric Oct 22, 2026; master of
 *    record: files/brand/icc-fi2-emblem-eric-upload-2026-10-22.png).
 *    It takes this hero/door slot at the Amendment 4 wave; the
 *    earlier adopted FI-II production strike (fi2-cover) is kept on
 *    file, retired from this slot — the succession is recorded in
 *    the Amendment 4 wave execution record.
 *  - emt → the EMT Student vertical, design of record
 *  - hazmat-awareness / hazmat-operations → Eric's uploaded HazMat
 *    emblems (masters of record:
 *    files/brand/card-emblems-eric-uploads-2026-10-22/
 *    hazmat-awareness-emblem-eric-upload-2026-10-22.png and
 *    hazmat-operations-emblem-eric-upload-2026-10-22.png, both
 *    1254×1254 — D-C10 provenance confirmed Oct 25, 2026: the served
 *    awareness cover is the upload itself at native size; an earlier
 *    1600×1600 derivative with detail deviation was retired), and
 *    driver-operator → the approved generated D/O emblem (Strand F
 *    cure, Oct 23, 2026: all three already served as their desks'
 *    emblems on the products wall; adopted here so the hero slot
 *    carries desk art of record instead of the generic Desk coin).
 * The formerly owed covers (CFI · FF-I · FF-II) CLOSED by Eric's
 * adoption of Oct 24, 2026 ("Adopt all three candidates"), wired in
 * the launch wave's placement pass (Night Order, Oct 26, 2026):
 *  - cfi → the dedicated CFI COVER (seat ruling, Oct 26, 2026,
 *    closing the two-adopted-claims flag on this slot): the
 *    photographic cover adopted as struck Oct 25, 2026 (master
 *    of record: files/brand/cfi-cover-2026-10-25/cfi-cover.png,
 *    sha256 bccacc8b…, served byte-identical). "The Seal" (the
 *    D-06 emblem) left this hero slot on that ruling — it keeps
 *    emblem/mark duties only (packet emblem + product-line seal)
 *    and serves as the hero nowhere; the checker enforces that
 *    no hero/door wiring references it.
 *    G-14 supersession (Oct 29, 2026): the CFI emblem of record
 *    is now Candidate B — the shield (/brand/nfpa-cfi-emblem.png),
 *    serving emblem duty on the /products wall tile. The Seal is
 *    superseded as emblem of record; it serves nowhere. This
 *    hero slot is unchanged — the dedicated cover holds it.
 *  - ff1 → "The Curb" (the wide curb/engine/house plaque; master:
 *    ff1-emblem-labeled.png, served byte-identical).
 *  - ff2 → "The Command Board" (the triangular command-board
 *    plaque; master: ff2-emblem-labeled.png, byte-identical).
 * Emblems are display art only: never rendered under the 240px
 * product floor, never in small duty.
 */
const COVERS: Record<
  string,
  { png: string; webpBase: string; alt: string; widths: number[]; fullW: number; modifier?: string }
> = {
  cfi: {
    png: "/brand/cfi-cover.png",
    webpBase: "/brand/cfi-cover",
    alt: "The CFI cover — NFPA Certified Fire Inspector, The Prevention Desk",
    widths: [480, 768, 1024],
    fullW: 1600,
  },
  ff1: {
    png: "/brand/ff1-curb.png",
    webpBase: "/brand/ff1-curb",
    alt: "The Curb — Firefighter I emblem, The Prevention Desk",
    widths: [480, 768, 1024],
    fullW: 2512,
  },
  ff2: {
    png: "/brand/ff2-command-board.png",
    webpBase: "/brand/ff2-command-board",
    alt: "The Command Board — Firefighter II emblem, The Prevention Desk",
    widths: [480, 768, 1024],
    fullW: 1920,
  },
  fi1: {
    png: "/brand/icc-fi1-emblem.png",
    webpBase: "/brand/icc-fi1-emblem",
    alt: "ICC Fire Inspector I emblem — The Prevention Desk",
    widths: [480, 768, 1024],
    fullW: 1254,
  },
  fi2: {
    png: "/brand/icc-fi2-emblem.png",
    webpBase: "/brand/icc-fi2-emblem",
    alt: "ICC Fire Inspector II emblem — The Prevention Desk",
    widths: [480, 768, 1024],
    fullW: 1254,
  },
  emt: {
    png: "/brand/emt-cover.png",
    webpBase: "/brand/emt-cover",
    alt: "EMT Student emblem — The Prevention Desk",
    widths: [480, 768, 1024],
    fullW: 1254,
  },
  "hazmat-awareness": {
    png: "/brand/hazmat-awareness-cover.png",
    webpBase: "/brand/hazmat-awareness-cover",
    alt: "HazMat Awareness emblem — The Prevention Desk",
    widths: [480, 768, 1024],
    fullW: 1254,
  },
  "hazmat-operations": {
    png: "/brand/hazmat-operations-cover.png",
    webpBase: "/brand/hazmat-operations-cover",
    alt: "HazMat Operations emblem — The Prevention Desk",
    widths: [480, 768, 1024],
    fullW: 1254,
  },
  "driver-operator": {
    png: "/brand/driver-operator-cover.png",
    webpBase: "/brand/driver-operator-cover",
    alt: "Driver/Operator emblem — The Prevention Desk",
    widths: [480, 768, 1024],
    // D-C11 cure (Night Order, Oct 26, 2026): the served cover is
    // now the 1254×1254 master of record byte-identical (the 1600²
    // derivative was the D-C10 deviation class); fullW follows it.
    fullW: 1254,
  },
};

export function coverFor(slug: string) {
  return COVERS[slug] ?? null;
}

export default function CertCover({
  slug,
  className = "cert-cover",
  sizes = "(max-width: 900px) 92vw, 880px",
}: {
  slug: string;
  className?: string;
  /** The slot's sizes hint. The default is the hero/wall duty this
   *  component was built for; smaller display slots (the Picture
   *  Plan Item 3 packet cards) pass their own so the browser pulls
   *  the derivative the slot actually renders. */
  sizes?: string;
}) {
  const cover = COVERS[slug];
  if (!cover) return null;
  return (
    <picture>
      <source
        type="image/webp"
        srcSet={`${cover.widths.map((w) => `${cover.webpBase}-${w}.webp ${w}w`).join(", ")}, ${cover.webpBase}.webp ${cover.fullW}w`}
        sizes={sizes}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- adopted raster masters with generated WebP derivatives */}
      <img
        src={cover.png}
        alt={cover.alt}
        className={cover.modifier ? `${className} ${cover.modifier}` : className}
        loading="lazy"
      />
    </picture>
  );
}
