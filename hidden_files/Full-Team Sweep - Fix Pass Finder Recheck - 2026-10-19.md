# Full-Team Sweep — Fix Pass FINDER RECHECK — 2026-10-19

**Finder:** independent recheck lane (did not build the pass). **Tree under test:** git archive of HEAD `83dce91` (fix pass `363fe41` · TEI golden re-capture `ec9c4f1` · H4 extensions `7cd1df9` · records landing `83dce91`), extracted to an isolated mirror at `~/finder-work/mirror`. Every number below is the finder's own measurement on that mirror — no figure is taken from the fix record.
**Claims tested:** `hidden_files/Full-Team Sweep - Fix Pass Results - 2026-10-19.md` against `hidden_files/Full-Team Sweep - Pre-Preview - 2026-10-19.md`, the Fresh Eyes Trial (FE-1…FE-12), and Hunt #4 items H4-06/07/08 only.

## Verdict summary

| # | Item | Verdict |
|---|---|---|
| 1 | SW-1 Kit claim + three-text agreement | **CONFIRMED** |
| 2 | SW-4/5 desk-head basis naming | **CONFIRMED** |
| 3 | SW-6/7 desk-aware PLUS + stacking line | **CONFIRMED** |
| 4 | SW-8 + H4-06 "best value" = 0 | **CONFIRMED** |
| 5 | SW-9 + FE-9 decimal-exact standard + FC-01 guard | **CONFIRMED** |
| 6 | SW-10/29 Corner chrome (rendered bake) + copy untouched | **CONFIRMED** |
| 7 | SW-11 + FE-6 + H4-08 voucher JIT | **CONFIRMED-WITH-NOTES** (RC-2) |
| 8 | SW-12 + FE-5 HazMat scoping | **CONFIRMED** |
| 9 | SW-13 CFRI count strike | **CONFIRMED** |
| 10 | SW-3 Codie normalized-stream control | **CONFIRMED-WITH-NOTES** (RC-3) |
| 11 | SW-17 + FE-10 HereToHelp@ footers | **CONFIRMED** |
| 12 | SW-19/20 bank cures + TEI golden legitimacy | **CONFIRMED** |
| 13 | Pipeline + solo batteries | **CONFIRMED-WITH-NOTES** (method disclosure) |
| 14 | Bank integrity (emt-062, timed bank) | **CONFIRMED** |
| 15 | MINIEXAM census (carried question) | **ADJUDICATED — no mis-key** (RC-4, S4) |
| 16 | Records bundle (SW-14/15/18/21) | **CONFIRMED-WITH-NOTES + NEW FINDING RC-1 (S3)** |

**No S1/S2 claim of the pass is refuted.** One S3 governance finding (RC-1) and three S4 notes (RC-2/3/4) are filed below.

---

## Per-item evidence

### 1 · SW-1 — CONFIRMED
- Phrase censuses on committed sources: "retired standard" = **0** (site + app + webapp + generators); "academies test to" = **0** on both Kit surfaces.
- Direct read, static `kit-ff1.html` §1: *"Washington certifies Firefighter I to NFPA 1001 (2019): its published skills packet is a 1001 packet, and that is the basis you will be tested against. NFPA 1010 (2024), Chapter 6 is the successor standard that consolidated the firefighter standards — NFPA 1001 among them — and the current academy text is written to it."* Webapp `app/kit/ff1/page.tsx` carries the same text (modulo JSX `{" "}` spacing).
- Edition check on both surfaces: the 7th edition *"teaches NFPA 1001 (2019) — the standard Washington still certifies Firefighter I to, so it is not a dead book."*
- Kit §2 Q1 on both surfaces: *"Which standard and edition — NFPA 1010 Chapter 6, or still NFPA 1001 (2019)?"* — the three-text agreement (Kit §1 · FF-I cert head · Kit §2) **holds**; the cert head is item 2.
- Baked visitor `kit-ff1.html` re-probed after the pipeline run: WA sentence present · "retired standard" absent · "not a dead book" present.

