# Fresh-Eyes 2 — Lane 5: Language / Units Double-Check

**Audit only — nothing fixed, nothing edited in the estate.** HEAD verified: `e059354` (matches brief).
Ruling under test (Eric, Oct 19, 2026): American English + pounds / US units in ALL customer-facing content.
Record under test: `hidden_files/Units and Language Sweep - 2026-10-19.md`.
Scopes independently re-scanned by this lane: `files/site/`, `files/app/`, `files/sample-pack/`, `files/paid-masters/`, `files/members-exclusive/`, `files/practicals/`, `webapp/data/` (questions + tutor corpus), `webapp/app|components|lib/`, `webapp/.devdb-tutor.json`, pipeline sources `~/workspace/tmp-build/gen_lab.py`, `gen_practicals.py`, `build_pack.py`, `.vault-canaries.json`, plus `files/*.md` for the British-spelling census reconciliation.

## Verdict in one paragraph

The sweep's **content conclusion holds**: there is no narrative/customer copy stating a weight in kilograms outside the one excepted item, no Celsius-first temperature anywhere, no kilometre, no British spelling in any shipped customer file — **clean-zero on true conversion misses in narrative copy**. All three registered exceptions (EX-1 kg, EX-2 mg, EX-3 dual-unit °C) are genuinely standards-stated and verified at the cited locations. **But the sweep's census and exception register are incomplete in one material way:** the entire *liters / L-per-minute* family — American-spelled metric volume, pervasive in EMT medical copy — was never censused (the census evidently searched the British spelling "litres" and reported "zero hits for litres, ml") and never entered in the exception register. Most of it is standards-stated US medical practice (oxygen in L/min) or imperial-first dual-unit ERG text, so no conversion is warranted — but the register needs three additions and the sweep's "zero metric measures in customer copy" headline is wrong as written. Findings: **S1: 0 · S2: 1 · S3: 2 · S4: 1.**

---

## 1. Verification table — sweep's claimed conversions, exceptions, false positives, and stamps sampled (25 checks)

The sweep claimed only **two** actual conversions, so this lane sampled its conversions + every exception location + every false-positive class + the rule stamp (25 checks ≥ the 15 required).

