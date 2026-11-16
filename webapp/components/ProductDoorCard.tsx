import Link from "next/link";
import type { Product } from "@/lib/types";
import { addressLineFor } from "@/lib/includes-lines";
import CertCover, { coverFor } from "@/components/CertCover";
import { PATHWAYS, pathwayForProduct } from "@/lib/pathways";
import SprintWaitlistForm, {
  type SprintListState,
} from "@/components/SprintWaitlistForm";

/* The product door card — the C-1 (Form A) presentation of a
   product on a figure-free surface: status, name, its
   figure-free purpose line, and the door to its transaction
   surface. This component is the card of record from the old
   /products index, extracted whole on Nov 2, 2026 when the
   index became the two-door hub and the products moved behind
   the nine doors (/store/<group>): the card's content
   and figure posture move unchanged — the reorganization moves
   where the card stands, never what it says. */

export function doorFor(product: Product): { href: string; label: string } {
  return product.cert
    ? { href: `/cert/${product.cert}`, label: "Open the desk →" }
    : { href: "/pricing", label: "See it on Pricing →" };
}

export function DoorCard({
  product,
  accent,
  chip = true,
  anchor = true,
}: {
  product: Product;
  accent?: string;
  chip?: boolean;
  /** Whether this card carries the product's slug as its element id.
   *  The Next-Rep Rail's "See it →" doors target the product's
   *  canonical card (Link Sweep F-4: exactly one card per slug
   *  carries the anchor estate-wide). Since the Nov 2, 2026
   *  reorganization each product renders in exactly one group,
   *  so its group-page card always carries the anchor. */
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
      {/* Picture Plan Item 3 (Oct 30, 2026 — Supply Pack #1 §3): a
          packet card's face is its cert's verified cover art, shown
          whole, never cropped; the standing anatomy (status, title,
          purpose, door) rides under it. Packet kind only — bundles,
          PLUS, crew, and tools carry no packet cover of record. */}
      {product.kind === "packet" && product.cert && coverFor(product.cert) ? (
        <CertCover
          slug={product.cert}
          className="card-cover"
          sizes="(max-width: 700px) 92vw, 360px"
        />
      ) : null}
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
      {/* SS-015 (Pin 5, Nov 4, 2026): the packet faces state the
          access duration in the standing words — the form of
          record on the kit faces and the homepage ("One-time
          purchase — yours permanently"). CFI packet cards are
          excepted: that desk's sale stands fenced pre-flip, and
          its cards carry the fence, not a purchase form. */}
      {(product.kind === "packet" || product.kind === "bundle") &&
        product.cert !== "cfi" && (
          <p style={{ marginTop: 10 }}>One-time purchase — yours permanently.</p>
        )}
      {/* The pathway address line (Pathway Simplification, Nov 4,
          2026 — Q-C): the product's step on the one map, from the
          shared source (lib/includes-lines). The address carries
          no figure, so the door card's C-1 posture is untouched —
          and unlike the purchase form above it prints on the CFI
          cards too: it is wayfinding, not a purchase statement,
          and its CFI form states the flip honestly. */}
      {addressLineFor(product.slug) && (
        <p style={{ marginTop: 10 }}>{addressLineFor(product.slug)}</p>
      )}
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

/* The Sprint Challenge's unit: the waitlist itself (a signup, not
   a transaction — nobody is charged from it), its honest cite,
   and the door to its restatement. Its catalog blurb and includes
   carry the seat figure, so neither prints here (C-1). On the
   group page it stands in the DEPARTMENT group, under the same
   #sprint-waitlist anchor the waitlist form returns to. */
export function SprintCard({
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

export function labelFor(p: Product): string {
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
      // Unreachable on the store surfaces by construction (no shelf
      // iterates kind "diagnostic" — Diagnostic Code Enforcement,
      // Oct 26, 2026); the case exists so the kind union stays
      // exhaustive.
      return "Readiness program";
    case "field-mode":
      // Unreachable on the store surfaces by construction (no shelf
      // iterates kind "field-mode" — Run #5, Oct 27, 2026); the case
      // exists so the kind union stays exhaustive.
      return "Field program";
    case "retake-reset":
      // Unreachable on the store surfaces by construction (no shelf
      // iterates kind "retake-reset" — U10 Rescue Door, Oct 27, 2026);
      // the case exists so the kind union stays exhaustive.
      return "Rescue engagement";
    case "td_membership":
      // Unreachable on the store surfaces by construction (no shelf
      // iterates kind "td_membership" — the membership's storefront
      // placement is a launch-sitting act, Commerce Wiring Batch,
      // Oct 28, 2026); the case exists so the kind union stays
      // exhaustive.
      return "Training Division membership — annual term";
    case "gauge":
      // The Gauge (adopted Oct 29, 2026): the door renders on its
      // track's group page as a door card (figure-free, per C-1);
      // its completion rung is a "packet"-kind ladder SKU and labels
      // with the ladder above.
      return "The Gauge — diagnostic door";
    case "module":
      // The training-module family (first member ruled Oct 31,
      // 2026): interactive trainers standing as their own family
      // beside the packets — the door renders on the group page
      // figure-free, per C-1, and the price restates on /pricing
      // like every shelf price.
      return "Training module";
    case "intro-line":
      // The intro line (Pathway Simplification, Nov 4, 2026; the
      // fee ruled the same day): the Learn step's teaching line —
      // the door renders on its track's group page figure-free,
      // per C-1, and the $29 fee restates on /pricing like every
      // shelf price.
      return "Intro line";
    case "companion":
      // The companion programs (the companion sale forms, ruled
      // Nov 8, 2026): Pre-Academy and Pre-EMT School, the funnel
      // head's two foundation programs — the door renders on its
      // track's group page; the pair and first-purchase rows
      // carry the same kind and label.
      return "Companion program";
  }
}
