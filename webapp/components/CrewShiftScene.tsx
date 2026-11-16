"use client";

/**
 * "The Crew Shift" — the opening-still renderer. A scene is DATA
 * first, picture second (the TicScene/RedTagScene discipline):
 * the art is a schematic worked drawing in the plan register
 * (paper ground, ink lines) that sets the shift's ground — the
 * beats themselves are text (a dispatch line, a situation), so
 * the still renders bare and gives nothing away: no marker on it
 * names a beat, a key, or the fact that doesn't fit. The source
 * line prints on the scene's own furniture and cannot be
 * switched off.
 */
import type { CsScenarioDef } from "@/lib/crewshift-data";

export function csParseVb(vb: string): { x: number; y: number; w: number; h: number } {
  const [x, y, w, h] = vb.split(/\s+/).map(Number);
  return { x: x || 0, y: y || 0, w: w || 400, h: h || 300 };
}

export default function CrewShiftScene({
  scenario,
  label,
}: {
  scenario: CsScenarioDef;
  label: string;
}) {
  const vb = csParseVb(scenario.vb);
  return (
    <div>
      <div className="labstage" style={{ aspectRatio: `${vb.w} / ${vb.h}`, position: "relative", overflow: "hidden" }}>
        <svg viewBox={scenario.vb} role="img" aria-label={label} style={{ width: "100%", height: "100%" }}
          dangerouslySetInnerHTML={{ __html: scenario.art }} />
      </div>
      <p className="labnote" style={{ marginTop: 2 }}>{scenario.sourceLine}</p>
    </div>
  );
}