### 2 · SW-4/5 — CONFIRMED
- Static `ff1.html` + `ff2.html`: facts strip **and** page meta both read *"NFPA 1010 (2024); WA certification keyed to NFPA 1001 (2019); Chapter 6/7 JPRs"* (2 hits per page, measured).
- Webapp `lib/certs.ts:148,153` (FF-I) and `:182,187` (FF-II): exam-fact line *"Basis: NFPA 1010 (2024) Chapter 6 JPRs — Washington certifies to NFPA 1001 (2019)"* + about text *"…its skills packet is a 1001 packet; NFPA 1010 is the successor standard where those requirements now live, and the two layers are never blurred here."*
- D/O, both surfaces: head strip leads *"WA examined basis: NFPA 1002 (2017)" / "Desk design basis: NFPA 1010 (2024)"*; webapp lede + first card name both layers in prose (*"two layers, named at the head: Washington examines Driver/Operator to NFPA 1002 (2017)… the Desk designs this desk to… NFPA 1010 (2024)"*, Handbook 3rd vs 4th ed. named). GM-5 correctly **not** settled by the copy — the heads state both layers, as prescribed.

### 3 · SW-6/7 — CONFIRMED
- Static PLUS blocks read directly: `ff1.html`, `ff2.html` (and cfi/emt/fi1 by census — 5 pages) run games/archives/decks first, then *"the full 50-question Exam Sim, the PLUS timed exam that lives on the Fire Inspector II desk."* `fi2.html` retains its own form (*"PLUS adds the full 50-question Exam Sim — Fire Inspector II, at real Exam 67 pace"*).
- Webapp template `app/cert/[slug]/page.tsx:333-347`: `slug === "fi2"` branch keeps the original text; the default branch carries the "lives on the Fire Inspector II desk" form — the split is in render code, not copy alone.
- App mirrors scoped: `files/app/index.html` + `profile.html` carry *"The 50-question Exam Sim — Fire Inspector II, at real Exam 67 pace."*
- Stacking line present at `cert/[slug]/page.tsx`: *"Bundles save up to 47.4% on their own — and the PLUS 10% member price applies to Guides, Exam Systems, and the Career Track bought separately; it never stacks on bundles, Kits, or All-Access."* Census: "another 10% off" = **0** everywhere.

### 4 · SW-8 + H4-06 — CONFIRMED
- Census `best[ -]value` (both forms) = **0** across `files/site`, `files/app`, webapp `app/components/lib`, the generators, **and the entire baked views tree** after my pipeline run.
- The third instance Hunt #4 caught is cured at source: `webapp/lib/products.ts` plus-1yr blurb now reads *"A full year of PLUS — the lowest monthly cost of the three terms"* (measured; the arithmetic holds: $89/12 < $65/6 < $39/3). Profile PLUS cards read "One payment, locked" like their siblings.

### 5 · SW-9 + FE-9 — CONFIRMED
- `files/app/data.js:22-25`: bundle `pct` = **30.5 / 39.9 / 40.8 / 47.4** (dollars were already exact).
- Guard read in code, `files/app/checks.js:20`: the test is named *"Printed bundle pct equals the decimal-exact true savings (FC-01 guard)"* and asserts `b.pct === Math.round((1 − price/list) × 1000) / 10` — the old rounded assertion is gone.
- **Finder's own mutation:** `pct` 30.5 → 31 in place → app suite **140 passed, 1 failed, 141 total**, the single failure being the FC-01 guard with the message *"guides-bundle prints pct 31 but price/list gives decimal-exact 30.5"* — the fix record's quoted mutation output, reproduced independently. `data.js` restored byte-identical (md5 `0e76ff30…` before and after).
- App suite: **141 passed, 0 failed, 141 total** — standalone in the mirror and in-pipeline (both runs).
- Rounded-savings census = **0** on sources and baked views, including `buy.html` (baked: *"Save $449 versus list — 47.4%"* present, "Save 47%" absent) and the webapp cert line (47.4% form, item 3). `files/app/tests.html` assertion text carries the decimal ladder (30.5/39.9/40.8/47.4). The Email 2 instance the pass's census caught is cured in the draft: *"(list $948; save $449 — 47.4%)"* (L107).

