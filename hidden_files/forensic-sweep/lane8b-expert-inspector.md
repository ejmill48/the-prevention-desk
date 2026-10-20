# FORENSIC SWEEP — LANE 8B: EXPERT CONTENT VERIFICATION
## Inspector desks (ICC FI-I · ICC FI-II · NFPA CFI (1030)) + EMT desk (placement/currency depth only)

- **Order:** Eric, Oct 19, 2026. **Lane:** 8B. **Date of sweep:** Mon Oct 19, 2026 (PDT).
- **Repo:** `~/workspace/goals/side-business-red-tag-prep-exam-products`. Task stated HEAD `95a486d`; actual HEAD at sweep time is `6c98924` (gated soft-launch commit). `git diff --name-only 95a486d..HEAD` touches only gate files (`webapp/proxy.ts`, `webapp/lib/gate.ts`, `webapp/app/api/gate/route.ts`, assetlinks, build note) — **no lane-8B desk file changed between the two commits**, so all desk evidence below is valid for both.
- **Live check:** `https://the-prevention-desk.vercel.app` returns **HTTP 401** (the pd_gate holding page from the HEAD commit). Live rendered pages could not be read past the gate; verification therefore rests on the source copy at HEAD (`files/site`, `files/app`, `webapp`) — the same tree the gated deployment was built from. Stated plainly: live-render verification is a gap created by the gate, not a pass.
- **Fences honored:** audit only — no fixes, no commits, no deploys, no writes into the repo tree except this evidence file. Pack MASTER files were **not** opened. Scratch in `/tmp/lane8b/`.
- **Evidence labeling:** *Expert review against cited sources.* Where the controlling source text (ICC Catalog outline, 2024 IFC/IBC, NFPA program handbooks) is not in hand, the item is labeled **UNVERIFIED** rather than passed or failed.
- **Clinical fence:** EMT clinical content was **not ruled on**. Every clinical-looking item is listed under Clinical Referrals for the physician lane.

---

## YARDSTICK (as assigned)

Exam 66 (FI-I): 60 Q · open book · $320 · 2:00 · blueprint 18/48/17/17 (2021) · code-year selectable (2024 Exam 66 exists, no 2021 sunset). Exam 67 (FI-II): $320 · 50 Q · 2 hrs · open book · scaled pass 75 · prerequisite = Fire Inspector I certification · refs 2021 IFC/IBC + IFSTA FICE 9th ed (both exams). GAP-06: 2024 Exam 67 UNVERIFIED. GAP-07: 2024 Exam 66 blueprint split UNVERIFIED — 2021 split must not print as the 2024 split. CFI-I/CFI-II closed to new applications Jun 30, 2026 (pipeline 12-month windows; holders recertify indefinitely, 60 pts/3 yrs, $225; retest $249; no transfer). Successor CFI (NFPA 1030 (2024) Ch. 7): 72 Q / 3 hrs / open book / Prometric · Admin 24 / Legal 5 / Field 55 / Plans 16 · $499 · practicum 17 (4/2/8/3). CFRI (Ch. 6): $499 · Admin 38 / Legal 2 / Field 60 · practicum 10 (3/1/6) · question count CONTESTED 73 vs 75 — prints nowhere. Eric's ruling: CFI desk re-bases to CFI (1030) **after** launch; today's desk is CFI-I (pipeline) labeled CFI-I, never the unqualified CFI name; GF-5 Bridge page is the interim answer and is **not yet built**. Edition law ET-3 + FI-I [2021|2024] tab (default 2021; 2024 = carried bank + Delta Brief + standing notice). Banks: FI-I 50 · FI-II 50 (+50 timed) · CFI-I 50 · EMT 150. Exam 67 $320 strip: Eric ruled KEEP. VFA sells a live $495 NFPA 1030 CFI course — "the only" is banned estate-wide.

---

## COUNTS BY SEVERITY

