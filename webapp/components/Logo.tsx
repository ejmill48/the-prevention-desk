/**
 * The header mark — the L6 badge, per Mark Law Amendment 6 (LOCKED.md;
 * seat adoption Oct 22, 2026, 17:12 PDT): L6-FULL is THE logo for all
 * purposes and headers take L6 (Q1); R-1 retires and the C4 shield
 * leaves serving duty entirely. The header ground is ink, so the dark
 * strike of the badge serves; the wordmark stays typeset in the layout
 * beside it (this component is the badge-only state — the prepared
 * lockup files carry the badge + wordmark where a surface has no
 * typeset wordmark of its own). Asset: the prepared wave strike
 * files/brand/amendment-4-wave-2026-10-22/site/header-badge-dark-96.png,
 * copied verbatim into public/brand/.
 */
export default function Logo({ height = 48 }: { height?: number }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element -- prepared L6 badge strike, header device */
    <img
      src="/brand/header-badge-dark-96.png"
      width={height}
      height={height}
      className="brand-shield"
      alt=""
      aria-hidden="true"
      loading="eager"
      decoding="async"
    />
  );
}
