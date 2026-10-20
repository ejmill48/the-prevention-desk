# Packet Integration — 2026-10-17

**Task:** execute Parts 1–5 of the integration for Eric's Desk Packet, adopted in full Oct 17, 2026 ("Do what you recommend"). Dispositions: `files/Eric Desk Packet - Rulings and Reviews - 2026-10-17.md`. **Nothing committed — the Coordinator commits after verification.** All results below were verified on the built artifact (baked output / files on disk), not on intermediate summaries.

**Interpretation flagged up front (Part 1/2 boundary):** the brief says "the 9 drafts become live," but Assembly A's own arithmetic (42 kept + 8 = 50) and the brief's Part 2 total (50 + 40 = **90**) resolve it as **8 of 9 drafts live — S1–S7 + P1 in the bank; P2 stays in the master as a marked RESERVE draft.** The Remap Report §6 names P2 as the held margin ("P1 or P2"). This reading is the only one consistent with both numbers, and it is what was built.

---

## PART 1 — EMT Assembly A — ✅ DONE

EMT master (`files/sample-pack/Free Sample Pack NREMT EMT v1 - DRAFT.md`) rewritten and verified by bankparse + byte-level integrity diffs against the pristine original:

- **Live bank section** — `## The 90 questions — Assembly A + Wave 1 (approved Oct 17, 2026)`: 42 kept originals in original order, then drafts S1–S7 + P1, then the 40 Wave 1 standard questions; all renumbered Q1–Q90; draft brackets stripped; `*Current-plan domain:` labels on every question.
- **The 6 bucket calls stand as assigned** (no relabeling was needed — the master already carried them): Q16/Q25/Q31 → Primary Assessment; Q41 → Secondary Assessment; Q50 → Scene Size-Up & Safety; Q43 → Patient Treatment & Transport.
- **Guide drill pool** — the 8 surplus Treatment questions (Tier 1 {Q9, Q20, Q24, Q27, Q42} + Tier 2 {Q26, Q29, Q34}) moved to a `## Guide drill pool` section, relabeled **DP1–DP8**, domain labels kept, marked as guide-only. They are NOT in the shipping bank (import_banks and bankparse read only `**Q\d+.` blocks in the live section).
- **Reserve draft** — P2 in its own `## Reserve draft` section, bracket: "RESERVE DRAFT — held out of Assembly A as margin."
- **Distribution paragraph rewritten** to the n=90 truth (see Part 2 table) and propagated: master front matter, `gen_certs.py` EMT text, webapp parity strings.
- **The gated EMT accuracy line is LIVE**: the previously commented-out ACCURACY_EVIDENCE line in `gen_certs.py` is uncommented with a gate-event comment ("Assembly A approved Oct 17, 2026"), and the baked `emt.html` carries it verbatim: *"This bank is built on the NREMT test plan that launched April 7, 2025 — Scene Size-Up & Safety, Primary Assessment, Secondary Assessment, Patient Treatment & Transport, Operations — with every domain inside the exam's published weight bands."*
- Integrity: every kept original and bench item is byte-identical to the original except renumbering; drafts/W1 items identical modulo bracket strip (+ domain line on S/P drafts).

## PART 2 — Wave 1 integration — ✅ DONE

### FF-I Wave 1 → LIVE (bank 50 → 100)
Each of the 50 F1W items was relocated into its proper `## Area N` section of the FF-I master after the originals, citation suffix stripped, all 100 renumbered in file order, area heading counts and front matter updated. Flag dispositions = ship as drafted, hedges in place (F1W-09 steel "on the order of" ~1,000°F; F1W-26 NFPA 291 colors with disclosure; F1W-32 "a common convention"; F1W-24 drafting lift qualitative). Zero flagged blocks.

**Per-area counts (bankparse-verified):** A1 8 · A2 10 · A3 7 · A4 10 · A5 8 · A6 12 · A7 7 · A8 7 · A9 10 · A10 6 · A11 4 · A12 6 · A13 5 = **100**. **Key balance A×26 B×24 C×26 D×24** (max 26%).

