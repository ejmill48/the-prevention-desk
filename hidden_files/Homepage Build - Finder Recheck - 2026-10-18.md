# Homepage Build — Finder Recheck — 2026-10-18

**Subject:** HEAD `3b6702c` "Homepage: one story, everything in its place."
**Builder's record:** `hidden_files/Homepage Build - Results - 2026-10-18.md`. **Spec:** `hidden_files/Homepage Organization Audit - 2026-10-18.md` §6.
**Method:** every claim re-derived from the artifacts — the baked views in `~/workspace/tmp-build/views/{visitor,member,plus,app}/`, the webapp production build output (`.next/server/app/index.html`, censused as the builder left it, before this recheck's own rebuild), and `git diff fb1e201..3b6702c`. The battery was re-run solo and sequential by the finder. Nobody verified their own work; the builder verified none of this.

**Overall verdict: the build is what the record says it is.** All nine verification items CONFIRMED, two with conditions — both conditions are record-precision items (RC-1, RC-2), not build defects. The three builder flags are ruled on in §9: F1 for the builder, F2 confirmed, F4 not a doctrine violation.

---

## 1. Render order — CONFIRMED, divergences named

**Static** (censused from all three bakes; identical order in visitor/member/plus): Hero → trust strip → welcome line (post-strip) → QOTD → Start where you are → How it works → The math, and the proof → The two front doors (catalogue) → Play & Practice → Ask the Desk → Pathways → The Profession → Practicals → What members get → Pricing, plainly → Built for the prevention side → Before you ask → Join band (`#app`). That is the canonical §6a order, steps 1–17, exactly. Member/plus bakes insert Today's Mission between QOTD and Start where you are (member rendering only — see §5).

**Webapp** (censused from the prerendered `/` HTML): all 17 canonical steps in the same order, including How it works at step 5, the ported Math + proof at step 6, Play & Practice at step 8, TutorDemo at step 9 (see §2), Practicals at step 12, Codie unmoved between Who-builds and FAQ. One positional nuance, disclosed in the builder's own census and confirmed here: the **Built different remnant** (citation + Tab & Find pair only — the other two features were split out as specced) renders between steps 12 and 13, where §6c describes the pair by role as "step-5/6 support." It carries no story step of its own and breaks no step's order; recorded as a naming nuance, not a divergence from the story.

**App** (censused from the baked app view): Hero (3 candidate cards) → strip → Pathways → Math + proof (Codie) → Desk Check / streak / Mission cluster → QOTD → The app — whole Desk (Play & Practice explainer) → Ask the Desk → Built for the prevention side → Practicals → Product line → What members get. Three divergences from the §6a numbering, **all sanctioned by the §6d dispositions**: (a) Pathways rides at position 2 (§6d: KEEP — the only surface stating the lineup in words); (b) QOTD sits directly after the Mission cluster, not at step 3 (§6d, explicit); (c) Built for the prevention side sits between the tutor and Practicals (§6d: app has no separate who-builds block — leave as is). No unmotivated divergence found on any surface.

## 2. Tutor door — CONFIRMED

Static: Ask the Desk is the 9th story step (was the 19th and last block); its door is the account library ("Open your library →"), as recorded. App: Ask the Desk sits directly after the Play & Practice explainer (§6d's step-9 family), door → `tutor.html`, which exists in the baked app tree. Webapp: TutorDemo renders at step 9 in the build output with its H2 **"Meet the tutor that reads your runs"** present in the shipped bytes; the taste-early `TutorQotd` still sits inside the QOTD section in source (`app/page.tsx` line 115, ahead of JoinFreeBand/MissionSlot) — untouched, as claimed.

## 3. Play & Practice — CONFIRMED

Every door card followed to its target:

- **Static:** Games → `games.html` · **Training Lab → `lab.html`** · Flashcards → `flashcards.html` · Code Calculators → `calculators.html`. All four files exist in all three baked trees; a full href sweep of every baked homepage found **zero dead file hrefs** (the only non-resolving strings are JS template fragments inside a script, not links). The Lab door is genuinely new: `href="lab.html"` occurs **0 times** in the pre-build static homepage source and is present now — the Lab's first named door on the static homepage, confirmed.
- **Webapp:** Lab → `/lab` · Games → `/lab` · Flashcards → `/library` · Calculators → `/calculators`. The **F3 interim is exactly as recorded, not improvised**: both the Lab card and the Games card land on `/lab`, and the Games card's link text honestly reads "Open the Training Lab →" — no label promises a games surface that doesn't exist. The What-members-get tier lines now carry real hrefs (games lines → `/lab`, flashcard lines → `/library`, plus `/signup`), verified in the prerendered bytes.
- **App:** the whole-Desk explainer is doored via the existing Demo button only (`demo.html`), per §6d — no new surface promised.

## 4. Cuts are duplicates only — CONFIRMED, with condition RC-2

- **Buy links 16 → 8:** verified at source (`git show fb1e201` = 16 `buy.html` hrefs; `3b6702c` = 8) and in all three bakes (8 each: front doors FF-I/EMT Guide+System ×2, one Guide door per remaining-desk grid card ×4).
- **The $320 argument prints once** on the static homepage (was twice); price tokens fell 60 → 45.
- **Desk Check definition:** the sentence from the cut "Failing is the expensive option" card — "Desk Check — a readiness standard that tells you the truth about whether you're ready before the fee is on the line." — is transplanted **byte-verbatim** into the new step-5 block, followed by the webapp's three steps, which match the webapp's approved step text verbatim.
- **Final join band:** one section (`id="app"`) carrying the final CTA text, the Get-the-app card, and the refund line — "Full refund within 14 days if never accessed" present, verified in the baked bytes.
- **Pricing's Packets card** is gone; per-product prices print at the catalogue (front doors + grid). The mid-page join band is gone; its save-your-results/games claims are carried by step 5 and step 13. The hero's full professionals-arc sentence prints exactly once on the page, at step 15 (count 1 before, 1 after, 0 in the trimmed hero lede). No unique claim was found lost from the static or webapp homepages.
- **Condition (RC-2):** the app hero crew-card deletion — spec-ordered at §6d — took with it the app homepage's only printing of the crew figure ("Crew packs from $69.00 a seat"). The figure is not lost from the product (it lives on `pricing.html#crew` and the departments surfaces, one tap from where the card pointed), and the deletion itself is correct under the two-audience law. But the build record's §5 sentence — "identical figures, printed fewer times" — does not disclose that this figure now prints **zero** times on the app homepage. The record should name it; see RC-2.

## 5. State behavior — CONFIRMED

Visitor bake of the static home: **16 sections**; the string "Today's Mission" occurs **0 times**; the only `homemission` byte-string in the file is the inline guard script's `getElementById('homemission')` reference, which no-ops on the absent element — the member surface's markup does not ship to visitors (the L3-01 discipline, confirmed at the artifact level). Member and plus bakes: **17 sections**, Mission present. App hero: the persona row contains exactly the 3 candidate cards (academy / EMT / prevention); the crew card is gone from it; the **"For departments & training officers"** card remains in the row directly below the hero, officer path still 1 tap.

## 6. Anchors — CONFIRMED

`#crews` / `id="crews"`: **0 occurrences** in the webapp source and **0** in the build output (the 'crews' strings inside `.rsc` payloads are question-bank text — "Attack crews are taught to…" — not anchors). `id="crew"` renders in the prerendered `/products` page and in the baked static `products.html`; `/products#crew` appears on the webapp homepage (×2) and the static homepage links `products.html#crew`. Every in-page anchor on the static and app homepages resolves (`#main-content`, and the `#tracks` / `#pathways` / `#app` ids all exist as targets).

## 7. Untoucheds — CONFIRMED

- **Grid order:** `webapp/lib/certs.ts` (CERT_ORDER) is untouched by the commit (empty diff). The static catalogue runs front doors FF-I, EMT, then grid FF-II, FI-I, FI-II, CFI — the CERT_ORDER sequence; desk-link first-appearance order is identical before/after.
- **Codie:** her card span is **md5-identical** `fb1e201` → `3b6702c` on all three surfaces (static `7076fc5a…`, app `7076fc5a…`, webapp `4b73367d…`); her text and placement did not move anywhere. Her other recorded placements (FI-I pages) are not among the commit's 11 files.
- **Prices:** the distinct price-figure set is identical before/after on static. Webapp gains `$320`/`$104` — this is the disclosed step-6 port, and the ported block's text was byte-matched against static's math block (cost contrast + sample report + preview figure, including the "mayday" preview text). App loses `$69.00` — RC-2 above.
- **Corner:** mention count on static unchanged (3 → 3); the commit touches no Corner copy or surface.
- **Taglines:** T2 present on all three homepages; T1 absent from all three, as before.
- **Taste-cutoff:** this commit touches no cert or QOTD surface; the visitor bakes still carry the artifact-first mechanism (the invitation "Like it? Sign up to become a member and join the team." is injected as the sample screen's final element, visitor state only, absent when saved) on the sample surfaces checked (ff1, emt).

## 8. Battery — CONFIRMED at standing counts (finder's own solo runs)

| Suite | Result |
|---|---|
| tei | **106/106** |
| tutor | **74/74** (solo re-run; see note) |
| voucher | **22/22** |
| account deletion | **39/39** |
| runstate | **89/89** (solo, alone — the deciding run) |
| tierfix | **38/38** |
| profile-library | **76/76** |
| rank10 | **60/60** |
| missdeck | **ALL GREEN** |
| trustfix | **ALL GREEN** (live phase skipped, env unset — same as standing) |
| retention | substantive checks all ok; the final widget-tsc step fails with exactly **6× TS2591** over `lib/auth*` — the documented pre-existing VM quirk, identical signature, untouched files |
| app tests | **129/129** |
| baked a11y guard | **PASSED — 166 pages, 147 aria-live regions, floor 132 held** |
| webapp build / lint | **compiled ✓ (76/76 pages) / lint clean ✓** |

**On the builder's N2 disclosure:** confirmed in substance. Runstate is 89/89 when run alone; the contention failure mode is real. The finder hit the same family once: a first chained pass of the tutor audit (immediately after the tei audit in one shell loop) surfaced two failure bullets (E3 provider-call count, F2 cache row); the solo re-run is 74/74 with zero failure marks anywhere in its output. Sequential-in-one-loop is not solo; the standing rule (one server-booting audit at a time, nothing else running) is the correct discipline, and under it every count stands.

**RC-1 (S4, record precision):** the build record's §5 states the baked a11y guard passed with "**148 aria-live regions**." The guard's own printed output is **147**. The floor (132) is held either way and the guard passes; the record's number is wrong by one and should be corrected.

## 9. The builder's flags — ruled

- **F1 (17 static sections vs the spec's "~13" net line) — RULED FOR THE BUILDER: retained substance, not missed cuts.** The "~13" figure is arithmetically inconsistent with the same spec's §6a, which mandates a **17-step** canonical story, and with §6b's own disposition table, which orders two additions (How it works; the compact FAQ) and retains the welcome line and member-state Mission on top of the 17 steps. Every cut the spec actually names is verified gone (block-9 standalone card, mid-page join band, second catalogue, Pricing Packets card); the net line's other hard target — buy links ~8 — is hit exactly (16 → 8). Price tokens landed at 45 rather than "~35" because §6a step 7 mandates one full price presentation per product at the catalogue; that is the spec's own step beating the spec's own estimate. The finder finds no missed cut.
- **F2 (FAQ provenance) — CONFIRMED.** `faq.html` carries exactly one of the four questions ("Are your questions real exam questions?") and that answer is used verbatim. The other three answers (free / refund / expiry) exist **verbatim** in the webapp homepage's FAQ as of `fb1e201` — pre-existing approved copy — and `faq.html` contains no free/refund/expiry Q&A at all (grepped). Nothing in the block is newly written.
- **F4 (grid cards carry Guide doors only) — RULED: not a Nothing-Buried violation.** The Placement Doctrine's standard is a named door within two taps of a main surface. From the homepage, a remaining desk's Exam System is reachable two ways inside that distance: homepage → "Open this desk →" (tap 1) → the System door on the desk page (tap 2); and homepage → Products (tap 1), which carries every System door (tap 2). The System is doored, named, and priced at the catalogue for the two front doors and on every desk page; what the grid omits is a *second* door on the homepage itself, traded against the spec's own ~8 buy-link target with the de-duplication (the actual defect) unaffected. Accepted as built. (If a future pass wants the grid to carry both doors, the honest cost is the builder's stated 12 links — a manager call, not a defect fix.)

## RC items

- **RC-1 (S4 — record precision):** build record §5's "148 aria-live regions" should read **147** (the guard's own count). No build impact.
- **RC-2 (S4 — record precision / condition on item 4):** build record §5's price sentence should disclose that the app homepage's printing of the crew figure **$69.00/seat went from one to zero** via the spec-ordered hero crew-card deletion (figure intact on `pricing.html#crew` + departments surfaces). Build behavior correct; the record's price census is incomplete without it.

**No S1–S3 items. The Panel-After-Build gate (application 3) may proceed on this build.**
