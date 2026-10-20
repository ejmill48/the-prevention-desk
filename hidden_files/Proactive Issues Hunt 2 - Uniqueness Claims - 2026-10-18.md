# Proactive Issues Hunt #2 — Uniqueness Claims + Printed Superlatives — 2026-10-18

**Charge:** Eric's standing hunt rule — a suspicion is not an issue until researched to a verified fact with the correct value + primary source. Scope: (1) uniqueness/superlative sweep of every customer-facing surface, each claim verdicted against the verified competitor record; (2) channel-scope check on the two "code citations" descriptors previously adjudicated clean only when inspector-scoped; (3) trust-law conformance spot check (Brand Trust Dissection, Oct 18 — Law 3 + the NOT-do list) so a fix list exists before the laws are enforced. READ-ONLY; no edits made. Tree at HEAD `6e12cc7`.

**Method:** pattern census ("the only," "nobody," "no one else," "only place," "first," "best," "#1," "unmatched," paraphrase families, urgency family, aggregate-student-claim family, realism family) over: static site HTML + UI JS (55+ pages), app HTML + UI JS, webapp `app/` + `components/` + `lib/products.ts`, both social files read in full, static one-pager + webapp one-pager read in full. Excluded by design: the contaminated `*-pack.html` / `sample-pack` DRAFT masters (internal, never deployable, already governed) and question-bank data files (item content, not brand claims).

**Verdict up top: NO S1, NO S2. No live surface prints "the only," a competitor-superiority superlative, a pass rate, an aggregate student claim, or a realism claim.** The Desk's claim discipline held on every headline claim. Six findings, all wording-layer: one S3 (the "code citations" footer — see H2-1, it is the scope-2 answer) and five S4s.

---

## FINDINGS

### H2-1 (S3) — The "code citations" footer reaches an EMT audience — on the EMT page itself

**Descriptor:** "The Prevention Desk · Exam prep for firefighters, EMTs, and fire inspectors. **Original practice questions with code citations** — no dumps, no recycled questions, no guaranteed-pass promises."

**Where it lives (census, exact-string count):** the global footer in **55 static site files** + **10 app files**, sourced from **4 generator constants** (`gen_certs.py` FOOTER · `buy_gen.py` · `build_pack.py` · `gen_qotd.py` in the build tooling), so it re-bakes into every tier view of every page. Named placements that decide the verdict: `files/site/emt.html:184` — the EMT desk page itself, the same page that carries the Guardian orphan welcome — and `files/app/index.html:125` + `files/app/demo.html:114` (the app home/demo every EMT student opens). One webapp instance of the same descriptor: `webapp/app/products/page.tsx:18` meta description — "Original questions, **code citations**, honest pricing." — on the page that sells the EMT packets.

**Verdict against the standing adjudication:** the earlier recheck cleared the two *remaining* generic "code citations" descriptors (social bio; inspector ad) **only** as inspector-scoped, with the recorded condition that EMT-facing reuse makes either a defect. This hunt verifies those two are in fact correctly scoped and clean (see Clean Register). But the footer is a third instance of the same descriptor that the census never counted, and it is EMT-facing by construction: EMT answers cite the AHA / clinical guidelines and the NREMT test plan (provenance census: 550/550 cited, F-9 pins), not codes. A Guardian orphan landing on the EMT page is told, in the footer of that page, that our questions carry code citations. Wrong descriptor, on the trust surface, at maximum placement count. The generators already know better: `gen_certs.py` swaps the *sample-intro* descriptor per cert (EMT → "the guideline behind it" · FF → "the standard behind it") — the FOOTER constant never got the same treatment.

