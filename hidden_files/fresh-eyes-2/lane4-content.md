# Lane 4 — Content / Accuracy / Claims — Fresh-Eyes Audit (AUDIT ONLY, nothing fixed)

**Date:** Mon Oct 19, 2026 · **HEAD:** e059354 · **Live preview checked:** https://the-prevention-desk.vercel.app (home, /cert/fi1, /cert/fi2, /cert/cfi, /cert/emt fetched as page text)
**Surfaces censused:** `files/site/`, `files/app/`, `webapp/app/`, `webapp/components/`, `webapp/lib/` (270 source files; data-dump files excluded from prose census where noted, counted separately). Method: full-text census scripts + targeted reads + live-page spot-checks. No fixes made.

## Verdict counts

| Severity | Count |
|---|---|
| S1 | **0** |
| S2 | **1** (2 placements) |
| S3 | **2** |
| S4 | **5** |

---

## S2 findings

### S2-1 — "the full 50-question bank per exam" contradicts the 150-question FF-I and EMT banks
- `files/site/games.html:83` — *"These trainers sample the same material as the paid products. The complete package — **the full 50-question bank per exam**, timed runs with weak-spot scoring, chapter teaching, tab maps, and flashcards — lives in the Study Guides and Exam Systems."*
- `files/app/demo.html:112` — same sentence, verbatim: *"…The complete package — **the full 50-question bank per exam**, timed runs…"*
- Why it is wrong: the governing counts are FF-I **150** and EMT **150** (verified in the bank JSON, §2 below, and printed correctly on the FF-I/EMT cert pages, products pages, and the live homepage). A blanket "50-question bank **per exam**" tells an FF-I or EMT buyer the paid bank is one-third of its real size. The sentence is generic (not scoped to the inspector desks), so it contradicts the record on its face. No equivalent line exists in the webapp tree (census-clean there).

## S3 findings

### S3-1 — Exam 66's fee ($320) and duration (2:00) appear NOWHERE estate-wide
- Governing record: ICC Exam 66 FI-I = **$320 / 60Q / 2:00 / open book**.
- What pages actually print for Exam 66 — facts strip, `files/site/fi1.html:23` and live `/cert/fi1` L5, and `webapp/lib/certs.ts` `fi1.examFacts`: *"ICC Exam 66 · 60 questions · Open book · 2021 IFC / IBC + IFSTA…"* — 60Q and open book are correct; **fee and duration are absent**. The Book-Exam sections (static fi1.html:201-202; live /cert/fi1 L199-215; `webapp/components/BookExam.tsx` `fi1` block) walk through buying Exam 66 without ever naming its price. The FAQ fee answer names only Exam 67: *"ICC's Exam 67 (Fire Inspector II) fee is $320. Fees for other ICC and NFPA exams change…"* (`files/site/faq.html:27`).
- This is a deliberate, documented house rule, not a typo — `webapp/components/BookExam.tsx` header: *"fees print only where officially verified (Exam 67 $320, EMT $104 per attempt, CFI $499, CFI-I retest $249); **Exam 66 carries NO fee and NO duration**"*. That internal rule conflicts with this audit's governing record, which asserts both values. Either the governing record or the house rule is wrong; as censused, every other exam on the Desk prints its fee and duration (Exam 67: $320/2 hrs; CFI: $499/3 hrs; EMT: $104/attempt) and Exam 66 alone is blank — an inconsistency a buyer will read as a gap. **No page states a wrong fee/duration for Exam 66; this is omission, not contradiction.**

### S3-2 — Exam 66 blueprint split (18-48-17-17) is never printed on any FI-I surface
- No FI-I surface (static fi1.html, app demo/library, webapp cert page, products) states the blueprint percentages. The only blueprint language is `certs.ts` sampleNote: *"15 free questions drawn from the 50-question Inspector I bank, **weighted to the Exam 66 blueprint**"* — the split itself is nowhere.
- The bank itself does honor it: FI-I bank domain counts (JSON + printed live at /cert/fi1 L22-36) are Administration **9**, General Provisions **24**, Occupancies **9**, Regulated Materials **8** of 50 = **18% / 48% / 18% / 16%** — the nearest integer allocation of 18-48-17-17 at n=50 (17% of 50 = 8.5; the 9/8 split is forced rounding, ±1 question). So the underlying claim is true; the governing percentages are simply not stated for the reader to check.

