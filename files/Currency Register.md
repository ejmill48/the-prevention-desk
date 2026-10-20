# Currency Register — ED-4

**What this is.** The Desk's single ledger of externally-sourced facts it prints or relies on. ED-4 (adopted Oct 18, 2026, Ideas Digestion) is the standing currency duty: every externally-sourced fact carries a source, a verified-on date, and a re-check cadence. This register is that ledger, and it is the spine the Verification Center (ED-7) is later built over — the Center is a view on these rows, never a second source of truth.

**Seeded:** October 18, 2026, from facts already verified in the goal record (each row cites its record source). **Register owner:** Keeper / Coordinator. **Status values:** `VERIFIED` (checked against the cited source on the date shown) · `UNVERIFIED` (known gap — tracked, never printed as fact) · `PRE-PRINT` (verified, governed here before the surface that will print it exists).

---

## 1 — Exam facts: ICC

| ID | Fact | Printed where | Source | Verified | Cadence | Next due | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| EX-ICC-01 | ICC Exam 67 (Fire Inspector II) fee **$320** | FI-II cert page · products/buy · $320 cost-of-failing strip · Exam Room Kit (FI-II) | ICC's own shop page ("Exam 67 Fire Inspector II 2021 — $320.00"), via Proactive Hunt #1 | 2026-10-18 | Quarterly + on any Keeper competitor-watch hit | 2027-01-18 | SME lane | VERIFIED |
| EX-ICC-02 | Exam 67 format: **50 Q · 2 hrs · open book · scaled pass 75** | FI-II cert page · Exam Room Kit (FI-II) | ICC Exam Catalog listing; corroborated 1ExamPrep Exam 67 package, via Proactive Hunt #1 | 2026-10-18 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| EX-ICC-03 | Exam 67 prerequisite: **Fire Inspector I certification** | FI-II cert page · candidate sequencing guidance | ICC Exam Catalog ("Prerequisite Certification: Fire Inspector I") | 2026-10-15 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| EX-ICC-04 | Exam 67 references: **2021 IFC + 2021 IBC + IFSTA FICE 9th ed.** (2021 code year; a 2024 Exam 67 edition is UNVERIFIED — GAP-06) | FI-II cert page · Exam Room Kit (FI-II) · bank citations | ICC Exam Catalog (controlling list); IFSTA Edition Adjudication — ICC shop pages say 8th / "7th or 8th," ICC staff's official AMA answer gives the Catalog line (9th ed.); Catalog wins on conflict | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| EX-ICC-05 | ICC Exam 66 (Fire Inspector I): **60 Q · open book · blueprint 18/48/17/17** (2021 code year; the 2024 code year's % split is unpublished — GAP-07) | FI-I cert page | ICC Support worked example (60 Q; outline math 18/48/17/17), via Catalog Roadmap source list | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| EX-ICC-06 | Exam 66 references: **2021 IFC + 2021 IBC + IFSTA FICE 9th ed.** | FI-I cert page · Exam Room Kit (FF-I/FI-I materials) · bank citations | ICC VP Credentialing statement (iccsafe.org AMA), fetched Oct 17, 2026; Exam Catalog is the controlling list | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| EX-ICC-07 | Exam 66 fee **$320** | FI-I cert page · FI-I candidate cost guidance | ICC shop exam product page ("66 - Fire Inspector I" — $320.00), fetched Oct 19, 2026, ET-1 pull (hidden_files/ET-1 Catalog Pull - 2026-10-19.md); the page renders a single price for the exam product, not itemized by code-year variant — variant-level price confirmation rides the sitting's live Catalog check | 2026-10-19 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| EX-ICC-08 | Exam 66 duration **2 hours** (60 Q) | FI-I cert page | ICC shop exam product page ("More Information": Duration 2:00 · # of Questions 60), fetched Oct 19, 2026, ET-1 pull | 2026-10-19 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| EX-ICC-09 | Exam 66 **2024 edition live**: references **2024 IFC + 2024 IBC + IFSTA FICE 9th ed.** | FI-I cert page · Exam Room Kit · bank citations (2024 track, when built) | ICC shop — "2024 Fire Inspector I - 66 Study Guide" (item 19500ONL38724), required-publications list, fetched Oct 19, 2026, ET-1 pull | 2026-10-19 | Monthly (ET-1 pull) | 2026-11-19 | SME lane | VERIFIED |

## 2 — Exam facts: NREMT

