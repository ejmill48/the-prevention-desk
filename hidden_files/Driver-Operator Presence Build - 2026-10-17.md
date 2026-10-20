# Driver/Operator Presence Build (DO-1) — Report — 2026-10-17

**Status: COMPLETE. Nothing committed.** Tree remains HEAD a3772c8 + Fix Loops A/B/C + Profession Hub + this build, all uncommitted, pipeline green.
**Spec:** `files/Driver-Operator Desk - Build-Up Design - 2026-10-17.md` (DO-1) + the HazMat desk build as the pattern. Accent ruled by the builder per the design's §5 candidate: `--c-do` light `#8C5A00` (5.35:1 on Paper) / dark `#D29A3F` (6.72:1 on the dark body).

## What shipped

### Firefighter tab order — FF-I → FF-II → Driver/Operator, every surface
- **Generators** (`~/workspace/tmp-build/`): CERTBAR in `gen_certs.py`, `buy_gen.py`, `build_pack.py` — D/O link added after Firefighter 2 inside the Firefighter group (1 replacement each, assertion-checked). `gen_flashcards.py`/`gen_studyplan.py` carry no certbar copy (they slice chrome from profile.html) — verified by grep.
- **Static site:** scripted certbar replace across all 51 `files/site/*.html` carrying `class="certbar"` — exactly 1 replacement per file, zero oddities; post-replace order check (ff1 < ff2 < driver-operator < cfi) passes on every certbar page. Baked views confirmed: the views ZIP carries `driver-operator.html` in visitor/member/plus, and a baked cert page carries the new certbar link.
- **Webapp:** `app/layout.tsx` header group (with `acc-do` class) + footer group both gain the D/O link after Firefighter 2. `lib/certs.ts` CERTS untouched (exactly the 6 live slugs — HazMat pattern).
- **App:** listings in index (pathway rung), pricing (Tab 1 + career ladder), departments (Officer's Own Ladder).

### New desk pages (HazMat-pattern in-development desk)
- **Static `files/site/driver-operator.html`** (new): full standard chrome; H1 🚒 Driver/Operator; fact strip (NFPA 1010 (2024) · Chapters 11–17 · Pumper leads the build · State-certified IFSAC/Pro Board · Desk prep in development); pathfit line (after FF-II, promotion-track, officer on-ramp); About + three `acc-do` cards (The standard — Ch. 11–17 ladder + prerequisite chain · Who tests for it — working firefighters, WA's six SFMO levels + defensive-driving (EVIP/EVAP, IAPD, VFIS) + age 18 · How the Desk will help — Pumper-first, Guide + bank to NFPA 1010 (2024) and the IFSTA PADO Handbook 4th ed., worked hydraulics as a method); the edition-layering paragraph (WA still cites NFPA 1002 + the 3rd edition; both facts printed, never blurred); How certification works (no national exam to book, stated plainly; WA FTA open-enrollment Pumper course as the worked example; written pass 70.00%); Practicals (🧰 — the verified WA Pumper packet: form 3000-420-113, 8 sheets = 4 random General + 4 mandatory Fire Ground Operations, ≥3 stations, different certified evaluator per station, Stop Safety fields; the three skill families incl. the driving course; WA course/host-entity nuance carried, no invented skills day; Skill Sheets in-development card with state-join → profile.html + state-member line); In development (🚧 — build order General + Pumper first, then Aerial; Desk List join button → profile.html); Next on your pathway (back to ff2.html; officer cross-link → officers.html); Other certifications = the six live desks only; standard footer incl. the X6 line. **No Course JSON-LD** (HazMat precedent — it carries a price Offer).
- **Webapp `app/cert/driver-operator/page.tsx`** (new static segment): hero, fact strip, What this certification is (standard card + textbook card carrying the layering fact), Who tests for it, How certification actually happens (no national booking, FTA worked example, 70.00%), Practicals (same verified packet facts), In development (join → /signup), Next on your pathway (FF-II back-link; officer cross-link → /products#crews — see Deviations).

### Pathway
- **Static `index.html` + `products.html`** (identical card text, both edited): the Firefighter chain gains `→ Driver/Operator` + `IN DEVELOPMENT` badge + the ⚒ practical marker; the slate paragraph gains the gloss ("the ⚒ marks its hands-on practical exam: a driving course and pumping evolutions on real apparatus").
- **Static `officers.html`**: the officer section's career paragraph now opens with the D/O first-rung pointer ("the first rung is the seat under you").
- **Webapp `app/page.tsx` + `app/products/page.tsx`** pathway cards: same rung, badge, ⚒, and gloss (gloss applied to the Firefighter card's price line only).
- **`components/Practicals.tsx`** PathwayNext ff2 block now leads with the D/O rung ("Next rung on the operations ladder… in development at the Desk"), inspector-ladder text preserved behind it.
- **`gen_certs.py`** ff2 "Next on your pathway" copy rewritten to lead with the D/O rung (recruit-stack + inspector text preserved verbatim behind it).
- **App `index.html`** firefighter-pathway card: rung 3 added (absolute D/O URL, ⚒ line, `In development` status).
- **App `pricing.html`**: Tab 1 card chain gains Driver/Operator + a `do-listing` block (In development + "Prep in development — join the Desk List"); career ladder gains the D/O card as **Rung 6** (`acc-do`, "Rung 6 · In development"), FI-I/FI-II/CFI renumbered 7/8/9.
- **App `departments.html`**: D/O card FIRST in "The Officer's Own Ladder" (NFPA 1010, acting-officer on-ramp, desk in development, absolute link).
- **gen_certs' `__OTHERS__` deliberately NOT extended** — it lists live desks only (HazMat precedent); D/O stays out of every "Other certifications" list.

### Sitemaps + accents
- Static `sitemap.xml`: driver-operator URL added after hazmat-operations. Webapp `app/sitemap.ts`: "/cert/driver-operator" added beside the HazMat routes.
- Static `styles.css`: `--c-do` + certbar underline + `.card.acc-do` border-top + dark tint (HazMat mirror). Webapp `app/globals.css`: full HazMat mirror at 8 sites (var, certbar underline, card border-top, border-left, status, badge, hover, dark var). App `styles.css`: `--c-do`, `.card.acc-do` left border + status, `.do-listing` + dark tint, extending the Fix-Loop-C H8 block.
- **Games:** D/O starts with NO games — nothing invented, nothing linked (the Lab map already records the gap; LAB-10 sequences with the desk's content waves).

## Guards + tests
- **`qa.py` extended at HazMat strength:** every certbar page must carry the D/O link with ff1 < ff2 < driver-operator < cfi order; driver-operator.html must exist, state IN DEVELOPMENT, contain zero `$`, no buy.html / price element, no "sample pack"/"free sample" inside `<main>`, and carry its Practicals section + verified facts (NFPA 1010, form 3000-420-113).
- **App tests +4** (100 total): index pathway rung (order, absolute link, In development, ⚒, inside the firefighter-pathway slice) · pricing Tab 1 (do-listing block, in-development line, no $/buy/button) · ladder (Rung 6 D/O, Rung 9 exists, acc-do) · honesty (`/driver/i` absent from data.js PRODUCTS). Existing tests untouched and green — incl. the HazMat listings count (still 2; the D/O block uses its own `do-listing` class) and the ladder test's "Rung 8" (still present, now FI-II after renumbering).

## Proof (one sequential pass)
- `python3 ~/workspace/tmp-build/build_all.py` → **BUILD OK** (qa.py incl. the new D/O guards, baked a11y guard, F1 pack-master guard, F3 vault guard 418 canaries clean).
- **App tests: 100 passed, 0 failed** (96 + 4 new).
- **Webapp: `npm run build` green** (`/cert/driver-operator` prerendered as static HTML) **+ `npm run lint` green.**
- **Aria-live floor holds: 142** baked regions (floor 132).
- **Crawl/link integrity: 0 broken** — qa.py's link-integrity checks ran green inside the pipeline pass.
- **Honesty census (D/O surfaces):** static page `$` = 0, no buy.html, no price element, 0 question-count claims, no sample claims in `<main>`; webapp page `$` = 0 and the only "buy"/"sample" hits are the file's own doc comment plus the honest rendered line "there is nothing to buy here yet"; app D/O blocks carry no $/buy (test-asserted); data.js PRODUCTS has no D/O entry.
- **Tab-order census:** all 51 static certbar pages + regenerated cert pages + webapp header/footer verified ff1 < ff2 < driver-operator < cfi (qa guard + scripted census + layout order check).
- **Tooling re-sync:** gen_certs.py, buy_gen.py, build_pack.py, qa.py copied into `hidden_files/build-tooling/` and **cmp-verified identical**.

## Deviations (with reasoning)
1. **Webapp officer cross-link → `/products#crews`, not an officers route.** The webapp has no /officers route (the hub build's recorded parity gap, Coordinator ruling still owed); the static page links officers.html as designed. The webapp page points officers/departments at the crew section of Products — the live webapp home of the officer door — instead of inventing a route inside a presence build.
2. **⚒ marker ships on the pathway rungs now.** The marker system (§2e of the Practicals design) has not rolled out sitewide (PR-9, post-launch); the D/O design §5 directs the D/O rung itself to carry ⚒, so the rung + a one-sentence gloss ship now on static/webapp/app pathway surfaces, and the full marker rollout stays with PR-9.
3. **Ch. 15/16 confidence flag handled silently, as the design directs:** all seven chapters print in customer copy (the design's §5 instruction); the one-notch-lower verification status for Ch. 15/16 lives in the design doc and DO-7's register, not on customer surfaces.
