"use client";

import { useState, useSyncExternalStore } from "react";
import PrintButton from "@/components/PrintButton";

/**
 * Sleep Routine Builder — W8 pattern (Mental Health Briefing §6 tool,
 * Stage 2 Batch 2). A private, on-device checklist builder for sleep around
 * shift work: the reader's own sleep window and cutoff times, and a
 * preparation checklist they assemble from practical steps (dark room,
 * screens away, tomorrow laid out, the door sign). Preparation only — the
 * page states plainly that a checklist is not a sleep program and treats
 * nothing. Saved ONLY in this browser's localStorage (no account tie, no
 * transmission, no analytics — see lib/corner.ts). Print is the export;
 * the two-step Clear wipes the device copy.
 */

const STORAGE_KEY = "pd_sleep_routine_v1";

/* The saved routine is an outside system the render mirrors: the raw
   record is read through useSyncExternalStore (empty on the server and
   through hydration) and applied during the post-hydration re-render —
   the same first paint the mount effect produced. The subscription
   never fires; the snapshot is re-read on every render, and the tool's
   own saves are recognized by their serialization, never re-applied.
   Client-readiness rides the same mechanism: false through hydration,
   true from that re-render on, where setLoaded(true) used to land. */
function subscribeNever(): () => void {
  return () => {};
}
function readStoredRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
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

type SleepState = {
  steps: string[];
  targetWindow: string;
  windDownStart: string;
  caffeineCutoff: string;
  notes: string;
};

const EMPTY: SleepState = {
  steps: [],
  targetWindow: "",
  windDownStart: "",
  caffeineCutoff: "",
  notes: "",
};

const STEPS: { id: string; label: string; hint: string }[] = [
  { id: "lights", label: "Lights down low", hint: "Dim the house — or at least the room you're in — as the wind-down starts." },
  { id: "screens", label: "Screens off or away", hint: "The phone charges somewhere that isn't the bed." },
  { id: "shower", label: "Shower or wash up", hint: "The shift comes off before sleep does. Literally." },
  { id: "clothes", label: "Tomorrow laid out", hint: "Uniform, bag, keys — decided tonight, not at the alarm." },
  { id: "room", label: "Room dark and cool", hint: "Blackout curtains, an eye mask, a fan — whatever makes it cave-like." },
  { id: "sound", label: "Sound handled", hint: "Earplugs, a fan, white noise — or the household's agreed quiet hours." },
  { id: "door", label: "The door sign up", hint: "Day sleep protected like night sleep. The sign is the household agreement, made visible." },
  { id: "food", label: "Last food settled", hint: "Not a rule — just the observation most shift workers make about heavy-and-late." },
];

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid var(--line, #c9ced6)",
  borderRadius: 8,
  fontSize: "1rem",
  background: "#fff",
  color: "inherit",
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontWeight: 600,
  marginBottom: 6,
  fontSize: ".95rem",
};

const hintStyle: React.CSSProperties = {
  color: "var(--slate)",
  fontSize: ".85rem",
  fontWeight: 400,
};

const chipStyle: React.CSSProperties = {
  display: "flex",
  gap: 10,
  alignItems: "flex-start",
  border: "1px solid var(--line, #c9ced6)",
  borderRadius: 8,
  padding: "10px 12px",
  background: "#fff",
  cursor: "pointer",
};

