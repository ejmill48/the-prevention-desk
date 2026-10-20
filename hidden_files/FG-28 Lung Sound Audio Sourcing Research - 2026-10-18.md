# FG-28 "HEAR IT" — Lung-Sound Audio Sourcing + License Research — 2026-10-18

**Task:** zero-spend sourcing/license research for FG-28's audio half (EMT teaching game: identify lung sounds by ear). Research only — nothing purchased, no licensed material downloaded, no vendor contacted.
**Gate recap (unchanged, from the FG-28 deposit + digestion §5):** a 5-clip cheap-form test must reach **100% blind-ID agreement** (≥2 credentialed listeners + reference cross-check + Eric's per-clip pass) or the audio **parks** and the placement half ships alone. No "learn by ear" marketing until the gate clears. Synthesized sounds are the highest-risk path (Instructor's dissent, digestion §9: *"Do not synthesize a wheeze at my students."*).

**Bottom line up front:** A lawful, clinically-provenanced path to the 5-clip gate test **exists at $0 license cost** — HF_Lung_V1 (CC BY 4.0, real hospital patient recordings, event-level labels for every class the game needs). A second CC BY 4.0 set (SPRSound) can serve as the independent reference cross-check. The famous ICBHI set **cannot** be used: its labels cover only crackles/wheeze and its commercial-use status is ambiguous-to-negative (research-framed release, research consent). The gold-standard teaching library (R.A.L.E.) **cannot** be used under any of its published licenses — its site license expressly forbids extracting the recordings; a custom license would be a separate, priced conversation. Details and evidence below.

---

## §1 — The canonical teaching set (what an EMT must distinguish)

Standard nomenclature follows the **International Lung Sounds Association (ILSA)** ad hoc committee terminology as presented in **Bohadana, Izbicki & Kraman, "Fundamentals of Lung Auscultation," *New England Journal of Medicine* 2014;370:744-751 (DOI 10.1056/NEJMra1302901)** — the review states it "adopted the terminology proposed by the ad hoc committee of the International Lung Sounds Association," replacing "rale" with "crackle." The FG-28 deposit's own class list (wheeze · crackles · stridor · rhonchi · absent/diminished, digestion §3) matches this canon exactly.

| # | Sound | Class | Acoustic character (NEJM 2014) | EMT-facing associations (per digestion §3: "tied to the conditions Eric's students must separate") |
|---|-------|-------|-------------------------------|--------------------------------------------------------------------------------------------------------|
| 1 | **Normal (vesicular) lung sound** | Normal | Soft, nonmusical; heard on inspiration and early expiration; ~100–1000 Hz, energy drop at ~200 Hz | The baseline every other judgment is made against; also the "present" half of the present-vs-absent comparison |
| 2 | **Wheeze** | Continuous adventitious | Sinusoid, >100–5000 Hz, duration >80 ms; high-pitched musical | Asthma / bronchospasm, COPD, anaphylaxis, foreign body |
| 3 | **Rhonchi** (rhonchus) | Continuous adventitious | Sinusoid, ~150 Hz, >80 ms; low-pitched, snoring quality — secretions in larger airways | Bronchitis, pneumonia with secretions, COPD; may change/clear after coughing |
| 4 | **Crackles** — fine & coarse | Discontinuous adventitious | Rapidly damped wave deflection; fine ~650 Hz / ~5 ms, coarse ~350 Hz / ~15 ms | Fine: pulmonary fibrosis, early edema/atelectasis. Coarse: pneumonia, pulmonary edema, secretions |
| 5 | **Stridor** | Continuous adventitious (upper airway) | Sinusoid, fundamental >500 Hz; loud, monophonic, inspiratory, loudest over the neck | Upper-airway obstruction — croup, epiglottitis, foreign body, laryngeal edema. The can't-wait sound |
| 6 | **Absent / diminished breath sounds** | Abnormal finding (not an adventitious sound) | Reduction or loss of the normal sound where it should be heard | Pneumothorax, pleural effusion, severe obstruction/emphysema, atelectasis. Taught as a **comparison state**, not a timbre — see §4 |

