import Link from "next/link";

import { CFI_PRE_REBASE_LABEL } from "@/lib/certs";
import type { CertSlug } from "@/lib/types";

/**
 * The CFI-I pipeline-scope disclosure (Drift Sweep F1): NFPA closed CFI-I
 * to new applications on June 30, 2026, so the CFI-I prep sold on the CFI
 * desk must say exactly who it serves — and route new candidates to the
 * Desk List for the CFI (NFPA 1030) prep launch. Text mirrors the static
 * cfi.html PROGRAM UPDATE card, with one deliberate difference
 * (Fresh-Eyes #2 F2-04): the join door is /signup here — the webapp's
 * join door everywhere else — not the signed-in profile. Renders only
 * for the cfi desk.
 */
export default function CfiPipelineNote({ cert }: { cert: CertSlug }) {
  if (cert !== "cfi") return null;
  return (
    <div
      className="card"
      style={{ borderLeft: "6px solid var(--ember)", marginTop: 16, marginBottom: 16 }}
    >
      <span className="badge">PROGRAM UPDATE — PIPELINE PREP</span>
      <h3 style={{ marginTop: 8 }}>⏰ Who the CFI-I prep on this page is for</h3>
      <p>
        NFPA closed CFI-I to new applications on June 30, 2026. This prep serves candidates
        already accepted into the program (your 12-month completion window) and retesters. New
        to NFPA inspector certification? The current credential is the NFPA Certified Fire
        Inspector (CFI) under NFPA 1030 — its prep opens with the post-launch re-base;{" "}
        <Link href="/signup?interest=cfi-1030">join the Desk List</Link> to be told when it
        opens.{" "}
        <Link href="/cert/cfi/bridge">Read the 1030 Bridge — what today&apos;s prep covers, and what it doesn&apos;t →</Link>
      </p>
      {/* The interim basis label (Review 002 Decision 1 — LABEL NOW,
          Oct 26, 2026): the bank's basis stated on the surface, in
          buyer words, in the estate's one verbatim sentence. */}
      <p style={{ marginTop: 8 }}>
        <b>{CFI_PRE_REBASE_LABEL}</b>
      </p>
      <p style={{ color: "var(--slate)", fontSize: 13, marginTop: 8 }}>
        Verified Oct 17, 2026 against NFPA&apos;s program pages.
      </p>
    </div>
  );
}
