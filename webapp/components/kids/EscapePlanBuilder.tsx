"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { KIDS_KEYS } from "@/lib/kids-progress";

/**
 * Family Escape Plan Builder — prompt Phase 6 (Dev Tranche 3).
 *
 * A family builds its home fire escape plan together on a tap-grid:
 * room squares, doors, windows, smoke alarms, way-out arrows, and
 * the meeting-place star — the exact elements of the packet's
 * canon (§1, EP-01…EP-09: draw the map, show doors and windows,
 * two ways out, mark the alarms, star the meeting place).
 *
 * PRIVACY, BY ARCHITECTURE (Gate Block G packet, COPPA item 6):
 * no address is asked, no name is asked, nothing is typed anywhere
 * (there is no text field in this tool at all). The plan lives only
 * in this browser's local storage on this device and in the family's
 * own printout. The component makes zero network calls. Clearing
 * the browser's site data erases the plan — the printed copy is
 * the family's keepsake, per EP-20 ("Print your plan and put it
 * where your whole family can see it").
 */

const COLS = 10;
const ROWS = 8;

type CellType = "room" | "door" | "window" | "alarm" | "exit" | "meeting";
type Cells = Record<string, CellType>;

const TOOLS: { id: CellType | "erase"; label: string; emoji: string }[] = [
  { id: "room", label: "Room square", emoji: "🧱" },
  { id: "door", label: "Door", emoji: "🚪" },
  { id: "window", label: "Window", emoji: "🪟" },
  { id: "alarm", label: "Smoke alarm", emoji: "🔔" },
  { id: "exit", label: "Way out arrow", emoji: "➡️" },
  { id: "meeting", label: "Meeting place star", emoji: "⭐" },
  { id: "erase", label: "Eraser", emoji: "🧽" },
];

const CELL_EMOJI: Record<CellType, string> = {
  room: "🧱",
  door: "🚪",
  window: "🪟",
  alarm: "🔔",
  exit: "➡️",
  meeting: "⭐",
};

const CELL_NAME: Record<CellType, string> = {
  room: "room square",
  door: "door",
  window: "window",
  alarm: "smoke alarm",
  exit: "way out arrow",
  meeting: "meeting place star",
};

/** A small starter home: one floor, three rooms, doors, a window,
 *  one alarm, two ways out, and the meeting star in the yard. */
function simpleHome(): Cells {
  const cells: Cells = {};
  const room = (c: number, r: number) => {
    cells[`${c},${r}`] = "room";
  };
  for (let c = 1; c <= 8; c++) {
    room(c, 1);
    room(c, 6);
  }
  for (let r = 1; r <= 6; r++) {
    room(1, r);
    room(4, r);
    room(8, r);
  }
  cells["2,6"] = "door";
  cells["6,6"] = "door";
  cells["4,3"] = "door";
  cells["6,1"] = "window";
  cells["8,4"] = "window";
  cells["2,1"] = "alarm";
  cells["2,7"] = "exit";
  cells["7,7"] = "exit";
  cells["9,7"] = "meeting";
  return cells;
}

function loadCells(raw: string | null): Cells {
  try {
    if (!raw) return {};
    const parsed = JSON.parse(raw) as { cells?: Cells };
    return parsed && typeof parsed.cells === "object" && parsed.cells ? parsed.cells : {};
  } catch {
    return {};
  }
}

/* The saved plan is an outside system the render mirrors: the raw
   record is read through useSyncExternalStore (empty on the server and
   through hydration) and applied during the post-hydration re-render —
   the same first paint the mount effect produced. The subscription
   never fires; the snapshot is re-read on every render, and the
   write-back effect's own writes are recognized by their
   serialization, never re-applied. Client-readiness rides the same
   mechanism: false through hydration, true from that re-render on,
   where setLoaded(true) used to land — so the write-back still never
   fires before the saved cells are in. */
function subscribeNever(): () => void {
  return () => {};
}
function readStoredRaw(): string | null {
  try {
    return window.localStorage.getItem(KIDS_KEYS.escapePlan);
  } catch {
    return null;
  }
}
function readClientReady(): boolean {
  return true;
}
function readServerNotReady(): boolean {
  return false;
}