| ID | Fact | Printed where | Source | Verified | Cadence | Next due | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| EX-NREMT-01 | NREMT EMT application/exam fee **$104 per attempt** | EMT cert page · EMT Voucher Bundle surfaces · break-even copy · refund split ($104/$125) | NREMT EMT Candidate Handbook, verbatim ("The EMT application fee is $104… charged for each examination attempt"), via Proactive Hunt #1 | 2026-10-18 | Quarterly + on any Keeper competitor-watch hit | 2027-01-18 | SME lane | VERIFIED |
| EX-NREMT-02 | NREMT ATT valid **90 days**; course completion valid **2 years** | EMT cert page / voucher guidance | NREMT EMT Candidate Handbook + Pearson TA guide, via Proactive Hunt #1 | 2026-10-18 | Quarterly | 2027-01-18 | SME lane | VERIFIED |

## 3 — Exam facts: NFPA programs

| ID | Fact | Printed where | Source | Verified | Cadence | Next due | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| EX-NFPA-01 | **CFI-I and CFI-II closed to new applications June 30, 2026**; pipeline candidates finish inside 12-month windows (tail ~Jun 30, 2027); holders recertify indefinitely | CFI cert page (pipeline-scoped framing) · ICC vs NFPA explainer | NFPA CFI-I / CFI-II program pages, quoted verbatim in NFPA CFI Transition Verification | 2026-10-17 | Quarterly (event-driven at tail end) | 2027-01-18 | SME lane | VERIFIED |
| EX-NFPA-02 | Legacy CFI-I exam: **100 Q · 4 hrs · open book**; practicum **17 activities (4 Admin / 13 Field)**; blueprint 25/30/15/30; basis NFPA 1031 (2014) Ch. 4 | CFI cert page (labeled CFI-I, pipeline only) | CFI-I Program Overview 2025, via NFPA CFI Transition Verification | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| EX-NFPA-03 | Legacy CFI-I/CFI-II **retest $249 · recertification $225**; recert = 60 pts / 3 yrs | CFI cert page (pipeline framing) | NFPA CFI-I program page (only fees still listed), via NFPA CFI Transition Verification | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| EX-NFPA-04 | Successor **CFI (NFPA 1030, 2024 Ch. 7)**: **72 Q · 3 hrs · open book · Prometric**; fee **$499**; blueprint **Admin 24 / Legal 5 / Field 55 / Plans 16**; practicum **17 activities (4/2/8/3)**; recert 60 pts / 3 yrs | Catalog Roadmap + explainer now; CFI desk surfaces at the post-launch re-base (rank 23) | NFPA CFI program page + Program Overview 2025, via NFPA CFI Transition Verification | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED (desk print = PRE-PRINT until re-base) |
| EX-NFPA-05 | CFI (1030) references: **NFPA 1 (2024) · 13 (2022) · 25 (2023) · 72 (2022) · 101 (2024) + IFSTA FICE 9th ed.** | Catalog Roadmap now; CFI desk at re-base | NFPA CFI Program Overview 2025, via NFPA CFI Transition Verification | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED (PRE-PRINT for desk) |
| EX-NFPA-06 | **CFRI (NFPA 1030 Ch. 6)**: **73 Q · 3 hrs · open book**; fee **$499**; blueprint **Admin 38 / Legal 2 / Field 60**; practicum **10 activities (3/1/6)**; eligibility = HS diploma/equiv. + HazMat/WMD recognition training (1030 §6.1.3.2 → NFPA 470 §5.2) | Not yet customer-facing — Catalog Roadmap; desk joins the CFI re-base wave as rank 23B | NFPA CFRI Program Overview V1 (2026), read in full (question count corrected 75 → **73** from the overview, Oct 17, 2026). **Conflict annotation (Currency Register Spot-Check, Oct 18, 2026):** Question count: 73 per CFRI Program Overview V1 (2026); 75 per nfpa.org/cfri live page — NFPA sources conflict; resolve against the CFRI Candidate Handbook at the quarterly re-check (due 2027-01-18). No CFRI surface prints a question count until resolved. | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED (PRE-PRINT) |
| EX-NFPA-07 | **CFPS fee $499**; no sunset | Catalog Roadmap only until the CFPS desk is built | NFPA CFPS program page, via Catalog Roadmap fee verification | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED (PRE-PRINT) |
| EX-NFPA-08 | **CFPS exam basis: Fire Protection Handbook, 21st edition; exam 100 Q · 3 hrs** | Static updates page (The Code Watch — Prevention Updates) | NFPA CFPS program page, via Catalog Roadmap CFPS verification | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| EX-NFPA-09 | **CFPS eligibility tiered by education/experience; recertification = 3-year, 50-point cycle with annual renewal** | Static updates page (The Code Watch — Prevention Updates) | NFPA CFPS program page, via Catalog Roadmap CFPS verification | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED |

