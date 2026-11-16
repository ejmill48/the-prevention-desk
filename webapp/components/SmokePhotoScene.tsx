"use client";

/**
 * Reading Smoke — the PHOTOGRAPHIC renderer (the rebuild; CD's
 * plume specification, Nov 11, 2026). A base plate is a clear-
 * condition photograph; every wisp of smoke on it derives from
 * the scenario's smoke-truth record through lib/smoke-core.ts's
 * smokePhotoPlume() — the renderer holds no attribute of its own,
 * so a render can never show an attribute the truth record does
 * not carry. Records seat from lib/smoke-data.ts's SMOKE_SET —
 * the Step 5 stock, loaded Nov 12, 2026 behind Eric's
 * per-archetype pass (lib/smoke-data-step5-staged.ts stands in
 * place as the provenance copy).
 * THE BANKING RE-KEY (Division's conform rider, Nov 12, 2026):
 * the staged records carried a record-level `banking` flag, and
 * this renderer's two banked-pane behaviors — the glass layer's
 * creep, and the exclusion from the dense-glass cure branch —
 * keyed on it through the proof arms. The flag does not enter
 * the served type; both behaviors now derive from the truth's
 * own fields via lib/smoke-core.ts's smokePhotoBankedPane()
 * (low plane · glass exhaust · empty intake), which the smoke
 * audit proves selects exactly the records the flag marked —
 * the rendered result is unchanged.
 *
 * The spec's laws, on the face:
 *  - THE PLUME IS RENDERED FROM THE TRUTH RECORD, never decorated
 *    onto the plate: anchors at the record's openings · volume as
 *    cross-section relative to the opening · density as opacity
 *    PLUS edge degradation PLUS internal-detail loss (the
 *    widening gradient core), never color alone · color is the
 *    record's palette, in the plume only — the base plate stays
 *    true.
 *  - VELOCITY IS MOTION: the puff rise duration, rise distance,
 *    and drift ARE the truth's velocity band (animated); a graded
 *    velocity read is never answerable from a frozen frame. Under
 *    prefers-reduced-motion the animation pauses — a still plume
 *    is unreadable for velocity, never "lazy."
 *  - GEOMETRY LAW (CD's Base 1 anchor qualification): plume size
 *    and rise derive from truth + anchor only, never from the
 *    headroom above the anchor — a plume whose rise crosses the
 *    frame top exits at full cross-section; the stage clips it.
 *  - NEUTRAL PLANE + BANKING read where the record carries them:
 *    smoke behind glazing fills the pane from its top to the
 *    plane's depth (planeFraction, the drawn kind's own table),
 *    and a banking record's layer creeps down inside the pane.
 *  - ONE GRADIENT PER RECORD: every puff and body fills with the
 *    record's radial gradient — a solid core out to coreFrac,
 *    then falloff to transparent. The falloff IS density's
 *    texture channel (core widens as density climbs: wisp →
 *    mass), it is soft-edged at every band like real smoke, and
 *    it rasters free — animated SVG filters stall headless
 *    capture and add nothing a gradient doesn't say better. The
 *    one surviving filter is the static stain halo's blur.
 * TEXTURE CURE ROUND (CD's motion gate read, Nov 11, 2026 —
 * GATE NOT CLOSED; strike one for the puff-disc form, cured not
 * retired): wherever the passed construction let a puff resolve
 * as a discrete disc, the construction changes — selected by
 * SIGNATURE, not by record id, so the cure engages exactly where
 * the failure lives and the bands CD passed (S1-A · S2-A · S3-A ·
 * the ridge proof) keep the construction she passed, byte for
 * byte:
 *  - DENSE TURBULENT plumes (turbulence at density 3): one
 *    eroded mass — a tapered body path per anchor spanning the
 *    full rise, puffs re-filled with a CORELESS soft gradient
 *    (no solid plateau, so no dark core can read as an eyeball),
 *    and the whole anchor field passed through a static
 *    turbulence-displacement filter that breaks every circular
 *    silhouette into billow. The bodies lay wide and thin so
 *    they merge into ONE field (never a row of pillars), and
 *    flat roll bands cross the field's grain — a turbulent
 *    column rolls horizontally. The filter is static; the
 *    motion stays the puffs' own.
 *  - POINT-ANCHOR LAMINAR streams (a laminar anchor no wider
 *    than a puff is long): a continuous STREAM BODY — a tapered,
 *    edge-eroded ribbon along the rise under a lighter
 *    displacement — so the stream exists as one flow in every
 *    frozen frame; the puffs ride it subordinated (smaller,
 *    coreless) as motion texture only, never as the stream.
 *  - CONTAINED DENSE GLASS (no plane showing, density ≥ 2, not
 *    banked): the pane gains internal variation — blurred
 *    billow mottling inside the clip, a diagonal sheen, a grimy
 *    perimeter — so it reads as smoke BEHIND glass, not a flat
 *    blackout fill; and the stain is rebuilt concentrated: a
 *    tight halo at the pane's edges plus leak streaks above it,
 *    at a blur the eye can resolve (the passed stain spread its
 *    12-unit margin under a 14-unit blur and vanished).
 * F-1 PERCEPTIBILITY FLOOR (QA's play-through decision, Nov 11,
 * 2026 — S1-A's wisp probe-proven moving yet NOT PERCEPTIBLE live
 * at display width: light-grey at the density-0 opacity over
 * light siding and sky changes too few levels for a cold eye to
 * find it, and the record's teaching point is its presence): a
 * density-0 laminar exhaust gains a standing WISP BODY at its
 * anchor — CD's specified form for the floor: continuous, faint,
 * built in the cured texture family (a tapered body in the
 * record's own gradient, a shaded underlay and soft rim in the
 * palette's own edge tone, the whole under the light edge
 * erosion), present in every frame at minimum scale, carrying
 * the passed puff motion on it. The floor is PRESENTATION only:
 * the palette does not move, no truth field, anchor, or table
 * moves, and every figure derives from the photo model's own
 * derivations (the body's span is the truth's rise; its width a
 * fraction of the anchor's). The two-sided test it is built
 * against: a cold read at display width FINDS the smoke at the
 * window, and the low-band read survives — small, thin, lazy,
 * never a band up. The signature is density 0 laminar — the
 * schema's thinnest exhaust — and in this tranche it engages
 * S1-A alone; the stream branch's standing body is its own
 * floor and takes nothing from this one.
 * The composite is a labeled simulation and carries its label on
 * its own furniture: the base is a photograph of a structure, the
 * smoke is rendered — it is not a photograph of an incident.
 */
