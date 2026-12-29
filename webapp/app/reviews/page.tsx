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
  alternates: { canonical: "/reviews" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/reviews",
    locale: "en_US",
    title: "First Reviews — The Prevention Desk",
    description: "The First Seven reviewers' reviews of The Prevention Desk — published whole and unedited, each with its disclosure attached.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "First Reviews — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "First Reviews — The Prevention Desk",
    description: "The First Seven reviewers' reviews of The Prevention Desk — published whole and unedited, each with its disclosure attached.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "First Reviews — The Prevention Desk" }],
  },
  description:
    "The First Seven reviewers' reviews of The Prevention Desk — published whole and unedited, each with its disclosure attached.",
};

export default function ReviewsPage() {
  return (
    <section>
      <p className="qotd-domain">The First Seven · Reviews</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>First reviews, whole and unedited</h1>
      <Suspense fallback={<p role="status">Loading the reviews…</p>}>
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
      {/* The standing first cleared entry (Round 3 Flag 2,
          ruled Nov 8, 2026; S-5 slot law): Codie Harrington's
          cleared 5-star testimonial, printed exactly — no
          trimming, no added outcome claim, no second
          testimonial beside it. It is a permission-granted
          preview testimonial, distinct from the First Seven
          stream below; its own permission line is its
          furniture. Further reviews enter only as they
          clear. */}
      <article className="card" style={{ marginBottom: 18, maxWidth: 760 }}>
          <p style={{ fontSize: "1.1rem" }}>
              <b>⭐️⭐️⭐️⭐️⭐️ An Exceptional Study Resource</b>
            </p>
            
            <p>
              Working in fire prevention, I understand the importance of having a
              strong foundation in code knowledge. Preparing for an ICC certification
              is no small undertaking, especially while balancing the responsibilities
              of an active fire inspector.
            </p>
            <p>
              What impressed me most about The Prevention Desk was its approach to
              learning. Rather than focusing solely on memorizing questions and
              answers, the platform emphasizes understanding the material, identifying
              areas for improvement, and building confidence in navigating complex
              code concepts.
            </p>
            <p>
              One of the biggest challenges with certification preparation is finding
              resources that feel relevant to the actual exam and the work we do in
              the field. The Prevention Desk bridges that gap by providing
              structured, practical study tools that make the preparation process
              much easier to digest.
            </p>
            <p>
              I successfully passed my ICC Fire Inspector I exam. And I genuinely
              appreciate the effort that went into developing a resource specifically
              for our profession. It’s encouraging to see people investing in the
              education and professional development of the fire service community.
            </p>
            <p>
              I would absolutely recommend The Prevention Desk to anyone preparing for
              an ICC certification. An excellent resource, a worthwhile investment,
              and a platform I’m happy to support.
            </p>
            <p style={{ color: "var(--slate)" }}>— Codie Harrington, preview tester</p>
            <p style={{ color: "var(--slate)", fontSize: "0.85rem" }}>
              Printed verbatim, with her permission. Codie prepped with a preview of
              the Desk, then passed her ICC Fire Inspector I exam.
            </p>
      </article>
      {reviews.length === 0 ? (
        <div className="card">
          <span className="status">Honest start</span>
          <h2 className="card-heading">No reviews yet</h2>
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
              <b>{r.disclosure}.</b> Published <time dateTime={r.publishedAt}>{new Date(r.publishedAt).toLocaleDateString()}</time>.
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