| # | Sweep claim | Lane check (current source, HEAD e059354) | Result |
|---|---|---|---|
| V1 | Conversion: `files/site/lab.js` L318 "armour"→"armor" | L318 reads `// interruption armor: timers pause when the tab does (A-4)` | ✅ PRESENT |
| V2 | Conversion: `files/app/lab.js` L322 same | L322 reads `// interruption armor: …` | ✅ PRESENT |
| V3 | Rule stamped in Brand Playbook under Voice | `files/Brand Playbook.md` L65–66, heading "Units & Language (Eric, Oct 19, 2026)", text matches the sweep's quote verbatim incl. exception doctrine | ✅ PRESENT (§4 below) |
| V4 | EX-1 master: EMT master L1604–1611, "22 kg … 15–30 kg" | `files/sample-pack/Free Sample Pack NREMT EMT v1 - DRAFT.md` L1604 exact | ✅ PRESENT |
| V5 | EX-1 shipped: `webapp/data/questions/emt.json` L2230–2238 | L2230 stem / L2234 option C / L2238 rationale, exact text incl. "22-kg child" | ✅ PRESENT |
| V6 | EX-2: aspirin 162–325 mg, `emt.json` L183 | L183 exact `"Chewable aspirin, 162–325 mg"` | ✅ PRESENT |
| V7 | EX-2: aspirin in `files/app/diagdata.js` L294 | L294 exact | ✅ PRESENT |
| V8 | EX-2: aspirin in `files/site/emt-pack.html` L127 | **No file named `emt-pack.html` exists** (nor `fi1-pack/fi2-pack/cfi-pack.html`). Content is present in the baked surface `files/site/emt.html` (sample-bank array + Run Autopsy, "Chewable aspirin, 162–325 mg") | ⚠️ CONTENT PRESENT, CITATION STALE → F3 |
| V9 | EX-3: FI-II "73.4°F (22.8°C) … 100°F (37.8°C)", `fi2.json` L529 | L529 exact | ✅ PRESENT |
| V10 | EX-3: FI-I Q43 "100°F (38°C) … 140°F (60°C)", `fi1.json` L763 | L763 exact | ✅ PRESENT |
| V11 | EX-3: CFI Q29 "73°F (22.8°C) … 100°F (37.8°C)", `cfi.json` L511/519 | L511 stem + L519 rationale exact | ✅ PRESENT |
| V12 | EX-3: FF-I Q78 "212°F (100°C)", `ff1.json` L1393 | L1393 exact | ✅ PRESENT |
| V13 | EX-3: EMT infant fever "100.4°F (38°C)", `emt.json` L2048 | L2048 exact (rationale; option text at L2044 is °F-only) | ✅ PRESENT |
| V14 | EX-3: FI-II master Q30 dual-unit | `files/sample-pack/Free Sample Pack v1 - DRAFT.md` L335 exact | ✅ PRESENT |
| V15 | False positive: DOT "1.3G / 1.4G" in FI-II bank + Study Guide Outline | Present: combined master L417/424, `Study Guide Outline - 59 product.md` L83, `webapp/data/questions/fi2.json` L673/681 — DOT compatibility group, not grams | ✅ CONFIRMED (d) |
| V16 | False positive: `@img/colour` in `webapp/package-lock.json` | Present ×3 incl. `@img/colour/-/colour-1.1.0.tgz` — third-party npm package name | ✅ CONFIRMED (d) |
| V17 | False positive: base64 hash containing "82g" | Present, e.g. integrity hashes ending `…N4D82g==`, `…Gam/82g==` in `package-lock.json` | ✅ CONFIRMED (d) |
| V18 | False positive: "2G/3G" shorthand in `ByobPicker.tsx` comment | Present L14–15 (`2G+S → …`, `2G+2S → …` = 2 Guides) | ✅ CONFIRMED (d) |
| V19 | Proper-name exception: "Sport Grey" ×6 in Merch Approval Packet | Exactly ×6 in `files/Merch Approval Packet - 2026-10-18.md`, all Gildan 18000 color name; packet itself notes "Vendor color names ('Mustard', 'Sport Grey') are catalog names". (Further instances in `files/brand/merch/*/design-sheet.md` — same proper name.) | ✅ CONFIRMED proper name |
| V20 | Only cm/mm: `files/site/styles.css` L446 `@page{margin:18mm 16mm 20mm}` | Rule present but at **L354** in current file; **also present in `files/app/styles.css` and `webapp/app/globals.css`** (`@page { margin: 18mm 16mm 20mm; …}`), which the sweep did not list. CSS print code in all three, not customer copy | ⚠️ PRESENT, LINE + ENUMERATION STALE → F3 |
| V21 | tmp-build tooling comment "Labelled bank", `build_pack.py` L116, left | Present at **L123** (`# Labelled bank (EMT after the test-plan remap)`), internal build script | ✅ SUBSTANCE, line drift → F3 |
| V22 | tmp-build `.vault-canaries.json` mirrors °C and 1.3G items ×2 each | Raw file: °C ×2, 1.3G ×2, kg ×0 — test fixtures mirroring bank content | ✅ CONFIRMED (c) |
| V23 | Verify-packet snapshot variant "73°F (23°C) … above 95°F (35°C)" at `.src/data.json` L943 | Variant present: stem reads "below **73.4°F (23°C)** and a boiling point **above 95°F (35°C)**" — sweep's paraphrase dropped the ".4". Internal review snapshot, not shipped, not the live bank (live CFI item is V11) | ✅ SUBSTANCE (c), minor paraphrase slip → F3 |
| V24 | "interruption armour" left in 2 internal records (Concept Design L225; evolution-backlog L259) | Both present at exactly those lines — internal dated records / engine-pattern name, not customer copy | ✅ CONFIRMED (c) |
| V25 | Addendum (per brief): EX-1 text mirrored ×2 in `webapp/.devdb-tutor.json`, dev artifact | Confirmed: 2 mirrored copies of the EX-1 *explanation* (3 kg mentions each; 6 total), 0 °C. File is gitignored (`webapp/.gitignore` L45) and untracked | ✅ CONFIRMED (c) dev artifact, not a defect |

**Score: 21 exact-present, 4 present-in-substance with stale/imprecise citations (V8, V20, V21, V23), 0 claimed items actually absent.** No claimed conversion was missing; no registered exception had vanished or been silently converted.

