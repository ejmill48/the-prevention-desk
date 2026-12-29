import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found — The Prevention Desk",
};

/**
 * P-02 (Full-Team Site Review, Oct 18, 2026): a branded 404 in the
 * Desk's own voice — the framework default named the framework and
 * left a lost candidate with no door back.
 *
 * Fresh-Eyes #2 FE6-01 (Oct 19, 2026): this payload is serialized into
 * the root layout's streamed output on EVERY route — Corner routes
 * included — so it must never carry a commerce door. The second door
 * is the Help page (support, not selling), which keeps the Corner's
 * served-payload census at zero commerce by construction.
 */
export default function NotFound() {
  return (
    <section>
      <p className="eyebrow">404 — not at this Desk</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>That page isn&rsquo;t here</h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        The page you asked for doesn&rsquo;t exist — it may have moved, or the link was typed
        wrong. Nothing is lost: every desk and sample at the Desk is one or two taps from the
        Station — the home page.
      </p>
      <p>
        <Link className="btn" href="/">
          Back to the Station
        </Link>{" "}
        <Link className="btn alt" href="/help">
          Get help finding it
        </Link>
      </p>
    </section>
  );
}
