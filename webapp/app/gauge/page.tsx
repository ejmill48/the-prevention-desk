import type { Metadata } from "next";
import Link from "next/link";
import { CERTS } from "@/lib/certs";
import { GAUGE_TRACKS } from "@/lib/gauge";
import { money, productBySlug } from "@/lib/products";

export const metadata: Metadata = {
  title: "The Gauge — The Prevention Desk",
  alternates: { canonical: "/gauge" },
  description:
    "The Gauge: a fifty-question timed diagnostic per exam track, with an automated score report mapped to the exam's domains.",
};

/**
 * Gauge index (WO-R3-3R residual cure, Dec 22, 2026): /gauge
 * previously 404'd — only the per-track doors at /gauge/[track]
 * existed, while the bare route was referenced and prefetched.
 * The list is the track set of record from lib/gauge, and each
 * door's price prints from the catalog, so neither can drift.
 */
export default function GaugeIndexPage() {
  return (
    <main>
      <h1>The Gauge</h1>
      <p>
        Fifty timed questions drawn from the track&apos;s live bank, an
        automated score report mapped to the exam&apos;s domains, and the
        track&apos;s study map. Pick a track to open its Gauge.
      </p>
      <ol>
        {GAUGE_TRACKS.map((slug) => {
          const door = productBySlug(`${slug}-gauge`)!;
          return (
            <li key={slug}>
              <h2>
                <Link href={`/gauge/${slug}`}>
                  {CERTS[slug].name} — The Gauge
                </Link>
              </h2>
              <p>{money(door.price)}</p>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
