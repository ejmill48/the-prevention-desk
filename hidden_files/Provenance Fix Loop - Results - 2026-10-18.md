# Provenance Fix Loop — Results — 2026-10-18

Work order: `Standards Provenance Audit - 2026-10-18.md` (10 findings, F-1…F-10).
Riders executed in the same tree session: the deposit landing (ED-1…ED-10,
Fresh Games FG-1…FG-10, APP-PARITY-1, Guardian approval addendum) and the
Segregation Fix Pass (M-1…M-4, S-1 interim, app parity honesty) from
`Games Coverage and Segregation Audit - 2026-10-18.md`.
Base HEAD: 4c612fe (rank 10 landed). Guardian welcome note byte-identical
(addendum appended only — git diff: 6 insertions, 0 deletions). Brand
assets untouched. Sample end-screen buy anchors untouched (panel gate).

**Headline: the bank census is 550/550 cited — zero nulls remain.** Every
citation added is traceable to the item's governing source; no pinpoint
was invented. Where no pinpoint was honestly verifiable, the citation sits
at chapter/duty level, following the house precedent (the CFI decision log
deliberately holds citations at chapter level where a pinpoint cannot be
verified) — disclosed per finding below.

---

## Per-finding dispositions

### F-7 — ICC lookup drills tagged `cfi` at packet depth — FIXED (done first)
- `webapp/scripts/build-tutor-corpus.mjs`: the paid 2021 IFC/IBC
  lookup-drill chunks (`d:lookup-drills-full-30:0…6`) retagged
  `["fi1","fi2","cfi"]` → `["fi1","fi2"]`. ICC drill content can no longer
  ground CFI (NFPA) tutor answers at any tier.
- Family-level citation attached to the drill chunks (new optional
  `citation` param on `docChunks()`): **"2021 IFC / 2021 IBC — Timed
  Code-Lookup Drills (paid master)"** — traceable to the master's own
  stated basis; no pinpoints invented. All other doc chunks keep
  `citation: null` by corpus design (see F-10 note).
- Build-time assertions added: the corpus builder refuses to write if a
  drill chunk is tagged `cfi`, if a glossary chunk lacks a citation, or if
  a glossary chunk is tagged outside fi1/fi2/cfi.
- Proof: boundary probe 19/19 (below) — a CFI packet owner and even a
  PLUS scope in CFI context retrieve **zero** drill chunks; fi1/fi2
  owners still retrieve all 7.

### F-6 — Glossary chunks: all-six-certs, null citations — FIXED
- Corpus builder: glossary chunks rescoped to the inspector family
  `["fi1","fi2","cfi"]`; each chunk's `citation` populated from the
  glossary entry's tested label. Post-rebuild: 14/14 cited, family only.
- **Runtime completion (disclosed):** the audit's mechanism note was
  exact — `visibleChunks()` skipped the cert-context exclusion for
  member-depth chunks, so retagging alone changed the data but not FF/EMT
  retrieval. `webapp/lib/tutor/service.ts` now applies the cert-context
  exclusion at every depth; chunks tagged to all certs (the generic
  study-process docs) are unaffected because the context cert is always
  in their list. Tutor audit re-run green (74/74) after the change.
- Proof: boundary probe — ff1/ff2/emt contexts retrieve **zero** glossary
  chunks; fi1/fi2/cfi retrieve all 14, cited.

