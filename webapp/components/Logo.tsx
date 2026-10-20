/** The Prevention Desk mark — C4 "Shield + Bay Door" (adopted by Eric,
 *  Oct 19, 2026; Logo Rollout): ember shield, small window, and the arched
 *  bay door with its three ember slats. Geometry mirrors
 *  files/brand/logo-primary.svg. Below 48 px the system mandates the
 *  simplified small-size cut (LogoCompact) instead — shield + arch only. */
export default function Logo({ size = 52 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 240 240"
      width={size}
      height={size}
      className="mark"
      aria-hidden="true"
      role="presentation"
    >
      <path
        d="M120 10 C157 10 191 24 204 42 L204 115 C204 171 168 207 120 226 C72 207 36 171 36 115 L36 42 C49 24 83 10 120 10 Z"
        fill="#B3271E"
      />
      <rect x={106} y={48} width={28} height={22} rx={4} fill="#F7F4EE" />
      <path
        d="M84 196 V134 C84 108 100 94 120 94 C140 94 156 108 156 134 V196 Z"
        fill="#F7F4EE"
      />
      <rect x={90} y={140} width={60} height={5} fill="#B3271E" />
      <rect x={90} y={158} width={60} height={5} fill="#B3271E" />
      <rect x={90} y={176} width={60} height={5} fill="#B3271E" />
    </svg>
  );
}