## 4 — Standards editions in force (citation basis)

| ID | Fact | Printed where | Source | Verified | Cadence | Next due | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| STD-01 | **ERG 2024** is the current Emergency Response Guidebook; small-spill = a *release* of ≤55 gal / 208 L (ERG pp. 287–288); Guide 127 worked example (p. 7) | HazMat desks · ERG Lookup Drill · PR-1 practicals | ERG 2024 itself, via PR-1 Accuracy Smells Research + ERG tie-break verification | 2026-10-18 | Quarterly + on PHMSA release notices | 2027-01-18 | SME lane | VERIFIED |
| STD-02 | **NFPA 470 (2022)** Ch. 5 = the Desk's current-standard HazMat Awareness layer (three Awareness JPRs parallel the packet's) | HazMat Awareness practicals + Test Day | NFPA 470 (2022), via PR-1 Accuracy Smells Research | 2026-10-18 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| STD-03 | WA IFSAC HazMat Awareness packet keys to **NFPA 1072 (2017) Ch. 4**, form **3000-420-066 (2/20)**, JPRs 4.2.1 / 4.4.1 / 4.3.1 — printed as the packet layer, never blurred with the 470 layer | HazMat Awareness practicals + Test Day | The WA packet / form itself (wsp.wa.gov PDF), via PR-1 Accuracy Smells Research | 2026-10-18 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| STD-04 | **NFPA 1010 (2024)** Ch. 11–17 governs Driver/Operator JPRs; WA D/O packets key to **NFPA 1002 (2017)** — both printed, never blurred **[CORRECTED 2026-10-18: this row originally read "NFPA 1001 (2019)" — wrong. The WA SFMO D/O packet sheets themselves print "NFPA STANDARD: 1002, 2017 Edition" (Pumper form 3000-420-113 · Aerial form 3000-420-231, wsp.wa.gov); the WA Fire Service Certification page cites NFPA 1002 Ch. 5 (Pumper) / Ch. 10 (Mobile Water Supply, form 3000-420-227) with the IFSTA PADO Handbook 3rd ed. NFPA 1001 (2019) is the FIREFIGHTER packet layer (forms 3000-420-076/-077) and never governed D/O. The D/O Build-Up Design §2 and the Lab packet records (gen_lab.py) carried 1002 correctly throughout; this register row was the sole wrong record.]** | Driver/Operator desk | WA SFMO packet sheets (wsp.wa.gov) + WA Fire Service Certification page; Driver-Operator Desk Build-Up Design §2 | 2026-10-18 | Quarterly | 2027-01-18 | SME lane | VERIFIED (corrected 2026-10-18) |
| STD-05 | Fire Officer lineage is **NFPA 1021 → NFPA 1020 (2025)**; Fire Instructor I basis is **NFPA 1041** (WA IFSAC tests it now) | Ops wave-2 planning (Instructor I + Officer I desks); not yet customer-facing | Opportunity Round verification (NFPA + WA/IFSAC sources) | 2026-10-18 | Quarterly | 2027-01-18 | SME lane | VERIFIED (PRE-PRINT) |
| STD-06 | **IFSTA FICE 9th ed.** is the study text for ICC Exams 66/67; **2021 IFC / 2021 IBC** are the governing code editions for those exams | Inspector cert pages · banks' citations corpus-wide | ICC Exam Catalog via IFSTA Edition Adjudication; Standards Provenance Audit (550/550 records cited to governing authority, zero keyed to the wrong authority) | 2026-10-18 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| STD-07 | EMT bank keyed to the **NREMT test plan + current AHA guidelines (2025)**; AHA pinned exactly once per citation; **one item flagged KEY-AFFECTED? 2026-10-19 (emt-062, adult FBAO sequence — Eric's accuracy-pass queue) [FLAG CLOSED 2026-10-19: Eric ruled the re-key Oct 19, 2026 — "Re-key emt-062 to the 2025 sequence." emt-062 re-keyed at the sample-pack master to alternating cycles of 5 back blows + 5 abdominal thrusts and re-derived through the bank, the tutor corpus chunk q:emt-062, and both QOTD pools; the bank now teaches the 2025 sequence consistently with emt-143. Cure record: hidden_files/EMT-062 Cure Pass - Results - 2026-10-19.md]** | EMT bank + Lab surfaces | Standards Provenance Audit + Provenance Fix Loop (F-9: AHA (2025) pin) + AHA 2025 key-check scoping 2026-10-19 (149/150 CLEAR; emt-062 flagged — hidden_files/AHA 2025 EMT Key-Check Scoping - 2026-10-19.md) + EMT-062 Cure Pass 2026-10-19 | 2026-10-18 | Quarterly + on AHA guideline releases | 2027-01-18 | SME lane | VERIFIED (flag closed 2026-10-19) |

