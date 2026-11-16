import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS, isCfiSaleFenced, productBySlug } from "@/lib/products";
import { ladderRung } from "@/lib/entitlements";
import CertCover, { coverFor } from "@/components/CertCover";
import { addressLineFor, includesLineFor, RENT_LINE } from "@/lib/includes-lines";
import { ALL_ACCESS_PACKET_SLUGS } from "@/lib/library";
import { INTRO_LINE_FEE, introComponentInAllAccess } from "@/lib/intro-line";
import { bankShortFor, keyingFor } from "@/lib/desk-facts";
import { SPRINT_SEAT_LINE } from "@/lib/sprint-seat";
import { TD_MEMBER_SEAT_LINE } from "@/lib/td-member-seat";
import { READINESS_LIMITS_LINE } from "@/lib/readiness-limits";
import type { Product, ProductKind } from "@/lib/types";
import { Suspense } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { GATE_COOKIE } from "@/lib/gate";

export const metadata: Metadata = {
  title: "Pricing — The Prevention Desk",
  alternates: { canonical: "/pricing" },
  description:
    "The Prevention Desk's prices: exam-prep packets, bundles, PLUS membership, crew packs, and department plans — founding prices.",
};

/**
 * Public pricing (legal carve-out, Eric's Paddle-verification ruling,
 * Oct 25, 2026 — a narrow N-05 amendment of record): this page is a
 * verification surface, public ahead of gate-off so a payment
 * processor can verify the Desk's pricing. Prices render from
 * lib/products.ts — the catalog of record — so this page cannot drift
 * from the ruled prices. The founding-pricing line binds every public
 * price, this page included. No checkout lives here; the store opens
 * at launch.
 */
const SECTIONS: { kind: SectionKind; heading: string; note?: string; door: string }[] = [
  // The packages (Eric's bundle-first structure ruling, seat,
  // Nov 9, 2026, 17:22 PST; build order 17:24 PST): the shelf
  // leads with its packages — one door per track family, one
  // number on the door — ahead of the bundles and the singles.
  // The kind is the bundles' own: the section filter below
  // admits exactly the package rows (see PACKAGES below), so the
  // bundles section never double-prints them.
  { kind: "package", heading: "Packages", door: "One package per track — the track's Study Guide and Exam System as one purchase.", note: "One package per track — the track's Study Guide and Exam System as one purchase. The singles stand behind each package door, below." },
  { kind: "bundle", heading: "Bundles", door: "The fixed bundles that span desks — the Track box first, then the Systems Bundle, then the Guides Bundle.", note: "The fixed bundles that span desks — the Track box first, then the Systems Bundle, then the Guides Bundle." },
  { kind: "packet", heading: "Exam packets", door: "The Study Guide and the Exam System for every track." },
  // The intro line (Pathway Simplification Items 2–6; the fee
  // ruled Nov 4, 2026 — $29 per track, whole line): the Learn
  // step's teaching line restates here like every shelf price,
  // one card per track beside the packets it teaches toward. The
  // note carries the B-1 shape in one breath — where the line is
  // free, what the fee is outside, and where the fee goes.
  {
    kind: "intro-line",
    heading: "The intro line",
    door: "The Learn step, one line per track: every intro class on the track for one $29 fee.",
    note: "The Learn step, one line per track: every intro class on the track for one $29 fee — free inside All-Access and the Training Division membership, and the fee credits in full toward the same track's Study Guide or Exam System.",
  },
  { kind: "plus_term", heading: "Prevention Desk PLUS", door: "One payment per term — no auto-renewal.", note: "One payment per term — no auto-renewal." },
  // B-4 conform (Oct 29, 2026): the Training Division membership
  // restates here — C-1 Form A makes this page the ONE full
  // restatement, and a ruled public offer ($199/yr) absent here
  // was a completeness gap in the one place completeness is the
  // law (Lane 3's B-4 bucket; Money's recommendation). The price
  // and the composition lift from the catalog of record; the note
  // is the catalog blurb's own payment sentence. It seats beside
  // PLUS, the term it contains. Added under C-1 with Money's
  // recommendation cited; it reverts in one hunk if the seat
  // holds otherwise.
  {
    kind: "td_membership",
    heading: "Training Division Membership",
    door: "One payment of $199 for a full year — no auto-renewal.",
    note: "One payment of $199 for a full year — no auto-renewal.",
  },
  { kind: "crew", heading: "Crew packs", door: "Exam System seats for your crew — one named person per seat, assigned by you." },
  { kind: "sprint", heading: "Sprint Challenge", door: "Quarterly cohort seats — waitlist.", note: "Quarterly cohort seats — waitlist." },
  { kind: "tool", heading: "Tools", door: "The Background Packet Builder — a career tool that stands on its own." },
  // Reading Smoke (ruled Oct 31, 2026): the training-module
  // family restates here like every shelf price — the module's
  // one number on its own card, the family's boundary in the
  // note (beside All-Access, never inside it). Its department
  // facilitated form is not a catalog row: it seats as a
  // constant on the Departments section below, in that
  // section's own form.
  {
    kind: "module",
    heading: "Training modules",
    door: "Interactive trainers — their own family beside the packets; not part of All-Access.",
    note: "Interactive trainers — their own family beside the packets; not part of All-Access.",
  },
  // Pricing Simplification Move 5 (Oct 28, 2026): the Retake Reset
  // gains its card here — its price prints where its buyers can find
  // it, both figures (the card render below carries the owner line).
  { kind: "retake-reset", heading: "Retake Reset", door: "The readout, the diagnosis, and the plan for a packet you already own." },
  // The Gauge (adopted Oct 29, 2026): the $29 diagnostic door per
  // exam track restates here like every shelf price. Its completion
  // rung never prints on this page — the section filter below drops
  // every "upgrade" slug (Move 2: owner prices live on owner
  // surfaces), so the $70 completion figure stands on the Gauge
  // face's owner card and the rung's own cards, nowhere public.
  {
    kind: "gauge",
    heading: "The Gauge — a diagnostic door per exam track",
    door: "Fifty timed questions drawn from the track's live bank, an automated score report mapped to the exam's domains, and the track's study map.",
    note: "Fifty timed questions drawn from the track's live bank, an automated score report mapped to the exam's domains, and the track's study map. Self-serve end to end, no SME time.",
  },
  // The add-on row (the same ruling): Fire Officer I and
  // Driver/Operator stand as individual add-ons BESIDE the
  // packages, never inside them — presented by the custom block
  // below the sections, in this position.
  { kind: "addon", heading: "Add-ons", door: "Fire Officer I and Driver/Operator — individual add-ons beside the packages, never inside one." },
];

