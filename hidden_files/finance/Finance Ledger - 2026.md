# Finance Ledger — The Prevention Desk (2026)

**The one finance ledger home: revenue + expenses in a single file.** Owner: Finance & Admin Manager. Opened Oct 19, 2026 (Finance lane, per Eric's question of Oct 19, 2026: *"Can you keep track?"* — and his same-day decision: **Plaid + this ledger, free; QuickBooks is the deferred upgrade** behind the FIN-4 trigger; no QuickBooks connection or subscription is authorized).

**Merge note (SW-15 / RC-1):** the sales-ledger artifact called for by the Full-Team Sweep (SW-15) and the Launch Sitting Checklist ("starts the sales ledger" at the sitting) landed as a separate file (`files/Sales Ledger.md`) on Oct 19, 2026 — against this file's original single-home instruction. The finder recheck filed the fork as **RC-1 (S3)**; the RC cure pass merged it the same day: Side A below now carries the standalone artifact's tables, fields, and rules in full, and `files/Sales Ledger.md` is retired to a pointer. **This file remains the single home: do not create a second sales ledger file; extend Side A.**

**Monthly close (Finance & Admin):** reconcile every row against (a) Lemon Squeezy reports (revenue side) and (b) **Plaid** transactions for the Eric account that paid/received it (expense side; named per row in *Payment source*). Discrepancies escalate to the Coordinator the same day. One-line close report rides the Keeper weekly digest. Receipts live in `hidden_files/finance/receipts/YYYY/` (see FIN-2 discipline in the evolution backlog).

---

## Side A — Revenue (sales ledger)

**This side is the sales ledger** — the home of the SW-15 artifact, merged here in full on Oct 19, 2026 (RC-1; the short-lived standalone `files/Sales Ledger.md` is now a pointer to this file). Owner: Finance & Admin Manager (records, reconciles, prepares — approval of any refund is Eric's alone). Created empty-but-real so the first sale is recorded into a ledger that already exists; it opens at go-live, with the first order — both sitting checklists treat starting this ledger as a sitting step, done here in advance so the ledger waits for its first row instead of being built in the same hour as the first sale.
**Source of truth:** Lemon Squeezy (merchant of record) + the production `orders` table. Every row here reconciles against one of those; a row that cannot be reconciled is a finding, not a rounding difference.

### Revenue rules

1. **Built from orders only.** A sale exists here exactly when an LS order exists. Nothing else is revenue.
2. **Comp grants are never sales.** Owner/comp grants (the owner account's full-access grant, any future comp) are written with `source = 'admin'` and `order_id = NULL` and **never appear in this ledger** — no orders row exists for them, by design (owner-account design, Launch Sitting Checklist's OWNER GRANT step). If a grant ever shows up in a sales total, the total is wrong; find the bug before reporting the number.
3. **Refunds are recorded at gross; LS fees are a cost line.** (Refund Ops Runbook, Step 4 — whether LS returns its fee on a refund is confirmed in the LS dashboard at the sitting; until then this stands.) Eric is the ONLY refund approver — a refund row is written only after his approval of that specific request, with the approval date recorded.
4. **Record gross and LS fee separately, never net-only** — the fee is a Schedule C Line 10 deduction (see the Tax Utilization Brief §3) and netting it silently understates both revenue and expenses.
5. **Voucher codes are logged the day they are purchased** (JIT: one $104 NREMT code per completed Voucher Bundle order — no standing inventory). Code ↔ NREMT order reference ↔ LS order ↔ buyer, per the Refund Ops Runbook.
6. **Payouts reconcile to the bank.** Each LS payout is matched to the Chase deposit before the period is called closed. LS payout destination today: the bank account Eric registered with Lemon Squeezy (personal). When a dedicated business checking account is opened (brief §10), payouts reroute there and Plaid reconciliation follows the new account.

### A1 · Orders

| Date (PT) | LS order id | Product slug | Gross | LS fee | Net | Status | Buyer email | Entitlement verified | Notes |
|---|---|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | — | — | *No orders yet — store still in Lemon Squeezy review (Oct 19, 2026); the ledger opens at go-live. First row is written at the sitting's first test order, then live orders.* |

### A2 · Refunds

Reason codes (Refund Ops Runbook): `UNUSED` / `BROKEN` / `DUPLICATE` / `DECLINED-ACCESSED` / `DECLINED-WINDOW`.

| Date (PT) | LS order id | Product slug | Amount (gross) | Reason code | Eric approved (date) | Entitlement revoked — verified | Notes |
|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | *No refunds yet.* |

### A3 · Voucher codes (NREMT, just-in-time)

| Date purchased (PT) | Code | NREMT order reference | LS order id | Buyer email | State (preparing / loaded / revealed) | Notes |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | *No voucher sales yet. One code is purchased per completed bundle order; a code leaves against exactly one order, exactly once.* |

### A4 · Payouts reconciliation

| Payout date (PT) | LS payout id | Period | Gross sales | Refunds | LS fees | Net payout | Chase match | Notes |
|---|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | — | *No payouts yet.* |

*State line, Oct 19, 2026: structure complete, all revenue tables empty — that emptiness is the true pre-launch state, recorded, not a gap. The first entries land at the launch sitting (test-order sweep rows are marked TEST in Notes and never counted in any total reported as revenue).*

## Side B — Expenses

Category = Schedule C line mapping per the Tax Utilization Brief §3. Receipt column: **Y** = receipt image/document filed in `receipts/YYYY/`; **R** = verified against a launch record (named) with the paper receipt still to be filed; **N** = missing (monthly close reports the count).

| Date | Vendor | Amount | Category (Schedule C) | Business purpose | Payment source | Receipt |
|---|---|---|---|---|---|---|
| 2026-10-17 | Porkbun | $11.08 | Other expenses (L27a) — domain | thepreventiondesk.com registration, 1 yr (order 12160972; expires Oct 17, 2027; WHOIS privacy on; auto-renew enrolled) | Eric personal (instrument not specified in the record) | R — `hidden_files/launch-records/business-ids.md` |
| 2026-10-17 | WA Business Licensing Service (My DOR) | $55.00 | Taxes & licenses (L23) | WA business license $50 processing + $5 trade name; confirmation 0-054-653-018; first date of business 10/01/2026 | ACH — Chase …0924 | R — `hidden_files/launch-records/WA-Business-License-Application-Record.md` |
| 2026-10-17 | Anthropic | $20.00 | Other expenses (L27a) — API services | AI tutor starter credit (receipt #2318-2777-6103, paid Oct 17, 2026 8:39 PM PDT; $50/mo cap, auto-reload OFF) | Eric personal | R — receipt number recorded in `files/Launch Sitting Checklist.md`; image to be filed |

**2026 expense total to date: $86.08** · Lemon Squeezy: $0 charged to date (account in review; LS takes its fee out of payouts once selling starts, never as a separate bill). Supabase / Vercel: $0 to date (free tiers; Vercel Pro $20/mo is a sitting item, not yet purchased).

Not entered (by rule — unverifiable or not yet spent): the merch sample order (~$106.08 + tax) is **not** an expense until Eric approves §7 and the order is placed; PO Box rent amount/date is not in the business record, so no row is seeded for it — it enters when a receipt or statement is produced.

## Compliance calendar (FIN-3)

| When | Item |
|---|---|
| ~Oct 30–31, 2026 | UBI lookup (Finance & Admin owns the clock); file the issued license into `hidden_files/launch-records/` |
| On UBI issuance | First B&O filing per DOR's assigned frequency (expected: annual, due Apr 15; small-business credit expected to zero the amount — the return is still filed) |
| Dec 15, 2026 | Pull-forward checkpoint: last call for Dec-31 moves from the brief §5 candidate list |
| Quarterly, **armed only when revenue starts** | Estimated-tax checkpoints: Desk profit × ~32% vs. Boeing W-4 cover (brief §7) |
| January 2027 | Year-end Schedule C summary produced from this ledger + CPA consult (brief §8) before the 2026 return is filed |
| **First revenue OR pre-year-end 2026, whichever comes first** | **CPA Trigger 1 — the one-hour consult (T1) (S7-F13; source: `files/Support Functions and Professional Roster - 2026-10-19.md` §2.2, TRIGGER 1; ORG2-4 deposit): "First revenue OR pre-year-end 2026, whichever comes first"** — the brief §8 list: (1) §195 vs. current-expense classification of the 2026 costs · (2) home-office posture on the actual space, or formally park it · (3) B&O classification of the digital products + the OP-3 crew-invoice question — one answer, in writing · (4) NREMT-voucher COGS placement · (5) trademark cost treatment · (6) review of the loss-year return plan. Consult packet pre-assembled (brief + ledger export + license/EIN records + six questions + home-office facts), "maintained ready." This governing trigger is carried into this calendar of record Oct 19, 2026; the January line above retains its older FIN-5 timing for the year-end summary itself — where the two timings differ on the consult, T1 governs (see the FIN-5 annotation in `hidden_files/evolution-backlog.md`, ORG2-4 supersession note). |
