# Sweep #2 Fix Pass — 2026-10-19

**Charge:** execute the §5 fix order of `files/Full-Team Sweep 2 - Live Build - 2026-10-19.md` (commit `f79f692`) under the standing rule — find → fix → independent recheck; nobody verifies their own work. Coordination: the Preview Visual Fix Pass (D-1…D-4) ran in parallel; this pass landed ALL source fixes first and made ONE consolidated redeploy (see §Redeploy), never a concurrent one.

## Per-item results

**1 · L5-01 (S1) — checkout URLs.** `webapp/lib/checkout.ts` `checkoutUrl()` now builds `https://<store-slug>.lemonsqueezy.com/checkout/buy/<variant UUID>` from two new config values (`NEXT_PUBLIC_LS_STORE_SLUG`, `NEXT_PUBLIC_LS_VARIANT_UUIDS`); without both it returns null (the honest "note" state) — never a dead URL. The numeric map (`NEXT_PUBLIC_LS_VARIANTS`) is unchanged and still serves the webhook's reverse lookup (order events carry numeric ids). **All 29 variants mapped** — UUIDs pulled per-variant from the LS API (test mode) on Oct 19, 2026; no gap. (The two stale test prices — systems-bundle 13500, emt-voucher-bundle 25900 — are the sitting's LS pass item, unchanged by this fix; their UUIDs are mapped.) The tierfix battery's fixture was updated to the new contract (subdomain + UUID assertions; Phase-3 leak check is now host-agnostic): **tierfix 38/38**. Env vars added to the preview project at redeploy (test values only).

