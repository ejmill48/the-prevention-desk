# Units & Language Sweep — 2026-10-19

**Ruling (Eric, Oct 19, 2026, 11:18 AM PDT): "Dont use kg. Use pounds. American English."**

Scope swept: static site (`files/site`), static app (`files/app`), webapp (`webapp/`), question-bank masters (`files/sample-pack/`), the FI-II timed bank (`files/site/timed-bank.js`), tutor corpus (`webapp/data/tutor`), Lab data + practicals sources (`~/workspace/tmp-build/gen_lab.py`, `gen_practicals.py`, shipped `lab-data`/`practicals.js`), product/guide copy sources, and the goal's `files/` documents. Method: scripted census (regex classes for kg/kilogram, grams/mg/mcg, km, litres, ml, Celsius/°C, metres, cm/mm, and a curated British-spelling wordlist), long lines skipped to exclude base64/vault blobs; every hit eyeballed in context before any edit.

## Verdict up front

**The estate was already imperial-first.** There is **no narrative or customer copy anywhere stating a weight in kilograms or a measure in metric** — zero conversions of customer copy were needed, because none existed. Every metric value in the estate is one of: (a) a standards-stated value inside exam content (exception list below — NOT converted, for Eric's call), (b) a false positive (DOT class designations, package names, hashes), or (c) internal-record/tooling text that never reaches a customer. The one American-English fix in shipped files is a single British spelling in a code comment (×2 files). No question stem, option, key, or rationale moved — bank/corpus leaf-diff is **zero chunks**; pipeline `BUILD OK` with the corpus-freshness gate green, app tests green, webapp build ✓ (82/82) and lint clean after the sweep.

## Census counts (pattern hits, before classification)

| Area | kg | gram/mg | °C | British | Total |
|---|---|---|---|---|---|
| Shipped estate (site + app + webapp) | 4 | 15 | 26 | 6 | 51 |
| Bank masters (`files/sample-pack`) | 4 | 10 | 10 | 0 | 24 |
| tmp-build sources (excl. generated views) | 0 | 1 | 2 | 1 | 5* |
| `files/` documents (excl. site/app/sample-pack/brand) | 0 | 3 | 1 | 43 | 47 |

\* tmp-build hits are `.vault-canaries.json` test fixtures mirroring bank content (the °C and 1.3G items below, ×2 each) plus one internal tooling comment (`build_pack.py` L116, "Labelled bank" — a code comment in an internal build script; logged, left).

Zero hits, estate-wide, for: kilometres/km, litres, ml/millilitres, metres/meters as distances, cm/mm in content, and the word forms kilogram/kilometre/litre/metre. ERG and HazMat content states distances in feet only. The only cm/mm in the estate is a print stylesheet technical value: `files/site/styles.css` L446, `@page{margin:18mm 16mm 20mm}` — CSS code, not copy a customer reads; logged here, left unchanged (a one-line switch to inches is available if Eric wants it).

## Conversions made (complete list)

1. `files/site/lab.js` L318 and `files/app/lab.js` L322 — code comment "interruption **armour**" → "interruption **armor**". The only British spelling in any shipped customer file. (The same coined phrase "interruption armour" also appears in two internal records — `files/Interactive Training Lab - Concept Design - 2026-10-17.md` L225 and `hidden_files/evolution-backlog.md` L259 — where it is an internal engine-pattern name in dated records, not customer copy; logged, left, and the Playbook rule below governs any future customer-facing use.)

No other conversions: there was nothing else to convert. Internal dated records also carry British spellings in prose and quotations (`labelled`, `catalogue` throughout the Navigation and Quiet Conversion design record; `colours` inside quoted panel evidence in the Fresh Consumer Panel record; `grey` in the Design System) — these are internal working records and quoted evidence, not customer-facing documents; rewriting them would falsify the record. The rule is stamped in the Brand Playbook (below) so all new customer copy is held to it.

**Proper-name exception:** "Sport Grey" in the Merch Approval Packet (×6) is Gildan's official color name for the 18000 crewneck — a manufacturer's product name, not house prose. Renaming it would misname the product Eric orders samples against. Left, deliberately.

**False positives logged (not units, not spellings):** DOT hazard-class designations "1.3G / 1.4G" (FI-II bank + Study Guide Outline — the "G" is a DOT compatibility group, not grams); `@img/colour` in `webapp/package-lock.json` (a third-party npm package name — cannot be renamed); a base64 integrity hash containing "82g"; "2G/3G" bundle shorthand in a `ByobPicker.tsx` comment (2 Guides); "2g." step label in the Launch Tap-Through Pack (an enumeration, not 2 grams).

## EXCEPTION LIST — standards-stated metric values, NOT converted (Eric's call)

These are exam/teaching values the cited standard itself states in metric. Converting them would falsify keyed answers or dosing. All dual-unit values already print **imperial-first**, which is the doctrine's preferred form.

### EX-1 — Kilograms in a pediatric epinephrine question (the only kg in the estate)

EMT bank **Q118** (master: `files/sample-pack/Free Sample Pack NREMT EMT v1 - DRAFT.md` L1604–1611; shipped: `webapp/data/questions/emt.json` L2230–2238). Verbatim:

> **Q118.** A 6-year-old who weighs 22 kg is in anaphylaxis after eating a peanut. His mother carries both her own adult epinephrine auto-injector (0.3 mg) and his junior auto-injector (0.15 mg). With medical control's direction per protocol, you should assist with:
> - A. The adult auto-injector — in anaphylaxis, more epinephrine is better
> - B. Half of an adult dose drawn up from a vial
> - C. The junior auto-injector (0.15 mg) — the device dosed for a child of about 15–30 kg
> - D. Neither — wait for ALS to arrive and dose the epinephrine
>
> **Answer: C**
> **Why:** Auto-injectors come in two doses because children are dosed by weight: the junior device (0.15 mg) is the one built for roughly 15–30 kg, and this 22-kg child sits squarely in that band (C). …
> *Reference: National EMS Education Standards — Anaphylaxis; epinephrine auto-injector dosing.*

Why it stays: the junior/adult auto-injector weight band (15–30 kg) is the manufacturer/AHA-stated dosing band, and pediatric weight-based dosing in US EMS is specified in kilograms by the standards themselves — a US EMT is expected to know the child's weight in kg for dosing. Restating the stem in pounds (22 kg ≈ 48½ lb) while the keyed band stays in kg would make the item internally inconsistent and could move the key. **If Eric wants a pounds-first stem with the kg band retained parenthetically, that is a one-item edit through the normal accuracy-pass route — it is NOT done here.**

### EX-2 — Medication doses in milligrams (AHA dosing)

- EMT **Q10** (master L144; shipped `emt.json` L183, `files/site/emt-pack.html` L127, `files/app/diagdata.js` L294): keyed option "**Chewable aspirin, 162–325 mg**" — *Reference: AHA Guidelines (2025) — Acute coronary syndromes.* Also carried in the Review Checklist's AHA verification notes (162–325 mg, four 81-mg tablets).
- The 0.3 mg / 0.15 mg auto-injector doses inside EX-1.

Why they stay: milligrams are the dosing unit in US practice itself — prescriptions, protocols, and the NREMT all state drug mass in mg. There is no imperial drug-mass unit in clinical use; converting would falsify the dose.

### EX-3 — Dual-unit code temperature thresholds (°F primary, °C parenthetical)

All are IFC/NFPA flammable/combustible-liquid classification thresholds (or the AHA infant-fever threshold), printed exactly as the codes print them — Fahrenheit first:

| Item | Value as printed | Where |
|---|---|---|
| FI-II sample Q10 / combined pack Q30 | "flash point below **73.4°F (22.8°C)** and a boiling point at or below **100°F (37.8°C)**" | FI-II master; `fi2.json` L529; `fi2-pack.html` L150 |
| FI-I Q43 | "flash point at or above **100°F (38°C)** and below **140°F (60°C)**" | FI-I master L473; `fi1.json` L763; `fi1-pack.html` L194 |
| CFI Q29 (+ rationale) | "flash point below **73°F (22.8°C)** and a boiling point at or above **100°F (37.8°C)**" | CFI master L316/323; `cfi.json` L511/519; `cfi-pack.html` L148/156 |
| FF-I Q78 | "at about **212°F (100°C)**, one cubic foot of water produces…" (steam expansion) | FF-I master L798; `ff1.json` L1393 |
| EMT infant-fever rationale | "a documented fever of **100.4°F (38°C)** or higher in an infant under roughly 3 months" | EMT master L1457; `emt.json` L2048 |

(Mirrored copies in `files/app/diagdata.js` L780/928/1128/1136 are generated from the same items.) Why they stay: the classification boundaries ARE the code values; the Celsius parenthetical is how IFC/NFPA print them, and the imperial value already leads. Removing the parenthetical would make our items *less* faithful to the cited code, not more American.

*Snapshot note:* the internal verify-packet source (`files/prevention-desk-verify-review-packet/.src/data.json` L943) holds an older draft variant of the CFI stem ("73°F (23°C)… above 95°F (35°C)"). That is an internal review snapshot, not shipped content and not the live bank; noted for completeness, no action.

## Rule stamped

`files/Brand Playbook.md` — new section **"Units & Language (Eric, Oct 19, 2026)"** directly under Voice: *"Pounds, US imperial, American English… Exception doctrine: a value a cited standard itself states in metric … is accuracy content, not house style — it is never silently converted; dual-unit official values print imperial-first, and any proposed change to a standards-stated value goes to Eric."*

## Verification after the sweep

- Pipeline `python3 ~/workspace/tmp-build/build_all.py` → **BUILD OK** — all suites green, including the fail-closed corpus-freshness gate (step 6c) and the app test suite (step 8).
- **Leaf-diff: zero.** `git status` over `webapp/data`, `files/sample-pack`, `files/site/timed-bank.js`, `files/app/bank.js`, `files/app/diagdata.js` after regeneration: no changes. Total sweep diff = Brand Playbook +3 lines, `lab.js` ×2 one-word comment edits, this record.
- Webapp `npm run build` → ✓ Compiled successfully, 82/82 pages; `npm run lint` → clean. (Run after the in-flight Preview Visual Fix Pass's own build finished, to avoid a concurrent `.next` build; this sweep changed zero webapp files — content strings only, in `files/site` + `files/app`.)


---

## CORRECTION — Fresh-Eyes #2 (Lane 5) + Fix Pass, Oct 19, 2026

*Appended by the Fresh-Eyes #2 Fix Pass. The original record above is preserved as written; where this correction and the original disagree, this correction governs. The audit that found these defects: `files/Fresh Eyes Double Check and New Panel - 2026-10-19.md` (L5-F1/F2/F3/F4, FE7-06). No content was converted by this correction — the register and the record are the cure; the content stays, per the exception doctrine.*

### C-1 — The headline is corrected (L5-F1)

The verdict up front ("no narrative or customer copy anywhere stating … a measure in metric") and the census line "Zero hits, estate-wide, for: … litres …" are **false as written**. The census keyed on the British spelling "litres" and never searched the American forms. The estate carries a full liter family, all of it standards-stated or medical-convention, none of it found by the original sweep:

- **`L/min` — 36 file-occurrences** in customer scope (Lane 5 census): EMT master ×7, `webapp/data/questions/emt.json` ×7, `files/site/qotd-pool.js` ×7, `files/app/qotd-pool.js` ×7, tutor corpus ×2, `files/site/emt.html`, `files/site/flashcards.html`, `files/app/diagdata.js`, and the Lab flowmeter item in `files/site/lab-data.js` + `webapp/lib/lab-data.ts` + its source `~/workspace/tmp-build/gen_lab.py`. Registered below as **EX-4**.
- **`liter(s)` — 26 occurrences**, including the ERG dual-unit threshold (registered as **EX-5**) and Lab narrative blood-loss prose (registered as **EX-6, flagged**).
- `ml`/`mL` remain genuinely zero.

The corrected headline: *no narrative or customer copy states a weight in kilograms or a measure in metric outside the registered exceptions EX-1…EX-6; the liter family was missed by the original census and is registered here.*

### C-2 — Exception register completed: EX-4, EX-5, EX-6

**EX-4 — Oxygen flow rates in L/min (standards-stated).** Oxygen delivery is specified in liters per minute by the NREMT/NHTSA standards and every US EMS protocol — nasal cannula, non-rebreather, and BVM rates exist in no imperial form. The 36 occurrences enumerated in C-1 stay, under the same doctrine as EX-2 (milligrams): the unit the standard itself states.

**EX-5 — ERG dual-unit spill threshold (standards-stated, imperial-first).** The HazMat practicals state the ERG Table 1 small-spill boundary as *"55 gallons / 208 liters or less"* — the ERG's own dual printing, imperial first. Occurrences: `files/site/practicals-data.js`, `files/app/data.js`, `webapp/lib/practicals-data.ts`, source `~/workspace/tmp-build/gen_practicals.py`. Stays.

**EX-6 — Lab narrative blood-loss liters (medical-convention prose) — FLAGGED FOR ERIC'S CALL.** The Lab's bleeding-control narrative states blood loss in liters ("pelvic fractures can lose liters of blood unnoticed", "a thigh can hide a liter or more", "liter-plus"), and the flowmeter narrative rides with EX-4. Unlike EX-4/EX-5, these are teaching prose, not a standard's stated value — the weakest standards claim in the register. Registered here as a flagged exception: **content NOT converted** (a silent conversion could move Lab item keys), and the disposition — keep as medical convention, or restate in pints/quarts through the accuracy-pass route — is Eric's call.

### C-3 — Mirror enumerations completed (L5-F2)

The original EX-1/EX-2/EX-3 entries understate where the excepted values live. Completed enumeration:

- **EX-1** (the kg band) lives in **5 customer files**: the sample-pack master, `webapp/data/questions/emt.json`, `webapp/data/tutor/corpus.json`, `files/site/qotd-pool.js`, `files/app/qotd-pool.js` — plus 2 explanation-only mirrors in the gitignored `webapp/.devdb-tutor.json`.
- **EX-2** (mg dosing) also mirrors in `files/site/flashcards.html`, both `qotd-pool.js` files, and `files/site/emt.html`.
- **EX-3** (°F/°C duals) also mirrors in `files/site/flashcards.html`, both `qotd-pool.js` files, the baked cert pages `files/site/cfi.html` / `fi1.html` / `fi2.html`, and `webapp/data/tutor/corpus.json`.

### C-4 — Stale citations corrected (L5-F3)

1. The pack-page citations in EX-2/EX-3 (`files/site/emt-pack.html`, `fi1-pack.html`, `fi2-pack.html`, `cfi-pack.html`) name files that **do not exist**. The shipped surfaces are the baked cert pages `files/site/emt.html`, `fi1.html`, `fi2.html`, `cfi.html`. Read the EX-2/EX-3 "where" citations as those pages.
2. The `@page` mm rule (census section) is at `files/site/styles.css` **L354**, not L446 — and the same rule also lives at `files/app/styles.css` L299 and `webapp/app/globals.css` L1250. All three are CSS print code, not customer copy; left unchanged, as recorded.
3. The `build_pack.py` "Labelled bank" comment is at **L123**, not L116.
4. The verify-packet snapshot note (EX-3) paraphrases the CFI draft stem as "73°F (23°C)"; the snapshot's actual text is "**73.4°F** (23°C)".

### C-5 — Census counts not reproducible as printed (L5-F4)

The census table's shipped-estate row (kg 4 / mg 15 / °C 26 / British 6) cannot be reproduced by file-occurrence counting: Lane 5's recount of the same estate gives **kg 20 / °C 74 / mg 29** file-occurrences (the original table appears to have counted a deduplicated or per-item subset without saying so). The table stands as the original sweep's working numbers; Lane 5's file-occurrence counts are the reproducible ones. No conclusion changes: every occurrence in either count classifies into EX-1…EX-6, a false positive, or internal text.

### C-6 — Detail corrections (FE7-06)

- "Sport Grey" occurs **×4** in the Merch Approval Packet (`grep -oi`, case-insensitive: L46, L48, L102, L105), not ×6. Four further instances live in `files/brand/merch/*/design-sheet.md` (merch tree total 8). The proper-name exception itself stands.
- The "@page citation L446" item is corrected at C-4.2 above, including the two stylesheet locations the original omitted.
