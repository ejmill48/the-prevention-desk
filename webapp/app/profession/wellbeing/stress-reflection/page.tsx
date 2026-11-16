import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import WellbeingDoorSync from "@/components/WellbeingDoorSync";
import StressReflectionTool from "@/components/StressReflectionTool";

export const metadata: Metadata = {
  title: "Stress Reflection — Mental Health Debriefing",
  alternates: { canonical: "/profession/wellbeing/stress-reflection" },
  openGraph: {
    title: "Stress Reflection — Mental Health Debriefing",
    description: "A private, on-device reflection: name what is loud, remember what has helped, choose one small next step. No score, nothing sent anywhere, printable, clearable.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Stress Reflection — Mental Health Debriefing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Stress Reflection — Mental Health Debriefing",
    description: "A private, on-device reflection: name what is loud, remember what has helped, choose one small next step. No score, nothing sent anywhere, printable, clearable.",
    images: ["/og-image.png"],
  },
  description:
    "A private, on-device reflection: name what is loud, remember what has helped, choose one small next step. No score, nothing sent anywhere, printable, clearable.",
};

const FRAMING =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. In crisis, call or text 988 (Suicide & Crisis Lifeline, US) — free, confidential, 24/7. You can also text HOME to 741741 (Crisis Text Line).";

export default function StressReflectionPage() {
  return (
    <main className="wrap">
      <nav aria-label="Breadcrumb" style={{ marginBottom: 10 }}>
        <p style={{ color: "var(--slate)", fontSize: ".9rem", margin: 0 }}>
          <Link href="/profession">The Profession</Link> ›{" "}
          <Link href="/profession/wellbeing">Mental Health Debriefing</Link> ›{" "}
          <span aria-current="page">Stress Reflection</span>
        </p>
      </nav>
      <WellbeingTabs />
      <WellbeingDoorSync />

      <section>
        <h1>
          <span aria-hidden="true">🪞</span> Stress Reflection
        </h1>
        <p style={{ maxWidth: 680 }}>
          <b>{FRAMING}</b>
        </p>
        <p style={{ maxWidth: 680 }}>
          A calm-page exercise in three parts: name what&apos;s loud, remember what&apos;s
          helped, choose one small next step. It borrows the walk-through habit from the job
          itself — look at the whole picture, in order, before deciding what needs doing. It
          isn&apos;t an assessment, it doesn&apos;t diagnose anything, and nobody sees it but
          you.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-stress-reflection" open>
          <summary>
            <h2 style={{ margin: 0 }}>The privacy fact, printed plainly</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            <b>Everything you write or mark on this page stays on this device.</b> It is saved
            in this browser, on this machine, and nowhere else. It is not sent to The
            Prevention Desk, not tied to any account, not visible to any employer, supervisor,
            or department, and not measured by any analytics — this whole section of the site
            runs with measurement switched off in code. There is no submit button because
            there is nothing to submit to.
          </p>
          <p>
            Your two controls are the whole data policy: <b>Print</b> makes a paper or PDF copy
            you keep wherever you keep important paper, and <b>Clear</b> erases the page from
            this device completely. If you use a shared or station computer, print it and
            clear it when you&apos;re done — the next person at that keyboard will find a
            blank page.
          </p>
                  </div>
        </details>
      </section>

      <StressReflectionTool />

      <section>
        <p style={{ maxWidth: 680 }}>
          The other quiet tools sit alongside this one: the{" "}
          <Link href="/profession/wellbeing/shift-recovery">Shift Recovery Planner</Link>{" "}
          builds the ride home and the first hours after; the{" "}
          <Link href="/profession/wellbeing/sleep-routine">Sleep Routine Builder</Link> is a
          practical checklist for sleep around shift work;{" "}
          <Link href="/profession/wellbeing/guided-breathing">Guided Breathing</Link> and{" "}
          <Link href="/profession/wellbeing/grounding">Grounding</Link> are short exercises
          that store nothing at all; and your{" "}
          <Link href="/profession/wellbeing/support-plan">Support Plan</Link> holds the people
          and doors you would use on a hard day. If today is already the hard day, skip the
          worksheet: <Link href="/profession/wellbeing/help-now">Help Now</Link> carries the
          crisis lines full-size.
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
