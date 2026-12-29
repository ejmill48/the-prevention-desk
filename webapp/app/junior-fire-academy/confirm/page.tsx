import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import ConfirmClient from "@/components/kids-consent/ConfirmClient";

// Cache Components: this route reads the single-use token from
// searchParams, so it renders at request time (blocking) — the
// estate's pattern for searchParams readers (cf. /products).
export const instant = false;

export const metadata: Metadata = {
  title: "Confirm Your Consent — Junior Fire Academy — The Prevention Desk",
  alternates: { canonical: "/junior-fire-academy/confirm" },
  robots: { index: false, follow: false },
};

/**
 * The email-plus confirmation landing (Stage 2, Oct 26, 2026;
 * design §3.2 step 4(b)). Arrives from the confirmation message;
 * the single-use token rides the query string and is burned by
 * the confirming act itself. noindex — a credential-bearing URL
 * is not a page the estate advertises.
 *
 * BARE-ROUTE STATE (QA batch-2 Presence cure, Oct 29, 2026):
 * arriving WITHOUT the token renders the flow-state face below —
 * the bare address states honestly that the confirm face lives
 * behind the email link's flow state — instead of the "link
 * doesn't work" card, which presumes a link was presented and is
 * reserved (inside ConfirmClient) for a token that was presented
 * and failed. A token-bearing arrival renders ConfirmClient's
 * states exactly as before. No gate exemption is taken: the
 * Academy's public posture stays the gate-off sitting's act, and
 * an anonymous arrival still meets the gate, as everywhere.
 */
export default async function JuniorFireAcademyConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  await connection();
  const { token } = await searchParams;
  const hasToken = typeof token === "string" && token.length > 0;
  return (
    <section>
      <p className="eyebrow">For grown-ups · Junior Fire Academy</p>
      <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Confirm your consent</h1>
      {hasToken ? (
        <ConfirmClient token={token} />
      ) : (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>This page works from your email link</h2>
          <p>
            The confirming step lives in the confirmation message we emailed you: its link carries the
            single-use token this page needs, and the confirming happens here, from that link. Arriving
            at this address directly, there is nothing to confirm — and nothing was changed by opening
            it.
          </p>
          <p>
            If you asked for the message and can&apos;t find it, starting again on the consent page sends
            a fresh one — asking again replaces the old link.
          </p>
          <p>
            <Link className="btn" href="/junior-fire-academy">
              Go to the consent page
            </Link>{" "}
            <Link className="btn alt" href="/kids-corner">
              Back to Kids Corner
            </Link>
          </p>
        </div>
      )}
    </section>
  );
}