### 6 · SW-10/29 — CONFIRMED (verified on the rendered bake, per the sweep §3.1 adjudication)
- **Baked static Corner files (9 = 3 pages × visitor/member/plus):** footer "Join the Desk List" = **absent in all 9 rendered files**; every file's body carries the quiet class.
- **Baked app `help-now.html`:** footer carries **no** "Pricing & Refunds" anchor and no pricing link (removed at source — the source file's only pricing hits are the header nav and bottom nav); body class = `tier-visitor quiet`; the baked `styles.css` carries `body.quiet header nav`, `body.quiet footer …`, and `body.quiet .bottomnav` rules, and the Primary nav sits inside `<header>` in the baked file — so on the rendered bake the header nav and bottom nav stand down and the appbar home link remains. The static baked CSS carries the standing `body.quiet footer a[href="profile.html"]` guard.
- **Webapp:** `components/AuthNav.tsx` read in full — `JoinCta` isolated in a `<Suspense fallback={null}>`, `usePathname()` checked in render code, `return null` under `/profession/wellbeing`; "Log in" stays. The prerender therefore never carries the CTA on Corner routes — the FC-08 render-code standard, met.
- **Corner copy untouched:** `<main>` text of `wellbeing.html`, `help-now.html`, `mh-resources.html` (static) and `help-now.html` (app) extracted at pre-pass `202434a` and at HEAD — **byte-identical text on all four** (2,800 / 3,491 / 4,015 / 3,531 chars). Chrome only, exactly as the charter requires.

### 7 · SW-11 + FE-6 + H4-08 — CONFIRMED-WITH-NOTES (RC-2)
- The preparing-state sentence is present on all five named sales surfaces (`products.html` · `emt.html` · `buy.html` · `products.ts` blurb · app `library.html`).
- Mechanism cured at both catalog sources: `products.ts` deliveryNote and `buy_gen.py` deliverynote both read *"when your order completes, one voucher code is prepared for your order…"*; the **rendered baked `buy.html`** embedded catalog carries the JIT blurb, and the FE-6 strings ("drawn from our NREMT inventory", "delivered in your account library and in your Day 0 email") are **absent from the bake**.
- Whitespace-tolerant census (the probe that catches JSX line-wrapped phrases): "drawn from our NREMT inventory" / "drawn from inventory" / "from our (NREMT) inventory" = **0** across site + app + webapp + generators, `VoucherCard.tsx` included — its preparing text reads *"one code is prepared for your order (we hold no standing inventory; each code is bought for the order it serves)"*.
- **RC-2 (S4, record precision):** on the EMT desk page the sentence is a two-sentence variant — *"…as soon as **it is** ready. NREMT voucher value never expires."* — and the variant lives at source in `gen_certs.py`. Substance is identical (preparing disclosed, no instant promise, never-expires stated, plus the $104 non-refundable line), but the fix record's claim *"One sentence, same words on every sales surface"* is imprecise for this one placement. The cure is real; the record's wording overstates its uniformity by a contraction and a sentence split.

### 8 · SW-12 + FE-5 — CONFIRMED
- All four surfaces read directly: static index, app index, and webapp home scope the trio to **Awareness** with Operations' practicals/test-day *"still in development"* and both desks' packets in development, pricing not set; `products.html` summary card scopes to Awareness and its dedicated HazMat tab keeps Awareness-live / Operations-in-development (uncorrected text unchurned, per FE-5's precision note). The pre-fix both-desks claim string = **0**.

### 9 · SW-13 — CONFIRMED
- Census: "(73|75) questions" = **0** across `files/` + `webapp/`; CFRI-within-60-chars-of-"question(s)" = **0** including the Explainer. The Explainer's CFRI line now reads *"a 3-hour written exam plus a 10-activity practicum"* — count-free, per the EX-NFPA-06 no-print rule. (The 72-question figure printed nearby is the CFI's own verified count, not CFRI's.)

### 10 · SW-3 Codie — CONFIRMED-WITH-NOTES (RC-3)
- All 5 placements located (static index · static fi1 · app index · webapp home · webapp cert page). **Raw-span md5s reproduce the registered values exactly**: `f07c8b83…` ×3 · `6b1481d2…` · `07537aa1…`.
- Normalized streams (registered rule: span → tag-strip → entity-decode → whitespace-collapse → trim) are **identical on all 5 placements at 1,473 chars / 221 words** — the registered counts reproduce exactly. Attribution *"— Codie Harrington, preview tester"* present exactly once per placement. The copy is intact; Eric's approved words are what every surface prints.
- **RC-3 (S4, control reproducibility):** under the rule as printed in the disposition addendum, the finder's normalized md5 computes `9f228cc9…` on all five (identity still proven — the streams are mutually identical). The registered value `f66da59339fce3b8f224a93332e7908c` reproduces **exactly, on all five placements**, when the extraction additionally folds the curly apostrophe (U+2019 → `'`) — a step the addendum does not state. A future pass following the printed rule literally will compute a different md5 for untouched copy and may false-alarm an S1. Recommend the addendum's rule text gain the fold so the registered control is reproducible as written. The disposition's substance is confirmed two independent ways; this note strengthens the control, it does not weaken the verdict.

### 11 · SW-17 + FE-10 — CONFIRMED
- Footer-scoped census (address inside `<footer>…</footer>`, not merely on the page): **static 59/59 pages · app 10/10 pages** carry `HereToHelp@thepreventiondesk.com`. The app footer thereby gains the contact link it lacked.

### 12 · SW-19/20 + TEI golden — CONFIRMED
- Whole-bank leaf-diffs, pre-pass (`202434a`) vs HEAD, all fields of all items:
  - `emt.json`: exactly **one** changed item — `emt-140`, exactly **one** changed leaf — `explanation`. Its key is untouched (`correctOrder [1, 2, 0, 3]`, answerIndex −1 sentinel). The new rationale names the steps (*"Respirations first: … Then perfusion: … Then mental status: … Any order that checks mentation before breathing re-sorts…"*) with no pre-shuffle option references.
  - `ff1.json`: exactly `ff1-139.citation` — *"NFPA 1010 §6.3 (…)"* → *"49 CFR 177.817(e) (shipping papers — within the driver's immediate reach at the controls; door holder or seat when the driver is out of the cab)"*. Key untouched.
  - `ff2.json`: exactly `ff2-025.citation` — *"NFPA 1010 Ch. 7"* → *"NFPA 1010 §7.5"*. Key untouched.
- Golden legitimacy: recursive leaf-diff of the pre-recapture golden vs the HEAD golden = **exactly one differing leaf inside the response** (`response.review[138].citation`, the same §6.3 → 49 CFR change) plus the `capturedFrom` note, which now records the fourth capture and its reason; `request` byte-identical. The re-capture follows the audit's documented protocol and masks nothing.
- TEI audit re-run solo in the mirror: **106 passed, 0 failed** (see item 13).

### 13 · Pipeline + batteries — CONFIRMED-WITH-NOTES (method disclosure)
- **Fully isolated run** (tooling copied from the mirror's `hidden_files/build-tooling`, paths shimmed to the mirror; dev vault keys copied as files, never printed): `build_all.py` **EXIT 0 — BUILD OK** · qa ALL CHECKS PASSED · F1 + F3 guards passed · baked a11y **168 pages / 147 aria-live** · app suite in-pipeline **141/141**. ZIPs produced.
- **Determinism proof:** md5 census of 157 regenerated surfaces in the mirror before vs after the run — **byte-identical, zero drift**. No cure lives only in a generated file; the committed sources regenerate themselves exactly.
- **Solo batteries, mirror, all zero failures at standing counts:** tei **106** · tutor **74** · voucher **22** · deletion **39** · runstate **89** · tierfix **38** · profile-library **76** · rank10 **60** · TDOC-1 harness **124/124** (frozen v1 113/113 + X addendum 11/11; corpus 623 chunks). Webapp build/lint were not re-run by the finder (the TEI audit's production build + the batteries' server boots exercise the compiled app; the fixer's build+lint claim is consistent with everything observed).
- *Disclosure (a):* the finder's first pipeline attempt ran against the main tree: `build_all.py` composes its paths from a `HOME` constant, which defeated the finder's literal-path rewrite. Post-run `git status` in the main tree was **unchanged** (identical dirty-docs list, zero modifications under `files/site`, `files/app`, `webapp`) — the regeneration reproduced the committed surfaces byte-for-byte, as the isolated run then proved independently. Side effects were confined to the team's build scratch (`tmp-build/views`, canary file) and refreshed preview ZIPs in `~/workspace/your_files`, rebuilt from the same HEAD content. No repo content was altered; the isolated run above is the evidence of record.
- *Disclosure (b):* TDOC-1's first mirror run failed on a mirror artifact — the harness reads bank data via `git show HEAD:…` and a `git archive` extract has no `.git`. Cured by initializing a repo in the mirror over the identical content; the re-run is the 124/124 above. The TEI audit's own fixture-swap bookkeeping ("EMT bank restored byte-for-byte after the fixture swap") also confirms the mechanism behind the currency lane's TEI-fixture sighting: an in-flight audit's swap window, self-restoring — no fixture persists (item 14).

### 14 · Bank integrity — CONFIRMED
- `emt.json` holds **exactly 150 items, ids exactly `emt-001`…`emt-150`**, zero non-standard or synthetic/fixture-looking ids, zero flagged.
- `emt-062` is **exactly as flagged**: the whole-bank leaf-diff (item 12) shows its record changed in **no field** this pass. It still keys answerIndex 1 — *"Deliver abdominal thrusts until the object is expelled or he becomes unresponsive"* — the thrusts-only key awaiting Eric's AHA-2025 re-key ruling. Nothing was silently re-keyed; nothing was silently "fixed."
- Timed bank census, finder's own parse: `files/site/timed-bank.js` vs `files/app/bank.js` vs `webapp/data/questions/fi2-timed.json` — **50/50 items agree on stem, full option order, keyed index, and keyed text; 0 mismatches.** Key distribution 13/13/12/12, matching the documented qa guard. **The slot defect alleged by the halted task does not exist**; the earlier agent's stop was correct, and this census settles the question independently.

### 15 · MINIEXAM — ADJUDICATED: no mis-key (RC-4, S4)
Census of all 10 MINIEXAM items (`files/app/data.js`) against both FI-II banks:
- **7 items have a timed-bank twin.** Keyed TEXT agrees on **all 7 in substance**: 5 verbatim; 2 under uniform demo relabeling applied to every option (M4 keyed "Group E" vs bank "E"; M6 keyed "IFC Chapter 32" vs bank "Chapter 32" — the same answers, with a "Group "/"IFC " prefix the demo adds to all options; M6's fourth distractor was also re-authored, key unaffected).
- **Option ORDER differs on 5 of the 7** (incl. the two the halted agent spot-checked: occupant-load — M3 vs TBANK[11] — and sprinkler-deflector — M7 vs TBANK[3]: keyed "15 sq ft" / "18 inches" agree; positions differ).
- **3 items (M8 "shall" → Mandatory · M9 exit-sign letters → 6 inches · M10 violation-first → document + notify) have no twin in either FI-II bank** (best stem similarity 0.14–0.18 = noise): independently authored demo items whose keys are facially correct against the code facts.
- **Verdict:** the divergence class is **option-ORDER-only inside a reworded, unscored demo subset** — not a mis-key, not an S-class defect in the shipped bank (item 14 proves the shipped bank itself is uniform). Filed as **RC-4 (S4, pre-existing, outside this pass's scope)**: the owning lane should either re-derive MINIEXAM's option order from TBANK or document MINIEXAM as independently authored, so the next reader doesn't have to re-derive this adjudication.

### 16 · Records bundle — CONFIRMED-WITH-NOTES + RC-1 (S3)
- **SW-14/SW-21 — CONFIRMED.** `ANTHROPIC_WORKSPACE_ID` rows present in both canonical env tables (Tap-Through Pack §3 L158 + its step-③ text; `webapp/README.md` L98), each explaining the unscoped-key/header mechanism; **the workspace value is printed in neither** (`wrkspc_` occurrences = 0). Vault pair + `NEXT_PUBLIC_GOATCOUNTER_CODE` rows present in both; §3 header corrected (15 rows, 14 to set, `TUTOR_PROVIDER` unset); run order prints 0001→0006 → 0007→0011 with steps 2i (`0010_grade_marks`) and 2j (`0011_exam_editions`), `0012_ops_grants` noted as later by design.
- **SW-18 — CONFIRMED.** Merch packet: L13 *"$106.08 + tax (the ≈ $108 figure is the pre-tax subtotal)"*, decision item 3 (L168) *"$106.08 + tax (… never a tax-inclusive total…)"*, item 5 (L170) carries "$106.08 + tax". The §4 table's subtotal row (L103) stands as the fix record describes — it already carried "+ tax". Eric cannot approve a misstated tax-inclusive total from this packet.
- **SW-15 artifact — CONFIRMED as built; RC-1 filed on its placement.** `files/Sales Ledger.md` exists with the claimed structure (orders / refunds with runbook reason codes + Eric-approval column / JIT voucher log / payout reconciliation) and its printed rules are correct: built from orders only; *"Comp grants are never sales… never appear in this ledger."* All tables carry true pre-launch state lines.
- **RC-1 (S3) — THE LEDGER FORK.** The Finance lane's `hidden_files/finance/Finance Ledger - 2026.md` — opened the same day, **before** this pass landed — declares itself *"the one finance ledger home: revenue + expenses in a single file"* and carries a merge note addressed to this pass by name: *"the sales-ledger artifact called for by the Full-Team Sweep (SW-15)… has not landed as a separate file. Side A below is that artifact's home… **Do not create a second sales ledger file; extend Side A.** If a separate artifact is ever created, it merges into Side A and this file remains the single home."* The pass created the separate file anyway, and its results record (item 13) never mentions the Finance Ledger or the merge note. Two revenue-ledger homes for the same money now exist — `files/Sales Ledger.md` (richer tables) and Finance Ledger Side A (field spec) — both empty, both individually rule-correct (orders-only, comps excluded, gross/fee discipline), owned by the same seat (Finance & Admin, per the charters). No money or customer impact pre-launch; left standing, the first sale gets recorded into one of two homes and the monthly close forks. **Cure (Finance & Admin / Coordinator, not the finder):** merge the Sales Ledger's tables into Finance Ledger Side A and retire the standalone file to a pointer — or formally supersede the single-home rule in writing. The sweep's SW-15 verification item in the parent brief ("verify it MERGED rather than forking") is therefore answered: **it forked.**

---

## New findings register

| ID | Sev | Finding | Owner |
|---|---|---|---|
| RC-1 | **S3** | Sales-ledger fork: `files/Sales Ledger.md` created standalone against the Finance Ledger's written single-home merge instruction; two revenue-ledger homes, both empty | Finance & Admin / Coordinator |
| RC-2 | S4 | Fix record's "one sentence, same words" voucher claim imprecise for `emt.html` (two-sentence "it is" variant at source in `gen_certs.py`); cure itself correct on all surfaces | Records |
| RC-3 | S4 | Codie control's printed extraction rule omits the apostrophe fold (U+2019 → `'`) required to reproduce its own registered md5 `f66da593…`; identity itself confirmed on all 5 placements | Records |
| RC-4 | S4 | MINIEXAM option order diverges from TBANK on 5 of 7 twinned items (keys agree in substance on all; 3 items independently authored) — pre-existing, unscored demo | App lane |

**Carried cosmetic (not new):** the trailing "pace —." artifact in two readout sentences (`files/app/demo.html`, `files/site/timed-test.html`) was sighted again during item 3's reads — already filed S4 in an earlier chain; untouched by this pass and by this recheck.

## Finder's closing statement

The pass's cures are real, at source, and independently reproducible: the pipeline regenerates the committed surfaces byte-for-byte, every battery stands at its count with zero failures, the banks changed in exactly three leaves across 350 items (two citations, one rationale — no key moved), Codie's words are intact by two extraction methods, and the timed bank is uniform across all three copies. The chain's one open wound is bookkeeping, not product: **RC-1's fork** should be merged before the sitting starts the ledger, because the sitting is where two empty ledgers become one wrong habit. Subject to RC-1's routing, this finder **confirms the fix pass** and clears it to the next gate in the preview chain.

*Record written to the finder's mirror only (`~/finder-work/mirror/hidden_files/`), per read-only discipline; landing into the main tree is the Coordinator's step.*
