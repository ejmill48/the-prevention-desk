# FORENSIC SWEEP — LANE 3: LINKS
**The Prevention Desk · Audit date: Mon Oct 19, 2026 (~13:55–14:15 PDT) · Repo HEAD 95a486d · Live target: https://the-prevention-desk.vercel.app (brief: deployment dpl_Hdb99GKcWid4mM8ps9rhjnW5NmYb, DEV backend, LS test mode)**
**Fences honored: audit only — no fixes, no commits, no deploys, no repo writes (this file is the deliverable), no form submissions, no accounts created, no purchase completed. Scratch in /tmp/lane3.**

---

## HEADLINE — READ FIRST

**The live site, as served during this audit, is behind a password gate.** Every customer route returns **401 with a gate page** ("Still in training — the Station opens soon", form action `/api/gate`, `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`). Source (`webapp/proxy.ts`, untracked in the working tree) states this is intentional — *"Site-wide password gate — gated soft launch (Eric's ruling, Oct 19, 2026)"*, kill switch `GATE_ENABLED=0`, exemptions `/.well-known/*` and `/api/gate`. A gated-launch lane was editing concurrently per the brief, so the live alias may have moved past the briefed deployment. **Coordinator must confirm the briefed deployment was meant to be gated.** If it was not, this is an S1 outage of every door; if it was, treat L3-GATE-01 as deployment-state context and the rest of this file (source-level + gate-independent checks) as the link audit proper.

Consequence for method: the live crawl was seeded from (a) one stale edge-cache 200 of `/` + `/sitemap.xml` captured at audit start (Age: 1352, `X-Vercel-Cache: HIT`) before gate responses dominated, and (b) the full source of all three surfaces. Every live route was still probed individually (results below). All destination/fragment/parity verdicts are from source + the cached live homepage, and are exactly what will serve the moment the gate drops or a gate cookie is presented.

---

## COVERAGE & METHOD

| Surface | Source corpus | Hrefs extracted | Internal targets checked | Live probing |
|---|---|---|---|---|
| Webapp (Next.js) | `webapp/app/**/*.tsx` (69 routes incl. dynamic expansions), `webapp/components/*.tsx`, `webapp/lib/*.ts(x)` | 508 href occurrences · 124 unique literals/templates | All static literals validated against the route table; template hrefs expanded per cert (ff1, emt, ff2, fi1, fi2, cfi) | 67 routes probed individually with curl (status, no-follow + follow) |
| Static site | `files/site/*.html` — 56 files | 2,673 `<a href>` · 165 unique | 2,544 internal checked (query strings + fragments resolved against files + element ids) | Same paths exist on webapp only where routes coincide; static surface audited at source + spot-verified via webapp equivalents |
| App | `files/app/*.html` — 12 files | 403 `<a href>` · 79 unique | 363 internal checked; 55 root-relative hrefs mapped to webapp routes | `/app`, `/app/`, `/app/index.html`, `/app/pricing.html`, `/app/help-now.html`, `/app/library.html` probed live |
| Checkout (LS) | `webapp/lib/checkout.ts` + LS API via connector (test mode) | Form + 29 variants on store | 5 constructed URLs GET-checked | 5/5 → 200 test-mode carts |
| External | All surfaces deduplicated | 42 unique URLs | — | 42/42 live-verified (see §8) |

Fragment verification was programmatic: every `#fragment` and `path#fragment` href was checked against the `id` attributes of its target file (static/app) or the rendering component's id set (webapp, including data-driven ids rendered via `id={s.id}`).

---

## FINDINGS TABLE

Severity: S1 = money-path or primary-door dead/wrong · S2 = named door dead or lands wrong · S3 = secondary/fragment/parity defect · S4 = nit/observation.

