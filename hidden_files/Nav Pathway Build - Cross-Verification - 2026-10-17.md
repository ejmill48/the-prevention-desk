# Nav / Pathway / HazMat / Practicals Build — Independent Cross-Verification — 2026-10-17

**Verifier:** independent cross-verifier (did not build any of this; verify-then-sign-off protocol).
**Subject:** the UNCOMMITTED four-tab nav / Pathway / HazMat / Practicals build in the working tree (HEAD a3772c8). Nothing was committed and nothing was fixed by this pass — verdicts and evidence only.
**Method:** fresh `build_all.py` run executed by the verifier; direct app-test run; scripted censuses over the baked views (`~/workspace/tmp-build/views/{visitor,member,plus,app}`); full reads of the webapp HazMat routes, `components/Practicals.tsx`, and the CFI block of `components/BookExam.tsx`; sitemap diff against HEAD.

## Verdict summary

| # | Claim | Verdict |
|---|---|---|
| 1 | Four-tab certbar, exact ruled order, every baked page + webapp header/footer | **PARTIAL** — order perfect everywhere it appears; 2 pre-existing tool pages carry no certbar |
| 2 | HazMat honesty census (baked + webapp) + no catalog/practice leaks | **CONFIRMED** |
| 3 | Pathway maps on home/products (site), app home/pricing, webapp home/products; ladders correct; HazMat badged | **CONFIRMED** |
| 4 | Practicals variants per desk on all 6 cert pages + webapp; "Next on your pathway" block on all 6 | **PARTIAL** — all content confirmed; the literal heading varies on the static side |
| 5 | Regression sweep: BUILD OK, app tests 78/78, a11y 110 pages, F1/F3 guards, 0 broken links, URL stability | **CONFIRMED** |
| 6 | BookExam.tsx CFI-I "4 administration and 13 field inspection" vs CFI (1030) 4/2/8/3 | **Accurate as labeled; clarifying line RECOMMENDED before launch** (wording supplied, not applied) |
| 7 | Hosted `prevention-desk-app` artifact vs this bake | **CONFIRMED STALE — refresh owed from this bake** |

---

## Claim 1 — Four-tab certbar — PARTIAL

Scripted extraction of `<nav class="certbar">` from every baked HTML page in all three site tiers, checking the exact ruled sequence — Firefighter group (Firefighter 1, Firefighter 2) · Fire Inspector group (**NFPA Certified Fire Inspector**, ICC Fire Inspector 1, ICC Fire Inspector 2) · NREMT / EMT · HazMat group (Hazmat Awareness, Hazmat Operations):

- **96 baked pages carry the certbar; 96/96 in the exact ruled order; 0 order failures.**
- **6 baked pages carry no certbar:** `flashcards.html` and `study-plan.html` in each tier. `git diff` shows both source files are **unchanged by this build** — they are pre-existing standalone tool pages that never carried the site chrome. Not a regression introduced by this build, but the literal claim "every baked page" is not true of them.
- **Webapp:** `app/layout.tsx` header (lines 85–114) and footer (lines 134–148) both render the four groups in the exact ruled order, CFI first inside Fire Inspector. CONFIRMED.
- The static app surface carries no certbar by design (bottom navigation); the claim's terms cover the site tiers + webapp, so this is noted, not counted.

## Claim 2 — HazMat honesty census — CONFIRMED

Baked `hazmat-awareness.html` + `hazmat-operations.html`, all three tiers, censused for: dollar figures, buy links/buttons (`buy.html`, "Buy the…", checkout), the word "price", question counts, sample/practice availability claims, "available now"/enrollment language:

- **Zero hits on every category on both pages in all tiers.** The single automated flag ("Free Sample") is the site-wide primary-nav link `Free Sample Pack → sample-pack.html` — the six live certs' sample page, present in the chrome of every page on the site; it makes no claim about HazMat.
- **"In development — join the Desk List" state present on both pages, all tiers:** `IN DEVELOPMENT` badges, "There is nothing to buy here yet, on purpose," and a "Join the Desk List — free — for the launch notice" button (→ profile/signup) as the only conversion.
- **Framing accuracy (baked text verified):** Awareness = NFPA 470 **Chapter 5** competencies ✓ · **§5.2 → CFRI eligibility** line present ("NFPA 470 §5.2 HazMat/WMD awareness is an eligibility input for NFPA's Certified First Responder Inspector (CFRI)") ✓ · **ERG** role stated (placards/labels/shipping papers + DOT Emergency Response Guidebook) ✓ · **"There is no national HazMat ticket to book"** stated plainly ✓. Operations = **NFPA 470, Chapter 7 lineage** (former NFPA 1072 operations content) ✓ · no-national-ticket stated ✓ · hands-on skills evaluation described as the credential's own testing, run by academy/state ✓.
- **Webapp routes** (`app/cert/hazmat-awareness/page.tsx`, `app/cert/hazmat-operations/page.tsx`, read in full): same clean census — no prices, no buy buttons, no sample/practice CTAs, no counts; only CTA is "Join the Desk List" → `/signup`; same framing facts (Ch. 5 / §5.2 CFRI / ERG / no national ticket; Ch. 7 lineage).
- **No catalog leaks:** `lib/certs.ts` CERTS contains exactly the 6 live slugs (fi2, fi1, cfi, ff1, ff2, emt) — the only "hazmat" string in the file is the word inside the CFI-I sample note's domain list. `lib/products.ts` product slugs contain no HazMat entry. `app/practice/` routes contain no HazMat reference. `files/app/data.js` PRODUCTS ids contain no HazMat entry. The HazMat pages link only to each other, the cert pages, members/profile (Desk List), and home.

