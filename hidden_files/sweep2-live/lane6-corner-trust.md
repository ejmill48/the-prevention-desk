# Full-Team Sweep #2 — LANE 6: CORNER & TRUST (QA seat)

**Audit only — no fixes, no source edits, no commits.**
Date: Mon 2026-10-19 (PDT). Method: `curl` of live preview `https://the-prevention-desk.vercel.app` (/, /products, /legal, /profession, /profession/wellbeing, /profession/wellbeing/help-now, /profession/wellbeing/resources, /cert/emt, /cert/fi1, /start-here, sitemap.xml, robots.txt) + full source census of `files/site/` (73 files), `files/app/` (23 files), `webapp/app + webapp/components + webapp/lib` (177 files) — 273 customer-surface files scanned, question-bank/data payloads excluded from copy censuses except where they render product cards (`files/app/data.js`, `webapp/lib/products.ts`, `files/site/buy.html` ITEMS).

Severity key: S1 = charter breach / wrong money or crisis information on a live surface · S2 = material inconsistency or visible charter trace · S3 = render-code/DOM trace that is never visible in a CSS-capable browser · S4 = observation.

---

## FINDINGS

### L6-01 — S1 — Webapp Corner routes ship the full commerce chrome in prerendered HTML; the "quiet" stand-down is post-mount JavaScript only, and the footer refund line is not stood down at all
- **Surface/route/file:** LIVE `https://the-prevention-desk.vercel.app/profession/wellbeing`, `/profession/wellbeing/help-now`, `/profession/wellbeing/resources` · source `webapp/app/layout.tsx`, `webapp/components/ChromeNav.tsx`, `webapp/components/FooterJoinLink.tsx`, `webapp/components/QuietBody.tsx`, `webapp/app/globals.css` (quiet block, ~L1347–1352)
- **Evidence (live curl, script blocks stripped, tags stripped — i.e. the HTML a no-JS client, a pre-hydration browser, or a crawler receives), identical on all three Corner routes:**
  > "🛒 Products 🧭 The Profession 🧪 Training Lab ❓ The Daily Size-Up 📚 My Library 👤 My Profile Certifications: Firefighter Firefighter 1 Firefighter 2 Driver/Operator Fire Inspector NFPA Certified Fire Inspector ICC Fire Inspector 1 ICC Fire Inspector 2 EMT NREMT / EMT HazMat Hazmat Awareness Hazmat Operations"
  > "… Products The Profession Officers & Departments Crew packs Code Calculators My Library My Profile Privacy, Terms & Refunds …"
- **Evidence (visible even *after* Quiet Mode applies — the footer `.fine` paragraph is not covered by any quiet rule):**
  > "Refund policy: full refund within 14 days if never accessed; once accessed, sales are final — except a broken file or an accidental double charge, which we always fix or refund."
  Source: `webapp/app/layout.tsx` footer — rendered unconditionally on every route, Corner included. The static Corner footer, by contrast, prints no refund-policy text (link only).
- **Evidence (render code):** `webapp/components/ChromeNav.tsx`: `{ href: "/products", label: "🛒 Products" }` in `TABS`, rendered by the root layout on Corner routes with no route guard. `webapp/components/FooterJoinLink.tsx` renders `<Link href="/signup">Join free</Link>` for signed-out visitors with **no Corner suppression** — it sits inside `.foot-links`, which is only CSS-hidden.
- **Mechanism:** `webapp/components/QuietBody.tsx` is `"use client"` + `useEffect(() => { document.body.classList.add("quiet"); … })`. The `body.quiet` class therefore does not exist in server/prerendered HTML and appears only after hydration; `globals.css` then only `display: none`s `.tabs`, `.certbar`, `.foot-links`, `.nav-cta`. Contrast the one element that *was* cured to the render-suppression standard: `webapp/components/AuthNav.tsx` — "on Mental Health Corner routes the CTA is not rendered at all — suppressed in render code, not merely CSS-hidden (the FC-08 standard)" — verified: the AuthNav "Join free" CTA is **clean** on Corner routes. ChromeNav, the footer link row, FooterJoinLink, and the footer refund line were not given the same treatment.
- **What is NOT in this finding:** the Corner page components themselves (`webapp/app/profession/wellbeing/page.tsx`, `help-now/page.tsx`, `resources/page.tsx`, `layout.tsx`) contain zero prices, zero buy buttons, zero PLUS, zero checkout/upsell code — verified by direct read. This S1 is chrome/render-code only, graded S1 per this lane's charter ("no … upsell render code on Corner routes … Any commerce trace = S1").

