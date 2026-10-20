# Clothing Vendor Research — The Prevention Desk Shirt Line

*Researched Oct 18, 2026, at Eric's direction: "Search clothing options and best place to do this. Make sure we have solid vendors in place to complete orders we need and at good pricing." Companion to the Brand Extensions Slate §5 (shirt line: Desk core / Academy / EMT / per-track colors; tees + hoodies + sweatshirts; POD per order; add-on price targets tee $24–29, hoodie $44–49; manager executes per completed order; Eric's time ≈ zero).*

*Research and recommendation only — no accounts opened, no orders placed, nothing spent. Every price below is cited to a source read today (Oct 18, 2026) unless explicitly flagged **UNVERIFIED**. POD catalog prices drift without notice (Printful raised apparel bases 0.4–2.4% in Feb 2026) — all figures get re-pulled at build time before any listing is priced.*

---

## §1 — Comparison table

Benchmark garments (one front DTG print, sizes S–XL, US fulfillment, single item):

| | **Printful** | **Printify** | **Gelato** | **CustomCat** | **Apliiq** |
|---|---|---|---|---|---|
| **Model** | Own facilities, in-house printing | Marketplace of 100+ independent print providers — **you pick the provider** | Partner network (130+ partners, 32 countries), **AI routing picks the facility — you don't** | Single US company, own printing (DigiSoft ink) | Boutique apparel manufacturer, LA + Philadelphia |
| **Tee base — Bella+Canvas 3001** | $11.69–12.95 free plan (catalog API read Sep 14, 2026: $11.92); **$9.05 Growth** | $10.98 free; **$8.77 Premium** (cheapest US providers) | ~$10.12 free; ~$9.24 Gelato+ (modeled) | **$7.95** (single tier, no plan needed) | Blank ~$8–12 **+ $7.49 print fee** = ~$15.50–19.50 |
| **Hoodie base — Gildan 18500** | $22.19–22.63 free; **$15.55 Growth** | $21.58 free (cheapest provider); **~$17.27 Premium** | $21.59 free (catalog aggregator); one reviewer reports $16.75 — **variance, treat $21.59 as planning figure** | $14–18 (review range) — exact catalog price **UNVERIFIED** | Blank $20–30 **+ $7.49 print fee** = ~$27.50–37.50 |
| **US shipping — tee / hoodie** | $4.95 / $8.49–8.79 | $4.45 / $5.35 (provider-dependent) | $4.99 / ~$7.24 | **UNVERIFIED** in this pass (est. ~$4) | From $5.49; free over $100 |
| **Production time** | 2–5 business days (embroidery to 7) | 2–7 business days, provider-dependent (top US providers ~2–4) | Markets ~72-hr average production — **marketing claim; holiday-season reviews report serious slippage** | "48-hour US printing" (their claim) | 2–5 days DTG; **7–10 days when branding services added** |
| **Typical US door-to-door** | ~5–9 days | ~4–10 days | ~4–8 days | ~3–7 days (est.) | ~4–10 days |
| **US fulfillment** | Charlotte, NC + Dallas, TX (own centers; custom packaging supported at both) | Your chosen provider's US plant (Monster Digital, Swift POD, Print Geek are the well-reviewed ones) | Nearest US partner, chosen by Gelato's routing | Own US facility | Los Angeles, CA + Philadelphia, PA |
| **Print quality / consistency** | **Best-in-class consistency** — same SOP at every own facility; the benchmark rivals are measured against | Varies by provider — excellent from top-rated US providers, poor from the long tail; consistency is the known trade-off for price | Good when it works (reviewers praise print quality); partner variance + holiday meltdowns in 1-star reviews (labels created, never shipped; Dec 2025 orders unprinted past cutoff) | Loyal-user praise for DigiSoft durability + fast turnaround; also documented support/shipping-method disputes (Shopify reviews, 4.3★) | **Premium** — cleanest embroidery in the field per reviewers, sharp DTG for bold graphics; 4.7–4.8★ Shopify |
| **Defect / reprint policy — who pays** | **Printful pays**: free replacement or refund for damaged, defective, misprinted-vs-file, or confirmed-lost items; claims within 30 days / 4 weeks. Wrong size / buyer's remorse = seller's cost (no restocking possible — made to order) | **Printify pays**: free reprint or refund for damaged/manufacturing error, issue report + photo within 30 days of delivery, no return of the damaged item needed. Wrong size/color = never covered | **Gelato pays, narrowly**: quality issues must be reported within 30 days of receipt; after 30 days Gelato refuses (documented repeatedly). No returns of produced items; you set your own customer policy | Defect handling per their support (seller reviews praise responsiveness); formal policy text not captured in this pass — **verify at build** | Not captured in this pass — **verify at build** |
| **Branding options** | **Strongest of the mainstream three**: printed inside neck label **+$2.49/item**, outside label +$2.49, pack-ins (you supply; $0.50 pick fee + $25/mo storage minimum), custom mailers (you supply), **free** branded packing slip + logo on shipping label, white-label (no Printful branding anywhere) | Limited: no platform pack-in program; some providers offer extra print areas (neck print) at their own prices; Premium discounts "custom branding features" up to 33% — provider-by-provider, not a system | White-label shipping; packaging inserts "where available" mainly a Gelato+ feature; no inside-label program comparable to Printful's | Minimal — no verified pack-in / inside-label program in this pass | **Deepest in the industry**: sewn-in woven labels (your label replaces the manufacturer's), neck prints, embroidery, custom packaging — at per-item fees that stack ($1.50–3/label + sew-in, $2.50 neck print, $11 one-time embroidery digitization) |
| **Order placement WITHOUT Shopify/Woo** | **Yes — first-class**: a dedicated "manual order / API store" type; orders placed from the Dashboard (New order → pick published products) or via full REST API. Built for exactly our case | **Yes**: manual order creation is a listed Free-plan feature; public API available for automation | **Yes**: manual ordering in dashboard + API (per Gelato's integration list) | Dashboard ordering + API exist per CustomCat's materials — **not page-verified in this pass** | Store integrations are the primary path; manual sample/bulk ordering exists — routine per-order manual flow **not verified** |
| **Account cost** | Free $0 · **Growth $24.99/mo** (up to ~33% off apparel; fee waived once rolling annual sales ≥ $12k) · Business $49.99/mo | Free $0 · **Premium $39/mo monthly, or $24.99/mo billed annually ($299/yr)** (up to 20% off; price rose Feb 17, 2026 — annual is the only sensible way to buy it) | Free $0 · **Gelato+ $29.99/mo or $19.99/mo billed annually** (discounts "up to 35%" year 1, dropping to ~25% after — a margin that shrinks on renewal) | Free tier + **Pro $30/mo or $300/yr** (up to 40% off, 60-day trial) | Free $0 · **VIP $39.99/mo** (20% off products & services) |

**Also considered, and why they're not in the table:**

- **Spreadshop / Spreadshirt** — free, and they handle production, shipping, *and* customer service; you set a margin on top of their fixed base price. But the sale happens **in their shop, on their checkout** — it cannot attach to a Lemon Squeezy package purchase as an add-on, which is the entire model in Slate §5.2. Wrong shape, however good the platform. (Their B2B sibling **Spreadconnect** has an API and sub-48-hour fulfillment claims for 95% of orders, but pricing is quote/account-based and it adds a second unknown; noted, not pursued.)
- **Spring (formerly Teespring)** — same structural problem as Spreadshop: a creator storefront, not a fulfillment vendor behind our own checkout.
- **Amazon Merch by Amazon** — invite-only, royalty model, Amazon owns the customer relationship. Not a vendor we can "have in place."
- **Gooten** — API-first network, comparable to Printify on US pricing, thinner apparel catalog depth; no advantage that displaces the backup pick.

---

## §2 — Recommendation

### PRIMARY: **Printful** (start Free; flip to Growth at volume — see §2.3)

The Desk's quality bar is the deciding fact: these shirts are the brand walking around academies and stations, and a misprint or a washed-out logo is a brand injury, not a refund line. Printful is the only candidate that prints **in its own facilities under one SOP** — a Charlotte order and a Dallas order come off the same standard. It also has:

- **The cleanest fit to our exact operating pattern.** The manual order / API store is a documented, first-class product (Dashboard → Stores → Connect via API; orders placed from published products or via REST API). The LS `order_created` webhook flags the shirt line → manager places the Printful order → tracking flows back. No Shopify, no WooCommerce, no bridge service required — the same pattern as the JIT voucher.
- **The strongest branding stack** when we're ready for it: free branded packing slips from day one; inside neck labels (+$2.49) and pack-ins as a later upgrade, without changing vendors.
- **The most seller-protective defect policy**: Printful covers damaged/defective/misprinted/lost at its cost, claims handled in-dashboard from the buyer's photo — the buyer never argues with a print house, and neither do we, much.
- **US fulfillment in Charlotte + Dallas**, 2–5 business-day production, published shipping rates.

The honest cost: Printful's **free-plan base is the highest of the three mainstream vendors**. That gap is real at zero volume and mostly closes on Growth (§2.2–2.3). We are buying consistency and the manual-order workflow with it — priced openly, not hidden.

### BACKUP: **Printify, on Premium billed annually, locked to one vetted US provider**

Printify's landed costs are the lowest of the mainstream three (tee $13.22 landed on Premium vs Printful Growth's $14.00; hoodie $22.62 vs $24.34) and its catalog is the deepest. Its weakness is the mirror of Printful's strength: 100+ independent providers means quality swings unless the provider is pinned. The backup configuration is therefore specific: **one** primary US provider with top ratings and fast production (Monster Digital and Swift POD are the names that recur in seller evidence; Print Geek likewise), **never** auto-routed to the cheapest, samples from that exact provider before a single listing points at it. Printify also supports manual order creation + API, so the LS workflow survives a switch. Keep the Printify account warm (products mirrored, designs uploaded) once the line is selling, so a Printful outage, price shock, or quality slide is a config change, not a rebuild.

