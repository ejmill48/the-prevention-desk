"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";
import { buyAction, checkoutConfigProblem, tdMemberDiscountCode } from "@/lib/checkout";
import { addressLineFor, includesLineFor, RENT_LINE } from "@/lib/includes-lines";
import { READINESS_LIMITS_LINE } from "@/lib/readiness-limits";
import { hasTrainingDivisionMembership, priceFor, tdSeatPriceFor } from "@/lib/entitlements";
import { purchaseGate } from "@/lib/library";
import { pdEvent } from "@/lib/analytics";
import { isCfiSaleFenced, money, productBySlug } from "@/lib/products";
import { authHref } from "@/lib/returnTo";
import type { Product } from "@/lib/types";

/**
 * One product's purchase control. Two decisions draw it: lib/library's
 * purchaseGate says whether this account may be offered the product at
 * all (Hunt #4 H4-02/H4-03), and lib/checkout's buyAction says how an
 * allowed purchase renders — this component only draws the verdicts:
 *  - Already owned (directly or via a covering bundle/kit) → "in your
 *    library" state, naming the cover. Never a second checkout for
 *    content the account already holds.
 *  - Owner-ladder rung without the prerequisite guide → no buy control
 *    at all; a note names the prerequisite the price belongs to.
 *  - "checkout" (configured + signed in) → link to the Lemon Squeezy
 *    hosted checkout (merchant of record; completion fires the webhook
 *    that unlocks it).
 *  - "account" (configured + signed OUT) → account CTAs carrying
 *    return-to-buy. A signed-out viewer NEVER sees a live checkout
 *    anchor (Tier Funnel A1 — purchases attach to an account, or the
 *    webhook can only record them unmatched and grant nothing).
 *    The button names the account act alone — no figure (Clarity
 *    button split, Oct 30, 2026: one decision per button; the
 *    product's one number stands as the face's own price statement,
 *    and the purchase button proper is the signed-in "Buy —" form).
 *  - "note" (not configured) → the honest launch state, no fake checkout.
 * Every buyer sees the one shelf price; Training Division members
 * see their 15% member seat price on department seat products.
 */
