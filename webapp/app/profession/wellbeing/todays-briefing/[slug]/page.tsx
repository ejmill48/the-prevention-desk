import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import WellbeingTabs from "@/components/WellbeingTabs";
import { BRIEFINGS, getBriefing } from "@/lib/todays-briefing";

/**
 * Today's Briefing — article (Stage 1 test build, D-4, Oct 22, 2026).
 *
 * The Phase 3 article template: short written briefing · practical
 * takeaways · source references · related resources · and the
 * Phase 13 metadata block (author · reviewer · sources · review
 * date · next review date · status) rendered on the page, because
 * "expert-reviewed" is a fact carried in data or it is not claimed.
 * Audio narration is a Stage 3 item (Phase 12) — not present here.
 *
 * TEST ENVIRONMENT ONLY; publication requires Eric's Gate 1 pass.
 */
export function generateStaticParams() {
  return BRIEFINGS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata(
  props: PageProps<"/profession/wellbeing/todays-briefing/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const b = getBriefing(slug);
  if (!b) return {};
  return {
    title: `${b.title} — Today's Briefing`,
    description: b.standfirst,
    alternates: { canonical: `/profession/wellbeing/todays-briefing/${slug}` },
    openGraph: {
      type: "website",
      siteName: "The Prevention Desk",
      url: `/profession/wellbeing/todays-briefing/${slug}`,
      locale: "en_US",
      title: `${b.title} — Today's Briefing`,
      description: b.standfirst,
      images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: `${b.title} — Today's Briefing` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${b.title} — Today's Briefing`,
      description: b.standfirst,
      images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: `${b.title} — Today's Briefing` }],
    },
  };
}

export default async function BriefingArticlePage(
  props: PageProps<"/profession/wellbeing/todays-briefing/[slug]">,
) {
  const { slug } = await props.params;
  const b = getBriefing(slug);
  if (!b) notFound();

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profession/wellbeing">Mental Health Debriefing</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profession/wellbeing/todays-briefing">Today&apos;s Briefing</Link>{" "} <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">{b.title}</span></li>
        </ol>
      </nav>
      <WellbeingTabs current="/profession/wellbeing/todays-briefing" />
      <section>
        <h1 style={{ fontSize: "2.3rem", marginBottom: 10 }}>{b.title}</h1>
        <p className="lede">{b.standfirst}</p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          {b.topic} · For: {b.audience} · {b.readMinutes} min read
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <article className="card">
          <h2>The short version</h2>
          <ul>
            {b.takeaways.map((t) => (
              <li key={t.slice(0, 40)}>{t}</li>
            ))}
          </ul>
        </article>
      </section>

      <section style={{ paddingTop: 0 }}>
        {b.body.map((para) => (
          <p key={para.slice(0, 40)}>{para}</p>
        ))}
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Related in this section</h2>
        <ul>
          {b.related.map((r) => (
            <li key={r.href}>
              <Link href={r.href}>{r.label}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section style={{ paddingTop: 0 }}>
        <article className="card">
          <h2>About this briefing</h2>
          <p style={{ fontSize: ".95rem" }}>
            <b>Author:</b> {b.author} · <b>Reviewed by:</b> {b.reviewer} ·{" "}
            <b>Last reviewed:</b> {b.lastReviewed} · <b>Next review:</b>{" "}
            {b.nextReviewDate} · <b>Status:</b> {b.status} · <b>Version:</b>{" "}
            {b.version}
          </p>
          <p style={{ fontSize: ".95rem" }}>
            <b>Clinical review:</b> {b.clinicalReview}
          </p>
          <p style={{ fontSize: ".95rem" }}>
            <b>Sources:</b>{" "}
            {b.sources.map((s, i) => (
              <span key={s.label}>
                {i > 0 ? " · " : ""}
                {s.url ? <a href={s.url}>{s.label}</a> : s.label}
              </span>
            ))}
          </p>
        </article>
        <p style={{ marginTop: 16 }}>
          This corner is support and resources — not therapy, diagnosis, or medical
          advice. In crisis: call or text <b>988</b>, or text <b>HOME to 741741</b>.
        </p>
      </section>
    </>
  );
}
