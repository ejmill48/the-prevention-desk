# Tier Funnel Check — Results — Oct 18, 2026

**Charter (Eric, Oct 18, 2026):** "Make sure everything is checked efficiently. Viewer material. Focused on small samples to push them to sign up. Member area, a little more material to prove our site and material. Keep the good stuff for the paid members. When they are viewers and want to buy packets or anything, have them create an account."

**Scope:** read-only census of the three surfaces (static bake `~/workspace/tmp-build/views` — visitor/member/plus/app views; webapp working tree), baseline HEAD `6b6f4f5` (Bottom-Up Audit tree `592fbce` → Miss-Deck `30fd3bf` → backlog landing), with the RR-L15-02 build in flight in the working tree (QuizEngine/runstate only — `components/BuyButton.tsx` and `lib/checkout.ts` verified untouched). **No files were edited and no builds were run by this check.** Phase 2 is a fix list only.

## Headline

The tier content discipline holds — samples are exactly 15, no paid or member dataset leaks into a lower tier's bytes, the paid boundary shows no regression. **The one directive-level failure is latent and sits in the production storefront:** the webapp's single buy component renders a direct Lemon Squeezy checkout link to *signed-out* viewers the moment checkout is configured at the sitting. Today nothing can be bought anywhere (checkout unconfigured, honest launch notes everywhere), so no viewer can pay today — but the sitting's env wiring activates the violation unless Fix A1 lands first.

---

## 1. VIEWER tier — ✅ PASS with two nits (B2, C1)

Everything reachable signed-out, censused on the baked visitor view + webapp public routes + app with no vault key:

- **Samples — exactly 15 questions per cert, all six certs, all three surfaces.** Static bake: 15 `"stem"` objects embedded per cert page (emt/ff1/ff2/fi1/fi2/cfi = 15 each). Webapp: `sampleFor(cert)` defaults `count = 15`, server-drawn, graded via `/api/grade`. App: `diagdata.js` carries exactly 90 stems = 6 certs × 15 (the delivered sample packs, verbatim). Sample answer keys are public **by design** (the sample is the free product: "15 questions… with a full answer key and citations"). No oversized sample found anywhere.
- **QOTD:** static windowed keyless engine (`qotd-pool.js` byte-identical across tiers — QOTD is free content by design); archive is PLUS-locked (visitor/member archive bytes carry **zero** answers — census marker `<b>Answer:` ×0; ×2 in plus view only). Webapp `/qotd/archive` is server-gated on `getServerAccess().isPlus` with a proper lock note + login CTA.
- **Games:** visitor `games.html` carries **zero game datasets** (25,800b vs member 47,058b / plus 55,159b; every census marker 0). Spot the Violation, the track games, Mini-Exam all present as locked cards with lock notes; the playable visitor door is the samples + QOTD + the app demo (demo.html = the 15-Q diagnostics + demo play; all paid content behind vault keys the visitor never receives).
- **Tutor (visitor):** recorded demo + cached QOTD explanation only (webapp `TutorDemo`; app tutor demo). No live tutor path at visitor tier.
- **Cert pages:** full informational pages for the six live desks; HazMat Awareness/Operations and Driver/Operator carry **0 buy buttons, 0 samples, 0 prices** (honest in-development state preserved).
- **Conversion exits:** sample end screen gives the visitor blurred per-domain scores + "saves to your library with a free account" save block + Buy Guide/System CTAs (saving = the member act, as designed). Member-lock sections append a **Join free** button (view.js). Sample-pack page frames the free account 4 times. **Nit C1:** PLUS-lock notes shown to *visitors* are text-only — no Join button (see fix list). **Nit B2:** member-tier page bodies ship in visitor bytes under display locks (see §2).

## 2. MEMBER tier — ✅ PASS on static + app · ⚠️ ONE LEAK on webapp (B1)

The free-account proof layer is exactly "a little more," and nothing paid leaks down:

- **Static member view datasets — exact:** games carry VQ (Spot full) + MQ (Mini-Exam) + TQ (six track games); `timed-bank.js` = full 50-Q timed bank (29× smaller stub in visitor view: 155b vs 9,833b) — present by the **recorded ruling** (Member Sprint 25Q draws from it; the Exam Sim that also uses it is display-locked `data-lock="plus"` on static and **server-gated** on the webapp — not a leak). Flashcards: 6 decks × **15 cards** in member view (0 in visitor). Lab: member slice only (28,816b vs PLUS 104,304b vs visitor 430b stub). QOTD archive answers: absent.
- **Proof items all present:** 15-Q pack per cert · six track games · Spot full · Mini-Exam · free 15-card decks · calculators · Member Sprint 25Q · study plan · member glossary · Due at the Desk / Miss-Deck machinery (`missdeck.js` carries **0 question stems** in every tier — pure engine).
- **App:** member content unlocks only via the member vault envelope (AES-256-GCM, 83,796 chars ciphertext) served per account through `/api/app/unlock` (getServerAccess); the PLUS envelope (658,860 chars) is a separate key. Plaintext app files carry samples only (`bank.js` is a stub pointing at the vault).
- **⚠️ B1 — webapp `/calculators` is ungated.** `app/calculators/page.tsx` renders the full `components/Calculators.tsx` with no `getServerAccess` and the component contains **no auth reference at all**. The design assigns the code calculators to the free-member proof layer (static bake: `data-lock="member"` ×3). On the production surface a signed-out visitor gets the complete member tool. Free-tier content, so severity is funnel-integrity (S3-class), not paid-content theft — but it directly contradicts today's directive ("member area, a little more material to *prove* our site" — proof material that needs no account proves nothing about membership).

