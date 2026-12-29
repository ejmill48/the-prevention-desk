import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import ShiftRecoveryTool from "@/components/ShiftRecoveryTool";

export const metadata: Metadata = {
  title: "Shift Recovery Planner — Mental Health Debriefing",
  alternates: { canonical: "/profession/wellbeing/shift-recovery" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/profession/wellbeing/shift-recovery",
    locale: "en_US",
    title: "Shift Recovery Planner — Mental Health Debriefing",
    description: "A private, on-device planner for the hours after a shift: the drive home, walking in, food, people time, screens, and the sleep block — in your words, printable, never sent anywhere.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Shift Recovery Planner — Mental Health Debriefing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shift Recovery Planner — Mental Health Debriefing",
    description: "A private, on-device planner for the hours after a shift: the drive home, walking in, food, people time, screens, and the sleep block — in your words, printable, never sent anywhere.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Shift Recovery Planner — Mental Health Debriefing" }],
  },
  description:
    "A private, on-device planner for the hours after a shift: the drive home, walking in, food, people time, screens, and the sleep block — in your words, printable, never sent anywhere.",
};

const FRAMING =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. If you are in crisis, call or text 988 (Suicide & Crisis Lifeline, US) or text HOME to 741741 (Crisis Text Line) — free, confidential, 24/7.";

export default function ShiftRecoveryPage() {
  return (
    <div className="wrap">
      <nav aria-label="Breadcrumb" style={{ marginBottom: 10 }}>
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: 0, padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profession/wellbeing">Mental Health Debriefing</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Shift Recovery Planner</span></li>
        </ol>
      </nav>
      <WellbeingTabs current="/profession/wellbeing/shift-recovery" />

      <section>
        <h1>
          <span aria-hidden="true">🔋</span> Shift Recovery Planner
        </h1>
        <p style={{ maxWidth: 680 }}>
          <b>{FRAMING}</b>
        </p>
        <p style={{ maxWidth: 680 }}>
          The hours after a shift shape a lot of the day that follows them. This planner turns
          them into an order you chose on purpose — the drive, walking in, food, people,
          screens, sleep — written on a calm day, in your words, so the tired version of you
          doesn&apos;t have to invent it. There is no correct version of this plan; the only
          standard is whether future-you actually does it.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>The privacy fact, printed plainly</h2>
          <p>
            <b>Everything you type on this page stays on this device.</b> It is saved in this
            browser, on this machine, and nowhere else. It is not sent to The Prevention Desk,
            not tied to any account, not visible to any employer, supervisor, or department,
            and not measured by any analytics — this whole section of the site runs with
            measurement switched off in code. There is no submit button because there is
            nothing to submit to.
          </p>
          <p>
            Your two controls are the whole data policy: <b>Print</b> makes a paper or PDF copy
            you keep wherever you keep important paper, and <b>Clear</b> erases the plan from
            this device completely. If you use a shared or station computer, print it and
            clear it when you&apos;re done — the next person at that keyboard will find a
            blank planner.
          </p>
        </div>
      </section>

      <ShiftRecoveryTool />

      <section>
        <p style={{ maxWidth: 680 }}>
          The sleep block gets its own builder: the{" "}
          <Link href="/profession/wellbeing/sleep-routine">Sleep Routine Builder</Link> lays
          out the wind-down step by step. The{" "}
          <Link href="/profession/wellbeing/stress-reflection">Stress Reflection</Link> is the
          companion for naming what&apos;s loud before it lands in the evening;{" "}
          <Link href="/profession/wellbeing/guided-breathing">Guided Breathing</Link> and{" "}
          <Link href="/profession/wellbeing/grounding">Grounding</Link> are short exercises
          that store nothing at all; and your{" "}
          <Link href="/profession/wellbeing/support-plan">Support Plan</Link> holds the people
          and doors for a hard day. If today is already the hard day, skip the planner:{" "}
          <Link href="/profession/wellbeing/help-now">Help Now</Link> carries the crisis lines
          full-size.
        </p>
      </section>

      <section>
        <p style={{ maxWidth: 680 }}>
          This corner is support and resources — not therapy, diagnosis, or medical advice. In
          crisis: call or text <b>988</b>, or text <b>HOME to 741741</b>.
        </p>
      </section>
    </div>
  );
}
