"use client";

import { useEffect, useState } from "react";
import { INSTRUCTOR_LINES, pickInstructorLine } from "@/lib/retention";

/**
 * RD-5 — The Readout: results-screen craft (Retention and Delight
 * Slate #5). A readiness ring in the cert's accent, per-domain bars
 * that fill in sequence, and one rotating instructor line. Motion is
 * sound-free, carries no meaning the text doesn't, and collapses to
 * the static final state under prefers-reduced-motion (the global CSS
 * rule kills the transitions; the values still land).
 */

const RING_R = 38;
const RING_C = 2 * Math.PI * RING_R;

export function ReadinessRing({
  pct,
  accent,
  caption,
}: {
  pct: number;
  accent: string;
  caption: string;
}) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(raf);
  }, []);
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div className="readout-ring" role="img" aria-label={`${caption}: ${clamped}%`}>
      <svg viewBox="0 0 92 92" width="92" height="92" aria-hidden="true" focusable="false">
        <circle cx="46" cy="46" r={RING_R} fill="none" stroke="#f7f4ee" strokeWidth="9" />
        <circle
          cx="46"
          cy="46"
          r={RING_R}
          fill="none"
          stroke={accent}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={RING_C}
          strokeDashoffset={RING_C * (1 - (on ? clamped : 0) / 100)}
          transform="rotate(-90 46 46)"
          style={{ transition: "stroke-dashoffset 0.9s var(--ease, ease)" }}
        />
      </svg>
      <span className="readout-ring-num" aria-hidden="true">
        {clamped}%
      </span>
      <span className="readout-ring-cap" aria-hidden="true">
        {caption}
      </span>
    </div>
  );
}

export interface ReadoutDomain {
  domain: string;
  correct: number;
  total: number;
  pct: number;
}

/** The domain bars, filling to their values in sequence on mount. */
export function ReadoutBars({ domains }: { domains: ReadoutDomain[] }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="domain-bars">
      {domains.map((d, i) => (
        <div key={d.domain} className="domain-row">
          <span className="domain-name">{d.domain}</span>
          <span className="domain-track" aria-hidden="true">
            <span
              className="domain-fill readout-fill"
              style={{
                width: on ? `${d.pct}%` : "0%",
                transitionDelay: `${i * 90}ms`,
              }}
            />
          </span>
          <span className="domain-pct">
            {d.correct}/{d.total} · {d.pct}%
          </span>
        </div>
      ))}
    </div>
  );
}

const LINE_KEY = "pd_instructor_last";

function readLastLine(): number | null {
  try {
    const raw = localStorage.getItem(LINE_KEY);
    const parsed = raw === null ? NaN : Number(raw);
    return Number.isInteger(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * One instructor line per run, rotated so the same user never sees the
 * same line twice in a row: the last-shown index lives on this device,
 * and the pick is made ONCE, at mount, from that stored index + the
 * run-shaped seed; showing the line records it as the new last for the
 * NEXT run. The pick must never be re-derived from the store during
 * this component's life — the recorded index feeds the no-repeat rule,
 * so re-deriving after the effect writes it flips the visible line to
 * the next one on any re-render (the F-3 double-line seam: the end
 * screen showed one line, the saved report another). `seed` should be
 * run-shaped (score/total) so different runs land on different lines
 * even before the no-repeat rule applies.
 */
export function InstructorLine({ seed }: { seed: number }) {
  const [idx] = useState(() => pickInstructorLine(readLastLine(), seed));
  useEffect(() => {
    try {
      localStorage.setItem(LINE_KEY, String(idx));
    } catch {
      // storage unavailable — the line for this run still shows
    }
  }, [idx]);
  return (
    <p className="instr-line">
      <span className="instr-tag">From the instructor</span>
      {INSTRUCTOR_LINES[idx]}
    </p>
  );
}
