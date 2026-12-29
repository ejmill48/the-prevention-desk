import type { Metadata } from "next";
import LegalPage from "../legal/page";

export const metadata: Metadata = {
  title: "Privacy — The Prevention Desk",
  alternates: { canonical: "/legal#privacy" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/legal#privacy",
    locale: "en_US",
    title: "Privacy — The Prevention Desk",
    description: "the Desk's privacy practices — what the Desk collects, why, and what it never does. The full consolidated legal page lives at /legal.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Privacy — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy — The Prevention Desk",
    description: "the Desk's privacy practices — what the Desk collects, why, and what it never does. The full consolidated legal page lives at /legal.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Privacy — The Prevention Desk" }],
  },
  description: "the Desk's privacy practices — what the Desk collects, why, and what it never does. The full consolidated legal page lives at /legal.",
};

/**
 * Public legal carve-out (Eric's Paddle-verification ruling, Oct 25,
 * 2026): /privacy resolves to the consolidated legal page at /legal —
 * the same content, unchanged in substance, publicly reachable for
 * payment-processor verification while every other path stays gated.
 * The route renders the legal page itself; the canonical record is
 * /legal#privacy.
 */
export default function PrivacyPage() {
  return <LegalPage />;
}
