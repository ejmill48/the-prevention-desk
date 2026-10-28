import type { Metadata } from "next";
import MiniDiagnostic from "@/components/MiniDiagnostic";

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

export default function MiniDiagnosticPage() {
  return (
    <section>
      <p className="qotd-domain">Fire Inspector I · The Diagnostic Family</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The 10-Question Mini-Check</h1>
      <MiniDiagnostic />
    </section>
  );
}