**Gelato is the named third**, not the backup: competitive prices and genuinely good prints, but the seller evidence includes a pattern we can't accept at the quality bar — labels created but parcels never shipped, holiday orders unprinted past advertised cutoffs, and a hard 30-day claim window enforced with copy-paste refusals. If Printful and Printify both failed us, Gelato is the fallback — with eyes open.

**CustomCat is the watchlist pick**: cheapest tee base in the field ($7.95, no plan needed) and passionate quality reviews for its DigiSoft print — but unverified shipping rates, a thinner branding story, and a less polished operation. If the line's volume ever makes unit cost the binding constraint, CustomCat gets a sample-order trial.

**Apliiq is the premium-drop pick, not the launch vendor**: its sewn-in woven labels and embroidery are the best branding in POD, but the cost stack (blank + $7.49/print + $5.49+ shipping + label fees) puts a tee's landed cost around $21–25 — it **cannot** hold the $24–29 add-on price with any margin. It fits a later premium/limited garment, if Eric ever wants one, priced as a premium garment.

### 2.1 — Margin math (sell − base − shipping = gross margin; LS fee shown for honesty)

Slate §5.4 requires margin to clear **after** Lemon Squeezy's 5% + $0.50. Model prices: tee at **$26.99** (mid-band), hoodie at **$46.99**. S–XL, one front print, US.

