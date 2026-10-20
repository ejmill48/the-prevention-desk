# Doctrine Fix Pass — Finder Recheck — 2026-10-18

**Finder:** independent recheck agent (not the fix-pass author). **Claims source:** `hidden_files/Doctrine Fix Pass - Results - 2026-10-18.md` (fix committed 5664855). **Baseline:** `hidden_files/Doctrine Audit - 2026-10-18.md` (0cf6790). **Tree under test:** HEAD = 5664855 plus the in-flight uncommitted work of other lanes present at recheck time (tutor files; none of it touches the surfaces censused below except as noted). **Pass bar (Doctrine §4):** every B-item PASS or fixed-and-rechecked · zero named-without-a-door · rejected-tactics census 0.

**Method:** every census below was re-derived by the finder from a **fresh pipeline bake** (`python3 ~/workspace/tmp-build/build_all.py`, run by the finder) and a **fresh webapp production build** (`npm run build`, run by the finder; prerender censused in `webapp/.next/server/app/`), never quoted from the fixer's record. Where the fixer's wording and the artifacts disagree, the artifacts win and the disagreement is filed as a record-precision refutation (§5).

---

## 1 · B-item re-scores (B-1…B-14)

| B-item | Finder verdict | Finder's own evidence |
|---|---|---|
| B-1 Tutor door | **PASS** | Static visitor bake: every cert page (9/9) carries the named Ask the Desk block with door `../app/tutor.html` labeled "Ask the Desk →" + surface statement ("It lives in the Desk app"); "Ask the Desk" ×3 per page (block, door, pre-existing autopsy string). Homepage door relabeled: `profile#ask-the-desk`, label "Ask the Desk →"; "Open your library" = 0. Webapp prerender: "Ask the Desk" ×3 on every cert page. Walk W1 re-walked: direct. |
| B-2 Lab doors | **PASS** | Static: exactly 1 `lab.html` door on each of the 9 cert pages (fi1/fi2/cfi/hazmat-awareness/hazmat-operations previously 0). Webapp: Lab section heading "Training Lab — hands-on practice" present on cert/fi1 (template slugs verified ff1…cfi, emt); bespoke HazMat/D-O pages carry Lab doors (3 `/lab` hrefs each incl. chrome). Walk W2: direct. |
| B-3 Practicals hub | **PASS** | Homepage block carries "Open the Practicals hub →" → `practicals.html` (was 0 hrefs). Visitor bake: **21 inbound `practicals.html` links from 14 pages** (audit baseline: named inbound from 2 pages); every cert page doors the hub. Walk W3: direct, 1 tap, named. |
| B-4 Webapp games | **PASS** | Homepage Games card door = "Play & Practice — in the Desk app →" → `/app/`; tier game lines ("track games, Spot the Violation, Mini-Exam" · "Lookup Racer, crossword + word search") door to `/app/` labeled as the app. The only remaining homepage `/lab` door is the chrome Training Lab tab itself (correctly labeled). No `/games` route was built; the audit's honest-door cure form was used. Walk W7: first-click correct. |
| B-5 Flashcards door | **PASS** | `webapp/lib/library.ts` catalog now carries `deck:{cert}` ("{cert} flashcard deck — starter deck", member) and `deck-full:{cert}` ("…full deck (in the Study Guide)") entries, each with the named door "Open your flashcard decks — in the Desk app →" → `/app/demo.html`; Miss Deck retitled "Miss Deck — due-cards review: your misses, due back at the Desk". The named asset is findable at the door's target under its name. Walk W8: cured. |
| B-6 App Lab depth | **PASS (verify-disposition)** | The audit assigned FIX-06 as verification-only. Verified: `id="lab"` exists on the Demo Lab section; app home door `demo.html#lab` ("Open the Training Lab") and app library doors `demo.html#lab` (×2) all land on it. Depth stands as the audit recorded it, accepted-with-anchored-doors. |
| B-7 PLUS door | **PASS** | Static: `buy.html?item=plus` door = 1 on each of the 6 bank cert pages. Webapp: `/products#plus` door on every template cert page; `id="plus"` anchor present on /products. Scope note verified as the fixer stated: the three in-development desks (HazMat ×2, D/O) carry no PLUS block and no buy path (qa.py honesty guard) — PLUS is named there only inside Lab tier copy. |
| B-8 Book-your-exam position | **PASS** | Position check re-derived on all six bank cert pages, both surfaces: BookExam offset > PLUS-door offset on ff1/ff2/fi1/fi2/cfi/emt (static bake and webapp prerender). Content unchanged. Walk W9's placement half: cured. |
| B-9 QOTD depth (app) | **STANDS AS RECORDED (S4)** | Not a fix-pass item (no FIX number); the audit's own disposition was "FAIL — stands as recorded" with the Demo-nav mitigation. The mitigation and the FIX-15 anchored labels around it are verified (dashboard/diagnostic/demo-top anchors all land). Recorded here so the bar accounting is honest: B-9 is neither PASS nor fixed — it is the audit's standing S4, dispositioned before the fix pass was scoped. |
| B-10 Exam Room Kits | **PASS (adequate, as at audit)** | Kit doors verified: webapp cert/fi2 → `/kit/fi2`, cert/ff1 → `/kit/ff1`; /products carries 2 kit doors; static kit links intact in the bake. No regression. |
| B-11 QOTD Archive | **PASS** | Archive doors present: webapp home + new `/qotd` page → `/qotd/archive`; static bake carries the archive naming/links (33 hits across the visitor bake incl. QOTD page). No regression. |
| B-12 Officer door | **PASS** | Officers doors present on all surfaces; FIX-23's one-line after-purchase sequence verified on the webapp officers page ("seats activate when payment clears" + roster/confirmation/report/unused-seat terms) and FIX-25's named sample door ("Read the sample Tailboard Talk — 'The extinguisher by the fryer'") verified. No regression. |
| B-13 Mental Health Corner | **PASS** | Static Corner pages (visitor bake): 0 buy/checkout/LS hits, 0 price tokens. The fix commit's Corner-file diffs are chrome-only (nav label "Members"→"Membership"; breadcrumb landmark wrap) — **no Corner copy changed, no commerce added** (diff read line by line). The app `help-now.html` commerce render string is FC-08 from the Full-Team Site Review — pre-existing, owned by that correction queue; the fix commit did not touch `files/app/help-now.html` (verified in the commit's file list). |
| B-14 Glossary | **PASS** | Static bake: 54 `glossary.html` links (footer + pages); app library glossary section intact. FIX-26 verified: static profile carries the "⭐ Glossary favorites" line wired to the same `pd_gloss_favs_v1` key. No regression. |

