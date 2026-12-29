"use client";

import { useEffect, useState } from "react";
import PrintButton from "@/components/PrintButton";
import {
  clearVerified,
  readStoredObject,
  writeVerified,
} from "@/lib/wellbeing-store";

/**
 * Stress Reflection — W8 pattern (Mental Health Briefing §6 tool, Stage 2 Batch 2).
 *
 * A private, on-device reflection activity: name what is loud, remember what
 * has helped, choose one small next step. Saved ONLY in this browser's
 * localStorage (there is no account tie, no transmission, and no analytics —
 * the corner's transmission stand-down covers this route in code, see
 * lib/corner.ts). Print (or save-as-PDF) is the export; the two-step Clear
 * wipes the device copy. There is NO scoring anywhere in this tool by design:
 * selections are never counted, totaled, or turned into a level or verdict.
 */

const STORAGE_KEY = "pd_stress_reflection_v1";

type ReflectionState = {
  stressors: string[];
  stressorNotes: string;
  helps: string[];
  helpNotes: string;
  nextStep: string;
};

const EMPTY: ReflectionState = {
  stressors: [],
  stressorNotes: "",
  helps: [],
  helpNotes: "",
  nextStep: "",
};

const STRESSORS: { id: string; label: string; hint: string }[] = [
  { id: "calls", label: "Call volume", hint: "The sheer number of runs." },
  { id: "stuck-call", label: "A call that stuck", hint: "One that keeps replaying." },
  { id: "sleep", label: "Broken sleep", hint: "On shift, off shift, or both." },
  { id: "staffing", label: "Short-handed", hint: "Doing the work of more people than are on the floor." },
  { id: "station", label: "Station friction", hint: "Conflict or tension with the crew." },
  { id: "home", label: "Home friction", hint: "The job landing on the people at home — or home landing on the job." },
  { id: "money", label: "Money and paperwork", hint: "Bills, forms, the process, the wait." },
  { id: "health", label: "Health", hint: "Yours, or someone you love." },
  { id: "other", label: "Something else", hint: "Use the notes line below — your words count." },
];

