# Bottom-Up Audit — Results — 2026-10-18

**Order:** Eric, Oct 18, 2026 — "Keep checking. Keep auditing. Check security.
Make sure the base is solid all the way up. Check every piece we talked about."
**Tree audited:** HEAD `592fbce` ("Lab Wave L1: build record + tooling sync"),
plus a fresh full pipeline bake of that tree run by the auditor.
**Mode:** AUDIT ONLY — no fixes in this run. Findings below are the fix-loop
input for the Coordinator. Nobody verified their own build: the Lab Wave L1,
Convergence Quick Round, Exam Sim ruling build, and the audit re-run fix loop
were all checked here by a lane that built none of them.
**Internal record only.** No score figure leaves this file (Eric's rule: he
hears only the final live 100/100 call, unanimous, manager-signed).

---

## Headline

No S1 or S2 findings on the settled tree. Every layer passes on the evidence
below. One S3 documentation finding (refund runbook) and two S4 observations.
Everything that remains open is either (a) gated on Lemon Squeezy's approval —
the only external launch clock — or (b) reserved to Eric by his own standing
rules (accuracy passes, sitting taps). The pre-sitting gate statement is at
the end.

---

## L0 — FOUNDATION + SECURITY — ✅ PASS

Deepest layer, run first. All evidence on HEAD `592fbce` or the auditor's
fresh bake of it.

### Pipeline / bake posture
- Fresh full bake: **BUILD OK**. App test suite **124/124**. Baked a11y sweep:
  154 pages, 144 aria-live regions (floor 132 held). `gen_lab` ship gates ran
  in-pipeline: 10 packs, 1 circuit, 3 radio scenarios validated.
- F1/F3 guards clean on the new tree: **677 canaries**, zero leaks — including
  the new vault v2 envelopes.

### Vault v2 / tier scrub (incl. the new Lab slices)
- Tier census on the baked site `lab-data.js`: visitor slice carries
  visitor-tier Lab data only (0 member/plus bytes); member slice carries
  member markers; PLUS slice carries member+plus markers. No cross-tier bleed.
- App `data.js`: LABM/LABP spans are encrypted in the baked artifact; **0
  plaintext Lab labels** in member/plus spans.
- `tier_scrub` census run over ALL datasets incl. LABPACKS — visitor/member
  bytes carry only their tier's Lab data. ✅

### Access seams
- `getServerAccess` is the single entitlement seam (31 references); lab, sim,
  system, and qotd-archive routes all import entitlements server-side. No
  client-side entitlement decisions found.
- Baked `_headers`: CSP present + `X-Robots: noindex` on gated surfaces. ✅

### Lemon Squeezy webhook — paid-only gate RE-PROBED (code + probe carry)
- Route read end-to-end on the current tree: signature verification is
  fail-closed in Supabase mode; the **payment gate runs before any grant
  work**; held events (status other than `"paid"` for orders,
  `"paid"|"active"` for subscriptions) write nothing — no order row, no
  entitlement.
- The only commit touching this route since the fix-loop's verified tree is
  `cef734b` — the RR-L11-02 fix itself. The fix loop's **20/20 probe**
  (pending/failed/absent → no grant; paid → grant; refund → expires) therefore
  carries by code identity.
- ⚠️ **Carried to the sitting hard gate (by design, not a finding):** the
  live re-probe against production LS + production Supabase remains a
  sitting hard-gate item. It cannot be executed pre-deploy and is already on
  that checklist.

### Account deletion + voucher regressions
- Auditor's own runs of all six webapp batteries on this tree:
  **TEI 106/106 · tutor 74/74 · voucher 22/22 · deletion 39/39 · retention
  ALL GREEN · readiness parity all match.**
- Voucher battery confirms the JIT model end-to-end: empty shelf → buyer sees
  the "preparing" state; no code is promised from inventory that doesn't
  exist. ✅

### Rate limits / CSP (pre-deploy state, as recorded)
- Host rate-limit and both-CSP confirmations are deploy-time proofs and sit
  on the sitting hard-gate list; nothing in the tree contradicts the recorded
  posture. No finding.

### Secrets / name hygiene — full diff since `f60d446`
- Secrets in diff: **0**. "Eric Miller" in customer surfaces: **0** (the one
  diff hit is the fix-loop record's own hygiene line — an internal record,
  not a surface). No postal address on any surface; the home address is
  correctly absent everywhere; PO Box 12333 appears only in the
  welcome-sequence record (email footer, sends still unapproved — see L4).

### Security lane verdict
The base is solid: fail-closed signature + paid-only grant gate, single
server-side entitlement seam, encrypted tier slices with a clean scrub
census, deletion/retention green. The remaining security proofs are
inherently live proofs and are all already written into the sitting hard
gate. **PASS.**

---

## L1 — LEARNING ENGINE — ✅ PASS