### EMT Wave 1 → 40 standard LIVE; 10 TEI pilots HELD
The 40 standard-format questions joined the bank (Part 1 structure above). **The 10 TEI pilots did NOT enter the live bank** — they sit in a `## TEI-PILOT items` master section keeping their `**W1-##.**` labels (which also keeps them out of import_banks, whose `**Q\d+.`-only matcher would crash on a multi-select answer line). TEI inventory — ordering: W1-07 (Primary), W1-25 (Operations), W1-34 (Primary), W1-49 (Operations); multi-select: W1-10 (Primary), W1-19 (Treatment), W1-22 (Treatment), W1-28 (Scene), W1-39 (Primary), W1-45 (Treatment). They join when the TEI engine ships.

Flag dispositions verified in the shipped text: W1-18 stem pins systolic ≥110; W1-43 keyed conditioned on no-refreeze; W1-03 fit-tested respirator; W1-42 small sips if alert/swallowing; W1-29 ~20 ft / two stories. (W1-07's disposition rides with the TEI hold.)

### EMT distribution at n=90 — ALL FIVE DOMAINS INSIDE THEIR OFFICIAL BANDS

| Domain | Count | Share | Published band |
|---|---|---|---|
| Scene Size-Up & Safety | 16 | 17.8% | 15–19% ✓ |
| Primary Assessment | 37 | 41.1% | 39–43% ✓ |
| Secondary Assessment | 7 | 7.8% | 5–9% ✓ |
| Patient Treatment & Transport | 20 | 22.2% | 20–24% ✓ |
| Operations | 10 | 11.1% | 10–14% ✓ |

No rebalancing beyond the approved calls was needed or done. **Key balance A×23 B×24 C×22 D×21** (max 26.7%). Pediatric share at n=90: 14/90 = 15.6%.


---

## PART 3 — Regenerate + counts truth pass — ✅ DONE

### Counts arithmetic (the new live truth)
- Bank questions: FF-I **100** + EMT **90** + FF-II 50 + FI-I 50 + FI-II 50 + CFI-I 50 = **390**
- Plus the FI-II timed bank (a distinct 50, zero stem overlap) = **440 total corpus**
- Every printed count now equals this: webapp hero `<b>350</b>` → **440**; `gen_certs` facts/cards (FF-I "100-question bank", EMT "90-question bank"); webapp `lib/certs.ts` sampleNotes (FF-I 100, EMT 90; others unchanged); webapp `lib/products.ts` system blurb/includes now read a new per-cert **`bankSize`** field on CertInfo (ff1 100, emt 90, rest 50 — counts are data, never hardcoded); the webapp Exam System page prints `info.bankSize` in both its locked and unlocked states; static home door cards (FF-I 100, EMT 90); `gen_flashcards` "Full 50-card decks" copy (now false for two banks) replaced with number-free truth ("Full-bank decks — every card, every domain"); `build_pack.py` sample-render count rewrites generalized by regex so future bank growth can't silently falsify them. Exam-fact "50"s (Exam 67's 50 questions, the FI-II 50-question Exam Sim) are untouched — they describe the exams, not our banks. A stale comment in `/api/grade` ("No bank holds more than 50 questions") was corrected; the actual payload cap was already 200, so no functional change was needed.
- import_banks output confirms the data: `ff1 100 · emt 90 · ff2 50 · fi1 50 · fi2 50 · cfi 50 — TOTAL bank questions: 390`, flagged 0 everywhere.

