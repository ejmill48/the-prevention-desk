"use client";

import { useMemo, useState } from "react";
import { BUREAU_CERT_SLUGS } from "@/lib/bureau";
import { productBySlug } from "@/lib/products";

/** One unassigned seat the signed-in officer may associate a student
 *  to — the shape lib/bureau.server.ts officerRosterSeats returns
 *  (structurally; this component never imports the server module). */
export interface RosterSeatOption {
  orgId: string;
  orgName: string;
  seatId: string;
  seatNo: number;
  orderRef: string;
  paymentStatus: string;
  productDetail: string;
}

/**
 * The Seats & Students roster door's add form (Commerce Wiring
 * Batch, Oct 28, 2026): the officer picks an unassigned seat on his
 * department's orders, names the student (name + email + the seat's
 * title), and the form runs the Bureau machinery's standing admin
 * acts — POST /api/bureau/admin assign_seat, then send_invite.
 * Association only (charter A-18): the student registers and accepts
 * on their OWN account; the accepted invite lands the seat's product
 * as an entitlement on the student's account, sourced to the
 * department order — the officer's membership confers nothing, and
 * this form never provisions an account or handles a credential.
 * The invite token returned by send_invite is NEVER rendered here:
 * it belongs to the delivery act, not to a face.
 */
export default function RosterAssignForm({ seats }: { seats: RosterSeatOption[] }) {
  const titleOptions = useMemo(
    () =>
      BUREAU_CERT_SLUGS.map((cert) => productBySlug(`${cert}-system`)?.name).filter(
        (n): n is string => typeof n === "string",
      ),
    [],
  );
  const [seatId, setSeatId] = useState(seats[0]?.seatId ?? "");
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [title, setTitle] = useState(titleOptions[0] ?? "");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const seat = seats.find((s) => s.seatId === seatId) ?? seats[0];
  const orgs = useMemo(() => {
    const seen = new Map<string, string>();
    for (const s of seats) if (!seen.has(s.orgId)) seen.set(s.orgId, s.orgName);
    return [...seen.entries()];
  }, [seats]);

  async function post(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const res = await fetch("/api/bureau/admin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      throw new Error(typeof data.error === "string" ? data.error : `Request failed (${res.status}).`);
    }
    return data;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!seat || busy) return;
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      await post({
        action: "assign_seat",
        orgId: seat.orgId,
        seatId: seat.seatId,
        memberName: memberName.trim(),
        memberEmail: memberEmail.trim(),
        title,
      });
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : String(err));
      return;
    }
    try {
      await post({ action: "send_invite", orgId: seat.orgId, seatId: seat.seatId });
      setDone(
        `${memberName.trim()} (${memberEmail.trim()}) is associated to seat ${seat.seatNo} on order ${seat.orderRef}, and the invite stands created on the seat. They accept it signed in on their own account — the seat's product lands on their account, never on yours.`,
      );
      setMemberName("");
      setMemberEmail("");
    } catch (err) {
      setError(
        `The association stands — ${memberEmail.trim()} is on seat ${seat.seatNo} — but the invite act failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
    setBusy(false);
  }

  if (!seat) return null;
  const labelStyle: React.CSSProperties = { display: "block", fontWeight: 600, marginBottom: 4 };
  const fieldStyle: React.CSSProperties = { width: "100%", maxWidth: 420, padding: "6px 8px" };

  return (
    <form aria-label="Assign a roster seat" onSubmit={onSubmit} data-testid="to-roster-assign-form" style={{ display: "grid", gap: 10, margin: "12px 0" }}>
      {orgs.length > 1 && <p style={{ margin: 0 }}>Your departments: {orgs.map(([, name]) => name).join(" · ")}</p>}
      <div>
        <label style={labelStyle} htmlFor="roster-seat">Seat</label>
        <select id="roster-seat" name="roster-seat" style={fieldStyle} value={seat.seatId} onChange={(e) => setSeatId(e.target.value)}>
          {seats.map((s) => (
            <option key={s.seatId} value={s.seatId}>
              {s.orgName} — seat {s.seatNo} · order {s.orderRef} · {s.productDetail}
              {s.paymentStatus !== "cleared" ? ` · order ${s.paymentStatus.replace(/_/g, " ")}` : ""}
            </option>
          ))}
        </select>
        {seat.paymentStatus !== "cleared" && (
          <p style={{ margin: "6px 0 0", color: "var(--slate)" }}>
            This seat&apos;s order has not cleared yet: the association stands now, and the
            member can accept the invite when they sign in — the seat activates once
            the order clears and the Desk records the payment.
          </p>
        )}
      </div>
      <div>
        <label style={labelStyle} htmlFor="roster-name">Student name</label>
        <input type="text" enterKeyHint="next" id="roster-name" name="roster-name" style={fieldStyle} value={memberName} onChange={(e) => setMemberName(e.target.value)} required autoComplete="off" aria-invalid={error ? true : undefined} aria-describedby={error ? "roster-assign-error" : undefined} />
      </div>
      <div>
        <label style={labelStyle} htmlFor="roster-email">Student email</label>
        <input id="roster-email" name="roster-email" style={fieldStyle} type="email" enterKeyHint="next" inputMode="email" autoCapitalize="none" spellCheck={false} autoCorrect="off" value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} required autoComplete="off" aria-invalid={error ? true : undefined} aria-describedby={error ? "roster-assign-error" : undefined} />
      </div>
      <div>
        <label style={labelStyle} htmlFor="roster-title">Seat title — the product the student receives</label>
        <select id="roster-title" name="roster-title" style={fieldStyle} value={title} onChange={(e) => setTitle(e.target.value)}>
          {titleOptions.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>
      <div>
        <button type="submit" className="btn alt" disabled={busy} aria-busy={busy}>
          {busy ? "Associating…" : "Add to this seat & create the invite"}
        </button><span role="status" className="sr-only">{busy ? "Associating…" : ""}</span>
      </div>
      <p role="status" style={{ margin: 0 }}>{done ?? ""}</p>
      <p id="roster-assign-error" role="alert" style={{ margin: 0 }}>{error ?? ""}</p>
    </form>
  );
}