Corroboration at teaching-curriculum level: standard assessment teaching sets list exactly Normal (tracheal · bronchial · bronchovesicular · vesicular), Abnormal (absent/decreased), Adventitious (crackles · wheeze · rhonchi · stridor · pleural rub) — e.g., the ETSU PT 630 breath-sounds curriculum and EMS assessment teaching decks found in this pass. **Pleural friction rub and squawk** appear in the NEJM canon and in R.A.L.E. but are **not** in FG-28's class list and are not EMT-core for this game; they are noted here so the exclusion is deliberate, not missed. **Bronchial breathing heard peripherally** is a consolidation sign taught by location/character, not a separate clip class for FG-28.

---

## §2 — Source census

Coverage key vs §1: ● = labeled class present · ○ = absent. "Test-5?" = can a 5-clip gate set (one clip per class 1–5) be lawfully drawn from this source alone.

### 2.1 HF_Lung_V1 — **RECOMMENDED primary source**
- **What it is:** open-access lung-sound database from Taiwan (National Taiwan University team / Heroic Faith), published as Hsu et al., "Benchmarking of eight recurrent neural network variants … HF_Lung_V1," *PLOS ONE* 2021 (PMC8248710).
- **Provenance:** **Real patient recordings.** 9,765 audio files of 15 s each, from 279–517 subjects, collected in a hospital setting; 4 kHz / 16-bit WAV (per the dataset paper). Labels are event-level with published counts: 34,095 inhalation · 18,349 exhalation · 13,883 continuous adventitious (8,457 wheeze · **686 stridor** · 4,740 rhonchus) · 15,606 discontinuous adventitious (all crackles). The 15-second file length follows Pasterkamp et al.'s minimum-duration guidance for verification, cited in the paper itself.
- **Coverage:** Normal ● (files/phases with no adventitious labels) · Wheeze ● · Rhonchi ● · Crackles ● · Stridor ● (686 labeled events ≈ 9.5 min — the scarcest class, still ample for one gate clip and a small ship set) · Absent ○ (no dataset labels it — see §4).
- **License:** **CC BY 4.0** — as listed in two independent published sources: the AuscultaBase benchmark appendix (arXiv 2411.07547, Table 10: "HF Lung | NTU | CC-BY-4.0") and the Resp-Agent licensing note (arXiv 2602.15909: "Creative Commons Attribution 4.0 International (CC BY 4.0) (COUGHVID, HF_Lung_V1, KAUH, SPRSound)"). CC BY 4.0 **permits commercial use**, including inside a paid product, with attribution and an indication of changes. *Honesty note:* the dataset's GitLab page itself could not be fetched in this environment (domain blocked), so the CC BY 4.0 status rests on those two concurring published sources plus the open-access paper; the build pass should screenshot the repo LICENSE file before any clip ships — a verification step, not a research gap.
- **Cost:** $0.
- **Test-5?** **Yes — the only zero-cost source that covers all five classes with labels.**

### 2.2 SPRSound — **RECOMMENDED cross-check / second source**
- **What it is:** "SPRSound: Open-Source SJTU Paediatric Respiratory Sound Database," Shanghai Jiao Tong University / Shanghai Children's Medical Center; *IEEE TBioCAS* 2022 (repo: github.com/SJTU-YONGFU-RESEARCH-GRP/SPRSound).
- **Provenance:** **Real patient recordings** — children aged 1 month–18 years recorded at SCMC's pediatric respiratory department with Yunting Model II stethoscopes; annotated by 11 experienced pediatric physicians (per the systematic-review literature); 2,683 records / 9,089 respiratory events in the 2022 release (1,949 train + 734 test files), more in later challenge years.
- **Labels (read directly from the repo README):** event level — Normal · Rhonchi · Wheeze · Stridor · Coarse Crackle · Fine Crackle · Wheeze+Crackle. It even splits crackles fine/coarse, which HF_Lung does not.
- **License:** **CC BY 4.0**, read directly from the repository ("License: Creative Commons Attribution 4.0 International (CC-BY-4.0)", LICENSE file in root). Commercial use permitted with attribution.
- **Cost:** $0.
- **Caveat (clinical, not legal):** the population is **pediatric**. Children's breath sounds ride at higher respiratory rates and transmit upper-airway sounds differently; a stridor clip from a croup-age child is arguably *more* representative for stridor, but vesicular/wheeze exemplars for adult-EMT teaching should come from the adult source. Role assigned accordingly: **cross-check + stridor/fine-vs-coarse-crackle reinforcement**, not the primary exemplar set.
- **Test-5?** Yes on coverage; not recommended as the primary source for the reason above.