### QOTD constants
- **N = 390** (was 300) · **STEP = 89 (unchanged** — 89 is prime and coprime with 390 = 2·3·5·13; the generator's auto-increment confirmed it in place) · **EPOCH = 20742 (unchanged)**.
- Verified: the pick function yields **unique picks across the full 390-day cycle** (computed exhaustively); pool[0] is unchanged (FF-I unity of command — the day-20742 archive anchor holds); day 20743's pick re-maps into the enlarged FF-I bank, the designed behavior, and the `lib/questions.ts` QOTD comment now documents the new anchor state. `qotd_pool.py` carries a dated pool-history note; baked `qotd-pool.js` emits `QOTD_N=390, QOTD_STEP=89`.
- ⚠️ **FOR THE COORDINATOR:** the `prevention-desk-daily-health` cron instructions carry N=300/STEP=89 constants — update to **N=390 / STEP=89** (EPOCH 20742 unchanged). I do not edit crons; flagged here per the brief.

### Sample reports — ALL FOUR samples changed; ALL FOUR reports regenerated from real runs
Both deterministic sample algorithms (static `build_pack` allocation; webapp `sampleFor`) re-drew on the enlarged banks, so per the §3B regenerability rule every published artifact was regenerated from an actual run of the NEW sample. Wrong-answer rule for every miss, stated in each record: **(answerIndex + 1) mod 4**. Each run: **10/15, verdict "Close"**, ≥1 domain at 100%, ≥1 below 50%, weakest named per its surface's tie rule.

| Surface run | Strongest | Weakest | Record |
|---|---|---|---|
| Static FF-I | Area 1 — Organization & Communication 1/1 | Area 6 — Hose, Water Supply & Fire Streams 0/2 | `Sample Report Run Record - FF-I (static) - 2026-10-17.md` |
| Static EMT | Primary Assessment 6/6 | Scene Size-Up & Safety 0/3 | `Sample Report Run Record - EMT (static) - 2026-10-17.md` (NEW — closes a pre-existing gap: the static artifact previously cited the webapp run, whose numbers did not match it) |
| Webapp FF-I | Area 1 — Organization & Communication 1/1 | Area 3 — Building Construction 0/1 | `Sample Report Run Record - FF-I - 2026-10-17.md` |
| Webapp EMT | Primary Assessment 6/6 | Scene Size-Up & Safety 0/3 | `Sample Report Run Record - EMT - 2026-10-17.md` |

Consumers updated from the runs: `tmp-build/sample_report.py` REPORTS (ff1 + emt), webapp `lib/sampleReports.ts` (ff1 + emt) — and the baked cert pages verified to render the new numbers. **Home proof card + SVG preview scenes** (identical in `files/site/index.html` and `files/app/index.html`) regenerated from the new STATIC FF-I run: strongest line now Area 1, **1/1** (was 2/2); weakest unchanged (Area 6, 0/2); the SVG scene now quotes the new sample's Q1 — the mayday radio-transmission question, keyed answer marked, CODE CHECK chip "NFPA 1010 §6.2" — replacing the old span-of-control scene.

### EMT ungate — ✅
`gated: "emt-line"` removed from `emt-voucher-bundle` in webapp `lib/products.ts` (gate comments updated to record the Oct 17 opening). The bundle and the EMT products now render — verified in the prerendered `/products` HTML. Checkout posture unchanged: nothing can be bought until the store is live. The bundle's LS variant is still created **inactive until the store goes live** (sitting docs updated to say exactly that). Static already showed the line — surfaces are now consistent.

### Tutor corpus — ✅ re-run on the enlarged banks
`scripts/build-tutor-corpus.mjs` re-run after import_banks: **513 chunks (was 423), 440 questions** (390 bank + 50 timed), 0 flagged excluded. Assembly A + W1 standard content now enters legitimately as approved content. The boundary was re-verified by stem probe: **zero** of the 10 TEI stems, 8 bench stems, or the P2 reserve stem appears in the corpus, the bank JSONs, the QOTD pool, or diagdata.

### ⚠️ Entitlement gap FOUND and fixed (flagging for the Coordinator)
`lib/entitlements.ts canAccessSystem` honored `${cert}-system`, systems-bundle, all-access, career-track, and PLUS — but **not** the Exam Room Kits or the EMT Voucher Bundle, even though those products include the Exam System and the profile page already handed their buyers an "Open the Exam System" link; the 0002 RLS policy mirrored the gap. A kit buyer who couldn't open the included system is a launch-blocking defect the sitting test-order sweep would have caught. Minimal fix, in scope because Part 5 requires the FF-I Kit to work as a faithful mirror: `canAccessSystem` now also honors `${cert}-exam-room-kit` (any cert) and `emt-voucher-bundle` (emt), and the 0002 policy gained the matching clauses (`cert || '-exam-room-kit'`, plus the emt voucher clause).


---

## PART 4 — P5 officer door — ✅ DONE (all three surfaces)

"🏢 Buying for a crew? Crew packs from $69 a seat — departments & academies →" added **after** the ruled doors, which stay first and visually primary:

- **Static site** (`files/site/index.html`): full-width door card at the end of "The two front doors" section → `products.html#crew`; `id="crew"` added to the "For departments & academies" section of `products.html` (qa.py validates the fragment).
- **App** (`files/app/index.html`): a fourth door linkcard after the three ruled linkcards (academy / EMT class / prevention) → `pricing.html#crew`; `id="crew"` added to the departments section of `pricing.html`.
- **Webapp** (`app/page.tsx`): door card after the EMT trio in the doors section → `/products#crews` (the `id="crews"` anchor already existed on the products page).

## PART 5 — FF-I Exam Room Kit ($169) — ✅ BUILT (faithful FI-II mirror)

- **Static:** `buy_gen.py` gained `ITEMS['ff1-exam-room-kit']` ($169, bundle-class: no PLUS price/key, options all-access + plus) and the `kit-ff1.html` page generator mirroring `kit-fi2.html` section for section; FF-I Guide/System pages now cross-sell the Kit (mirroring the FI-II pattern); `gen_certs.py` KITCARDS gained the `ff1` card (the baked `ff1.html` links `kit-ff1.html`); `products.html` gained the FF-I Kit card beside the FI-II one. buy.html now carries **32 items**.
- **Webapp:** `lib/products.ts` gained `ff1-exam-room-kit` (bundle, $169, **no plusPrice** — PLUS 10% structurally cannot stack); new route **`app/kit/ff1/page.tsx`** mirroring `/kit/fi2`; profile library links case added; the cert-page kit link generalized from `fi2-exam-room-kit` to any `*-exam-room-kit` (`/kit/${cert}`); the products page needed no change (bundle filter picks it up — verified in prerendered HTML).
- **App:** `files/app/data.js` KITS array gained the FF-I Kit entry in the FI-II entry's exact shape (renders through the existing kits surfaces).
- **Catalog/seed:** `0002_seed_products.sql` extended in place (idempotent upsert): `('ff1-exam-room-kit', 'Firefighter I — Exam Room Kit', 'bundle', 16900, null)`; header counts updated **33 → 34 slugs**; LS note updated to **29 variants created / 28 live** (the voucher bundle is the one inactive variant).
- **Kit content** (per the packet spec): exact-edition materials — IFSTA *Essentials of Fire Fighting*, **8th edition** (with the warning that the 7th teaches retired NFPA 1001 (2019); the 8th is written to NFPA 1010 (2024) Ch. 6/7, 23 chapters per IFSTA's own description) + NFPA 1010 itself + the academy's own packet (which outranks the list); **"Find your testing authority"** walkthrough stating plainly that **no national FF-I ticket/exam/testing company exists**, the state fire marshal / state academy route, IFSAC/Pro Board, and five questions to ask the authority; **JPR study map** pairing all 13 areas (with the live bank counts 8/10/7/10/8/12/7/7/10/6/4/6/5) to Essentials topic titles — matched **by chapter title**, deliberately printing no 8e chapter numbers (the only chapter list search returned was the 7th edition's, and printing it would have been fabrication); written + skills-day checklists framed as the common academy pattern. **No ISBN, no prices, no fees printed** — none were verified for this title; Amazon is a title search through the same dormant-tag pattern as the FI-II Kit; publisher links are the IFSTA and NFPA homepages only.

### Sitting-doc deltas (all applied)
- `files/Launch Tap-Through Pack - 2026-10-17.md`: §2 header → **29 variants created / 28 live**; creation-table **row 29 added** (Firefighter I — Exam Room Kit, `ff1-exam-room-kit`, $169, live); "Launch-day additions — 2" → 3; the 28-products/IDs mentions (test-mode recreation, LS env map, live-mode step) → 29; §3 seed note 33 → **34 slugs**; voucher row reworded — inactive until the **store goes live** (the EMT gate opened Oct 17 with Assembly A; the bundle joins the test-order sweep).
- `files/Launch Sitting Checklist.md`: "28 are created of the 33 catalog slugs" → **29 of 34**; voucher wording updated (joins the sweep; both Kits named); seed note → 34 slugs with `ff1-exam-room-kit` added.
- `files/Go-Live and Revenue Outline - 2026-10-17.md`: 28 variants / 27 live → **29 / 28**, voucher note updated.

---

## VALIDATION — all green

- **`build_all.py`: BUILD OK** — full pipeline (build_pack → gen_diagdata → gen_certs → gen_qotd → buy_gen → gen_flashcards → gen_studyplan → import_banks → qa.py → app tests → bake → F1 guard → baked a11y guard → ZIPs). Baked pages **104** (was 101; +kit-ff1 across tiers), aria-live 136 (floor 132). **App tests 42/42 — unchanged; no count assertions needed updating**, because the enlarged banks legitimately change no app-test fixture.
- **Webapp: `npm run build` clean (42 routes, `/kit/ff1` among them), `npm run lint` clean.** One type error was caught and fixed during the build (`info.bankSize`, not `p.bankSize`, in certProducts' scope).
- **Censuses (scripted, on the built artifact):**
  - Printed question counts == live counts everywhere grepped (site + app + webapp sources and baked views): no "350", no FF-I/EMT "50-question bank" claims remain; exam-fact 50s verified as exam facts.
  - QOTD: N=390/STEP=89/EPOCH 20742 in both generators and the baked pool file; full-cycle uniqueness proven exhaustively.
  - Boundary: TEI-PILOT / RESERVE / drill-pool markers and all 19 held stems (10 TEI + 8 bench + 1 reserve) absent from bank JSONs, packdata, diagdata, qotd-pool.js, baked views, and the tutor corpus — **0 leaks**.
  - ⚠️ = 0 on all shipped surfaces (qa.py guard green in the build; the only baked ⚠️ is a deliberate "Print is what goes into the room" callout in kit-fi2.html; internal bake-excluded pack renders carry flag-history prose only).
  - EMT n=90 distribution: all five domains inside their published bands (table in Part 2).
  - Sample-report artifacts on the baked cert pages match the four new run records exactly.
- **Build-tooling sync copies refreshed** in `hidden_files/build-tooling/` for every generator changed (build_pack, gen_certs, buy_gen, gen_flashcards, sample_report, qotd_pool, import_banks).

## Open items for the Coordinator
1. **Cron constants:** update `prevention-desk-daily-health` instructions N=300 → **390** (STEP stays 89, EPOCH 20742).
2. **Entitlement fix awareness:** the kit/voucher `canAccessSystem` + 0002 RLS clauses (Part 3) — in-scope via Part 5's mirror requirement, but it touches the security surface; the sitting hard gate should include a kit-owner system-access proof in the test-order sweep (both Kits are already in the sweep).
3. **P2 interpretation** (Part 1 header): P2 held as RESERVE per the Remap Report's margin call and the 50/90 arithmetic; if the Coordinator reads the adoption differently, P2 is one bracket-flip from live.
4. Nothing else outstanding: Parts 1–5 are complete and validated; **no commits made** — ready for Coordinator verification and commit.
