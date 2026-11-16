import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import WellbeingDoorSync from "@/components/WellbeingDoorSync";

/**
 * Leadership & Crew Wellness (Stage 2 build, Oct 23, 2026 — the
 * B-eligible subset of the master prompt's Phase 11, built early
 * under the Stage 2 tasking; the Development Plan stages the full
 * department toolkit at Stage 3).
 *
 * SCOPE (fork Option B, W4 discipline): organizational education and
 * navigation only — how support programs are built and described by
 * the organizations that publish them, what a leader's doors and
 * boundaries are. NO clinical-character content: recognizing burnout
 * risks and post-incident psychological content are clinician-gated
 * and HELD (named in the Stage 2 build record). This page contains
 * no instrument that touches an individual's information, because
 * there isn't one anywhere in this section: no dashboards, no
 * individual data, no reporting on anyone's help-seeking — stated
 * on the page itself as law, not as a feature.
 *
 * TEST ENVIRONMENT ONLY; publication requires Eric's Gate 1 pass.
 */
export const metadata: Metadata = {
  title: "Leadership & Crew Wellness",
  alternates: { canonical: "/profession/wellbeing/leadership" },
  openGraph: {
    title: "Leadership & Crew Wellness",
    description: "For officers, chiefs, and training coordinators: how peer support programs are built, the organizational moves after a hard incident, confidentiality boundaries for leaders, and what a wellness policy covers — education only, and no individual data anywhere.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Leadership & Crew Wellness" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Leadership & Crew Wellness",
    description: "For officers, chiefs, and training coordinators: how peer support programs are built, the organizational moves after a hard incident, confidentiality boundaries for leaders, and what a wellness policy covers — education only, and no individual data anywhere.",
    images: ["/og-image.png"],
  },
  description:
    "For officers, chiefs, and training coordinators: how peer support programs are built, the organizational moves after a hard incident, confidentiality boundaries for leaders, and what a wellness policy covers — education only, and no individual data anywhere.",
};

const FRAMING =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. In crisis, call or text 988 (Suicide & Crisis Lifeline, US) — free, confidential, 24/7. You can also text HOME to 741741 (Crisis Text Line).";

