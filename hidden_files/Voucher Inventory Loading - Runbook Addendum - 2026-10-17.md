# Voucher Inventory Loading — Runbook Addendum (Oct 17, 2026)

Companion to `files/Refund Ops Runbook.md` (voucher fulfillment) and migration
`webapp/supabase/migrations/0005_voucher_inventory.sql`. This is the ONLY process
for putting NREMT voucher codes into the store. There is no admin UI — by design:
every extra surface that can read a code is a place a code can leak.

## The rules that govern everything below

- **Codes are cash.** NREMT vouchers are prepaid, non-refundable, never expire,
  and **cannot be replaced if lost or stolen**. Handle a code value exactly like
  a banknote serial number you are responsible for.
- **Buying:** codes are bought from NREMT only under Eric's ruling, in small
  batches (**≤ 5 at a time**). None have been bought yet. This addendum does not
  authorize a purchase — it covers what happens after Eric approves one.
- **Two homes only:** a code value may exist in exactly two places — the sales
  ledger entry and the `voucher_codes` table. Never in chat, email, tickets,
  screenshots, commit messages, or this file.
- **One code, one buyer, once.** The database enforces it (unique index on the
  grant's order id); this process just has to load honest rows.

## Step 1 — Log the batch in the sales ledger (before loading)

The day a batch arrives, record in the sales ledger:

- Batch label (e.g. `2026-10-A`)
- NREMT order reference + purchase date + amount paid
- Number of codes in the batch
- Each code, matched to the batch (the ledger is one of the code's two homes)

## Step 2 — Load the codes into inventory (Supabase SQL editor)

Run once per batch, signed in with the project owner account (service role /
SQL editor — the table has RLS with no client policies, so nothing else can
write it). One row per code; put the batch label + NREMT order ref in
`batch_note` so any row can be traced back to its purchase without opening the
ledger:

```sql
insert into public.voucher_codes (code, batch_note) values
  ('<code 1>', 'Batch 2026-10-A · NREMT order ref <ref> · 5 codes · ledger 2026-10-__'),
  ('<code 2>', 'Batch 2026-10-A · NREMT order ref <ref> · 5 codes · ledger 2026-10-__');
-- …one row per code in the batch. Status defaults to in_stock.
```

If the insert errors on the unique `code` constraint, STOP: that code is
already in the table (double-load attempt or an NREMT duplicate) — reconcile
against the ledger before doing anything else. Never "fix" it by editing the
existing row.

## Step 3 — Verify counts (never print the codes)

```sql
select status, count(*) from public.voucher_codes group by status;
```

The `in_stock` count should rise by exactly the batch size. Do NOT run a query
that lists code values for verification — counts and the ledger are the check.

## What happens after loading (automatic — nothing to do)

- The next voucher-bundle buyer's grant (Lemon Squeezy webhook) draws the
  **oldest** in-stock code automatically. A buyer who purchased while the shelf
  was empty draws on their next library visit instead — they see an honest
  "being prepared" card in the meantime, never a placeholder code.
- The buyer reveals the code in their library (`/profile` → "Your NREMT
  voucher"). The reveal timestamp is the delivery record; the Day 0 delivery
  email in the runbook points them to that card.
- A refund inside the carve-out (code unrevealed + packet unaccessed + ≤ 14
  days) revokes the entitlement and returns the code to `in_stock`
  automatically. A **revealed** code never returns — it stays the buyer's
  permanently and is never re-sold.

## If inventory runs dry

Sales do not break: bundle buyers keep full packet access, see the "being
prepared" state, and draw automatically once the next batch is loaded. The fix
is a new batch under Eric's ruling — never a borrowed, generated, or
"temporary" code.

---

## UPDATE — Oct 18, 2026: fulfillment is JUST-IN-TIME (supersedes the batch model above)

**Eric's ruling (Oct 18, 2026):** "Can we just purchase a NREMT voucher code as
someone buys it to fulfill it?" — **Adopted by the manager.** The batch-≤5
pre-buy model in the sections above is superseded as the purchasing plan (the
history stands; it no longer governs). The model now is:

- **No pre-bought inventory.** Standing stock target is zero.
- **Buy on sale:** when a Voucher Bundle order's payment **completes** (paid
  status — the same webhook gate as every entitlement), exactly **one** code is
  purchased from NREMT (**$104**) against that order and loaded via Steps 2–3
  above — one row, with `batch_note` carrying the Lemon Squeezy order id + the
  NREMT order reference so the code traces to its purchase exactly as a batch
  code did.
- **The gap is covered honestly:** the buyer's VoucherCard shows the
  **"preparing"** state until the code lands — that state was built for exactly
  this. Packet access is never gated on the code; only the code reveal waits.
- **Refund carve-out unchanged:** unrevealed + unaccessed + ≤ 14 days → full
  refund of the bundle, and `voucher_release_for_order` returns the unrevealed
  code to stock; a revealed code never returns and is never re-sold.
- **First end-to-end proof:** the launch sitting's voucher-bundle test order
  (buy → JIT purchase → load → reveal), already in the sitting sweep.
  > **Correction note (append-only, Oct 19, 2026 — S7-F03):** the claim above that this proof was "already in the sitting sweep" was wrong against the checklist's actual text at the time it was written (the checklist carried only "joins the sweep in test mode"; "reveal," $104, and JIT were absent — S7 census, countersigned 15/15). The original text above is preserved. The proof is NOW in the sitting sweep as the checklist line **"VOUCHER ORDER-THROUGH-REVEAL — in the sweep (S7-F03)"** in `files/Launch Sitting Checklist.md` step 4 — that line, not this addendum, is the execution record.
- **Operational truth — sitting-runbook line:** the per-order code purchase is
  a **live purchase step at the NREMT store, executed at order time** by a
  human/agent step. The webhook grants and assigns; it does not buy. Who or
  what executes that purchase must be named in the sitting runbook before the
  first live voucher sale, and until it is, every live voucher order carries a
  watched manual step between payment and code landing.
- **Executor — named Oct 18, 2026 (the manager's assignment):** the
  **Coordinator/agent executes the $104 purchase at order time**, under Eric's
  JIT ruling — paid out of the completed $229 order, **never ahead of the
  order's payment completing**. The same executor line is recorded in the
  sitting runbook (`files/Launch Tap-Through Pack - 2026-10-17.md`, row 28).

A small buffer batch remains possible later under a fresh ruling if order
volume ever justifies it — it is not the current plan.
