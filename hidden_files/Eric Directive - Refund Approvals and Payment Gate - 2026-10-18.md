# Eric Directive — Refund Approvals + Payment Gate — Oct 18, 2026 (~8:16 AM PDT, business chat)

Eric, verbatim: "Make sure i only approve refunds and people's payments have to go through to get the information."

## Rule 1 — Refunds: Eric is the ONLY approver
- Every refund decision is Eric's alone. Not the team, not an automated rule, not the platform acting on a request by itself.
- The refund POLICY (14 days + never accessed, bundles as a whole, voucher carve-out, exceptions for broken product/double charge) still defines eligibility — but eligibility is not issuance. A request that meets policy goes TO Eric; he approves or denies; only then is it issued through Lemon Squeezy.
- Sitting action: verify/configure the LS refund path so no refund can be issued without Eric's action; any refund request arriving anywhere (LS dashboard, HereToHelp@) routes to Eric with the order facts; the Refund Ops Runbook gains this approval step at its head when the sitting updates it (runbook edit deferred until the audit's L11 runbook-diff completes, so the lane's target doesn't move mid-audit).

## Rule 2 — Payment fully through BEFORE information unlocks
- A buyer gets the information (packet access, library content, PLUS) only after their payment has fully gone through — completed/confirmed, not initiated, pending, or promised.
- Architecture already aims here (entitlement grants ride the signed LS webhook; unmatched orders grant nothing). This directive makes it an explicit proof obligation:
  - Audit (running now): L11/L11-L verify no surface grants access on a pending/failed/unconfirmed payment state.
  - Sitting hard gate: the test-order sweep adds a no-access-before-paid proof (start checkout, do not complete → confirm zero access; complete payment → access appears only after the webhook confirms).

Recorded by Slappy, Coordinator — Oct 18, 2026.
