# Exam Scheduling Build — "Book your exam" — 2026-10-17

**Directive (Eric, Oct 17, 2026):** "Have links to how to schedule the actual exams."
**Scope:** Phase 1 verify (official sources only) → Phase 2 build on static site (via `gen_certs.py`) + static app (`demo.html`). Webapp parity is the Webapp Lead's lane — see the parity note at the end. `build_all.py` was NOT run (Coordinator integrates); the generator was validated by a dry render to /tmp (all six pages render, section counts balanced, zero ⚠️/VERIFY leakage).

---

## ⚠️ HEADLINE FINDING — NFPA CFI-I is CLOSED to new applicants

NFPA's official CFI-I page (read Oct 17, 2026) now leads with recertification and states:

> "NFPA is no longer accepting new applications for the CFI-I program effective after June 30, 2026. Individuals who submitted applications on or before this date will be given the standard 12-month period to complete all certification requirements."

NFPA directs new candidates to the **Certified First Responder Inspector (CFRI)** or the new **Certified Fire Inspector (CFI)** — the NFPA 1030 (2024)-based successor (72 questions / 3 hours per the CFI Program Overview 2025). The CFI-I Learning Path stays available until June 30, 2027. This matches the catalog's standing warning ("NFPA is mid-transition 1031→1030; re-verify each title at build time") and the market signal already on file (Virtual Fire Academy re-based its CFI-I course to NFPA 1030).

**Implication for the Coordinator/Eric (not decided here):** the CFI-I desk's sellable audience is now candidates already in the pipeline finishing under the 1031 program, plus a future re-base decision (CFI / NFPA 1030) for the pack. The "Book your exam" block built today states the closure plainly and routes readers correctly — it does not pretend new CFI-I bookings exist.

Source: https://www.nfpa.org/for-professionals/certification/cfi-i

---

## Phase 1 — Verified fact table (official sources only, checked Oct 17, 2026)

| Cert | Official route (what the candidate actually does) | Fee — official source only | Test-day / ID basics (official) | Official links used in the UI |
|---|---|---|---|---|
| **ICC Fire Inspector I (Exam 66)** | Create a free myICC account → buy Exam 66 (purchase gives **1 year** to schedule/reschedule) → schedule at a Pearson VUE test center or online via ICC PRONTO → sit the exam (60 Q, open book, 2021 IFC/IBC). No prerequisite certification. | **UNSTATED — deliberately.** No current official ICC page stating the Exam 66 price could be rendered in this pass (the ICC store/catalog listings are JS-driven; the only ICC fee figures found were stale — 2009 bulletin $205). The brief's rule applies: verify from ICC or leave unstated. It is left unstated in the UI. | Legal first/last name on the exam record must exactly match a government-issued photo ID shown to the proctor (ICC "Before the Exam" page). Open book: approved printed references. | https://my.iccsafe.org · https://www.pearsonvue.com/icc · https://www.iccsafe.org/certification-exam-catalog/ |
| **ICC Fire Inspector II (Exam 67)** | Hold the prerequisite (current Fire Inspector I cert) → buy Exam 67 in myICC / ICC Store → schedule at Pearson VUE or via ICC PRONTO (1 year to schedule) → sit the exam (50 Q, 2 hrs, open book, scaled 75, 2021 IFC/IBC + IFSTA). | **$320 — VERIFIED** on the official ICC Store product page ("67 - Fire Inspector II … $320.00", 50 questions, 2:00 duration). | Same ICC ID rule as Exam 66 (legal name matches government photo ID exactly). Bring printed references. | https://shop.iccsafe.org/fire-inspector-ii.html · https://www.pearsonvue.com/icc |
| **NFPA CFI-I** | **Not a simple booking — and no longer open to new applicants (after June 30, 2026).** For candidates already accepted: application/program managed in NFPA's Certification Management System (CMS) → proctored computer-based exam (100 Q, 4 hrs, open book, in-person centers worldwide; eligibility = HS diploma/equivalent) → 17-activity practicum (4 Administration + 13 Field Inspection, from the Practicum Workbook) — exam + practicum inside **12 months** of application approval. | **Initial fee NOT printed** — the current official CFI-I page lists only Retest **$249** and Recertification **$225** (the $249 retest figure is used in the block). No initial-application fee is officially listed for a program closed to new applicants. | Exam is proctored, open book, printed references only (official print versions per the Program Overview). | https://www.nfpa.org/for-professionals/certification/cfi-i · CMS: https://onlinecertification.nfpa.org/nfpassa |
| **NREMT EMT** | Complete a state-approved EMT course (program director verifies completion; course valid 2 years) → create account + submit application at nremt.org → ATT posts to the account within **1–2 business days** of a complete application → schedule at Pearson VUE and test within the **90-day** ATT window (lapse = ATT + fee forfeited). CAT, 70–120 items, 2 hrs. Passing earns National Registry certification; the state license to practice is a separate step. | **$104 per attempt — VERIFIED on nremt.org** (EMT Candidate Handbook, Certification Process: "The EMT application fee is $104. The fee is charged for each examination attempt."). **This resolves the register's $104 vs $110 conflict: $104 is correct; $110 appears in no official NREMT source found.** | The ATT letter itself lists the ID the test center requires; the account name must match the government-issued photo ID. | https://www.nremt.org · https://www.pearsonvue.com/nremt |
| **Firefighter I** | **No national booking exists.** Certification is issued through the candidate's academy / state fire training system (state fire marshal / state fire academy): enroll in an approved academy, college program, or hiring process → train to NFPA 1010 Ch. 6 JPRs → written + skills testing scheduled by the academy/state → certification recorded via the state and its IFSAC / Pro Board accreditation. Dates/fees/retakes are local. | None — no national fee exists to state. | Set locally by the academy/state. | **None — deliberately no link.** The block says exactly why. |
| **Firefighter II** | Same channel as FF-I, one rung up: NFPA 1010 Ch. 7 JPRs, after FF-I, scheduled and recorded by the academy/state system. | None. | Set locally. | **None — deliberately no link.** |

