import type { Metadata } from "next";
import Link from "next/link";
import PathwayDevice from "@/components/PathwayDevice";
import { CERT_PATHWAY } from "@/lib/pathways";

/**
 * The First Read — the code-lookup teardown (Idea Run #32, Oct 26,
 * 2026): the FI-1 sibling of the EMT First Read (P-4, passed by Eric
 * Oct 25, 2026). Same doctrine, in the parent's form: THE METHOD IS
 * FREE, THE BANK NEVER IS — the page gives away the lookup read and
 * no bank questions; its one worked example is an original teaching
 * stem written for this page (a carbon-monoxide trigger question —
 * a family probed at zero across the FI-1 + IBC bank's stems, options,
 * and explanations, with nearest neighbors fi1-019/040/094 read in
 * full and cleared at scenario level; the overlap proof rides in the
 * build record). Placement inherits the parent's: the FI-1 desk door
 * (ahead of the daily surfaces, as the EMT door sits on its desk).
 * The homepage samples band is NOT a placement — that band is the
 * two-front-doors funnel (FF-I + EMT) by its own framing.
 */
export const metadata: Metadata = {
  title: "The First Read — How to Work a Code-Lookup Question — The Prevention Desk",
  alternates: { canonical: "/cert/fi1/first-read" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/cert/fi1/first-read",
    locale: "en_US",
    title: "The First Read — How to Work a Code-Lookup Question — The Prevention Desk",
    description: "The Prevention Desk's free code-lookup method for Fire Inspector I candidates: find the ask, name the book, enter by the index, read the footnotes, hunt the exception. The method is free. It always was the part you could have today.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The First Read — How to Work a Code-Lookup Question — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The First Read — How to Work a Code-Lookup Question — The Prevention Desk",
    description: "The Prevention Desk's free code-lookup method for Fire Inspector I candidates: find the ask, name the book, enter by the index, read the footnotes, hunt the exception. The method is free. It always was the part you could have today.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The First Read — How to Work a Code-Lookup Question — The Prevention Desk" }],
  },
  description:
    "The Prevention Desk's free code-lookup method for Fire Inspector I candidates: find the ask, name the book, enter by the index, read the footnotes, hunt the exception. The method is free. It always was the part you could have today.",
};

const MOVES = [
  {
    n: 1,
    name: "Find the ask",
    body: "A lookup stem's last line names a thing that lives in a book — a value, a permission, a condition. Name that thing and the occupancy it lives in before you touch a book. Most wrong-book afternoons start right here: the candidate goes hunting for the scene's most dramatic fact instead of the sentence's actual question.",
  },
  {
    n: 2,
    name: "Name the book before you open one",
    body: "How a building is built and classified — construction type, occupancy, height and area — is the IBC. How it is run, stored in, and kept safe once people are in it — operations, processes, existing conditions — is the IFC. Say the book out loud, with the reason, before your hand moves. The Desk's diagnostic data names the wrong first book as the flagship lookup miss; it is decided in the first ten seconds, not the last.",
  },
  {
    n: 3,
    name: "Enter by the index, land by the map",
    body: "The index is the fast door: one keyword, the section it names. Then check the chapter's own map — its contents list — to confirm you landed in the right neighborhood, because index entries inherit the chapter's scope. When the ask is a number, go to the table before the text: the table is where numbers live, and the text around it is where their conditions live.",
  },
  {
    n: 4,
    name: "Read the footnotes, hunt the exception",
    body: "Table footnotes are not fine print; they are half the rule, and stems are built on them. And immediately after every rule sits its exception — read both before you answer, because on a well-built question the exception is frequently the answer the stem is fishing for. A condition in the stem that looks like decoration (\"all-electric,\" \"detached,\" \"existing\") is usually the trigger the exception turns on.",
  },
  {
    n: 5,
    name: "Check the answer against the ask",
    body: "Before you commit: does this value, this permission, this condition belong to THIS occupancy and THIS trigger? Units match? Most-restrictive condition applied? If two sections both speak, the specific one governs the general. The lookup is not done when you find a sentence — it is done when the sentence answers the ask you named in move one.",
  },
];

