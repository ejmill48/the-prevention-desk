import type { Metadata } from "next";
import LegalPage from "../legal/page";

export const metadata: Metadata = {
  title: "Terms of Use — The Prevention Desk",
  alternates: { canonical: "/legal#terms" },
  description: "the Desk's terms of use — the single-user license, acceptable use, and account rules. The full consolidated legal page lives at /legal.",
};

/**
 * Public legal carve-out (Eric's Paddle-verification ruling, Oct 25,
 * 2026): /terms resolves to the consolidated legal page at /legal —
 * the same content, unchanged in substance, publicly reachable for
 * payment-processor verification while every other path stays gated.
 * The route renders the legal page itself; the canonical record is
 * /legal#terms.
 */
export default function TermsPage() {
  return <LegalPage />;
}