## 5 — Crisis contacts (Mental Health Corner)

| ID | Fact | Printed where | Source | Verified | Cadence | Next due | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| MH-01 | **988** Suicide & Crisis Lifeline — `tel:988` | Mental Health Corner (all surfaces) · Help Now | Trust Sweep Lane verification — crisis links checked character-for-character against the services | 2026-10-18 | Quarterly | 2027-01-18 | QA & Audit lane | VERIFIED |
| MH-02 | Crisis Text Line — text **HOME to 741741** (`sms:741741`) | Mental Health Corner · Help Now | Trust Sweep (exact) | 2026-10-18 | Quarterly | 2027-01-18 | QA & Audit lane | VERIFIED |
| MH-03 | Veterans Crisis Line — 988 then 1 · text **838255** (`sms:838255`) | Mental Health Corner · Help Now | Trust Sweep (exact) | 2026-10-18 | Quarterly | 2027-01-18 | QA & Audit lane | VERIFIED |
| MH-04 | Safe Call Now — **(206) 459-3020** (`tel:+12064593020`) | Mental Health Corner · Help Now | Trust Sweep (exact) | 2026-10-18 | Quarterly | 2027-01-18 | QA & Audit lane | VERIFIED |
| MH-05 | SAMHSA National Helpline — **1-800-662-4357** (`tel:+18006624357`) · TTY 1-800-487-4889 | Mental Health Corner · Help Now | Trust Sweep (exact) | 2026-10-18 | Quarterly | 2027-01-18 | QA & Audit lane | VERIFIED |
| MH-06 | Fire/EMS Helpline — **1-888-731-3473** (`tel:+18887313473`) | Mental Health Corner · Help Now | Trust Sweep (exact) | 2026-10-18 | Quarterly | 2027-01-18 | QA & Audit lane | VERIFIED |

*Any change to Corner copy re-opens Eric's approval gate (standing charter law); a number change is a fix, routed the same way, never a quiet edit.*

## 6 — Competitor & market facts

| ID | Fact | Printed where | Source | Verified | Cadence | Next due | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| MKT-01 | Pocket Prep Premium (EMS) = **$15.99/mo**, billed monthly — basis of the printed EMT break-even line ("breaks even in about 3.7 months") | EMT cert page · EMT surfaces (break-even line, verbatim set) | Pocket Prep EMS listing, Google Play, checked live in Proactive Hunt #1 | 2026-10-18 | Monthly via Keeper (§5d) | 2026-11-18 | Keeper | VERIFIED |
| MKT-02 | Fisdap Study Tools = **$31.50** (EMT), sold **only as an in-account upgrade inside an institutional Fisdap account** — no candidate front door | Internal competitor record; supports the candidate-side claim discipline (not printed as a Desk price claim) | Fisdap student-support / study-tools page, via Competitor Practicals & Process Sweep + Competitor Learning Round 2 | 2026-10-17 | Monthly via Keeper (§5d) | 2026-11-18 | Keeper | VERIFIED |
| MKT-03 | VFA sells a live **NFPA CFI (1030) course at $495** (its legacy CFI-I course still lists at $649) — the #1 competitive gap until the Desk's CFI re-base | Internal competitor record (Keeper §5d watch) | Competitive Run-Through + NFPA CFI Transition Verification §5 | 2026-10-17 | Monthly via Keeper (§5d) | 2026-11-18 | Keeper | VERIFIED |
| MKT-04 | **Guardian Test Prep closes Oct 31, 2026** (billing stopped Sep 30, 2026) | EMT Guardian orphan-welcome surface (tense swaps itself to past tense from Nov 1, 2026 local) | Guardian's own closure notice (primary source), via Guardian Test Prep Status Check + Proactive Hunt #1 | 2026-10-18 | Event-driven — confirm closure landed | 2026-11-01 | Keeper | VERIFIED |
| MKT-05 | **FireOpsSim** runs free, no-account, candidate-side branching decision sims — claim discipline: the Desk's permitted claim is "keyed to your cert and your misses" + practicals "nobody sells this TO THE CANDIDATE"; "the only" stays banned | Claim discipline governs all Desk copy (the fact itself is internal) | Moonshot Round market scan + Proactive Hunt #2 (uniqueness-claims census, zero violations) | 2026-10-18 | Monthly via Keeper (§5d, watched by name) | 2026-11-18 | Keeper | VERIFIED |
| MKT-06 | The Firefighter Medic = **$20/mo**, AI debrief + subscription + mixed fire/EMS (all three mechanics Desk-barred) | Internal competitor record | Moonshot Round market scan | 2026-10-18 | Monthly via Keeper (§5d) | 2026-11-18 | Keeper | VERIFIED |

