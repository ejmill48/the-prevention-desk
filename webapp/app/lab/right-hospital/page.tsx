import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import { TG_RIGHTHOSPITAL_DATA } from "@/lib/tg-righthospital-data";
import { rhPassedRounds } from "@/lib/tg-righthospital";
import TgRightHospital from "@/components/TgRightHospital";

/**
 * Right Hospital, First Time (NGR-09) — EMT destination decisions.
 * Card-stack, never a map: patient card -> three destination cards
 * (capability type + drive time) -> commit -> prenotification -> reveal.
 * Teaching rounds key to the ACS 2021 National Guideline for the Field
 * Triage of Injured Patients structure, plus the STEMI, burn-plus-trauma,
 * pediatric, in-extremis, and plan-in-stem stroke patterns in the batch.
 *
 * Pass law: only rounds Eric has passed are handed to the component.
 * Eric passed this batch whole at the seat on Nov 7, 2026 (22:03 PST —
 * all 10 rounds, destination keys + prenotify lines), and on Nov 9, 2026
 * (18:16 PST) ruled HIS PASS STANDS; the generator flipped the rounds to
 * pass:"passed" on Nov 10, 2026, so all 10 rounds reach the component
 * wherever this route is not launch-hidden. The launch gate below is a
 * separate posture: while "right-hospital" stands in LAUNCH_HIDDEN_LAB
 * the route renders its honest face; the Lab batch composition carries
 * the playable game.
 */
export const metadata: Metadata = {
  title: "Right Hospital, First Time — The Prevention Desk",
  alternates: { canonical: "/lab/right-hospital" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab/right-hospital",
    locale: "en_US",
    title: "Right Hospital, First Time — The Prevention Desk",
    description: "Destination decisions for EMTs: closest is the beginner's answer; most appropriate is the job. Patient card, three destination cards, one prenotification — keyed to the national field-triage structure.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Right Hospital, First Time — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Right Hospital, First Time — The Prevention Desk",
    description: "Destination decisions for EMTs: closest is the beginner's answer; most appropriate is the job. Patient card, three destination cards, one prenotification — keyed to the national field-triage structure.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Right Hospital, First Time — The Prevention Desk" }],
  },
  description:
    "Destination decisions for EMTs: closest is the beginner's answer; most appropriate is the job. Patient card, three destination cards, one prenotification — keyed to the national field-triage structure.",
};

export default function RightHospitalPage() {
  // LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026; census item 19):
  // this game's content awaits Eric's accuracy pass. Removing
  // "right-hospital" from LAUNCH_HIDDEN_LAB (lib/launch-state.ts)
  // restores the playable game below the day the pass lands.
  // PRESENCE CURE (QA batch-2, Oct 29, 2026): while the game is listed,
  // its route renders this honest face — the game named, its
  // accuracy-review state stated, doors out — instead of the generic
  // 404 template, which claimed a built game "doesn't exist." The
  // withholding itself is unchanged: no rounds render, for any account
  // class, until the pass lands.
  if (LAUNCH_HIDDEN_LAB.has("right-hospital")) {
    return (
      <section>
        <p className="eyebrow">Play &amp; Practice · EMT · Right Hospital, First Time</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🏥 Right Hospital, First Time</h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          Closest hospital is the beginner&apos;s answer; most appropriate is
          the job. Each round is a patient card and three destination cards —
          capability type and drive time, never a map — then the one-line
          prenotification the receiving center needs.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          Right Hospital stands on the EMT desk&apos;s lab shelf —
          destination decisions, keyed to the national field-triage
          structure.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Still completing — in accuracy review.</strong> The game is
          built and its first rounds are written; every round sits with the
          Desk&apos;s accuracy review, and only passed rounds are ever
          handed to the game. This route opens as the playable game the day
          the pass lands — until then this face, not a play button, is its
          honest state.
        </p>
        <DoorRow
          label="From here"
          doors={[
            { href: "/lab", label: "Back to the Training Lab" },
            { href: "/cert/emt#lab", label: "Open the EMT desk's Lab section" },
            { href: "/lab/game-deposits", label: "Game deposits" },
          ]}
        />
        <p style={{ marginTop: 20 }}>
          <Link className="btn alt" href="/lab">
            Back to the Training Lab →
          </Link>
        </p>
      </section>
    );
  }
  const passed = rhPassedRounds(TG_RIGHTHOSPITAL_DATA);
  return (
    <section>
      <p className="eyebrow">Play &amp; Practice · EMT · Right Hospital, First Time</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🏥 Right Hospital, First Time</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Closest hospital is the beginner&apos;s answer; most appropriate is the job. Each round is a
        patient card and three destination cards — capability type and drive time, never a map — then
        the one-line prenotification the receiving center needs. The reveal names the keyed destination,
        cites the criteria, and says why each other destination fails <i>this</i> patient.{" "}
        <b>No timer.</b> Every reveal prints the variance line: your system&apos;s destination protocol
        governs; this teaches the criteria pattern.
      </p>
      <TgRightHospital rounds={passed} />
    </section>
  );
}
