import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { ERG_DRILL } from "@/lib/practicals-data";
import ErgDrill from "@/components/ErgDrill";

export const metadata: Metadata = {
  title: "ERG Lookup Drill — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat-awareness/erg-drill" },
  openGraph: {
    title: "ERG Lookup Drill — The Prevention Desk",
    description: "The HazMat Awareness ERG game: number, name, or placard to the right guide — and the three-figure Table 1 read. Train the lookup, never the number.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "ERG Lookup Drill — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ERG Lookup Drill — The Prevention Desk",
    description: "The HazMat Awareness ERG game: number, name, or placard to the right guide — and the three-figure Table 1 read. Train the lookup, never the number.",
    images: ["/og-image.png"],
  },
  description:
    "The HazMat Awareness ERG game: number, name, or placard to the right guide — and the three-figure Table 1 read. Train the lookup, never the number.",
};

/**
 * ERG Lookup Drill (PR-1, Oct 18, 2026) — the HazMat Awareness desk's
 * first playable game. Member tier (the Practicals design: members get
 * Test Day + the sample station + the drill). The gate runs on the
 * SERVER inside Suspense, like the Lab: without a member account the
 * response carries a locknote and ZERO drill data — no card, key, or
 * note serializes.
 */
export default function ErgDrillPage() {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <DrillGate />
      </Suspense>
    </section>
  );
}

async function DrillGate() {
  await connection();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <>
        <nav aria-label="Breadcrumb">
        <ol style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/practicals">Practicals</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/cert/hazmat-awareness">HazMat Awareness</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">ERG Lookup Drill</span></li>
        </ol>
      </nav>
      <p className="qotd-domain">HazMat Awareness · Practicals</p>
        <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>ERG Lookup Drill — Level 1</h1>
        <p className="lede">
          The HazMat Awareness desk&apos;s first game — and the skill both of its stations actually
          charge for. Bring your own ERG — free from PHMSA as an app or PDF: every answer is read
          out of the book in your hands.
        </p>
        <div className="locknote">
          🔒 This drill is free to members — it opens with a free Desk account (email only, no
          card). The check happens on the server; the drill itself never loads for a locked
          account.
          <br />
          <Link className="btn" href="/login">Log in</Link>{" "}
          <Link className="btn alt" href="/cert/hazmat-awareness/practicals">Back to the Skill Sheets</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/practicals">Practicals</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/cert/hazmat-awareness">HazMat Awareness</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">ERG Lookup Drill</span></li>
        </ol>
      </nav>
      <p className="qotd-domain">HazMat Awareness · Practicals</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>{ERG_DRILL.title}</h1>
      <p className="lede">
        The HazMat Awareness desk&apos;s first game — and the skill both of its stations actually
        charge for. Bring your own ERG — free from PHMSA as an app or PDF: every answer is read
        out of the book in your hands.
      </p>
      <ErgDrill drill={ERG_DRILL} />
      <p className="pairline">
        The stations it serves:{" "}
        <Link href="/cert/hazmat-awareness/practicals">HazMat Awareness Skill Sheets</Link> · how
        test day runs: <Link href="/cert/hazmat-awareness/test-day">Test Day</Link> · the desk:{" "}
        <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> · the read before the book:{" "}
        <Link href="/cert/hazmat-awareness/photo-id">Photo ID Deck</Link>.
      </p>
    </>
  );
}