## Claim 3 — Pathway maps — CONFIRMED

- **Baked site home + products, all three tiers:** Pathway section present on both pages in every tier. Ladders correct: **Firefighter 1 → Firefighter 2**, with **Hazmat Awareness + Hazmat Operations + NREMT EMT** alongside as the recruit stack ("To become a firefighter you need the whole stack — FF-I, FF-II, HazMat Awareness, HazMat Operations, and EMT"); **ICC Fire Inspector 1 → ICC Fire Inspector 2 → NFPA Certified Fire Inspector** (NFPA 1030, "written exam plus its 17-activity practicum — tops the ladder").
- **HazMat badging:** both HazMat rungs carry `IN DEVELOPMENT` badges inside the pathway blocks on site home (×2) and site products (×2), every tier checked.
- **Baked app home + pricing:** home carries "Two pathways, one desk" with the four tabs named and Hazmat Awareness / Hazmat Operations each marked "In development"; pricing carries "Certifications by tab — the pathways & the HazMat desk" with Tab 4 HazMat headed "In development" and each rung "Prep in development — join the Desk List," and the Fire Inspector tab listing NFPA Certified Fire Inspector **first**.
- **Webapp home + products (source):** both carry a Pathways section ("Two ladders, one Desk" / "Where each desk sits") with the identical correct ladders and `<span className="badge">In development</span>` on both HazMat rungs.

## Claim 4 — Practicals sections + pathway-next blocks — PARTIAL (heading wording only)

Censused on all 6 baked cert pages × 3 tiers, plus the webapp component (`components/Practicals.tsx`, rendered on every cert page — `app/cert/[slug]/page.tsx` lines 93–97 render `BookExam`, `Practicals`, `PathwayNext` for all slugs):

