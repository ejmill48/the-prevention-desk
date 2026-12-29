"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * F2-01 (Fresh-Eyes #2, Oct 19, 2026) — the named landing for the
 * signup confirmation link. signUp() and resendConfirmation() pass
 * emailRedirectTo = <the origin the member signed up on>/auth/confirm,
 * so the link always comes back to the site the member actually used —
 * never the auth project's configured Site URL. The auth client picks
 * the session up from the link (the same pattern as /reset-password);
 * with it live, the member is confirmed AND signed in, and the doors
 * below take them straight in. Without a session (link expired, or
 * opened on another device), the copy says so plainly and the log-in
 * page carries the resend.
 */
export default function ConfirmLanding() {
  const { ready, user } = useAuth();
  const params = useSearchParams();
  const linkError = params.get("error_description") ?? params.get("error");

  const hydrated = useHydrated();
  if (!hydrated || !ready) {
    // Served-HTML cure (Site Panel Defect 3, Oct 22, 2026): rendered at
    // request time (see page.tsx), this branch is the first paint — it
    // ships the real landing card with its door, not a "Loading…"
    // shell. The log-in door is the honest no-JS action too: a member
    // whose link already confirmed them can simply log in.
    return (
      <section>
        <div className="form-card">
          <h1>Confirming your email…</h1>
          <p className="lede" style={{ fontSize: "1rem" }}>
            One moment — we&apos;re reading the confirmation link you clicked.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/login">
              Go to log in
            </Link>
          </p>
        </div>
      </section>
    );
  }

  if (user) {
    return (
      <section>
        <div className="form-card">
          <h1>✅ Email confirmed — you&apos;re in</h1>
          <p className="lede" style={{ fontSize: "1rem" }}>
            Your email is confirmed and you&apos;re signed in. Your name and your exam are
            already on your profile, saved from the sign-up form.
          </p>
          <p style={{ marginTop: 12 }}>
            🎓 Talk to Dispatch — the Desk&apos;s tutor — is on your profile, now that you&apos;re
            signed in.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/profile">
              Go to My Career
            </Link>{" "}
            <Link className="btn alt" href="/library">
              Open your library
            </Link>
          </p>
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="form-card">
        <h1>{linkError ? "That confirmation link didn't work" : "Almost there"}</h1>
        <p className="lede" style={{ fontSize: "1rem" }}>
          {linkError ? (
            <>
              The link may have expired, or it was already used. If you finished confirming
              earlier, just log in. If not, log in and we&apos;ll offer to send a fresh
              confirmation link.
            </>
          ) : (
            <>
              If you clicked the confirmation link in our email, your email is confirmed —
              this browser just isn&apos;t signed in yet. Log in and everything you saved at
              sign-up is waiting on your profile.
            </>
          )}
        </p>
        <p style={{ marginTop: 12 }}>
          🎓 After you log in, Talk to Dispatch — the Desk&apos;s tutor — appears on your profile.
        </p>
        <p style={{ marginTop: 18 }}>
          <Link className="btn" href="/login">
            Go to log in
          </Link>
        </p>
        <p className="cite" style={{ marginTop: 16 }}>
          Stuck? Write us at HereToHelp@thepreventiondesk.com and we&apos;ll sort it out.
        </p>
      </div>
    </section>
  );
}
