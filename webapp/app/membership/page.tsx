import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS, money } from "@/lib/products";
import BuyButton from "@/components/BuyButton";
import { READINESS_LIMITS_LINE } from "@/lib/readiness-limits";

export const metadata: Metadata = {
  title: "Membership — Prevention Desk PLUS — The Prevention Desk",
  alternates: { canonical: "/membership" },
  description:
    "Prevention Desk PLUS, the individual membership: the paid practice layer, sold in three locked one-time terms — explained and sold here, in the membership area.",
};

/**
 * The Membership Area (Eric's ruling via the seat, Oct 29, 2026,
 * 00:08 EDT: "have a tab to a membership area where it explains
 * membership and they can sign up for one"). This page is a
 * purchase surface of record, like /pricing: PLUS is explained
 * on its terms of record and THE SIGN-UP COMPLETES HERE, via
 * the existing checkout machinery — components/BuyButton over
 * the catalog's PLUS term rows and lib/checkout's variant
 * wiring, reused exactly. No new checkout machinery, no new
 * prices: every figure renders from lib/products.ts.
 *
 * Copy discipline: assembled from the sources of record — the
 * catalog's own PLUS rows (names · blurbs · includes), the
 * /products PLUS presentation, and /pricing's PLUS section
 * (the founding stack + the U9 pass-or-extend clause print
 * here as they print there). No new claims, no invented
 * benefits.
 *
 * FORM (Eric via the seat, Oct 29, 2026, 00:09 EDT): the area
 * carries the sign-up + the membership explained + its
 * BENEFITS stated explicitly (the "benefits" section, every
 * line sourced from PLUS's record — no invented benefit).
 *
 * BOUNDARY: this area is PLUS only — the individual
 * membership. Training Division membership is NOT sold or
 * carried here, and department pricing seats are bought
 * under Training Division (Seats & Students), never here —
 * the routing note at the foot names where they live, as
 * routing information only; no TD purchase path exists here.
 */