export default function EscapePlanBuilder() {
  const [cells, setCells] = useState<Cells>({});
  const [tool, setTool] = useState<CellType | "erase">("room");
  const loaded = useSyncExternalStore(subscribeNever, readClientReady, readServerNotReady);
  const [clearArmed, setClearArmed] = useState(false);

  const storedRaw = useSyncExternalStore(subscribeNever, readStoredRaw, () => null);
  const [appliedRaw, setAppliedRaw] = useState<string | null | undefined>(undefined);
  if (appliedRaw !== storedRaw) {
    setAppliedRaw(storedRaw);
    if (storedRaw !== null && storedRaw !== JSON.stringify({ cells })) {
      setCells(loadCells(storedRaw));
    }
  }

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(KIDS_KEYS.escapePlan, JSON.stringify({ cells }));
    } catch {
      /* the builder works without storage; printing still works */
    }
  }, [cells, loaded]);

  const counts = Object.values(cells).reduce<Record<string, number>>((acc, t) => {
    acc[t] = (acc[t] ?? 0) + 1;
    return acc;
  }, {});
  const checks = [
    { ok: (counts.room ?? 0) >= 4, label: "Draw a map of your home (EP-01)" },
    { ok: (counts.door ?? 0) >= 1 && (counts.window ?? 0) >= 1, label: "Show every door and every window (EP-02)" },
    { ok: (counts.exit ?? 0) >= 2, label: "Find two ways out (EP-03)" },
    { ok: (counts.alarm ?? 0) >= 1, label: "Mark your smoke alarms on the map (EP-08)" },
    { ok: (counts.meeting ?? 0) >= 1, label: "Put a star where your family will meet outside (EP-07)" },
  ];
  const allChecked = checks.every((c) => c.ok);

  const tapCell = useCallback(
    (key: string) => {
      setClearArmed(false);
      setCells((prev) => {
        const next = { ...prev };
        if (tool === "erase") delete next[key];
        else if (next[key] === tool) delete next[key];
        else next[key] = tool;
        return next;
      });
    },
    [tool],
  );

  const speak = useCallback((text: string) => {
    try {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    } catch {
      /* text is always on screen */
    }
  }, []);

  return (
    <div className="kids-builder">
      <div className="kids-game-card">
        <p className="kids-game-emoji" aria-hidden="true">🗺️</p>
        <h2>Build your family escape plan</h2>
        <p className="kids-game-text">
          Grown-ups and kids build this together. Pick a tool, then tap
          squares on the map to draw your home. Your plan is kept only on
          this device — no address, no names, nothing is sent anywhere.
        </p>
        <div className="kids-game-controls kids-noprint">
          <button
            type="button"
            className="kids-btn kids-btn-listen"
            onClick={() =>
              speak("Build your family escape plan together. Draw a map of your home. Show every door and every window. Find two ways out. Mark your smoke alarms. Put a star where your family will meet outside.")
            }
          >
            🔊 Listen to the steps
          </button>
          <button type="button" className="kids-btn kids-btn-plain" onClick={() => setCells(simpleHome())}>
            🏠 Start with a simple home
          </button>
          <button
            type="button"
            className="kids-btn kids-btn-plain"
            onClick={() => {
              if (clearArmed) {
                setCells({});
                setClearArmed(false);
              } else {
                setClearArmed(true);
              }
            }}
          >
            {clearArmed ? "Tap again to clear the whole map" : "🧽 Clear the map"}
          </button>
        </div>

        <div className="kids-tool-palette kids-noprint" role="group" aria-label="Plan tools">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`kids-tool-btn${tool === t.id ? " is-active" : ""}`}
              aria-pressed={tool === t.id}
              onClick={() => setTool(t.id)}
            >
              <span aria-hidden="true">{t.emoji}</span> {t.label}
            </button>
          ))}
        </div>

        <div className="kids-plan-sheet kids-escape-print">
          <p className="kids-plan-title">Our Family Escape Plan — Junior Fire Academy · The Prevention Desk</p>
          <div className="kids-plan-grid" role="group" aria-label="Escape plan map grid">
            {Array.from({ length: ROWS }, (_, r) =>
              Array.from({ length: COLS }, (_, c) => {
                const key = `${c},${r}`;
                const type = cells[key];
                return (
                  <button
                    key={key}
                    type="button"
                    className={`kids-plan-cell${type ? ` is-${type}` : ""}`}
                    aria-label={`Row ${r + 1}, square ${c + 1}: ${type ? CELL_NAME[type] : "empty"}. Tap to ${tool === "erase" ? "erase" : `place ${tool === "room" ? "a room square" : tool}`}.`}
                    onClick={() => tapCell(key)}
                  >
                    <span aria-hidden="true">{type ? CELL_EMOJI[type] : ""}</span>
                  </button>
                );
              }),
            )}
          </div>
          <div className="kids-plan-legend">
            <span>🧱 Room</span>
            <span>🚪 Door</span>
            <span>🪟 Window</span>
            <span>🔔 Smoke alarm</span>
            <span>➡️ Way out</span>
            <span>⭐ Meeting place</span>
          </div>
          <p className="kids-plan-practice">
            Practice your plan with everyone in your home, two times every
            year. Get out and stay out — never go back in. When your plan is
            finished, print it and put it where your whole family can see it.
          </p>
        </div>

        <div className="kids-inspector-checklist">
          <h3>📋 Plan checklist</h3>
          <ul>
            {checks.map((c) => (
              <li key={c.label} className={c.ok ? "is-checked" : ""}>
                <span aria-hidden="true">{c.ok ? "☑️" : "⬜"}</span> {c.label}
              </li>
            ))}
          </ul>
          <p className="kids-game-progress" role="status">
            {allChecked
              ? "Your plan has every part. Print it for the fridge — and practice it together! 🎉"
              : "Keep building — the checklist shows what a complete plan needs."}
          </p>
        </div>

        <div className="kids-game-controls kids-noprint">
          <button type="button" className="kids-btn" onClick={() => window.print()}>
            🖨️ Print our plan
          </button>
          <Link className="kids-btn kids-btn-plain" href="/start-here/kids-corner/passport">
            📕 See your Passport
          </Link>
        </div>
        <p className="kids-game-fineprint">
          A door can be one way out, and a window can be the second way out.
          If smoke or fire blocks one way out, use the second way out. Meet
          outside, in front of your home — a big tree, a mailbox, or a
          neighbor&apos;s house makes a good meeting place.
        </p>
      </div>
    </div>
  );
}
