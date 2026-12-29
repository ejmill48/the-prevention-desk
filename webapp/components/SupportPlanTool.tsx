"use client";

import { useEffect, useState } from "react";
import PrintButton from "@/components/PrintButton";
import {
  clearVerified,
  readStoredObject,
  writeVerified,
} from "@/lib/wellbeing-store";

/**
 * W8 — Your Support Plan, the tool (Stage 2 build, Oct 23, 2026).
 *
 * THE SETTLED FORK (ruled Oct 21, 2026, sheet 6 / C-F6; carried in
 * the Development Plan §6): the Support Plan is a LOCAL-ONLY +
 * PRINT-ONLY worksheet. Everything typed here is stored in this
 * browser's localStorage on this device only. It is never
 * transmitted, never tied to an account, never read by the Desk,
 * and never goes anywhere near an employer. Export = print.
 * Delete = the Clear button below, which wipes the stored copy.
 *
 * The privacy fact is printed ON the page (see the page that renders
 * this tool) and inside the printed plan itself — a reader never has
 * to take the tool's word for it from a policy page.
 *
 * Discipline: no form element, no submit, no network call of any
 * kind, no analytics event. Keystrokes write to localStorage and
 * nowhere else. There is deliberately no risk scoring, no
 * assessment, and no sharing affordance of any kind.
 */
const STORAGE_KEY = "pd_support_plan_v1";

interface Contact {
  name: string;
  reach: string;
}

interface Plan {
  people: Contact[];
  peer: Contact;
  eap: Contact;
  chaplain: Contact;
  counselor: Contact;
  helps: string;
  firstMoves: string;
}

const EMPTY: Plan = {
  people: [
    { name: "", reach: "" },
    { name: "", reach: "" },
    { name: "", reach: "" },
  ],
  peer: { name: "", reach: "" },
  eap: { name: "", reach: "" },
  chaplain: { name: "", reach: "" },
  counselor: { name: "", reach: "" },
  helps: "",
  firstMoves: "",
};

/* CX3c C1: load outcome is a named state — no-saved-plan, corrupt
   save and blocked read never collapse to the same blank form.
   CX3c source-audit cure (Dec 29, 2026): the classification is the
   shared wellbeing-store shape — bytes that are not a plain JSON
   object (invalid JSON, JSON null, primitives, arrays,
   empty-string bytes) are corrupt, never a saved plan rendered
   blank; only a missing key is "none" and only an unreadable
   store is "blocked". The load never writes, so stored bytes
   survive every classification untouched. */
type LoadState = "none" | "saved" | "corrupt" | "blocked";

export function loadPlanFrom(
  storage: Storage,
): { plan: Plan; loadState: LoadState } {
  const load = readStoredObject(storage, STORAGE_KEY);
  if (load.kind !== "object") return { plan: EMPTY, loadState: load.kind };
  const parsed = load.value as Partial<Plan>;
  return {
    loadState: "saved",
    plan: {
      people: [0, 1, 2].map((i) => ({
        name: parsed.people?.[i]?.name ?? "",
        reach: parsed.people?.[i]?.reach ?? "",
      })),
      peer: { name: parsed.peer?.name ?? "", reach: parsed.peer?.reach ?? "" },
      eap: { name: parsed.eap?.name ?? "", reach: parsed.eap?.reach ?? "" },
      chaplain: { name: parsed.chaplain?.name ?? "", reach: parsed.chaplain?.reach ?? "" },
      counselor: { name: parsed.counselor?.name ?? "", reach: parsed.counselor?.reach ?? "" },
      helps: typeof parsed.helps === "string" ? parsed.helps : "",
      firstMoves: typeof parsed.firstMoves === "string" ? parsed.firstMoves : "",
    },
  };
}

function loadPlan(): { plan: Plan; loadState: LoadState } {
  return loadPlanFrom(window.localStorage);
}

/** Save is claimed only on an exact readback (CX3c source-audit
 *  cure): a non-throwing setItem that silently drops the write
 *  no longer wears "saved". */
