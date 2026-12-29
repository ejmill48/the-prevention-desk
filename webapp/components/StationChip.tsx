import Link from "next/link";

/**
 * E3 (Cadet/Header digestion, Oct 19, 2026): the header's left zone —
 * the named home control, beside the word "Station"; at ≥480px the
 * control gains its full ruled phrase. The phrase is the control's
 * name either way (Station Voice law — "Back to the Station" is the
 * home control's name; "Station" is its ruled short form). The brand
 * pair at center stays a second home link, as the wordmark was before
 * this layout.
 *
 * Lane E1 (Phase 2, Oct 20, 2026): the chip's glyph is in-product small
 * duty, which LOCKED.md Amendment 3 assigns to the locked pair's emblem
 * cuts — the bespoke station glyph is replaced by the emblem-tools cut
 * in its dark variant (paper steel, mandatory on dark grounds).
 *
 * Old-Device Purge cure (Oct 23, 2026): what was inlined here before
 * this cure was the PRE-LOCK device, pin included, and this comment's
 * earlier claim that the geometry was copied from the locked master
 * was false. The geometry below is now copied verbatim from the
 * locked master files/brand/locked-2026-10-20/emblem-tools.svg (the
 * dark edition at lock is byte-identical to it) — the only conversion
 * is JSX attribute spelling (stroke-width -> strokeWidth).
 */
export default function StationChip() {
  return (
    <Link href="/" className="station-chip" title="Back to the Station" aria-label="Back to the Station">
      <svg viewBox="0 0 240 240" className="chip-glyph" aria-hidden="true" role="presentation" focusable="false">
        <g transform="translate(-4.08,-13.02) scale(1.0515)"><g transform="translate(120 126) scale(0.52666)"><g id="HALLIGAN" transform="rotate(25)">
            <path fill="#F7F4EE" d="M -9 -170 L -14 -148 L -14 -126 L -8.5 -119 L -8.5 102 C -8.5 114 -11.5 123 -15 129.5 C -17 139 -17.6 151 -16.9 163 C -16.3 179 -14.6 190 -12.6 196.8 C -11.5 200.5 -7.8 201 -6.6 199.8 L -5.4 190 L -5.4 141.5 A 5.4 5.4 0 0 1 5.4 141.5 L 5.4 190 L 6.6 199.8 C 7.8 201 11.5 200.5 12.6 196.8 C 14.6 190 16.3 179 16.9 163 C 17.6 151 17 139 15 129.5 C 11.5 123 8.5 114 8.5 102 L 8.5 -119 L 14 -126 L 14 -148 L 9 -170 Z"/>
            <path fill="#F7F4EE" d="M 11 -158 L 11 -170 C 25 -175 46 -181 66 -187 C 50 -196.5 30 -199.5 8 -200.5 C 2 -197.5 -2 -197.5 -8 -200.5 C -30 -200 -52 -196 -66 -189 L -71 -170 C -58 -162 -36 -153 -16 -151 C -12.5 -153 -11 -155 -11 -158 Z"/>
          </g>
          <g id="AXE" transform="rotate(-25)">
            <path fill="#E39B2D" d="M 7.5 -196 C 9 -140 9.8 -60 9.3 30 C 9 80 10.2 130 12.8 162 C 14.2 176 16.8 186 15.2 195 C 13.8 202.5 -13.8 202.5 -15.2 195 C -16.8 186 -14.2 176 -12.8 162 C -10.2 130 -9 80 -9.3 30 C -9.8 -60 -9 -140 -7.5 -196 Z"/>
            <path fill="#B3271E" d="M -90 -193 C -70 -186 -50 -179 -28 -178 L 2 -186.5 L 30.5 -187 Q 32 -187 32 -185.5 L 32 -146 Q 32 -144.5 30.5 -144.5 L 2 -145.5 C -50 -152 -70 -144 -88 -137 Q -90.5 -136.8 -90.8 -138.5 Q -95 -165 -90 -193 Z"/>
            <path fill="#8C1D15" d="M -90 -193 Q -95 -165 -90.8 -138.5 L -78 -140.5 Q -82 -165 -77.5 -190.5 Z"/>
            <path fill="#E39B2D" stroke="#8C1D15" strokeWidth="3" d="M 2 -182 C 9.5 -173.5 9.5 -156.5 2 -148 C -5.5 -156.5 -5.5 -173.5 2 -182 Z"/>
          </g></g></g>
      </svg>
      <span className="st-short">Station</span>
      <span className="st-full">Back to the Station</span>
    </Link>
  );
}
