"use client";

/**
 * "Size-Up Sprint" — the worked-scene renderer. A scene is DATA
 * first, picture second (the TicScene/RedTagScene discipline):
 * the art is a schematic worked drawing in the plan register
 * (paper ground, ink lines), and the reveal's cue markers ride
 * the same stage as numbered dots — a marker names a cue the
 * reveal is walking; it never appears during the calls, so the
 * scene gives nothing away while the clock runs. The source line
 * prints on the scene's own furniture and cannot be switched off.
 */
import type { SuCue, SuSceneDef } from "@/lib/sizeup-sprint-data";

export function suParseVb(vb: string): { x: number; y: number; w: number; h: number } {
  const [x, y, w, h] = vb.split(/\s+/).map(Number);
  return { x: x || 0, y: y || 0, w: w || 400, h: h || 300 };
}

export default function SizeUpSprintScene({
  scene,
  label,
  litCues,
}: {
  scene: SuSceneDef;
  label: string;
  /** Cues to light on the stage (the reveal walk). During the
   *  calls this stays undefined — the scene renders bare. */
  litCues?: SuCue[];
}) {
  const vb = suParseVb(scene.vb);
  return (
    <div>
      <div className="labstage" style={{ aspectRatio: `${vb.w} / ${vb.h}`, position: "relative", overflow: "hidden" }}>
        <svg viewBox={scene.vb} role="img" aria-label={label} style={{ width: "100%", height: "100%" }}
          dangerouslySetInnerHTML={{ __html: scene.art }} />
        {(litCues ?? []).map((c, i) => (
          <span key={c.id} className="labhot" aria-hidden="true"
            style={{ left: `${((c.x - vb.x) / vb.w) * 100}%`, top: `${((c.y - vb.y) / vb.h) * 100}%`, position: "absolute", cursor: "default" }}>
            <span className={"labdot" + (i === litCues!.length - 1 ? " target" : " found")} />
          </span>
        ))}
      </div>
      <p className="labnote" style={{ marginTop: 2 }}>{scene.sourceLine}</p>
    </div>
  );
}
