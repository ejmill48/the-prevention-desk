"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useAuth } from "@/lib/auth";

/**
 * B3 — the landing page for the password-reset link.
 *  - Supabase mode: the email link establishes a recovery session (the
 *    auth client picks it up from the URL); with that session live, this
 *    form sets the new password via updateUser.
 *  - Dev mode: the forgot page's on-screen link carries email + a
 *    one-time token, checked against what requestPasswordReset stored.
 */
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="lede">Loading…</p>}>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const { mode, ready, user, updatePassword, resetPasswordDev } = useAuth();
  const params = useSearchParams();
  const devEmail = params.get("email") ?? "";
  const devToken = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const linkUsable = mode === "dev" ? Boolean(devEmail && devToken) : Boolean(user);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Pick a password of at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setBusy(true);
    const res =
      mode === "dev"
        ? await resetPasswordDev(devEmail, devToken, password)
        : await updatePassword(password);
    setBusy(false);
    if (res.error) {
      setError(res.error);
    } else {
      setDone(true);
    }
  }

  if (!ready) {
    return (
      <section>
        <p className="lede">Checking your reset link…</p>
      </section>
    );
  }

  if (done) {
    return (
      <section>
        <div className="form-card">
          <h1>Password set</h1>
          <p className="form-ok">
            Your new password is in place. {mode === "dev" && "Log in with it to keep studying."}
            {mode === "supabase" && "You're signed in — head to your profile."}
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href={mode === "dev" ? "/login" : "/profile"}>
              {mode === "dev" ? "Log in" : "Go to my profile"}
            </Link>
          </p>
        </div>
      </section>
    );
  }

  if (!linkUsable) {
    return (
      <section>
        <div className="form-card">
          <h1>This reset link needs a fresh start</h1>
          <p className="lede" style={{ fontSize: "1rem" }}>
            Reset links expire, and opening this page directly doesn&apos;t carry one. Request a
            fresh link and use it right away — your account and everything in your library are
            exactly where you left them.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/forgot-password">
              Request a reset link
            </Link>{" "}
            <Link className="btn alt" href="/login">
              Back to log in
            </Link>
          </p>
        </div>
      </section>
    );
  }

  return (
    <section>
      <form className="form-card" onSubmit={onSubmit}>
        <h1>Set a new password</h1>
        <p className="lede" style={{ fontSize: "1rem" }}>
          {mode === "dev"
            ? `For ${devEmail}. Pick the new one — at least 8 characters.`
            : "Pick the new one — at least 8 characters. Everything in your library stays put."}
        </p>
        <div className="field">
          <label htmlFor="password">New password</label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="At least 8 characters"
          />
        </div>
        <div className="field">
          <label htmlFor="confirm">Confirm new password</label>
          <input
            id="confirm"
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            placeholder="Same password again"
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        <div style={{ marginTop: 20 }}>
          <button type="submit" className="btn" disabled={busy}>
            {busy ? "Setting…" : "Set my new password"}
          </button>
        </div>
      </form>
    </section>
  );
}
