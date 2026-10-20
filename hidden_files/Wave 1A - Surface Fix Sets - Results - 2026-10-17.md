# Wave 1A — Surface Fix Sets — Results — 2026-10-17

**Scope executed:** Landing set (LANDING-1…10) · REVIEW-1 · webapp /officers route · Inspector copy-truth set (B1–B9 + H11 residual) · HazMat parity set (G6/G7/G9/G11) · Records riders (Roadmap §4.5).
**Base:** HEAD `9eb9b5b` (L0 foundation signed). **Finish:** one sequential `build_all.py` pass — site QA **ALL CHECKS PASSED** (52 pages), app tests **116/116**, baked a11y guard passed, F1/F3 guards clean; webapp `next build` green (63/63 pages, `/officers` + `/signup` present) and `eslint` clean. Tree after commits: clean except the two pre-existing modifications that predate this wave (Foundation Fix Loop results, evolution-backlog — not touched).

**Commits:**
- `bb18970` — Wave 1A (static + app): Landing set, REVIEW-1 placements, Inspector copy-truth, HazMat parity
- `9b11a9a` — Wave 1A (webapp): /officers route, Landing set, REVIEW-1, Inspector mirrors, HazMat parity + signup interest
- `4baba3e` — Wave 1A (records): Roadmap §4.5 percentage corrections + HazMat G6 carry note
- `0272948` — Wave 1A (tooling): re-sync generator copies (gen_certs, buy_gen, qotd_pool, gen_qotd), cmp-verified

---

## 1. LANDING SET — item-by-item

