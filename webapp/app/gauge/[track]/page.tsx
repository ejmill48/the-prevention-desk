import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import BuyButton from "@/components/BuyButton";
import GaugeRunner from "@/components/GaugeRunner";
import { CERTS } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { GAUGE_TRACKS, isGaugeTrack } from "@/lib/gauge";
import { basisLine } from "@/lib/diagnostic";
import { money, productBySlug } from "@/lib/products";
import { latestGaugeResult } from "@/lib/gauge.server";
import { includesLineFor } from "@/lib/includes-lines";
import type { CertSlug } from "@/lib/types";

/**
 * The Gauge's own face (The Gauge, adopted Oct 29, 2026) — one per
 * live exam track: FF-I · FF-II · EMT · FI-I · FI-II. Three states
 * render here: the door (signed out or not yet a holder — the $29
 * is the one number on it), the run (a holder gets the fifty and
 * the automated, domain-mapped report), and the completion (a
 * holder who hasn't completed yet sees the $70 owner completion —
 * door + completion is exactly the Exam System's $99 shelf price,
 * and no copy here or anywhere claims a discount). The FI-I face
 * also carries the Gauge↔Diagnostic distinction line: the FI-I
 * track is where both offers live. Descriptive only, throughout:
 * the report measures a run; it never predicts an exam result.
 *
 * Request-time state rides the estate's Cache-Components pattern
 * (the /diagnostic gate's shape): the access-dependent body is a
 * Suspense child that awaits connection() before reading the
 * access seam.
 */

const fmtTime = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

/** The five tracks' shells prerender (the cert desks' pattern);
 *  the access-dependent body streams per request inside Suspense. */
export function generateStaticParams() {
  return GAUGE_TRACKS.map((track) => ({ track }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track } = await params;
  if (!isGaugeTrack(track)) return { title: "The Gauge — The Prevention Desk" };
  return {
    title: `The Gauge — ${CERTS[track].productName ?? CERTS[track].name} — The Prevention Desk`,
    robots: { index: false },
  };
}

export default async function GaugePage({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track } = await params;
  if (!isGaugeTrack(track)) notFound();
  const cert: CertSlug = track;
  const info = CERTS[cert];
  const name = info.productName ?? info.name;
  const short = info.productShort ?? info.short;

  return (
    <main className="wrap narrow">
      <p className="eyebrow">
        <Link href={`/cert/${cert}`}>← The {short} desk</Link>
      </p>
      <h1 style={{ margin: "6px 0 8px" }}>{name} — The Gauge</h1>
      <p>
        Fifty timed questions drawn from the live {short} bank, an automated score report
        mapped to the exam&apos;s domains, and the track&apos;s study map — the proof before
        the commitment. The Gauge measures where you stand today; it never predicts an exam
        result.
      </p>

      <Suspense fallback={<p style={{ marginTop: 16 }}>Checking your sign-in…</p>}>
        <GaugeBody cert={cert} />
      </Suspense>

      {cert === "fi1" && (
        <p className="cite" style={{ marginTop: 16 }}>
          Two different instruments live on this track. The Gauge is self-serve end to end, no
          SME time — you run it and read the automated report yourself. The{" "}
          <Link href="/diagnostic">Inspector Readiness Diagnostic</Link> is an enrolled program:
          a Day 0 profile, the same automated instrument, and fourteen days of Early Training
          plans built from it. Choose the one that matches what you need.
        </p>
      )}
    </main>
  );
}

async function GaugeBody({ cert }: { cert: CertSlug }) {
  // Request-time render: the access seam reads the session cookie.
  await connection();
  const info = CERTS[cert];
  const short = info.productShort ?? info.short;
  const door = productBySlug(`${cert}-gauge`)!;
  const completion = productBySlug(`${cert}-gauge-upgrade`)!;
  const access = await getServerAccess();
  const holds = access.user ? access.canGauge(cert) : false;
  const systemOwned = access.user ? access.canSystem(cert) : false;
  const last = access.user && holds ? await latestGaugeResult(access.user.id, cert) : null;

  if (!holds) {
    return (
      <div className="card" style={{ marginTop: 16 }}>
        <h2>The door — {money(door.price)}</h2>
        <p>{door.blurb}</p>
        <ul className="includes" style={{ marginLeft: 18, marginTop: 8 }}>
          {door.includes.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <div style={{ marginTop: 14 }}>
          <BuyButton product={door} />
        </div>
        <p className="cite" style={{ marginTop: 10 }}>
          {includesLineFor(door.slug)}
        </p>
        {systemOwned && (
          <p className="cite" style={{ marginTop: 10 }}>
            You already hold the full {short} Exam System — its own per-domain breakdowns
            live on its face.{" "}
            <Link href={`/practice/${cert}/system`}>Open the Exam System →</Link>
          </p>
        )}
      </div>
    );
  }

  return (
    <>
      {last && (
        <div className="card" style={{ marginTop: 16 }}>
          <span className="status">Your last Gauge — {short}</span>
          <h3 style={{ marginTop: 8 }}>
            {last.correct} of {last.total} — {last.pct}%
          </h3>
          <p>
            {last.elapsedSec !== null && (
              <>
                Worked in {fmtTime(last.elapsedSec)} against the {fmtTime(last.budgetSec)}{" "}
                pace.{" "}
              </>
            )}
            Weakest first: {last.weakest.join(" · ")}. Running it again draws a fresh fifty
            from the live bank.
          </p>
          {basisLine(last.basis) && (
            <p className="cite" style={{ marginTop: 8 }}>
              {basisLine(last.basis)}
            </p>
          )}
        </div>
      )}
      <div style={{ marginTop: 16 }}>
        <GaugeRunner
          cert={cert}
          certShort={short}
          completion={completion}
          systemOwned={systemOwned}
        />
      </div>
    </>
  );
}
