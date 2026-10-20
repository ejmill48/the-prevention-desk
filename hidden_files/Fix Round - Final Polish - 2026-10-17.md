# Fix Round — Final Polish — 2026-10-17

Scope: the last team-buildable residuals from the re-scores (Design 12/15, Conversion 18/20, Retention 12/15). Sources only — no `build_all.py`, nothing committed; the Coordinator runs the integration build.

Files changed:
- `files/site/index.html` — home money + proof strip, question preview figure
- `files/app/index.html` — same strip, app wording/links
- `files/site/products.html` — "Inside the packets — previews" section (3 SVG scenes)
- `files/site/app.html` — section retitle (item 4)
- `files/app/demo.html` — flashcard Know / Still-learning pile parity (item 3) + explainer line
- `files/site/styles.css`, `files/app/styles.css` — `.pvfig` figure classes appended to both
- `files/app/tests/run-tests.mjs` — one new structural test for the pile pattern (suite 41 → 42)

No generators were touched: site index/products/app pages are static sources (the tmp-build generators only reference them in nav strings), so there is nothing to sync into `hidden_files/build-tooling/` this round.

---

## 1. Early money + proof on home — BUILT (site + app)

One compact strip, heading **"The math, and the proof — up front"**, three cards:

- **Cost contrast card** — uses only existing verified lines: the ICC Fire Inspector II **$320 exam fee** anchor ("One failed attempt at ICC Fire Inspector II costs another $320 exam fee"), **Guides $59 once**, and the Pocket Prep break-even in the general form the brief specified ("The big subscription apps run $15.99 a month, every month — a guide pays for itself in about 3.7 months and stays yours. No monthly bill, ever."). No new numbers.
- **Desk Check proof card** — the REAL published FF-I sample run, compact form, carrying the amber **SAMPLE REPORT** chip in the same style as the cert-page artifact: "Sample complete: 10 of 15. Verdict: **Close — one domain is dragging.** Strongest: Area 1 — Fire Department Organization & Communication, **2 / 2**. Weakest: **Area 6 — Hose, Water Supply & Fire Streams, 0 / 2** — that is where the next study hour goes." Site card links to the full report on the Firefighter I desk (`ff1.html`); app card links to the demo (`demo.html`, "Run the free diagnostic in the demo →").
- **Preview figure** — the practice-question SVG scene (item 2, scene i).

Placement: site home — directly after the Question of the Day section (QOTD not displaced; verified order QOTD < strip < "Built for the prevention side"). App home — directly after the hero credential strip, before the readiness/streak sections and "The app — the whole Desk".

## 2. Product-preview imagery — BUILT (inline SVG, honestly labeled)

Three stylized inline-SVG scenes — figures, not controls; no fake buttons; every scene captioned **"Preview — …"** and given `role="img"` + a full `aria-label`; all content is REAL Desk content:

- **Scene (i) — practice question:** the actual Firefighter I sample Q1 ("The recommended span of control for a supervisor at an emergency incident is:"), all four real options, the correct one (D — "Three to seven people, with five considered optimal") marked in the sample engine's own correct colors (#E3F2E1 / #4C9A4C), and the CODE CHECK pill rendered in the canonical style (amber-bordered #FDF3E0 pill, ink text) reading "CODE CHECK · NFPA 1010 §6.1". FF-I amber accent bar.
- **Scene (ii) — Desk Check verdict card:** the real sample numbers — "10 of 15", Firefighter I free sample run, "Verdict: Close — one domain is dragging", Area 1 bar 2/2 full, Area 6 bar 0/2 empty with ember outline, "Weakest domain named — the next study hour goes there." SAMPLE REPORT pill on the card.
- **Scene (iii) — Tab & Find / flashcards:** a 2021 IFC book with §503 / §906 / §1004 tabs; the real Lookup Racer item "Fire apparatus access roads → IFC §503"; a flashcard with the real FI-II deck card ("Apparatus access road: minimum unobstructed width?" → "20 feet", pill "2021 IFC §503.2.1") and the "✓ Know it · ↻ Still learning" pile marks.

