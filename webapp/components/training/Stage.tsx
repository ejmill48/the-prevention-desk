"use client";
/**
 * Training Library — P-0 ENGINE: the stage. Renders a population's
 * art (a photograph of Eric's, or a drawn artifact as inline SVG) and
 * overlays hotspot buttons positioned by fraction coordinates, so the
 * same population survives any plate seated under it.
 */
import type { ReactNode } from "react";
import type { StageArt } from "@/lib/training/types";

export function StageArtView({ art, children, onStageTap }: {
  art: StageArt;
  children?: ReactNode;
  onStageTap?: () => void;
}) {
  /* Letterbox mapping (StageArt.sizing): when svg art declares a view
     box whose aspect differs from the asset's geometric box, the art
     renders inside a contain-fit wrapper whose aspect is the VIEW
     BOX's, and the hotspot children overlay THAT wrapper — so the
     population's fraction coordinates keep mapping onto the view box
     exactly, instead of onto the letterboxed stage. */
  const vbParts = art.kind === "svg" && art.sizing && art.vb
    ? art.vb.split(/\s+/).map(Number)
    : null;
  if (vbParts && vbParts.length === 4 && vbParts[2] > 0 && vbParts[3] > 0) {
    return (
      <div className="tl-stage" onClick={onStageTap}>
        <div style={{ position: "relative", width: "100%", aspectRatio: `${vbParts[2]} / ${vbParts[3]}` }}>
          <svg viewBox={art.vb} role="img" aria-label={art.alt} className="tl-stage-art"
            style={{ width: "100%", height: "100%" }}
            preserveAspectRatio="xMidYMid meet"
            dangerouslySetInnerHTML={{ __html: art.ref }} />
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className="tl-stage" onClick={onStageTap}>
      {art.kind === "image"
        /* Plates are population-supplied art served at native aspect
           from public/; next/image would re-pipeline the seated asset
           the fraction-coordinate hotspots are keyed to. */
        /* eslint-disable-next-line @next/next/no-img-element */
        ? <img src={art.ref} alt={art.alt} className="tl-stage-art" draggable={false} />
        : <svg viewBox={art.vb} role="img" aria-label={art.alt} className="tl-stage-art" dangerouslySetInnerHTML={{ __html: art.ref }} />}
      {children}
    </div>
  );
}

export function HotspotButton({ x, y, label, state, onPress, onDropLabel }: {
  x: number;
  y: number;
  label: string;
  state?: "idle" | "found" | "asked";
  onPress: () => void;
  /** Drag-and-drop placement: receives the dragged label's id. */
  onDropLabel?: (labelId: string) => void;
}) {
  return (
    <button type="button" className={"tl-hot" + (state && state !== "idle" ? " tl-hot-" + state : "")}
      style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
      aria-label={label}
      onClick={(e) => { e.stopPropagation(); onPress(); }}
      onDragOver={onDropLabel ? (e) => e.preventDefault() : undefined}
      onDrop={onDropLabel ? (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = e.dataTransfer.getData("text/plain");
        if (id) onDropLabel(id);
      } : undefined}>
      <span className="tl-dot" />
    </button>
  );
}
