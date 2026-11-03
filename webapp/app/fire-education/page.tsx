import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Fire Education — The Prevention Desk",
  description:
    "Fire Education: Kids Corner — its one home — plus Fire Prevention Week documents and hand-outs, free for families. Nothing there is ever sold.",
  alternates: { canonical: "/fire-education" },
};

/**
 * FIRE EDUCATION door (Doors branch 8, Eric, Nov 2, summary is the spec).
 * Houses, as the summary names them: Kids Corner as its one home,
 * Fire Prevention Week documents, and hand-outs.
 *
 * No document or hand-out is invented here. The Fire Prevention Week
 * shelf and the family handouts live in the Fire Department Educator
 * Toolkit (/start-here/kids-corner/educators), which is where both
 * doors below point. A standalone Fire Prevention Week documents
 * shelf and a standalone hand-outs collection have not been filed
 * as named collections of their own, so both are stated as
 * still-completing below, not presented as finished shelves and
 * not linked to dead routes.
 */
export default function FireEducationPage() {
  return (
    <>
      <section>
        <h1>Fire Education</h1>
        <p style={{ maxWidth: 680 }}>
          The free public shelf for families: Kids Corner — its one home —
          plus Fire Prevention Week documents and hand-outs. Nothing here
          is ever sold.
        </p>
        <div className="doorgrid">
          <Link className="door" href="/start-here/kids-corner">
            <b>🧒 Kids Corner</b>
            <span>
              The Fire Prevention Division of The Prevention Desk — the free
              public shelf: Start Here pathways for adults, and the Kids
              Corner family room — lessons, stories, games and the library,
              free for families. Nothing there is ever sold.
            </span>
          </Link>
          <Link className="door" href="/start-here/kids-corner/educators">
            <b>📅 Fire Prevention Week documents</b>
            <span>
              The Fire Prevention Week shelf, in the Fire Department Educator
              Toolkit — free, with no membership, nothing collected.
            </span>
          </Link>
          <Link className="door" href="/start-here/kids-corner/educators">
            <b>📄 Hand-outs</b>
            <span>
              Family preparedness handouts, in the Fire Department Educator
              Toolkit — meeting-place worksheet, home safety checklist, and
              escape-plan builder, plus vocabulary handout and take-home
              worksheets from the library.
            </span>
          </Link>
        </div>
      </section>
      <section>
        <h2>Hand-outs, directly</h2>
        <p style={{ maxWidth: 680 }}>
          The hand-outs named on the Educator Toolkit, each opening the
          page that already carries it:
        </p>
        <div className="doorgrid">
          <Link className="door" href="/start-here/kids-corner/library/meeting-place-worksheet">
            <b>Meeting-place worksheet</b>
            <span>Family preparedness handout, from the Educator Toolkit.</span>
          </Link>
          <Link className="door" href="/start-here/kids-corner/library/home-safety-checklist">
            <b>Home safety checklist</b>
            <span>Family preparedness handout, from the Educator Toolkit.</span>
          </Link>
          <Link className="door" href="/start-here/kids-corner/escape-plan">
            <b>Escape-plan builder</b>
            <span>Family preparedness handout, from the Educator Toolkit.</span>
          </Link>
          <Link className="door" href="/start-here/kids-corner/library/vocabulary">
            <b>Vocabulary handout</b>
            <span>From the Educator Toolkit&apos;s classroom doors.</span>
          </Link>
          <Link className="door" href="/start-here/kids-corner/library">
            <b>Take-home worksheets</b>
            <span>From the Educator Toolkit&apos;s classroom doors.</span>
          </Link>
          <Link className="door" href="/start-here/kids-corner/coloring">
            <b>Coloring packets</b>
            <span>From the Educator Toolkit&apos;s classroom doors.</span>
          </Link>
        </div>
      </section>
      <section>
        <h2>Still completing, stated plainly</h2>
        <p style={{ maxWidth: 680 }}>
          A standalone Fire Prevention Week documents shelf and a standalone
          hand-outs collection have not been filed as named collections of
          their own. Until they are, the Fire Prevention Week door and the
          hand-outs door above open the Fire Department Educator Toolkit,
          where the Fire Prevention Week shelf and the family handouts
          already live. Nothing on this page is a document or hand-out
          that does not already exist on the Toolkit, and nothing here is
          presented as finished that is still completing.
        </p>
        <p>
          <Link href="/">⬅ Back to The Prevention Desk</Link>
        </p>
      </section>
    </>
  );
}