Placement: scene (i) in the home strip on both homes; all three scenes in a new **"Inside the packets — previews"** section on `products.html`, directly after "Shop by track" and before the Products shelf (verified by position census). Brand law held: palette + Archivo/Inter only, per-track accents, no text on the amber/flame gradient end (scenes use flat fills; amber appears as borders/bars/pills only, with ink text on the #FDF3E0 pill = the canonical 13.83:1 chip), scenes are `<figure>` elements with no interactive affordance.

**Honest measurement note for the Design re-checker:** the original cap was measured as "0 `<img>` elements". These scenes are inline SVG, so a grep for `<img>` still returns 0 on all three pages — the imagery is real and visible, but the re-score should judge it on substance (rendered product imagery now exists on home + products) rather than the tag census.

All five SVG blocks parse as well-formed XML (ElementTree-verified).

## 3. App flashcard pile parity — BUILT

`files/app/demo.html` decks now mirror `files/site/flashcards.js` semantics:

- **Mark buttons** — after a flip, "✓ Know it" / "↻ Still learning" appear beside a live score line ("✓ Know it: N · ↻ Still learning: M · 💾 piles saved on this device").
- **Persistence** — piles per deck in localStorage key `pd_app_flashcards_v1` (site key is `pd_flashcards_v1`; same {know:[], learn:[]} index semantics, app-appropriate key), keyed by deck slug (fi2num, fi2bank, ff1, emt, ff2, fi1, fi2, cfi). All storage access try/catch-wrapped, like the site.
- **Queue build** — a deck (re)opens with only the un-sorted cards, shuffled; the count line carries "— ▶ picked up where you left off" when piles exist. If nothing fresh remains, the learning pile resurfaces; if the whole deck is known, a fresh full shuffle starts.
- **Picker continue state** — deck buttons show "· ▶ X known, Y still learning" and repaint on every mark.
- **Review** — the finish state ("Deck progress saved: X of T known, Y still learning…") offers "↻ Review the ones I'm still learning" (learning pile only) when the pile is non-empty.
- **Restart** — "↻ Restart this deck" clears that deck's saved piles and starts fresh.
- PLUS lock behavior unchanged: the `i<2 && !tier-plus` guard path is byte-preserved in behavior (locknote front, no mark buttons, picker repaint only). The explainer paragraph under the decks now discloses the piles ("Flip a card, then sort it… your piles save on this device…"), matching the site's disclosure.

## 4. Retitle — DONE

`files/site/app.html`: the section heading **"For investors & partners" → "For departments & partners"** (Design re-score condition). The section was not moved — verified it still sits below the "Download it — 30 seconds" install section, as the re-score required. Body copy and the pitch link were left as they were; only the heading changed.

---

## Validation

- **Site qa.py against sources:** `python3 ~/workspace/tmp-build/qa.py` — **ALL CHECKS PASSED** (37 pages; buy items linked 24 / in table 31, unchanged).
- **App test suite:** `node tests/run-tests.mjs` — **42 passed, 0 failed** (was 41; +1 new test "Flashcard piles: Know / Still-learning persist per deck, picker continue state, Review + Restart (site parity)" asserting the pile UI + storage key + engine functions ship in demo.html). No existing test needed adjustment — the PLUS bank-deck guard assertion passes unchanged.
- **JS syntax:** `node --check` on demo.html's inline script block — OK. (Site flashcards.js untouched this round.)
- **Pile flow, driven in a real DOM (jsdom over local HTTP):** 17/17 checks passed — setDeck(2) auto-draws card 1; flip reveals mark buttons + score line; Know persists `{"ff1":{"know":[1],"learn":[]}}`; Learn persists; picker shows "1 known, 1 still learning"; marking out the deck reaches the finish state with correct totals (know 5 / learn 1 of 6); Review starts a 1-card run of exactly the learning pile with the resume note; Restart clears the deck's piles; visitor setDeck(0) still lands on the PLUS locknote with no mark buttons.
- **SVG well-formedness:** all 5 scene blocks parse as XML.
- **Placement censuses (position-checked in the files):** site home QOTD < strip < prevention-side section; app home strip before `home-readiness`; products previews before the Products shelf; app.html retitle present, old heading absent, section still below the install CTA.
- **Generators:** none touched (see header note) — no build-tooling sync owed; `py_compile` not applicable this round.

## Residuals / notes for the Coordinator

1. The Desk Check compact card links to `ff1.html` (the full report lives mid-page in the generated sample-report block, which has no anchor id). Adding `id="samplereport"` would need a `sample_report.py`/`gen_certs.py` change — deliberately left out of this round's scope; the link lands on the right desk either way.
2. Baked views lag sources until the integration build, as with every fix round; the baked `<img>` census will still read 0 after the bake (scenes are inline SVG — see the measurement note in §2).
3. App initial page state (before any deck is picked) now also builds its queue from deck 0's piles, so a returning PLUS user resuming the FI-II Key Numbers deck gets the same continue behavior as any deck; visitor-facing behavior of that first screen is unchanged (same "Tap Start" front, same first draw).