export default function BuyButton({
  product,
}: {
  product: Product;
}) {
  const { user, entitlements, mode, ready, simulatePurchase, accountKind } = useAuth();
  const [showNote, setShowNote] = useState(false);
  const noteId = `buy-note-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [simulated, setSimulated] = useState(false);
  const blockLoggedRef = useRef(false);

  // The purchase-block report runs as an effect (never during
  // render): once per mount per product, keyed by the ref so a
  // re-render doesn't re-report.
  const teenFenced = !!user && accountKind === "teen";
  useEffect(() => {
    if (!teenFenced || blockLoggedRef.current) return;
    blockLoggedRef.current = true;
    void fetch("/api/teen-account", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "purchase-blocked",
        surface: typeof window !== "undefined" ? window.location.pathname : "buy-button",
      }),
    }).catch(() => {
      // The log is the audit twin, not the fence — a failed
      // report never changes what renders (nothing).
    });
  }, [teenFenced]);

  const hydrated = useHydrated();
  if (!hydrated || !ready)
    return (
      <span className="btn btn-wait" role="status" aria-label="Hold on…">
        <span aria-hidden="true">…</span>
      </span>
    );

  const gate = purchaseGate(entitlements, product);
  if (gate.state === "owned") {
    // The door mirrors the library's own mapping (studyLinksFor): a guide
    // held through a cover doors to its desk; everything else packet-shaped
    // doors to the Exam System, exactly as a directly owned packet did
    // before the gate existed.
    const isGuideDoor =
      product.kind === "packet" &&
      !!product.cert &&
      !!gate.via &&
      (product.slug === `${product.cert}-guide` || product.slug === "fi2-guide-upgrade");
    return (
      <span className="owned-line">
        {gate.via ? `✓ Yours — via ${gate.via}` : "✓ In your library"}
        {product.kind === "packet" && product.cert && (
          <>
            {" · "}
            {isGuideDoor ? (
              <Link href={`/cert/${product.cert}`}>Open the desk</Link>
            ) : (
              <Link href={`/practice/${product.cert}/system`}>Open the Exam System</Link>
            )}
          </>
        )}
      </span>
    );
  }

  if (gate.state === "ladder-locked") {
    const prereq = productBySlug(gate.prerequisiteSlug);
    return (
      <span className="checkout-note" role="note">
        Owner pricing — this price belongs to owners of the {gate.prerequisiteName}. It
        unlocks here, at this price, on the account that owns that guide.
        {prereq?.cert && (
          <>
            {" "}
            <Link href={`/cert/${prereq.cert}`}>Start with that guide →</Link>
          </>
        )}
      </span>
    );
  }

  // TEEN PURCHASE FENCE — display twin (Teen Account Model,
  // Nov 1, 2026; spec §5): a teen-kind session renders NO
  // checkout control for anything — no buy link, no account CTA,
  // no price-led control — because a teen account cannot buy and
  // paid access reaches it only through an adult's purchase or
  // grant. The owned/ladder verdicts above still stand (they
  // name holdings, not offers — a granted product a teen holds
  // reads as held); this fence sits where an OFFER would render. The suppression is reported once to the
  // server's purchase-block log (the route re-derives the kind;
  // the log is §5's auditable record). The server fences —
  // getServerAccess, the webhook grant path, the claim-heal —
  // refuse independently; this component only keeps the display
  // from promising what they would refuse.
  if (user && accountKind === "teen") {
    return (
      <span className="checkout-note" role="note">
        Teen accounts can&apos;t buy — this opens on the account when an adult attaches it:
        a parent, an instructor, or a department can purchase it for this account, and it
        lands here on its own when they do.
      </span>
    );
  }

  // Ladder-confusion conform (Oct 29, 2026): a sale-fenced packet
  // (the CFI pair — Review 002 Decision 1: no CFI sale before the
  // NFPA 1030 (2024) re-base flip) never renders a priced control on
  // any surface: the control states the fence, with no figure. The
  // owned verdict above still wins for accounts that hold the packet
  // (grants are not sales), and checkout already refuses the fence —
  // this branch keeps the DISPLAY from promising what the rail
  // refuses, in the fence's own terms.
  if (isCfiSaleFenced(product)) {
    return (
      <span className="checkout-note" role="note">
        Not for sale yet — this {product.kind === "intro-line" ? "line" : "packet"}{" "}
        opens at the NFPA 1030 (2024) re-base flip.
      </span>
    );
  }

  // L1-05: the displayed price must never diverge from what the checkout
  // URL will actually charge. Since the PLUS member packet price
  // retired (Pricing Simplification Move 1, Oct 28, 2026), priceFor
  // serves the one shelf price to every buyer — shown and charged
  // never diverge. The only member price in the estate is the TD
  // seat price below.
  const price = priceFor(product, entitlements);
  // Pricing Simplification Move 4 (Oct 28, 2026): the checkout
  // restatement — the one-sentence includes line (lib/includes-lines,
  // the same source /pricing prints) restated at the purchase
  // moment, in the buybox's own note register.
  const includesLine = includesLineFor(product.slug);
  // SS-012 (Nov 4, 2026): the stating products of record — the
  // Exam Systems (whose restated line is SYSTEM_LINE) and the
  // PLUS terms (PLUS_LINE): both promise the Tool Roll readiness
  // verdict (per-domain scores + the weakest domain named), so
  // their purchase controls restate the readiness-limits line
  // beside the includes line. Owner-ladder rungs restate
  // UPGRADE_LINE, which promises no verdict — no line rides them.
  const statesReadiness =
    (product.kind === "packet" && product.slug.endsWith("-system")) ||
    product.kind === "plus_term";
  // TD member seat price (Commerce Wiring Batch, Oct 28, 2026): the
  // same L1-05 discipline for department seat (crew) products — the
  // 15% member price displays ONLY when the signed-in buyer actively
  // holds the Training Division membership AND the member code is
  // configured to ride the checkout URL; otherwise shelf displays
  // and shelf charges. The TD code takes checkout's single discount
  // slot; no other code exists to stack with it.
  const tdCode = tdMemberDiscountCode();
  const tdMemberPrice =
    product.kind === "crew" && hasTrainingDivisionMembership(entitlements)
      ? tdSeatPriceFor(product, entitlements)
      : null;
  const tdApplied = tdMemberPrice !== null && tdCode !== null;
  const displayPrice = tdApplied && tdMemberPrice !== null ? tdMemberPrice : price;
  const action = buyAction(product.slug, user, {
    tdDiscount: tdApplied,
    tdCode,
  });
  // F-W2 (Oct 22, 2026): a PRESENT-but-malformed checkout env must not
  // masquerade as the deliberate unconfigured launch state. When the
  // action is "note" AND checkoutConfigProblem() reports a problem, the
  // note below renders a distinct misconfiguration alert instead of
  // the launch copy. Configured and unconfigured renders are unchanged.
  const configProblem = action.kind === "note" ? checkoutConfigProblem() : null;
  // Return intent for the account gate: this page, so signup/login land
  // the buyer right back on this buy surface.
  const here = typeof window !== "undefined" ? window.location.pathname : null;

  return (
    <span className="buybox">
      {action.kind === "checkout" || action.kind === "stripe-test" ? (
        <>
          <a
            className="btn"
            href={action.url}
            onClick={() => {
              pdEvent("buy-click", product.slug);
              pdEvent("checkout-start", product.slug);
            }}
          >
            Buy — {money(displayPrice)}
          </a>
          {action.kind === "stripe-test" && (
            <span className="checkout-note" role="note">
              Test-mode checkout — no real charge.
            </span>
          )}
        </>
      ) : action.kind === "account" ? (
        <>
          <Link
            className="btn"
            href={authHref("/signup", here)}
            onClick={() => {
              pdEvent("buy-click", product.slug);
              pdEvent("buy-account-gate", product.slug);
            }}
          >
            Create your free account
          </Link>
          <span className="checkout-note" role="note">
            Purchases live on your free account — that&apos;s what attaches this to your library
            the moment you pay. Create it, or{" "}
            <Link href={authHref("/login", here)}>log in</Link>, and you&apos;ll come right back
            to this checkout.
          </span>
        </>
      ) : (
        <button
          type="button"
          className="btn"
          aria-expanded={showNote}
          aria-controls={showNote ? noteId : undefined}
          onClick={() => {
            pdEvent("buy-click", product.slug);
            setShowNote((s) => !s);
          }}
        >
          Buy — {money(displayPrice)}
        </button>
      )}
      {includesLine && (
        <span className="checkout-note" role="note">
          {includesLine}
        </span>
      )}
      {/* The pathway address line (Pathway Simplification, Nov 4,
          2026 — Q-C): a second sentence from the includes line's
          same shared source (lib/includes-lines), restated at the
          purchase moment like the includes line itself — the
          product's step on the one map, in the form its facts
          require. */}
      {addressLineFor(product.slug) && (
        <span className="checkout-note" role="note">
          {addressLineFor(product.slug)}
        </span>
      )}
      {/* The rent-vs-own line (Pathway Simplification, Nov 4, 2026 —
          PLI's conformed form): the checkout control is a decision
          point, so the System and PLUS controls restate it — exact
          scope, the term's end beside the rent — on the same
          stating-products predicate as the readiness line below. */}
      {statesReadiness && (
        <span className="checkout-note" role="note">
          {RENT_LINE}
        </span>
      )}
      {includesLine && statesReadiness && (
        <span className="checkout-note" role="note">
          {READINESS_LIMITS_LINE}
        </span>
      )}
      {tdApplied && (
        // Pricing Simplification Move 7 (Oct 28, 2026): this label
        // carried the face's second TD-discount statement ("— 15% off
        // department seats") beside the crew faces' one verbatim
        // line (lib/td-member-seat). Conformed to the provenance
        // label alone — it names whose price the figure is; the
        // rate's one statement on the face is the ruled line.
        <span className="plusprice">Your Training Division member price</span>
      )}
      <span
        id={showNote && action.kind === "note" && configProblem ? noteId : undefined}
        className={showNote && action.kind === "note" && configProblem ? "checkout-alert" : undefined}
        role="alert"
        data-checkout-config={showNote && action.kind === "note" && configProblem ? "misconfigured" : undefined}
      >
        {showNote && action.kind === "note" && configProblem ? (
          <>
            Checkout is not intentionally closed — the store configuration is broken:{" "}
            {configProblem}. This problem has been logged; checkout returns as soon as the
            configuration is fixed.
          </>
        ) : (
          ""
        )}
      </span>
      {showNote && action.kind === "note" && !configProblem && (
        <span id={noteId} className="checkout-note" role="note">
          Checkout opens the day the store launches — payments activate at the launch sitting and
          purchases land on your account automatically.{" "}
          {user ? (
            <>Your library and progress carry over.</>
          ) : (
            <>
              <Link href="/signup">Create your free account</Link> so your purchases attach to you
              from day one.
            </>
          )}
        </span>
      )}
      {mode === "dev" && user && action.kind === "note" && (
        <button
          type="button"
          className="dev-sim"
          onClick={() => {
            void simulatePurchase(product.slug).then(() => setSimulated(true));
          }}
        >
          {simulated ? "✓ Simulated — check your profile" : "DEV ONLY: simulate this purchase"}
        </button>
      )}
    </span>
  );
}
