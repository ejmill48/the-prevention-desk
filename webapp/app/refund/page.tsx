import type { Metadata } from "next";
import LegalPage from "../legal/page";

export const metadata: Metadata = {
  title: "Refund Policy — The Prevention Desk",
  alternates: { canonical: "/legal#refunds" },
  description: "the Desk's refund policy — one rule: what you paid minus the straight purchase price of what you keep. The full consolidated legal page lives at /legal.",
};

/**
 * Public legal carve-out (Eric's Paddle-verification ruling, Oct 25,
 * 2026): /refund resolves to the consolidated legal page at /legal —
 * the same content, unchanged in substance, publicly reachable for
 * payment-processor verification while every other path stays gated.
 * The route renders the legal page itself; the canonical record is
 * /legal#refunds.
 */
export default function RefundPage() {
  return <LegalPage />;
}
