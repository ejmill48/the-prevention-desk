import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS } from "@/lib/products";
import RefundShortForm from "@/components/RefundShortForm";
import type { ProductKind } from "@/lib/types";

export const metadata: Metadata = {
  title: "Pricing — The Prevention Desk",
  alternates: { canonical: "/pricing" },
  description:
    "The Prevention Desk's prices: exam-prep packets, bundles, PLUS membership, crew packs, and department plans — founding prices, published ahead of launch for verification.",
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
const SECTIONS: { kind: ProductKind; heading: string; note?: string }[] = [
  { kind: "packet", heading: "Exam packets" },
  { kind: "bundle", heading: "Bundles" },
  { kind: "plus_term", heading: "Prevention Desk PLUS", note: "One payment per term — no auto-renewal." },
  { kind: "crew", heading: "Crew packs" },
  { kind: "sprint", heading: "Sprint Challenge", note: "Quarterly cohort seats — waitlist." },
  { kind: "tool", heading: "Tools" },
];

export default function PricingPage() {
  return (
    <>
      <section>
        <p className="eyebrow">THE PREVENTION DESK — PRICING</p>
        <h1>Prices, published straight.</h1>
        <p className="lede" style={{ maxWidth: 680 }}>
          Firefighter, EMT, and Fire Inspector exam prep — original questions, cited to
          the standard, reviewed by working professionals. The store opens at launch;
          this page publishes the prices ahead of it.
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
      {SECTIONS.map(({ kind, heading, note }) => {
        const items = PRODUCTS.filter((p) => p.kind === kind);
        if (items.length === 0) return null;
        return (
          <section key={kind} style={{ paddingTop: 0 }}>
            <h2>{heading}</h2>
            {note && <p style={{ color: "var(--slate)" }}>{note}</p>}
            <div className="cards">
              {items.map((p) => (
                <article key={p.slug} className="card">
                  <h3 style={{ fontSize: "1.02rem" }}>{p.name}</h3>
                  <div className="price">{`$${p.price}`}</div>
                </article>
              ))}
            </div>
            {kind === "plus_term" && (
              <>
                {/* U9 V5 pass-or-extend (PASSED AS DRAFTED Oct 26, 2026;
                    headline surfaces ruled Oct 27, 2026): the headline
                    prints WITH its bounds in the same breath — the passed
                    clause text entire, one unit under the term cards. */}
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
              </>
            )}
          </section>
        );
      })}
      <section style={{ paddingTop: 0 }}>
        <h2>Departments</h2>
        <div className="cards">
          <article className="card">
            <h3 style={{ fontSize: "1.02rem" }}>Bureau Plan</h3>
            <div className="price">{"$119"}</div>
            <p className="fine">per seat, per year (25+ seats: $99 per seat)</p>
          </article>
          <article className="card">
            <h3 style={{ fontSize: "1.02rem" }}>Class Pass</h3>
            <div className="price">{"$29"}</div>
            <p className="fine">per head, minimum 10</p>
          </article>
        </div>
        <p style={{ maxWidth: 680, marginTop: 16 }}>
          <RefundShortForm /> The <Link href="/terms">Terms of Use</Link> and{" "}
          <Link href="/privacy">Privacy</Link> are published alongside it.
        </p>
      </section>
    </>
  );
}
