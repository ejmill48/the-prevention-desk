import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import DiagnosticReps from "@/components/DiagnosticReps";

/**
 * Stacked reps — the Rep Loop against the diagnostic's weakest
 * domain (Stage 1, Build 5). Five timed questions, the splits, one
 * tip matched to them, the break-down step, then the next set,
 * harder. Progress is measured set over set — against your own
 * baseline, never against anyone else.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function RepsPage() {
  return (
    <section>
      <h1>Stacked Reps — Fire Inspector I</h1>
      <p>
        Five at a time, against the clock, aimed where your diagnostic leaked. After each
        set you see your own time splits, get exactly one tip — the one your splits call
        for — and break one find down to the metal before the next set raises the
        difficulty.
      </p>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p>Checking your sign-in…</p>}>
        <RepsGate />
      </Suspense>
    </section>
  );
}

async function RepsGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="card">
        <h2>Sign in to run reps</h2>
        <p>
          Reps stack against your own diagnostic profile, so they live under your account.{" "}
          <Link href="/login">Sign in</Link> · <Link href="/signup">Create an account</Link>
        </p>
      </div>
    );
  }
  // Enrolment gate (Diagnostic Code Enforcement, Oct 26, 2026): reps
  // are product surface of an enrolled program — a signed-in account
  // without a diagnostic grant is refused here, not merely signed in.
  if (!access.canDiagnostic()) {
    return (
      <div className="card">
        <h2>The Readiness Check is an enrolled program</h2>
        <p>
          Reps are part of the Fire Inspector I Readiness Check — 66 Sprint, which enrols
          through the pilot path: department cohorts and individual seats are issued by
          the Desk, and the sprint opens under the account the enrolment was issued to.
          This account doesn&rsquo;t hold a diagnostic enrolment.
        </p>
        <p>
          If your cohort or seat was issued to a different email, sign in with that
          account. If you believe a seat was issued to this one, contact the Desk at{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>.
        </p>
      </div>
    );
  }
  return <DiagnosticReps />;
}
