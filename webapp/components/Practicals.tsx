import Link from "next/link";

import PracticalsCta from "@/components/PracticalsCta";

import type { CertSlug } from "@/lib/types";

/**
 * Practicals + Next on Your Pathway (Eric's rulings, Oct 17, 2026).
 *
 * Every live cert page carries a Practicals section that tells the truth
 * about the hands-on half of the credential — or, for the ICC inspector
 * exams, that there isn't one — and a pathway block naming the next rung.
 * Nothing here sells a practicals product: the Desk's Skill Sheets and
 * the CFI practicum-portfolio support are in development. The CTA is
 * state-aware (Fix Loop C, H9): visitors get the Desk List join, members
 * get the library framing; the ICC "none" variant also points at the
 * desk's free sample.
 *
 * Variants:
 *  - "skills" (ff1 / ff2 / emt): written exam + hands-on skills evaluation.
 *  - "practicum" (cfi): the verified 17-activity practicum — 4
 *    administration, 2 legal, 8 field inspection, 3 plan review — inside
 *    a 12-month window (mirrors lib/certs.ts examFacts for this desk).
 *  - "none" (fi1 / fi2): written, open-book exam only. Spot the Violation
 *    is job-skills practice from the Desk's game set — ICC does not test
 *    it, and this copy never implies otherwise. There is no dedicated
 *    webapp surface for the game, so it is named without a link.
 */

type PracticalsVariant = "skills" | "practicum" | "none";

const VARIANT: Record<CertSlug, PracticalsVariant> = {
  ff1: "skills",
  ff2: "skills",
  emt: "skills",
  cfi: "practicum",
  fi1: "none",
  fi2: "none",
};

const SKILL_NUMBERS: Record<string, string> = {
  ff1: "How a real evaluation runs, in Washington's SFMO model: at least four stations, scored from a 59-sheet bank (SFMO form 3000-420-076) — seven mandatory sheets plus five drawn at random, 12 scored sheets in all, graded per-step Pass/Fail with Stop Safety fields, and a live-fire evaluation among the stations. Your state's set may differ; the shape — demonstrate it, don't just describe it — does not. One edition note, printed plainly: Washington's published skills packets are still keyed to NFPA 1001 (2019) — the packet above is a 1001 packet — while the certification framework now sits in NFPA 1010 (2024), where Firefighter I is Chapter 6. Both layers are real, and the Desk never blurs them.",
  ff2: "How a real evaluation runs, in Washington's SFMO model: four stations drawn from a 19-sheet bank (SFMO form 3000-420-077) — two mandatory sheets plus five drawn at random, seven scored sheets in all, graded per-step Pass/Fail with Stop Safety fields, and a live-fire evaluation among the stations. One edition note, printed plainly: Washington's published skills packets are still keyed to NFPA 1001 (2019) — the packet above is a 1001 packet — while the certification framework now sits in NFPA 1010 (2024), where Firefighter II is Chapter 7. Both layers are real, and the Desk never blurs them.",
  emt: "One correction to the rumor mill: there is no single national EMT skills exam. Skills are verified inside your state-approved program — and that did not change when, on July 1, 2024, the Registry moved the AEMT and Paramedic levels to its portfolio model and retired their national psychomotor exams; the EMT level's skills verification runs through approved programs, as the Registry has said it will continue to do.",
};

function SkillsPracticals({ cert }: { cert: CertSlug }) {
  return (
    <section style={{ paddingTop: 0 }}>
      <h2>Practicals — the hands-on half</h2>
      <p className="lede" style={{ maxWidth: 680 }}>
        This credential is proven in two halves: the written exam, and a hands-on skills
        evaluation. The Desk trains the written half. The skills half is run by your{" "}
        {cert === "emt"
          ? "state-approved program — patient assessment and treatment skills, demonstrated on a patient or a manikin, verified alongside the cognitive exam."
          : "academy, department, or state process — JPR skills stations, evaluated live, on the gear, against the job performance requirements."}{" "}
        There is no way to study your way around it, and no shortcut this page can sell you.
      </p>
      <p className="lede" style={{ maxWidth: 680, marginTop: 14 }}>
        {SKILL_NUMBERS[cert]}
      </p>
      <article className="card" style={{ marginTop: 16 }}>
        <span className="badge">In development</span>
        <h3>Skill Sheets — in development</h3>
        <p>
          The Desk&apos;s Skill Sheets are in development: station-by-station objectives, the
          evaluator&apos;s steps in order, the critical-fail traps that end a station early,
          and a self-scoring sheet so you can rehearse the evaluation before it counts. They
          ship only after the same accuracy review as our question banks.
        </p>
        <PracticalsCta
          join={
            <p>
              <Link href="/signup">Join the Desk List</Link> and we will tell you the day
              they open.
            </p>
          }
          member={
            <p>
              Members: Skill Sheets open in your library first — you are already on the
              list. <Link href="/profile#my-library">Watch My Career</Link> for launch day.
            </p>
          }
        />
      </article>
      <p style={{ marginTop: 14 }}>
        Every desk&apos;s hands-on half, gathered in one place:{" "}
        <Link href="/practicals">Open the Practicals hub →</Link>
      </p>
    </section>
  );
}

