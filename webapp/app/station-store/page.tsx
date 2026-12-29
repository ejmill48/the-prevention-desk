import Link from "next/link";
import type { Metadata } from "next";
import StoreEntryForm from "@/components/StoreEntryForm";
import { PREP_PICKS, GEAR_PICKS, BUNDLES, type HubPick } from "@/lib/station-store-picks";

export const metadata: Metadata = {
  title: "Station Store — The Prevention Desk",
  alternates: { canonical: "/station-store" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/station-store",
    locale: "en_US",
    title: "Station Store — The Prevention Desk",
    description:
      "Everything the Desk sells — one stop, both shelves: digital exam prep on the Prep Shelf, Desk gear on the Gear Rack.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Station Store — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Station Store — The Prevention Desk",
    description:
      "Everything the Desk sells — one stop, both shelves: digital exam prep on the Prep Shelf, Desk gear on the Gear Rack.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Station Store — The Prevention Desk" }],
  },
  description:
    "Everything the Desk sells — one stop, both shelves: digital exam prep on the Prep Shelf, Desk gear on the Gear Rack.",
};

/**
 * The Station Store hub (Eric's ruling via the Creative Director
 * home, Oct 28, 2026, 23:52 EDT): the homepage Station Store box
 * doors HERE, not straight to the Shopify store — digital and
 * merchandise sit together on this page, with a way onward to
 * the stores. Composition: STATION STORE header · the two shelf
 * doors (The Prep Shelf → /products · The Gear Rack → the
 * Shopify store) · the preview bands (lib/station-store-picks.ts
 * is the ONE picks list both rails key to; a rail renders only
 * when its picks have landed) · the MEMBERSHIP section (PLUS
 * only, a tab to the membership area /membership — Eric's
 * ruling, Oct 29, 2026, 00:08 EDT) · the FIND THE STORES strip.
 * ORDER — v9 SUPERSESSION (concept v9, sha f49297b7…; Eric
 * re-asserted after viewing v8, Oct 29, 2026, 00:16 EDT:
 * "Join the team section needs to move up above the
 * stores"): the served sequence is header · the MEMBERSHIP
 * tab (Join The Team) DIRECTLY UNDER THE HEADER · the
 * shelves · the preview bands (the wear rail) · the FIND
 * THE STORES strip LAST, with nothing after the strip. No
 * store element sits above the membership tab. This
 * supersedes the order in the original charge (shelves →
 * previews → membership → strip) and the 00:11 lock
 * (membership above the strip alone).
 *
 * Standing rules on this page: NO prices print anywhere on the
 * hub (prices restate on /products + /pricing only) · no store
 * phrase (the S-phrase ballot is Eric's open pick; the phrase
 * lives on the homepage box) · NO crew/department door, link,
 * or shelf (routing negative, Eric, Oct 29, 2026, 00:01 EDT —
 * crew and department buyers route through Training Division;
 * the seat's hub crew-door proposal is struck) · NO Training
 * Division membership presence (the membership section is PLUS,
 * the individual membership, only).
 *
 * ETSY LEG — CONFORMED Oct 29, 2026 (CURE-02 rider): the shop
 * name ThePreventionDesk was verified by CD (accepted first
 * attempt in the seat's signed-in opening run, Oct 29, 2026),
 * so the strip's Etsy entry now links the real storefront —
 * https://www.etsy.com/shop/ThePreventionDesk. (It stood as a
 * plain label, no href, while the handle was unverified —
 * never an invented URL.) The link names the verified handle;
 * the shop's public page completes on Eric's Etsy Payments
 * entries, and nothing on this face claims otherwise.
 *
 * FOLLOW-ON — GIFT DOOR + BUNDLES STRIP (Eric's ruling via
 * the seat, Oct 29, 2026, 01:40 EDT: "Approve" — ADD BOTH;
 * composition of record per the CD filing, Eric via the
 * seat, same timestamp): two elements join BELOW the wear
 * rail — the GIFT DOOR first, then the BUNDLES STRIP — and
 * FIND THE STORES stays LAST. The served sequence now runs:
 * header · MEMBERSHIP tab (Join The Team) · shelves ·
 * preview bands (the wear rail) · GIFT DOOR · BUNDLES STRIP
 * · FIND THE STORES. (The App chair's delegated placement —
 * the bundles strip directly after the shelves — was
 * replaced by CD's composition of record before the build
 * landed; no conflict: the chair conforms.)
 * · GIFT DOOR — "Gift-the-Packet" (Idea #52, approved Oct
 *   27, 2026), dooring to the gift surface of record /gift.
 *   Presentation = the Christmas program's approved gift
 *   register (the gift law in the /gift surface's own buyer
 *   language: full price, always · named for one person ·
 *   theirs from birth); NO prices print (the hub rule) and
 *   no discount language appears (the gift law). FENCE (CD,
 *   Oct 29, 2026): CD3-05 / FIRST DUE takes NO gift role in
 *   this door's presentation until the real-customer test
 *   clears — the door carries no FIRST DUE garment and no
 *   flagship art.
 * · BUNDLES STRIP — the ruled consumer bundles by name
 *   (Guides Bundle · Systems Bundle · Career Track;
 *   lib/station-store-picks.ts BUNDLES), each dooring onward
 *   to /pricing by the door grammar of record. NO prices.
 *   Crew/department ordering stays routed through Training
 *   Division — the struck limb stays struck, and the
 *   standing negatives re-verify on the served page.
 *
 * FOLLOW-ON — ENTRY FORM OF RECORD (Eric's final correction,
 * Oct 29, 2026, 20:42 PDT; Products Turn): the hub's ENTRY
 * presentation carries the ruled form — DIGITAL PRODUCTS a
 * LINK · MERCHANDISE a LINK · MENTAL HEALTH DEBRIEFING the
 * special BOX (components/StoreEntryForm) — seated in the
 * shelves' slot. The shelf cards (box + button) retire as
 * the entry form; the links keep the shelves' standing
 * targets (/products · the Shopify store). The composition
 * is NOT restructured: header · Join The Team · entry form
 * · the wear rail · GIFT DOOR · BUNDLES STRIP · FIND THE
 * STORES last, and no store element sits above the
 * membership tab.
 */

