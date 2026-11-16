import { coverFor } from "./CertCover";

/**
 * CertHeadMark — the cert emblem's interior-header seat (CD's ONE
 * DOOR ruling for the cert dashboards, Nov 14, 2026). The framed
 * emblem leaves the dashboard whole; ceremony has two homes, and
 * this is the first: the emblem small and unframed in the page's
 * header band beside the cert's name — the door's keystone mark,
 * one seat, one naming (the band's H1 carries the name; the mark
 * is its visual keystone and renders decorative to a reader).
 * The emblem's second home is the product face at full ceremonial
 * size (CertCover's packet-card + kit-face duty, untouched).
 *
 * The art is the adopted cover of record (CertCover's COVERS png)
 * rendered at mark size, unframed — never the CertCover component
 * itself, whose duty is the full-size ceremonial seat. A cert with
 * no adopted cover renders nothing: no substituted art, ever.
 */
export default function CertHeadMark({ slug }: { slug: string }) {
  const cover = coverFor(slug);
  if (!cover) return null;
  return (
    /* eslint-disable-next-line @next/next/no-img-element -- adopted raster master at keystone mark size, unframed */
    <img src={cover.png} alt="" aria-hidden="true" className="cert-headmark" loading="lazy" />
  );
}
