# Grand Consensus Audit — SME Lanes L4 (Firefighter I) · L5 (NREMT EMT) · L6 (Firefighter II)

**Auditor:** L4/L5/L6 audit agent (Coordinator-run) · **Date:** 2026-10-17 · **Mode:** READ-ONLY, findings only.
**Artifact judged:** baked tree `~/workspace/tmp-build/views/` (visitor/member/plus/app tiers) + shipped bank data (`webapp/data/questions/{ff1,emt,ff2}.json` as on disk at audit start, 06:48 bake state; samples in `tmp-build/packdata/*.json`, baked into `views/app/diagdata.js`). Goal HEAD `8f46638`.
**Sources re-verified against (on file, not memory):** bank masters in `files/sample-pack/` (read as bank sources only), `files/EMT Blueprint Verification - 2026-10-15.md`, `files/Practicals - Process Dossiers and Section Design - 2026-10-17.md`, `files/Catalog Roadmap.md`, `files/Review Checklist - VERIFY Flags by Cluster.md`, `hidden_files/Fix Loop C - New Material Findings - 2026-10-17.md`, `webapp/lib/certs.ts`, `webapp/lib/products.ts`, `tmp-build/teaser_registry.json`, `tmp-build/gate_record.json`.

**⚠ Cross-lane contamination observed during this audit (not a finding against these lanes' content):** at 06:54 today, while this audit was running, `webapp/data/questions/emt.json` was overwritten by a TEI audit run — the file on disk at audit end is a 6-item TEI test fixture (`tei-test-*` ids), with the real 90-item bank preserved beside it as `emt.json.tei-audit-bak` (verified: 90 items, domains 37/20/10/7/16, emt-014 ROSC key intact). All L5 computations below were run against the intact bank before the overwrite and re-confirmed against the `.bak`. Whoever owns the TEI battery must restore/confirm the bank file before any later lane reads it; this lane changed nothing.

---

## Shared method (all three lanes)

1. **Full-bank fidelity diff (scripted, exceeds the spot-check floor):** every shipped item in all three banks (240 items) was parsed against its master — stem, option set/order, key, citation. **Result: 240/240 stems present, 0 key diffs, 0 option diffs, 0 citation diffs** (EMT master cites as *Reference:*; re-parsed on that field, 0 diffs. Two parser artifacts — ff1-100, emt-090 Wave-2 block bleed — were hand-checked against the master text and match exactly.)
2. **Domain/proportionality computation (scripted)** from shipped bank + sample data — numbers per lane below.
3. **Key-balance counts (scripted)** per bank and per sample.
4. **Citation spot-check:** a named subset per lane (≥10/bank) re-verified item-by-item — keyed answer checked against the governing fact in the on-file sources above, citation checked for chapter/section consistency with the on-file crosswalks (NFPA 1001 §4.x → NFPA 1010 §6.3 / Ch. 7; NREMT 2025 test plan; NFPA 1930 consolidation record).
5. **Count census (scripted)** over every baked cert/kit/products page on all three static tiers + the app surface: every printed bank/sample/corpus number vs live counts.
6. **Flag census:** exact-token scan (`⚠️`, `VERIFY`, `DRAFT —`, `FOR ERIC`) on all L4–L6 desk pages (ff1/ff2/emt/kit-ff1, all tiers) = **0 hits**. Case-insensitive hits elsewhere in the tree are content words ("Drafting from a static water source", the verb "verify") or other lanes' pages — no flag/banner text on any L4–L6 surface. Corpus numbers 390/440/513 are **not printed** on any L4–L6 page (census 0 — nothing stale to contradict).
7. **Practicals sections** read in full on ff1/ff2/emt baked pages and judged against the Practicals dossier for honesty + the NFPA 1001 (2019) packet / NFPA 1010 (2024) frame both-facts rule.

---

## L4 — SME Lane: Firefighter I

### Computed numbers
- **Live bank: 100 items** (webapp data) — matches every static print ("100-question bank" in hero strip, JSON-LD, How-the-Desk-helps, kit page; all tiers).
- **Bank distribution across the 13 JPR areas:** A1 8 · A2 10 · A3 7 · A4 10 · A5 8 · A6 12 · A7 7 · A8 7 · A9 10 · A10 6 · A11 4 · A12 6 · A13 5 = 100. The Kit's JPR study map prints exactly these per-area counts — census match, area by area.
- **Sample: exactly 15** (packdata = diagdata = baked cert-page sample, identical), drawn from the bank with keys matching the bank. **Proportional across all 13 areas:** 11 areas × 1, Areas 2 and 6 × 2 (the two largest bank areas) — every JPR area represented, no area over-weighted beyond +1.
- **Key balance:** bank 26/24/26/24 (A/B/C/D) — balanced. Sample 5/1/5/4 — see L4-03.
- **Kit census:** materials list = IFSTA *Essentials of Fire Fighting*, **8th edition** (correct per dossier §1.1: WA reference text, written to NFPA 1010 Ch. 6/7); **ISBN census on kit-ff1.html = 0**; book price census = 0 (page states verbatim "We don't print a price"); the only dollar figures on the page are the Kit's own $169 and the All-Access $499 cross-sell — **no exam fee, no book price, no ISBN printed**. Kit refund line present.
- **Testing-route honesty:** cert page "Book your exam" + Kit §2 both state there is **no national FF-I exam/ticket**, certification runs through state/academy under IFSAC/Pro Board, "Dates, fees, and retakes are all set locally" and the Kit prints no dates/fees "because … anything printed here would be a guess". No invented fee anywhere on the desk.
- **Practicals (ff1.html): PASS.** Prints the WA SFMO model accurately vs dossier §1.1 (≥4 stations; 59-sheet bank, form 3000-420-076; 7 mandatory + 5 random = 12 scored sheets; per-step Pass/Fail with Stop Safety fields; live-fire evaluation). **Both-facts rule KEPT, verbatim in substance:** "Washington's published skills packets are still keyed to NFPA 1001 (2019) — the packet above is a 1001 packet — while the certification framework now sits in NFPA 1010 (2024), where Firefighter I is Chapter 6. Both layers are real, and the Desk never blurs them." Skill Sheets stated plainly as **IN DEVELOPMENT** ("The Desk is building Skill Sheets for this credential… They ship only after the same accuracy review as our question banks") — no sheet claimed to exist.

### Citation spot-check subset (12 items — all PASS)
ff1-002 span of control 3–7, five optimal (NFPA 1010 §6.1) ✓ · ff1-003 mayday + location/unit/name/assignment/air/needs (§6.2) ✓ · ff1-009 tetrahedron = uninhibited chemical chain reaction (§6.3) ✓ · ff1-019 Type V wood frame (§6.3) ✓ · ff1-032 two-in/two-out (§6.3) ✓ · ff1-037 ladder butt = ¼ working length (§6.3; consistent with the desk's own 75° tip and teaser-ff1-03) ✓ · ff1-044 water hammer = closing nozzle/valve too quickly (§6.3.10) ✓ · ff1-051 friction loss rises with square of flow (§6.3) ✓ · ff1-055 NFPA 291 light-blue bonnet = ≥1,500 gpm (§6.3 + NFPA 291) ✓ · ff1-071 Class K = saponification (§6.3) ✓ · ff1-090 Awareness level = recognize/isolate/notify, no offensive action (§6.3; NFPA 470 — matches dossier §1.7 competency shape) ✓ · ff1-100 P.A.S.S. at base of flames, small contained fire only (§6.3) ✓. Shipped ↔ master fidelity for all 12 exact; no wrong key found anywhere in the full-bank diff.

### Findings
- **L4-01 — S3 (KNOWN ITEM, owned gap — not a discovery).** 6 FF-I cert-page teasers (teaser-ff1-01…06) are registered `held-unreviewed` in `teaser_registry.json` (registry status line confirms Eric's accuracy pass has NOT happened) and are displayed on the baked cert page as the playable "Size-Up Challenge" cert game, scored with CODE CHECK verdicts and factual explanation notes. No on-page marker tells the visitor these six items are unreviewed; they present with the same authority as the vetted sample. Registry side is exactly as chartered (all 6 registered, none labeled vetted in the registry); the open gate is Eric's reserved accuracy pass.
- **L4-02 — S2.** Stale bank count on the baked webapp-mirror surface: `tmp-build/webapp-mirror/cert/ff1.html` and `webapp-mirror/products.html` print "the full **50-question bank**" for Firefighter I (Exam System blurb + includes line, repeated in the serialized payload). Live bank = **100**; the webapp source (`webapp/lib/certs.ts`, bankSize: 100, with the comment "Copy that prints a bank size reads this — never hardcode") is correct, so the mirror in the build tree predates Packet Integration. A printed count that contradicts the live count on a baked surface is a charter §1.6 honesty defect for this lane. (If the Coordinator rules the mirror outside the deploy set, this downgrades to a stale-artifact note — the file nonetheless sits in the audited build tree.)
- **L4-03 — S4.** Sample key-position skew: the 15-Q sample keys run A5/B1/C5/D4 — position B carries a single keyed answer. Bank balance is excellent (26/24/26/24); this is small-sample noise, recorded for the next sample re-draw, not a defect in any key.

### Verdict: **FAIL** — bank, sample, kit, route honesty and Practicals are all substantively clean (240-item fidelity diff zero-diff; 12/12 spot-checks pass); the lane cannot sign while L4-01 (Eric's teaser gate) and L4-02 (stale printed count) are open, per Charter §1.1–1.2.

`L4 SME FF-I — verdict: FAIL — auditor: L4/L5/L6 audit agent (Coordinator-run) — date: 2026-10-17 — citations spot-checked: 12 named items (ff1-002, -003, -009, -019, -032, -037, -044, -051, -055, -071, -090, -100), all PASS; full-bank shipped↔master fidelity 100/100`

---

## L5 — SME Lane: NREMT EMT

### Computed numbers (from the shipped 90-item bank)
- **Domain bands — ALL IN BAND** (bands per `EMT Blueprint Verification - 2026-10-15.md`, NREMT 2023 BLS Practice Analysis plan):

| Domain | Count | Computed | Band | ✓ |
|---|---|---|---|---|
| Scene Size-Up & Safety | 16/90 | **17.8%** | 15–19 | ✓ |
| Primary Assessment | 37/90 | **41.1%** | 39–43 | ✓ |
| Secondary Assessment | 7/90 | **7.8%** | 5–9 | ✓ |
| Patient Treatment & Transport | 20/90 | **22.2%** | 20–24 | ✓ |
| Operations | 10/90 | **11.1%** | 10–14 | ✓ |

- **Key balance (bank):** 23/24/22/21 — balanced.
- **Sample: exactly 15**, subset of the bank with matching keys; baked sample report's domain split (Primary 6 · Treatment 3 · Scene 3 · Ops 2 · Secondary 1) reproduces from the shipped sample data exactly. **Proportional:** 40.0/20.0/20.0/13.3/6.7 vs bank 41.1/22.2/17.8/11.1/7.8 — every domain within one item of its proportional share at n=15.
- **Pediatric share:** bank 14/90 = **15.6%** pediatric-patient items (emt-006, -012, -019, -021, -027, -045, -049, -055, -057, -075, -080, -082, -086, -089) — at the blueprint doc's ~15% target. Sample/diagnostic: **0/15** — see L5-02.
- **Post-ROSC SpO₂ key — VERIFIED CORRECT.** emt-014 keys "Supporting her ventilations and titrating oxygen to an SpO₂ of about **90–98%**", rationale citing the current AHA post-ROSC target and the harm of prolonged 100%; matches the master and the gate record's "Q15 SpO2 content fix per 2025 AHA Part 11". The one key change ever is in the shipped bank correctly.
- **Fee census:** the **only EMT exam fee printed anywhere on the baked surfaces is $104** (cert page Book-your-exam "The EMT application fee is $104, charged for each attempt"; voucher copy; products; index cost-contrast). The superseded $82 figure from the Catalog Roadmap's old disagreement appears **nowhere** in the bake. $15.99 appears only inside the ruled Pocket Prep break-even line and the FI-II cost-contrast on index — not as an EMT fee.
- **Break-even line — VERBATIM on all three static tiers** (visitor/member/plus emt.html): "The subscription math: Pocket Prep premium runs $15.99 a month, every month. The EMT Guide is $59 once — it breaks even in about 3.7 months, and it's yours permanently. No monthly bill, ever." Also verbatim in webapp source (`certs.ts` EMT productNote). Absent from the stale mirror — see L5-03.
- **Voucher Bundle (D2):** price **$229, list $262** on cert page, products page and buy data (all tiers) and webapp `products.ts` — consistent; $59 + $99 + $104 = $262 list arithmetic checks; savings claim on products ("saves you $33") = 262 − 229 ✓. **Refund carve-out printed on the purchase page in the ruled substance:** unrevealed + never accessed → standard policy in full (full refund ≤ 14 days); once revealed → **$104 voucher portion non-refundable**, remaining **$125** follows the standard policy (buy.html refundnote + webapp products.ts, identical text). Cert page carries the short form ("Once the code is revealed, the $104 voucher portion is non-refundable — full terms on the purchase page, before you pay"). **LS variant state:** webapp source records the variant "is still created inactive at the sitting and activates only when the store goes live" (products.ts comment) and test-mode posture is L11's dashboard check — from this lane's surfaces, nothing presents the bundle as live-checkoutable ("Checkout opens the day the store launches" on buy page).
- **Printed counts:** "90-question bank" (strip, JSON-LD, How-the-Desk-helps) = live 90 on all static tiers. CAT facts (70–120, 95% confidence, testing center) match the blueprint verification.
- **Practicals (emt.html): MIXED — see L5-04.** Correctly states there is **no single national EMT skills exam** and skills are verified inside the state-approved program; Skill Sheets plainly **IN DEVELOPMENT**; no station count or retest rule printed as national fact (the dossier's red line is respected). One date attribution conflicts with the dossier (L5-04).

### Citation spot-check subset (14 items — all PASS)
emt-003 adult suction limit 15 s (children 10 / infants 5 in rationale) ✓ · emt-005 rescue breathing every 6 s, apneic with pulse (AHA) ✓ · emt-006 croup: keep calm with parent, O₂ as tolerated, prompt transport ✓ · emt-011 adult CPR 100–120/min, 2–2.4 in (AHA) ✓ · emt-012 pediatric AED: adult pads acceptable, non-touching placement, no delay (AHA) ✓ · emt-014 post-ROSC SpO₂ 90–98% (2025 AHA Part 11) ✓ · emt-019 two-rescuer child CPR 15:2 (AHA) ✓ · emt-023 rule of nines: anterior trunk 18% + entire arm 9% = **27%** ✓ · emt-030 exertional heat stroke: rapid aggressive whole-body cooling first ✓ · emt-039 START: apneic after airway opening = black/expectant ✓ · emt-057 4-month-old RR 56 = normal infant range ~30–60 ✓ · emt-064 normal adult vitals set ✓ · emt-080 infant FBAO: cycles of 5 back blows / 5 chest thrusts ✓ · emt-089 suspected child abuse: objective documentation + mandated report ✓. All citations name the National EMS Education Standards / AHA Guidelines consistently with the item's content; full-bank fidelity diff zero-diff.

### Findings
- **L5-01 — S3 (KNOWN ITEM, owned gap — not a discovery).** 6 EMT cert-page teasers (teaser-emt-01…06), registered `held-unreviewed`, displayed on the baked cert page as the playable "Patient Call" cert game with CODE CHECK verdicts and factual notes, with no on-page unreviewed marker. Same disposition as L4-01/L6-01: registry correct, Eric's accuracy pass outstanding.
- **L5-02 — S3 (KNOWN ITEM, owned gap — not a discovery).** EMT free sample + diagnostic carry **0/15 pediatric items** — verified from shipped data (all 15 sample patients are adults; the diagnostic in `views/app/diagdata.js` is the identical set). The bank itself is 15.6% pediatric, so the gap is sample-only; the Wave 2 re-draw is the recorded remedy. A candidate judging the desk by its free sample sees no pediatric content although pediatrics is ~15% of the bank and the test plan.
- **L5-03 — S2.** Stale webapp-mirror EMT surface: `webapp-mirror/cert/emt.html` + `webapp-mirror/products.html` print "the full **50-question bank**" for EMT (live: **90**), omit the Voucher Bundle entirely (no $229 product, no $104 voucher copy), and omit the ruled break-even line (census: "subscription math" absent). Webapp source is correct on all three points (certs.ts bankSize 90 + verbatim productNote; products.ts bundle $229/$262), so the mirror predates both Packet Integration and the D2 ruling. Same adjudication note as L4-02.
- **L5-04 — S3.** EMT Practicals date attribution conflicts with the verified dossier. Baked text (all tiers + webapp, per Fix Loop C): "the Registry's **2026 update** retired the remaining national psychomotor exams at the AEMT and Paramedic levels". The on-file verified source (Practicals dossier §1.3, NREMT's own page, accessed Oct 17, 2026) dates the AEMT/Paramedic psychomotor elimination / SMC replacement to **July 1, 2024**, and states the EMT process "will not change". No on-file source verifies a 2026 Registry update retiring those exams. The sentence's substance (no national EMT skills exam; EMT already on program verification) is right; the "2026 update" attribution is an unverified printed fact and should be corrected or sourced before sign-off.

### Verdict: **FAIL** — bank accuracy, bands, sample proportionality, the SpO₂ key, the $104-only fee census, the verbatim break-even line and the D2 voucher presentation all pass on the static surfaces; the lane cannot sign while L5-01/L5-02 (known owned gaps), L5-03 (stale printed count) and L5-04 (unverified date) are open, per Charter §1.1–1.2.

`L5 SME EMT — verdict: FAIL — auditor: L4/L5/L6 audit agent (Coordinator-run) — date: 2026-10-17 — band check: Scene 17.8% (15–19 ✓) · Primary 41.1% (39–43 ✓) · Secondary 7.8% (5–9 ✓) · Treatment 22.2% (20–24 ✓) · Ops 11.1% (10–14 ✓) — all five domains in band, computed from the shipped 90-item bank`

---

## L6 — SME Lane: Firefighter II

### Computed numbers
- **Live bank: 50 items** (webapp data). Distribution is exactly even across the 10 Chapter 7 areas: **5 per area × 10 areas** (Incident Management · Flammable Liquids/Gases · Foam · Extrication/Tech Rescue · Pre-incident Planning · Cause & Origin · Hose Testing · Inspections/Public Ed · Water Supply/Hydraulics · Communications/Reports).
- **Key balance (bank):** 13/12/13/12 — balanced (charter's balance question answered from shipped data).
- **Sample: exactly 15**, subset of the bank with matching keys. **Proportional:** 5 areas × 2, 5 areas × 1 against a uniform 5-per-area bank (ideal 1.5/area at n=15) — every area represented, max deviation half an item.
- **Sample key balance:** 5/3/3/4 — acceptable.
- **Testing-route honesty:** "Book your exam" states there is **no national booking link**, certification runs through the state/academy system under IFSAC/Pro Board accreditation to NFPA 1010 Chapter 7, "Test dates, fees, and retake rules are set locally". **No national exam and no fee invented** — the only dollar figures on the desk are Desk product prices ($59/$99/PLUS terms).
- **Printed counts:** no printed number on the static cert page contradicts 50 (see L6-02 for the absence note). Webapp source sampleNote correctly reads "15 free questions drawn from the 50-question Firefighter II bank"; the mirror's "50-question bank" for FF-II is, for this desk, accurate.
- **Practicals (ff2.html): PASS.** WA SFMO model accurate vs dossier §1.2 (4 stations; 19-sheet bank, form 3000-420-077; 2 mandatory + 5 random = 7 scored sheets; per-step Pass/Fail with Stop Safety fields; live-fire evaluation). **Both-facts rule KEPT:** "Washington's published skills packets are still keyed to NFPA 1001 (2019) — the packet above is a 1001 packet — while the certification framework now sits in NFPA 1010 (2024), where Firefighter II is Chapter 7. Both layers are real, and the Desk never blurs them." Skill Sheets plainly **IN DEVELOPMENT**, same wording as FF-I; nothing claimed to exist that doesn't.

### Citation spot-check subset (12 items — all PASS)
ff2-003 priorities: life safety → incident stabilization → property conservation (NFPA 1010 §7.3) ✓ · ff2-006 straight stream spreads burning gasoline (floats on water) (§7.3) ✓ · ff2-009 LPG vapor-space cooling from protected/unmanned position, BLEVE prevention (§7.3) ✓ · ff2-011 3% foam = 3 gal concentrate + 97 gal water per 100 gal (NFPA 11; §7.3) ✓ · ff2-013 thin foam = eductor/nozzle mismatch or excess back pressure (§7.3) ✓ · ff2-018 hybrid orange cabling = high-voltage, do not cut (Ch. 7; NFPA 1006 awareness support) ✓ · ff2-026 preserve suspected origin area, limit overhaul, report observations (Ch. 7) ✓ · ff2-031 hose service testing at least annually + before first service + after repairs — citation **NFPA 1930** independently corroborated on file (Review Checklist cluster B1, resolved Oct 16, 2026: NFPA 1962's in-service content combined into NFPA 1930 (2025), Ch. 22–26) ✓ · ff2-041 friction loss ×4 when flow doubles (Ch. 7) ✓ · ff2-042 standard fog nozzle 100 psi (Ch. 7; master's Wave-2 record notes the 75 psi low-pressure variant is acknowledged in the explanation) ✓ · ff2-043 elevation pressure ≈ 5 psi/floor, ~25 psi for five floors (Ch. 7) ✓ · ff2-049 media at fatal fire: decline to speculate, refer to IC/PIO (Ch. 7) ✓. Chapter-level Ch. 7 citations match the master's recorded verified citation level (§7.1/§7.3 pinpoints only where the 1001→1010 parallel is strongest); full-bank fidelity diff zero-diff.

### Findings
- **L6-01 — S3 (KNOWN ITEM, owned gap — not a discovery).** 6 FF-II cert-page teasers (teaser-ff2-01…06), registered `held-unreviewed`, displayed on the baked cert page as the playable "The Senior Firefighter" cert game with CODE CHECK verdicts and factual notes, with no on-page unreviewed marker. Same disposition as L4-01/L5-01.
- **L6-02 — S4.** The static FF-II cert page prints **no bank-size number at all**: the hero strip (NFPA 1010 (2024) · Chapter 7 JPRs · Builds on Firefighter I · Written exam set by your academy/AHJ) and the body copy omit the count that the FF-I strip ("100-question bank") and EMT strip ("90-question bank") both print. Nothing printed is wrong — the live count (50) is simply absent from this desk's primary page, an inconsistency a candidate comparing desks will notice.

### Verdict: **FAIL** — bank, sample, keys, route honesty and Practicals are substantively clean (12/12 spot-checks pass; full-bank fidelity zero-diff); the lane cannot sign while the known teaser gate L6-01 is open, per Charter §1.1–1.2. L6-02 is a non-blocking polish item recorded for the fix loop.

`L6 SME FF-II — verdict: FAIL — auditor: L4/L5/L6 audit agent (Coordinator-run) — date: 2026-10-17 — citations spot-checked: 12 named items (ff2-003, -006, -009, -011, -013, -018, -026, -031, -041, -042, -043, -049), all PASS; full-bank shipped↔master fidelity 50/50; key balance 13/12/13/12`

---

## Lane summary

| Lane | Bank | Sample | Spot-checks | Findings | Verdict |
|---|---|---|---|---|---|
| L4 FF-I | 100 live, fidelity 100/100 | 15, all 13 areas | 12/12 PASS | S2×1 · S3×1 (known) · S4×1 | **FAIL** (open findings) |
| L5 EMT | 90 live, all bands in, fidelity 90/90 | 15, proportional; 0/15 pediatric (known) | 14/14 PASS incl. SpO₂ key | S2×1 · S3×3 (2 known) | **FAIL** (open findings) |
| L6 FF-II | 50 live, 5×10 even, fidelity 50/50 | 15, proportional | 12/12 PASS | S3×1 (known) · S4×1 | **FAIL** (open findings) |

No wrong keys, no invented fees, and no false counts were found on the static baked surfaces or in the shipped bank data for any of the three desks. Every FAIL above is driven by the chartered unanimity rule: known owned gaps (teasers awaiting Eric's pass; EMT sample pediatric re-draw), one stale mirror surface (L4/L5), and one unverified date attribution (L5).
