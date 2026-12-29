import Link from "next/link";
import type { Metadata } from "next";
import { storeDoors } from "@/lib/product-groups";
import { DoorArrow, GroupDoorCard } from "@/components/FamilyDoors";

export const metadata: Metadata = {
  title: "The Digital Store — The Prevention Desk",
  alternates: { canonical: "/store" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/store",
    locale: "en_US",
    title: "The Digital Store — The Prevention Desk",
    description:
      "Digital Products behind seven doors — FIREFIGHTER · EMT · HAZMAT · FIRE INSPECTOR · ALL ACCESS · BUNDLES · DEPARTMENT. Inside each door, that group's products laid out.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Digital Store — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Digital Store — The Prevention Desk",
    description:
      "Digital Products behind seven doors — FIREFIGHTER · EMT · HAZMAT · FIRE INSPECTOR · ALL ACCESS · BUNDLES · DEPARTMENT. Inside each door, that group's products laid out.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Digital Store — The Prevention Desk" }],
  },
  description:
    "Digital Products behind seven doors — FIREFIGHTER · EMT · HAZMAT · FIRE INSPECTOR · ALL ACCESS · BUNDLES · DEPARTMENT. Inside each door, that group's products laid out.",
};

/* THE DIGITAL STORE = THE TWELVE GROUP DOORS (Eric's direction,
   Nov 2, 2026: "Products should have doors. Merchandise. One door
   for each store. Digital products. Digital products have the
   doors laid out like they are underneath. Digital products takes
   you to the groups listed below." — final form 07:40 PST: behind
   Digital Products, TWELVE doors; inside each, that group's
   products laid out with purchase links; products surfaces carry
   only products being sold). This page — the standing digital-
   store landing the homepage store box doors to — is the ONE
   groups page: the twelve groups behind nine doors (the two
   family doors folded, Change 1 — see the addendum below),
   labeled as Eric named them, laid out as doors in the same
   card grid the product cards stood in on the old /products
   index. Each group door leads to its group page
   (/store/<group>), where that group's products stand laid out
   with the standing purchase doors their cards always carried.
   The mapping of record is lib/product-groups.ts.
   C-1 STANDS whole: no price figure prints anywhere on this
   page — prices live on /pricing, the cert faces, and checkout.
   Groups with no sellable products today (HazMat Awareness ·
   OPS · Technician) keep their doors with the honest state
   printed on the door itself (Presence Law).

   FAMILY DOORS (Lockdown Change 1, Nov 3, 2026 — Branch 6's
   grouping re-homed): the index folds the twelve groups into
   NINE doors — FIREFIGHTER over FF1 · FF2, HAZMAT over the
   three rungs — and the two family sections stand below the
   grid, laying out the member groups' own doors with the ruled
   family copy (PRODUCT_FAMILIES in lib/product-groups.ts).
   Member routes are unchanged: every /store/<group> page
   stands exactly as it stood. */

export default function StorePage() {
  return (
    /* Estate Conform Wave 2 (Nov 15, 2026): the commerce scope
       (.cmr in globals.css) carries the Station Palette for this
       face — dress only: the seven doors, their targets, and
       the cross-doors stand exactly as built. */
    <div className="cmr">
      <section>
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 14,
            padding: "26px 24px 22px",
          }}
        >
          <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>The Digital Store</h1>
          <p className="lede" style={{ color: "var(--body)", maxWidth: 720 }}>
            Twelve names, seven doors: Firefighter I and II share one family door,
            the three HazMat rungs share one family door, and the three inspector
            desks share one family door. Open a door and that
            group&apos;s products stand laid out, each with its own door to its desk
            or to Pricing.
          </p>
          {/* FL-1 EXTENSION (seat, for Eric — "Do whats needed", Nov 5,
              2026): the founding line of record stands on the store's
              front door too, in the /pricing form, even though this
              page prints no prices — the ticket prices live on the
              shelves behind the doors. */}
          <p style={{ maxWidth: 680, marginTop: 8 }}>
            <b>
              Founding prices — for the founders who join now and grow with us. When
              prices step up, founders keep theirs.
            </b>
          </p>
          <p style={{ maxWidth: 680, marginTop: 12 }}>
            This page is the map, not the shelf ticket: prices live on{" "}
            <Link href="/pricing">Pricing</Link> and on each desk&apos;s own face.
            Merchandise — the gear — is the other store, behind the{" "}
            <Link href="/products">Products</Link> doors.
          </p>
        </div>
      </section>

      {/* THE SEVEN DOORS — the twelve groups with the three families
          folded (Change 1), in the product cards' own grid. A
          group door leads to its group page; a family door leads
          to its family's own doors page (Nov 7, 2026 — the
          families stand behind their doors, their sections no
          longer listed out here). The whole card is the door. */}
      <section className="cmr-band" style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }} aria-label="The seven doors">
        <p className="eyebrow">Digital Products</p>
        <h2 style={{ marginBottom: 20 }}>Pick the group — its products stand behind its door</h2>
        <div className="cards">
          {storeDoors().map((d) =>
            d.type === "family" ? (
              <Link
                key={d.family.slug}
                className="card linkcard"
                href={`/store/${d.family.slug}`}
                style={{ display: "block" }}
              >
                <span className="status">Family door</span>
                <h3 style={{ marginTop: 8 }}>{d.family.label}</h3>
                <p>{d.family.line}</p>
                <p style={{ marginTop: 10 }}>
                  Open the {d.family.label} door <DoorArrow />
                </p>
              </Link>
            ) : (
              <GroupDoorCard key={d.group.slug} group={d.group} />
            ),
          )}
        </div>
      </section>

      {/* THE FAMILY SECTIONS (Branch 6's family doors, re-homed
          onto /store): each family lays out its member groups'
          own doors, with the ruled family copy. The FF-I
          prerequisite line lives in the FIREFIGHTER family ONLY
          — never in the shared cert template, which would print
          it on every cert. The Technician rung is a named coming
          rung: its card renders unlinked — nothing is sold
          behind it. */}
      {/* THE FAMILIES STAND BEHIND THEIR DOORS (Eric, Nov 7,
          2026, 12:12 PST): the family sections that stood here
          — laying out each family's member doors on the index
          itself — moved whole onto the family pages
          (/store/firefighter — /store/hazmat —
          /store/fire-inspector), rendered by
          components/FamilyDoors.tsx. This face keeps only its
          doors; nothing dropped in the move — every lede,
          door, rung, and ruled note stands behind its family's
          door. */}

      {/* THE CROSS-DOORS — the store's sibling surfaces, named so a
          reader who landed on the wrong one is one click from the
          right one: every price in one place (Pricing) · the two
          doors (Products) · the other store (Station Store,
          merchandise). */}
      <section className="cmr-band" style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}>
        <div className="card">
          <span className="status">The other doors</span>
          <h3 style={{ marginTop: 8 }}>Looking for prices, the two doors, or the gear?</h3>
          <p>
            Every price, restated in one place: <Link href="/pricing">Pricing</Link>.
            The two doors — Merchandise and Digital Products:{" "}
            <Link href="/products">Products</Link>. Shirts, hoodies, and gear: the{" "}
            <Link href="/station-store">Station Store</Link> — the merchandise store,
            a different shelf from this one.
          </p>
        </div>
      </section>
    </div>
  );
}
