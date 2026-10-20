# Rollup Report — Template and Spec

**What this is:** the bounded cohort progress report a department receives
under the bridge — produced by the team from the seat ledger (file 1) plus
server-side Desk Check data. It is the launch-window form of department
reporting: honest, dated, and deliberately narrow. Spec source: Sequencing
memo §1 (SME lane) + §3.2 disclosure rule; whitelist fixed by the sequencing
decision; pilot measures per MDOC-7.

**Cadence:** monthly for every active crew cohort + on request (turnaround
stated in the activation confirmation). Delivered to the authorizing officer
only. Record `rollup_sent` in the ledger each time.

---

## 1. The whitelist — the ONLY per-member fields a rollup may carry

| Field | Source | Rule |
|---|---|---|
| Member name | Ledger | As on the roster |
| Title (desk) | Ledger | The seat's one title |
| Activated — yes/no + date | Ledger | |
| Measured runs completed | Server-side attempts | Counted in the report window; a *measured run* is defined in the footnote |
| Last activity date | Server-side | Date only — never time of day, never session length |
| Desk Check verdict | Server-side | In the exact wording of the member's own Desk Check surface (e.g. "On pass pace") — never paraphrased stronger |
| Weakest domain | Server-side | Only where a measured run supports it; otherwise "Not yet measured" |

**Never in a rollup, at any tier, for any reason:** tutor conversations or
anything derived from them · per-question answers or forensics · time-on-page,
minutes studied, login counts · streaks · rankings or any cross-member
comparison ordering · anything about a member's **personal** purchases, seats,
or study outside this cohort's seat · free-text commentary about a member.

## 2. The firewall note (read before producing any report)

Attempts are **not tagged by entitlement source** in the current schema. The
bridge therefore reports a member only on the title their department seat
carries, and only within what their written disclosure (file 4) covers.
Where a member's seat title and their measured activity cannot be cleanly
attributed to the seat — or the member was never given the disclosure — the
member is reported **in aggregate only** (counted in the cohort block, no
per-member row). When in doubt: aggregate. The full fix (attempt-tagging +
in-product consent) is the post-launch design pass and gates the console,
not this bridge.

## 3. Report layout (in this order — the part the officer forwards is on top)

**Filing header**
> **The Prevention Desk — Cohort Progress Report**
> Organization: [org_name] · Order: [order_ref]
> Period: [start] – [end] · Generated: [date] · Data as of: [date]
> Seats: [purchased] purchased · [assigned] assigned · [activated] activated

**Cohort rollup block** (the forwardable summary)
> - Members active in period: [n] of [activated]
> - Measured runs completed in period: [n] (cohort total)
> - Members on pace (Desk Check): [n] · Not yet measured: [n]
> - Cohort weakest domains, most common first: [domain — n members] …
> *(Aggregate figures include members reported in aggregate only.)*

**Per-member rows** — actionable rows first (not yet activated, then not yet
measured, then everyone else), one row per member:

| Member | Title | Activated | Runs (period) | Last activity | Desk Check | Weakest domain |
|---|---|---|---|---|---|---|

**Definitions footnote (prints on every report, verbatim)**
> *How to read this report.* A **measured run** is a completed, scored study
> run recorded by the Desk (practice exam or diagnostic) in the period shown.
> **Desk Check** is the Desk's published readiness standard: it compares a
> member's pace and domain scores against the real exam's structure. It
> describes pace — **it is not a prediction or a promise of any exam
> outcome.** This report is a dated snapshot of Desk-recorded activity in the
> period above; it is not a complete training record, and a member's
> non-use of the Desk is not evidence about their training or compliance
> anywhere else.

## 4. Never-promise list (applies to the report and every conversation around it)

The report and the team must **never** claim or imply: real-time or live data ·
a pass probability or predicted outcome · course completion, CE credit, or
training-hours equivalence · completeness beyond Desk-recorded runs in the
window · that non-use equals non-compliance. (Sequencing memo §1/§5.)

## 5. MDOC-7 pilot measures (collected with each cohort, reported separately)

Per the marketing digestion's decision MDOC-7, each pilot cohort also carries
four measures — the evidence base the Bureau flip triggers read. Three of
four are officer-reported, which is why they fit the consent design:

| Measure | How collected | Where it lives |
|---|---|---|
| Participation | From the rollup itself (activations, active members, runs) | Cohort block + ledger |
| Instructor preparation time | Officer-reported: one question with the monthly report reply ("About how long did preparing this month's training take, compared to before?") | Ledger event `pilot_measures_collected` |
| Instructor satisfaction | Officer-reported: 1–5 + optional one line, same reply | Ledger event |
| Willingness to continue | Officer-reported at cohort end / renewal moment: yes / no / with-changes | Ledger event |

Pilot measures are **the Desk's product evidence** — they are never printed
in the cohort's own rollup as member data, never shared with another
department, and never quoted publicly without Eric's approval (public-claims
rule).

## 6. Production checklist (internal)

1. Pull the roster from the ledger only; confirm every per-member row's
   `disclosure_delivered_date` exists — else aggregate-only for that member.
2. Confirm the window and as-of date; freeze numbers before writing prose.
3. Verdicts copied from Desk Check wording exactly; counts reconciled against
   the ledger (purchased = assigned + unassigned; activated ≤ assigned).
4. Second pair of eyes on the first report for any new cohort (nobody
   verifies their own work).
5. Send to the authorizing officer only; log `rollup_sent`; file the sent
   copy against the order.
