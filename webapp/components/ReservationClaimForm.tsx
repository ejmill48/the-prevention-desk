"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

/**
 * The reservation-claim form — the /claim door's (D) block
 * (Nov 12, 2026; design of record: files/Reservation Cure -
 * BUILD RECORD (App) - 2026-11-12.md §4.2, proof per the seat's
 * §4.3 ruling). The buyer types the three details printed on
 * their Lemon Squeezy receipt — order number, the exact amount
 * paid, and the email exactly as typed at checkout — and POSTs
 * them to /api/claim/reservation, which attaches the reservation
 * to their signed-in account (attach-only: nothing is granted or
 * converted by the claim itself).
 *
 * The amount is typed as it prints on the receipt ("249.50")
 * and parsed here to exact cents under a strict shape; an amount
 * that doesn't parse takes the SAME generic failure message as a
 * server refusal. That sameness is deliberate and matches the
 * API's rule: one failure wording for every failure, so the face
 * never hints at which detail didn't match.
 */
const FAILURE_MESSAGE =
  "We couldn't match that reservation. Check the three details against your Lemon Squeezy receipt and try again — or write to HereToHelp@thepreventiondesk.com and we'll set it right.";

function parseAmountToCents(raw: string): number | null {
  const m = /^\$?\s*(\d+)(?:\.(\d{2}))?$/.exec(raw.trim());
  if (!m) return null;
  const cents = Number(m[1]) * 100 + (m[2] ? Number(m[2]) : 0);
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}

export default function ReservationClaimForm() {
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState("");
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "claimed" | "failed" | "signed-out">(
    "idle",
  );

  // CX3a A3: the claimed face replaces the form and announces
  // once — focus to the claimed line, not a status mounted with
  // its message. Claim verification logic untouched.
  const claimedRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state === "claimed") claimedRef.current?.focus();
  }, [state]);

  const canSubmit =
    orderId.trim() !== "" &&
    amount.trim() !== "" &&
    checkoutEmail.trim() !== "" &&
    state !== "sending" &&
    state !== "claimed";

  async function send() {
    const amountCents = parseAmountToCents(amount);
    if (amountCents === null) {
      setState("failed");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/claim/reservation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: orderId.trim(),
          amountCents,
          checkoutEmail: checkoutEmail.trim(),
        }),
      });
      if (res.status === 401) {
        setState("signed-out");
        return;
      }
      const json = (await res.json().catch(() => null)) as { claimed?: unknown } | null;
      setState(json && json.claimed === true ? "claimed" : "failed");
    } catch {
      setState("failed");
    }
  }

  if (state === "claimed") {
    return (
      <p ref={claimedRef} tabIndex={-1}>
        <strong>Your reservation is now attached to your account.</strong> It stays exactly as
        you placed it — the attachment only records that it&apos;s yours.
      </p>
    );
  }

  return (
    <form
      aria-label="Claim a founding reservation"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSubmit) void send();
      }}
      style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 440 }}
    >
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span>Order number</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          aria-label="Lemon Squeezy order number"
        />
      </label>
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span>Amount paid — exactly as it shows on your receipt (for example, 249.50)</span>
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          aria-label="Amount paid"
        />
      </label>
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span>Checkout email — exactly as you typed it at checkout</span>
        <input
          type="email"
          autoComplete="off"
          value={checkoutEmail}
          onChange={(e) => setCheckoutEmail(e.target.value)}
          aria-label="Checkout email as typed"
        />
      </label>
      <p style={{ margin: 0 }}>
        <button type="submit" className="btn" disabled={!canSubmit} aria-busy={state === "sending"}>
          {state === "sending" ? "Attaching…" : "Attach my reservation"}
        </button><span role="status" className="sr-only">{state === "sending" ? "Attaching…" : ""}</span>
      </p>
      <p className="fine" role="alert" style={state === "failed" ? undefined : { margin: 0 }}>{state === "failed" ? FAILURE_MESSAGE : ""}</p>
      <p className="fine" role="alert" style={state === "signed-out" ? undefined : { margin: 0 }}>{state === "signed-out" ? <>Your session has ended. <Link href="/login">Sign in</Link> and try again.</> : ""}</p>
    </form>
  );
}
