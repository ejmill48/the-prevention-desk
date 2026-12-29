"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";
import { checkoutConfigProblem, giftBuyAction } from "@/lib/checkout";
import { giftRowCondition, isGiftableProduct } from "@/lib/gifts";
import { ladderRung } from "@/lib/entitlements";
import { pdEvent } from "@/lib/analytics";
import { PRODUCTS } from "@/lib/products";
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
 *    discount code). No price prints anywhere on this form (Eric's
 *    ruling, Oct 29, 2026: "No reason to tell a price on a gift") —
 *    the picker names products only, the buttons name the gift only,
 *    and the amount is told only at the hosted checkout step itself.
 *  - "note" — checkout unconfigured: the honest launch state, the
 *    same one every buy surface shows until the sitting.
 *  - "window" — before the ruled opening (Nov 15, 2026): the buy
 *    action itself refuses (lib/checkout's GIFT_OPENING fence, QA's
 *    L2 pin, Nov 6, 2026); the form shows the opening date, and no
 *    surrounding posture can turn this button into a checkout.
 * The purchaser's own library is never consulted here: owning a
 * product yourself doesn't change a gift of it, and a gift grants
 * the purchaser nothing.
 *
 * The attestation (S-1, RULED Nov 8, 2026 — the G-7 substance
 * IS the attestation: a personal gift for one person, for their
 * own study · not a department purchase · not a resale · the
 * Desk emails the gift to the recipient · a false attestation
 * voids the gift) is a checkbox in this form, ticked before
 * paying: while the action is a checkout and the box is
 * unticked, the pay control is a button that explains the
 * gate instead of the checkout link — the buyer cannot pay
 * without ticking it (Slippy's v2 build, merged Nov 8, 2026).
 *
 * Pricing Simplification Move 2 (Oct 28, 2026): owner-ladder rungs
 * are NOT offered on this public form — a rung's price is an owner
 * price, and the recipient's ownership (what the ladder judges)
 * cannot be proven at a public form. The rungs stay giftable in
 * the grant machinery (lib/gifts.ts isGiftableProduct + the
 * ladder fence judge a rung gift exactly as before); this form
 * simply never prints or offers one.
 */
const RECIPIENT_REASONS: Record<string, string> = {
  recipient_name_missing: "Add the recipient's name — a gift is named for one person.",
  recipient_email_invalid: "That email doesn't look right — check it and try again.",
  recipient_is_purchaser:
    "That's your own email — a gift goes to someone else. To buy for yourself, use the product's own Buy button.",
};

export default function GiftForm() {
  const { user, ready } = useAuth();
  const giftable = useMemo(
    () => PRODUCTS.filter((p) => isGiftableProduct(p.slug) && !ladderRung(p.slug)),
    [],
  );
  const [slug, setSlug] = useState(giftable[0]?.slug ?? "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [attested, setAttested] = useState(false);
  const [showAttestNote, setShowAttestNote] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const noteId = `gift-note-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const hydrated = useHydrated();
  if (!hydrated || !ready)
    return (
      <span aria-busy="true">
        <span className="btn btn-wait" role="status">
          Hold on — loading the gift form…
        </span>
      </span>
    );

  const product = giftable.find((p) => p.slug === slug) ?? giftable[0];
  // CX3a A2: no giftable product is a named empty face, never
  // blank. State face only — no product/price/checkout change.
  if (!product)
    return (
      <p role="status" style={{ maxWidth: 520 }}>
        There&apos;s nothing available to give here right now. Check back later — nothing
        has been charged and no gift has been started.
      </p>
    );
  // A gift row's printed condition, in the package card's own words
  // (Eric's ruling, Nov 10, 2026): the HazMat gift prints its
  // Technician condition — Awareness + Operations now, Technician
  // when its packet seats — exactly as the package card prints it.
  const condition = giftRowCondition(product.slug);

  const action = giftBuyAction(product.slug, user, { name, email }, message);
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
              {p.name}
            </option>
          ))}
        </select>
      </label>
      {condition ? (
        <p style={{ margin: 0, fontSize: "0.92em", opacity: 0.85 }}>{condition}</p>
      ) : null}
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span>Recipient&apos;s name</span>
        <input
          type="text"
          enterKeyHint="next" value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="The firefighter this is for"
          autoComplete="off"
        />
      </label>
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span>Recipient&apos;s email</span>
        <input
          type="email"
          inputMode="email" autoCapitalize="none" spellCheck={false} autoCorrect="off"
          enterKeyHint="next" value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Where their account lives (or will)"
          autoComplete="off"
        />
      </label>
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span>
          A note for them <span style={{ opacity: 0.75 }}>(optional — it rides inside the email they get)</span>
        </span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, 500))}
          placeholder="For the academy, for the promotion — whatever this is for."
          rows={3}
          maxLength={500}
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

      <p className="checkout-note" role="status" style={action.kind === "recipient" ? undefined : { margin: 0 }}>{action.kind === "recipient" ? (RECIPIENT_REASONS[action.reason] ?? "Check the recipient details above.") : ""}</p>

      <p className="checkout-note" role="alert" style={showAttestNote && !attested && action.kind === "checkout" ? undefined : { margin: 0 }}>{showAttestNote && !attested && action.kind === "checkout" ? "Tick the attestation box above before paying — a gift can't be bought without it." : ""}</p>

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
            Give {product.name}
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
            Give {product.name}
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
          aria-expanded={showNote}
          aria-controls={showNote ? noteId : undefined}
          onClick={() => {
            pdEvent("gift-click", product.slug);
            setShowNote((s) => !s);
          }}
        >
          Give {product.name}
        </button>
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
          Gift checkout opens the day the store launches — payments activate at the launch
          sitting, and a gift lands in the recipient&apos;s account the moment it&apos;s paid.
        </span>
      )}
      {showNote && action.kind === "window" && (
        <span id={noteId} className="checkout-note" role="note">
          Gifting opens November 15, 2026 — that date is built into the buy action itself,
          so this button can&apos;t complete a gift before then, whatever else opens.
          Come back on the 15th and it will take you straight to checkout.
        </span>
      )}
      <p className="checkout-note" role="note">
        Full price, always — gifts never use member pricing or discount codes. The access is
        born in {name.trim() ? name.trim() : "the recipient"}&apos;s own account and can&apos;t
        be moved afterward. You don&apos;t receive a copy yourself.
      </p>
    </div>
  );
}
