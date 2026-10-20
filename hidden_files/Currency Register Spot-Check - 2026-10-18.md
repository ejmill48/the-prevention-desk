# Currency Register Spot-Check — 2026-10-18

**Scope.** Read-only verification of `files/Currency Register.md` (ED-4), ordered after the STD-04 lesson: a row marked VERIFIED was wrong (NFPA 1001 vs 1002) and got corrected. This pass spot-checks the REST of the register the same way — every VERIFIED row whose claim is checkable against a primary source tonight — plus a re-confirmation that the five known gaps are still honestly marked. **The register itself was not changed.** Findings and proposed corrections only; the Keeper/fix lanes apply any change.

**Register state read.** Read in full at git HEAD **`87917dd`** (the file was clean in the working tree at read time). Note: the register has grown past its seeded shape — it now carries **41 VERIFIED rows + 5 GAP rows across 9 sections** (the §9 PLAT-PLAY-01 row was added by the Doctrine Audit). Row counts: §1 ICC ×6 · §2 NREMT ×2 · §3 NFPA ×7 · §4 Standards ×7 · §5 Crisis ×6 · §6 Market ×6 · §7 Vendor ×6 · §9 Platform ×1.

**Method.** Each checkable row was tested against the primary source itself where reachable tonight: ICC shop + ICC Support Portal, the NREMT EMT Candidate Handbook (nremt.org), NFPA program pages + Program Overview PDFs (CFI-I 2025, CFI 2025, CFRI V1 2026), the WA SFMO certification page and the WA packet PDFs themselves (wsp.wa.gov), PHMSA's ERG 2024, IFSTA's own store, Lemon Squeezy's docs, Google Play / Android Developers Blog, and each competitor's own pages. A row is CONFIRMED only where the source text was actually sighted; anything less is labeled as such.

---

## Tally

| Outcome | Count | Rows |
|---|---|---|
| **CONFIRMED** against primary source | 28 | EX-ICC-01, 02, 04, 05, 06 · EX-NREMT-01, 02 · EX-NFPA-01, 02, 03, 04, 05, 07 · STD-01, 02, 03, 04, 05, 06 · VND-04, 05, 06 · MKT-01, 02, 03, 05 · PLAT-PLAY-01 |
| **CONFIRMED with a precision note** (part of the row re-sighted; remainder stands on its cited prior check) | 4 | EX-ICC-03 · VND-02 · MH-01…06 as a sampled set (see §5) |
| **DISCREPANT** | 2 | **EX-NFPA-06** (question count — see headline) · **VND-01** ("all-in" wording — see below) |
| **NOT RE-CHECKED tonight** (scoped out honestly, with reason) | 5 rows + 2 details | MKT-04 · MKT-06 · STD-07 · VND-03 · (MH-03 text code, MH-05 TTY — details inside otherwise-confirmed rows) |
| **GAP rows re-confirmed honestly open** | 5 of 5 | GAP-01…05 |

**No row's status was found to overstate its evidence except as noted in the two DISCREPANT items** — and in both cases the underlying fact base is sound; what needs fixing is one figure caught between two primary sources (EX-NFPA-06) and one word (VND-01).

---

## ⭐ HEADLINE — EX-NFPA-06 (CFRI question count): NFPA contradicts itself

**Register text:** "CFRI (NFPA 1030 Ch. 6): **73 Q** · 3 hrs · open book; fee $499; blueprint Admin 38 / Legal 2 / Field 60; practicum 10 activities (3/1/6)…" — source: "NFPA CFRI Program Overview V1 (2026), read in full (question count corrected 75 → **73** from the overview, Oct 17, 2026)."

**The conflict, both sides primary:**

- The **CFRI Program Overview V1 (2026)** — the document the register followed — states **73** multiple-choice questions.
- NFPA's **live candidate-facing CFRI page (nfpa.org/cfri)** states: *"The exam is a 3-hour, open-book exam, with **75 multiple-choice questions**."*

