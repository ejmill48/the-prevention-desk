"use client";

import Link from "next/link";

/**
 * P-02 (Full-Team Site Review, Oct 18, 2026): a branded error surface —
 * plain about what happened, with the two doors that matter (retry,
 * home). No framework text reaches a candidate.
 */
export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section>
      <p className="eyebrow">Something broke</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>That page hit a snag</h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        The Desk couldn&rsquo;t load this page just now. Your account, your library, and your
        saved work are untouched — this is a loading failure, not a lost purchase or a lost
        run. Try again, or head back to the Station — the home page.
      </p>
      <p>
        <button className="btn" onClick={() => reset()}>
          Try again
        </button>{" "}
        <Link className="btn alt" href="/">
          Back to the Station
        </Link>
      </p>
    </section>
  );
}
