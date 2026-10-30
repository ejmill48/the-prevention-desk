"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { buyAction, checkoutConfigProblem, tdMemberDiscountCode } from "@/lib/checkout";
import { includesLineFor } from "@/lib/includes-lines";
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
 *  - "note" (not configured) → the honest launch state, no fake checkout.
 * Every buyer sees the one shelf price; Training Division members
 * see their 15% member seat price on department seat products.
 */
export default function BuyButton({
  product,
}: {
  product: Product;
}) {
  const { user, entitlements, mode, ready, simulatePurchase } = useAuth();
  const [showNote, setShowNote] = useState(false);
  const [simulated, setSimulated] = useState(false);

  if (!ready) return <span className="btn btn-wait" aria-hidden="true">…</span>;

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
        Not for sale yet — this packet opens at the NFPA 1030 (2024) re-base flip.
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
      {action.kind === "checkout" ? (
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
            Create your free account — {money(displayPrice)}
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
      {tdApplied && (
        // Pricing Simplification Move 7 (Oct 28, 2026): this label
        // carried the face's second TD-discount statement ("— 15% off
        // department seats") beside the crew faces' one verbatim
        // line (lib/td-member-seat). Conformed to the provenance
        // label alone — it names whose price the figure is; the
        // rate's one statement on the face is the ruled line.
        <span className="plusprice">Your Training Division member price</span>
      )}
      {showNote && action.kind === "note" && configProblem && (
        <span className="checkout-alert" role="alert" data-checkout-config="misconfigured">
          Checkout is not intentionally closed — the store configuration is broken:{" "}
          {configProblem}. This problem has been logged; checkout returns as soon as the
          configuration is fixed.
        </span>
      )}
      {showNote && action.kind === "note" && !configProblem && (
        <span className="checkout-note" role="note">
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