export default function Fi1FirstReadPage() {
  return (
    <>
      <div className="hero">
        <PathwayDevice pathway={CERT_PATHWAY.fi1} edge="fi1" />
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          ICC Fire Inspector I · A free Desk method — no account, no email
        </p>
        <h1>The First Read: The Code Lookup</h1>
        <p className="lede">
          Exam 66 is an open-book exam, which fools people into thinking it is an
          easy one. It is not a memory test — it is a finding test, run against a
          clock. Candidates rarely miss because the answer was not in the room;
          they miss because they opened the wrong book, read the rule and skipped
          its exception, or found a true sentence that answered a different
          question. This page is the Desk&apos;s lookup method, free. There are no
          practice questions here. There is the way to work every lookup question
          you will ever meet.
        </p>
      </div>

      <section>
        <h2>The method — five moves, every lookup</h2>
        <p>
          Run them in order, the same way, until they are habit. Under exam
          pressure you will not rise to a clever search strategy; you will fall to
          a practiced one.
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
          This stem was written to teach the lookup, not to stock a bank. Work it
          the slow way, once:
        </p>
        <div className="card" style={{ marginTop: 14 }}>
          <p style={{ margin: 0 }}>
            <em>
              A motel (Group R-1) is being inspected. Every guest unit heats with
              electric wall units — there are no fuel-fired appliances anywhere in
              the building — but the ground floor is an enclosed parking garage
              attached to the building, with guest rooms directly above it. Is
              carbon monoxide detection required in the guest units?
            </em>
          </p>
          <p style={{ marginBottom: 0 }}>
            A. No — the units are all-electric, so there is no carbon monoxide
            source · B. Yes — the attached garage is itself a trigger · C. Only in
            the units next to the boiler room · D. Carbon monoxide detection is not
            addressed by the fire code for existing buildings
          </p>
        </div>
        <p style={{ marginTop: 16 }}>
          <strong>Find the ask:</strong> not &ldquo;what do I know about CO&rdquo; —
          <em> is detection required in THIS building</em>, a yes/no that turns on
          conditions. <strong>Name the book:</strong> an existing building&apos;s
          operating condition — the IFC, not the IBC; the index entry &ldquo;carbon
          monoxide&rdquo; lands at IFC §915. <strong>Enter and land:</strong> §915
          does not ask whether the units burn fuel. It names its triggers —
          fuel-fired appliances <em>or</em> an attached garage — because vehicles
          are a carbon monoxide source all by themselves.{" "}
          <strong>Footnotes and exceptions:</strong> the stem&apos;s decoration was
          the trap: &ldquo;all-electric&rdquo; answers a question about the first
          trigger while the second one stands untouched, and option C invents a
          boiler room the stem never built. <strong>Check against the ask:</strong>{" "}
          D fails on the book itself — §915 exists precisely for this.{" "}
          <strong>Defensible: B</strong> — one trigger is enough, and the garage
          fires it.
        </p>
        <p>
          Notice what the lookup actually required: one section, read whole —
          triggers included. The miss this stem is built to catch is not ignorance
          of carbon monoxide. It is stopping at the first fact that fits.
        </p>
      </section>

      <section>
        <h2>Know which miss you made</h2>
        <p>
          The Desk&apos;s diagnostic sorts lookup misses by how they happened,
          because each has a different cure. <strong>Wrong book</strong> — the
          search was fine and the shelf was wrong; move two is the cure.{" "}
          <strong>Footnote / exception</strong> — the right section, read halfway;
          move four. <strong>Recall dressed as lookup</strong> — answering from
          memory on a question the book settles differently; the book is in the
          room, let it vote. <strong>Pacing</strong> — the right book at the wrong
          speed; a practiced route is a fast route, which is what the timed reps
          are for.
        </p>
        <p>
          A method does not pass the exam for you, and it cannot put the code in
          your head. What it can do is make sure the two hours measure how you
          find — not how you wander.
        </p>
      </section>

      <section>
        <h2>Two free doors, kept different on purpose</h2>
        <p>
          This page gives you the <strong>read</strong>. The Free Sample Pack gives
          you <strong>questions</strong> — the same fixed fifteen per track, for
          every viewer — and the Fire Inspector I Readiness Check — 66 Sprint measures the read itself:
          your pace, your routes, your wrong-book count, over two timed forms.
          They are different doors because they do different work.
        </p>
        <p className="actions">
          <Link className="btn" href="/practice/fi1">
            Work the free Sample Pack →
          </Link>{" "}
          <Link className="btn ghost" href="/diagnostic">
            Fire Inspector I Readiness Check — 66 Sprint →
          </Link>{" "}
          <Link className="btn ghost" href="/cert/fi1">
            The Fire Inspector I desk →
          </Link>
        </p>
        <p>
          Inside the Desk, the Rep Loop drills these five moves against your own
          misses until the route is the habit — the same discipline, trained as a
          skill instead of read as a page.
        </p>
      </section>
    </>
  );
}