| Severity | Count |
|---|---|
| S1 (printed wrong exam fact / key / citation, or closed-credential honesty breach) | **1** |
| S2 (stale / misplaced vs ruling) | **1** |
| S3 (imprecision) | **4** |
| S4 (nit / unverified pin) | **2** (grouped) |
| Clinical referrals to physician lane (not ruled) | **18 items** (16 unique + 2 autopsy duplicates) |

---

## FINDINGS

### S1-8B-01 — FI-I sample/bank item fi1-037 cites the wrong IBC section for Group I-1 (§308.4; correct pin is §308.2) — and it has propagated estate-wide marked "verified"

- **Quoted (printed):** Stem: *"An assisted living facility provides 24-hour supervision and personal care to 24 residents, all of whom are capable of responding to an emergency and evacuating with minimal assistance (slow self-preservation). The facility is classified as:"* — Key: **Group I-1** (correct). Citation as printed: **"2021 IBC §308.4"** (wrong).
- **Correct fact + source:** In the 2021 IBC, Institutional Group I-1 is **§308.2**; §308.3 is I-2, **§308.4 is I-3** (detention/correctional), §308.5 is I-4. Sources: WAC 51-50-0308 (WA's IBC Ch. 3 amendments print "308.2 Institutional Group I-1 … assisted living facilities" and "308.3 Institutional Group I-2"); MN Rules 1305.0308 ("IBC section 308.2 … 308.2 Institutional Group I-1"); ICC's own 2021 IBC Occupancy Classification training (I-2 = Section 308.3). The key (Group I-1) is right; only the pin is wrong — which is exactly what a citation-carrying bank cannot get wrong, because the pin is the product.
- **Locations (one wrong pin, seven surfaces):** `webapp/data/questions/fi1.json` item `fi1-037` (`reviewStatus: "verified"`); `files/site/fi1.html` sample pack item 12 (`spfi1Q`); `files/site/flashcards.html`; `files/site/qotd-pool.js` + `files/app/qotd-pool.js` (same item in the Daily Size-Up pool); `files/app/diagdata.js` (line 763); `webapp/data/tutor/corpus.json` chunk `q:fi1-037` (the tutor will teach the wrong pin).
- **One-line cure (not implemented):** Change the pin to 2021 IBC §308.2 on fi1-037 and re-derive every surface generated from it (sample, flashcards, QOTD pools, diag data, tutor corpus), then re-mark verified only after an independent pin check.

### S2-8B-01 — The CFI desk already presents itself as the post-launch CFI (1030) desk, contrary to Eric's re-base timing and naming ruling and to the Currency Register's own PRE-PRINT status for these facts

- **Quoted (printed):** Page title/H1 and header fact strip on the CFI desk (site `files/site/cfi.html`, mirrored in `webapp/lib/certs.ts`): *"📏 NFPA Certified Fire Inspector — The NFPA track — the current Certified Fire Inspector credential (NFPA 1030)…"* with exam facts *"NFPA CFI · NFPA 1030 (2024) · 72 questions · 3 hours · Open book · Plus a 17-activity practicum · Exam fee $499 · NFPA 1 (2024) · 13 · 25 · 72 · 101 + IFSTA 9th ed."* Site-wide nav on every page labels the desk *"NFPA Certified Fire Inspector"* with no (1030) qualifier and no CFI-I label.
- **Correct fact + source:** The printed 1030 facts themselves are **accurate** against the yardstick (72 Q / 3 hrs / $499 / 24-5-55-16 / practicum 17 at 4-2-8-3 / refs NFPA 1 (2024), 13 (2022), 25 (2023), 72 (2022), 101 (2024) + FICE 9th). The defect is timing/naming, not arithmetic: Eric ruled the desk re-bases to CFI (1030) **after launch** and that today's desk is **CFI-I (pipeline), labeled CFI-I, never the unqualified CFI name**; the Currency Register (EX-NFPA-04) records these 1030 facts as *"VERIFIED (desk print = PRE-PRINT until re-base)"* with printed-where = "Catalog Roadmap + explainer now; CFI desk surfaces at the post-launch re-base (rank 23)." The desk surfaces print them now, as the desk's own header. `webapp/lib/certs.ts` carries an internal comment acknowledging the design ("The desk is the current CFI (NFPA 1030) desk; the prep sold on it today is CFI-I…"), i.e. the divergence from the ruling is built in, not a typo.
- **Mitigation on the record (why this is S2, not an S1 honesty breach):** The desk does **not** invite new CFI-I candidates. The pipeline disclosure prints twice on the page (PROGRAM UPDATE card + products-section card, mirrored by `webapp/components/CfiPipelineNote.tsx`): *"NFPA closed CFI-I to new applications on June 30, 2026. This prep serves candidates already accepted into the program (your 12-month completion window) and retesters… our CFI (1030) prep is in build; join the Desk List for its launch."* Every product sold on the desk is labeled **CFI-I** (Guide $59 / System $99 / Sample $0). No page claims CFI (1030) prep exists, and no page claims a GF-5 Bridge page exists.
- **Locations:** `files/site/cfi.html` (title, H1, fact strip, "The exam" card); `webapp/lib/certs.ts` (`cfi` record: `name: "NFPA Certified Fire Inspector"`, `short: "Certified Fire Inspector"`, 1030 examFacts as the desk's facts); site-wide nav label in `files/site/*.html` headers; `files/site/index.html` pathway card (there the name *is* qualified — "(NFPA 1030)" — which is the compliant form).
- **One-line cure (not implemented):** ERIC-GATE — either re-label the desk CFI-I (pipeline) per the ruling until the post-launch re-base, or record a superseding ruling; do not leave the register saying PRE-PRINT while the desk prints it.

### S3-8B-01 — FI-II sample #10 rationale states a wrong classification rule before contradicting itself

- **Quoted (printed):** *"Class I liquids all flash below 73.4°F; the boiling point splits them. Class IA boils at or below 100°F…, Class IB flashes below 73.4°F but boils above 100°F, and Class IC flashes between 73.4°F and 100°F."* (`files/site/fi2.html` sample pack item 10; stem/key — Class IA for flash <73.4°F + boiling ≤100°F — and citation 2021 IFC §202 are correct.)
- **Correct fact + source:** Class I = flash point **below 100°F** (IFC §202 / NFPA 30 §4.3): IA flash <73.4°F + BP ≤100°F; IB flash <73.4°F + BP >100°F; IC flash ≥73.4°F and <100°F. The rationale's first clause ("all flash below 73.4°F") is wrong and is refuted by its own third sentence.
- **One-line cure:** Rewrite the first clause to "Class I liquids all flash below 100°F; flash point and boiling point together split them."

### S3-8B-02 — Webapp Exam 66 blueprint note carries no code-year in its own text and stays on screen under the 2024 edition tab (GAP-07 adjacency)

- **Quoted (printed):** *"ICC's published Exam 66 blueprint weights the four areas 18% General Inspection Administration · 48% General Provisions for Fire Safety · 17% Occupancies · 17% Regulated Materials and Processes. This bank is allocated to match — 9 / 24 / 9 / 8 of 50…"* (`webapp/lib/certs.ts` `blueprintNote`, rendered unconditionally on the webapp FI-I cert page under "What the bank covers").
- **Correct fact + source:** 18/48/17/17 is the **2021** split (Currency Register EX-ICC-05); the 2024 split is unpublished (GAP-07) and must not be printed as the 2024 split. On the static site the same sentence sits inside "The exam" card whose first sentence frames 2021 explicitly, so static reads clean; in the webapp the note is a standalone paragraph, and when a member flips the EditionTab to 2024 nothing re-labels it — a 2024-tab reader can reasonably take 18/48/17/17 as the 2024 blueprint.
- **One-line cure:** Prefix the note "2021 blueprint:" (and ideally suppress/re-caption it in the 2024 tab state).

### S3-8B-03 — PLUS boilerplate on the FI-I, CFI-I, and EMT pages advertises a Fire Inspector II product as part of "this desk's" PLUS layer

- **Quoted (printed, identical on `files/site/fi1.html`, `files/site/cfi.html`, `files/site/emt.h
...[truncated 17458 chars]