import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { labAllowed } from "@/lib/lab-lookup";
import { RT_SET } from "@/lib/redtag-data";
import RedTag from "@/components/RedTag";
import DoorRow from "@/components/DoorRow";

export const metadata: Metadata = {
  title: "The Red Tag — Training Lab — The Prevention Desk",
  alternates: { canonical: "/lab/red-tag" },
  description:
    "The Red Tag: spot the violation, then — on the click — a timer starts: find it and cite the code against the clock. A Training Lab format in the fused form.",
  openGraph: {
    title: "The Red Tag — Training Lab — The Prevention Desk",
    description:
      "Spot the violation, then find and cite the code against the clock. The fused Red Tag, in the Training Lab.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "The Red Tag — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Red Tag — Training Lab — The Prevention Desk",
    description:
      "Spot the violation, then find and cite the code against the clock. In the Training Lab.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "The Red Tag — The Prevention Desk" }],
  },
};

/**
 * The Red Tag — the format's home face (Door-Presence Reconciliation,
 * Oct 29, 2026, stood this route as the format's honest spot; the
 * FULL BUILD, Oct 31, 2026, puts the game behind the door).
 *
 * The route stays the static sibling it always was (lib/route-
 * validity.ts STATIC_SIBLINGS carries "red-tag"); the gate pattern is
 * the [activity] page's own: the entitlement check runs on the
 * SERVER inside a Suspense boundary, and a locked account's response
 * carries the locknote and ZERO scene data — the scenes, keys, and
 * trees never serialize. Access: the Lab rule (PLUS, or the FI-I
 * pathway's Exam System owners) via labAllowed on the set's own
 * tier/pathway.
 *
 * GATE POSTURE (the accuracy gate, lib/redtag-data.ts): the authored
 * scenes PASSED Eric's accuracy pass (Oct 31, 2026, as staged) and
 * stand loaded; the face prints that state from the data and serves
 * the authored set. The calibration fixtures (invented fixture code,
 * no real code asserted) are the audit's corpus, no longer served.
 * The player receives the set with the fixture corpus stripped
 * once the gate has passed: retired data does not ride the payload
 * to admitted accounts (the set object is the player prop, and RSC
 * serializes it whole).
 */
export default function RedTagPage() {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <RedTagGate />
      </Suspense>
    </section>
  );
}

async function RedTagGate() {
  await connection();
  const access = await getServerAccess();
  const allowed = labAllowed(RT_SET, access);
  /* The player prop is the whole set object, serialized — with the
   * gate passed, the fixture corpus is stripped from what ships:
   * the audit keeps the corpus; admitted accounts get the authored
   * set and nothing else. */
  const playerSet = RT_SET.gate.state === "passed" ? { ...RT_SET, fixtures: [] } : RT_SET;
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/lab">Training Lab</Link> ›{" "}
          <span aria-current="page">The Red Tag</span>
        </p>
      </nav>
      <p className="qotd-domain">Training Lab · New formats</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🔖 The Red Tag</h1>
      <p className="lede" style={{ maxWidth: 720 }}>{RT_SET.brief}</p>
      <p className="pairline" style={{ maxWidth: 720 }}>{RT_SET.pairline}</p>
      {!allowed ? (
        <div className="locknote">
          🔒 This is PLUS content — the full Lab library rides with PLUS and with the packets for
          this pathway, at no extra charge to owners.{" "}
          The check happens on the server; the activity itself never loads for a locked account.
          <br />
          <Link className="btn" href="/products">See PLUS and the packets</Link>{" "}
          {!access.user && (
            <Link className="btn alt" href="/login">Log in</Link>
          )}{" "}
          <Link className="btn alt" href="/lab">Back to the Lab</Link>
        </div>
      ) : (
        <RedTag set={playerSet} />
      )}
      <p style={{ maxWidth: 720, color: "var(--slate)", marginTop: 20 }}>
        The Red Tag stands in the Lab room beside Mark the Stem. Its standalone sibling form is{" "}
        <strong>ERG Chase</strong> — the pure code chase, standing where a track wants it.
      </p>
      <DoorRow
        label="From here"
        doors={[
          { href: "/lab", label: "Back to the Training Lab" },
          { href: "/lab/mark-stem", label: "Mark the Stem" },
          { href: "/lab/game-deposits", label: "Game deposits" },
        ]}
      />
      <p style={{ marginTop: 20 }}>
        <Link className="btn alt" href="/lab">
          Back to the Training Lab →
        </Link>
      </p>
    </>
  );
}
