/**
 * ScenicBand — a photographic plate band for desks and brand surfaces
 * (GEN-12 placement, Oct 25, 2026). The plates are the clothing home's
 * Gen-12 generation (files/brand/merch/gen-12-2026-10-25/, MANIFEST of
 * record): photographic, badge-standard supporting imagery, placed by
 * subject — never decoration sprayed across surfaces. Each surface
 * names its plate, its alt, and its caption; a surface with no plate
 * assigned renders nothing (the band is data, not chrome).
 *
 * Derivatives are mechanical WebP exports of the filed PNG plates
 * (public/brand/gen12/), generated at placement time; the PNGs in the
 * brand tree remain the masters of record.
 */
export function ScenicBand({
  plate,
  alt,
  caption,
  portrait = false,
}: {
  /** Derivative base name under /brand/gen12/ (widths 1600/1024/640,
   *  or 1024/640/400 for the portrait bell). */
  plate: string;
  alt: string;
  caption?: string;
  portrait?: boolean;
}) {
  const widths = portrait ? [400, 640, 1024] : [640, 1024, 1600];
  const srcSet = widths.map((w) => `/brand/gen12/${plate}-${w}.webp ${w}w`).join(", ");
  return (
    <figure className={portrait ? "scenic scenic-portrait" : "scenic"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/brand/gen12/${plate}-${widths[widths.length - 1]}.webp`}
        srcSet={srcSet}
        sizes={portrait ? "(max-width: 560px) 78vw, 340px" : "(max-width: 760px) 94vw, 1080px"}
        alt={alt}
        loading="lazy"
        decoding="async"
      />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
