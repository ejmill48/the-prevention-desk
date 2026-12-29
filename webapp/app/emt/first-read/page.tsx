import type { Metadata } from "next";
import Link from "next/link";
import PathwayDevice from "@/components/PathwayDevice";

/**
 * The First Read (P-4, RULED IN by Eric at the seat, Oct 25, 2026) — a free
 * Desk METHOD artifact: how to read an NREMT question. It gives away the
 * method and NO bank questions; its one worked example is an original
 * teaching stem written for this page. Distinctness is a SCENARIO-level
 * property: the build's first two example drafts were caught as scenario
 * twins of bank items (emt-080, then emt-054) by mechanical + independent
 * verification and replaced; the shipped example (severed-part care) sits
 * in a family probed absent from all 150 bank stems + options and was
 * confirmed by the independent verifier's re-check. (Full record:
 * files/The First Read - P-4 Method Artifact - Build Record - 2026-10-25.md.) Distinct registered free
 * door from the Free Sample Pack (questions) — see the Free Doors Register
 * amendment in the Launch Completeness Census (Oct 25, 2026). Distinct
 * also from the Lab's Mark the Stem game (member surface, FINISH-or-HIDE).
 * PASSED by Eric at the seat, Oct 25, 2026: the name "The First Read" is
 * ADOPTED and public placement is APPROVED as built. Placement executed
 * in the staged estate the same day: a FREE method card in the homepage
 * samples band (ahead of the EMT Sample Pack card) + a door card on the
 * EMT desk (/cert/[slug], emt only). It goes public at gate-off with the
 * launch surfaces; no deploy rides this ruling.
 */
export const metadata: Metadata = {
  title: "The First Read — How to Read an NREMT Question — The Prevention Desk",
  alternates: { canonical: "/emt/first-read" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/emt/first-read",
    locale: "en_US",
    title: "The First Read — How to Read an NREMT Question — The Prevention Desk",
    description: "The Prevention Desk's free question-reading method for EMT candidates: find the ask, strip the scene, answer before the options, weigh against the ask, and pick the defensible one. The method is free. It always was the part you could have today.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The First Read — How to Read an NREMT Question — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The First Read — How to Read an NREMT Question — The Prevention Desk",
    description: "The Prevention Desk's free question-reading method for EMT candidates: find the ask, strip the scene, answer before the options, weigh against the ask, and pick the defensible one. The method is free. It always was the part you could have today.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The First Read — How to Read an NREMT Question — The Prevention Desk" }],
  },
  description:
    "The Prevention Desk's free question-reading method for EMT candidates: find the ask, strip the scene, answer before the options, weigh against the ask, and pick the defensible one. The method is free. It always was the part you could have today.",
};

const MOVES = [
  {
    n: 1,
    name: "Find the ask",
    body: "Read the stem's last line first. That sentence is the question; everything above it is a scene built to serve it. Plenty of wrong answers are right answers to a question the stem never asked — the candidate treated the scene instead of answering the ask.",
  },
  {
    n: 2,
    name: "Strip the scene",
    body: "Keep only the facts that can change an answer: age, the one set of vitals that matters, what has changed, what has already been done. The rest is set dressing, placed there to spend your time and your nerve. A fact that cannot change any option is not a clue — it is a cost.",
  },
  {
    n: 3,
    name: "Answer before the options",
    body: "Say your answer in your own words before you read a single option. Options are engineered to pull a candidate off a right answer they already had — the plausible one, the familiar one, the one that sounds like the textbook's voice. An answer you formed first is the only anchor you get.",
  },
  {
    n: 4,
    name: "Weigh every option against the ask",
    body: "Not against the scene — against the ask. Retire options that answer a different question, options that are true but not first when the ask says first, and absolutes (always, never) the stem hasn't earned. Most NREMT options die on one of those three grounds, and none of them requires knowing more medicine.",
  },
  {
    n: 5,
    name: "Two standing? Pick the defensible one",
    body: "When two options survive, ask which one the exam can defend for THIS patient in THIS stem — not for patients in general. First means first. The presentation in front of you outranks the protocol in the abstract. The defensible answer is the one you could justify out loud, fact by fact, from the stem you were given.",
  },
];

