import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { labAllowed } from "@/lib/lab-lookup";
import { SU_SET } from "@/lib/sizeup-sprint-data";
import SizeUpSprint from "@/components/SizeUpSprint";
import DoorRow from "@/components/DoorRow";

export const metadata: Metadata = {
  title: "Size-Up Sprint — Training Lab — The Prevention Desk",
  alternates: { canonical: "/lab/size-up" },
  description:
    "Size-Up Sprint: a scene, sixty seconds, four calls — construction, occupancy, the hazard that matters most, first action — then the cue-by-cue reveal. A Training Lab format.",
  openGraph: {
    title: "Size-Up Sprint — Training Lab — The Prevention Desk",
    description:
      "A scene, sixty seconds, four calls, then the reveal walks the scene cue by cue. In the Training Lab.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Size-Up Sprint — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Size-Up Sprint — Training Lab — The Prevention Desk",
    description:
      "A scene, sixty seconds, four calls. In the Training Lab.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Size-Up Sprint — The Prevention Desk" }],
  },
};

/**
 * Size-Up Sprint — the format's home face (Door-Presence
 * Reconciliation, Oct 29, 2026, stood this route as the format's
 * honest spot; the FULL BUILD, Oct 31, 2026, puts the game behind
 * the door).
 *
 * The route stays the static sibling it always was (lib/route-
 * validity.ts STATIC_SIBLINGS carries "size-up"); the [activity]
 * ids sizeup1/sizeup2 are the Size-Up STUDIO — the family's
 * untimed full-length form — and no dynamic twin of this slug may
 * stand. The gate pattern is the [activity] page's own: the
 * entitlement check runs on the SERVER inside a Suspense boundary,
 * and a locked account's response carries the locknote and ZERO
 * scene data — the scenes and keys never serialize. Access: the
 * Lab rule (PLUS, or the FF-I pathway's Exam System owners) via
 * labAllowed on the set's own tier/pathway.
 *
 * GATE POSTURE (the accuracy gate, lib/sizeup-sprint-data.ts):
 * the authored scenes passed Eric's accuracy pass (Oct 31, 2026,
 * as staged) and stand loaded through the data file; the face
 * prints that state from the data. The calibration fixtures
 * (invented fixture building set, no doctrine asserted) retire
 * to the audit corpus and no longer serve. The player receives
 * the set with the fixture corpus stripped once the gate has
 * passed: retired data does not ride the payload to admitted
 * accounts (the set object is the player prop, and RSC serializes
 * it whole).
 */
export default function SizeUpPage() {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <SizeUpGate />
      </Suspense>
    </section>
  );
}

async function SizeUpGate() {
  await connection();
  const access = await getServerAccess();
  const allowed = labAllowed(SU_SET, access);
  /* The player prop is the whole set object, serialized — with the
   * gate passed, the fixture corpus is stripped from what ships:
   * the audit keeps the corpus; admitted accounts get the authored
   * set and nothing else. */
  const playerSet = SU_SET.gate.state === "passed" ? { ...SU_SET, fixtures: [] } : SU_SET;
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/lab">Training Lab</Link> ›{" "}
          <span aria-current="page">Size-Up Sprint</span>
        </p>
      </nav>
      <p className="qotd-domain">Training Lab · New formats</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>⏱️ Size-Up Sprint</h1>
      <p className="lede" style={{ maxWidth: 720 }}>{SU_SET.brief}</p>
      <p className="pairline" style={{ maxWidth: 720 }}>{SU_SET.pairline}</p>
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
        <SizeUpSprint set={playerSet} />
      )}
      <p style={{ maxWidth: 720, color: "var(--slate)", marginTop: 20 }}>
        The Size-Up family&apos;s other form is <b>Reading Smoke</b> — the untimed trainer:
        walk the four sides, read the plume&apos;s volume · velocity · density · color, file
        the full size-up, take the coverage readout. The Sprint is the sixty-second call;
        Reading Smoke is the read itself. Its instrument is built and still completing —
        authored scenarios stand behind the Desk&apos;s accuracy pass.
      </p>
      <DoorRow
        label="From here"
        doors={[
          { href: "/lab", label: "Back to the Training Lab" },
          { href: "/lab/reading-smoke", label: "Reading Smoke — the family's smoke trainer" },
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
