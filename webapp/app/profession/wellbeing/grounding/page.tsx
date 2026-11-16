import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import WellbeingDoorSync from "@/components/WellbeingDoorSync";
import GroundingTool from "@/components/GroundingTool";
import PrintButton from "@/components/PrintButton";

export const metadata: Metadata = {
  title: "Grounding — Mental Health Debriefing",
  alternates: { canonical: "/profession/wellbeing/grounding" },
  openGraph: {
    title: "Grounding — Mental Health Debriefing",
    description: "A gentle, optional grounding exercise: 5-4-3-2-1 through the senses, plus a feet-on-the-floor alternative. Nothing is typed, recorded, saved, or sent.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Grounding — Mental Health Debriefing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Grounding — Mental Health Debriefing",
    description: "A gentle, optional grounding exercise: 5-4-3-2-1 through the senses, plus a feet-on-the-floor alternative. Nothing is typed, recorded, saved, or sent.",
    images: ["/og-image.png"],
  },
  description:
    "A gentle, optional grounding exercise: 5-4-3-2-1 through the senses, plus a feet-on-the-floor alternative. Nothing is typed, recorded, saved, or sent.",
};

const FRAMING =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. In crisis, call or text 988 (Suicide & Crisis Lifeline, US) — free, confidential, 24/7. You can also text HOME to 741741 (Crisis Text Line).";

export default function GroundingPage() {
  return (
    <main className="wrap">
      <nav aria-label="Breadcrumb" style={{ marginBottom: 10 }}>
        <p style={{ color: "var(--slate)", fontSize: ".9rem", margin: 0 }}>
          <Link href="/profession">The Profession</Link> ›{" "}
          <Link href="/profession/wellbeing">Mental Health Debriefing</Link> ›{" "}
          <span aria-current="page">Grounding</span>
        </p>
      </nav>
      <WellbeingTabs />
      <WellbeingDoorSync />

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
        <details className="roomdoor wbdoor" name="wb-grounding" open>
          <summary>
            <h2 style={{ margin: 0 }}>Nothing to save, nothing sent</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            <b>This exercise keeps nothing.</b> There is nothing to type, no record is made,
            nothing is stored on this device, and nothing here is measured by any analytics.
            Close the page and it is exactly as you found it. Print below if you want the
            exercise on paper.
          </p>
                  </div>
        </details>
      </section>

      <GroundingTool />

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>If it gets bad</h2>
          <p className="crisis-num" style={{ fontSize: "1.1rem" }}>
            In crisis, call or text{" "}
            <b>
              <a href="tel:988">988</a>
            </b>{" "}
            (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7. <b>Crisis Text Line</b> — text{" "}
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
          crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline, US) — free, confidential,
          24/7. You can also text <b>HOME to 741741</b> (Crisis Text Line).
        </p>
      </section>
    </main>
  );
}