export function saveSupportPlan(storage: Storage, plan: Plan): boolean {
  return writeVerified(storage, STORAGE_KEY, JSON.stringify(plan));
}

/** Erased is claimed only when the key reads back absent. */
export function clearSupportPlan(storage: Storage): boolean {
  return clearVerified(storage, STORAGE_KEY);
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid var(--line, #c9ced6)",
  borderRadius: 8,
  fontSize: "1rem",
  background: "var(--paper, #fff)",
  color: "inherit",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontWeight: 600,
  marginBottom: 6,
  fontSize: ".95rem",
};

function ContactRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: Contact;
  onChange: (v: Contact) => void;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: 12,
        marginBottom: 14,
      }}
    >
      <div>
        <label style={labelStyle}>
          {label}
          <input
            type="text"
            style={inputStyle}
            enterKeyHint="next" value={value.name}
            placeholder="Name"
            autoComplete="off"
            onChange={(e) => onChange({ ...value, name: e.target.value })}
          />
        </label>
        <span style={{ color: "var(--slate)", fontSize: ".85rem" }}>{hint}</span>
      </div>
      <div>
        <label style={labelStyle}>
          How to reach them
          <input
            type="text"
            style={inputStyle}
            enterKeyHint="next" value={value.reach}
            placeholder="Phone, or where they are"
            autoComplete="off"
            onChange={(e) => onChange({ ...value, reach: e.target.value })}
          />
        </label>
      </div>
    </div>
  );
}

