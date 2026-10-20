"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { buyAction, plusDiscountCode } from "@/lib/checkout";
import { isPlus, priceFor } from "@/lib/entitlements";
import { purchaseGate } from "@/lib/library";
import { pdEvent } from "@/lib/analytics";
import { money, productBySlug } from "@/lib/products";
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
 * PLUS members see their 10%-off packet price when one applies.
 */
export default function BuyButton({ product }: { product: Product }) {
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

  // L1-05: the displayed price must never diverge from what the checkout
  // URL will actually charge. priceFor serves the PLUS price on scope
  // alone, but checkout.ts can only apply that price when the PLUS
  // discount code is configured in the env — with no code configured the
  // checkout charges the shelf price, so this render falls back to the
  // shelf price and makes no PLUS-price claim. When the code IS
  // configured, behavior is exactly as before.
  const plusCodeConfigured = plusDiscountCode() !== null;
  const shelfPrice = product.price;
  const priceForRender = priceFor(product, entitlements);
  const price =
    priceForRender !== shelfPrice && !plusCodeConfigured ? shelfPrice : priceForRender;
  const plusApplied = price !== product.price && plusCodeConfigured;
  // plusApplied is true only when priceFor served the PLUS price, which
  // happens only for PLUS members on in-scope items (Guides, Exam Systems,
  // Career Track) — exactly the population the LS discount code exists for.
  const action = buyAction(product.slug, user, { plusDiscount: plusApplied });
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
          Buy — {money(price)}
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
            Create your free account — {money(price)}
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
          Buy — {money(price)}
        </button>
      )}
      {plusApplied && <span className="plusprice">Your PLUS price — 10% off applied</span>}
      {!plusApplied && plusCodeConfigured && isPlus(entitlements) && product.plusPrice !== undefined && (
        <span className="plusprice">PLUS price applied at checkout</span>
      )}
      {showNote && action.kind === "note" && (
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
