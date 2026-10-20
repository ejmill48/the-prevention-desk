# Audit Re-Run Fix Loop — Results — 2026-10-18

**Mandate:** close the Grand Consensus Audit Re-Run's fixable findings (Re-Run section of
`Grand Consensus Audit - Results - 2026-10-17.md` + `audit-lanes/RR-*.md` evidence), in the
order given, each fix re-verified by the finding lane's own method. One sequential pipeline
pass; logical commits; hygiene greps on every commit.

**Start HEAD:** f60d446 · **Final HEAD:** a1547e5 (plus the closing docs commit for this file
and the audit re-check appendix).
**Pipeline:** `BUILD OK — all suites green` (generators → qa → app tests → bake with F1/F3
guards → baked a11y guard PASSED, 148 pages, aria-live 144 vs floor 132 → ZIPs from baked
views only). Vault warnings in the bake are the known pre-sitting state (local dev keys;
production keys are a sitting hard-gate item, unchanged by this loop).

**Full audit battery at the final tree:** TEI **106/106** · Tutor **74/74** · Voucher
**22/22** · Deletion **39/39** · Retention **ALL GREEN** · Readiness parity **all cases
match** · App tests **117/117** · Webapp `npm run build` green, `eslint` clean.

**Played proofs (jsdom rigs driving the real baked engines): 32/32 checks green** —
detail under the items they prove (Spot ×6, perfect-run honesty ×5, Mission payoff ×14,
app vault unlock path ×1, pickers/boot ×6).

---

## Item-by-item dispositions

