"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import PrintButton from "@/components/PrintButton";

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

/* The saved plan is an outside system the render mirrors: the raw
   record is read through useSyncExternalStore (empty on the server and
   through hydration) and parsed/applied during the post-hydration
   re-render — the same first paint the mount effect produced. The
   subscription never fires; the snapshot is re-read on every render,
   and the write-back effect's own writes are recognized by their
   serialization, never re-applied. Client-readiness rides the same
   mechanism: false through hydration, true from that re-render on,
   where setLoaded(true) used to land. */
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

function parsePlan(raw: string | null): Plan {
  try {
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Plan>;
    return {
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
    };
  } catch {
    return EMPTY;
  }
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
            value={value.name}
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
            value={value.reach}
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
  const loaded = useSyncExternalStore(subscribeNever, readClientReady, readServerNotReady);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const storedRaw = useSyncExternalStore(subscribeNever, readStoredRaw, () => null);
  const [appliedRaw, setAppliedRaw] = useState<string | null | undefined>(undefined);
  if (appliedRaw !== storedRaw) {
    setAppliedRaw(storedRaw);
    if (storedRaw !== JSON.stringify(plan)) setPlan(parsePlan(storedRaw));
  }

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    } catch {
      // Storage full or blocked: the plan still prints from the page;
      // nothing else can be done, and nothing is sent anywhere.
    }
  }, [plan, loaded]);

  const setPerson = (i: number, v: Contact) =>
    setPlan((p) => ({ ...p, people: p.people.map((c, j) => (j === i ? v : c)) }));

  const clearAll = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore — the in-memory reset below is what the reader sees.
    }
    setPlan(EMPTY);
    setConfirmingClear(false);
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
          onChange={(v) => setPlan((p) => ({ ...p, peer: v }))}
        />
        <ContactRow
          label="EAP"
          hint="The number from your insurance card, HR page, or station poster."
          value={plan.eap}
          onChange={(v) => setPlan((p) => ({ ...p, eap: v }))}
        />
        <ContactRow
          label="Chaplain"
          hint="Department or hospital chaplain — for every faith and none."
          value={plan.chaplain}
          onChange={(v) => setPlan((p) => ({ ...p, chaplain: v }))}
        />
        <ContactRow
          label="Counselor / therapist"
          hint="If you have one. Blank is a fine answer today."
          value={plan.counselor}
          onChange={(v) => setPlan((p) => ({ ...p, counselor: v }))}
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
            onChange={(e) => setPlan((p) => ({ ...p, helps: e.target.value }))}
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
            onChange={(e) => setPlan((p) => ({ ...p, firstMoves: e.target.value }))}
          />
        </label>
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <h2>If it gets bad</h2>
        <p className="crisis-num" style={{ fontSize: "1.1rem" }}>
          <b>988 Suicide &amp; Crisis Lifeline</b> — call or text <b>988</b>, free,
          confidential, 24/7. <b>Crisis Text Line</b> — text <b>HOME to 741741</b>.{" "}
          <b>Safe Call Now</b> — <b>(206) 459-3020</b>, staffed by first responders.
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
        <span style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          {loaded
            ? "Saved on this device as you type. Nothing is sent anywhere — there is nothing to submit."
            : "Loading your saved plan from this device…"}
        </span>
      </div>
    </div>
  );
}
