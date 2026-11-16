import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import TeenManageClient from "@/components/teen-account/TeenManageClient";

// Cache Components: this route reads the manage key from
// searchParams, so it renders at request time (blocking) — the
// estate's pattern for searchParams readers.
export const instant = false;

export const metadata: Metadata = {
  title: "Manage a Teen Account — The Prevention Desk",
  alternates: { canonical: "/teen-manage" },
  robots: { index: false, follow: false },
};

/**
 * The teen account manage landing (Teen Account Model, Nov 1,
 * 2026; spec §4 as recalibrated; Q3: email-token manage links
 * only — there is no parent account; this link is the
 * credential). Arrives from the signup notification and every
 * later notice. The link is live from the moment the account
 * opens — the parent's rights are standing rights, not an
 * approval step. noindex.
 *
 * BARE-ROUTE STATE (the Academy confirm page's discipline):
 * arriving WITHOUT the key renders the flow-state face below.
 * No gate exemption is taken: an anonymous arrival still meets
 * the launch gate, as everywhere.
 */
export default async function TeenManagePage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string; act?: string }>;
}) {
  await connection();
  const { key, act } = await searchParams;
  const hasKey = typeof key === "string" && key.length > 0;
  return (
    <section className="mbr">
      <p className="eyebrow">For parents &amp; guardians · Teen accounts</p>
      <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Your teen&apos;s account</h1>
      {hasKey ? (
        <TeenManageClient
          manageKey={key}
          actionToken={typeof act === "string" && act.length > 0 ? act : undefined}
        />
      ) : (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>This page works from your email link</h2>
          <p>
            The manage page lives behind the link in the email we sent when the account
            opened, telling you it was open: it carries the key this page needs. There is no
            parent account to sign into — the link itself is how you review the record at
            any time; downloading the record or closing the account begins with a short
            verification step from that page.
          </p>
          <p>
            <Link className="btn" href="/login">
              Go to sign in
            </Link>
          </p>
        </div>
      )}
    </section>
  );
}
