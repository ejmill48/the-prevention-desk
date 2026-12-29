import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products — The Prevention Desk",
  alternates: { canonical: "/products" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/products",
    locale: "en_US",
    title: "Products — The Prevention Desk",
    description: "Two stores, two doors: Merchandise at the Station Store, and Digital Products — every study guide, exam system, bundle, and term the Desk sells, in twelve groups behind seven doors.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Products — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Products — The Prevention Desk",
    description: "Two stores, two doors: Merchandise at the Station Store, and Digital Products — every study guide, exam system, bundle, and term the Desk sells, in twelve groups behind seven doors.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Products — The Prevention Desk" }],
  },
  description:
    "Two stores, two doors: Merchandise at the Station Store, and Digital Products — every study guide, exam system, bundle, and term the Desk sells, in twelve groups behind seven doors.",
};

/* PRODUCTS = TWO DOORS (Eric's direction, Nov 2, 2026, verbatim:
   "Products should have doors. Merchandise. One door for each
   store. Digital products. Digital products have the doors laid
   out like they are underneath. Digital products takes you to
   the groups listed below." — final form 07:40 PST): this page
   carries exactly TWO DOORS and nothing else as its content —
   MERCHANDISE, one door for the store, to the Station Store ·
   DIGITAL PRODUCTS, one door to the groups page (/store), where
   the twelve groups stand behind nine doors, and each group's
   products stand laid out behind its own door (/store/<group>). No product
   grid, product card, or product section sits on this page.
   The shelf this page used to restate shelf-by-shelf stands
   whole behind the Digital Products door — every product
   reachable before is reachable there, proven product by
   product in the build record's Presence census. C-1 stands:
   no price figure prints on this page; prices live on /pricing,
   the cert faces, and checkout. The Mental Health Debriefing
   card is absent from this page (Eric's 07:29 PST form: the
   name's home is the Debriefing door at the bottom of the
   homepage). The free tools that stood mixed into this page
   moved behind the homepage's TEST YOUR KNOWLEDGE door the same
   day — they are not products and stand in no group. */

export default function ProductsPage() {
  return (
    <>
      <section>
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 14,
            padding: "26px 24px 22px",
          }}
        >
          <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>Products</h1>
          <p className="lede" style={{ color: "var(--body)", maxWidth: 720 }}>
            Two stores, one door each. Merchandise — the gear — stands at the Station
            Store. Digital Products — every packet, bundle, and term the Desk sells —
            stands behind its own door, organized into twelve groups.
          </p>
        </div>
      </section>

      {/* THE TWO DOORS — the homepage store box's grammar (art
          panel → title → one-line descriptor → destination foot;
          the whole tile is the link; Door Standard anatomy). */}
      <section aria-label="The two stores" style={{ paddingTop: 26, display: "grid", gap: 18 }}>
        <Link className="storebox" href="/station-store">
          <span className="storebox-art">
            {/* eslint-disable-next-line @next/next/no-img-element -- the Station Store's own product shot, the secondary door's art of record for this store */}
            <img
              src="/brand/station-store/first-due-crewneck.png"
              alt="The First-Due crewneck sweatshirt from the Station Store."
              loading="lazy"
              decoding="async"
            />
          </span>
          <span className="storebox-body">
            <span className="storebox-title">Merchandise</span>
            <span className="storebox-desc">
              Tees, hoodies, headwear, and gear — the Desk&apos;s mark on what you wear,
              at the Station Store, the merchandise store.
            </span>
          </span>
          <span className="storebox-foot">
            Enter the Station Store{" "}
            <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true" focusable="false">
              <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
            </svg>
          </span>
        </Link>

        <Link className="storebox" href="/store">
          <span className="storebox-art">
            <picture>
              <source
                type="image/webp"
                srcSet="/brand/master-emblem-480.webp 480w, /brand/master-emblem-768.webp 768w, /brand/master-emblem.webp 1124w"
                sizes="120px"
              />
              {/* The master emblem as a plain img inside picture —
                  the homepage store box's own form (no next/image
                  on brand masters). */}
              <img
                src="/brand/master-emblem.png"
                alt="Master emblem — The Prevention Desk"
                loading="lazy"
                decoding="async"
              />
            </picture>
          </span>
          <span className="storebox-body">
            <span className="storebox-title">Digital Products</span>
            <span className="storebox-desc">
              Study guides, exam systems, and bundles — every digital product
              the Desk sells, in twelve groups behind seven doors: one door for each
              family and certification, and one each for All Access, Bundles, and
              Departments.
            </span>
          </span>
          <span className="storebox-foot">
            Enter the Digital Store{" "}
            <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true" focusable="false">
              <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
            </svg>
          </span>
        </Link>
      </section>
    </>
  );
}