**Bytes-level note (B2):** in the static bake, member-tier page *bodies* (glossary definitions, study-plan, calculator sections) ship inside the visitor view's bytes, display-hidden by view.js `.live` rules. All question **datasets** are byte-scrubbed (tier_scrub, fail-closed) — this residual is non-dataset member copy only, and the static bake is a preview artifact (production enforcement is the webapp). It still weakens the member-lock ruling Eric confirmed for the glossary, so it is listed as a fix rather than silently accepted.

## 3. PAID boundary — ✅ PASS, no regression

- **tier_scrub census re-run this pass:** PLUS markers (CW, CW2, RQ, WSBANK, archive answers) = **0** in visitor and member bytes; member markers = 0 in visitor bytes. PLUS view carries everything; it is the only static view that does.
- **PLUS-only routes (webapp):** `/practice/[cert]/sim`, `/practice/[cert]/system`, `/lab/[activity]`, `/qotd/archive` all resolve access through `getServerAccess()` server-side; `/api/grade`, `/api/attempts`, `/api/runs`, voucher routes likewise. Spot-probed this pass — unchanged.
- **Regression scan, 592fbce → current (Miss-Deck + in-flight RR-L15-02):** `missdeck.js`/`lib/missdeck.ts` operate on run results only (0 bank data); `AskTheDesk.tsx` diff is draft-seeding only (tutor caps/boundary enforced server-side in `lib/tutor/service.ts`, untouched); published Sample Autopsies replay **sample** runs only (public data). Run save/resume (RR-L15-02) persists via the auth-gated `/api/runs`. **No seam opened.**

## 4. ACCOUNT-BEFORE-BUY — ❌ FAIL (latent) on the webapp · ✅ clean today on static + app

Every purchase path traced end-to-end. The single LS URL construction point in the entire codebase is `webapp/lib/checkout.ts` (`app.lemonsqueezy.com/checkout/buy/<variant>`), consumed only by `webapp/components/BuyButton.tsx`.

**The defect:** `checkoutUrl(slug, user)` accepts `user: null` (it merely omits the email/user-id prefill), and `BuyButton` renders the live checkout anchor whenever `url` is non-null — **with no sign-in requirement**. The account-first copy ("Create your free account so your purchases attach to you") exists only in the *unconfigured* note state. The instant the sitting sets `NEXT_PUBLIC_LS_STORE_ID` + `NEXT_PUBLIC_LS_VARIANTS`, every public BuyButton sells to signed-out viewers.

**Consequence, already coded:** `grantForOrderSupabase` resolves the buyer by custom user-id, then profile email; on no match it records the order `user_id: null, unmatched: true` and **grants nothing** — a guest buyer pays and receives nothing until manual reconciliation. That is precisely the outcome Eric's directive exists to prevent (entitlements, library, and refunds all key to the account).

| # | Path | Surface | Signed-out reaches payment? | Verdict |
|---|------|---------|------------------------------|---------|
| 1 | Home page BuyButtons ×7 (FF-I Guide/System, EMT Guide/System, PLUS, Career Track, All-Access) | webapp | **Yes — once configured** | ❌ VIOLATING (latent) |
| 2 | `/products` — every LS-mapped product incl. PLUS terms + EMT Voucher Bundle | webapp | **Yes — once configured** | ❌ VIOLATING (latent) |
| 3 | `/cert/[slug]` BuyButtons | webapp | **Yes — once configured** | ❌ VIOLATING (latent) |
| 4 | `/kit/fi2` + `/kit/ff1` BuyButtons | webapp | **Yes — once configured** | ❌ VIOLATING (latent) |
| 5 | BYOB picker → BuyButton (byob-2…6) | webapp | No — no LS variants exist by design → `checkoutUrl` null | ✅ CLEAN |
| 6 | Crew packs (crew-5/10) + Sprint on `/products` | webapp | No — no variants (manual fulfillment) → note state | ✅ CLEAN |
| 7 | Profile-page BuyButtons | webapp | Signed-in surface only | ✅ CLEAN |
| 8 | buy.html (35 items) → "Continue to checkout" | static bake | No checkout exists — honest launch note only | ✅ CLEAN today (no account gate in the flow; sitting-guard A2) |
| 9 | Cert-page / kit-page Buy buttons → `buy.html?item=` | static bake | Same note | ✅ CLEAN today (A2) |
| 10 | App pricing `buyItem()` (packets, bundles, kits, BYOB, PLUS, crew) | app bake | Launch note only; `/signup` links present on the page | ✅ CLEAN today (A2) |
| 11 | Seat assignment / department path | webapp + static | Email/manual only, no checkout | ✅ CLEAN |
| 12 | LS hosted checkout URL itself | external | LS is guest-checkout by design — anyone holding a live variant URL can pay | ⚠️ Contained server-side (unmatched → recorded, not granted); the gate must live at our button (A1) + claim-heal (A3) |

