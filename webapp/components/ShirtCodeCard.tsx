"use client";

import { useEffect, useState } from "react";
import type { ComponentCodeStateView, ComponentKind } from "@/lib/types";

/**
 * "Your shirt code" — the library card for material + shirt bundle
 * owners (migration 0029; Ruling Sheet — Material Plus Shirt Bundle,
 * Option A adopted Oct 22, 2026). The profile renders this ONLY for
 * owners of a granting bundle; the component still renders nothing when
 * the account owns no component, so no placeholder can leak.
 *
 * The server owns every fact here: this card displays what
 * /api/component-codes returns and never holds a code before reveal —
 * the code arrives only in the revealed/redeemed states, for its owner.
 * The confirm step prints the redemption consequence BEFORE the reveal
 * button fires (ruling sheet §5.2): revealing changes nothing about
 * refunds — REDEEMING (placing the store order) is the point of no
 * return for the shirt leg.
 *
 * COPY STATUS: DRAFT — the bundle's public framing takes the consumer
 * panel + Eric's pass before anything renders publicly (sheet §5.5);
 * the card ships behind the same gates as the SKUs themselves.
 */

const GARMENT_LABEL: Record<ComponentKind, string> = {
  "emt-shirt-tee": "EMT-1 EMT STUDENT tee",
  "emt-shirt-crew": "EMT-1 EMT STUDENT crewneck",
};

type View =
  | { state: "loading" }
  | { state: "error" }
  | { state: "loaded"; codes: ComponentCodeStateView[] };

function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function longDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function dayDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default function ShirtCodeCard() {
  const [view, setView] = useState<View>({ state: "loading" });
  const [confirming, setConfirming] = useState<ComponentKind | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/component-codes");
        if (!res.ok) throw new Error("component state failed");
        const data = (await res.json()) as { codes: ComponentCodeStateView[] };
        if (!cancelled) setView({ state: "loaded", codes: data.codes });
      } catch {
        if (!cancelled) setView({ state: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onReveal(component: ComponentKind) {
    setBusy(true);
    try {
      const res = await fetch("/api/component-codes/reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ component }),
      });
      if (!res.ok) throw new Error("reveal failed");
      const updated = (await res.json()) as ComponentCodeStateView;
      setView((v) =>
        v.state === "loaded"
          ? { state: "loaded", codes: v.codes.map((c) => (c.component === component ? updated : c)) }
          : v,
      );
      setConfirming(null);
    } catch {
      setView({ state: "error" });
    } finally {
      setBusy(false);
    }
  }

  if (view.state === "loading") return null;
  if (view.state === "loaded" && view.codes.every((c) => c.state === "none")) return null;

  return (
    <div className="card" style={{ borderTop: "8px solid var(--c-emt, #0E7C7B)" }}>
      <span className="status">Material + Shirt Bundle</span>
      <h3>👕 Your shirt code</h3>

      <p className={view.state === "error" ? "form-error" : undefined} role="alert" style={view.state === "error" ? undefined : { margin: 0 }}>
        {view.state === "error" ? (
          <>
            We couldn&apos;t load your shirt code just now. Your purchase is safe — reload the page,
            and if it keeps happening, write to HereToHelp@thepreventiondesk.com.
          </>
        ) : (
          ""
        )}
      </p>

      {view.state === "loaded" &&
        view.codes
          .filter((c) => c.state !== "none")
          .map((c) => (
            <div key={c.component} style={{ marginTop: 10 }}>
              {c.state === "preparing" && (
                <p>
                  Your <b>{GARMENT_LABEL[c.component]}</b> code is <b>being prepared</b> — one
                  code is assigned to your order, and this card is where it will live. Check back
                  shortly; your Study Guide and Exam System above are already yours in the
                  meantime.
                </p>
              )}

              {c.state === "ready" && confirming !== c.component && (
                <>
                  <p>
                    Your <b>{GARMENT_LABEL[c.component]}</b> code is <b>ready</b> — one single-use
                    code worth the shirt&apos;s full {dollars(c.amountCents)} shelf price, waiting
                    below the button.
                    {c.expiresAt ? (
                      <>
                        {" "}
                        It is good through <b>{dayDate(c.expiresAt)}</b>.
                      </>
                    ) : null}
                  </p>
                  <p style={{ marginTop: 10 }}>
                    <b>How it works:</b> reveal the code here, then order your shirt on the Desk
                    store — your color, your size, your phrase — and enter the code at checkout.
                    The code covers the shirt itself; at that checkout you pay only any size step
                    (2XL +$3.00 · 3XL +$4.25 · 4XL +$6.50 · 5XL +$8.50) and shipping.
                  </p>
                  <div style={{ marginTop: 14 }}>
                    <button type="button" className="gbtn" onClick={() => setConfirming(c.component)}>
                      Reveal my shirt code
                    </button>
                  </div>
                </>
              )}

              {c.state === "ready" && confirming === c.component && (
                <>
                  <p>
                    <b>Confirm — read this first:</b> revealing shows your code and records the
                    reveal time, and <b>revealing changes nothing about refunds</b>. The point of
                    no return is <b>redeeming</b> — placing the shirt order on the store. From
                    that moment the shirt leg is kept at its straight {dollars(c.amountCents)}{" "}
                    price, and the rest of your bundle follows the refund terms printed on the
                    bundle when you bought it. If your order is refunded before you redeem, this
                    code is voided and can never be used.
                  </p>
                  <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="gbtn"
                      disabled={busy}
                      onClick={() => void onReveal(c.component)}
                     aria-busy={busy}>
                      {busy ? "Revealing…" : "Yes — reveal my code"}
                    </button><span role="status" className="sr-only">{busy ? "Revealing…" : ""}</span>
                    <button
                      type="button"
                      className="gbtn alt"
                      disabled={busy} aria-busy={busy}
                      onClick={() => setConfirming(null)}
                    >
                      Not yet
                    </button>
                  </div>
                </>
              )}

              {c.state === "revealed" && (
                <>
                  <p>Your shirt code — it lives here until you use it:</p>
                  <p
                    style={{
                      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                      fontSize: "1.35rem",
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      border: "1px solid var(--amber)",
                      background: "#F7F4EE",
                      color: "var(--ink)",
                      borderRadius: 10,
                      padding: "12px 16px",
                      marginTop: 10,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {c.code}
                  </p>
                  <p className="cite" style={{ marginTop: 8 }}>
                    Revealed {longDate(c.revealedAt)} — worth {dollars(c.amountCents)} toward your{" "}
                    {GARMENT_LABEL[c.component]} on the Desk store.
                    {c.expiresAt ? <> Good through {dayDate(c.expiresAt)}.</> : null}
                  </p>
                  <p style={{ marginTop: 12 }}>
                    <b>To use it:</b> on the Desk store, pick your {GARMENT_LABEL[c.component]} —
                    color, size, phrase — and enter this code at checkout. You pay only any size
                    step and shipping there. Once the order is placed, the code has done its job:
                    the shirt leg is kept at {dollars(c.amountCents)}, per the bundle terms.
                  </p>
                </>
              )}

              {c.state === "redeemed" && (
                <>
                  <p>
                    Your <b>{GARMENT_LABEL[c.component]}</b> is ordered — code{" "}
                    <span style={{ fontFamily: "ui-monospace, Menlo, monospace" }}>{c.code}</span>{" "}
                    was redeemed on {dayDate(c.redeemedAt)} and covered {dollars(c.amountCents)}{" "}
                    of the shirt. The shirt itself now follows the store&apos;s policy from here.
                  </p>
                </>
              )}
            </div>
          ))}
    </div>
  );
}