const SHOPIFY = "https://shop.thepreventiondesk.com";
const ETSY = "https://www.etsy.com/shop/ThePreventionDesk";

/** One preview band, keyed to its picks list. Renders NOTHING
 *  when the list is empty — an unfilled rail leaves no trace on
 *  the page (no placeholder cards). Designs/covers show whole:
 *  contain-fit, never cover-cropped. */
function PreviewBand({
  title,
  picks,
  external,
}: {
  title: string;
  picks: HubPick[];
  external?: boolean;
}) {
  if (picks.length === 0) return null;
  return (
    <section className="cmr-band" style={{ paddingTop: 36 }} aria-label={title}>
      <p className="eyebrow">{title}</p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 18,
          marginTop: 14,
        }}
      >
        {picks.map((pick) => {
          const inner = (
            <>
              <span
                style={{
                  display: "block",
                  background: "#101216",
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                  aspectRatio: "1 / 1",
                  overflow: "hidden",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- pick covers/designs of record, display duty */}
                <img
                  src={pick.image}
                  alt={pick.name}
                  loading="lazy"
                  decoding="async"
                  style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
                />
              </span>
              <span style={{ display: "block", marginTop: 10, fontWeight: 700 }}>{pick.name}</span>
              {pick.caption && (
                <span style={{ display: "block", marginTop: 2, color: "var(--slate)" }}>
                  {pick.caption}
                </span>
              )}
            </>
          );
          const style = { textDecoration: "none", color: "inherit" } as const;
          return external ? (
            <a key={pick.name} href={pick.href} style={style}>
              {inner}
            </a>
          ) : (
            <Link key={pick.name} href={pick.href} style={style}>
              {inner}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default function StationStorePage() {
  return (
    /* Estate Conform Wave 2 (Nov 15, 2026): the commerce scope
       (.cmr in globals.css) carries the Station Palette for this
       face — dress only: the composition of record (header ·
       Join The Team · entry form · rails · gift door · bundles
       · Find the Stores last) and every door stand as built. */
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
          <div style={{ display: "flex", alignItems: "center", gap: 26, flexWrap: "wrap" }}>
            {/* THE STATION BELL crowns this header (CD's
                Placement Filing, Nov 8, 2026, on Eric's word at
                his sight of the homepage — "Lets move this
                picture somewhere else"): the GEN-12 station bell
                plate (g12-04-station-bell, portrait), the brand's
                one lettered lockup, seats at the header's left as
                storefront signage — the station's own instrument
                over the station's store — with the header text at
                its right. It moved here from the homepage's
                closing band in the gift-set build; the 84px badge
                that stood in this seat retires from it (the badge
                of record serves on across the estate). The same
                mechanical WebP ladder the ScenicBand serves. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- the bell plate, header duty */}
            <img
              src="/brand/gen12/g12-04-station-bell-1024.webp"
              srcSet="/brand/gen12/g12-04-station-bell-400.webp 400w, /brand/gen12/g12-04-station-bell-640.webp 640w, /brand/gen12/g12-04-station-bell-1024.webp 1024w"
              sizes="(max-width: 560px) 78vw, 320px"
              alt="A polished brass station bell on a black iron wall bracket, lettered The Prevention Desk in an arc above and Go Train beneath."
              style={{ width: "min(320px, 78vw)", height: "auto", borderRadius: 12, flex: "none" }}
              loading="lazy"
              decoding="async"
            />
            <div>
              <h1 style={{ fontSize: "2.4rem", marginBottom: 6 }}>Station Store</h1>
              <p className="lede" style={{ color: "var(--body)", maxWidth: 640, margin: 0 }}>
                Everything the Desk sells — one stop, both shelves.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MEMBERSHIP — PLUS only (seat relays, Oct 29, 2026,
          00:03–00:09 EDT): purchasing a membership belongs on
          this hub, and the membership is PLUS — the individual
          membership, sold in locked terms (one payment per
          term, no auto-renew). GOVERNING FORM = CONCEPT v6
          (sha b2d628ae…): a raised MEMBERSHIP TAB over the
          band — tab label MEMBERSHIP · head "Join The Team"
          (Eric's phrase of record) · action "Enter the
          Membership Area →" dooring to /membership, the
          membership area's route of record · the TD boundary
          line printed ON THE ELEMENT verbatim: "Departments:
          Training Division membership runs through Training
          Division." (a printed routing line, not a TD door or
          presence; no crew/department door exists on this
          hub) · no prices. The v4 card form ("See PLUS →" to
          /pricing) is SUPERSEDED and its divergence from
          Eric's 00:08 ruling is CONFORMED/CLOSED by v6
          supersession (CD confirmation, Oct 29, 2026): v6
          embodies the ruling — the purchase completes IN the
          membership area, where PLUS is explained and sold on
          its own page of record. */}
      <section className="cmr-band" style={{ paddingTop: 36 }} aria-label="Membership">
        {/* The raised MEMBERSHIP TAB (concept v6, sha b2d628ae…):
            a tab labeled MEMBERSHIP raised over the band; the
            band carries the head, the action, and the boundary
            line. */}
        <div
          style={{
            display: "inline-block",
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderBottom: "none",
            borderLeft: "6px solid var(--ember)",
            borderRadius: "12px 12px 0 0",
            padding: "10px 22px 8px",
            position: "relative",
            zIndex: 1,
          }}
        >
          <span className="status" style={{ color: "var(--ember)", fontWeight: 700 }}>
            MEMBERSHIP
          </span>
        </div>
        <div
          className="card"
          style={{ borderRadius: "0 14px 14px 14px", marginTop: -1 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 22,
              flexWrap: "wrap",
            }}
          >
            <h2 style={{ margin: 0 }}>Join The Team</h2>
            <Link
              href="/membership"
              style={{ color: "var(--ember)", fontWeight: 700, textDecoration: "none" }}
            >
              Enter the Membership Area →
            </Link>
          </div>
          <p style={{ marginTop: 10, maxWidth: 640 }}>
            Membership has its own area — PLUS explained, what it carries, and the
            sign-up, all in one place.
          </p>
          <p
            style={{
              marginTop: 14,
              marginBottom: 0,
              textAlign: "right",
              color: "var(--slate)",
              fontSize: "0.9rem",
            }}
          >
            Departments: Training Division membership runs through Training Division.
          </p>
        </div>
      </section>

      {/* THE SHELVES' SLOT — ENTRY FORM OF RECORD (Eric's
          final correction, Oct 29, 2026, 20:42 PDT; header
          note carries the follow-on): the hub's entry
          presentation is the ruled form (components/
          StoreEntryForm) — DIGITAL PRODUCTS a LINK to
          /products (the Prep Shelf's standing target, its
          copy carried as the link's line), MERCHANDISE a
          LINK to the Shopify store (the Gear Rack's standing
          target, its copy likewise), MENTAL HEALTH
          DEBRIEFING the special BOX. The shelf cards retire
          as the entry form; the composition stands (this
          slot sits below Join The Team, above the wear
          rail). NO prices — the hub rule. */}
      <section className="cmr-band" style={{ paddingTop: 36 }} aria-label="Ways in">
        <StoreEntryForm
          digitalHref="/products"
          digitalLine="Packets, practice, and PLUS — exam prep that teaches the why, worked and cited to the book. Plus the Sprint, the Diagnostic, and All-Access."
          merchandiseHref={SHOPIFY}
          merchandiseLine="Tees, hoodies, headwear, and more — the mark on what you wear to work. Desk gear, drawn at the standard and printed to order."
        />
      </section>

      {/* The Prep Shelf's previews — seated of record (Money's
          picks, lib/station-store-picks.ts). */}
      <PreviewBand title="From the Prep Shelf" picks={PREP_PICKS} />

      {/* The Gear Rack's previews — the band of concept v5
          ("FROM THE GEAR RACK — THE WEAR"), WEAR ONLY (seat
          relay, Oct 29, 2026, 00:06 EDT): previews of what can
          be bought — designs on garments; bare marks and
          plates never seat. Seated of record: FIRST DUE (the
          crewneck) · THE STANDARD — FLEECE · WEE WOO (the
          far-right tile: settled as WEE WOO by the seat's
          correction, Oct 29, 2026 — EMT-1/v7 preserved as
          superseded — seated via lib/station-store-picks.ts;
          its art is the PHOTOGRAPHIC mockup under concept
          v10 (DECIDED UNDER MANDATE at the seat), the flat
          owner-upload crop of v8 stood down). Rail of record
          complete: three garments. */}
      <PreviewBand title="From the Gear Rack — The Wear" picks={GEAR_PICKS} external />

      {/* GIFT DOOR — "Gift-the-Packet" (Idea #52; Eric's
          ruling via the seat, Oct 29, 2026, 01:40 EDT: ADD
          BOTH — composition of record per CD seats it below
          the wear rail, first of the two new elements). Doors
          to the gift surface of record, /gift — the built
          gifting mechanics (full price · recipient-named ·
          born in the recipient's account · no transfer).
          Presentation = the Christmas program's approved
          gift register: the gift law in the /gift surface's
          own buyer language (its §1C faces are
          sight-approved). NO prices (the hub rule) · no
          discount language (the gift law). FENCE (CD, Oct
          29, 2026): CD3-05 / FIRST DUE takes NO gift role in
          this door's presentation until the real-customer
          test clears — the door carries no FIRST DUE garment
          and no flagship art; it presents by name and law
          only. */}
      <section className="cmr-band" style={{ paddingTop: 36 }} aria-label="Gift-the-Packet">
        <p className="eyebrow">Gift-the-Packet</p>
        <article className="card" style={{ marginTop: 14 }}>
          <span className="status" style={{ color: "var(--ember)" }}>Gifting</span>
          <h3 style={{ marginTop: 8 }}>Give it to the next firefighter</h3>
          <p>
            Know someone studying for the same exam you just passed — or the one
            you&apos;re about to? Give them the packet: a Study Guide, the Career
            Track, the All-Access Pass — any packet on the shelf. A gift here is
            simple, and it stays simple: full price, always · named for one
            person · born in their account, and theirs from birth.
          </p>
          <p style={{ marginTop: 16 }}>
            <Link className="btn" href="/gift">
              Give a Gift →
            </Link>
          </p>
        </article>
      </section>

      {/* BUNDLES STRIP — the ruled consumer bundles by name
          (Eric's ruling via the seat, Oct 29, 2026, 01:40
          EDT: ADD BOTH; CD's composition of record seats the
          strip below the wear rail, after the gift door,
          before FIND THE STORES). The strip's list of record
          is lib/station-store-picks.ts (BUNDLES); each bundle
          doors onward to /pricing by the door grammar of
          record (/products doorFor — a product carrying no
          cert doors to /pricing, the All-Access preview's own
          door). NO prices — the hub rule binds the strip
          absolutely. Crew/department ordering is NOT here:
          it routes through Training Division (the struck
          limb stays struck). */}
      <section className="cmr-band" style={{ paddingTop: 36 }} aria-label="Bundles">
        <p className="eyebrow">The Bundles</p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 18,
            marginTop: 14,
          }}
        >
          {BUNDLES.map((bundle) => (
            <article key={bundle.name} className="card">
              <h3 style={{ marginTop: 0 }}>{bundle.name}</h3>
              <p>{bundle.scope}</p>
              <p style={{ marginTop: 10 }}>
                <Link href={bundle.href}>See it on Pricing →</Link>
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="cmr-band" style={{ paddingTop: 36 }} aria-label="Find the stores">
        <p className="eyebrow">Find the stores</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 12 }}>
          <Link
            href="/products"
            style={{
              border: "1px solid var(--line)",
              borderRadius: 999,
              padding: "10px 18px",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            The Prevention Desk — digital, on the site
          </Link>
          <a
            href={SHOPIFY}
            style={{
              border: "1px solid var(--line)",
              borderRadius: 999,
              padding: "10px 18px",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            Shopify — shop.thepreventiondesk.com
          </a>
          {/* Etsy — the verified storefront (see header note):
              the handle was supplied and verified Oct 29, 2026,
              so the entry links it, in the strip's pill form. */}
          <a
            href={ETSY}
            style={{
              border: "1px solid var(--line)",
              borderRadius: 999,
              padding: "10px 18px",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            Etsy — the gear rack, second shelf
          </a>
        </div>
      </section>
    </div>
  );
}