export default function SleepRoutineTool() {
  const [state, setState] = useState<SleepState>(EMPTY);
  const loaded = useSyncExternalStore(subscribeNever, readClientReady, readServerNotReady);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [cleared, setCleared] = useState(false);

  const storedRaw = useSyncExternalStore(subscribeNever, readStoredRaw, () => null);
  const [appliedRaw, setAppliedRaw] = useState<string | null | undefined>(undefined);
  if (appliedRaw !== storedRaw) {
    setAppliedRaw(storedRaw);
    if (storedRaw && storedRaw !== JSON.stringify(state)) {
      try {
        const parsed = JSON.parse(storedRaw) as Partial<SleepState>;
        setState({
          steps: Array.isArray(parsed.steps) ? parsed.steps.filter((x) => typeof x === "string") : [],
          targetWindow: typeof parsed.targetWindow === "string" ? parsed.targetWindow : "",
          windDownStart: typeof parsed.windDownStart === "string" ? parsed.windDownStart : "",
          caffeineCutoff: typeof parsed.caffeineCutoff === "string" ? parsed.caffeineCutoff : "",
          notes: typeof parsed.notes === "string" ? parsed.notes : "",
        });
      } catch {
        /* private mode / storage unavailable — the tool still works for this visit */
      }
    }
  }

  function save(next: SleepState) {
    setState(next);
    setCleared(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable — typed content remains on screen for printing */
    }
  }

  function toggle(id: string) {
    const next = state.steps.includes(id)
      ? state.steps.filter((x) => x !== id)
      : [...state.steps, id];
    save({ ...state, steps: next });
  }

  function clearAll() {
    if (!confirmingClear) {
      setConfirmingClear(true);
      return;
    }
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* nothing else to do — the in-memory copy is wiped below regardless */
    }
    setState(EMPTY);
    setConfirmingClear(false);
    setCleared(true);
  }

  return (
    <div>
      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>My sleep window</h2>
          <p>
            Shift work moves sleep around; the window is still yours to name. Write the one
            you aim at — after nights, after days, and on days off if they differ — plus the
            two times that protect it.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
              gap: 12,
            }}
          >
            <div>
              <label style={labelStyle}>
                Target sleep window
                <input
                  style={inputStyle}
                  type="text"
                  value={state.targetWindow}
                  onChange={(e) => save({ ...state, targetWindow: e.target.value })}
                  placeholder="e.g. 09:00–17:00 after nights"
                  autoComplete="off"
                />
              </label>
            </div>
            <div>
              <label style={labelStyle}>
                Wind-down starts
                <input
                  style={inputStyle}
                  type="text"
                  value={state.windDownStart}
                  onChange={(e) => save({ ...state, windDownStart: e.target.value })}
                  placeholder="e.g. 45 minutes before"
                  autoComplete="off"
                />
              </label>
            </div>
            <div>
              <label style={labelStyle}>
                Caffeine cutoff
                <input
                  style={inputStyle}
                  type="text"
                  value={state.caffeineCutoff}
                  onChange={(e) => save({ ...state, caffeineCutoff: e.target.value })}
                  placeholder="e.g. nothing after 02:00 on shift"
                  autoComplete="off"
                />
              </label>
              <span style={hintStyle}>Your number, from your experience — not a rule from here.</span>
            </div>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>My wind-down steps</h2>
          <p>
            Check the steps that are actually part of your routine — or that you want to be.
            Leave the rest unchecked; a checklist with three honest steps beats one with
            eight aspirational ones. The order is the order you do them in, top to bottom.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 10 }}>
            {STEPS.map((s) => (
              <label key={s.id} style={chipStyle}>
                <input
                  type="checkbox"
                  checked={state.steps.includes(s.id)}
                  onChange={() => toggle(s.id)}
                  style={{ width: 19, height: 19, marginTop: 2, flexShrink: 0 }}
                />
                <span>
                  <span style={{ fontWeight: 600 }}>{s.label}</span>
                  <br />
                  <span style={hintStyle}>{s.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>What I&apos;ve learned about my own sleep</h2>
          <p>
            Nobody&apos;s data — your experience. The room that works, the shift pattern that
            costs the most, the thing that reliably wrecks it. Future-you reads this on the
            rotations when it&apos;s hardest.
          </p>
          <label style={labelStyle}>
            My notes
            <textarea
              style={{ ...inputStyle, minHeight: 96, resize: "vertical" }}
              value={state.notes}
              onChange={(e) => save({ ...state, notes: e.target.value })}
              placeholder="One per line is fine. Plain words are fine."
            />
          </label>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>If it gets bad</h2>
          <p className="crisis-num" style={{ fontSize: "1.1rem" }}>
            <b>988 Suicide &amp; Crisis Lifeline</b> — call or text{" "}
            <b>
              <a href="tel:988">988</a>
            </b>
            , free, confidential, 24/7. <b>Crisis Text Line</b> — text{" "}
            <b>
              <a href="sms:741741">HOME to 741741</a>
            </b>
            . <b>Safe Call Now</b> —{" "}
            <b>
              <a href="tel:+12064593020">(206) 459-3020</a>
            </b>
            , staffed by first responders. In immediate danger, call{" "}
            <b>
              <a href="tel:911">911</a>
            </b>
            .
          </p>
          <p>
            These lines are printed on the page itself, so a paper copy carries them even if
            this device doesn&apos;t.
          </p>
        </div>
      </section>

      <div className="noprint" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <PrintButton />
        <button
          type="button"
          className="btn"
          onClick={clearAll}
          style={confirmingClear ? { borderColor: "#b3271e", color: "#b3271e", fontWeight: 700 } : undefined}
        >
          {confirmingClear ? "Tap again to erase everything on this page" : "Clear this routine"}
        </button>
        <span style={{ color: "var(--slate)", fontSize: ".9rem" }} role="status">
          {!loaded
            ? "Loading your saved routine from this device…"
            : cleared
              ? "Erased from this device. The page is blank."
              : confirmingClear
                ? "One more tap erases it from this device completely. Printing first keeps a paper copy."
                : "Saved on this device as you type. Nothing is sent anywhere — there is nothing to submit."}
        </span>
      </div>
    </div>
  );
}