### 1. RR-L11-02 (S2) — LS webhook granted on unpaid orders — **FIXED** · commit cef734b
Eric's payment gate ("people's payments have to go through to get the information").
The webhook route now gates BEFORE any grant work: `order_created` grants only on status
`"paid"`; `subscription_created` on `"paid"`/`"active"`; any other or absent status → 200
`{received:true, granted:false, held:true}` log-and-hold with NOTHING written to the store
(a held row would have tripped grantForOrder's dedupe when the paid event follows).
`GrantInput.orderStatus` threads the real status into the order rows.
**Re-check (the lane's probe set, purpose-built rig): 20/20 PASS** — pending → held, no
order row, no entitlement · failed → held · absent status → held · paid → grant, row
status "paid" · held-then-paid on the same order id → grants · subscription "active"
(plus-3mo) → grant · "past_due" → held · order_refunded → entitlement EXPIRED, never
deleted. Dev database restored after the rig; no probe residue.

### 2. RR-L9-01 (S2) — BYOB picker sold CFI-I packets under the unqualified desk name — **FIXED** · commit 5913802
`products.html` picker: visible labels now "📐 NFPA CFI-I"; `data-name` = "NFPA CFI-I
Guide" / "NFPA CFI-I System". Legitimate desk-name references (pathway card, certbar)
untouched, per the lane's own scoping. **Re-check (lane census, source + bake):** zero
`data-name="NFPA Certified…"` product labels in site/app sources; baked picker in all
three tiers shows CFI-I Guide/System data-names and CFI-I visible labels.

### 3. RR-L13-01 (S2) — static profile PLUS upsell misstated the discount scope — **FIXED** · commit 682a386
"10% off every packet" → "10% off Guides, Exam Systems, and the Career Track" (the ruled
PLUS10 scope, exactly 13 products). **Re-check:** "10% off every" = 0 across site/app/
webapp sources and 0 across all baked views; the corrected line present in baked profile.

### 4. RR-L8-01 (S3) — kit "(affiliate link)" labels contradicted the corrected disclosure — **FIXED** · commit 75f39a5
`buy_gen.py` (owner of the kit pages) now labels all four Amazon anchors "Find it on
Amazon", matching the pages' dormant-tag disclosure and the clean webapp kit page; tooling
copy synced to `hidden_files/build-tooling/`. **Re-check:** "(affiliate link)" = 0 on
baked kit-fi2/kit-ff1; "Find it on Amazon" ×3 / ×1; disclosure text intact.

### 5. F-GAME S2-2 — Mission "Done for today" payoff was hardcoded-unreachable — **FIXED** · commit 92c3008
Root cause: the retention engine could never see due-pile completion, so the due segment
never rendered done and the all-done payoff line was dead code. Design: an optional
`dueDone` input on `composeMission` (all three parity copies — webapp lib + site
retention.js + app PDDesk): dueCount > 0 → segment open (unchanged) · dueCount 0 AND a
same-day cleared marker → segment `{done:true, "Due flashcards — cleared for today"}` ·
otherwise the segment is omitted exactly as before (a bare zero invents nothing). The
engines write the marker themselves when a DUE card is marked and the store-wide due
count reaches zero (site flashcards mark() → `pd_due_cleared_v1`; app fcMark() →
`pd_app_due_cleared_v1`). Webapp TodaysMission deliberately unchanged (its piles live on
site+app).
**Re-check:** retention audit ALL GREEN with 4 new RD-1 assertions (cleared→done+allDone ·
a live due card outranks the marker · bare zero still omits) + extended app checks RD-1.
**Played proof (14 checks):** site member flashcards — a legacy still-learning card
migrated to due-today; flipping and marking it wrote `pd_due_cleared_v1` = today; member
home then rendered "✓ Due flashcards — cleared for today" AND the payoff line verbatim
("Done for today. The standard's met — tomorrow's rep posts at 5 PM."). App: the baked
app was unlocked through the REAL production path (`decryptGrant` with the bake's labeled
dev member key) → picker painted → same migration → marking the last due card wrote
`pd_app_due_cleared_v1`; app home rendered the same done segment + payoff. (Rig
accommodations, disclosed: jsdom has no IndexedDB, so the page's own `pdKeyedBoot()`
init was invoked after the real decrypt; Node WebCrypto was injected — both stand in for
browser facilities, not product code.)

### 6. F-GAME S2-1 — "weakest domain" fabricated on perfect/tied runs — **FIXED** · commit b96238d
The honest rule everywhere: all domains at 100% → NO weakest named and no weakness-keyed
CTA · a tie for lowest is named as a tie · a unique low keeps the original language.
Surfaces: app scoreRun + demo end screens (Sprint/Exam Sim/Mini) + app diagnostic
(diagFinish/paintDiag/drill guard/Mission inputs) · site games Mini + timed-test ends +
all cert-page samples (gen_certs template; saved profile diag list) · webapp QuizEngine +
profile weakestDomain() + TodaysMission input. Deliberate non-change: the PDReadiness
aggregate always prints the percentage beside the name and readiness-parity stays exact.
**Re-check:** app tests 117/117 (contracts preserved, incl. zero-run weakest truthy) ·
retention ALL GREEN · readiness parity all match. **Played proof:** perfect site Sprint
25/25 and perfect site Mini 10/10 both end "No weak domain in this run — every domain
came back at 100%"; perfect app diagnostic 15/15 report reads "No weak domain in this
sample — every domain at full marks", no "Work your weak spot" CTA.

### 7. F-GAME S1-1 — Spot the Violation: always-cite strategy won — **FIXED** · commit bfe3aa4
Four CLEAN scenes authored and appended to both data sets (site `games.html` VQ + app
`data.js` VIOLATIONS, identical substance; originals mirroring the violation scenes,
Desk Check discipline — each clean fact pattern verified against its governing code):
exit sign 6-in illuminated/legible (IBC §1013) · storage 24 in below deflectors with flue
spaces open (NFPA 13 / IFC Ch. 32) · extinguisher seal intact, gauge green, monthly card
initialed, annual tag current (NFPA 10 / IFC §906) · corridor egress door self-closing/
latching, corridor clear (IFC Ch. 10). Both distractors on each clean scene are
over-cites, so a wrong call on a clean scene IS a false write-up. Key positions spread
0×3 · 1×3 · 2×4 across the 10 scenes. Engines now score false write-ups vs missed
findings separately; "Sharp eyes" requires ≥ 8/10 correct AND ≤ 1 false write-up. Intro
copy rewritten honestly on both surfaces.
**Re-check (played proof, both surfaces):** always-cite = 6/10 right, 4 false write-ups
→ FAILS · always-lenient = 4/10 → FAILS · honest play = 10/10, 0 false → "Sharp eyes"
PASSES. App checks add the structural test (6 violation / 4 clean mix, clean keys are
the no-finding call, always-cite simulation lands exactly 6/4 under the bar): 117/117.

### 8. F-DESIGN S1-1 — Corner Quiet Mode — **FIXED** · commit e515aaf
The Corner now renders in a quiet register on all three surfaces, commerce chrome
removed, without changing one word of Eric-approved Corner copy (proven: tag-stripped,
whitespace-normalized visible text byte-identical HEAD vs working tree on every touched
Corner page). Static: `body.quiet` block at the end of styles.css (tab bar, cert bar,
header nav and bottom nav hidden; heat bar off; calmer borders, slate card tops, 1.75
line-height; crisis numbers at 2rem/bold/underlined) on wellbeing/help-now/mh-resources;
crisis numbers gained tel:/sms: anchors (the numbers Eric approved, now tappable).
Webapp: new `app/profession/wellbeing/layout.tsx` + `QuietBody` client component applies
the same register to all three wellbeing routes (verified live: 200s with the
quiet-corner wrapper; home carries none). App: styles.css quiet block + help-now quiet
body class + the same six crisis anchors. The X6 footer line and every Corner word are
untouched. **Re-check (bake census):** `class="quiet"` body on all 3 Corner pages × 3
tiers; crisis-num ×3 wellbeing / ×6 help-now; 13 body.quiet rules in baked styles.css;
app help-now quiet + 6 crisis-num + 8 rules.

### 9. RR-L15-01 (S3) — sales surfaces never said TEI is live — **FIXED** · commit c14aa45
Canonical door line, placed verbatim in four slots (EMT 'How the Desk helps' cert card
via gen_certs · webapp certs.ts EMT blurb · webapp products.ts EMT System blurb ·
static products.html EMT Track card): "Twenty of the 150 questions are the newer item
types the real exam now uses — multi-select and ordering — graded all-or-nothing, the
way the real exam grades them." **Re-check:** the sentence is present on baked emt.html
and baked products.html (member view) and in the webapp sources.

### 10. RR-L15-05 (S4) + RR-L13-02 (S4) + RR-L4-01 (record) — **FIXED** · commit 517a0ed
App profile's last `href="#"` → `href="#note-signin"` (app-wide `href="#"` census now 0
in sources and 0 in the baked app). Per-seat forms normalized: site home crew card
"$69.00 a seat", app pricing "That's $69.00 per seat" (both verified in the bake).
RR-L4-01 per adjudication A-RR8: the Wave 2 Integrations results file's FF-I row now
reads "content-identical; 92 items renumbered on the disclosed JPR-area fold" — the
prescribed wording, replacing "byte-untouched".

### 11. Mechanical S4s from the re-run registers — **FIXED** · commit c14aa45
- **F-GAME S4-1:** app fcMark now refreshes the pile tally on the mark itself, not the
  next flip.
- **F-GAME S4-2:** site flashcards deck picker re-renders after every deck finish
  (progress/due badges never go stale in-session).
- **F-GAME S4-3:** site Mini-Exam gains a numeric "Time left" readout, and a run that
  dies on the clock says so ("(time expired)").
- **F-GAME S4-4:** import_banks unwraps markdown emphasis (`**…**`, `*…*`) when writing
  webapp bank JSONs — masters untouched. **Re-check:** the lane's counts reproduced
  exactly before the change (EMT 12 `**` stems, 20 `*…*` explanations, etc.; static/app
  shipped data had none — webapp-only defect); after regeneration, HEAD-minus-asterisks
  equals the new JSON **byte-for-byte across all 7 bank files, 550 items**. The two
  byte-pinned TEI grade goldens were re-captured for this formatting-only change with
  the asterisk-only delta proven at capture (old response minus every asterisk = new
  response byte-for-byte); TEI audit back to **106/106** — commit a1547e5.

### 12. Tooling stops hit and fixed during the single pipeline pass — commit 1db8233
Two blockers surfaced only because the fixes were real: (a) site qa.py rejected the new
Corner `sms:` anchors — its external-scheme skip list gained `'sms:'`; (b) the F3 vault
bake refused "VIOLATIONS has 10, expected 6" — the expectation now matches the audited
10-scene rebalance. Both fixes synced between `~/workspace/tmp-build/` and
`hidden_files/build-tooling/` (cmp-identical).

### 13. Pipeline outputs committed — commit 1f33eff
Regenerated cert pages (TEI door line + honest-weakest template), kit pages (Amazon
labels), and webapp bank JSONs (S4-4) — the generated artifacts of items 4, 6, 9, 11.

---

## Dispositions without code changes (recorded, per the mandate)

- **Exam Sim mid-run reveal (F-GAME S1-2 / RR-L3-05):** untouched — Eric's PARKED
  decision (adjudication A-RR4). Not in this loop's scope.
- **F-ARCH structural findings:** disposition-only per A-RR5 — triaged to the
  post-launch architecture pool (three-surface convergence, tier baking, desk
  registry). No structural rebuild attempted pre-launch.
- **F-DESIGN remaining S2–S4 items** (three surfaces reading as one product, card
  monotony/emoji iconography, density walls, 9px crossword numbers, mobile chrome
  stack, FF-II accent contrast S3-2): the S1 item (Corner identity) is fixed above;
  the rest are structural/visual-program items for the post-audit convergence cycle,
  not S-effort fixes — recorded here as their disposition.
- **F-GAME S4-5** (site games keep no run memory — a feature build, not a repair),
  **S4-6** (profile marks merge — moderate build), **S4-7** (track-game naming —
  copy/judgment): skipped as non-mechanical; carried to the convergence pool.
- **RR-L15-02** (webapp Exam System mid-run save/resume; = F-GAME S2-3): a real build
  item, not a fix-loop repair — carried open to the post-launch build pool with the
  panel's verdict noted.
- **RR-L15-03 / RR-L15-04 / RR-L15-06:** judgment items (L15-04/06 expressly Eric's) —
  untouched.
- **RR-L11-01** (S3, LS test-mode prices on 2 seam products) and **RR-L11-04** (0007 in
  the migration run order): Lemon Squeezy / sitting items by construction — they close
  at the launch sitting, which is gated on LS approval. The sitting's hard gate also
  gains this loop's production form of item 1: the no-access-before-payment-completed
  proof on live keys.
- **C-1 (L12 carry):** the NVDA/VoiceOver human walk is still owed and is human-only;
  it must land before any live sign-off call. The baked a11y guard stands (148 pages,
  aria-live 144 vs floor 132).

## What remains open, and why
1. **The launch sitting itself** — gated on Lemon Squeezy approval (account in review;
   expedite sent Oct 17). Everything in the sitting sequence is unchanged by this
   loop, plus its two additions above.
2. **RR-L15-02** (webapp Exam System persistence) — post-launch build pool.
3. **C-1 human screen-reader walk** — before the live re-confirmation.
4. **Convergence-cycle material** — F-DESIGN/F-ARCH/F-GAME carried items, the vision
   document digestion, and the panel's open answers feed the post-audit convergence
   cycle Eric directed; nothing here was silently dropped.
5. **Voucher inventory = zero codes** — fulfillment still waits on Eric's purchase
   ruling (unchanged; not a code item).

## Verification ledger (all at final HEAD a1547e5)
- Pipeline: BUILD OK, all suites green; baked a11y guard PASSED (148 pages).
- Audits: TEI 106/106 · tutor 74/74 · voucher 22/22 · deletion 39/39 · retention ALL
  GREEN · readiness parity all match · app tests 117/117 · webapp build + lint green.
- Played proofs: 32/32 (Spot strategies ×6 · perfect-run honesty ×5 · Mission payoff
  ×14 across site+app · vault unlock path · boot/picker checks).
- Webhook probe (lane's set): 20/20.
- Censuses: BYOB CFI-I (source + 3 baked tiers) · PLUS10 scope wording (0 bad, new line
  baked) · kit labels (0 "(affiliate link)" baked) · TEI line baked ×2 · Corner quiet
  (3 pages × 3 tiers + webapp 200s + app) · app `href="#"` 0 baked · $69.00 forms baked
  · Corner copy text-identity (HEAD vs fixed tree).
- Hygiene: "Eric Miller" (and variants) 0 in customer surfaces · secrets scan of the
  full loop diff 0 · per-commit scoped adds only; the three pre-existing modified
  hidden_files logs and three untracked Oct 18 records were left untouched.

---

## ADDENDUM — Exam Sim ruling build (2026-10-18, appended after the loop closed)

**Supersedes** this file's no-code disposition "Exam Sim mid-run reveal (F-GAME S1-2 /
RR-L3-05): untouched — Eric's PARKED decision (adjudication A-RR4)."

**The decision, and who made it.** The parked question was presented to Eric with the
F-GAME S1-2 + L3 evidence and the manager's recommendation. Eric replied (Oct 18, 2026):
"Make sure you review it. Manager make decisions." **Manager's ruling, under that
delegation: the Exam Sim goes fully silent mid-run** — no correct-answer reveal, no
right/wrong signal until the run ends; answers + rationales live in the end-of-run
review, like the real exam. **Practice surfaces keep instant feedback unchanged** —
15-Q samples, Mini-Exam, drills, Sprint, flashcards, QOTD are study modes; the Sim is
the fidelity mode. **A-RR4 is closed by this ruling; F-GAME S1-2 / RR-L3-05 are CLOSED
by this build.**

**Site — commit 9b85419** (`files/site/timed-test.html` + `styles.css`). The timed
engine's `tans()` branches on mode: in Exam Sim it records the pick, disables the
options, marks the chosen one with the neutral `.optbtn.picked` style, and sets the
status line to "Answer recorded." — no `right`/`wrong` classes, no `q.n` rationale
text anywhere in the DOM during the run. `tend()` for the Sim appends `treview()`:
every question in the run (answered or not) with the pick or "Not answered.", the
correct answer, and the rationale/citation note. Member Sprint on the same page is
byte-for-byte the old behavior. The Exam Sim card copy now states the rule up front
("nothing is revealed during the run — the full review … opens when it ends").
`members.html`'s embedded engine only ever runs the Sprint — untouched.

**App — commit b71ca5d** (`files/app/demo.html` + `styles.css`). Same branch in the
shared `tans()`: Exam Sim → silent (neutral pick mark, "Answer recorded."); Sprint /
Domain Drill / Mini-Exam keep the instant reveal + CODE CHECK chip verbatim. The Sim's
end screen replaces the misses-only `missBox` with `simReviewHTML()` — all 50
questions with pick / "Not answered.", key, and rationale; other modes keep
`missBox`. Card copy states the rule up front, matching the site.

**Webapp — VERIFIED, no change.** The webapp Exam Sim (`/practice/fi2/sim`,
QuizEngine `grading="server"`) was already silent mid-run by construction and stays
so: questions reach the browser as `PublicQuestion` with **no answer key on the
client at all** (bank stays server-side, `toPublicSet`); `pick()` in server mode only
records the choice under the neutral `.picked` style — the right/wrong rendering is
gated to client-graded samples (`isClient && currentRevealed`); grading happens once,
on submit, at `/api/grade`, and the result screen's review lists every question with
the student's pick, the correct answer, explanation, and citation. Stated as the
verification result per the build mandate; nothing there was touched. RR-L15-02
(webapp mid-run save/resume) was NOT touched — separate post-launch build, unchanged.

**Preserved, per the mandate:** clock + pause behavior on both surfaces (a paused Sim
still reads as practice, not a verdict) · domain scoring and the honest
weakest-domain language from item 6 (ties/perfect runs) · Desk Check framing (pace,
never prediction) · end-of-run review completeness — now the Sim's only reveal point.

**Proofs (final tree, code HEAD b71ca5d).**
- Pipeline `build_all.py`: **BUILD OK — all suites green** (generators → qa → app
  tests → bake with F1/F3 guards → baked a11y guard PASSED, 148 pages, aria-live 144
  vs floor 132 → ZIPs). Vault warnings are the known pre-sitting dev-key state.
- **Played proofs 31/31** (jsdom rigs driving the real baked engines; app through the
  real vault-unlock path): site Sim — 6 mixed right/wrong answers with zero
  right/wrong classes, zero rationale text in DOM/copy, neutral pick mark, neutral
  status line · full 50-question run → review lists 50/50 with sampled keys +
  rationales, zero "Not answered" · time-expired run (3 answered) → review with
  exactly 47 "Not answered", unanswered keys + rationales present · app Sim — same
  set (5-answer silence sample; 50/50 review; expired run 48 "Not answered").
  Practice spot-checks — site Sprint (right AND wrong picks reveal instantly,
  rationale in the status line), site Mini, app Sprint, app Mini: instant feedback
  intact everywhere. (First rig run's 5 failures were traced to the rig acting on
  stale pre-render DOM between answer-advance and re-render; the rig was fixed to
  wait for fresh enabled options and re-run clean — the product was never at fault.)
- Webapp `npm run build` green · `eslint` clean (exit 0).
- Hygiene: the loop diff greps clean for name leaks and secrets.

**Still open, unchanged by this addendum:** the launch sitting (LS-gated) ·
RR-L15-02 · RR-L15-03/04/06 · F-ARCH register · F-DESIGN S2–S4 remainder · F-GAME
S4-5/6/7 · C-1 NVDA/VoiceOver walk · voucher inventory (Eric's purchase ruling).