export default function SupportPlanTool() {
  const [plan, setPlan] = useState<Plan>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);
  /* CX3c C1: persistence honesty + the write-back fence. There is no
     autosave effect: writes happen only inside an edit, so a failed
     or corrupt load can never trigger a write over the stored bytes,
     and a successful clear is never re-saved under the saved claim. */
  const [loadState, setLoadState] = useState<LoadState | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [clearFailed, setClearFailed] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [savedOnce, setSavedOnce] = useState(false);

  useEffect(() => {
    const result = loadPlan();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: localStorage saved plan is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch and useSyncExternalStore would change first-paint sequencing (parsed values also need a cached-identity snapshot) — one mount/key-change update, no cascade
    setPlan(result.plan);
    setLoadState(result.loadState);
    setLoaded(true);
  }, []);

  const updatePlan = (next: Plan) => {
    setPlan(next);
    setCleared(false);
    setClearFailed(false);
    /* CX3c C1 + source-audit cure: the saved claim rests on an
       exact readback, not on a non-throwing setItem — a silent
       drop withdraws the claim in the same act; the plan stays
       on screen and prints. */
    const ok = saveSupportPlan(window.localStorage, next);
    setSaveFailed(!ok);
    setSavedOnce(ok);
  };

  const setPerson = (i: number, v: Contact) =>
    updatePlan({ ...plan, people: plan.people.map((c, j) => (j === i ? v : c)) });

  const clearAll = () => {
    if (!clearSupportPlan(window.localStorage)) {
      /* CX3c C1 + source-audit cure: an unverified clear never
         reports erased — the plan stays, on screen and in the
         store, until a readback proves the key is gone. */
      setConfirmingClear(false);
      setClearFailed(true);
      return;
    }
    setPlan(EMPTY);
    setConfirmingClear(false);
    setClearFailed(false);
    setSaveFailed(false);
    setSavedOnce(false);
    setCleared(true);
  };

  return (
    <div>
      <article className="card">
        <h2>My people</h2>
        <p>
          The two or three humans you would actually call — not the whole contact
          list. A name and the fastest way to reach them is the whole entry.
        </p>
        {plan.people.map((c, i) => (
          <ContactRow
            key={i}
            label={`Person ${i + 1}`}
            hint={i === 0 ? "The first call." : "A backup, in case the first call doesn't pick up."}
            value={c}
            onChange={(v) => setPerson(i, v)}
          />
        ))}
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <h2>My professional doors</h2>
        <p>
          The systems, written down while it&apos;s calm. The{" "}
          Support Systems page explains what each one is; this is where their
          numbers live.
        </p>
        <ContactRow
          label="Peer support"
          hint="Your team's contact, or the person you'd ask for them."
          value={plan.peer}
          onChange={(v) => updatePlan({ ...plan, peer: v })}
        />
        <ContactRow
          label="EAP"
          hint="The number from your insurance card, HR page, or station poster."
          value={plan.eap}
          onChange={(v) => updatePlan({ ...plan, eap: v })}
        />
        <ContactRow
          label="Chaplain"
          hint="Department or hospital chaplain — for every faith and none."
          value={plan.chaplain}
          onChange={(v) => updatePlan({ ...plan, chaplain: v })}
        />
        <ContactRow
          label="Counselor / therapist"
          hint="If you have one. Blank is a fine answer today."
          value={plan.counselor}
          onChange={(v) => updatePlan({ ...plan, counselor: v })}
        />
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <h2>What has helped before</h2>
        <p>
          Not what should help — what has, for you, on the days you remember.
          A walk, a person, a place, a routine. Future-you, on a worse day,
          reads this list first.
        </p>
        <label style={labelStyle}>
          What helps me
          <textarea
            style={{ ...inputStyle, minHeight: 96, resize: "vertical" }}
            value={plan.helps}
            placeholder="One per line is fine. Plain words are fine."
            onChange={(e) => updatePlan({ ...plan, helps: e.target.value })}
          />
        </label>
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <h2>My first moves on a hard day</h2>
        <p>
          The short list, in order, written by calm-you for the other one.
          Small and doable beats complete and ignored.
        </p>
        <label style={labelStyle}>
          First moves
          <textarea
            style={{ ...inputStyle, minHeight: 96, resize: "vertical" }}
            value={plan.firstMoves}
            placeholder="1. …  2. …  3. …"
            onChange={(e) => updatePlan({ ...plan, firstMoves: e.target.value })}
          />
        </label>
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <h2>If it gets bad</h2>
        <p className="crisis-num" style={{ fontSize: "1.1rem" }}>
          <b>988 Suicide &amp; Crisis Lifeline</b> — call or text <b>988</b>, free,
          confidential, 24/7. <b>Crisis Text Line</b> — text <b>HOME to 741741</b>.{" "}
          <b>Responder Health</b> — <b>(253) 243-3701</b>, staffed by first responders.
          In immediate danger, call <b>911</b>.
        </p>
        <p>
          These lines are printed on the plan itself, so the paper copy in a
          wallet or a locker carries them even if this device doesn&apos;t.
        </p>
      </article>

      <div
        className="no-print"
        style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 20, alignItems: "center" }}
      >
        <PrintButton />
        {confirmingClear ? (
          <>
            <span>Erase everything on this plan, on this device?</span>
            <button type="button" className="btn" onClick={clearAll}>
              Yes — erase it
            </button>
            <button type="button" className="btn" onClick={() => setConfirmingClear(false)}>
              Keep it
            </button>
          </>
        ) : (
          <button type="button" className="btn" onClick={() => setConfirmingClear(true)}>
            Clear this plan
          </button>
        )}
        <span style={{ color: "var(--slate)", fontSize: ".9rem" }} role="status">
          {!loaded
            ? "Loading your saved plan from this device…"
            : cleared
              ? "Erased from this device. The plan is blank."
              : saveFailed || clearFailed
                ? "Not saved on this device right now. Nothing is sent anywhere — there is nothing to submit."
                : loadState === "none" && !savedOnce
                  ? "No saved plan on this device yet. What you type saves on this device; nothing is sent anywhere — there is nothing to submit."
                  : loadState === "corrupt" && !savedOnce
                    ? "The saved plan on this device could not be read, so this form started blank — the stored copy has not been overwritten. Typing will save a new plan on this device; nothing is sent anywhere."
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
