import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import GuidedBreathingTool from "@/components/GuidedBreathingTool";
import PrintButton from "@/components/PrintButton";

export const metadata: Metadata = {
  title: "Guided Breathing — Mental Health Debriefing",
  alternates: { canonical: "/profession/wellbeing/guided-breathing" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/profession/wellbeing/guided-breathing",
    locale: "en_US",
    title: "Guided Breathing — Mental Health Debriefing",
    description: "A short guided breathing exercise with two patterns, a visual pace, and an optional sound cue. Nothing is recorded, saved, or sent — close the page and it's as you found it.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Guided Breathing — Mental Health Debriefing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Guided Breathing — Mental Health Debriefing",
    description: "A short guided breathing exercise with two patterns, a visual pace, and an optional sound cue. Nothing is recorded, saved, or sent — close the page and it's as you found it.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Guided Breathing — Mental Health Debriefing" }],
  },
  description:
    "A short guided breathing exercise with two patterns, a visual pace, and an optional sound cue. Nothing is recorded, saved, or sent — close the page and it's as you found it.",
};

const FRAMING =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. If you are in crisis, call or text 988 (Suicide & Crisis Lifeline, US) or text HOME to 741741 (Crisis Text Line) — free, confidential, 24/7.";

export default function GuidedBreathingPage() {
  return (
    <div className="wrap">
      <nav aria-label="Breadcrumb" style={{ marginBottom: 10 }}>
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: 0, padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profession/wellbeing">Mental Health Debriefing</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Guided Breathing</span></li>
        </ol>
      </nav>
      <WellbeingTabs current="/profession/wellbeing/guided-breathing" />

      <section>
        <h1>
          <span aria-hidden="true">🌬️</span> Guided Breathing
        </h1>
        <p style={{ maxWidth: 680 }}>
          <b>{FRAMING}</b>
        </p>
        <p style={{ maxWidth: 680 }}>
          A few minutes of paced breathing, guided by a circle, the words, and an optional
          soft tone. Two patterns, both simple enough to keep after the page is closed — that
          portability is the point. Start it, follow it for as long as it&apos;s useful, stop
          whenever it isn&apos;t.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>Nothing to save, nothing sent</h2>
          <p>
            <b>This exercise keeps nothing.</b> It doesn&apos;t record sessions, count your
            breathing, or store anything on this device — there is no history because there is
            nothing to have a history of, and nothing here is measured by any analytics. Close
            the page and it is exactly as you found it. Print below if you want the exercise on
            paper.
          </p>
        </div>
      </section>

      <GuidedBreathingTool />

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
          Its companion piece is <Link href="/profession/wellbeing/grounding">Grounding</Link>{" "}
          — attention instead of breath, also with nothing stored. The worksheets live
          alongside: <Link href="/profession/wellbeing/stress-reflection">Stress Reflection</Link>,{" "}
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
