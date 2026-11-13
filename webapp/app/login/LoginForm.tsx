"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import ResendConfirmation from "@/components/ResendConfirmation";
import { useAuth } from "@/lib/auth";
import { authHref, safeNext } from "@/lib/returnTo";

export default function LoginForm() {
  const { signIn, mode } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  // Return intent (Tier Funnel A1): a buy surface's account gate lands
  // here with ?next=<buy page>; a successful login resumes there, where
  // the Buy button renders the live checkout. safeNext keeps it on-site.
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  // TS-L3-02: set when sign-in failed only because the email was never
  // confirmed — the form then offers a confirmation resend for the
  // address instead of leaving the user in an unexplained loop.
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Teen accounts (Teen Account Model, as recalibrated Nov 1,
  // 2026): there is nothing to bind or approve at login — a teen
  // account is live from signup, its parent was told at signup,
  // and this form is the ordinary door for every account. (The
  // earlier sessionStorage intent-binding retired whole with the
  // consent-first shape.)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setUnconfirmedEmail(null);
    const res = await signIn(email, password);
    if (res.error) {
      setBusy(false);
      setError(res.error);
      if (res.unconfirmedEmail) setUnconfirmedEmail(res.unconfirmedEmail);
      return;
    }
    setBusy(false);
    router.push(next ?? "/profile");
  }

  return (
    <section>
      <form className="form-card" onSubmit={onSubmit}>
        <h1>Log in</h1>
        <p className="lede" style={{ fontSize: "1rem" }}>
          Your library, your streaks, your scores — welcome back.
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
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="Your password"
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        {unconfirmedEmail && <ResendConfirmation email={unconfirmedEmail} />}
        <div style={{ marginTop: 20 }}>
          <button type="submit" className="btn" disabled={busy}>
            {busy ? "Logging in…" : "Log in"}
          </button>
        </div>
        <noscript>
          <p className="cite" style={{ marginTop: 16 }}>
            This form needs JavaScript turned on to log in — sign-in runs in your browser so
            your password never travels as a plain page post.
          </p>
        </noscript>
        <p className="cite" style={{ marginTop: 16 }}>
          Forgot it? <Link href="/forgot-password">Reset your password</Link>.
        </p>
        <p className="cite" style={{ marginTop: 8 }}>
          New here? <Link href={authHref("/signup", next)}>Create a free account</Link> — it takes
          an email and a password.
          {next && " You'll come right back to what you were buying."}
        </p>
        <p className="cite" style={{ marginTop: 8 }}>
          Already signed in, but the site is showing you as signed out? Reload the page once —
          sessions refresh themselves, and one reload reconnects everything. No need to log in
          again.
        </p>
        {mode === "dev" && (
          <p className="cite">
            Dev mode: accounts live in this browser only, until accounts activate at launch.
          </p>
        )}
      </form>
    </section>
  );
}
