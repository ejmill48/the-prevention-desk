# RR-F-ARCH — Fresh-Eyes Site Architecture Review (New Site Architect, no prior involvement)

**Subject:** The Prevention Desk, bake `c48c94f` — baked views at `~/workspace/tmp-build/views/`, webapp source at `webapp/`, static source at `files/site/`.
**Method:** Cold structural read only. Inventoried every file/route, extracted nav/header/footer from the baked pages, computed inbound-link counts across all 46 static pages, diffed the three tier copies, read the webapp route tree + `lib/certs.ts` + `lib/products.ts` + `layout.tsx` + `sitemap.ts`, and walked the three assigned flows tap-by-tap. No product files were edited.

---

## (1) PLAIN VERDICT

# IT DOESN'T

**The architecture does not hold — because there is no single architecture. There are three complete, competing full-stack experiences (a 46-page static site baked in three tier copies, a 15-page installable app, and a 32-route Next.js webapp), each with its own home page, its own catalog page, its own profile page, its own account story, and its own vocabulary — and no surface is subordinate to any other.** A stranger cannot tell which one is "the site," a member cannot tell where their account lives, and a returning buyer cannot find a Library on two of the three surfaces because it doesn't exist as a place. Inside the webapp alone there is a genuinely sound, scalable core (a cert registry driving templated desk/practice/product routes) — but it covers only ~60% of the content the static site promises, it models only 6 of the 9 desks the nav advertises, and nothing in the artifacts reconciles the three surfaces into one system. Every growth event on the roadmap (HazMat desks filling in, a CFI re-base, more certs, department tooling) lands in three places, in three shapes, by hand.

Reasons, in one breath: three identity models (S1-2), tier baked as three sites instead of one state (S1-3), a cutover target that silently deletes a third of the findable pages (S2-4), no addressable Library (S2-5), the app's core study door misnamed "Tests" and pointing at a QA runner (S2-6), and a navigation/certbar replicated as literal markup in 52 source files × 3 baked copies (S3-11).

---

## (2) THE MAP — what actually exists

### Surface A — Static site (`files/site/` → baked `views/{visitor,member,plus}/`)
- **46 HTML pages**, flat URLs, `.html` suffix. Inventory: home, `products`, `buy`, `sample-pack`, `members`, `games` ("Play & Practice"), `flashcards`, `timed-test`, `qotd` + `qotd-archive`, `calculators`, `glossary`, `faq`, `about`, `contact`, `legal`, `updates`, `advice`, `app` (app-marketing landing), `profile`, `one-pager`, `posters`, `study-plan`, `success` (= career hub, not checkout), 6 cert desks (`ff1 ff2 fi1 fi2 cfi emt`), 3 in-development desks (`driver-operator hazmat-awareness hazmat-operations`), 2 kits (`kit-ff1 kit-fi2`), Profession cluster at root level (`profession success hiring-road interviews resume watch-outs inspector-career wellbeing help-now mh-resources officers`).
- **The same 46 pages are baked three times** — `visitor/`, `member/`, `plus/` (138 files) — plus a root picker page ("See It Three Ways"). Measured similarity between tier copies: **0.97–0.99 line-identical** (index, ff1, legal, wellbeing sampled); the difference is driven by `view.js`. Tier is a *view state* rendered as three *sites*.
- Navigation is **three stacked layers on every page**: a 9-link top nav (Home · Products · Free Sample Pack · Members · Play & Practice · Code Calculators · FAQ · About · Contact), a 5-tab bar (🛒 Products · 🧭 The Profession · ❓ Question of the Day · 📱 Get the App · 👤 My Profile), and a certbar (4 track groups, 9 cert links) — **≈23 nav links above the H1** — plus a 4-item mobile bottom nav (`bottomnav.js`: Products · QOTD · App · Profile — a fourth, different subset: no certs, no Profession).

