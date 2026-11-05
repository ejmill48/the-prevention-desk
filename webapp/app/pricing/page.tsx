import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS, isCfiSaleFenced, productBySlug } from "@/lib/products";
import CertCover, { coverFor } from "@/components/CertCover";
import { addressLineFor, includesLineFor, RENT_LINE } from "@/lib/includes-lines";
import { ALL_ACCESS_PACKET_SLUGS } from "@/lib/library";
import { INTRO_LINE_FEE, introComponentInAllAccess } from "@/lib/intro-line";
import { bankShortFor, keyingFor } from "@/lib/desk-facts";
import { SPRINT_SEAT_LINE } from "@/lib/sprint-seat";
import { TD_MEMBER_SEAT_LINE } from "@/lib/td-member-seat";
import { READINESS_LIMITS_LINE } from "@/lib/readiness-limits";
import RefundShortForm from "@/components/RefundShortForm";
import type { Product, ProductKind } from "@/lib/types";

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
  // The intro line (Pathway Simplification Items 2–6; the fee
  // ruled Nov 4, 2026 — $29 per track, whole line): the Learn
  // step's teaching line restates here like every shelf price,
  // one card per track beside the packets it teaches toward. The
  // note carries the B-1 shape in one breath — where the line is
  // free, what the fee is outside, and where the fee goes.
  {
    kind: "intro-line",
    heading: "The intro line",
    note: "The Learn step, one line per track: every intro class on the track for one $29 fee — free inside All-Access and the Training Division membership, and the fee credits in full toward the same track's Study Guide or Exam System.",
  },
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
    note: "Interactive trainers — their own family beside the packets; not part of All-Access.",
  },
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

/**
 * The bundle composition statement (Pathway Simplification, Nov 4,
 * 2026 — Q-A YES under PLI's three conditions): a bundle prints as
 * a named shortcut — its components NAMED, bought together at the
 * charged price, against the straight sum at today's prices,
 * computed at print time from the catalog of record (never a
 * stored figure, never struck through, never a compare-at form off
 * this page). Prints only where a straight sum stands above the
 * charged price. All-Access states the conferred sum of the day
 * (Money's facts call): the ten packets conferring today, and the
 * re-struck sum once the CFI pair joins at its flip prices
 * ($79 + $119) — the retired $948 hybrid prints nowhere. Since
 * the fee ruling (Nov 4, 2026) the All-Access statement also
 * carries Item 6's intro-line component — the line at its $29
 * straight price inside the pass, per conferred track — computed
 * in the branch below from the catalog at print time.
 */
function compositionLineFor(p: Product): string | null {
  if (p.kind !== "bundle" || !p.list || p.list <= p.price) return null;
  if (p.slug === "all-access") {
    // Item 6 (as flipped) at the fee of record (Nov 4, 2026): the
    // printed sum is the CONFERRED sum of the day PLUS the intro
    // line's component — the line at its straight price inside
    // the pass (the fee, $29 PER TRACK, whole line) counted once
    // per conferred TRACK, the tracks taken from the All-Access
    // confer set at this pin (lib/library ALL_ACCESS_PACKET_SLUGS:
    // ten packets across FIVE tracks today; the CFI pair joins a
    // SIXTH track at the flip). Both figures COMPUTE here from the
    // catalog — the conferred packets' own prices summed at print,
    // the distinct conferred tracks counted from the same set,
    // the component from the seam (lib/intro-line) — never a
    // stored figure; the catalog's `list` carries the same
    // today-total for the pass's other readers, and the build
    // smoke binds the two equal. The flip form follows the flip's
    // own confer set: the packets at their flip sum ($790 + the
    // CFI pair at its flip prices, $79 + $119 = $988) plus the
    // component at six conferred tracks. (Multiplier cure, Nov 4,
    // 2026 — Money's verification: the build's first print counted
    // the fee once per conferred PACKET — $1,080 / $1,336; the
    // ruling's unit is the track — $935 / $1,162.)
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
    const todayTotal = packetSum + introComponentInAllAccess(conferredTracks.size);
    const flipTotal =
      packetSum +
      198 +
      introComponentInAllAccess(new Set([...conferredTracks, "cfi"]).size);
    return (
      `All-Access Pass: every Study Guide and every Exam System — the Firefighter I, ` +
      `Firefighter II, Fire Inspector I, Fire Inspector II, and EMT packets confer at ` +
      `purchase, and the CFI pair joins at the flip — and the intro line on every ` +
      `conferring track, at its $${INTRO_LINE_FEE} straight price inside the pass — ` +
      `bought together — $${p.price} ` +
      `(separately $${todayTotal} at today's prices; $${flipTotal} once the CFI pair ` +
      `joins at its flip prices)`
    );
  }
  const shortName = p.name.split(" — ")[0];
  if (p.slug === "emt-voucher-bundle") {
    // C7 presentation conform (Nov 4, 2026 — Money's presentation
    // note, verified at the seat): the $104 NREMT exam fee is a
    // voucher-value disclosure, never a Desk price, and must not
    // present as one. This bundle's straight sum ($262) is the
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

export default function PricingPage() {
  // SS-012 (Nov 4, 2026): the first card on this face whose
  // includes line states the readiness measures half (an Exam
  // System's SYSTEM_LINE or a PLUS term's PLUS_LINE, in this
  // page's own card order, through the same filter the sections
  // render by) carries the readiness-limits line beside its
  // includes line — one placement per face, adjacent to the
  // verdict's first mention (QA placement census, Nov 4, 2026).
  const firstStatingSlug = SECTIONS.flatMap(({ kind }) =>
    PRODUCTS.filter(
      (p) => p.kind === kind && !p.slug.endsWith("upgrade") && !p.gated,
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
              Includes an Exam System seat for each name on your roster. Published
              ahead under the readiness hold: when department offers open, seats
              activate when payment clears, and a cohort report follows weekly.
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
              and issued on the pilot path; there is no checkout for this card.
            </p>
          </article>
        </div>
        <p style={{ maxWidth: 680, marginTop: 16 }}>
          <RefundShortForm /> The <Link href="/legal#terms">Terms of Use</Link> and{" "}
          <Link href="/legal#privacy">Privacy</Link> are published alongside it.
        </p>
      </section>
      {/* SS-016 (Pin 5, Nov 4, 2026): the after-purchase path,
          stated whole in one place. Every limb is a fragment the
          estate already serves, gathered — the library is where
          purchases open (the packets' own includes: "in your
          library + in-app"); the voucher's delivery is its
          includes line's own words ("delivered to your library
          and Day 0 email"); the CFI join is the All-Access
          includes line's ("joins every holder automatically at
          the NFPA 1030 (2024) re-base flip"); seat activation is
          the department faces' standing sentence ("seats
          activate when payment clears"); the PLUS limb restates
          this page's own term note and the extension promise
          printed above. Nothing here promises a mechanic the
          estate does not already state. */}
      <section style={{ paddingTop: 0 }}>
        <h2>After you buy</h2>
        <p style={{ maxWidth: 680 }}>
          What you buy lands in your account library — every packet, bundle, and
          tool opens there. The EMT exam voucher is delivered to your library and
          by Day 0 email. The CFI packet joins All-Access holders automatically
          at the NFPA 1030 (2024) re-base flip. Crew and Bureau seats activate
          when payment clears. PLUS is one payment per term with no
          auto-renewal, and the pass-or-extend promise above governs its terms.
        </p>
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
    </>
  );
}
