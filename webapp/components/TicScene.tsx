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
import { useState } from "react";
import type { TicMode, TicPalette, TicSceneDef } from "@/lib/tic-data";
import { paletteColor, transfer } from "@/lib/tic-core";

export interface TicViewBox { x: number; y: number; w: number; h: number }

/* CX3h H4: a malformed viewBox names itself malformed — parseVb
   still returns a safe box for geometry callers, but isValidVb is
   the honesty test the renderer reads, and a malformed scene meets
   words instead of a silently-defaulted field. */
export function isValidVb(vb: string): boolean {
  const parts = vb.trim().split(/\s+/).map(Number);
  return parts.length === 4 && parts.every((n) => Number.isFinite(n)) && parts[2] > 0 && parts[3] > 0;
}

export function parseVb(vb: string): TicViewBox {
  if (!isValidVb(vb)) return { x: 0, y: 0, w: 400, h: 300 };
  const [x, y, w, h] = vb.trim().split(/\s+/).map(Number);
  return { x, y, w, h };
}

function positionWords(cx: number, cy: number, box: TicViewBox): string {
  const fx = (cx - box.x) / box.w, fy = (cy - box.y) / box.h;
  return `${fx < 0.34 ? "left" : fx > 0.66 ? "right" : "centre"}, ${fy < 0.5 ? "upper" : "lower"}`;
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

  const [capture, setCapture] = useState<{ src?: string; status: "loading" | "ready" | "error" }>({
    status: "loading",
  });
  const captureStatus = !scene.captureSrc
    ? "error"
    : capture.src === scene.captureSrc
      ? capture.status
      : "loading";

  /* CX3h H4/H5: malformed viewBox and entityless field meet words. */
  if (!isValidVb(scene.vb)) {
    return (
      <figure style={{ margin: 0 }}>
        <p role="status" className="labnote">
          This scene can&apos;t be drawn — its viewBox record is malformed
          (&ldquo;{scene.vb}&rdquo;). Nothing here is a field to read; skip it and tell the Desk.
        </p>
        <figcaption className="tic-furniture"><span>{scene.sourceLine}</span></figcaption>
      </figure>
    );
  }
  if (!scene.entities || scene.entities.length === 0) {
    return (
      <figure style={{ margin: 0 }}>
        <p role="status" className="labnote">
          This scene has no elements to read — its entity record is empty.
          Nothing here is a field to judge; skip it and tell the Desk.
        </p>
        <figcaption className="tic-furniture"><span>{scene.sourceLine}</span></figcaption>
      </figure>
    );
  }

  if (scene.render === "capture") {
    /* CX3h successor: capture branch carries the field branch's
       bounds guard — an out-of-window or coordinate-less hotspot is
       never enabled/exposed after the image resolves, and the
       inaccessible tally counts both kinds (out-of-window +
       coordinate-less), not coordinate-less alone. */
    const inWindow = (e: (typeof scene.entities)[number]) =>
      e.cx !== undefined && e.cy !== undefined &&
      Number.isFinite(e.cx) && Number.isFinite(e.cy) &&
      (e.cx as number) >= box.x && (e.cx as number) <= box.x + box.w &&
      (e.cy as number) >= box.y && (e.cy as number) <= box.y + box.h;
    const tappable = scene.entities.filter((e) => e.tap && inWindow(e));
    const untappable = scene.entities.filter((e) => e.tap && !inWindow(e));
    return (
      <figure style={{ margin: 0 }}>
        {/* CX3h H6: loading + error faces; hotspots stay inert until
            the raster resolves, and the caption never claims a
            capture it cannot show. */}
        {captureStatus === "loading" && (
          <p role="status" className="labnote">Capture loading — hotspots open when the image arrives.</p>
        )}
        {captureStatus === "error" && (
          <p role="alert" className="labnote">
            This capture couldn&apos;t load, so there&apos;s no image to read and its
            hotspots stay closed. Refresh to try again, or skip this scene and tell the Desk.
          </p>
        )}
        <div className="labstage ticstage" style={{ aspectRatio: `${box.w} / ${box.h}` }}>
          {scene.captureSrc && captureStatus !== "error" && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={scene.captureSrc} alt={label}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              decoding="async"
              onLoad={() => setCapture({ src: scene.captureSrc, status: "ready" })}
              onError={() => setCapture({ src: scene.captureSrc, status: "error" })}
            />
          )}
          {tappable.map((e, i) => (
            <button
              key={e.id} type="button" className="labhot"
              aria-label={`Scene element ${i + 1} of ${tappable.length} (${positionWords(e.cx as number, e.cy as number, box)}) — tap to judge`}
              aria-pressed={Boolean(foundIds?.includes(e.id) || selectedId === e.id)}
              disabled={captureStatus !== "ready"}
              style={{ left: `${(((e.cx as number) - box.x) / box.w) * 100}%`, top: `${(((e.cy as number) - box.y) / box.h) * 100}%` }}
              onClick={() => onTap?.(e.id)}
            >
              <span className={"labdot" + (foundIds?.includes(e.id) ? " found" : "")} />
            </button>
          ))}
        </div>
        {untappable.length > 0 && (
          <p role="status" className="labnote">
            {untappable.length} tappable element{untappable.length === 1 ? " is" : "s are"} outside the
            current view or has no recorded tap position, and can&apos;t be tapped here.
          </p>
        )}
        <figcaption className="tic-furniture">
          <span>{captureStatus === "ready" ? "Real capture — palette and mode as captured." : captureStatus === "loading" ? "Capture loading." : "Capture unavailable."}</span>{" "}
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
          aria-label={`${label}. Simulated thermal field, ${mode} sensitivity, ${palette} palette, ${scene.entities.filter((e) => e.role !== "layer").length} rendered shapes${layerHeight > 0 ? ", heat layer band across the top" : ""}.`}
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
        {scene.entities.filter((e) => e.tap && e.cx !== undefined && e.cy !== undefined &&
          (e.cx as number) >= box.x && (e.cx as number) <= box.x + box.w &&
          (e.cy as number) >= box.y && (e.cy as number) <= box.y + box.h).map((e, i, shown) => {
          const cx = e.cx as number; const cy = e.cy as number;
          return (
            <button
              key={e.id} type="button" className="labhot"
              aria-label={`Scene element ${i + 1} of ${shown.length} (${positionWords(cx, cy, box)}) — tap to judge`}
              aria-pressed={Boolean(foundIds?.includes(e.id) || selectedId === e.id)}
              style={{ left: `${((cx - box.x) / box.w) * 100}%`, top: `${((cy - box.y) / box.h) * 100}%` }}
              onClick={() => onTap?.(e.id)}
            >
              <span className={"labdot" + (foundIds?.includes(e.id) ? " found" : "")} />
            </button>
          );
        })}
      </div>
      {(() => {
        const hidden = scene.entities.filter((e) => e.tap &&
          (e.cx === undefined || e.cy === undefined ||
            (e.cx as number) < box.x || (e.cx as number) > box.x + box.w ||
            (e.cy as number) < box.y || (e.cy as number) > box.y + box.h)).length;
        return hidden > 0 ? (
          <p role="status" className="labnote">
            {hidden} tappable element{hidden === 1 ? " is" : "s are"} outside the
            current view or has no recorded tap position, and can&apos;t be tapped here.
          </p>
        ) : null;
      })()}
      <figcaption className="tic-furniture">
        <span><b>Simulated view</b> — rendered from the scene&apos;s intensity field; not a camera capture.</span>{" "}
        <span>{scene.sourceLine}</span>{" "}
        <span>Mode: {mode === "high" ? "High sensitivity" : "Low sensitivity"} · Palette: {palette} (display choice — the data does not change).</span>
      </figcaption>
    </figure>
  );
}
