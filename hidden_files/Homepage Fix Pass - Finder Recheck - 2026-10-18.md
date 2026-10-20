# Homepage Fix Pass — Finder Recheck — 2026-10-18

**Subject:** `hidden_files/Homepage Fix Pass - Results - 2026-10-18.md` (build `dcd8787`). Independent finder pass — every claim re-censused from the current artifacts, the decisive battery items re-run solo by the finder. The builder graded nothing here.

**Verdict: ALL CLAIMS CONFIRMED. No refutations, no new S1–S3 findings.** One record-precision addendum owed to the Panel 3 record (§6 below) and one observation on the pre-cert door (§2.4, not a defect).

---

## 1. P3-F1 — the Lab is named on the APP homepage — **CONFIRMED**

Re-censused from the baked app view (`tmp-build/views/app/`), not the record:

- Baked `views/app/index.html`: `Training Lab` **×2** (was ×0) · `demo.html#lab` **×1** · `Open the Training Lab` **×1**. Exactly the record's numbers.
- Pre-fix state verified from git: `b97d911:files/app/index.html` carries `Lab` **×0** — the panel's finding was real.
- **The door lands on the Lab, not a dead anchor:** baked `views/app/demo.html` carries `<section id="lab">` (×1) headed **"🧪 The Training Lab"**, containing the actual Lab (Label the Gear packs, modes Learn → Drill → Recall). The `#lab` fragment resolves.
- Door context verified: it sits in the *Practice anywhere* card of "The app — the whole Desk, in your pocket," beside the existing `Open the demo` button, with the `a.gbtn` pattern the record claimed. The naming copy's provenance phrases ("interactive training inside its pathway," "Training aids, never evaluations") appear **verbatim in the destination `#lab` section's own lede** — the card borrows the destination's language, as claimed.
- **Dead-link sweep (finder's own):** baked app homepage, 54 hrefs → **0 dead file targets, 0 dead fragments.** Static tiers (100–101 hrefs each) → the only non-resolving strings are the two known Mission-script JS template fragments (`'+hrefs[s.kind]+'`, `'+hrefs[first.kind]+'`), the same non-links the panel's §1 sweep recorded. Every real target — including `buy.html`, `profession.html`, `hiring-road.html`, `demo.html#lab` — resolves in every tier tree.

## 2. P3-F2 / N1 — the pre-cert door — **CONFIRMED** (all three surfaces)

### 2.1 Static — census, placement, copy

- **Census (finder's, all three tier bakes + source):** `profession.html` **×2** in visitor, member, and plus bakes; `hiring-road.html` **×1** in each; the door ships to **visitors** (present in the visitor bake — not inside the member-scrubbed Mission block). Source matches (×2 / ×1). Pre-fix source (`b97d911`): ×1 / ×0 — exactly the panel's census.
- **Placement:** the source diff for `files/site/index.html` is **+1 line and nothing else** — the new card inserted as the **first card** of `Start where you are`. Section card order, pre-fix: Academy → EMT class → Switching to prevention. Post-fix: **🧭 No cert yet — just looking?** → Academy → EMT class → Switching to prevention. The section itself follows only the hero strip, QOTD, and Today's Mission in the page — the §6a step-4 position, the earliest per-audience slot in the canonical story.
- **No section added, none reordered:** H2 census pre/post is **17 = 17 with identical order** (verified by direct comparison against `b97d911`).
- **Copy — no prices, no new claims:** the card contains **no `$` figure**. Its substantive language is the destination pages' own, verified phrase by phrase: *"The Profession is the Desk's home for everything around the certifications: how hiring actually works … the traps that end candidacies early"* is **verbatim from `profession.html`'s lede**; *"what each stage of the road in is for"* restates `success.html`'s own framing ("Passing the written exam is one stage of getting this job … walks the whole road"). The remaining phrasing ("Start before the start," "the pages for the person who hasn't picked a class yet") is connective address, carrying no factual claim, no outcome promise, no price.
- Door labels verbatim from the visitor bake: `Start at The Profession →` and `The Road In — how hiring actually works →`. Both targets exist in all three baked trees.

### 2.2 Webapp — census, placement

- Prerendered `/` (`.next/server/app/index.html`): `/profession/success/hiring-road` **×1** (was ×0) · the mirror card renders with both CTAs (`Start at The Profession →`, `The Road In — how hiring actually works →`) · the card is the **first article (first h3)** of the webapp `Start where you are` section, ahead of the three track articles.
- Per-surface provenance holds: the webapp card's body reads *"home for the career around the certifications"* — that is the **webapp hub's own lede** (`webapp/app/profession/page.tsx`), where the static card uses the static hub's wording. Each surface borrowed its own destination's language.

### 2.3 App — the Profession card addresses the no-cert visitor

- Baked app index: the hero Profession persona card now reads *"Getting in — and staying in. **No cert yet? Start here: the road in — how hiring actually works** — the oral board, the resume, the watch-outs, and inspector careers."* (×1; pre-fix source carries `No cert yet` ×0). Destination unchanged (`/profession`) — the diff hunk alters copy only, not the link's kind (P3-F7 untouched, as tasked).

### 2.4 The 18-year-old test — the finder's plain statement

**Yes — this is now a door a pre-cert kid would take.** The recognition failure Jayden named is answered at the first per-audience card on the page: the heading states *his* situation ("No cert yet — just looking?") before it names any product, cert, or insider term — where before, his only trace was a chrome tab labeled "The Profession," vocabulary that reads as *not you*. The second door's label answers the only question he actually has — *how hiring actually works* — and both doors resolve, in the visitor bake he would actually be served. One honest limit, recorded as observation, not defect: the door is not above the fold — he scrolls past the hero, QOTD, and a member-voiced Mission card to reach step 4. Within the ruled canonical order that is the earliest per-audience slot that exists, and the heading does the recognition work the tab never did. First click from that card: he lands on the hub or the Road In in one tap. N1's mechanism — *no named pre-cert door on the front door* — is cured on all three surfaces.

## 3. P3-F4 — webapp Flashcards door label — **CONFIRMED**

Prerendered `/`: `Open your flashcard decks →` **×1**, `Open your library` **×0**. The labeled anchor's destination is `/library` — unchanged, and the label now names what the door opens (the decks, which live in the library), matching the record.

## 4. Untouched claims — **CONFIRMED**

- **The fix commit `dcd8787` touches exactly 4 files** (the 3 sources + its record). Its full diff contains **zero price tokens** (no `$` figure added or removed in any of the three sources) and **zero tagline lines**.
- **CERT_ORDER** = `["ff1", "emt", "ff2", "fi1", "fi2", "cfi"]` in `webapp/lib/certs.ts` — the file is not in the fix commit; the grid order stands as ruled (P3-F6 untouched, Eric's reserved decision).
- **Canonical 17-step order on static:** H2 census identical pre/post (§2.1) — the story did not move.
- **Codie — byte-identical, placement unmoved.** The record's extraction (raw span from the review heading *"An Exceptional Study Resource"* through *"passed her ICC Fire Inspector I exam"*) was **reproduced exactly** by the finder and applied independently to every surface:
  - Static source pre-fix **and** post-fix, static bakes (visitor/member/plus), app source pre/post, app bake: **`f07c8b8324000f1e9fa7dd8c336a8fb4`** — the record's value, unchanged before/after on every surface.
  - Webapp source (`page.tsx`) pre/post: **`6b1481d297a8e3bbd4e060c12176668b`** — the record's value.
  - Placement: inside *"The math, and the proof — up front"* (the step-6 math block) on static and app, before and after; on the webapp she sits in her own section (*"What the first reader said"*), and the rendered page carries her name + the permission line ("Printed verbatim, with her permission"). (The prerendered span hashes differently only because of HTML entity encoding — expected; the record claimed the source value, which matches.)

## 5. Pipeline + battery — **CONFIRMED, re-run by the finder**

- **`build_all.py` re-run by the finder: BUILD OK.** Baked a11y guard: **166 pages · 147 aria-live regions (floor 132)** — the record's numbers exactly (147, matching the standing RC-1 correction, not 148). The F3 dev-key warnings printed during the bake are the documented local-dev key state (sitting hard gate owns the production keys) — unchanged by this pass and not failures.
- **Reproducibility:** on the finder's fresh bake, the headline censuses re-ran identical (app `Training Lab` ×2, door ×1; static tiers profession ×2 / hiring-road ×1 / card ×1; visitor Codie md5 `f07c8b83…`).
- **Solo battery, run by the finder, sequentially:**
  - `runstate-audit.mjs`: **89 passed, 0 failed** — the record's 89/89.
  - `tierfix-audit.mjs`: **38 passed, 0 failed** — the record's 38/38.
- The record's remaining counts (tei 106 · tutor 74 · voucher 22 · deletion 39 · profile-library 76 · rank10 60 · missdeck/trustfix green · retention's 6× TS2591 pre-existing quirk) ride on the pipeline's own suites, which ran green inside the finder's `build_all.py` run; the two decisive solo items above were re-run standalone as tasked.

## 6. Correction-in-detail — settled by git history (addendum owed to the Panel 3 record)

The fix pass's correction is **CONFIRMED as fact**. The Panel 3 record (§3) stated the webapp "has no hiring-road route at all." Git history refutes the mechanism:

- `webapp/app/profession/success/hiring-road/page.tsx` was committed in **`c476f84` — "Oct 17: Profession hub + Department build (hub, Success, Road In, Interviews, Resume, Watch-Outs, Inspector Careers, Corner pages, officers)"** — a full day before the panel walked.
- The route file is present in the tree at both `3b6702c` (homepage build) and `b97d911` (the panel's own commit).

What was missing was never the route — it was any **door to it from the homepage** (homepage census pre-fix: `hiring-road` ×0). The panel's finding substance (the Road In unreachable from the front door) was correct; its mechanism sentence was wrong. **Addendum line for the Panel 3 record** (`hidden_files/Panel-After-Build 3 - Homepage - 2026-10-18.md`, §3): *"Correction (finder recheck, Oct 18): the webapp hiring-road route existed pre-fix (added c476f84, Oct 17); the finding's defect was the missing homepage door, not a missing route."* — recorded here per instructions; the panel's file was not edited by the finder.

---

*Finder Recheck — Homepage Fix Pass — Oct 18, 2026. All five claim groups CONFIRMED on the finder's own evidence. P3-F1, P3-F2/N1, and P3-F4 are closed; N1's S2 is cured on all three surfaces. P3-F3 remains with the Doctrine Audit (B-4); P3-F6 remains Eric's reserved decision.*
