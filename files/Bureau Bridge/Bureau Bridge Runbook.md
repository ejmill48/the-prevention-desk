# Bureau Bridge Runbook — Crew Sales, End to End (Pre-Console)

**Scope:** every department sale from first email to renewal moment, while
there is no Bureau console. Sources: Pricing record §6 (manual path), §2.3
(quote formula), §4 (Class Pass); Sequencing memo §3/§5; Refund Ops Runbook;
Eric's rulings P-1…P-4 and his Oct 18, 2026 refund directive. If this runbook
and a governing record ever disagree, the governing record wins and this file
gets corrected the same day.

**Channels:** all department business runs through **HereToHelp@**. The manual
path exists for crew packs, quoted packs, Class Pass, and (later) Bureau —
**never for sub-$100 consumer orders.**

---

## Step 1 — Inquiry / ask

The officer page tells the TO to send: department/organization · what they
want (pack, seats, titles — or a quote request) · roster or roster date ·
tax-exemption certificate if claiming exemption · AP/procurement contact.
If an inquiry arrives thinner than that, reply once asking for the missing
pieces — inside the acknowledgment clock below, not instead of it.

**The quote promise (P-4, APPROVED for print — keep it):**
- Acknowledgment within **1 business day**.
- Written itemized quote within **2 business days** — **5 business days** for
  All-Titles or PO paperwork.
- Quoted price **held 30 days**.
- Quoted Exam System seats **never worse than $58.90/seat**.

## Step 2 — Quote (numbered, itemized, one page a chief can sign)