import { useId } from "react";
import { planeFraction, smokePhotoBankedPane, smokePhotoPlume } from "@/lib/smoke-core";
import { SMOKE_PALETTES, type SmokeServedPhotoRecord } from "@/lib/smoke-data";
import type { SmokePhotoPlate } from "@/lib/smoke-data-step5-staged";

/* The stage is the plate's own frame: 1500×1000 viewBox units over
 * a 1920×1280 (3:2) plate — anchor fractions map x→×1500, y→×1000. */
const VB_W = 1500;
const VB_H = 1000;
const X = (f: number) => f * VB_W;
const Y = (f: number) => f * VB_H;

/* A tapered, gently meandering body along a plume's rise — the
 * standing mass (turbulent) or stream (laminar point anchor) the
 * texture cure round adds. Centerline drifts with the band; the
 * width grows base → top by the caller's factors; the cap and the
 * base close in shallow bows. Geometry derives from the anchor +
 * the truth's rise/drift only — never from headroom. */
function bodyPath(
  cx: number, baseY: number, topY: number,
  wBase: number, wTop: number, drift: number,
): string {
  const h = baseY - topY;
  const y1 = baseY - h * 0.33;
  const y2 = baseY - h * 0.66;
  const lx = (t: number, w: number) => cx + drift * t - w / 2;
  const rx = (t: number, w: number) => cx + drift * t + w / 2;
  const w1 = wBase + (wTop - wBase) * 0.33;
  const w2 = wBase + (wTop - wBase) * 0.66;
  return [
    `M ${lx(0, wBase)} ${baseY}`,
    `C ${lx(0.33, w1) - 6} ${y1}, ${lx(0.66, w2) + 8} ${y2}, ${lx(1, wTop)} ${topY}`,
    `Q ${cx + drift} ${topY - Math.min(26, wTop * 0.22)}, ${rx(1, wTop)} ${topY}`,
    `C ${rx(0.66, w2) - 8} ${y2}, ${rx(0.33, w1) + 6} ${y1}, ${rx(0, wBase)} ${baseY}`,
    `Q ${cx} ${baseY + 10}, ${lx(0, wBase)} ${baseY}`,
    "Z",
  ].join(" ");
}

