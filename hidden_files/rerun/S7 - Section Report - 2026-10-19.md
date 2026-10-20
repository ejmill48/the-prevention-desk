# S7 — Section Report — Business Ops (Full Re-Run Program, 2026-10-19)

**Owning team:** Finance & Admin Manager + Tax & Compliance sub-charter
**Scope re-run:** Finance Ledger (single-home discipline + seeded expenses + receipts + flagged absences + comp-grant rule) · registrations state · tax/compliance calendar vs. the Business Tax Utilization Brief (2026-10-19) · Refund Ops / Restore Drill runbooks + voucher JIT execution assignment · Launch Sitting Checklist completeness against everything accumulated Oct 18–19.
**Method:** census, not sample — every ledger row, every calendar obligation in the Brief, and every required sitting line was grep-verified against `files/Launch Sitting Checklist.md` itself (a line present only in a companion doc does **not** count as present in the checklist). Read-only re-run; nothing was patched — every gap below is a finding for the program fix pass.
**Check census: 35 checks — 22 PASS · 3 PARTIAL · 10 FAIL.**

---

## 1. The Ledger (`hidden_files/finance/Finance Ledger - 2026.md`)

| # | Check | Verdict | Evidence |
|---|---|---|---|
| L1 | Single ledger home; `files/Sales Ledger.md` is a table-free pointer (RC-1 cure) | **PASS** | Pointer file carries 0 table rows (`grep -c "^\|"` = 0), names Side A of the Finance Ledger as the single home, forbids recreation. Ledger merge note (SW-15 / RC-1) prints the same rule. |
| L2 | Seeded 2026 expenses = $86.08 across exactly 3 rows | **PASS** | Side B, exactly 3 rows, all dated 2026-10-17: Porkbun $11.08 · WA Business Licensing Service $55.00 · Anthropic $20.00. Stated total $86.08; arithmetic re-derived: 11.08 + 55.00 + 20.00 = 86.08. Each row carries its Schedule C line (L27a / L23 / L27a). |
| L3 | Receipts live under `hidden_files/finance/receipts/` | **PASS, with F15 (S4)** | Directory + `receipts/2026/README.md` (FIN-2 convention) exist. Honest state: **0 of 3 receipt images are filed**; all 3 rows are flagged **R** (verified against a named launch record), none flipped to Y. The absence is flagged in both the ledger and the README — not silent. |
| L4 | Honestly-flagged absences still flagged, not dropped | **PASS** | Ledger "Not entered (by rule)" paragraph: merch sample order (~$106.08 + tax) not an expense until Eric approves §7 and the order is placed; PO Box rent amount/date not in the record, no row seeded, enters on receipt/statement. LS $0, Supabase/Vercel $0 (free tiers; Vercel Pro a sitting item) also stated. |
| L5 | Comp grants write NOTHING — rule prints in the ledger | **PASS** | Side A Revenue Rule 2: comp/owner grants are `source = 'admin'`, `order_id = NULL`, "never appear in this ledger"; a grant in a sales total is defined as a bug. Same rule restated in the Fulfillment charter ("comp grants write NOTHING"). |

## 2. Registrations

| # | Check | Verdict | Evidence |
|---|---|---|---|
| R1 | EIN issued; record current | **PASS** | `hidden_files/launch-records/business-ids.md`: EIN assigned Oct 17, 2026 (IRS online), CP575 PDF on file in the same folder. (Number not reprinted here.) |
| R2 | WA license filed/paid Oct 17, 2026 | **PASS** | Confirmation **0-054-653-018**, $55.00 ACH ($50 processing + $5 trade name), first date of business 10/01/2026 — identical in business-ids, the WA application record, and ledger row 2. |
| R3 | UBI NOT yet issued; ~Oct 30–31 lookup has a named owner + a calendar hook | **PASS** | UBI pending in both records (~10-business-day processing). Owner: **Finance & Admin** — ledger compliance calendar ("UBI lookup (Finance & Admin owns the clock)"), FIN-3 deposit ("Finance & Admin's standing clock… Keeper surfaces the dates"), and the Desk Team roster line ("UBI clock ~Oct 30–31"). Hook form is the FIN-3 calendar deposit + Keeper surfacing; no standalone cron entry exists — noted, not graded (the deposit is the chartered hook). |
| R4 | Domain thepreventiondesk.com expires Oct 17, 2027, auto-renew on | **PASS** | Identical in business-ids and ledger row 1: Porkbun order 12160972, $11.08, expires Oct 17, 2027, WHOIS privacy ON, auto-renew enrolled. |
| R5 | Business-ids record current | **PASS** | Carries legal/trade name, EIN state, both addresses with the DOCUMENTS-ONLY rule, domain, license + UBI-pending state — consistent with every other record read. No stale field found. |

