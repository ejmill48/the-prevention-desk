# New Team Drift Sweep — Phase 1: Drift + Compliance — October 17, 2026

**Auditor:** fresh outside reviewer (no prior work on this project). **Method:** grep censuses + direct reads of the actual content files (banks, sidecars, webapp JSON), checked against the project's own source documents (`files/Catalog Roadmap.md` incl. its §5 UNVERIFIED register; `files/Proof Plan - Why They Buy - 2026-10-17.md` §3E claims calendar; `hidden_files/NFPA CFI Transition Verification - 2026-10-17.md`) and, where a program fact was checkable, official sources fetched today (ICC Store product/study-guide pages; NFPA facts taken from the Oct 17 verification memo, which quotes NFPA's live pages verbatim). **Nothing was edited.** In-flight fixes were landing during the sweep (file timestamps: `files/site/cfi.html` 19:17, `files/site/index.html` + `files/site/products.html` 19:24; `webapp/lib/certs.ts` untouched since 16:17) — findings are stated against what the files contained at audit time, with "possibly being fixed" flags where a file was visibly mid-edit.

**Headline answer:** YES — the CFI drift has siblings. The same failure pattern (a name or program fact printed with more confidence than the underlying program supports) appears in at least four other places: a gated EMT bank claim live before its gate, an invented ICC→CFI-I prerequisite in the FAQ, an unverified Exam 66 duration printed as fact on three surfaces, and an IFSTA edition split where the Desk's own documents disagree about which book is on the ICC shelf. Details below, ranked by customer harm.

---

## CRITICAL

### F1 — The CFI name-vs-content drift is live at the point of sale, on all three surfaces
- **As printed:**
  - `files/site/products.html:34` — track card titled **"NFPA Certified Fire Inspector — CFI-I"** stating "100 questions · 4 hours · open book · plus a 17-activity practicum… Blueprint: administration 25% · systems 30% · hazardous materials 15% · occupancy & life safety 30%", with buttons "Buy the NFPA Certified Fire Inspector Guide — $59" / "…Exam System — $99".
  - `files/site/buy.html` (ITEMS data) — `"cfi-guide": {"name": "NFPA Certified Fire Inspector Study Guide + Flashcards"…}`, `"cfi-system": {"name": "NFPA Certified Fire Inspector Exam System"…}` (also `cfi-system-upgrade`).
  - `webapp/lib/certs.ts:75` — `name: "NFPA Certified Fire Inspector (CFI-I)"`, with `examFacts` (100 questions · 4 hours · NFPA 1031 Ch. 4 basis) and a blurb inviting candidates to the credential; product names in `webapp/lib/products.ts:24/39/55` are generated from this name, so the hybrid name propagates into the webapp catalog and checkout.
  - `files/app/pricing.html:71` — ladder Rung 6: "📏 NFPA Certified Fire Inspector — CFI-I — NFPA's own inspector certification, practicum included."
  - `files/site/cfi.html` — title "NFPA Certified Fire Inspector", meta description "The NFPA track — 100 questions, a hands-on practicum…", facts strip "NFPA CFI-I · 100 questions · 4 hours · Open book", Course JSON-LD repeating the CFI-I specs, and About copy ending "If your employer or AHJ names NFPA instead of ICC, **this is your desk**."
- **The truth (source):** NFPA stopped accepting new CFI-I applications after **June 30, 2026** (NFPA CFI-I program page, quoted verbatim in the Oct 17 verification memo §1). The live credential for a new candidate is the **NFPA Certified Fire Inspector (CFI)** under NFPA 1030 (2024) Ch. 7 — 72 Q / 3 hrs / blueprint 24-5-55-16 / IFSTA 9th — a different exam from the CFI-I-blueprint content (1031 Ch. 4, 100 Q / 4 hrs, IFSTA 8th) this desk actually sells. Only pipeline candidates (applied ≤ Jun 30, 2026) and their retesters can still sit CFI-I, and that audience ends ~June 30, 2027.
- **Harm:** a new candidate who buys "NFPA Certified Fire Inspector" prep today is buying preparation for an exam NFPA will not let them apply for, under the name of a different exam they could apply for. This is the exact defect Eric found, still standing at the buy decision.
- **Partial-fix status:** the static `cfi.html` gained an honest closure disclosure — but only inside the "Book your exam" block mid-page ("NFPA stopped accepting new CFI-I applications after June 30, 2026… NFPA now points new candidates to the Certified Fire Inspector (CFI, built on NFPA 1030) or the CFRI"). Title, meta, JSON-LD, facts strip, About, product cards, and every other surface above remain unscoped at audit time. **Possibly being fixed** (the CFI identity fix was mid-flight).
- **Fix:** per the verification memo §4.3/§4.4 — pipeline-scope banner at the buy decision on `cfi.html`, `buy.html` cfi items, `products.html` card, app pricing, and webapp cert/products data; rename the desk's products so CFI-I content is labeled CFI-I and never wears the unqualified CFI name; re-scope or remove the CFI-I spec block from meta/JSON-LD/strip until the CFI (1030) bank ships.