**TEE at $26.99** (LS fee $1.85)

| Vendor / plan | Base | Shipping | Landed | Gross margin | After LS fee |
|---|---|---|---|---|---|
| Printful Free | $11.92 | $4.95 | $16.87 | $10.12 | **$8.27** |
| **Printful Growth** | $9.05 | $4.95 | $14.00 | $12.99 | **$11.14** |
| Printify Free | $10.98 | $4.45 | $15.43 | $11.56 | $9.71 |
| **Printify Premium** | $8.77 | $4.45 | $13.22 | $13.77 | **$11.92** |
| Gelato Free | $10.12 | $4.99 | $15.11 | $11.88 | $10.03 |
| Gelato+ (modeled) | ~$9.24 | $4.99 | ~$14.23 | ~$12.76 | ~$10.91 |
| CustomCat | $7.95 | ~$4.00 *unverified* | ~$11.95 | ~$15.04 | ~$13.19 *(low confidence)* |
| Apliiq | ~$15.50–19.50 | $5.49 | ~$21–25 | ~$2–6 | **fails the price band** |

At the band edges on Printful Growth: a tee at **$24.99** nets ≈ $8.95 after LS; at **$29** ≈ $13.28. The band works at every point in it.

**HOODIE (Gildan 18500) at $46.99** (LS fee $2.85)