**Exact correction (one word, at the generator constants + the webapp meta):**
- Footer → "Original practice questions with **source citations** — no dumps, no recycled questions, no guaranteed-pass promises." (This is the Desk's own already-corrected standard: webapp trust strip `app/page.tsx:79`, one-pager, and QOTD archive all read "source citation.")
- `products/page.tsx:18` → "Original questions, **source citations**, honest pricing."

### H2-2 (S4) — "CODE CHECK" is the citation chip's name — including on EMT items; the webapp homepage disagrees with itself

The citation chip is literally labeled **CODE CHECK** and renders wherever an item carries any citation:
- Static cert engines gate the chip on `cited` only — `files/site/emt.html:60` and `:195` render a "CODE CHECK" chip on EMT items whose citations are AHA/guideline lines, not codes. Same engine pattern on all six cert pages (correct for inspector/FF items citing NFPA/IFC; wrong word for EMT).
- Webapp: `components/MissDeck.tsx:145`, `components/RunAutopsy.tsx:111`, `components/SampleAutopsy.tsx:75` render the chip for every cert's misses; `MissDeck.tsx:108` copy reads "with its CODE CHECK."
- Webapp homepage `app/page.tsx:411` carries the heading **"CODE CHECK on every answer"** — while the same page's trust strip (`page.tsx:79`) reads "Every answer carries its **source citation**." One page, two descriptors; the generalized one is the wrong one for EMT answers.

**Clean instances of the same chip (no action):** the calculators — `files/site/calculators.html:24,43,55` and `webapp/components/Calculators.tsx` cite IFC/NFPA tables, literally codes; `games.html` gates the chip on a §/IFC/IBC/NFPA regex, so guideline-cited items never wear it there.

**Exact correction:** rename the chip **SOURCE CHECK** in the cert engines + the three webapp components, and the homepage heading → "**A source citation on every answer**" (matching its own trust strip).

### H2-3 (S4) — Facebook About (Social Launch Pack) keys *every* product's questions to "code sections" while listing EMT as a track

**Quote** (`files/social/Social Launch Pack.md`, Facebook About): "Every product is written by those professionals, focused on NFPA and ICC — the standards and codes behind the exams: original practice questions **keyed to the code sections your exam actually tests**, with explanations that teach you the code, not just the answer." The same About's track list includes "NREMT EMT." EMT questions are keyed to the NREMT test plan and current clinical guidelines; FF-I's basis is NFPA 1010 JPRs, not "code sections." Social is parked — accounts not created, nothing live — so this is a fix-before-creation item, same descriptor family as H2-1.

**Exact correction:** "…original practice questions keyed to the standard behind your exam — the code sections for inspectors, the test plan and current guidelines for EMT — with explanations that teach you why, not just the answer."

### H2-4 (S4) — Flashcards lede: "The fastest reps in the business"

`files/site/flashcards.html:3` (only surface; no app/webapp twin). "In the business" is a market superlative the Desk cannot verify — flashcard reps exist across the competitor set (Pocket Prep and others). Puffery class rather than a category-uniqueness claim, but it is an unverifiable printed superlative under the Desk's own claim discipline.

**Exact correction:** "The **fastest reps at the Desk**. Pick your track, flip the card, and sort honestly…" (self-scoped, true) — or drop the superlative: "Fast reps, honestly sorted."

### H2-5 (S4) — Homepage asserts usage behavior that has never been measured

`files/site/index.html:79`: "Most candidates meet this Desk through one of two doors: the fire academy, or the EMT classroom. **These are the desks most people open first** — …" Pre-launch there are no live users and no traffic data; "most people open first" prints a popularity fact the Desk does not possess. The sentence's true content is the Desk's own ruled emphasis (FF-I + EMT are the mains).

**Exact correction:** "…**These are the two doors we lead with** — a free sample on each, and a Desk Check report that names your weakest area before you spend a dollar."

### H2-6 (S4) — "Best value" badge sits on the Full Career Track while All-Access beats it on both value metrics

`files/site/products.html:50` and `webapp/app/page.tsx:508` both badge the **Full Career Track** ($187, list $316, save $129) "Best value." The same catalog's All-Access ($499, list $948, save $449) is cheaper per packet ($41.58 vs $46.75) and saves more in total. The two surfaces agree with each other — the defect is internal to the claim: on any printed definition of value, the badge is on the wrong card, and an exacting reader (the Desk's target reader) can do this arithmetic on the same page.

**Exact correction:** scope the badge to what is true — "**Best value for the full inspector ladder**" (the Track completes both ICC inspector certs) — on both surfaces, or move "Best value" to All-Access and badge the Track "Complete the inspector ladder."

