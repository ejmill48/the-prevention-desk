import type { Metadata } from "next";
import Link from "next/link";
import PathwayDevice from "@/components/PathwayDevice";
import { CERT_PATHWAY } from "@/lib/pathways";

/**
 * The First Read — the plans-review teardown (Idea Run #32, Oct 26,
 * 2026): the CFI sibling of the EMT First Read (P-4, passed by Eric
 * Oct 25, 2026), keyed to NFPA 1030 (2024), whose Plans Review domain
 * carries 16% of the CFI exam. Same doctrine, in the parent's form:
 * THE METHOD IS FREE, THE BANK NEVER IS — the page gives away the
 * plans read and no bank questions; its one worked example is an
 * original teaching scenario written for this page (a plan-set
 * design-basis mismatch — a family the CFI bank does not contain:
 * sheet/drawing vocabulary probed at near-zero across its stems and
 * options, nearest neighbors cfi-016/021 read in full and cleared at
 * scenario level; the overlap proof rides in the build record).
 * Placement inherits the parent's: the CFI desk door, ahead of the
 * daily surfaces, as the EMT door sits on its desk.
 */
export const metadata: Metadata = {
  title: "The First Read — How to Review a Plan Set — The Prevention Desk",
  alternates: { canonical: "/cert/cfi/first-read" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/cert/cfi/first-read",
    locale: "en_US",
    title: "The First Read — How to Review a Plan Set — The Prevention Desk",
    description: "The Prevention Desk's free plans-review method for NFPA CFI candidates: find the ask, name the governing standard, sweep sheet to sheet, separate not-shown from shown-wrong, and write the correction. The method is free. It always was the part you could have today.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The First Read — How to Review a Plan Set — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The First Read — How to Review a Plan Set — The Prevention Desk",
    description: "The Prevention Desk's free plans-review method for NFPA CFI candidates: find the ask, name the governing standard, sweep sheet to sheet, separate not-shown from shown-wrong, and write the correction. The method is free. It always was the part you could have today.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The First Read — How to Review a Plan Set — The Prevention Desk" }],
  },
  description:
    "The Prevention Desk's free plans-review method for NFPA CFI candidates: find the ask, name the governing standard, sweep sheet to sheet, separate not-shown from shown-wrong, and write the correction. The method is free. It always was the part you could have today.",
};

const MOVES = [
  {
    n: 1,
    name: "Find the ask",
    body: "A plans question asks for the reviewer's ACTION — approve, return as not approved, require a correction — not for the design fix. Candidates lose these by solving the engineering problem the stem never assigned them. The reviewer's product is a decision with a citation, and every move below serves that product.",
  },
  {
    n: 2,
    name: "Name the governing standard first",
    body: "NFPA 1 hands the reviewer the duty and the authority; the criteria live in the system standards — NFPA 13 for sprinkler design, NFPA 72 for alarm, NFPA 101 for the egress arrangement. Say which standard governs the sheet in front of you before you judge a line on it. And keep the boundary bright: NFPA 25 governs inspection, testing, and maintenance of systems already in service — it is never the design standard for a system on paper.",
  },
  {
    n: 3,
    name: "Sweep sheet to sheet",
    body: "A plan set argues with itself, and the reviewer's first job is to listen for the argument. The occupancy and the storage arrangement on the architectural sheets are the design basis for the fire protection sheets: commodity, height, and use stated in one place must be the commodity, height, and use designed for in the other. A mismatch between sheets is a finding even when each sheet, read alone, looks competent.",
  },
  {
    n: 4,
    name: "Separate \"not shown\" from \"shown wrong\"",
    body: "They are different findings with different correction letters. Not shown: the plans do not carry the information the standard requires — the reviewer names what must be added. Shown wrong: the information is there and it does not comply — the reviewer names the criterion it fails. Never blur them, and never cross the third line: the reviewer identifies; the applicant redesigns. A stamp is not a design service.",
  },
  {
    n: 5,
    name: "Write it as a correction, with the citation",
    body: "Close every finding the same way: what the plans show, what the governing standard requires, and what must change for approval. A correction the applicant can act on without a phone call is the whole craft — vague disapproval is just delay with a stamp on it.",
  },
];

