import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import GroundingTool from "@/components/GroundingTool";
import PrintButton from "@/components/PrintButton";

export const metadata: Metadata = {
  title: "Grounding — Mental Health Debriefing",
  alternates: { canonical: "/profession/wellbeing/grounding" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/profession/wellbeing/grounding",
    locale: "en_US",
    title: "Grounding — Mental Health Debriefing",
    description: "A gentle, optional grounding exercise: 5-4-3-2-1 through the senses, plus a feet-on-the-floor alternative. Nothing is typed, recorded, saved, or sent.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Grounding — Mental Health Debriefing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Grounding — Mental Health Debriefing",
    description: "A gentle, optional grounding exercise: 5-4-3-2-1 through the senses, plus a feet-on-the-floor alternative. Nothing is typed, recorded, saved, or sent.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Grounding — Mental Health Debriefing" }],
  },
  description:
    "A gentle, optional grounding exercise: 5-4-3-2-1 through the senses, plus a feet-on-the-floor alternative. Nothing is typed, recorded, saved, or sent.",
};

const FRAMING =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. If you are in crisis, call or text 988 (Suicide & Crisis Lifeline, US) or text HOME to 741741 (Crisis Text Line) — free, confidential, 24/7.";

export default function GroundingPage() {
  return (
    <div className="wrap">
      <nav aria-label="Breadcrumb" style={{ marginBottom: 10 }}>
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: 0, padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profession/wellbeing">Mental Health Debriefing</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Grounding</span></li>
        </ol>
      </nav>
      <WellbeingTabs current="/profession/wellbeing/grounding" />

      <section>
        <h1>
          <span aria-hidden="true">⚓</span> Grounding
        </h1>
        <p style={{ maxWidth: 680 }}>
          <b>{FRAMING}</b>
        </p>
        <p style={{ maxWidth: 680 }}>
          A short exercise in paying attention to where you already are: five things you can
          see, four you can hear, and down the senses from there. It takes a couple of
          minutes, needs nothing but the room you&apos;re in, and asks you to type nothing at
          all — your answers happen in the room, not on the page.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>Nothing to save, nothing sent</h2>
          <p>
            <b>This exercise keeps nothing.</b> There is nothing to type, no record is made,
            nothing is stored on this device, and nothing here is measured by any analytics.
            Close the page and it is exactly as you found it. Print below if you want the
            exercise on paper.
          </p>
        </div>
      </section>

      <GroundingTool />

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>If it gets bad</h2>
          <p className="crisis-num" style={{ fontSize: "1.1rem" }}>
            <b>988 Suicide &amp; Crisis Lifeline</b> — call or text{" "}
            <b>
              <a href="tel:988">988</a>
            </b>
            , free, confidential, 24/7. <b>Crisis Text Line</b> — text{" "}
            <b>
              <a href="sms:741741">HOME to 741741</a>
            </b>
            . <b>Responder Health</b> —{" "}
            <b>
              <a href="tel:+12532433701">(253) 243-3701</a>
            </b>
            , staffed by first responders. In immediate danger, call{" "}
            <b>
              <a href="tel:911">911</a>
            </b>
            .
          </p>
          <p>
            These lines are printed on the page itself, so a paper copy carries them even if
            this device doesn&apos;t.
          </p>
        </div>
      </section>

      <div className="noprint" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <PrintButton />
      </div>

      <section>
        <p style={{ maxWidth: 680 }}>
          Its companion piece is{" "}
          <Link href="/profession/wellbeing/guided-breathing">Guided Breathing</Link> — breath
          instead of attention, also with nothing stored. The worksheets live alongside:{" "}
          <Link href="/profession/wellbeing/stress-reflection">Stress Reflection</Link>,{" "}
          <Link href="/profession/wellbeing/shift-recovery">Shift Recovery Planner</Link>,{" "}
          <Link href="/profession/wellbeing/sleep-routine">Sleep Routine Builder</Link>, and{" "}
          <Link href="/profession/wellbeing/support-plan">Your Support Plan</Link>. If today is
          already the hard day, skip the exercises:{" "}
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
