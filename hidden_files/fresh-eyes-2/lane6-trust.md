# Lane 6 — Trust / Legal / Corner — Fresh-Eyes Audit #2

**Audit only — nothing fixed.** HEAD `e059354`. Live preview fetched raw (curl, strip nothing) 2026-10-19 ~19:25–19:32 UTC: webapp routes `/`, `/profession`, `/profession/wellbeing`, `/profession/wellbeing/help-now`, `/profession/wellbeing/resources`, `/legal`, `/products`, `/cert/emt`, `/start-here`, plus the live app shell `/app/`, `/app/help-now.html`, `/app/pricing.html`. Sources censused at HEAD: `webapp/`, `files/site/`, `files/app/`.

**Counts: S1 ×1 · S2 ×1 · S3 ×1 · S4 ×3.** Sections 2 (Help Now digits), 5 (Kids), and 6 (trust laws) are clean-zero, as is the L6-03 legal carve-out verification. The one S1 and one S2 are the same charter failure in two places: commerce strings still ship in served Corner HTML — in the webapp as a single framework-serialized sales link (new, and it falsifies the Sweep #2 recheck claim), and on static/app as the full chrome, CSS-hidden only (known state, never re-graded after Eric's Oct 19 ruling extended the bar to the served page itself).

---

## S1

### FE6-01 — S1 — Webapp Corner routes still ship a sales link in the raw served HTML: the global 404 boundary's `/products` link is serialized into every Corner page's RSC stream

- **Routes (all three, live):** `/profession/wellbeing` · `/profession/wellbeing/help-now` · `/profession/wellbeing/resources`
- **Method:** raw curl of the live routes, strip nothing (the test Eric's Oct 19, 2026 12:11 PM ruling prescribes: the served page itself, view-source standard). Each route's raw HTML contains exactly one commerce occurrence, identical on all three, inside the `self.__next_f.push` RSC payload, in the layout segment's `notFound` slot:
  > `…\"notFound\":[[\"$\",\"section\",null,{\"children\":[… [\"$\",\"$L9\",null,{\"className\":\"btn\",\"href\":\"/\",\"children\":\"Back to the Station\"}],\" \",[\"$\",\"$L9\",null,{\"className\":\"btn alt\",\"href\":\"/products\",\"children\":\"See products & prices\"}]]}]]}],[],\"forbidden\":\"$undefined\"…`
  > The same serialized block also carries the 404 lede: `\"every desk, sample, and product at the Desk is one or two taps from the Station\"`.
- **Source:** `webapp/app/not-found.tsx` L25–28 — `<Link className="btn alt" href="/products">See products &amp; prices</Link>`. Next.js serializes the root not-found boundary into the RSC stream of every page that shares the root layout, so the fix pass's render-code suppression (`webapp/lib/corner.ts`, `ChromeNav`/`FooterChrome`/`AuthNav` all checking `isCornerPath`) never had a chance to exclude it.
- **What is NOT wrong:** the rendered HTML is genuinely clean. Pre-RSC rendered portion of all three routes: header = wordmark only; footer = `First responder mental health resources — Mental Health Corner → · Help Now →` + contact email only; rendered commerce census = 0 for Products / PLUS / `/products` / checkout / signup / Buy / Crew packs / My Library / My Profile / refund line. A visitor sees a fully commerce-free Corner, with JS on or off.
- **Why S1 despite that:** the claim under verification — Sweep #2 fix L6-01 "independently rechecked: zero commerce strings in served HTML on all three Corner routes," ratified at HEAD `e059354` as the permanent bar — is **false under the strip-nothing census**. It is true only if `<script>` content is excluded, which is the one thing the ruling forbids ("commerce chrome, sales links, and commerce strings must be absent from what the server ships… the Corner's promise must survive a view-source"). A view-source of any Corner page today surfaces `See products & prices` with `href /products`. The charter record at HEAD states commerce found in served Corner HTML is "an automatic audit FAIL of the same class as Gate 4 itself," and Gate 4's violation (L6-01) was graded S1. Graded S1 for consistency with that precedent; the narrow mechanism (one non-rendered link in a framework fallback payload, present in the RSC stream of *every* route, not Corner-authored copy) is stated here in full so the manager can re-grade with eyes open if the framework payload is judged out of charter scope.

## S2

### FE6-02 — S2 — Static + app Corner pages still ship the full commerce chrome in served HTML, CSS-hidden only — the pre-ruling L6-04 state, never cured and never re-graded after the Oct 19 ruling

- **Pages:** `files/site/wellbeing.html`, `files/site/help-now.html`, `files/site/mh-resources.html`, `files/app/help-now.html`. Live-verified for the app page: `GET /app/help-now.html` → 200, text-identical to source (the static site tree is not served on this preview host — `/*.html` and `/site/*` return the webapp 404 — so the static pages are audited as the files the bake ships, which is what "served" will mean for them).
- **Verbatim evidence (served HTML, all four pages):**
  - Static header primary nav: `<nav aria-label="Primary"><a href="index.html">Home</a><a href="products.html">Products</a><a href="sample-pack.html">First-Due Samples</a><a href="members.html">Membership</a><a href="games.html">Play &amp; Practice</a>…`
  - Static quick-links + certbar (rendered-text census): `🛒 Products 🧭 The Profession ❓ The Daily Size-Up 📱 Get the App 👤 My Profile` + `Certifications: Firefighter … NFPA Certified Fire Inspector … HazMat Hazmat Awareness Hazmat Operations`
  - App header nav: `<nav aria-label="Primary"><a href="index.html">Home</a><a href="pricing.html">Pricing</a><a href="demo.html">Demo</a><a href="library.html">Library</a><a href="departments.html">Departments</a><a href="profile.html">Profile</a></nav>` plus `<nav class="bottomnav" aria-label="App">` carrying the Pricing item.
- **Suppression mechanism is CSS only:** `<body class="quiet">` (app: `class="tier-visitor quiet"`) is in the served HTML, and `files/site/styles.css` L471–475 / `files/app/styles.css` L428–432 hide the chrome (`body.quiet > nav.tabs, body.quiet > nav.certbar { display: none; }`, `body.quiet header nav { display: none; }`, `body.quiet .bottomnav { display: none; }`, footer pricing/profile link rules). Nothing is removed from what the server ships.
- **Why S2, not S1 and not the old S3:** Sweep #2 carried this as L6-04 **S3**, explicitly on the ground that `class="quiet"` is in the served HTML so the chrome is *never visible* — true, and still true (CSS-only, no JS dependence, no pre-paint flash class of problem; static Corner pages load no scripts at all). But the question L6-04 was graded under — does the charter govern the rendered view or the served page? — was answered by Eric on Oct 19, 2026: **the served page itself**. The Sweep #2 fix pass (`54a4414`) implemented render-code suppression on the webapp only; it did not touch these four pages (its only Corner-adjacent static/app change was the L6-02 appbar removal, verified below). Under the now-permanent bar, these pages fail the same test as FE6-01, with materially more commerce in the payload (the entire nav/certbar/bottom-nav set, vs one link). S2 rather than S1 because it is a known, previously disclosed state that no recheck claimed was clean — not a falsified claim — and it is invisible to every visitor in every browsing mode.

## S3

### FE6-03 — S3 — The app surface has no Privacy/Terms page or link anywhere; its footer "Pricing & Refunds" door reaches only pricing, whose self-described "decided policy" omits the voucher carve-out

- **Evidence:** `grep "Privacy" files/app/*.html` = **0 hits in every app file**; live `/app/` and `/app/pricing.html` likewise (live app-pricing body text is identical to source; byte difference is href rewriting only). Every app footer carries `<a href="pricing.html">Pricing &amp; Refunds</a>` — no legal page exists in the app and no footer links out to one (webapp `/legal` or static `legal.html`).
- The app pricing page's own Refunds section — introduced as "the decided policy," with in-page pointers saying "the full policy is in the Refunds section below" — reads in full:
  > "Products are delivered to your account library the moment you buy, and you study them online in your account. If you bought a guide, exam system, or bundle and have not accessed it, email us within 14 days for a full refund. Once accessed, the sale is final. Crew packs: unused seats refundable in the same window. PLUS: refundable within 14 days only if no member content was accessed. Broken-file and double-charge exceptions are always refunded in full."
  No voucher carve-out, although the same page's Kits prose mentions "the EMT bundle adds a genuine prepaid exam voucher" (the $229 bundle itself is not priced/sold in the app — `voucher` ×1, `$229` ×0 — which bounds the exposure).
- **Contrast (both clean):** webapp footer links `/legal` on every non-Corner route (live-verified in served hrefs) and static links `legal.html` from **every** page's footer (census: 0 site pages without it), including all three static Corner pages. Rule 4 therefore fails on exactly one surface: the app.

## S4

### FE6-04 — S4 — Analytics loader has no Corner suppression (dormant today; a launch-sitting decision, not a current violation)
`webapp/components/AnalyticsLoader.tsx` mounts `loadGoatCounter()` from the root layout on all routes including Corner routes, with no `isCornerPath` check. `webapp/lib/analytics.ts` is explicit that it is dormant — `NEXT_PUBLIC_GOATCOUNTER_CODE` is unset, the loader injects nothing, `pdEvent()` is a no-op — and live Corner HTML contains 0 GoatCounter strings. When the code is set at the launch sitting, aggregate pageviews (no user ids, answers, or free text, per the module header; counting is disclosed on the Legal page) would also be counted on Corner routes. Aggregate counting is not per-user interest-inference, and nothing is sold or upsold from it; recorded so the sitting decides Corner exclusion deliberately rather than by default. Static Corner pages load no analytics script at all (no `<script src>` in any static Corner file); app `help-now.html` loads only the app shell's `vault.js`/`app.js`.

### FE6-05 — S4 — "What we guarantee is accuracy" (carried from Sweep #2 L6-05; re-verified, awareness only)
`files/site/faq.html` and `files/app/library.html`, in full context: "Do you guarantee I will pass? **No. No honest prep provider can. What we guarantee is accuracy:** original questions, real citations, blueprints matched to the published exam…" Not an outcome/pass guarantee; the sentence's first word is the refusal. No action implied.

### FE6-06 — S4 — Static Corner footers keep general site links visible (surfaces differ; no commerce found)
Static quiet CSS does not hide the footer link row, so all three static Corner pages visibly footer-link `Contact · Privacy, Terms & Refunds · Glossary · The Code Watch · Inspector Careers` + the Corner doors. None of these is a sales link, a price, or an upsell — the legal link is arguably *required* reachability (see §4) — but the webapp Corner footer strips everything except Corner doors + email, so the two surfaces apply different Corner-footer philosophies. Recorded for parity awareness only.

---

## §1 (rest) — Corner charter: verified-clean items

- **L6-02 VERIFIED FIXED:** app Help Now promo appbar removed at source — `files/app/help-now.html` contains no `appbar`, no "Download the app", no "free demo included"; live `/app/help-now.html` confirms the same. (Bottom nav / header nav remain in source but CSS-hidden — that is FE6-02, not L6-02.)
- **Nothing sold inside the Corner, no PLUS upsell:** page *content* on all Corner pages, all surfaces = 0 commerce (0 PLUS, 0 prices, 0 buy/checkout/signup strings in body copy). Webapp wellbeing copy states it outright: "a quiet, gathered shelf — the real resources, the real phone numbers, in one place, kept current, with **nothing sold here and nothing asked of you**."
- **No interest-inference mechanics in the Corner:** no contact form, chat, or comments in the Corner on any surface (copy states this deliberately); the one email door is framed as non-crisis peer support with "if you are in crisis, call or text 988 first, always" on every page that carries it.
- **Framing present everywhere:** "It isn't therapy, diagnosis, or medical advice, and it doesn't replace any of them" (or the closing-line equivalent "This corner is support and resources — not therapy, diagnosis, or medical advice") appears on every Corner page on every surface, live-verified in the text of all three webapp routes and in source for static (×3) and app.

## §2 — Help Now numbers: **CLEAN-ZERO — no wrong digit anywhere**

Every mandated number verified digit-for-digit in visible text *and* in `tel:`/`sms:` hrefs, on every surface:

| Number | Webapp live Help Now | Webapp Resources | Static help-now / mh-resources | App help-now (source + live) |
|---|---|---|---|---|
| 988 | ✓ text + `tel:988` | ✓ | ✓ | ✓ |
| Crisis Text Line HOME → 741741 | ✓ + `sms:741741` | ✓ | ✓ | ✓ |
| Veterans 988-then-1 / text 838255 | ✓ + `sms:838255` | ✓ | ✓ | ✓ |
| Fire/EMS Helpline 1-888-731-FIRE (3473) | ✓ + `tel:+18887313473` | ✓ | ✓ | ✓ |
| Safe Call Now (206) 459-3020 | ✓ + `tel:+12064593020` | ✓ | ✓ | ✓ |
| SAMHSA 1-800-662-HELP (4357) / TTY 1-800-487-4889 | ✓ + `tel:+18006624357` | ✓ | ✓ | ✓ |
| UK SHOUT → 85258 | ✓ | (Help-Now-only by design) | ✓ | ✓ |
| Canada CONNECT → 686868 | ✓ | (same) | ✓ | ✓ |
| Ireland HOME → 50808 | ✓ | (same) | ✓ | ✓ |

Wellbeing overview pages carry the 988 / HOME-741741 / Veterans subset with a door to the full Help Now page — consistent on all three surfaces. An estate-wide near-miss scan (all `741…/838…/852…/686…/508…` sequences and all crisis-adjacent phone patterns across `files/site`, `files/app`, `webapp/app|components|lib`) returned **0 variants** — no transposed or stale digit exists anywhere, including offline copies (the app page is precached by `files/app/sw.js` CORE and states "This page is saved in the app and works fully offline"; its numbers are the same exact set). The one additional number in the directory, IAFF Center of Excellence screening `855-999-9845`, is consistent across webapp + static resources pages.

## §3 — Legal / refunds: **L6-03 VERIFIED FIXED on live; policy consistent estate-wide**

Live `/legal` and `files/site/legal.html` carry identical Refunds text, now including the carve-out verbatim:

> "Bundles follow the same rule as a whole, with one named exception: the EMT Voucher Bundle includes a $104 NREMT exam voucher, and once the voucher code is revealed, that $104 portion is non-refundable — NREMT sells vouchers as final, non-refundable purchases, so there is no refund for us to pass on (the code never expires, so it stays yours for any future attempt). The remaining $125 of that bundle follows the standard rule above: a full refund within 14 days if the packet was never accessed."

All governing elements present: full refund only within 14 days **and** never accessed ("if you bought a guide, exam system, or bundle and have not accessed it, email us within 14 days of purchase for a full refund"); once accessed/opened, sale final; the two exceptions ("if a file is broken or unusable, or you were charged twice by mistake, we will fix it or refund you in full regardless of access"); crew-pack and PLUS variants stated on the same 14-day/never-accessed rule. The unrevealed case ($104 + $125 = **$229** full refund) follows compositionally from "bundles follow the same rule as a whole" + the base rule, and is stated explicitly on the selling surfaces (`webapp/lib/products.ts` refundNote: "if the packet was never accessed AND your voucher code was never revealed, the standard policy above applies in full"; `webapp/components/VoucherCard.tsx` and live `/cert/emt` carry the same $104/$125 split). The webapp footer fine line matches: "Refund policy: full refund within 14 days if never accessed; once accessed, sales are final — except a broken file or an accidental double charge, which we always fix or refund."

**No over-promising anywhere:** estate-wide census for "no questions asked / money-back / refund for any reason / satisfaction guarantee" = **0 hits**. Customer copy states the policy impersonally ("email us", "we check before issuing any refund") — no approver is named and no discretionary refund is promised in any customer-facing text on any surface. (The app pricing page's abbreviated policy is FE6-03 — incomplete, but it promises *less* than the canonical policy in no instance; every term it does state matches.)

## §4 — Privacy/Terms reachability
Webapp: single canonical `/legal` ("Privacy, Terms & Refunds") linked from the footer of every non-Corner route (live href census) — Corner routes excepted by charter design (FE6-01/FE6-06 context). Static: `legal.html` linked from every page's footer without exception, Corner pages included. App: **fails** — FE6-03.

## §5 — Kids: **CLEAN-ZERO**
- **Zero kid games on any general Play/Lab surface.** Censuses of webapp Lab data, site `lab.html`/`lab-data.js`/`games.html`, and app `lab.js`/`demo.html`: the only "kid" hits are adult exam/training content — a site games stem about a classroom door bolt "to keep kids in during lockdown drills" and a Lab clinical note "(Children get 10 seconds, infants 5.)". Neither is a kids' game or kids-directed.
- **No kids-directed page exists.** "Kids Corner" / "Junior Firefighter" appear only as **"In preparation"** copy inside the adult Division **Start Here** page (all three surfaces, live-verified on webapp `/start-here`) — "Kids Corner is the Division's family room… It is being built the slow way on purpose: every line written for a child passes review before it prints, and nothing on a kids' page will ever be sold… we don't run a junior firefighter program and can't enroll you" — plus homepage doors labeled "🧒 Kids Corner" that lead to that same Start Here page and describe it honestly ("the free public shelf: Start Here pathways for adults, and the family room in preparation. Nothing there is ever sold."). That is exactly the permitted state: the adult Division Start Here door exists; the Junior Firefighter surface itself is not built; zero kid games built is within the rule because none exists anywhere else either.

## §6 — Trust laws: **CLEAN-ZERO** (cross-check from the legal/trust angle)
- **No sales countdowns, no fake urgency:** estate-wide census = 0 marketing hits. The webapp `CountdownPlan` is a member's own exam-date study plan on their profile (dated, day-by-day, "states what the published pace covers by when, never a predicted score") — not a sales timer. The Sprint cohort copy is the honest inverse of scarcity pressure, live on `/products`: "First cohort forms at 10 seats — join the waitlist… **The Sprint is not on sale yet, and nobody is charged today.**"
- **No "Most Popular" / data-free badges:** 0 hits for "most popular / best seller / most chosen / #1" across all customer copy on all surfaces.
- **No decoy tiers / fake list prices:** every "Save $X" on live `/products` is an arithmetic-true sum of component prices sold on the same page ($948→$499 Save $449 · $316→$187 Save $129 · $198→$119 Save $79 · $262→$229 Save $33 · crew list $990 = 10 × $99 solo, $589 Save $401). The only "list price" strings in the estate are *ICC's* publisher prices on the kit pages, dated "(checked Oct 17, 2026)". PLUS terms (3/6/12 months) carry no badge or pushed middle tier.
- **No outcome guarantees:** 0 affirmative hits estate-wide. All "guarantee" occurrences are negations ("no guaranteed-pass promises", footer "no result is guaranteed") plus the FE6-05 accuracy sentence.
- **Social proof:** exactly one review in the estate — Codie Harrington's — labeled "preview tester" and "Printed verbatim, with her permission" in every placement (webapp home, static index + fi1, app index), and live `/products` carries the honest-start note: "Why are there no reviews on this page? Because nobody has bought anything yet…". No fabricated testimonials, no pass-rate claims, no invented counts found anywhere.

## Method notes / scope limits
- Raw served HTML was censused with nothing stripped, per the assignment; rendered-vs-raw distinctions are stated inside FE6-01/FE6-02 rather than averaged away.
- `/help-now` and `/resources` as top-level webapp paths return 404 (verified live); the Corner routes are the nested `/profession/wellbeing/help-now` and `/profession/wellbeing/resources` named in the charter sources. The static site tree is not hosted on the preview domain, so static findings are source-file findings (the app tree *is* hosted, at `/app/`, and was verified live).
- This lane did not re-audit price/bank accuracy (Lane 4) or checkout function (Lane 5); savings figures above were checked only for the trust-law question (real sums vs invented MSRP).