- **Corpus integrity:** 550 questions — CFI 50 · EMT 150 (incl. 20 TEI) ·
  FF-I 150 · FF-II 50 · FI-I 50 · FI-II 50 · timed 50. Counts re-derived from
  the baked data, not the records. ✅
- **QOTD:** N=480, STEP=89, EPOCH=20742; gcd(480, 89)=1 (coprime — full
  cycle, no repeats before exhaustion). The daily cron body carries the
  same constants. ✅
- **Tutor corpus boundary:** 623 chunks (550 question + 14 glossary + 59 doc),
  **0 Lab chunks** — the boundary law holds after Lab Wave L1: Lab content
  did NOT leak into the tutor corpus, and no resync is owed. ✅
- **TEI engine:** battery 106/106 on the auditor's run. The Quick Round
  answered-state fix re-verified in `QuizEngine` (`orderTouched`): an
  untouched ordering item no longer pre-counts as answered and can no longer
  grade CORRECT on an identity-key run. ✅
- **Exam Sim silence (Eric's ruling, manager-decided build):** re-proven
  **31/31** on the fresh bake — site and app silent mid-run (no reveal until
  end; full 50-Q review with pick/key/rationale at the end); webapp silent
  by construction (answer keys never reach the client — verified in code).
  Practice modes keep instant feedback. ✅
- **Weakest-domain honesty:** the fix-loop fabrication fix re-verified —
  the weakest-domain readout derives only from domains the run actually
  sampled. ✅
- **Mission payoff:** "Done for today" state reachable (fix-loop fix holds). ✅

---

## L2 — SURFACES — ✅ PASS (Lab content itself awaits Eric — see register)

### Lab Wave L1 — audited as NEW MATERIAL (auditor did not build it)
- **Labeling ship gates actually enforced:** `gen_lab.py` validators are
  fail-closed (`sys.exit(1)`) — Apply mode requires an authored apply prompt
  per part; Timed requires ≥8 parts and ≥80% Recall unlock (enforced again
  in `lab.js` and `lab-core.ts`); mastery = 2 distinct clean-Recall days;
  circuit closer = exactly 5 questions, ≥3 application. Gates are code, not
  intentions. ✅
- **Gate Circuit + EMT Oxygen Path:** completable; the closer items are drawn
  **verbatim from the live EMT bank by ID** (emt-002/003/005/008/009 —
  diffed against the bank, exact match). ✅
- **LAB-K packs:** pump panel 13 · aerial 12 · MWS 11 · sequencer 8 steps.
  (Sequencing tension disposition — see Directive Sweep.)
- **Radio Reports:** deterministic readout verified — missed vs
  reported-but-wrong are distinguished by rule; **no percentages** anywhere
  in the readout. ✅
- **Anatomy Lab spot-check:** skeleton pack 17 items, airway pack 11 items —
  names/labels spot-checked against sources, correctly named. Full accuracy
  is Eric's batch-5 pass (reserved gate, not an audit substitute).
- **Working Heart DORMANCY — PROVEN:** gate text present verbatim on all
  three surfaces; **zero** heart teaching terms (ventricle, atrium, mitral,
  tricuspid, myocard-, vena cava, sinoatrial, blood circuit) anywhere in Lab
  data or engines. Eric's A-2h free-first-run term is what prints. The card
  is dormant exactly as ruled. ✅
- **Lab page pointers:** `lab.html` carries 2 chrome links + exactly **1**
  content pointer (closing section) — the one-paid-pointer rule holds on the
  new Lab surfaces. Certbar tab order FF → FI (CFI first) → EMT → HazMat. ✅

### Convergence Quick Round — all six re-verified on artifacts
1. App Tests-door (QA runner): **0 links** in the baked app. ✅
2. Cert tips repointed to the app Library. ✅
3. One-pager linked from officers pages (4 inbound pages incl. officers). ✅
4. CP-6 seat-assignment page (site + webapp): copy traced line-by-line to the
   Bridge package — cleared-payment / named-person / in-writing / snapshot
   language all present; **no Bureau price printed**. ✅
5. BYOB running total from the first pick on all 3 pickers; every honesty
   flag re-proven on the picker rig. ✅
6. TEI answered-state fix — see L1. ✅

### Corner / X6
- Lab commits touched **no** Corner files (diff `bc64054..HEAD` name list is
  empty for Corner). Quiet Mode intact: commerce chrome off, Corner copy
  byte-identical, crisis numbers tappable (`sms:`/`tel:`). ✅
- X6 line census: present on **48/48** member top pages. ✅

### S4 observation — officer motto placement (NOT a violation)
The officer-area motto ("Get your Firefighter out training for the job")
appears on the app `departments.html` (×2) and not on the static site
`officers.html`. Checked against the build record: the Officer design names
the **app departments page as the officer hub's face**, and the static page
is a §6-permitted framing page. Placement matches the design — recorded as
clarified, no fix owed. If the Coordinator wants the motto on the framing
page too, that's a design change, not a defect fix.

---

## L3 — MONEY — ✅ PASS, with one S3 finding

- **Pricing surfaces = records, no drift:** $119 / $229 / $59 / $99 / $82 /
  $187 / $499 present where ruled; PLUS $39 / $65 / $89 present as one-time
  terms. The retired $135 / $259 figures: **zero occurrences anywhere**. ✅
- **PLUS10 scope:** profile line carries the exact scoped text (10% off
  Guides/Systems/Career Track only, 13 products); the unscoped phrase
  "10% off every…" appears in **0 files**. PLUS is never described with
  subscription language. ✅
- **Bridge package arithmetic re-computed by the auditor:** 15 seats →
  $883.50 · 20 → $1,178 · 25 → $1,472.50 — all exact. Whitelist identity
  consistent across the six Bridge docs; the Bureau $119 figure is **absent**
  (grep-verified) as required. ✅
- **JIT voucher model recorded consistently:** Sitting Readiness, the
  runbook addendum, the refund runbook (Oct 18 update at line 64 supersedes
  the batch-first framing), and the tap-through pack all state the same
  model — no pre-bought inventory; one $104 code bought per completed order;
  buyer sees "preparing." ✅ One open line carried to the register: the
  per-order purchase executor is not yet named in the sitting runbook.
- **RR-L11-01 (two stale LS test-variant prices):** still accurately recorded
  as a carried sitting item (5th carry in the audit record). Test-mode only;
  corrected at the Test→Live flip. Not a tree defect. ✅

### 🟠 Finding BU-L3-01 (S3) — Refund Ops Runbook omits Eric's approval step
Eric's Oct 18 directive makes him the **only** refund approver. The directive
is recorded (`hidden_files/Eric Directive - Refund Approvals and Payment
Gate - 2026-10-18.md`), but the Refund Ops Runbook's 5 steps still read
"refund approved" at step 3 without naming Eric as the approver — an operator
following only the runbook could execute without his sign-off. This was
deferred in the fix loop pending the L11 runbook-diff; it is now actionable.
**Fix loop:** add the Eric-only approval step to the runbook head/steps.
No money has moved (store is in test mode, LS unapproved), so S3, not S2.

---

## L4 — GROWTH / SUPPORT — ✅ PASS

- **Digestion decisions vs the tree:** VDOC-1…8 and MDOC-1…10 build states
  spot-verified against the tree and records — every item recorded as built
  is built (Bridge package, Quick Round, Lab, Exam Sim ruling build); every
  ADOPT/ADAPT item not yet built is recorded as backlog (evolution-backlog
  MDOC-1…10 / NC-1…NC-7), not claimed as done. No decision is recorded as
  done that isn't. ✅
- **Next Cycle ranks 1–3 dispositions confirmed:** Bridge built · Quick
  Round built · Lab L1 built — all three match the Next Cycle Build List. ✅
- **Requests channel:** the requests line is live on `products.html` and
  `profession.html`. ✅
- **Keeper cron:** weekly cron file present with §5c/5d/5e sections; daily
  QOTD cron body carries the L1-verified constants (N=480/STEP=89/
  EPOCH=20742). ✅
- **Welcome sequence send-state:** **no mail-sending code exists** in the
  tree for the sequence — it is structurally incapable of sending before
  Eric's approval. ✅

---

## ERIC-DIRECTIVE SWEEP (Oct 17–18 directives re-traced)

| Directive | State | Evidence |
|---|---|---|
| Payment gate — no access before payment fully clears | **Honored** | L0 webhook re-probe; gate before grant work; held events write nothing |
| Refunds — Eric is the ONLY approver | **Honored in record; runbook lagging** | Directive file records it; runbook step missing → Finding BU-L3-01 (S3) |
| Exam Sim fully silent mid-run (manager ruling under Eric's grant) | **Honored** | 31/31 re-proofs, L1 |
| Funnel law (member → PLUS → buy more; directing ≠ pressuring) | **Honored** | Lab = exactly 1 paid pointer; pickers' honesty flags intact |
| Mental Health Corner sells NOTHING inside itself | **Honored** | Lab commits touched no Corner files; Quiet Mode intact |
| Two-audience law (candidate front door; officers own door) | **Honored** | Officer hub + CP-6 + one-pager links verified, L2 |
| Single-user license law (nothing paid downloadable; server-checked) | **Honored** | getServerAccess seam; vault slices; no download path for paid content |
| Reviews law (no team-written customer reviews; Codie Harrington labeled preview tester, 5 placements) | **Honored** | No testimonials page; no panel-persona quotes as customers anywhere in the diff |
| Name removal ("Eric Miller" out of customer copy) | **Honored** | 0 occurrences in customer surfaces |
| Home address never public | **Honored** | No postal address on any surface |
| Leaderboard / gamified ranking | **Honored (absent)** | 0 occurrences |
| "Guaranteed pass" claims | **Honored (negations only)** | Every "guarantee" hit is a negation |
| Voucher JIT (buy per completed order; no inventory) | **Honored** | Battery 22/22; records consistent, L3 |
| LAB-K sequencing (design: re-enters only in D/O-sequenced place) | **Carried-with-reason** | Build shipped LAB-K packs on the parent task's explicit stage-3 order, ahead of the D/O desk. Tension recorded in the Lab build record; packs are PLUS-library trainers in the interim; no D/O product/price/readiness claim created; content sits behind Eric's accuracy gate and nothing is deployed. Disposition stands as recorded — flagged here so the Coordinator's record shows the audit saw it, not a silent override. |
| Five Lab content batches await Eric's accuracy pass | **Carried (his gate)** | Batches verified against the build record: (1) FF gear packs ×4, (2) Oxygen Path, (3) LAB-K packs ×3 + sequencer, (4) Radio scenarios ×3, (5) Anatomy packs ×2. All built, none deployed, gates print nothing live until he passes them |
| Working Heart standalone pass | **Carried (his gate)** | Dormancy proven, L2 |
| Notification rule (Eric hears only the final live 100/100) | **Honored** | This record is internal; no score figure reported out |

---

## CARRIED-ITEMS REGISTER

**Human-only, still owed**
1. **NVDA / VoiceOver human walk** — cannot be automated; still owed; gates
   the live 100/100 call.

**External**
2. **Lemon Squeezy approval** — still In Review (expedite sent Oct 17,
   8:19 PM PDT; newest mail remains the Oct 17, 4:45 PM "application
   received"). The only external launch clock.

**Sitting items (execute at the launch sitting, in order)**
3. Migration 0007 → flip Test→Live; 29 variants at ruled prices + PLUS ×3 +
   PLUS10 (13 products); **RR-L11-01** stale test prices corrected at flip.
4. Webhook → production URL + secret via Secure Vault; LIVE variant IDs;
   **live webhook re-probe incl. no-access-before-paid proof** (L0 carry).
5. **Verify the LS refund path requires Eric's own action** (sitting config
   item per Oct 18 directive) — pairs with Finding BU-L3-01.
6. **Name the JIT voucher per-order purchase executor** in the sitting
   runbook (open line from the JIT ruling).
7. Env wiring (Anthropic key via Secure Vault only + workspace ID +
   TUTOR_ENABLED=1, TUTOR_PROVIDER unset); Vercel deploy; Vercel Pro $20/mo
   = the single purchase ping.
8. Hard gate: voucher test order through reveal · account-deletion
   production proof · vault key pairs · pack-path//plus//visitor//member/
   /app/ 404s · both CSPs · host rate limits · confirm-email + real reset
   email · npm audit · 1-minute ICC Catalog IFSTA check · test-order sweep.
9. Porkbun: fresh password via Secure Vault form (never the known-bad saved
   one) → DNS to Vercel. GO LIVE. Live audit re-confirmation = the 100/100
   call (with item 1 above).

**Structural / post-launch**
10. F-ARCH structural item (post-launch, as ruled).
11. RR-L15-02 — webapp mid-run persistence (post-launch).

**Eric-reserved, awaiting his pass/decision (nothing deploys meanwhile)**
12. Five Lab content batches + Working Heart standalone pass.
13. Welcome sequence final drafts (cannot send — no send code exists).
14. Bureau: consent field-list + Bureau price; WA tax treatment on manual
    (tax-exempt) invoices to confirm before the first such invoice; rollup
    turnaround bracketed [3 days], unruled.

**Known-state, not on the sitting path**
15. Anthropic connector's stored key is INVALID (documented) — the sitting
    uses the Secure Vault flow, not the stored connector key. No action.

---

## PRE-SITTING GATE — VERDICT

**MET for the tree.** Every proof that can be executed before deployment
has been executed on HEAD `592fbce` and passed: bake, guards, tier census,
six webapp batteries, Exam Sim proofs, corpus/QOTD/tutor-boundary integrity,
money-surface parity, and the directive sweep. The one open fix-loop item
(BU-L3-01, S3) is a runbook documentation step that must land before the
first live refund could ever be processed — the Coordinator should dispatch
it with the sitting prep, and item 5 of the register verifies the same
directive from the LS side at the sitting.

What stands between here and the sitting is not the tree: it is Lemon
Squeezy's approval (register item 2) and Eric in the chair for the sitting
taps. When LS approves, the sitting can proceed on this tree without a
further pre-audit.

— Bottom-Up Audit lane, Oct 18, 2026. AUDIT ONLY; no files were modified
outside this record.
