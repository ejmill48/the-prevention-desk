import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import WellbeingDoorSync from "@/components/WellbeingDoorSync";

/**
 * W3 — The Job and Your Mind (Stage 1 test build, D-5, Oct 22, 2026).
 *
 * The normalizing explainer, authored to IA spec §B2 W3 under fork
 * Option B (no-treatment-claim content): no diagnostic criteria, no
 * prevalence statistics, no treatment-efficacy claims, no
 * stress-response mechanism exposition. Block 3 teaches noticing in
 * behavioral, observable language — never self-diagnosis (Gate 3).
 * Claims are traced to IAFF behavioral-health pages, FRCE
 * publications, and NVFC materials (see the build record).
 *
 * TEST ENVIRONMENT ONLY under Eric's Stage 1 approval; publication
 * requires his Gate 1 pass (W3 is reviewed with W7, as a pair).
 */
export const metadata: Metadata = {
  title: "The Job and Your Mind",
  alternates: { canonical: "/profession/wellbeing/job-and-mind" },
  openGraph: {
    title: "The Job and Your Mind",
    description: "Why this work weighs what it weighs: cumulative exposure, sleep and shift work, the changes people notice, and why responders underuse the support that exists — in plain, educational language.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "The Job and Your Mind" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Job and Your Mind",
    description: "Why this work weighs what it weighs: cumulative exposure, sleep and shift work, the changes people notice, and why responders underuse the support that exists — in plain, educational language.",
    images: ["/og-image.png"],
  },
  description:
    "Why this work weighs what it weighs: cumulative exposure, sleep and shift work, the changes people notice, and why responders underuse the support that exists — in plain, educational language.",
};

const FRAMING =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. In crisis, call or text 988 (Suicide & Crisis Lifeline, US) — free, confidential, 24/7. You can also text HOME to 741741 (Crisis Text Line).";