## S4 findings / observations

### S4-1 — Bare first name "Eric" ships in customer-delivered source (comments + one data file); full name is zero
- **"Eric Miller": ZERO hits** across all censused surfaces, including comments (clean — see §4).
- Bare "Eric" appears only in non-rendered places: code comments in the six static cert pages (e.g. `files/site/fi1.html:146` JS comment *"…the invitation is the end screen's final element, **in Eric's words**"* — same comment in ff1/ff2/fi2/cfi/emt.html), `files/app/app.js` (3 comments), and ~25 webapp component/lib comments (e.g. `webapp/components/EditionTab.tsx:14`, `webapp/lib/products.ts:5-13`). None of these render as page text.
- Addendum (late grep return): the same first-name pattern also lives in Practicals provenance/source strings inside data payloads — `webapp/lib/practicals-data.ts` (in census scope) and its mirrors `files/site/practicals-data.js`, `files/app/data.js` (data-dump files excluded from the prose census), e.g. *"PR-3 draft, Eric's accuracy pass Oct 18, 2026"*, *"…step 5 evacuate-vs-shelter phrasing is Eric-approved Desk teaching judgment, F-7"*. These strings sit in the `source`/`provenance` fields of skill sheets; whether the current UI renders the full provenance text was not separately verified — if it does, the first name is customer-visible in the Practicals sheets (still never the full name). Same S4 grade; widens the S4-1 footprint from comments-only to comments + provenance data.
- Closest to the line: `webapp/lib/reviewed.ts` `BANK_REVIEWS` event strings are declared *"member-facing"* in that file's interface, e.g. emt/ff1: *"**Eric's accuracy pass** — the full Wave 2 bank approved as drafted…"*, fi2: *"…integrated under **Eric's** delegation"*. Verified: the only current renderer, `webapp/components/LibraryClient.tsx:198-216`, prints **only the date** (*"Question bank last reviewed Oct 17, 2026."*) — the event strings do not reach the page today. They ship inside the JS bundle / data layer, so the first name is one renderer change away from customer-facing. Flagged, not counted as a name-law breach (the law as given is "Eric Miller" = zero, which holds).

### S4-2 — Stale internal comment in the governing webapp cert data
- `webapp/lib/certs.ts` (~line 24), comment on `bankSize`: *"Live bank size (Packet Integration, Oct 17, 2026): **ff1 100, emt 90**, the other four desks 50."* The data values directly below are correct (ff1 150, emt 150, others 50) and all printed copy reads the data, not the comment. Comment-only staleness; no customer exposure. Noted because this file is the copy source of truth and the comment contradicts §2 counts.

### S4-3 — CFI QOTD label contradicts its own header comment
- `webapp/lib/certs.ts` cfi: comment says the desk *"labels its daily question by the current program: 'NFPA CFI · NFPA 1030'"*, but the value is `qotdLabel: "NFPA CFI-I · NFPA 1031"`. The printed label (CFI-I / 1031) is arguably the honest one — the bank is the legacy CFI-I bank — but the file's two statements disagree. Internal inconsistency only.

### S4-4 — Edition-tab 2024 notice: substance present, the literal "carried from 2021" wording is not
- All three trees carry the tab [2021 | 2024] and, on the 2024 side, the Delta Brief + standing notice (verified in source and in the component render; the static/app copies are byte-identical in wording):
  - `webapp/components/EditionTab.tsx` `DELTA_BRIEF.carried`: *"We walked all 50 items in this bank against the 2024 codes. **48 of 50 verified identical** — same facts, same keys."* plus the two moved citations named, plus *"What 2024 adds — new material this bank doesn't teach yet: …"*
  - `EDITION_2024_NOTICE` (also `files/app/app.js` `PDEdition.NOTICE_2024`, static fi1.html panel): *"2024-specific study material lands in the first post-launch wave — until then, this tab teaches the verified-identical core and names what's coming."*
