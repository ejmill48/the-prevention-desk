"use client";

import { useEffect, useState } from "react";
import PrintButton from "@/components/PrintButton";
import {
  clearVerified,
  readStoredObject,
  writeVerified,
} from "@/lib/wellbeing-store";

/**
 * Shift Recovery Planner — W8 pattern (Mental Health Briefing §6 tool,
 * Stage 2 Batch 2). A private, on-device routine builder for the hours after
 * a shift: the drive home, walking in, food, people time, screens, the sleep
 * block, and before the next shift — each with a "when" and a "my move" the
 * reader writes in their own words. Saved ONLY in this browser's
 * localStorage (no account tie, no transmission, no analytics — the corner's
 * stand-down covers this route in code, see lib/corner.ts). Print is the
 * export; the two-step Clear wipes the device copy.
 */

const STORAGE_KEY = "pd_shift_recovery_v1";

const BLOCKS: { id: string; title: string; prompt: string; whenHint: string; moveHint: string }[] = [
  {
    id: "drive",
    title: "The drive home",
    prompt: "The decompression starts before you're home. Music, a podcast, silence, a call — whatever marks the line between the shift and the rest of the day.",
    whenHint: "Right after shift",
    moveHint: "What's on, or deliberately off",
  },
  {
    id: "arrive",
    title: "Walking in",
    prompt: "The first ten minutes set the tone for everyone, including you. Shoes off, shower, change, a breath before the day's debrief — the small sequence that says the shift is over.",
    whenHint: "First 10 minutes home",
    moveHint: "Your arrival sequence",
  },
  {
    id: "food",
    title: "Food",
    prompt: "A real meal, not whatever is left standing in the fridge door. Written down so nobody has to decide it while tired.",
    whenHint: "Within the first hour",
    moveHint: "The standing plan — or the two or three go-tos",
  },
  {
    id: "people",
    title: "People time",
    prompt: "Family, crew, or deliberately nobody for a while — on purpose, not by drift. A short, actually-present check-in beats an evening of half-present.",
    whenHint: "Evening, or your equivalent",
    moveHint: "Who, and roughly how",
  },
  {
    id: "screens",
    title: "Screens down",
    prompt: "When the phone goes away, and where it charges. The news and the group chat will keep; the wind-down usually won't survive them.",
    whenHint: "An hour before sleep, say",
    moveHint: "Where the phone sleeps",
  },
  {
    id: "sleep",
    title: "The sleep block",
    prompt: "When it starts and what protects it. The Sleep Routine Builder builds this one block out in full — this line is its headline.",
    whenHint: "Your target start",
    moveHint: "What protects it — door sign, phone, household agreement",
  },
  {
    id: "next",
    title: "Before the next shift",
    prompt: "One small thing that makes tomorrow easier, done tonight: bag by the door, food ready, uniform where it belongs, alarm set.",
    whenHint: "Last thing",
    moveHint: "The one small thing",
  },
];

type PlanState = Record<string, string> & { notes: string };

const EMPTY: PlanState = { notes: "" };
for (const b of BLOCKS) {
  EMPTY[`${b.id}When`] = "";
  EMPTY[`${b.id}Move`] = "";
}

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

type LoadState = "none" | "saved" | "corrupt" | "blocked";

/* CX3c source-audit cure (Dec 29, 2026): the load classification
   is the shared wellbeing-store shape — missing key, unreadable
   storage, and bytes that are not a plain JSON object (invalid
   JSON, JSON null, primitives, arrays, empty-string bytes) are
   distinct outcomes; a stored JSON null is corrupt, never a
   blocked read, and wrong-shape bytes are never rendered as a
   saved plan. The load never writes, so stored bytes survive
   every classification untouched. */
export function loadShiftRecovery(
  storage: Storage,
): { plan: PlanState; loadState: LoadState } {
  const load = readStoredObject(storage, STORAGE_KEY);
  if (load.kind !== "object") return { plan: { ...EMPTY }, loadState: load.kind };
  const next: PlanState = { notes: "" };
  for (const key of Object.keys(EMPTY)) {
    next[key] = typeof load.value[key] === "string" ? (load.value[key] as string) : "";
  }
  return { plan: next, loadState: "saved" };
}

/** Save is claimed only on an exact readback (CX3c source-audit
 *  cure): a non-throwing setItem that silently drops the write
 *  no longer wears "saved". */
