import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS, isCfiSaleFenced } from "@/lib/products";
import { includesLineFor } from "@/lib/includes-lines";
import { SPRINT_SEAT_LINE } from "@/lib/sprint-seat";
import { TD_MEMBER_SEAT_LINE } from "@/lib/td-member-seat";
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
    note: "One payment of $199 for a full year — no auto-renewal.",
  },
  { kind: "crew", heading: "Crew packs" },
  { kind: "sprint", heading: "Sprint Challenge", note: "Quarterly cohort seats — waitlist." },
  { kind: "tool", heading: "Tools" },
  // Pricing Simplification Move 5 (Oct 28, 2026): the Retake Reset
  // gains its card here — its price prints where its buyers can find
  // it, both figures (the card render below carries the owner line).
  { kind: "retake-reset", heading: "Retake Reset" },
  // The Gauge (adopted Oct 29, 2026): the $29 diagnostic door per
  // exam track restates here like every shelf price. Its completion
  // rung never prints on this page — the section filter below drops
  // every "upgrade" slug (Move 2: owner prices live on owner
  // surfaces), so the $70 completion figure stands on the Gauge
  // face's owner card and the rung's own cards, nowhere public.
  {
    kind: "gauge",
    heading: "The Gauge — a diagnostic door per exam track",
    note: "Fifty timed questions drawn from the track's live bank, an automated score report mapped to the exam's domains, and the track's study map. Self-serve end to end, no SME time.",
  },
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
        // Pricing Simplification Move 2 (Oct 28, 2026): owner-ladder
        // SKUs (the *-system-upgrade rungs + fi2-guide-upgrade — every
        // ladder slug ends in "upgrade") never print on this public
        // page; ladder prices live on owner surfaces only.
        // Ladder-confusion conform (Oct 29, 2026): gated rows render
        // NOWHERE until their launch gate opens (the catalog's own
        // posture — productsForCert, /products, and the library all
        // skip them), so the restatement carries only live shelf
        // rows: the gated EMT shirt bundles ($139/$149/$249) no
        // longer print here as if they were buyable shelf offers.
        const items = PRODUCTS.filter(
          (p) => p.kind === kind && !p.slug.endsWith("upgrade") && !p.gated,
        );
        if (items.length === 0) return null;
        return (
          <section key={kind} style={{ paddingTop: 0 }}>
            <h2>{heading}</h2>
            {note && <p style={{ color: "var(--slate)" }}>{note}</p>}
            <div className="cards">
              {items.map((p) => (
                <article key={p.slug} className="card">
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
                      Not for sale yet — this packet opens at the NFPA 1030 (2024)
                      re-base flip.
                    </span>
                  ) : (
                    <div className="price">{`$${p.price}`}</div>
                  )}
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
                    /* Move 6: the Sprint $49 seat prints where Track
                       owners live — beside the Sprint Challenge on
                       its own card and on the Career Track's card on
                       this page. One shared line (lib/sprint-seat):
                       the price, the buyer, and the D-3 terms in one
                       breath. An owner-addressed print, not a gate —
                       the buyer is named in the line itself. */
                    <p className="fine">{SPRINT_SEAT_LINE}</p>
                  )}
                  {/* Pricing Simplification Move 4 (Oct 28, 2026):
                      every price card carries its one-sentence
                      includes line (lib/includes-lines — the same
                      source the checkout control restates). */}
                  {includesLineFor(p.slug) && (
                    <p className="fine">{includesLineFor(p.slug)}</p>
                  )}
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
                 under the Crew packs cards below. */
              <p className="fine" style={{ marginTop: 10 }}>
                Departments: Training Division membership runs through Training
                Division. Department offers stand under their readiness hold —
                nothing here is offered to departments today; the membership&apos;s
                full terms stand on its own face, under Training Division.
              </p>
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
            {/* Move 4: the two department cards are page constants,
                not catalog rows; their includes lines are sourced
                from the plans' own face (/departments). */}
            <p className="fine">
              Includes an Exam System seat for each name on your roster — seats activate
              when payment clears, and a cohort report follows monthly.
            </p>
          </article>
          <article className="card">
            <h3 style={{ fontSize: "1.02rem" }}>Class Pass</h3>
            <div className="price">{"$29"}</div>
            <p className="fine">per head, minimum 10</p>
            <p className="fine">
              Includes per-head EMT Guide access for an academy cohort — one roster, one
              invoice.
            </p>
          </article>
        </div>
        <p style={{ maxWidth: 680, marginTop: 16 }}>
          <RefundShortForm /> The <Link href="/legal#terms">Terms of Use</Link> and{" "}
          <Link href="/legal#privacy">Privacy</Link> are published alongside it.
        </p>
      </section>
    </>
  );
}