---

## SCOPE 2 — the two adjudicated descriptors, channel-checked

| Descriptor | Where it actually lives | Audience scope | Verdict |
|---|---|---|---|
| Social bio: "ICC & NFPA exam prep \| Original questions + code citations" | `files/social/Social Launch Pack.md:38` (Instagram profile bio) | Its own first line scopes it: ICC & NFPA = inspector tracks. The bio advertises nothing to EMT students. | **CLEAN** under the recorded condition |
| Inspector ad text: "…full code citations and instructor explanations" | `files/social/Launch Posts + 14-Day Calendar.md:62` (Ad 1, FB/IG) | Opens "Studying for your **inspector exam**?" — inspector-scoped in its own text. | **CLEAN** under the recorded condition |

The condition itself is tripped — not by these two, but by the footer instance neither adjudication counted. That is H2-1. The H1-2 social fixes also verified in place: the pinned launch post and the short launch post both read "**a source citation on every one**" — the absolutes were corrected and stayed corrected.

## SCOPE 1 — adjudicated CLEAN (so the fix list is complete and nothing is re-litigated)

- **The practicals claim prints nowhere in overbroad form.** No live surface claims "nobody offers/sells skills help" or any broader uniqueness for practicals; the permitted defensible claim ("nobody sells this TO THE CANDIDATE") is not printed on the practicals/officers pages at all. `officers.html:23` prints only a self-description ("one honest desk for the whole ladder"). Nothing to correct — and nothing overbroad for FireOpsSim's existence to falsify.
- **The Moonshot permitted claim is not printed yet, in either direction.** "Keyed to your cert and your misses" — 0 occurrences on every surface; The Call / Ledger / Gauntlet are unbuilt and unadvertised. No surface pre-claims the flagship.
- **"The only hands-on component on the inspector desks"** (`files/app/index.html:108`, CFI practicum) — scoped to *our* desks and internally true (ICC FI-I/FI-II are written-only per the practicals dossiers; the CFI practicum is the one hands-on component we sell for inspectors). CLEAN.
- **"The only reviews you will ever see here come from real buyers and first readers"** (`products.html:60` · app `pricing.html:85` · webapp `products/page.tsx:264`) — a policy claim about our own page, true by construction, printed beside the honest "nobody has bought anything yet." CLEAN.
- **Codie Harrington's review text** ("One of the biggest challenges with certification preparation…", 5 placements) — a real, named, permissioned testimonial; "biggest challenges" describes the difficulty of prep, not a market superlative. CLEAN.
- **"Nobody — not us, not anyone — can sell you a seat at 'the FF-I exam'"** (`kit-ff1.html:31` · webapp `kit/ff1`) and **"nobody will watch you inspect anything on test day"** (`fi1.html:149`) — factual statements about exams that do not exist / are written-only. CLEAN.
- **FAQ: "What we guarantee is accuracy"** (`faq.html:29` · app `library.html:104`) — the pass guarantee is refused in the same breath; the accuracy guarantee covers our own verified process (original questions, real citations, blueprint matching). CLEAN.
- **"Exclusive study drills"** (`members.html` meta) — "exclusive" = member-gated access, which is true; not a market claim. CLEAN.
- **"True Exam 67 pace" / "Exam Sim" / "exam-true"** (timed-test, app demo, members) — pace is arithmetic (50 Q / 2 hrs = Exam 67's real budget; the scaled-75 readout is labeled a readout), and "exam-true" is defined in place as rules-fidelity (silence mid-run, no pausing credit), never as realism. CLEAN under Law 3 (see below).

## SCOPE 3 — Trust-law conformance spot check (laws proposed Oct 18, not yet enforced)

### Law 3 — a model never wears a uniform it didn't earn: **NO VIOLATIONS on live copy**

Full-family census across every surface: **"realistic" 0 · "simulator-grade" 0 · "instructor-grade" 0 · "world-class" 0 · "immersive" 0 · "lifelike" 0 · "real-world behavior" 0.** The word "simulation" appears only as the Exam Sim's own product name and in "two full timed simulations" (`study-plan.html`) — a timed practice test describing itself, never a claim that scenario behavior mimics reality. The live scenario surfaces (Spot the Violation, Size-Up Challenge, Lab scenes) are text scenarios and claim nothing about realism; `products.html:30` affirmatively labels packet previews "**Stylized previews** of the real thing" — the honest form. **Prospective fix-list entry (no live surface to fix):** LAB-6 Size-Up Studio and any Call copy must carry the generated-illustration label and the §2 design-out phrasing ("built to the standard," "every outcome keyed to a citation") from their first draft — the label duty exists in house law today and no live surface yet exercises it.

### The NOT-do list (§5 of the Dissection)

1. **Pre-sell The Call / founding-member flagship tier — CLEAN, one adjudicated instance.** "Founding departments" (`officers.html:40` · app `departments.html:44` · webapp `officers/page.tsx:131`) names the first Bridge-Package cohort for crew packs — real, priced products — and the copy discloses the Bureau console is unbuilt ("done by the team until the Bureau Plan… ships"). No price attaches to anything unbuilt; no consumer flagship is pre-sold. Recorded so the manager's ruling on Law scope has the instance in front of it.
2. **Gate the flagship sample behind an email — CLEAN.** No flagship exists; every current sample is playable with no account (tier law).
3. **"The only" / "realistic" / "simulator-grade" — CLEAN** (censuses above; the only "the only" instances on live surfaces are the scoped, verdicted ones in the Clean Register).
4. **AI debrief — CLEAN.** Tutor copy (`TutorDemo.tsx`, `tutor.html`) frames Ask the Desk as grounded in the Desk's reviewed rationales and refuses prediction in its own voice ("I don't predict outcomes — nobody honest can"). No instructor-voice debrief is claimed or sold.
5. **Ledger patterns in marketing — CLEAN.** The aggregate-claim census is empty: no pass rates, no "% of students," no tendency claims about students anywhere on any surface. Students are shown only their own data (Desk Check / readouts).
6. **Urgency near trust surfaces — CLEAN.** Urgency census ("act now," "last chance," "spots left," "offer ends," countdown-on-offer, "closing soon") = 0 occurrences. The Sprint's "first cohort forms at 10 seats" is a formation threshold in ruled copy, not a pressure device.

### Laws 1, 2, 4, 5 (spot notes only — the charge named Law 3 + NOT-do for the fix list)

- **Law 2:** nothing printed about a student lacks its basis on any live surface — no pattern/tendency surface exists yet; Desk Check reports show the student's own runs. CLEAN today; the law's real test arrives with The Ledger.
- **Law 4:** no trap content is live; the Gauntlet is unbuilt and the banks carry no silent near-miss seeding claim. Nothing to flag.
- **Law 5:** CountdownPlan prints pace-only reasons (rank 10 build); no prediction language found anywhere in this sweep. CLEAN.

---

## Summary for the fix list

| # | Sev | Item | Fix |
|---|---|---|---|
| H2-1 | S3 | "code citations" footer (55 static + 10 app files, 4 generator constants) + webapp products meta | → "source citations" at the generator constants; meta → "source citations" |
| H2-2 | S4 | "CODE CHECK" chip on EMT items + webapp homepage heading | chip → "SOURCE CHECK"; heading → "A source citation on every answer" |
| H2-3 | S4 | FB About keys all products to "code sections" (parked social) | scoped replacement sentence (above) before any account creation |
| H2-4 | S4 | "The fastest reps in the business" (flashcards) | → "The fastest reps at the Desk" |
| H2-5 | S4 | "the desks most people open first" (homepage) | → "the two doors we lead with" |
| H2-6 | S4 | "Best value" badge on Full Career Track | → "Best value for the full inspector ladder" (both surfaces) or move to All-Access |

**Zero S1/S2. No uniqueness claim on any live surface overstates against the verified competitor record** — FireOpsSim, The Firefighter Medic, Fisdap, Full Code, and VFA all exist, and nothing the Desk prints denies any of them. The launch-blocking claim layer is clean; what remains is one wrong descriptor wearing a footer on 65 files, and five S4 wordings.
