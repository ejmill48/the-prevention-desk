"use client";

/**
 * Deterministic renders for the HazMat Photo ID Deck (Run #34).
 * Every visual is drawn from the verified spec on its dataset card —
 * colors, symbol (fixed glyph set), text lines, class numeral — as
 * plain SVG geometry. No photographs, no ERG artwork, no AI drawing.
 * Symbols that cannot be drawn exactly (corrosion pictogram, biohazard
 * emblem) never reach this file: those cards ship as spec-form text.
 */

import { useId } from "react";
import type { DiamondSpec, MarkKind, PhotoCard, PlacardSpec } from "@/lib/photo-id-data";

function inkFor(hex: string): string {
  const dark = ["#EE2A24", "#009444", "#0066B3", "#111111"];
  return dark.includes(hex.toUpperCase()) ? "#FFFFFF" : "#111111";
}

function Flame({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  /* Silhouette with a lick to one side — a plain teardrop reads as a
     water drop (member-by-member render check, Oct 26, 2026). */
  return (
    <path
      d={`M ${x} ${y + 16 * s}
         C ${x - 13 * s} ${y + 14 * s} ${x - 15 * s} ${y + 2 * s} ${x - 9 * s} ${y - 6 * s}
         C ${x - 6 * s} ${y - 10 * s} ${x - 4 * s} ${y - 12 * s} ${x - 3 * s} ${y - 18 * s}
         C ${x + 1 * s} ${y - 11 * s} ${x + 4 * s} ${y - 9 * s} ${x + 6 * s} ${y - 4 * s}
         C ${x + 7 * s} ${y - 8 * s} ${x + 7 * s} ${y - 13 * s} ${x + 6 * s} ${y - 19 * s}
         C ${x + 12 * s} ${y - 10 * s} ${x + 15 * s} ${y - 3 * s} ${x + 14 * s} ${y + 4 * s}
         C ${x + 13 * s} ${y + 12 * s} ${x + 8 * s} ${y + 15 * s} ${x} ${y + 16 * s} Z`}
      fill={fill}
    />
  );
}

function Glyph({ kind, cx, cy, fill }: { kind: PlacardSpec["symbol"]; cx: number; cy: number; fill: string }) {
  if (kind === "flame") return <Flame x={cx} y={cy} s={1} fill={fill} />;
  if (kind === "cylinder")
    return (
      <g fill={fill}>
        <rect x={cx - 11} y={cy - 22} width={22} height={44} rx={11} />
        <rect x={cx - 4} y={cy - 28} width={8} height={7} rx={2} />
      </g>
    );
  if (kind === "bomb")
    return (
      <g fill={fill} stroke={fill}>
        <circle cx={cx - 2} cy={cy + 4} r={15} stroke="none" />
        <path d={`M ${cx + 8} ${cy - 7} L ${cx + 20} ${cy - 19}`} strokeWidth={4} fill="none" />
        <path
          d={`M ${cx + 24} ${cy - 27} l 3 6 M ${cx + 28} ${cy - 20} l -6 2 M ${cx + 21} ${cy - 28} l -1 6`}
          strokeWidth={3}
          fill="none"
        />
      </g>
    );
  if (kind === "flame-circle")
    return (
      <g>
        <circle cx={cx} cy={cy + 8} r={13} fill="none" stroke={fill} strokeWidth={5} />
        <Flame x={cx} y={cy - 12} s={0.62} fill={fill} />
      </g>
    );
  if (kind === "trefoil") {
    const blades = [-90, 30, 150].map((deg) => {
      const a = ((deg - 30) * Math.PI) / 180;
      const b = ((deg + 30) * Math.PI) / 180;
      const r = 19;
      const x1 = cx + r * Math.cos(a), y1 = cy + r * Math.sin(a);
      const x2 = cx + r * Math.cos(b), y2 = cy + r * Math.sin(b);
      return `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
    });
    return (
      <g fill={fill}>
        {blades.map((d, i) => (
          <path key={i} d={d} />
        ))}
        <circle cx={cx} cy={cy} r={4} />
      </g>
    );
  }
  if (kind === "skull")
    return (
      <g fill={fill}>
        <circle cx={cx} cy={cy - 4} r={15} />
        <rect x={cx - 8} y={cy + 6} width={16} height={9} rx={2} />
        <circle cx={cx - 6} cy={cy - 5} r={3.6} fill="#FFFFFF" />
        <circle cx={cx + 6} cy={cy - 5} r={3.6} fill="#FFFFFF" />
        <path d={`M ${cx - 17} ${cy + 22} L ${cx + 17} ${cy + 12} M ${cx - 17} ${cy + 12} L ${cx + 17} ${cy + 22}`} stroke={fill} strokeWidth={4} />
      </g>
    );
  if (kind === "none") return null;
  /* CX3h H4: an unrecognised symbol kind names itself — a visible
     question mark under a name that says unknown, never a silently
     absent glyph under a complete-looking placard. */
  return (
    <text x={cx} y={cy + 12} textAnchor="middle" fontSize="34" fontWeight="800" fill={fill}>
      ?
    </text>
  );
}

/* ---- CX3h H3/H5: the name carries the picture ----
   The accessible name states what the render prints — symbol,
   field colours/pattern, text lines, class numeral — and names
   absence as absence (no text lines, no symbol, no numeral, blank
   cell) instead of an empty-looking label. Equivalents describe
   the rendered card's own printed elements only. */
const COLOR_NAMES: Record<string, string> = {
  "#EE2A24": "red", "#009444": "green", "#0066B3": "blue",
  "#111111": "black", "#FFFFFF": "white", "#FFD200": "yellow", "#F58220": "orange",
};
function colorName(hex: string | undefined): string {
  if (!hex) return "unspecified colour";
  return COLOR_NAMES[hex.toUpperCase()] ?? `colour ${hex}`;
}
const SYMBOL_NAMES: Record<string, string> = {
  flame: "flame symbol", cylinder: "cylinder symbol", bomb: "exploding bomb symbol",
  "flame-circle": "flame over circle symbol", trefoil: "trefoil symbol",
  skull: "skull and crossbones symbol", none: "no symbol",
};
function placardName(spec: PlacardSpec, fitFailed: boolean): string {
  const lines = spec.lines.length > 0 ? spec.lines.join(" ") : "no text lines printed";
  const symbol = SYMBOL_NAMES[spec.symbol] ?? `unknown symbol (${spec.symbol})`;
  const field =
    spec.bg === "solid" ? `${colorName(spec.top)} field`
    : spec.bg === "split" ? `${colorName(spec.top)} upper half, ${colorName(spec.bottom)} lower half`
    : spec.bg === "stripes-red" ? "white field with red vertical stripes"
    : spec.bg === "stripes-black" ? "white field with black vertical stripes on the upper half"
    : `unknown field pattern (${spec.bg})`;
  const numeral = spec.numeral ? `class numeral ${spec.numeral}` : "no class numeral printed";
  return `Placard: ${lines}, ${symbol}, ${field}, ${numeral}${fitFailed ? ", text fitted at minimum size" : ""}`;
}

/* ---- Per-line field fit (Run #34 renderer polish pass, Oct 26, 2026) --
   The panel's defect class: prior lanes verified spec fields, not
   legibility. Wide words were condensed (if at all) toward a flat
   84-unit cap while the diamond narrows toward its points, so a line
   sitting low in the field overflowed the field at its own height —
   MISCELLANEOUS and RADIOACTIVE crossed the border at both ends, and
   FLAMMABLE SOLID's letters ran across its glyph zone.
   The fit is geometric and per line: a line's ink band (cap height
   above its baseline) must keep all four ink corners inside the
   diamond, shrunk by FIT_INSET (the border stroke's inner inset plus
   visible clearance). Because the field narrows away from the center,
   the width a line may occupy is a function of its own baseline —
   never a global cap. Each stack is solved at the largest size on the
   ladder and the least-moved baseline whose condensed ratio stays at
   or above FIT_RATIO; textLength then pins the fitted width exactly,
   in any font. Widths are modeled from per-character advances for the
   deck's font (Inter, weight 800, 0.04em tracking) that run ~5%
   conservative against the browser-measured advances, so the model
   only ever over-condenses slightly — the captures carry the proof.
   The harness re-derives every placard's fit from these same tables
   and asserts the floor, so a future spec cannot silently regress. */
/* JSON-shaped literals on purpose: scripts/photo-id-harness.mjs
   extracts both tables verbatim and re-derives the fit from them. */
const CHAR_EM: Record<string, number> = { "A": 0.74, "B": 0.72, "C": 0.74, "D": 0.78, "E": 0.66, "F": 0.62, "G": 0.78, "H": 0.8, "I": 0.34, "J": 0.55, "K": 0.76, "L": 0.62, "M": 0.94, "N": 0.82, "O": 0.8, "P": 0.7, "Q": 0.8, "R": 0.74, "S": 0.68, "T": 0.7, "U": 0.8, "V": 0.74, "W": 1, "X": 0.72, "Y": 0.7, "Z": 0.68, " ": 0.3, "-": 0.4, ".": 0.28, "0": 0.62, "1": 0.35, "2": 0.62, "3": 0.62, "4": 0.62, "5": 0.62, "6": 0.62, "7": 0.62, "8": 0.62, "9": 0.62 };
/* Glyph ink extents relative to the glyph center, at scale 1 —
   browser-measured on the pre-polish renders (Oct 26, 2026). */
const GLYPH_EXTENT: Record<string, { "top": number, "bottom": number }> = { "flame": { "top": -19, "bottom": 16 }, "cylinder": { "top": -28, "bottom": 22 }, "bomb": { "top": -28, "bottom": 19 }, "flame-circle": { "top": -23.8, "bottom": 21 }, "trefoil": { "top": -19, "bottom": 17 }, "skull": { "top": -19, "bottom": 22 }, "none": { "top": 0, "bottom": 0 } };
const FIT_TRACK_EM = 0.04;
const FIT_INSET = 3.4;
const FIT_RISE = 0.74;
const FIT_DROP = 0.03;
const FIT_RATIO = 0.8;
const FIT_SIZE_FLOOR = 9;
const NUMERAL_INSET = 2.6;

function modelLineWidth(line: string, size: number): number {
  let em = FIT_TRACK_EM * line.length;
  for (const ch of line) em += CHAR_EM[ch] ?? 0.74;
  return size * em;
}

/* Width available to a line whose ink band sits at baseline y: the
   binding corners are the band edges farthest from the center. */
function fieldWidthAt(y: number, size: number): number {
  const top = y - FIT_RISE * size;
  const bot = y + FIT_DROP * size;
  return 2 * (56 - FIT_INSET - Math.max(Math.abs(top - 60), Math.abs(bot - 60)));
}

function baselineCandidates(current: number, lo: number, hi: number): number[] {
  const out = [current];
  for (let d = 1; d <= hi - lo; d++) {
    if (current - d >= lo) out.push(current - d);
    if (current + d <= hi) out.push(current + d);
  }
  return out;
}

interface TextFit { size: number; ys: number[]; widths: (number | null)[]; numeralY: number; fitFailed?: boolean }

/* Solve the text stack for one placard: baselines, one shared size,
   and a pinned width per line that needs condensing (null = the line
   renders at its natural width). glyphBottom is the glyph's ink
   bottom in viewBox units (0 when there is no glyph). */
function solveTextFit(spec: PlacardSpec, glyphBottom: number): TextFit {
  const lines = spec.lines;
  const upper = spec.textHalf === "upper";
  const split = spec.bg === "split";
  /* The numeral sits in the bottom tip, as low as its own ink
     corners allow: every numeral rides up from the classic baseline
     by exactly the amount its width requires to stay inside the
     converging edges with clearance — a single digit barely moves,
     a wide one (5.1 / 5.2) rides highest. */
  let numeralY = 112;
  if (spec.numeral) {
    const nw = modelLineWidth(spec.numeral, 11);
    numeralY = Math.min(112, 60 + (56 - NUMERAL_INSET) - nw / 2 - FIT_DROP * 11);
  }
  const numeralInkTop = spec.numeral ? numeralY - FIT_RISE * 11 : 120;
  if (lines.length === 0) return { size: 13, ys: [], widths: [], numeralY };
  const baseSize = Math.max(...lines.map((l) => l.length), 1) > 12 || lines.length > 1 ? 10.5 : 13;
  const currentFirst = upper ? 48 : split ? 84 : 86;
  const currentLast = lines.length > 1 ? currentFirst + 13 : currentFirst;
  let fallback: TextFit | null = null;
  for (let size = baseSize; size >= FIT_SIZE_FLOOR; size -= 0.5) {
    const gap = lines.length > 1 ? size + 2 : 0;
    const lasts = lines.length > 1
      ? baselineCandidates(currentLast, 82, 99)
      : baselineCandidates(currentFirst, upper ? 42 : 74, upper ? 54 : 88);
    for (const last of lasts) {
      const ys = lines.map((_, i) => last - gap * (lines.length - 1 - i));
      let okAll = true;
      const widths: (number | null)[] = [];
      lines.forEach((line, i) => {
        const y = ys[i];
        const fw = fieldWidthAt(y, size);
        const mw = modelLineWidth(line, size);
        const inkTop = y - FIT_RISE * size;
        const inkBot = y + FIT_DROP * size;
        let okk = mw <= fw || fw / mw >= FIT_RATIO;
        if (i === 0 && glyphBottom > 0 && inkTop < glyphBottom + 3) okk = false;
        if (!upper && split && inkTop < 61) okk = false;
        if (!upper && spec.bg === "stripes-black" && inkTop < 62) okk = false;
        if (upper && inkBot > 58.5) okk = false;
        if (i === lines.length - 1 && inkBot > numeralInkTop - 3) okk = false;
        if (!okk) okAll = false;
        widths.push(mw > fw ? fw : null);
      });
      if (!fallback) fallback = { size, ys, widths, numeralY };
      if (okAll) return { size, ys, widths, numeralY };
    }
  }
  /* Unreachable for the verified spec set (the harness asserts the
     floor on all 15); if a future spec lands here it still renders
     fitted to the field at the floor size rather than overflowing —
     and now says so (CX3h H4: fitFailed rides the accessible name
     and a data attribute, never a silent floor-size render). */
  return fallback
    ? { ...fallback, fitFailed: true }
    : { size: FIT_SIZE_FLOOR, ys: lines.map((_, i) => currentFirst + i * 13), widths: lines.map(() => null), numeralY, fitFailed: true };
}

export function PlacardSvg({ spec, label }: { spec: PlacardSpec; label?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const clipId = `plq-${uid}`;
  const dia = "M60 4 L116 60 L60 116 L4 60 Z";
  const bottomInk = inkFor(spec.bg === "split" || spec.bg === "stripes-black" ? spec.bottom ?? "#FFFFFF" : spec.top);
  const textInk =
    spec.bg === "split" ? inkFor(spec.bottom ?? "#FFFFFF") : spec.bg.startsWith("stripes") ? "#111111" : inkFor(spec.top);
  /* Spec-carried text placement/ink win over the field derivation —
     the DANGEROUS placard prints its word white across the red upper
     half, and FLAMMABLE SOLID's letters are red (Run #34 audit R-1/N-5). */
  const lineInk = spec.textInk ?? (spec.bg === "stripes-black" ? "#111111" : textInk);
  /* Glyph placement: split placards center the glyph in the upper
     field; the striped placard (FLAMMABLE SOLID) shrinks and raises
     its flame so the text lines keep a clear field below it — the
     real placard's own layout (panel cure, Oct 26, 2026). */
  const symbolCy = spec.bg === "stripes-red" ? 40 : spec.bg === "split" ? 34 : 44;
  const glyphScale = spec.bg === "stripes-red" ? 0.8 : spec.glyphScale ?? 1;
  const extent = GLYPH_EXTENT[spec.symbol] ?? GLYPH_EXTENT.none;
  const glyphBottom = spec.symbol === "none" ? 0 : symbolCy + extent.bottom * glyphScale;
  const fit = solveTextFit(spec, glyphBottom);
  return (
    <svg viewBox="0 0 120 120" width="168" height="168" role="img" aria-label={label ?? placardName(spec, Boolean(fit.fitFailed))} {...(fit.fitFailed ? { "data-text-fit": "floor" } : {})}>
      <defs>
        <clipPath id={clipId}>
          <path d={dia} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="120" height="120" fill={spec.top} />
        {spec.bg === "split" && <rect x="0" y="60" width="120" height="60" fill={spec.bottom} />}
        {spec.bg === "stripes-red" &&
          [8, 28, 48, 68, 88, 108].map((x) => <rect key={x} x={x} y="0" width="10" height="120" fill="#EE2A24" />)}
        {spec.bg === "stripes-red" && <rect x="0" y="0" width="120" height="120" fill="none" />}
        {spec.bg === "stripes-black" && (
          <>
            <rect x="0" y="0" width="120" height="60" fill="#FFFFFF" />
            {[8, 28, 48, 68, 88, 108].map((x) => (
              <rect key={x} x={x} y="0" width="10" height="60" fill="#111111" />
            ))}
            <rect x="0" y="59" width="120" height="2" fill="#111111" />
          </>
        )}
        {spec.bg !== "stripes-red" && spec.bg !== "stripes-black" && spec.bg !== "split" && (
          <rect x="0" y="0" width="120" height="120" fill={spec.top} />
        )}
      </g>
      <path d={dia} fill="none" stroke="#111111" strokeWidth="2.5" />
      {spec.symbol !== "none" && (
        <g transform={glyphScale !== 1 ? `translate(60 ${symbolCy}) scale(${glyphScale}) translate(-60 ${-symbolCy})` : undefined}>
          <Glyph kind={spec.symbol} cx={60} cy={symbolCy} fill={spec.bg === "stripes-red" ? "#EE2A24" : spec.symbolColor} />
        </g>
      )}
      {spec.lines.map((line, i) => (
        <text
          key={i}
          x="60"
          y={fit.ys[i]}
          textAnchor="middle"
          fontSize={fit.size}
          fontWeight="800"
          fill={lineInk}
          style={{ letterSpacing: "0.04em" }}
          {...(fit.widths[i] != null ? { textLength: fit.widths[i] as number, lengthAdjust: "spacingAndGlyphs" as const } : {})}
        >
          {line}
        </text>
      ))}
      {spec.numeral && (
        <text x="60" y={fit.numeralY} textAnchor="middle" fontSize="11" fontWeight="800" fill={spec.bg === "stripes-black" || spec.bg === "stripes-red" ? "#111111" : bottomInk}>
          {spec.numeral}
        </text>
      )}
    </svg>
  );
}

export function DiamondSvg({ spec }: { spec: DiamondSpec }) {
  const cell = (cx: number, cy: number, fill: string, value: string, ink: string) => (
    <g key={`${cx}-${cy}`}>
      <path d={`M ${cx} ${cy - 25} L ${cx + 25} ${cy} L ${cx} ${cy + 25} L ${cx - 25} ${cy} Z`} fill={fill} stroke="#8A8378" strokeWidth="1" />
      <text x={cx} y={cy + 6} textAnchor="middle" fontSize={value.length > 1 ? 11 : 16} fontWeight="800" fill={ink}>
        {value}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 120 120" width="168" height="168" role="img" aria-label={`NFPA 704 diamond: flammability (top, red) ${spec.flamm || "blank"}, health (left, blue) ${spec.health || "blank"}, instability (right, yellow) ${spec.instab || "blank"}, special (bottom, white) ${spec.special || "blank — no special marking"}`}>
      {cell(60, 31, "#EE2A24", spec.flamm, "#FFFFFF")}
      {cell(31, 60, "#0066B3", spec.health, "#FFFFFF")}
      {cell(89, 60, "#FFD200", spec.instab, "#111111")}
      {cell(60, 89, "#FFFFFF", spec.special ?? "", "#111111")}
    </svg>
  );
}

export function MarkSvg({ kind, text }: { kind: MarkKind; text?: string }) {
  /* Hatch pattern id is per-instance (Inc268), same shape as the
     PlacardSvg clip id above: cards render many marks per page. */
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const frame = { fill: "#FBF9F4", stroke: "#D8D2C4" };
  if (kind === "orange-panel")
    return (
      <svg viewBox="0 0 200 110" width="220" height="121" role="img" aria-label={text ? `Orange panel showing ${text}` : "Orange panel with no number printed — blank panel"}>
        <rect x="2" y="2" width="196" height="106" rx="8" {...frame} />
        <rect x="25" y="18" width="150" height="64" fill="#F58220" stroke="#111111" strokeWidth="3" />
        <text x="100" y="66" textAnchor="middle" fontSize="36" fontWeight="800" fill="#111111">
          {text ?? ""}
        </text>
        <text x="100" y="100" textAnchor="middle" fontSize="9" fill="#6B6455" style={{ letterSpacing: "0.18em" }}>
          ORANGE PANEL
        </text>
      </svg>
    );
  if (kind === "hot")
    return (
      <svg viewBox="0 0 200 110" width="220" height="121" role="img" aria-label="HOT marking: white diamond with the word HOT">
        <rect x="2" y="2" width="196" height="106" rx="8" {...frame} />
        <path d="M100 12 L146 55 L100 98 L54 55 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="3" />
        <text x="100" y="63" textAnchor="middle" fontSize="19" fontWeight="800" fill="#111111">
          HOT
        </text>
      </svg>
    );
  if (kind === "inhalation")
    return (
      <svg viewBox="0 0 220 80" width="240" height="87" role="img" aria-label="Inhalation hazard marking: white rectangle with the words INHALATION HAZARD">
        <rect x="4" y="8" width="212" height="64" fill="#FFFFFF" stroke="#111111" strokeWidth="3" />
        <text x="110" y="49" textAnchor="middle" fontSize="19" fontWeight="800" fill="#111111" style={{ letterSpacing: "0.03em" }}>
          INHALATION HAZARD
        </text>
      </svg>
    );
  if (kind === "un3373")
    return (
      <svg viewBox="0 0 200 110" width="220" height="121" role="img" aria-label="UN3373 mark: white diamond with the text UN3373">
        <rect x="2" y="2" width="196" height="106" rx="8" {...frame} />
        <path d="M100 10 L148 55 L100 100 L52 55 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="3" />
        <text x="100" y="62" textAnchor="middle" fontSize="15" fontWeight="800" fill="#111111">
          UN3373
        </text>
      </svg>
    );
  if (kind === "marine")
    return (
      <svg viewBox="0 0 200 110" width="220" height="121" role="img" aria-label="Marine pollutant mark: dead tree and dead fish symbol">
        <rect x="2" y="2" width="196" height="106" rx="8" {...frame} />
        <g fill="#111111">
          <rect x="97" y="38" width="6" height="26" />
          <circle cx="100" cy="28" r="13" />
          <circle cx="86" cy="36" r="9" />
          <circle cx="114" cy="36" r="9" />
        </g>
        <path d="M48 84 Q72 70 100 84 Q116 92 132 84 L146 74 L142 84 L146 94 L130 86 Q104 98 78 88 Q60 82 48 84 Z" fill="#111111" />
        <circle cx="122" cy="82" r="2.4" fill="#FBF9F4" />
      </svg>
    );
  if (kind === "lithium")
    return (
      <svg viewBox="0 0 200 120" width="220" height="132" role="img" aria-label="Lithium battery mark: red hatched band over battery outlines, text LITHIUM BATTERIES">
        <defs>
          <pattern id={`lbhatch-${uid}`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="10" fill="#EE2A24" />
          </pattern>
        </defs>
        <rect x="25" y="6" width="150" height="108" fill="#FFFFFF" stroke="#111111" strokeWidth="2.5" />
        <rect x="25" y="6" width="150" height="24" fill={`url(#lbhatch-${uid})`} stroke="#111111" strokeWidth="1" />
        <g fill="none" stroke="#111111" strokeWidth="2.5">
          <rect x="52" y="52" width="20" height="38" />
          <rect x="82" y="44" width="20" height="46" />
          <rect x="112" y="58" width="20" height="32" />
        </g>
        <g fontSize="13" fontWeight="800" fill="#111111">
          <text x="118" y="52">+</text>
          <text x="88" y="40">+</text>
        </g>
        <text x="100" y="106" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#111111" style={{ letterSpacing: "0.06em" }}>
          LITHIUM BATTERIES
        </text>
      </svg>
    );
  if (kind === "numbered-1005")
    return (
      <PlacardSvg
        spec={{ bg: "solid", top: "#FFFFFF", symbol: "cylinder", symbolColor: "#111111", lines: [], numeral: "2", glyphScale: 0.6 }}
        label="Numbered placard: white field, black cylinder symbol, number 1005, class numeral 2"
      />
    );
  /* CX3h H4: an unrecognised mark kind names itself unknown —
     never the numbered-cylinder placard, a specific wrong mark. */
  return (
    <svg viewBox="0 0 200 110" width="220" height="121" role="img" aria-label={`Unknown mark: unrecognised mark kind ${kind} — no mark drawn`}>
      <rect x="2" y="2" width="196" height="106" rx="8" {...frame} />
      <text x="100" y="52" textAnchor="middle" fontSize="30" fontWeight="800" fill="#111111">?</text>
      <text x="100" y="82" textAnchor="middle" fontSize="13" fontWeight="800" fill="#111111">UNKNOWN MARK</text>
    </svg>
  );
}

export function CardVisual({ card }: { card: PhotoCard }) {
  if (card.type === "placard") return <PlacardSvg spec={card.placard} />;
  if (card.type === "diamond") return <DiamondSvg spec={card.diamond} />;
  if (card.type === "mark") {
    if (card.mark === "numbered-1005")
      return (
        <span style={{ position: "relative", display: "inline-block" }}>
          <PlacardSvg
            spec={{ bg: "solid", top: "#FFFFFF", symbol: "cylinder", symbolColor: "#111111", lines: [], numeral: "2", glyphScale: 0.6 }}
            label="Numbered placard: white field, black cylinder symbol, number 1005, class numeral 2"
          />
          {/* CX3h H3: the identifying digits are reachable text and
              ride the placard name above — no longer aria-hidden. */}
          <span
            style={{
              position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 800, fontSize: 27, color: "#111111", paddingTop: 30,
            }}
          >
            1005
          </span>
        </span>
      );
    return <MarkSvg kind={card.mark} text={card.markText} />;
  }
  if (card.type === "spec")
    return (
      <div
        style={{
          maxWidth: 460, textAlign: "left", border: "1.5px dashed #8A8378", borderRadius: 10,
          padding: "14px 16px", background: "#FBF9F4",
        }}
      >
        <p style={{ margin: "0 0 6px", fontSize: 10.5, letterSpacing: "0.16em", fontWeight: 800, color: "#6B6455" }}>
          SPEC FORM — DESCRIBED, NOT DRAWN
        </p>
        <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.55 }}>{card.spec}</p>
      </div>
    );
  if (card.type === "race")
    return (
      <p role="status" style={{ margin: 0 }}>
        This card has no picture — read the prompt below.
      </p>
    );
  /* CX3h H4/H5: an unknown card type names itself in words —
     never a blank region. */
  return (
    <p role="status" style={{ margin: 0 }}>
      Unknown card type — this card can&apos;t be drawn. Skip it and tell the Desk.
    </p>
  );
}
