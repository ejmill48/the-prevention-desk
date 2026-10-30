import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import { PRODUCTS, productsForCert } from "@/lib/products";
import type { Product } from "@/lib/types";
import LadderGateServer from "@/components/LadderGateServer";
import SampleReport from "@/components/SampleReport";
import SampleAutopsy from "@/components/SampleAutopsy";
import AccuracyProof from "@/components/AccuracyProof";
import JoinFreeBand from "@/components/JoinFreeBand";
import DoorRow from "@/components/DoorRow";
import CfiPipelineNote from "@/components/CfiPipelineNote";
import SprintWaitlistForm, {
  type SprintListState,
} from "@/components/SprintWaitlistForm";
import CertCover, { coverFor } from "@/components/CertCover";
import TrackCoin from "@/components/TrackCoin";
import { CERT_PATHWAY, PATHWAYS, pathwayForProduct } from "@/lib/pathways";
import PathwayDevice from "@/components/PathwayDevice";

export const metadata: Metadata = {
  title: "Products — The Prevention Desk",
  alternates: { canonical: "/products" },
  openGraph: {
    title: "Products — The Prevention Desk",
    description: "Study guides, exam systems, bundles, PLUS membership terms, crew packs, and the Sprint Challenge. Original questions, source citations, honest pricing.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Products — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Products — The Prevention Desk",
    description: "Study guides, exam systems, bundles, PLUS membership terms, crew packs, and the Sprint Challenge. Original questions, source citations, honest pricing.",
    images: ["/og-image.png"],
  },
  description:
    "Study guides, exam systems, bundles, PLUS membership terms, crew packs, and the Sprint Challenge. Original questions, source citations, honest pricing.",
};

// Cache Components: this route reads the launch-list redirect state
// (?l= / ?le=) from searchParams, so it renders at request time
// (blocking) — the same pattern as the login page — instead of
// falling out of the prerender into a shell.
export const instant = false;

/* Pricing Simplification C-1 — RULED AS FORM A (Eric, Oct 28, 2026):
   /pricing is the ONE full restatement of the shelf (prices + Move 4
   includes + the founding line); this page is its INDEX — families
   and tracks, what each is for, doors to the cert faces and to
   /pricing — carrying NO price figures of its own (no $ amounts, no
   struck prices, no deposit figures). The selling card (price block,
   includes list, buy control) therefore no longer renders here: a
   product presents as a DOOR card — status, name, its figure-free
   purpose line, and the door. Prices live on /pricing, the cert
   faces, and checkout (transaction surfaces, not restatements). */
function doorFor(product: Product): { href: string; label: string } {
  return product.cert
    ? { href: `/cert/${product.cert}`, label: "Open the desk →" }
    : { href: "/pricing", label: "See it on Pricing →" };
}

function DoorCard({
  product,
  accent,
  chip = true,
  anchor = true,
}: {
  product: Product;
  accent?: string;
  chip?: boolean;
  /** Whether this card carries the product's slug as its element id.
   *  The Next-Rep Rail's "See it →" doors target /products#<slug>
   *  (Link Sweep F-4), so each product's canonical card carries the
   *  anchor; a product rendered twice suppresses it on the duplicate
   *  (the Exam Room Kits render in their desk's track section AND on
   *  the bundles shelf — the shelf card carries the anchor). */
  anchor?: boolean;
  /** The pathway chip rides cards that travel WITHOUT their section —
   *  the bundles shelf, mixed grids. Inside a desk's own section the
   *  section banner + heading already carry the label, and the chip
   *  panel (Oct 24, 2026) ruled the third repetition wallpaper:
   *  KEEP-BUT-CHANGE — suppress in-section, keep everywhere else. */
}) {
  const door = doorFor(product);
  return (
    <article
      className={`card ${accent ?? ""}`}
      id={anchor ? product.slug : undefined}
    >
      <span className="status">{labelFor(product)}</span>
      {/* Pathway chip (Q5 — rides the first theming wave, Oct 24, 2026):
          the pathway named in words, in the pathway primary (W-B5:
          edge = cert shade, chip = pathway primary, name in the band).
          Cross-pathway products (All-Access, PLUS, crew) carry no chip. */}
      {chip &&
        (() => {
          const pw = pathwayForProduct(product);
          return pw ? (
            <span className={`pw-chip pw--${pw}`}>{PATHWAYS[pw].name}</span>
          ) : null;
        })()}
      <h3>{product.name}</h3>
      {/* The purpose line is the catalog blurb — printed only when it
          carries no price figure. A blurb that states a figure (the
          owner-rung and PLUS-term blurbs, the kits' cross-sell lines)
          never prints on the index; the product presents by name and
          door, and its figures live on its transaction surfaces. */}
      {!product.blurb.includes("$") && <p>{product.blurb}</p>}
      <p style={{ marginTop: 10 }}>
        <Link href={door.href}>{door.label}</Link>
      </p>
      {product.slug === "fi2-exam-room-kit" && (
        <p style={{ marginTop: 10 }}>
          <Link href="/kit/fi2">See everything inside the Kit →</Link>
        </p>
      )}
      {product.slug === "ff1-exam-room-kit" && (
        <p style={{ marginTop: 10 }}>
          <Link href="/kit/ff1">See everything inside the Kit →</Link>
        </p>
      )}
    </article>
  );
}

