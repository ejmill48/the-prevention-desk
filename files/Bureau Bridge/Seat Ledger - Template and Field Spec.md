# Seat Ledger — Template and Field Spec

**Kept from the FIRST crew sale, no exceptions.** One ledger, three jobs: it is
the fulfillment record (who got what, when), the source of every rollup report
(file 3), and the backfill the Bureau console imports when it is built — so the
later migration is data entry, not archaeology (Sequencing memo, Code lane;
IBS-1).

**Format rule:** the ledger is kept as **one flat table, one row per seat**,
with the column set below — no merged cells, no free-text where a coded field
exists, dates as `YYYY-MM-DD`. Cohort/order facts repeat on every seat row of
that order (denormalized on purpose: a flat CSV/spreadsheet import into the
future orgs/memberships schema needs no joins). Class Pass cohorts are recorded
in the same ledger with `product_family = class_pass` (Pricing record §4).

---

## A. Order / cohort fields (identical on every seat row of an order)

| Field | Values / format | Notes |
|---|---|---|
| `order_ref` | Team-issued, e.g. `PD-CREW-0001` | The quote/invoice/order number used on every document for this sale |
| `order_date` | `YYYY-MM-DD` | Date the order was committed (PO received or card order placed) |
| `product_family` | `crew_pack` · `guide_crew_quote` · `class_pass` · `quote_pack` (11+ seats / All-Titles) | |
| `product_detail` | e.g. `Crew 5 — Exam System` · `Crew 10 — Exam System` · `Quote 15 — Exam System` · `Class Pass — EMT Guide` | |
| `seats_purchased` | integer | Pack size or quoted seat count; Class Pass = paid headcount |
| `amount_charged` | USD, 2 dp | Gross actually charged. Crew anchors: Crew 5 **$345.00** · Crew 10 **$589.00** · quotes per the §2.3 formula |
| `payment_path` | `lemonsqueezy_card` · `invoice_check` · `invoice_ach` | |
| `payment_status` | `reserved_po` · `awaiting_payment` · `cleared` · `refunded_partial` · `refunded_full` | **Seats activate only at `cleared`** (P-3) |
| `payment_cleared_date` | `YYYY-MM-DD` | The date funds cleared — the activation clock starts here |
| `tax_exempt` | `yes` · `no` | `yes` only via the invoice path, certificate on file (runbook §4) |
| `exemption_cert_on_file` | `yes` · `no` · `n/a` | |

## B. Department / authorizing-officer fields (IBS-1 record)

| Field | Notes |
|---|---|
| `org_name` | Department / organization as it should appear on the invoice and reports |
| `org_type` | `career` · `volunteer` · `combination` · `industrial` · `academy_program` · `other` |
| `buyer_name` / `buyer_email` / `buyer_role` | The person who placed the order (may be the TO, chief, or AP contact) |
| `authorizing_officer_name` / `authorizing_officer_role` | The officer who authorized the purchase for the department (IBS-1: name/role per org) |
| `authorization_date` | Date of the PO / written approval |
| `ap_contact` | Name + email for invoice/PO correspondence, if different from buyer |
| `grant_type` | `member_seat` on seat rows. The authorizing officer's own access, if they also hold a seat, is a **separate seat row for that person** — officer tooling and member seats are never the same grant (IBS-1 two-grant split) |

## C. Seat fields (one row per seat)

| Field | Values / format | Notes |
|---|---|---|
| `seat_no` | integer, 1…`seats_purchased` | Stable within the order; never reused after a revocation |
| `seat_status` | `unassigned` · `assigned_unactivated` · `activated` · `revoked` · `refunded` | |
| `member_name` | As given on the roster | One seat = **one named person** (single-user license law) |
| `member_email` | The member's own account email | Entitlements land on this account only — per-email grants can only ever land on one named account |
| `member_title` | The one Exam System title this seat carries (Class Pass rows: `EMT Guide`) | Chosen when the roster is sent; **locked at activation** |
| `entitlement_source` | `crew_pack` · `guide_crew_quote` · `class_pass` · `quote_pack` — mirrors `product_family` at seat level | The seat-level source tag. **Scope limit, stated plainly:** this tags the *seat grant*, not the member's study attempts — attempts are not tagged by entitlement source (see file 4 disclosure and the rollup spec's firewall note) |
| `assigned_date` | `YYYY-MM-DD` | When the team assigned the seat to this named person |
| `activation_date` | `YYYY-MM-DD` | When access went live — **never before `payment_cleared_date`** |
| `disclosure_delivered_date` | `YYYY-MM-DD` | When this member received the field-whitelist disclosure (file 4). **No member appears in a per-member rollup before this date exists** |
| `first_access_date` | `YYYY-MM-DD` or blank | First recorded access; drives the refund rule (an accessed seat is that person's) |
| `seat_change_log` | dated notes | Pre-activation re-assignment / re-titling only — free before activation, on the buyer's written request (Pricing record §2.2) |

## D. Event rows (append-only, same table or a linked events tab)

Record as dated events against `order_ref` (+ `seat_no` where seat-level):

- `activation_confirmation_sent` — date the file-2 confirmation went to the buyer.
- `disclosure_batch_sent` — date the cohort's members received file 4.
- `rollup_sent` — period covered + recipient (authorizing officer).
- `pilot_measures_collected` — MDOC-7 set gathered (rollup spec §5).
- `seat_revoked` — reason (separation, roster correction, refund) + who requested
  it (IBS-1 revocation path: the department removes a member by the same written
  channel it added them).
- `refund` — amount, seats affected, reason code (per Refund Ops Runbook);
  **Eric's approval noted by name/date — he is the only refund approver.**
- `consent_incident` — any report sent beyond its disclosure or a member
  surprised by a report → **bridge pause rule fires** (README, trigger 5).

## E. Worked header example (illustrative, not a real sale)

`PD-CREW-0001` · 2026-__-__ · `crew_pack` · Crew 10 — Exam System · 10 seats ·
$589.00 ($58.90/seat) · `invoice_ach` · status `cleared` · org: [department] ·
authorizing officer: [name, Training Officer] · seats 1–10 assigned per roster,
each with its own `member_title`, `activation_date`, and
`disclosure_delivered_date`.

## F. Ledger discipline

- The ledger is updated **the same day** any event occurs; it is also the
  accounts-receivable record for the invoice path.
- It is the **only** source a rollup may be produced from plus the server-side
  Desk Check data — never from memory, chat threads, or a buyer's spreadsheet.
- Personal data minimization: the ledger holds names, work emails, titles, and
  dates. It never holds passwords, payment card data (LS/invoice rails hold
  that), or anything about a member's personal purchases outside this order.