### Sources read for Phase 1
- ICC "Before the Exam" (registration tips: myICC purchase, pay-before-schedule, 1-year window, legal-name ID rule): https://www.iccsafe.org/professional-development/assessment-center/before-the-exam/
- ICC Exam Catalog (official outlines/references): https://www.iccsafe.org/certification-exam-catalog/
- ICC Store, Exam 67 product page ($320 / 50 Q / 2:00): https://shop.iccsafe.org/fire-inspector-ii.html
- ICC Examination Information Bulletins (Pearson VUE scheduling at pearsonvue.com/icc; PRONTO portal): iccsafe.org bulletin PDFs
- NFPA CFI-I page (closure notice, retest $249 / recert $225, reference sets): https://www.nfpa.org/for-professionals/certification/cfi-i
- NFPA CFI-I Program Overview 2025 (application via CMS, exam specs, 17-activity practicum, 12-month window): nfpa.org PDF (CFI-I Program Overview)
- NREMT EMT Candidate Handbook — Introduction + Certification Process ($104 fee, ATT 1–2 business days, 90-day ATT, scheduling): https://nremt.org/Handbooks/EMT/Overview and https://nremt.org/Handbooks/EMT/Certification-Process

### Adjacent flag for the Coordinator (not fixed here — SME/Coordinator call)
The existing FI-I page copy (facts strip, "The exam" card, about text in `gen_certs.py`) asserts "2 hours" for Exam 66. The Desk's own UNVERIFIED register lists the Exam 66 **time limit** as unverified, and in this pass the only official ICC duration found for Exam 66 was the **2009** bulletin (2 hrs). The current catalog entry could not be rendered to confirm. Recommend a 30-second check of the live Exam Catalog entry for Exam 66: if it shows 2:00, the register row closes and the copy stands; if not, soften the strip/card. (My new block deliberately omits the Exam 66 duration.)

---

## Phase 2 — What was built

