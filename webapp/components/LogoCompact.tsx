/** The simplified small-size cut of C4 "Shield + Bay Door" (adopted
 *  Oct 19, 2026; Logo Rollout) — shield + bolded arch only: no window,
 *  no slats, so the mark survives favicon and chip sizes. Geometry
 *  mirrors files/brand/logo-compact.svg, the same way Logo.tsx mirrors
 *  logo-primary.svg. Used by the header's center brand at phone widths
 *  (E3, Cadet/Header digestion, Oct 19, 2026) and anywhere the mark
 *  renders below 48 px. Cold-read at 16/32 px before rollout (3 fresh
 *  seats, 2-second rule — see the Logo Redesign record). */
export default function LogoCompact({ size = 40 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 240 240"
      width={size}
      height={size}
      className="brandmark-c"
      aria-hidden="true"
      role="presentation"
    >
      <g transform="translate(-13.2,-10.98) scale(1.11)">
        <path
          d="M120 10 C157 10 191 24 204 42 L204 115 C204 171 168 207 120 226 C72 207 36 171 36 115 L36 42 C49 24 83 10 120 10 Z"
          fill="#B3271E"
        />
        <path
          d="M88 204 V138 C88 110 102 84 120 84 C138 84 152 110 152 138 V204 Z"
          fill="#F7F4EE"
        />
      </g>
    </svg>
  );
}
