"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { checkoutConfigProblem, giftBuyAction } from "@/lib/checkout";
import { isGiftableProduct } from "@/lib/gifts";
import { pdEvent } from "@/lib/analytics";
import { PRODUCTS, money } from "@/lib/products";
import { authHref } from "@/lib/returnTo";

/**
 * The gift purchase form (the narrow gift exception — lib/gifts.ts).
 * One product, one named recipient, full price. The form renders
 * lib/checkout's giftBuyAction verdicts and nothing else:
 *  - "account" — a gift names its purchaser: signed out, the only
 *    controls are account CTAs carrying return-to-gift.
 *  - "recipient" — the recipient gate: name + a valid email that
 *    isn't the purchaser's own; the reason shows in plain words.
 *  - "checkout" — the hosted checkout URL (which never carries a
 *    discount code; the price shown is the shelf price, always).
 *  - "note" — checkout unconfigured: the honest launch state, the
 *    same one every buy surface shows until the sitting.
 * The purchaser's own library is never consulted here: owning a
 * product yourself doesn't change a gift of it, and a gift grants
 * the purchaser nothing.
 *
 * The attestation (S-1, ruled Nov 8, 2026 — the seat: a personal
 * gift for one person, for their own study · not a department
 * purchase · not a resale · the Desk emails the gift to the
 * recipient · a false attestation voids the gift) is a checkbox in
 * this form, ticked before paying. The checkout link does not render
 * until it is ticked: the buyer cannot pay without ticking it.
 * Delivery words throughout conform to the ruled delivery — the
 * Desk emails the gift to the recipient (Nov 7, 2026).
 */
const RECIPIENT_REASONS: Record<string, string> = {
  recipient_name_missing: "Add the recipient's name — a gift is named for one person.",
  recipient_email_invalid: "That email doesn't look right — check it and try again.",
  recipient_is_purchaser:
    "That's your own email — a gift goes to someone else. To buy for yourself, use the product's own Buy button.",
};

export default function GiftForm() {
  const { user, ready } = useAuth();
  const giftable = useMemo(() => PRODUCTS.filter((p) => isGiftableProduct(p.slug)), []);
  const [slug, setSlug] = useState(giftable[0]?.slug ?? "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [attested, setAttested] = useState(false);
  const [showAttestNote, setShowAttestNote] = useState(false);
  const [showNote, setShowNote] = useState(false);

  if (!ready) return <span className="btn btn-wait" aria-hidden="true">…</span>;

  const product = giftable.find((p) => p.slug === slug) ?? giftable[0];
  if (!product) return null;

  const action = giftBuyAction(product.slug, user, { name, email });
  const configProblem = action.kind === "note" ? checkoutConfigProblem() : null;
  const here = typeof window !== "undefined" ? window.location.pathname : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 520 }}>
      {/* Layout is inline on purpose: app/globals.css is under a standing
          re-adjudication gate, so this surface adds no global classes. */}
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span>What are you giving?</span>
        <select
          value={product.slug}
          onChange={(e) => setSlug(e.target.value)}
          aria-label="Gift product"
        >
          {giftable.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name} — {money(p.price)}
            </option>
          ))}
        </select>
      </label>
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span>Recipient&apos;s name</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="The firefighter this is for"
          autoComplete="off"
        />
      </label>
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span>Recipient&apos;s email</span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Where the Desk emails the gift"
          autoComplete="off"
        />
      </label>
      <label style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
        <input
          type="checkbox"
          checked={attested}
          onChange={(e) => setAttested(e.target.checked)}
          aria-label="Gift attestation"
        />
        <span>
          I attest that this gift is a personal gift for one person, for their own study — not a
          department purchase, not a resale — and that the Desk emails the gift to the recipient.
          A false attestation voids the gift.
        </span>
      </label>

      {action.kind === "recipient" && (
        <p className="checkout-note" role="note">
          {RECIPIENT_REASONS[action.reason] ?? "Check the recipient details above."}
        </p>
      )}

      {showAttestNote && !attested && action.kind === "checkout" && (
        <p className="checkout-note" role="note">
          Tick the attestation box above before paying — a gift can&apos;t be bought without it.
        </p>
      )}

      {action.kind === "checkout" ? (
        attested ? (
          <a
            className="btn"
            href={action.url}
            onClick={() => {
              pdEvent("gift-click", product.slug);
              pdEvent("checkout-start", product.slug);
            }}
          >
            Give {product.name} — {money(product.price)}
          </a>
        ) : (
          <button
            type="button"
            className="btn"
            onClick={() => {
              pdEvent("gift-click", product.slug);
              setShowAttestNote(true);
            }}
          >
            Give {product.name} — {money(product.price)}
          </button>
        )
      ) : action.kind === "account" ? (
        <>
          <Link
            className="btn"
            href={authHref("/signup", here)}
            onClick={() => pdEvent("gift-account-gate", product.slug)}
          >
            Create your free account to give this
          </Link>
          <span className="checkout-note" role="note">
            A gift names its giver, so gifts start from your account. Create it, or{" "}
            <Link href={authHref("/login", here)}>log in</Link>, and you&apos;ll come right back
            here.
          </span>
        </>
      ) : (
        <button
          type="button"
          className="btn"
          onClick={() => {
            pdEvent("gift-click", product.slug);
            setShowNote((s) => !s);
          }}
        >
          Give {product.name} — {money(product.price)}
        </button>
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
          Gift checkout opens the day the store launches — payments activate at the launch
          sitting, and the Desk emails the gift to the recipient once it&apos;s paid.
        </span>
      )}
      <p className="checkout-note" role="note">
        Full price, always — gifts never use member pricing or discount codes. The Desk emails
        the gift to {name.trim() ? name.trim() : "the recipient"}; access begins when they
        redeem it, not when you buy it. You don&apos;t receive a copy yourself.
      </p>
    </div>
  );
}