export default function JobAndMindPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/profession">The Profession</Link> ›{" "}
          <Link href="/profession/wellbeing">Mental Health Debriefing</Link> ›{" "}
          <span aria-current="page">The Job and Your Mind</span>
        </p>
      </nav>
      <WellbeingTabs />
      <WellbeingDoorSync />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🧠 The Job and Your Mind</h1>
        <p className="lede">
          <b>{FRAMING}</b>
        </p>
        <p>
          This page explains, in plain language, why this work weighs what it weighs. It
          teaches noticing — in yourself and in each other — and it points at the systems
          built for exactly this. It does not diagnose anything, and nothing on it is a
          checklist for deciding what you or anyone else &quot;has.&quot; A change you notice is
          information, not a verdict.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details id="cumulative" className="roomdoor wbdoor" name="wb-job-and-mind">
          <summary>
            <h2 style={{ margin: 0 }}>It&apos;s the pile, not just the call</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            When people picture the hard part of this job, they picture a single terrible
            call. Those exist. But the fire service&apos;s own organizations describe the
            everyday reality differently: the weight is cumulative. A career is thousands
            of calls — the bad ones, the sad ones, the ones that resemble your own life,
            the ones that come at 3 a.m. in the middle of a stretch of short sleep — and
            they stack. Nobody&apos;s first hard call is their only one, and the total is
            what a person actually carries.
          </p>
          <p>
            That framing matters because it changes what &quot;handling it&quot; means. A single
            incident can be an event; a pile is a condition of the work itself — which is
            why the support systems on the{" "}
            <Link href="/profession/wellbeing/support-systems">Support Systems</Link> page
            are built as standing structures rather than emergency measures, and why
            using them is maintenance, not rescue. The IAFF and the First Responder
            Center for Excellence both publish in this frame: exposure in this job is
            repeated and cumulative, and the response the field has built for it is
            systems, not willpower.
          </p>
          </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details id="sleep" className="roomdoor wbdoor" name="wb-job-and-mind">
          <summary>
            <h2 style={{ margin: 0 }}>Sleep and shift work</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Many departments work 24-hour shifts, with overtime and callbacks on top; EMS
            and dispatch schedules carry their own versions of the same problem. However
            the rotation is built, it guarantees one thing: sleep happens at odd hours,
            in odd places, sometimes not at all — and the next obligation rarely waits
            for a recovered person. The fire service&apos;s own organizations publish
            member guidance on sleep and shift work for a simple reason: the schedule
            itself is the problem to manage, not a personal shortcoming to hide.
          </p>
          <p>
            At the level those organizations publish for members, the practical picture is
            unglamorous: sleep around shifts has to be planned the way everything else
            in this job is planned — protected where it can be, caught up where it
            can&apos;t, and treated as part of readiness rather than what&apos;s left
            over after readiness. The basics they return to are a dark, cool place to
            sleep in the daytime, consistency where the rotation allows it, and care
            with caffeine late in a shift. This page states that published picture; it
            is not medical advice, and a sleep problem that persists is a conversation
            for the doors on the Support Systems page and, where you choose, a medical
            professional of your own.
          </p>
          </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details id="noticing" className="roomdoor wbdoor" name="wb-job-and-mind">
          <summary>
            <h2 style={{ margin: 0 }}>The changes people notice</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Long before anyone uses a clinical word, people notice changes — in
            themselves, and in each other. In yourself, the ones responders describe are
            ordinary and observable: sleeping differently than you used to. A shorter
            fuse — patience gone at home that you still have on calls. Dreading shifts
            you used to take in stride. Pulling back from the crew, the family, the
            things off duty that used to refill the tank. Going flat about work that
            used to matter.
          </p>
          <p>
            In each other, it is the same list seen from across the bay: the change from
            that person&apos;s normal. The reliable one gets sloppy. The funny one goes
            quiet. The steady one starts snapping. Noticing is not diagnosing — you are
            not deciding what anything means, and this page will not help you do that.
            A noticed change is a reason to open a door: the{" "}
            <Link href="/profession/wellbeing/support-systems">Support Systems</Link>{" "}
            page for yourself, and{" "}
            <Link href="/profession/wellbeing/helping-a-brother">
              When a Brother or Sister Is Struggling
            </Link>{" "}
            when the change you notice is in someone else.
          </p>
          </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details id="underuse" className="roomdoor wbdoor" name="wb-job-and-mind">
          <summary>
            <h2 style={{ margin: 0 }}>Why responders underuse the support that exists</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            The systems exist, and the people they were built for are famously slow to
            use them. The reasons are documented in the fire service&apos;s own
            materials, and they are not mysterious. There is the culture: this job
            prizes carrying weight quietly, and asking can feel — wrongly, but really —
            like announcing you can&apos;t. There is the practical worry about privacy:
            who hears what, and where does it go. And there is a specific, documented
            concern in this field: that seeking counseling could somehow reach back
            into a license, a certification, or a medical clearance.
          </p>
          <p>
            The factual counterweights are printed on the Support Systems page, where
            the discipline lives: peer-support programs and EAPs describe their own
            confidentiality in their own materials — with its limits named, never
            guaranteed away — and the structures exist precisely because departments
            and unions built them to be usable by their own people.</p><p> Asking early is
            also simply common: the organizations behind the{" "}
            <Link href="/profession/wellbeing/resources">Resource Directory</Link> —
            the IAFF, the NVFC&apos;s Share the Load program, ResponderStrong, and
            others — publish for a readership of responders who use support as part of
            staying in the job, because that is who they are written for. Underusing
            help is the documented pattern. It is not a requirement of the profession,
            and nobody&apos;s standard you have to meet.
          </p>
          </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details id="bridge" className="roomdoor wbdoor" name="wb-job-and-mind">
          <summary>
            <h2 style={{ margin: 0 }}>Where noticing leads</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            The route through this section is short on purpose. Noticing — this page —
            leads to the systems:{" "}
            <Link href="/profession/wellbeing/support-systems">Support Systems</Link>{" "}
            explains peer support, CISM, EAPs, and chaplains, and how a person actually
            uses each. When the change you&apos;ve noticed is in someone else,{" "}
            <Link href="/profession/wellbeing/helping-a-brother">
              When a Brother or Sister Is Struggling
            </Link>{" "}
            is the bystander page — how to start the conversation, how to ask the
            direct question, and how to connect them. And if what you need is right
            now, skip the reading:{" "}
            <Link href="/profession/wellbeing/help-now">Help Now</Link> carries the
            crisis lines full-size.
          </p>
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            Sources: IAFF behavioral-health pages (iaff.org/behavioral-health) · First
            Responder Center for Excellence publications (firstrespondercenter.org) ·
            NVFC Share the Load materials (nvfc.org/help). Each claim on this page is
            stated at the level those organizations publish for members.
          </p>
          </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <p>
          This corner is support and resources — not therapy, diagnosis, or medical
          advice. In crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7. You can also text <b>HOME to 741741</b> (Crisis Text Line).
        </p>
      </section>
    </>
  );
}
