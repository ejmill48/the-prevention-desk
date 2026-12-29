import type { Metadata } from "next";
import Link from "next/link";
import {
  MISS_CAUSES,
  MISS_JOURNAL_PRIVACY_PROMISE,
  MISS_JOURNAL_SESSION_CAP,
  MISS_JOURNAL_WARNING_SHORT,
} from "@/lib/miss-journal";
import MissJournalFace from "@/components/MissJournalFace";
import { SME_COUNT_LABEL } from "@/lib/canonical";

/* The Miss Journal face — /profile/miss-journal (Hour 111, ruled
 * whole) — the door the site map names, linked from the review
 * screens (MissJournalControl, AssessmentInterview, TheCall).
 *
 * Website Construction Increment 03 (Dec 19, 2026) built this
 * route as the journal's ruled shape over an honest empty state,
 * because the journal's storage seam (lib/miss-journal.server.ts)
 * and its API routes were absent from this isolated tree — a
 * recorded mirror gap.
 *
 * Website Construction Increment 08 (Dec 19, 2026): the seam and
 * the routes are BUILT in this tree. The face below
 * (components/MissJournalFace.tsx) reads and writes the member's
 * own journal through GET/POST /api/miss-journal — owner derived
 * from the session by the seam, ownerId never projected, the
 * session cap enforced at the store, retry marks append-only.
 * Posture in this build: no Supabase is configured, so the seam
 * runs on the tree's dev file store (the posture /profile itself
 * runs on here); the production half rides migration 0065's
 * table, which is not in this tree, and fails soft to the
 * journal's not-open state until it applies. Signed-out visits
 * see the face's honest not-read state — never another member's
 * entries, never invented ones. The printable session card
 * stands at /profile/miss-journal/card. */
export const metadata: Metadata = {
  title: "Miss Journal — My Career",
  alternates: { canonical: "/profile/miss-journal" },
  description:
    "Your private miss journal: what you thought, where it went sideways, one fix — with a retry two days later and a weekly pattern view. Never reported, never aggregated, never visible to anyone else.",
};

export default function MissJournalPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profile">My Career</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Miss Journal</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">My Career · Mistake-to-Mastery</p>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Miss Journal</h1>
        <p className="lede">{MISS_JOURNAL_WARNING_SHORT}</p>
        <p>{MISS_JOURNAL_PRIVACY_PROMISE}</p>
        <p>
          <span className="chip">Private — owner&apos;s session only</span>{" "}
          <span className="chip">Never reported · never aggregated</span>{" "}
          <span className="chip">Practice only</span>{" "}
          <span className="chip">
            Development only — unverified · SME {SME_COUNT_LABEL} · not eligible for scored simulation
          </span>
        </p>
        <p>
          After a practice set, you may write at most{" "}
          {MISS_JOURNAL_SESSION_CAP} short entries per session in your own
          words — what you thought, where it went sideways, one thing
          you&apos;ll do differently. Each entry names its cause from the
          ruled list below and references a missed item by its question id
          only — the question itself is never copied in. Two days later the
          entry comes back as a retry; across the week, your entries form a
          pattern view that is yours alone. The printable session card
          stands at{" "}
          <Link href="/profile/miss-journal/card">the card page</Link>. The
          attempts these entries follow up on are recorded in the{" "}
          <Link href="/academies/passport">Career Passport</Link>.
        </p>
      </section>

      <MissJournalFace />

      <section>
        <h2>The cause list — pick the one that fits</h2>
        <div className="cards">
          {MISS_CAUSES.map((c) => (
            <article className="card" key={c.id}>
              <span className="status">{c.id}</span>
              <h3>{c.label}</h3>
              {"pair" in c && c.pair ? (
                <p>
                  The mixed-up-pair cause: the entry also names the pair —
                  the two things that traded places.
                </p>
              ) : null}
            </article>
          ))}
        </div>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          The retry gap is 48 hours: an entry becomes due two days after
          it is written, and a still-shaky retry re-dues two days after
          that. The pattern view rolls over the last 7 days.
        </p>
      </section>
    </>
  );
}
