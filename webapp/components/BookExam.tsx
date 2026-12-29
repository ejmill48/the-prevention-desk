import type { ReactNode } from "react";

import type { CertSlug } from "@/lib/types";

/**
 * "Book your exam" — the official scheduling route for each desk, mirrored
 * from the static build (Exam Scheduling Build, Oct 17, 2026; facts
 * verified against official sources that day). Rules carried over:
 * fees print only where officially verified (Exam 67 $320, EMT $104 per
 * attempt, CFI $499, CFI-I retest $249). Exam 66's fee ($320) and
 * duration (2 hours, 60 questions) were verified against ICC's shop
 * page on Oct 19, 2026 (Fresh-Eyes #2 L4-S3-1 — the earlier "no fee,
 * no duration" house rule rested on the pre-verification record and
 * is retired). FF-I/FF-II have no national booking and get no CTA.
 * The CFI block wears the new identity: the live route is the CFI
 * (NFPA 1030) application; CFI-I is pipeline-only, per the closure.
 */

interface BookData {
  lead: string;
  steps: ReactNode[];
  btn?: { href: string; label: string };
  note: ReactNode;
}

const BOOK: Record<CertSlug, BookData> = {
  fi2: {
    lead: "Exam 67 is bought from ICC first, then scheduled with the testing center — two systems, in this order. Do the paperwork while your study plan is real, not someday.",
    steps: [
      <>
        Hold the prerequisite: a current Fire Inspector I certification. ICC lists it as
        required for Exam 67 — no FI-I, no seat.
      </>,
      <>
        Buy Exam 67 in myICC or the ICC Store: <b>$320</b>. The purchase gives you one year to
        schedule or reschedule.
      </>,
      <>
        Schedule your sitting at a{" "}
        <a href="https://www.pearsonvue.com/icc" rel="noopener noreferrer">Pearson VUE test center</a>, or take it online
        through ICC PRONTO.
      </>,
      <>
        Test day: bring a government-issued photo ID — the legal name on it must match your exam
        record exactly — and your printed references for the cycle you&apos;re sitting: Exam 67 is
        your choice of the 2021 or 2024 IFC/IBC, so bring the editions you booked. (The Desk
        teaches the 2021 cycle — its references are the 2021 IFC, 2021 IBC, IFSTA.) It is open
        book; knowing the books cold is the whole game.
      </>,
    ],
    btn: { href: "https://shop.iccsafe.org/fire-inspector-ii.html", label: "Exam 67 at the ICC Store →" },
    note: "Fail it and the retake costs the same $320 again. The fee does not care how close you were.",
  },
  fi1: {
    lead: "Exam 66 is the first rung of the ladder — bought from ICC, then scheduled with the testing center.",
    steps: [
      <>No inspector certification is required before Exam 66. This is where the ladder starts.</>,
      <>
        Create a free myICC account and buy Exam 66: <b>$320</b>. The purchase gives you one
        year to schedule or reschedule.
      </>,
      <>
        Schedule at a <a href="https://www.pearsonvue.com/icc" rel="noopener noreferrer">Pearson VUE test center</a>, or
        take it online through ICC PRONTO. The sitting itself: <b>60 questions in 2 hours</b>,
        open book.
      </>,
      <>
        Test day: government-issued photo ID with your legal name matching your exam record
        exactly, and your printed 2021 IFC and IBC — it is open book.
      </>,
    ],
    btn: { href: "https://my.iccsafe.org", label: "Buy Exam 66 in myICC →" },
    note: (
      <>
        One thing to know before you book: Exam 66 is listed in two code years — 2021 and
        2024 — and they are different exams. The Desk teaches the 2021 code year. If your
        sitting is the 2024 exam,{" "}
        <a href="#edition-tab">set your edition at the top of this page</a> — the 2024 tab
        shows exactly what carries over and what is new. Want the fine print first?{" "}
        <a href="https://www.iccsafe.org/certification-exam-catalog/" rel="noopener noreferrer">ICC&apos;s Exam Catalog</a>{" "}
        carries the Exam 66 content outline and approved references, as published by ICC.
      </>
    ),
  },
  cfi: {
    lead: "This desk's credential has a new shape, so read this before you plan around it: the live application is the NFPA Certified Fire Inspector (CFI, NFPA 1030), and the prep on this page is keyed to it. The closed CFI-I program's route is stated below for the candidates already in it.",
    steps: [
      <>
        <b>New candidates:</b> apply for the Certified Fire Inspector (CFI) through{" "}
        <a href="https://onlinecertification.nfpa.org/nfpassa" rel="noopener noreferrer">
          NFPA&apos;s certification management system
        </a>
        . The exam — 72 questions in 3 hours, open book — is proctored at Prometric centers,
        plus a 17-activity practicum inside a 12-month window. Application and exam fee:{" "}
        <b>$499</b>.
      </>,
      <>
        <b>Check the door first (CFI-I):</b> NFPA stopped accepting new CFI-I applications after
        June 30, 2026. Candidates already accepted keep the standard 12 months to finish.
        NFPA&apos;s page (button below) carries the official notice.
      </>,
      <>
        Already in the CFI-I program? Everything runs through NFPA&apos;s certification
        management system — application, retest, and recertification all live there. The exam:
        100 questions in 4 hours, open book, proctored at in-person testing centers.
        Eligibility starts with a high school diploma or equivalent.
      </>,
      <>
        The CFI-I practicum: 17 activities from NFPA&apos;s Practicum Workbook — 4 administration
        and 13 field inspection — completed inside your 12-month window — that&apos;s the closed
        CFI-I program&apos;s workbook split; the current CFI (1030) practicum splits differently:
        4 administration, 2 legal, 8 field inspection, 3 plan review.
      </>,
      <>
        Ask your AHJ or employer which credential they want before you spend anything — CFI
        (1030) is the current NFPA inspector credential.
      </>,
    ],
    btn: { href: "https://www.nfpa.org/for-professionals/certification/cfi-i", label: "NFPA's CFI-I page →" },
    note: "This desk's bank is built on the published NFPA 1030 (2024) blueprint — the current CFI exam. Pipeline candidates finishing CFI-I: NFPA lists a retest at $249.",
  },
  emt: {
    lead: "The National Registry runs the gate; Pearson VUE runs the room. In this order:",
    steps: [
      <>
        Finish a state-approved EMT course — your program director verifies your completion with
        the Registry. Course completion stays valid for two years.
      </>,
      <>
        Create your account at nremt.org and submit the application. The EMT application fee is{" "}
        <b>$104</b>, charged for each attempt.
      </>,
      <>
        When your application is marked complete, your Authorization to Test (ATT) posts to your
        account — usually within 1–2 business days.
      </>,
      <>
        Schedule at a <a href="https://www.pearsonvue.com/nremt" rel="noopener noreferrer">Pearson VUE test center</a> and
        sit the exam inside your 90-day ATT window — let it lapse and the ATT and the fee are
        forfeited.
      </>,
    ],
    btn: { href: "https://www.nremt.org", label: "Apply at nremt.org →" },
    note: "Your ATT letter lists the ID the test center requires — read it before test day, and make sure the name on your ID matches your Registry account exactly. One more step after you pass: National Registry certification is not a license to practice — your state EMS office issues that separately.",
  },
  ff1: {
    lead: "There is no booking link for this one — and that is the truth, not a gap on this page. Firefighter I certification is issued through your state and academy system; no national testing company sells the seat.",
    steps: [
      <>
        The door is an approved academy, a college fire program, or a department hiring process.
        Enrollment is how you enter the pipeline.
      </>,
      <>
        You train to the NFPA 1010 Chapter 6 job performance requirements — the classroom
        knowledge and the hands-on skills together.
      </>,
      <>
        Written and skills testing is scheduled by your academy or your state&apos;s fire
        training system (usually under the state fire marshal or state fire academy), and
        certification is recorded through the state and its IFSAC (International Fire Service Accreditation Congress) / Pro Board accreditation.
      </>,
      <>
        Already on a department? Your training officer or state fire academy office has the next
        test dates. Dates, fees, and retakes are all set locally.
      </>,
    ],
    note: "What this desk controls is the written side: walk into your academy's test day already knowing the material cold.",
  },
  ff2: {
    lead: "Same honest answer as Firefighter I: there is no national booking link. Firefighter II certification runs through your state and academy system.",
    steps: [
      <>
        Firefighter II builds on Firefighter I — your academy or state system tracks the
        sequence and your prerequisites.
      </>,
      <>
        Training and testing run through the same channel as FF-I, this time to the NFPA 1010
        Chapter 7 job performance requirements.
      </>,
      <>
        Written and skills testing is scheduled by your academy or your state&apos;s fire
        training system; certification is recorded through the state and its IFSAC (International Fire Service Accreditation Congress) / Pro Board
        accreditation.
      </>,
      <>
        Test dates, fees, and retake rules are set locally — your training officer or state fire
        academy office has the schedule.
      </>,
    ],
    note: "The Desk's job is the written side: scenario judgment, drilled until your academy test day feels familiar.",
  },
};

export default function BookExam({ cert }: { cert: CertSlug }) {
  const book = BOOK[cert];
  return (
    <section style={{ paddingTop: 0 }}>
      <h2>🗓️ Book your exam</h2>
      <p className="lede" style={{ maxWidth: 680, marginBottom: 16 }}>
        {book.lead}
      </p>
      <div className="card" style={{ maxWidth: 760 }}>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          {book.steps.map((step, i) => (
            <li key={i} style={{ marginTop: i === 0 ? 0 : 8 }}>
              {step}
            </li>
          ))}
        </ol>
        {book.btn && (
          <p style={{ marginTop: 14 }}>
            <a className="btn" href={book.btn.href} rel="noopener noreferrer">
              {book.btn.label}
            </a>
          </p>
        )}
        <p style={{ color: "var(--slate)", marginTop: 12 }}>
          {book.note}
        </p>
      </div>
    </section>
  );
}