### L6-02 — S2 — App Help Now: the app promo banner is VISIBLE on the Corner page (only its download button is hidden)
- **Surface/route/file:** `files/app/help-now.html` (app Help Now) · `files/app/styles.css` quiet block (~L428–432)
- **Evidence (rendered at the very top of the crisis page, above the 988 card):**
  > `<div class="appbar"><a href="index.html" …><b>📱 THE PREVENTION DESK APP</b></a><span>Same Desk, in your pocket — free demo included.</span><button class="dl" onclick="installApp()">⬇ Download the app</button></div>`
- The quiet block hides only the button: `body.quiet .appbar .dl { display: none; }`. The banner bar, the "free demo included" promo line, and the (hidden) download-button render code all remain on the Corner route. The demo is the app's sales-funnel surface; a promo for it is a commerce trace on the one app page the charter names explicitly. Graded S2, not S1: no price, no PLUS push, and the buy-equivalent button itself is CSS-hidden; the visible trace is the demo promo line.
- Also verified on this page (clean): bottom nav (with its Pricing item) is CSS-hidden (`body.quiet .bottomnav { display: none; }`), header nav is CSS-hidden, and the footer carries **no** Pricing anchor (removed at source in the SW-10/SW-29 pass — grep confirms `Pricing & Refunds` does not appear in `files/app/help-now.html`'s footer).

### L6-03 — S2 — The canonical Legal refund policy omits the voucher carve-out entirely and states the opposite bundle rule
- **Surface/route/file:** LIVE `/legal` · `files/site/legal.html` · `webapp/app/legal/page.tsx` (identical policy text)
- **Evidence (legal, complete refund section census):** the words "voucher" and "$104" appear **nowhere** in the legal page on any surface (source grep = 0; live /legal visible text: voucher = absent). The only bundle sentence is:
  > "Bundles follow the same rule as a whole."
- **Evidence (selling surfaces state a *partial*, not whole, treatment):** `webapp/lib/products.ts` (rendered live on /products and /cert/emt) `refundNote`:
  > "Once the code is revealed, the $104 voucher portion is non-refundable: NREMT sells vouchers as final, non-refundable purchases, so there is no refund for us to pass on — and the code never expires, so it stays yours for any future attempt."
  and `webapp/components/VoucherCard.tsx`:
  > "The remaining $125 of this bundle still follows the standard policy: a full refund within 14 days if the packet was never accessed."
- **Why it matters:** selling surfaces direct buyers to the legal page as the full policy — `files/site/buy.html`: "Refund terms: full refund within 14 days of purchase if never accessed; once accessed, the sale is final. Full policy."; `files/site/emt.html`: "Once the code is revealed, the $104 voucher portion is non-refundable — full terms on the purchase page, before you pay." A buyer who reads only the canonical "full" policy is told bundles are refunded as a whole and is never told the $104 carve-out. The carve-out itself is correctly stated at every point of sale (see Clean Census §3) — the inconsistency is legal-vs-point-of-sale.

### L6-04 — S3 — Static (and app) Corner pages still carry commerce chrome in the DOM, CSS-hidden only
- **Surface/route/file:** `files/site/wellbeing.html`, `files/site/help-now.html`, `files/site/mh-resources.html`, `files/app/help-now.html` · `files/site/styles.css` quiet block (~L471–475), `files/app/styles.css` quiet block (~L428–432)
- **Evidence (in the Corner files' markup):**
  > `<a href="products.html" class="tab">🛒 Products</a>` · `<a href="app.html" class="tab app">📱 Get the App</a>` · full `certbar` with all certification links · header `<nav>` with Products / Membership links
- These are stood down by CSS (`body.quiet > nav.tabs, body.quiet > nav.certbar { display: none; }`, `body.quiet header nav { display: none; }`) and — unlike the webapp (L6-01) — `class="quiet"` is present on `<body>` in the served HTML, so the chrome is never visible in a CSS-capable browser, with or without JS. Graded S3 (render-code trace only). Note for adjudication: CSS stand-down for tabs/certbar/header-nav was the element-specific design accepted in the SW-10/SW-29 pass, while Join/Pricing anchors were required to be removed at source — both source removals verified present (static Corner footers contain no "Join the Desk List — free" link; app Help Now footer contains no Pricing anchor).

### L6-05 — S4 — Observation: "guarantee" is used affirmatively for accuracy (not for passing)
- **Surface/file:** `files/site/faq.html` L29 · `files/app/library.html` L104
- **Evidence:**
  > "Do you guarantee I will pass? No. No honest prep provider can. What we guarantee is accuracy: original questions, real citations, blueprints matched to the published exam outline, and material reviewed by working fire-service professionals."
- Not a pass guarantee and not a banned-language hit (see Clean Census §5) — recorded so the wording is a conscious choice, not an accident: the Desk elsewhere avoids the word except in negations ("no guaranteed-pass promises", "no result is guaranteed").

---

## CLEAN CENSUSES

### §1 — Mental Health Corner CHARTER (other than L6-01 / L6-02 / L6-04)
- Corner **content** commerce census: **0 prices, 0 buy buttons, 0 PLUS mentions, 0 checkout/upsell code** in the `<main>` of all 3 static Corner pages, the app Help Now `<main>`, and all 3 webapp Corner page components + wellbeing layout (direct grep: `$` amounts / `Buy` / `PLUS` / `checkout` = 0 in every one of those mains/components). The only "money" word in Corner content is in the support sentence "…the exam, the wait, the money, the pressure of carrying this…" — not commerce.
- Static Corner footers: no Join link (source-removed, verified), no prices — link to Legal only.
- Webapp AuthNav "Join free" CTA: render-suppressed on Corner routes (verified in source; see L6-01).
- Live Corner routes return 200 and print the Corner's own "nothing sold here" line: "a quiet, gathered shelf — the real resources, the real phone numbers, in one place, kept current, with nothing sold here and nothing asked of you."

### §2 — HELP NOW NUMBERS — **CLEAN, 0 wrong digits estate-wide**
Governing list checked character-for-character on every surface that prints any of them, plus all `tel:`/`sms:` hrefs:
- **Full-list surfaces (all 10 items exact):** `files/site/help-now.html`, `files/app/help-now.html`, `webapp/app/profession/wellbeing/help-now/page.tsx`, LIVE `/profession/wellbeing/help-now` — each prints exactly: `988` · `HOME to 741741` · Veterans `988 then press 1` + text `838255` · `1-888-731-FIRE (3473)` · `(206) 459-3020` · `1-800-662-HELP (4357)` · TTY `1-800-487-4889` · UK `SHOUT to 85258` · Canada `CONNECT to 686868` · Ireland `HOME to 50808`.
- **Href census (all exact):** `tel:988`, `sms:741741`, `sms:838255`, `tel:+18887313473`, `tel:+12064593020`, `tel:+18006624357` on every full-list surface.
- **Subset surfaces (every printed item exact; absence is not an error — these pages do not claim the full list):** Resource Directory ×3 (site `mh-resources.html`, webapp `resources/page.tsx`, LIVE resources) — all US lines exact incl. SAMHSA + TTY + Fire/EMS + Safe Call Now; international lines not printed there. Wellbeing overviews ×3 (site, webapp, LIVE) — `988`, `HOME to 741741`, `988 then press 1`, `838255` exact. `files/app/library.html` card — "988 · HOME to 741741 · Veterans Crisis Line" exact.
- **Footers print no crisis numbers anywhere** (they link "Help Now →" only) — verified in source and on live /, /products, /legal, /profession.
- **Wrong-variant hunt:** regex sweep for near-miss digit strings (74174x, 83825x, 8525x, 68686x, 5080x, 459-30xx, 487-488x, 731-xxxx) across site + app + webapp = **0 wrong variants** (only the correct strings matched).

### §3 — REFUND POLICY — **CLEAN except L6-03**
- Plain, consistent wording at every printing found (30+ printings): the canonical sentence — "full refund within 14 days of purchase if never accessed; once accessed, the sale is final" — plus the two always-exceptions (broken/unusable file, accidental double charge: "we will fix it or refund you in full regardless of access") is word-consistent across: legal (site + webapp + live), site index FAQ, webapp homepage FAQ, site/webapp products, site buy, kits (site + webapp FF1/FI2), one-pager (site + webapp), departments/officers/seat-assignment (all surfaces), app pricing (full Refunds section), app departments. PLUS variant ("refundable within 14 days only if no member content has been accessed") and crew variant ("unused seats refundable within the same 14-day window; seats that have been accessed are not") are likewise identical everywhere printed.
- **No discretion promises:** grep for `discretion`, manager/CS refund discretion, case-by-case, goodwill = **0** in customer copy. Customer copy never names the approver and never promises anyone else's discretion; legal's "we check before issuing any refund" is an access-verification statement, not a discretion promise.
- **Voucher carve-out at point of sale: present everywhere the bundle sells** — site `products.html` ("Voucher terms, plainly: once your code is revealed, the $104 voucher portion is non-refundable — NREMT vouchers are final sale."), site `emt.html`, site `buy.html` (ITEMS `emt-voucher-bundle.refundnote`, rendered on the item's purchase-options view), webapp `/products` + `/cert/emt` (live-verified, from `lib/products.ts` `refundNote`), webapp `components/VoucherCard.tsx` (pre-reveal warning + $125 remainder), app pricing (KITS card note in `files/app/data.js`, rendered on `pricing.html`), app `library.html`. The single gap is the Legal page itself — L6-03.
- No other refund windows exist: money-back / 30-day / 7-day / satisfaction-guarantee refund language = **0**.

### §4 — SOCIAL PROOF — **CLEAN: exactly one testimonial estate-wide**
- **The only testimonial is Codie Harrington's**, in 5 placements, byte-consistent in substance and always labeled: `files/site/index.html`, `files/site/fi1.html`, `files/app/index.html`, `webapp/app/page.tsx` (homepage), `webapp/app/cert/[slug]/page.tsx` (**fi1 slug only** — gated `slug === "fi1"`). Live-verified on / and /cert/fi1.
  Label, verbatim in every placement:
  > "— Codie Harrington, preview tester" · "Printed verbatim, with her permission. Codie prepped with a preview of the Desk, then passed her ICC Fire Inspector I exam."
  Her headline "⭐️⭐️⭐️⭐️⭐️ An Exceptional Study Resource" is part of her verbatim review text, not a ratings widget.
- **Everything else = 0:** other named/unnamed testimonial quotes = 0 (recommendation/pass-quote sweep outside Codie = 0; `<blockquote>` = 0 estate-wide); ratings widgets / aggregate star ratings = 0 (all other ★/⭐ hits are UI: favorites, Lab mastery, PLUS/member-status markers).
- Products + app pricing carry the anti-proof card instead, verbatim: "⭐ Why are there no reviews on this page? Because nobody has bought anything yet — this desk is new. The only reviews you will ever see here come from real buyers and first readers, labeled as exactly that, published with permission."
- Checked and cleared (not testimonials): "Alex Carter" sample profile in `files/site/profile.html` / `files/app/profile.html` — explicitly labeled "Preview profile — Alex Carter is a sample member so you can see the layout. Real members see their own name, goals, status, and library here.", contains no quote or recommendation (webapp uses the name only as an input placeholder, "e.g. Alex Carter"). "Desk Check — sample" reports are labeled SAMPLE / SAMPLE REPORT in place.

### §5 — BANNED LANGUAGE — **CLEAN estate-wide on customer surfaces**
- **"Guaranteed pass" / pass guarantees: 0 affirmative.** 18 unique contexts, every one a negation: "no dumps, no recycled questions, no guaranteed-pass promises" (sitewide footer + About + one-pager), "No guaranteed-pass promises — here or anywhere." (sample packs), FAQ "Do you guarantee I will pass? No. No honest prep provider can.", webapp footer "no result is guaranteed". (The accuracy sentence is L6-05, S4.)
- **"The only" about our products: 0 market claims.** 9 unique hits, none a product-superiority claim: "PLUS is the only term-based product" (internal catalog fact), "The only reviews you will ever see here come from real buyers and first readers…", "the only screen in the room is the exam's" (Kit page, about paper references), plus question-bank/code-comment uses ("the only movable bone of the skull", "the only way down is past the hole", two non-rendered code comments).
- **"Most Popular": 0** — full estate grep, zero hits.
- **Fake urgency / sales countdowns: 0.** Every urgency-pattern hit is non-sales: EMT exam-scenario stems ("the driver is waving at you to hurry"), the member's own exam-date study plan (`CountdownPlan` — "Set your exam date — we'll build your day-by-day countdown"), and quiz exam timers. No "act now / limited time / only N left / last chance / offer ends" sales copy anywhere.
- **Fictitious MSRP strike-throughs: 0.** No `MSRP`, "was $", "regular price", "retail price", `<s>` or `<del>` anywhere. A strike-through *style* exists (`.listprice { text-decoration: line-through; }`, webapp products) but is applied only to bundle `list` values, and every one was arithmetic-verified against the single-packet prices in `webapp/lib/products.ts`: Guides Bundle list $118 = $59+$59 · Systems Bundle $198 = $99+$99 · Career Track $316 · All-Access $948 = 6×$59 + 6×$99 · Crew-5 $495 = 5×$99 · Crew-10 $990 = 10×$99 · Voucher Bundle $262 = $59+$99+$104 · FI-II Guide owner upgrade list $59 = the Guide's real price. All real sums, no invented anchors.
- **Pre-checked add-ons: 0.** Purchase-option surfaces present options as links/cards (site `buy.html` renders one "Recommended for this step" card, nothing checked or added); every `checked` binding in the webapp is user state initialized empty or user-driven — signup/profile target & interest pickers `useState([])`, `ByobPicker` `useState<string[]>([])`, Library favorites filter, calculator toggles, quiz answer inputs. No paid add-on is pre-selected anywhere.

### §6 — KIDS CORNER — **CLEAN**
- **Commerce on the kids' surface: 0** — there is no kids' surface: no kids route exists in the live sitemap, no kids page in `webapp/app/`, `files/site/`, or `files/app/`. The unbuilt-behind-Eric's-copy-pass state is preserved.
- **Kids-directed lines: 0.** No copy addresses a child (no "hey kids", age bands, coloring/storytime/sing-along, etc. — sweep = 0). Every Kids Corner mention is adult-facing, on the adult Division door, and states the in-preparation status:
  - Homepage doors (site `index.html`, app `index.html`, webapp `app/page.tsx`): "🧒 Kids Corner — The Fire Prevention Division of The Prevention Desk — the free public shelf: Start Here pathways for adults, and the family room in preparation. Nothing there is ever sold." (links to Start Here, not to any kids' page)
  - Start Here card (all 3 surfaces, labeled `<span class="status">In preparation</span>`): "Kids Corner is the Division's family room, and Junior Firefighter is the track inside it for young people drawn to the fire service. It is being built the slow way on purpose: every line written for a child passes review before it prints, and nothing on a kids' page will ever be sold. … we don't run a junior firefighter program and can't enroll you — your local fire department does. When the Corner opens, this page will say so."
  - Profession hub door (site + webapp): "Kids Corner, the Division's family room, is in preparation there. Nothing on a Division page is ever sold."
- **Start Here page content itself: 0 prices / buy / PLUS** in `<main>` on site + app, and in the webapp page component (adult pathways: FEMA IS, CERT, CPR/AED, Stop The Bleed, extinguisher split, naloxone — pointers with "the Desk issues no credential here" honesty lines).
- **Sparky / Pedro / NFPA kids' marks: 0** — full-estate grep for `sparky|pedro` = 0 hits; no NFPA mark is used in any Kids Corner / Start Here copy.

---

## SEVERITY COUNTS

| Severity | Count | IDs |
|---|---|---|
| S1 | 1 | L6-01 |
| S2 | 2 | L6-02, L6-03 |
| S3 | 1 | L6-04 |
| S4 | 1 | L6-05 |
| **Total findings** | **5** | |

Clean censuses: Help Now numbers (§2, 0 wrong digits), social proof (§4, exactly 1 allowed testimonial, correctly labeled in all 5 placements), banned language (§5, 0 hits in every banned category), Kids Corner (§6, 0 commerce / 0 kids-directed lines / 0 protected marks), refund policy at point of sale (§3, consistent + carve-out present — the sole refund gap is the Legal page, L6-03), Corner page *content* on all surfaces (§1, 0 prices / buy / PLUS in any Corner main/component).
