# Refund Ops Runbook — The Prevention Desk

**Policy (Eric's decision, Oct 15, 2026):** a refund is given only when the product was
**never accessed**. Once accessed, the sale is final — the customer has the
information. Exceptions, always: a broken/unusable file or an accidental double charge
gets fixed or refunded regardless of access. Bundles refund as a whole; crew packs refund
unused seats only; PLUS is refundable within 14 days only if no member content was accessed.

**Approval gate (Eric's directive, Oct 18, 2026 — governs every step below):
Eric is the ONLY refund approver.** The policy above defines **eligibility
only** — eligibility is not issuance. Every refund request, eligible or not,
goes to Eric with the order facts (order id, purchase date, the step-2 access
record); Eric approves or denies; and **no refund is issued — through Lemon
Squeezy or anywhere else — until Eric has approved that specific request.**
No team member, automated rule, or platform default may issue, promise, or
pre-approve a refund. Any step wording below that says "approved" means
"eligible, pending Eric's approval."

## The 5 steps, every time
1. **Clock.** The window is 14 days from purchase. Note the purchase date/time from the
   order record before doing anything else. Outside 14 days → decline path (step 5b).
2. **Access check.** In the payment partner's dashboard, open the order and check the
   access record for the order (library opens, sim starts, member-content views):
   - Lemon Squeezy: the order record itself; plus our own `orders` +
     `entitlements` rows and the account's first `attempts` row (any attempt = accessed).
     (The Desk has no license keys or downloads — delivery is library access, so
     our own tables are the access evidence.)
   Screenshot or save the record to the order file — the check is the whole policy.
3. **Decide eligibility — then Eric decides.** Zero downloads/access AND within 14 days →
   eligible. Any access → ineligible (decline). Broken file or double charge → skip
   the access test, eligible on the exception (fix or refund). Eligibility is the
   team's finding only: send the request with the step 1–2 facts to Eric, who
   alone approves or denies. Nothing moves to step 4 until Eric approves issuance.
4. **Execute, revoke, record.** On Eric's approval only, issue the refund in the LS dashboard (never from a bank
   app). **Revocation is automatic:** the LS webhook's `order_refunded` handler expires
   the buyer's entitlements and marks the order refunded — verify both on the buyer's
   account / the `orders` row before replying. If an entitlement somehow survives (a
   missed webhook), revoke it manually: expire the entitlement row in Supabase
   (`expires_at` = now) for that order id — a refunded buyer must not keep access.
   Log it the same day in the sales ledger (Side A of `hidden_files/finance/Finance Ledger - 2026.md` — the single home): date, order id, product, amount, reason code
   (UNUSED / BROKEN / DUPLICATE / DECLINED-ACCESSED / DECLINED-WINDOW). Fee note
   (corrected Oct 17, 2026 — the old note was Gumroad-era): Lemon Squeezy's fee is
   5% + $0.50 per sale; whether LS returns its fee on a refund is to be confirmed in
   the LS dashboard at the sitting — until then the ledger carries refunds at gross,
   fees as a cost line.
5. **Reply within one business day of Eric's decision**, from the templates below. No arguing, no
   counter-offers. A declined customer keeps everything they bought, permanently.

## Templates
**Approved:** "Thanks for writing. Your order shows no downloads, so I've refunded
$[amount] in full to your original payment method — please allow 5–10 business days for
your bank to post it. If you'd like to come back later, the Desk List (free) keeps a
sample pack and the daily question coming. — The Prevention Desk"

**Declined (accessed):** "Thanks for writing. Our refund policy covers purchases that
were never downloaded or opened — it keeps the material fair for everyone, since the
questions themselves are the product. Your order's download record shows the packet was
accessed on [date], so I can't refund this one. Your access doesn't expire — the packet,
the answer key, and future corrections to it are yours. If anything in the file is broken
or a citation looks wrong, tell me and I'll fix it or make it right. — The Prevention Desk"

**Declined (window):** same shape, swapping in the 14-day line from the policy.

## Voucher fulfillment — EMT Voucher Bundle ($229)

The EMT Voucher Bundle includes a genuine NREMT EMT exam voucher ($104). NREMT's
terms drive everything in this section: vouchers are prepaid, non-refundable and
non-returnable to us, the original purchase value never expires, and NREMT cannot
replace a lost or stolen code — **treat every code as cash**.

**Inventory (process only — no codes are bought by any build step):**
- Codes are purchased from NREMT (Voucher Order Form) with business funds, in
  small batches (suggested: ≤5 codes at a time), ONLY under Eric's Oct 17, 2026
  product ruling. Replenish when stock runs low; never let a paid order wait on a
  code purchase if it can be avoided. (Fallback Eric may choose instead:
  buy-after-order per sale — slower for the buyer, zero standing inventory.)
- **UPDATE — Oct 18, 2026 (supersedes the batch-first framing above):** Eric
  chose the buy-after-order model. Fulfillment is **JUST-IN-TIME**: no
  pre-bought inventory; when a bundle order's payment completes, one $104 code
  is purchased from NREMT for that order and loaded. The buyer's card shows
  "preparing" until the code lands. Carve-out and code-release behavior are
  unchanged. Full ruling note: `hidden_files/Voucher Inventory Loading -
  Runbook Addendum - 2026-10-17.md` (Oct 18, 2026 update).
- Every code is logged in the sales ledger the day it arrives: code ↔ batch ↔
  NREMT order reference. A code leaves inventory exactly once, against one order.

**Delivery (every bundle sale):**
1. Draw the next unassigned code from inventory; record code ↔ order ↔ buyer in
   the ledger.
2. Place the code in the buyer's account library (permanent display — that copy
   is the buyer's backup, because NREMT cannot replace a lost code).
3. Send the same code in the buyer's Day 0 delivery email, with the redemption
   steps: create/apply at nremt.org → program director verifies the course →
   Authorization to Test posts → enter the voucher code at payment when
   scheduling at Pearson VUE inside the 90-day ATT window.
4. Never send a code through any other channel (no chat, no social, no support
   macros). The reveal timestamp in the library is the delivery record.

**Refund carve-out (customer wording, printed on the bundle's buy page under the
standard refund line):**

> "Voucher terms — read before you pay: if the packet was never accessed AND your
> voucher code was never revealed, the standard policy above applies in full.
> Once the code is revealed, the $104 voucher portion is non-refundable: NREMT
> sells vouchers as final, non-refundable purchases, so there is no refund for
> us to pass on — and the code never expires, so it stays yours for any future
> attempt. The remaining $125 of this bundle still follows the standard policy:
> a full refund within 14 days if the packet was never accessed."

Apply it through the standard 5 steps with two bundle-specific checks at Step 2:
(a) was the packet accessed? (b) was the code revealed? Unrevealed + unaccessed
+ inside 14 days = full $229 refund, and the code returns to inventory (it was
never the buyer's). Revealed = refund at most the $125 packet portion (and only
if the packet was never accessed and the window is open); the code stays the
buyer's permanently and is **never re-sold or re-issued**.

**Chargebacks on the bundle:** respond with the delivery log (order, code
assignment, reveal timestamp) plus the carve-out text as shown at purchase.
Expect to lose the $104 voucher portion in most post-reveal disputes — that
exposure was priced into the $229 decision; do not chase the buyer for the code.

## Notes
- PLUS cancellations are not refunds: access runs to the end of the paid term, no
  auto-renewal exists to cancel (terms are one-time purchases by design).
- Chargebacks: respond in the dashboard with the access record + the policy text from
  the Legal page; do not contact the customer directly about a chargeback.
- Merchant of record is Lemon Squeezy (decided Oct 16, 2026). This runbook's dashboard
  paths get their final confirmation at the launch sitting's test-order sweep.
