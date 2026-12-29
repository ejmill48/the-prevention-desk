import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";

export const metadata: Metadata = {
  title: "Resource Directory \u2014 First Responder Mental Health",
  alternates: { canonical: "/profession/wellbeing/resources" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/profession/wellbeing/resources",
    locale: "en_US",
    title: "Resource Directory \u2014 First Responder Mental Health",
    description: "The verified directory: 988, Crisis Text Line, Veterans Crisis Line, SAMHSA, Responder Health, IAFF behavioral health, Code Green, FRCE, ResponderStrong, First Responder Helpline, NVFC Share the Load, NFFF, FBHA, the Volunteer Firefighter Alliance helpline, NAMI HelpLine, and 211.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Resource Directory \u2014 First Responder Mental Health" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Resource Directory \u2014 First Responder Mental Health",
    description: "The verified directory: 988, Crisis Text Line, Veterans Crisis Line, SAMHSA, Responder Health, IAFF behavioral health, Code Green, FRCE, ResponderStrong, First Responder Helpline, NVFC Share the Load, NFFF, FBHA, the Volunteer Firefighter Alliance helpline, NAMI HelpLine, and 211.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Resource Directory \u2014 First Responder Mental Health" }],
  },
  description:
    "The verified directory: 988, Crisis Text Line, Veterans Crisis Line, SAMHSA, Responder Health, IAFF behavioral health, Code Green, FRCE, ResponderStrong, First Responder Helpline, NVFC Share the Load, NFFF, FBHA, the Volunteer Firefighter Alliance helpline, NAMI HelpLine, and 211.",
};

function Entry(props: { name: string; what: string; who: string; children: React.ReactNode }) {
  return (
    <article className="card">
      <h3>{props.name}</h3>
      <p>{props.what}</p>
      <p>
        <b>Who it’s for:</b> {props.who}
      </p>
      <p>
        <b>Reach it:</b> {props.children}
      </p>
    </article>
  );
}

