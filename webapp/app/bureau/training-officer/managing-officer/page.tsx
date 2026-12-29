import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { getServerAccess } from "@/lib/entitlements.server";
import { trainingOfficerAccess } from "@/lib/bureau.server";
import ManagingOfficerTracker from "@/components/ManagingOfficerTracker";

/* A granted console surface — noindex by class, like the tab's own. */
export const metadata: Metadata = {
  title: "Managing Officer Pathway — Training Division — The Prevention Desk",
  description:
    "The Desk's readiness pathway for the National Fire Academy's Managing Officer Program: the application gate (window Nov 2–30, 2026, or the first 500 applications · code R6000), the prerequisite five tracked at their NFA Online / FEMA EMI homes, the five-part package checklist with its formalities at full prominence, and the readiness map. The Desk teaches readiness; it does not apply for anyone.",
  robots: { index: false, follow: false },
};

/**
 * MANAGING OFFICER PATHWAY — the door's face (the pathway limb of
 * Eric's ruling, Nov 10, 2026, 10:12 PST: "Mention it, and build
 * the pathway"). Built on the Division's READINESS PATHWAY SCOPE
 * (15,069 B · 1bc2bdd4…), PLI-verified whole against the Daily
 * Discovery record with its conform rider landed (the FO-I bank
 * pin of record: 26cc3fb3…, 165 items banked). Every fact on this
 * face traces to that scope; no figure stands here that the scope
 * does not carry, and the scope's NOT KNOWN items (remaining
 * slots · tuition · notification date) print as fences, never as
 * numbers.
 *
 * THE POSTURE (§1, governing the whole face): the Desk teaches
 * readiness; it does not apply for anyone. The pathway sequences
 * what the gate demands and tracks the applicant's own progress —
 * it drafts nothing the program requires to be the applicant's
 * own, submits nothing, and states nowhere that Desk completion
 * satisfies any NFA requirement. The prerequisite five are
 * completed at NFA Online / FEMA EMI by the learner; the Desk's
 * part is preparation and tracking only.
 *
 * SHAPE (§7's minimum viable form): one door, rooms behind it —
 * the gate · the prerequisite tracker + package checklist (the
 * ManagingOfficerTracker, self-tracked on the member's device) ·
 * the program's shape · the readiness map (the §4 dual-frame:
 * the gate's NFPA 1021 named as the gate's, the Desk's teaching
 * basis at NFPA 1020 (2025), Ch. 9 Class basis, WA SFMO's 1021
 * (2020) — three keyings printed labeled, resolved nowhere) ·
 * the fences. The essay-craft module and the PDP Builder are
 * separable later components of the scope; this face promises
 * neither, and its essay content is the §6 fence whole.
 *
 * ACCESS: this tab's own law, exactly as the tab face reads it —
 * the full face (an officer grant with a content role, or the
 * Training Division membership) opens the door; the instructor's
 * scoped face excludes the content lines wholesale, this door
 * with them; everyone else signed in meets the named state, and
 * signed-out visitors meet the lock note. No new gating.
 */
export default function ManagingOfficerPage() {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <p style={{ margin: "0 0 6px" }}>
        <Link href="/bureau/training-officer">← Training Division</Link> ·{" "}
        <Link href="/bureau/training-officer#officer-development">Officer Development</Link>
      </p>
      <p className="qotd-domain">Training Division — Officer Development · Managing Officer Pathway</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>MANAGING OFFICER PATHWAY</h1>
      <Suspense fallback={<p role="status" className="lede">Hold on — reading your access…</p>}>
        <ManagingOfficerGate />
      </Suspense>
    </section>
  );
}