export default function CfiFirstReadPage() {
  return (
    <>
      <div className="hero">
        <PathwayDevice pathway={CERT_PATHWAY.cfi} edge="cfi" />
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          NFPA CFI · Plans Review (NFPA 1030) · A free Desk method — no account, no email
        </p>
        <h1>The First Read: The Plan Review</h1>
        <p className="lede">
          Plans review is sixteen percent of the CFI exam under NFPA 1030, and it
          is where strong field inspectors go quiet — the skill is different. You
          are not walking a building; you are reading one that does not exist yet,
          across a table of drawings that must agree with each other. This page is
          the Desk&apos;s plans read, free. There are no practice questions here.
          There is the way to work every plan set you will ever be handed.
        </p>
      </div>

      <section>
        <h2>The method — five moves, every plan set</h2>
        <p>
          Run them in order, the same way, until they are habit. A review has a
          shape; the shape is what keeps a two-hour exam set from becoming a
          treasure hunt.
        </p>
        {MOVES.map((m) => (
          <div className="card" key={m.n} style={{ marginTop: 14 }}>
            <p style={{ margin: 0 }}>
              <strong>
                {m.n}. {m.name}.
              </strong>{" "}
              {m.body}
            </p>
          </div>
        ))}
      </section>

      <section>
        <h2>Watch it work — one teaching example</h2>
        <p>
          This scenario was written to teach the read, not to stock a bank. Work
          it the slow way, once:
        </p>
        <div className="card" style={{ marginTop: 14 }}>
          <p style={{ margin: 0 }}>
            <em>
              A plan set is submitted for a new warehouse. The architectural
              sheets show palletized storage of Group A plastic commodities to a
              height of 12 feet throughout the storage bay. The sprinkler sheet
              (FP-1) states its design basis as the ordinary-hazard density
              curves, with no storage design criteria shown. As the reviewer,
              what is your correct action?
            </em>
          </p>
          <p style={{ marginBottom: 0 }}>
            A. Approve — the pipe sizing on FP-1 is internally consistent · B.
            Approve, and note the storage height for the field inspector to verify
            at final · C. Return as not approved — the design basis does not match
            the storage arrangement the plans themselves show · D. Return as not
            approved, and specify the corrected density and hose-stream demand
            the designer must use
          </p>
        </div>
        <p style={{ marginTop: 16 }}>
          <strong>Find the ask:</strong> the reviewer&apos;s action — not the new
          density, which the stem never asks you to compute.{" "}
          <strong>Name the standard:</strong> sprinkler design on paper is NFPA
          13&apos;s territory, and under NFPA 13 storage design is its own
          criteria family, driven by the commodity class and the storage height —
          the ordinary-hazard density curves are the criteria for a different
          problem. <strong>Sweep sheet to sheet:</strong> read alone, FP-1 is
          tidy; read against the architectural set, the two halves of the
          submittal disagree about what is being stored — and that disagreement is
          the finding. <strong>Not shown vs shown wrong:</strong> this one is
          shown wrong, not missing — the basis is stated, and it does not serve
          the arrangement shown. <strong>Write the correction:</strong> C — return
          it, citing the mismatch, and require the design to be re-based on the
          commodity and height the plans themselves declare. A approves the
          arithmetic and misses the argument. B kicks a design defect downstream
          to a field inspection that cannot fix paper. D reaches the right
          decision and then does the designer&apos;s job — the reviewer
          identifies; the applicant redesigns.
        </p>
        <p>
          Notice what the review actually required: no calculation at all. It
          required reading the whole set as one argument and knowing which
          standard referees it. That is the plans-review skill the exam is
          measuring.
        </p>
      </section>

      <section>
        <h2>Know which miss you made</h2>
        <p>
          Plans misses sort the same way the Desk sorts them everywhere.{" "}
          <strong>Wrong standard</strong> — judging a design sheet by an ITM
          standard, or an egress question by a construction habit; move two is the
          cure. <strong>Single-sheet reading</strong> — approving each sheet on
          its own face while the set disagrees with itself; move three.{" "}
          <strong>Redesign drift</strong> — answering with the fix instead of the
          reviewer&apos;s action; move one. <strong>Knowledge</strong> — the
          criterion itself was unknown; no method fixes that, and an honest read
          tells you so while there is still time to study it.
        </p>
        <p>
          A method does not pass the exam for you. What it can do is keep a plan
          set from being graded on the one sheet you happened to open first.
        </p>
      </section>

      <section>
        <h2>Two free doors, kept different on purpose</h2>
        <p>
          This page gives you the <strong>read</strong>. The Free Sample Pack gives
          you <strong>questions</strong> — the same fixed fifteen per track, for
          every viewer. They are different doors because they do different work:
          take the method to the questions and watch what changes.
        </p>
        <p className="actions">
          <Link className="btn" href="/practice/cfi">
            Work the free Sample Pack →
          </Link>{" "}
          <Link className="btn ghost" href="/cert/cfi">
            The NFPA CFI desk →
          </Link>
        </p>
        <p>
          Inside the Desk, the CFI packet works the plans-review domain against
          NFPA 1030 (2024) directly — the read above, exercised on real review
          reps until the sweep is the habit.
        </p>
      </section>
    </>
  );
}