### 2.3 ICBHI 2017 Respiratory Sound Database — **DO NOT USE**
- **What it is:** the field's most-cited set: 920 recordings / 6,898 respiratory cycles / 126 subjects, collected by teams in Portugal and Greece with AKG C417L microphone + Littmann Classic II SE / Littmann 3200 / Welch Allyn Meditron; expert-annotated (Rocha et al. 2019).
- **Coverage failure (dispositive on its own):** cycle labels are only **crackles · wheezes · both · none**. **No rhonchi. No stridor.** It cannot supply a 5-clip test for FG-28's class list, full stop.
- **License ambiguity (also dispositive):** the official challenge site describes the database as **"freely available for research"** (quoted in Resp-Agent's licensing footnote, arXiv 2602.15909, which adds — candidly — that *"the CC0 designation follows the license annotation adopted by prior benchmarking work (Zhang et al., 2024a)"*, i.e., **CC0 is a third-party annotation, not a grant by the custodians**). Ethics write-ups of the dataset state participants consented for their data "to be used for **research purposes**." Research consent + a research-framed release ≠ permission to embed clips in a commercial product. The official site itself could not be fetched in this pass (network error), so no stronger wording was obtainable today — but nothing obtainable points *toward* commercial permission.
- **Verdict:** excluded. Do not let its fame launder its license; do not use Kaggle/HuggingFace re-uploads of it either (a re-upload cannot grant rights the custodian didn't).

### 2.4 R.A.L.E.® Lung Sounds / The R.A.L.E. Repository (PixSoft Inc. + Medi-Wave Inc., Winnipeg) — **GOLD STANDARD, NOT LICENSED FOR OUR USE**
- **Provenance (the best in the census):** the teaching reference built by Hans Pasterkamp's group (University of Manitoba) — the same Pasterkamp whose nomenclature work underlies §1. Real clinical recordings (Littmann 3200 / Welch Allyn Meditron), expert-annotated; the systematic review (PMC10604310) describes "over 50 recordings of lung sounds, including wheezes, rhonchi, crackles, squeaks, squawks, and pleural friction rubs, annotated by respiratory experts," with clinical cases and quizzes. The online repository indexes: vesicular · tracheal · bronchial · bronchovesicular · wheezing (a/b/c) · crackles (a/b/c) · grunting · squawk · stridor.
- **What its published licenses actually say** (fetched from rale.ca this pass):
  - **Site License page (controlling text):** one-time fee **$995.00 US**; the licensee may *install the software* on PCs "permanently located at one site"; the software is "licensed to you on a non-exclusive, non-transferable and non-severable basis"; **"You may not in any event sub-license, lease, rent or time-share the SOFTWARE"**; **"You may not alter, decompile, reverse engineer, disassemble or reverse translate or in any other way derive source code or lung sound recordings from the SOFTWARE"**; "The SOFTWARE is provided for educational purposes only."
  - Professional Edition is "Licensed to an individual for personal use"; Institutional Edition is for "installation on a single PC." (Per-edition dollar prices did not render in this pass's fetch of the pricing page; a 2002 *Respiratory Care* review of v3.0 lists Professional $59 / Institutional $195 / Student $19.95 — historical, do not budget from it.)
- **Verdict:** every published R.A.L.E. license is an **install-and-listen** license for a Windows program (the current build is still Windows-only, ~11 MB download). **None of them permits extracting clips and embedding them in a distributed commercial product** — the site license forbids deriving the recordings in terms. R.A.L.E. remains the right **reference cross-check** for the gate (listen against it under a personal/institutional copy — that is what it's for), and a **custom content license** is the only route to shipping its audio. Clarification question drafted in §6 (not sent).
- **Test-5?** Not lawfully, under published terms.

### 2.5 JUST / KAUH lung-sound dataset (Fraiwan et al., Mendeley Data) — **PARTIAL COVERAGE, CC BY**
- 112 patients at King Abdullah University Hospital (Jordan), recorded on a Littmann 3200 electronic stethoscope; annotations give sound type (Inspiratory/Expiratory/**Wheeze/Crackle/Normal**) + specialist diagnosis + chest location (Mendeley Data, DOI 10.17632/jwyy9np4gv.3, fetched this pass).
- License listed as **CC BY 4.0** in the AuscultaBase appendix and the Resp-Agent licensing note (as "KAUH").
- **Coverage:** Normal ● · Wheeze ● · Crackles ● · **Rhonchi ○ · Stridor ○** → cannot supply the test-5 alone. Lawful filler for extra wheeze/crackle exemplars if ever needed; not needed given 2.1.

### 2.6 RespiratoryDatabase@TR (Mendeley Data) — **NOT SUITED**
- Turkish COPD database: 12-channel recordings labeled by **COPD severity level** and accompanied by chest X-rays/PFTs — disease-severity labels, not sound-class teaching labels. Listed CC BY 4.0 (AuscultaBase appendix). Wrong shape for an identify-the-sound game; no further work.

### 2.7 FABS — Formosa Archive of Breath Sounds — **NOT OPEN, PARTIAL**
- ~3,981 patients, 14.6 hrs at 8 kHz, labels limited to **coarse crackle · wheeze · normal** (per the FABS/ICBHI comparison in arXiv 2407.13895). No public license; no rhonchi/stridor. Excluded.

### 2.8 Thinklabs Sound Library — **FREE TO LISTEN, NOT LICENSED TO EMBED**
- "A collection recorded on Thinklabs stethoscopes by our user community" (thinklabs.com/sound-library, fetched this pass); support page: the library "is available as a free resource for medical educators and students," accessed via a form and their YouTube channel. Real-device recordings with genuine clinical use in journals/textbooks — but the published posture is **personal educational access**, and no redistribution/embedding terms are published. Embedding in the Desk would need written permission (clarification question, §6 — not sent). Also note the clips live substantially on YouTube; platform terms independently bar ripping audio for a product.

### 2.9 Commercial auscultation courses (Practical Clinical Skills · Easy Auscultation · PESI etc.) — **NOT CLIP SOURCES**
- These sell **seat access to courses** (e.g., PESI "Heart and Lung Sounds, 2nd Ed." at $129.99; Practical Clinical Skills and Easy Auscultation run free/registered learner modules with certificates). None publishes a license to extract and redistribute its recordings inside another product. They are competitors/reference, not vendors for this purpose; a custom agreement would be required and none advertises one. No prices for content licensing exist to quote.

### 2.10 Textbook/Elsevier courseware (e.g., Wilkins et al., *Lung and Heart Sounds Online*) — **NOT A SOURCE**
- 50+ sounds bundled inside institutional courseware sold by access code. Publisher content; embedding would be a rights negotiation with Elsevier with no published rate card. Listed for completeness; not pursued.

---

## §3 — Synthesis & pseudo-source risk (read plainly)

1. **AI/TTS-style synthesis:** there is no validated clinical source of synthesized lung sounds for teaching, and the research frontier itself says why. Generative respiratory-audio work (e.g., Resp-Agent, arXiv 2602.15909) releases synthetic examples **for research**, with the explicit safety line that the system "is not a certified medical device… [and] must not be deployed to make diagnostic decisions or influence patient care without appropriate clinical validation." A synthesized wheeze is a model's *opinion* of a wheeze; per Trust Law 3's family and the Instructor's dissent, it may not wear the uniform of a patient recording. **Excluded — not a fallback, not at any price.**
2. **Stock sound-effects libraries:** no stock-effects vendor in this census documents clinician-validated labels or patient provenance for lung-sound effects; such effects are produced for media Foley, where "sounds right" is the whole spec. Unverifiable provenance = the same defect as synthesis, with extra steps. **Excluded.**
3. **Simulator/manikin audio (digestion path 2's realistic variant):** auscultation trainers play vendor sound files through a manikin. Recording a manikin captures (a) a simulation, twice removed from a patient, and (b) the vendor's copyrighted sound library, which a hardware purchase does not license for extraction/redistribution. Vendor confirmation would be required and fidelity would still fail the gate's spirit. **Excluded as a source; the manikin remains a classroom tool, not a library.**
4. **Self-recording real patients (digestion path 2's other variant):** genuine provenance, but consent/HIPAA/clinical-partnership weight far beyond the Desk's current posture — already flagged in digestion §5. **Not recommended; not needed, given §2.1.**
5. **License-laundering mirrors:** Kaggle/HuggingFace re-uploads of ICBHI and others circulate with confident, wrong license tags. Rule for the build pass: **a clip's license is read from its custodian, never from a mirror.**

---

## §4 — The "absent / diminished" problem (the one class no dataset labels)

No candidate dataset — open or commercial — carries an "absent breath sounds" label; absence is a finding about a *field*, not a sound event, so annotators don't tag it. Consequences for the gate and the build:

- The **5-clip gate test** should be drawn from the five source-verifiable classes: **normal/vesicular · wheeze · crackles · rhonchi · stridor** (all labeled in HF_Lung_V1; all cross-checkable in SPRSound + R.A.L.E.-by-ear).
- **Absent/diminished** should be taught as FG-28's sixth, *comparison* state: the same patient's present field vs the silent field (multi-site recordings exist in HF_Lung_V1's per-subject files and ICBHI-style location metadata; for HF_Lung, "absent" presentation = a normal-site clip paired with a near-silent recording segment from a labeled adventitious case is **not** acceptable — do not manufacture absence by turning the volume down on a normal clip and calling it pathology; that is synthesis by another name). Honest build options, in order: (i) present absent as a **listening-contrast exercise** (present field plays; the paired field is true recorded quiet between breaths at a documented site, narrated as "you hear no breath sound here") using only real recorded audio; (ii) if the blind-ID listeners cannot certify an absent exemplar from real recordings, **absent ships as placement + text teaching only** inside FG-28, and the audio set is five classes. This is a build-pass decision for Eric's per-clip pass; it is flagged here so nobody "solves" it with a fader.

---

## §5 — Recommendation

**Cheapest lawful path to the gate test (recommended): HF_Lung_V1, five clips, $0.**
1. From HF_Lung_V1, select candidate exemplars: one normal/vesicular (a 15-s file whose labels are inhalation/exhalation only), one wheeze-dominant, one crackles, one rhonchi, one stridor (686 stridor events ≈ 9.5 min to choose from). Trim each to its labeled event window — under CC BY 4.0, trimming is a change that must be **indicated** in the attribution (see obligations below).
2. Cross-check each pick two ways, as the gate requires: (a) **reference cross-check** — SPRSound's same-class exemplars (CC BY 4.0) and R.A.L.E. by ear (a personal-use copy is enough to *listen* against; nothing is copied from it); (b) **blind ID** — ≥2 credentialed listeners (Eric + one instructor-grade listener) name each clip unprompted; **100% agreement or the clip is swapped, and if a class cannot be certified after honest swapping, the audio parks** per the standing gate.
3. Eric's per-clip pass closes the gate, as already ruled.

**Costs**
| | License | Cash | Notes |
|---|---|---|---|
| **Gate test (5 clips)** | CC BY 4.0 | **$0** | Internal time only: clip selection, blind-ID session, Eric's pass |
| **Ship set (FG-28 full game)** | CC BY 4.0 | **$0** | More exemplars per class from the same two sets; still $0. Credit lines required (below) |
| Optional: R.A.L.E. personal copy as a permanent reference | Personal-use license | ~$59 (2002 review price; **current price unverified — do not budget from the old figure**) | For cross-check listening only; NOT required, SPRSound covers the cross-check free |
| Optional: R.A.L.E. custom content license | Custom | **Unknown — no published rate** | Only if the team later wants the gold-standard recordings *in* the product; requires the §6 question and a quote |

**CC BY 4.0 obligations on the ship surface (non-optional):** attribution naming the creators/dataset, a link to the source and to the CC BY 4.0 license, and an indication that clips were trimmed to labeled events. No "endorsed by" implication. The license is irrevocable for material lawfully received. Draft credit line for the FG-28 surface (goes through the normal copy pass): *"Lung sounds: real patient recordings from HF_Lung_V1 (Hsu et al., CC BY 4.0), trimmed to the labeled sound; cross-checked against SPRSound (Zhang et al., CC BY 4.0)."*

**What Eric needs to approve**
- **Spend: none** for the recommended path. There is no purchase in this recommendation.
- His **per-clip pass** (already his standing gate) once the five candidates are selected.
- The **attribution/credit wording** on the FG-28 surface, in the ordinary copy pass.
- Only if he wants the R.A.L.E. recordings themselves in the product someday: approve **sending** the §6 clarification question and, later, a quoted custom-license spend. Neither is recommended now — HF_Lung's provenance (real patients, published label counts, hospital collection) is strong enough to gate on.

**Fallback ladder if the gate fails on HF_Lung picks:** swap exemplars within HF_Lung (thousands of events per class except stridor) → certify the class from SPRSound instead (same license) → if a class still fails blind-ID, that class teaches without audio and the finding is reported, per the gate. At no rung does synthesis, stock Foley, manikin audio, or ICBHI enter.

---

## §6 — Clarification questions (drafted, NOT sent — per tasking)

1. **To PixSoft Inc. / Medi-Wave Inc. (R.A.L.E.):** "Your published licenses cover installing and using the R.A.L.E. Lung Sounds software, and the site license bars deriving the recordings. Do you offer a separate content license to embed a small number of individual lung-sound recordings (approximately 5–30 clips) in a commercial educational web application, with attribution? If so, please quote terms and price."
2. **To Thinklabs:** "Your Sound Library is offered free to educators and students for their own use. May we embed a small number of library recordings in a commercial EMT exam-prep application, with attribution to Thinklabs and the contributing recorder? If a license is required, please advise terms."
3. **To the ICBHI database custodians (Univ. of Porto / Aristotle Univ. of Thessaloniki teams):** "The database is described as freely available for research. Does the custodians' permission extend to embedding short excerpts of recordings in a commercial educational product? If not, is a commercial license available?" *(Note: even a yes here does not cure ICBHI's missing rhonchi/stridor labels — this question is for the record, not the critical path.)*

---

## Sources (all fetched or quoted in this pass, 2026-10-18)

- FG-28 deposit + digestion §5/§9 — goal files: `hidden_files/evolution-backlog.md`; `hidden_files/EMT Teaching Games Batch - Digestion - 2026-10-18.md`.
- Bohadana A, Izbicki G, Kraman SS. "Fundamentals of Lung Auscultation." *NEJM* 2014;370:744-751. DOI 10.1056/NEJMra1302901 (ILSA terminology; acoustic signatures per sound).
- Hsu F-S et al. "Benchmarking of eight recurrent neural network variants … HF_Lung_V1." *PLOS ONE* 2021 — https://pmc.ncbi.nlm.nih.gov/articles/PMC8248710/ (9,765 files; label counts incl. 686 stridor, 4,740 rhonchus, 15,606 crackles).
- SPRSound repository (license + labels read directly) — https://github.com/SJTU-YONGFU-RESEARCH-GRP/SPRSound
- AuscultaBase appendix, dataset license table (HF Lung CC-BY-4.0 · ICBHI "CC0" as annotated there · KAUH/CC-BY-4.0 · RespiratoryDatabase@TR CC-BY-4.0) — https://arxiv.org/html/2411.07547v1
- Resp-Agent licensing note (ICBHI "freely available for research"; CC0 = prior benchmarking annotation; CC BY 4.0 list incl. HF_Lung_V1, KAUH, SPRSound; synthetic-audio safety line) — https://arxiv.org/html/2602.15909
- ICBHI composition/annotation (126 subjects, equipment, crackle/wheeze-only cycle labels) — systematic review, https://pmc.ncbi.nlm.nih.gov/articles/PMC10604310/ ; dataset description via ResearchGate abstract of Rocha et al. 2019.
- R.A.L.E. — pricing page http://www.rale.ca/Pricing.htm ; **site license text (controlling quotes, $995)** http://www.rale.ca/SiteLicense.htm ; 2002 *Respiratory Care* review (historical prices) http://www.rale.ca/Reviews_RC2002.htm ; R.A.L.E. provenance/coverage per PMC10604310.
- Fraiwan et al., JUST/KAUH dataset (112 patients, Littmann 3200, W/C/N annotations) — https://data.mendeley.com/datasets/jwyy9np4gv/3
- FABS comparison (labels: coarse crackle/wheeze/normal; 3,981 patients) — https://arxiv.org/html/2407.13895v1
- Thinklabs Sound Library (community recordings; free educator/student access) — https://www.thinklabs.com/sound-library ; https://support.thinklabs.com/support/solutions/articles/48000949009-how-do-i-access-the-thinklabs-sound-library-

**Fetch gaps declared:** the ICBHI official site and the HF_Lung GitLab page could not be opened from this environment (network/policy); their license postures above rest on the named published sources that quote/annotate them, and the record says so wherever it matters. No claim in this record depends on a source that could not be checked at least two ways, except R.A.L.E.'s per-edition current prices, which are flagged unverified and excluded from the budget math.
