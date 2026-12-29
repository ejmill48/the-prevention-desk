import type { ReactNode } from "react";

/**
 * THE THRESHOLD BAND (Labs Hybrid — CD design of record,
 * Nov 15, 2026; Eric's HYBRID ruling). The slate band that
 * stands where estate dress crosses into an instrument
 * field: the room's name in the stamp face on Ink Slate,
 * and the room's one-line instruction beside it where the
 * face prints one. The same frame on every hybrid face —
 * no fades, no gradients. The line is always an existing
 * line of the face's own copy, relocated here by the
 * caller (moved, never copied, never new copy); where the
 * room's instruction is embedded prose rather than a
 * discrete line, the band carries the name alone.
 */
export default function ThresholdBand({
  name,
  line,
}: {
  name: ReactNode;
  line?: ReactNode;
}) {
  return (
    <div className="hyb-threshold">
      <span className="hyb-threshold-name">{name}</span>
      {line != null && <span className="hyb-threshold-line">{line}</span>}
    </div>
  );
}
