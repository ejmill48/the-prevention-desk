import Link from "next/link";

/**
 * E3 (Cadet/Header digestion, Oct 19, 2026): the header's left zone —
 * the named home control. A line-drawn station glyph (gable roof, one
 * arched apparatus-bay door, finial flag — Design's pick (a): the home
 * page IS the Fire Station, so the home button pictures it) beside the
 * word "Station"; at ≥480px the control gains its full ruled phrase.
 * The phrase is the control's name either way (Station Voice law —
 * "Back to the Station" is the home control's name; "Station" is its
 * ruled short form). The brand pair at center stays a second home
 * link, as the wordmark was before this layout.
 */
export default function StationChip() {
  return (
    <Link href="/" className="station-chip" title="Back to the Station" aria-label="Back to the Station">
      <svg viewBox="0 0 24 24" className="chip-glyph" aria-hidden="true" role="presentation">
        <path
          d="M3.5 20.5v-8.7L12 4.2l8.5 7.6v8.7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M12 4.2V2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M12 2.2l3.2 0.9-3.2 0.9z" fill="#f0765b" />
        <path d="M9.2 20.5v-4.6a2.8 2.8 0 0 1 5.6 0v4.6z" fill="#f0765b" />
      </svg>
      <span className="st-short">Station</span>
      <span className="st-full">Back to the Station</span>
    </Link>
  );
}
