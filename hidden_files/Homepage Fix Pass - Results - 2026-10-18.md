# Homepage Fix Pass — Results — 2026-10-18

**Spec:** `hidden_files/Panel-After-Build 3 - Homepage - 2026-10-18.md` §4 fix list (committed `b97d911`). Scope: **P3-F1, P3-F2 (N1), P3-F4 only.** Explicitly NOT in this pass: P3-F3 (webapp Games door = Lab door → Doctrine Audit B-4), P3-F5/P3-F7 (record-only), P3-F6 (track-grid order — Eric's reserved decision, untouched). Every item was verified against the current artifacts before building; one panel claim did not survive verification (see F2-webapp note). This record states claims; a finder recheck grades them separately.

**Untouched, verified:** CERT_ORDER / track-grid order · prices · taglines (T2/T1) · the Corner · Codie (md5-proven below) · the canonical 17-step section order on static (H2 census after = the §6a order, verbatim).

---

## 1. P3-F1 (S3) — the Lab is named on the APP homepage

**Verified before building:** `files/app/index.html` (source) carried `Lab` ×0; the baked app index likewise ×0. The door anchor exists: `files/app/demo.html` carries `<section id="lab"><h2>🧪 The Training Lab</h2>` (also in the baked demo). The §6d Demo-button routing was the only path, as the panel found.

**Fix** (`files/app/index.html`, the "The app — the whole Desk, in your pocket" explainer, *Practice anywhere* card — the card that explains how the demo layers):
- The card now names the Lab in prose, in the destination's own language: *"Inside the demo sits the **Training Lab** — interactive training inside its pathway, in your pocket and offline: label the gear, walk the oxygen path gate by gate, and put a size-up on the radio in the right shape. Training aids, never evaluations."* Provenance: "interactive training inside its pathway" + "Training aids, never evaluations" are the demo `#lab` section's own lede; "name the part / walk the oxygen path gate by gate / size-up on the radio" is the static Lab door card's approved copy.
- The card's button row gains the named door: `Open the Training Lab` → **`demo.html#lab`** (anchor class pattern `a.gbtn` already established in the app, departments.html).

**Proof (baked `views/app/index.html`):** `Training Lab` ×2 (was 0) · `demo.html#lab` ×1 · `Open the Training Lab` ×1 · baked `demo.html` carries `id="lab"` + the 🧪 heading · link sweep of the baked app homepage: **0 dead targets/fragments**.

## 2. P3-F2 (S2) — N1: a real pre-cert door (the 18-year-old test)

**Verified before building (matches the panel's §3 census exactly):** static source + all three baked tiers: `profession.html` ×1 (the quick-links chrome tab only) · `hiring-road.html` ×0 · `success.html` ×1 (the step-11 Profession card). Nothing in "Start where you are" spoke to a visitor with no cert, no class, no academy date — its three cards all presume motion already begun.

**Fix — static (`files/site/index.html`):** a new FIRST card in **Start where you are** (step 4 — hook-adjacent, per-audience, inside the canonical story's order; no section added, no step reordered). It is a two-destination card (the front-door pattern), heading **"🧭 No cert yet — just looking?"**, body: *"Start before the start. The Profession is the Desk's home for everything around the certifications: how hiring actually works, what each stage of the road in is for, and the traps that end candidacies early — the pages for the person who hasn't picked a class yet."* Doors: **`Start at The Profession →` (profession.html)** and **`The Road In — how hiring actually works →` (hiring-road.html)**. Copy provenance: the hub's own lede ("The Profession is the Desk's home for everything around the certifications: how hiring actually works… the traps that end candidacies early", profession.html) + the Road In's own framing ("what each stage is for", success.html / hiring-road.html). No new claims, no prices.

**Fix — webapp (`webapp/app/page.tsx`):** the mirror card as the FIRST article of the homepage's `Start where you are` section — same heading and body (assembled from the webapp hub lede + the Success page's Road In lines), doors to **`/profession`** and **`/profession/success/hiring-road`**.
- ⚠️ **Verification correction to the panel record:** the panel (§3) and this pass's brief stated the webapp "has no hiring-road route at all." **The route exists** — `webapp/app/profession/success/hiring-road/page.tsx` ("🛣️ The Road In — How Hiring Actually Works") — what was missing was any *door to it from the homepage* (homepage census: `hiring-road` ×0). The cure applied is therefore a homepage door to the existing route, not a new route. The finding's substance (the Road In unreachable from the front door) was correct; its mechanism was misstated.

**Fix — app (`files/app/index.html`):** the hero's existing Profession persona card (the app's per-audience pattern) is strengthened from a topic label into the pre-cert door: copy now reads *"Getting in — and staying in. **No cert yet? Start here: the road in — how hiring actually works** — the oral board, the resume, the watch-outs, and inspector careers."* — the audience is addressed and the road is named; destination unchanged (`/profession`, whose hub doors the Success section and the Road In). P3-F7 (this card exits the app) is record-only per the panel and was not altered in kind.

**Proof (post-fix censuses):**
| Surface | profession | hiring-road | Named-door evidence |
|---|---|---|---|
| Static source | ×1 → **×2** | ×0 → **×1** | Card quoted below |
| Static bakes (visitor/member/plus) | **×2 each** | **×1 each** | identical all tiers (the door ships to visitors — it is not in the member-scrubbed Mission block) |
| Webapp prerendered `/` | hub doored | **`/profession/success/hiring-road` ×1** (was ×0) | Card quoted below |
| App bake | hub card | road **named in the card copy** | "No cert yet? Start here: the road in — how hiring actually works" |

Static door, verbatim from the visitor bake: *"No cert yet — just looking? — Start before the start. The Profession is the Desk's home for everything around the certifications: how hiring actually works, what each stage of the road in is for, and the traps that end candidacies early — the pages for the person who hasn't picked a class yet. [Start at The Profession →] [The Road In — how hiring actually works →]"*
Webapp door, verbatim from the prerender: same heading/body with both CTAs rendered.

## 3. P3-F4 (S4) — webapp Flashcards door label

**Verified:** the Play & Practice Flashcards feature linked `/library` under the label **"Open your library →"** (×1) — the only door in the block not naming its content. **Fix:** label now reads **"Open your flashcard decks →"** — it names the decks, which is what the door opens (the library is where the decks live; the card's own copy says so). Destination unchanged. **Proof (prerender):** `Open your library` ×0 · `Open your flashcard decks` ×1.

## 4. Pipeline + battery

- **`build_all.py`: BUILD OK** — generators → qa.py (incl. the retired-claim census) → app tests → bake (F1/F3 guards pass, tier scrub incl. the fail-closed homepage Mission scrub) → baked a11y guard PASSED (**166 pages · 147 aria-live regions**, floor 132 held — 147 is the guard's count, matching the homepage finder recheck's RC-1 correction) → ZIPs from baked views.
- **Solo battery, sequential, at standing counts:** tei **106/106** · tutor **74/74** · voucher **22/22** · deletion **39/39** · runstate **89/89** (solo — no collision) · tierfix **38/38** · profile-library **76/76** · rank10 **60/60** · missdeck **ALL GREEN** · trustfix **ALL GREEN** · retention: substantive checks all pass; its final widget-tsc step prints exactly **6× TS2591** over `lib/auth*` — the documented pre-existing VM quirk (identical at prior HEADs per the TDOC-2 lane; those files are untouched by this pass).
- **Webapp:** `npm run build` ✓ compiled · `npm run lint` ✓ clean.
- **Link census post-fix (bakes):** static (all tiers) + app homepages — **0 dead file targets, 0 dead fragments**; the only non-resolving strings are the Mission script's JS template fragments (`'+hrefs[...]+'`), the same non-links the panel's §1 sweep recorded. Hiring-road target exists in all three baked trees; `demo.html#lab` resolves to the baked demo's `id="lab"` section.
- **Codie:** extraction md5 (review heading → "passed her ICC Fire Inspector I exam") **unchanged before/after on every surface** — static source + all three bakes + app source/bake: `f07c8b8324000f1e9fa7dd8c336a8fb4` · webapp source: `6b1481d297a8e3bbd4e060c12176668b`; placement unmoved on all three (static/app step-6 math block, webapp her own section); rendered webapp carries her name + permission line.

## 5. Files changed (this pass only)

`files/site/index.html` (+1 card) · `files/app/index.html` (Lab naming + door; Profession card copy) · `webapp/app/page.tsx` (Start mirror card; Flashcards label) · this record. The tree's other uncommitted lanes' work was left exactly as found and is not in this pass's commit.

*Homepage Fix Pass — Oct 18, 2026. Claims stated, not graded — the finder recheck follows separately.*
