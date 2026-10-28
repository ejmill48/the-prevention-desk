import type { Metadata } from "next";
import Link from "next/link";
import CompletionCertificate from "@/components/kids/CompletionCertificate";

/**
 * Completion certificate — the printable Junior Firefighter
 * Certificate (prompt Phase 10; Dev Tranche 2, 2026-10-22). The
 * certificate is an educational participation award, expressly not
 * an official firefighter qualification. Its optional name mechanism
 * is local page state only, implemented and fenced in the component.
 */
export const metadata: Metadata = {
  title: "Junior Firefighter Certificate — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/certificate" },
  openGraph: {
    title: "Junior Firefighter Certificate — Kids Corner",
    description: "Print a free Junior Fire Academy educational participation certificate. An optional name is entered locally for the printout and is never uploaded or saved.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Junior Firefighter Certificate — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Junior Firefighter Certificate — Kids Corner",
    description: "Print a free Junior Fire Academy educational participation certificate. An optional name is entered locally for the printout and is never uploaded or saved.",
    images: ["/og-image.png"],
  },
  description:
    "Print a free Junior Fire Academy educational participation certificate. An optional name is entered locally for the printout and is never uploaded or saved.",
};

export default function KidsCertificatePage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb kids-noprint">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Certificate</span>
      </nav>

      <header className="kids-subhead kids-noprint">
        <h1>🎓 Junior Firefighter Certificate</h1>
        <p className="kids-welcome">
          Celebrate finishing Junior Fire Academy activities with a printable
          keepsake certificate.
        </p>
      </header>

      <CompletionCertificate />

      <footer className="kids-foot kids-noprint">
        <Link className="kids-btn kids-btn-back" href="/start-here/kids-corner">
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