/* The Sprint Challenge's unit on the index: the waitlist itself (a
   signup, not a transaction — nobody is charged from it), its honest
   cite, and the door to its restatement. Its catalog blurb and
   includes carry the seat figure, so neither prints here (C-1). */
function SprintCard({
  product,
  sprintState,
}: {
  product: Product;
  sprintState?: SprintListState;
}) {
  return (
    <article className="card" id="sprint-waitlist">
      <span className="status">{labelFor(product)}</span>
      {(() => {
        const pw = pathwayForProduct(product);
        return pw ? (
          <span className={`pw-chip pw--${pw}`}>{PATHWAYS[pw].name}</span>
        ) : null;
      })()}
      <h3>{product.name}</h3>
      <div style={{ marginTop: 12 }}>
        <SprintWaitlistForm state={sprintState ?? null} />
        <p className="cite" style={{ marginTop: 8 }}>
          First cohort forms at 10 seats — the Sprint Challenge is not on sale yet, and nobody is
          charged today. Joining adds the email you submit to the Sprint Challenge waitlist.
          Cohort dates are announced to this list first.
        </p>
      </div>
      <p style={{ marginTop: 10 }}>
        <Link href="/pricing">See the Sprint Challenge on Pricing →</Link>
      </p>
    </article>
  );
}

/* Track badges on the catalog wall — Eric's assignment (Oct 22, 2026):
   ff2 → Fire Track · fi1 → Training Track · cfi → Life Safety Track.
   Every slug not listed here keeps its cover/coin art.
   G-14 CONFORM (Eric's ruling, Oct 29, 2026): the cfi tile's generic
   Life Safety badge is superseded — the tile now carries the dedicated
   CFI emblem of record, Candidate B (the shield), at
   /brand/nfpa-cfi-emblem.png. The ff2/fi1 badge assignments stand. */
const TILE_BADGES: Record<string, { src: string; alt: string }> = {
  ff2: { src: "/brand/badge-fire-track.png", alt: "Fire Track badge — Firefighter II, The Prevention Desk" },
  fi1: { src: "/brand/badge-training-track.png", alt: "Training Track badge — ICC Fire Inspector I, The Prevention Desk" },
  cfi: { src: "/brand/nfpa-cfi-emblem.png", alt: "CFI shield emblem — NFPA Certified Fire Inspector, The Prevention Desk" },
};