- **LANDING-1 (app Exam Sim contradiction) — FIXED.** Truth determined from the demo itself: the Exam Sim card in `files/app/demo.html` is `data-lock="plus"`. The false text was the app home "Free demo" card, which listed the Member Sprint, games, and decks as free **and** the 50-question Exam Sim as demo content. Rewritten to the true layering: free 15-question sample diagnostic (no account) · free member account unlocks the 25-Q Member Sprint, Play & Practice games, flashcard decks · PLUS unlocks the 50-question Exam Sim at true Exam 67 pace · every run domain-scored naming the weakest domain. The PLUS card already stated this correctly and is unchanged.
- **LANDING-2 (Practicals doorway, all three homes) — FIXED.** Static home: new "🧰 Practicals — the hands-on half" section (FF skills / CFI 17-activity practicum / ICC no-practical honesty cards into the cert pages). Webapp home: a fourth feature in "Built different, on purpose" ("Practicals — the hands-on half", linking the FF-I Practicals). App home: new Practicals section with three cards linking out to the website cert pages (the app's disclosed pattern for web content).
- **LANDING-3 (webapp Profession strip) — FIXED.** New "More than the exam" section on `webapp/app/page.tsx` after Pathways: Success → `/profession/success`, Mental Health Corner → `/profession/wellbeing`, Officers & Departments → `/officers`, at static parity.
- **LANDING-4 (Help Now beside the Corner line) — FIXED.** Static: every footer (45 pages via scripted pass + `gen_certs.py`/`buy_gen.py` FOOTER) now reads "…Mental Health Corner → · Help Now →"; a standalone "Need help right now? Help Now — the crisis lines, one tap →" line added under the Profession strip cards on static home and on profession.html (the Corner cards are link-cards, so no nested anchors). Webapp: `layout.tsx` footer gains the Help Now link to `/profession/wellbeing/help-now` beside the Corner line, and the home Profession strip carries the same direct line (home → Help Now is now 1 tap on the webapp). App footer already linked help-now.html — no change needed there.
- **LANDING-5 (hero-adjacent HazMat + D/O) — FIXED.** One line per surface naming HazMat (Awareness · Operations) + Driver/Operator as in development: static home (after the hero strip), webapp home (after the strip, linking the three desks), app home (after the strip).
- **LANDING-6 (app title/meta) — FIXED.** `<title>`, og:title → "The Prevention Desk App — Firefighter, EMT & Fire Inspector Exam Prep"; description/og:description now name firefighters, EMTs, and fire inspectors.
- **LANDING-7 (static hero join element) — FIXED.** One join link inside the hero block ("Join free — email only — and save your sample results →" → profile.html); the free-sample CTA keeps primacy (unchanged, first, styled primary).
- **LANDING-8 (webapp hero CTA) — FIXED, one named deviation.** Hero primary CTA now targets `#start` (it previously jumped past the sampler to #tracks). **Deviation:** the sticky phone CTA ("Try the free sample") still targets `#tracks` — left as-is deliberately: its label promises the sample, and the per-cert sample links live in #tracks; recorded here for the audit rather than silently diverging from the dossier line.
- **LANDING-9 (static nav trim) — FIXED as demote-to-footer.** Primary nav 12 → 9 links (Home, Products, Free Sample Pack, Members, Play & Practice, Code Calculators, FAQ, About, Contact). Glossary, Prevention Updates, and Inspector Careers moved into the footer link row on every page — **zero destination loss** (every page's chrome still reaches all 12 destinations). Applied via `gen_certs.py` NAV + `buy_gen.py` NAV + scripted pass over 45 static pages; the compact-footer trio (flashcards/profile/study-plan) got the same three links appended to their footer row, and gen_flashcards/gen_studyplan copy chrome from profile.html at build, so the trim propagates. **Deviation (named):** the contaminated `*-pack.html` deliverables were excluded from the chrome pass — they are never published and keep their old chrome; `build_pack.py`'s separate older template was likewise untouched.
- **LANDING-10 ($104 EMT retake) — FIXED (static + app); webapp half N/A with evidence.** The $320 cost-contrast card on static home and app home now also states: "Studying for the EMT exam instead? A failed NREMT attempt costs the $104 application fee again — every attempt." The FI-II-specific $320 block lower on the static page is correct as-is and untouched. The webapp home carries **no** $320 contrast card (grep-verified before editing), so there was nothing to correct there — recorded N/A, not silently skipped.

## 2. REVIEW-1 — Codie Harrington

Placed **verbatim** (all five paragraphs + the ⭐️⭐️⭐️⭐️⭐️ "An Exceptional Study Resource" heading) with attribution exactly **"— Codie Harrington, preview tester"** and one truthful framing line ("Printed verbatim, with her permission. Codie prepped with a preview of the Desk, then passed her ICC Fire Inspector I exam.") in **five** placements, one instance each:

1. Static home — inside "The math, and the proof — up front".
2. Static FI-I cert page — new `REVIEWS = {'fi1': …}` in `gen_certs.py`, rendered via a `__REVIEW__` placeholder between the products section and Pathway Next.
3. App home — inside its identical math-and-proof section (a proof area exists there, so the app is included; no gap to record).
4. Webapp home — "What the first reader said" section after the founder section.
5. Webapp FI-I cert page — conditional `slug === "fi1"` block after PathwayNext.

Census: "Codie Harrington" appears on exactly those 5 surfaces, 1 review instance each. No other testimonial content exists anywhere; the honest-start framing elsewhere is untouched.

## 3. WEBAPP /officers ROUTE

- **Built** `webapp/app/officers/page.tsx` at parity with static officers.html: hero, "The rooms" (Crew Readiness → `/products#crews` with the ruled $345/$589 crew figures, Department Purchasing, Officer Development library), the four-entry Training Resources starter shelf (NFA, NIOSH, Everyone Goes Home®, WA FTA — same external doors), the Bureau Plan section, the Inspector Careers / Mental Health Corner cross-links, and the mailto "Request training material" card. Metadata mirrors the static page's title/description.
- **D/O deviation fixed:** the webapp Driver/Operator page's officer cross-link no longer points at `/products#crews`; it now reads as the static page does — "the officer area is this desk's next room" → `/officers`.
- **Chrome/sitemap parity:** `app/sitemap.ts` staticRoutes gains `"/officers"` (static sitemap.xml already carried officers.html); the layout footer gains an "Officers & Departments" link beside "Crew packs". Route confirmed in the production build output (`├ ○ /officers`).

## 4. INSPECTOR COPY-TRUTH SET (B1–B9 + H11 residual)

- **B1 ($69 ownership attachment + $236) — FIXED in both generators of record.** `gen_certs.py` NEXTPATH['fi1'] and webapp `Practicals.tsx` PathwayNext fi1 now state: FI-II Guide $39 at the owner price; "The FI-II Exam System is $69 **once you own the FI-II Guide** — the owner upgrade attaches to the Guide for the same title"; and the ladder total at the FI-I exit: "$59 + $39 + $69 + $69 = **$236** all-in on the owner path" (arithmetic verified).
- **B2 (FI-II → CFI ladder chain; H11 residual) — KILLED everywhere reachable.** Replaced in: static home + products pathway cards, gen NEXTPATH fi1/fi2/cfi, webapp PathwayNext fi2/cfi, and the app home inspector-pathway card ("the top rung" instance found during the residual sweep). Replacement model everywhere = the corrected sentence's substance ("Fire Inspector II requires Fire Inspector I certification… the CFI (NFPA 1030) is a separate credential you can sit on a high-school diploma"). Post-edit census: `tops the ladder|top rung|One rung remains|top of the inspector ladder` = **0** across site/app/webapp (contaminated pack deliverables excluded by rule).
- **B3 (kit disclosure) — FIXED on all four surfaces** (static kit-fi2 + kit-ff1, webapp /kit/fi2 + /kit/ff1): "(affiliate link)" labels removed (4 total); disclosures reworded to the true conditional state — links are plain untagged searches today and earn nothing; they become affiliate links when the Associates tag is applied at launch, and the disclosure will say so then. Census: "(affiliate link)" = 0; "participant in the Amazon Associates Program" = 0.
- **B4 — FIXED.** Static products roadmap line now reads "**Next:** NFPA CFI (1030) and CFPS." (The webapp products page has no equivalent line — grep-verified.)
- **B5 — FIXED.** `webapp/lib/products.ts` All-Access includes now read "NFPA CFI-I — guides and exam systems".
- **B6 — FIXED (slug-scoped).** `gen_certs.py` `accuracy_block` is now slug-aware: the CFI page's header reads "Checked against the standard this exam tests" and scopes verification to the CFI-I bank's published shelf (NFPA 1031 (2014), the 2021 code set, IFSTA 8th ed.); all other desks keep the current-edition line, which is true for them.
- **B7 — FIXED on both surfaces.** inspector-career (static + webapp): "The Desk's CFPS desk is decided; it builds after launch, and the Desk List hears when it opens." (was the false "decided and in build").
- **B8 — FIXED at the generator.** `scope_banner(c, top=True)` emits an `<h2>` variant for the top placement and the `<h3>` original at the product placement. Verified on the regenerated cfi.html: heading order h1 → h2 (banner) → h2 (About); banner heading count = 1× h2 + 1× h3; no skip, no duplicate h3.
- **B9 — FIXED, one extension.** `webapp/lib/certs.ts` qotdLabel → "NFPA CFI-I · NFPA 1030"; `qotd_pool.py` NAMES['cfi'] → 'NFPA CFI-I'; archive filter buttons → "📏 NFPA CFI-I" in **both** archive builders (`gen_qotd.py` and the second template inside `gen_certs.py`, found during the sweep). Extension: the app demo's diagnostic display name in `diagdata.js` also read "NFPA CFI" — corrected to "NFPA CFI-I" (the name carries forward through gen_diagdata regeneration, so the fix persists). Verified live: regenerated qotd-pool.js labels the desk "NFPA CFI-I".

## 5. HAZMAT PARITY SET

- **G7 (stale line) — FIXED.** Static Awareness Practicals card: "…HazMat Operations first among them" → "— HazMat Awareness first, written to its own two-station practical" (ruled authoring order: Awareness first).
- **G9 (webapp Practicals grammar) — FIXED on both routes.** /cert/hazmat-awareness and /cert/hazmat-operations now carry the static grammar: "🧰 Practicals — the hands-on half" lede (the static pages' own text), the Skill Sheets card (badge "In development", h3 "Skill Sheets — in development", the static description text), and the state-aware `PracticalsCta` (join → the interest-tagged signup link; member → library framing + /profile), mirroring `Practicals.tsx`'s SkillsPracticals idiom.
- **G6 (1072↔470 layering) — FORMALLY CARRIED.** Decision recorded as a dated addendum in the HazMat dossier (`hidden_files/Section Completion Review - HazMat Desk - 2026-10-17.md`): Operations citations lock to **"470 framework; WA's published Operations packet is keyed to NFPA 1072 (2017)"** for all Operations authoring until WA's re-keying is confirmed from the state's own pages. Page wording confirmed consistent (both Operations surfaces print the "former NFPA 1072 operations content" lineage). The underlying state action is WA's — not resolved by guess.
- **G11 (demand capture) — BUILT, no prices, no products (HAZ-W holds).** Webapp: both HazMat routes' join links (Practicals CTA + in-development card) → `/signup?interest=hazmat-awareness|hazmat-operations`. The signup page (refactored to the codebase's `useSearchParams` + Suspense pattern) pre-checks the matching interest, names the arrival desk, and offers both HazMat desks as interest checkboxes distinct from cert targets; validation passes on an interest alone. The value threads `signUp(…, interest)` through `lib/auth.tsx` into (a) Supabase signup metadata as an extra `interest` key (inert to the 0003 trigger, which reads only display_name/target_certs) and (b) the dev store's profile record (`Profile.interest`). Static: HazMat join links → `profile.html?cert=hazmat-awareness|hazmat-operations`; profile.html reads the param, shows an interest banner in the visitor signup card, and stores `pd_interest` in localStorage. App HazMat listings link out to the static pages, so the tag flows through.

## 6. RECORDS RIDERS — Catalog Roadmap §4.5

Recomputed on the printed bases (Exam System vs $99/seat list; Guide row vs $59):

| Cell | Printed | True value | Disposition |
|---|---|---|---|
| Exam System Crew 5 ($69.00/seat) | −30% | −30.3% | ✓ correct, untouched |
| Exam System Crew 10 ($58.90/seat) | −38% | **−40.5%** | **Corrected** |
| Guide Crew 5 ($55.80/seat) | −29% | **−5.4% (≈−5%)** | **Corrected** |
| Guide Crew 10 ($49.90/seat) | ≈−15% | −15.4% | ✓ correct, untouched |

Both corrections carry a dated annotation in the file's existing style (`[Corrected Oct 17, 2026 (Wave 1A records rider): …]`), stating the printed bases and the recomputed values. **No prices changed** — the per-seat figures ($69.00 / $58.90) were not touched.

## Censuses (post-build)

- Testimonial content: **exactly Codie's review**, 5 placements × 1 instance (static home, static fi1, app home, webapp home, webapp fi1). No other review/testimonial text on any surface.
- "Eric Miller" on customer surfaces: **0**. "Boeing": **0**. "$135" / "$259": **0**.
- Ladder-chain phrases (`tops the ladder` / `top rung` / `One rung remains` / `top of the inspector ladder`): **0**.
- "(affiliate link)" labels: **0**. CFI QOTD labels read CFI-I across pool, archive filters, webapp certs, diagdata.
- Counts printed equal live counts: no count copy was altered except labels above; the pipeline's own bank census (390 + 50 timed, QOTD N=390) regenerated unchanged.

## Deviations named (complete list)

1. **LANDING-8:** the sticky phone CTA still targets `#tracks` (its "Try the free sample" label matches the #tracks sample grid); only the hero primary CTA moved to `#start`.
2. **LANDING-9:** executed as demote-to-footer rather than link deletion, to honor "zero destination loss" literally — all 12 destinations remain in every page's chrome.
3. **Contaminated deliverables excluded:** `files/site/*-pack.html` and `build_pack.py`'s older template did not receive the nav/footer pass (never published; contamination discipline).
4. **B9 extension:** `diagdata.js` cfi display name corrected alongside the three named label sites; `gen_certs.py`'s second archive template corrected alongside `gen_qotd.py`.
5. **LANDING-10:** webapp half is N/A (no $320 card exists on the webapp home — grep-verified); the $104 sentence was added to the static **and app** cards for parity.

## Pipeline

- `build_all.py`: **BUILD OK** — site QA all checks passed (52 pages), app tests 116/116, bake + F1/F3 security guards clean, baked a11y guard passed (148 pages), ZIPs refreshed.
- Webapp: `next build` green (63/63), `eslint` clean. One lint error found and fixed mid-wave (signup set-state-in-effect → house `useSearchParams` + Suspense pattern), then both re-run green.
- Generators touched: `gen_certs.py`, `buy_gen.py`, `qotd_pool.py`, `gen_qotd.py` — all four re-synced to `hidden_files/build-tooling/` and cmp-verified (commit `0272948`).

*Wave 1A complete. Wave 1B items (B11 timed-bank citations, B12, B13, EMT/Firefighter proof sets, remaining Platform parity) untouched, as scoped.*