**2 · L6-01 (S1) — Corner render-level stand-down.** The stand-down is now render code, not QuietBody CSS: `ChromeNav` returns null on Corner routes and the layout's Suspense fallback is null (a route-blind shell was baking the full chrome into prerendered Corner HTML); the footer's commerce block (link row + cert groups + join link + the refund `.fine` line) moved into `components/FooterChrome.tsx`, suppressed on Corner routes the same way; `FooterJoinLink` carries its own Corner check (FC-08 parity with AuthNav's JoinCta). Shared predicate: `webapp/lib/corner.ts`. The footer's non-commerce lines (brand, contact, the Corner's own doors, copyright) still print on Corner routes — the static Corner footer's shape. Build-level proof: the prerendered HTML of all three Corner routes carries **zero** commerce strings (tabs, certbar, "Crew packs", "Join free", "Refund policy:" all 0) while brand/Corner/copyright lines remain. QuietBody + the CSS quiet block remain as the visual belt for non-chrome elements.

**3 · Daily Size-Up cream wash.** `webapp/app/globals.css` `.qotd` background: the #fffaf0 cream gradient → `linear-gradient(180deg, var(--surface), var(--paper))` (Palette C tokens). Estate grep: the cream hex now appears nowhere in site/app/webapp sources.

**4 · L3-01 (S1) — app-shell doors.** All **42** absolute `https://thepreventiondesk.com/…` hrefs in `files/app/` (index 21 · pricing 9 · demo 3 · departments 3 · library 2 · start-here 1 · tutor 1, +2 second-on-line) are now root-relative (`/cert/ff1`, `/signup`, …). The app shell is served under the same host as the webapp at both the preview and production (domain root + `/app/`), so root-relative resolves correctly in both. App tests: the four assertions that encoded the old absolute-URL contract were updated to the root-relative form, and a standing guard test was added (no absolute production-domain href in any app-shell page): **app tests 142/142**.

**5 · Crew calculator (L4-01 / roll-call seat 2).** `webapp/components/CrewCalculator.tsx`: the per-seat figure now divides by `best.covered` — the seats the cover actually delivers (the packs' own seat counts) — never the requested count. At the reported 8-seat case it prints $58.90 a seat (the 10-pack's own per-seat price); the contradictory $73.63 is gone.

**6 · L6-03 (S2) — Legal voucher carve-out.** `files/site/legal.html` + `webapp/app/legal/page.tsx` Refunds sections now name the exception in the same words as the selling surfaces: once the voucher code is revealed, the $104 portion is non-refundable (NREMT final-sale; the code never expires); the remaining $125 follows the standard 14-day/never-accessed rule. The bundle rule ("same rule as a whole, with one named exception") now matches products.ts + VoucherCard.

**7 · L2-01/L2-02 (S2) — pack pages out of the deployable tree.** Record read first: the six `*-pack.html` pages are review furniture (DRAFT banners, internal drafting records); the lawful First-Due Samples delivery path is `files/site/sample-pack.html` + the packdata sidecars — the pack pages are NOT a delivery mechanism, so the cure is relocation, not copy-stripping. `build_pack.py` now writes the renders to `hidden_files/pack-review/` (internal-only, never baked or served); the packdata sidecars are unchanged. `qa.py`'s pack completeness + answer-balance gates now read from the review dir (teeth kept). The six files were removed from `files/site/` (git rm); `files/site/robots.txt` gained Disallow lines for all six paths as belt-and-suspenders. build_all.py's F1 fail-closed guard stays armed (it now finds nothing to exclude — the correct steady state). Tooling copies in `hidden_files/build-tooling/` re-synced (cmp-verified).

**8 · L3-02 (S2) — visitor door landings.** New `components/ProfileDoorLink.tsx`: members go to the named profile section; visitors land honestly — Ask the Desk → the tutor's public demo face (`/#tutor-demo`, the labeled recording; `TutorDemo` gained the anchor id), Due-pile doors → the join door carrying the return intent (`/signup?next=/profile%23miss-deck`, via the existing `safeNext`/`authHref` plumbing). Swapped at every visitor-facing site: homepage doorgrid, all four cert-page Ask-the-Desk buttons, SampleAutopsy, ScoreInterpretation's door render, and RunAutopsy's fix links + tutor link (the choke point QuizEngine's two `/profile#miss-deck` data hrefs flow through). In-page member fragments (MissDeck's `#ask-the-desk`) pass through untouched. No door anywhere now promises a logged-out visitor a section that doesn't exist for them.

**9 · L6-02 (S2) — app Help Now banner.** The whole `.appbar` promo block (banner + "free demo included" line + download button render code) was removed at source from `files/app/help-now.html` — not CSS-hidden. The page's crisis content is untouched (app test "Riders: app Help Now carries the bounded Corner line verbatim" still passes).

**10 · L1-01 (S2) — TEI tap targets.** `.tei-move` gains `min-height/min-width: var(--tap)` (44px) + inline-flex centering; padding/line-height untouched so the quiz layout is undisturbed.

**11 · Records cure.** `hidden_files/Panel Defect Cure - PF-1 PF-2 PF-3 - 2026-10-19.md` gained a dated correction note (original status line preserved): the independent recheck HAS completed (`6220b53` — CONFIRMED 6 · WITH-NOTES 1 · REFUTED 0); all six items stand cured-and-rechecked; Eric's micro-batch ratification remains separately open and is not discharged by the recheck.

## Verification (this lane)

- Pipeline `build_all.py`: **BUILD OK** — corpus-freshness gate 550/550, site QA green, app tests **142/142**, views baked.
- Webapp `npm run build`: green. `npm run lint`: green, 0 errors / 0 warnings.
- Tierfix battery: **38/38** (checkout decision matrix incl. the new URL form).
- Corner build-output census: 0 commerce strings × 3 routes (see item 2).
- Independent live recheck: see the recheck section appended below — performed by a lane that built none of these fixes, against the redeployed live preview.

## Redeploy

Consolidated preview redeploy, Oct 19, 2026 (~12:50 PM PDT), after the source
commit `54a4414`. Sequencing note: the Visual Fix lane (D-1…D-4) had created
its own deployment `dpl_2ZUUCkNMZst5nQ1XoD8ZmMY9d3CQ` (READY, 18:25 UTC) but
had NOT promoted it (no production target, alias unmoved — the alias still
served the Signal build `dpl_7rrj483VWTLrWGEyYRCyEKH9Qb6h`, verified live
immediately before this redeploy). Per the charge ("when the Visual lane's
redeploy completes, do ONE consolidated redeploy" / "if the Visual lane has
already redeployed, proceed with your own"), this pass deployed the current
tree — which carries BOTH the Visual lane's D-1…D-4 source cures AND all
eleven Sweep #2 fixes — as the single consolidated production deployment.
No concurrent deployments were made.

- Method: the established snapshot flow in `~/workspace/tmp-build/preview-deploy/`
  (fresh snapshot from the pipeline-verified tree @ `54a4414` + the fresh
  baked app view from `tmp-build/views/app`; `build_splits.py` re-derived all
  deployment-layer splits with byte/value verification; manifest 293 files;
  delta upload 39 files, 0 failures).
- New project env vars (targets preview+production, DEV/test values only):
  `NEXT_PUBLIC_LS_STORE_SLUG=thepreventiondesk` and
  `NEXT_PUBLIC_LS_VARIANT_UUIDS=` the slug→UUID map. **UUID provenance
  correction:** the map was re-fetched from the Lemon Squeezy API at deploy
  time (all 29 variants, none missing). Fifteen of the UUIDs in this pass's
  earlier working notes DIFFER from the API values, and a head-to-head live
  fetch proved the notes' values wrong (emt-guide: notes' UUID → 404; API
  UUID → 302 to the checkout cart). The API values govern; the committed
  code reads the map from env, so no source change was needed. The full
  API-fetched map is saved at
  `~/workspace/tmp-build/preview-deploy/ls-variant-uuids.json`.
- Deployment **`dpl_7uQq6aq5VMGeH3cDFay4Eq2qhvG6`** (production target) READY;
  alias unchanged: **https://the-prevention-desk.vercel.app**. Fences held:
  DEV Supabase only, LS TEST mode, no Anthropic key, dev vault keys, noindex,
  Hobby plan, nothing purchased.
- Deploy-time self-smoke (NOT the independent recheck): homepage CSS chunk —
  dark-scheme block 0 hits, `color-scheme:light` pin present, cream #fffaf0 0
  hits; Corner census on all three routes — zero commerce strings; deployed
  JS chunks contain the new `https://<slug>.lemonsqueezy.com/checkout/buy/<uuid>`
  construction plus the inlined slug and UUID map; one constructed buy URL
  (emt-guide) fetched live: 302 → checkout cart.

## Out-of-scope sightings (not fixed here)

- `files/site/departments.html` carries one absolute `https://thepreventiondesk.com/one-pager` href — the static site is not served on the preview (F2 containment) and the domain resolves at the sitting; L3-01's scope was the app shell. Filed for a future static pass.
- Roll-call §5 items 11–12 of the sweep report (help route build, signup redirect, S3/S4 batch, Eric-gated items) were NOT in this fix order and are untouched.

## Independent recheck (live build, Oct 19, 2026)

Rechecker built none of the fixes; method was curl/fetch of the live deployment
dpl_7uQq6aq5VMGeH3cDFay4Eq2qhvG6 and its deployed chunks (no live browser;
(d)/(f)/(h) are bundle/CSS-level proofs, (d) also proven in the server-rendered
/products HTML). Full evidence:
`hidden_files/sweep2-live/recheck-consolidated.md`.

- (a) Checkout URLs — **REFUTED in part:** 28/29 constructed buy URLs return
  302 → checkout cart. `emt-voucher-bundle` 404s (reproduced 4×). Deployed
  bundle's embedded slug→UUID map is byte-identical to the API-fetched map —
  the code fix is correct; the failure is LS catalog state (below).
- (b) Corner census ×3 routes — **CONFIRMED:** zero commerce strings
  (scripts stripped, exact + case-insensitive); crisis content intact (988
  present on help-now).
- (c) App-shell doors — **CONFIRMED with note:** zero absolute
  thepreventiondesk.com hrefs on all 8 app pages (the domain survives only
  as the og:image meta URL — metadata, not a door); spot-checked doors 7/7
  return 200 on the preview host.
- (d) Crew calculator — **CONFIRMED:** deployed bundle divides by seats
  DELIVERED (`money(cost / covered)`); /products SSR prints "1 × Exam System
  Crew Pack — 10 seats — $589 ($58.90 a seat)" for 8 requested seats.
- (e) Legal carve-out — **CONFIRMED** verbatim on live /legal ($104
  non-refundable once revealed; remaining $125 under the standard rule).
- (f) TEI targets — **CONFIRMED (CSS-level):** `.tei-move` min-height/
  min-width `var(--tap)`; `--tap: 44px` in the live CSS.
- (g) Pack pages — **CONFIRMED with note:** absent from files/site/,
  renders in hidden_files/pack-review/, robots.txt disallows all six,
  all 12 plausible live paths 404 (the preview's own /robots.txt is the
  Next app's file and doesn't repeat the disallows — outcome holds live).
- (h) Visual X-1…X-4 — **CONFIRMED (CSS-level):** dark-scheme blocks 0,
  color-scheme:light pin present, #fffaf0 0, --paper #e8ecf0 present;
  640px media block carries the track-button fit cures (minmax(0,1fr),
  min-width:0, overflow-wrap, subtitle hidden) and the certbar/tabs
  overflow-x affordance with the 30px right-edge mask fade.
- (i) App help-now promo stand-down — **CONFIRMED:** promo strings 0 on
  /app/help-now.html while the same banner IS present on /app/index.html
  (control), and crisis content intact.

### L5-01 gap — root cause (diagnosed by this lane after the recheck)

Product 1448975, "NREMT EMT — Voucher Bundle", sits in the LS TEST catalog
as `status = draft` — it was created and priced but never published (it was
not one of the 8 ruled deferrals; every other catalog product is
`published`). Lemon Squeezy 404s buy URLs for draft products, so the
preview's Voucher Bundle buy button is dead even though the URL is built
correctly from the API-true UUID. The connector helper exposes reads only,
and dashboard publishing is a signed-in browser action, so the cure is one
of: (1) publish product 1448975 in the LS dashboard (test mode) — one action,
makes the preview checkout resolve today; or (2) the launch sitting's LS
pass, which recreates/verifies all 29 variants at ruled prices before the
Test→Live flip and cannot complete with the product in draft. The stale
$259 test price on this product (ruled $229) is the same sitting item,
unchanged. Verdict for fix 1 stands as: CODE CURE COMPLETE AND VERIFIED
(28/29 live-proven); ONE LS-SIDE GAP, root-caused, cure path named.


---

## CORRECTION — Fresh-Eyes #2 (FE7-04), Oct 19, 2026

*Appended by the Fresh-Eyes #2 Fix Pass; the original text above is preserved. Where this correction and the original disagree, this correction governs.*

The "L5-01 gap — root cause" section above states that LS product 1448975 ("NREMT EMT — Voucher Bundle") sits in the test catalog as `status = draft`. That was true when the recheck ran. It is **no longer true**: the product was **published in the LS dashboard (TEST mode) on Oct 19, 2026** — Eric entered the 2FA code and the publish was executed in the signed-in browser session, name/price/settings untouched, store left in test mode. API read-back after the publish: `status = "published"`, `updated_at 2026-10-19T19:19:15Z`; the variant's checkout URL (slug 9bffae41-8388-4fcd-92a4-cbde335321db) returns HTTP 200 into the test cart. **All 29 buy links now have working test-mode destinations** — the recheck's 28/29 stands as the historical result; the current state is 29/29.

What remains open from that section, unchanged: the product's TEST price is still the stale **$259** (ruled $229), and the Systems Bundle test variant is still **$135** (ruled $119). Both buy URLs now resolve (302 → cart), so both stale prices are **chargeable in test mode today** — they are corrected by the launch sitting's LS pass, and the sitting checklist states them as chargeable-now, not shielded by any draft status (Fresh-Eyes #2 FE7-01).
