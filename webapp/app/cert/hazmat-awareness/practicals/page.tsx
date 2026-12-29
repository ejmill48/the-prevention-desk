import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { HMA_SHEETS } from "@/lib/practicals-data";
import SkillSheetCard from "@/components/SkillSheetCard";

export const metadata: Metadata = {
  title: "HazMat Awareness Practicals — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat-awareness/practicals" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/cert/hazmat-awareness/practicals",
    locale: "en_US",
    title: "HazMat Awareness Practicals — The Prevention Desk",
    description: "Desk Skill Sheets for HazMat Awareness: both stations, self-scored reps, and the ERG Lookup Drill.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "HazMat Awareness Practicals — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HazMat Awareness Practicals — The Prevention Desk",
    description: "Desk Skill Sheets for HazMat Awareness: both stations, self-scored reps, and the ERG Lookup Drill.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "HazMat Awareness Practicals — The Prevention Desk" }],
  },
  description:
    "Desk Skill Sheets for HazMat Awareness: both stations, self-scored reps, and the ERG Lookup Drill.",
};

/**
 * HazMat Awareness Practicals (PR-1, Oct 18, 2026). Tier law follows the
 * Practicals design: members get the Test Day page + the HMA 1 sample
 * station + the ERG drill; PLUS gets the full set (HMA 2). The check runs
 * on the SERVER — a locked sheet's steps never serialize. HazMat carries
 * no product and no price at any tier, by ruling.
 */
export default function HazmatPracticalsPage() {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p role="status" className="lede">Hold on — checking your access…</p>}>
        <PracticalsGate />
      </Suspense>
    </section>
  );
}

async function PracticalsGate() {
  await connection();
  const access = await getServerAccess();
  const hma1 = HMA_SHEETS.find((s) => s.id === "hma-1")!;
  const hma2 = HMA_SHEETS.find((s) => s.id === "hma-2")!;

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/practicals">Practicals</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/cert/hazmat-awareness">HazMat Awareness</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">The Skill Sheets</span></li>
        </ol>
      </nav>
      <p className="qotd-domain">HazMat Awareness · Practicals</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>The Skill Sheets</h1>
      <p className="lede">
        Original teaching sheets written to the two stations&apos; NFPA 470 Chapter 5 JPRs, with
        Washington&apos;s official packet named on every sheet. Score each rep against the steps;
        the breaks assign the drill. New here? Start with{" "}
        <Link href="/cert/hazmat-awareness/test-day">Test Day</Link> — how the stations run.
      </p>

      {access.user ? (
        <SkillSheetCard sheet={hma1} />
      ) : (
        <div className="locknote">
          🔒 <strong>{hma1.station}</strong> — the member Skill Sheet (steps, cues, traps, and the
          self-scored Skills Check) is free with a Desk account.{" "}
          <Link className="btn" href="/login">Log in</Link>{" "}
          <Link className="btn alt" href="/cert/hazmat-awareness/test-day">See Test Day first</Link>
        </div>
      )}

      {access.isPlus ? (
        <SkillSheetCard sheet={hma2} />
      ) : (
        <div className="locknote">
          🔒 <strong>{hma2.station}</strong> — the second station&apos;s full sheet (protective
          actions, the Table 1 read, evacuate-vs-shelter) rides with PLUS, this desk&apos;s fullest
          tier — HazMat has no packet of its own.{" "}
          <Link className="btn" href="/store/all-access#plus">See PLUS</Link>
        </div>
      )}

      {access.user ? (
        <div className="cardlink">
          <h3 style={{ marginTop: 0 }}>The ERG Lookup Drill — this desk&apos;s game</h3>
          <p>
            Both stations are, at bottom, ERG performances. The drill trains the exact moves:
            number or name to the right guide, placard-only routing, and the three-figure Table 1
            read — against the clock, from your own book. The book is free: PHMSA publishes the
            ERG as a free app and PDF.
          </p>
          <Link className="btn" href="/cert/hazmat-awareness/erg-drill">Play the ERG Lookup Drill</Link>
        </div>
      ) : (
        <div className="locknote">
          🔒 The <strong>ERG Lookup Drill</strong> — this desk&apos;s first game — opens with the
          same free account. <Link className="btn" href="/login">Log in</Link>
        </div>
      )}

      <p className="pairline">
        The hub for every desk&apos;s hands-on half: <Link href="/practicals">Practicals</Link> ·
        this desk: <Link href="/cert/hazmat-awareness">HazMat Awareness</Link>.
      </p>
    </>
  );
}
