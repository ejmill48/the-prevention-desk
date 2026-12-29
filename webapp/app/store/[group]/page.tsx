import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CERTS } from "@/lib/certs";
import { CERT_PATHWAY } from "@/lib/pathways";
import PathwayDevice from "@/components/PathwayDevice";
import CfiPipelineNote from "@/components/CfiPipelineNote";
import LadderGateServer from "@/components/LadderGateServer";
import { DoorCard, SprintCard } from "@/components/ProductDoorCard";
import type { SprintListState } from "@/components/SprintWaitlistForm";
import {
  groupBySlug,
  groupSections,
  productsForGroup,
} from "@/lib/product-groups";
import {
  bankLineFor,
  hazmatAwarenessBankCount,
  keyingFor,
  sampleServedFor,
} from "@/lib/desk-facts";
import { READINESS_LIMITS_LINE } from "@/lib/readiness-limits";
import { sampleHoldNote } from "@/lib/questions";
import type { Product } from "@/lib/types";

// Cache Components: the DEPARTMENT group reads the Sprint
// waitlist redirect state (?l= / ?le=) from searchParams — the
// state the waitlist form returns to — so this route renders at
// request time (blocking), the /products index's own pattern
// before it became the two-door hub.
export const instant = false;

export async function generateMetadata(
  props: PageProps<"/store/[group]">,
): Promise<Metadata> {
  const { group } = await props.params;
  const g = groupBySlug(group);
  if (!g) return {};
  const title = `${g.label} — ${g.fullName} — The Digital Store — The Prevention Desk`;
  return {
    title,
    alternates: { canonical: `/store/${g.slug}` },
    openGraph: {
      type: "website",
      siteName: "The Prevention Desk",
      url: `/store/${g.slug}`,
      locale: "en_US",
      title,
      description: g.line,
      images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: g.line,
      images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: title }],
    },
    description: g.line,
  };
}

/* A GROUP PAGE (Eric's direction, Nov 2, 2026 — final form
   07:40 PST: "inside each, that group's products laid out with
   purchase links; products surfaces carry only products being
   sold"). Each of the doors on /store (nine since the family
   fold, Change 1, Nov 3, 2026 — the member groups' doors stand
   inside their family sections there) opens onto its group
   here: the page opens with the door's own name (the Door
   Standard's §8 — the destination honors the door), and the
   group's products stand laid out in the door cards they always
   carried — same content, same figure posture (C-1: no figures
   on the cards; each card's door leads to its desk or to
   Pricing, exactly as on the old index). The mapping of record
   is lib/product-groups.ts. A group with no sellable products
   (HazMat Awareness · OPS · Technician) stands in its honest
   state and doors onward to where that desk's material lives —
   present, never absent (Presence Law). */