type SectionKind = ProductKind | "package" | "addon";

/**
 * The bundle composition statement (Pathway Simplification, Nov 4,
 * 2026 — Q-A YES under PLI's three conditions): a bundle prints as
 * a named shortcut — its components NAMED, bought together at the
 * charged price, against the straight sum at today's prices,
 * computed at print time from the catalog of record (never a
 * stored figure, never struck through, never a compare-at form off
 * this page). Prints only where a straight sum stands above the
 * charged price. All-Access states the conferred sum of the day
 * (Money's facts call): the twelve packets conferring since the
 * CFI flip (Nov 9, 2026), at their catalog prices. Since the fee
 * ruling (Nov 4, 2026) the All-Access statement also carries
 * Item 6's intro-line component — the line at its $29 straight
 * price inside the pass, per conferred track — computed in the
 * branch below from the catalog at print time.
 */
function compositionLineFor(p: Product): string | null {
  if (p.kind !== "bundle" || !p.list || p.list <= p.price) return null;
  if (p.slug === "all-access") {
    // Item 6 at the fee of record (Nov 4, 2026): the printed sum is
    // the CONFERRED sum PLUS the intro line's component — the line
    // at its straight price inside the pass (the fee, $29 PER
    // TRACK, whole line) counted once per conferred TRACK, the
    // tracks taken from the All-Access confer set at this pin
    // (lib/library ALL_ACCESS_PACKET_SLUGS: twelve packets across
    // SIX tracks since the CFI flip, Nov 9, 2026). The figure
    // COMPUTES here from the catalog — the conferred packets' own
    // prices summed at print, the distinct conferred tracks counted
    // from the same set, the component from the seam
    // (lib/intro-line) — never a stored figure; the catalog's
    // `list` carries the same total for the pass's other readers,
    // and the build smoke binds the two equal. (Multiplier cure,
    // Nov 4, 2026 — Money's verification: the ruling's unit is the
    // track; sums re-struck Nov 8, 2026 on the $109 companion-track
    // basis, Money's re-issued table: $1,182.)
    const conferredSlugs = ALL_ACCESS_PACKET_SLUGS;
    const packetSum = conferredSlugs.reduce(
      (sum, slug) => sum + (productBySlug(slug)?.price ?? 0),
      0,
    );
    const conferredTracks = new Set(
      conferredSlugs
        .map((slug) => productBySlug(slug)?.cert)
        .filter((cert) => cert !== undefined),
    );
    const total = packetSum + introComponentInAllAccess(conferredTracks.size);
    return (
      `All-Access Pass: every Study Guide and every Exam System — the Firefighter I, ` +
      `Firefighter II, Fire Inspector I, Fire Inspector II, EMT, and NFPA CFI packets ` +
      `confer at purchase — and the intro line on every track, at its ` +
      `$${INTRO_LINE_FEE} straight price inside the pass — ` +
      `bought together — $${p.price} ` +
      `(separately $${total} at today's prices)`
    );
  }
  // The packages (Nov 9, 2026): a package's statement names its
  // pair plainly — the charged price against the pair's own
  // packet prices, computed here like every statement on this
  // face. The Career Track price of record stands above the
  // pair's sum on both tracks by Eric's ruling; no discount is
  // claimed or implied — the statement names components and the
  // one price only.
  if (p.slug === "ff1-package" || p.slug === "emt-package") {
    const cert = p.cert;
    const guide = PRODUCTS.find((x) => x.slug === `${cert}-guide`);
    const system = PRODUCTS.find((x) => x.slug === `${cert}-system`);
    if (!guide || !system) return null;
    return `${p.name.split(" — ")[0]}: the Study Guide + Flashcards and the Exam System, bought together — $${p.price}`;
  }
  const shortName = p.name.split(" — ")[0];
  if (p.slug === "emt-voucher-bundle") {
    // C7 presentation conform (Nov 4, 2026 — Money's presentation
    // note, verified at the seat): the $104 NREMT exam fee is a
    // voucher-value disclosure, never a Desk price, and must not
    // present as one. This bundle's straight sum ($272) is the
    // Guide + the System + NREMT's fee — printing it as a
    // "separately" sum would price NREMT's fee as a component of
    // the Desk's own prices. So this bundle's statement names its
    // components, frames the fee as the fee, and prints its one
    // price — no separately sum. (Q-A's named-shortcut form holds:
    // the components are named and the charged price stands plain;
    // the sum is what goes.)
    return (
      `${shortName}: the Study Guide + Flashcards and the Exam System, plus the ` +
      `NREMT exam voucher — the $104 exam fee, prepaid — bought together — $${p.price}`
    );
  }
  return `${shortName}: ${p.includes.join(" + ")}, bought together — $${p.price} (separately $${p.list} at today's prices)`;
}

/**
 * Hour 297 conform §2 (CD draft + PLI retention verification,
 * Nov 10, 2026): the family's one "does not buy" line — the
 * plain-words negative of facts the catalog already states,
 * printed in the includes line's own size (.fine), seated
 * directly under the includes line on every card the draft
 * names. One line per family; the slug sets are the draft's
 * own, and the packet families key on the slug's packet role
 * across both code-year editions (`*-guide` / `*-system` and
 * their `-2024` forms — the owner rungs, `*-guide-upgrade*` and
 * `*-system-upgrade*`, are not named by the draft and take no
 * line). Cards the draft does not name return null — the ICC
 * package door (§3's labelled blank governs it) and the
 * figure-free doors among them. The gated EMT shirt bundles
 * carry their line here so it seats the day their gate opens;
 * today the section filter drops those rows whole. The three
 * Departments constants are page constants, not catalog rows;
 * their §2 lines seat in that section's own render below.
 */
