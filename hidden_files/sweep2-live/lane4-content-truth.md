# Full-Team Sweep #2 — Lane 4: CONTENT TRUTH (Certification Managers' census)

**Date:** Mon Oct 19, 2026 (live fetch ~11:21–11:40 PDT) · **AUDIT ONLY — no fixes, no source edits, no commits.**
**Live surface:** https://the-prevention-desk.vercel.app (curl; all 43 sampled routes returned HTTP 200)
**Source cross-check:** `webapp/` (app, components, lib, data) and `files/site/` (static mirror)
**Method:** visible-text extraction (script/style stripped) for every route + raw HTML/RSC/meta grep + direct census of the bank JSON files in `webapp/data/questions/` + governing-record lookup in `webapp/lib/products.ts`, `webapp/lib/certs.ts`, and the dated verification/dossier files named per item.

**Routes sampled (43):** `/` · `/products` · `/officers` · `/departments` · `/legal` · `/one-pager` · `/seat-assignment` · `/kit/ff1` · `/kit/fi2` · `/profession` + `/profession/success` (+ hiring-road, interviews, resume, watch-outs, inspector-career) + `/profession/wellbeing` · `/cert/ff1` · `/cert/emt` · `/cert/ff2` · `/cert/fi1` · `/cert/fi2` · `/cert/cfi` · `/cert/hazmat-awareness` (+ practicals, test-day, erg-drill) · `/cert/hazmat-operations` · `/cert/driver-operator` · `/practicals` · `/calculators` · `/library` · `/lab` · `/start-here` · `/signup` · `/login` · `/qotd` · `/practice/{ff1,emt,ff2,fi1,fi2,cfi}`

**Severity scale (this lane):** S1 = banned claim or false governing fact a customer pays/acts on · S2 = contradictory customer-facing money/fact claim · S3 = ungoverned or misstated claim a customer may rely on · S4 = minor / technical / authorization-gap with correct underlying math.

---

## FINDINGS

### L4-01 — S2 — /products — Crew Calculator prints a per-seat price that contradicts the governing per-seat price on the same page
- **Exact claim (live, /products, Crew math card, default 8-seat state):** "Cheapest cover: 1 × Exam System Crew Pack — 10 seats — $589 ($73.63 a seat) · covers 10, so 2 spare seats for the next hires · saves $203 against $792 solo"
- **Governing record:** the 10-seat pack's per-seat price is **$58.90** ($589 ÷ 10 seats) — printed on the same page ("$58.90 a seat in the 10-pack, against $99 solo", `webapp/lib/products.ts` crew-10: price 589, list 990) and on /departments, /officers, /seat-assignment, /one-pager.
- **Why it fails:** $73.63 is $589 ÷ **8 requested seats**, not ÷ 10 pack seats. Source: `webapp/components/CrewCalculator.tsx` renders `({money(best.cost / seats)} a seat)` — it divides by the visitor's requested headcount while the sentence simultaneously says the pack "covers 10." A department comparing per-seat prices sees $73.63 and $58.90 for the same pack on the same page (~25% apart). The companion figures are correct (8 solo Systems = $792; $792 − $589 = $203 saved); only the "a seat" figure is wrong as labeled.

### L4-02 — S3 — / (home) — Firefighter track card keys the banks to the wrong standard
- **Exact claim (live, /, top track card; source `webapp/app/page.tsx` line 21):** "FF-I & FF-II — IFSTA, keyed to NFPA 1001"
- **Governing record:** `webapp/lib/certs.ts` (ff1/ff2 examFacts) and both FF desk pages: the banks are written to **NFPA 1010 (2024) Chapter 6 / Chapter 7** JPRs; **Washington certifies to NFPA 1001 (2019)** and only its *skills packets* are 1001 packets — a two-layer distinction the cert pages and both Exam Room Kits print explicitly ("the two layers are never blurred here").
- **Why it fails:** the home card collapses the layers and presents the Desk's banks as "keyed to NFPA 1001" — the superseded standard the desks themselves say the banks are *not* keyed to. A candidate whose academy tests to 1010 reads the opposite of the desk-page truth at the front door.

