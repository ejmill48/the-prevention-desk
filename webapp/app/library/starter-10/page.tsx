import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

import MemberDoc from "@/components/MemberDoc";
import DispatchDoor from "@/components/DispatchDoor";
import { getServerAccess } from "@/lib/entitlements.server";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
export const metadata: Metadata = {
  title: "Timed Code-Lookup Drills — Members Starter 10 — The Prevention Desk",
  robots: { index: false, follow: false },
};


/**
 * The Timed Code-Lookup Drills Starter 10 — a Desk List starter master, shipped into the member shelf
 * (LIB-G-06 / SALES-09; Phase 2 Lane E2). Member-gated on the server
 * through the one access seam, the glossary pattern: the master text
 * is never serialized to a signed-out response.
 */
export default function Page() {
  return (
    <section className="mbr">
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <Gate />
      </Suspense>
      {/* FORK-7 W-5: Library item page door, foot of the page
          (brief: files/FORK-7 Dispatch Doors - Build Brief -
          2026-10-21.md). */}
      <DispatchDoor />
    </section>
  );
}

async function Gate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <>
        <p className="qotd-domain">Member shelf · Desk List starter</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>⏱ Timed Code-Lookup Drills — Members Starter 10</h1>
        <div className="locknote">
          🔒 Members only — this starter is part of the free member library. Join free — just
          your email — and it opens, along with the rest of the Desk List starters.
          <br />
          <Link className="btn" href="/signup" style={{ marginTop: 12 }}>
            Join free
          </Link>{" "}
          <Link className="btn alt" href="/login" style={{ marginTop: 12 }}>
            Log in
          </Link>
        </div>
      </>
    );
  }
  return (
    <>
      <p className="qotd-domain">Member shelf · Desk List starter</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>⏱ Timed Code-Lookup Drills — Members Starter 10</h1>
      <MemberDoc file="starter-10.md" />
      <p style={{ marginTop: 20 }}>
        <Link className="btn alt" href="/library">
          ← Back to My Library
        </Link>
      </p>
    </>
  );
}