async function ManagingOfficerGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="locknote">
        🔒 The Managing Officer Pathway is a Training Division surface — it reads a department
        officer grant or your Training Division membership, not just your account.
        <br />
        <Link className="btn" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>
      </div>
    );
  }
  const toa = await trainingOfficerAccess(access.user, access.entitlements);
  const contentRole = toa.grants.some(
    (g) => g.role === "training_officer" || g.role === "chief" || g.role === "desk_admin",
  );
  if (!contentRole && !toa.membership) {
    if (toa.grants.length > 0) {
      return (
        <div className="locknote" data-testid="to-mo-instructor-scope">
          Your role&apos;s read in this tab is the instructor activation list — the
          content lines, Officer Development among them, sit outside the instructor
          role&apos;s read, and this door stands on that shelf. Your surface is the
          tab&apos;s Records section.{" "}
          <Link href="/bureau/training-officer">Back to Training Division →</Link>
        </div>
      );
    }
    return (
      <div className="locknote" data-testid="to-mo-named-state">
        <strong>Managing Officer Pathway</strong> — the Desk&apos;s readiness surface
        for the National Fire Academy&apos;s Managing Officer Program, standing on the
        Officer Development shelf of the Training Division tab. It opens on the tab&apos;s
        law, and neither path stands for your account today: a department officer grant
        with a content role, or the individual Training Division membership.{" "}
        <Link href="/bureau/training-officer">See the tab in its named state →</Link>
      </div>
    );
  }
  return (
    <div data-testid="to-managing-officer">
      <p className="lede" style={{ maxWidth: 680 }}>
        The National Fire Academy&apos;s Managing Officer Program is the federal
        professional-development program for first-level and midlevel officers.
        This pathway is the Desk&apos;s readiness surface for it: it sequences the
        program&apos;s gate — the window, the prerequisite five, the five-part
        package — and maps the Desk&apos;s officer stock against what the gate
        asks. The Desk teaches readiness; it does not apply for anyone.
      </p>

      <h2>The gate</h2>
      <article className="card" style={{ maxWidth: 680 }}>
        <h3 style={{ marginTop: 0 }}>The window, the cap, the code</h3>
        <p>
          Applications are accepted only in an annual window. This cycle the
          window runs <strong>Nov 2–30, 2026, or the first 500 applications,
          whichever comes soonest</strong>. Applications go through the NETC
          Online Admissions portal under program code <strong>R6000</strong>.
          Selection is competitive: qualified applications are reviewed by an
          external panel.
        </p>
        <p>
          The program is built for <strong>first-level and midlevel
          officers/supervisors, career and volunteer</strong>. In the
          Handbook&apos;s words, it is not designed for chief-level officers —
          the Executive Fire Officer Program is the chief-level door.
        </p>
        <p>
          How many of the 500 places remain is <strong>not known</strong> — the
          program publishes no live counter, and the Desk prints no figure for
          it. The same holds for tuition and for the selection notification
          date: neither is published on the pages this pathway is scoped from,
          and neither prints here as a Desk figure. The window and the cap
          above are the program&apos;s own printed facts, carried as facts —
          not as pressure.
        </p>
        <p style={{ marginBottom: 0 }}>
          <a href="https://www.usfa.fema.gov/nfa/programs/managing-officer/" rel="noopener noreferrer">
            usfa.fema.gov — the Managing Officer Program page →
          </a>
          <br />
          <a href="https://www.usfa.fema.gov/downloads/pdf/publications/managing-officer-program-handbook.pdf" rel="noopener noreferrer">
            usfa.fema.gov — the Managing Officer Program Handbook (September 2026) →
          </a>
          <br />
          <a href="https://www.usfa.fema.gov/nfa/programs/managing-officer/curriculum.html" rel="noopener noreferrer">
            usfa.fema.gov — the program curriculum page →
          </a>
        </p>
      </article>

      <div style={{ marginTop: 28 }}>
        <ManagingOfficerTracker />
      </div>

      <h2 style={{ marginTop: 28 }}>The program&apos;s shape</h2>
      <div style={{ display: "grid", gap: 10 }}>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>
            R6001 — Managing Officer Development: Leadership, Teams, Technology and Ethics
          </h3>
          <p>
            The first of two resident sessions at the National Fire Academy,
            each <strong>2 weeks (10 days)</strong>; the second follows within
            12 months of the first. The program page prints four R6001 blocks
            for <strong>2027</strong>:{" "}
            <strong>
              May 3–14 · June 14–25 · July 26–Aug 6 · September 13–24
            </strong>
            .
          </p>
        </article>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>Between the sessions — the applied assignment</h3>
          <p>
            Between the sessions, the work comes home: a community risk
            assessment in your own agency, a service-demand identification, a
            problem statement, and a 5-minute persuasive presentation prepared
            for Session 2. The assignment is the applicant&apos;s own work in
            their own agency — their assessment, their data, their words.
          </p>
        </article>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>
            R6002 — Advanced Managing Officer Leadership: Risk, Change and Professional Growth
          </h3>
          <p>
            The second resident session: community risk reduction, integrated
            risk management, resiliency, and change management — including a
            Gettysburg staff ride and capstone presentations.
          </p>
        </article>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>The culminating artifact — the Personal Development Plan</h3>
          <p>
            The program culminates in a <strong>Personal Development Plan
            (PDP)</strong>: a leadership philosophy statement · a
            self-assessment · short- and long-term professional goals ·
            measurable action plans · application-of-learning · a continuous
            improvement plan — presented formally in Session 2 as a graded
            requirement. The Handbook states it in terms:{" "}
            <em>“The PDP replaces the previous Capstone project.”</em>
          </p>
        </article>
      </div>

      <h2 style={{ marginTop: 28 }}>The readiness map — two frames, printed as two</h2>
      <div style={{ display: "grid", gap: 10 }}>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>What the gate names: Fire Officer I, per NFPA 1021</h3>
          <p>
            The Handbook&apos;s training requirement asks the resume to
            document, among other routes, certification at the Fire Officer I
            level <strong>per NFPA 1021</strong>, Standard for Fire Officer
            Professional Qualifications — or EMS Officer I. The alternatives
            the Handbook itself prints stand beside it: a CPSE Fire Officer
            designation · leadership/management training · and, in the
            gate&apos;s own words,{" "}
            <em>“Equivalent training and experience will be considered.”</em>{" "}
            Those are the gate&apos;s words, carried as the gate prints them —
            not a Desk assurance that any given record will be accepted.
            Acceptance is the panel&apos;s, and this pathway never predicts it.
          </p>
        </article>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>What the Desk teaches to: NFPA 1020 (2025), Ch. 9 Class basis</h3>
          <p>
            The Desk&apos;s Fire Officer I keying stands at{" "}
            <strong>NFPA 1020 (2025), Ch. 9 Class basis</strong> — the
            consolidated standard. Washington&apos;s SFMO keys Fire Officer I
            to <strong>NFPA 1021 (2020)</strong>. Three keyings, three
            different documents, all standing: the federal gate names 1021,
            the Desk teaches to 1020 (2025), and the state keys to 1021
            (2020). This map prints them labeled as what they are and merges
            none of them.
          </p>
          <p>
            The Desk&apos;s readiness base for the officer foundation is its
            Fire Officer I bank — <strong>165 questions, banked</strong> —
            and the Fire Officer I desk behind it, with the Academy line as
            the deeper preparation layer.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link href="/cert/fire-officer-1">Visit the Fire Officer I desk →</Link>
            <br />
            <Link href="/bureau/training-officer#officer-development">
              The Officer Development shelf in Training Division →
            </Link>
          </p>
        </article>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>The sessions&apos; themes — the program&apos;s syllabus, named as such</h3>
          <p>
            Session 1 works at leadership theory · team dynamics · conflict
            resolution and ethical decision-making · coaching/mentoring ·
            technology and data. Session 2 works at community risk reduction ·
            integrated risk management · resiliency · change management.
            These are facts about the National Fire Academy&apos;s courses —
            readiness here means arriving able to work at that level, not
            pre-learning the sessions, and they are not a Desk teaching basis.
          </p>
        </article>
      </div>

      <div className="locknote" style={{ maxWidth: 680, marginTop: 28 }}>
        <strong>The fences, plainly.</strong> The Desk teaches readiness; it
        does not apply for anyone. This pathway drafts nothing the program
        requires to be the applicant&apos;s own, submits nothing, and no Desk
        completion satisfies any NFA requirement — the prerequisites are
        completed at NFA Online / FEMA EMI by the learner, and the Desk&apos;s
        part is preparation and tracking only. Nothing here names a Desk
        affiliation with the National Fire Academy. Scoped from the USFA/FEMA
        program page and the September 2026 Handbook, read first-hand Nov 10,
        2026.
      </div>
    </div>
  );
}
