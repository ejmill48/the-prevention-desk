import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import { BRIEFINGS, todaysBriefing } from "@/lib/todays-briefing";

/**
 * Today's Briefing — hub (Stage 1 test build, D-4, Oct 22, 2026).
 *
 * The rotating library: one briefing is featured per day by a
 * deterministic date rotation (lib/todays-briefing.ts — no storage,
 * no personalization, nothing inferred about any reader), and the
 * full library is always browsable below. Every card shows read
 * time and last-reviewed date (Phase 3 pattern; Phase 13 metadata
 * lives on each article).
 *
 * TEST ENVIRONMENT ONLY under Eric's Stage 1 approval; publication
 * requires his Gate 1 pass. Library scope is fork Option B:
 * education, framing, and navigation only — no treatment claims.
 */
export const metadata: Metadata = {
  title: "Today's Briefing — Short Reads for the Job",
  alternates: { canonical: "/profession/wellbeing/todays-briefing" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/profession/wellbeing/todays-briefing",
    locale: "en_US",
    title: "Today's Briefing — Short Reads for the Job",
    description: "A rotating library of short, reviewed educational briefings for first responders and their families — two to five minutes each, with sources and review dates on every one.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Today's Briefing — Short Reads for the Job" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Today's Briefing — Short Reads for the Job",
    description: "A rotating library of short, reviewed educational briefings for first responders and their families — two to five minutes each, with sources and review dates on every one.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Today's Briefing — Short Reads for the Job" }],
  },
  description:
    "A rotating library of short, reviewed educational briefings for first responders and their families — two to five minutes each, with sources and review dates on every one.",
};

export default async function TodaysBriefingHub() {
  // Request-time render — the estate pattern for current-time reads
  // (cf. app/practice/[cert]/sim/page.tsx): the featured briefing is
  // chosen by TODAY'S date, so this hub must render at request time.
  // A static prerender would freeze the build date's briefing forever —
  // and the prerender pass rejects the new Date() read outright
  // (whole-tree build failure, Oct 22, 2026). The rotation itself
  // stays deterministic and identical for every reader on a given day;
  // the article pages under [slug] remain fully static.
  await connection();
  const today = todaysBriefing();
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profession/wellbeing">Mental Health Debriefing</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Today&apos;s Briefing</span></li>
        </ol>
      </nav>
      <WellbeingTabs current="/profession/wellbeing/todays-briefing" />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🗞️ Today&apos;s Briefing</h1>
        <p style={{ fontSize: "1.15rem", color: "var(--slate)", marginTop: 0 }}>
          <i>Strong Enough to Serve. Supported Enough to Thrive.</i>
        </p>
        <p>
          Short educational briefings for people in this work — two to five minutes
          each, written plainly, with the sources printed on every one and a review
          date beside the title. One is featured each day; the whole library is
          always open below. Nothing here is therapy, diagnosis, or medical advice,
          and nothing about you is tracked, scored, or remembered — the featured
          briefing is chosen by the date, the same for every reader.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <article className="card">
          <span className="status">Today&apos;s briefing</span>
          <h2>{today.title}</h2>
          <p>{today.standfirst}</p>
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            {today.topic} · {today.readMinutes} min read · Reviewed {today.lastReviewed}
          </p>
          <p>
            <Link href={`/profession/wellbeing/todays-briefing/${today.slug}`}>
              Read today&apos;s briefing →
            </Link>
          </p>
        </article>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>The library</h2>
        <div className="cards">
          {BRIEFINGS.filter((b) => b.slug !== today.slug).map((b) => (
            <article className="card" key={b.slug}>
              <h3>{b.title}</h3>
              <p>{b.standfirst}</p>
              <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                {b.topic} · {b.readMinutes} min read · Reviewed {b.lastReviewed}
              </p>
              <p>
                <Link href={`/profession/wellbeing/todays-briefing/${b.slug}`}>
                  Read the briefing →
                </Link>
              </p>
            </article>
          ))}
        </div>
        <p>
          In crisis, don&apos;t read — call:{" "}
          <Link href="/profession/wellbeing/help-now">Help Now</Link> carries the
          crisis lines full-size, with nothing in front of the numbers.
        </p>
        <p>
          This corner is support and resources — not therapy, diagnosis, or medical
          advice. In crisis: call or text <b>988</b>, or text <b>HOME to 741741</b>.
        </p>
      </section>
    </>
  );
}

// Cache Components: this route renders fully at request time
// (blocking) so the featured briefing server-renders in the first
// paint instead of falling out of the prerender into a shell.
export const instant = false;
