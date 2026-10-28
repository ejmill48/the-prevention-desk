import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";

export const metadata: Metadata = {
  title: "Resource Directory \u2014 First Responder Mental Health",
  alternates: { canonical: "/profession/wellbeing/resources" },
  openGraph: {
    title: "Resource Directory \\u2014 First Responder Mental Health",
    description: "The verified directory: 988, Crisis Text Line, Veterans Crisis Line, SAMHSA, Safe Call Now, IAFF behavioral health, Code Green, FRCE, ResponderStrong, NVFC Share the Load, and NFFF.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resource Directory \\u2014 First Responder Mental Health" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Resource Directory \\u2014 First Responder Mental Health",
    description: "The verified directory: 988, Crisis Text Line, Veterans Crisis Line, SAMHSA, Safe Call Now, IAFF behavioral health, Code Green, FRCE, ResponderStrong, NVFC Share the Load, and NFFF.",
    images: ["/og-image.png"],
  },
  description:
    "The verified directory: 988, Crisis Text Line, Veterans Crisis Line, SAMHSA, Safe Call Now, IAFF behavioral health, Code Green, FRCE, ResponderStrong, NVFC Share the Load, and NFFF.",
};

function Entry(props: { name: string; what: string; who: string; children: React.ReactNode }) {
  return (
    <article className="card">
      <h3>{props.name}</h3>
      <p>{props.what}</p>
      <p>
        <b>Who it\u2019s for:</b> {props.who}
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
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        <Link href="/profession">The Profession</Link> \u203a{" "}
        <Link href="/profession/wellbeing">Mental Health Briefing</Link> \u203a <span aria-current="page">Resource Directory</span></p>
      </nav>
      <WellbeingTabs />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>📚 Resource Directory</h1>
        <p className="lede">
          Every entry below was verified against the organization\u2019s own page. Listing is
          information, not endorsement; the Desk has no affiliation with these organizations
          unless stated \u2014 and none is stated.
        </p>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>Crisis lines</h2>
        <div className="cards">
          <Entry name="988 Suicide & Crisis Lifeline" what="The national crisis line \u2014 calls and texts route to trained counselors at local crisis centers." who="Anyone in emotional distress or crisis, and anyone worried about someone else.">
            Call or text <b>988</b> \u00B7 chat at <a href="https://988lifeline.org">988lifeline.org</a> \u2014 free, confidential, 24/7.
          </Entry>
          <Entry name="Crisis Text Line" what="Crisis support by text, with live trained counselors." who="Anyone in crisis who would rather text \u2014 in English and Spanish.">
            Text <b>HOME to 741741</b> \u00B7 <a href="https://www.crisistextline.org">crisistextline.org</a> \u2014 free, confidential, 24/7.
          </Entry>
          <Entry name="Veterans Crisis Line" what="The crisis line for veterans and those who love them, staffed by responders who understand military culture." who="Veterans, service members, and their families and friends \u2014 no VA enrollment required.">
            Dial <b>988 then press 1</b> \u00B7 text <b>838255</b> \u00B7 chat at <a href="https://www.veteranscrisisline.net">veteranscrisisline.net</a> \u2014 free, confidential, 24/7.
          </Entry>
          <Entry name="SAMHSA National Helpline" what="The federal referral and information service for mental-health and substance-use treatment." who="Anyone looking for treatment referrals or information, for themselves or family.">
            <b>1-800-662-HELP (4357)</b> \u00B7 TTY 1-800-487-4889 \u00B7 <a href="https://www.samhsa.gov/find-help/helplines/national-helpline">samhsa.gov</a> \u2014 free, confidential, 24/7, English and Spanish.
          </Entry>
        </div>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>Built for first responders</h2>
        <div className="cards">
          <Entry name="Safe Call Now" what="A confidential crisis and referral line staffed by current and former first responders." who="First responders of every kind, and their families.">
            <b>(206) 459-3020</b> \u00B7 <a href="https://safecallnow.us">safecallnow.us</a> \u2014 confidential, 24/7/365.
          </Entry>
          <Entry name="IAFF Behavioral Health" what="The International Association of Fire Fighters\u2019 behavioral-health hub: resources, training, and treatment information built for the fire service." who="Fire fighters and their families \u2014 IAFF members and beyond.">
            <a href="https://www.iaff.org/behavioral-health">iaff.org/behavioral-health</a>
          </Entry>
          <Entry name="IAFF Center of Excellence" what="A residential treatment center exclusively for IAFF members, for PTSD, addiction, and co-occurring disorders." who="IAFF members.">
            Confidential screening: <b>833-723-1163</b> \u00B7 <a href="https://www.iaffrecoverycenter.com">iaffrecoverycenter.com</a>
          </Entry>
          <Entry name="Code Green Campaign" what="A first-responder-led advocacy and education organization working to end the silence around responder mental health." who="First responders, departments, and families looking for education and stories.">
            <a href="https://codegreencampaign.org">codegreencampaign.org</a>
          </Entry>
          <Entry name="First Responder Center for Excellence" what="An affiliate of the National Fallen Firefighters Foundation advancing responder health \u2014 behavioral health is one of its five program areas." who="First responders and the departments that support them.">
            <a href="https://www.firstrespondercenter.org">firstrespondercenter.org</a>
          </Entry>
          <Entry name="ResponderStrong" what="A mental-health initiative of the All Clear Foundation, built with responders since 2016, gathering resources for responders and families." who="Emergency responders and their families.">
            <a href="https://responderstrong.org">responderstrong.org</a>
          </Entry>
          <Entry name="NVFC Share the Load" what="The National Volunteer Fire Council\u2019s behavioral-health program for the volunteer and combination fire service \u2014 awareness materials and resources for firefighters, officers, and families." who="Volunteer and combination-department firefighters, their officers, and their families.">
            <a href="https://www.nvfc.org/help">nvfc.org/help</a>
          </Entry>
          <Entry name="National Fallen Firefighters Foundation" what="Supports the families and colleagues of fallen firefighters, and works to prevent line-of-duty deaths \u2014 including behavioral-health and peer-support work." who="Fire service families, departments, and survivors.">
            <a href="https://www.firehero.org">firehero.org</a>
          </Entry>
        </div>
        <p>
          Something here out of date, or a resource that belongs on this shelf? Tell us through{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>{" "}
          \u2014 the directory is re-verified on a regular cadence, and corrections go to the
          front of the line.
        </p>
        <p dangerouslySetInnerHTML={{ __html: "This corner is support and resources — not therapy, diagnosis, or medical advice. In crisis: call or text <b>988</b>, or text <b>HOME to 741741</b>." }} />
      </section>
    </>
  );
}
