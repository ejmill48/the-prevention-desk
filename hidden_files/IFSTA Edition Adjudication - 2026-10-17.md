# IFSTA Edition Adjudication — ICC Exam 66 & Exam 67
**Date:** 2026-10-17 · **Adjudicator:** SME verifier (Desk Team) · **Status:** RULED, with one verification caveat (§5)

## 1. The ruling

| Exam | IFSTA *Fire Inspection and Code Enforcement* edition currently referenced |
|---|---|
| **ICC Exam 66 — Fire Inspector I** | **9th edition** |
| **ICC Exam 67 — Fire Inspector II** | **9th edition** |

**Both exams → 9th edition.** The 8th edition is the losing edition for both ICC exams. Our customer-facing generators and masters already print 9th everywhere for the ICC desks (census, §4) — the only wrong instance in the workspace is the internal Catalog Roadmap register (listed, not edited, per the fix rules).

## 2. Evidence — official ICC sources, fetched 2026-10-17

### 2.1 The authority hierarchy (established first)
- ICC Support Portal, "Using the Exam Catalog" + Exam References category (support.iccsafe.org): *"The approved references for each exam are listed when you search for your exam on the Exam Catalog."* The catalog walkthrough describes each listing's References section: *"Exam questions will only come from the listed approved references, and exam appeals may only be based on the listed approved references."* → **The Exam Catalog is the authoritative artifact.**
- ICC Store exam product pages for both 66 and 67 defer to it: *"Access detailed examination information located in the Exam Catalog"* (e.g., shop.iccsafe.org/fire-inspector-ii.html — $320.00, 2:00, 50 questions; no references printed on the product page itself).
- **Retrieval limit (stated honestly):** the Exam Catalog (iccsafe.org/certification-exam-catalog/) is a JavaScript application; text fetches today returned only its shell, and no search index carries the verbatim 66/67 References sections. The literal catalog lines therefore could not be quoted today. The ruling below rests on the strongest retrievable official artifacts under the hierarchy, and §5 names the one-minute live check that would override it if it disagreed.