function PracticumPracticals() {
  return (
    <section style={{ paddingTop: 0 }}>
      <h2>Practicals — the 17-activity practicum</h2>
      <p className="lede" style={{ maxWidth: 680 }}>
        The CFI credential is not exam-only. Alongside the written exam, the credential
        includes a 17-activity practicum — 4 administration, 2 legal, 8 field inspection, and
        3 plan review activities — completed inside a 12-month window. The written exam
        proves you know the code; the practicum proves you can do the work.
      </p>
      <article className="card" style={{ marginTop: 16 }}>
        <span className="badge">In development</span>
        <h3>Practicum-portfolio support — in development</h3>
        <p>
          The Desk&apos;s practicum-portfolio support — organizing, documenting, and
          presenting the 17 activities so the portfolio reads the way an evaluator scores
          it — is in development.
        </p>
        <PracticalsCta
          join={
            <p>
              <Link href="/signup">Join the Desk List</Link> for its launch.
            </p>
          }
          member={
            <p>
              Members: you are already on the list — the launch notice lands in your
              library the day this opens.
            </p>
          }
        />
      </article>
      <p style={{ marginTop: 14 }}>
        Every desk&apos;s hands-on half, gathered in one place:{" "}
        <Link href="/practicals">Open the Practicals hub →</Link>
      </p>
    </section>
  );
}

function NonePracticals({ cert }: { cert: CertSlug }) {
  return (
    <section style={{ paddingTop: 0 }}>
      <h2>Practicals — read this first</h2>
      <p className="lede" style={{ maxWidth: 680 }}>
        Plain statement: this credential has <b>no practical exam</b>. It is a written,
        open-book exam only — no skills stations, no field evaluation, nothing hands-on to
        schedule or pass. What decides this credential is whether you can find the right
        section in the book, fast, under time.
      </p>
      <p className="lede" style={{ maxWidth: 680, marginTop: 14 }}>
        Separately — as job-skills practice, not exam prep — the Desk&apos;s game set
        includes Spot the Violation, a field-inspection walkthrough that trains your eye
        for real inspections. It is practice for the job. ICC does not test it, and no part
        of it is on the exam.
      </p>
      <article className="card" style={{ marginTop: 16 }}>
        <h3>Job-skills practice: Spot the Violation</h3>
        <p>
          The Desk&apos;s field-inspection walkthrough game is practice for the job, not
          for an exam station. Its scenes run as a per-level deck for this credential
          (FG-37 Split the Shelf). The exam itself is drilled with reps — start with this
          desk&apos;s free sample:
        </p>
        <p>
          <Link href={`/practice/${cert}`}>Play the free 15-question sample →</Link>
        </p>
        <PracticalsCta
          join={
            <p>
              <Link href="/signup">Join the Desk List — free</Link> and the sample saves
              to your library with your Tool Roll report.
            </p>
          }
          member={
            <p>
              Members: your sample results and Tool Roll live in{" "}
              <Link href="/profile#my-library">My Career</Link>.
            </p>
          }
        />
      </article>
      <p style={{ marginTop: 14 }}>
        Every desk&apos;s hands-on half, gathered in one place:{" "}
        <Link href="/practicals">Open the Practicals hub →</Link>
      </p>
    </section>
  );
}

export default function Practicals({ cert }: { cert: CertSlug }) {
  const variant = VARIANT[cert];
  if (variant === "practicum") return <PracticumPracticals />;
  if (variant === "none") return <NonePracticals cert={cert} />;
  return <SkillsPracticals cert={cert} />;
}

/**
 * Next on Your Pathway — the rung after this desk, per Eric's mapping
 * (Oct 17, 2026). HazMat mentions link to the in-development HazMat
 * desks and say so where they name the Desk's prep.
 */