### Surface B — Installable app (`views/app/`, source `files/app/`)
- **15 pages**: `index pricing demo library profile departments tests tutor qotd-archive help-now` + assets. Its own nav vocabulary: Home · Pricing · Demo · Library · Profile · Departments · Tests.
- It is **not** a study-only companion: it re-implements the storefront (pricing = the site's Products "four shelves" copy, near-verbatim), the account page, and the department pitch. Its cert doors **link out to the static site's `.html` URLs** (`https://thepreventiondesk.com/ff1.html`, etc.) — i.e., the app defers to Surface A for desks, while Surface C exists at `/cert/ff1`.

### Surface C — Next.js webapp (`webapp/app/`, 32 `page.tsx` routes + 14 API routes)
- Routes: `/`, `/products`, `/officers`, `/one-pager`, `/calculators`, `/legal`, `/profile`, `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/account-deleted`, `/cert/[slug]` (6 data-driven desks) + three hand-written one-offs (`/cert/driver-operator`, `/cert/hazmat-awareness`, `/cert/hazmat-operations`), `/practice/[cert]` + `/system` + `/sim`, `/kit/ff1`, `/kit/fi2`, `/qotd/archive` (no `/qotd`), `/profession`, `/profession/success/*` (5 pages), `/profession/wellbeing/*` (3 pages).
- **Missing vs. the static site:** no FAQ, About, Contact, Members, Games/Play & Practice, Flashcards, Glossary, Sample-Pack landing, Updates, Posters, Study Plan, Timed Test, Advice/tips, or Library route. Its sitemap (~31 URLs, generated) and the static sitemap (44 URLs, hand-edited XML with visibly drifting indentation) are **different sets of pages**, not two renderings of one set.
- The project's own `files/Architecture.md` says the webapp is "the current static pages, rebuilt as components" and the static preview "retires" at cutover — that intent is **not** legible in any artifact a stranger (or a new team member) would meet first, and the rebuild is materially incomplete (above).

### Where content lives twice (or three times)
| Concept | Static | App | Webapp | Parity or duplication? |
|---|---|---|---|
| Home | `index.html` ×3 tiers | `index.html` | `/` | Duplication (3 pitches) |
| Catalog | `products.html` (49 KB) | `pricing.html` (same "four shelves" copy) | `/products` | Static↔app near-verbatim duplication; webapp independent |
| Profile | `profile.html` (library = a section inside it) | `profile.html` (same copy, same demo persona) | `/profile` (592 lines) | Duplication — 5 copies of one concept |
| Library | *no page* — section in `profile.html` | `library.html` (dedicated page) | *no route* — inside `/profile` | **Inconsistent**: a place on 1 surface, a section on 2 |
| Officer/department | `officers.html` (resources + crew) | `departments.html` (benefit pitch + directory) | `/officers` | **Divergent duplication** — two different "full" officer pages (site says the full directory "lives on the app's Departments page"; the app page is a sales pitch) |
| Practice/study | `games.html`, `flashcards.html`, `timed-test.html`, Sprint embedded in `members.html`, sample on each cert page | `demo.html` (+ `tests.html` = QA runner) | `/practice/[cert]` (+`/system`, `/sim`) | Duplication under 5+ names |
| Mental Health Corner | `wellbeing.html` + `mh-resources.html` + `help-now.html` | `help-now.html` only — **no Corner** | `/profession/wellbeing/*` | Partial parity; Corner absent from app |
| Glossary | `glossary.html` | in app data (14 terms) | no page (tutor grounding data only) | Triplication, 3 formats |
| QOTD | `qotd.html` + archive page | archive page; QOTD in demo/home | homepage anchor `/#qotd` + `/qotd/archive` | Three different homes |
| One-pager | `one-pager.html` | — | `/one-pager` | Parity (the exception) |

---

## (3) FLOW WALKS — as a stranger, counting taps

### Candidate: land → find my exam → sample → join → buy → library → study → account
**Static:** Land (0) → certbar cert link (**1**) → desk page, sample plays on-page at `#sampleplay` (0–1; via the Sample Pack hub it's 2: nav → hub → desk anchor) → **Join: "My Profile" tab (1) → a signup form that, in the baked product, announces "Accounts open the day the store launches" — a dead end** → Buy: desk → `buy.html?item=ff1-guide` (**1**) → checkout button (**2**) — but `buy.html` is an empty shell (`#buyroot` + `view.js`, **zero `<noscript>`**); no JS, no buy page → Library: **there is no Library link anywhere**; you must know it is a section *below the signup form and a demo profile* on `profile.html` (1 tap + long scroll) → Study: no study home; five doors compete (Games, Flashcards, Timed Test — reachable only via Members — the Sprint embedded in `members.html`, the cert-page sample) → Account: same `profile.html`. **Total to first sample: 1–2 taps (good). Total to a working account→library→study loop: never completes on this surface.**
**Webapp:** Land → certbar `/cert/ff1` (**1**) → `/practice/ff1` (**2**, sample) → `/signup` (**1**, real) → buy from the desk's product section / `/products` (**1–2**) → "library" = `/profile` (**1**, no Library label) → study = `/practice/[cert]/system|sim`. **The loop closes here — and only here.** Which is precisely the problem: the one surface where the loop closes is the one missing a third of the content (S2-4).
**App:** Land → cert doors link *out* to the static site's `.html` desks; in-app study is "Demo"; the nav item a stranger reads as practice — **"Tests" — opens an automated QA test runner** ("Automated Tests — run in your browser… `node tests/run-tests.mjs`").

### Officer: land → department door → crew offer → one-pager
Land → **Officers is in no primary nav on any surface** (static inbound links to `officers.html`: only `index`, `profession`, `driver-operator` — 3 of 46 pages) → The Profession tab (**1**) → "door three" on `profession.html` (**2**) → `officers.html` → crew offer tap (**3**) → **exits officer context to the consumer catalog** `products.html#crew` → buy (**4–5**). **The one-pager — the procurement artifact this persona actually needs — is not linked from `officers.html` at all.** Its only inbound link in the entire static site is `products.html` (inbound count: 1). Webapp is better (`/one-pager` linked from `/products`, officers in the footer) but officers still has no nav door. **Wrong turn built in: an officer who follows the crew link lands mid-consumer-catalog and must hunt for the one-pager link in body copy.**

### Spouse / supporter: land → Corner → a resource
**Crisis path (excellent):** Help Now is in the footer of all 46 static pages + webapp footer + an app page — **1 tap from anywhere.**
**Corner path (buried):** the Corner has no nav door either. Footer link (1, after a full-page scroll on mobile) → `wellbeing.html` → Resource Directory card (**2**) → `mh-resources.html` → external resource (**3**). Via the "proper" IA it is Land → The Profession (**1**) → Door Two (**2**) → … — i.e., a spouse must enter through a hub framed as *candidate career development* ("Getting In, and Staying In"). **In the app, the Corner does not exist** — only `help-now.html`; the directory (`mh-resources`, inbound: only `wellbeing` + `help-now`) has no app home at all.

---

## (4) FINDINGS — severity order

### S1 — structural failures a stranger hits

**S1-1. Three competing canonical sites; no detectable division of labor.**
Evidence: §2 map. 46 static pages ×3 tiers + 15 app pages + 32 webapp routes; three home pages, three catalog pages, five profile implementations. The app deep-links certs to static `.html` URLs while the webapp serves the same desks at `/cert/…`. Nothing on any surface says "marketing site vs. school vs. pocket app." *Fix direction: one canonical surface per job, with the others visibly subordinate (shell/deep-link), decided and stated in the artifacts.*

**S1-2. Three incompatible identity/account models.**
Static `profile.html`: a preview form — join is a dead end in the shipped bake ("Accounts open the day the store launches"). App `profile.html`: a *device unlock-key* model ("Signed in on the web already? This fetches your unlock key once… keeps working offline") with on-device progress. Webapp: real Supabase email/password (`/signup /login /forgot-password /reset-password`). A person who "joins" on one surface has no legible path to being the same member on the other two; the only bridge (app unlock) is a paragraph halfway down the app's profile page. The funnel's step 1 — "sign up and become a member" — is three different actions.

**S1-3. Tier is baked as three sites, not held as state.**
Visitor/member/plus copies are 0.97–0.99 identical; the delta lives in `view.js`. Consequences: every page, nav change, and audit finding exists in triplicate (this review had to verify findings ×3); the bake's root picker ("see it three ways") teaches reviewers and future builders that entitlement is a *place* you go, when the webapp correctly treats it as *state* on one page. If this triplication is review-only scaffolding, it is scaffolding that looks exactly like the product.

### S2 — flows that break or strand the user

**S2-4. The cutover target is a subset: ~14 static pages have no webapp home.**
No routes for FAQ, About, Contact, Members, Games, Flashcards, Glossary, Sample-Pack landing, Updates, Posters, Study Plan, Timed Test, Advice. Either these retire deliberately (nowhere stated page-by-page) or they are parity debt. As the artifacts stand, cutover = silent deletion of the trust pages (FAQ/About/Contact), the entire games layer as a browsable place, and the members' starter-library landing.

**S2-5. "Library" — the retention core — has no address.**
No `library.html` on static, no `/library` in the webapp; it is a section inside Profile on both, a real page only in the app. Every surface's copy *promises* a library ("saves to your library," "your packets wait in your library") while the nav offers only "My Profile." Buy → Library → Study is the money loop, and its middle step can only be found by scrolling a profile page past a signup form (static also past a *demo persona's* profile).

**S2-6. The app's primary study door is misnamed — twice.**
App nav "Tests" → `tests.html`, an automated QA runner exposing build-pipeline checks and internal pricing-math assertions to end users. Actual practice is labeled "Demo," underselling the paid Exam System it previews. A stranger's first tap toward studying lands on the test harness.

**S2-7. Every live cert desk links to a moved stub for its "free tips library."**
All six live static desks link `advice.html` with tips-library anchor text; `advice.html` is a "This page has moved" stub whose destination is *Inspector Careers* — not tips. The tips actually live in the app's `library.html`. The sample → learn-more loop on the flagship desks ends in a redirect to an unrelated career page.

**S2-8. The officer/B2B flow is buried and leaks out of its context.**
No nav door (see flow walk); crew CTAs exit to the consumer catalog anchor; the one-pager is unreachable from the officers page (inbound = 1 sitewide). Department tooling is on the roadmap — it will inherit a door that doesn't exist.

**S2-9. The static revenue page is a JS-only shell.**
`buy.html`: `#buyroot` + scripts, no `<noscript>`, no server-rendered fallback. The single page that takes money is blank without JS and carries its product addressing in a query string (`?item=ff1-guide`) that matches neither the webapp's product slugs nor any shareable URL scheme.

### S3 — seams that will crack under the stated growth

**S3-10. Two incompatible URL grammars + anchor drift.**
Flat `kit-ff1.html` vs nested `/kit/ff1`; `mh-resources.html` vs `/profession/wellbeing/resources`; root-level `hiring-road.html` vs `/profession/success/hiring-road`. The *same* crew section is `#crew` on static and app products/pricing pages but `#crews` in the webapp — cross-surface links to it silently miss their anchor. Static `success.html` ("Set Yourself Up for Success") also squats the universal checkout-success URL name, and the webapp in fact has **no** post-checkout landing route at all.

**S3-11. The desk model covers 6 of the 9 advertised desks — and nav is hand-replicated markup.**
Webapp: `CertSlug` is a 6-member union and `CERTS` a 6-entry record; HazMat ×2 and Driver/Operator are bespoke `page.tsx` files outside the registry — no practice route, no products, no sample, different anatomy — yet the certbar gives them equal weight beside live desks. Adding a desk today means: static — new file + certbar edit in **all 52 `files/site/*.html` source files (verified: 52/52 contain the certbar)** + hand-edit `sitemap.xml` + rebake ×3 tiers + sample-pack hub + products track section + games-by-track + app `data.js`/demo/library/pricing; webapp — type-union surgery + registry entry + questions JSON (+ bespoke page if it's "special"). Also: three different cert orderings coexist — certbar grouping (FF · FI · EMT · HazMat), `CERT_ORDER` (`ff1, emt, ff2, fi1, fi2, cfi`, inter
...[truncated 6803 chars]