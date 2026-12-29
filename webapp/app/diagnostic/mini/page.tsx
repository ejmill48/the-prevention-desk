import type { Metadata } from "next";
import MiniDiagnostic from "@/components/MiniDiagnostic";
import { Suspense } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { GATE_COOKIE } from "@/lib/gate";

/**
 * The 10-question mini-check (Idea Run #1, Oct 26, 2026) — a ruled
 * FREE DOOR in the diagnostic family: it sits in GATE_PUBLIC_PATHS
 * by Eric's ruling, so it serves signed-out, while its family stays
 * member-side. Indexing follows the diagnostic family's posture
 * (noindex) until the launch sitting flips the family's posture as
 * one decision.
 */
export const metadata: Metadata = {
  title: "The 10-Question Mini-Check — The Prevention Desk",
  description:
    "Ten timed Fire Inspector I questions at the standard Exam 66 pace. See your pace quadrant and one tip matched to your splits — free, no account needed to run it.",
  robots: { index: false, follow: false },
};

function MiniDiagnosticPageFace() {
  return (
    <section>
      <p className="qotd-domain">Fire Inspector I · The Diagnostic Family</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The 10-Question Mini-Check</h1>
      <MiniDiagnostic />
    </section>
  );
}

/* B-0b GATE WRAPPER (Eric's ruling, Nov 8, 2026): this face
   stood publicly readable while the estate is gated — the
   platform served its prerendered file to cookie-less visitors
   without the proxy running (Gap Hunt B-0). The wrapper puts
   the whole face behind a request-time child that reads the
   gate cookie, so the response is per-request, is marked
   private / no-store by the proxy's cure mark, and the gate
   stands in front of the face. The face's content is
   unchanged. */
async function MiniDiagnosticPageGate() {
  await connection();
  (await cookies()).get(GATE_COOKIE);
  return <MiniDiagnosticPageFace />;
}

export default function MiniDiagnosticPage() {
  return (
    <Suspense fallback={<p role="status" className="lede">Hold on…</p>}>
      <MiniDiagnosticPageGate />
    </Suspense>
  );
}