export function saveShiftRecovery(storage: Storage, plan: PlanState): boolean {
  return writeVerified(storage, STORAGE_KEY, JSON.stringify(plan));
}

/** Erased is claimed only when the key reads back absent. */
export function clearShiftRecovery(storage: Storage): boolean {
  return clearVerified(storage, STORAGE_KEY);
}

export default function ShiftRecoveryTool() {
  const [state, setState] = useState<PlanState>(EMPTY);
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
    const result = loadShiftRecovery(window.localStorage);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: localStorage saved plan is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch — one mount update, no cascade
    setState(result.plan);
    setLoadState(result.loadState);
    setLoaded(true);
  }, []);

  function save(next: PlanState) {
    setState(next);
    setCleared(false);
    setClearFailed(false);
    /* CX3c C1 + source-audit cure: the saved claim rests on an
       exact readback, not on a non-throwing setItem — a silent
       drop withdraws the claim in the same act, the alert below
       speaks, and typed content remains on screen for printing. */
    const ok = saveShiftRecovery(window.localStorage, next);
    setSaveFailed(!ok);
    setSavedOnce(ok);
  }

  function clearAll() {
    if (!confirmingClear) {
      setConfirmingClear(true);
      return;
    }
    if (!clearShiftRecovery(window.localStorage)) {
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
    setState({ ...EMPTY });
    setConfirmingClear(false);
    setCleared(true);
  }

  return (
    <div>
      {BLOCKS.map((b) => (
        <section key={b.id} style={{ paddingTop: 0 }}>
          <div className="card">
            <h2>{b.title}</h2>
            <p>{b.prompt}</p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
                gap: 12,
              }}
            >
              <div>
                <label style={labelStyle}>
                  When
                  <input
                    style={inputStyle}
                    type="text"
                    enterKeyHint="next" value={state[`${b.id}When`]}
                    onChange={(e) => save({ ...state, [`${b.id}When`]: e.target.value })}
                    placeholder={b.whenHint}
                    autoComplete="off"
                  />
                </label>
              </div>
              <div>
                <label style={labelStyle}>
                  My move
                  <input
                    style={inputStyle}
                    type="text"
                    enterKeyHint="next" value={state[`${b.id}Move`]}
                    onChange={(e) => save({ ...state, [`${b.id}Move`]: e.target.value })}
                    placeholder={b.moveHint}
                    autoComplete="off"
                  />
                </label>
                <span style={hintStyle}>In your words — short is fine.</span>
              </div>
            </div>
          </div>
        </section>
      ))}

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>Anything else that&apos;s part of the reset</h2>
          <p>
            The bits that don&apos;t fit a block: the dog, the gym, the yard, the call to a
            parent, the standing Thursday thing. If it&apos;s part of how you come back from a
            shift, it belongs on the plan.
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
            These lines are printed on the plan itself, so the paper copy carries them even if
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
          {confirmingClear ? "Tap again to erase everything on this plan" : "Clear this plan"}
        </button>
        <span style={{ color: "var(--slate)", fontSize: ".9rem" }} role="status">
          {!loaded
            ? "Loading your saved plan from this device…"
            : cleared
              ? "Erased from this device. The planner is blank."
              : confirmingClear
                ? "One more tap erases it from this device completely. Printing first keeps a paper copy."
                : saveFailed || clearFailed
                  ? "Not saved on this device right now. Nothing is sent anywhere — there is nothing to submit."
                  : loadState === "none" && !savedOnce
                    ? "No saved plan on this device yet. What you type saves on this device; nothing is sent anywhere — there is nothing to submit."
                    : loadState === "corrupt" && !savedOnce
                      ? "The saved plan on this device could not be read, so this form started blank — nothing has been overwritten. Typing will save a new plan on this device; nothing is sent anywhere."
                      : loadState === "blocked" && !savedOnce
                        ? "This browser would not let the planner read its saved plan, so this form started blank — any saved plan was not touched. Nothing is sent anywhere — there is nothing to submit."
                        : "Saved on this device as you type. Nothing is sent anywhere — there is nothing to submit."}
        </span>
        <span role="alert" style={{ color: "#b3271e", fontSize: ".9rem", fontWeight: 600 }}>
          {saveFailed
            ? "This plan could not be saved on this device — it is on screen only. Print it to keep a paper copy before you leave this page."
            : clearFailed
              ? "This plan could not be erased from this device — it is still here. Try clearing again, or clear this site's storage in your browser settings."
              : ""}
        </span>
      </div>
    </div>
  );
}
