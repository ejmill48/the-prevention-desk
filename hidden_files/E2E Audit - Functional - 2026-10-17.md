# E2E Audit — Functional Core — 2026-10-17

**Auditor:** E2E Functional Auditor (review team, business side chat)
**Scope:** the functional core of the 100-point go-live audit — accounts & tiers, games end-to-end, library & data persistence, links & navigation, gates & security basics — across three surfaces: the baked static site (`tmp-build/views/` visitor/member/plus), the baked static app (`tmp-build/views/app`), and the webapp (`webapp/`, dev mode).
**Method:** real interactions throughout — a jsdom harness driving the baked pages over a local HTTP server (DOM clicks synchronized on engine state, not sleeps), the webapp built and booted in dev mode with accounts created through the real /signup UI and grants applied through the real profile dev panel, and server gates probed over HTTP with the harvested session cookies. Harness artifact failures encountered along the way were isolated and re-run until the distinction between harness error and product defect was proven in each case; only product defects are scored below.

## SUBSCORE: 52 / 55

| Category | Score | Verdict |
|---|---|---|
| Accounts & tiers | **15 / 15** | All three account classes work end-to-end on both account surfaces |
| Games | **13 / 15** | Every game completes on site + app; one Major defect found and fixed in source (drill, below) |
| Library & data persistence | **10 / 10** | Every storage round-trip verified across save → reload → profile |
| Links & navigation | **10 / 10** | 4,720 internal links crawled: 0 missing targets, 0 broken anchors |
| Gates & security basics | **4 / 5** | Webapp server gates flawless (29/29); one cross-surface gate inconsistency filed |

---

## 1. Accounts & tiers — 15/15

### Test-account roster (TEST-ONLY — invented for this audit, `.invalid` TLD, no real credentials)

