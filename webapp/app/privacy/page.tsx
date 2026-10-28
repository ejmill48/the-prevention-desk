import type { Metadata } from "next";
import LegalPage from "../legal/page";

export const metadata: Metadata = {
  title: "Privacy — The Prevention Desk",
  alternates: { canonical: "/legal#privacy" },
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
