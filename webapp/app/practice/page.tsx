import type { Metadata } from "next";
import Link from "next/link";
import { CERT_ORDER, CERTS } from "@/lib/certs";

export const metadata: Metadata = {
  title: "Practice — The Prevention Desk",
  alternates: { canonical: "/practice" },
  description:
    "Practice readers by certification: question banks, study plans, and timed runs.",
};

/**
 * Practice index (R3-3R cure, Dec 22, 2026): /practice previously
 * 404'd — only the per-cert readers existed. The list is the cert
 * order of record from lib/certs, so it cannot drift.
 */
export default function PracticeIndexPage() {
  return (
    <main>
      <h1>Practice</h1>
      <p>Pick a certification to open its practice reader.</p>
      <ol>
        {CERT_ORDER.map((slug) => (
          <li key={slug}>
            <h2>
              <Link href={`/practice/${slug}`}>{CERTS[slug].name}</Link>
            </h2>
          </li>
        ))}
      </ol>
    </main>
  );
}
