"use client";

import Link from "next/link";
import { useState } from "react";
import { saveDeviceReceipt, type DeviceReceipt } from "@/lib/kids-consent";
import { AFFIRMATION_STATEMENT, NOTICE_SECTIONS, NOTICE_VERSION } from "@/lib/kids-consent-notice";

/**
 * The email-plus confirmation landing (Stage 2, Oct 26, 2026) —
 * the "plus" step of design §3.2 step 4(b). The parent arrives
 * from the confirmation message, reads the direct notice (the
 * message carried it too), affirms, and confirms. The token is
 * single-use: the server burns it at confirmation, so a replayed
 * or forwarded link lands on the plain "doesn't work" state below
 * and changes nothing.
 *
 * On success the receipt is stored on THIS device and shown — the
 * same four payload fields the design allows, nothing else. The
 * parent's manage link stays the one in their email; this page
 * tells them to keep it.
 */

type State = "ready" | "busy" | "confirmed" | "invalid" | "expired";

export default function ConfirmClient({ token }: { token: string }) {
  const [agreed, setAgreed] = useState(false);
  const [state, setState] = useState<State>(token ? "ready" : "invalid");
  const [receipt, setReceipt] = useState<DeviceReceipt | null>(null);

  const confirm = async () => {
    setState("busy");
    try {
      const res = await fetch("/api/kids-consent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "confirm", token }),
      });
      const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (json.state === "confirmed" && json.receipt) {
        const r = json.receipt as unknown as DeviceReceipt;
        saveDeviceReceipt(r);
        setReceipt(r);
        setState("confirmed");
      } else if (json.state === "expired") {
        setState("expired");
      } else {
        setState("invalid");
      }
    } catch {
      setState("invalid");
    }
  };

  if (state === "confirmed" && receipt) {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Consent confirmed — thank you</h2>
        <p>
          Your consent is on record: who consented, when, and the exact notice version you agreed to (
          {NOTICE_VERSION}). That record is about you, the parent — it contains nothing about your child.
        </p>
        <p>
          This device now holds its consent receipt: <code>{receipt.receiptId.slice(0, 8)}…</code>, issued{" "}
          {new Date(receipt.issuedAt).toLocaleDateString()}. It is what will unlock profile creation on this
          device.
        </p>
        <p>
          <b>Keep the email this link came in.</b> It holds your manage link — how you see or withdraw this
          consent later, without an account.
        </p>
        <p>
          <Link className="btn" href="/start-here/kids-corner">
            Back to Kids Corner
          </Link>
        </p>
      </div>
    );
  }

  if (state === "expired") {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0 }}>That confirmation link has expired</h2>
        <p>
          Confirmation links live 30 days — the same window after which an unconfirmed contact is deleted
          automatically. Nothing was consented and nothing was kept. You can start again whenever you like.
        </p>
        <p>
          <Link className="btn" href="/junior-fire-academy">
            Start again
          </Link>
        </p>
      </div>
    );
  }

  if (state === "invalid") {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0 }}>That confirmation link doesn&apos;t work</h2>
        <p>
          It may have already been used — confirmation links work once — or a newer email may have replaced it
          (asking again replaces the link). Nothing was changed by opening this page. Use the newest
          confirmation message, or start again.
        </p>
        <p>
          <Link className="btn" href="/junior-fire-academy">
            Go to the consent page
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Confirm your consent</h2>
      <p>
        You asked to consent to a Junior Fire Academy profile. This page is the confirming step: read the
        notice, affirm, and confirm. Until you do, nothing is consented.
      </p>
      <details>
        <summary>
          <b>The children&apos;s privacy notice ({NOTICE_VERSION}) — the same words your email carried</b>
        </summary>
        <div style={{ marginTop: 10 }}>
          {NOTICE_SECTIONS.map((s) => (
            <section key={s.id} style={{ marginTop: 14 }}>
              <h3 style={{ marginBottom: 6 }}>{s.heading}</h3>
              {s.paragraphs.map((p, i) => (
                <p key={i} style={{ marginBottom: 8 }}>
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </details>
      <label style={{ display: "block", margin: "16px 0" }}>
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />{" "}
        {AFFIRMATION_STATEMENT}
      </label>
      <button type="button" className="btn" onClick={confirm} disabled={!agreed || state === "busy"}>
        Confirm my consent
      </button>
    </div>
  );
}