export default function LeadershipPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/profession">The Profession</Link> ›{" "}
          <Link href="/profession/wellbeing">Mental Health Debriefing</Link> ›{" "}
          <span aria-current="page">Leadership &amp; Crew Wellness</span>
        </p>
      </nav>
      <WellbeingTabs />
      <WellbeingDoorSync />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🎖️ Leadership &amp; Crew Wellness</h1>
        <p className="lede">
          <b>{FRAMING}</b>
        </p>
        <p>
          This page is for the people who run the crew: officers, chiefs,
          training coordinators, and anyone building a department&apos;s support
          systems. It is education about the organizational side of that work —
          how the programs are put together, what a leader&apos;s part actually
          is, and where its boundaries run. It is not a management dashboard,
          because there is nothing here to put on one: <b>no leader, at any
          level, ever receives information about an individual&apos;s
          help-seeking from this section</b> — not from the tools, not from the
          pages, not in aggregate disguise. That is not a setting. It is how
          the whole corner is built.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-leadership">
          <summary>
            <h2 style={{ margin: 0 }}>Building a peer support program</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Peer support is the load-bearing system in most departments, and the
            published models — the IAFF&apos;s peer support program materials
            describe the shape most completely — agree on the components. A
            team of members selected and trained for the role, not simply
            volunteered. A written confidentiality policy that names its own
            limits (danger to self or others, and what the law requires) before
            anyone ever has a conversation — a policy that promises absolute
            confidentiality is promising something no program can keep, and the
            honest limit is what makes the rest of the promise believable.</p><p> A
            coordinator who owns the roster, the training calendar, and the
            referral pathways. And standing connections outward — to the EAP,
            to CISM resources, to clinicians who know the job — so that a peer
            conversation that reaches its edge has somewhere real to hand off
            to.
          </p>
          <p>
            The leadership work inside all of that is unglamorous and decisive:
            budget the training, protect the team&apos;s time, keep the roster
            current, and never — in a meeting, in a hallway, in a joke — ask a
            peer supporter who they&apos;ve been talking to. The moment a peer
            program becomes a listening post for the front office, it is
            finished, and everyone on the floor will know before you do.
          </p>
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            Sources: IAFF peer-support program pages ·{" "}
            <Link href="/profession/wellbeing/support-systems">Support Systems</Link>{" "}
            carries the member-facing map of the same programs.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-leadership">
          <summary>
            <h2 style={{ margin: 0 }}>After a hard incident: the organizational moves</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            A leader&apos;s part after a bad call is logistics and permission,
            and it starts fast. The organizational moves, as CISM programs
            describe their own structure: make the defusing or debriefing
            actually reachable — scheduled, staffed, and announced as a normal
            part of how the department handles a hard incident, not as a
            response to somebody falling apart. Protect the mechanics around
            it: coverage so people can attend on duty, notifications handled
            with care, the chaplain and peer team looped in early rather than
            after the fact. And watch the schedule, not the people: the days
            after a hard incident are when overtime decisions and routine
            assignments either give a crew room or take it away.
          </p>
          <p>
            What this page will not do is tell you how your people should be
            feeling or recovering — that content belongs to clinicians, and
            this section does not publish it without them. Your lane is the
            organization&apos;s: the doors exist, they are reachable, they are
            normalized, and nobody&apos;s file says they walked through one.
          </p>
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            Sources: ICISF (International Critical Incident Stress Foundation),
            for CISM structure · IAFF behavioral health program pages.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-leadership">
          <summary>
            <h2 style={{ margin: 0 }}>Reducing the weight the organization itself adds</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Some of what a crew carries is the job. Some of it is the
            organization&apos;s own friction, and that part is a leadership
            responsibility with leadership tools: schedules published as early
            and as fairly as the department can manage, so households can plan;
            changes announced once, clearly, instead of in pieces; mandatory
            overtime distributed by a rule people can see, not by who is
            standing nearby; and the small courtesies that cost nothing —
            information before rumors, decisions with their reasons attached.
            None of this is wellness programming. It is administration done
            with the household in view, and departments describe its effect in
            plain terms: predictable beats generous, every time.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-leadership">
          <summary>
            <h2 style={{ margin: 0 }}>Saying it out loud: the roll-call briefing</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Stigma, in practice, is mostly silence — the doors exist and nobody
            with rank ever mentions them. The counterweight is small and
            repeatable: the two-minute roll-call briefing. A leader names one
            door, plainly, on an ordinary day — the peer team&apos;s contact,
            the EAP number, the chaplain&apos;s rounds — the way any other
            resource gets briefed, without a speech about feelings and without
            making it about anyone in the room. Done monthly, it does what a
            poster cannot: it puts the department&apos;s permission in a
            supervisor&apos;s voice. And the strongest version of it is a
            leader who has used a door themselves and says so in one sentence.
            Rank normalizes what rank mentions.
          </p>
          <p>
            If someone comes to you directly — it happens to leaders who brief
            the doors — the member pages in this section carry the conversation
            guidance: private, plain, listen more than you talk, connect rather
            than evaluate.{" "}
            <Link href="/profession/wellbeing/helping-a-brother">
              When a Brother or Sister Is Struggling
            </Link>{" "}
            was written for exactly that moment, and it does not change because
            the person hearing it has bars on their collar.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-leadership">
          <summary>
            <h2 style={{ margin: 0 }}>Confidentiality boundaries for leaders</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Three boundaries, stated the way the programs state them. First:
            what a member tells a peer supporter, an EAP, or a chaplain is
            theirs — a leader is not entitled to its content, its existence, or
            its outcome, and asking is itself a policy violation in most
            programs&apos; own documents.</p><p> Second: what a member tells <i>you</i>
            directly is a different thing — you may have duties that come with
            rank (safety, fitness, reporting obligations under your
            department&apos;s policy), and the honest move is to say so early
            in the conversation rather than promise a confidence you cannot
            keep; the programs&apos; phrase is worth borrowing: don&apos;t
            promise absolute confidentiality, because nobody in this work can
            deliver it.</p><p> Third: your own use of the doors is identical to
            everyone else&apos;s — same confidentiality, same limits, no
            separate channel. A chief&apos;s EAP call is as private as a
            probie&apos;s, and a department where that is visibly true has a
            culture people believe in.
          </p>
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            Your department&apos;s own policies govern your specific duties;
            this page describes the boundaries the support programs themselves
            publish, and where the two differ, your policy is the operative
            document.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-leadership">
          <summary>
            <h2 style={{ margin: 0 }}>What a wellness policy covers</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            When departments write this down — and writing it down is most of
            the value — the policies cover the same ground: the peer support
            program&apos;s structure and confidentiality terms; CISM activation
            and who can request it; the EAP&apos;s description and contact
            route; chaplain services and how they are reached; the rule that
            help-seeking is never, by itself, a disciplinary fact; fitness and
            referral processes kept visibly separate from the support doors;
            family access to the household-facing resources; and the review
            cadence that keeps the document current.</p><p> A policy that names those
            items, in language a new hire can parse, does more work than a
            program launch — because it is still there, in writing, on the bad
            week three years from now.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <p>
          The member-facing shelf your crew sees lives at{" "}
          <Link href="/profession/wellbeing">Mental Health Debriefing</Link>; the
          map of the systems themselves is{" "}
          <Link href="/profession/wellbeing/support-systems">Support Systems</Link>;
          and leaders carry the same weight as anyone —{" "}
          <Link href="/profession/wellbeing/help-now">Help Now</Link> and the{" "}
          <Link href="/profession/wellbeing/resources">Resource Directory</Link>{" "}
          are yours on the same terms.
        </p>
        <p>
          This corner is support and resources — not therapy, diagnosis, or medical
          advice. In crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7. You can also text <b>HOME to 741741</b> (Crisis Text Line).
        </p>
      </section>
    </>
  );
}