export default function ResourcesPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profession/wellbeing">Mental Health Debriefing</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Resource Directory</span></li>
        </ol>
      </nav>
      <WellbeingTabs current="/profession/wellbeing/resources" />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>📚 Resource Directory</h1>
        <p className="lede">
          Every entry below was verified against the organization’s own page. Listing is
          information, not endorsement; the Desk has no affiliation with these organizations
          unless stated — and none is stated.
        </p>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>Crisis lines</h2>
        <div className="cards">
          <Entry name="988 Suicide & Crisis Lifeline" what="The national crisis line — calls and texts route to trained counselors at local crisis centers." who="Anyone in emotional distress or crisis, and anyone worried about someone else.">
            Call or text <b>988</b> · chat at <a href="https://988lifeline.org" rel="noopener noreferrer">988lifeline.org</a> — free, confidential, 24/7.
          </Entry>
          <Entry name="Crisis Text Line" what="Crisis support by text, with live trained counselors." who="Anyone in crisis who would rather text — in English and Spanish.">
            Text <b>HOME to 741741</b> · <a href="https://www.crisistextline.org" rel="noopener noreferrer">crisistextline.org</a> — free, confidential, 24/7.
          </Entry>
          <Entry name="Veterans Crisis Line" what="The crisis line for veterans and those who love them, staffed by responders who understand military culture." who="Veterans, service members, and their families and friends — no VA enrollment required.">
            Dial <b>988 then press 1</b> · text <b>838255</b> · chat at <a href="https://www.veteranscrisisline.net" rel="noopener noreferrer">veteranscrisisline.net</a> — free, confidential, 24/7.
          </Entry>
          <Entry name="SAMHSA National Helpline" what="The federal referral and information service for mental-health and substance-use treatment." who="Anyone looking for treatment referrals or information, for themselves or family.">
            <b>1-800-662-HELP (4357)</b> · TTY 1-800-487-4889 · <a href="https://www.samhsa.gov/find-help/helplines/national-helpline" rel="noopener noreferrer">samhsa.gov</a> — free, confidential, 24/7, English and Spanish.
          </Entry>
          <Entry name="211 (United Way 211)" what="Free, confidential, 24/7 connection to local help — housing, food, health care, and community services." who="Anyone in the United States (about 99% of the population is covered).">
            Dial <b>2-1-1</b> · <a href="https://www.211.org" rel="noopener noreferrer">211.org</a>
          </Entry>
        </div>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>Built for first responders</h2>
        <div className="cards">
          <Entry name="Firefighter Behavioral Health Alliance (FBHA)" what="National suicide reporting and behavioral-health workshops and resources for the fire service." who="Firefighters, EMS providers, and their families.">
            <b>(847) 209-8208</b> · <a href="https://www.ffbha.org" rel="noopener noreferrer">ffbha.org</a>
          </Entry>
          <Entry name="Volunteer Firefighter Alliance — First Responder Crisis Support Helpline" what="Confidential 24/7 crisis support, resources, and referrals by phone." who="First responders and their families.">
            <b>1-844-550-HERO (4376)</b>, 24/7 · <a href="https://volunteerfirefighteralliance.org" rel="noopener noreferrer">volunteerfirefighteralliance.org</a>
          </Entry>
          <Entry name="Responder Health (formerly Safe Call Now)" what="A confidential 24/7 peer-advocate hotline and live peer conversations." who="First responders and their families.">
            <b>(253) 243-3701</b> · <a href="https://safecallnowusa.org" rel="noopener noreferrer">safecallnowusa.org</a> — confidential, 24/7.
          </Entry>
          <Entry name="NVFC First Responder Helpline" what="Confidential 24/7 crisis assistance, counseling, resources, and referrals. The Helpline is an NVFC member benefit offered through Provident; Share the Load is the NVFC’s umbrella behavioral-health program." who="NVFC members and their household family members. Membership is $24; a complimentary membership is available on request (form on the NVFC site).">
            <a href="https://www.nvfc.org/helpline" rel="noopener noreferrer">nvfc.org/helpline</a> — the helpline number sits in the NVFC members section (login required), so no number is printed here.
          </Entry>
          <Entry name="IAFF Behavioral Health" what="The International Association of Fire Fighters’ behavioral-health hub: resources, training, and treatment information built for the fire service." who="Fire fighters and their families — IAFF members and beyond.">
            <a href="https://www.iaff.org/behavioral-health" rel="noopener noreferrer">iaff.org/behavioral-health</a>
          </Entry>
          <Entry name="IAFF Center of Excellence" what="A residential treatment center exclusively for IAFF members, for PTSD, addiction, and co-occurring disorders." who="IAFF members.">
            Confidential screening: <b>(855) 900-8437</b> · <a href="https://www.iaffrecoverycenter.com" rel="noopener noreferrer">iaffrecoverycenter.com</a>
          </Entry>
          <Entry name="Code Green Campaign" what="A first-responder-led advocacy and education organization working to end the silence around responder mental health." who="First responders, departments, and families looking for education and stories.">
            <a href="https://codegreencampaign.org" rel="noopener noreferrer">codegreencampaign.org</a>
          </Entry>
          <Entry name="First Responder Center for Excellence" what="An affiliate of the National Fallen Firefighters Foundation advancing responder health — behavioral health is one of its five program areas." who="First responders and the departments that support them.">
            <a href="https://www.firstrespondercenter.org" rel="noopener noreferrer">firstrespondercenter.org</a>
          </Entry>
          <Entry name="ResponderStrong" what="A mental-health initiative of the All Clear Foundation, built with responders since 2016, gathering resources for responders and families." who="Emergency responders and their families.">
            <a href="https://responderstrong.org" rel="noopener noreferrer">responderstrong.org</a>
          </Entry>
          <Entry name="NVFC Share the Load" what="The National Volunteer Fire Council’s behavioral-health program for the volunteer and combination fire service — awareness materials and resources for firefighters, officers, and families." who="Volunteer and combination-department firefighters, their officers, and their families.">
            <a href="https://www.nvfc.org/help" rel="noopener noreferrer">nvfc.org/help</a>
          </Entry>
          <Entry name="NAMI HelpLine" what="Free nationwide peer-support service — one-on-one emotional support, mental-health information, and resource referrals, with a specialty Family Caregiver service." who="People living with a mental health condition, their family members and caregivers, mental-health providers, and the public. Not a crisis line (NAMI’s own words).">
            <b>1-800-950-NAMI (6264)</b> · text <b>NAMI</b> to <b>62640</b> · Monday–Friday, 10:00 AM–10:00 PM ET; closed on federal holidays · <a href="https://www.nami.org/help" rel="noopener noreferrer">nami.org/help</a>
          </Entry>
          <Entry name="National Fallen Firefighters Foundation" what="Supports the families and colleagues of fallen firefighters, and works to prevent line-of-duty deaths — including behavioral-health and peer-support work." who="Fire service families, departments, and survivors.">
            <b>(301) 447-1365</b> · <a href="https://www.firehero.org" rel="noopener noreferrer">firehero.org</a>
          </Entry>
        </div>
        <p>
          Something here out of date, or a resource that belongs on this shelf? Tell us through{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>{" "}
          — the directory is re-verified on a regular cadence, and corrections go to the
          front of the line.
        </p>
        <p dangerouslySetInnerHTML={{ __html: "This corner is support and resources — not therapy, diagnosis, or medical advice. In crisis: call or text <b>988</b>, or text <b>HOME to 741741</b>." }} />
      </section>
    </>
  );
}
