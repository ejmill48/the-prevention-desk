"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

/**
 * Station Mode — the display engine (Three Features Web Scope §2,
 * seat-approved Nov 1, 2026). The server page hands this component
 * ONLY free-layer display data, already stripped to its public form:
 * today's question (the /qotd face's public exposure), the day's
 * Line-Up items with NO partition (no group titles, rules, or
 * citations — the crew sorts them aloud), and free-sample drill
 * stems with their sections and NO keys or explanations. Nothing in
 * these props can answer anything; the answers live on the members'
 * own faces.
 *
 * The cycle: one panel at a time, auto-advancing every 50 seconds.
 * Any interaction (tap, click, key) pauses the advance — the crew is
 * working the panel in front of them — and the controls below resume
 * it. Ten idle minutes return the display to the day's first panel
 * (Today's Question) and resume the cycle, so a screen nobody is
 * touching always comes back to the top of the day.
 *
 * Persistence: NONE. Every piece of state below is a useState/useRef
 * in this mount. This component calls no storage API, sets no
 * cookie, and fires no request; unmounting it (leaving the route)
 * discards the lot. That is the posture's whole hygiene claim, and
 * it is true by construction.
 */
export type StationPanel =
  | {
      kind: "question";
      label: string;
      domain: string;
      stem: string;
      options: string[];
    }
  | { kind: "lineup"; certName: string; items: string[] }
  | { kind: "drill"; certName: string; domain: string; stem: string };

const ADVANCE_MS = 50_000;
const IDLE_RESET_MS = 10 * 60_000;
const TICK_MS = 1_000;

export default function StationDisplay({
  panels,
  dayLabel,
}: {
  panels: StationPanel[];
  dayLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const lastAdvance = useRef<number>(0);
  const lastInteract = useRef<number>(0);

  const go = (next: number) => {
    setIndex(((next % panels.length) + panels.length) % panels.length);
    lastAdvance.current = Date.now();
  };

  useEffect(() => {
    if (lastAdvance.current === 0) {
      const start = Date.now();
      lastAdvance.current = start;
      lastInteract.current = start;
    }
    const t = setInterval(() => {
      const now = Date.now();
      if (now - lastInteract.current >= IDLE_RESET_MS) {
        // Idle reset: back to the day's first panel, cycle resumes.
        lastInteract.current = now;
        lastAdvance.current = now;
        setPaused(false);
        setIndex(0);
        return;
      }
      if (!paused && now - lastAdvance.current >= ADVANCE_MS) {
        lastAdvance.current = now;
        setIndex((i) => (i + 1) % panels.length);
      }
    }, TICK_MS);
    return () => clearInterval(t);
  }, [paused, panels.length]);

  const interact = () => {
    lastInteract.current = Date.now();
    setPaused(true);
  };

  const panel = panels[index];

  return (
    <div
      className="station-shell"
      onPointerDown={interact}
      onKeyDown={interact}
    >
      <p className="station-kicker">
        📺 Station Mode · {dayLabel} · Panel {index + 1} of {panels.length}
        {paused ? " · Paused" : ""}
      </p>

      <div className="station-panel" role="region" aria-label="Station display panel">
        {panel.kind === "question" && (
          <>
            <p className="station-domain">
              ❓ {panel.label} — {panel.domain}
            </p>
            <p className="station-stem">{panel.stem}</p>
            <ol className="station-options">
              {panel.options.map((opt, i) => (
                <li key={i}>
                  <b>{String.fromCharCode(65 + i)}.</b> {opt}
                </li>
              ))}
            </ol>
            <p className="station-note">
              The whole Desk got this one today. Answer it on your own device — the
              Daily Size-Up keeps your record; this screen keeps nothing.
            </p>
          </>
        )}

        {panel.kind === "lineup" && (
          <>
            <p className="station-domain">
              🧩 Today&apos;s Line-Up — {panel.certName}
            </p>
            <p className="station-note" style={{ marginTop: 0 }}>
              Sixteen confusable items, four groups of four, one right sort. Call the
              groups aloud — the board itself, with its rules, is on the Daily Board.
            </p>
            <ul className="station-items">
              {panel.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        )}

        {panel.kind === "drill" && (
          <>
            <p className="station-domain">
              🔁 Crew Drill — {panel.certName} · {panel.domain}
            </p>
            <p className="station-stem">{panel.stem}</p>
            <p className="station-note">
              Work it aloud as a crew. The answer and its why live in the practice
              banks on your own devices — this screen only asks.
            </p>
          </>
        )}
      </div>

      <div className="station-controls">
        <button type="button" aria-label="Previous panel" onClick={() => go(index - 1)}>
          ◀
        </button>
        <button type="button" aria-label="Next panel" onClick={() => go(index + 1)}>
          ▶
        </button>
        {paused ? (
          <button
            type="button"
            onClick={() => {
              lastInteract.current = Date.now();
              lastAdvance.current = Date.now();
              setPaused(false);
            }}
          >
            Resume the cycle
          </button>
        ) : (
          <button type="button" onClick={() => setPaused(true)}>
            Hold this panel
          </button>
        )}
      </div>

      <div className="station-foot">
        <p>
          Station display — today&apos;s training, for the house screen. Your own
          record lives on your own device.
        </p>
        <p style={{ marginBottom: 0 }}>
          <Link className="btn alt" href="/daily-board">
            Exit Station Mode — back to the Daily Board
          </Link>
        </p>
      </div>
    </div>
  );
}