---

## 5. PHASE 2 — FIX LIST (no implementation in this job)

### Class A — account-before-buy (Eric's directive; first)

- **A1. Gate `BuyButton` on sign-in when checkout is configured.** `webapp/components/BuyButton.tsx` (+ the `checkout.ts` contract): when `url` would be non-null and `user` is null, do **not** render the LS anchor — render account-first CTAs (Create your free account → `/signup`; Log in → `/login`) carrying the product slug as return intent; after signup/login the buyer resumes to that product's checkout (checkout URL already prefills email + custom user-id when signed in). Signed-in rendering (incl. PLUS discount code path) unchanged. **Proof:** signed-out SSR/client render of `/`, `/products`, `/cert/*`, `/kit/*` contains no `app.lemonsqueezy.com` href; signed-in render unchanged; note state (unconfigured) unchanged. **Timing: must land BEFORE the sitting sets the LS env vars, or be added to the sitting hard gate as a blocking check.**
- **A2. Sitting-guard for the static + app buy flows.** Neither `buy_gen.py`'s checkout button nor the app's `buyItem()` may ever be wired to a checkout URL except through the account-first webapp flow. Add as a named line to the sitting checklist / hard gate (records only today — both flows currently end at the honest launch note, which is why they are clean).
- **A3. Claim-heal for unmatched orders (belt-and-braces).** On signup, check `orders` for `unmatched` rows whose recorded buyer email equals the new account's email and grant them (the email-match resolver already exists in `grantForOrderSupabase`). Protects against any LS link that ever circulates (row 12). **Proof:** simulated unmatched order → signup with that email → entitlement granted, order row attached.

### Class B — tier leaks

- **B1. Gate webapp `/calculators` to free members.** `app/calculators/page.tsx`: resolve `getServerAccess()`; signed-out visitors get the lock note + signup CTA (mirroring the static `data-lock="member"` presentation); signed-in members get the full tool. **Proof:** signed-out `/calculators` shows the lock and no working calculator; member session unchanged.
- **B2. Stub member-tier page bodies in the visitor bake.** Extend the bake scrub (tier_scrub family) so the visitor view's glossary definitions, study-plan body, and calculator sections are replaced with the lock-note teaser (member + plus views untouched). Minimum viable: glossary (Eric's explicit member-lock ruling). **Proof:** census — visitor `glossary.html` bytes contain no definition text; member/plus bytes unchanged; bake stays fail-closed green.

### Class C — conversion exits

- **C1. Join CTA on visitor PLUS-locks.** `view.js` (bake tooling): the PLUS-lock state for `TIER='visitor'` appends only the text note; add the same **Join free** button member-locks get (funnel law: the ask at a PLUS lock for a visitor is still step 1 — the account). **Proof:** baked visitor games/lab/timed-test pages show Join free on PLUS-locked sections.
- **C2. App pricing dead-end links.** `files/app` pricing page carries two links to `https://thepreventiondesk.com/driver-operator.html` — a static-style path that will not resolve on the live domain (webapp route is `/cert/driver-operator`). Repoint. **Proof:** link census on the baked app pricing page: 0 static-style `.html` external paths.

**Counts:** Class A — 3 entries (1 code fix covering 4 violating route families through one component; 1 sitting-guard; 1 claim-heal). Class B — 2. Class C — 2. **Total: 7 fix entries.**

---

## Verdict summary

| Tier / rule | Verdict |
|---|---|
| Viewer (samples small, conversion-focused) | ✅ PASS — exactly 15-Q samples; nits B2/C1 |
| Member (a little more, proves quality) | ✅ PASS static + app · ⚠️ B1 on webapp |
| Paid (the good stuff stays paid) | ✅ PASS — census clean, no regression |
| Account-before-buy | ❌ FAIL-LATENT — webapp BuyButton (A1) gates the sitting |

— Tier Funnel Check lane, Oct 18, 2026. CENSUS ONLY; no files modified outside this record.

---

## ADDENDUM — Fix loop landed (Oct 18, 2026)

All 7 items implemented with played proofs; C2 executed at the Trust Sweep's widened TS-L4-01 scope (27 links) with TS-L4-02 (incl. 3 further #missdesk instances in demo.html) and TS-L4-03 folded in. Full record: `hidden_files/Tier Funnel Fix Loop - Results - 2026-10-18.md`. Pipeline FULL GREEN, app tests 127/127, tierfix audit 38/38 + 9/9, all standing audits green. **This lane re-verifies independently — verdicts above stand until the recheck updates them.**