### L4-03 — S3 — /products + /officers claim the one-pager carries "every price"; /one-pager omits five live prices
- **Exact claims (live):** /products — "The one-pager puts the whole Desk — what it is, every price, the full refund policy — on a single printable page for an employer, training officer, or partner." · /officers — "the one-pager — what the Desk is, every price, and the refund policy on a single printable page."
- **Governing record:** the live catalog (`webapp/lib/products.ts`) sells, and /products prints: Exam Room Kits **$169** (FI-II and FF-I), EMT Voucher Bundle **$229**, Sprint Challenge **$149** (+ $49 Career Track owner add), owner-upgrade prices **$69 / $39**. None of these appears anywhere on /one-pager (its "What it costs" section lists only packets, the four fixed bundles, BYOB, PLUS terms, and crew packs).
- **Why it fails:** the one-pager is the approver-facing document — the exact reader the "every price" promise is made to will not find the Kit, Voucher Bundle, Sprint, or owner prices on it.

### L4-04 — S3 — /departments + /officers — Crew seat term "12 months from activation" has no governing record
- **Exact claims (live):** /departments — "no per-seat renewal clock — a seat lasts 12 months from activation" and "12 months, from activation — A seat's clock starts when the member first signs in, not when the invoice clears — so a pack bought ahead of an academy start doesn't burn time in a drawer." · /officers — "a seat lasts 12 months from activation."
- **Governing record:** no crew seat term exists in the catalog of record — `webapp/lib/products.ts` crew-5 / crew-10 carry no `termDays` (only the PLUS terms carry termDays: 90/180/365), and no term is implemented in the entitlements code or stated in the pricing-design records searched. Every other packet on the Desk is sold as "yours permanently"; crew seats are the sole expiring product, and the 12-month figure traces to nothing.
- **Why it fails:** a duration promise departments will budget and contract on is printed on two buyer pages with no governing record behind it — if fulfillment runs seats permanently (as the catalog implies), the pages under-promise; if it runs 12 months, the catalog/checkout never discloses it.

### L4-05 — S4 — /departments — Crew savings percentages fall outside the governing savings set (math is exact)
- **Exact claims (live):** "Against $495 bought one at a time — a 30.3% saving for putting five names on a roster." · "Against $990 one at a time — a 40.5% saving, and the pack most crew orders start with."
- **Governing record:** the lane's authorized savings percentages are **30.5 / 39.9 / 40.8 / 47.4** (Guides Bundle / Systems Bundle / Career Track / All-Access — all four verified attached to the correct bundles on the static mirror, `files/site/products.html` + cert pages). 30.3% and 40.5% are not in that set.
- **Why it is only S4:** the arithmetic is decimal-exact for the crew packs — (495−345)/495 = 30.30% → 30.3%; (990−589)/990 = 40.51% → 40.5%. This is an authorization gap, not a math error: no customer is misled on the numbers, but two printed percentages have no governing entry. Filed per the lane rule ("any other percentage printed anywhere = finding") for a governing-set ruling.

### L4-06 — S4 — / (home) — One competitor's price generalized to plural "apps"
- **Exact claim (live, /, cost-contrast block):** "The big subscription apps run $15.99 a month, every month — a guide pays for itself in about 3.7 months and stays yours."
- **Governing record:** the only $15.99 figure with a record is **Pocket Prep premium** — `webapp/lib/certs.ts` EMT productNote ("Pocket Prep premium runs $15.99 a month"), printed with the name attached on /cert/emt and in the home page's own second block ("Pocket Prep premium runs $15.99 a month"). No record supports $15.99 as the price of "the big subscription apps" generally.
- **Why it fails:** a single named competitor's verified price is presented, unnamed and pluralized, as a market-wide price in a comparative cost claim.

### L4-07 — S4 — / (home) — "Why it works" citation block scopes the 2021 IFC/IBC to every desk
- **Exact claim (live, /, "A source citation on every answer" block):** "You don't just learn the answer — you learn where it lives, in the 2021 IFC/IBC editions your exam is written from."
- **Governing record:** 2021 IFC/IBC is the basis for the two ICC inspector desks only (`webapp/lib/certs.ts`). The FF-I/FF-II banks are written to NFPA 1010 (2024), the EMT bank to the NREMT test plan that launched April 7, 2025, and the CFI-I bank to NFPA 1031 (2014) + the 2021 code set — per their own desk pages.
- **Why it fails:** printed without desk scoping on the home page, the sentence tells FF, EMT, and CFI candidates their exams are "written from" the 2021 IFC/IBC. Inspector-true, Desk-wide false.

---

## VERIFIED CLEAN — 50 claim-checks traced to their governing records

