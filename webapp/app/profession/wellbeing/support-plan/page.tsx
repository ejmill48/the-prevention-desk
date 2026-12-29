import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import SupportPlanTool from "@/components/SupportPlanTool";

/**
 * W8 — Your Support Plan (Stage 2 build, Oct 23, 2026; the first
 * Stage 2 tool, pattern-setter for the §6 tool set).
 *
 * THE SETTLED FORK (ruled Oct 21, 2026, sheet 6 / C-F6; Development
 * Plan §6): local-only + print-only, with the privacy fact PRINTED
 * ON THE PAGE — see the privacy card below, which is part of the
 * surface, not a policy link. The tool (components/SupportPlanTool)
 * stores on the reader's device only, transmits nothing, and has no
 * scoring, no account, and no sharing of any kind. Export = print.
 * Delete = the Clear control, which wipes the device copy.
 *
 * Scope discipline (fork Option B): a worksheet, not an assessment.
 * Nothing here evaluates, screens, or advises — it holds what the
 * reader writes, in the reader's words, on the reader's device.
 *
 * TEST ENVIRONMENT ONLY; publication requires Eric's Gate 1 pass.
 */
export const metadata: Metadata = {
  title: "Your Support Plan",
  alternates: { canonical: "/profession/wellbeing/support-plan" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/profession/wellbeing/support-plan",
    locale: "en_US",
    title: "Your Support Plan",
    description: "A private, on-device worksheet: your people, your professional doors, what has helped before, and your first moves on a hard day — saved only on this device, printable, never sent anywhere.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Your Support Plan" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Your Support Plan",
    description: "A private, on-device worksheet: your people, your professional doors, what has helped before, and your first moves on a hard day — saved only on this device, printable, never sent anywhere.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Your Support Plan" }],
  },
  description:
    "A private, on-device worksheet: your people, your professional doors, what has helped before, and your first moves on a hard day — saved only on this device, printable, never sent anywhere.",
};

const FRAMING =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. If you are in crisis, call or text 988 (Suicide & Crisis Lifeline, US) or text HOME to 741741 (Crisis Text Line) — free, confidential, 24/7.";

export default function SupportPlanPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profession/wellbeing">Mental Health Debriefing</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Your Support Plan</span></li>
        </ol>
      </nav>
      <WellbeingTabs current="/profession/wellbeing/support-plan" />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🧰 Your Support Plan</h1>
        <p className="lede">
          <b>{FRAMING}</b>
        </p>
        <p>
          A support plan is a calm-day document: the people you would call, the
          doors you would use, and what has helped before — written down while
          none of it is urgent, so that on the day it is urgent, nobody has to
          think it up from scratch. Fill in what you can. Blank fields are fine;
          this is a worksheet, not a test, and there is no finished version
          anyone checks.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <article className="card">
          <h2>The privacy fact, printed plainly</h2>
          <p>
            <b>Everything you type on this page stays on this device.</b> It is
            saved in this browser, on this machine, and nowhere else. It is not
            sent to The Prevention Desk, not tied to any account, not visible to
            any employer, supervisor, or department, and not measured by any
            analytics — this whole section of the site runs with measurement
            switched off in code. There is no submit button because there is
            nothing to submit to.
          </p>
          <p>
            Your two controls are the whole data policy: <b>Print</b> makes a
            paper or PDF copy you keep wherever you keep important paper, and{" "}
            <b>Clear</b> erases the plan from this device completely. If you use
            a shared or station computer, print it and clear it when you&apos;re
            done — the next person at that keyboard will find a blank worksheet.
          </p>
        </article>
      </section>

      <section style={{ paddingTop: 0 }}>
        <SupportPlanTool />
      </section>

      <section style={{ paddingTop: 0 }}>
        <p>
          Not sure what the professional doors are yet?{" "}
          <Link href="/profession/wellbeing/support-systems">Support Systems</Link>{" "}
          explains peer support, CISM, EAPs, and chaplains — what each one is and
          how a person actually reaches it. And if today is already the hard
          day, skip the worksheet:{" "}
          <Link href="/profession/wellbeing/help-now">Help Now</Link> carries the
          crisis lines full-size.
        </p>
        <p>
          This corner is support and resources — not therapy, diagnosis, or medical
          advice. In crisis: call or text <b>988</b>, or text <b>HOME to 741741</b>.
        </p>
      </section>
    </>
  );
}