---

## HIGH

### F2 — Gated EMT bank claim is live before its gate (claims-calendar violation)
- **As printed:** `files/site/emt.html:27` — "Every question is **written to the current NREMT test plan** and reviewed by an instructor who taught EMT students for 14 years…"; `files/app/data.js:13` — EMT track blurb: "Scenario-based practice for the EMT cognitive exam, **built on the current NREMT test plan** — scene size-up, primary and secondary assessment, treatment and transport, and operations."
- **The truth (source):** the Proof Plan §3E claims calendar unlocks the bank-level claim "Built on the current NREMT test plan (launched April 7, 2025)" **only at "EMT — 59 assembled"**, i.e., after Eric approves Assembly A and the 9 remap drafts integrate (§3C marks the equivalent evidence line "⚠️ GATED, NOT LIVE COPY… This line does not publish until Eric approves Assembly A"). Assembly A is **not approved**; the live bank is the original 50, re-bucketed by label, with Scene Size-Up & Safety at **2 of 50 (4%)** against the current plan's published 15–19% band — the bank is not yet inside every band, which is precisely what Assembly A fixes.
- **Fix:** until the Assembly A approval is recorded, replace both sentences with the permitted exam-description form (the copy may describe the *exam's* current domains — a fact about NREMT — but must not claim the *bank* is written/built to the plan). The app sentence was reportedly introduced as "the truthful current-test-plan claim" in the App Excellence round; the Desk's own claims calendar disagrees, and the calendar governs.

### F3 — FAQ and the ICC-vs-NFPA explainer route new candidates into closed programs — and the FAQ invents a prerequisite
- **As printed:**
  - `files/site/faq.html:13` (FAQPage JSON-LD) and `:24–25` (visible cards) — "NFPA's CFI-I/CFI-II add eligibility requirements and a hands-on practicum. Check your job posting or your AHJ's requirements — then study for that exact exam."; "NFPA's CFI-I written exam is 100 questions in 4 hours… followed by a practicum."; and in "Which exam should I take first?": Fire Inspector I "is the prerequisite rung for Inspector II on the ICC side **and for CFI-I**" [as carried in the FAQ data].
  - `files/app/library.html:95–96` — the same two FAQ cards, mirrored.
  - `files/ICC vs NFPA Fire Inspector - Explainer.md:11,19,21,28,37,45–46` — the flagship lead magnet presents CFI-I/CFI-II as NFPA's live inspector track throughout, advises "NFPA 1/101 country → CFI-I" for new prevention careers, and describes an ICC FI-I → CFI-II "bridge" — with no closure and no CFI/CFRI successor anywhere in the document.
- **The truth (sources):** CFI-I requires only a high-school diploma (verification memo §1.1; roadmap §1) — **ICC Fire Inspector I is not a prerequisite for CFI-I in any form**; the real bridge is that NFPA accepts an accredited agency's Fire Inspector I certification as the prerequisite for **CFI-II** (roadmap/explainer line 39 states that correctly — the FAQ garbles it onto the wrong rung). And both CFI-I and CFI-II closed to new applicants June 30, 2026; the successor routing is CFI / CFRI (NFPA 1030).
- **Fix:** rewrite the FAQ answers and the explainer's NFPA sections: CFI-I/CFI-II described as closed-to-new-applicants pipeline programs; new-candidate routing to CFI (1030) and CFRI; delete or correct the "prerequisite… for CFI-I" clause (the accurate statement is the CFI-II bridge). The JSON-LD must be regenerated with the visible text — search engines surface the structured copy independently.

### F4 — Fire Inspector II is still crowned "flagship" on the FI-II page and across the webapp
- **As printed:** `webapp/lib/certs.ts:45` — FI-II blurb: "**The flagship desk.** Exam 67 is where working inspectors separate themselves…"; `webapp/lib/products.ts:84` — Guides Bundle blurb: "The prerequisite and **the flagship**, one price."; `files/site/fi2.html:3,5,22` — meta description, og:description, and page lede all open "**The flagship desk** — the senior inspector exam, on the 2021 IFC/IBC."
- **The truth (source):** Eric's emphasis ruling (Oct 17, ~12:20 PM): "Dont make inspector 2 the highlight of it all. The main ones are Firefighter 1. NREMT-EMT. Then there is ICC fire inspector 1. ICC Fire Inspector 2. NFPA Certified Fire Inspector."
- **Status:** the static home and products pages were re-weighted during the sweep (home now leads with "The two front doors" — FF-I + EMT; `files/site/index.html`, edited 19:24) — **possibly being fixed** — but the FI-II page's own meta/hero and the webapp data (untouched since 16:17) still carry the crowning language.
- **Fix:** purge "flagship" for FI-II everywhere customer-facing (census target: 0), including meta/OG text; webapp parity via the Webapp Lead.

---

## MODERATE

### F5 — Exam 66's "2 hours" is printed as fact on three surfaces; the Desk's own register calls the duration UNVERIFIED
- **As printed:** `files/site/fi1.html:13` (Course JSON-LD: "60 questions; 2 hours"), `:23` (facts strip: "2 hours · Open book"), `:27` ("60 questions in 2 hours, open book…"); `files/site/products.html:34` (FI-I card: "60 questions · 2 hours · open book"); `webapp/lib/certs.ts:62` (fi1 examFacts: "2 hours").
- **The truth (source):** `files/Catalog Roadmap.md` §1/§5 — Exam 66: "60 Q ✓; **time UNVERIFIED**"; the only support on file is a 2009-era bulletin (per the Oct 17 exam-scheduling build report, which deliberately left the duration unstated). Question count (60) and open-book are verified; the fee is correctly omitted everywhere (checked — no surface prints an Exam 66 fee ✓).
- **Fix:** either verify the duration from a current official ICC source (Exam Catalog UI at the sitting) or drop "2 hours" from the FI-I facts everywhere it prints. Do not let the JSON-LD keep a figure the visible copy drops, or vice versa.

### F6 — "CFI-I and CFI-II programs still run on NFPA 1031" — a program-status statement that omits the closure
- **As printed:** `files/site/updates.html:23` and `files/app/library.html:87` — October 2026 update card: "The CFI-I and CFI-II programs **still run on NFPA 1031 (2014)** per NFPA's current program overviews… Confirm the edition before you buy any study material — including ours."
- **The truth:** the 1031 basis is correct; the material fact for a buyer is that the programs **closed to new applications on June 30, 2026** — "still run on" reads as "still open." The card advises edition-checking while the desk's own CFI shelf (F1) goes unmentioned.
- **Fix:** add the closure + successor sentence to the card on both surfaces, or retire the card in the same edit that lands the F1 banner.

### F7 — "Candidates studying from 2024 materials are working from the wrong edition" — unscoped, and no longer flatly true
- **As printed:** `files/site/updates.html:23` (second card) — "ICC fire inspector exams run on the 2021 codes… Candidates studying from 2018 **or 2024** materials are working from the wrong edition — section numbers moved…"
- **The truth (source):** ICC's own store today sells a **2024 Fire Inspector I – 66 study guide** keyed to the **2024 IFC/IBC + IFSTA 9th Ed.** (shop.iccsafe.org, fetched Oct 17, 2026) alongside the 2021 version — i.e., a 2024-code Exam 66 exists, and for a candidate registered for it, 2024 materials are the *right* edition. The Desk's products are built to the 2021 version (a legitimate, bookable exam version), but no surface acknowledges the 2024 version exists.
- **Fix:** scope the sentence to the 2021 exam version ("for the 2021-code Exam 66/67 this Desk prepares you for…") and add a one-line edition note on the FI-I/FI-II pages telling candidates to match the edition on their ICC exam registration.

### F8 — "10 of the 30 lookup drills" — a drill inventory that does not exist
- **As printed:** `files/site/products.html:23` and `files/app/pricing.html:21` — Members' Starters card: "Desk List members unlock the starter library: **10 of the 30 lookup drills**, the tab system with one worked chapter… **Deliberately partial** — the complete versions are products, not membership perks."
- **The truth:** no 30-drill inventory exists anywhere in the build; the only timed-lookup inventory is Lookup Racer (10 rounds). The sentence promises members 10 of a 30-item set that was never built, and implies a complete 30-drill product exists behind it. (The incumbent team knows: a replacement wording was drafted as patch P-3 in the App Excellence round — it has not landed in the files.)
- **Fix:** apply the drafted truthful wording (e.g., "the first 10 timed lookup drills (the complete drill pack ships inside the Study Guide)") to both cards in the same build.

### F9 — IFSTA edition split: the Desk prints two different editions for the ICC inspector shelf
- **As printed:** FI-I bank citations read "IFSTA, Fire Inspection and Code Enforcement, **9th ed.**" (`files/site/fi1-pack.html:53,64,76`; `files/app/diagdata.js:620,633,646`; the sample data on `fi1.html`); the new Exam Room Kit's "exact-edition materials list" specifies "2021 IFC, 2021 IBC, IFSTA Fire Inspection and Code Enforcement, **9th ed.**" for Exam 67 (`files/site/products.html:31`; `files/app/data.js:30`).
- **The truth (sources):** the Desk's verified register (`Catalog Roadmap.md:19`) records the Exam 66 reference as IFSTA **8th ed.** ✓ (ICC Test Academy), and ICC's 2021 FI-I study-guide page (fetched today) lists **8th Ed.** — while ICC's 2021 FI-II study-guide page lists **9th Ed.** in its publications list yet says "8th Ed." in its own objectives text. ICC contradicts itself; the Desk currently prints 9th in places its own register contradicts (Exam 66 citations) without noting the ambiguity anywhere.
- **Fix:** pick one sourced edition statement per exam (Exam 66 → 8th per ICC's FI-I materials + the register; Exam 67 → state the edition with its source, or omit the edition from the Kit list until the Exam Catalog entry is read directly), and align bank citations, the Kit list, and the register to it. A buyer who purchases the "exact-edition" book the Kit names and finds a different edition in ICC's exam room has a refund-grade complaint — the Kit's entire pitch is exactness.

### F10 — The app bundle ships an internal pitch page claiming a pass that hasn't happened
- **As printed:** `files/app/pitch.html:81` — "Each new title is authored along the founder's own certification path (ICC II → CFPS → PMP track) — **'passed it with this system' is a claim competitors can't copy**." The same page prints internal strategy (wave plans, CFPS $79/$119 premium tier, market analysis).
- **The truth:** Eric has not taken Exam 67 — he is in the study phase (the Desk's own prerequisite file records that Exam 67 is not yet booked, pending the CFI/IFSAC reciprocity determination). "Passed it with this system" is a *future* brand line (it appears as an aspiration in the Catalog Roadmap §2), not a fact, and pitch.html ships inside the distributed app artifact where any customer can open it.
- **Fix:** remove pitch.html from the shipped app bundle (keep it in the workspace as an internal doc), or strip the pass claim and all pricing/strategy content from the shipped copy.

---

## LOW

### F11 — Dead link: the Exam Room Kit's detail page doesn't exist yet
- **As printed:** `files/site/products.html:31` — "See everything inside the Kit →" links to `kit-fi2.html`; no such file exists in `files/site/` at audit time. Generator support exists (`~/workspace/tmp-build/buy_gen.py` references the Kit page and its affiliate disclosure), so this is **possibly in-flight** — verify the file exists after the integration build, and crawl for any sibling Kit links (app library.html:40 carries a Kit shelf card).

### F12 — Hybrid CFI naming inside member content
- **As printed:** `files/site/games.html:57` — game titled "📏 **NFPA CFI** — Which Standard?" over copy "The **CFI-I** reference shelf: match the job to the NFPA standard…"; `files/app/data.js` cfi track rationales likewise frame content as "the CFI-I blueprint" under the CFI desk (e.g., the NFPA 1 rationale). Same family as F1, lower harm (no purchase decision attached), but the QOTD pool and flashcards inherit the bank's CFI-I scoping until the re-base.
- **Fix:** title member content for the program the content actually serves (CFI-I, pipeline-scoped) in the same pass as F1.

### F13 — "Rehearse the adaptive rhythm" blurs the fixed-mock / CAT line the claims calendar guards
- **As printed:** `files/site/emt.html:27` — the Exam System lets you "rehearse the adaptive rhythm: question, decision, move on"; `files/site/index.html:52` — EMT Exam System card: "rehearsing the adaptive exam's rhythm."
- **The truth:** the Desk's Exam System is a fixed, timed 50-question exam; it does not adapt. §3E forbids adaptive/CAT claims for our product at every current bank state ("a long fixed mock is not a CAT, and the copy must never blur that line"). The sentences describe rehearsing the *real exam's* rhythm rather than claiming our engine adapts — defensible, but one skim away from the forbidden reading.
- **Fix:** tighten to name the mechanism honestly ("timed practice at exam pace — the real CAT adapts; this builds the decision rhythm it demands") or drop "adaptive" from product sentences; keep "adaptive" only where it describes NREMT's exam.

### F14 — DRAFT masters sit in the deployable site folder carrying unshipped-bank language
- **As printed:** `files/site/emt-pack.html:136` — heading "WAVE 1 DRAFTS — Expansion toward a **100-question bank** — FOR ERIC'S REVIEW", with 50 unreviewed draft questions (incl. 10 TEI pilots) rendered below it; the other `*-pack.html` masters similarly embed draft sections behind DRAFT banners.
- **The truth:** the banners are honest and the S9 decision (exclude DRAFT masters from the launch deploy) is recorded as *recommended* — but at audit time the files sit in `files/site/` indistinguishably from shippable pages. If the exclusion lapses, draft counts and TEI content ship as if live.
- **Fix:** execute S9 at the deploy step (exclude or move the masters out of the deploy root) and add the exclusion to the go-live checklist as a checked item, not a recommendation.

---

## Checked and CLEARED (census-verified, no finding)

- **Identity leaks:** zero hits for the owner's personal name, street address, city-of-residence address strings, or employer name across site, app, and webapp source (case-sensitive and case-insensitive passes). Public contact remains the business email only.
- **EMT credential claims:** zero instances of "currently certified EMT" or equivalent anywhere; the instructor-reviewer framing ("taught EMT students for 14 years") is used consistently.
- **Outcome claims:** zero pass rates, zero "guaranteed pass" promises (every "guarantee" hit is a negation — "No guaranteed-pass promises"), zero review counts/averages/star ratings.
- **Bank counts:** webapp JSON census — cfi/emt/ff1/ff2/fi1/fi2 = 50 each, fi2-timed = 50; every printed "50-question bank" matches; the webapp hero "350 original questions" is true as the total corpus (300 cert-bank + 50 timed, zero stem overlap per the earlier census). No 120-question mock claim; no TEI/CAT product claims outside the DRAFT masters.
- **Verified program facts that ARE printed correctly:** Exam 67 — $320 fee, 50 Q, 2 hrs, scaled-75 pass (re-verified today on ICC's store page); NREMT CAT 70–120 items / 95%-confidence stop / 2-hour limit; EMT voucher $104 (consistent with NREMT's Candidate Handbook); FF-I/FF-II presented as NFPA 1010 Ch. 6 / Ch. 7 JPR prep with AHJ-set exams (no invented national booking); Exam 66 fee omitted everywhere (correctly, while unverified).
- **Roster order:** cert order ff1 → emt → ff2 → fi1 → fi2 → cfi holds on the site products page, the app, and `webapp/lib/certs.ts:25` CERT_ORDER; desk names on the site cert bar use Eric's exact forms ("ICC Fire Inspector I/II", "NFPA Certified Fire Inspector"); the static home page now leads with FF-I + EMT ("The two front doors").

## Severity count
**Critical 1 · High 3 · Moderate 6 · Low 4 — 14 findings.**

*End of Phase 1 sweep. No files were edited by the auditor.*
