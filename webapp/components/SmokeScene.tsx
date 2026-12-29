"use client";

/**
 * Reading Smoke — the animated field renderer (blueprint §3,
 * Steps 1–2). A side view is DATA first, picture second: every
 * visual parameter on this stage derives from the scenario's
 * smoke-truth record through lib/smoke-core.ts's render model
 * (smokePlume / planeFraction / smokeSideOpenings) — the renderer
 * holds no attribute of its own, so a render cannot show an
 * attribute the truth record does not carry.
 *
 * The schema laws, on the face:
 *  - VELOCITY IS MOTION: the plume's rise duration and push drift
 *    ARE the truth's velocity band (SMOKE_VELOCITY), animated; the
 *    stage's data attributes carry the same numbers for machine
 *    reads. (Under prefers-reduced-motion the animation pauses —
 *    the player says so on the face: a still plume is unreadable
 *    for velocity, never "lazy.")
 *  - DENSITY IS REDUNDANTLY ENCODED: opacity PLUS edge/texture
 *    degradation (the puff stroke dash) PLUS how much of the
 *    building the static smoke body erases.
 *  - COLOR IS PALETTE-AS-DATA: the plume fills are the truth's
 *    palette entry, never brand dress.
 * Every render is a labeled simulation and carries its label on
 * its own furniture.
 */
import type { SmokeScenario } from "@/lib/smoke-core";
import { planeFraction, smokePlume, smokeSideOpenings, SMOKE_FLOOR_H, SMOKE_GROUND_Y } from "@/lib/smoke-core";
import type { SmokeSideId } from "@/lib/smoke-data";

export default function SmokeScene({
  scenario,
  side,
  label,
}: {
  scenario: SmokeScenario;
  side: SmokeSideId;
  label: string;
}) {
  const t = scenario.truth;
  const plume = smokePlume(t);
  const openings = smokeSideOpenings(scenario, side);
  const arch = scenario.archetype;
  const bx = (400 - arch.width) / 2;
  const top = SMOKE_GROUND_Y - arch.floors * SMOKE_FLOOR_H;
  const plane = planeFraction(t.neutralPlane);
  const exhaustHere = openings.filter((o) => o.role === "exhaust");
  const primary = exhaustHere[0];
  const pal = t.color;

  const sideLine = [
    `Side ${side} of the ${arch.name.toLowerCase()}`,
    exhaustHere.length
      ? `exhaust at ${exhaustHere.map((o) => `the ${o.label}`).join(", ")}`
      : "no exhaust showing on this side",
    openings.some((o) => o.role === "intake") ? "the front door is drawing air in" : null,
    plane !== null && primary ? `neutral plane ${t.neutralPlane} in the opening` : null,
  ].filter(Boolean).join(" · ");

  return (
    <figure style={{ margin: 0 }}>
      <div
        className="labstage smokestage"
        data-side={side}
        data-volume={t.volume}
        data-velocity-band={t.velocityBand}
        data-rise-ms={plume.riseMs}
        data-density={t.density}
        data-opacity={plume.opacity}
        data-color={pal}
        data-flow={t.turbulence}
        data-plane={t.neutralPlane}
      >
        <svg
          viewBox="0 0 400 300"
          role="img"
          aria-label={label}
          style={{ width: "100%", height: "100%", display: "block" }}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* ground */}
          <rect x={0} y={SMOKE_GROUND_Y} width={400} height={300 - SMOKE_GROUND_Y} fill="#1b2129" />
          {/* building body */}
          <rect x={bx} y={top} width={arch.width} height={SMOKE_GROUND_Y - top} fill="#2A3138" stroke="#4A545F" strokeWidth={2} />
          {/* roof: a gable for the houses, a parapet for the strip mall */}
          {arch.id === "stripmall" ? (
            <rect x={bx - 6} y={top - 10} width={arch.width + 12} height={10} fill="#39424C" />
          ) : (
            <path d={`M${bx - 8} ${top} L200 ${top - 34} L${bx + arch.width + 8} ${top} Z`} fill="#39424C" />
          )}
          {/* openings */}
          {openings.map((o) => (
            <g key={o.id}>
              <rect
                x={o.x} y={o.y} width={o.w} height={o.h}
                fill={o.role === "exhaust" ? "#10151A" : "#171C21"}
                stroke={o.role === "intake" ? "#8FA3B8" : "#59636E"}
                strokeWidth={o.role === "intake" ? 2 : 1.5}
                strokeDasharray={o.role === "intake" ? "5 4" : undefined}
                className={o.role === "intake" ? "smoke-inflow" : undefined}
                data-opening={o.id}
                data-role={o.role}
              />
              {o.role === "exhaust" && plane !== null && (
                <rect
                  x={o.x} y={o.y} width={o.w} height={o.h * plane}
                  fill={plume.color} opacity={Math.min(1, plume.opacity + 0.06)}
                  data-plane-band={o.id}
                />
              )}
              {o.role === "exhaust" && plane !== null && primary && o.id === primary.id && (
                <line
                  x1={o.x - 4} x2={o.x + o.w + 4}
                  y1={o.y + o.h * plane} y2={o.y + o.h * plane}
                  stroke="#E8E4D8" strokeWidth={1.5} strokeDasharray="6 4"
                  data-plane-line={o.id}
                />
              )}
            </g>
          ))}
          {/* the static smoke body — the still-frame read: how much
              of the building the smoke erases IS the density read
              when motion is unavailable. */}
          {exhaustHere.map((o) => (
            <ellipse
              key={`body-${o.id}`}
              cx={o.x + o.w / 2} cy={o.y - 16}
              rx={26 + plume.spread} ry={20 + plume.spread * 0.5}
              fill={plume.color} opacity={plume.opacity * 0.55}
              data-smoke-body={o.id}
            />
          ))}
          {/* the moving plume — velocity lives here, or nowhere */}
          {exhaustHere.flatMap((o) =>
            Array.from({ length: plume.count }, (_, i) => {
              const jitter = ((i * 37) % Math.max(1, plume.spread * 2)) - plume.spread;
              const dur = plume.riseMs * (0.85 + ((i * 13) % 30) / 100);
              return (
                <ellipse
                  key={`puff-${o.id}-${i}`}
                  cx={o.x + o.w / 2 + jitter}
                  cy={o.y - 8 - (i % 3) * 9}
                  rx={15 + (i % 3) * 5 + plume.spread * 0.35}
                  ry={11 + (i % 3) * 4}
                  fill={plume.color}
                  stroke={plume.edge}
                  strokeWidth={1.5}
                  strokeDasharray={plume.dash === "none" ? undefined : plume.dash}
                  className={"smoke-puff" + (plume.turbulent ? " churn" : "")}
                  style={{
                    animationDuration: `${dur}ms`,
                    animationDelay: `${-Math.round((plume.riseMs * i) / Math.max(1, plume.count))}ms`,
                    ["--smoke-op" as string]: plume.opacity,
                    ["--drift" as string]: `${plume.turbulent && i % 2 ? -plume.drift : plume.drift}px`,
                  }}
                  data-puff={o.id}
                />
              );
            }),
          )}
        </svg>
      </div>
      <figcaption className="smoke-furniture">
        <span><b>Simulated view</b> — rendered from this scenario&apos;s smoke-truth record; not a photograph of a real incident.</span>{" "}
        <span>{sideLine}.</span>{" "}
        <span>Velocity is the motion itself — rise cycle {(plume.riseMs / 1000).toFixed(1)}s, {t.turbulence} flow.</span>
      </figcaption>
    </figure>
  );
}
