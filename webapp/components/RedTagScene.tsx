"use client";

/**
 * "The Red Tag" — the worked-scene renderer. A scene is DATA first,
 * picture second (the TicScene discipline): the art is a schematic
 * worked drawing in the plan packs' register (paper ground, ink
 * lines), and every tappable element rides a hotspot named for the
 * element itself — a name is an identity, never a verdict: which
 * element breaks the code is a state the scene never labels. The
 * source line prints on the scene's own furniture and cannot be
 * switched off.
 */
import type { RtSceneDef } from "@/lib/redtag-data";

export function rtParseVb(vb: string): { x: number; y: number; w: number; h: number } {
  const [x, y, w, h] = vb.split(/\s+/).map(Number);
  return { x: x || 0, y: y || 0, w: w || 400, h: h || 300 };
}

export default function RedTagScene({
  scene,
  foundId,
  tappedIds,
  onTap,
  label,
}: {
  scene: RtSceneDef;
  /** The violating element's id once a find has landed (its dot
   *  turns to the found state). */
  foundId?: string | null;
  tappedIds?: string[];
  onTap?: (elementId: string) => void;
  label: string;
}) {
  const vb = rtParseVb(scene.vb);
  return (
    <div>
      <div className="labstage" style={{ aspectRatio: `${vb.w} / ${vb.h}`, position: "relative", overflow: "hidden" }}>
        <svg viewBox={scene.vb} role="img" aria-label={label} style={{ width: "100%", height: "100%" }}
          dangerouslySetInnerHTML={{ __html: scene.art }} />
        {scene.elements.map((e) => {
          const isFound = foundId === e.id;
          const wasTapped = (tappedIds ?? []).includes(e.id);
          return (
            <button key={e.id} type="button" className="labhot"
              aria-label={e.name}
              style={{ left: `${((e.x - vb.x) / vb.w) * 100}%`, top: `${((e.y - vb.y) / vb.h) * 100}%`, position: "absolute" }}
              onClick={() => onTap?.(e.id)}>
              <span className={"labdot" + (isFound ? " found" : wasTapped ? " target" : "")} />
            </button>
          );
        })}
      </div>
      <p className="labnote" style={{ marginTop: 2 }}>{scene.sourceLine}</p>
    </div>
  );
}