**Bar accounting:** B-1…B-8 and B-10…B-14 = PASS on the finder's own evidence. B-9 stands as the audit itself recorded it (S4, dispositioned, outside fix-pass scope). Zero named-without-a-door found on any surface.

## 2 · Honesty corrections — byte-level verification

- **HB-3 (FIX-11): CONFIRMED.** Webapp homepage trust strip, tag-stripped from the fresh prerender, reads exactly: **"Built by fire-service professionals — NFPA and ICC certified fire inspectors and instructors"** — the approved plural line (the page lede's own wording). Singular forms: "Built by an NFPA" = 0, `Built by a[n] ` = 0 on the homepage; no singular builder line found on any baked surface.
- **HB-5 (FIX-12): CONFIRMED.** Every surviving "in development" instance across the visitor/member/plus bakes and the webapp prerender was read in place: all are **packet/product-level** ("paid packets are in development" · "Skill Sheets — in development" · "Practicum portfolio support — in development" · HazMat "bank in development" where the bank itself is the packet). No desk-level "in development" survives. Driver/Operator prints **"Written bank in drafting"** (badge + prose). The homepage sentence now reads the desks-open form with "(their paid packets are in development, and pricing is not set yet)". *Observation (not a refutation):* the pricing-not-set qualifier prints in the homepage sentence; the HazMat cert pages carry the packet-level label without repeating the qualifier.
- **DA-10 (FIX-10): CONFIRMED, recomputed by the finder.** Ruled catalog arithmetic: Guides Bundle $82 vs $118 list → save $36 = 30.51% · Systems Bundle $119 vs $198 → $79 = 39.90% · Full Career Track $187 vs $316 → $129 = 40.82% · All-Access $499 vs $948 → $449 = 47.36%. Printed one-decimal forms (30.5 / 39.9 / 40.8 / 47.4) verified present with their dollar figures on products + all 6 cert pages (static bake) and app pricing; the old sentence ("Pairs save 30%…") = 0 everywhere. List sums are true sums-of-parts (118 = 2×$59 · 198 = 2×$99 · 316 = $59+$99+$59+$99 · 948 = All-Access ruled list).
- **F-4 / DA-09 (FIX-09): CONFIRMED byte-for-byte.** The line *"Deleting your account: sign in and use Delete Account on your profile page — it removes your account and your learning data. If you can't sign in, email HereToHelp@thepreventiondesk.com and we'll delete it for you."* is present byte-exact in the static baked `legal.html` and in the webapp prerendered `/legal` (compared after HTML-unescape; the extracted spans from both twins are identical to each other and to the Android pack's drafted line).
- **DA-23 (FIX-24): CONFIRMED.** "Best value" = 0 on every surface; the badge now reads "Lowest total for the full inspector ladder — $187 vs $236 staged" (static products all states + webapp homepage).
- **HB-4 (FIX-27): CONFIRMED.** Webapp homepage stat now prints its basis: "certifications with full banks — 9 desks in all" (the count and its basis in one line).
- **HB-1/HB-2 (FIX-13): CONFIRMED.** Static homepage: app-promo strip renders below the hero (offset check); the hero carries the one-line membership meaning verbatim ("Free account, no card: your first 15-question pack and a domain-by-domain report. Packets are one-time purchases from $59 — no subscription.").

## 3 · First-click walks re-walked (audit §7 set)

W1 (tutor from static FI-1) **direct** · W2 (Lab from static FI-1) **direct** · W3 (Practicals hub from homepage) **direct** · W7 (webapp games) **first-click correct** (label names games + surface) · W8 (webapp flashcards) **cured** (named decks at the target) · W9 **placement cured** (door works, no longer prime-slot) · W10 **both halves cured** (Lab anchored; "Open your Desk Check dashboard" → `demo.html#dashboard`, id present) · W11 **label cured** ("(Continues on the website)" on app-home exit doors — 13 occurrences = 12 doors + Profession linkcard) · W12 **cured** (named "⏱ Ten minutes or less — a complete session" block on every cert page, both surfaces, anchors `#miniexam`/`#missdesk` resolve). W4/W5/W6 were audit passes; spot-re-verified unbroken (QOTD tab, officers chain, calculators chrome nav).

## 4 · Integrity check (a) — the new `/qotd` route

**CONFIRMED.** The audit's NAV-10 cure assumed a `/qotd` route existed; it did not, and the fix pass built it. The finder's read of `webapp/app/qotd/page.tsx`:
- **Assembled from existing pieces only:** the same `QotdSection` + `QotdFallback` the homepage section mounts, `CERT_ORDER` desk doors, and the `/qotd/archive` door. No new component, no new data path.
- **No new claims:** the lede restates standing design facts (one global question per day, same everywhere, drawn from any bank, original questions with the why + citation). The metadata description names the six bank certs. No prices, no promises, no new numbers.
- **Behavior parity:** the page mounts the identical QOTD section the tab's homepage anchor used to scroll to; the rendered prerender (`/qotd`, partial prerender in the finder's build) carries the title, archive door, and desk doors.
- **Routing deltas exactly as recorded:** layout tab → `/qotd` (homepage `/#qotd` occurrences = 0; Get-the-App gone from the primary tab bar); profile door, Today's Mission href, and QuizEngine prose repointed. Route count 77 = 76 prior + `/qotd`; no other route added, removed, or re-targeted in the build output.

## 5 · Integrity check (b) — `claimGradeMark` restore + F-D1 on HEAD

**CONFIRMED on all four limbs.**
1. **Byte-level restore:** the `DevFileStore.claimGradeMark` block extracted from the current working tree is **byte-identical** to the block 2139a63 added (programmatic diff, zero delta); the file equals HEAD; 5664855's restore hunk is present. The fix record's §8 account (V-2 landing dropped the method; restored at its original anchor; nothing else in the file touched) is accurate.
2. **No other landing touched the grade path:** `webapp/lib/grademarks.server.ts` and `webapp/app/api/grade/route.ts` were last modified by 2139a63 itself — the Supabase claim path is bit-for-bit the code the F-D1 finder recheck (e40cece) proved.
3. **Dev-store claim probe re-run by the finder on HEAD** (adapted from the F-D1 lane's probe; main tree, unique port 3412, dev-store mode): **6/6** — 5 concurrent duplicates → all 200, identical results, exactly **1 attempt + 1 mark**; sequential retry verbatim; second user 2-concurrent → 1 + 1. Port verified free before boot and silent after teardown.
4. **TDOC-6 concurrent-duplicate smoke re-run by the finder on HEAD** (the F-D1 lane's smoke, main tree build, unique port 3400, dev Supabase project, keys fetched via the Management API and passed process-to-process only): **16/16** — D1: 30 users × 2 concurrent → exactly **30 attempts + 30 grade_marks**, duplicate responses deep-equal to the winner's · D2: sequential retries verbatim, counts unchanged · D3: distinct submissions exactly once each (60/60) · D4: 5-concurrent minimal repro → 1 + 1 · C: 90 run-state PUTs → 30 rows, own-state readbacks · X: unentitled 403, JWT isolation · **zero 5xx across 352 requests**. Smoke cleanup ran; dev restored to rehearsal posture; port silent after teardown.

**The grade race is still closed after all landings.**

## 6 · Rejected-tactics census + R-4 (re-grepped by the finder)

Across the fresh visitor/member/plus bakes, the app bake, and webapp source (`app/`, `components/`, `lib/`):
- "Most Popular" 0 · "Best Seller" 0 · "Best value" 0 · pre-checked bumps (`checked="checked"`) 0 · fictitious-MSRP forms 0.
- Urgency-pattern hits (2–3 per static state) read in place: all are a bank question's stem text ("…the driver is waving at you to hurry") — question content, not an offer mechanic.
- "guarantee" hits read in place: all the standing negations ("Do you guarantee I will pass? → No. No honest prep provider can.") + the accuracy-form ("What we guarantee is accuracy") + "no guaranteed-pass promises". No outcome guarantee.
- "card required" ×1 per static state: the affirmation "no card required".
- **Census: 0 violations.** The new PLUS blocks and labels introduced no badge, timer, or unsupported percentage.
- **R-4:** access-extension language = **0** on every surface (bakes + webapp source). Still parked, still prints nowhere.

## 7 · Pipeline + Codie (finder's own runs)

- `python3 ~/workspace/tmp-build/build_all.py` → **BUILD OK** (qa.py incl. retired-claim census · app tests in-suite · tier scrub · F1/F3 guards · baked a11y 166 pages / 147 aria-live regions, floor 132).
- Webapp: `npx tsc --noEmit` clean · `npm run build` exit 0, **77 routes** incl. `/qotd` (partial prerender).
- **Codie md5 unchanged, reproduced by the finder:** extraction (review heading "An Exceptional Study Resource" → "passed her ICC Fire Inspector I exam", raw span) = **f07c8b8324000f1e9fa7dd8c336a8fb4** on static home, static fi1, and app home bakes; webapp home source extraction = **6b1481d297a8e3bbd4e060c12176668b**, identical at e40cece (pre-fix parent) and HEAD — the fix pass did not touch the text. A word-level diff of the tag-stripped webapp-vs-static text shows only whitespace joins at JSX line boundaries; wording and punctuation are identical. Placement unmoved (same 5 placements).
- **Contention report (per the standing warning):** none observed. Ports 3100/3114 checked before server work; my runs used unique ports (3400/3412), verified free before boot and silent after teardown; all counts reproduced clean in-tree on first runs — nothing needed isolated re-proof. One environment interruption: the runtime restarted during my first webapp build dispatch and left `.next` wiped; the build was re-run clean (exit 0) before any census was taken from it.

## 8 · Refutations — record precision only (all S4; no surface defect found)

1. **Fix record §1, FIX-01 count wording.** "Bake census (visitor): tutor doors per cert page — bank certs ×2 (block + strip)." The bake carries **one** tutor anchor href per cert page (the named block door); the second `tutor.html` occurrence on bank pages is the pre-existing autopsy JS `tutorHref` string, not a strip door. Substance complete (B-1 PASS); the count's label is imprecise. *Minimal repro:* `grep -o 'href="[^"]*tutor.html"'` on baked ff1.html → 1.
2. **Fix record §10, index generic-door count.** "Static index.html carries its own 6 track-card 'Open this desk →' links." Finder count on the visitor bake: **4**. The observation itself stands (generic doors remain on index, outside FIX-19's products-page scope — a standing S4 for disposition, unchanged by this pass).
3. **Fix record §4, FIX-22 quoted line.** The quoted growth line ("The bank grows the way every Desk bank grows — …") is not the shipped wording on any surface. Shipped (static ff2, webapp cert ff2, webapp products): *"50 questions today, on the Desk's standing growth path — 150, then 300, 600, and 1,000 — thin spots first, and every added question passes the same citation check as the first 50 before it ships."* — substantively correct (standing numbers only, growth path, citation check); the record quotes a draft form.

## 9 · NAV/HB spot-verifications beyond the B-items

- FIX-16: `aria-current="page"` present in static chrome (certbar marks the current cert on its own page — verified on cfi.html; index/games/products each carry the mark); webapp `components/ChromeNav.tsx` applies pathname-matched `aria-current` to tabs + certbar (client component — verified in source; prerender keeps the hook-free shell as the record states).
- FIX-17: `<nav aria-label="Breadcrumb">` — 15 in the visitor bake; webapp profession subpages (9/9 incl. wellbeing family) carry it.
- FIX-18: `members.html">Members<` = 0 across the bake; "Membership" is the chrome label.
- FIX-19: products page "Open this desk →" = 0; 14 named doors ("Open the {cert} desk →").
- FIX-14/15: app-home surface labels and demo anchors — §1/§3 above.
- FIX-28: register row PLAT-PLAY-01 and the Android-pack F-1 annotation ride in the fix commit's file list (clerical; content verified at audit §6b/§6c and not re-litigated here).

---

**Finder's closing statement:** FIX-01…FIX-28 are confirmed on the artifacts, with three S4 record-precision corrections (§8) and no surface refutation. The Doctrine Audit's findings are closed subject to the standing B-9 accounting in §1: every B-item is PASS on re-derived evidence except B-9, which stands exactly as the audit recorded it (S4, dispositioned, never a fix-pass item). The rejected-tactics census remains 0, R-4 remains unprinted, Codie is byte-identical and unmoved, and the F-D1 grade race — the one regression the landing sequence actually caused — is re-proven closed on HEAD end-to-end. Production was never touched.
