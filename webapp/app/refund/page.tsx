import type { Metadata } from "next";
import LegalPage from "../legal/page";

export const metadata: Metadata = {
  title: "Refund Policy — The Prevention Desk",
  alternates: { canonical: "/legal#refunds" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/legal#refunds",
    locale: "en_US",
    title: "Refund Policy — The Prevention Desk",
    description: "the Desk's refund policy — one rule: what you paid minus the straight purchase price of what you keep. The full consolidated legal page lives at /legal.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Refund Policy — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Refund Policy — The Prevention Desk",
    description: "the Desk's refund policy — one rule: what you paid minus the straight purchase price of what you keep. The full consolidated legal page lives at /legal.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Refund Policy — The Prevention Desk" }],
  },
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