---

## 2. Hunt results — estate-wide, classified

Classification key: **(a)** true miss · **(b)** standards-stated exception · **(c)** non-customer/dev artifact · **(d)** false positive.

### 2.1 Kilograms / kilogram — CLEAN except EX-1 and its mirrors
- Word form "kilogram": **zero hits estate-wide** ✅.
- `kg`: exactly one unique item — EX-1 (EMT Q118) — appearing as 4 mentions in each of **5 customer files** (20 file-occurrences): sample-pack master, `webapp/data/questions/emt.json`, `webapp/data/tutor/corpus.json`, `files/site/qotd-pool.js`, `files/app/qotd-pool.js`. **(b)** — all mirrors of the registered exception. The sweep's EX-1 entry named only the master + `emt.json`; the corpus and both qotd-pool mirrors were not enumerated → F2.
- Plus the 2 explanation-only mirrors in `.devdb-tutor.json` **(c)** (V25).
- **No narrative kg anywhere else. Zero (a).**

### 2.2 Milligrams / medication mass — all EX-2 family
- 29 `mg` occurrences in customer scopes, every one inside EX-1 (0.3 mg / 0.15 mg) or EX-2 (162–325 mg aspirin), across masters, `emt.json`, corpus, `emt.html`, `flashcards.html`, both `qotd-pool.js`, `diagdata.js`. **(b)** all. No other drug doses in metric mass exist. Zero (a).

### 2.3 Temperatures — CLEAN-ZERO Celsius-first; all °C is EX-3 dual-unit
- 74 `°C` file-occurrences in customer scopes; **every single one** was machine-checked for its preceding context: all are in the form `°F (…°C)` — Fahrenheit first, Celsius parenthetical. **Zero standalone °C, zero Celsius-first. (b) all** (EX-3 family: FI-II, FI-I, CFI, FF-I steam, EMT infant fever — mirrored additionally through `flashcards.html`, both `qotd-pool.js`, `diagdata.js`, `cfi.html/fi1.html/fi2.html`, corpus; the sweep enumerated only part of this mirror set → F2).
- No narrative/weather/cooking Celsius anywhere (calculators, glossary, HazMat pages: zero °C).

### 2.4 Kilometres / km, metres, cm/mm — CLEAN-ZERO in copy
- `km` / kilometre(s): **zero** ✅ (sweep claim confirmed).
- Spelled "meter(s)": hits only as device/verb — "firefighters with meters", "a meter reading HIGH" (glucose meter), "refractometer (or conductivity meter)", gen_lab.py "everything downstream meters / flowmeter can meter". **(d)** all. ERG/HazMat distances are stated in feet only (HazMat pages: zero metric hits of any class) ✅.
- cm/mm in content: **zero**; only the `@page` print rule `18mm 16mm 20mm` in three stylesheets (V20). **(c)** CSS code — but note it now exists in three baked surfaces, not one.

### 2.5 Grams-as-weight — CLEAN-ZERO
- `\d+ grams/g` in narrative copy: **zero**. All "g" hits resolve to DOT 1.3G/1.4G **(d)**, the "82g" hash **(d)**, "2G" bundle shorthand **(d)**, or the code variable `cc`/grid `cc` in `missdeck.js`/`games.html`/`app.js` **(d)** (checked: `cc` is a counter/column variable, not cubic centimetres). `mcg`, `gtt`, spelled "grams": zero.

### 2.6 Liters / L-per-minute — **THE MISSED FAMILY** → F1 (S2)
The sweep reported "Zero hits, estate-wide, for … litres, ml/millilitres" and "no narrative or customer copy anywhere stating … a measure in metric". That is true only for the British spelling. American-spelled metric volume is present throughout EMT medical copy (all counts are file-occurrences across mirrors):

