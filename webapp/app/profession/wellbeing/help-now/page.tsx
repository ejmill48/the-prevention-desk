import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import WellbeingDoorSync from "@/components/WellbeingDoorSync";

export const metadata: Metadata = {
  title: "Help Now — Crisis & First-Responder Lines",
  alternates: { canonical: "/profession/wellbeing/help-now" },
  openGraph: {
    title: "Help Now — Crisis & First-Responder Lines",
    description: "Help right now: 988 Suicide & Crisis Lifeline, Crisis Text Line (HOME to 741741), Veterans Crisis Line, Responder Health, and SAMHSA — full-size and verified.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Help Now — Crisis & First-Responder Lines" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Help Now — Crisis & First-Responder Lines",
    description: "Help right now: 988 Suicide & Crisis Lifeline, Crisis Text Line (HOME to 741741), Veterans Crisis Line, Responder Health, and SAMHSA — full-size and verified.",
    images: ["/og-image.png"],
  },
  description:
    "Help right now: 988 Suicide & Crisis Lifeline, Crisis Text Line (HOME to 741741), Veterans Crisis Line, Responder Health, and SAMHSA — full-size and verified.",
};

export default function HelpNowPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        <Link href="/profession">The Profession</Link> ›{" "}
        <Link href="/profession/wellbeing">Mental Health Debriefing</Link> › <span aria-current="page">Help Now</span></p>
      </nav>
      <WellbeingTabs />
      <WellbeingDoorSync />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🆘 Help Now</h1>
        <p className="crisis-num" style={{ fontSize: "1.3rem" }}><b>If someone is in immediate danger, call <a href="tel:911">911</a> first.</b></p>
        {/* The face's standing crisis line (Eric's 988 rule, Nov 5,
            2026; Division's placement spec, Nov 13, 2026, §4): the
            filed form, verbatim, above the resource cards — the
            cards below describe their resources in their own
            entries and stand whole as panel content. */}
        <p className="crisis-num" style={{ fontSize: "1.3rem" }}>
          In crisis, call or text <a href="tel:988"><b>988</b></a> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7.
        </p>
        <article className="card">
          <h2>988 Suicide &amp; Crisis Lifeline</h2>
          <p className="crisis-num" style={{ fontSize: "1.3rem" }}>Call or text <b><a href="tel:988">988</a></b> · chat: <b>988lifeline.org</b></p>
          <p>Free, confidential, 24/7 — for anyone in emotional distress or suicidal crisis, and for people worried about someone else. When you call, you&apos;re connected to a trained counselor at a local crisis center in the national network; they listen, they help you work through the moment, and they can connect you to support near you.</p>
        </article>
        <article className="card" style={{ marginTop: 16 }}>
          <h2>Crisis Text Line</h2>
          <p className="crisis-num" style={{ fontSize: "1.3rem" }}>Text <b><a href="sms:741741">HOME to 741741</a></b></p>
          <p>Free, confidential, 24/7. Texting connects you with a live, trained counselor — the conversation happens by text, at your pace, and the first messages are automated so a counselor can join. For the moments when talking out loud isn&apos;t possible — in the station, in the car, at 3 a.m.</p>
        </article>
        <article className="card" style={{ marginTop: 16 }}>
          <h2>Veterans Crisis Line</h2>
          <p className="crisis-num" style={{ fontSize: "1.3rem" }}>Dial <b><a href="tel:988">988</a> then press 1</b> · text <b><a href="sms:838255">838255</a></b> · chat: <b>veteranscrisisline.net</b></p>
          <p>Free, confidential, 24/7 — staffed by responders who understand military culture, many of them veterans themselves. You do not need to be enrolled in VA health care or registered with VA to call.</p>
        </article>
        <p style={{ marginTop: 18 }} dangerouslySetInnerHTML={{ __html: "<b>This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. In crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7. You can also text <b>HOME to 741741</b> (Crisis Text Line).</b>" }} />
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>Lines staffed by people from this job</h2>
        <div className="cards">
          <article className="card"><h3>Responder Health (formerly Safe Call Now)</h3><p className="crisis-num" style={{ fontSize: "1.15rem" }}><b><a href="tel:+12532433701">(253) 243-3701</a></b></p><p>Confidential, 24/7 peer-advocate hotline — for first responders and their families. safecallnowusa.org</p></article>
        </div>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>Substance use — treatment referrals</h2>
        <article className="card">
          <h3>SAMHSA National Helpline</h3>
          <p className="crisis-num" style={{ fontSize: "1.15rem" }}><b><a href="tel:+18006624357">1-800-662-HELP (4357)</a></b> · TTY 1-800-487-4889</p>
          <p>Free, confidential, 24/7 referral and information for mental health and substance-use treatment, in English and Spanish. Not counseling — a way to find treatment near you. samhsa.gov</p>
        </article>
      </section>
      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-help-now">
          <summary>
            <h2 style={{ margin: 0 }}>Not a crisis, but not okay</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
            <p>
              That state counts, and it&apos;s the most common one in this work. The routes built
              for it: <b>peer support</b> — your department&apos;s team, or a neighboring
              department&apos;s, trained responders whose whole job is this conversation; your{" "}
              <b>EAP</b> — free, confidential, and available to your household, not just you;
              and the organizations in the{" "}
              <Link href="/profession/wellbeing/resources">Resource Directory</Link> — the
              IAFF&apos;s behavioral-health resources, ResponderStrong, the First Responder Center
              for Excellence, and others whose work is responder wellbeing. Asking early is what
              the strong version of this job looks like.
            </p>
          </div>
        </details>
      </section>
      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-help-now">
          <summary>
            <h2 style={{ margin: 0 }}>Outside the United States</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
            <p>
              The numbers above are US resources. Crisis Text Line operates with partners
              internationally: in the UK, text <b>SHOUT to 85258</b>; in Canada, text{" "}
              <b>CONNECT to 686868</b>; in Ireland, text <b>HOME to 50808</b>. Wherever you are,
              your national crisis line and local emergency number are the first call.
            </p>
          </div>
        </details>
        <p dangerouslySetInnerHTML={{ __html: "This corner is support and resources — not therapy, diagnosis, or medical advice. In crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7. You can also text <b>HOME to 741741</b> (Crisis Text Line)." }} />
      </section>
    </>
  );
}
