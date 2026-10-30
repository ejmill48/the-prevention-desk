import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { listDiagnosticSessions } from "@/lib/diagnostic.server";
import DiagnosticRunner from "@/components/DiagnosticRunner";
import DiagnosticReport from "@/components/DiagnosticReport";

/**
 * The Fire Inspector I Readiness Check — 66 Sprint (Stage 1, Oct 25,
 * 2026; name of record adopted Oct 26, 2026).
 * A measurement before it is anything else: a 60-question timed form
 * in Exam 66's shape that profiles HOW the candidate finds answers —
 * pace, route, and where the lookups leak — against their own time
 * budget. Descriptive only: it reports practice behaviour and never
 * predicts an exam outcome.
 */

/* Member/utility surface — noindex by class (SEO census standard). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DiagnosticPage() {
  return (
    <section>
      <h1>Fire Inspector I Readiness Check — 66 Sprint</h1>
      <p>
        Find it quick. That is the first rung, and this is where it gets measured: sixty
        questions in Exam 66&apos;s shape, worked the way you will work them on exam day, with
        every lookup timed. What comes back is a pace profile — your median time on the
        questions you got right, the sections where the minutes went, and the fix your own
        numbers prescribe.
      </p>
      <p>
        This is an exam prep course for Exam 66: learn the book — and the why behind what
        is in it. Timed at the start, on Day 0. Trained through the middle, across up to
        fourteen days of work aimed at your own numbers. Timed again at the end — when
        you finish, or when the fourteenth day closes the sprint, whichever comes first —
        so you see your growth, measured: pace and accuracy, Day 0 against your final
        form.
      </p>
      {/* Structure Guard cure (Oct 26, 2026): the mini-check was a
          ruled free door with zero inbound doors; this page is its
          family's hub, so the free first step doors here — above the
          sign-in gate, where signed-out visitors can reach it too
          (the mini itself is gate-exempt and needs no account). */}
      <div className="card">
        <h2>The free first step</h2>
        <p>
          Ten timed Fire Inspector I questions at the standard Exam 66 pace, free, with one
          tip matched to your results at the end — and a place in the anonymous benchmark
          only if you consent to it. No account needed to run it:{" "}
          <Link href="/diagnostic/mini">The 10-Question Mini-Check</Link>.
        </p>
      </div>
      {/* The Gauge (adopted Oct 29, 2026): the self-serve sibling
          instrument doors here because both offers appear on this
          page — its FI-I door plus the distinction line, in the
          adoption addendum's own words. This is an added card: the
          Diagnostic's own ruled faces are undisturbed, nothing on
          this page edited or moved. */}
      <div className="card">
        <h2>Or run the self-serve Gauge</h2>
        <p>
          The Gauge is self-serve end to end, no SME time: fifty timed Fire Inspector I
          questions drawn from the live bank, an automated score report mapped to the
          exam&apos;s domains, and the track&apos;s study map — $29 for the FI-I track, and
          Gauge owners complete to the full Exam System so the two together cost exactly its
          shelf price.{" "}
          <Link href="/gauge/fi1">The FI-I Gauge</Link>. The program above is the different
          instrument: enrolled, with the Day 0 profile and fourteen days of Early Training
          plans built from your numbers.
        </p>
      </div>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p>Checking your sign-in…</p>}>
        <DiagnosticGate />
      </Suspense>
    </section>
  );
}

async function DiagnosticGate() {
  // Request-time render: the access seam reads the session cookie.
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="card">
        <h2>Sign in to run the diagnostic</h2>
        <p>
          The diagnostic is worked under your own account so your Day 0 profile is still
          yours at the end, when the second form measures what changed.
        </p>
        <p>
          <Link href="/login">Sign in</Link> · <Link href="/signup">Create an account</Link>
        </p>
      </div>
    );
  }
  // Enrolment gate (Diagnostic Code Enforcement, Oct 26, 2026): this
  // page is the DOOR — the sales face above and the free Mini-Check
  // card render to everyone. The PRODUCT (runner, fourteen days,
  // report) renders only for an account holding a diagnostic grant;
  // a signed-in non-holder gets the enrolled-program card instead.
  if (!access.canDiagnostic()) {
    return (
      <div className="card">
        <h2>The Readiness Check is an enrolled program</h2>
        <p>
          The 66 Sprint enrols through the pilot path: department cohorts and individual
          seats are issued by the Desk, and the diagnostic opens under the account the
          enrolment was issued to. This account doesn&rsquo;t hold a diagnostic enrolment,
          so the runner, the fourteen days, and the report stay closed here.
        </p>
        <p>
          If your cohort or seat was issued to a different email, sign in with that
          account. If you believe a seat was issued to this one, contact the Desk at{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>.
          The free first step above — the 10-Question Mini-Check — runs for anyone, no
          enrolment needed.
        </p>
      </div>
    );
  }
  // Route-explicit Early Training door (audit SF-2, Oct 26, 2026):
  // the fourteen-days card links to the holder's OWN route module —
  // the open enrolment's route, else the only route they hold,
  // else the 2021 route of record.
  const sessions = await listDiagnosticSessions(access.user);
  const openSession = sessions.find((s) => !s.submissions.A || !s.submissions.B) ?? null;
  const cardEdition: 2021 | 2024 = openSession
    ? (openSession.routeEdition ?? 2021)
    : access.canDiagnostic(2024) && !access.canDiagnostic(2021)
      ? 2024
      : 2021;
  return (
    <>
      <DiagnosticRunner />
      <div className="card">
        <h2>The fourteen days</h2>
        <p>
          Day 0 is the measurement above. Then the sprint:{" "}
          <Link href={cardEdition === 2024 ? "/diagnostic/orientation-2024" : "/diagnostic/orientation"}>Early Training</Link> first — how the book
          is built, before any racing — then{" "}
          <Link href="/diagnostic/reps">stacked reps</Link> against your weakest domain,
          five at a time, pace layering on progressively. When you finish — on the
          fourteenth day at the latest — the second form
          (Form B — questions you have never seen) measures what changed, and your report
          below puts the two profiles side by side. That side-by-side is how you know
          where you stand: the growth is measured movement on your own two forms, shown
          against the standard — it is not a prediction of any exam result.
        </p>
      </div>
      <DiagnosticReport />
    </>
  );
}