### F-2 — fi2-timed-003 missing its governing ICC citation — FIXED
- TBANK note now reads: "18 inches in most arrangements — **2021 IFC
  §315.3.1; NFPA 13 §10.2.8.1** (storage clearance below deflectors)" —
  layered per the audit: the ICC section governs; NFPA 13 stays as the
  referenced standard. Grounding verified by web search (IFC §315.3.1
  "Ceiling clearance" — storage ≥18 in. below sprinkler head deflectors;
  NFPA 13 §10.2.8.1 is the same pinpoint the Desk's own cfi-016 cites).

### F-1 — Six citation-null timed items — FIXED (zero stay null)
Citations edited in the canonical TBANK notes in BOTH
`files/site/timed-bank.js` and `files/app/bank.js` (datasets verified
byte-identical before and after):
- fi2-timed-009 → "2021 IFC §906 (portable fire extinguishers); IFSTA,
  Fire Inspection and Code Enforcement, 9th ed. (extinguisher use —
  P.A.S.S.)"
- fi2-timed-031 → "2021 IFC Ch. 1 (Scope and Administration); IFSTA FICE
  9th ed. (code language)"
- fi2-timed-032 → "2021 IFC Ch. 1 (Scope and Administration); IFSTA FICE
  9th ed. (roles and authority)"
- fi2-timed-033 → "IFSTA FICE 9th ed. (complaint investigation)" (note
  reworded "Document first: enforcement follows facts" — meaning
  unchanged — so the importer's tail rule parses the teaching layer)
- fi2-timed-036 → "IFSTA FICE 9th ed. (inspection records)"
- fi2-timed-038 → "IFSTA FICE 9th ed. (professional ethics)"
- `import_banks.py` gained an IFSTA-tail pattern in `split_timed_note()`
  so teaching-layer citations parse instead of staying null; synced to
  `hidden_files/build-tooling/` (cmp-verified). **No item stays null; no
  "stays null" list is owed.** Disclosure: 031/032/033/036/038 are
  chapter/duty-level citations — these are professional-practice items
  whose traceable source is the study text and IFC Ch. 1's scope, not a
  section pinpoint; none was fabricated.

### F-3 — cfi-010/011/012 missing NFPA 1031 JPR anchors — FIXED
CFI master (`Free Sample Pack NFPA CFI-I v1 - DRAFT.md`):
- cfi-010 → "NFPA 1031 (2014) §4.3 (Field Inspection duty); IFSTA FICE
  8th ed. (inspection procedures)"
- cfi-011 → "NFPA 1031 (2014) §4.2.1 (inspection reports); IFSTA FICE
  8th ed. (inspection preparation)"
- cfi-012 → "NFPA 1031 (2014) §4.2 (Administration duty); IFSTA FICE
  8th ed. (professional conduct and ethics)"
Layers kept straight per the F9 adjudication: FICE **8th** ed. is the CFI
study text; FICE **9th** ed. is the ICC study text. Grounding: NFPA 1031
Ch. 4 structure (§4.2 Administration / §4.3 Field Inspection; §4.2.1 =
prepare inspection reports) from the standard's text and prep guides,
plus the bank's own sequential §4.2.1–§4.2.6 mapping and the Desk's
`NFPA CFI Transition Verification - 2026-10-17.md`. Duty-level anchors
(§4.2/§4.3) used where the JPR pinpoint was not independently verifiable.

### F-4 / F-5 — Glossary label authority defects — FIXED
In `files/site/glossary.html` (corpus source) AND `files/app/data.js`
(hand-maintained app GLOSSARY — no generator owns it):
- ITM: "CFI-I · IFC Chapter 9" → **"CFI-I · NFPA 25 / NFPA 72 / NFPA 10"**
- Deflector Clearance: "CFI-I · NFPA 13 / IFC Chapter 32" → **"CFI-I ·
  NFPA 13 (applied in high-piled storage, IFC Ch. 32)"**
Verified flowing into `webapp/data/glossary.json` and the tutor chunks
after rebuild.

### F-8 — Lab units carried no provenance — FIXED
- `gen_lab.py` gained a PROVENANCE record for all 14 Lab units (10 packs,
  the Oxygen circuit, 3 radios), injected fail-closed (a unit with no
  provenance record fails the ship gate) and enforced by
  `_require_provenance()` in all three validators; the emitted
  `webapp/lib/lab-data.ts` carries a `LabProvenance { authority, source,
  closers }` interface on LabPack/LabCircuit/LabRadio. Synced to
  build-tooling (cmp-verified).
- Content: FF packs → NFPA 1010 (2024) FF-I JPRs + WA SFMO packet form
  3000-420-076 family; D/O packs → NFPA 1010 Ch. 11–17 + WA forms
  3000-420-113 / -231 / -227, with the NFPA 1002-lineage packet basis
  printed unblurred; Anatomy → National EMS Education Standards / NREMT
  Test Plan; radios → NFPA 1010 FF-I size-up/radio-report JPRs.
- **Oxygen Path closers: TRACED — verbatim from the live EMT bank
  (emt-002, emt-003, emt-005, emt-008, emt-009), generator-enforced; the
  emitted closer IDs were verified to match that text exactly.** All
  other units' closers are flagged in the field itself as authored-inline
  / UNTRACED under Eric's reserved Lab accuracy pass — flagged, not
  silently passed.

### F-9 — EMT citations: unpinned AHA edition, unnamed test plan — FIXED
- EMT master: all 30 AHA citation lines normalized to pin the edition —
  every AHA form now carries **(2025)** (the master itself records the
  bank's AHA baseline as the 2025 AHA Guidelines). Post-import check:
  **zero EMT AHA citations unpinned.**
- The importer now stamps `testPlan: "NREMT EMT Test Plan"` metadata on
  every EMT record (the item's test-plan domain is its own remapped
  `domain` field); synced to build-tooling. Verified present on all 150.

### F-10 — "Citation on everything" claim family — REWRITTEN TO TRUTH
Long form: "every question carries a source citation — the code section,
the standard, or the clinical guideline it was written from." Short form:
"a source citation on every answer." Edited: `files/site/about.html`,
`files/app/library.html`, `files/site/index.html` (meta + OG + CTA +
figcaption + keyed sentence), `files/app/index.html`, `files/site/faq.html`
(visible card AND JSON-LD), `webapp/app/page.tsx` (hero + FAQ),
`files/app/README.md`. Final grep for the old claim family across
site/app/webapp sources: **0**. The copy is true against the final census
(550/550 questions cited); it claims citations on questions/answers only —
never on the 52 study-process doc chunks, which carry none by corpus
design. Deliberately left unchanged: `files/site/flashcards.html`
"citation on every back" (generator-owned) — verified true post-fix and
it does not misdescribe the EMT desk.

---

## Proofs

- **Full pipeline:** `build_all.py` — **BUILD OK** (generators → qa →
  app tests → bake guards → ZIPs).
- **Webapp:** `npm run build` green · `npm run lint` clean ·
  `npx tsc --noEmit` clean.
- **Standing battery, all at standing counts:** tei 106/106 · tutor 74/74 ·
  voucher 22/22 · deletion 39/39 · runstate 52/52 · retention ALL GREEN ·
  missdeck ALL GREEN · tierfix 38/38 · trustfix ALL PASS ·
  profile-library 76/76 · rank10-audit 60/60 · app tests 129/129.
  Disclosure: one tutor-audit run flaked mid-pass (E3/F2 state fixtures,
  72/74) and re-ran clean at 74/74 with no code change — the same
  disclosed flake pattern as two prior loops.
- **Tutor boundary probe (played, 19/19):** mirrors the shipped
  `visibleChunks()` + `chunkAllowed()` over the shipped corpus — CFI
  contexts (packet owner AND PLUS scope) retrieve zero `d:lookup-drills*`
  chunks; fi1/fi2 owners retrieve all 7 of their own; ff1/ff2/emt
  retrieve zero glossary chunks; every context retrieves zero foreign
  question chunks.
- **Final citation census:** banks 550 records — **550 cited, 0 nulls**
  (by file: ff1 150 · emt 150 · fi1 50 · fi2 50 · fi2-timed 50 · ff2 50 ·
  cfi 50). Corpus 623 chunks: question chunks 550/550
  cited, glossary 14/14 cited, drill chunks carry the family citation,
  52 study-process doc chunks citation-null by design. EMT: 0 unpinned
  AHA citations; `testPlan` present on 150/150.

---

## Deposit landing (closing rider)

Landed in `hidden_files/evolution-backlog.md`:

- **ED-1…ED-4** (from `Ideas Digestion - Eric Forward - 2026-10-18.md`
  §6, verbatim substance): ED-1 profile personalization residual (ADAPT,
  post-launch on Learning Loop data) · ED-2 code custody + prospective
  developer rule (ADOPT, post-sitting; verified gap: `git remote -v`
  empty) · ED-3 Continuity & Exit one-pager (ADOPT, post-sitting/first
  post-launch week) · ED-4 Currency Register & Stale-Date Escalation
  (ADAPT; seed high-risk families pre-launch, operate from first
  post-launch Keeper).
- **ED-5…ED-10** (Manager Rider 2; from `Ideas Digestion Supplement -
  Items 4-5 and Verification Center - 2026-10-18.md` Part 7; **all six
  accepted by the manager**): ED-5 Independent Security Assessment +
  Evidence Pack (ADAPT; external assessment is a HARD ship gate before
  Bureau console / any department-admin or tenant-data onboarding; paid
  engagement, Eric's approval at trigger; no internal PASS may ever be
  called "independent" to a department) · ED-6 The Value Gate (ADOPT) ·
  ED-7 Verification Center as ED-4's admin face (ADAPT; metadata only —
  never stems/keys/rationales to anyone) · ED-8 priority-combination
  queue weighting (ADOPT; accuracy/trust 30 · learning 25 · speed/UX 20 ·
  instructor ease 15 · evidence 10 · novelty 0) · ED-9 instructor-ease
  acceptance standard (ADAPT; cold-TO ≤5-minute test) · ED-10 Interests &
  Pathway Nudges, deterministic core (ADAPT; `interest_slugs[]` ≠
  `target_certs[]`; interests change recommendations/ordering/copy ONLY,
  never entitlements; nudge target = the standing taste — cert page +
  standard 15-Q sample — with the purchase ask following the taste
  directly; **proposed rank 12A**; adaptive half folds into ED-1).
- **Fresh Games FG-1…FG-10** (from `Fresh Games Concept Round -
  2026-10-18.md`): FG-1 **The Bottle** KEEP — **leapfrog slot: first open
  build slot after the IM candidates, ahead of rank 12** · FG-2 Charge
  the Line KEEP (D/O's first game, rank-21 family) · FG-3 Sweep the Dark
  KEEP (lands with PR-5a) · FG-4 Take the Call KEEP-conditional (rank 14;
  teach elicitation generically, never one agency's EMD card order) ·
  FG-5 Vent Window KEEP-conditional (after LAB-A Size-Up Studio
  configurator; assisted-first-runs scaffolding condition) · FG-6 The
  Board KEEP (any open T3 slot) · FG-7 Raise It Right MERGE → the
  labeling engine's Apply mode · FG-8 What Is It? MERGE → One Call
  diagnostic layer (GEN2-4/NC-7, rank 14) · FG-9 Smoke Signal KILL
  (`declined`; collision with LAB-A) · FG-10 The Big Board KILL
  (`declined`; duplicate of GEN2-7 Command Post; map skin noted to
  GEN2-7).
- **APP-PARITY-1:** app puzzle port (crossword + word search) as a
  backlog parity item (M effort; status `proposed`) — see the rider's
  app-parity item below.
- **Guardian addendum** appended to the actual record file
  `hidden_files/Guardian Orphan Welcome - Build - 2026-10-18.md` (the
  brief's named "Rank 7 … Results" file does not exist under that name):
  wording **approved as written Oct 18, 2026 (~2:04–2:05 PM PDT) by
  manager decision under Eric's explicit delegation ("Your decision." /
  "Whatever is best")**; publishes at launch; the note itself
  byte-identical and untouched (git diff: 6 insertions, 0 deletions).

---

## Rider — Segregation Fix Pass (Games Coverage and Segregation Audit)

Provenance work finished and proven first; this pass ran after, in the
same tree session, as instructed.

### M-1 — LAB-13 cross-list labels on FF-II Lab placements — DONE
The packs are Firefighter I content cross-listed for Firefighter II, now
labeled as such everywhere they appear for FF-II:
- `gen_certs.py` LABSEC ff2 body + baked `files/site/ff2.html`: "**LAB-13
  cross-listing:** these are Firefighter I gear packs, cross-listed for
  Firefighter II — the Firefighter II pathway trains on the same gear its
  sheets examine."
- Static `files/site/lab.html` #lab-ff section: same labeled note.
- Webapp `app/cert/[slug]/page.tsx` ff2 card: the LAB-13 pairline.
- Webapp Lab hub (`app/lab/page.tsx`): section intro carries the rationale.
- Webapp `lib/lab-lookup.ts`: `CROSS_LIST` for ladder/scba/hose/ppe
  ("Firefighter I content — cross-listed for Firefighter II (LAB-13)"),
  exposed as `LabCard.crossList` through the unlock path and rendered on
  hub cards.
Proof: strings verified in the baked ff2 page, the prerendered webapp
ff2 page, and the built Lab server chunks. (Radio Reports in the shared
Lab room: secondary instance — its section heading makes no cert claim;
left as-is, disclosed.)

### M-2 — Autopsy Lookup-Racer fix-pointer scoped per cert — DONE, PLAYED
The pointer now fires only where the Racer's own ICC content shelf
applies (fi1/fi2); CFI is excluded until the rank-23 re-base:
- Static `gen_certs.py` sample template: `_open` = fi1||fi2 only (was
  fi1/fi2/cfi), and the fixesFor lookup link is conditional on `_open`.
- App `files/app/demo.html` diagnostics: `open` = fi1/fi2 only; the
  lookup fix is conditional on `open`. (FI-II's timed surfaces keep
  `openBook: true` — FI-II's own content, in-family, unchanged.)
- Webapp `lib/missdeck.ts`: `OPEN_BOOK_CERTS` = {fi1, fi2};
  `components/QuizEngine.tsx` passes the lookup link only when
  `OPEN_BOOK_CERTS.has(cert)`.
**Played proof (jsdom, baked member views, all-miss runs so every
citation-bearing miss would classify lookup if the shelf applied) —
24/24:** site samples AND app diagnostics, all six certs: pointer FIRES
for fi1/fi2, does NOT fire for cfi/ff1/ff2/emt. **Webapp chain proof
10/10:** the set is exactly {fi1, fi2}; fixesFor surfaces the fix iff
the caller passes the link; QuizEngine gates the link on the set.

### M-3 — Lab door card on the webapp Driver/Operator page — DONE, PROVEN
`app/cert/driver-operator/page.tsx` gained the Lab door card (→
`/lab#lab-do`) with copy matching the static page (LAB-K forms
3000-420-113 / -231 / -227 named; PLUS library; never an evaluation),
placed before "In development"; the page header comment updated to stay
truthful. **Proof:** the production build's prerendered
`/cert/driver-operator` HTML contains the card and the `/lab#lab-do`
href.

### M-4 — Pathway tags on the games surfaces — DONE
Static `files/site/games.html` top shelf: Racer "Pathway: Inspector
family — ICC Fire Inspector I & II" · Spot "Inspector family — FI-I ·
FI-II · CFI-I job skills" · Crossword № 1 "Cross-pathway — prevention
terms for the inspector desks" · Crossword № 2 "Inspector family — IFC
Chapter 9 systems" · Word Search "Inspector family — Desk glossary
terms". (Mini-Exam already names FI-II in its copy; flashcards are
every-track by design.) App `files/app/demo.html`: matching tags on the
Racer and Spot sections.

### S-1 interim — CFI heading qualifier — DONE
`gen_certs.py` heading template is now `The __NAME__ game__GQUAL__ —
__GAME__`, with `__GQUAL__` = " (the CFI-I reference shelf)" for slug
`cfi` only (substitution ordered before `__GAME__` for substring
safety). Nothing re-keyed; full closure rides rank 23.

### App parity honesty — CORRECTED + DEPOSITED
`files/app/pricing.html` compare card corrected to reality: "PLUS: ✓
full suite in this app (adds Lookup Racer) — the Crossword and Word
Search puzzles play on the website with the same PLUS account." No port
was built in this pass; the port is deposited as **APP-PARITY-1** in the
backlog (see the deposit section).

---

## Correction & follow-up (same day, post-commit 0745e23)

Two corrections to the report above, found by the loop's own background
battery output after the first commit:

1. **The TEI golden was stale, and the battery had in fact failed
   105/106 at first report.** The standing-battery line above reported
   tei 106/106; the battery's own tei run had actually failed one check —
   `grade-golden-sample-emt.json: grade response BYTE-IDENTICAL to the
   captured golden`. Cause: F-9 changed EMT citation text by design, so
   the grade response legitimately changed and the Wave-2 golden was
   stale. Disposition per the audit header's documented discipline
   (goldens are recaptured on by-design bank-data changes, with a diff
   proof that nothing else moved): the golden was recaptured from the
   final production build after a leaf-level diff showed **exactly 3
   differing leaves, every one a `review[].citation` string** — grading
   output otherwise byte-identical. The recapture is documented in the
   `tei-audit.mjs` header (third recapture). **TEI audit re-run on the
   final tree: 106 passed, 0 failed.**

2. **The recapture diff caught a real F-9 defect: doubled edition pins
   in 11 EMT citations.** Six items carried the adjacent duplication
   "AHA Guidelines (2025) (2025) — …" (emt-013, 027, 029, 031, 059,
   065) and five carried the over-pinned form "AHA Guidelines (2025) for
   CPR & ECC (2025) — …" (emt-005, 011, 050, 061, 137). The original F-9
   verification tested only that "(2025)" was *present*, never that it
   appeared exactly once — a method gap, owned here. Fixed in the EMT
   master (count-asserted replacements: 6 + 5), re-imported (change
   verified EMT-only), corpus rebuilt, full pipeline re-run **BUILD
   OK**. Strengthened final check: EMT doubled pins **0**, unpinned AHA
   **0**, census still **550/550 cited, 0 nulls**, no "(2025) (2025)"
   string in any baked site/app surface, tutor audit re-run **74/74**.
   All other F-9 statements above stand; read "normalized to carry
   (2025)" as "carries (2025) exactly once, in the forms enumerated in
   the follow-up census".

   Process note: the first recapture attempt replayed against a stale
   dev server left on the golden port and wrote a golden from pre-fix
   bytes; it was caught by the diff (the defect string was still
   present), the stale server was killed, the original golden restored
   from git, and the capture redone with a port-free pre-flight. The
   golden in the tree is the verified capture.

---

## Housekeeping
- Build-tooling sync (cmp-verified): `import_banks.py`, `gen_lab.py`,
  `gen_certs.py` in `hidden_files/build-tooling/` match the
  `~/workspace/tmp-build/` masters.
- Proof rigs: `~/workspace/tmp-build/rig/m2_proofs.mjs` (M-2 played,
  kept with the house rigs); boundary probe + webapp chain proof run
  from /tmp scripts (patterns mirror `missdeck-audit.mjs`).
- Not in this commit (pre-existing dirt, left as found): `files/Desk
  Team.md`, `hidden_files/Trust Fix Loop - Results - 2026-10-18.md`,
  `hidden_files/desk-health-log.md`, `hidden_files/desk-qotd-log.md`,
  and the untracked brand/clothing/Bureau Bridge files.

---

## RC-1 micro-fix (post-Recheck) — F-10 family variant + substance sweep

Finder Recheck RC-1 (S4): `webapp/app/page.tsx:79` homepage trust strip
read "**Every answer** carries its code citation" — the F-10 family in
substance (universal claim, "code" descriptor), missed by the loop's
closing grep because it enumerated the audit's quoted phrases only.
Fixed, and the sweep the recheck implied was run by SUBSTANCE (any
universal/per-item citation claim, any "code" descriptor) across
static/app/webapp sources, their generators (live `~/workspace/tmp-build`
+ the synced `hidden_files/build-tooling/` copies, cmp-verified in sync
after edit), and the baked views.

**RC-1 itself:** homepage strip now reads "Every answer carries its
**source** citation" — the standing corrected family. Proven in the
prerendered homepage (`webapp/.next/server/app/index.html`): corrected
line present, "code citation" count 0; `npm run build` clean.

**True positives found by the sweep and fixed (same defect, same fix):**
1. `webapp/app/one-pager/page.tsx` + static twin `files/site/one-pager.html`
   — "Every practice question is original, carries the code citation it
   is keyed to" (all-certs paragraph, EMT named in it) → "carries the
   **source** citation it is keyed to."
2. `files/site/products.html` + `files/app/pricing.html` — "Every
   question is original and carries a code citation." → "carries a
   **source** citation."
3. `files/site/sample-pack.html` — "each with the code citation and the
   why" over all six certs → "each with its **source** citation and
   the why."
4. QOTD archive (all-certs pool), static `files/site/qotd-archive.html`
   + `webapp/app/qotd/archive/page.tsx` locknote + `gen_certs.py` —
   "the explanation, and the code citation" → "its **source** citation."
5. Cert sample intros for the two STANDARDS desks the generator had not
   corrected (it already rewrote EMT → "the guideline behind it" and
   FF-I → "the standard behind it"): `gen_certs.py` gains the FF-II and
   CFI replacements — "each with the why and the standard behind it"
   (FF-II also "just you and the standard.", mirroring FF-I) — and the
   generated `files/site/ff2.html` / `files/site/cfi.html` match.
6. `files/site/flashcards.html` meta + `gen_flashcards.py` — "get the
   answer, the why, and the code citation" (decks for every track,
   EMT included) → "the **source** citation."
7. `webapp/components/AccuracyProof.tsx` — the fixed block renders on
   every cert page including EMT, where its apposition "the code
   section or standard behind the answer" omitted the third family
   member → "the code section, the standard, or the clinical guideline
   behind the answer" (the corrected long form verbatim in structure).
   Its static twin in `one-pager.html` was LEFT: there "this bank" is
   the FI-II bank in context (the §113.2 renumbering paragraph follows),
   where "code section or standard" is complete and accurate.

**Adjudicated NOT defects (left, with reasons):** the footer shorthand
"Original practice questions with code citations" (61 files; generic,
no universal/per-item claim — the recheck's own ruling); FI-I/FI-II
sample intros "its code citation" and the `gen_certs.py` base template
(those banks' citations literally are 2021 IFC/IBC code sections);
the Exam Sim lines in `timed-test.html` / app `demo.html` (scoped to
the FI-II Exam 67 timed bank); the FI-II sample blurb in
`files/app/data.js` (Exam 67-scoped); the generic plural shorthand in
the sample-pack OG meta and the webapp products meta description.

**Proofs:** webapp `npm run build` clean; prerendered homepage carries
the corrected line with old descriptor at 0; the corrected one-pager
line and the "clinical guideline behind the answer" apposition are in
the one-pager prerender; the QOTD locknote's corrected string is in the
built SSR chunk and the old form is absent from `.next/server`; full
pipeline `build_all.py` **BUILD OK — all suites green** (run three
times across the sweep's fix rounds); baked visitor/member/plus views
carry the corrected ff2/cfi/qotd-archive/one-pager/products/flashcards
lines; the defect-pattern grep over live sources returns zero outside
the adjudicated classes above. Guardian note and sample end-screen buy
anchors untouched (no diff in those files/lines).

**RC-2 — knowingly left, with the qualifier:** the doubled pin
"(2025) (2025)" exists in exactly one place — `webapp/.devdb-tutor.json`,
a **gitignored, dev-only local mock database** holding a stored
historical generated tutor answer. It ships nowhere, is not a corpus,
source, or baked/prerendered surface, and the string is not a citation.
No code action taken; the census claim stands as "0 in every shipped,
baked, and source surface — one occurrence confined to the gitignored
dev DB (RC-2)." Disposition stays delete/regenerate at convenience.
