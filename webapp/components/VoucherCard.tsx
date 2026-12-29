"use client";

import { useEffect, useState } from "react";
import type { VoucherStateView } from "@/lib/types";

/**
 * "Your NREMT voucher" — the library card for EMT Voucher Bundle owners
 * (migration 0005; runbook voucher fulfillment). The profile renders this
 * ONLY for owners; the component still renders nothing on a "none" state,
 * so no placeholder can leak to a non-owner.
 *
 * The server owns every fact here: this card displays what /api/vouchers
 * returns and never holds a code before reveal — the code arrives only in
 * the revealed state, for its owner, after the reveal stamp exists.
 * Revealing is deliberate: the confirm step states the runbook carve-out
 * (once revealed, the $104 voucher portion is non-refundable) BEFORE the
 * button that fires it.
 */

type View = VoucherStateView | { state: "loading" } | { state: "error" };

function revealedWhen(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function VoucherCard() {
  const [view, setView] = useState<View>({ state: "loading" });
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/vouchers");
        if (!res.ok) throw new Error("voucher state failed");
        const data = (await res.json()) as VoucherStateView;
        if (!cancelled) setView(data);
      } catch {
        if (!cancelled) setView({ state: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onReveal() {
    setBusy(true);
    try {
      const res = await fetch("/api/vouchers/reveal", { method: "POST" });
      if (!res.ok) throw new Error("reveal failed");
      const data = (await res.json()) as VoucherStateView;
      setView(data);
      setConfirming(false);
    } catch {
      setView({ state: "error" });
    } finally {
      setBusy(false);
    }
  }

  if (view.state === "none" || view.state === "loading") return null;

  return (
    <div className="card" style={{ borderTop: "8px solid var(--c-emt, #0E7C7B)" }}>
      <span className="status">EMT Voucher Bundle</span>
      <h3>🎟️ Your NREMT voucher</h3>

      <p className={view.state === "error" ? "form-error" : undefined} role="alert" style={view.state === "error" ? undefined : { margin: 0 }}>
        {view.state === "error" ? (
          <>
            We couldn&apos;t load your voucher just now. Your purchase is safe — reload the page,
            and if it keeps happening, write to HereToHelp@thepreventiondesk.com.
          </>
        ) : (
          ""
        )}
      </p>

      {view.state === "preparing" && (
        <>
          <p>
            Your voucher code is <b>being prepared</b> — one code is prepared for your
            order (we hold no standing inventory; each code is bought for the order it
            serves), and this card is where it will live permanently. Check
            back shortly; nothing about your bundle is delayed in the meantime — your Study
            Guide and Exam System above are already yours.
          </p>
          <p className="cite" style={{ marginTop: 8 }}>
            Why the library copy matters: NREMT treats voucher codes like cash and cannot
            replace a lost one, so the permanent copy here is your backup.
          </p>
        </>
      )}

      {view.state === "ready" && !confirming && (
        <>
          <p>
            Your NREMT exam voucher is <b>ready</b> — one code, prepared for your order,
            waiting below the button. It has no expiry date: the $104 value stays good
            until the day you schedule.
          </p>
          <p style={{ marginTop: 10 }}>
            <b>Before you reveal it:</b> if the packet was never accessed AND your voucher
            code was never revealed, the standard refund policy applies in full. Once the
            code is revealed, the $104 voucher portion is non-refundable — NREMT sells
            vouchers as final purchases, so there is no refund for us to pass on. The
            remaining $125 of this bundle still follows the standard policy: a full refund
            within 7 days if the packet was never accessed.
          </p>
          <div style={{ marginTop: 14 }}>
            <button type="button" className="gbtn" onClick={() => setConfirming(true)}>
              Reveal my voucher code
            </button>
          </div>
        </>
      )}

      {view.state === "ready" && confirming && (
        <>
          <p>
            <b>Confirm:</b> revealing shows your code and records the reveal time as the
            delivery record. From that moment the $104 voucher portion is non-refundable —
            and the code is yours permanently, for any future attempt, because it never
            expires.
          </p>
          <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="gbtn" disabled={busy} onClick={() => void onReveal()} aria-busy={busy}>
              {busy ? "Revealing…" : "Yes — reveal my code"}
            </button><span role="status" className="sr-only">{busy ? "Revealing…" : ""}</span>
            <button
              type="button"
              className="gbtn alt"
              disabled={busy} aria-busy={busy}
              onClick={() => setConfirming(false)}
            >
              Not yet
            </button>
          </div>
        </>
      )}

      {view.state === "revealed" && (
        <>
          <p>Your voucher code — it lives here permanently, as your backup copy:</p>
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
            {view.code}
          </p>
          <p className="cite" style={{ marginTop: 8 }}>
            Revealed {revealedWhen(view.revealedAt)} — that timestamp is your delivery record.
          </p>
          <p style={{ marginTop: 12 }}>
            <b>To use it:</b> apply at nremt.org and have your program director verify your
            course → your Authorization to Test (ATT) posts → schedule at Pearson VUE and
            enter this code at payment, inside your 90-day ATT window. The voucher&apos;s
            $104 value never expires, so if life moves the date, the code waits with you.
          </p>
        </>
      )}
    </div>
  );
}