### 2.2 Exam 66 → 9th edition
- **Autumn Saylor, ICC VP of Credentialing, "Ask Me Anything" (iccsafe.org, Building Safety Journal)** — stated **twice**, in answer to two separate FI-I questions: *"For the 2021 Fire Inspector I exam, these include the 2021 IFC, the 2021 IBC, and Fire Inspection and Code Enforcement IFSTA – 9th Edition."* In the same article she defines the authority: *"The first step in preparing for the exam is to review the exam information found in the Exam Catalog. This resource lists the approved references, which are the materials the Examination Development Committee (EDC) used when creating the exam questions."* This is an exam-level statement from the credentialing authority, anchored to the Catalog — it outranks course marketing copy.
- **Contradicting lower-authority pages (reported, ruled against):**
  - ICC Store, 2021 Fire Inspector I – 66 Study Guide (Item #1950ONL38721, $79): publications list AND objectives both say *"Fire Inspection and Code Enforcement IFSTA, 8th Ed."* — a training-course page, not the exam's reference list.
  - ICC Store, 2021 Fire Inspector I 66 Test Academy: Required references include *"Fire Inspection and Code Enforcement IFSTA 7th edition OR 8th edition"* — a course bring-list that still blesses the 7th edition; demonstrably stale.
- Corroboration: the current-cycle 2024 Fire Inspector I – 66 Study Guide (Item #19500ONL38724) publications list says *"Fire Inspection and Code Enforcement IFSTA 9th Ed."*

### 2.3 Exam 67 → 9th edition
- **ICC Store, 2021 Fire Inspector II – 67 Study Guide (Item #2004ONL21, $79)** — the page **contradicts itself**:
  - Publications list: *"Fire Inspection and Code Enforcement IFSTA, 9th Ed."*
  - Objectives text: *"…2021 International Fire Code, and Fire Inspector and Code Enforcement, 8th Ed."* — note it also garbles the book's title ("Fire Inspector" for "Fire Inspection"), the signature of un-updated boilerplate.
- **Why the publications list wins:** the identical split appears on the 2024 FI-I study guide (publications list 9th, objectives 8th) — ICC updates the publications lists and leaves objectives boilerplate stale. The publications list is also the part of the page that functions as the reference list ("The following publications are necessary…"). No credentialing-level statement for Exam 67 was found; the ruling for 67 therefore rests on the official store reference list + the system-wide pattern + §2.2's credentialing statement that the same text serves both exams (the 9th edition integrates the previous edition's Levels I and II content — IFSTA's own product page, below).

### 2.4 The 9th edition itself (IFSTA, official)
- ifsta.org/shop/fire-inspection-and-code-enforcement-9th-edition/36913: **9th Edition, 2023, IFSTA Item #36913, ISBN 978-0-87939-685-5, $80**; integrates the previous edition's Levels I and II; keyed to NFPA 1030 (2024) Ch. 7 and the 2024 I-Codes. (Print temporarily out of stock, expected back Nov 6, 2026.) The fact that the book is keyed to 2024 codes while Exams 66/67 are keyed to 2021 codes is exactly what made "8th" plausible — and it is why the Exam Room Kit already carries the note that Exam 67's Tab & Find work lives in the 2021 IFC/IBC. It does not change which edition ICC lists.

## 3. What this means for our products
- **The Exam Room Kit's exact-editions list is CORRECT**: 2021 IFC softcover (ICC 3400S21, ISBN 978-1-60983-959-8) · 2021 IBC softcover (3000S21, ISBN 978-1-60983-955-0) · IFSTA FICE **9th ed.** (item 36913, ISBN 978-0-87939-685-5, $80). No change.
- **FI-I bank citations to IFSTA 9th ed. are CORRECT** — including the Q6 SOFTEN re-citation resolved Oct 16. No change.
- **The Catalog Roadmap's FI-I register entry (8th ed.) is WRONG** — see §4, item L-1.

## 4. Census — every IFSTA edition printed on our surfaces

### 4.1 Correct under the ruling (9th ed. — ICC surfaces) — no change
| Surface | Location | Prints |
|---|---|---|
| Master, FI-I | `files/sample-pack/Free Sample Pack FI-I v1 - DRAFT.md` header line 7 + 8 rationale citations (lines 31, 41, 51, 61, 73, 83, 93, 103) | 9th ed. |
| Master, FI-II | `files/sample-pack/Free Sample Pack v1 - DRAFT.md` header line 7 + citation line 551 | 9th ed. |
| Master, study guide outline | `files/sample-pack/Study Guide Outline - 59 product.md` line 8 (Exam 67 basis) | 9th ed. |
| Bank data | `~/workspace/tmp-build/packdata/fi1.json` citations | 9th ed. |
| Kit generator | `~/workspace/tmp-build/buy_gen.py` lines 81, 215, 243 (materials list, book card, tab plan) | 9th ed., item 36913, ISBN 978-0-87939-685-5 |
| Cert generator | `~/workspace/tmp-build/gen_certs.py` line 117 (Kit card) | "IFSTA 9th ed." |
| App data | `files/app/data.js` line 30 (Kit blurb) | 9th ed. |
| Webapp | `webapp/lib/products.ts` line 137; `webapp/app/kit/fi2/page.tsx` lines 109–115, 227; `webapp/data/questions/fi1.json` (8 citations); `webapp/data/questions/fi2.json` line 898 | 9th ed. |
| Planning doc | `files/Exam Bundle Feasibility - 2026-10-17.md` lines 46, 119 | 9th ed. |

Note: `gen_certs.py` FI-I/FI-II cert pages print **no** IFSTA edition (facts read "2021 IFC / IBC" / "2021 IFC / IBC + IFSTA"; the FI-II exam card says "the IFSTA inspection text"). Nothing wrong is printed; adding the explicit "9th ed." is an optional consistency improvement for the coordinator, not a correction.

### 4.2 Wrong under the ruling (8th ed. on an ICC surface) — LISTED, not edited
- **L-1 — `files/Catalog Roadmap.md`, line 19 (FI-I / Exam 66 register row):** *"…2021 IFC + 2021 IBC + IFSTA Fire Inspection and Code Enforcement, **8th ed.** ✓ (ICC Test Academy required refs)"*. The cited source (the Test Academy bring-list) is the stale artifact identified in §2.2. **Ready replacement:** `2021 IFC + 2021 IBC + IFSTA *Fire Inspection and Code Enforcement*, 9th ed. ✓ (ICC VP Credentialing statement, iccsafe.org AMA, Oct 17, 2026 fetch; Exam Catalog is the controlling list — see IFSTA Edition Adjudication - 2026-10-17.md)`. Not edited here: the Roadmap is a planning document, outside the generator/source fix scope, and it is the register other work reads — the coordinator should apply this in the integration commit so the change is reviewed once, in one place.
- **L-2 — same file, line 20 (FI-II / Exam 67 row):** prints no IFSTA reference at all (*"2021 IFC/IBC (per Eric's verified study plan)"*). Recommend the register add: `+ IFSTA *Fire Inspection and Code Enforcement*, 9th ed. ✓ (ICC Store 2021 FI-II Study Guide publications list)`.

### 4.3 Out of scope — NFPA surfaces printing 8th ed. (NOT ruled on, NOT touched)
The legacy **NFPA CFI-I (NFPA 1031) program** surfaces print the 8th edition as part of that program's own reference set: `files/sample-pack/Free Sample Pack NFPA CFI-I v1 - DRAFT.md` (header line 8 + citations), `~/workspace/tmp-build/packdata/cfi.json`, `webapp/data/questions/cfi.json`, `files/Catalog Roadmap.md` line 47, and `files/Exam Bundle Feasibility` line 55 ("IFSTA 8th ed. print may also be used" — an NFPA program exam-room note). This adjudication covers ICC Exams 66/67 only; whether the closed CFI-I program's list is stated correctly is an NFPA-desk question. The **current CFI (NFPA 1030)** surfaces already print 9th ed. (`gen_certs.py` lines 69/71, `webapp/lib/certs.ts` line 101, Roadmap line 49) — consistent with NFPA's published CFI references.

## 5. Caveat + the one check that can override this ruling
The Exam Catalog's literal References sections for 66 and 67 could not be rendered by today's fetch tools (JS application; shell only). The ruling rests on the credentialing authority's on-the-record statement (66) and ICC's official store reference list plus the demonstrated stale-boilerplate pattern (67). **At the launch sitting, spend one minute in the live catalog (Code Year 2021 → Exams 66 and 67 → References) and eyeball both lines. If the Catalog prints a different edition for either exam, the Catalog wins and this ruling flips for that exam** — the fix would then be the Kit materials list and the FI bank citation labels, which are all in generators/data and can be changed in one pass. Candidates should likewise be told (Kit copy already implies it) to confirm the reference list for their scheduled exam date, since lists move with code-year transitions.

## 6. Changes applied
**None.** Every generator/source file in scope (buy_gen.py, gen_certs.py, files/app/data.js, webapp data/lib/pages, masters, packdata) already prints the winning edition (9th). The single wrong instance (L-1) and one omission (L-2) live in the Catalog Roadmap planning document and are listed above with ready replacement text, per the fix rules. Nothing was built (build_all.py not run); nothing committed.

## Coordinator addendum — 2026-10-17
- L-1 and L-2 APPLIED to `files/Catalog Roadmap.md` (FI-I row now 9th ed. with the AMA source; FI-II row now carries the 9th ed. line with the ICC Store source). F9 is CLOSED.
- Sitting check owed (1 minute): live ICC Exam Catalog → Code Year 2021 → Exams 66/67 → References. The Catalog is the controlling list; if it prints a different edition for either exam, the ruling flips for that exam and the fix is a one-pass generator/data change.
