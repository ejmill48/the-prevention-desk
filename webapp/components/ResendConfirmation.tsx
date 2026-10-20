"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";

/**
 * TS-L3-02 (Trust Sweep): the resend path for a signup confirmation
 * email that expired, landed in spam, or never arrived. Used on the
 * login page (after an email_not_confirmed sign-in failure) and on
 * the signup page's confirmation + already-registered states, so the
 * unconfirmed-email user always has a working next step instead of a
 * dead end. The result copy is honest about the mailer's hourly cap —
 * the backend translates that failure into a "give it a few minutes"
 * message rather than letting a resend click pretend to help.
 */
export default function ResendConfirmation({ email }: { email: string }) {
  const { resendConfirmation } = useAuth();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onResend() {
    setBusy(true);
    setNote(null);
    setError(null);
    const res = await resendConfirmation(email);
    setBusy(false);
    if (res.error) {
      setError(res.error);
    } else {
      setNote(
        `A fresh confirmation link is on its way to ${email}. Click it, then log in.`,
      );
    }
  }

  return (
    <div style={{ marginTop: 16 }}>
      <button type="button" className="btn" onClick={onResend} disabled={busy}>
        {busy ? "Sending…" : "Resend confirmation email"}
      </button>
      {note && (
        <p className="cite" style={{ marginTop: 10 }} role="status">
          {note}
        </p>
      )}
      {error && (
        <p className="form-error" style={{ marginTop: 10 }}>
          {error}
        </p>
      )}
    </div>
  );
}
