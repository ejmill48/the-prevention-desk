import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
 * Every round in the current batch is pending-eric, so this route renders
 * the honest shell state until the accuracy pass lands.
 */
export const metadata: Metadata = {
  title: "Right Hospital, First Time — The Prevention Desk",
  alternates: { canonical: "/lab/right-hospital" },
  openGraph: {
    title: "Right Hospital, First Time — The Prevention Desk",
    description: "Destination decisions for EMTs: closest is the beginner's answer; most appropriate is the job. Patient card, three destination cards, one prenotification — keyed to the national field-triage structure.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Right Hospital, First Time — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Right Hospital, First Time — The Prevention Desk",
    description: "Destination decisions for EMTs: closest is the beginner's answer; most appropriate is the job. Patient card, three destination cards, one prenotification — keyed to the national field-triage structure.",
    images: ["/og-image.png"],
  },
  description:
    "Destination decisions for EMTs: closest is the beginner's answer; most appropriate is the job. Patient card, three destination cards, one prenotification — keyed to the national field-triage structure.",
};

export default function RightHospitalPage() {
  // LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026; census item 19):
  // this game's content awaits Eric's accuracy pass — absent at gate-off,
  // never a holding state. Removing "right-hospital" from LAUNCH_HIDDEN_LAB
  // (lib/launch-state.ts) restores it the day the pass lands.
  if (LAUNCH_HIDDEN_LAB.has("right-hospital")) notFound();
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