export default function MembershipPage() {
  const terms = PRODUCTS.filter((p) => p.kind === "plus_term");
  const base = terms.find((p) => p.slug === "plus-3mo");
  // Benefits cure (Oct 29, 2026): the two sections below render
  // every figure from the catalog at render time — the Systems
  // Bundle worked example from its two component Exam Systems
  // and the bundle row itself, and the shelf total from the
  // *-system packet rows. No figure is written as a price
  // literal in this page. Packet-price posture is the
  // catalog's own (lib/products.ts headnote): every packet sells
  // at the one shelf price to everyone — the PLUS member packet
  // price (PLUS10) retired Oct 28, 2026 (Pricing Simplification
  // Move 1) and the catalog carries no member packet price.
  // B-1 conform (Oct 29, 2026) stood here fencing the CFI system
  // out of this total while its sale fence stood. The CFI flip
  // lifted the fence (Step 5, Nov 9, 2026). The audit-wave cure
  // (finding #7, CD draft §3, PLI-verified) conformed the scale
  // sentence below to name the SIX certification Exam Systems
  // (109+109+99+99+99+119 = $634), and the sentence carries the
  // figure as its own enumeration. The filter that fed it was
  // NOT that sentence's sum: since the Packages build (Nov 10,
  // 2026) it also admitted the Driver/Operator Exam System ($99)
  // and computed $733 — a second defect the wave's instruments
  // could not see (their arithmetic assumed the pre-Packages
  // filter), found and fenced at this cure: the sentence no
  // longer renders a computed total, and names the seventh
  // system beside the six so the shelf's count reads whole.
  // The filter pair itself is removed below.
  const fi1System = PRODUCTS.find((p) => p.slug === "fi1-system");
  const fi2System = PRODUCTS.find((p) => p.slug === "fi2-system");
  const systemsBundle = PRODUCTS.find((p) => p.slug === "systems-bundle");
  // B-5 conform (Oct 30, 2026): the worked bundle-savings derivation
  // that printed here (the separate total and the "saved" line) is
  // REMOVED under Eric's ruling retiring struck-through "was" prices
  // and their derived savings prints estate-wide — the bundle prints
  // at its shelf price, plain, and the founding-pricing line above
  // carries the saving story. No price moved.
  // (The pre-cure scale computation stood here — the filter +
  // reduce pair whose $733 output the cured sentence no longer
  // renders; see the audit-wave note above.)
  return (
    /* Estate Conform Wave 2 (Nov 15, 2026): the commerce scope
       (.cmr in globals.css) carries the Station Palette for this
       face — dress only: every figure renders from the catalog
       exactly as built, and the sign-up machinery is untouched. */
    <div className="cmr">
      <section>
        <p className="eyebrow">THE PREVENTION DESK — MEMBERSHIP</p>
        <h1>Prevention Desk PLUS</h1>
        <p className="lede" style={{ maxWidth: 680 }}>
          The paid practice layer — the membership for one person, studying for one exam
          at a time. PLUS is sold in locked terms only: pick a length, one payment covers
          the whole term, your rate is locked for the term, and it never auto-renews.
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

      <section className="cmr-band" style={{ paddingTop: 8 }}>
        <h2>What PLUS carries</h2>
        <p style={{ maxWidth: 680 }}>
          The 50-question Timed Run — Fire Inspector II, at real Exam 67 pace — the PLUS
          games (Lookup Racer in the Desk app, and the Training Lab&apos;s word games —
          two fire-code crosswords and a daily word search — same PLUS account), the
          puzzle and Daily Size-Up archives. Every term carries the same PLUS:
        </p>
        {base && (
          <ul className="includes" style={{ maxWidth: 680 }}>
            {base.includes.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        )}
        <p style={{ maxWidth: 680, marginTop: 12 }}>
          Start with the 3-month term — one exam cycle. Exam in the next few weeks? Skip
          PLUS — go straight to the <Link href="/products">Exam System or Track</Link>{" "}
          for your desk.
        </p>
      </section>

      {/* The BENEFITS, stated explicitly (Eric's form for this
          area, seat relay, Oct 29, 2026, 00:09 EDT: sign-up +
          the membership explained + its benefits). Every line
          is drawn from PLUS's record — the catalog's PLUS term
          rows and /pricing's PLUS presentation (the founding
          stack and the U9 clause above/below). No invented
          benefit. */}
      <section className="cmr-band" style={{ paddingTop: 8 }}>
        <h2>The benefits</h2>
        <ul className="includes" style={{ maxWidth: 680 }}>
          <li>
            Timed practice at real exam pace — the 50-question Timed Run for Fire
            Inspector II, run at real Exam 67 pace.
          </li>
          <li>
            A readiness verdict on every run — Tool Roll scores per domain and names
            your weakest domain, so the next study hour goes where it counts.
          </li>
          <li>
            The full FI-II Exam Bank flashcard deck, in the Desk app — the whole bank,
            not a sample.
          </li>
          <li>
            The PLUS games on the same account — Lookup Racer in the Desk app, the
            Training Lab&apos;s word games (two fire-code crosswords and a daily word
            search), and the puzzle and Daily Size-Up archives.
          </li>
          <li>
            Your founding rate, locked for the whole term — one payment covers the
            term, and PLUS never auto-renews.
          </li>
          <li>
            Pass-or-extend cover — if your exam date moves, or the sitting does not go
            your way, your term extends once, free (the clause prints in full under
            the terms below).
          </li>
        </ul>
        {/* SS-012 (Nov 4, 2026): the readiness-limits line, one
            unit under the benefits list whose verdict bullet
            first states the measures half ("A readiness verdict
            on every run — Tool Roll scores per domain…"). QA
            placement census, Nov 4, 2026. */}
        <p style={{ maxWidth: 680, marginTop: 14 }}>{READINESS_LIMITS_LINE}</p>
      </section>

      <section className="cmr-band" style={{ paddingTop: 8 }}>
        <h2>The bundle — the same shelf for every buyer</h2>
        <p style={{ maxWidth: 680 }}>
          Every packet on this Desk prints at the one shelf price, the bundles
          included — the same figures <Link href="/pricing">Pricing</Link> publishes
          from the same catalog. Here is the Systems Bundle beside the two Exam
          Systems it carries:
        </p>
        <p style={{ maxWidth: 680 }}>
          What PLUS does not carry is a packet price: packets are not part of PLUS, and
          PLUS does not change what a packet costs. Every packet sells at the one shelf
          price to everyone — PLUS members pay the same shelf price on packets as any
          other buyer, because the catalog carries no member packet price. The bundles
          carry their own price, printed plain below.
        </p>
        {fi1System && fi2System && systemsBundle && (
          <ul className="includes" style={{ maxWidth: 680 }}>
            <li>
              {fi1System.name} — {money(fi1System.price)}
            </li>
            <li>
              {fi2System.name} — {money(fi2System.price)}
            </li>
            <li>
              {systemsBundle.name} — {money(systemsBundle.price)}
            </li>
          </ul>
        )}
        <p style={{ maxWidth: 680, marginTop: 12 }}>
          For scale, the shelf carries six Exam Systems in all — Firefighter I, NREMT
          EMT, Firefighter II, Fire Inspector I, Fire Inspector II, and the NFPA CFI
          Exam System. Bought one by one, at their shelf prices, they come to $634 —
          the same prices every buyer pays, PLUS members included. (The shelf
          carries one more Exam System beyond the six named: the
          Driver/Operator Exam System, $99.)
        </p>
      </section>

      <section className="cmr-band" style={{ paddingTop: 8 }}>
        <h2>The three terms</h2>
        <p style={{ color: "var(--slate)" }}>One payment per term — no auto-renewal.</p>
        <div className="cards">
          {terms.map((p) => (
            <article key={p.slug} className="card">
              <h3 style={{ fontSize: "1.02rem" }}>{p.name}</h3>
              <p>
                <span className="price">{money(p.price)}</span>
              </p>
              <p>{p.blurb}</p>
              <ul className="includes">
                {p.includes.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
              <div style={{ marginTop: 12 }}>
                <BuyButton product={p} />
              </div>
            </article>
          ))}
        </div>
        {/* Owner note (benefits cure, Oct 29, 2026): the plain
            factual position for a reader who already owns packets
            or already holds PLUS — no double-buy trap, and no
            policy stated beyond what the surfaces of record
            carry. */}
        <h3 style={{ fontSize: "1.02rem", marginTop: 22, marginBottom: 6 }}>
          Already own packets, or already PLUS?
        </h3>
        <p style={{ maxWidth: 680, marginTop: 0 }}>
          What you already own stays yours. Buying PLUS adds the practice layer and
          does not replace, re-buy, or change any packet already in your library — and
          buying a packet does not include PLUS; the two are separate purchases. If
          you already hold a PLUS term, this page sells the same three terms listed
          above — check the term you already hold before buying another.
        </p>
        {/* U9 V5 pass-or-extend — the clause prints under the PLUS
            terms here as it prints on /pricing and /products: the
            headline WITH its bounds in the same breath. */}
        <h3 style={{ fontSize: "1.02rem", marginTop: 22, marginBottom: 6 }}>
          Pass, or your access extends until you do.
        </h3>
        {/* Audit-wave cure, finding #5(ii) (CD draft §2,
            PLI-verified): the clause's one full print homes at
            /legal#refunds; this face carries the headline + the
            door, as /pricing does. */}
        <p style={{ maxWidth: 680, marginTop: 0 }}>
          <Link href="/legal#refunds">The full clause stands in Refunds →</Link>
        </p>
      </section>

      <section className="cmr-band" style={{ paddingTop: 8 }}>
        <p style={{ maxWidth: 680, marginTop: 8 }}>
          The <Link href="/legal#terms">Terms of Use</Link> and{" "}
          <Link href="/legal#privacy">Privacy</Link> are published alongside it.
        </p>
        <p style={{ maxWidth: 680, marginTop: 10, color: "var(--slate)" }}>
          Departments: Training Division membership runs through Training Division.
          Department pricing seats are bought under Training Division (Seats &amp;
          Students) — never on the Station Store hub and never in this individual
          membership area. This note is routing information only; no department
          purchase path exists here.
        </p>
      </section>
    </div>
  );
}
