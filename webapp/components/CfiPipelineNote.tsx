import Link from "next/link";

import type { CertSlug } from "@/lib/types";

/**
 * The CFI pipeline-scope disclosure (Drift Sweep F1): NFPA closed
 * CFI-I to new applications on June 30, 2026, so the CFI desk says
 * exactly who its prep serves — new candidates for the current
 * CFI credential, whose prep this desk carries keyed to NFPA 1030
 * (2024) since the flip (Nov 9, 2026), and candidates already
 * accepted into CFI-I finishing the closed program inside their
 * window. Text mirrors the static cfi.html PROGRAM UPDATE card of
 * the design era, with one deliberate difference (Fresh-Eyes #2
 * F2-04): the join door is /signup here — the webapp's join door
 * everywhere else — not the signed-in profile. Renders only for
 * the cfi desk. The interim pre-re-base label that printed at
 * this card's foot while the fence stood retired with the label
 * at the flip.
 */
export default function CfiPipelineNote({ cert }: { cert: CertSlug }) {
  if (cert !== "cfi") return null;
  return (
    <div
      className="card"
      style={{ borderLeft: "6px solid var(--ember)", marginTop: 16, marginBottom: 16 }}
    >
      <span className="badge">PROGRAM UPDATE</span>
      <h2 className="card-heading" style={{ marginTop: 8 }}>⏰ Who the CFI prep on this page is for</h2>
      <p>
        NFPA closed CFI-I to new applications on June 30, 2026. The prep on this desk is
        keyed to NFPA 1030 (2024) — the current NFPA Certified Fire Inspector (CFI)
        credential — and it also serves candidates already accepted into the CFI-I program
        finishing inside their 12-month completion window, and retesters.{" "}
        <Link href="/cert/cfi/bridge">Read the 1030 Bridge — what the re-based prep covers, and what it doesn&apos;t →</Link>
      </p>

      <p style={{ color: "var(--slate)", fontSize: 13, marginTop: 8 }}>
        Verified Oct 17, 2026 against NFPA&apos;s program pages.
      </p>
    </div>
  );
}