| ID | Sev | Page + label | Observed (status/chain) | Expected vs actual | Proposed cure (not implemented) |
|---|---|---|---|---|---|
| L3-GATE-01 | **S1** (deployment-state) | ALL live routes, all surfaces — every door | 64 of 67 probed routes → **401 gate page** (no links, password form only). `/app/` → 308 → `/app` → 401. `/sitemap.xml`, `/robots.txt` → 401. Exempt/working: `/.well-known/assetlinks.json` 200 (`[]`), `/favicon.ico` 200. First fetch of `/` + sitemap returned a stale edge-cache 200, then 401 consistently across two Vercel POPs (iad1, cle1) | Expected (per brief): open DEV preview, LS test mode. Actual: password wall in front of every link, incl. money path and Help Now | Coordinator confirms gate intent for this deployment; if the preview should be open, `GATE_ENABLED=0` (documented kill switch) and re-run this lane live |
| L3-APP-BYOB-01 | **S2** | `files/app/help.html` — sticky mobile CTA **"Build your own ↓"** | `href="#byob"`; **no element with `id="byob"` exists in help.html** (the only id in the file is `main-content`). The BYOB section lives in `pricing.html` (`id="byob"`, `byob-count`, `byob-buy`…). Click = dead anchor, no movement | Expected: land on the Build-Your-Own bundle picker. Actual: nowhere | Point the help.html CTA at `pricing.html#byob` |
| L3-KIDS-01 | S3 | Site `index.html`, app `index.html`, webapp `app/page.tsx:592` — door **"🧒 Kids Corner"** | → `start-here.html` / `/start-here`, **top of page**. The Kids Corner card sits mid-page on start-here with **no id/anchor on any surface** (start-here carries only `id="main-content"`) | Expected: Division/Kids surface — lands on the correct surface (Start Here *is* the Division shelf, and profession.html labels the same target correctly as "The Fire Prevention Division — Start Here"), but not on the named Kids Corner section | Add `id="kids-corner"` to the card on all three start-here surfaces; link the doors to `start-here#kids-corner` |
| L3-BUYFLOW-01 | S3 | Static `files/site/buy.html` — final CTA **"Create your free account — $…"** (buy.html line 39, the page's only purchase action) | `href="/signup?next=%2Fproducts"`. The `?item=<slug>` the visitor arrived with (26 distinct items in use) is **dropped**; post-signup landing is generic `/products` | Expected: chosen packet carried through signup to its checkout/desk. Actual: buyer must re-find the packet | Carry the slug through (e.g. `next` to the item's cert desk or a products anchor per item) |
| L3-APP-CORNER-01 | S3 | App footer (modal set, 8 pages) — **"First responder mental health resources — Mental Health Corner →"** | → `help-now.html` (the crisis page). Same label on site → `wellbeing.html` (hub); on webapp → `/profession/wellbeing` (hub). **The app has no wellbeing hub page at all** | Expected: hub page the label names. Actual: straight to Help Now crisis page | Relabel the app footer door "Help Now →", or add an app wellbeing hub and point the door at it |
| L3-SITE-NAVDRIFT-01 | S3 | Site header nav — 13 pages: `buy, cfi, contact, emt, ff1, ff2, fi1, fi2, help, kit-ff1, kit-fi2, qotd, qotd-archive` | These pages' headers **omit "Help & Contact"** while their own footers include `help.html` (header/footer disagree on the same page; all 6 cert desks + both kit pages + buy are in the set). Separately `flashcards, profile, study-plan` headers omit "Code Calculators" | Expected: one header set site-wide (modal set = 36 pages). Actual: 5 distinct header sets across 56 pages | Regenerate site chrome from a single template |
| L3-SITE-SAMPLEFOOT-01 | S3 | Site `sample-pack.html` (First-Due Samples landing) footer | Footer omits `glossary.html`, **`help-now.html`**, `inspector-career.html`, `updates.html` vs the modal footer (36 pages) — the Help Now Corner door is missing on a top-of-funnel public page (its header also carries 3 extra doors no other page has) | Expected: modal footer incl. Help Now. Actual: no Corner door in footer | Single footer template (same cure as L3-SITE-NAVDRIFT-01) |
| L3-APP-FOOTDRIFT-01 | S3 | App `help.html`, `profile.html`, `qotd-archive.html` footers | Omit **`/legal` ("Privacy & Terms")** and `help.html` vs the modal app footer (8 pages) — no legal door in the footer of the app's Help and Profile pages | Expected: modal footer. Actual: legal door absent | Single app footer template |
| L3-PARITY-01 | S3 | Header-nav sets, cross-surface | Webapp tabs: Products · Profession · Lab · Daily Size-Up · Library · Profile + **9 cert doors** (grouped). Site nav: Home · Products · First-Due Samples · Membership · Play & Practice · Code Calculators · FAQ · About · Contact · Help & Contact — **no Lab, no Daily Size-Up, no cert doors in nav**. App nav: Home · Pricing · Demo · Library · Departments · Profile — **no Help/Corner door in header** (footer only). Site header also carries **three help-intent doors at once** (FAQ + Contact + Help & Contact) where webapp folds all three into `/help` (redirects verified §5) | Expected: an agreed canonical door set per surface role. Actual: three different answers to "what's in the nav", incl. triplicated help doors on site | Adopt one canonical nav spec per surface; fold site's FAQ/Contact header doors into Help & Contact (their pages can stay) |
| L3-TEL-EXTRA-01 | S4 | Help Now surfaces, all 3 surfaces — `sms:838255` (Veterans Crisis Line text) | Present alongside the charter numbers on site `help-now/wellbeing`, app `help-now`, webapp `wellbeing` + `wellbeing/help-now`. Digits are the real VCL shortcode and the pairing with `tel:988` "then press 1" is correct — but 838255 is **not one of the five charter values** in the lane brief (988, 741741, 1-888-731-3473, (206) 459-3020, 1-800-662-4357) | Expected: charter set only, unless 838255 is charter-approved. Actual: one extra number, correct but unlisted | Coordinator confirms 838255 is approved; if yes, add it to the charter list and close this |
| L3-LS-ROOT-01 | S4 | Lemon Squeezy store root `https://thepreventiondesk.lemonsqueezy.com/` | **403** (storefront not published). Buy links bypass the root directly to `/checkout/buy/<uuid>` and work (§7) — observation only, no buyer path touches the root | Expected: n/a — noting so nobody "fixes" working buy links chasing the root 403 | None; optionally publish the LS storefront page at launch |
| L3-OGPARK-01 | S4 | Canonical / OG / JSON-LD / sitemap URLs → `https://thepreventiondesk.com/…` | Production domain currently **200-redirects to `https://thepreventiondesk-com.l.ink/` — title "A Brand New Domain!"** (parked/placeholder, verified for `/` and `www`). This is the allowed canonical/OG class (§3) and expected pre-DNS-cutover, but every canonical/OG/sitemap URL resolves to the parked page until DNS moves | Expected: parked until cutover (known launch state). Actual: same | Re-verify canonical/OG resolution at DNS cutover; no code change |
| L3-EXT-HYGIENE-01 | S4 | External anchors, all surfaces | Same-tab is the near-universal pattern: site+app 65 external anchors, only 1 with `target` (the WSP skill-sheet PDF, `target="_blank" rel="noopener"` — correct); webapp 43 external `<a>`, 1 with `target`. **No `target=_blank` without `rel=noopener` anywhere** | Expected: no opener vulnerability. Actual: clean; pattern noted for the record | None |