- No page claims a full/complete 2024 bank exists (census: zero such claims; the 2021 line's *"This is the full desk: the complete bank, fully taught"* is scoped to the 2021 side only). The disclosure is substantively the required notice — same bank, carried, Delta Brief attached — but the words "carried from 2021" never literally print; a reader must infer carriage from "48 of 50 verified identical."

### S4-5 — Two borderline phrasings that stay on the right side of the claims line (recorded, not violations)
- `files/site/faq.html:29` (and JSON-LD twin): *"Do you guarantee I will pass? — No. No honest prep provider can. **What we guarantee is accuracy**: original questions, real citations, blueprints matched to the published exam…"* The word "guarantee" is used, but scoped to accuracy after an explicit no-pass-guarantee. Not a guaranteed-pass claim.
- `files/site/study-plan.html:1` meta description: *"The interactive 8-week study plan for ICC Fire Inspector II (Exam 67): chapters, drills, flashcards, and timed exams **in the order that passes**."* Reads as efficacy shorthand in a meta tag; the page body itself makes no pass promise (its plan copy is blueprint-ordered: General Provisions 36% first). Watch item only.

---

## Section-by-section census results

### §1 — Exam facts
| Fact (governing) | Result |
|---|---|
| Exam 67 FI-II: $320 / 50Q / 2 hrs / open book / scaled pass 75 / prereq FI-I cert | **CLEAN — stated correctly everywhere it appears.** Live /cert/fi2 L7 strip: *"ICC Exam 67 · 50 questions · 2 hours · Open book · Pass: scaled 75 · Exam fee $320"*; prereq stated at L9-10 and in Book-Exam step 1 ("no FI-I, no seat"); `files/site/fi2.html:13,23,26`, `files/site/products.html:28`, `webapp/lib/certs.ts` fi2 — all identical. In-bank check: games.html Exam-67 Sprint item keys *"Exam 67 is passed at a scaled score of: 75"* — correct. |
| Exam 66 FI-I: $320 / 60Q / 2:00 / open book / blueprint 18-48-17-17 | **60Q + open book CLEAN everywhere; fee + duration omitted everywhere (S3-1); blueprint split unprinted, bank allocation matches within rounding (S3-2).** No contradicting value found on any page. |
| NREMT EMT fee $104/attempt | **CLEAN.** `files/site/emt.html:191` *"The EMT application fee is **$104**, charged for each attempt"*; live /cert/emt Book-Exam (via `BookExam.tsx` emt block) identical; voucher copy ($104 voucher portion, non-refundable once revealed) consistent in legal/products/app library. No other EMT fee figure appears. |
| NFPA CFI (1030): 72Q / 3 hrs / $499 / open book | **CLEAN.** Live /cert/cfi L6-8 strip and L186-188; `files/site/cfi.html:13,23,27`; `files/site/products.html:28`; `certs.ts` cfi examFacts — all *"72 questions · 3 hours · Open book · Exam fee $499 · NFPA 1030 (2024)"* + 17-activity practicum (4·2·8·3). |
| Legacy CFI-I: 100Q / 4 hrs, closed to new applications June 30, 2026, pipeline only | **CLEAN — the most carefully fenced copy on the estate.** `files/site/cfi.html`: *"NFPA closed CFI-I to new applications on June 30, 2026. This prep serves candidates already accepted into the program (your 12-month completion window) and retesters"*; shelf label: *"everything sold on this page preps the **closed CFI-I program** — 100 questions, 4 hours, open book — for candidates already accepted into it and for retesters. **None of it preps the current CFI (1030) exam (72 questions, 3 hours)**"*; FAQ carries the same facts twice incl. the CFI-II closure and the dead cross-system bridge. Live /cert/cfi L18, L190-194 identical. The CFI-I practicum split (4 admin + 13 field) is explicitly disambiguated from the 1030 split (4·2·8·3) in both trees. |

### §2 — Counts
**QA pipeline handling (per instructions):** `build_all.py` was **NOT run** — its own header states it *regenerates* baked views, ZIPs and bank JSON (steps 2-10), so running it would dirty the tree. `git status --porcelain` was snapshotted before and after this audit: **identical** except the new `hidden_files/fresh-eyes-2/` directory created for this report. Instead, the corpus-freshness gate was run **standalone** (`node ~/workspace/tmp-build/corpus_freshness.mjs`) — it only reads the bank JSON + corpus and recomputes hashes (read-only), and it is the same gate build_all step 6c runs. **Result, this audit, live run: exit 0 — *"corpus freshness: 550 question chunks verified against the current banks — all bankHash values match, no orphans, no gaps."***

**Bank counts, counted directly from `webapp/data/questions/*.json` (read-only):**

| Bank | Governing | Counted | Citations |
|---|---|---|---|
| FF-I (ff1) | 150 | **150** ✓ | 150/150 carry a citation |
| EMT (emt) | 150 | **150** ✓ | 150/150 |
| FI-I (fi1) | 50 | **50** ✓ | 50/50 |
| FI-II (fi2) | 50 | **50** ✓ | 50/50 |
| FF-II (ff2) | 50 | **50** ✓ | 50/50 |
| CFI-I (cfi) | 50 | **50** ✓ | 50/50 |
| FI-II timed (fi2-timed) | 50 | **50** ✓ | 50/50 (44 code pinpoints + 6 IFSTA-textbook citations for practice/terminology items, per `gate_record.json` — a citation on every item, none fabricated as a code cite) |

Corpus: **550 questions total** (150+150+50+50+50+50+50), **550 question chunks** in `webapp/data/tutor/corpus.json` (623 chunks incl. glossary/doc), **550/550 cited** — matches the live homepage stats (**550** original questions · **100%** answers cited, live home L19-23) and the printed *"a source citation on every question/answer"* claims (about.html, index meta, library). Printed bank-size copy matches the JSON everywhere censused (150-question bank on FF-I/EMT surfaces; 50 on the rest; live cert pages print per-domain counts that sum exactly to the JSON distributions) — **except** the generic games sentence at S2-1. No stale 90/100 bank counts anywhere (census zero).

**Catalog: 37 slugs — VERIFIED by construction.** `webapp/lib/products.ts`: 6 certs × (guide + system + system-upgrade) = 18, + fi2-guide-upgrade = 19, + guides-bundle, systems-bundle, career-track, all-access, fi2-exam-room-kit, ff1-exam-room-kit, emt-voucher-bundle = 26, + byob-2…byob-6 = 31, + plus-3mo/6mo/1yr = 34, + crew-5/crew-10 = 36, + sprint = **37**. The seed SQL (`webapp/supabase/migrations/0002_seed_products.sql`) carries the same 37. No page prints a conflicting catalog count; the printed "all 12 packets" for All-Access = 6 desks × Guide+System, consistent.

### §3 — Claims discipline — **CLEAN-ZERO on all three banned classes**
- **"Guaranteed pass": ZERO.** Every "guarantee*" hit estate-wide is a negation (*"no guaranteed-pass promises"* — site footer on ~50 pages, live footer *"no result is guaranteed"*, webapp one-pager/home) or the FAQ accuracy-scoped sentence at S4-5, or internal tutor-guard code that *blocks* pass predictions (`webapp/lib/tutor/guard.ts`). Money-back / "pass or it's free": **zero**. Pass-rate / "100% pass" / "everyone passes": **zero**. Superlatives ("#1", "best prep", "top-rated", "industry-leading"): **zero**.
- **"The only": no exclusivity claim found.** All customer-copy hits are internal-scope truths: *"PLUS is the only term-based product"* (its own catalog), *"the only reviews you will ever see here come from real buyers and first readers"* (products/pricing — an anti-fabrication pledge), *"the only screen in the room is the exam's"* (kit-fi2, about printed references), anatomy fact *"the only movable bone of the skull"* (lab data). Remaining hits are code comments. No "the only prep / only site / only program" market claim exists.
- **Social proof: Codie Harrington is the ONLY review/testimonial estate-wide — census-clean.** No other named reviewer, no other testimonial, no user-count proof (*"join thousands / trusted by / N+ students"*: zero), no star-rating reviews (all ★ hits are Lab mastery / favorites UI glyphs). Attribution is exact — *"— Codie Harrington, preview tester"* + *"Printed verbatim, with her permission. Codie prepped with a preview of the Desk, then passed her ICC Fire Inspector I exam."* — in exactly **5 placements**: (1) `files/site/index.html:93`, (2) `files/site/fi1.html:195`, (3) `files/app/index.html:89`, (4) webapp home `webapp/app/page.tsx:800` (live-verified, home L425-448), (5) webapp FI-I cert page — `webapp/app/cert/[slug]/page.tsx:152` gated `slug === "fi1"`, so it renders **only** on /cert/fi1, not on every cert page (live-verified L73-94). **Plus Email 2** as specified: `files/Email Welcome Sequence.md` §"Our first review" (L124-142), with the file's own control note (L14): *"The Codie Harrington review appears in Email 2 only… It is the only testimonial in the sequence."* Products/pricing pages actively disclose the absence of other reviews: *"Why no reviews on this page? Because nobody has bought anything yet — this desk is new."*

### §4 — Name / address law — **CLEAN-ZERO on both laws as stated**
- **"Eric Miller": ZERO** on every customer-facing surface incl. comments and data files (see S4-1 for the bare-first-name residue).
- **Postal addresses: ZERO.** Census for street addresses, PO Box, ZIPs, "Granite Falls", "Marysville" across site/app/webapp: **zero hits**. The Marysville mailing address and the Granite Falls address appear nowhere; **PO Box 12333 Everett appears nowhere** — correctly absent from all site/app footers (footers carry only the tagline, the HereToHelp@ email, and "Not affiliated with ICC, NFPA, or NREMT").
- **The one allowed "Everett, WA" hit: CONFIRMED, 2 source placements / 1 live page.** `files/site/resume.html:36` and `webapp/app/profession/success/resume/page.tsx:63` — the J. Alvarez example, **triply labeled fictional**: badge *"Fictional example"*, heading *"J. Alvarez — candidate resume (invented for this page)"*, and the annotation *"real candidates use their real details; everything about J. is invented to show the shape."* Contact details are obvious fictions ((555) 014-2200, j.alvarez@example.com). No other "Everett" hit exists on any surface.

### §5 — Edition statements — **PASS (with S4-4 wording note)**
FI-I Edition Tab **[2021 | 2024] present and identical in all three trees** (`files/site/fi1.html:25-28`, `files/app/app.js` `PDEdition` + `files/app/demo.html:42`, `webapp/components/EditionTab.tsx`; fence verified: FI-I only, FI-II gets no tab). 2024 side carries the Delta Brief (48/50 verified identical, 2 citation moves named, 2024-new material named as *not taught yet*) and the standing notice verbatim in all trees: *"2024-specific study material lands in the first post-launch wave — until then, this tab teaches the verified-identical core and names what's coming."* Purchase-path copy also names the edition (products.ts fi1 editionNote: *"Built on the 2021 IFC… the references for the 2021 code-year Exam 66"*; updates.html and app library warn that ICC also sells a 2024-code Exam 66 guide and to match the registration). **No page claims a full 2024 bank exists — zero hits.**

### §6 — EMT break-even line — **VERBATIM everywhere it prints**
Governing line checked character-for-character (rendered text; two static placements wrap "The subscription math:" in a `<b>` tag, which does not change the printed text):
- `webapp/lib/certs.ts` emt `productNote` — **byte-exact in source**, rendered on live /cert/emt (L121-122) ✓
- `files/site/emt.html:177` ✓ · `files/site/index.html:109` ✓ (byte-exact in source)
- `files/app/pricing.html:29` ✓
- webapp home `webapp/app/page.tsx:426-427` ✓ (live home L213-214, JSX line-wrap + `&apos;` only)
A shortened paraphrase also exists on the homepages (*"The big subscription apps run $15.99 a month… a guide pays for itself in about 3.7 months and stays yours"*) — it does not present itself as the line, keeps the same numbers, and does not contradict it. **Zero deviating printings of the full line.**

---

## Method & limits
- Census covered source trees for the live webapp plus the static site/app sources; live fetches spot-verified home + fi1/fi2/cfi/emt against those sources (all matched). The static trees' baked preview views and the app demo were censused at source, not re-fetched page-by-page.
- `build_all.py` deliberately not run (regenerative — see §2); corpus-freshness gate run standalone instead, per the task's fallback instruction, with git status proven unchanged.
- Facts were judged only against the governing records supplied in the task brief; unrelated figures on pages (e.g. CFPS 100Q/3 hrs on updates.html, CFI-I retest $249) were not scored.
