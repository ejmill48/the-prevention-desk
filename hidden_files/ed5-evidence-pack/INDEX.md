# ED-5 Evidence Pack — Index

**What this is.** The internal, zero-spend evidence pack for **ED-5 — Independent
Security Assessment** (adopted Oct 18, 2026; source record:
`hidden_files/Ideas Digestion Supplement - Items 4-5 and Verification Center - 2026-10-18.md` §2).

**What ED-5 is.** An assessment by a qualified external professional with no
stake in the build. It is a **HARD SHIP GATE** before the Bureau console, any
department-admin account, any roster/reporting workspace, or any onboarding
that creates department-scoped (tenant) data. It is **NOT** a consumer-launch
blocker — the candidate store launches on its own hard gate (see document 04,
which keeps the two gates separate on purpose).

**Trigger → action.** When a Bureau flip trigger fires (3rd crew-pack
department closes · Day-90 review · a named department commits money
conditional on roster/reporting · 2–3 qualified training-officer conversations
stall on monitoring · any consent incident) or an early trigger fires (a named
department conditions a purchase on independent verification · security is used
as a sales claim), the sequence is: scope → 2–3 fixed-scope quotes →
**Eric's approval of the spend** → assessment → remediate critical/high →
retest → ship. No part of this pack spends money or contacts any assessor.

**Honesty rules for this pack.**
- Everything below is assembled from the Desk's existing audit/build records.
  Every control carries an evidence pointer (record + date + tree HEAD where
  the record states one).
- Anything not yet proven is marked **UNVERIFIED** or **TO-PROVE** — never
  smoothed over. Most TO-PROVE items are live-deployment proofs that cannot
  exist before the launch sitting; they belong to the *launch* hard gate
  (document 04), not to this assessment's scope.
- Internal audits are **not** independent verification, and nothing in this
  pack may be quoted to a department as independent assessment. That sentence
  is reserved for ED-5's eventual deliverable.

## Contents

| # | Document | Purpose |
|---|---|---|
| 01 | `01-architecture-and-data-flow.md` | Surfaces, data stores, RLS posture, entitlement/webhook model, vault design, deletion, run-state — what the assessor is looking at. |
| 02 | `02-controls-inventory.md` | Every security control on record, with its evidence pointer and status (proven internally / TO-PROVE live / UNVERIFIED). |
| 03 | `03-no-upload-surface-attestation-DRAFT.md` | **DRAFT** attestation for the assessor to confirm: full input-surface inventory + the precise absence claim. |
| 04 | `04-open-items-register.md` | Carried **launch hard-gate** proofs — a different gate from ED-5, listed so nobody confuses them. |
| 05 | `05-assessor-engagement-brief.md` | Scope statement for the Bureau-gate assessment, the questions an assessor will ask, and the evidence map that answers them. |

## State of record at pack preparation

- Pack prepared: Oct 18, 2026. Goal tree HEAD at preparation: `6e12cc7`.
- Nothing is deployed, published, or selling yet. The production database
  exists (Supabase project `pxxcdevkijadvrewuqur`); the webapp is not yet
  deployed to Vercel; the domain does not yet serve the webapp.
- Migrations `0001`–`0006` + the `entitlements(order_id)` partial unique index
  have run on production (verified Oct 17, 2026). Migrations `0007`–`0009`
  run at the launch sitting.
- Lemon Squeezy store approval is still pending (merchant review) — the only
  launch clock outside the team's control.

## Maintenance

This pack is a snapshot. When a TO-PROVE item is proven at the sitting, update
document 04 and the control's status in document 02 with the proof record's
name and date. When the Bureau console is designed, add its tenant data model
to document 01 and its fixture-test spec to document 05.

## Correction note — 2026-10-19 (S4-04, append-only)

> The "State of record at pack preparation" section above is preserved
> verbatim as the Oct 18, 2026 snapshot. Its migration-family statement —
> "Migrations `0007`–`0009` run at the launch sitting" — is **stale and
> superseded**: at HEAD on Oct 19, 2026 the sitting family is migrations
> **0007–0011 + 0013 pre-sweep** (run before the test-order sweep) and
> **0012 mid-sitting** (inside the OWNER GRANT step, after the hard gate
> and the test-order sweep). Source: S4 Section Report (2026-10-19),
> finding S4-04, independently rechecked CONFIRMED; `files/Launch Sitting
> Checklist.md` run order. Do not use the snapshot sentence as a run
> reference.