| Vendor / plan | Base | Shipping | Landed | Gross margin | After LS fee |
|---|---|---|---|---|---|
| Printful Free | $22.19 | $8.79 | $30.98 | $16.01 | **$13.16** |
| **Printful Growth** | $15.55 | $8.79 | $24.34 | $22.65 | **$19.80** |
| Printify Free | $21.58 | $5.35 | $26.93 | $20.06 | $17.21 |
| **Printify Premium** | ~$17.27 | $5.35 | $22.62 | $24.37 | **$21.52** |
| Gelato Free | $21.59 | $7.24 | $28.83 | $18.16 | $15.31 |
| CustomCat | $14–18 | *unverified* | ~$20–24 | ~$23–27 | *(low confidence)* |

Read honestly: **Printify Premium beats Printful Growth by ~$0.80/tee and ~$1.70/hoodie.** That is the entire price of the consistency + branding + manual-order package — under two dollars a garment. At our volumes that is the right trade; §2's backup configuration exists precisely so the trade can be revisited with real order data instead of blog math. Note also the size trap: 2XL+ adds ~$2–4.50 to base cost at every vendor — extended sizes get a +$2–3 retail step (or the margin quietly evaporates on exactly the sizes a fire-service audience orders).

### 2.2 — Do the paid tiers pay for themselves?

| Plan | Fee | Saving per tee / hoodie | Break-even volume |
|---|---|---|---|
| Printful Growth | $24.99/mo (free at $12k/yr sales) | ~$3.90 / ~$6.64 | **~7 tees/mo, or ~4 hoodies/mo** |
| Printify Premium (annual) | $24.99/mo effective ($299/yr) | $2.21 / ~$4.31 | **~12 tees/mo, or ~6 hoodies/mo** |
| Printify Premium (monthly) | $39/mo | same | ~18 tees/mo — don't buy it monthly |
| Gelato+ (annual) | $19.99/mo | ~$0.88/tee (modeled — its apparel discount is shallow) | **~23+ tees/mo — worst break-even of the three** |
| CustomCat Pro | $30/mo | up to 40% (their claim) | Not computable from verified figures |
| Apliiq VIP | $39.99/mo | 20% | Irrelevant — base stack already fails the band |

**Rule for build:** start **Free** on Printful. The month shirt volume sustains ≥ ~7 tees (or equivalent mix), flip Growth — it pays for itself from that point and becomes free outright at $12k/yr in sales. Premium on the backup is bought **annually, only when the backup activates or volume justifies it**, never monthly.

---

## §3 — Garment picks

| Slot | Pick | Why / notes |
|---|---|---|
| **Tee (all lines)** | **Bella+Canvas 3001 Unisex Jersey Tee** | The industry benchmark for a reason: Airlume ring-spun, side-seamed, retail fit, tear-away label (rebadging-friendly), 44+ colors — per-track accent colors are actually available in it. Carried by Printful, Printify, Gelato, and CustomCat, so the garment survives any vendor switch. 4.2 oz — a quality tee, not a heavyweight work shirt; copy should sell it as what it is |
| **Tee — premium variant (later)** | Comfort Colors 1717 | Garment-dyed, heavier, broken-in feel with a loyal following; Printful base ~$16.85 free plan — prices above the add-on band, so it's a store-premium variant, not the add-on hero |
| **Hoodie** | **Gildan 18500 Heavy Blend Hooded Sweatshirt** | The station-weight standard: 8 oz 50/50, pouch pocket, S–5XL, every vendor carries it, and its base cost is what makes the $44–49 band work. Not a luxury garment — honest, durable, expected |
| **Hoodie — step-up variant (later)** | Bella+Canvas 3719 Sponge Fleece (Printful $28.50 free base) *or* Independent Trading Co. SS4500 (via Printify providers, ~$24 base range) | Softer, retail-weight feel for a $54–59 premium listing once the line has an audience; do not launch with it — it breaks the band at free-plan bases |
| **Crewneck sweatshirt** | **Gildan 18000 Heavy Blend Crewneck** | Same family as the 18500; Printful $17.50 free / $12.25 Growth — the cheapest quality garment in the line and a natural third form for every design |