- **FF-I / FF-II / EMT — "skills" variant: CONFIRMED.** "Practicals — the hands-on half": written exam + hands-on skills evaluation (JPR stations for FF; program skills sign-off for EMT), Skill Sheets card badged IN DEVELOPMENT, no practicals product sold.
- **CFI — "practicum" variant: CONFIRMED.** Baked cfi pages contain the exact verified composition — "17-activity practicum — **4 administration, 2 legal, 8 field inspection, and 3 plan review** activities — completed inside a **12-month window**" — in both the exam-facts card and the Practicals section.
- **FI-I / FI-II — "none" variant: CONFIRMED.** Plain statement — "ICC Fire Inspector I/II has **no practical exam**. Exam 66/67 is a written, open-book exam only" — with **Spot the Violation** presented explicitly as job-skills practice: "practice for the job, not for an exam station" (baked text, both pages, all tiers).
- **Pathway-next block: present on all 6 cert pages on both surfaces — but the literal heading "Next on your pathway" is inconsistent on the static side.** Static: EMT uses "🚑 Next on your pathway"; FF-I/FF-II use "🧑‍🚒 The Firefighter Pathway" (FF-I's body text does say "Next on the pathway:"); CFI/FI-I/FI-II use "🔰 The Inspector Pathway". The two HazMat static pages do use "🧑‍🚒 Next on your pathway". Webapp `PathwayNext` uses the exact heading "Next on your pathway" on all 6. Substance (a next-rung block with correct ladder links, HazMat rungs flagged in-development) is present everywhere; only the static heading text departs from the ruled block name on 5 of 6 pages. Hence PARTIAL on wording, with all content confirmed.

## Claim 5 — Regression sweep — CONFIRMED

Run by the verifier, sequentially, on the current tree:

- **`build_all.py`: BUILD OK** — "all suites green, views baked, ZIPs fresh."
- **App tests: 78 passed, 0 failed, 78 total** (run directly: `files/app/tests/run-tests.mjs`).
- **Baked a11y guard: 110 pages checked, 142 aria-live regions (floor 132) — PASSED.** The 110 is arithmetically consistent: prior 104 + 2 new HazMat pages × 3 tiers.
- **F1 guard: PASSED** — no DRAFT pack masters in any baked view (all six `*-pack.html` masters excluded per tier). **F3 guard: PASSED** — vault encrypted, 418 canaries clean, no plaintext keyed content in the baked app. (Bake used the local dev vault key; the guard's production-key warning is the standing sitting hard-gate item, unchanged.)
- **Broken-link crawl:** 4,441 static internal links across all four baked views (visitor/member/plus/app) — **0 broken**. Method note: inline `<script>` bodies were excluded before extraction; a raw pass flags 15 JS string-concatenation fragments (e.g. `'+sl+'.html`) on home/profile pages — those are runtime-built hrefs in the pre-existing Mission/profile scripts, not links, and not introduced by this build.
- **URL stability:** sitemap diff vs HEAD — HEAD 26 URLs → current 28; **removed: none; added: exactly `hazmat-awareness.html` and `hazmat-operations.html`.** No existing page moved or renamed.

## Claim 6 — The BookExam CFI-I practicum split — accurate as labeled; clarifying line recommended

**The text in question** (`webapp/components/BookExam.tsx`, CFI block, step 4; mirrored in the static cfi.html "Book your exam" steps): "The CFI-I practicum: 17 activities from NFPA's Practicum Workbook — **4 administration and 13 field inspection** — completed inside your 12-month window."

**Accuracy verdict: ACCURATE for the program it labels.** The step sits inside a sequence explicitly framed for the closed pipeline program ("Check the door first (CFI-I): NFPA stopped accepting new CFI-I applications after June 30, 2026" → "Already in the CFI-I program?…" → "The CFI-I practicum:…"). The 4 + 13 split matches the team's NFPA-sourced record for the legacy CFI-I program: `hidden_files/Exam Scheduling Build - 2026-10-17.md` records "17-activity practicum (4 Administration + 13 Field Inspection, from the Practicum Workbook)" sourced to NFPA's official CFI-I page. The CFI (1030) split on the same page — **4 administration, 2 legal, 8 field inspection, 3 plan review** — is independently verified in `files/Practicals - Process Dossiers and Section Design - 2026-10-17.md` against the CFI Practicum Workbook (dated 25-March-2026), which names all 17 activities. Both numbers are right; they belong to two different programs.

**Confusion verdict: real, modest, and worth one line before launch.** The same CFI page presents two different compositions for "17 activities," both inside a 12-month window. The labels distinguish them, but a skimming pipeline candidate can conflate them — and the static page's own Practicals section slightly blurs the line it elsewhere keeps, saying pipeline candidates "work the **same** 17-activity practicum structure" (same count, different composition). For a brand whose promise is precision, the cheap fix is recommended.

**Minimal clarifying wording (supplied for the builder; NOT applied by this pass)** — append to the CFI-I practicum step, both surfaces (BookExam.tsx + the static generator's CFI steps):

> "— that's the closed CFI-I program's workbook split; the current CFI (1030) practicum splits differently: 4 administration, 2 legal, 8 field inspection, 3 plan review."

Optionally, in the same pass, change the Practicals sentence "work the same 17-activity practicum structure" to "work their own 17-activity practicum" to remove the "same."

## Claim 7 — Hosted artifact freshness — CONFIRMED STALE; refresh owed from this bake

The hosted `prevention-desk-app` artifact's assets (last refreshed Oct 17, ~8:19 PM PDT, from the Retention-era bake) were byte-compared against this run's fresh bake (`views/app`):

- **23 of 27 payload files byte-identical; 4 differ:** `demo.html`, `index.html`, `pricing.html`, `vault.enc.json` (`vault.enc.json` differs on every bake by construction — encryption/stamp — and is not evidence either way).
- The content gap is the point: artifact `index.html` / `pricing.html` contain **0 "pathway" mentions** vs **5 / 2** in this bake, and **0 / 1 HazMat mentions** vs **4 / 6**. The hosted artifact predates both the panel-fixes bake and this nav/pathway bake.
- **A refresh from THIS bake is owed** (with the standing byte-compare afterward). Until it happens, the hosted preview does not show the four-tab pathway content this report verifies.

## Notes & scope

- Verified at HEAD a3772c8 with the build uncommitted in the working tree; other uncommitted doc edits in the tree (checklist, tap scripts, playbook, pricing/IA files) were out of scope and not assessed.
- No REFUTED verdicts. The two PARTIALs are wording/scope precision items, not content defects: (1) two pre-existing tool pages carry no certbar; (2) the static pathway-next heading varies by ladder. Claim 6's clarifying line is a recommendation, not a correction of an error.
- Nothing in this pass was committed or edited in the build itself; this report is the only file written.