function labelFor(p: Product): string {
  switch (p.kind) {
    case "packet":
      return p.slug.endsWith("upgrade") || p.slug === "fi2-guide-upgrade"
        ? "Owner ladder price"
        : "Training packet";
    case "bundle":
      return "Bundle";
    case "plus_term":
      return "PLUS — locked term, rate locked";
    case "crew":
      return "Crew pack";
    case "sprint":
      return "Quarterly cohort";
    case "tool":
      return "Career tool";
    case "diagnostic":
      // Unreachable on this page by construction (no shelf iterates
      // kind "diagnostic" — Diagnostic Code Enforcement, Oct 26, 2026);
      // the case exists so the kind union stays exhaustive.
      return "Readiness program";
    case "field-mode":
      // Unreachable on this page by construction (no shelf iterates
      // kind "field-mode" — Run #5, Oct 27, 2026); the case exists
      // so the kind union stays exhaustive.
      return "Field program";
    case "retake-reset":
      // Unreachable on this page by construction (no shelf iterates
      // kind "retake-reset" — U10 Rescue Door, Oct 27, 2026); the
      // case exists so the kind union stays exhaustive.
      return "Rescue engagement";
    case "td_membership":
      // Unreachable on this page by construction (no shelf iterates
      // kind "td_membership" — the membership's storefront placement
      // is a launch-sitting act, Commerce Wiring Batch, Oct 28,
      // 2026); the case exists so the kind union stays exhaustive.
      return "Training Division membership — annual term";
    case "gauge":
      // The Gauge (adopted Oct 29, 2026): the door renders on its
      // track's section of this index as a door card (figure-free,
      // per C-1); its completion rung is a "packet"-kind ladder
      // SKU and labels with the ladder above.
      return "The Gauge — diagnostic door";
  }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ l?: string; le?: string }>;
}) {
  await connection();
  const sp = await searchParams;
  const sprintState: SprintListState =
    sp.l === "1"
      ? "ok"
      : sp.le === "1"
        ? "bad-email"
        : sp.le === "2"
          ? "error"
          : null;
  const bundles = PRODUCTS.filter(
    (p) => p.kind === "bundle" && !p.gated,
  );
  // Build Your Own Bundle RETIRED Oct 28, 2026 (Pricing Simplification
  // Move 3): no picker, no pick list — the fixed bundles below are the
  // bundle story.
  const plusTerms = PRODUCTS.filter((p) => p.kind === "plus_term");
  const crewAndSprint = PRODUCTS.filter((p) => p.kind === "crew" || p.kind === "sprint");

  return (
    <>
      <section id="samples">
        {/* Visual cleanup (Oct 24, 2026): the intro is a hero panel, not a
            prose stack — the lede carries full body brightness (it was
            rendering in the small-print grey, dimmer than body text), and
            the two utility lines ride as a chip row so their links never
            wrap mid-phrase. Copy is byte-identical; structure only. */}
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
            Four shelves, stated plainly: free samples on every desk; training packets bought per
            title; bundles that never stack with owner prices; and PLUS, the paid practice
            layer, sold in locked terms only. Everything is original, cited, and reviewed by
            working professionals.
          </p>
          <p style={{ maxWidth: 680, marginTop: 12 }}>
            We build the study desk we wished we&apos;d had: original, code-cited prep that
            teaches why every answer is right — so candidates don&apos;t just pass the exam, they
            show up better at the job they were hired to do.
          </p>
          <div
            style={{
              display: "grid",
              gap: 10,
              marginTop: 18,
            }}
          >
            <p
              style={{
                border: "1px solid var(--line)",
                borderRadius: 10,
                padding: "10px 14px",
                margin: 0,
              }}
            >
              Approving this as an expense? <Link href="/one-pager">The one-pager</Link> puts
              the whole Desk — what it is, every price, the full refund policy — on a single
              printable page for an employer, training officer, or partner.
            </p>
            <p
              style={{
                border: "1px solid var(--line)",
                borderRadius: 10,
                padding: "10px 14px",
                margin: 0,
              }}
            >
              Buying for someone else? <Link href="/gift">Give a gift</Link> — full price, named
              for one person, delivered into their own account.
            </p>
          </div>
        </div>
      </section>

      {/* Emblem placement P02 (Placement Design §2): the catalog wall —
          a wall of badges, not a list of links. One dark tile per cert:
          the adopted cover where it exists (≥240px render), the cert's
          name in the tile template where the cover is still owed (D-06),
          and the company-name attribution in every tile. The whole tile
          clicks to the cert's one home. (C-1, Oct 28, 2026: the tiles'
          price lines retired with the rest of this page's figures —
          a tile now names the family's products, figure-free.) */}
      <section style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }} aria-label="The catalog wall">
        <div className="wall">
          {CERT_ORDER.map((slug) => {
            const cert = CERTS[slug];
            const guide = PRODUCTS.find((p) => p.slug === `${slug}-guide`);
            const system = PRODUCTS.find((p) => p.slug === `${slug}-system`);
            return (
              <Link key={slug} href={`/cert/${slug}`} className="wall-tile">
                {/* S-4 (Family Law 5): where CertCover renders null (no
                    adopted cover yet), the track coin holds the tile's
                    display slot; an adopted cover displaces the coin. */}
                {/* Eric's track-badge carve-outs (Oct 22, 2026, mapping
                    confirmed by his tap): ff2 → Fire Track flame badge,
                    fi1 → Training Track badge, cfi → Life Safety Track
                    badge. These tiles only. Badges produced clean from
                    his concept board (files/brand/track-badges-2026-10-22/).
                    Amendment 4 wave (Oct 22, 2026): the fi2 tile's cover
                    is now Eric's uploaded ICC FI-II emblem via COVERS
                    (the adopted fi2-cover strike is kept on file), the
                    fi1 tile badge above is untouched, and the ff1 tile's
                    fallback door art is the cadet emblem per Amendment 6
                    Q4 — see the wave execution record.
                    G-14 (Oct 29, 2026): the cfi line of the carve-out
                    above is superseded — TILE_BADGES.cfi serves the
                    dedicated CFI shield (Candidate B) from this wave;
                    the generic Life Safety badge stands for CFI
                    nowhere on this wall. */}
                {TILE_BADGES[slug] ? (
                  /* eslint-disable-next-line @next/next/no-img-element -- produced badge masters, display duty */
                  <img
                    src={TILE_BADGES[slug].src}
                    alt={TILE_BADGES[slug].alt}
                    className="track-coin"
                    width={176}
                    height={176}
                    loading="lazy"
                  />
                ) : coverFor(slug) ? (
                  <CertCover slug={slug} className="wall-cover" />
                ) : (
                  <TrackCoin slug={slug} />
                )}
                <span className="wall-name">{cert.name}</span>
                <span className="wall-price">
                  {guide && system ? "Study Guide · Exam System" : cert.org}
                </span>
                <span className="wall-proof">
                  {cert.org}
                </span>
                <span className="wall-attr">THE PREVENTION DESK</span>
              </Link>
            );
          })}
          <Link href="/cert/hazmat-awareness" className="wall-tile">
            {/* Eric's art (uploaded Oct 22, 2026): the HAZMAT AWARENESS
                gas-mask emblem. Served from the cleaned pass Eric
                authorized (meter screen reads a crisp 20.9; everything
                else = his art untouched). His raw upload stays filed as
                the source master
                (files/brand/card-emblems-eric-uploads-2026-10-22/). */}
            <picture>
              <source
                type="image/webp"
                srcSet="/brand/hazmat-awareness-cover-480.webp 480w, /brand/hazmat-awareness-cover-768.webp 768w, /brand/hazmat-awareness-cover-1024.webp 1024w, /brand/hazmat-awareness-cover.webp 1254w"
                sizes="(max-width: 900px) 92vw, 880px"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- Eric-uploaded emblem master with generated WebP derivatives */}
              <img src="/brand/hazmat-awareness-cover.png" alt="HazMat Awareness emblem — The Prevention Desk" className="wall-cover" loading="lazy" />
            </picture>
            <span className="wall-name">HazMat Awareness</span>
            <span className="wall-price">NFPA 470 · Chapter 5</span>
            <span className="wall-proof">Practicals + ERG drill live</span>
            <span className="wall-attr">THE PREVENTION DESK</span>
          </Link>
          <Link href="/cert/hazmat-operations" className="wall-tile">
            {/* Eric's art of record (uploaded Oct 22, 2026): the HAZMAT OPS
                helmet emblem. His exact bytes are the master
                (files/brand/card-emblems-eric-uploads-2026-10-22/); the
                estate's earlier hazmat strikes are a DIFFERENT piece and
                were not used. */}
            <picture>
              <source
                type="image/webp"
                srcSet="/brand/hazmat-operations-cover-480.webp 480w, /brand/hazmat-operations-cover-768.webp 768w, /brand/hazmat-operations-cover-1024.webp 1024w, /brand/hazmat-operations-cover.webp 1254w"
                sizes="(max-width: 900px) 92vw, 880px"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- Eric-uploaded emblem master with generated WebP derivatives */}
              <img src="/brand/hazmat-operations-cover.png" alt="HazMat Operations emblem — The Prevention Desk" className="wall-cover" loading="lazy" />
            </picture>
            <span className="wall-name">HazMat Operations</span>
            <span className="wall-price">NFPA 470 · Operations</span>
            <span className="wall-proof">Practicals — how the evaluation runs</span>
            <span className="wall-attr">THE PREVENTION DESK</span>
          </Link>
          <Link href="/cert/driver-operator" className="wall-tile">
            {/* Driver/Operator card emblem: the generated clean pass
                (visor-reflection pump-panel piece), generated at Eric's
                request and approved by him in main chat Oct 22, 2026 —
                it takes this card over from his uploaded engine piece of
                the same evening, which stays filed untouched as a master
                (files/brand/card-emblems-eric-uploads-2026-10-22/).
                Succession flagged to Eric; one word restores the upload. */}
            <picture>
              <source
                type="image/webp"
                srcSet="/brand/driver-operator-cover-480.webp 480w, /brand/driver-operator-cover-768.webp 768w, /brand/driver-operator-cover-1024.webp 1024w, /brand/driver-operator-cover.webp 1254w"
                sizes="(max-width: 900px) 92vw, 880px"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- approved emblem master with generated WebP derivatives */}
              <img src="/brand/driver-operator-cover.png" alt="Driver/Operator emblem — The Prevention Desk" className="wall-cover" loading="lazy" />
            </picture>
            <span className="wall-name">Driver/Operator</span>
            <span className="wall-price">NFPA 1010</span>
            <span className="wall-proof">Lab packs live</span>
            <span className="wall-attr">THE PREVENTION DESK</span>
          </Link>
          <Link href="/pricing" className="wall-tile">
            <picture>
              <source
                type="image/webp"
                srcSet="/brand/master-emblem-480.webp 480w, /brand/master-emblem-768.webp 768w, /brand/master-emblem.webp 1536w"
                sizes="(max-width: 900px) 92vw, 420px"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- adopted master emblem, shared cover for All-Access per the placement map */}
              <img src="/brand/master-emblem.png" alt="Master emblem — The Prevention Desk" className="wall-cover" loading="lazy" />
            </picture>
            <span className="wall-name">All-Access Pass</span>
            <span className="wall-price">All 12 packets</span>
            <span className="wall-proof">Every desk, one pass</span>
            <span className="wall-attr">THE PREVENTION DESK</span>
          </Link>
        </div>
      </section>

      {/* DoorRow (Organization Pass, Oct 21, 2026): P1 Phase A for the
          webapp — the door index the Oct 19 panel adopted, naming every
          category on the page. It sits directly below the catalog wall,
          and it names only sections that always render (the conditional
          start-free band carries no door — P13). */}
      <DoorRow
        label="Product categories"
        doors={[
          { href: "#tracks", label: "Shop by track" },
          { href: "#track-ff1", label: "The packets, desk by desk" },
          { href: "#plus", label: "Prevention Desk PLUS" },
          { href: "#bundles", label: "Bundles & the All-Access Pass" },
          { href: "#career-tools", label: "Career tools" },
          { href: "#crew", label: "Crews & cohorts" },
        ]}
      />

      <section style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}>
        <div className="card" style={{ borderLeft: "6px solid var(--ember)" }}>
          <span className="status">Terms, plainly</span>
          <h3 style={{ marginTop: 8 }}>📜 The deal, before the shelf</h3>
          <p>
            The refund rule lives in full on the <Link href="/legal">Legal page</Link>. One
            carve-out: on the EMT Voucher Bundle, once the voucher code is revealed its
            voucher portion is non-refundable (the rest follows the standard rule).{" "}
            <b>Seats:</b> every purchase is licensed to one person — crew
            packs are one seat per named person. <b>PLUS:</b> term-only, paid once, never
            auto-renews. Questions go to <Link href="/help">Help &amp; Contact</Link>.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}>
        <div className="card" style={{ borderLeft: "6px solid var(--ember)" }}>
          <span className="status">Start here</span>
          <h3>🤔 Not sure where to start?</h3>
          <p>
            <b>Step 1:</b> Play the free 15-question sample on your certification page — two
            minutes, no account to play it. <b>Step 2:</b> Save it and read your diagnostic — it
            names your weakest domain. <b>Step 3:</b> Buy the one packet that fixes it: the Study
            Guide if you need the teaching, the Exam System if you learn by testing.
            Start with one packet, not the whole shelf.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}>
        <AccuracyProof evidence="inspector" />
      </section>

      {/* Edition-checker door (Run #35, Oct 26, 2026): the checker's
          NAMED HOME is every cert desk + /products. It rides directly
          under the accuracy-proof shelf — the proof zone of this page —
          as a free-tool card, no price on it by the run's terms. */}
      <section style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}>
        <Link className="card linkcard" href="/edition-checker" style={{ display: "block" }}>
          <span className="status">Free tool</span>
          <h3 style={{ marginTop: 8 }}>📅 Is this edition current?</h3>
          <p>
            Pick your exam and see the edition it actually tests on — both editions,
            where the exam body runs two code years — read from the exam body&apos;s
            own surface — and which named products are keyed a cycle behind, with
            the source printed for every fact. Free, no account.
          </p>
        </Link>
      </section>

      <section id="tracks" style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}>
        <p className="eyebrow">Pathways</p>
        <h2>Where each desk sits</h2>
        <p className="lede" style={{ marginBottom: 20 }}>
          Buy for the rung you are on — the ladders show what comes before and after it.
        </p>
        <div className="cards">
          <article className="card acc-ff2">
            <span className="status">Firefighter pathway</span>
            <h3><span aria-hidden="true">🚒</span> The recruit stack</h3>
            <p>
              <Link href="/cert/ff1">Firefighter I</Link> →{" "}
              <Link href="/cert/ff2">Firefighter II</Link> →{" "}
              <Link href="/cert/fire-officer-1">Fire Officer I</Link> (its desk is
              reserved — the bank is in build) →{" "}
              <Link href="/cert/driver-operator">Driver/Operator</Link> ⚒ — with the rungs academies expect
              alongside them: <Link href="/cert/hazmat-awareness">HazMat Awareness</Link>,{" "}
              <Link href="/cert/hazmat-operations">HazMat Operations</Link>, and{" "}
              <Link href="/cert/emt">NREMT EMT</Link>.
            </p>
            <p>Free sample · Study Guide · Exam System on every live rung. ⚒ marks a hands-on practical exam — Driver/Operator&apos;s is a driving course and pumping evolutions.</p>
          </article>
          <article className="card acc-cfi">
            <span className="status">Inspector pathway</span>
            <h3><span aria-hidden="true">🔍</span> The prevention ladder</h3>
            <p>
              <Link href="/cert/fi1">ICC Fire Inspector I</Link> →{" "}
              <Link href="/cert/fi2">ICC Fire Inspector II</Link> →{" "}
              <Link href="/cert/cfi">NFPA Certified Fire Inspector</Link> — climbed in order by
              most candidates: Fire Inspector II requires Fire Inspector I certification, while
              the CFI (NFPA 1030) is a separate credential you can sit on a high-school diploma.
            </p>
            <p>Free sample · Study Guide · Exam System on every live rung.</p>
          </article>
        </div>
      </section>

      {CERT_ORDER.map((slug) => (
        <section key={slug} id={`track-${slug}`} style={{ paddingTop: 0 }}>
          {/* Pathway header device on the catalog's desk header (Pathway
              Theming application map: hub/catalog headers take the device
              in the pathway primary, edged in the cert shade). */}
          <PathwayDevice pathway={CERT_PATHWAY[slug]} edge={slug} />
          <h2>
            {CERTS[slug].name}
          </h2>
          <CfiPipelineNote cert={slug} />
          {slug === "ff2" && (
            <p className="lede" style={{ maxWidth: 680, marginBottom: 16 }}>
              <b>This bank is growing,</b> on the Desk&apos;s standing
              growth path — thin spots first, and every
              added question passes the same citation check as the first ones before it ships.
            </p>
          )}
          <div className="cards">
            {productsForCert(slug).map((p) =>
              // Pricing Simplification Move 2 (Oct 28, 2026): an
              // owner-ladder rung's card renders only for the
              // account the ladder belongs to (components/
              // LadderGate) — a non-owner meets no ladder price
              // and no lock-note on this public shelf. C-1 (same
              // day): inside the gate the rung now renders as a
              // door card like every other product on the index —
              // no figure prints here even owner-side; the rung's
              // price lives on the cert faces and owner surfaces.
              p.slug.endsWith("upgrade") || p.slug === "fi2-guide-upgrade" ? (
                // RSC Payload Cure, Option A (Oct 29, 2026): the
                // gate is the SERVER wrapper (components/
                // LadderGateServer) — a ladder-locked verdict on
                // the server access seam renders nothing at all,
                // so the rung's props never serialize into the
                // payload a non-owner's browser receives. The
                // Suspense key is the rung's order among the
                // desk's rungs, never its slug: React keys
                // serialize into the flight payload too.
                <Suspense
                  key={`ladder-rung-${productsForCert(slug)
                    .filter(
                      (q) => q.slug.endsWith("upgrade") || q.slug === "fi2-guide-upgrade",
                    )
                    .indexOf(p)}`}
                  fallback={null}
                >
                  <LadderGateServer slug={p.slug}>
                    <DoorCard product={p} accent={`acc-${slug}`} chip={false} anchor={p.kind !== "bundle"} />
                  </LadderGateServer>
                </Suspense>
              ) : (
                // Bundle-kind cards here (the Exam Room Kits) render again
                // on the bundles shelf, which carries their slug anchor
                // (Link Sweep F-4) — suppress the duplicate id here.
                <DoorCard key={p.slug} product={p} accent={`acc-${slug}`} chip={false} anchor={p.kind !== "bundle"} />
              ),
            )}
          </div>
          <SampleReport cert={slug} priced={false} />
          <SampleAutopsy cert={slug} />
        </section>
      ))}

      <section id="plus" style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}>
        <h2>Prevention Desk PLUS</h2>
        <p className="lede" style={{ marginBottom: 18 }}>
          The practice layer: the 50-question Timed Run — Fire Inspector II, at real Exam 67 pace — the PLUS
          games (Lookup Racer in the Desk app, and the Training Lab&apos;s word games — two fire-code crosswords and a daily word search — same PLUS account), the
          puzzle and Daily Size-Up archives. Terms
          only: pick a length, your rate is locked for the whole term. No monthly plan, no
          auto-renew surprises. Start with the 3-month term — one exam cycle.
          Exam in the next few weeks? Skip PLUS — go straight to the System or
          Track for your desk.
        </p>
        <div className="cards">
          {plusTerms.map((p) => (
            // PLUS accent cure (Gate-Off Ledger §D): the PLUS cards
            // wore acc-ff1 (Firefighter I's red) — a routed defect.
            // PLUS's own identity is the heat tone (.badge.plus), so
            // the cards now wear acc-plus.
            <DoorCard key={p.slug} product={p} accent="acc-plus" />
          ))}
        </div>
        {/* U9 V5 pass-or-extend (PASSED AS DRAFTED Oct 26, 2026; headline
            surfaces ruled Oct 27, 2026): the headline prints WITH its
            bounds in the same breath — the passed clause text entire,
            one unit under the term cards. The clause also lives on the
            legal page (G-3). No surface prints the slogan unbacked. */}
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

      <section id="bundles" style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}>
        <h2>Bundles &amp; the All-Access Pass</h2>
        <div className="cards">
          {bundles.map((p) => (
            <DoorCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      <section id="career-tools" style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}>
        <h2>Career tools</h2>
        <p className="lede" style={{ marginBottom: 20 }}>
          Tools for the hiring process itself — not exam prep.
        </p>
        <div className="cards">
          {PRODUCTS.filter((p) => p.kind === "tool" && !p.gated).map((p) => (
            <DoorCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      <section style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }}>
        <h2 id="crew">Crews &amp; cohorts</h2>
        {/* Copy pass (Phases 3/20, Oct 23, 2026): this block shipped as one
            ~340-word paragraph — a wall a cold reader cannot scan. Split at
            its own sentence boundaries into short paragraphs; presentation
            only. (C-1, Oct 28, 2026: the seat-math paragraph retired
            whole and the quote paragraph's per-seat figure clause with
            it — every figure in both was a price figure, and this page
            no longer carries any; crew prices restate on /pricing.) */}
        <p className="lede" style={{ marginBottom: 12 }}>
          One purchase covers the roster: each seat is one person&apos;s own Exam System access —
          any title — assigned by our team from your roster, and unused seats refund under the same 7-day
          rule as everything else. If you refund part of a pack, the seats you keep reprice to
          what they would have cost bought straight — no refunding your way into big-pack pricing
          on a smaller crew.
        </p>
        <p style={{ maxWidth: 680, color: "var(--body)", marginBottom: 12 }}>
          Crew 5 and Crew 10 sell right here
          through checkout; bigger rosters, Department All-Titles, Guide-only seats, and
          purchase-order or tax-exempt orders go through a quote instead — we acknowledge
          within 1 business day, send a written itemized quote within 2 business days (5 for
          All-Titles and PO paperwork), and hold the quoted price for 30 days.
        </p>
        <p style={{ maxWidth: 680, color: "var(--body)", marginBottom: 20 }}>
          After any
          purchase, our team sets the pack up with you: you send the roster, seats are bound
          to named people, and seats activate when payment clears. Questions before you
          buy:{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>.
        </p>
        <div className="cards">
          {crewAndSprint.map((p) =>
            p.kind === "sprint" ? (
              <SprintCard key={p.slug} product={p} sprintState={sprintState} />
            ) : (
              <DoorCard key={p.slug} product={p} />
            ),
          )}
        </div>
        <div className="card" id="first-readers" style={{ marginBottom: 18 }}>
          <span className="status">Honest start</span>
          <h3>⭐ Why are there no reviews on this page?</h3>
          <p>
            Because nobody has bought anything yet — this desk is new. The only reviews you will
            ever see here come from real buyers and first readers, labeled as exactly that,
            published with permission. Our First Reader Program puts each new pack in front of a
            small group of working candidates before launch; their straight feedback — good or
            bad — becomes the first reviews, and their corrections ship in the product.
          </p>
          <p>
            When the first readers publish, their reviews stand whole and unedited on the{" "}
            <a href="/reviews">reviews page</a> — each with its disclosure attached.
          </p>
        </div>
        <p className="cite" style={{ marginTop: 18 }}>
          <b>Licensed to you alone.</b> Your purchase is for one person&apos;s study — it lands
          in your account library for online study only. No downloads, no sharing, no shared
          logins. (Crew packs: one seat per person, as labeled.)
        </p>
        <p className="cite" style={{ marginTop: 10 }}>
          Refunds follow one rule for everything we sell — read it in full on the{" "}
          <Link href="/legal">Legal page</Link>.
        </p>
        <div className="card" style={{ marginBottom: 18 }}>
          <span className="status">Requests</span>
          <h3>Want to see something added?</h3>
          <p>
            A packet, a desk, a crew size, a training resource we don&apos;t carry yet? Tell
            us. Requests go into the team&apos;s evolution backlog and are reviewed weekly —
            that backlog is where new desks come from.{" "}
            <a href="mailto:HereToHelp@thepreventiondesk.com?subject=Request%3A%20new%20material">
              Request material
            </a>
          </p>
        </div>
        <JoinFreeBand />
      </section>
    </>
  );
}