export function PathwayNext({ cert }: { cert: CertSlug }) {
  return (
    <section style={{ paddingTop: 0 }}>
      <h2>Next on your pathway</h2>
      {cert === "ff1" && (
        <p className="lede" style={{ maxWidth: 680 }}>
          Next rung: <Link href="/cert/ff2">Firefighter 2</Link> — the step up to senior
          firefighter. The recruit stack around this desk also includes{" "}
          <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> (paid packets in development),{" "}
          <Link href="/cert/hazmat-operations">HazMat Operations</Link> (paid packets in development),
          and <Link href="/cert/emt">NREMT EMT</Link> — the credentials academies and
          departments expect together. The next step has a price on it: the Firefighter 2
          sample is free, its Study Guide is $59, its Exam System is $99 — start with
          one packet.
        </p>
      )}
      {cert === "ff2" && (
        <p className="lede" style={{ maxWidth: 680 }}>
          Next rung on the operations ladder:{" "}
          <Link href="/cert/driver-operator">Driver/Operator</Link> — the NFPA 1010
          apparatus credential (written bank in development at the Desk). With Firefighter 2 in hand,
          the inspector ladder also opens at{" "}
          <Link href="/cert/fi1">ICC Fire Inspector I</Link> — the prevention path. And if
          the stack isn&apos;t complete yet:{" "}
          <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> (paid packets in development),{" "}
          <Link href="/cert/hazmat-operations">HazMat Operations</Link> (paid packets in development),
          and <Link href="/cert/emt">NREMT EMT</Link> fill it out. The FI-I sample is
          free and its Guide is $59 — start with one packet.
        </p>
      )}
      {cert === "emt" && (
        <p className="lede" style={{ maxWidth: 680 }}>
          Headed for prevention? The next rung is{" "}
          <Link href="/cert/fi1">ICC Fire Inspector I</Link>. On the firefighter path, the
          HazMat rungs come next: <Link href="/cert/hazmat-awareness">HazMat Awareness</Link>{" "}
          (paid packets in development) and{" "}
          <Link href="/cert/hazmat-operations">HazMat Operations</Link> (paid packets in development).
          The FI-I sample is free; its Guide is $59.
        </p>
      )}
      {cert === "fi1" && (
        <p className="lede" style={{ maxWidth: 680 }}>
          Next rung: <Link href="/cert/fi2">ICC Fire Inspector 2</Link> — the senior ICC
          inspector exam, and the required next step on this ladder. Beside that ladder
          stands a second credential: the{" "}
          <Link href="/cert/cfi">NFPA Certified Fire Inspector</Link> (NFPA 1030) —
          separate from the ICC rungs, and you can sit it on a high-school diploma. The
          FI-II sample is free — and owners of this desk&apos;s Guide get the FI-II Guide
          for $39 at the owner price. The FI-II Exam System is $69 once you own the FI-II
          Guide — the owner upgrade attaches to the Guide for the same title. Price the
          whole climb before you start: FI-I Guide $59 + FI-II Guide at the owner price
          $39 + the FI-I Exam System upgrade $69 + the FI-II Exam System upgrade $69 =
          $236 all-in on the owner path.
        </p>
      )}
      {cert === "fi2" && (
        <p className="lede" style={{ maxWidth: 680 }}>
          Inspector 2 is where the ICC inspector ladder ends. Beside it stands a second
          credential: <Link href="/cert/cfi">NFPA Certified Fire Inspector</Link> —
          NFPA&apos;s credential under NFPA 1030, practicum and all, separate from the
          ICC rungs and open on a high-school diploma. CFI (1030) prep is in build — the
          Desk List hears the day it opens; the CFI-I packets on the CFI page serve
          pipeline candidates today.
        </p>
      )}
      {cert === "cfi" && (
        <p className="lede" style={{ maxWidth: 680 }}>
          The Certified Fire Inspector (NFPA 1030) is a separate credential from the
          ICC rungs, not the top of their ladder: you can sit it on a high-school
          diploma. What comes next is depth, not another rung:{" "}
          <Link href="/products">the full catalog and All-Access</Link>, or{" "}
          <Link href="/signup">the Desk List</Link> for what the Desk builds next. Newer
          inspectors often build the ICC foundation first: the FI-I sample is free and
          its Guide is $59.
        </p>
      )}
    </section>
  );
}