One design system across all three garments (Slate §5.1): Desk core, Academy, EMT, per-track accents; tees first, hoodies/crewnecks as the second drop; sweatshirts ride the same artwork files.

---

## §4 — Build-time steps (when the shirt line's build opens — post-launch, per Slate §6)

**Eric opens (in his name/business, per standing practice — identity + payout details are his to enter):**
1. **Printful account** (business: The Prevention Desk) + billing method on file — orders can't auto-fulfill without it.
2. **Printify account** (backup; free tier is enough at open).
3. Nothing else. No paid tier at open (§2.2 rule), no Shopify/WooCommerce anything.

**The manager wires:**
4. In Printful: create the **manual order / API store**; build the three launch products (Desk core tee, Academy tee, EMT tee) from the approved design files; set the free branding (logo on packing slip + shipping label, custom packing-slip message with the support contact).
5. Mirror the same three products in Printify against the pinned US provider (designs uploaded, prices set, dormant).
6. Connect the LS `order_created` webhook flag → ops queue entry for shirt lines (design, size variant, ship-to) — the same queue the entitlement and JIT-voucher steps run on; write the per-order SOP: verify size/design against the LS order → place Printful manual order within one business day → confirm production → tracking to buyer from the order record → close on delivered. Defect flow: buyer photo → claim filed in Printful dashboard same day (Printful's cost, not ours).
7. Set the LS listings per Slate §5.2 Route A/B (post-purchase offer + package-page module); size chart + "printed to order — ships in about a week" copy on every listing (the delivery expectation is stated at the buy decision, proudly, per Slate §5.5); extended sizes priced +$2–3.
8. Re-pull every price in §1 from the live catalogs on build day and re-run §2.1 before listings go live.

**Sample-order plan (Eric-approved micro-spend, per Slate §4/§6):**
9. One sample of each launch tee (3) + one 18500 hoodie + one 18000 crewneck, in a middle size, shipped to Eric — approximate cost at free-plan bases ≈ 3 × ~$17 + ~$31 + ~$26 ≈ **$108 + tax** (estimate; exact at order time). Eric (or his designate) wears/washes them; the quality bar is a physical judgment, not a dashboard one. If any garment fails, that design does not list — the sample is the gate.
10. Optional second round: one Printify sample of the best-selling design from the pinned provider (~$15), so the backup is *proven*, not theoretical, before it's ever needed.

---

## §5 — Risks, named

1. **Price drift (certain, not hypothetical).** Printful raised apparel bases in Feb 2026 and Printify raised Premium the same month; none of these vendors lock catalog prices. Mitigation: re-pull at build (§4.8), re-check quarterly in the Keeper cycle, and keep retail headroom — the band's top ($29/$49) is the shock absorber.
2. **Quality variance (backup + third).** Printify's and Gelato's partner networks vary by facility and season; Gelato's seller record includes a documented holiday failure pattern. Mitigation: pinned provider + provider-specific samples on Printify; Gelato stays third.
3. **Delivery-time complaints (all POD).** Production (2–5 days) + transit means ~a week door-to-door; buyers anchored on Amazon will complain if the listing lets them expect otherwise. Mitigation: the made-to-order copy at the buy decision (§4.7) — stated as a feature ("printed for you when you order"), never buried.
4. **Wrong-size bleed (all POD).** No vendor covers buyer-error size returns, anywhere, at any plan. This is the classic POD margin leak the Slate §4 already flagged. Mitigation: size charts with garment measurements on every listing, fit notes ("retail fit — size up for a loose fit"), and a stated-at-purchase exchange policy (replacement at our cost price as a goodwill option) decided at build.
5. **Platform account risk.** A POD account can be flagged or frozen (artwork/IP auto-filters, billing disputes); a frozen primary with no warm backup stops the line. Mitigation: the mirrored Printify account (§4.5), design source files + order records kept in our own files, never only in a vendor dashboard. Trademark exposure is already controlled by Slate §5.3 (our marks only — no NFPA/ICC/NREMT marks, ever).
6. **2XL+ margin erosion.** Extended sizes cost $2–4.50 more at every vendor and this audience orders them. Mitigation: +$2–3 retail step on extended sizes (§4.7).
7. **The pack-in trap (minor, named so it isn't sleepwalked into).** Printful pack-ins carry a $25/month storage minimum — a fixed cost that makes no sense at launch volume. Pack-ins wait until volume covers them; the free packing-slip branding carries the brand until then.
8. **Single-data-point prices.** Several figures above rest on one secondary source each (flagged in §1). The §4.8 re-pull is not a formality — if a re-pulled base breaks §2.1's math, the recommendation re-opens before anything lists.

---

## Sources (read Oct 18, 2026)

- Printful catalog pricing, size grids, plan tiers (Free/Growth/Business), placement + label surcharges — PodVector Printful cost guides (May–Jul 2026 catalogs, crawled Oct 18, 2026); Printful catalog API read Sep 14, 2026 via BuiltByFoundry's 2026 cost breakdown ($11.92 BC3001, $4.95 US tee shipping, $2.49 label).
- Printful shipping rates + bulk/sample terms — StyleFactory Printful Pricing 2026 (updated Sep 2026); Printful Help Center, first-party: pack-ins ($0.50 pick fee, $25/mo storage minimum, 6″×8″ limit), custom packaging locations (Charlotte, Dallas US), white-label confirmation, manual order / API store setup, Printful API v2 order docs.
- Printful returns — Printful policy summaries (defective/misprinted/damaged/lost covered at Printful's cost; claims ≤ 30 days/4 weeks; buyer's-remorse excluded) + Printful's BBB response (Sep 23, 2026) confirming the standard in their own words.
- Printify pricing — Printify's own 2026 pricing guide via Printify blog (Gildan 5000 $8.80/$5.92 Premium; BC3001 $10.98/$8.77 Premium; US shirt shipping $3.50–5.00); Premium plan price ($39/mo monthly since Feb 17, 2026; $24.99/mo annual) via eCommerceCEO 2026 review + multiple Oct-2026-crawled reviews; Printify Help Center, first-party: free reprint/refund for damage/manufacturing error within 30 days, photo required, wrong size/color never covered.
- Head-to-head margins + plan break-evens — DollarDraftPro, "Printify vs Printful vs Gelato (2026)" (published ~Oct 9, 2026): free-plan landed costs (BC3001: Printify $10.98+$4.45 · Printful $12.95+$4.69 · Gelato $10.12+$4.99; 18500: Printify $21.58+$5.35 · Printful $22.63+$8.49) and break-even table (Printify Premium 18 tees/mo monthly-billed, 12 annual; Printful Growth 7; Gelato+ 28).
- Gelato — Gelato+ pricing ($29.99/mo, $19.99/mo annual; up to 35% yr-1 → ~25%) via Shopify App Store listing + ecommerce-platforms.com 2026 pricing article; hoodie/tee spot prices via ChrisMJackson Gelato review (Oct 2026) and apparelhub.ai hoodie comparison (Gelato 18500 $21.59); policies + failure-pattern evidence via Gelato Support troubleshooting article and Shopify App Store reviews (4.8★ overall; 1-star operational complaints quoted).
- CustomCat — BC3001 $7.95 comparison via PodVector; hoodie $14–18 range via MEGA hoodie guide (Sep 2026); Pro plan $30/mo / $300/yr, up to 40% off, via Shopify App Store listing; seller sentiment via Shopify reviews (4.3★). **Shipping rates and exact hoodie catalog prices UNVERIFIED — CustomCat's own pricing pages did not surface figures in this pass.**
- Apliiq — first-party help center dropship price list (digital print $7.49, embroidery from $10 + $11 digitization, labels/pockets/liners priced per service); blank ranges ($7–12 tees, $20–30 hoodies) + shipping from $5.49 via BootstrappingEcommerce + DoDropshipping 2026 reviews; VIP $39.99/mo via Shopify App Store listing (one secondary source said $29.99 — conflict noted, app-store figure used); LA + Philadelphia fulfillment, 2–5-day DTG / 7–10-day branded production.
- Spreadshop model — Spreadshop Help Center, first-party (fixed base price incl. one print area; seller sets margin; Spreadshop runs shop, fulfillment, and customer service).

*Nothing in this file opens an account, places an order, or commits a dollar. The decisions it asks for are Eric's, at build time, per §4.*
