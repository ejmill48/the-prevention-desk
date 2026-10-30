import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS, money, isCfiSaleFenced } from "@/lib/products";
import BuyButton from "@/components/BuyButton";
import RefundShortForm from "@/components/RefundShortForm";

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
  // B-1 conform (Oct 29, 2026): the scale total below counts the
  // five UNFENCED Exam Systems only — the CFI price-free fence
  // extends to every public face (seat, delegated; Money's
  // recommendation), so the fenced CFI system's $99 no longer
  // enters this buyer-facing computation.
  const fi1System = PRODUCTS.find((p) => p.slug === "fi1-system");
  const fi2System = PRODUCTS.find((p) => p.slug === "fi2-system");
  const systemsBundle = PRODUCTS.find((p) => p.slug === "systems-bundle");
  const bundleSeparateTotal =
    (fi1System?.price ?? 0) + (fi2System?.price ?? 0);
  const bundleSavings =
    systemsBundle != null ? bundleSeparateTotal - systemsBundle.price : 0;
  const examSystems = PRODUCTS.filter(
    (p) =>
      p.kind === "packet" && p.slug.endsWith("-system") && !isCfiSaleFenced(p),
  );
  const examSystemsTotal = examSystems.reduce((sum, p) => sum + p.price, 0);
  return (
    <>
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
          A founder is a customer whose first completed purchase lands in the founding
          window. The window opens at launch and closes at the earlier of 30 calendar
          days after launch or the 150th completed order in the window. Founder status
          is permanent once earned.
        </p>
      </section>

      <section style={{ paddingTop: 8 }}>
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
      <section style={{ paddingTop: 8 }}>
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
      </section>

      {/* Benefits cure (Oct 29, 2026): PLUS's value stated in
          the estate's own presentation terms — the PLUS library
          exactly as the catalog's PLUS rows and /pricing's PLUS
          section present it, and the packet-price posture exactly
          as the catalog carries it. No invented benefit. */}
      <section style={{ paddingTop: 8 }}>
        <h2>What PLUS Carries</h2>
        <p style={{ maxWidth: 680 }}>
          PLUS is the paid practice layer, and what it carries is practice: the
          50-question Timed Run for Fire Inspector II at real Exam 67 pace, the full
          FI-II Exam Bank flashcard deck in the Desk app, the PLUS games — Lookup Racer
          in the Desk app and the Training Lab&apos;s word games (two fire-code
          crosswords and a daily word search) — plus the puzzle and Daily Size-Up
          archives, and a Tool Roll readiness verdict on every run, all on the same
          PLUS account. It carries its terms with it, the same on every term: one
          payment covers the whole term, your founding rate is locked for the term,
          it never auto-renews, and the pass-or-extend cover printed under the terms
          below rides with it.
        </p>
        <p style={{ maxWidth: 680 }}>
          What PLUS does not carry is a packet price: packets are not part of PLUS, and
          PLUS does not change what a packet costs. Every packet sells at the one shelf
          price to everyone — PLUS members pay the same shelf price on packets as any
          other buyer, because the catalog carries no member packet price. The savings
          on packets are the bundles&apos; own, worked line by line in the next
          section.
        </p>
      </section>

      <section style={{ paddingTop: 8 }}>
        <h2>Bundle savings — the same shelf for every buyer</h2>
        <p style={{ maxWidth: 680 }}>
          The packet savings on this Desk are bundle savings, printed on{" "}
          <Link href="/pricing">Pricing</Link> from the same catalog. Here is the
          Systems Bundle worked in full:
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
              Bought separately: {money(fi1System.price)} + {money(fi2System.price)} ={" "}
              {money(bundleSeparateTotal)}
            </li>
            <li>
              {systemsBundle.name} — {money(systemsBundle.price)}
            </li>
            <li>
              <b>
                Worked savings: {money(bundleSeparateTotal)} −{" "}
                {money(systemsBundle.price)} = {money(bundleSavings)} saved on the two
                inspector Exam Systems.
              </b>
            </li>
          </ul>
        )}
        <p style={{ maxWidth: 680, marginTop: 12 }}>
          For scale, the shelf carries five Exam Systems in all — Firefighter I, NREMT
          EMT, Firefighter II, Fire Inspector I, and Fire Inspector II —
          at {examSystems.length > 0 ? money(examSystems[0].price) : ""} each:{" "}
          {examSystems.length} ×{" "}
          {examSystems.length > 0 ? money(examSystems[0].price) : ""} ={" "}
          {money(examSystemsTotal)} bought one by one, at the one shelf price every
          buyer pays, PLUS members included.
        </p>
      </section>

      <section style={{ paddingTop: 8 }}>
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
        <p style={{ maxWidth: 680, marginTop: 0 }}>
          PLUS is bought against an exam date, and exam dates move. If your paid term is
          ending and your exam is still ahead of you — or you have sat it and it did not go
          your way — your access extends once, free. Show us the booking or the score
          report: your term extends to your exam date plus 30 days, up to 90 extra days in
          all. The extension can be claimed once, and it is void if the booking it rests on
          is cancelled. An extension is time, not money: taking it does not use up or change
          any other right in this policy, and it never stacks with a refund or becomes a
          credit. This promise is personal to PLUS members — crew and department plans are
          not part of it.
        </p>
      </section>

      <section style={{ paddingTop: 8 }}>
        <p style={{ maxWidth: 680 }}>
          <RefundShortForm /> The <Link href="/legal#terms">Terms of Use</Link> and{" "}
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
    </>
  );
}