### Static site — `~/workspace/tmp-build/gen_certs.py` (generator source; baked on the Coordinator's next pipeline run)
- New `BOOK` data block (per-cert lead, steps, official button, note) + `book_html()` builder + `__BOOKSECTION__` slot in the page template, placed **immediately after the About section** (facts strip → About → **Book your exam** → QOTD → game → sample → products).
- Per cert:
  - **FI-II:** prerequisite → buy ($320 stated) → schedule (Pearson VUE link / PRONTO) → test-day ID + printed refs; button → ICC Store Exam 67 page; note carries the honest retake math ("the retake costs the same $320 again").
  - **FI-I:** no-prerequisite → buy in myICC (1-year window; **no fee printed**) → schedule → ID + books; button → myICC; note links the official Exam Catalog for the outline/references.
  - **CFI-I:** closure stated in step 1 with the June 30, 2026 date; CMS route for in-program candidates; exam + practicum facts; NFPA's own pointer to CFI (1030) / CFRI for new candidates; button → NFPA's CFI-I page; note states the bank matches the published CFI-I blueprint and the official $249 retest.
  - **EMT:** course + director verification → apply ($104 per attempt stated) → ATT in 1–2 business days → schedule within 90 days (forfeiture warning); button → nremt.org; Pearson VUE link in steps; note covers ATT-letter ID + certification ≠ state license.
  - **FF-I / FF-II:** no button, no invented link — the block states plainly that no national booking exists and walks the academy/state route (enroll → train to NFPA 1010 Ch. 6 / Ch. 7 → academy/state-scheduled written + skills testing → state/IFSAC/Pro Board record; training officer for dates).
- Validated by dry render to /tmp: all six pages generate, exactly one "Book your exam" section each, section open/close balanced (9/9), only the verified URLs above appear, zero ⚠️ VERIFY leakage.

### Static app — `files/app/demo.html` (source file; copied into views by the pipeline)
- New `<section id="bookexam">` — "🗓️ Book the real exam" — placed **immediately after the sample-diagnostic section** (the app's per-cert surface), six compact cards in cert order (ff1, emt, ff2, fi1, fi2, cfi) mirroring the site blocks: same routes, same verified fees ($104 EMT, $320 Exam 67, CFI-I closure), official buttons where a route exists, none for FF-I/II.
- Sanity checks after edit: section balance 10/10, exactly one h1 on the page, no VERIFY leakage.

### NOT done (by design)
- `build_all.py` not run; site `.html` files in the tree do not yet contain the sections (they bake when the Coordinator runs the pipeline with the updated generator). The app `demo.html` contains its section now.
- No prices, discounts, or product data touched. No "guaranteed" language anywhere.

---

## Webapp parity note (Webapp Lead's lane — `webapp/` untouched here)
The Next.js cert pages (`/cert/[slug]`) need the same "Book your exam" block per cert, driven by the same verified facts:
- Add per-cert booking data alongside the cert definitions (lead, steps, official link, fee only where verified above).
- FI-I: **no fee, no duration claim** until the Exam 66 catalog check closes.
- CFI-I: the closure notice is the lead fact — do not ship a "book CFI-I" CTA without it; link to NFPA's CFI-I page.
- FF-I/FF-II: render the no-national-booking explanation with **no external CTA**.
- Links (exact, verified): my.iccsafe.org · pearsonvue.com/icc · shop.iccsafe.org/fire-inspector-ii.html · iccsafe.org/certification-exam-catalog/ · nfpa.org/for-professionals/certification/cfi-i · nremt.org · pearsonvue.com/nremt.

## Open / uncertain
1. **Exam 66 fee + duration** — still unverified from a current renderable ICC page (store/catalog are JS-driven). Fee left unstated in the UI per the brief; duration flag on pre-existing copy noted above for the Coordinator.
2. **CFI-I desk strategy** — the closure is a product-line fact (audience = in-pipeline candidates; possible CFI/1030 re-base). Flagged for Eric/Coordinator; the UI copy built today is accurate under either decision.
3. PRONTO availability is stated generally ("take it online through ICC PRONTO") from ICC's own bulletin language; per-exam PRONTO eligibility is confirmed by ICC at purchase time in myICC.