export default function FirstReadPage() {
  return (
    <>
      <div className="hero">
        <PathwayDevice pathway="emt" edge="emt" />
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          NREMT / EMT · A free Desk method — no account, no email
        </p>
        <h1>The First Read</h1>
        <p className="lede">
          EMT exams are lost two ways: not knowing the medicine, and not reading the
          question. Study fixes the first. This page fixes the second — the Desk&apos;s
          question-reading method, free, the way a good method should be. There are no
          practice questions here. There is the way to work every practice question
          you will ever meet.
        </p>
      </div>

      <section>
        <h2>The method — five moves, every question</h2>
        <p>
          Run them in order, the same way, until they are habit. The method is
          deliberately boring: under exam pressure you will not rise to a clever
          strategy, you will fall to a practiced one.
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
          This stem was written to teach the read, not to test the medicine. Work it
          the slow way, once:
        </p>
        <div className="card" style={{ marginTop: 14 }}>
          <p style={{ margin: 0 }}>
            <em>
              A deli cook has severed the tip of his index finger in a slicer. The
              bleeding is controlled with direct pressure, and a coworker is holding
              the fingertip wrapped in a paper towel. Which of the following is the
              correct care for the severed part?
            </em>
          </p>
          <p style={{ marginBottom: 0 }}>
            A. Place the part directly on ice for transport · B. Wrap the part in
            sterile gauze, seal it in a plastic bag, and lay the bag on ice ·
            C. Rinse the part under running water until it is clean · D. Discard the
            part — a fingertip is never reattached
          </p>
        </div>
        <p style={{ marginTop: 16 }}>
          <strong>Find the ask:</strong> care for the <em>part</em> — not the
          patient. The patient&apos;s emergency is already handled in the stem;
          candidates who miss this one usually answered a bleeding question that
          was never asked. </p><p><strong>Strip the scene:</strong> the deciding facts are
          that the part exists, it is intact, and its clock is the one now running.{" "}
          </p><p><strong>Answer first:</strong> &ldquo;gauze, bag, cool — never frozen,
          never soaked.&rdquo; </p><p><strong>Weigh the options:</strong> A freezes the very
          tissue it means to save. C washes the part and spends its time doing it.
          D states a <em>never</em> the facts haven&apos;t earned — fingertips are
          reattached, when they arrive in usable condition.{" "}
          </p><p><strong>Defensible:</strong> B — the part reaches the hospital the one way
          a surgeon can still use it.
        </p>
        <p>
          Notice what just happened: the medicine required was one fact. The other
          four moves were reading. That ratio is typical, and it is why strong
          candidates with real field time still miss questions they know.
        </p>
      </section>

      <section>
        <h2>Know which miss you made</h2>
        <p>
          The Desk sorts every miss into one of three kinds, because each has a
          different cure. <strong>Lookup</strong> — you knew it and read it wrong;
          the method above is the cure, and it is the cheapest miss to fix.{" "}
          <strong>Knowledge</strong> — you did not know it; no method fixes that,
          only study does, and an honest read tells you so instead of letting you
          blame the question. <strong>Pacing</strong> — you knew it and the clock
          took it; the method is a speed discipline too, because a read you have
          practiced is a read you can run in seconds.
        </p>
        <p>
          A method does not pass the exam for you, and it cannot put knowledge in.
          What it can do is keep the knowledge you have from being spent on the
          wrong question — and tell you the truth about the knowledge you don&apos;t,
          while there is still time to go get it.
        </p>
      </section>

      <section>
        <h2>Two free doors, kept different on purpose</h2>
        <p>
          This page gives you the <strong>read</strong>. The Free Sample Pack gives
          you <strong>questions</strong> — the same fixed fifteen per track, for every
          viewer. They are different doors because they do different work: take the
          method to the questions and watch what changes.
        </p>
        <p className="actions">
          <Link className="btn" href="/practice/emt">
            Work the free Sample Pack →
          </Link>{" "}
          <Link className="btn ghost" href="/cert/emt">
            The EMT desk →
          </Link>
        </p>
        <p>
          Inside the Desk, the Lab game <strong>Mark the Stem</strong> drills the
          first two moves interactively — the same discipline, trained as a skill
          instead of read as a page.
        </p>
      </section>
    </>
  );
}
