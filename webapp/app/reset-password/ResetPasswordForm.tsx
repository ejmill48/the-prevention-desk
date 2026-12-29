"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import PasswordRevealToggle from "@/components/PasswordRevealToggle";
import { useAuth } from "@/lib/auth";

/**
 * B3 — the landing page for the password-reset link.
 *  - Supabase mode: the email link establishes a recovery session (the
 *    auth client picks it up from the URL); with that session live, this
 *    form sets the new password via updateUser.
 *  - Dev mode: the forgot page's on-screen link carries email + a
 *    one-time token, checked against what requestPasswordReset stored.
 */
export default function ResetPasswordForm() {
  const { mode, ready, user, updatePassword, resetPasswordDev } = useAuth();
  const params = useSearchParams();
  const devEmail = params.get("email") ?? "";
  const devToken = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const linkUsable = mode === "dev" ? Boolean(devEmail && devToken) : Boolean(user);
  // CX3a A3: done and expired/absent-link replacements announce
  // once — focus to the new heading plus title, never both focus
  // and status. Copy semantics (enumeration-safe) untouched.
  const faceHeadingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (done) {
      document.title = "Password set — The Prevention Desk";
      faceHeadingRef.current?.focus();
    } else if (ready && !linkUsable) {
      document.title = "This reset link needs a fresh start — The Prevention Desk";
      faceHeadingRef.current?.focus();
    }
  }, [done, ready, linkUsable]);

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
    // Served-HTML cure (Site Panel Defect 3, Oct 22, 2026): this page
    // is rendered at request time (see page.tsx), so the FIRST paint
    // is this branch — it ships the real form (labels, inputs, submit)
    // with the checking line as its lede, instead of a bare "Loading…"
    // shell. The submit stays disabled until the auth state resolves;
    // the moment it does, this branch is replaced by the live states
    // below (the same form when the link is usable, the fresh-start
    // card when it isn't).
    return (
      <section>
        <form aria-label="Set a new password" className="form-card" onSubmit={onSubmit} aria-busy="true">
          <h1>Set a new password</h1>
          <p role="status" className="lede" style={{ fontSize: "1rem" }}>
            Checking your reset link…
          </p>
          <div className="field">
            <label htmlFor="password">New password</label>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"} enterKeyHint="next"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              disabled
            />
          </div>
          <div className="field">
            <label htmlFor="confirm">Confirm new password</label>
            <input
              id="confirm"
              name="confirm"
              type={showPassword ? "text" : "password"} enterKeyHint="go"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              placeholder="Same password again"
              disabled
            />
          </div>
          <PasswordRevealToggle shown={showPassword} onToggle={() => setShowPassword((s) => !s)} controls="password confirm" />
          <div style={{ marginTop: 20 }}>
            <button type="submit" className="btn" disabled>
              Set my new password
            </button>
          </div>
          <noscript>
            <p className="cite" style={{ marginTop: 16 }}>
              This form needs JavaScript turned on to set your password — the reset check runs
              in your browser. You can also start over from{" "}
              <Link href="/forgot-password">the reset request page</Link>.
            </p>
          </noscript>
        </form>
      </section>
    );
  }

  if (done) {
    return (
      <section>
        <div className="form-card">
          <h1 ref={faceHeadingRef} tabIndex={-1}>Password set</h1>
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
          <h1 ref={faceHeadingRef} tabIndex={-1}>This reset link needs a fresh start</h1>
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
      <form aria-label="Set a new password" className="form-card" onSubmit={onSubmit}>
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
            name="password"
            type={showPassword ? "text" : "password"} enterKeyHint="next"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "reset-password-error" : undefined}
          />
        </div>
        <div className="field">
          <label htmlFor="confirm">Confirm new password</label>
          <input
            id="confirm"
            name="confirm"
            type={showPassword ? "text" : "password"} enterKeyHint="go"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            placeholder="Same password again"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "reset-password-error" : undefined}
          />
        </div>
        <PasswordRevealToggle shown={showPassword} onToggle={() => setShowPassword((s) => !s)} controls="password confirm" />
        <p id="reset-password-error" role="alert" className={error ? "form-error" : undefined} style={error ? undefined : { margin: 0 }}>{error ?? ""}</p>
        <div style={{ marginTop: 20 }}>
          <button type="submit" className="btn" disabled={busy} aria-busy={busy}>
            {busy ? "Setting…" : "Set my new password"}
          </button><span role="status" className="sr-only">{busy ? "Setting…" : ""}</span>
        </div>
      </form>
    </section>
  );
}
