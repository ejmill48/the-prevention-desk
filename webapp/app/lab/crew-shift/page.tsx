import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { labAllowed } from "@/lib/lab-lookup";
import { CS_SET } from "@/lib/crewshift-data";
import CrewShift from "@/components/CrewShift";
import DoorRow from "@/components/DoorRow";

export const metadata: Metadata = {
  title: "The Crew Shift — Training Lab — The Prevention Desk",
  alternates: { canonical: "/lab/crew-shift" },
  description:
    "The Crew Shift: a scenario that answers back — commit an action and a one-line rationale, and the scene advances on your call. Four beats, then the after-action. A Training Lab format.",
  openGraph: {
    title: "The Crew Shift — Training Lab — The Prevention Desk",
    description:
      "A scenario that answers back: four beats of committed calls, then the after-action. In the Training Lab.",
    url: "https://thepreventiondesk.com/lab/crew-shift",
    siteName: "The Prevention Desk",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "The Crew Shift — The Prevention Desk",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Crew Shift — Training Lab — The Prevention Desk",
    description:
      "A scenario that answers back: four beats of committed calls, then the after-action. In the Training Lab.",
    images: ["/og-image.png"],
  },
};

/**
 * The Crew Shift — the format's home face (Door-Presence
 * Reconciliation, Oct 29, 2026, stood this route as the format's
 * honest spot; the FULL BUILD, Oct 31, 2026, puts the game behind
 * the door — the slate's LAST build, in its ruled position).
 *
 * The route stays the static sibling it always was (lib/route-
 * validity.ts STATIC_SIBLINGS carries "crew-shift"); no dynamic
 * twin of this slug may stand. The placement is the presence
 * build's settled home: the Lab room, as a cross-track lab face
 * of the Word Games · Mark the Stem · Casebook family, reached
 * from every desk through the Lab (the seat's Oct 29, 2026
 * ruling). The gate pattern is the [activity] page's own: the
 * entitlement check runs on the SERVER inside a Suspense
 * boundary, and a locked account's response carries the locknote
 * and ZERO scenario data — the scenarios and keys never
 * serialize. Access: the Lab rule (PLUS, or the FF-I pathway's
 * Exam System owners) via labAllowed on the set's own
 * tier/pathway — the lead set's rule; the Training Division
 * officer variant and the FI variant are later sets on the same
 * engine, carrying their own pathway keys when they land.
 *
 * GATE POSTURE (the accuracy gate, lib/crewshift-data.ts): the
 * accuracy pass landed Oct 31, 2026 — the face prints that state
 * from the data and serves the authored scenarios, loaded from
 * the staged module by import; the calibration fixtures
 * (invented fixture department, no doctrine asserted) stand as
 * the audit's test corpus. The player receives the set with the
 * fixture corpus stripped once the gate has passed: retired
 * data does not ride the payload to admitted accounts (the set
 * object is the player prop, and RSC serializes it whole).
 */
export default function CrewShiftPage() {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <CrewShiftGate />
      </Suspense>
    </section>
  );
}

async function CrewShiftGate() {
  await connection();
  const access = await getServerAccess();
  const allowed = labAllowed(CS_SET, access);
  /* The player prop is the whole set object, serialized — with the
   * gate passed, the fixture corpus is stripped from what ships:
   * the audit keeps the corpus; admitted accounts get the authored
   * set and nothing else. */
  const playerSet = CS_SET.gate.state === "passed" ? { ...CS_SET, fixtures: [] } : CS_SET;
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/lab">Training Lab</Link> ›{" "}
          <span aria-current="page">The Crew Shift</span>
        </p>
      </nav>
      <p className="qotd-domain">Training Lab · New formats</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🎬 The Crew Shift</h1>
      <p className="lede" style={{ maxWidth: 720 }}>{CS_SET.brief}</p>
      <p className="pairline" style={{ maxWidth: 720 }}>{CS_SET.pairline}</p>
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
        <CrewShift set={playerSet} />
      )}
      <p style={{ maxWidth: 720, color: "var(--slate)", marginTop: 20 }}>
        The Crew Shift belongs to no single pathway, so it stands in the Lab room with
        the Lab&apos;s cross-track family — Word Games, Mark the Stem, the Casebook —
        reached from every desk through the Lab. It builds <strong>last</strong> in the
        formats slate: the fused Red Tag → Code Chase → Size-Up → Beat the Board →
        the Crew Shift.
      </p>
      <DoorRow
        label="From here"
        doors={[
          { href: "/lab", label: "Back to the Training Lab" },
          { href: "/lab/red-tag", label: "The Red Tag — the slate's first build" },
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
