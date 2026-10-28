import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { listPublishedReviews } from "@/lib/reviewer.server";

/**
 * The Desk's own review surface (Comp Review Program §3 + §5) —
 * where the First Seven reviewers publish, because Google and Meta
 * both ban reviews given for free access, honest or not.
 *
 * The surface's own rules, printed on it: every review publishes
 * WHOLE and unedited; the Desk never sees one before it posts; each
 * carries the comp disclosure IN ITS FURNITURE (below, inside every
 * card — never a caption that a crop could lose); attribution is
 * first name + last initial + credential track + exam date, with a
 * department named only on the reviewer's written opt-in. No
 * aggregate rating is shown: three verdicts are three verdicts.
 */
export const metadata: Metadata = {
  title: "First Reviews — The Prevention Desk",
  description:
    "The First Seven reviewers' reviews of The Prevention Desk — published whole and unedited, each with its disclosure attached.",
};

export default function ReviewsPage() {
  return (
    <section>
      <p className="qotd-domain">The First Seven · Reviews</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>First reviews, whole and unedited</h1>
      <Suspense fallback={<p>Loading the reviews…</p>}>
        <ReviewsInner />
      </Suspense>
    </section>
  );
}

async function ReviewsInner() {
  await connection();
  const reviews = await listPublishedReviews();
  return (
    <>
      <div className="card" style={{ marginBottom: 18 }}>
        <span className="status">How this page works</span>
        <p>
          These reviews come from the First Seven: three working candidates who received seven
          days of full access and were asked — in writing — to say what they found. The review
          was a request, never a condition: access never depended on writing one, or on what one
          says, and a negative review is worth exactly as much here as a positive one. Every
          review publishes whole, in the reviewer&apos;s own words,
          and every one carries its disclosure inside the card below. Nothing is averaged:
          three seats, three verdicts.
        </p>
      </div>
      {reviews.length === 0 ? (
        <div className="card">
          <span className="status">Honest start</span>
          <h3>No reviews yet</h3>
          <p>
            The First Seven are still in their week. When they publish, their reviews land here —
            whole, unedited, disclosure attached — whether they are kind or not.
          </p>
        </div>
      ) : (
        reviews.map((r) => (
          <article className="card" key={r.id} style={{ marginBottom: 18 }}>
            <p style={{ whiteSpace: "pre-wrap" }}>{r.body}</p>
            <p className="cite">
              — {r.attribution.firstName} {r.attribution.lastInitial}. · {r.attribution.track} · exam{" "}
              {r.attribution.examDate}
              {r.attribution.department ? ` · ${r.attribution.department}` : ""}
            </p>
            <p className="cite">
              <b>{r.disclosure}.</b> Published {new Date(r.publishedAt).toLocaleDateString()}.
              {r.withdrawal?.choice === "note"
                ? ` The reviewer withdrew consent on ${new Date(r.withdrawal.at).toLocaleDateString()} and chose to keep this review standing with this note; it is not used anywhere else.`
                : ""}
            </p>
          </article>
        ))
      )}
    </>
  );
}