| Instance | Occurrences | Where (unique sources) | Class |
|---|---|---|---|
| Oxygen flow "**15 L/min**" / "at 15 L/min" (NRB mask stems/options) and other L/min flows | **36** `L/min` total | EMT master (7), `emt.json` (7), both `qotd-pool.js` (7 ea), corpus (2), `emt.html`, `flashcards.html`, `diagdata.js`, Lab flowmeter "liters per minute" (`lab-data.js`, `webapp/lib/lab-data.ts`, source `gen_lab.py`) | **(b) unregistered** — see EX-4 |
| "not a mask at **15 liters**" (rationale prose for the oxygen item) | part of 26 `liter(s)` total | EMT master, `emt.json`, corpus, `emt.html`, `flashcards.html`, `qotd-pool.js` ×2, `diagdata.js` | **(b) unregistered** — EX-4 |
| ERG small-spill dual unit: "**55 gallons / 208 liters** or less" | ×1 per surface | `files/site/practicals-data.js`, `files/app/data.js`, `webapp/lib/practicals-data.ts`, source `gen_practicals.py` | **(b) unregistered** — EX-5 (imperial-first dual, exactly parallel to EX-3 doctrine) |
| Lab narrative blood-loss: "pelvic fractures can lose **liters** of blood", "the thigh … can hide **a liter or more** of blood", "**liter-plus**", "can bleed **liters** internally", flowmeter "dose in **liters per minute**" | 5 per surface | `files/site/lab-data.js`, `files/app/data.js`, `webapp/lib/lab-data.ts`, source `~/workspace/tmp-build/gen_lab.py` | **(b)-borderline / Eric's call** — EX-6 proposed; the only item in this family that is narrative teaching prose rather than a quoted standard value |