const HELPS: { id: string; label: string; hint: string }[] = [
  { id: "move", label: "Moving", hint: "A walk, a workout, yard work — anything with legs." },
  { id: "talk", label: "Talking it out", hint: "A person who gets it." },
  { id: "quiet", label: "Quiet", hint: "Solitude on purpose, not disappearance by default." },
  { id: "outside", label: "Outside time", hint: "Air and light, somewhere that isn't the station or the couch." },
  { id: "basics", label: "The basics", hint: "Food, water, a real attempt at sleep." },
  { id: "write", label: "Writing it down", hint: "Out of your head, onto paper." },
  { id: "routine", label: "A routine", hint: "The drive, the shower, the order of things." },
  { id: "practice", label: "Faith or practice", hint: "Prayer, meditation, a meeting — whatever yours is." },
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

type LoadState = "none" | "saved" | "corrupt" | "blocked";

/* CX3c source-audit cure (Dec 29, 2026): the load classification
   is the shared wellbeing-store shape — missing key, unreadable
   storage, and bytes that are not a plain JSON object (invalid
   JSON, JSON null, primitives, arrays, empty-string bytes) are
   distinct outcomes; a stored JSON null is corrupt, never a
   blocked read, and wrong-shape bytes are never rendered as a
   saved reflection. The load never writes, so stored bytes
   survive every classification untouched. */
export function loadStressReflection(
  storage: Storage,
): { state: ReflectionState; loadState: LoadState } {
  const load = readStoredObject(storage, STORAGE_KEY);
  if (load.kind !== "object") return { state: { ...EMPTY }, loadState: load.kind };
  const parsed = load.value;
  return {
    loadState: "saved",
    state: {
      stressors: Array.isArray(parsed.stressors) ? parsed.stressors.filter((x) => typeof x === "string") : [],
      stressorNotes: typeof parsed.stressorNotes === "string" ? parsed.stressorNotes : "",
      helps: Array.isArray(parsed.helps) ? parsed.helps.filter((x) => typeof x === "string") : [],
      helpNotes: typeof parsed.helpNotes === "string" ? parsed.helpNotes : "",
      nextStep: typeof parsed.nextStep === "string" ? parsed.nextStep : "",
    },
  };
}

/** Save is claimed only on an exact readback (CX3c source-audit
 *  cure): a non-throwing setItem that silently drops the write
 *  no longer wears "saved". */
export function saveStressReflection(
  storage: Storage,
  state: ReflectionState,
): boolean {
  return writeVerified(storage, STORAGE_KEY, JSON.stringify(state));
}

/** Erased is claimed only when the key reads back absent. */
export function clearStressReflection(storage: Storage): boolean {
  return clearVerified(storage, STORAGE_KEY);
}

export default function StressReflectionTool() {
  const [state, setState] = useState<ReflectionState>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [cleared, setCleared] = useState(false);
  /* CX3c C1: persistence honesty — load outcome, per-save confirmation
     and clear outcome are distinct states; none wears another. */
  const [loadState, setLoadState] = useState<"none" | "saved" | "corrupt" | "blocked" | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [clearFailed, setClearFailed] = useState(false);
  const [savedOnce, setSavedOnce] = useState(false);

  useEffect(() => {
    const result = loadStressReflection(window.localStorage);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: localStorage saved reflection is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch — one mount update, no cascade
    setState(result.state);
    setLoadState(result.loadState);
    setLoaded(true);
  }, []);

  function save(next: ReflectionState) {
    setState(next);
    setCleared(false);
    setClearFailed(false);
    /* CX3c C1 + source-audit cure: the saved claim rests on an
       exact readback, not on a non-throwing setItem — a silent
       drop withdraws the claim in the same act, the alert below
       speaks, and typed content remains on screen for printing. */
    const ok = saveStressReflection(window.localStorage, next);
    setSaveFailed(!ok);
    setSavedOnce(ok);
  }

  function toggle(group: "stressors" | "helps", id: string) {
    const cur = state[group];
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    save({ ...state, [group]: next });
  }

  function clearAll() {
    if (!confirmingClear) {
      setConfirmingClear(true);
      return;
    }
    if (!clearStressReflection(window.localStorage)) {
      /* CX3c C1 + source-audit cure: an unverified clear never
         reports erased — content and the stored copy stay, and
         the alert names the failure. */
      setConfirmingClear(false);
      setClearFailed(true);
      return;
    }
    setClearFailed(false);
    setSaveFailed(false);
    setSavedOnce(false);
    setState(EMPTY);
    setConfirmingClear(false);
    setCleared(true);
  }

  function chipGroup(
    group: "stressors" | "helps",
    items: { id: string; label: string; hint: string }[],
  ) {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 10 }}>
        {items.map((it) => (
          <label key={it.id} style={chipStyle}>
            <input
              type="checkbox"
              checked={state[group].includes(it.id)}
              onChange={() => toggle(group, it.id)}
              style={{ width: 19, height: 19, marginTop: 2, flexShrink: 0 }}
            />
            <span>
              <span style={{ fontWeight: 600 }}>{it.label}</span>
              <br />
              <span style={hintStyle}>{it.hint}</span>
            </span>
          </label>
        ))}
      </div>
    );
  }

  return (
    <div>
      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>What&apos;s loud right now</h2>
          <p>
            Mark what&apos;s true today — all of it, some of it, none of it. There is no score,
            no total, and nothing here is measured: this is a way to look at the pile, not a
            measurement of you. Naming the parts is the whole exercise.
          </p>
          {chipGroup("stressors", STRESSORS)}
          <div style={{ marginTop: 14 }}>
            <label style={labelStyle}>
              In your words
              <textarea
                style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
                value={state.stressorNotes}
                onChange={(e) => save({ ...state, stressorNotes: e.target.value })}
                placeholder="Anything the boxes missed, said your way."
              />
            </label>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>What has helped before</h2>
          <p>
            Not what should help — what has, for you, on the days you remember. Mark the ones
            that are actually yours; the list you trust is the one you wrote from experience.
          </p>
          {chipGroup("helps", HELPS)}
          <div style={{ marginTop: 14 }}>
            <label style={labelStyle}>
              Anything else that belongs on this list
              <textarea
                style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
                value={state.helpNotes}
                onChange={(e) => save({ ...state, helpNotes: e.target.value })}
                placeholder="One per line is fine. Plain words are fine."
              />
            </label>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>One small next step</h2>
          <p>
            Not a plan, and not the whole pile — one small, doable thing in the next day or
            two, chosen by you. Small and done beats complete and ignored.
          </p>
          <label style={labelStyle}>
            My next step
            <textarea
              style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
              value={state.nextStep}
              onChange={(e) => save({ ...state, nextStep: e.target.value })}
              placeholder="One thing. In your words."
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
            . <b>Responder Health</b> —{" "}
            <b>
              <a href="tel:+12532433701">(253) 243-3701</a>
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
          {confirmingClear ? "Tap again to erase everything on this page" : "Clear this reflection"}
        </button>
        <span style={{ color: "var(--slate)", fontSize: ".9rem" }} role="status">
          {!loaded
            ? "Loading your saved reflection from this device…"
            : cleared
              ? "Erased from this device. The page is blank."
              : confirmingClear
                ? "One more tap erases it from this device completely. Printing first keeps a paper copy."
                : saveFailed || clearFailed
                  ? "Not saved on this device right now. Nothing is sent anywhere — there is nothing to submit."
                  : loadState === "none" && !savedOnce
                    ? "No saved reflection on this device yet. What you write saves on this device; nothing is sent anywhere — there is nothing to submit."
                    : loadState === "corrupt" && !savedOnce
                      ? "The saved reflection on this device could not be read, so this page started blank — nothing has been overwritten. Writing will save a new reflection on this device; nothing is sent anywhere."
                      : loadState === "blocked" && !savedOnce
                        ? "This browser would not let the page read its saved reflection, so it started blank — any saved reflection was not touched. Nothing is sent anywhere — there is nothing to submit."
                        : "Saved on this device as you type. Nothing is sent anywhere — there is nothing to submit."}
        </span>
        <span role="alert" style={{ color: "#b3271e", fontSize: ".9rem", fontWeight: 600 }}>
          {saveFailed
            ? "This reflection could not be saved on this device — it is on screen only. Print it to keep a paper copy before you leave this page."
            : clearFailed
              ? "This reflection could not be erased from this device — it is still here. Try clearing again, or clear this site's storage in your browser settings."
              : ""}
        </span>
      </div>
    </div>
  );
}
