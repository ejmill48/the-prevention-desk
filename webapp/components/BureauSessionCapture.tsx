"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Bureau Console — Stage 4 (Oct 27, 2026): the C-III-3 CAPTURE
 * surfaces. Stage 3 built the session machinery (open · attendance
 * · completions · close) behind the admin route; this component is
 * the rendered surface those acts are captured through: open a
 * drill-night session for the whole roster, mark attendance as the
 * night runs, record completions, close — the close act itself
 * refuses an incomplete record, and its refusal renders here.
 *
 * Discipline: every button posts ONE act to the existing admin
 * route and renders the act result (A-N9 — act results only; the
 * route returns no snapshot). State on screen re-reads from the
 * server faces on refresh after each act, so what the officer
 * sees is always the seam's current record, never local optimism.
 * The Desk records the department's acts here — there is no
 * evaluator, signoff, or score control anywhere in this component
 * (R-2 Branch B: records-keeper).
 */

export interface CaptureSession {
  orgId: string;
  sessionId: string;
  status: "open" | "closed";
  closable: boolean;
  attendance: { seatId: string; memberName: string | null; present: boolean | null }[];
  completedSeatIds: string[];
}

async function act(body: Record<string, unknown>): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/bureau/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) return { ok: false, error: data.error ?? `Act failed (${res.status}).` };
    return { ok: true };
  } catch {
    return { ok: false, error: "The act did not reach the console. Try again." };
  }
}

export default function BureauSessionCapture({
  orgs,
  sessions,
  hideOpenForm = false,
}: {
  orgs: { orgId: string; orgName: string }[];
  sessions: CaptureSession[];
  /** Slice 3 (the Training Division tab's Plan & Run face): the tab
   *  supplies its own plan form — the passed-only picker — so the
   *  console's free-text open form stands down there and this
   *  component renders capture only. The console's own surface
   *  (/bureau/sessions) keeps the form by default. The acts are
   *  the same either way: one act per control to the admin route. */
  hideOpenForm?: boolean;
}) {
  const router = useRouter();
  const [orgId, setOrgId] = useState(orgs[0]?.orgId ?? "");
  const [scheduledFor, setScheduledFor] = useState("");
  const [contentFamily, setContentFamily] = useState("Company Drill");
  const [contentRef, setContentRef] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  /* CX3c C4: act failure gets its own pre-existing alert channel —
     it never borrows the success status. */
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (body: Record<string, unknown>, done: string) => {
    setBusy(true);
    setMessage(null);
    setError(null);
    const r = await act(body);
    setBusy(false);
    if (r.ok) {
      setMessage(done);
      router.refresh();
    } else {
      setError(
        `${r.error ?? "Act failed."} Nothing was recorded — use the same control to try the act again.`,
      );
    }
  };

  return (
    <div data-testid="bureau-capture" style={{ display: "grid", gap: 16 }}>
      {!hideOpenForm && (
      <form aria-label="Open a drill session"
        style={{ display: "grid", gap: 8 }}
        onSubmit={(e) => {
          e.preventDefault();
          void run(
            {
              action: "open_session",
              orgId,
              scheduledFor,
              contentFamily,
              contentRef,
              groupSpec: {},
            },
            "Session opened — the roster is frozen onto it as of now.",
          );
        }}
      >
        <strong>Open a drill session (whole roster)</strong>
        <label>
          Department{" "}
          <select value={orgId} onChange={(e) => setOrgId(e.target.value)}>
            {orgs.map((o) => (
              <option key={o.orgId} value={o.orgId}>
                {o.orgName}
              </option>
            ))}
          </select>
        </label>
        <label>
          Night <input type="date" value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} required />
        </label>
        <label>
          Content family{" "}
          <input type="text" enterKeyHint="next" value={contentFamily} onChange={(e) => setContentFamily(e.target.value)} required />
        </label>
        <label>
          Content reference{" "}
          <input type="text" enterKeyHint="go" value={contentRef} onChange={(e) => setContentRef(e.target.value)} required />
        </label>
        {orgs.length === 0 && (
          <p className="cite">
            No departments are available to this account, so there is no roster to
            open a session for. When a department is seated here, this form opens.
          </p>
        )}
        <button type="submit" disabled={busy || orgs.length === 0} aria-busy={busy} style={{ justifySelf: "start" }}>
          Open session
        </button>
      </form>
      )}

      {sessions.filter((s) => s.status === "open").length === 0 && (
        <p className="cite" style={{ margin: 0 }}>
          No drill session is open right now. Open one above and its roster
          capture appears here.
        </p>
      )}

      {sessions
        .filter((s) => s.status === "open")
        .map((s) => (
          <div key={s.sessionId} data-testid="bureau-capture-session" style={{ display: "grid", gap: 8 }}>
            <strong>Capture — session {s.sessionId}</strong>
            {s.attendance.map((a) => (
              <div key={a.seatId} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <span>{a.memberName ?? a.seatId}</span>
                <button
                  type="button"
                  disabled={busy} aria-busy={busy}
                  onClick={() =>
                    void run(
                      { action: "record_attendance", orgId: s.orgId, sessionId: s.sessionId, marks: [{ seatId: a.seatId, present: true }] },
                      "Attendance recorded.",
                    )
                  }
                >
                  Present
                </button>
                <button
                  type="button"
                  disabled={busy} aria-busy={busy}
                  onClick={() =>
                    void run(
                      { action: "record_attendance", orgId: s.orgId, sessionId: s.sessionId, marks: [{ seatId: a.seatId, present: false }] },
                      "Attendance recorded.",
                    )
                  }
                >
                  Absent
                </button>
                {a.present === true && !s.completedSeatIds.includes(a.seatId) && (
                  <button
                    type="button"
                    disabled={busy} aria-busy={busy}
                    onClick={() =>
                      void run(
                        { action: "record_completions", orgId: s.orgId, sessionId: s.sessionId, items: [{ seatId: a.seatId }] },
                        "Completion recorded.",
                      )
                    }
                  >
                    Record completion
                  </button>
                )}
                <span>
                  {a.present === null ? "unmarked" : a.present ? "present" : "absent"}
                  {s.completedSeatIds.includes(a.seatId) ? " · completed" : ""}
                </span>
              </div>
            ))}
            <button
              type="button"
              disabled={busy} aria-busy={busy}
              style={{ justifySelf: "start" }}
              onClick={() =>
                void run(
                  { action: "close_session", orgId: s.orgId, sessionId: s.sessionId },
                  "Session closed — the record is complete.",
                )
              }
            >
              Close session
            </button>
          </div>
        ))}

      {/* CX3c C5: busy names the wait in the pre-existing status —
          the status is filled, never cleared into silence. */}
      <p data-testid="bureau-capture-message" role="status" style={{ margin: 0 }}>
        {busy ? "Recording that act — one moment…" : (message ?? "")}
      </p>
      <p role="alert" style={{ margin: 0 }}>
        {error ?? ""}
      </p>
    </div>
  );
}
