import type { Metadata } from "next";
import PrintButton from "@/components/PrintButton";
import { POSTERS, POSTER_BRAND_LINE } from "@/lib/posters";

export const metadata: Metadata = {
  title: "Big Numbers Posters — The Prevention Desk",
  alternates: { canonical: "/library/posters" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/library/posters",
    locale: "en_US",
    title: "Big Numbers Posters — The Prevention Desk",
    description: "Printable one-page fire code number posters from The Prevention Desk — the numbers inspectors quote daily and candidates miss on exams. Free for members.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Big Numbers Posters — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Big Numbers Posters — The Prevention Desk",
    description: "Printable one-page fire code number posters from The Prevention Desk — the numbers inspectors quote daily and candidates miss on exams. Free for members.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Big Numbers Posters — The Prevention Desk" }],
  },
  description:
    "Printable one-page fire code number posters from The Prevention Desk — the numbers inspectors quote daily and candidates miss on exams. Free for members.",
};

/**
 * Big Numbers Posters — folded from the baked site page
 * files/site/posters.html (Site-Tree Migration build pass, Oct 21,
 * 2026; inventory §4, the posters MIGRATE item; destination: this
 * Library-family route, named in the migration build record). The
 * poster set is lib/posters.ts, transcribed verbatim from the
 * composed page. The composed page served the posters openly as
 * free-for-members content; the fold preserves that shape — no paid
 * content rides this item (inventory hazard note).
 */
export default function PostersPage() {
  return (
    <section>
      <p className="eyebrow">Library · Free for members</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>Big Numbers Posters — free for members</h1>
      <p className="lede" style={{ maxWidth: 680, marginBottom: 18 }}>
        The numbers inspectors quote daily and candidates miss on exams — one page each, made to
        be printed and taped above a desk. Free with a Desk List account. Always verify against
        your adopted code edition.
      </p>
      <PrintButton />

      {POSTERS.map((poster) => (
        <div
          key={poster.title}
          className="card"
          style={{ margin: "22px 0", pageBreakAfter: "always" }}
        >
          <h2 className="card-heading" style={{ marginTop: 0 }}>{poster.title}</h2>
          <div style={{ overflowX: "auto" }} role="region" aria-label={poster.title} tabIndex={0}>
            <table className="mig-table">
              <caption className="sr-only">{poster.title}</caption>
              <tbody>
                {poster.rows.map((row) => (
                  <tr key={row.term}>
                    <th scope="row" style={{ fontWeight: 700, whiteSpace: "nowrap" }}>{row.term}</th>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ color: "var(--slate)", fontSize: 13, marginTop: 10 }}>{poster.footnote}</p>
          <p style={{ fontWeight: 700, color: "var(--ember-lit, #f0765b)", marginBottom: 0 }}>
            {POSTER_BRAND_LINE}
          </p>
        </div>
      ))}
    </section>
  );
}