Quote number = the future `order_ref` (e.g. `PD-CREW-0001`). The quote names:
organization · seat count · titles (or All-Titles) · per-seat figure · total ·
standard refund terms · the activation rule in plain words ("seats are set up
when payment is received and cleared").

**Arithmetic — never improvised:**
- Crew 5: **$345.00 ($69.00/seat)** · Crew 10: **$589.00 ($58.90/seat)** —
  Exam System, any title.
- Past 10 seats, single title per seat: **Quote(n) = $589 + (n − 10) ×
  $58.90** (15 → $883.50 · 20 → $1,178.00 · 25 → $1,472.50). No deeper
  per-seat discount past 10.
- Department All-Titles: **≈ $297/seat** — internal quote basis only; the
  quote shows the computed total, never a printed rate (Pricing record §2.3).
- Guide-only crew seats (P-2, quotable, **never printed**): **$279 (5) /
  $499 (10)**.
- Class Pass (P-1): **$29.00/head, minimum cohort 10, EMT Guide only**, one
  bulk transaction. Below 10 heads there is no Class Pass — students use the
  standard Guide.
- **Floors:** no quote below $58.90/seat (Exam System) without Eric's
  sign-off; any quote adding terms (edition promises, reporting beyond the
  rollup spec) goes to Eric.

**File the quote in the ledger now** (order header fields; `payment_status =
reserved_po` once committed, `awaiting_payment` before).

## Step 3 — Commit

- The department returns a **purchase order or written approval** referencing
  the quote number. On a verified PO the **roster is reserved** — seats held
  in the ledger, **no access granted** (P-3: Eric denied the PO-activation
  exception; the team default is the rule).
- Issue the **invoice** referencing PO/quote, stating terms (Net 30) and the
  activation rule on the invoice itself.
- Record the **authorizing officer** (name/role) + authorization date
  (IBS-1 ledger fields).

## Step 4 — Tax-exempt handling (invoice path only)

- **Exemption is honored only on the invoice path:** the department supplies
  its exemption certificate with the first email/PO; file it in the ledger
  (`tax_exempt = yes`, `exemption_cert_on_file = yes`) and invoice without
  tax.
- **The card path cannot exempt** — Lemon Squeezy is merchant of record and
  cannot zero-rate. If a tax-exempt department is heading for card checkout,
  send the standing warning *before* they pay: *"Tax-exempt? Contact
  HereToHelp@ before you pay — we'll invoice you. Don't check out by card
  expecting the tax back."*
- **OP-3 open item:** WA's treatment of the underlying sale on a manual
  invoice (and whether the certificate covers it) must be confirmed **before
  the first exempt invoice issues**. Until confirmed, promise the routing,
  never a specific tax outcome.

## Step 5 — Pay, and the cleared-payment gate

Payment routes: card via an LS payment link where the department allows it
(LS fees + MoR tax apply), or check/ACH against the invoice (no LS fee).

**GATE: seats activate when payment is received and CLEARED — never on a PO,
never on a promise (P-3).** When funds clear: set `payment_status = cleared`
+ `payment_cleared_date` in the ledger. Nothing in Steps 6–8 happens before
this gate passes.

## Step 6 — Roster, ledger, activation

1. Buyer sends the roster (name, member's own email, one title per seat) if
   not already sent.
2. Complete every seat row: `member_name`, `member_email`, `member_title`,
   `assigned_date`. Pre-activation changes (different person, different
   title) are free on the buyer's written request — log them in
   `seat_change_log`.
3. Grant access per named account/email through the existing entitlement
   machinery; set `activation_date` per seat.
4. Deliver the **member disclosure (file 4)** to every member the same day;
   record `disclosure_delivered_date`. **No member enters a per-member
   rollup before this date exists.**
5. For Class Pass: issue the single class code against the paid headcount;
   redemptions are **counted** against headcount (hard ship-gate — if
   redemptions can't be counted, the cohort does not ship); the instructor
   of record gets their complimentary Guide seat + the **activation list
   only** (names + redeemed/not). No progress reporting under Class Pass.

## Step 7 — Activation confirmation

Send file 2 to the buyer (cc authorizing officer if different) once the whole
cohort is live. Ledger event: `activation_confirmation_sent`.
The department's own file packet, on request: quote · invoice · paid
receipt · W-9 · license/seat certificate (org, seat count, covered titles,
non-transferability outside the named roster). **Only documents the team can
actually produce may ever be listed** — no audited financials, vendor-portal
registrations, insurance certificates, or anything Eric does not hold.

## Step 8 — Rollup cadence (ongoing)

- **Monthly** rollup per active cohort + **on request** (turnaround as stated
  in the activation confirmation), per file 3's spec and checklist.
- Collect the **MDOC-7 pilot measures** with each cohort (file 3, §5);
  ledger event `pilot_measures_collected`.
- Roster changes mid-cohort: the department requests by the same written
  channel; unactivated seats re-assign freely; an **activated/accessed seat
  is that person's** — revocation ends their seat access but never touches
  their personal account or personal purchases. Ledger event `seat_revoked`.

## Step 9 — Refunds (crew orders)

- Crew packs refund **unused seats only**, on the standard terms (full refund
  within 14 days of purchase, seat never accessed). An accessed seat is final.
- **Eric is the ONLY refund approver** (Oct 18, 2026 directive): the policy
  defines eligibility; no refund — crew or otherwise — is issued without his
  approval. Route every crew refund decision to him with the access evidence,
  then execute per the Refund Ops Runbook and log the ledger `refund` event
  with his approval noted.

## Step 10 — Watch the flip triggers (standing)

Count live crew departments in the ledger. On the **first** of: 3rd crew
department closes · Day-90 post-launch review · a named department commits
money conditional on roster/reporting · 2–3 qualified TO conversations stall
specifically on monitoring → the Bureau build decision fires (README); tell
the Coordinator the same day. On **any consent incident** → per-member
reporting **pauses immediately**, the Coordinator is told the same day, and
the consent design pass accelerates.

## Never, at any step

Print or quote a Bureau annual price · promise a dashboard, a ship date, or
movable-after-access seats · promise a crew→Bureau credit · deliver
reporting beyond the whitelist · present the manual path as a discount (it
exists to unblock procurement — Pricing record §6.5) · claim completion, CE,
or training-hours equivalence for anything the Desk sells.