function doesNotBuyLineFor(p: Product): string | null {
  const s = p.slug;
  if (s === "ff1-package" || s === "emt-package")
    return "Does not buy PLUS or the Training Division membership — this package is the track's two packets, owned outright.";
  if (s === "hazmat-package")
    return "Does not buy HazMat Technician today — Technician joins the package when its packet seats; the package sells from that day.";
  if (s === "guides-bundle" || s === "guides-bundle-2024")
    return "Does not buy any Exam System — this bundle is the two Guides only.";
  if (s === "systems-bundle" || s === "systems-bundle-2024")
    return "Does not buy any Study Guide — this bundle is the two Systems only.";
  if (s === "career-track" || s === "career-track-2024")
    return "Does not buy the Firefighter, EMT, or CFI packets — this box is the two inspector desks.";
  if (s === "all-access")
    return "Does not buy the training modules (Reading Smoke · Read the Door), department seats, or the Training Division membership.";
  if (s === "fi2-exam-room-kit" || s === "ff1-exam-room-kit")
    return "Does not buy All-Access or any other desk — one desk deep.";
  if (s === "emt-voucher-bundle")
    return "Does not buy the training modules or PLUS. The voucher prepays NREMT's exam fee — it is the fee, not a result.";
  if (
    s === "emt-material-tee-bundle" ||
    s === "emt-material-crew-bundle" ||
    s === "emt-full-boat-bundle"
  )
    return "Does not buy shipping or a size step — the code covers the garment's shelf price; any step and the shipping are yours at the store checkout.";
  if (s === "gethired-run-pack")
    return "Does not buy an exam packet — this is a career tool. The token's review is the Automated rubric review, not a person's read.";
  if (s === "background-packet-builder")
    return "Does not buy an exam packet — this is a career tool.";
  if (s === "sprint")
    return "Does not buy a packet, and no 1:1 review — the Sprint is self-serve whole.";
  if (s === "retake-reset")
    return "Does not buy a packet — the Reset serves a packet you already own: the readout, the diagnosis, the plan, the drills.";
  if (p.kind === "packet" && /-guide(-2024)?$/.test(s))
    return "Does not buy the Exam System — the question bank, the practice exams, and readiness verdict are the System's.";
  if (p.kind === "packet" && /-system(-2024)?$/.test(s))
    return "Does not buy the Study Guide — the domain-by-domain teaching text and flashcards are the Guide's.";
  if (p.kind === "intro-line")
    return "Does not buy the Guide or the System — this is the track's teaching line only; its fee credits toward them in full.";
  if (p.kind === "plus_term")
    return "Does not buy any packet outright — PLUS is access for the term, and when the term ends, the access ends.";
  if (p.kind === "td_membership")
    return "Does not buy any exam packet — packets live on the ladder, not inside this membership.";
  if (p.kind === "crew")
    return "Does not buy a seat for anyone off the roster — one named person per seat, assigned by you.";
  if (p.kind === "module")
    return "Does not buy a packet or a certification — this is a trainer, yours outright.";
  if (p.kind === "gauge")
    return "Does not buy the study packet or the completion rung — the Gauge is the diagnostic only.";
  return null;
}


/** The shelf's package rows, by slug (Eric's structure ruling,
 *  Nov 9, 2026): the priced packages print as cards in the
 *  Packages section; the ICC and HazMat packages print as doors
 *  in the same section. Eric's price tap landed Nov 9, 2026,
 *  17:26 PST — $249 each — filled Nov 10, 2026: the ICC row
 *  stands ungated at $249 in the catalog (its door here prints
 *  the figure from the catalog at print time — completeness
 *  conform, Nov 11, 2026), and the HazMat row carries
 *  $249 under its gate still — the Technician condition — with
 *  its door printing the figure and Technician named as
 *  included when it seats (lib/products.ts). */
const PACKAGES: { slug: string; slot?: boolean; href?: string }[] = [
  { slug: "ff1-package" },
  { slug: "emt-package" },
  { slug: "icc-package", slot: true, href: "/store/bundles" },
  { slug: "hazmat-package", slot: true, href: "/cert/hazmat" },
];

/**
 * Move 2's exclusion, keyed on the rung ROLE (filter-form cure,
 * Nov 11, 2026): a product is an owner rung when its slug's
 * edition-free base form stands in the entitlements ladder
 * (LADDER_RUNGS, read through ladderRung — the single statement
 * the buy and grant fences read). The 2024 twins end in
 * "-2024", not "upgrade", so the old suffix test let
 * fi1-system-upgrade-2024, fi2-system-upgrade-2024, and
 * fi2-guide-upgrade-2024 print on this public face; keying on
 * the role catches every edition year by construction.
 */
function isOwnerRung(p: Product): boolean {
  return ladderRung(p.slug.replace(/-\d{4}$/, "")) !== null;
}