**Counts: S1 = 1 · S2 = 1 · S3 = 7 · S4 = 4 · Total findings = 13.**

---

## §1 · LIVE ROUTE TABLE (webapp, probed Oct 19 ~14:00 PDT)

All 67 probed paths returned the **401 gate page** unless noted. Redirect routes are the exception — they execute in front of the gate (§5).

| Class | Paths | Live result |
|---|---|---|
| Storefront/public | `/` `/products` `/help` `/officers` `/calculators` `/legal` `/one-pager` `/seat-assignment` `/kit/ff1` `/kit/fi2` `/departments` `/start-here` `/library` `/lab` `/qotd` `/qotd/archive` `/practicals` | 401 gate |
| Cert desks | `/cert/ff1` `/cert/emt` `/cert/ff2` `/cert/fi1` `/cert/fi2` `/cert/cfi` `/cert/hazmat-awareness` `/cert/hazmat-awareness/practicals` `/cert/hazmat-awareness/test-day` `/cert/hazmat-awareness/erg-drill` `/cert/hazmat-operations` `/cert/driver-operator` | 401 gate |
| Practice | `/practice/ff1` `/practice/emt` `/practice/ff2` `/practice/fi1` `/practice/fi2` `/practice/cfi` `/practice/ff1/sim` `/practice/ff1/system` `/practice/fi2/sim` | 401 gate |
| Profession/Corner | `/profession` `/profession/success` `…/hiring-road` `…/interviews` `…/resume` `…/watch-outs` `…/inspector-career` `/profession/wellbeing` `/profession/wellbeing/help-now` `/profession/wellbeing/resources` | 401 gate |
| Account | `/login` `/signup` `/forgot-password` `/reset-password` `/profile` `/account-deleted` `/auth/confirm` | 401 gate |
| App shell | `/app` `/app/index.html` `/app/pricing.html` `/app/help-now.html` `/app/library.html` | 401 gate |
| App shell root | `/app/` | **308 → /app** → 401 gate (chain correct; matches preview-deploy record "/app/ (308→200)" pre-gate) |
| Crawler files | `/sitemap.xml` `/robots.txt` | 401 gate (both were 200 in the first, cache-served fetch) |
| Exempt | `/.well-known/assetlinks.json` | **200** (`[]`) — by design (Play asset links) |
| Exempt (matcher) | `/favicon.ico` | **200** |
| Not exempt | `/og-image.png` | 401 gate (static asset behind gate — harmless while gated; OG scrapers also can't fetch it until gate drops) |
| Control probe | `/nonexistent-lane3-probe` | 401 gate (gate masks 404s — a dead route and a gated route are indistinguishable live right now; another reason the source-level pass below matters) |

Cached-200 evidence captured at audit start (homepage): href census of the served homepage — 110 href attributes incl. `/products`×7, `/cert/ff1`×7, `/signup`×4, `/app` + `/app/`×3 each, `/products#samples`, `/products#plus`, `/products#byob`, `/products#crew`, `/#tutor-demo`, `#tracks`, `#start`, `mailto:HereToHelp@thepreventiondesk.com`×1 — all targets exist in the route table / products-page id set (see §4).

## §2 · STATIC SITE (source audit, 56 files, 2,673 hrefs)

- **Broken internal file targets: ZERO.** All 2,544 internal hrefs (query strings stripped, `../app/…` cross-surface paths resolved against the repo layout) land on existing files. Every `buy.html?item=<slug>` (26 distinct items incl. `byob-*` template) resolves to a key in buy.html's own ITEMS catalog (33 keys) — no orphan item links.
- **Broken fragments: ZERO** (programmatic id check, all files).
- Cross-surface doors from cert pages — `../app/tutor.html` ("Ask the Desk →") and `../app/library.html` ("the free tips library") — both targets exist in `files/app/`.
- Root-relative door: `buy.html` → `/signup?next=%2Fproducts` — valid webapp route (see L3-BUYFLOW-01 for the item-drop defect).
- Placeholder scan: `href="#"` "Open the autopsy →" in `profile.html` is JS-wired (`data-autopsy-open` + `preventDefault`) — not a dead link. `href=""` occurrences in `index.html`/`profile.html` are inside JS template strings that build anchors at runtime — not rendered anchors.

## §3 · PARKED-DOMAIN / ABSOLUTE-URL CENSUS (check 3)

- **`<a href>` to `https://thepreventiondesk.com…`: ZERO on all three surfaces.** L3-01's claimed cure to root-relative is **verified in source**: every customer-facing anchor is relative, root-relative, or `mailto:`.
- Remaining prod-domain strings, all in the allowed classes: OG/Twitter meta (`og-image.png`, 48 site + 11 app occurrences), JSON-LD `sameAs` (cert pages), site `sitemap` `<loc>` values, webapp `metadataBase` (`webapp/app/layout.tsx`) + sitemap ORIGIN (`webapp/app/sitemap.ts` — 39 URLs: 20 static + 12 cert/practice + 7 hazmat/practicals).
- **`vercel.app` self-references in customer HTML/TSX: ZERO** (the only vercel.app strings anywhere are in internal docs, not served markup).
- **Localhost/staging strays: ZERO links.** The single `localhost` string in the webapp is a code comment in `layout.tsx` explaining why `metadataBase` must be the production origin.
- Caveat filed as L3-OGPARK-01: the allowed canonical/OG/sitemap URLs currently resolve to the parked l.ink page because DNS hasn't cut over (verified: `https://thepreventiondesk.com/` → 200 at `thepreventiondesk-com.l.ink`, title "A Brand New Domain!"; `www` same).

## §4 · WEBAPP SOURCE LINK AUDIT (508 hrefs, 69 routes)

- Every static literal href was validated against the route table built from `webapp/app/**/page.tsx`. **Only out-of-table targets: `/app/` and `/app/departments.html`** — the mounted app shell (deployment record: app view baked under `/app/`), i.e. correct by construction; live they 308/401 per the gate state (§1).
- Template hrefs (`/cert/${slug}`, `/practice/${cert}/system`, mission-slot routes `/qotd`, `/practice/${cert}`, `/practice/fi2/sim`, `/profile`) expand only to real routes for the six cert slugs.
- Fragment links (29): all targets exist — `/products#samples`, `/products#plus`, `/products#byob`, `/products#crew`, `/products#first-readers` (ids in products page), `/profile#ask-the-desk`, `/profile#miss-deck`, `/#tracks`, `/#tutor-demo`, `#start`, `#tracks`, `#qotd`, `#miss-deck`, `#edition-tab`, `#examDate`. `/lab#lab-do` (from the Driver/Operator desk) resolves: `webapp/app/lab/page.tsx` renders section ids from data (`id={s.id}`, activity id `lab-do`) — **not** a defect.
- Header/footer components: `ChromeNav.tsx` (tabs + grouped cert doors, `aria-current` handling), `HeaderCompact.tsx`, `FooterChrome.tsx` (products/profession/officers/crew/calculators/library/profile/legal + 9 cert doors), layout footer (mailto + `/help` + Corner pair). Corner routes deliberately suppress commerce chrome (layout comment, Sweep #2 L6-01) — the app `help-now.html` empty nav and site Corner pages' minimal nav are the same intentional pattern on the other surfaces, **not** drift findings.

## §5 · REDIRECT ROUTES (check 5) — ALL CORRECT

Defined in `webapp/next.config.ts` (`permanent: false` / 307, deliberate so a future real FAQ/PLUS page can reclaim the name). Live-verified in front of the gate:

| Route | Live chain | Verdict |
|---|---|---|
| `/faq` | 307 → `/help` → 401 gate | Destination correct |
| `/support` | 307 → `/help` → 401 gate | Destination correct |
| `/contact` | 307 → `/help` → 401 gate | Destination correct |
| `/buy` | 307 → `/products` → 401 gate | Destination correct |
| `/plus` | 307 → `/products#plus` → 401 gate (Location header carries the fragment; `id="plus"` exists on /products) | Destination correct |

(Supersedes the older preview note "/plus is 404 by design" — the redirect now exists and works.)

## §6 · MAILTO / TEL / SMS (check 4) — DIGIT-EXACT

- **mailto: 90 occurrences across surfaces — every one is `HereToHelp@thepreventiondesk.com`**, spelled exactly (site 62 incl. 4 with `?subject=Request%3A…`, app 15, webapp 13). **No personal addresses anywhere** (no gmail/msn/boeing strings in any href).
- **Charter crisis values — verified digit-exact wherever they appear, on all surfaces that carry them:**
  `tel:988` ✓ · `sms:741741` ("HOME to 741741") ✓ · `tel:+18887313473` = 1-888-731-3473 (Fire/EMS Helpline) ✓ · `tel:+12064593020` = (206) 459-3020 (Safe Call Now) ✓ · `tel:+18006624357` = 1-800-662-4357 (SAMHSA) ✓.
- One extra beyond the charter set: `sms:838255` — see L3-TEL-EXTRA-01.
- Display-vs-href check: Help Now pages print the same digits they link (e.g. webapp `help-now/page.tsx`: "(206) 459-3020" ↔ `tel:+12064593020`).

## §7 · CHECKOUT-LINK FORM (check 7) — L5-01 CURE VERIFIED LIVE

- Construction (`webapp/lib/checkout.ts:107`): `` `https://${storeSlug}.lemonsqueezy.com/checkout/buy/${variantUuid}` `` — store-subdomain + UUID form exactly as cured; returns `null` (honest "checkout opens at launch" note state) if slug/UUID missing — never a dead URL. Config: `NEXT_PUBLIC_LS_STORE_SLUG=thepreventiondesk` + `NEXT_PUBLIC_LS_VARIANT_UUIDS` (29 slug→UUID entries, per Preview Deploy record).
- BuyButton state machine: signed-out buyers never see a live checkout anchor ("account" state → `/signup?next=…`); only configured + signed-in renders the LS anchor. Static/app surfaces never construct LS URLs — they route via `buy.html?item=` → signup door (see L3-BUYFLOW-01).
- **Spot-check (GET only, no purchase): 5 of 5 sampled variant UUIDs** pulled from the LS API (test mode; store id 500541, slug `thepreventiondesk`, `meta.test_mode: true`) **→ 200 on a live test cart** (`/checkout/cart/<cart-id>`):
  $59 variant `9c19f2b2…` ✓ · $99 `5627129d…` ✓ · $69 `d255384e…` ✓ · $135 `d4aea3a5…` ✓ · $499 All-Access `902db140…` ✓.
- Controls: bogus UUID → 404; **old numeric-id form → 404** (confirms the L5-01 defect class is real and the UUID form is the correct one). Store root → 403 (L3-LS-ROOT-01).

## §8 · EXTERNAL LINKS (check 8) — 42/42 LIVE

42 unique external URLs across all surfaces (ICC/NFPA/NREMT/Pearson VUE/IFSTA/USFA/FEMA/WSP/Amazon ISBN searches + Corner resources). Method: curl GET with redirects (39 → 200), 1 retry (iaffrecoverycenter.com → 200), and 2 text-fetch verifications where curl was bot-walled:

| URL | Curl | Verified as |
|---|---|---|
| `https://www.cdc.gov/niosh/fire/` | 403 (bot wall) | Live — "Fire Fighter Fatality Investigation and Prevention Program Reports · CDC" (correct target content) |
| `https://www.wsp.wa.gov/fire-training-academy` | 000 (conn. blocked) | Live — "Fire Training Academy — Washington State Patrol" (correct target content) |

No parked pages, no redirect loops, no dead ends among externals. Redirects that do occur land on the same organization's current page (e.g. `firepreventionweek.org` → `nfpa.org/events/fire-prevention-week`; `everyonegoeshome.com` → `firehero.org/…until-everyone-goes-home`). Label↔destination spot checks pass (ICC shop FI-II book link lands on the FI-II product page; Amazon links are ISBN/title searches matching the cited editions; `pearsonvue.com/icc` ×3 and `/nremt` ×1 match their scheduling labels). Hygiene: L3-EXT-HYGIENE-01.

## §9 · LABEL ↔ DESTINATION SWEEP (check 2, programmatic)

Every site+app anchor whose label names a cert (Inspector I/II, FF-I/II, EMT, CFI, HazMat Aw/Ops, Driver/Operator) was matched against its target file, and webapp homepage/cert doors likewise. **True swaps: ZERO.** Four automated hits were reviewed by hand and are all correct multi-desk track cards (e.g. site index "FF-I & FF-II — keyed to NFPA 1010" → `ff1.html` entry desk; "NFPA CFI · ICC FI-I & FI-II" → `cfi.html`). The FI-II desk's own prerequisite door correctly routes *back* to FI-I in words and target ("Start at the Inspector I desk →" → `/cert/fi1`). Residual label issues are L3-KIDS-01, L3-APP-CORNER-01 only.

## §10 · HEADER/FOOTER PARITY (check 6)

Modal sets and all deviations are itemized in L3-PARITY-01, L3-SITE-NAVDRIFT-01, L3-SITE-SAMPLEFOOT-01, L3-APP-FOOTDRIFT-01. Census behind them: site = 5 distinct header sets + 5 distinct footer sets across 56 pages; app = 2 header sets (help-now intentionally bare) + 3 footer sets across 12 pages; webapp = single component chrome (no drift possible) with Corner suppression by design. Footer link sets by surface — webapp: mailto, Help, Corner pair, Products, Profession, Officers, Crew, Calculators, Library, Profile, Legal, 9 cert doors · site: Contact, Join the Desk List, Legal, Glossary, Code Watch, Inspector Careers, mailto, Wellbeing, Help Now · app: Pricing & Refunds, Library, Departments, mailto, Help, Legal (root-relative), Help Now. Named cross-surface gaps: site footer has Glossary/Code Watch/Inspector Careers doors the webapp footer lacks; webapp footer has cert doors + Officers/Crew the site footer lacks; app footer has no Wellbeing hub door (L3-APP-CORNER-01).

---

## TWO-FIND DISCIPLINE (addendum, Eric Oct 19) — per area: THE TOP THING + THE WHY-IS-THIS-HERE ITEM

These are judgments, not findings; where one duplicates a finding above, the finding ID is cross-referenced and this section adds nothing new to the counts.

### 1 · Header-nav
- **TOP THING:** Webapp `ChromeNav`'s grouped cert doors — 9 desks in 4 labeled groups (Firefighter / Fire Inspector / EMT / HazMat) with `aria-current` state, one tap from any page to any desk. It's the only nav on any surface that mirrors the catalog's own structure.
- **WHY-IS-THIS-HERE:** Site header's triple help doors — **FAQ + Contact + Help & Contact side by side** in one nav (→ L3-PARITY-01). Three doors, one intent; the webapp already proved the fold works (`/faq` `/support` `/contact` all 307 → `/help`, §5).

### 2 · Footer
- **TOP THING:** The Corner footer pair on webapp + site — *"First responder mental health resources — Mental Health Corner →" · "Help Now →"* in **every** footer, one tap, never behind a sale. The trust door is given the same chrome as the money doors.
- **WHY-IS-THIS-HERE:** App footer's **"Members, Glossary & FAQ"** door → `library.html`. One link promising three different destinations; a member hunting the glossary or the FAQ lands in the library and has to guess again. Split it or rename it to what library.html actually is.

### 3 · Cert desks
- **TOP THING:** The FI-II desk's prerequisite door — *"Start at the Inspector I desk →"* (`/cert/fi1`, with the path note explaining Exam 66 comes first). A link that deliberately sends a buyer *away* from the $99 desk to the right first purchase is the single most trust-bearing link in the catalog.
- **WHY-IS-THIS-HERE:** Triplicated buy doors on static cert pages — e.g. `cfi.html` carries the **same** `buy.html?item=cfi-guide` anchor **3 times** (plus ×2–3 for the system and PLUS), counting the JS-injected "Fix '+weak+': get the … Guide" block. One clear buy door per packet per page would do; the repetition reads as pressure, which is off-brand for this Desk.

### 4 · Products / money links
- **TOP THING:** Webapp `BuyButton`'s three-state honesty — checkout anchor only when configured **and** signed in; "Create your free account" state for signed-out; an explicit "checkout opens at launch" note instead of a fake button when unconfigured. Verified live at the LS end (§7): the URLs it builds land on real test carts, 5/5.
- **WHY-IS-THIS-HERE:** Static `buy.html`'s final CTA discarding the visitor's chosen `?item=` at the signup door (→ L3-BUYFLOW-01). After 26 product doors all carefully carrying an item slug, the last link in the chain throws it away.

### 5 · Help / contact
- **TOP THING:** One email door, everywhere, identical — `mailto:HereToHelp@thepreventiondesk.com`, 90 occurrences, zero variants, zero personal addresses (§6). Boring in exactly the way a help door should be.
- **WHY-IS-THIS-HERE:** Static `contact.html` as a standalone page. Its whole job (mailto + pointers to help) is duplicated by `help.html`, and the webapp has already retired the name (`/contact` → `/help`). It survives on the static surface as a third help page for a visitor to land on from search and wonder which one is real.

### 6 · Corner links
- **TOP THING:** Crisis numbers as **tap-to-call/tap-to-text links with digit-exact hrefs** (`tel:988`, `sms:741741`, `tel:+12064593020`…) and print-identical display text, on all three surfaces (§6). On the worst day of a visitor's life, these are the links that matter most, and they're the most carefully made links in the codebase.
- **WHY-IS-THIS-HERE:** Honestly close to none — the one real offender is already a finding (app footer's hub-labeled door landing on the crisis page, → L3-APP-CORNER-01). Beyond that: **none.** The Corner link set is tight, correctly labeled, and carries no sales doors.

### 7 · App doors
- **TOP THING:** Webapp → app cross-doors that resolve to real app files — homepage *"🎮 Play & Practice"* and *"📱 Get the App"* → `/app/`, and officers' *"Read the sample Tailboard Talk"* → `/app/departments.html`. The two products hand visitors to each other at exactly the moments of intent.
- **WHY-IS-THIS-HERE:** `files/app/demo.html`'s **three identical "Join free" → `/signup` anchors on one page**. One page, one door, said three times — the third repetition earns nothing the second didn't.

---

## IDEAS (not findings)

Backlog-format improvement ideas from this lane. **These are NOT findings, carry no severity, and were not counted above.** One line each + proposed owner.

| # | Idea | Proposed owner |
|---|---|---|
| I-1 | Add a link-integrity CI check (internal targets + fragments + redirect table) to the bake pipeline so nav/footer drift like L3-SITE-NAVDRIFT-01 fails the build instead of a forensic sweep | Platform & Ops |
| I-2 | Give every static/app page a `<link rel="canonical">` to its production URL (today only 1 site file carries one) so the parked-domain period doesn't splinter indexing at cutover | Platform & Ops |
| I-3 | Deep-link the app shell: `/app/` doors from webapp cert desks could land on the matching app deck (`/app/index.html` with a deck param) instead of the app home | App lead |
| I-4 | Print a tiny "links checked" date in the site footer build stamp so future sweeps can diff chrome generations at a glance | Platform & Ops |
| I-5 | Turn the §5 redirect table into a shareable "old bookmark" test in the launch tap-through pack (alumni/recruiting links will circulate the short names) | QA |
| I-6 | Add `rel="noopener"` pre-emptively via a lint rule for any future `target="_blank"`, keeping §8's clean record automatic | Platform & Ops |
| I-7 | After DNS cutover, schedule a one-time re-crawl of canonical/OG/sitemap URLs against the production domain to close L3-OGPARK-01 by observation | QA |
| I-8 | Consider a "You picked: <packet>" confirmation line on `/products` when arriving via buy.html, softening L3-BUYFLOW-01 even before the deep-link cure lands | Sales & Marketing |
| I-9 | Publish the LS storefront page (root currently 403) as a branded all-products shelf once the store exits review — a second, LS-hosted door for email campaigns | Sales & Marketing |
| I-10 | Give the Daily Size-Up an archive door in the site nav (webapp has `/qotd` + `/qotd/archive`; the static surface's QOTD pages are reachable only in-body) | Design |

*— End of Lane 3 evidence file.*
