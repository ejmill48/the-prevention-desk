# Recommendations Execution — Results — 2026-10-18

**Authority.** Eric Miller delegated the questions packets on Oct 18, 2026 — "do your recommendation for the questions." All three packets were executed at the team's recorded recommendations under that delegation. **Eric's item-level reversal stays open on every item below**; nothing is deployed, and everything in this pass is reversible pre-launch. Base HEAD `01159b0` → final HEAD `adb8427` (+ this report's commit). One sequential pipeline pass; nobody verified their own work — each integration was proven by re-running the check that governed it (import diff, registry census, stem-match, claim grep).

Commits: `6b3d26b` teasers · `effb32d` timed citations · `512192a` FI-II claim · `adb8427` remap acceptance.

---

## 1. The 36 cert-page teasers — SME accuracy pass + un-hold

**Method.** Every teaser was checked stem-by-stem — stem, keyed answer, and rationale — against its governing source: 2021 IFC / 2021 IBC provisions (inspector teasers), NFPA 1 / 10 / 13 / 13R / 25 / 72 / 101 (CFI teasers), IFSTA Essentials doctrine under the NFPA 1001/1010 JPRs (firefighter teasers), current AHA guidance + NREMT cognitive-exam rules (EMT teasers), and the verified ICC Exam 67 fact set (exam-administration item). The pass record lives in `teaser_review.json` (build tooling, both copies); `teaser_registry.py` merges it into the registry, whose header now reads REVIEWED. `gate_record.json` gained the matching `teasers` entry (reviewStatus: reviewed, basis recorded). The registry record (`hidden_files/Teaser Registry - CERTQ TRACKQ - 2026-10-17.md`) was rewritten to the new state.

**Verdicts: 36 PASS · 0 corrected · 0 held from display.** No stem, key, or rationale required any change — display state now matches review state with no display edits.

| Item | Verdict | Citation (final) |
|---|---|---|
| teaser-fi2-01 | pass | 2021 IFC §3504.2.1 (affirmed) |
| teaser-fi2-02 | pass | **ICC Exam Catalog — Exam 67** (completed) |
| teaser-fi2-03 | pass | **NFPA 13** (completed) |
| teaser-fi2-04 | pass | **2021 IFC §907** (completed) |
| teaser-fi2-05 | pass | **NFPA 13** (completed) |
| teaser-fi2-06 | pass | **2021 IFC Ch. 32** (completed) |
| teaser-fi1-01 | pass | 2021 IFC §503.2.1 (affirmed) |
| teaser-fi1-02 | pass | NFPA 10 (affirmed) |
| teaser-fi1-03 | pass | NFPA 10 (affirmed) |
| teaser-fi1-04 | pass | **2021 IFC §901.7** (completed) |
| teaser-fi1-05 | pass | 2021 IFC §505.1 (affirmed) |
| teaser-fi1-06 | pass | 2021 IBC §1010 (affirmed) |
| teaser-ff1-01…06 | pass ×6 | null — doctrine (IFSTA Essentials; source in the pass record) |
| teaser-ff2-01…06 | pass ×6 | null — doctrine (IFSTA Essentials; source in the pass record) |
| teaser-cfi-01 | pass | NFPA 25 (affirmed) |
| teaser-cfi-02 | pass | NFPA 72 (affirmed) |
| teaser-cfi-03 | pass | NFPA 101 (affirmed) |
| teaser-cfi-04 | pass | NFPA 10 (affirmed) |
| teaser-cfi-05 | pass | NFPA 1 (affirmed) |
| teaser-cfi-06 | pass | NFPA 13R (affirmed) |
| teaser-emt-01…05 | pass ×5 | null — AHA/NREMT guidance (source in the pass record) |
| teaser-emt-06 | pass | **NREMT — cognitive (CAT) exam rules** (completed) |

**Citation census: 19/36 populated** — 12 affirmed as extracted from the notes + **7 completed** at this pass where the governing source gives one (bold above). The other 17 stay null by the house convention: they test doctrine and practice, and their sources are recorded in the pass record rather than dressed as code cites. None was invented. CERTQ/TRACKQ stem parity re-asserted by the registry run: identical per cert.

---

## 2. FI-II timed bank — the 24 Wave 1B citation drafts, integrated as drafted

**Mechanism.** Citations were integrated at the source of truth — the TBANK notes in `files/site/timed-bank.js` and its app twin `files/app/bank.js` (append-only: each note gained its citation clause; no stem, option, key, or rationale wording changed). `import_banks.py`'s `split_timed_note` gained two patterns (chapter-form and NFPA-standard em-dash suffixes, placed after the existing pinpoint pattern so no prior extraction can change), and the re-import propagates the citations into `webapp/data/questions/fi2-timed.json` on every future run. The tutor corpus was resynced from the updated bank (tutor audit 74/74 re-passed).

**Fidelity proof.** Before/after diff of `fi2-timed.json`: exactly **24 items changed, and only in the `citation` field** — every explanation byte-identical, all 50 stems/options/keys untouched. Census after integration: **44/50 cited · 6 null**.

**Integrated — TRACED (15), at the Draft-citation column's text** (flagged sub-pinpoints were NOT adopted; the citation stands at the level the draft states):
fi2-timed-006 → 2021 IFC §906.2 · 007 → 2021 IFC Table 906.3(1) · 013 → 2021 IBC §311 · 014 → 2021 IBC §304.1 · 015 → 2021 IBC §310 (R-3) · 016 → 2021 IBC §303 (A-1) · 017 → 2021 IBC §303 (A-2) · 018 → 2021 IBC §305.1 · 019 → 2021 IBC §310 (R-2) · 020 → 2021 IBC §311 (S-1) · 028 → 2021 IFC §901.6 · 037 → 2021 IFC §109.3 · 039 → 2021 IFC §102 · 040 → 2021 IFC §101.2 · 046 → 2021 IFC §202 (definition: Safety Can).

**Integrated — FAMILY-TRACED (9), at family level, no pinpoint invented:**
fi2-timed-003 → NFPA 13 (storage clearance below deflectors) · 008 → 2021 IFC §906.3 · 024 → 2021 IFC §912 · 027 → NFPA 17A / NFPA 96 via 2021 IFC §904 · 029 → 2021 IFC §907.8 · 030 → 2021 IFC §903.4 · 043 → 2021 IFC Ch. 50 (SDS availability) · 044 → 2021 IFC Ch. 53 (compressed-gas storage separation) · 045 → 2021 IFC Ch. 53 (container protection).

**Stay null by design (6):** fi2-timed-009 (P.A.S.S. mnemonic) · 031 ("shall") · 032 (AHJ term) · 033 (complaint practice) · 036 (records practice) · 038 (ethics) — no governing code section; a code cite for any of them would be fabricated.

**Found + fixed on the way:** the app twin `files/app/bank.js` still carried the pre-correction pinpoint in item 12's note (§308.5.1) — the Audit Fix Sweep's L8-3 correction (§305.2) had reached the site file and the JSON but not the app copy. Aligned; the two TBANK copies are now byte-identical as parsed arrays (asserted in the integration script).

**Claim restoration (L8-1 closure).** The FI-II page's accuracy block (`gen_certs.py`, regenerated `files/site/fi2.html`) no longer carries the "final citation verification pass" wording — grep confirms **0 occurrences on any surface**. Final claim text, worded to exactly the completed state (Exam System bank sentence unchanged; timed-bank sentence restored only for the portion now true):

> "The desk's second bank — the 50 timed questions behind the Exam Sim — carries its citations the same way wherever a code section or standard governs the answer. A handful of its questions test inspection practice and terminology, where no code section governs; those rationales carry no citation rather than one we couldn't stand behind."

Records updated: Wave 1B dossier (disposition header), `gate_record.json` (fi2-timed basis), evolution backlog (WAVE1-CITE closed).

---

## 3. EMT domain remap — accepted as recorded

**Disposition: ACCEPTED.** Under Eric's Oct 18 delegation, the drafting team's primary mapping is adopted on all items **including the 6 borderline calls at their primary assignments** (not the §3 alternatives). The acceptance is recorded in `hidden_files/EMT Remap Report - 2026-10-17.md` (acceptance addendum at its head) and the backlog's ERIC-GATE entry is closed. The Google Doc packet's per-question approve/fix lines are superseded by this acceptance for every item Eric does not individually reverse; his reversal stays open.

**Verification before accepting (the brief's condition):** the mapping was already applied at the Oct 17 packet integration — **no tag was pending application, and this acceptance changed no bank content and no tag.** All 6 borderline items were located in the live bank by content and carry exactly their primary assignments:

| Borderline call | Live item | Live domain (= primary mapping) |
|---|---|---|
| Q16 rigor/lividity | emt-015 | Primary Assessment ✓ |
| Q25 flail segment | emt-022 | Primary Assessment ✓ |
| Q31 unprotected airway | emt-025 | Primary Assessment ✓ |
| Q41 ectopic | emt-034 | Secondary Assessment ✓ |
| Q43 suicidal-patient disposition | emt-035 | Patient Treatment & Transport ✓ |
| Q50 hazmat arrival | emt-042 | Scene Size-Up & Safety ✓ |

(One near-miss resolved during verification: emt-072 is a *different*, later scene-safety item about an armed/barricaded suicidal patient — correctly Scene-tagged on its own content; the report's Q43 is emt-035, above.) Live distribution on the composed bank stands in band (Scene 17.3% · Primary 40.7% · Secondary 6.7% · Treatment 23.3% · Ops 12.0% at n=150).

---

## 4. Verification battery — final tree (HEAD adb8427 + report commit)

- `build_all.py`: **BUILD OK** — sample-pack generation, all page generators, site qa.py (all checks), static app suite 116/116, baked a11y guard PASSED (148 pages, aria-live 144), F1/F3 guards clean (509 canaries), ZIPs fresh.
- Webapp: `npm run build` clean · `npm run lint` clean.
- Audits: TEI **106/106** · tutor **74/74** (on the resynced corpus) · voucher **22/22** · account deletion **39/39** · retention **ALL GREEN**.
- Censuses: "Eric Miller" 0 in touched customer surfaces · "final citation verification pass" 0 on all surfaces · TBANK site/app copies identical · CERTQ/TRACKQ parity asserted · tooling copies cmp-verified identical to tmp-build (gate_record.json, teaser_registry.py/.json, teaser_review.json, import_banks.py, gen_certs.py).

## 5. What remains open (unchanged by this pass)

Eric's item-level reversals (any teaser, any integrated citation, any remap call) — exercisable any time pre-launch; the sitting sequence (Lemon Squeezy approval → migration 0007 → env wiring → deploy → hard gate); the NVDA/VoiceOver human walk; Waves 3–4. Nothing in this pass touches prices, LS, DNS, or Vercel.