## 7 — Vendor & pricing facts

| ID | Fact | Printed where | Source | Verified | Cadence | Next due | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| VND-01 | Lemon Squeezy fee = **5% + $0.50** per sale (plus LS surcharges where they apply: +1.5% international, +1.5% PayPal; +0.5% subscription payments — N/A under the term model), merchant of record (collects/remits sales tax) | Internal — Launch Sitting Checklist + all margin math (customer copy is vendor-neutral by law) | LS terms as recorded at vendor decision + sitting checklist | 2026-10-17 | Quarterly + before any pricing change | 2027-01-18 | Coordinator | VERIFIED |
| VND-02 | NREMT voucher value **$104**, never expires — the JIT purchase price per completed Voucher Bundle order | EMT Voucher Bundle surfaces · Refund Ops Runbook | NREMT Candidate Handbook (EX-NREMT-01) + JIT ruling record | 2026-10-18 | Quarterly (rides EX-NREMT-01) | 2027-01-18 | Coordinator | VERIFIED |
| VND-03 | Printful (Growth) margins at ruled retail: tee $26.99 → **$11.14 net after LS** · hoodie $46.99 → **$19.80 net after LS**; Printify Premium annual **$299/yr** is the backup configuration | Internal — Clothing Vendor Research; **nothing prints until a live price re-pull** | Clothing Vendor Research (underlying catalog reads date to Sep 14, 2026 — treat as stale by design) | 2026-10-18 | **Re-pull live before any listing** + quarterly | At first merch listing | Coordinator | VERIFIED — RE-PULL REQUIRED BEFORE LISTING |
| VND-04 | Exam Room Kit reference books: 2021 IFC softcover — ICC item **3400S21** · ISBN **978-1-60983-959-8** · list **$169** | Exam Room Kit (FI-II) page — public | ICC Store listing, checked Oct 17, 2026 (date printed on the page itself) | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| VND-05 | 2021 IBC softcover — ICC item **3000S21** · ISBN **978-1-60983-955-0** · list **$203** (page also prints street-price honesty: trades well under list) | Exam Room Kit (FI-II) page — public | ICC Store listing, checked Oct 17, 2026 | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED |
| VND-06 | IFSTA FICE 9th ed. — IFSTA item **36913** · ISBN **978-0-87939-685-5** · **$80** at ifsta.org | Exam Room Kit (FI-II) page — public | IFSTA store listing, checked Oct 17, 2026 | 2026-10-17 | Quarterly | 2027-01-18 | SME lane | VERIFIED |

## 8 — Known gaps (tracked, never printed as fact)