export default async function GroupPage(
  props: PageProps<"/store/[group]"> & {
    searchParams: Promise<{ l?: string; le?: string }>;
  },
) {
  await connection();
  const { group } = await props.params;
  // groupBySlug resolves the registered alias of record
  // (SS-010: "awareness" → the hazmat-awareness group), so the
  // Awareness desk's face serves at /store/awareness as well
  // as at its canonical slug; an unregistered slug 404s here.
  const g = groupBySlug(group);
  if (!g) notFound();
  const sp = await props.searchParams;
  const sprintState: SprintListState =
    sp.l === "1"
      ? "ok"
      : sp.le === "1"
        ? "bad-email"
        : sp.le === "2"
          ? "error"
          : null;

  const isRung = (p: Product) =>
    p.slug.endsWith("upgrade") || p.slug === "fi2-guide-upgrade";

  /* The card renderer — a desk's owner-ladder rungs render only
     inside the server gate (components/LadderGateServer), exactly
     as they did on the old index: a non-owner's payload never
     carries the rung. The Suspense key is the rung's order among
     the shelf's rungs, never its slug (React keys serialize into
     the flight payload too). */
  const renderCards = (products: Product[], accent?: string, chip = true) => {
    const rungs = products.filter(isRung);
    return products.map((p) =>
      isRung(p) ? (
        <Suspense key={`ladder-rung-${rungs.indexOf(p)}`} fallback={null}>
          <LadderGateServer slug={p.slug}>
            <DoorCard product={p} accent={accent} chip={chip} />
          </LadderGateServer>
        </Suspense>
      ) : p.kind === "sprint" ? (
        <SprintCard key={p.slug} product={p} sprintState={sprintState} />
      ) : (
        <DoorCard key={p.slug} product={p} accent={accent} chip={chip} />
      ),
    );
  };

  const main = productsForGroup(g);
  const sections = groupSections(g);

  /* SS-012 desk coverage (the seat's word + QA's desk
     arbitration, Nov 4, 2026): desk coverage follows the text —
     every selling face that STATES the readiness measures half
     carries the limits line adjacent. A cert desk's Exam System
     card prints the catalog's System factory blurb as its
     purpose line ("per-domain scoring that shows you exactly
     where you're weak") — the measures half stated in words —
     so the line stands under that desk's card grid, in the
     same under-grid cite register the cert faces use. The
     condition keys on the same shelf data that prints the
     blurb: the desk's Exam System card standing on the shelf
     with a figure-free purpose line (the DoorCard's own print
     condition, components/ProductDoorCard). It resolves true
     on exactly the six cert desks — ff1 · ff2 · emt · fi1 ·
     fi2 · cfi — and on no other group: no other desk's cards
     state the measures half in words (QA's arbitration rules
     the Systems Bundle's "timed, scored practice" OUT —
     scoring with no domain and no aim). */
  const systemCardPrints =
    g.kind === "cert" &&
    main.some((p) => p.slug === `${g.cert}-system` && !p.blurb.includes("$"));

  return (
    /* Estate Conform Wave 2 (Nov 15, 2026): the commerce scope
       (.cmr in globals.css) carries the Station Palette for this
       template — dress only: the door cards, their figures, and
       every kind's standing prose stand exactly as built. */
    <div className="cmr">
      <section>
        {g.cert && <PathwayDevice pathway={CERT_PATHWAY[g.cert]} edge={g.cert} />}
        <p className="eyebrow">The Digital Store · {g.fullName}</p>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>{g.label}</h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          {g.line}
        </p>
        {/* FL-1 (seat disposition on the Panel's P-5 rotation,
            Nov 5, 2026): the founding line of record stands at
            the head of every shelf, in the /pricing pattern —
            the rule of record binds every public price, and the
            shelves print the founding prices. The line verbatim;
            the founder definition lives on /pricing and is not
            restated here. */}
        <p style={{ maxWidth: 680, marginTop: 8 }}>
          <b>
            Founding prices — for the founders who join now and grow with us. When
            prices step up, founders keep theirs.
          </b>
        </p>
        {g.cert && (
          <p style={{ maxWidth: 680, marginTop: 8 }}>
            {CERTS[g.cert].name} · {CERTS[g.cert].org} — the desk&apos;s own face stands at{" "}
            <Link href={`/cert/${g.cert}`}>the {CERTS[g.cert].name} desk</Link>, where the
            packet cards carry their prices.
          </p>
        )}
        {/* SS-011 + SS-017 (Pin 5, Nov 4, 2026; print forms
            conformed to the Division's Selling-Face Facts Sheet,
            the seat's single source, Nov 4, 2026): the desk's
            facts, stated on the face that sells — the count with
            its state (FF-I prints 158 LIVE; FI-II's timed 102
            prints as its own figure) and the dated keying, both
            lifted from the sheet via lib/desk-facts. The hold
            disclosure reads the one hold-truth source
            (sampleHoldNote, lib/questions): it prints the ruled
            H04 sentence, in the track's own name, exactly where
            a hold stands — FF-I (ff1-143) and FF-II (the SS-019
            Q12 hold) — and nowhere else (SS-013 / SS-018). */}
        {g.cert && (
          <p style={{ maxWidth: 680, marginTop: 8 }}>
            Keyed to {keyingFor(g.cert)}. The {CERTS[g.cert].short} bank holds{" "}
            {bankLineFor(g.cert)}; the free sample{" "}
            {sampleServedFor(g.cert) >= 15
              ? "serves its fixed 15"
              : `serves ${sampleServedFor(g.cert)} of its fixed 15`}
            .{sampleHoldNote(g.cert) && <> {sampleHoldNote(g.cert)}</>}
          </p>
        )}
      </section>

      {g.cert && <CfiPipelineNote cert={g.cert} />}

      {g.kind === "cert" && (
        <section className="cmr-band" style={{ paddingTop: 32 }}>
          {g.slug === "ff2" && (
            <p className="lede" style={{ maxWidth: 680, marginBottom: 16 }}>
              <b>This bank is growing,</b> on the Desk&apos;s standing
              growth path — thin spots first, and every
              added question passes the same citation check as the first ones before it ships.
            </p>
          )}
          <div className="cards">{renderCards(main, `acc-${g.cert}`, false)}</div>
          {systemCardPrints && (
            <p className="cite" style={{ marginTop: 14 }}>
              {READINESS_LIMITS_LINE}
            </p>
          )}
        </section>
      )}

      {g.kind === "bundles" && (
        <section className="cmr-band" style={{ paddingTop: 32 }}>
          <div className="cards">{renderCards(main)}</div>
        </section>
      )}

      {g.kind === "all-access" && (
        <>
          <section className="cmr-band" style={{ paddingTop: 32 }}>
            <div className="cards">{renderCards(main)}</div>
            {/* SS-011 (Pin 5; conformed to the facts sheet,
                Nov 4, 2026): no estate total prints here — the
                sheet carries no estate figure of record, and a
                face prints no figure its source does not carry. */}
            <p style={{ maxWidth: 680, marginTop: 16 }}>
              The Desk&apos;s six banks stand behind this pass in full — every one
              behind its own desk&apos;s door on{" "}
              <Link href="/store">The Digital Store</Link>.
            </p>
          </section>
          {sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              className="cmr-band"
              style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}
            >
              <h2>{s.title}</h2>
              {/* The PLUS lede, carried whole from the old index's
                  #plus section — the terms' standing explanation,
                  unedited. */}
              <p className="lede" style={{ marginBottom: 18 }}>
                The practice layer: the 50-question Timed Run — Fire Inspector II, at real Exam 67 pace — the PLUS
                games (Lookup Racer in the Desk app, and the Training Lab&apos;s word games — two fire-code crosswords and a daily word search — same PLUS account), the
                puzzle and Daily Size-Up archives. Terms
                only: pick a length, your rate is locked for the whole term. No monthly plan, no
                auto-renew surprises. Start with the 3-month term — one exam cycle.
                Exam in the next few weeks? Skip PLUS — go straight to the System or
                Track for your desk.
              </p>
              <div className="cards">{renderCards(s.products, "acc-plus")}</div>
              {/* U9 V5 pass-or-extend (PASSED AS DRAFTED Oct 26, 2026):
                  the headline prints WITH its bounds in the same
                  breath — the passed clause text entire, one unit
                  under the term cards. The clause also lives on the
                  legal page (G-3). No surface prints the slogan
                  unbacked. It stands here beside the terms it
                  governs, as it stood on the old index. */}
              <h3 style={{ marginTop: 26, marginBottom: 6 }}>Pass, or your access extends until you do.</h3>
              <p style={{ maxWidth: 680, marginTop: 0 }}>
                PLUS is bought against an exam date, and exam dates move. If your paid term is ending and
                your exam is still ahead of you — or you have sat it and it did not go your way — your
                access extends once, free. Show us the booking or the score report: your term extends to
                your exam date plus 30 days, up to 90 extra days in all. The extension can be claimed
                once, and it is void if the booking it rests on is cancelled. An extension is time, not
                money: taking it does not use up or change any other right in this policy, and it never
                stacks with a refund or becomes a credit. This promise is personal to PLUS members — crew
                and department plans are not part of it.
              </p>
            </section>
          ))}
        </>
      )}

      {g.kind === "department" && (
        <>
          <section className="cmr-band" style={{ paddingTop: 32 }}>
            <h2 id="crew" style={{ marginBottom: 12 }}>Crews &amp; cohorts</h2>
            {/* The crew shelf's standing prose, carried whole from
                the old index's crew section — the packs' seat,
                refund, and quote terms, unedited (figures retired
                under C-1 there stand retired here). */}
            <p className="lede" style={{ marginBottom: 12 }}>
              One purchase covers the roster: each seat is one person&apos;s own Exam System access —
              any title — assigned by our team from your roster, and unused seats refund under the same 7-day
              rule as everything else. If you refund part of a pack, the seats you keep reprice to
              what they would have cost bought straight — no refunding your way into big-pack pricing
              on a smaller crew.
            </p>
            <p style={{ maxWidth: 680, color: "var(--body)", marginBottom: 12 }}>
              Crew 5 and Crew 10 sell through Pricing — the cards
              below door straight there, and prices and checkout live on that page; bigger rosters, Department All-Titles, Guide-only seats, and
              purchase-order or tax-exempt orders go through a quote instead — we send
              a written itemized quote, and hold the quoted price for 30 days.
            </p>
            <p style={{ maxWidth: 680, color: "var(--body)", marginBottom: 20 }}>
              After any
              purchase, our team sets the pack up with you: you send the roster, seats are bound
              to named people, and seats start when the member first signs in, not when the
              invoice clears. Questions before you buy:{" "}
              <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>.
            </p>
            <div className="cards">{renderCards(main)}</div>
          </section>
          {sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              className="cmr-band"
              style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}
            >
              <h2>{s.title}</h2>
              {s.lede && (
                <p className="lede" style={{ marginBottom: 20 }}>
                  {s.lede}
                </p>
              )}
              <div className="cards">{renderCards(s.products)}</div>
            </section>
          ))}
        </>
      )}

      {g.kind === "cert" &&
        sections.map((s) => (
          <section
            key={s.id}
            id={s.id}
            className="cmr-band"
            style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}
          >
            <h2>{s.title}</h2>
            {s.lede && (
              <p className="lede" style={{ marginBottom: 20 }}>
                {s.lede}
              </p>
            )}
            <div className="cards">{renderCards(s.products)}</div>
          </section>
        ))}

      {g.kind === "hazmat-empty" && g.slug === "hazmat-awareness" && (
        <section className="cmr-band" style={{ paddingTop: 32 }}>
          <div className="card">
            <span className="status">Nothing sold here yet</span>
            <h3 style={{ marginTop: 8 }}>No products are sold for this desk today</h3>
            <p>
              This desk&apos;s material is practicals and drills — hands-on content that
              stands on the desk&apos;s own face, not products on a shelf: the
              Practicals skill sheets, the ERG Lookup Drill, the Photo ID Decks, and
              the Test Day page. When products are sold for this desk, they will
              stand here, behind this door.
            </p>
            <p style={{ marginTop: 10 }}>
              <Link className="btn" href={g.deskHref!}>
                Open the {g.fullName} desk →
              </Link>
            </p>
          </div>
          {/* SS-010 (Pin 5, Nov 4, 2026): the Awareness desk's full
              product face — the six questions answered in their
              honest form for a desk with nothing sold. Every limb
              is grounded in the Division's Catalog Pin for this
              door (Nov 4, 2026): the keying is NFPA 470 (2022),
              Chapter 5 — the level's three JPRs, named with their
              section numbers — with the DOT ERG riding with it;
              the count is the pin's SERVING figure (66, the
              Awareness half of the HazMat family's 116 serving
              items; the staged total never prints), computed from
              the loaded cleared corpus (lib/desk-facts); the
              duration answer is the true one (nothing sold,
              nothing to expire); the Photo ID Decks' member tier
              is the site map's own statement of record; the
              after-purchase path stands whole on /pricing
              (SS-016) and is pointed to, not restated. This face
              serves at the canonical slug and at the registered
              /store/awareness alias alike (GROUP_SLUG_ALIASES). */}
          <p style={{ maxWidth: 680, marginTop: 16 }}>
            Keyed to NFPA 470 (2022), Chapter 5 — the Awareness level&apos;s three
            JPRs: §5.2.1 recognition and identification of hazardous
            materials/WMD · §5.3.1 initiate protective actions · §5.4.1
            notification — with the DOT Emergency Response Guidebook (ERG)
            riding with it. The desk&apos;s serving corpus holds{" "}
            {hazmatAwarenessBankCount()} questions, the Awareness half of the
            HazMat family&apos;s 116 serving items. Nothing is
            sold for this desk, so nothing here carries a term, an expiry, or a
            renewal: the Practicals and Test Day faces stand open, and the Photo
            ID Decks are member tier, as the desk itself states. What happens
            after any Desk purchase stands whole on{" "}
            <Link href="/pricing">Pricing</Link>.
          </p>
        </section>
      )}

      {g.kind === "hazmat-empty" && g.slug !== "hazmat-awareness" && (
        <section className="cmr-band" style={{ paddingTop: 32 }}>
          <div className="card">
            <span className="status">Nothing sold here yet</span>
            <h3 style={{ marginTop: 8 }}>No products are sold for this desk today</h3>
            <p>
              This desk&apos;s material is practicals and drills — hands-on content that
              stands on the desk&apos;s own face, not products on a shelf. When products
              are sold for this desk, they will stand here, behind this door.
            </p>
            <p style={{ marginTop: 10 }}>
              <Link className="btn" href={g.deskHref!}>
                Open the {g.fullName} desk →
              </Link>
            </p>
          </div>
        </section>
      )}

      {g.kind === "technician" && (
        <section className="cmr-band" style={{ paddingTop: 32 }}>
          <div className="card" style={{ borderStyle: "dashed" }}>
            <span className="status">Still completing</span>
            <h3 style={{ marginTop: 8 }}>The Technician desk is still completing</h3>
            <p>
              No Technician products are sold today, and this door promises no date.
              HazMat&apos;s live desks are Awareness and Operations; the HazMat chooser
              carries Technician in the same honest state.
            </p>
            <p style={{ marginTop: 10 }}>
              <Link className="btn" href="/cert/hazmat">
                Open the HazMat chooser →
              </Link>
            </p>
          </div>
        </section>
      )}

      <section className="cmr-band" style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}>
        <p>
          Every group stands on <Link href="/store">The Digital Store</Link> — the
          seven doors. Merchandise is the other store, behind the{" "}
          <Link href="/products">Products</Link> doors.
        </p>
      </section>
    </div>
  );
}