- `ml` / `mL` / millilitre: genuinely **zero** in customer copy (the sweep's ml claim happens to hold; its litres claim does not, because the estate spells it "liters").
- Why none of this is an (a) conversion miss on the merits: US EMS states oxygen flow in liters per minute universally (National EMS Education Standards / AHA practice — there is no imperial oxygen-flow unit in clinical use), and the ERG prints the gallon/liter pair itself. Converting any of it would falsify the teaching exactly as converting mg would. The defect is in the **record**, not the copy: the family was never censused and never registered, so the sweep's zero-claim and its "estate was already imperial-first / nothing else existed" verdict are inaccurate as written.

### 2.7 British spellings — CLEAN-ZERO in customer-facing shipped content
- Narrow + wide wordlists (organise/-isation, behaviour, colour(s), centre, licence-as-noun, labelled/labelling, catalogue, armour, favour, honour, utilise, realise/recognise as *-ise*, defence, programme, whilst, amongst, paediatric, haemorrhage, etc.) across `files/site`, `files/app`, sample-pack, paid-masters, members-exclusive, webapp data/app/components/lib: **zero true hits**. (An early wide regex's 19 hits were all "realistic/realism" — substring false positives **(d)**, re-run with word boundaries: 0.)
- "license" is used in the US noun form throughout; no "licence" anywhere in customer scopes ✅.
- All British spellings found anywhere live exactly where the sweep said: internal `files/*.md` working records — Navigation and Quiet Conversion Design (23: catalogue/labelled), Fresh Consumer Panel (4: colours/labelled, inside quoted panel evidence), Consumer Voice (2: labelled), Design System (1: grey), Concept Design (1: armour, V24) — **(c)** internal records / quoted evidence, plus Merch "Sport Grey" ×6 proper name (V19) and `@img/colour` **(d)**. Rewriting dated internal records would falsify them; the sweep's disposition is correct.
- Sole shipped-file British spelling was the lab.js comment — converted (V1/V2) ✅.

### 2.8 Other scopes checked, clean
`files/paid-masters/` (Timed Code-Lookup Drills master), `files/members-exclusive/` (4 docs), `files/site/calculators.html`, `glossary.html`, both HazMat pages, `files/site/timed-bank.js` (zero metric hits): **no kg, no °C, no liters, no British spellings**. Tutor corpus contains no metric beyond the EX-1/EX-2/EX-3 mirrors already counted. Pounds sanity check: narrative weight elsewhere in the estate is stated in pounds/lb where weights appear outside dosing — no competing kg narrative found.

---

## 3. Exception-list reconciliation

| Exception | In record? | Actually standards-stated? | Lane verdict |
|---|---|---|---|
| EX-1 kg — EMT Q118, 22 kg / 15–30 kg band, 0.3/0.15 mg devices | Yes | **Yes.** Junior/adult auto-injector band is the manufacturer/AHA-stated weight band; US pediatric EMS dosing is specified in kg by the standards themselves (item cites National EMS Education Standards — Anaphylaxis). Stem-in-pounds + band-in-kg would break the item's internal consistency | ✅ VALID — keep |
| EX-2 mg — aspirin 162–325 mg (AHA 2025 ACS); epi doses in EX-1 | Yes | **Yes.** Mg is the dosing unit in US prescriptions, protocols, and NREMT; no imperial drug-mass unit exists in clinical use | ✅ VALID — keep |
| EX-3 °C dual — IFC/NFPA 30 liquid-class thresholds 73.4°F (22.8°C), 100°F (38°C), 140°F (60°C), 73°F (22.8°C); FF-I 212°F (100°C); EMT 100.4°F (38°C) | Yes | **Yes.** Values verified at every cited location (V9–V14); NFPA 30 (2021) §4.3 citation carried in-item; all print imperial-first, which is the doctrine's preferred form | ✅ VALID — keep |
| **EX-4 (PROPOSED ADDITION)** — Oxygen in L/min: "nonrebreather mask at 15 L/min" + rationale "not a mask at 15 liters" (EMT bank; 36 L/min + liter occurrences across mirrors, §2.6) | **No** | **Yes.** Oxygen flow is stated in L/min by US EMS standards/practice universally; no imperial equivalent is in clinical use — same footing as EX-2 mg | ➕ ADD to register |
| **EX-5 (PROPOSED ADDITION)** — ERG dual-unit spill size "55 gallons / 208 liters or less" (Practicals; ERG2024 as printed, gallons first) | **No** | **Yes.** The ERG itself prints the pair; form is imperial-first dual-unit, exactly the EX-3 pattern | ➕ ADD to register |
| **EX-6 (PROPOSED ADDITION, borderline)** — Lab narrative blood-loss liters + flowmeter "liters per minute" (Lab data; source `gen_lab.py`) | **No** | **Partly.** Flowmeter L/min belongs with EX-4. The blood-loss figures ("a liter or more" femur, "liters" pelvis) are conventional US EMT-textbook quantities, but as written they are narrative teaching prose, not a quoted standard value — the weakest standards-stated claim in the estate. Register as a medical-convention exception **or** send to Eric for a pounds/pints ruling; do not silently convert (textbook figures are taught in liters) and do not silently keep without a register entry | ➕ ADD with flag for Eric's call |

**Reconciliation verdict: every exception in the sweep record is genuinely standards-stated — no registered exception fails (zero findings on that axis). The register is, however, INCOMPLETE: three standards-stated metric families in live customer copy (EX-4, EX-5, EX-6) are missing from it, and the mirror-surface enumeration for EX-1/EX-2/EX-3 is partial (F2).**

---

## 4. Style-rule stamp check

✅ **CONFIRMED.** `files/Brand Playbook.md` L65–66, section "Units & Language (Eric, Oct 19, 2026)" directly under Voice, reads (verified verbatim): *"Pounds, US imperial, American English. Customer-facing content — copy, banks, teaching content, product documents — states weight in pounds, never kilograms, and uses US imperial measures and American English spelling throughout. Exception doctrine: a value a cited standard itself states in metric … is accuracy content, not house style — it is never silently converted; dual-unit official values print imperial-first, and any proposed change to a standards-stated value goes to Eric."* — exactly as the sweep claimed, including the pointer to the sweep record. Note: the Playbook text itself says "never kilograms" without naming the liter/L-min carve-out; if EX-4–EX-6 are adopted, the Playbook's exception-doctrine sentence already covers them generically ("a value a cited standard itself states in metric (medication dosing per AHA/NREMT, code-stated thresholds, ERG distances as printed by the source)") — no Playbook change is required for the register additions to be doctrine-consistent, though naming "oxygen flow / ERG volumes" alongside the existing examples would close the loop.

---

## 5. Findings

**Severity counts: S1 = 0 · S2 = 1 · S3 = 2 · S4 = 1**

### F1 — S2 — Sweep census missed the liters/L-min family; its "zero metric measures" headline is false as written, and the exception register omits live standards-stated metric volume
The census evidently keyed on the British spelling "litres" (and "ml") and reported zero, while the estate's EMT copy uses American-spelled "liters"/"L/min" throughout: 26 `liter(s)` + 36 `L/min` file-occurrences across the EMT master, `emt.json`, tutor corpus, both `qotd-pool.js`, `emt.html`, `flashcards.html`, `diagdata.js`, Lab data (×3 surfaces + `gen_lab.py` source), and Practicals data (×3 surfaces + `gen_practicals.py` source). None of it appears in the census table or the exception list, yet the record's verdict claims "no narrative or customer copy anywhere stating … a measure in metric — zero conversions of customer copy were needed, because none existed." The *no-conversion* outcome is right (the values are standards-stated US medical practice / ERG dual-unit — §3, EX-4/EX-5), but the *record* overclaims zero, which is exactly the kind of statement a future pass would rely on. Remedy (for the parent/Eric, not this lane): add EX-4/EX-5/EX-6 to the register and correct the census note to "zero *British-spelled* litres; American-spelled liters/L-min present as standards-stated medical/ERG values, registered as EX-4–EX-6."

### F2 — S3 — Exception mirror enumeration is partial; a future conversion or edit keyed to the register would miss live surfaces
EX-1 is registered at 2 locations but lives in 5 customer files (+2 dev-artifact copies); EX-3's register notes `diagdata.js` mirrors but not `flashcards.html`, both `qotd-pool.js`, the baked `cfi.html/fi1.html/fi2.html` pages, or the tutor corpus mirrors of the same items; EX-2 likewise lives in `flashcards.html`/`qotd-pool.js`/`emt.html` beyond the 3 cited spots. All mirrors are currently consistent (same values, imperial-first) — this is a register-completeness defect, not a content divergence. Risk: any later Eric-approved change to a standards-stated value, applied only to registered locations, would silently desynchronize qotd/flashcard/corpus surfaces from the banks.

### F3 — S3 — Sweep location citations are stale in four places (content present in each case)
(a) `files/site/emt-pack.html` / `fi2-pack.html` / `fi1-pack.html` / `cfi-pack.html` do not exist — the baked surfaces are `emt.html`, `fi2.html`, `fi1.html`, `cfi.html`. (b) The `@page` mm rule is cited at `styles.css` L446 but sits at L354, and also exists in `files/app/styles.css` and `webapp/app/globals.css`, neither listed. (c) `build_pack.py` "Labelled" comment cited at L116, actual L123. (d) Verify-packet variant paraphrased as "73°F (23°C)"; actual text is "73.4°F (23°C)". Individually trivial; collectively they mean the record cannot be used as a mechanical checklist without re-locating each item (this lane had to remap 4 of 25 checks).

### F4 — S4 — Census counts are not reproducible as stated
The census table's "shipped estate" figures (kg 4, gram/mg 15, °C 26, British 6) do not match file-occurrence counts in the current estate (kg 20 in customer files, °C 74, mg 29) nor unique-item counts for °C (5 unique items). They appear to be an unstated hybrid (unique items × partial mirror set). No content consequence — every underlying item was located and classified by this lane — but the table should not be quoted as a census of the estate.

### Clean-zero attestations (verified, not assumed)
- True conversion misses in narrative/customer copy (class a, excluding the F1 register gap): **zero**.
- British spellings in shipped customer files: **zero**.
- Celsius-first or standalone °C: **zero** (74/74 imperial-first dual).
- Kilometres/km, kilogram word form, grams-as-weight, ml/mL, licence-as-noun: **zero** each.
- Registered exceptions that are NOT standards-stated: **zero** — EX-1, EX-2, EX-3 all verified standards-stated.

*Method note (amended after the full-estate background scan completed): the estate-wide scan over all scopes including tmp-build bulk files (generated views, preview-deploy snapshots, vault blobs) finished after the first write and CONFIRMS this report: (i) the non-dual-°C check printed zero exceptions across every scope — all °C everywhere is imperial-first dual-unit; (ii) all additional "meter" hits in tmp-build snapshots are the same device/verb uses (plus a code "progress meter" in the tutor provider) — class (d); (iii) narrative weights in tmp-build views/snapshots are the same pounds-stated items (e.g., 30/40-pound extinguisher rules, 15-pound patient, Btu per pound) — no new metric content; (iv) tmp-build L/min hits are generated views/snapshots of the same EMT/Lab items counted in §2.6 (customer-scope L/min total re-verified at exactly 36; the background tally's higher per-file figures double-count "liters per minute" via its alternation pattern). No finding changes.*
