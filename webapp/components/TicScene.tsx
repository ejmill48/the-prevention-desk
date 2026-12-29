"use client";

/**
 * "Read the Imager" — the thermal renderer (blueprint §7.2, Option B).
 * A scene is DATA first, picture second: this component renders a
 * scene's intensity field through the active mode's transfer function
 * and the active palette. Both sensitivity modes derive from the one
 * field at render time, so a mode pair is same-scene by construction.
 * Every field render is a SIMULATION and carries its label + source
 * line on its own furniture — the label is not palette- or
 * mode-dependent and cannot be switched off.
 *
 * Capture scenes (render === "capture", READ IT guests only) render
 * the raster as-is: a capture's original palette and mode are part of
 * its teaching content and are never re-mapped here — the mode/palette
 * controls do not apply to a capture, and the player never seats one
 * inside PICK YOUR MODE or THE SWEEP.
 */
import type { TicMode, TicPalette, TicSceneDef } from "@/lib/tic-data";
import { paletteColor, transfer } from "@/lib/tic-core";

export interface TicViewBox { x: number; y: number; w: number; h: number }

export function parseVb(vb: string): TicViewBox {
  const [x, y, w, h] = vb.split(/\s+/).map(Number);
  return { x: x || 0, y: y || 0, w: w || 400, h: h || 300 };
}

export default function TicScene({
  scene,
  mode,
  palette,
  layerFrac,
  panBox,
  foundIds,
  selectedId,
  onTap,
  label,
}: {
  scene: TicSceneDef;
  mode: TicMode;
  palette: TicPalette;
  /** THE SWEEP's dropping layer: fraction of scene height the layer
   *  band occupies from the top (clock-driven by the player). */
  layerFrac?: number;
  /** Pan window for THE SWEEP; defaults to the scene's full viewBox. */
  panBox?: TicViewBox;
  foundIds?: string[];
  selectedId?: string | null;
  onTap?: (entityId: string) => void;
  label: string;
}) {
  const full = parseVb(scene.vb);
  const box = panBox ?? full;

  if (scene.render === "capture") {
    return (
      <figure style={{ margin: 0 }}>
        <div className="labstage ticstage" style={{ aspectRatio: `${box.w} / ${box.h}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={scene.captureSrc} alt={label} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} decoding="async" />
          {scene.entities.filter((e) => e.tap && e.cx !== undefined && e.cy !== undefined).map((e) => (
            <button
              key={e.id} type="button" className="labhot" aria-label={e.id}
              style={{ left: `${(((e.cx as number) - box.x) / box.w) * 100}%`, top: `${(((e.cy as number) - box.y) / box.h) * 100}%` }}
              onClick={() => onTap?.(e.id)}
            >
              <span className={"labdot" + (foundIds?.includes(e.id) ? " found" : "")} />
            </button>
          ))}
        </div>
        <figcaption className="tic-furniture">
          <span>Real capture — palette and mode as captured.</span>{" "}
          <span>{scene.sourceLine}</span>
        </figcaption>
      </figure>
    );
  }

  /* The layer entity's own shape is a marker only — the band is drawn
   * from the scene's clock state so its height is data, not art. */
  const layerEntity = scene.entities.find((e) => e.role === "layer");
  const layerHeight = layerFrac !== undefined
    ? layerFrac * full.h
    : layerEntity
      ? (() => { const m = /V(\d+(?:\.\d+)?)/.exec(layerEntity.shape); return m ? Number(m[1]) : 0; })()
      : 0;
  const layerIntensity = layerEntity?.intensity ?? 0.7;

  return (
    <figure style={{ margin: 0 }}>
      <div className="labstage ticstage" style={{ aspectRatio: `${box.w} / ${box.h}` }} data-mode={mode} data-palette={palette}>
        <svg
          viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
          role="img"
          aria-label={label}
          style={{ width: "100%", height: "100%", display: "block" }}
          preserveAspectRatio="xMidYMid slice"
        >
          {scene.entities.filter((e) => e.role !== "layer").map((e) => {
            const rendered = transfer(e.intensity, mode);
            return (
              <path
                key={e.id}
                d={e.shape}
                fill={paletteColor(rendered, palette)}
                data-entity={e.id}
                data-intensity={e.intensity}
                data-rendered={rendered.toFixed(3)}
                stroke={selectedId === e.id ? "#B3271E" : "none"}
                strokeWidth={selectedId === e.id ? 3 : 0}
              />
            );
          })}
          {layerHeight > 0 && (
            <rect
              x={full.x} y={full.y} width={full.w} height={layerHeight}
              fill={paletteColor(transfer(layerIntensity, mode), palette)}
              data-entity="__layer-band"
              data-rendered={transfer(layerIntensity, mode).toFixed(3)}
            />
          )}
        </svg>
        {scene.entities.filter((e) => e.tap && e.cx !== undefined && e.cy !== undefined).map((e) => {
          const cx = e.cx as number; const cy = e.cy as number;
          if (cx < box.x || cx > box.x + box.w || cy < box.y || cy > box.y + box.h) return null;
          return (
            <button
              key={e.id} type="button" className="labhot"
              aria-label={`Scene element — tap to judge (${e.id})`}
              style={{ left: `${((cx - box.x) / box.w) * 100}%`, top: `${((cy - box.y) / box.h) * 100}%` }}
              onClick={() => onTap?.(e.id)}
            >
              <span className={"labdot" + (foundIds?.includes(e.id) ? " found" : "")} />
            </button>
          );
        })}
      </div>
      <figcaption className="tic-furniture">
        <span><b>Simulated view</b> — rendered from the scene&apos;s intensity field; not a camera capture.</span>{" "}
        <span>{scene.sourceLine}</span>{" "}
        <span>Mode: {mode === "high" ? "High sensitivity" : "Low sensitivity"} · Palette: {palette} (display choice — the data does not change).</span>
      </figcaption>
    </figure>
  );
}
