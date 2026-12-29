/**
 * The compact header form of the L6 badge — same asset as Logo.tsx,
 * sized by the existing `.brandmark-c` CSS (40px at compact widths,
 * 36px ≤380px, 32px in the scrolled-compact header state). Per Mark
 * Law Amendment 6 (LOCKED.md; seat adoption Oct 22, 2026) headers
 * take L6 at every width; the C4 shield it replaces has left serving
 * duty entirely.
 */
export default function LogoCompact({ height = 40 }: { height?: number }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element -- prepared L6 badge strike, header device */
    <img
      src="/brand/header-badge-dark-96.png"
      width={height}
      height={height}
      className="brandmark-c"
      alt=""
      aria-hidden="true"
      loading="eager"
      decoding="async"
    />
  );
}
