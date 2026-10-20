# Full-Team Sweep #2 — LANE 2: LANGUAGE & UNITS (Material Review seat)

**Scope:** Wider language audit AROUND the separate Units + Language Sweep lane (kg/metric census-and-convert is that lane's job; plain metric conversions found here are marked CROSS-CHECK, not findings). AUDIT ONLY — no fixes, no conversions, no source edits.
**Surfaces audited:** `files/site/` (59 static pages + shared JS), `files/app/` (PWA), `webapp/` (`app/` + `components/` + `data/` + `lib/`), generators in `~/workspace/tmp-build/` (`gen_certs.py`, `build_pack.py`, `gen_lab.py`, `gen_practicals.py`, `qotd_pool.py`, etc.).
**Ruling applied:** Eric, Oct 19, 2026 — "Dont use kg. Use pounds. American English" (pounds/US units + American English in all customer copy); Station Voice register per `files/Station Voice - Microcopy Design - 2026-10-19.md` as built (framing line A adopted; frame word FIRE STATION; "House" survives only in the adopted section name "What's in the House").
**Method:** Full-estate regex censuses per class (British word list, metric units, jargon codes, Station strings, date/currency formats), visible-text extraction (scripts/styles/SVG stripped) for first-use acronym and plain-language checks on key doors (home, join/profile, products, cert pages), and generator tracing for every baked-page hit.

**Headline:** The estate's ordinary doors are remarkably clean — zero British spellings in customer prose, zero British date formats, Station Voice landed verbatim on all three home surfaces. The one real exposure is a single forgotten corner: the six free-sample **pack pages** in the site root still ship their internal DRAFT masters — banner, drafting history, internal codes, and notes addressed to Eric — at publicly resolvable URLs.

---

## FINDINGS

### L2-01 — S2 — Shipped pack pages carry "DRAFT — FOR ERIC'S REVIEW — NOT FOR PUBLICATION" banners
- **Surface + file/route:** Static site — `files/site/cfi-pack.html`, `emt-pack.html`, `ff1-pack.html`, `ff2-pack.html`, `fi1-pack.html`, `fi2-pack.html` (routes `/cfi-pack.html` etc.); baked by `~/workspace/tmp-build/build_pack.py` from `files/sample-pack/Free Sample Pack * - DRAFT.md` masters.
- **Exact offending string:** `⚠️ DRAFT — FOR ERIC'S REVIEW — NOT FOR PUBLICATION ⚠️` (H2 on all six); H1s likewise end in `— DRAFT` / `v1 — DRAFT` (e.g. `Free Sample Pack Firefighter I v1 — DRAFT`).
- **Evidence:** All six files sit in the deployable site root under `robots.txt` `Allow: /`; they are unlinked from nav and absent from `sitemap.xml` (only `sample-pack.html` is listed), but each carries a packbar back-link and a guessable URL pattern — "not for publication" copy is itself published.

### L2-02 — S2 — Internal drafting/integration records shipped in pack-page body copy (Wave jargon + internal codes + internal report names)
- **Surface + file/route:** Static site — `files/site/ff1-pack.html` (§§ "Wave 1 — integrated Oct 17, 2026", "Wave 2 — integrated Oct 18, 2026") and `files/site/emt-pack.html` (distribution note, TEI sections, Wave 2 integration note).
- **Exact offending strings:** `Wave 1 (F1W-01…F1W-50) was drafted Oct 17, 2026 to take this bank from 50 to 100, reviewed by Eric, and adopted with the Desk Packet the same day ("Do what you recommend")` · `The full drafting record — overlap method, near-miss log, and the review list — is in the internal FF-I Expansion Wave 1 Report - 2026-10-17.` · `Assembly A (the remapped originals plus the remap drafts), the standard-format Wave 1 questions, the Wave 2 questions, and the twenty TEI-format items of Waves 1–2` · `Ten Wave 1 items in technology-enhanced formats — 4 ordering (W1-07, W1-25, W1-34, W1-49)…` (W-codes ×64 in emt-pack alone; ⚠️ VERIFY-flag explanations ship in all six packs).
- **Evidence:** This is the exact class Eric's Oct 16 sweep removed from customer copy ("Wave 1/2/3" jargon, internal codes) — it survives wholesale on these six baked pages, including a verbatim quote of Eric's internal instruction and 10:55 PM approval timestamps; the same paragraphs are also the estate's least plain language (150-word process sentences no first-time candidate can parse).

### L2-03 — S3 — Notes addressed to Eric by name in customer-reachable copy (breaks the "built by professionals" no-personal-name rule)
- **Surface + file/route:** Static site — all six `files/site/*-pack.html` pages.
- **Exact offending strings:** `Eric — your review time goes there first.` (ff1-pack, ff2-pack, fi2-pack review-flag notes) · `All 23 ⚠️ VERIFY items from the first draft were resolved October 16, 2026 under Eric's delegated review` (fi1-pack) · `Eric approved EMT W2-01…W2-50 as drafted on Oct 17, 2026 (~10:55 PM PDT)` (emt-pack).
- **Evidence:** Estate-wide visible-text census finds "Eric" ONLY on these pack pages — every other customer surface is clean per the Oct 16 professionals reframe; these pages speak to the owner, not the customer.

### L2-04 — S3 — "JPR" unexplained on first use on the home door
- **Surface + file/route:** Static site home — `files/site/index.html` (mirrored in `files/app/index.html` and `webapp/app/page.tsx` home story); also the free-sample card.
- **Exact offending string:** `15 original academy-level questions across the NFPA 1010 Chapter 6 JPR areas — every answer carries the standard behind it.`
- **Evidence:** "JPR" is never expanded anywhere on the home page, and `files/site/glossary.html` does not define it — while `ff1.html`/`products.html` do expand it ("job performance requirements"), so the fix pattern already exists in-house; a first-time 18-year-old candidate meets the bare acronym on the front door.

### L2-05 — S3 — "ERG" unexplained on first use on the home door
- **Surface + file/route:** Static site home — `files/site/index.html` (HazMat desks announcement in the home story).
- **Exact offending string:** `the HazMat desks are open — Awareness, with Practicals, its Test Day page, and the ERG drill live`
- **Evidence:** No expansion of ERG on the home page and no ERG entry in `glossary.html`; the HazMat page itself does it correctly (`the DOT Emergency Response Guidebook — the ERG`, `hazmat-awareness.html`), so home is inconsistent with the estate's own standard.

### L2-06 — S4 — "TEI" used dozens of times before its only gloss, on the EMT pack page
- **Surface + file/route:** Static site — `files/site/emt-pack.html`.
- **Exact offending string:** `the twenty TEI-format items of Waves 1–2` (first of 32 TEI uses; the gloss "technology-enhanced formats" appears only later, in a section heading).
- **Evidence:** First-use rule fails in order even though a gloss exists downstream; severity held at S4 because the page is the L2-01/02 orphan surface.

### L2-07 — S4 — "SCBA" never spelled out on key doors; absent from the glossary
- **Surface + file/route:** Home (`files/site/index.html`: `Hands-on drills — SCBA, hose, ladders`), `files/site/ff1.html` (`Label the Gear — ladders, SCBA, hose, PPE`), `files/site/products.html`.
- **Exact offending string:** `🧪 Training Lab Hands-on drills — SCBA, hose, ladders, and the size-up trainer.`
- **Evidence:** No "self-contained breathing apparatus" expansion on any key door and no SCBA entry in `glossary.html`; mitigated (hence S4) because SCBA is near-universal shorthand for the fire-service audience.

### L2-08 — S4 — "IFSAC" unexplained on first use on cert doors
- **Surface + file/route:** `files/site/ff1.html`, `files/site/hazmat-awareness.html` (and department pages).
- **Exact offending string:** `recorded through the state and its IFSAC / Pro Board accreditation`
- **Evidence:** IFSAC is never expanded on the page and is absent from `glossary.html`; unlike NFPA/ICC/NREMT (certifying-body brand names the buyer is shopping by), IFSAC is an accreditor acronym a high-school candidate plausibly has never seen.

### L2-09 — S4 — Process-status wording "IN DRAFTING" in customer copy
- **Surface + file/route:** Static site home + products — `files/site/index.html`, `files/site/products.html` (Driver/Operator card; generated via `gen_certs.py` template).
- **Exact offending string:** `WRITTEN BANK IN DRAFTING` (badge, with ⚒).
- **Evidence:** "Drafting" is production-process vocabulary, not a customer state; the estate's own honest-status pattern elsewhere is "in development" / "In preparation" — one register should win. (The underlying honesty — labeling an unbuilt bank — is correct and not the finding.)

### L2-10 — S4 — Per-seat price format drifts across surfaces ($69.00 in three phrasings; trailing .00 against bare whole-dollar house style)
- **Surface + file/route:** `files/site/departments.html`, `officers.html`, `one-pager.html`, `seat-assignment.html`, `files/site/index.html`, `webapp/app/departments/page.tsx`, `one-pager/page.tsx`.
- **Exact offending strings:** `$69.00 per seat` (departments) vs `$69.00 a seat` (officers) vs `($69.00/seat)` (one-pager) vs `Crew packs from $69.00 a seat` (home).
- **Evidence:** List prices estate-wide drop cents ($59, $99, $345, $589) and cents appear only where math forces them ($53.10 / $89.10 / $168.30 10%-off prices, $15.99 competitor price — that rule is consistent and is NOT a finding); the $69.00 per-seat unit is the one place the forced-cents form also fragments into three different unit phrasings.

### L2-11 — S4 — Station return tooltip missing on the app home brand link (observation)
- **Surface + file/route:** PWA — `files/app/index.html` (brand link carries no `title="Back to the Station"`; `files/app/start-here.html` does).
- **Exact offending string:** (absence) — app home brand link vs. static estate's 66 files carrying `title="Back to the Station"`.
- **Evidence:** Recorded as an observation, not a defect claim: the Station Voice pass (F-7) deliberately left app chrome untouched except the framing line, so this may be ruled restraint — flagged so the parent can confirm it is intentional rather than drift.

---

## CROSS-CHECK — for the Units + Language Sweep lane (NOT Lane 2 findings)

- **KG — QOTD EMT item:** `A 6-year-old who weighs 22 kg is in anaphylaxis…` / `the device dosed for a child of about 15–30 kg` / `this 22-kg child` — `files/site/qotd-pool.js` + `files/app/qotd-pool.js`, source `~/workspace/tmp-build/qotd_pool.py`. CROSS-CHECK for units-lane recheck (this is Eric's named kg case; no pounds equivalent anywhere in the item).
- **Dual temperatures °F (°C):** NFPA 30 classification stems recur estate-wide, e.g. `flash point below 73.4°F (22.8°C) and a boiling point at or below 100°F (37.8°C)` (fi1/fi2/cfi packs + samples + `webapp/lib/questions` data). CROSS-CHECK — code-verbatim dual thresholds; units lane to rule whether the parenthetical °C survives the "American English / pounds" ruling.
- **Liters cluster (Lab + Practicals):** `pelvic fractures can lose liters of blood` · `hide a liter or more of blood` · `Sets the dose in liters per minute` (flowmeter) — source `~/workspace/tmp-build/gen_lab.py` → `files/site/lab-data.js`, `files/app/data.js`, `webapp/lib/lab-data.ts`; and ERG dual `a release of 55 gallons / 208 liters or less` — source `gen_practicals.py`. CROSS-CHECK with note: liters-per-minute is the standard US clinical unit for oxygen flow and the 208 L is an ERG-verbatim dual, so these may be ruled keeps rather than conversions.
- No other metric classes found: no km/cm/mm distances, no metric areas, no °C-only temperatures, no £/€ symbols anywhere in customer copy.

## VERIFIED CLEAN (audited, no findings)

- **British spellings: ZERO in customer prose.** Full word-list census (organise, behaviour, colour, honour, favour, centre, licence-as-noun, litre, kerb, programme, defence, whilst, amongst, enrolment single-L, per cent) = 0 hits across site + app + webapp + generators. American forms confirmed in volume instead: organization/organized ×47, center ×83, program ×171, gray ×1, enrollment (double-L) throughout. All `cancelled`/`labelled` hits are JavaScript variable identifiers in webapp code, never copy.
- **Dates & numbers: PASS.** 63 visible dates in American `Month D, YYYY` form (e.g. `October 19, 2026`, `June 30, 2026`); zero `D Month YYYY`; zero numeric `DD/MM/YYYY` or `MM/DD/YYYY` in visible copy (YYYY-MM-DD exists only in code comments/data keys). Thousands separators consistent (1,700 / 5,000 / 12,000); bare 4-digit numbers are years and standard numbers (NFPA 1010) only. Currency is USD `$` throughout.
- **Station Voice: LANDED as ruled.** Framing line verbatim on all three home surfaces — `This is the Station — the Desk's home page. Every run rolls out from here, and every page brings you back.` (site `index.html`, app `index.html`, `webapp/app/page.tsx`). `Back to the Station` = 69 placements / 66 files; `Back to the home page` as a label = 0. Webapp 404/error ledes carry the one-time gloss (`…from the Station — the home page.`). Waits speak dispatch only where ruled: `Hold on — checking your access…` ×7 content doors, `Hold on — you are being dispatched. Checking your access; your run opens next.` fenced to exactly the 2 run doors, `Stand by — …` ×5 member surfaces. Errors stay plain (QuizEngine sync lines, tutor-unavailable trio, offline notes all verbatim plain; the 404 head `That page failed inspection.` is the ruled ER-1 keep, not drift). "House" as a Desk-building frame appears ONLY in the adopted section name `What's in the House` (both home surfaces); every other visible "house" is scenario content (ranch house, occupants out of the house).
- **Jargon sweep (outside L2-01/02):** No `GOLD-xx`, `PF-xx`, raw SKU slugs, or TODO/FIXME/lorem in any shipped customer copy (`lead magnet` survives only in a code comment at `webapp/app/practice/[cert]/page.tsx:15`, never rendered). Buy-flow `?item=ff1-guide` slugs are URL parameters, not visible text. "Wave" in live doors appears only in code comments.
- **Plain language (key doors):** Home, join/profile, products, and cert pages read in short fact-first sentences a first-time candidate can parse; the only unparsable process prose on the estate is inside the L2-01/02 pack pages. NFPA / ICC / NREMT are used unexpanded on key doors but are the certifying bodies' own brand names (the webapp hero eyebrow `ICC · NFPA · NREMT exam prep` included) — judged trade names, not jargon; the glossable acronyms are L2-04/05/07/08 above.

---

## SEVERITY COUNTS

- **S1: 0**
- **S2: 2** (L2-01, L2-02)
- **S3: 3** (L2-03, L2-04, L2-05)
- **S4: 6** (L2-06, L2-07, L2-08, L2-09, L2-10, L2-11)
- **Total findings: 11** (+ 3 metric classes handed to the units lane as CROSS-CHECK, not counted)
