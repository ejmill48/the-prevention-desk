"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";

/**
 * B3 — the front door of the password-reset flow. Supabase mode emails a
 * real reset link to /reset-password. The response never confirms whether
 * the email has an account (same wording either way); dev mode, which has
 * no email to send, shows its one-time link on screen and says so plainly.
 */
export default function ForgotPasswordPage() {
  const { requestPasswordReset, mode } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await requestPasswordReset(email);
    setBusy(false);
    if (res.error) {
      setError(res.error);
    } else {
      setSent(true);
      setDevLink(res.devLink ?? null);
    }
  }

  return (
    <section className="mbr">
      <form className="form-card" onSubmit={onSubmit}>
        <h1>Reset your password</h1>
        <p className="lede" style={{ fontSize: "1rem" }}>
          Locked out happens — usually at 10pm, the night before a study session. Enter the email
          on your account and we&apos;ll send a link to set a new password.
        </p>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        {sent && (
          <p className="form-ok">
            If that email has an account, a reset link is on its way. It works for a short window —
            request a fresh one if it expires.
          </p>
        )}
        {sent && mode === "dev" && devLink && (
          <p className="cite" style={{ marginTop: 12 }}>
            Dev mode has no email to send, so here is your one-time link (30 minutes):{" "}
            <Link href={devLink}>Set a new password →</Link>
          </p>
        )}
        {sent && mode === "dev" && !devLink && (
          <p className="cite" style={{ marginTop: 12 }}>
            Dev mode: no account with that email exists in this browser, so there is no link to
            show.
          </p>
        )}
        <div style={{ marginTop: 20 }}>
          <button type="submit" className="btn" disabled={busy}>
            {busy ? "Sending…" : "Email me a reset link"}
          </button>
        </div>
        <p className="cite" style={{ marginTop: 16 }}>
          Remembered it? <Link href="/login">Back to log in</Link>.
        </p>
      </form>
    </section>
  );
}