function PricingPageFace() {
  // SS-012 (Nov 4, 2026): the first card on this face whose
  // includes line states the readiness measures half (an Exam
  // System's SYSTEM_LINE or a PLUS term's PLUS_LINE, in this
  // page's own card order, through the same filter the sections
  // render by) carries the readiness-limits line beside its
  // includes line — one placement per face, adjacent to the
  // verdict's first mention (QA placement census, Nov 4, 2026).
  const firstStatingSlug = SECTIONS.flatMap(({ kind }) =>
    PRODUCTS.filter(
      (p) => p.kind === kind && !isOwnerRung(p) && !p.gated,
    ),
  ).find(
    (p) =>
      (p.kind === "packet" && p.slug.endsWith("-system")) ||
      p.kind === "plus_term",
  )?.slug;
  return (
    <>
      <section>
        <p className="eyebrow">THE PREVENTION DESK — PRICING</p>
        <h1>Prices, published straight.</h1>
        <p className="lede" style={{ maxWidth: 680 }}>
          Firefighter, EMT, and Fire Inspector exam prep — original questions, cited to
          the standard, reviewed by working professionals. The store is open. Every
          price the Desk charges stands on this page.
        </p>
        <p style={{ maxWidth: 680, marginTop: 14, marginBottom: 0 }}>
          <b>First-Due Pricing</b>
        </p>
        <p style={{ maxWidth: 680, marginTop: 4 }}>
          <b>
            Founding prices — for the founders who join now and grow with us. When
            prices step up, founders keep theirs.
          </b>
        </p>
        <p style={{ maxWidth: 680, marginTop: 8, color: "var(--slate)" }}>
          <Link href="/legal#terms">Founding prices stand — the terms live in Legal →</Link>
        </p>
      </section>
      {/* THE COST CONTRAST (seated Nov 15, 2026 by the homepage
          redesign build — HB-1: the homepage's cost-contrast
          figures move behind the Pricing Door and stand retained
          HERE, every figure in its own cell with its payer named,
          under PLI's conformed fact-retention baseline. The copy
          is the homepage cost strip's own, moved whole — the
          strip's figures are labeled components only: no sum, no
          total, nothing composed. $320 + $104 are third-party
          fees, never Desk prices.) */}
      <section aria-label="The cost contrast">
        <p className="eyebrow" style={{ margin: "0 0 6px" }}>The cost contrast</p>
        <h2 style={{ fontSize: "1.3rem", margin: "0 0 10px" }}>Failing costs more than prep</h2>
        <p style={{ margin: 0, maxWidth: "760px" }}>
          One failed attempt at ICC Fire Inspector II pays the Exam 67 fee again:{" "}
          <b>$320 — paid to ICC</b>.
        </p>
        <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
          The Desk&apos;s Guides are <b>$59 once</b> — yours permanently. No monthly bill,
          ever.
        </p>
        <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
          Pocket Prep premium runs <b>$15.99 a month</b>, every month — the competitor
          figure from the Desk&apos;s teardown.
        </p>
        <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
          Studying for the EMT exam instead? A failed NREMT attempt pays the application
          fee again: <b>$104 — paid to NREMT</b>.
        </p>
      </section>
      <section className="shelfmenu" style={{ paddingTop: 10 }}>
        <div className="shelfgrid">
      {SECTIONS.map(({ kind, heading, note: sectionNote, door }) => {
        // Hour 297 conform §2: the exam-fee truth is the packets'
        // shared ground and prints in the Exam packets section note
        // instead of per card; the EMT voucher bundle's card states
        // the exception on its face.
        const note =
          kind === "packet"
            ? (sectionNote ? sectionNote + " " : "") +
              "Prep is what the Desk sells — your exam itself is booked and paid with your testing authority, separately, always."
            : sectionNote;
        // Pricing Simplification Move 2 (Oct 28, 2026): owner-ladder
        // SKUs never print on this public page; ladder prices live
        // on owner surfaces only. The filter keys on the rung ROLE
        // (isOwnerRung above: LADDER_RUNGS membership, read on the
        // slug's edition-free base form) — not on the slug's ending:
        // the 2024 twins end in "-2024", not "upgrade", and the old
        // suffix test let three of them print here (filter-form
        // cure, Nov 11, 2026).
        // Ladder-confusion conform (Oct 29, 2026): gated rows render
        // NOWHERE until their launch gate opens (the catalog's own
        // posture — productsForCert, /products, and the library all
        // skip them), so the restatement carries only live shelf
        // rows: the gated EMT shirt bundles no longer print
        // here as if they were buyable shelf offers.
        const items =
          kind === "package"
            ? PACKAGES.filter((d) => !d.slot)
                .map((d) => PRODUCTS.find((p) => p.slug === d.slug))
                .filter((p): p is Product => !!p && !p.gated)
            : kind === "addon"
              ? []
              : PRODUCTS.filter(
                  (p) =>
                    p.kind === kind &&
                    !isOwnerRung(p) &&
                    !p.gated &&
                    !PACKAGES.some((d) => d.slug === p.slug),
                );
        if (items.length === 0 && kind !== "package" && kind !== "addon")
          return null;
        // Doors, Not Scrolls conform (Nov 12, 2026 — CD's pattern
        // instrument, Part I; QA Census Tranche 2 row 1): the face
        // is a MENU of section doors — headline · one-line promise
        // (the section's `door` line) · ONE state chip · chevron —
        // and each section's full restatement (its note, its
        // section-head checkout line, and every card, whole) lives
        // behind its door. The chip is the section's decision
        // figure, COMPUTED at print time from the same rendered
        // set the door holds (the Packages door's set includes the
        // All-Access top box and the two price-slot doors, which
        // render inside it), so the face's figures can never drift
        // from the catalog of record. The Add-ons door carries no
        // figure — its prices stand on the desks, by the ruling
        // that seats them there — so its chip counts its desks.
        // Accordion discipline is the native named-<details>
        // group: one door open at a time.
        const doorPrices =
          kind === "package"
            ? [
                ...items.map((p) => p.price),
                ...PRODUCTS.filter((p) => p.slug === "all-access").map(
                  (p) => p.price,
                ),
                ...PACKAGES.filter((d) => d.slot)
                  .map((d) => PRODUCTS.find((p) => p.slug === d.slug)?.price)
                  .filter((n): n is number => typeof n === "number"),
              ]
            : items.map((p) => p.price);
        const chip =
          kind === "addon"
            ? "2 desks"
            : doorPrices.length > 0
              ? (() => {
                  const lo = Math.min(...doorPrices);
                  const hi = Math.max(...doorPrices);
                  return lo === hi ? `$${lo}` : `$${lo}–$${hi}`;
                })()
              : null;
        return (
            <details key={kind} className="shelfdoor" name="pricing-shelf">
              <summary className="shelfdoor-face">
                <span className="shelfdoor-main">
                  <h2>{heading}</h2>
                  <span className="shelfdoor-line">{door}</span>
                </span>
                {chip && <span className="shelfdoor-chip">{chip}</span>}
                <span className="shelfdoor-chev" aria-hidden="true" />
              </summary>
              <div className="shelfdoor-body">
            {note && <p style={{ color: "var(--slate)" }}>{note}</p>}
            {/* Audit-wave cure, finding #5(iii) (CD draft §2,
                PLI-verified): the checkout door line prints ONCE
                PER SECTION HEAD, here at the head — never per
                card. */}
            <p className="fine">
              <Link href="/checkout">Checkout →</Link>
            </p>
            <div className="cards">
              {(kind === "bundle"
                ? [...items].sort((a, b) => {
                    // Bundle-first order on this shelf (Eric's
                    // structure ruling, Nov 9, 2026): the Track box
                    // first, then the Systems Bundle, then the
                    // Guides Bundle — each in its code-year pair —
                    // ahead of the shelf's other bundles.
                    const ORDER = [
                      "career-track",
                      "career-track-2024",
                      "systems-bundle",
                      "systems-bundle-2024",
                      "guides-bundle",
                      "guides-bundle-2024",
                    ];
                    const ia = ORDER.indexOf(a.slug);
                    const ib = ORDER.indexOf(b.slug);
                    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
                  })
                : items
              ).map((p) => (
                <article key={p.slug} className="card">
                  {/* Picture Plan Item 3 (Oct 30, 2026 — Supply Pack
                      #1 §3): a packet card's face is its cert's
                      verified cover art, shown whole, never cropped;
                      title, figure, and includes ride under it in
                      the standing anatomy. Packet kind only (this
                      section) — every other section's cards carry no
                      packet cover of record. Art form only: no price,
                      copy, or fence state changes. */}
                  {kind === "packet" && p.cert && coverFor(p.cert) ? (
                    <CertCover
                      slug={p.cert}
                      className="card-cover"
                      sizes="(max-width: 700px) 92vw, 360px"
                    />
                  ) : null}
                  <h3 style={{ fontSize: "1.02rem" }}>{p.name}</h3>
                  {isCfiSaleFenced(p) ? (
                    /* B-1 conform (Oct 29, 2026): the CFI price-free
                       fence extends to every public face — executed
                       as delegated at the seat under the
                       do-your-recommendation rule, on Money's
                       recommendation (Lane 3 bucket B-1). A fenced
                       packet's row states the fence in the fence's
                       own terms, with no figure — the BuyButton
                       fence note verbatim, mirroring the CFI desk's
                       Cure B form: neither the fence pair ($59/$99)
                       nor the ruled post-flip pair ($79/$119) is a
                       price this packet will be charged at pre-flip,
                       so neither prints here. */
                    <span className="checkout-note" role="note">
                      Not for sale yet — this{" "}
                      {p.kind === "intro-line" ? "line" : "packet"} opens at the
                      NFPA 1030 (2024) re-base flip.
                    </span>
                  ) : (
                    <div className="price">{`$${p.price}`}</div>
                  )}
                  {/* Hour 297 conform (CD draft + PLI retention
                      verification, Nov 10, 2026 — ballot lines 1 + 4
                      ADOPTED; line 3 NOT adopted, no tier recommended):
                      §1 the refund component seats directly under the
                      price on every priced card — the component itself,
                      never a copy of its string — and §2 the family's
                      one "does not buy" line (doesNotBuyLineFor) seats
                      in the includes' own size, directly under the
                      includes line below. The hand-built blocks on
                      this face (the All-Access top box, the package
                      doors, the Departments constants) carry the same
                      seats in their own renders. CFI fenced cards
                      take neither (no price prints). */}
                  {p.slug === "retake-reset" && (
                    /* Move 5: the owner figure prints as decomposition
                       only — the $29 is what the owner's price IS
                       (readout, diagnosis, plan; the drill access
                       already theirs from the packet), never discount
                       phrasing. */
                    <p className="fine">
                      Packet owners: $29 — the readout, the diagnosis, and the plan; the
                      drill access is already theirs.
                    </p>
                  )}
                  {(p.slug === "sprint" || p.slug === "career-track") && (
                    /* Move 6: the Sprint seat prints where Track
                       owners live — beside the Sprint Challenge on
                       its own card and on the Career Track's card on
                       this page. One shared line (lib/sprint-seat):
                       the price, the buyer, and the D-3 terms in one
                       breath. An owner-addressed print, not a gate —
                       the buyer is named in the line itself. */
                    <p className="fine">{SPRINT_SEAT_LINE}</p>
                  )}
                  {/* The bundle composition statement (Pathway
                      Simplification, Nov 4, 2026 — Q-A under PLI's
                      conditions): components named, the charged
                      price, the straight sum at today's prices —
                      computed at print time, never stored, never
                      struck. Bundle cards only, above the includes
                      line, because the statement is about the
                      price. */}
                  {compositionLineFor(p) && !isCfiSaleFenced(p) && (
                    <p className="fine">{compositionLineFor(p)}</p>
                  )}
                  {/* Pricing Simplification Move 4 (Oct 28, 2026):
                      every price card carries its one-sentence
                      includes line (lib/includes-lines — the same
                      source the checkout control restates). */}
                  {includesLineFor(p.slug) && (
                    <p className="fine">{includesLineFor(p.slug)}</p>
                  )}
                  {/* Hour 297 conform §2 (built Nov 11, 2026):
                      the family's "does not buy" line, in the
                      includes line's own size, directly under it.
                      Fenced cards take no line — no purchase
                      exists there to bound. */}
                  {doesNotBuyLineFor(p) && !isCfiSaleFenced(p) && (
                    <p className="fine">{doesNotBuyLineFor(p)}</p>
                  )}
                  {/* The pathway address line (Pathway
                      Simplification, Nov 4, 2026 — Q-C): a second
                      sentence from the same shared source — the
                      product's step on the one map (One Ladder +
                      the Professional Door), in the form its facts
                      require. The All-Access card's address carries
                      PLI's standing exclusion line inside it: the
                      step and its exclusion print together, here
                      and on every face the step prints. */}
                  {addressLineFor(p.slug) && (
                    <p className="fine">{addressLineFor(p.slug)}</p>
                  )}
                  {/* The rent-vs-own line (Pathway Simplification,
                      Nov 4, 2026 — PLI's conformed form): at the
                      decision points where the choice presents —
                      the Exam System cards (own) and the PLUS term
                      cards (rent) — in the shared source's exact
                      scope, the term's end stated beside the rent. */}
                  {((p.kind === "packet" && p.slug.endsWith("-system")) ||
                    p.kind === "plus_term") && (
                    <p className="fine">{RENT_LINE}</p>
                  )}
                  {p.slug === firstStatingSlug && (
                    <p className="fine">{READINESS_LIMITS_LINE}</p>
                  )}
                  {/* SS-011 + SS-017 (Pin 5, Nov 4, 2026; print
                      forms conformed to the Division's Selling-
                      Face Facts Sheet, the seat's single source):
                      each track's count and dated keying, stated
                      on the Exam System card — the bank's own
                      product. The figures are the sheet's, with
                      their states (lib/desk-facts): FF-I prints
                      158 LIVE, FI-II prints 56 plus the timed
                      bank's 102 as its own separate figure, and
                      the inspector keying is the banks' 2021
                      cycle — so this page answers "how many
                      questions" and "which editions" per track,
                      not only per Gauge. */}
                  {p.kind === "packet" && p.slug.endsWith("-system") && p.cert && (
                    <p className="fine">
                      {bankShortFor(p.cert)} · keyed to {keyingFor(p.cert)}.
                    </p>
                  )}
                  {/* SS-015 (Pin 5, Nov 4, 2026): packet and bundle
                      cards state the access duration in the
                      standing words — the kit faces' and the
                      homepage's form of record. Fenced CFI cards
                      carry the fence note above instead: no
                      purchase exists there to describe. */}
                  {(p.kind === "packet" || p.kind === "bundle") &&
                    !isCfiSaleFenced(p) && (
                      <p className="fine">One-time purchase — yours permanently.</p>
                    )}
                  {/* Checkout Wiring Fix (Nov 9, 2026 — Eric's
                      order, limb (3)): every printed price carries
                      its working path to the checkout door. This
                      page is the shelf's full restatement and its
                      cards carried prices with no path at all; the
                      line below is the path in the card's own
                      register — the door in its gated state today,
                      the live checkout at the launch sitting. The
                      fenced CFI cards carry the fence note instead:
                      no purchase exists there to path to. */}
                  {/* The per-card checkout line RETIRED here
                      (audit-wave cure, finding #5(iii) — CD draft
                      §2, PLI-verified): the line now prints once
                      per section head, at the head; the path is
                      kept, the per-card repetition is what
                      retired. The Checkout Wiring Fix's charge
                      (every price carries its path) is discharged
                      by the section-head print. */}
                </article>
              ))}
            </div>

            {kind === "crew" && (
              /* Pricing Simplification Move 7 (Oct 28, 2026): the TD
                 15% prints one line on the crew faces — the verbatim
                 ruled sentence (lib/td-member-seat), once on this
                 page, under the Crew packs cards where seat
                 purchases present. The Departments section below
                 carries plan constants, not crew-kind seat
                 purchases, and gains no line. */
              <p className="fine" style={{ marginTop: 10 }}>
                {TD_MEMBER_SEAT_LINE}
              </p>
            )}
            {kind === "td_membership" && (
              /* B-4 conform (Oct 29, 2026): the boundary honesty, in
                 the forms the estate already prints it — the hub's
                 boundary line verbatim, the readiness hold as the
                 Training Division face states it (department offers
                 stand under the hold; nothing here is offered to
                 departments today), and the full terms homed on the
                 membership's own face. The member seat line does not
                 repeat here: Move 7 prints it once on this page,
                 under the Crew packs cards below. Pathway
                 Simplification (Nov 4, 2026 — PLI's conform): the
                 Professional Door's contents line prints whole only
                 with its absence line attached — one sentence, both
                 halves, wherever the membership restates; it stands
                 as the block's first paragraph. */
              <>
                <p className="fine" style={{ marginTop: 10 }}>
                  Training Division — the professional membership: PLUS, the
                  training modules, and department seats. It contains no exam
                  packets; packets live on the ladder.
                </p>
                <p className="fine" style={{ marginTop: 10 }}>
                  Departments: Training Division membership runs through Training
                  Division. Department offers stand under their readiness hold —
                  nothing here is offered to departments today; the membership&apos;s
                  full terms stand on its own face, under Training Division.
                </p>
              </>
            )}
            {kind === "plus_term" && (
              <>
                {/* U9 V5 pass-or-extend (PASSED AS DRAFTED Oct 26, 2026;
                    headline surfaces ruled Oct 27, 2026): the headline
                    prints WITH its bounds in the same breath — the passed
                    clause text entire, one unit under the term cards. */}
                <h3 style={{ fontSize: "1.02rem", marginTop: 22, marginBottom: 6 }}>
                  Pass, or your access extends until you do.
                </h3>
                {/* Audit-wave cure, finding #5(ii) (CD draft §2,
                    PLI-verified; QA's NOT VERIFIED flag on the
                    limb stands, carried in the build record): the
                    clause's one full print homes at /legal#refunds
                    — verified standing there verbatim — and this
                    face carries the headline + the door. */}
                <p style={{ maxWidth: 680, marginTop: 0 }}>
                  <Link href="/legal#refunds">The full clause stands in Refunds →</Link>
                </p>
              </>
            )}
            {kind === "package" && (
              <>
                {/* All-Access as the top box (the ruling's order):
                    the pass that spans every track stands at the
                    head of the Packages section, ahead of the
                    per-track doors. Its card renders from the
                    catalog like every card on this face. */}
                {PRODUCTS.filter((p) => p.slug === "all-access").map((p) => (
                  <article key={p.slug} className="card">
                    <h3 style={{ fontSize: "1.02rem" }}>{p.name}</h3>
                    <div className="price">{`$${p.price}`}</div>
                    {/* Hour 297 §1 + §2 seats (built Nov 11, 2026),
                        as on every priced card: the refund component
                        under the price, the family's "does not buy"
                        line under the includes line. The Bundles
                        section prints this same card through the
                        generic renderer, which carries both seats
                        there. */}
                    {compositionLineFor(p) && (
                      <p className="fine">{compositionLineFor(p)}</p>
                    )}
                    {includesLineFor(p.slug) && (
                      <p className="fine">{includesLineFor(p.slug)}</p>
                    )}
                    {doesNotBuyLineFor(p) && (
                      <p className="fine">{doesNotBuyLineFor(p)}</p>
                    )}
                    {addressLineFor(p.slug) && (
                      <p className="fine">{addressLineFor(p.slug)}</p>
                    )}
                    <p className="fine">One-time purchase — yours permanently.</p>
                  </article>
                ))}
                {/* The price-slot doors (Eric's structure ruling,
                    Nov 9, 2026): the ICC and HazMat packages stand
                    as doors in this section. Eric's price tap
                    LANDED Nov 9, 2026, 17:26 PST — $249 each
                    (Entry 7135) — filled Nov 10, 2026 as PLI's
                    directed conform on this build: the HazMat
                    door prints its figure below — the package
                    sells when the HazMat Technician packet seats,
                    and its door names Technician as included for
                    that day. The ICC door prints its figure the
                    same way (completeness conform, Nov 11, 2026 —
                    QA's first-hand pin + PLI's Step 12 grade: the
                    figure of record stood on the catalog row
                    while the door printed none; a completeness
                    conform, not a price act — the figure resolves
                    from lib/products.ts at print time, like every
                    figure on this face). Hour 297 seats (built
                    Nov 11, 2026): §3's ICC label — "Price settled —
                    it prints here when the package joins the bundles
                    shelf" — is DISCHARGED by the state above: the
                    label existed to fill an empty price seat
                    honestly, the seat now carries the figure
                    itself, and printing the label beside it would
                    state a falsehood — so the label does not seat.
                    Both doors carry §1's refund seat (each prints
                    a figure), and the HazMat door carries its §2
                    line under its includes list; the ICC door
                    carries no §2 line — the draft names none for
                    it. §3's Fire Officer I label seats on the
                    add-on door below. */}
                {PACKAGES.filter((d) => d.slot).map((d) => {
                  const p = PRODUCTS.find((x) => x.slug === d.slug);
                  if (!p) return null;
                  return (
                    <article key={p.slug} className="card">
                      <h3 style={{ fontSize: "1.02rem" }}>{p.name}</h3>
                      <div className="price">{`$${p.price}`}</div>
                      <p className="oneline">{p.blurb}</p>
                      <ul className="includes">
                        {p.includes.map((i) => (
                          <li key={i}>{i}</li>
                        ))}
                      </ul>
                      {doesNotBuyLineFor(p) && (
                        <p className="fine">{doesNotBuyLineFor(p)}</p>
                      )}
                      <p style={{ marginTop: 12 }}>
                        <Link className="gbtn" href={d.href ?? "/pricing"}>
                          Open the package door →
                        </Link>
                      </p>
                    </article>
                  );
                })}
              </>
            )}
            {kind === "addon" && (
              <>
                {/* The add-on row (Eric's structure ruling, Nov 9,
                    2026): Fire Officer I and Driver/Operator stand
                    as individual add-ons beside the packages,
                    never inside them. The D/O pair's rows stand in
                    the catalog (the seating plan of record); the
                    doors lead to the desks, whose own faces carry
                    their standing. */}
                <article className="card">
                  <h3 style={{ fontSize: "1.02rem" }}>Fire Officer I</h3>
                  <p className="oneline">
                    The officer-development desk — an individual add-on beside the
                    packages, never inside one. Its prices stand on the Fire Officer I desk.
                  </p>
                  <p style={{ marginTop: 12 }}>
                    <Link className="gbtn" href="/cert/fire-officer-1">
                      Open the Fire Officer I desk →
                    </Link>
                  </p>
                </article>
                <article className="card">
                  <h3 style={{ fontSize: "1.02rem" }}>Driver/Operator</h3>
                  <p className="oneline">
                    The Driver/Operator desk — an individual add-on beside the
                    packages, never inside one. Its Study Guide and Exam System
                    stand on the desk at its ruled prices.
                  </p>
                  <p style={{ marginTop: 12 }}>
                    <Link className="gbtn" href="/cert/driver-operator">
                      Open the Driver/Operator desk →
                    </Link>
                  </p>
                </article>
              </>
            )}
              </div>
            </details>
        );
      })}
        <details className="shelfdoor" name="pricing-shelf">
          <summary className="shelfdoor-face">
            <span className="shelfdoor-main">
              <h2>Departments</h2>
              <span className="shelfdoor-line">
                The Bureau Plan, the Class Pass, and the Facilitated Cohort —
                department offers, published ahead under the readiness hold.
              </span>
            </span>
            <span className="shelfdoor-chip">$119/seat/yr</span>
            <span className="shelfdoor-chev" aria-hidden="true" />
          </summary>
          <div className="shelfdoor-body">
        <div className="cards">
          <article className="card">
            <h3 style={{ fontSize: "1.02rem" }}>Bureau Plan</h3>
            <div className="price">{"$119"}</div>
            <p className="fine">per seat, per year (25+ seats: $99 per seat)</p>
            {/* Hour 297 §1 + §2 seats for the three Departments
                constants (built Nov 11, 2026 — the draft names the
                three constants among §1's seats and gives each a
                §2 line): the refund component under each price,
                the family's "does not buy" line under each
                includes text. The section's full print of the
                short form below the cards stands — the per-card
                seats are the conform's addition, not a move. */}
            {/* Move 4: the two department cards are page constants,
                not catalog rows; their includes lines are sourced
                from the plans' own face (/departments). */}
            <p className="fine">
              Includes an Exam System seat for each name on your roster. Published
              ahead under the readiness hold, and a cohort report follows weekly.
              Seats start at first sign-in.{" "}
              <a href="#after-you-buy">How seats activate →</a>
            </p>
            <p className="fine">
              Does not buy individual packets — seats only, one Exam System seat per name on the roster.
            </p>
          </article>
          <article className="card">
            <h3 style={{ fontSize: "1.02rem" }}>Class Pass</h3>
            <div className="price">{"$29"}</div>
            <p className="fine">per head, minimum 10</p>
            <p className="fine">
              Includes per-head EMT Guide access for an academy cohort — one roster, one
              invoice. Published ahead under the same readiness hold: offered to
              departments when the hold lifts.
            </p>
            <p className="fine">
              Does not buy the Exam System — per-head EMT Guide access for the cohort only.
            </p>
          </article>
          <article className="card">
            <h3 style={{ fontSize: "1.02rem" }}>Facilitated Cohort</h3>
            <div className="price">{"$495"}</div>
            <p className="fine">per cohort, up to 10</p>
            {/* Reading Smoke's department form (ruled Oct 31, 2026):
                the Facilitated Cohort of record, seated here as a
                page constant like its two sibling cards — Money's
                terms (flat per cohort, max 10) in the pilot path's
                own posture: cohorts are arranged with the Desk and
                issued by it; no checkout attaches to this card. */}
            <p className="fine">
              The Reading Smoke table training, facilitated at your department&apos;s own
              table — the Desk runs the session with your crew. Arranged with the Desk
              and issued by the Desk.
            </p>
            <p className="fine">
              Does not buy seats or packets — one facilitated session for one cohort, at your table.
            </p>
          </article>
        </div>
        <p style={{ maxWidth: 680, marginTop: 8 }}>
          The <Link href="/legal#terms">Terms of Use</Link> and{" "}
          <Link href="/legal#privacy">Privacy</Link> are published alongside it.
        </p>
          </div>
        </details>
      {/* SS-016 (Pin 5, Nov 4, 2026): the after-purchase path,
          stated whole in one place. Every limb is a fragment the
          estate already serves, gathered — the library is where
          purchases open (the packets' own includes: "in your
          library + in-app"); the voucher's delivery is its
          includes line's own words ("delivered to your library
          and Day 0 email"); the CFI limb restates the All-Access
          includes line (the CFI pair, inside the pass since the
          flip, Nov 9, 2026); seat activation is
          the department faces' standing sentence ("seats
          starts when the member first signs in"); the PLUS limb restates
          this page's own term note and the extension promise
          printed above. Nothing here promises a mechanic the
          estate does not already state. */}
        <details id="after-you-buy" className="shelfdoor" name="pricing-shelf">
          <summary className="shelfdoor-face">
            <span className="shelfdoor-main">
              <h2>After you buy</h2>
              <span className="shelfdoor-line">
                Where what you buy lands, and when its seats start.
              </span>
            </span>
            <span className="shelfdoor-chev" aria-hidden="true" />
          </summary>
          <div className="shelfdoor-body">
        <p style={{ maxWidth: 680 }}>
          What you buy lands in your account library — every packet, bundle, and
          tool opens there. The EMT exam voucher is delivered to your library and
          by Day 0 email. The CFI pair is part of All-Access — it confers with the pass like every other packet. Crew and Bureau seats start
          when the member first signs in, not when the invoice clears. On a
          purchase order, the seat is reserved when the member accepts it and
          activates when the payment clears and the Desk records it. PLUS is
          one payment per term with no
          auto-renewal, and the pass-or-extend promise above governs its terms.
        </p>
          </div>
        </details>
        </div>
      </section>
      {/* Contextual store door (Digital Store build, Nov 2, 2026):
          this page is the price restatement; a reader who would
          rather browse by certification than compare prices gets
          the store's own door at the foot — one link, placed where
          the restatement ends. No price or term on this page
          changes. */}
      <section style={{ paddingTop: 0 }}>
        <p style={{ maxWidth: 680 }}>
          Comparing prices is one way in. Browsing by certification is the other:{" "}
          <Link href="/store">The Digital Store</Link> organizes the whole shelf desk
          by desk — each certification a door, everything for it behind that door.
        </p>
      </section>
      {/* REVIEWS PROOF DOOR (Round 3 Flag 2, Eric at the seat,
          Nov 8, 2026): /pricing carries the proof door at its
          foot -- the line of record, in the ruled faces' form.
          Cleared reviews only, behind the door on /reviews. */}
      <section style={{ paddingTop: 0 }}>
        <p style={{ maxWidth: 680 }}>
          <Link href="/reviews">Read what the first readers said →</Link>
        </p>
      </section>
    </>
  );
}

/* B-0b GATE WRAPPER (Eric's ruling, Nov 8, 2026): this face
   stood publicly readable while the estate is gated — the
   platform served its prerendered file to cookie-less visitors
   without the proxy running (Gap Hunt B-0). The wrapper puts
   the whole face behind a request-time child that reads the
   gate cookie, so the response is per-request, is marked
   private / no-store by the proxy's cure mark, and the gate
   stands in front of the face. The face's content is
   unchanged. */
async function PricingPageGate() {
  await connection();
  (await cookies()).get(GATE_COOKIE);
  return <PricingPageFace />;
}

export default function PricingPage() {
  return (
    <Suspense fallback={<p className="lede">Hold on…</p>}>
      <PricingPageGate />
    </Suspense>
  );
}
