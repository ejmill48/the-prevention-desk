/**
 * EnrolledProgramRefusal — THE SHARED REFUSAL (Audit Wave #23,
 * Nov 10, 2026): the enrolled-program refusal card for the
 * Readiness Check family, single-sourced. It rendered as four
 * hand-kept copies — /diagnostic, /diagnostic/reps,
 * /diagnostic/orientation, /diagnostic/orientation-2024 — one
 * wording drift from diverging; now the block lives here once,
 * and each surface passes its own first paragraph (the limbs
 * differ by surface: the door's close names the free Mini-Check,
 * the route modules name their route). The shared close — the
 * wrong-email guidance and the Desk's address — renders here,
 * verbatim as it stood on all four.
 */
export default function EnrolledProgramRefusal({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="card">
      <h2>The Readiness Check is an enrolled program</h2>
      {children}
      <p>
        If your cohort or seat was issued to a different email, sign in with that
        account. If you believe a seat was issued to this one, contact the Desk at{" "}
        <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>.
      </p>
    </div>
  );
}
