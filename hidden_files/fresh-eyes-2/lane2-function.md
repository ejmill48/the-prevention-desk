# Fresh-Eyes #2 — Lane 2: FUNCTION / FLOWS (double-check)

**Target:** LIVE preview https://the-prevention-desk.vercel.app (DEV Supabase `imautqjkwvabsmsvovqa`, Lemon Squeezy TEST mode) · source estate at HEAD `e059354` (`webapp/`, `files/site/`, `files/app/`)
**Date:** Mon 2026-10-19, ~12:25–12:50 PDT · **Mode:** AUDIT ONLY — nothing fixed, no purchase completed, no account created.
**Charge:** walk every visitor-touched flow (home → track doors → cert desks → free sample play → grading result → Daily Size-Up → join/signup → tutor demo face → /profile + /library → PLUS Bay → products/buy → app shell doors → footer Corner / Help Now); verify the Sweep #2 claim that L3-01 was cured; verify the signup-confirmation redirect state.

**Method / limits (honest):** no interactive browser. Evidence is `curl`/fetch of live routes (status, SSR HTML, href + fragment census), live API exercises (`/api/grade`, `/api/qotd/today`, tutor/unlock gates), Lemon Squeezy API reads via the registered connector (test mode), Supabase Management API read attempt, and source reading at HEAD. Client-rendered behaviour that only exists after JS runs (QuizEngine in-browser play, calculator inputs, profile/library member states, the QOTD card's client fetch) is **not** click-verified; where a flow rests on an API, the API was exercised live and that is stated. Signed-in flows were not exercised (no credentials used); signed-in buy behaviour is verified at the constructed-URL level, exactly as in Sweep #2 Lane 5 / the consolidated recheck.

**Severity key:** S1 = flagship door dead / funnel blocked · S2 = major flow break on a named door · S3 = mislabeled, misrouted, or mispriced flow · S4 = minor / observational.

---

## HEADLINE

- **S1: ZERO.** No flagship door is dead on the live preview today. Both Sweep #2 S1 flow defects in this lane's scope verify **cured live** (see §2): the app shell's 42 parked-domain anchors are gone, and all 29 checkout URLs now resolve — including the EMT Voucher Bundle, whose LS-side draft gap the consolidated recheck left open and which has since closed.
- **Two S2s remain open, both already known and neither touched by the Sweep #2 Fix Pass (its own record lists them out of scope):** the signup confirmation redirect (F2-01) and the missing named help route (F2-02).

## COUNTS

| Severity | Count | IDs |
|---|---|---|
| S1 | 0 | — (clean zero — see §2) |
| S2 | 2 | F2-01, F2-02 |
| S3 | 5 | F2-03, F2-04, F2-05, F2-06, F2-07 |
| S4 | 4 | F2-08, F2-09, F2-10, F2-11 |
| **Total** | **11** | plus verified-cured / verified-working register in §2 |

---

## §1 — FINDINGS

### F2-01 — S2 — Signup confirmation redirect: STILL OPEN (confirmed, not cured) — roll-call seat 5 re-check
- **Route:** `/signup` → Supabase Auth confirmation email → redirect target.
- **Evidence (code, HEAD `e059354`):** `webapp/lib/auth.supabase.ts` `signUp()` passes **no `options.emailRedirectTo`** — a grep for `emailRedirectTo` across `webapp/app`, `webapp/lib`, `webapp/components` returns **0 occurrences** (the only `redirectTo` in the auth layer is the password-reset one, `${window.location.origin}/reset-password`, which is correctly origin-relative). With no per-call redirect, GoTrue falls back to the DEV project's configured Site URL.
- **Evidence (record):** the Preview Deploy record states, verified live at deploy time, that clicking the confirmation link "confirms the account on Supabase's server even though the redirect target is the dev project's default site URL — after clicking, return to the preview link and log in." The Sweep #2 Fix Pass record explicitly lists the signup redirect among items **not** in its fix order and untouched.
- **Evidence (on-screen instruction check):** the post-signup state (`app/signup/page.tsx`, "Check your email to finish") says "Click it, then log in" and offers a *Go to log in* button — it does **not** tell the user the link will land them off the preview / on a Supabase default page, or that they must navigate back to the preview URL themselves. The roll-call disposition allowed "a deliberate recorded fix **or** an on-screen instruction at signup"; neither exists in a form that names what actually happens.
- **What could not be re-verified by fetch (stated plainly):** the confirmation email link itself is not fetch-reachable without creating an account and reading an inbox — not done (audit only). The Supabase Management API auth-config read was attempted via the registered connector; the helper's 6,000-char output cap truncates the config document before the `site_url` / `uri_allow_list` fields, so the project's current Site URL value was not directly re-read in this lane.
- **Verdict: OPEN / CONFIRMED at code + record level; NOT cured.** A new tester who clicks the confirmation email still lands off the preview and must find their own way back to sign in. (Production redirect remains the separate sitting hard-gate item, unchanged.)

### F2-02 — S2 — No named help route: /help, /faq, /support, /contact all 404 — roll-call seat 7 re-check
- **Routes (live today):** `GET /help` → **404** · `GET /faq` → **404** · `GET /support` → **404** · `GET /contact` → **404** (all with the Desk's 404 page; re-fetched in this lane's route census).
- **Effect:** the only support surface on the live preview is still the footer / products-page `mailto:HereToHelp@thepreventiondesk.com`. There is no named, findable help door carrying the inbox, the plain-language refund terms, or the "give us your idea" invitation. A mention is not a door (Placement Doctrine). The Fix Pass record lists the help-route build as not in its fix order — consistent with the live state.

### F2-03 — S3 — Two Lemon Squeezy TEST variants still charge stale prices vs the shelf (sitting item, still open)
- **Evidence (LS API, live today, `test_mode: true`):** variant **2261781** (Systems Bundle, product 1448965, status published) `price: 13500` = **$135** vs **$119** displayed on /products · variant **2261791** (EMT Voucher Bundle, product 1448975) `price: 25900` = **$259** vs **$229** displayed.
- **Scope:** test mode only — no live money can be charged on this deployment. This is the same pre-known pair as Sweep #2 L5-02/L5-03 / roll-call seat 8, duplicated here only to record that it is **still open today**; one item, fixed at the sitting's LS pass. (All other spot-checked variants matched displayed prices in Sweep #2; this lane re-read only the two known-stale records plus the full buy-URL census in §2.)

### F2-04 — S3 — "join the Desk List" door still routes to /profile instead of /signup (Sweep #2 L3-04, persists)
- **Evidence (live anchor extraction today):** `<a href="/profile">join the Desk List</a>` present on **both** `/cert/cfi` and `/products` (the `CfiPipelineNote` render). Every other join door on the site hrefs `/signup`.
- **Effect:** a logged-out visitor tapping the one door whose label *is* the join action lands on the /profile loading/auth shell instead of the signup form.

### F2-05 — S3 — Homepage "First-Due Samples" door is the same door as "Guides & Exam Systems"; the samples promise is not at the landing (Sweep #2 L3-05, persists)
- **Evidence (live homepage door extraction today):** `📦 First-Due Samples — Free samples on every desk…` → `href="/products"` and `🎓 Guides & Exam Systems — The packets themselves…` → `href="/products"` — identical href, no fragment on either. Live /products SSR ids are `byob, plus, crew, crew-seats, first-readers` (+ chrome) — **no samples anchor exists at the landing**. The free samples themselves live on the cert desks / `/practice/*`, one further tap away.

### F2-06 — S3 — PLUS-before-membership placements persist (Sweep #2 L3-06, both placements)
- **(a) Homepage Daily Size-Up section:** the SSR text order is QOTD card ("Stand by — pulling today's question from the bank…") → `PLUS members: browse the archive of past questions →` (`/qotd/archive`) as the section's membership door; the archive landing for a logged-out visitor is a PLUS gate ("Hold on — checking your access…"). No free-join door precedes it in the section.
- **(b) FI-I / FI-II cert desks:** full `<main>` anchor extraction today — **0 `/signup` anchors in-body** on both desks, while the in-body purchase door `See PLUS purchase options →` → `/products#plus` is present (×1 each). The join door exists only in chrome. (CFI/FF/EMT desks do carry in-body signup doors — measured 1–3 — so this remains an inspector-desk asymmetry, as originally found.)

### F2-07 — S3 — Census fact: /cert/cfi still carries no in-body door to FI-I or FI-II (Sweep #2 L3-03, persists)
- **Evidence:** page-wide on live `/cert/cfi`, `href="/cert/fi1"` and `href="/cert/fi2"` occur **exactly 2× each — the header certbar and the footer cert list (chrome only)**. The desk body offers practice, lab, products, PLUS, tutor-demo and signup doors but no sibling-desk door, unlike FF-I (→ FF-II in-body) and HazMat Awareness (→ Operations in-body). Recorded as the same census fact tied to Eric's still-open CFI-landing call; no recommendation either way from this lane.

### F2-08 — S4 — Bogus Lab slug still returns HTTP 200 with a streamed 404 page (soft-404; Sweep #2 L5-04, persists)
- **Route:** `GET /lab/definitely-not-real-xyz` → **200**, body streams the correct not-found UI ("404 — not at this Desk"). Content behaviour correct; status code wrong. Minor on a noindex preview; worth the production note it already carries.

### F2-09 — S4 — Guessable-URL 404s, none linked from any door (observational)
- Live today: `/cert`, `/practice`, `/kit` (bare prefixes) → 404 · `/plus` → 404 (**by design** — PLUS sells via `/products#plus`, whose fragment verifies present) · `/app/tests.html` → 404 (source-only page, unlinked) · `/merch` → 404 (no door links to it; the merch line itself sits behind Eric's §7 gate per roll-call seat 1 — recorded here as a flow observation, not a new defect) · `/practice/hazmat-awareness`, `/practice/hazmat-operations`, `/practice/driver-operator` (sample routes for desks with no sample bank) → 404, and **no cert-desk door links to them** (verified: hazmat + driver-operator desk bodies carry zero practice/sample hrefs). Their `/system` and `/sim` generic routes return 200 gate shells, likewise unlinked. No visitor following a door reaches any of these.

### F2-10 — S4 — SOURCE-ONLY residual: static site tree still carries absolute parked-domain anchors (not served on the preview)
- **Evidence (source census today):** `files/site/` carries 5 absolute `https://thepreventiondesk.com/…` anchors — `buy.html` (JS-template signup link `…/signup?next=%2Fproducts`), `departments.html` ×3 (`…/one-pager`, `…/cert/driver-operator`, `…/cert/cfi`), `index.html` ×1 (`…/profile#ask-the-desk` — which would *also* carry the old dead logged-out fragment class).
- **Why only S4 / not a live finding:** the static site is **not served on the live preview** (F2 containment — the preview serves the webapp + the baked `/app` shell only), so no live-preview visitor can tap these today. But the L3-01 failure mode is host-dependent, not file-dependent: if this tree is ever served from any host other than the production domain (a static preview, a pre-DNS share, a mirror), these five anchors strand a visitor on the parked redirect exactly as the app shell's 42 did. The Fix Pass record already filed the departments one-pager instance "for a future static pass"; this census completes that list.

### F2-11 — S4 — Auth/member routes still SSR as generic-title loading shells (Sweep #2 L3-10 class, narrowed)
- **Evidence:** `/signup`, `/login`, `/profile` all return 200 with the generic site title and an SSR body whose main content is "Loading…" / "Stand by — loading your profile…" + chrome. This is client rendering by design and — post-L3-02-cure — **no visitor-facing door now promises a named section inside that shell** (see §2), so the remaining exposure is only for a no-JS or very slow first paint. `/library` by contrast SSR-renders an honest logged-out gate (glossary lock explained, Join free / Log in doors) and is **not** in this class anymore.

---

## §2 — VERIFIED CURED / VERIFIED WORKING (evidence-backed)

### V-1 — L3-01 claim VERIFIED TRUE on the live build: the app shell's parked-domain doors are cured
Sweep #2 claimed the Fix Pass cured all 42 absolute anchors; the consolidated recheck confirmed it at ~12:15 PDT. **This lane independently re-verified it live today (~12:35 PDT), from scratch:**
- All **11 app-shell pages** fetched live (`/app/`, index, demo, library, pricing, departments, tutor, start-here, help-now, profile, qotd-archive — all 200): **ZERO `<a href>` to `https://thepreventiondesk.com`** on any of them. The domain string survives only as (i) `mailto:HereToHelp@thepreventiondesk.com` (an email address, not a door) and (ii) exactly one `og:image` meta URL per page (social-preview metadata, not a door).
- **40 distinct internal app-shell targets** extracted and fetched: **40/40 HTTP 200**, zero bad targets.
- Cross-page fragments verify present in their target pages: `/app/demo.html` carries `demo-top, dashboard, deck-picker, diagnostic, lab, practicals, missdeck`; `/app/pricing.html` carries `byob, crew, first-readers, bundles, packets` — every fragment door the shell prints resolves.
- Source estate agrees: `files/app/` contains zero absolute production-domain hrefs (the single grep hit is a test-file assertion string enforcing exactly that).
- **Parked-domain hazard itself re-confirmed live today:** `https://thepreventiondesk.com/` → 302 → `https://thepreventiondesk-com.l.ink/`; the deep path `/cert/cfi` → 302 → `…l.ink/cert/cfi` → chain ends **000** (no page loads). So the cure matters and it is real: had any anchor survived, it would strand a visitor today. **A record claimed done; the live build agrees — no contradiction finding.**

### V-2 — L3-02 visitor-door cure VERIFIED live
- Homepage and every cert page's Ask-the-Desk door now hrefs **`/#tutor-demo`** for visitors, and `id="tutor-demo"` **is present** in the live homepage SSR (the labeled recording face: "▶ Recording — a sample exchange, not a live chat" — re-observed; tutor APIs all **401** for visitors today: chat / explain / plan).
- Due-miss doors on `/products` now render as **`/signup?next=%2Fprofile%23miss-deck`** (×2 in live SSR) — visitors get the join door carrying the return intent instead of a dead fragment.
- Full fragment census (below) found **no** `/profile#ask-the-desk` or `/profile#miss-deck` href anywhere in the SSR of 31 pages.

### V-3 — Checkout flow: L5-01 cure holds, AND the recheck's one surviving gap has closed — 29/29 buy URLs resolve
- Fresh census today of every URL in the API-fetched slug→UUID map (29 variants): **29/29 → HTTP 302 → Lemon Squeezy checkout cart** on `thepreventiondesk.lemonsqueezy.com`. Cart pages followed for two: Systems Bundle and EMT Voucher Bundle both land on 200 checkout pages with the correct product titles.
- **Change since the consolidated recheck (~12:15 PDT, which found emt-voucher-bundle 404 ×4):** LS API today shows product **1448975** ("NREMT EMT — Voucher Bundle") `status: published` (the recheck-era diagnosis was `draft`); its buy URL (UUID `9bffae41-8388-4fcd-92a4-cbde335321db`) now 302s to a cart like every other variant. The code fix and the LS-side cure are both in place; the only voucher-bundle residue is its stale test **price** (F2-03).
- Signed-out /products SSR still contains **zero** `lemonsqueezy.com/checkout/buy` hrefs — buy surfaces remain account-gated, as designed. No purchase was attempted.

### V-4 — Door census: zero dead doors across the webapp
- **63 unique internal targets** extracted from the 14 main pages (home, products, cert desks, lab, practicals, profession, library, profile, qotd, start-here, departments, officers): **all 63 → HTTP 200**, zero non-200.
- Route census (65 routes incl. all cert desks, practice, kits, profession/success, hazmat sub-pages, auth routes, forgot/reset-password, account-deleted): every visitor-facing route 200; the only 404s are the unlinked set in F2-09.
- **Fragment census (31 pages): every SSR fragment target present** — `/#tracks`, `/#start`, `/#tutor-demo`, `/products#{byob,plus,crew,crew-seats,first-readers}`, `/lab#{lab-ff,lab-emt,lab-do}`, `/cert/fi1#edition-tab`, `#main-content` everywhere. **Clean zero for dead fragments in SSR** (the two historical dead fragments are V-2).

### V-5 — Free sample play → grading result, exercised end-to-end via the API
- `POST /api/grade` EMT sample: empty answers → 200, `total 15, correct 0`; all-correct (harvested from the review payload, resubmitted as `{questionId, chosen}`) → **15/15, pct 100**, 5 domain rows, 15-item review with explanations + citations; rotated all-wrong → **0/15**. FF-I sample grades identically (15, empty → 0).
- Paid gates fail closed: `system` mode unauthenticated → **403** "This practice set requires the matching purchase or PLUS." · `GET /api/app/unlock` unauthenticated → **401**.
- Boundary re-confirmed: each `/practice/<cert>` sample page serializes exactly the 15 public sample items with `answerIndex` (by design, the lead magnet); every `/practice/<cert>/system` page serializes **zero** `answerIndex` and no paid questions.

### V-6 — Daily Size-Up flow
- `GET /api/qotd/today` → 200, `day 20745`, EMT anaphylaxis item with citation — the same canonical item the /qotd page and homepage card pull from. Both surfaces SSR as a client shell ("Stand by — pulling today's question from the bank…") that fetches this API; the API side is verified live, the in-browser render is not fetch-observable (method limit, stated). Archive door resolves to the PLUS gate honestly labeled "PLUS archive" (placement issue is F2-06a, not a dead door).

### V-7 — /profile and /library doors
- `/library` (200): logged-out SSR renders the honest member gate — glossary/member-shelf lock explained, **Join free** and **Log in** doors present; `id="glossary"` present. Not a bare shell.
- `/profile` (200): SSR is the loading shell (F2-11), but no current door misroutes a visitor into it with a promise — the remaining /profile hrefs are the chrome "My Profile" door, the homepage profile doorgrid card, and the mislabeled Desk List anchor in F2-04.

### V-8 — Footer doors (Corner / Help Now) resolve on every surface checked
- Webapp chrome on all censused pages carries `Mental Health Corner →` (`/profession/wellbeing`, 200) and `Help Now →` (`/profession/wellbeing/help-now`, 200, crisis content intact). App shell: `/app/index.html` carries **2** `help-now.html` hrefs; `/app/help-now.html` itself 200. The Corner routes' commerce stand-down is Lane 6's charter scope — not re-audited here beyond door resolution.

### V-9 — Track doors measure as before, with the one asymmetry intact
Home track buttons land 1 tap on FF-I, EMT, HazMat Awareness, and CFI desks; FI-I/FI-II/FF-II/Operations remain 2 taps (chrome or in-body sibling doors) — unchanged from the Sweep #2 §3 measurement, with the CFI in-body gap recorded as F2-07. Kids Corner door (`/start-here`) lands on a page that actually contains the Kids Corner section, labeled "in preparation" on both the door and the landing — promise matches.

---

## §3 — BOTTOM LINE FOR THE PARENT

S1 **0** · S2 **2** · S3 **5** · S4 **4** — 11 findings, of which only F2-01 and F2-02 are S2-and-above, and both are pre-known items the Fix Pass explicitly left out of scope, not regressions. The two claims this lane was sent to double-check resolve in opposite directions: **L3-01's cure is TRUE on the live build** (0 parked-domain doors in the app shell, 40/40 internal targets 200, source agrees), and the **signup confirmation redirect is still OPEN** (no `emailRedirectTo` in code at HEAD, no naming instruction at signup, fix record says untouched). One genuine improvement since the consolidated recheck: the EMT Voucher Bundle's LS product is now published and its checkout resolves — **29/29 buy URLs live** — leaving only its stale $259 test price (and the Systems Bundle's $135) for the sitting's LS pass.