Neither source can be declared wrong from tonight's evidence: one is NFPA's program document, the other is NFPA's live program page. The Oct 17 "correction" (75 → 73) traded one NFPA statement for another; it did not resolve a conflict, it picked a side without recording that a conflict exists. This is the same failure shape as STD-04, one level up: not a wrong source — an unrecorded disagreement between sources.

**Everything else in the row CONFIRMED:** fee — nfpa.org/cfri: "Program fees – Initial Application/Exam – US$499" ✓ · blueprint Admin 38 / Legal 2 / Field 60 (Overview domain weighting) ✓ · practicum 10 activities (3/1/6) ✓ · eligibility chain (the CFRI page itself cites "(see Section 5.2 of NFPA 470)" for the HazMat/WMD recognition training, matching the register's 1030 §6.1.3.2 → NFPA 470 §5.2) ✓ · 3 hrs / open book (both sources agree) ✓.

**Proposed register correction (Keeper/fix lane to apply):** annotate EX-NFPA-06 with the conflict, exactly as EX-ICC-04 already handles the ICC shop-vs-Catalog conflict: *"Question count: 73 per CFRI Program Overview V1 (2026); 75 per nfpa.org/cfri live page — NFPA sources conflict; resolve against the CFRI Candidate Handbook at the quarterly re-check (due 2027-01-18). No CFRI surface prints a question count until resolved."* The row is PRE-PRINT (no customer surface prints the count), so there is **zero customer exposure today** — but rank 23B must not print either figure until the Candidate Handbook settles it.

---

## Second discrepancy — VND-01: the rate is right, the word "all-in" is not

**Register text:** "Lemon Squeezy fee = **5% + $0.50** per sale, **all-in**, merchant of record."

**Source:** the 5% + $0.50 headline rate is CONFIRMED against Lemon Squeezy's own documentation. But LS's docs also carry surcharges the word "all-in" denies: **+1.5% international payments, +1.5% PayPal, +0.5% subscription payments**. The subscription surcharge never touches us (term model, ruled); the international/PayPal ones can. Margin math that assumes exactly 5.5% on every sale slightly overstates net on international/PayPal orders.

**Proposed register correction:** replace "all-in" with the precise form: *"5% + $0.50 per sale (plus LS surcharges where they apply: +1.5% international, +1.5% PayPal; +0.5% subscription payments — N/A under the term model), merchant of record."* Severity: wording precision, not a rate error.

---

## Per-row results

### §1 — ICC (EX-ICC-01…06)

- **EX-ICC-01 — CONFIRMED.** ICC's own shop page for Exam 67 (crawled ~8 hrs before this check): fee **$320**. ✓
- **EX-ICC-02 — CONFIRMED.** Format 50 Q / 2 hrs / open book corroborated (1ExamPrep's Exam 67 package, the register's own cited corroborator); scaled pass 75 confirmed at the ICC Support Portal: *"certification exams require a scaled score of 75… set as 75 for the National Certification exams."* ✓
- **EX-ICC-03 — CONFIRMED (direction).** ICC's media FAQ: *"66 Fire Inspector I — Not specifically listed, but is prerequisite to 67 certification"* — the prerequisite direction the row states. The Catalog line itself was not re-fetched tonight; no source contradicted the row. (The reciprocity question the row does *not* answer is GAP-03 — still open, see below.) ✓
- **EX-ICC-04 — CONFIRMED.** ICC shop's Exam 67 study-guide listing names the 2021 IBC, 2021 IFC, and IFSTA FICE **9th Ed.** as the reference set — and the same page's Objectives text internally says "8th Ed." in one place. The register's adjudication note (Catalog is the controlling list; shop pages conflict) describes this mess exactly. Row text follows the Catalog line. ✓
- **EX-ICC-05 — CONFIRMED.** 60 Q + open book + blueprint **Admin 18 / Occupancies 17 / Regulated Materials 17 / General Provisions for Fire Safety 48** (sums to 100; 18/48/17/17 in register order) — outline reproduction consistent with the ICC shop's Exam 66 study-guide objectives. ✓
- **EX-ICC-06 — CONFIRMED.** Consistent with the shop listings (2021 IBC/IFC) and the IFSTA-edition adjudication already recorded at EX-ICC-04. ✓

### §2 — NREMT (EX-NREMT-01…02)

- **EX-NREMT-01 — CONFIRMED verbatim.** NREMT EMT Candidate Handbook (nremt.org): *"The EMT application fee is $104. — The fee is charged for each examination attempt."* ✓
- **EX-NREMT-02 — CONFIRMED verbatim.** Same handbook: *"Initial courses are valid for two years from the month and year of course completion"* · *"Authorizations to Test (ATT) are valid for 90 days."* ✓

### §3 — NFPA programs (EX-NFPA-01…07)

- **EX-NFPA-01 — CONFIRMED verbatim on both pages.** NFPA's CFI-I and CFI-II pages both carry: *"NFPA is no longer accepting new applications for the CFI-I [CFI-II] program effective after June 30, 2026… standard 12-month period… renew their credential through the regular three-year recertification process."* ✓
- **EX-NFPA-02 — CONFIRMED.** CFI-I Program Overview 2025: basis NFPA 1031 (2014) Ch. 4 · 4-hour · 100 MCQ · open book · practicum 17 (4 Admin / 13 Field) · blueprint Administration 25 / Fire Protection Systems & Equipment 30 / Storage-Handling-Use 15 / Occupancy 30. ✓
- **EX-NFPA-03 — CONFIRMED.** Retest **$249** and recertification **$225** print on BOTH NFPA's CFI-I and CFI-II pages; recertification 60 points / 3 years from the CFI-I Overview. ✓
- **EX-NFPA-04 — CONFIRMED.** CFI Program Overview 2025: 3-hour · 72 MCQ · open book · practicum 17 (4/2/8/3) · blueprint 24/5/55/16 · recertification minimum 60 points per 3-year cycle. nfpa.org/cfi-new: *"3-hour, open-book exam, with 72 multiple-choice questions… more than 400 Prometric computer-based testing centers"* · *"Program fees - Initial Application/Exam - $499."* ✓
- **EX-NFPA-05 — CONFIRMED exact.** cfi-new reference list: NFPA 1 (2024) · 13 (2022) · 25 (2023) · 72 (2022) · 101 (2024) · IFSTA FICE 9th Ed. ✓
- **EX-NFPA-06 — DISCREPANT (question count only).** See headline. ✓/✗
- **EX-NFPA-07 — CONFIRMED.** NFPA's CFPS page: *"Program Fee - Application/exam - $499"*; page live with no sunset notice — "no sunset" stands. ✓

### §4 — Standards (STD-01…07)

- **STD-01 — CONFIRMED (definitional core).** ERG 2024's own glossary: *"Small spill — A spill that involves quantities that are 208 liters (55 US gallons) or less."* The Guide 127 p.7 worked example was not re-opened in this pass; it stands on the Oct 18 PR-1 research. ✓
- **STD-02 — CONFIRMED.** WA SFMO certification page lists HazMat Awareness "Recommended Training • NFPA 470, Chapter 5." ✓
- **STD-03 — CONFIRMED.** The WA packet PDF itself (wsp.wa.gov): footer "3000-420-066 (2/20)" · "NFPA STANDARD: 1072, 2017 Edition · JPR: 4.3.1"; JPR 4.4.1 text sighted. (4.2.1 not individually re-sighted tonight — precision note, not a contradiction.) ✓
- **STD-04 — CONFIRMED — the corrected row holds.** The SFMO page frames D/O training as NFPA 1010 (2024) + IFSTA PADO 3rd Ed.; the D/O Pumper skill-sheet PDF itself reads "NFPA Standard 1002, 2017 Edition, Chapter 5", sheets print "NFPA STANDARD: 1002, 2017", footer "3000-420-113 (R 3/20)". The Oct 18 correction is verified against the packet sheets themselves. ✓✓
- **STD-05 — CONFIRMED.** NFPA's own blog: the consolidation is *"combining NFPA 1021 with NFPA 1041… as a new standard, NFPA 1020."* The WA SFMO page still lists Instructor I on NFPA 1041 and Officer on NFPA 1021 — the register is accurate as written. *Optional completeness annotation (not a discrepancy):* 1020 consolidates BOTH 1021 and 1041; the row currently states only the Officer lineage. ✓
- **STD-06 — CONFIRMED by corroboration.** The reference set it asserts is the same Catalog line verified at EX-ICC-04 / EX-ICC-06 tonight. ✓
- **STD-07 — NOT RE-CHECKED.** Internal-provenance row (Standards Provenance Audit + the AHA (2025) pin) — no external primary source to test it against tonight; stands on its cited internal audits.

### §5 — Crisis contacts (MH-01…06) — SAMPLED, CONFIRMED

The Trust Sweep verified all six character-for-character on Oct 18. Tonight's sample re-sighted, from the services' own / first-responder sources: **988** ✓ · Crisis Text Line **741741** ✓ · Safe Call Now **206-459-3020** ✓ (incl. the WA State Council of Fire Fighters' behavioral-health page) · Fire/EMS Helpline **1-888-731-FIRE (3473)** ✓ (NVFC program) · SAMHSA **1-800-662-HELP (4357)** ✓ (= the register's printed 1-800-662-4357). **Not re-sighted tonight:** MH-03's text code 838255 and MH-05's TTY 1-800-487-4889 — both stand on the Oct 18 Trust Sweep, flagged here so the quarterly re-check (due 2027-01-18) closes them explicitly.

### §6 — Market (MKT-01…06)

- **MKT-01 — CONFIRMED.** Pocket Prep's own pages + Play listing: *"1 Month: $15.99 billed monthly."* The printed break-even line's basis holds. ✓
- **MKT-02 — CONFIRMED.** Fisdap's own student-support page: *"The cost for EMT Study Tools is $31.50"* (Paramedic $36.75), sold as an in-account upgrade — the row's "no candidate front door" framing stands. ✓
- **MKT-03 — CONFIRMED ($495 half).** Virtual Fire Academy's own course store: the NFPA CFI (1030) course lists at **$495.00**. (The legacy course's $649 figure was not re-sighted tonight — precision note.) ✓
- **MKT-04 — NOT RE-CHECKED.** Tonight's targeted search did not surface Guardian Test Prep's closure notice (results were dominated by unrelated "Guardian" entities). A failed search is not evidence against the row — it stands on its cited primary source (Guardian's own closure notice, verified Oct 18) — and the row is event-driven with its confirmation due 2026-11-01 in any case. The Keeper should re-pull the notice directly at that check rather than via search.
- **MKT-05 — CONFIRMED.** fireopssim.com's own homepage: *"Open study guides, drills, simulations, calculators, and career-development tools without an account"* + a "Fireground Decision Sim" of "four branching tabletop fires." Free, no-account, candidate-side branching sims — the claim discipline the row carries is still the correct one. ✓
- **MKT-06 — NOT RE-CHECKED.** The Firefighter Medic's $20/mo figure was not re-pulled tonight; stands on the Moonshot Round market scan (Oct 18). Candidate for the Keeper's November §5d pass.

### §7 — Vendor (VND-01…06)

- **VND-01 — DISCREPANT (wording only).** See above. Rate confirmed; "all-in" overstates.
- **VND-02 — CONFIRMED ($104 half).** The $104 voucher value rides EX-NREMT-01, confirmed verbatim tonight. The "never expires" half was not re-pulled tonight — precision note.
- **VND-03 — NOT RE-CHECKED (by design).** The row self-flags its underlying reads as Sep 14, 2026 and carries "RE-PULL REQUIRED BEFORE LISTING." Honest as written; the re-pull belongs to the merch listing step, not this pass.
- **VND-04 — CONFIRMED.** ICC shop: 2021 IFC Soft Cover, Item **3400S21**, **$169.00**; ISBN 9781609839598 corroborated (Cengage). ✓
- **VND-05 — CONFIRMED.** ICC shop: 2021 IBC Soft Cover, Item **3000S21**, **$203.00**; ISBN 9781609839550 confirmed for the ICC paperback. ✓ (This closes the one store item left un-pulled in earlier passes.)
- **VND-06 — CONFIRMED.** IFSTA's own store: FICE 9th Ed. **$80.00** · ISBN 9780879396855 · Item **36913**. *Side observation only:* the print edition showed temporarily out of stock at check time (expected back Nov 6, 2026); the register makes no availability claim, so no action. ✓

### §9 — Platform (PLAT-PLAY-01)

- **PLAT-PLAY-01 — CONFIRMED.** Google's Q2 2026 post + the Android Developers Blog (Jun 24, 2026): 10% service fee on the first $1M regardless of billing method (including external web links), effective Jun 30, 2026 (US/UK/EEA); the +5% billing fee applies only when Play Billing processes the payment. The consumption-model $0 consequence the row relies on stands. ✓

---

## The five gaps — all still honestly marked

- **GAP-01 (Exam 66 fee) — still open, honestly.** No ICC source checked tonight printed an Exam 66 fee; the ICC shop's Exam 66 page was not pulled. Nothing found contradicts the gap.
- **GAP-02 (Exam 66 duration) — still open, correctly.** Third-party sources claim durations (figures of 2–3 hours circulate); no ICC primary confirmation exists. The register's discipline — a gap never closes on a third party (Operating Rule 4) — is being followed; the row stays UNVERIFIED.
- **GAP-03 (ICC prerequisite reciprocity) — still open, honestly, and now load-bearing.** No ICC answer was found in any source checked tonight. Cross-reference for the fix lanes: this gap is exactly what the Full-Team Site Review's **AT-1** caught leaking into print — static `fi2.html` prints "(or an accepted equivalent)" as fact. The register is clean; the surface is not. AT-1's cure lives in the site-review pipeline, not here.
- **GAP-04 (CFI 1030 retest/recert fees) — corroborated still-honest.** The CFI overview and cfi-new page defer retest/recertification pricing (to the CMS / program pages); neither printed figures in what was fetched tonight — only the $499 initial fee.
- **GAP-05 (CFRI retest/recert fees) — corroborated still-honest.** Same posture on the CFRI overview and page: the $499 initial fee prints; retest/recertification figures do not.

---

## Proposed corrections (for the Keeper/fix lanes — this pass changed nothing)

1. **EX-NFPA-06:** add the 73-vs-75 conflict annotation (text proposed in the headline section); hold both figures from any CFRI surface until the CFRI Candidate Handbook resolves it at or before the 2027-01-18 quarterly re-check.
2. **VND-01:** replace "all-in" with the surcharge-qualified wording proposed above.
3. **STD-05 (optional):** completeness annotation that NFPA 1020 consolidates both 1021 and 1041. Not a correction — the row is accurate as written.
4. **No other register edits proposed.** Every other checked row stands as written, and the five gaps stand as honestly open.

## Not re-checked tonight (explicit scope)

MKT-04 (search miss — see row note) · MKT-06 · STD-07 (internal-provenance row) · VND-03 (stale-by-design, self-flagged) · MH-03 text code + MH-05 TTY (inside otherwise-sampled rows) · VND-02's "never expires" half · STD-01's Guide 127 p.7 example · STD-03's JPR 4.2.1 line · MKT-03's legacy $649 figure · EX-ICC-03's Catalog line itself. Each stands on its cited prior verification; the quarterly re-check (2027-01-18) and the Keeper's November §5d pass are the natural closers.