export default function SmokePhotoScene({
  record,
  plate,
  label,
}: {
  record: SmokeServedPhotoRecord;
  plate: SmokePhotoPlate;
  label: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const t = record.truth;
  const pp = smokePhotoPlume(t);
  const p = pp.base;
  const pal = SMOKE_PALETTES[t.color];
  const plane = planeFraction(t.neutralPlane);
  const shown = record.anchors.filter((a) => t.exhaust.includes(a.id));
  const plumeAnchors = shown.filter((a) => a.render === "plume");
  const glassAnchors = shown.filter((a) => a.render === "glass");
  const blur = 4 + pp.textureLoss * 10;
  /* Texture cure round — the signature selection (see header):
   * dense turbulent plumes render as one eroded mass; laminar
   * point anchors (≤ 60 viewBox units wide — narrower than the
   * puff spacing along their rise) gain a stream body; contained
   * dense glass (no plane showing, not banked) gains internal
   * variation + the rebuilt stain. Every other signature keeps
   * the passed construction. */
  const cureTurbulent = p.turbulent && t.density >= 3;
  /* The banked pane, re-keyed to the truth's own fields (see
   * header): a low neutral plane at a glass exhaust with no
   * intake — smokePhotoBankedPane carries the derivation. */
  const banked = smokePhotoBankedPane(t, glassAnchors.length > 0);
  const cureGlass = plane === null && t.density >= 2 && !banked;
  const cureStreamAnchor = (aw: number) => !p.turbulent && aw <= 60;
  /* F-1 perceptibility floor — the density-0 laminar signature
   * (see header): the thinnest exhaust the schema keys, whose
   * passed construction renders below cold perceptibility on a
   * light plate. Engages in the passed-construction branch only;
   * the cured branches keep their own standing bodies. */
  const cureWispFloor = t.density === 0 && !p.turbulent;
  /* The cured mass's field extent (its interior-variation
   * billows place against it): the anchor centers' span, the
   * lowest anchor top as the field's base, the truth's rise
   * above it. */
  const massField = plumeAnchors.length
    ? (() => {
        const cs = plumeAnchors.map((a) => X(a.x) + X(a.w) / 2);
        const baseY = Math.max(...plumeAnchors.map((a) => Y(a.y)));
        return {
          cx: (Math.min(...cs) + Math.max(...cs)) / 2,
          spanW: Math.max(...cs) - Math.min(...cs),
          baseY,
          span: pp.riseMille * (VB_H / 1000),
        };
      })()
    : null;

  const issueLine = shown.length
    ? shown.map((a) => a.label).join(" · ")
    : "no smoke showing";

  return (
    <figure style={{ margin: 0 }}>
      <div
        className="labstage smokephotostage"
        data-record={record.id}
        data-plate={plate.id}
        data-volume={t.volume}
        data-velocity-band={t.velocityBand}
        data-rise-ms={p.riseMs}
        data-rise-mille={pp.riseMille}
        data-density={t.density}
        data-opacity={p.opacity}
        data-color={t.color}
        data-flow={t.turbulence}
        data-plane={t.neutralPlane}
        style={{ position: "relative" }}
      >
        <img
          src={plate.src}
          alt={label}
          style={{ width: "100%", height: "auto", display: "block" }}
        />
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          role="img"
          aria-label={label}
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
        >
          <defs>
            <filter id={`spb-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={blur} />
            </filter>
            {/* texture cure defs — a tight blur (the stain rebuild
                and the glass mottling resolve at 5, not 14), and
                two static turbulence-displacement erosions: the
                dense strength for the turbulent mass, the light
                strength for a laminar stream's edges. Static
                fields — shapes move through them; the fields
                themselves never animate. */}
            <filter id={`spf-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={5} />
            </filter>
            <filter id={`spd-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
              <feTurbulence type="fractalNoise" baseFrequency="0.008 0.013" numOctaves={3} seed={7} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale={40} xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <filter id={`spd2-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
              <feTurbulence type="fractalNoise" baseFrequency="0.02 0.014" numOctaves={2} seed={11} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale={14} xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <radialGradient id={`spg-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={p.color} stopOpacity={1} />
              <stop offset={`${Math.round(pp.coreFrac * 100)}%`} stopColor={p.color} stopOpacity={0.92} />
              <stop offset="100%" stopColor={p.color} stopOpacity={0} />
            </radialGradient>
            {/* the cured puffs' fill: CORELESS — density falls
                from the center with no solid plateau, so no puff
                can present a dark core inside a lighter halo. */}
            <radialGradient id={`spg2-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={p.color} stopOpacity={0.8} />
              <stop offset="45%" stopColor={p.color} stopOpacity={0.5} />
              <stop offset="75%" stopColor={p.color} stopOpacity={0.2} />
              <stop offset="100%" stopColor={p.color} stopOpacity={0} />
            </radialGradient>
            {/* a body/stream's fill: densest at its base (the
                issue), thinning as the flow rises and dissipates. */}
            <linearGradient id={`sps-${uid}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor={p.color} stopOpacity={0.95} />
              <stop offset="55%" stopColor={p.color} stopOpacity={0.6} />
              <stop offset="100%" stopColor={p.color} stopOpacity={0.1} />
            </linearGradient>
            {/* the turbulent MASS's body fill: a volume-3,
                density-3 column stays a mass to the top of its
                rise — its dissipation is the puffs' business,
                not the body's. */}
            <linearGradient id={`sps2-${uid}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor={p.color} stopOpacity={0.95} />
              <stop offset="55%" stopColor={p.color} stopOpacity={0.82} />
              <stop offset="100%" stopColor={p.color} stopOpacity={0.55} />
            </linearGradient>
            {/* the mass's puff fill: softer than the stream's —
                inside a standing mass a puff is texture only,
                its center barely denser than its edge. */}
            <radialGradient id={`spg3-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={p.color} stopOpacity={0.62} />
              <stop offset="45%" stopColor={p.color} stopOpacity={0.4} />
              <stop offset="75%" stopColor={p.color} stopOpacity={0.16} />
              <stop offset="100%" stopColor={p.color} stopOpacity={0} />
            </radialGradient>
            {/* the mass-variation billows' fills: the palette's
                edge tone gone soft, and a light-catch white gone
                soft — both coreless, like the puffs they vary. */}
            <radialGradient id={`spg4-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={pal.edge} stopOpacity={0.85} />
              <stop offset="55%" stopColor={pal.edge} stopOpacity={0.45} />
              <stop offset="100%" stopColor={pal.edge} stopOpacity={0} />
            </radialGradient>
            <radialGradient id={`spg5-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.6} />
              <stop offset="55%" stopColor="#FFFFFF" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </radialGradient>
            {/* the cured pane's sheen: light catches the glass
                diagonally, it does not wash it flat. */}
            <linearGradient id={`sgs-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.18} />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.05} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </linearGradient>
            {/* the glazing layer's shading: near-full at the top,
                easing toward the plane — smoke behind glass is not
                a flat decal; and its feather: the layer's bottom
                edge dissolves over ~20 units instead of ruling a
                hard line across the pane. */}
            <linearGradient id={`sgl-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.core} stopOpacity={1} />
              <stop offset="75%" stopColor={pal.core} stopOpacity={0.93} />
              <stop offset="100%" stopColor={pal.core} stopOpacity={0.8} />
            </linearGradient>
            <linearGradient id={`sgf-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.core} stopOpacity={0.85} />
              <stop offset="100%" stopColor={pal.core} stopOpacity={0} />
            </linearGradient>
            {glassAnchors.map((a) => (
              <clipPath key={a.id} id={`spc-${uid}-${a.id}`}>
                <rect x={X(a.x)} y={Y(a.y)} width={X(a.w)} height={Y(a.h)} />
              </clipPath>
            ))}
          </defs>

          {/* smoke inside the glazing — the neutral plane and the
              banking read live here, behind the glass */}
          {glassAnchors.map((a) => {
            const gx = X(a.x), gy = Y(a.y), gw = X(a.w), gh = Y(a.h);
            /* The layer's depth: the plane's own fraction where a
             * plane shows; where none shows, contained smoke at
             * density ≥ 2 fills the pane whole (nothing reads
             * behind it — the density read), thinner smoke the
             * upper half. */
            const frac = plane ?? (t.density >= 2 ? 1 : 0.55);
            const layerH = gh * frac;
            const cls = banked ? "smoke-photo-bank" : t.velocityBand === 0 && t.density >= 2 ? "smoke-photo-pulse" : undefined;
            return (
              <g key={a.id}>
                {a.stain && (cureGlass ? (
                  /* the rebuilt stain (F-3 cure): concentrated, at
                     a blur the eye resolves — a tight halo hugging
                     the pane's edges, plus leak streaks rising
                     above its top edge where smoke under pressure
                     works out and soils the surround. */
                  <g key={`stain-${a.id}`}>
                    <rect
                      x={gx - 12} y={gy - 12} width={gw + 24} height={gh + 24}
                      fill={pal.edge} opacity={0.62} filter={`url(#spf-${uid})`}
                      data-stain={a.id}
                    />
                    {[0.12, 0.45, 0.72].map((f) => (
                      <rect
                        key={f}
                        x={gx + gw * f} y={gy - 46} width={gw * 0.16} height={48}
                        fill={pal.core} opacity={0.42} filter={`url(#spf-${uid})`}
                        data-stain-streak={a.id}
                      />
                    ))}
                  </g>
                ) : (
                  <rect
                    x={gx - 12} y={gy - 12} width={gw + 24} height={gh + 24}
                    fill={pal.edge} opacity={0.38} filter={`url(#spb-${uid})`}
                    data-stain={a.id}
                  />
                ))}
                <g clipPath={`url(#spc-${uid}-${a.id})`}>
                  <g
                    className={cls}
                    style={cls === "smoke-photo-pulse" ? {
                      ["--pulse-lo" as string]: Math.max(0, p.opacity - 0.1),
                      ["--pulse-hi" as string]: Math.min(1, p.opacity + 0.03),
                    } : undefined}
                  >
                    <rect
                      x={gx} y={gy - 36} width={gw} height={layerH + 36}
                      fill={`url(#sgl-${uid})`} opacity={Math.min(1, p.opacity + 0.1)}
                      data-glass-layer={a.id}
                      data-plane-frac={frac}
                    />
                    <rect
                      x={gx} y={gy + layerH - 2} width={gw} height={20}
                      fill={`url(#sgf-${uid})`} opacity={Math.min(1, p.opacity + 0.1)}
                      data-glass-feather={a.id}
                    />
                    {cureGlass && (
                      /* internal variation (F-3 cure): blurred
                         billow mottling inside the contained mass
                         — darker billows, a lighter catch where
                         light gets in — so the pane carries depth
                         instead of a flat fill. It rides inside
                         the pulse group: the whole mass breathes. */
                      <g data-glass-mottle={a.id}>
                        {[
                          { fx: 0.3, fy: 0.36, rx: 0.34, ry: 0.52, fill: pal.edge, op: 0.44 },
                          { fx: 0.68, fy: 0.58, rx: 0.38, ry: 0.55, fill: pal.edge, op: 0.36 },
                          { fx: 0.52, fy: 0.3, rx: 0.3, ry: 0.42, fill: pal.core, op: 0.4 },
                          { fx: 0.45, fy: 0.78, rx: 0.3, ry: 0.34, fill: pal.edge, op: 0.3 },
                          { fx: 0.22, fy: 0.62, rx: 0.26, ry: 0.4, fill: "#FFFFFF", op: 0.07 },
                          { fx: 0.8, fy: 0.3, rx: 0.22, ry: 0.38, fill: "#FFFFFF", op: 0.05 },
                        ].map((m, mi) => (
                          <ellipse
                            key={mi}
                            cx={gx + gw * m.fx} cy={gy + gh * m.fy}
                            rx={gw * m.rx} ry={gh * m.ry}
                            fill={m.fill} opacity={m.op} filter={`url(#spf-${uid})`}
                          />
                        ))}
                      </g>
                    )}
                  </g>
                  {/* the glass sheen stands over the layer — the
                      smoke reads as BEHIND the pane. The cured
                      pane's sheen runs diagonal (light catches a
                      corner, not a wash), and a grimy perimeter
                      stands inside its edges. */}
                  {cureGlass ? (
                    <>
                      <rect x={gx} y={gy} width={gw} height={gh} fill={`url(#sgs-${uid})`} />
                      <rect
                        x={gx + 2} y={gy + 2} width={gw - 4} height={gh - 4}
                        fill="none" stroke={pal.edge} strokeWidth={9} opacity={0.5}
                        filter={`url(#spf-${uid})`} data-glass-grime={a.id}
                      />
                    </>
                  ) : (
                    <rect x={gx} y={gy} width={gw} height={gh} fill="#FFFFFF" opacity={0.07} />
                  )}
                </g>
                {plane !== null && (
                  <line
                    x1={gx - 6} x2={gx + gw + 6}
                    y1={gy + layerH} y2={gy + layerH}
                    stroke="#E8E4D8" strokeWidth={2.5} strokeDasharray="14 9"
                    data-plane-line={a.id}
                  />
                )}
              </g>
            );
          })}

          {/* the plume at each issuing anchor — the static body
              and the moving puffs share the record's one gradient,
              so the mass reads as continuous smoke. The body is
              how much of the structure the smoke erases (the
              density read when motion is unavailable); the puffs
              carry velocity — rise cycle, rise distance, drift —
              or the read does not exist.
              Origins: a narrow anchor issues from its center; a
              wide one (eave · garage door) spreads its puffs along
              its top edge — a wide SOURCE, not a balloon. Puff
              travel derives from the truth alone (the geometry
              law): --rise is the band's full travel even when the
              anchor sits near the frame top. */}
          {/* TEXTURE CURE — the dense turbulent mass: one eroded
              body, not a field of sprites. Per anchor, a tapered
              body path spans the full rise (the column EXISTS in
              every frozen frame); the coreless puffs ride inside
              a static displacement field that breaks every
              circular silhouette into billow, so no puff can
              resolve as a discrete disc — at the column head,
              over the gable, anywhere. */}
          {cureTurbulent && (
            <g filter={`url(#spd-${uid})`} data-cured-mass="turbulent">
              {plumeAnchors.map((a, ai) => {
                const aw = X(a.w);
                const bodyRx = Math.min(aw, 130) * pp.widthFactor * 0.55 + 26;
                const cx = X(a.x) + aw / 2;
                return (
                  <g key={`cmass-${a.id}`}>
                    <path
                      d={bodyPath(cx, Y(a.y) + 8, Y(a.y) - pp.riseMille * (VB_H / 1000), bodyRx * 2.6, bodyRx * 2.6 * pp.grow * 0.95, pp.driftMille * (VB_W / 1000))}
                      fill={`url(#sps2-${uid})`} opacity={p.opacity * (0.52 + (ai % 3) * 0.04)}
                      data-smoke-mass={a.id}
                    />
                    <ellipse
                      cx={cx} cy={Y(a.y) - 16}
                      rx={bodyRx} ry={bodyRx * 0.55}
                      fill={`url(#spg-${uid})`} opacity={p.opacity * 0.8}
                      data-smoke-body={a.id}
                    />
                  </g>
                );
              })}
              {massField && (
                /* interior variation: oversized soft billows
                   inside the mass — darker cores, a lit catch or
                   two — so the field's interior is turbulent
                   smoke, not a flat fill the eye tiles into
                   stripes. They erode with the group. */
                <g data-mass-variation="1">
                  {[
                    { dx: -90, f: 0.3, rx: 260, ry: 130, grad: `spg4-${uid}`, op: 0.5 },
                    { dx: 70, f: 0.55, rx: 300, ry: 150, grad: `spg5-${uid}`, op: 0.16 },
                    { dx: -30, f: 0.78, rx: 220, ry: 110, grad: `spg4-${uid}`, op: 0.42 },
                    { dx: 110, f: 0.42, rx: 190, ry: 95, grad: `spg5-${uid}`, op: 0.12 },
                    { dx: 0, f: 0.65, rx: 280, ry: 140, grad: `spg3-${uid}`, op: 0.55 },
                  ].map((v, vi) => (
                    <ellipse
                      key={vi}
                      cx={massField.cx + v.dx} cy={massField.baseY - massField.span * v.f}
                      rx={v.rx} ry={v.ry}
                      fill={`url(#${v.grad})`} opacity={v.op}
                    />
                  ))}
                  {/* cross-grain rolls: wide, flat billow bands
                      laid ACROSS the field — a turbulent column
                      rolls horizontally; without a cross grain
                      the eye tiles the per-anchor bodies into
                      vertical pillars. */}
                  {[
                    { dx: -40, f: 0.2, ry: 78, grad: `spg4-${uid}`, op: 0.34 },
                    { dx: 30, f: 0.45, ry: 96, grad: `spg5-${uid}`, op: 0.1 },
                    { dx: -15, f: 0.7, ry: 70, grad: `spg4-${uid}`, op: 0.3 },
                    { dx: 50, f: 0.9, ry: 88, grad: `spg3-${uid}`, op: 0.4 },
                  ].map((r, ri) => (
                    <ellipse
                      key={`roll-${ri}`}
                      cx={massField.cx + r.dx} cy={massField.baseY - massField.span * r.f}
                      rx={massField.spanW * 0.62 + 120} ry={r.ry}
                      fill={`url(#${r.grad})`} opacity={r.op}
                      data-mass-roll={ri}
                    />
                  ))}
                </g>
              )}
              {plumeAnchors.flatMap((a) => {
                const aw = X(a.w);
                const origins = aw <= 200
                  ? [X(a.x) + aw / 2]
                  : [0.2, 0.5, 0.8].map((f) => X(a.x) + aw * f);
                const spreadU = p.spread * (VB_W / 400);
                return origins.flatMap((ox, oi) =>
                  Array.from({ length: p.count }, (_, i) => {
                    const jitter = ((i * 37 + oi * 53) % Math.max(1, Math.round(spreadU * 2))) - spreadU;
                    const dur = p.riseMs * (0.85 + ((i * 13 + oi * 7) % 30) / 100);
                    const rx = (Math.min(aw, 130) * pp.widthFactor * (0.36 + (i % 3) * 0.09) + 10) * 0.8;
                    return (
                      <ellipse
                        key={`cpuff-${a.id}-${oi}-${i}`}
                        cx={ox + jitter}
                        cy={Y(a.y) - 8 - (i % 3) * 12}
                        rx={rx}
                        ry={rx * 0.6}
                        fill={`url(#spg3-${uid})`}
                        stroke="none"
                        className="smoke-photo-puff churn"
                        style={{
                          animationDuration: `${dur}ms`,
                          animationDelay: `${-Math.round((p.riseMs * (i + oi * 2)) / Math.max(1, p.count * origins.length))}ms`,
                          ["--smoke-op" as string]: p.opacity,
                          ["--drift" as string]: `${(i % 2 ? -pp.driftMille : pp.driftMille) * (VB_W / 1000)}px`,
                          ["--rise" as string]: `${pp.riseMille * (VB_H / 1000)}px`,
                          ["--grow" as string]: pp.grow,
                        }}
                        data-puff={a.id}
                      />
                    );
                  }),
                );
              })}
            </g>
          )}
          {!cureTurbulent && plumeAnchors.map((a) => {
            const aw = X(a.w);
            const bodyRx = Math.min(aw, 130) * pp.widthFactor * 0.55 + 26;
            const origins = aw <= 200
              ? [X(a.x) + aw / 2]
              : [0.2, 0.5, 0.8].map((f) => X(a.x) + aw * f);
            const spreadU = p.spread * (VB_W / 400);
            if (cureStreamAnchor(aw)) {
              /* TEXTURE CURE — the point-anchor laminar stream:
                 a continuous ribbon body carries the flow from
                 the anchor to the top of the rise (the stream
                 exists in every frozen frame — no more balloons
                 on a string); the puffs ride it smaller and
                 coreless, as motion texture only, the whole
                 anchor under a light edge erosion. */
              const cx = X(a.x) + aw / 2;
              const wBase = Math.max(aw * 0.85, 20);
              return (
                <g key={`plume-${a.id}`} filter={`url(#spd2-${uid})`} data-cured-stream={a.id}>
                  <path
                    d={bodyPath(cx, Y(a.y) + 4, Y(a.y) - pp.riseMille * (VB_H / 1000), wBase, wBase * pp.grow * 1.15, pp.driftMille * (VB_W / 1000))}
                    fill={`url(#sps-${uid})`} opacity={p.opacity * 0.95}
                    data-smoke-stream={a.id}
                  />
                  <ellipse
                    cx={cx} cy={Y(a.y) - 16}
                    rx={bodyRx} ry={bodyRx * 0.55}
                    fill={`url(#spg-${uid})`} opacity={p.opacity * 0.8}
                    data-smoke-body={a.id}
                  />
                  {origins.flatMap((ox, oi) =>
                    Array.from({ length: p.count }, (_, i) => {
                      /* the stream's puffs hug its ribbon — the
                         passed construction's full spread threw
                         them ±97 units off a 38-wide stream,
                         where they hung as separate wisps. */
                      const jitter = (((i * 37 + oi * 53) % Math.max(1, Math.round(spreadU * 2))) - spreadU) * 0.35;
                      const dur = p.riseMs * (0.85 + ((i * 13 + oi * 7) % 30) / 100);
                      const rx = (Math.min(aw, 130) * pp.widthFactor * (0.36 + (i % 3) * 0.09) + 10) * 0.85;
                      return (
                        <ellipse
                          key={`spuff-${a.id}-${oi}-${i}`}
                          cx={ox + jitter}
                          cy={Y(a.y) - 8 - (i % 3) * 12}
                          rx={rx}
                          ry={rx * 0.95}
                          fill={`url(#spg2-${uid})`}
                          stroke="none"
                          className="smoke-photo-puff"
                          style={{
                            animationDuration: `${dur}ms`,
                            animationDelay: `${-Math.round((p.riseMs * (i + oi * 2)) / Math.max(1, p.count * origins.length))}ms`,
                            ["--smoke-op" as string]: p.opacity,
                            ["--drift" as string]: `${pp.driftMille * (VB_W / 1000)}px`,
                            ["--rise" as string]: `${pp.riseMille * (VB_H / 1000)}px`,
                            ["--grow" as string]: pp.grow,
                          }}
                          data-puff={a.id}
                        />
                      );
                    }),
                  )}
                </g>
              );
            }
            return (
              <g key={`plume-${a.id}`}>
                {cureWispFloor && (() => {
                  /* F-1 FLOOR — the standing wisp body (see
                     header): a tapered body spanning the truth's
                     full rise at minimum width, so the exhaust's
                     presence never drops out of any frame along
                     its path; a shaded underlay + a soft rim in
                     the palette's edge tone give its boundary
                     definition against a light plate (the edge
                     tone is the palette's own second channel —
                     the color does not move); the light edge
                     erosion breaks its silhouette like the cured
                     stream's. The passed body, necks, and puffs
                     render on it unchanged — the puffs still
                     carry velocity, the body only carries
                     presence. */
                  const cx = X(a.x) + aw / 2;
                  const wBase = Math.max(aw * 0.8, 20);
                  const d = bodyPath(cx, Y(a.y) + 4, Y(a.y) - pp.riseMille * (VB_H / 1000), wBase, wBase * pp.grow * 0.9, pp.driftMille * (VB_W / 1000));
                  return (
                    <g filter={`url(#spd2-${uid})`} data-wisp-floor={a.id}>
                      <path d={d} fill={pal.edge} opacity={0.45} data-wisp-shade={a.id} />
                      <path d={d} fill={`url(#sps-${uid})`} opacity={p.opacity * 0.85} data-wisp-body={a.id} />
                      <path
                        d={d} fill="none" stroke={pal.edge} strokeWidth={12}
                        opacity={0.5} filter={`url(#spf-${uid})`} data-wisp-rim={a.id}
                      />
                    </g>
                  );
                })()}
                <ellipse
                  cx={X(a.x) + aw / 2} cy={Y(a.y) - 16}
                  rx={bodyRx} ry={bodyRx * 0.55}
                  fill={`url(#spg-${uid})`} opacity={p.opacity * 0.8}
                  data-smoke-body={a.id}
                />
                {/* the necks — the body's standing continuation up
                    the rise, so the issue point reads as a column
                    leaving the opening at every instant, not a
                    cloud parked above it; the puffs take the column
                    from here. Their heights are fixed small
                    fractions of the band's rise (the truth's own
                    travel), never of the headroom — at a ridge
                    anchor they carry the column's full cross-
                    section out of the frame, per the geometry law. */}
                <ellipse
                  cx={X(a.x) + aw / 2} cy={Y(a.y) - pp.riseMille * (VB_H / 1000) * 0.05}
                  rx={bodyRx * 0.9} ry={bodyRx * 0.52}
                  fill={`url(#spg-${uid})`} opacity={p.opacity * 0.45}
                  data-smoke-neck={a.id}
                />
                <ellipse
                  cx={X(a.x) + aw / 2} cy={Y(a.y) - pp.riseMille * (VB_H / 1000) * 0.10}
                  rx={bodyRx * 0.82} ry={bodyRx * 0.5}
                  fill={`url(#spg-${uid})`} opacity={p.opacity * 0.55}
                  data-smoke-neck={a.id}
                />
                {origins.flatMap((ox, oi) =>
                  Array.from({ length: p.count }, (_, i) => {
                    const jitter = ((i * 37 + oi * 53) % Math.max(1, Math.round(spreadU * 2))) - spreadU;
                    const dur = p.riseMs * (0.85 + ((i * 13 + oi * 7) % 30) / 100);
                    const rx = Math.min(aw, 130) * pp.widthFactor * (0.36 + (i % 3) * 0.09) + 10;
                    return (
                      <ellipse
                        key={`puff-${a.id}-${oi}-${i}`}
                        cx={ox + jitter}
                        cy={Y(a.y) - 8 - (i % 3) * 12}
                        rx={rx}
                        ry={rx * (p.turbulent ? 0.6 : 0.95)}
                        fill={`url(#spg-${uid})`}
                        stroke="none"
                        className={"smoke-photo-puff" + (p.turbulent ? " churn" : "")}
                        style={{
                          animationDuration: `${dur}ms`,
                          animationDelay: `${-Math.round((p.riseMs * (i + oi * 2)) / Math.max(1, p.count * origins.length))}ms`,
                          ["--smoke-op" as string]: p.opacity,
                          ["--drift" as string]: `${(p.turbulent && i % 2 ? -pp.driftMille : pp.driftMille) * (VB_W / 1000)}px`,
                          ["--rise" as string]: `${pp.riseMille * (VB_H / 1000)}px`,
                          ["--grow" as string]: pp.grow,
                        }}
                        data-puff={a.id}
                      />
                    );
                  }),
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="smoke-furniture">
        <span><b>Simulated smoke on a photographic base</b> — the plume is rendered from this scenario&apos;s smoke-truth record; the base is a clear-condition photograph, not an incident.</span>{" "}
        <span>Showing at: {issueLine}.</span>{" "}
        <span>Velocity is the motion itself — rise cycle {(p.riseMs / 1000).toFixed(1)}s, {t.turbulence} flow.</span>
      </figcaption>
    </figure>
  );
}
