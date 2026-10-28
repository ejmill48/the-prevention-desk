import type { Metadata } from "next";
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
 */
export default async function JuniorFireAcademyConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  await connection();
  const { token } = await searchParams;
  return (
    <section>
      <p className="eyebrow">For grown-ups · Junior Fire Academy</p>
      <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Confirm your consent</h1>
      <ConfirmClient token={typeof token === "string" ? token : ""} />
    </section>
  );
}
