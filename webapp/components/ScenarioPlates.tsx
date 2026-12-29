import type { ScenarioPlate } from "@/lib/intro-media";

/**
 * THE SCENARIO PLATE SEQUENCE — a photographic sequence seated
 * at a scenario's scene, in beat order (seating cure, Nov 14,
 * 2026; Division's film scoping: stills at the beats, sequenced
 * under the narration — the scene text stands on the face as
 * the sequence's full text alternative). Each plate renders at
 * the face's content measure in the estate's figure form, its
 * delivered beat name as the caption under it.
 */
export default function ScenarioPlates({ plates }: { plates: ScenarioPlate[] }) {
  return (
    <div>
      {plates.map((plate) => (
        <figure key={plate.src} style={{ margin: "0 0 16px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- data-driven plate src at content measure (width 100%), lazy/async, no intrinsic dimensions in ScenarioPlate; next/image needs width/height or fill and would change layout/URLs */}
          <img
            src={plate.src}
            alt={plate.caption}
            loading="lazy"
            decoding="async"
            style={{ width: "100%", height: "auto", display: "block", borderRadius: 8 }}
          />
          <figcaption className="labnote" style={{ marginTop: 6 }}>
            {plate.caption}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