### Prices (23)
- **V-01** Guide **$59** on all six desks (/products + every /cert page) = `products.ts` guide price.
- **V-02** Exam System **$99** on all six desks = `products.ts` system price.
- **V-03** PLUS member prices **$53.10 / $89.10** are the exact 10%-off figures (59 × 0.9, 99 × 0.9) = `products.ts` plusPrice.
- **V-04** Guide-owner System upgrade **$69** on all six desks = `products.ts` *-system-upgrade.
- **V-05** FI-II Guide owner price **$39** (struck list $59, "Save $20") = `products.ts` fi2-guide-upgrade.
- **V-06** Guides Bundle **$82** / list **$118** / "Save $36" — arithmetic exact.
- **V-07** Systems Bundle **$119** / list **$198** / "Save $79" — arithmetic exact.
- **V-08** Full Career Track **$187** / list **$316** / "Save $129" — arithmetic exact.
- **V-09** PLUS Career Track price **$168.30** (187 × 0.9) on /products, /kit/fi2, cert pages.
- **V-10** All-Access **$499** / list **$948** / "Save $449" / **12 packets** — list reconciles exactly: 6 × $59 + 6 × $99 = $948.
- **V-11** Exam Room Kit **$169** for both FI-II and FF-I (/products, /cert/fi2, /cert/ff1, /kit/fi2, /kit/ff1).
- **V-12** EMT Voucher Bundle **$229** / list **$262** / "Save $33" — arithmetic exact.
- **V-13** Voucher split: **$104** non-refundable portion / **$125** remainder (229 − 104) in the printed voucher terms.
- **V-14** BYOB **$119 / $169 / $219 / $269 / $319** with list maxima $198 / $297 / $396 / $495 / $594 — all reconcile to packet prices.
- **V-15** Home BYOB "Save up to **$275**" = $594 − $319, exact.
- **V-16** PLUS **$39 / 3 mo · $65 / 6 mo · $89 / 1 yr**, sold as locked one-payment terms — "never a subscription, never auto-renews" — consistent on /products, every cert page, /legal, /one-pager.
- **V-17** Crew packs **$345 / $589**, lists **$495 / $990**, "Save $150 / Save $401" — arithmetic exact.
- **V-18** Crew per-seat **$69.00** (5-pack) / **$58.90** (10-pack) on /departments, /officers, /seat-assignment, /one-pager, and /products prose (the calculator instance is L4-01).
- **V-19** Crew comparison math on /products: "a 5-pack plus three singles (**$642**)" = 345 + 3 × 99; "saves $203 against $792 solo" for eight — exact.
- **V-20** FI-I staged owner path "**$236** all-in" = 59 + 39 + 69 + 69, and "committing saves **$49**" vs the $187 Track — exact (/cert/fi1, /products).
- **V-21** Sprint Challenge **$149** + "**$49**" Career Track owner add — outside the lane's enumerated list but traced to the catalog of record (`products.ts` sprint).
- **V-22** CFI-I retest "**$249**" (/cert/cfi) traces to `hidden_files/NFPA CFI Transition Verification - 2026-10-17.md` ("Retests remain open to pipeline candidates… at $249").
- **V-23** /kit/fi2 third-party book list prices — 2021 IFC **$169** (ICC item 3400S21, ISBN 978-1-60983-959-8), 2021 IBC **$203** (item 3000S21, ISBN 978-1-60983-955-0), IFSTA 9th ed. **$80** (item 36913, ISBN 978-0-87939-685-5) — each printed with "(checked Oct 17, 2026)" attribution and a "confirm the current price at the store" disclosure; ISBNs trace to `files/Currency Register.md`.