Created 2026-10-17 through the webapp's real /signup UI in dev mode; grants applied through the profile page's dev panel ("Grant …" buttons → `simulatePurchase`, the codebase's own dev entitlement path, source "promo" / order "dev-simulated").

| Account | Email | Password (test-only) | Grants | Verified profile label |
|---|---|---|---|---|
| FREE member | `e2e-free@pdtest.invalid` | `Audit!Free2026` | none | **FREE MEMBER** |
| PLUS member | `e2e-plus@pdtest.invalid` | `Audit!Plus2026` | `plus-1yr` | **PAID MEMBER — PLUS** (flipped live after the grant) |
| Packet owner | `e2e-owner@pdtest.invalid` | `Audit!Owner2026` | `fi2-guide` + `fi2-system` | **PAID MEMBER** (and explicitly NOT the PLUS label) |

Where the state lives: browser localStorage dev store (`pd_users`, `pd_profiles`, `pd_entitlements`, `pd_orders`, session key `pd_session_user`) + cookies `pd_session` / `pd_ent` (base64url JSON, written by the client in dev mode only) + the server mirror created by POST /api/dev/register in `webapp/.devdb.json` (DevFileStore). Harvested cookies decode exactly as designed: PLUS carries `plus-1yr` with a 365-day expiry; owner carries `fi2-guide` + `fi2-system`; FREE correctly carries no `pd_ent` cookie. **Reset:** delete `webapp/.devdb.json` and clear the browser dev store to wipe all three accounts.

Also verified: /api/dev/register returns 200 `{ok:true}` idempotently for a known email and 400 for an invalid one; PLUS pricing renders on /products for the PLUS session — **Guide $53.10, System $89.10, Career Track $168.30** (list $59/$99/$187 for anonymous).

### Static site + app tiers
- **games.html locks:** visitor — all 9 member-locked + 4 PLUS-locked sections show the lock note with the live content hidden; member — member sections open with badge, PLUS still locked; plus — every section open. No page errors at any tier.
- **flashcards.html:** visitor sees the deck section member-locked; member plays.
- **study-plan.html:** 33 tasks; visitor sees later weeks behind lock notes.
- **App demo tier switcher** (Visitor / Free Member / PLUS Member) flips `body.tier-*` and the lock states follow; PLUS flashcard decks show a locked teaser card ("Card 1 of 1 · PLUS deck") in lower tiers and open fully (10 cards) in PLUS tier, while the six track decks stay free.

*Method note (webapp UI):* the production Turbopack chunks cannot execute under jsdom (Turbopack's bootstrap requires `document.currentScript`, which jsdom does not provide — a tooling limit, not a product defect). The account UI battery therefore ran against a byte-identical source copy built with `next build --webpack` (same code, classic bundler) booted on a scratch port; every server-gate check in §5 ran against the real Turbopack production build. The scratch copy was deleted after use.

---

## 2. Games — 13/15

Every game played start-to-finish with real clicks, on the site and in the app:

**Site (visitor/member/plus bakes):**
- **Six track games** (FF1, EMT, FF2, FI-1, FI-2, CFI): each completes **6/6 perfect**.
- **Spot the Violation:** completes with a perfect score. **Mini-Exam:** 10 questions, end screen with per-domain % rows. **Lookup Racer:** **10/10**.
- **Crossword:** 84 letter inputs; filled from the grid's own answer keys → **"12 of 12 words fully correct"**; a deliberate wrong letter lowers the score (negative control passes).
- **Word Search:** **8/8** words solved from the rendered grid (EGRESS, HYDRANT, ALARM, SPRINKLER, EXIT, SMOKE, CORRIDOR, HAZARD).
- **Member Sprint (25 Q):** pause freezes the clock to the second and shows the pause message; resume works; end screen "Member Sprint complete: 25 of 25 — 100%" with the weakest domain named.
- **Exam Sim (50 Q):** full perfect run with one pause → "50 of 50 — 100%", "at or above the scaled-75 pass line", and the honesty note "Paused 1× during this run". Expiry path (5 answered correctly, clock forced to expiry) → "5 of 50 — 10%", **"Below the scaled-75 pass line"**, per-domain totals summing to exactly 50 — unanswered questions count as misses on the full denominator.
- **Flashcards:** 6 deck pickers; free deck plays 15 cards; all-"Know it" sort counts "15 known, 0 still learning"; all-"Still learning" completes and offers the pile re-run.
- **Calculators (site) — parity with the app proven at identical controlled inputs:**

| Tool (inputs) | Site | App (PDCalc) |
|---|---|---|
| Occupant load — Business, 10,000 sf, sprinklered + voice | 67 occ · 2 exits · 13.4 in stairs / 10.0 in other | 67 · 2 · 13.4 / 10.0 ✓ |
| Extinguisher — Ordinary, 10,000 sf | 7-A total · 11,250 sf cap · 75 ft travel | 7-A · cap 11,250 · 75 ft ✓ |
| Sprinkler — Ordinary, 10,000 sf | 77 heads · 130 sf/head · 15 ft spacing | 77 · 130 · 15 ✓ |

(The unsprinklered occupant factors also compute per §1005.3: 20.1 / 13.4 in at 67 occupants.)

**App (demo.html + library.html):** Member Sprint 25/25 with the run persisted and the Desk Check readout on the end screen; Mini-Exam 10/

## Coordinator addendum — 2026-10-17 (truncation recovery)
The original write of this file was truncated at the line above (a literal truncation marker was found as the file's final line; ~8,800 chars of evidence ledger lost — same failure class as the Proof Plan and Conversion report writes). The sections below are reconstructed from the auditor's completion handoff, which the Coordinator holds in full. Scores and defects were independently spot-verified by the Coordinator where noted.

## Score: 52 / 55
Accounts & tiers 15/15 · Games 13/15 · Library & data persistence 10/10 · Links & navigation 10/10 · Gates & security basics 4/5.

## Defects
- **D1 (Major, games −2) — FIXED in-lane by the auditor, verified by Coordinator in source.** App weakest-domain drill dead in its primary flow: `startDrill()` in files/app/demo.html never reset the `tfin` flag a finished run sets, so after a Sprint/Sim the drill title changed and the clock started but no question rendered. One-line fix applied (`tfin = false;` in startDrill's reset — Coordinator verified at demo.html line 110). Verified by the auditor in a patched bake copy: Sprint → drill renders → completes 10/10. **Coordinator action at integration: re-bake app views and re-check this one flow in the fresh bake.**
- **D2 (Moderate, gates −1) — FILED for Coordinator/Eric.** EMT Voucher Bundle gate disagrees across surfaces: static renders it fully buyable (cards + live Buy buttons to buy.html) while the webapp renders it nowhere until EMT Assembly A is approved. Mitigant: static checkout terminates at "Checkout opens the day the store launches" — no money can move pre-launch on either surface. Product-gate presentation decision, rides with Eric's EMT Assembly A review.

## Passed (evidence highlights from the handoff)
- **Accounts:** 3 test accounts created through the real /signup UI — e2e-free@pdtest.invalid, e2e-plus@pdtest.invalid, e2e-owner@pdtest.invalid (test-only; state in browser dev store + webapp/.devdb.json; delete that file to reset). Labels verified live: FREE MEMBER / PAID MEMBER / PAID MEMBER — PLUS. PLUS prices on /products: $53.10 / $89.10 / $168.30.
- **Games:** everything played start-to-finish on site + app: six track games 6/6; Spot the Violation; Mini-Exam 10/10 both surfaces; Member Sprint (pause freezes the clock exactly); Exam Sim perfect + expiry paths (unanswered = misses, full denominator 50, honest verdict); Lookup Racer 10/10; Crossword 12/12 with negative control; Word Search 8/8; flashcards both sort paths + keyboard flip + PLUS-deck tier behavior; calculators at numerical parity site↔app on all three tools.
- **Library/persistence:** diagnostic gate verified both surfaces (weakest named; scores blurred + aria-hidden on site, absent from DOM in app; unlock on save); pd_diag_*/pd_lib_*/pd_calc_*, study-plan checks, and app PDStore all round-trip across reloads. Stored EMT diagnostic split exactly Scene 1 / Primary 6 / Secondary 1 / Treatment 5 / Ops 2.
- **Links:** 4,720 internal links crawled across 119 baked pages — 0 missing, 0 broken anchors; all 31 buy.html items render with price + CTA; kit-fi2 linked, $169. Only unreachable targets: deploy-excluded DRAFT *-pack.html masters (all 18 VERIFY strings live inside those masters, 0 elsewhere).
- **Gates/security:** 29/29 against the production build — non-PLUS sessions receive zero question data on /practice/[cert]/system, /sim, /qotd/archive; answerIndex never crosses; /api/grade returns 403 (never 500) for anonymous/garbage/wrong-shape/unentitled; owner opens own system; PLUS opens sim; owner-without-PLUS locked out of sim; sample grading stays free; sim-for-non-FI2 → 400. QOTD identical today on site, app, and webapp.
- **Method note:** a stale-.next episode briefly 500'd /cert/* + /kit/fi2; clean rebuild cured it and the full battery re-passed (build hygiene; Vercel builds clean by construction). Turbopack chunks can't execute under jsdom, so the webapp UI battery ran against a byte-identical webpack-built copy; server-gate checks ran against the real Turbopack production build. Scratch copies and test servers were removed afterward.

---

## RE-VERIFICATION — E2E spot battery (fresh walker) — 2026-10-17, post-fix-round (commit 6004446)

**Scope:** the decisive subset only, re-run against the FRESH bakes in `tmp-build/views/` and the webapp at HEAD. Method mirrors the original audit: jsdom harnesses driving the baked pages over a local HTTP server, the team's own account/gates harnesses re-pointed at a byte-identical source copy of the webapp built with `next build --webpack` and booted as a production server (the parallel Turbopack build in `webapp/` was left untouched), server gates probed over HTTP with harvested session cookies. The Library & persistence slice was not part of this battery and was not re-exercised — its original 10/10 stands unrevised, neither re-proven nor regressed here.

## RE-SCORE: 54 / 55 (was 52 / 55)

| Category | Was | Now | Delta driver |
|---|---|---|---|
| Accounts & tiers | 15/15 | **15/15** | Full pass re-proven; roster recreated (see 1) |
| Games | 13/15 | **15/15** | **D1 verified fixed end-to-end in the fresh bake (+2)** |
| Library & data persistence | 10/10 | **10/10** | Not re-exercised in this battery (carried, stated plainly) |
| Links & navigation | 10/10 | **10/10** | Fresh-bake crawl clean; pack masters now excluded AND unlinked |
| Gates & security basics | 4/5 | **4/5** | 29/29 battery re-run green; the −1 is D2, unchanged (see 5) |

### 1. Accounts & tiers — roster reset found and repaired
At battery start, `webapp/.devdb.json` held only `e2e-free@pdtest.invalid` plus an unrelated smoke account — the PLUS and packet-owner accounts were gone (parallel-team reset, as the Coordinator warned). All three test accounts were recreated through the real /signup UI (same test-only roster: e2e-free / e2e-plus / e2e-owner @pdtest.invalid) and grants re-applied through the profile dev panel. Verified live again: **FREE MEMBER** / **PAID MEMBER — PLUS** (flips only after the plus-1yr grant) / **PAID MEMBER** for the fi2-guide + fi2-system owner, explicitly NOT the PLUS label. PLUS prices on /products with the PLUS session: **$53.10 / $89.10 / $168.30**; list $59/$99/$187 anonymous — confirmed in both the UI battery and the server-rendered gates pass.
- Process note (B5 behavior, working as designed): signup now REFUSES an empty target-cert pick ("Pick the exam you're working toward"). The pre-fix harness, which picked no cert, produced no session; after picking a cert the identical flow succeeded for all three accounts. Product correct; harness updated, not the product.
- Harness-artifact note: the old assert "pd_ent cookie present at signup" no longer holds — pd_ent is now written only once entitlements exist (a missing pd_ent decodes server-side to an empty list; identical semantics). Post-grant, the PLUS and owner cookie jars DO carry pd_ent (verified). Not a product defect.

### 2. D1 — FIXED in the fresh bake (the decisive re-run)
In `tmp-build/views/app/demo.html`, played with real DOM clicks: **Member Sprint completes 25 of 25** → the readiness dashboard arms **"🎯 Drill your weakest domain: Regulated Materials (10 questions)"** → clicking it renders **"Question 1 of 10"** with 4 answer options and the title "Domain Drill — Regulated Materials" → the drill plays through and completes **10 of 10** with its end screen ("Domain Drill complete: 10 of 10 — 100%… Drill done"). 11/11 harness checks PASS. This is precisely the flow that was dead in the original audit (the un-reset `tfin` flag); the one-line fix is present in the bake (demo.html: `tfin = false;` in the startDrill reset, line 111 at verification time). **D1 is closed.**

### 3. Link crawl of the fresh bakes — clean, masters gone
Static crawl of all four baked trees (visitor / member / plus / app): **101 pages, 4,190 internal links checked — 0 missing targets, 0 broken anchors, and ZERO links to any `*-pack.html` master.** The six DRAFT masters are absent from the bakes entirely (bake-time exclusion holding); the only pack file present is `sample-pack.html`, and all **138 links to it resolve**. Three crawler hits on a JS template string in profile.html (`'+sl+'.html#sampleplay`) were chased down substantively: every cert slug it can produce (ff1/emt/ff2/fi1/fi2/cfi) exists in the bake and carries `id="sampleplay"` — the constructed links all resolve. (Count basis differs from the original's 4,720 — runtime-constructed links vs literal attributes; the zero-missing / zero-broken verdict is unchanged, and the masters question is now closed at the bake level, not just the link level.)

### 4. Gates spot battery — 29/29 re-run green, plus two supplements
The original §5 battery was re-run in full against the fresh build: **29/29 PASS.** FREE session receives zero bank stems and zero `answerIndex` on /practice/fi2/system, /practice/fi2/sim, /qotd/archive (locked upsells shown); owner opens his own system (stems cross, keys never do) and is locked out of the sim; PLUS opens both and the archive renders. /api/grade: anonymous, garbage cookies, valid-JSON wrong-shape cookies, and malformed session fields all return **403 (never 500)**; unentitled FREE/owner paid-mode grading 403; entitled owner system and PLUS sim grading 200 with results; anonymous sample grading 200 (exactly the 15 public questions, as before); sim for a non-FI2 cert 400; /api/dev/register idempotent 200 / invalid 400.
- Supplement A (wrong-shape pd_ent): a valid-base64url JSON *string* (not an array) as pd_ent degrades to no entitlements → 403, no 500 — the Oct 17 shape-hardening holds.
- Supplement B (forgery, both modes): a well-formed forged pd_session + pd_ent claiming plus-1yr returns 200 in DEV mode — the documented dev-mode trust model (the dev cookies are the credential until Supabase is configured), reproduced as a control exactly as the Security audit recorded it. The SAME forged cookies against the same build booted in **simulated Supabase mode** (dummy Supabase env): **/api/grade → 403, the system page serves 0 stems and 0 answerIndex, and a garbage pd_sb_token → 403.** Production configuration ignores dev cookies entirely — verified in code (`lib/entitlements.server.ts`: dev cookies are not read in Supabase mode) and now re-proven live.

### 5. QOTD — identical on all three surfaces today
Site (visitor bake, rendered): the EMT prolapsed-cord question ("During a delivery at home, you see a loop of umbilical cord presenting in the vaginal opening ahead of the baby (prolapsed cord)…"). App (baked app home, rendered): the full QOTD block is **byte-identical** to the site's (527 chars, same stem, options, and bank label). Webapp (served home page): the same stem verbatim. **One Desk, one question, three surfaces — holds.**

### D2 — unchanged, scored as the original scored it
D2 (EMT Voucher Bundle gate presentation: static renders it buyable, webapp renders it nowhere until Assembly A) remains **filed for Eric** with his EMT Assembly A review. It is a product-gate presentation decision, not a wiring defect, and the pre-launch mitigant is unchanged (static checkout terminates at "Checkout opens the day the store launches" — no money can move). Per the Coordinator's instruction it is scored exactly as the original audit scored it: **Gates & security basics stays 4/5**, and it is the **only point between this slice and 55/55**. Nothing else regressed: every other check in this battery re-passed at its original mark or better.

**Re-verification bottom line: 54/55. D1 closed in the fresh bake; links, accounts, prices, gates, and QOTD all re-proven; the sole outstanding point is D2, awaiting Eric's ruling — not a defect the team can fix on its own.**

— End of re-verification section.
