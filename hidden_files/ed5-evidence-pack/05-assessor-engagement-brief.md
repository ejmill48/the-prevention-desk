# 05 — Assessor Engagement Brief

*Purpose: when an ED-5 trigger fires, this brief turns the gate into an
engagement in days, not weeks. It is the scope statement, the trigger list,
and the question/evidence map. It authorizes nothing by itself: **Eric's
spend approval at the trigger is the action that starts procurement.***

## 1. Trigger conditions (any one fires the gate)

**Bureau flip triggers** (Bureau Plan Sequencing, Oct 17, 2026 — first wins):
1. The 3rd crew-pack department closes.
2. The Day-90 post-launch review arrives.
3. A named department commits money conditional on roster/reporting.
4. 2–3 qualified training-officer conversations stall on monitoring.
5. Any consent incident.

**Early triggers** (ED-5 §2.3):
6. A named department conditions a purchase on independent verification.
7. Any sales conversation wants to *use* independent verification as a
   reason to buy. (Per the preserved strict-reading dissent: if a crew-sale
   conversation leans on security assurance, the early trigger fires for
   that deal.)

**Sequence at trigger:** scope (this brief) → 2–3 fixed-scope quotes →
**Eric approves the spend** → assessment against the feature-complete
console in staging → remediate critical/high findings → retest → ship.
**Until ED-5 lands, no Desk material may claim independent assessment.**
Permitted wording is the internal posture, stated accurately ("audited
internally; payment and access gates probed").

## 2. Scope statement (from ED-5 §2.3)

Production-representative **staging** for tenant tests; **production
configuration** for the rest.

1. **Application + API** — authentication and session handling (login,
   reset, token lifecycle, enumeration resistance — exercised internally on
   dev; the assessor re-tests independently), authorization/IDOR across
   every API route, the `getServerAccess` seam, input handling per the
   OWASP ASVS list (TDOC-3 lane: SQLi, XSS, CSRF, SSRF, IDOR, unsafe
   redirects, rate-limit bypass, API abuse).
2. **Data layer** — Supabase configuration, RLS posture (including the
   zero-policy service-role tables: `voucher_codes`, `exam_run_state`,
   `question_flags`), key custody, account-deletion completeness.
3. **Payments path** — webhook signature + paid-status gate, entitlement
   grant/revoke behavior, refund/dispute handling.
4. **Cross-account isolation** (testable now) — one member can never read or
   affect another member's profile, attempts, run state, favorites, dates,
   flags, or entitlements.
5. **Cross-department isolation** (testable when the thing exists) — see §3.
6. **Platform posture** — MFA state on the business accounts (Supabase,
   Vercel, Porkbun; Lemon Squeezy 2FA already active), host rate limiting,
   headers/CSP as deployed, dependency posture.
7. **Upload-exclusion confirmation** — doc 03 (DRAFT) is the starting point;
   the assessor confirms the absence against the deployed configuration.

**Cost class (recorded, deliberately without invented figures):** a real
professional-services engagement — material cash, contracted assessment +
retest, not a subscription line and not a scanner fee. An automated scan is
not a substitute. Exact figures come from the 2–3 fixed-scope quotes at
trigger time.

## 3. The tenant question — stated honestly

**There are no tenants today.** No department records, rosters, SOPs, or
evaluations exist in the system; attempts are not tagged by entitlement
source. A cross-department test run today would be theater. The assessable
work splits in two:

- **Now (design review):** the console's tenant design and consent build,
  reviewed against the Bureau Bridge whitelist (§4).
- **At console build (seeded staging-tenant test — a ship-gate condition):**
  two fixture departments; attempts to cross every boundary (roster,
  rollup, member data, admin role); department-admin **MFA enforcement**
  tested. This joins the two console gate conditions already recorded in the
  Technical Digestion (T-34, §C-5: explicit tenant-isolation tests +
  department-admin MFA).

### The tenant data model, as far as it exists today
Crew-pack seats under the manual Bureau Bridge (built Oct 18, 2026;
`files/Bureau Bridge/`) are **individual member accounts** — the same
accounts, entitlements, and RLS posture as any member. There is no
department account and no department data workspace. The "tenant" artifact
that exists pre-console is the **seat ledger** (team-kept structured record)
and the **rollup report** (dated snapshot, whitelist fields only). The
console's data model does not exist yet and is **UNVERIFIED — not designed**
beyond the gate conditions above. When it is designed, it is added to doc
01 and the fixture spec above becomes an assessor deliverable.

## 4. The consent field list (the assessor will ask; here it is)

The Bridge rollup's per-member whitelist — **these fields, and only these,
can appear next to a member's name** (Member Field-Whitelist Disclosure,
DRAFT, awaiting Eric's claims pass):

1. Name + the title the seat covers.
2. Seat activated? + date.
3. Count of measured study runs completed in the period.
4. Date last active.
5. Standing against Desk Check (the published pace standard), in the same
   words the member's own account shows.
6. Weakest study domain, once a measured run supports one.

**Never shared:** tutor questions/chats · individual answers · study
duration or login frequency · streaks/rankings/comparisons · anything the
member bought or studied personally outside the seat.
**Disclosure mechanics:** every crew/Class Pass member receives the
disclosure in writing at seat setup, **before any report on their cohort
runs**; delivery is recorded per member in the seat ledger; a member
without a recorded delivery is reported in aggregate only — no exceptions.
Reports are dated snapshots (monthly or on officer request), never a live
feed; departments receive a snapshot, never dashboard access (ED-7).
**Honest limitation, disclosed to members in the same document:** Desk
records tie study runs to the account, not to which seat or purchase paid
for them; where seat activity cannot be cleanly separated from personal
activity, the member is counted in cohort totals only, with no named row.
**Reserved to Eric:** consent field-list **final sign-off** at the
post-launch Bureau design pass, before the console build starts. The list
above is the launch-window list fixed by the sequencing decision; the
assessment reviews against it, and Eric's sign-off is a named precondition
in the engagement sequence.

## 5. Questions an assessor will ask — and where the answers live

| Assessor question | Evidence |
|---|---|
| "Show me the architecture and every data flow." | Doc 01. |
| "Who can read or write each table, and how do you know?" | Doc 01 §2.3 (RLS posture per table, from the migration files) + doc 02 B2/B3/B4. Production verification of the 0001–0006 state: Oct 17, 2026 record (Launch Sitting Checklist). |
| "How does money become access? Show me an unpaid order." | Doc 02 A1–A3: signature verification, paid-status gate before grant work, 20/20 probe incl. held-then-paid and refund→expire (Audit Re-Run Fix Loop, Oct 18, 2026). Live re-probe is launch-gate item B-6 — the assessor re-tests independently regardless. |
| "Can a signed-out visitor reach checkout or paid content?" | Doc 02 A5/B5/C1: account-before-buy single decision point; tier_scrub fail-closed bakes; live proof = launch-gate A-3/B-4. |
| "What happens on refund, dispute, duplicate webhook?" | Doc 02 A3/A4: expire-never-delete; dedupe + `entitlements(order_id)` unique index. |
| "Where are the voucher codes and who can touch them?" | Doc 01 §2.3 + doc 02 B3: zero-policy table, service-role only, security-definer functions, one code per order, reveal-once semantics. Note the JIT operating model (doc 01 §10) — inventory is zero by design. |
| "What can one member do to another member's data?" | Doc 02 B7 (cross-account isolation, ED-5 scope item 4). |
| "What does deletion actually delete?" | Doc 01 §8 + doc 02 F1/F2: cascade map incl. the two documented detach-not-delete exceptions; production proof = launch-gate A-5. |
| "Where do users upload files?" | Doc 03 (DRAFT): nowhere — full input inventory + the absence claim + its limits. |
| "What are your session/token properties?" | Doc 01 §3 + doc 02 D1–D6 — incl. the two honest gaps: refresh-token reuse detection **UNVERIFIED** (D5) and token-verification timeouts **UNVERIFIED for production** (D6), both carried to the launch gate (doc 04 B-10/B-11). |
| "Rate limits? CSP? Dependency hygiene?" | Doc 02 G1–G3: F4 rate limits **TO-PROVE at deploy**; CSP proven in the bake, as-deployed **TO-PROVE**; `npm audit` **UNVERIFIED** (endpoint unreachable from the build VM). None of these is claimed as done. |
| "Who else holds keys to the kingdom?" (platform accounts) | Doc 02 G4/G5 + doc 04 B-15: LS 2FA active (verified); Supabase/Vercel/Porkbun MFA **UNVERIFIED** until the sitting-week check (TDOC-11). Service-role custody: doc 02 B8. |
| "Departments: what will you show a training officer about my people?" | §4 of this brief (whitelist + never-shared list + disclosure mechanics + the stated limitation). |
| "Prove tenant isolation." | §3 of this brief: impossible today by design — no tenants exist. Design review now; seeded two-tenant staging test + admin-MFA test as console ship-gate conditions. Any assessor who offers to "test" cross-tenant isolation on the current system is selling theater. |
| "What's your incident/refund process?" | Refund Ops Runbook (Eric sole approver; JIT voucher carve-out); Learning Loop / Keeper weekly digest for detection signals. A formal incident-response runbook beyond refund ops is **UNVERIFIED — not on file** at pack preparation; if the assessor requires one, that is a finding to remediate, recorded here in advance. |

## 6. What we will not claim (claim discipline for the engagement)
- No internal PASS (Bottom-Up L0, Trust Sweep, or any battery) will be
  presented as independent verification — to the assessor or to any
  department.
- No control marked TO-PROVE or UNVERIFIED in doc 02 will be described as
  in place. Where the launch gate closes an item first, the proof record is
  added to doc 02 before the engagement starts.
- Sales materials before ED-5 lands: internal posture described accurately;
  independent assessment never claimed (ED-5 §2.3).