| ID | Gap | Why it matters | Source of the gap | Status |
|---|---|---|---|---|
| GAP-01 | **Exam 66 fee — RESOLVED: $320** (EX-ICC-07) | FI-I candidate cost guidance may now print the fee from EX-ICC-07 | ICC shop exam product page ("66 - Fire Inspector I" — $320.00), fetched Oct 19, 2026, ET-1 pull (hidden_files/ET-1 Catalog Pull - 2026-10-19.md) | RESOLVED 2026-10-19 |
| GAP-02 | **Exam 66 duration / time limit — RESOLVED: 2 hours** (EX-ICC-08) | Same — the duration now prints for Exam 66 from EX-ICC-08 | ICC shop exam product page ("More Information": Duration 2:00), fetched Oct 19, 2026, ET-1 pull | RESOLVED 2026-10-19 |
| GAP-03 | **ICC prerequisite reciprocity — unknown**: does a candidate's NFPA CFI (or IFSAC credential) satisfy Exam 67's "Fire Inspector I" prerequisite, or must Exam 66 be taken first? | Decides real candidates' booking sequence and money; the Desk corrected its own earlier "book FI-II first" advice on this point and books nothing on an unverified answer | ICC prerequisite line verified (EX-ICC-03); the reciprocity question itself has no ICC answer on file | UNVERIFIED |
| GAP-04 | **CFI (1030) retest + recertification fees — not stated** on the NFPA program page (overview defers to nfpa.org/cfi-new / CMS) | Nothing prints until pulled from the CMS/cfi-new source | NFPA CFI Transition Verification §2.1 | UNVERIFIED |
| GAP-05 | **CFRI retest + recertification fees — not stated** on the program page | Same | NFPA CFI Transition Verification §2.2 | UNVERIFIED |
| GAP-06 | **Exam 67 (FI-II) 2024 edition — existence UNVERIFIED** (neither confirmed nor excluded) | Decides whether FI-II gets a 2024 track (bank · kit · guidance); nothing may state or imply a 2024 Exam 67, or its references, until ICC's Catalog shows one | ET-1 pull 2026-10-19: Catalog listings do not render to text fetch; ICC store sells only the 2021 FI-II study guide; no ICC announcement found; third-party "2024 FI-II" workbooks (BNI, keyed to FICE "7th or 8th") are not ICC evidence. Attempt evidence: hidden_files/ET-1 Catalog Pull - 2026-10-19.md §2 | UNVERIFIED |
| GAP-07 | **Exam 66 2024 blueprint % split — unpublished** (2021 is 18/48/17/17; NOT assumed to carry over) | No 2024 blueprint percentages print for the FI-I 2024 track until ICC publishes them | ET-1 pull 2026-10-19: the 2024 FI-I study guide names the four topic areas with no percentages; Catalog content outlines do not render to text fetch | UNVERIFIED |

---

## 9 — Platform / store economics

| ID | Fact | Printed where | Source | Verified | Cadence | Next due | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| PLAT-PLAY-01 | Google Play fees: **service fee 10% on first $1M annual earnings** (any billing method, incl. auto-renewing subscriptions) **+ 5% billing fee only when Play Billing processes the payment**, effective **Jun 30, 2026** (US/UK/EEA). **External purchases:** 10% service fee + transaction reporting from **Oct 1, 2026**. **Consumption model** (no in-app purchase path or link): **$0**. | Relied on (store model decision), not printed | Android Developers Blog, "Expanded billing choice and lower fees on Google Play" (developer.android.com); external-purchase reporting per Google's Jul 22, 2026 announcement (FastSpring / Mondaq coverage) | 2026-10-18 | **Quarterly — KEEPER'S WATCH** (Play fee terms changed twice in 2026) | 2027-01-18 | Keeper | VERIFIED |

---

## Operating rule

1. **No printed external fact ships without a register row.** A new fee, spec, edition, price, or contact that appears on any Desk surface gets a row here — fact · printed where · source · verified-on date · cadence · owner — in the same change that prints it.
2. **Currency is a cadence, not a memory.** Each row carries its next-due date. The Keeper's weekly digest (§5c/§5d) flags every row past due; a fact past its cadence is treated as unverified until re-checked against its source.
3. **Overdue high-risk families hold the surface.** Per the ED-4 adoption: an overdue exam-fact, crisis-contact, or standards family holds the affected claim/surface until SME revalidation. Public "reviewed/verified" dates extend only after a real verification — never by editing the date.
4. **Gaps stay visible.** UNVERIFIED rows are never silently dropped and never promoted by inference, third-party listings, or a competitor's table. A gap closes only with a primary-source check, recorded here with its date.
5. **Corrections flow through the accuracy gates.** A re-check that finds a changed fact routes find → fix → independent recheck like any other finding; bank-content and reserved-surface changes keep Eric's pass. The register row updates in the same change, so the Verification Center (ED-7) can never show a state the record doesn't carry.

**Watch note (2026-10-18):** CFRI count resolution: pull the CFRI Candidate Handbook before rank 23B prints; Keeper Nov 1 event check re-pulls MKT-04 (Guardian notice) directly.