### Counts (10)
- **V-24** Bank sizes **counted directly in `webapp/data/questions/`**: ff1.json **150**, emt.json **150**, ff2.json **50**, fi1.json **50**, fi2.json **50**, cfi.json **50**, fi2-timed.json **50** — every printed bank size matches its file.
- **V-25** Per-domain counts printed on all six cert pages match the JSON domain counts item-for-item (e.g., EMT 61 / 35 / 26 / 18 / 10 = 150; FI-I 9 / 24 / 9 / 8 = 50; CFI-I 13 / 15 / 7 / 15 = 50; FI-II 18 / 11 / 11 / 10 = 50).
- **V-26** Home corpus "**550** original questions" reconciles: 500 across the six banks + the **independent** 50-item FI-II timed bank (`hidden_files/Timed Bank Provenance - 2026-10-17.md`: the timed set "is not drawn from the FI-II master bank" — no double-count).
- **V-27** Home "**6** certifications with full banks — **9** desks in all" — six banked certs; nine desks counting Driver/Operator, HazMat Awareness, HazMat Operations.
- **V-28** Free sample = **15 questions** on every desk; all six /practice/* pages render "15 free questions"; `webapp/lib/questions.ts` sampleFor defaults to 15.
- **V-29** PLUS Exam Sim = **50 questions** (FI-II, Exam 67 pace) on every surface it is named.
- **V-30** Systems Bundle "100 questions of timed, scored practice across the two exams" = 50 + 50, exact.
- **V-31** Home "**100%** answers cited": current data carries **0 null citations across all 550 items** (timed bank included — 49 unique citations in fi2-timed.json; the 30/50 citation gap recorded Oct 17 is closed in the shipped data).
- **V-32** SFMO practical counts trace to `files/Practicals - Process Dossiers and Section Design - 2026-10-17.md` and the named forms: FF-I 59-sheet bank (3000-420-076), 7 mandatory + 5 random = 12 scored sheets; FF-II 19-sheet bank (3000-420-077), 2 + 5 = 7 sheets, 4 stations; D/O Pumper 8 sheets (4 random + 4 mandatory), ≥3 stations; HazMat Awareness 2 stations (HMA 1 / HMA 2); HazMat Operations 12-sheet bank (HMO 1–12), 3 stations, 5–7 sheets drawn.
- **V-33** /kit/ff1 JPR study-map per-area question counts equal the FF-I bank's domain counts area-for-area.

### Exam facts (6)
- **V-34** Exam 66 as printed on /cert/fi1: **60 questions · open book · 2021 IFC/IBC + IFSTA 9th ed.** — matches governing facts (fee/duration posture: see Note 1).
- **V-35** Exam 67 complete and consistent on /cert/fi2, /kit/fi2, and home: **50 Q · $320 · 2 hours · open book · pass scaled 75 · prerequisite FI-I certification**.
- **V-36** NREMT EMT on /cert/emt: computer-adaptive **70–120 items**, stops at **95%** confidence, application fee **$104 charged for each attempt**, 90-day ATT window.
- **V-37** NFPA CFI successor (NFPA 1030) on /cert/cfi: **72 questions · 3 hours · open book · Prometric · fee $499 · blueprint Admin 24% / Legal 5% / Field Inspection 55% / Plans Review 16% · 17-activity practicum (4 / 2 / 8 / 3)** — matches the Transition Verification record.
- **V-38** Legacy CFI-I on /cert/cfi: **100 questions · 4 hours · open book · closed to new applications June 30, 2026 · practicum 17 activities (4 administration, 13 field inspection) · NFPA 1031 (2014) · IFSTA Fire Inspection and Code Enforcement, 8th edition** — every element traces to the Transition Verification record, including the 8th-edition reference (distinct from the 9th edition used for the ICC desks and the 1030 program).
- **V-39** EMT item-type count: "Twenty of the 150 questions are the newer item types" (multi-select and ordering, graded all-or-nothing) — consistent across /cert/emt and /products, per `certs.ts`.

### Edition statements (4)
- **V-40** FI-I is the **2021 default** everywhere, and the point-of-sale copy names the edition: FI-I Guide/System blurbs carry "Built on the 2021 IFC, the 2021 IBC, and IFSTA Fire Inspection and Code Enforcement, 9th edition — the references for the 2021 code-year Exam 66" (`products.ts` editionNote).
- **V-41** The 2024 tab does **not** present the carried bank as a 2024 bank: `webapp/components/EditionTab.tsx` renders the same bank under the 2024 header **with** the Delta Brief in place — "48 of 50 verified identical — same facts, same keys," the 2 citation moves named (§1010.2.9 → §1010.2.8; §304.3 reorganized), the 2024-new material listed as not yet taught, and the standing notice "2024-specific study material lands in the first post-launch wave." Default state served to a fresh visitor is the 2021 tab.
- **V-42** WA layering printed unblurred on the FF desks and both kits: Washington certifies FF-I/FF-II to **NFPA 1001 (2019)** (skills packets) while the framework sits in **NFPA 1010 (2024)** — both layers named, neither conflated (the home-card exception is L4-02).
- **V-43** The WA May 3, 2027 code-keying date is neither printed nor contradicted anywhere live — the string "2027" appears on **zero** live pages; no live WA edition claim conflicts with it.

### Structural claims (7)
- **V-44** "**Eric Miller**": **zero occurrences** — live visible text (43 routes), live raw HTML/RSC/meta, the full static mirror `files/site/`, and the webapp customer source (app/components/lib/data).
- **V-45** No "guaranteed pass" anywhere: every "guaranteed" hit is a negation — the sitewide footer "no result is guaranteed," home "No dumps. No guaranteed-pass promises," /one-pager "no guaranteed-pass claims." (Static FAQ's "What we guarantee is accuracy" is an accuracy statement, not a pass guarantee.)
- **V-46** No market-superlative "the only": the three live hits were examined and are benign — "PLUS is the only term-based product" (true: PLUS is the sole term product in the catalog), "the only screen in the room is the exam's" (/kit/fi2, ICC test-site rule), "The only reviews you will ever see here come from real buyers and first readers" (/products, policy statement).
- **V-47** The Desk/PLUS is never called a subscription: every "subscription" hit is a negation ("never a subscription," "no subscription required") or names a competitor product or an ICC digital code subscription (/kit/fi2 exam-room rule).
- **V-48** HazMat is scoped to **Awareness / Operations only**: no Technician or Specialist desk, product, or price exists on any live page; the single "technician-level work" mention (/cert/hazmat-operations) describes Operations responders setting the scene up for others, not a Desk offering. Both HazMat desks honestly print "paid packets in development, pricing is not set yet."
- **V-49** **CFRI question count appears NOWHERE** — live or static. CFRI is mentioned only as an eligibility input ("NFPA 470 §5.2 … are an eligibility input for NFPA CFRI," /cert/hazmat-awareness) and as the CFI's entry-level sibling, with no count attached — correct posture given the workspace record itself is contested (73 per the CFRI Program Overview V1 pull vs 75 in an uncorrected roadmap row, Transition Verification file).
- **V-50** Refund policy is identical everywhere it prints — full refund within 14 days if never accessed; broken file / accidental double charge always fixed or refunded — on /legal, /one-pager, /products, and the footer of every sampled page. The home lede is the governed professionals frame ("built by fire-service professionals — NFPA and ICC certified fire inspectors and instructors…"), the verbatim welcome copy is present, and the single live review (Codie Harrington) is labeled "preview tester" with "Printed verbatim, with her permission."

### Static mirror (cross-check)
Static `files/site/` prices reconcile to the same catalog set as live (no divergent Desk prices), and the four governing savings percentages are printed there attached to the correct bundles — Guides Bundle **30.5%**, Systems Bundle **39.9%**, Career Track **40.8%**, All-Access **47.4%** (`files/site/products.html` + cert pages). Note the inversion vs live: the webapp prints those four percentages nowhere except "save up to 47.4%," showing dollar savings instead — consistent values, different presentation; /departments' crew percentages (L4-05) exist only on the webapp.

---

## NOTES — governing tensions and examined non-findings (not counted as findings)

1. **Exam 66 fee / duration.** The lane governing set lists Exam 66 at $320 / 2 hours. No live page contradicts those figures — but the FI-I desk deliberately prints **neither**: `webapp/components/BookExam.tsx` documents the Desk's posture ("fees print only where officially verified… Exam 66 carries NO fee and NO duration"). The parent may wish to reconcile the lane governing set with the Desk's verified-only posture; as a customer-truth matter the desk is silent, not wrong.
2. **PLUS "full 50-card flashcard decks"** is consistent on every surface; the deck payloads live in the member app envelope and were not independently counted in this lane. No contradicting evidence found.
3. **Sample-score percentages examined and excluded:** /cert/emt (100% / 67% / 50% / 0%) and /cert/ff1 per-area percentages are labeled sample Desk Check run scores ("internal review run, Oct 18, 2026 · 10 of 15"), not savings or pass claims. /cert/driver-operator's "written exam passes at 70.00%" is a WA-scoped SFMO claim, outside the lane's enumerated exam facts and consistent with that desk's packet sourcing.
4. **Benign derived figures verified during the census** (not governing prices, all arithmetic-exact): $236 staged path, $49 Track saving, $275 BYOB maximum saving, $642 crew comparison, $792 / $203 eight-seat comparison, $125 voucher remainder, $20 FI-II guide owner saving, $36 / $79 / $129 / $150 / $401 / $449 bundle savings.

---

## SEVERITY COUNTS

| Severity | Count | IDs |
|---|---|---|
| S1 | 0 | — |
| S2 | 1 | L4-01 |
| S3 | 3 | L4-02, L4-03, L4-04 |
| S4 | 3 | L4-05, L4-06, L4-07 |
| **Total findings** | **7** | |
| **Verified-clean claim-checks** | **50** | V-01 – V-50 |