## 3. Tax / compliance calendar vs. the Brief

Calendar homes checked as one system: ledger "Compliance calendar (FIN-3)" table · FIN-3 deposit (`hidden_files/evolution-backlog.md`) · Tax & Compliance sub-charter (`files/Support Functions and Professional Roster - 2026-10-19.md` §2.1).

| # | Obligation (Brief source) | Verdict | Evidence |
|---|---|---|---|
| T1 | B&O filing: annual, due Apr 15, **filed even at $0**; small-business credit zeroes due until ~$140k gross (Brief §6, §9) | **PASS** | All three homes: DOR-assigned frequency (expected annual, Apr 15), credit expected to zero the amount, "the return is filed regardless." |
| T2 | Dec 15 pull-forward checkpoint (Brief §5, §9) | **PASS** | Ledger calendar + FIN-3(iii) + sub-charter, each tied to the brief §5 candidate list; FIN-3 adds "never invents a purchase." |
| T3 | CPA Trigger 1: first revenue OR pre-year-end 2026, whichever first; consult packet pre-assembled (Brief §8, as chartered Oct 19) | **PARTIAL — F13 (S3)** | Trigger + packet are fully chartered in Support Functions §2.2 (T1 verbatim; packet = brief + ledger export + license/EIN records + six questions + home-office facts, "maintained ready"). **But the ledger's own compliance calendar — the calendar of record — does not carry T1**: its January line carries only the older FIN-5 timing ("CPA consult before the 2026 return is filed"), and the FIN-5 deposit still states its timing as "after the January Schedule C summary." Two timings stand in the estate; the earlier, governing one is absent from the calendar home. |
| T4 | Estimate checkpoints ARM only at first revenue (Brief §7, §9) | **PASS** | All three homes print the arming condition verbatim, with the W-4-cover question (profit × ~32%, IRC §6654(g)). |
| T5 | January Schedule-C summary from the ledger (Brief §9) | **PASS** | Ledger calendar (January 2027) + FIN-3(v) + sub-charter §2.1 year-end package (summary by line · SE inputs · receipt index · open-items list). |

## 4. Runbooks

| # | Check | Verdict | Evidence |
|---|---|---|---|
| RB1 | Refund Ops: Eric sole approver | **PASS** | Approval-gate header (Eric's directive, Oct 18, 2026): "Eric is the ONLY refund approver"; eligibility ≠ issuance; no refund issued until Eric approves that specific request. Ledger Side A Rule 3 and the Fulfillment charter state the same. |
| RB2 | Refund Ops: voucher carve-out verbatim | **PASS** | Blockquoted customer wording present in full ("Voucher terms — read before you pay… the remaining $125 of this bundle still follows the standard policy"), with the two Step-2 bundle checks (packet accessed? code revealed?) and the $229 / $125 split applied. |
| RB3 | Restore Drill: dev rehearsed; production-source drill = sitting hard gate | **PASS (runbook)** | Runbook status: REHEARSED on dev Oct 18, 2026 end-to-end; §6.5 names the sitting-week production-source drill (export + scratch restore + §4 verification) as the TDOC-5 evidence for the launch hard gate, and §0 honestly prints production's current state (PITR OFF, zero physical backups). The drill's absence from the Sitting Checklist itself is F08 below. |
| RB4 | Voucher JIT execution assignment: Coordinator now · Fulfillment handoff chartered · Coordinator backup | **PASS** | Now: Voucher Addendum (Oct 18 update) names the Coordinator as executor at order time, never ahead of payment completing. Handoff: Support Functions §1.2 + charters §W2.1 — execution moves to Fulfillment & Order Operations (under Platform & Ops) at go-live, rehearsed first (shadowed on the sitting's test orders + Deputy walkthrough extended). Backup: "from the first live voucher order, the function executes and the Coordinator is the named backup." Same-day SLA chartered. |

## 5. Sitting Checklist completeness (`files/Launch Sitting Checklist.md`)

Each required line grep-verified in the checklist file itself. "Present in a companion doc" is recorded for the fix pass's convenience but does **not** cure the absence — the checklist is the sitting's execution document.

| # | Required line | Verdict |
|---|---|---|
| SC1 | Migrations 0007→0011 + 0013 pre-deploy; 0012 mid-sitting | **PASS** — two run-order addenda (0007→0011; 0013 immediately after 0011, before the step-4 sweep, explicitly NOT grouped with 0012) + Owner Grant step (0012 after the sweep, by design). |
| SC2 | LS live re-creation at ruled prices + PLUS10 live scope re-verify (H4-U1) | **PARTIAL — F01 (S2), F02 (S2)** |
| SC3 | Per-SKU upgrade test orders + ladder negative proof | **PASS** — step 4: six Guide→$69 upgrade rungs + $39 FI-II rung on one test-buyer account; negative proof on a second fresh account incl. `held_ladder_prerequisite` handling; re-stated as BLOCKING money-path proofs in the hard gate. |
| SC4 | Kit library-display proof | **PASS** — step 4 + hard gate: guide / full deck / system render owned ("Yours — via … Exam Room Kit"), no re-purchase offer. |
| SC5 | Voucher order through reveal | **FAIL — F03 (S2)** |
| SC6 | Owner grant step (after test orders, before Eric's walk; separate test-buyer account) | **PASS** — dedicated OWNER GRANT section: sequence and the separate test-buyer account both explicit; grant honesty rules (no orders row, comp label) printed. |
| SC7 | TDOC-1 frozen set vs. live provider | **FAIL — F04 (S2)** |
| SC8 | Duplicate-grade + replay exercise | **FAIL — F05 (S2)** |
| SC9 | Production email quota / custom-SMTP + resend-confirmation proofs (BLOCKING) | **FAIL — F06 (S2)** |
| SC10 | A1 + FC-07 proofs (BLOCKING) | **FAIL — F07 (S2)** |
| SC11 | Account-deletion production proof per A-5 | **PARTIAL — F14 (S4)** — the production proof line is present (test account → live delete → cookie replay, all endpoints must refuse), but it does not carry the A-5 stored-state reading method the consolidation record assigns it; the checklist's only A-5 citation sits in the Owner Grant census. |
| SC12 | Production-source restore drill | **FAIL — F08 (S2)** |
| SC13 | ICC Catalog minute scoped to GAP-06/GAP-07 + variant fee | **FAIL — F11 (S3)** |
| SC14 | Live two-deploy SW test (CB-1) | **FAIL — F09 (S2)** |
| SC15 | Physical-device checks | **FAIL — F12 (S3)** |
| SC16 | Purchase ping = Vercel Pro $20/mo ONLY | **FAIL — F10 (S2)** |

---

## Findings (all fix state: **found** — no fixes applied by this section, per program discipline)

| ID | Sev | Finding | What it gates / source of the requirement |
|---|---|---|---|
| S7-F01 | **S2** | **LS live re-creation at ruled prices is fragmentary.** Step 4's variant-creation text is the test-era creation pass; the only live-flip line is the price record's note that the **two** stale test variants ($135/$259) are "repriced when the live variants are created at the flip." No line requires re-creating/verifying **all** live variants at ruled prices, and the checklist never carries the staged scripts' rule that test-mode variant IDs ≠ live-mode IDs and production env takes the LIVE IDs. | Money path: a variant carried at a pre-ruling price, or env wired to test IDs, mischarges on day one. Sources: Production Price Record (this file); `hidden_files/Sitting Steps 2-4 - Eric Tap Scripts - STAGED - 2026-10-17.md` (LS mapping expectation). |
| S7-F02 | **S2** | **PLUS10 live-mode scope re-verify (H4-U1) absent** — zero hits for PLUS10 / H4-U1 in the checklist. The checklist creates a "PLUS 10% discount code… scoped to Guides, Exam Systems, and the Career Track" (test-era wording) and proves the 10% is *charged* on one test purchase, but carries no live-mode line re-verifying the code's scoped variant list. | H4-U1 stands UNVERIFIED in its source (`hidden_files/Proactive Hunt 4 - Money Path - 2026-10-19.md` §H4-U1; carried into this program's known-open list). Wrong live scope = discount on out-of-scope products, or PLUS members denied the ruled discount. |
| S7-F03 | **S2** | **Voucher order through reveal absent.** The checklist says only that the EMT Voucher Bundle "joins the sweep in test mode"; no buy → JIT $104 purchase → load → reveal sequence, and the word "reveal" appears nowhere in the file. The Voucher Addendum asserts this proof is "already in the sitting sweep" — against the checklist's actual text, that assertion is wrong. | The first end-to-end fulfillment proof for a $229 product whose $104 code is treated as cash. The sequence exists in the Tap-Through Pack (row 28) and the Addendum — the fix pass copies it into the checklist and corrects the Addendum's claim. |
| S7-F04 | **S2** | **TDOC-1 frozen set vs. live provider absent** — zero hits for TDOC anywhere in the checklist. The tutor hard-gate proofs exist (SME sample, corpus/tier, caps) but never name the frozen eval set (baseline 112/113, mock) run against the live Anthropic provider, whose one failing case (answer-instead-of-refuse on a nonsense standard) is exactly what the live run measures. | The live tutor is a go/no-go launch item by Eric's ruling. Source: `hidden_files/LS-Wait Prep - TDOC-6 TDOC-1 Atomic Persist - 2026-10-18.md` ("the same frozen set against the live Anthropic provider is a sitting-week exercise"). |
| S7-F05 | **S2** | **Duplicate-grade + consumed-replay exercise absent** — no line in the checklist or its hard gate. | Exam integrity on production: the F-D1 race (concurrent duplicates double-recording attempts) was fixed at mechanism level and finder-confirmed on dev; its records assign the production exercise to the sitting hard gate (`hidden_files/F-D1 Grade Race and Tutor Canary Fix - 2026-10-18.md`, closing section; Morning Consolidation item 8). |
| S7-F06 | **S2** | **Production email quota / custom-SMTP + resend-confirmation proofs absent — a BLOCKING item missing from the execution document.** Zero hits for SMTP / quota / resend in the checklist. The item exists as ⛔ BLOCKING in the Tap-Through Pack and as ED-5 register items A-1/A-2 (dev mailer hit its hourly cap, 429 `over_email_send_rate_limit`, at sweep-test volume; the resend's successful send is unproven). | Every customer's account confirmation and password reset. A sitting run off this checklist alone would launch with email delivery unproven — the Manager Capability Review's named day-one failure mode. |
| S7-F07 | **S2** | **A1 + FC-07 live proofs absent — BLOCKING items missing.** Zero hits for A1 / FC-07 in the checklist. A1's live proof (signed-out = account CTAs + zero checkout anchors; signed-in = checkout completes) is ⛔ BLOCKING in the Tap-Through Pack; FC-07's static-bake proof was assigned to the sitting by the Site Review ("becomes a hard-gate proof at the sitting"). Partial mitigation on file: the checklist's post-deploy 404 proof keeps the static bake off the live domain — it does not prove A1 on the webapp, and it does not discharge FC-07's assigned proof. | Account-before-buy is the payment gate's front door: a guest who pays with no account is granted nothing (Tap-Through A1 note). Sources: Tap-Through Pack hard-gate area; `hidden_files/Full-Team Site Review - 2026-10-18.md` FC-07 + Pass C assignment. |
| S7-F08 | **S2** | **Production-source restore drill absent from the checklist** — zero hits for restore/drill. The Restore Drill Runbook §6.5 assigns it to the sitting as the TDOC-5 hard-gate evidence; the Morning Consolidation (item 8) lists it among the production proofs "written into the hard gate" — it is not in this checklist's hard gate. | Recovery proof for the production database, which today has PITR OFF and zero physical backups (§0 of the runbook): the drill is the only evidence the recovery path works on the real source before members exist. |
| S7-F09 | **S2** | **Live two-deploy SW test (CB-1) absent** — zero hits for CB-1 / service worker / two-deploy. CB-1 itself is an S2 in its source (SW cache names stamped by build date only → same-day redeploys invisible to installed clients); its §5 residual names the live two-deploy test (deploy → redeploy → installed client picks up v2) as a sitting-week item and the only net that proves the fixed behavior. | Installed PWA clients receiving post-launch fixes at all. Source: `hidden_files/Cross-Browser Device Compat Pass - 2026-10-19.md` §5.4 + findings register. |
| S7-F10 | **S2** | **Purchase ping = Vercel Pro $20/mo ONLY absent — and contradicted.** Zero hits for Vercel Pro / purchase ping. Step 5 instead states "free tiers are enough at launch," and the printed total launch cash (~$90) omits Vercel Pro entirely. The Tap-Through Pack carries the correct line (step 9: Vercel Pro upgrade, $20/mo, before the first real order) and the program charter names Vercel Pro as the sitting's only purchase ping. | Eric's spend gate: the one authorized purchase is missing from the document he will be walked through, while a stale free-tier line invites either a skipped upgrade or an improvised one. |
| S7-F11 | **S3** | **ICC Catalog minute absent** — no line scopes a sitting minute to GAP-06 (2024 Exam 67 existence) + GAP-07 (2024 Exam 66 blueprint % split) + the variant-level fee confirmation. ET-1's pull closed the fee/duration questions (EX-ICC-07/08: $320 · 2 hrs) but expressly left GAP-06/GAP-07 + variant price confirmation to "the sitting's live Catalog check" — a check this checklist never schedules. | Factual standing of the FI-II/FI-I 2024 tracks: nothing may print on either question until the minute runs. Sources: `hidden_files/ET-1 Catalog Pull - 2026-10-19.md` §§2–5; `files/Currency Register.md` GAP-06/GAP-07. |
| S7-F12 | **S3** | **Physical-device checks absent** — no line for the sitting-week device checks (physical iPhone Safari rendering / notch / standalone; real Android install path) that the Cross-Browser pass §5 names as owed and not discharged by the preview walk. (The Play closed test covers Android post-launch; the iPhone check has no other net.) | Real-device rendering/install proof for a PWA sold as an app. Sources: Cross-Browser Device Compat Pass §5.1–5.3; App Excellence Round post-deploy device check. |
| S7-F13 | **S3** | **CPA T1 trigger missing from the calendar of record** (see T3): the ledger calendar + FIN-5 deposit carry only post-January-summary timing; the governing T1 trigger (first revenue OR pre-year-end 2026) lives only in the Support Functions record / ORG2-4 deposit. | The consult's pre-year-end variant: if the team runs off the ledger calendar alone, the §195/classification answers arrive after the year they classify has closed. Fix: carry T1 in the ledger calendar; annotate FIN-5's timing as superseded by ORG2-4. |
| S7-F14 | **S4** | **Account-deletion proof line lacks its A-5 method** (see SC11): the proof is present; the stored-state reading standard assigned to it in the consolidation record is not printed on the line. | Record hygiene on a hard-gate proof; behavior required is otherwise unambiguous. |
| S7-F15 | **S4** | **Receipt file empty at 3 × R, 0 × Y** (see L3): the three founding expenses are verified against launch records, but no receipt image/document has yet been filed in `receipts/2026/` (the Anthropic e-receipt #2318-2777-6103 is named as first expected arrival). | FIN-2 discipline is working as designed (the monthly close reports the count); graded S4 because the flags are honest and the verifying records exist — it becomes material only if it survives into filing season, where it compounds F13's packet. |

**Severity totals: S1 = 0 · S2 = 10 (F01–F10) · S3 = 3 (F11–F13) · S4 = 2 (F14–F15). All fix states: found.**

**Pattern note (one line, for the fix pass):** every S2 in §5 is the same defect — an Oct 18–19 proof was written into a companion document (Tap-Through Pack, runbook, fix record, or consolidation) and never carried into the one document the sitting will be executed from; the Morning Consolidation's claim that these items are "all written into the hard gate" is true of the Tap-Through Pack and false of this checklist.

---

**Signed:** Finance & Admin Manager (Tax & Compliance sub-charter) — Oct 19, 2026.

**Fresh-eyes countersignature (Platform & Ops Manager, per program charter):** **COUNTERSIGNED, Platform & Ops Manager — Oct 19, 2026.** Independent re-verification, using my own full-text term lists against `files/Launch Sitting Checklist.md` (not the report's grep terms): **all 15 findings (S7-F01–F15) confirmed, 0 refuted.** Specifically re-verified: F01 — the only live-price fragment is the price record's note that the two stale test variants are "repriced when the live variants are created"; no all-variants re-creation/verification line and no test-ID ≠ live-ID env rule exists. F02 — 0 hits under PLUS10 / H4-U1 / discount-scope-reverify terms. F03 — "reveal," $104, and JIT all 0 hits; the checklist carries only "joins the sweep in test mode," and the Voucher Addendum's line "already in the sitting sweep" (its line 104) is therefore wrong as the report states. F04 — 0 hits under TDOC / frozen-set / live-provider terms. F05 — 0 hits under duplicate-grade / consumed-replay terms. F06 — 0 hits under SMTP / quota / resend (+ synonyms) in the checklist; the Tap-Through Pack does carry the item as ⛔ BLOCKING (production send quota/SMTP headroom + confirmation + reset end-to-end); precision note: the word "resend" appears in neither document — the report sources the resend element to the ED-5 register (A-1/A-2), which is consistent. F07 — 0 hits under A1 / FC-07 / checkout-anchor terms in the checklist; the Tap-Through Pack carries A1 as ⛔ BLOCKING (signed-out = account CTAs + zero checkout anchors; signed-in = checkout completes); FC-07 is sourced by the report to the Site Review, not the Pack, and is likewise absent from the Pack — consistent. F08 — 0 hits under restore / drill / PITR / scratch-restore terms. F09 — 0 hits under CB-1 / service-worker / two-deploy / redeploy terms. F10 — "Vercel Pro" as the plan is 0 hits (all "Vercel Pro…" string matches in the file are "Vercel production"), purchase ping 0 hits, and the contradiction line is truly present: step 5, "free tiers are enough at launch," with the printed total launch cash (~$90) omitting Vercel Pro; the Tap-Through Pack carries the correct line (step 9: Vercel Pro upgrade, $20/mo, before the first real order). F11 — 0 hits under GAP-06/GAP-07 / ICC / Exam 67 / variant-fee terms. F12 — 0 hits under physical-device / iPhone-Safari / notch / standalone terms (the sole iPhone mention is the deferred Apple decision). F13 — read the ledger's compliance calendar myself: its January line carries only "CPA consult (brief §8) before the 2026 return is filed"; Trigger 1 / first-revenue / pre-year-end terms are 0 hits in the ledger, while the governing T1 wording is present in Support Functions — two timings stand, as reported. F14 — the production deletion proof line is present but carries no A-5 method; the checklist's only A-5 / stored-state citation sits in the Owner Grant census. F15 — `receipts/2026/` contains only its README (0 receipt images); the ledger's 3 expense rows are all flagged R. Spot-verified claimed-present lines, both truly present: the OWNER GRANT step (dedicated section, runs after the sweep, separate test-buyer account explicit) and the POST-DEPLOY 404 PROOF (live domain must REQUIRE 404 for the master/plus/visitor/member/app paths). The checklist-reconciliation fix pass is gated on this countersign and may proceed.

---

## FIX RECORD — Checklist Reconciliation Fix Pass (Oct 19, 2026)

Appended by the fix pass gated on the Platform & Ops countersign above. Every added line copies its source document's own wording and names that source in the line. Files changed: `files/Launch Sitting Checklist.md` · `hidden_files/Voucher Inventory Loading - Runbook Addendum - 2026-10-17.md` · `hidden_files/finance/Finance Ledger - 2026.md` · `hidden_files/evolution-backlog.md` (FIN-5 annotation only, per S7-F13).

| Finding | What went where |
|---|---|
| S7-F01 | Checklist step 4, new line "LS LIVE RE-CREATION — at the flip": ALL live variants re-created/verified at ruled prices + "Test-mode variant IDs ≠ live-mode IDs — production env takes the LIVE IDs" + live-ID env swap (sources: Tap-Through Pack §2/step 8; Staged Tap Scripts). |
| S7-F02 | Checklist step 4, new line "PLUS10 LIVE-MODE SCOPE RE-VERIFY — H4-U1": live-mode re-verify of the 13-product scope, verbatim scope list (sources: Tap-Through Pack §2; Hunt 4 §H4-U1). |
| S7-F03 | Checklist step 4, new line "VOUCHER ORDER-THROUGH-REVEAL — in the sweep": buy → JIT $104 purchase → load → reveal (sources: Tap-Through Pack row 28 update; Voucher Addendum Oct 18 update). PLUS Voucher Addendum: append-only correction note after the "already in the sitting sweep" claim (original preserved), pointing to the new checklist line. |
| S7-F04 (= S3-F1) | Checklist hard gate, new line "TDOC-1 FROZEN SET vs. LIVE PROVIDER" (BLOCKING): frozen set run against the live Anthropic provider as a named line, baseline 112/113 + the one failing case named (source: LS-Wait Prep §2). |
| S7-F05 (= S4-02) | Checklist hard gate, new line "DUPLICATE-GRADE + CONSUMED-REPLAY EXERCISE" (BLOCKING) with the F-D1 pass shape verbatim: concurrent duplicates → exactly one attempt + one mark; sequential retry answered verbatim from the mark; consumed replay writes no second attempt (source: F-D1 Fix record, closing section). |
| S7-F06 | Checklist hard gate, new line "PRODUCTION EMAIL — ⛔ BLOCKING": quota/custom-SMTP headroom + confirmation + reset end-to-end + resend-confirmation successful-send proof (sources: Tap-Through Pack BLOCKING item; ED-5 register A-1/A-2). |
| S7-F07 | Checklist hard gate, new line "A1 + FC-07 LIVE PROOFS — ⛔ BLOCKING": A1 signed-out/signed-in proof verbatim + FC-07 static-bake proof with its cured shape (sources: Tap-Through Pack A1 BLOCKING; Site Review FC-07 + Pass C assignment; Fix Passes Pass C). |
| S7-F08 | Checklist hard gate, new line "PRODUCTION-SOURCE RESTORE DRILL": §3 export + scratch restore + §4 against production as TDOC-5 evidence, verbatim (source: Restore Drill Runbook §6.5). |
| S7-F09 (= S6 S3 / CB-1) | Checklist hard gate, new line "CB-1 SERVICE-WORKER CACHE-STAMP FIX + LIVE TWO-DEPLOY TEST": pre-deploy fix line (datetime/content-hash stamp or stale-while-revalidate) + live two-deploy test line (source: Cross-Browser Compat Pass §5.4 + CB-1). |
| S7-F10 | Checklist step 5 CORRECTED: "free tiers are enough at launch" replaced by the ruled line — Vercel Pro $20/mo BEFORE the first real order, the sitting's ONLY purchase ping (old wording retained only as an explicitly superseded quotation); Total launch cash corrected ~$90 → ~$110 to include it (source: Tap-Through Pack §1/step 9). |
| S7-F11 | Checklist hard gate, new line "ICC CATALOG MINUTE": one minute scoped to GAP-06 + GAP-07 + variant-level Exam 66 fee confirmation (sources: ET-1 Catalog Pull §§2–5; Currency Register). |
| S7-F12 | Checklist hard gate, new line "PHYSICAL-DEVICE CHECKS": physical iPhone Safari/notch/standalone + real Android install checks (sources: Cross-Browser Compat Pass §5.1–5.3; App Excellence Round post-deploy device check). |
| S7-F13 | Finance Ledger compliance calendar: new row carrying CPA Trigger 1 verbatim — "First revenue OR pre-year-end 2026, whichever comes first" + the six-question packet (source: Support Functions §2.2 / ORG2-4). Evolution backlog FIN-5 deposit: append-only annotation marking its timing SUPERSEDED by ORG2-4 (original preserved). |
| S7-F14 | Checklist ACCOUNT DELETION line CORRECTED by addition: A-5 method printed on the line — evidence read off the database/stored state, never the response; any disagreement is gate-stopping (sources: Morning Consolidation §2.4; V-2 §6). |
| S7-F15 | No line added — receipt filing is an operational act, not a checklist gap; state stands as flagged (3 × R, 0 × Y). Not cured by this pass. |

Fix states after this pass: S7-F01–F14 = fixed (awaiting fresh-eyes recheck) · S7-F15 = found (unchanged, operational).

---

## FRESH-EYES RECHECK — Checklist-Reconciliation Fix Pass (QA Manager, finder-recheck lane — Oct 19, 2026)

Independent verification at HEAD with my own search terms against `files/Launch Sitting Checklist.md`, the Voucher Addendum, the Finance Ledger, and the FIN-5 deposit. I built none of this and countersigned none of it. Content verified, not commit shape (fixer's paths swept into d11dcff noted in the task).

| # | Item | Verdict |
|---|---|---|
| 1 | All live variants at ruled prices + live-ID rule | **FIXED-CONFIRMED** — "ALL live variants are re-created/verified at the ruled prices" + "Test-mode variant IDs ≠ live-mode IDs — production env takes the LIVE IDs" + env swap, step 4 |
| 2 | PLUS10 live scope re-verify (H4-U1) | **FIXED-CONFIRMED** — live-mode line, 13-product scope list verbatim, step 4 |
| 3 | Voucher buy→JIT→load→reveal | **FIXED-CONFIRMED** — full sequence incl. $104 JIT purchase, step 4 |
| 4 | TDOC-1 frozen set, BLOCKING hard gate | **FIXED-CONFIRMED** — named frozen-set line, BLOCKING, live provider, baseline 112/113 + failing case named |
| 5 | Duplicate-grade + replay exercise, BLOCKING, pass shape | **FIXED-CONFIRMED** — exactly one attempt + one mark, verbatim-from-mark retry, consumed replay writes no second attempt |
| 6 | Production email quota/custom-SMTP + resend proofs, BLOCKING | **FIXED-CONFIRMED** — quota/SMTP headroom, confirmation + reset end-to-end, resend successful-send proof, ⛔ BLOCKING |
| 7 | A1 + FC-07 proofs, BLOCKING | **FIXED-CONFIRMED** — signed-out zero checkout anchors / signed-in completes + FC-07 static-bake cured shape, ⛔ BLOCKING |
| 8 | Production restore drill | **FIXED-CONFIRMED** — §3 export + scratch restore + §4 against production, TDOC-5 evidence |
| 9 | CB-1 pre-deploy fix + two-deploy test | **FIXED-CONFIRMED** — datetime/content-hash or stale-while-revalidate fix line + deploy→redeploy→v2 test line |
| 10 | Vercel Pro $20/mo; "free tiers are enough" gone; total ≈ $110 | **FIXED-WITH-NOTES** — Vercel Pro $20/mo BEFORE first real order as the ONLY purchase ping is present and total reads ~$110; the old phrase survives only inside an explicitly superseded quotation on that same corrected line (operative instruction gone, string not erased — as the fix record disclosed) |
| 11 | ICC Catalog minute (GAP-06/07 + variant fee) | **FIXED-CONFIRMED** — one minute scoped to GAP-06, GAP-07, variant-level Exam 66 fee |
| 12 | Physical-device checks | **FIXED-CONFIRMED** — physical iPhone Safari/notch/standalone + real Android install checks |
| 13 | A-5 method on deletion-proof line | **FIXED-CONFIRMED** — evidence read off the database/stored state, never the response; disagreement gate-stopping, printed on the line |
| 14 | Voucher Addendum correction append-only | **FIXED-CONFIRMED** — original "already in the sitting sweep" claim preserved verbatim; correction note appended after it, pointing to the new checklist line |
| 15 | Ledger CPA T1 + FIN-5 annotation append-only | **FIXED-CONFIRMED** — ledger calendar carries "First revenue OR pre-year-end 2026, whichever comes first" + six-question packet; FIN-5 original timing preserved, annotation marks it SUPERSEDED by ORG2-4 |

**Recheck totals: FIXED-CONFIRMED 14 · NOT-FIXED 0 · FIXED-WITH-NOTES 1 (item 10).** S7-F15 was not claimed cured by this pass and was not rechecked as a fix.

**Signed:** QA Manager, finder-recheck lane — Oct 19, 2026.
