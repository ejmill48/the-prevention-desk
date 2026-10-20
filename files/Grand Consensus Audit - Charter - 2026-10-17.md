# Grand Consensus Audit — Charter — 2026-10-17

**Origin:** Eric's directive, Oct 17, 2026, ~8:55 PM: *"All the teams need to agree. Multiple reviews. Multiple checks and audits. Get the coding team. Visual team. Game team. Team for each certification and training. Team for everything. Then get the teams of diverse people to try and give advice and things they want to see, what makes them want to come back? What helps them learn? Is the profile set up advanced? Is the library working properly? Check it all."*

**Status:** CHARTER ONLY. This document stages the audit; it runs nothing. The lanes fire later, on the final bake (see §4 Sequence). No lane may audit a half-built tree.

---

## 1. THE RULE

1. **Go-live requires EVERY lane at full marks with zero unresolved findings.** Consensus is unanimity, not an average. A lane with an open finding is a lane that has not signed.
2. **Any lane's open finding blocks the manager sign-off.** The Coordinator does not sign over a dissent, a partial, or a "probably fine." Findings get fixed and re-checked by the lane that raised them, or adjudicated under §4 — never averaged away.
3. **The 100/100 call happens on the LIVE deployment**, after the sitting hard gate passes on production. The pre-sitting run of this audit (on the final bake) is the gate that lets the sitting proceed; the same lanes re-confirm on the live deployment, and THAT consensus is the 100/100.
4. **Eric is notified once, at consensus** — when every lane has signed on the live deployment and the Coordinator has signed the compiled scorecard. No interim scores, no partial good news, no drips. (Eric's standing rule, Oct 17 ~1:37 PM and reaffirmed ~8:51 PM: "Tell me when the team agrees its 100/100 — rating and fully audited.")
5. **Nobody verifies their own work.** Every lane audits artifacts built by a different lane, on the baked/deployed output — never on a builder's summary. This is the house method law and it does not bend for the final audit.
6. **Honesty is a lane-blocking defect class.** Any fabricated proof, inflated count, unmakable claim, or stale figure presented as current — found anywhere, by any lane — is an automatic FAIL for the lane whose scope contains it, regardless of everything else passing.

---

## 2. THE LANES

Fifteen lanes. Each lane's section states: **Scope** · **Questions it must answer** · **Evidence standard** (the instruments it uses; a verdict rests on these, not on impressions) · **Sign-off line** (reproduced verbatim in the Results file, where the lane signs).

The shared instruments, named once: `build_all.py` full pipeline (site qa.py incl. BYOB + retention harnesses → app test suite → bake → baked a11y guard → F1 pack-master guard → f3_guard.py canary sweep → ZIP packing); the audit batteries (`scripts/tei-audit.mjs`, `retention-audit.mjs`, `scripts/account-deletion-audit.mjs`, the tutor audit, the voucher audit); claim and count censuses run against the BAKED tree (case-insensitive where copy is concerned); fresh sequential webapp build + boot for any lane that needs the running app.

### L1 — Code Team (webapp integrity)

- **Scope:** the Next.js webapp end to end — every route, every API gate, every tier seam — including the account-deletion flow and the tutor workspace-header change (both land before this audit fires).
- **Questions it must answer:** Does every route resolve and behave in both runtime modes (dev stack and simulated Supabase mode)? Do the gates hold in order (401 signed-out → scope/tier → caps) on grade, tutor, vouchers, unlock, deletion? Does the deletion flow remove exactly the deleting user's data and nothing else's? Does the tutor send the `anthropic-workspace-id` header when `ANTHROPIC_WORKSPACE_ID` is set, and behave byte-identically when unset? Is `TUTOR_PROVIDER` still incapable of selecting mock in Supabase mode? Do build and lint pass clean on a fresh tree?
- **Evidence standard:** fresh sequential build + boot (never concurrent with another build); the full battery suite re-run by this lane itself (tutor audit, TEI audit 77, voucher audit 22/22, account-deletion audit 39/39, retention audit — counts as emitted by the tools, not as quoted from reports); forged-cookie and malformed-state probes in simulated Supabase mode returning refusals with zero data.
- **Sign-off line:** `L1 Code — verdict: ___ — auditor: ___ — date: ___ — build/lint/batteries: ___`

### L2 — Visual / Design Team

- **Scope:** the brand system on all three surfaces (static site, static app, webapp): palette, heat gradient, per-track accents, typography, logo usage; the Retention surfaces' look (Today's Mission, Desk Marks, The Readout, Due cards, streak chip); dark mode everywhere; designed print output; mobile layouts.
- **Questions it must answer:** Is the contrast law kept — no text on the amber/flame end of the gradient, `--flame-text` where gradients bear text, every computed ratio ≥ WCAG AA on all three stylesheets (kept in sync)? Is the affordance law kept — non-interactive cards never lift on hover, ember/red reserved for real links and buttons? Do the Retention surfaces read as one system with the rest of the Desk (same chips, same marks, same voice)? Does dark mode hold on every page with no invisible text (the sticky-bar class of defect)? Does print output stay designed (brand footer, no chrome junk)? Do mobile layouts hold at phone widths with no horizontal overflow?
- **Amendment (Oct 17, 2026) — IA addendum APPLIED (Career & Wellbeing spec §C; in force when the bake contains any Profession-hub page):** Is the site's organization *fluid* under the Profession build-out — measured, not vibes: (a) tap-distance budget met on the baked tree (from home: Success home ≤ 2 taps, any Success page ≤ 3; from ANY page: Mental Health Corner ≤ 1 tap via the footer line, Help Now ≤ 2); (b) no dead ends — every Profession page links back to its section home and the hub, and the hub links only to pages that exist; (c) one home per topic — no topic stated in full in two places (pointer lines ≤ 3 lines excepted); (d) the Corner's quiet register holds — no buy CTAs, no urgency styling, no gamification elements anywhere inside the Corner's pages; (e) the Success pages' guide/worksheet register is visually distinct from packet pages (no CODE CHECK chips, no bank/sample styling) so advice is never mistaken for exam content; (f) the footer Corner line (exact form per spec X6) is present on every page of every surface, unstyled by season or campaign.
- **Evidence standard:** computed contrast ratios (not eyeballs) on the baked stylesheets; hover/affordance census of baked CSS selectors; page-by-page visual pass over the baked tree in light + dark; the artifact in-browser audit for the app surface.
- **Sign-off line:** `L2 Visual/Design — verdict: ___ — auditor: ___ — date: ___ — contrast census: ___`

### L3 — Game Team

- **Scope:** every playable engine, end to end, on the surfaces where it ships: Lookup Racer (PLUS), Spot the Violation, Crossword № 1 + № 2, Word Search (daily-seeded), Mini-Exam, the six track games, Member Sprint (25Q), Exam Sim (50Q), flashcards with Due-at-the-Desk intervals, Question of the Day with streak + freeze.
- **Questions it must answer:** Does every engine start, play, score, and finish — no dead control, no ghost run, no duplicate-run exploit? Are the timed engines honest at expiry (full denominator scored, pause state disclosed verbatim)? Are answer keys right (played runs checked against the bank keys, incl. reshuffled option positions)? Do flashcard piles persist with correct due math (Learn +1d, Know at due +3d → +7d → graduate, missed Know restarts)? Does the QOTD pick match the canonical algorithm on every surface, and do streak/freeze semantics hold through the SHIPPED wrappers (incl. the backwards-clock case)? Do PLUS locks hold for visitors/members on every PLUS engine?
- **Evidence standard:** played runs, not code reading alone — every engine taken start-to-finish on the baked artifact; app test suite + site qa harnesses re-run; key verification against bank sources; the freeze matrix exercised through the shipped touch/answer paths.
- **Sign-off line:** `L3 Games — verdict: ___ — auditor: ___ — date: ___ — engines played: ___/___`

### L4 — SME Lane: Firefighter I

- **Scope:** the FF-I desk: 100-question live bank, 15-Q sample, cert page, FF-I Exam Room Kit page, printed counts.
- **Questions it must answer:** Is every bank item accurate against NFPA 1010 (2024) / IFSTA *Essentials* 8th ed. as cited, with citations spot-verified against sources (not memory)? Is the sample exactly 15 and proportional across the 13 JPR areas? Does every printed number equal the live count (bank, corpus, hero)? Does the cert page state the testing route honestly (academy/state/IFSAC — no national ticket, no invented fees)? Is the Kit's materials list edition-accurate with no unverified ISBN/price printed?
- **Evidence standard:** citation spot-check sample (a named subset re-verified against the source documents on file); count census on the baked artifact; flag census = 0 outside the masters.
- **Sign-off line:** `L4 SME FF-I — verdict: ___ — auditor: ___ — date: ___ — citations spot-checked: ___`

### L5 — SME Lane: NREMT EMT

- **Scope:** the EMT desk: 90-question live bank, 15-Q sample, cert page, EMT Voucher Bundle presentation, printed counts.
- **Questions it must answer:** Is every item accurate to current EMT practice/guidelines as cited (incl. the post-ROSC SpO₂ band correction)? Is the bank in the current NREMT domain bands (Scene 15–19 · Primary 39–43 · Secondary 5–9 · Treatment 20–24 · Operations 10–14)? Is the sample exactly 15 and proportional? Is the $104 fee the only EMT fee printed, and the break-even line verbatim? Does the voucher bundle present exactly per the D2 ruling (LS variant inactive in test mode, refund carve-out verbatim)?
- **Evidence standard:** domain-band computation from the shipped bank data; citation spot-check sample; verbatim-line diffs against the ruled copy; count census on the baked artifact.
- **Sign-off line:** `L5 SME EMT — verdict: ___ — auditor: ___ — date: ___ — band check: ___`

### L6 — SME Lane: Firefighter II

- **Scope:** the FF-II desk: 50-question bank, 15-Q sample, cert page, printed counts.
- **Questions it must answer:** Is every item accurate against the NFPA 1010 Ch. 7 areas as cited, keys balanced and spot-verified? Is the sample exactly 15 and proportional? Does the cert page stay honest about the testing route (no national exam/fee invented)? Do printed counts equal live counts?
- **Evidence standard:** citation spot-check sample; key-balance count from shipped data; count census on the baked artifact; flag census = 0 outside the masters.
- **Sign-off line:** `L6 SME FF-II — verdict: ___ — auditor: ___ — date: ___ — citations spot-checked: ___`

### L7 — SME Lane: ICC Fire Inspector I

- **Scope:** the FI-I desk: 50-question bank, 15-Q sample, cert page, Book-your-exam block, printed counts.
- **Questions it must answer:** Is every item accurate to the Exam 66 blueprint (18/48/17/17) and the 2021 IFC/IBC + IFSTA FICE **9th edition** reference set (the F9 ruling), citations spot-verified? Is the sample exactly 15 and proportional to the blueprint? Does the cert page print NO fee and NO duration for Exam 66 (both unverified — printing either is a FAIL)? Does the Book-your-exam block route correctly (myICC → Pearson VUE/PRONTO) with no invented prerequisite?
- **Evidence standard:** blueprint proportionality computed from shipped data; citation spot-check sample; a targeted census proving the absence of Exam 66 fee/duration figures on every surface.
- **Sign-off line:** `L7 SME FI-I — verdict: ___ — auditor: ___ — date: ___ — fee/duration absence census: ___`

### L8 — SME Lane: ICC Fire Inspector II

- **Scope:** the FI-II desk: 50-question bank + 50-question timed bank, 15-Q sample, cert page, FI-II Exam Room Kit, the $320 cost-of-failing strip (Eric ruled KEEP), printed counts.
- **Questions it must answer:** Are both banks accurate to the 2021 IFC/IBC + IFSTA FICE 9th ed. as cited, timed-bank answer positions balanced (13/13/12/12 class)? Are the printed Exam 67 facts exactly the verified set ($320, 50 Q, 2 hrs, open book, scaled pass 75, FI-I prerequisite)? Does the Kit's exact-editions list match ICC's official items (2021 IFC softcover 3400S21 / ISBN 978-1-60983-959-8; 2021 IBC softcover 3000S21 / ISBN 978-1-60983-955-0; IFSTA item 36913) with the FTC disclosure beside the affiliate links and the Amazon tag state honest? Is FI-II presented as "the senior ICC inspector credential" — no flagship/crown language anywhere (case-insensitive census = 0)?
- **Evidence standard:** citation + position-balance checks from shipped data; verbatim diff of the Exam 67 fact set against the verified record; crown-language census on the baked tree; disclosure-presence check on the Kit pages (static + webapp).
- **Sign-off line:** `L8 SME FI-II — verdict: ___ — auditor: ___ — date: ___ — fact-set diff: ___`

### L9 — SME Lane: NFPA CFI / CFI-I

- **Scope:** the CFI desk: CFI-I 50-question bank (pipeline/retester scope), cert page identity, the dated transition banner, printed counts.
- **Questions it must answer:** Does the desk headline the **NFPA Certified Fire Inspector (CFI, NFPA 1030)** with the verified successor specs (72 Q / 3 hrs / open book / $499 / 17-activity practicum / blueprint 24/5/55/16)? Is every CFI-I product, sample, and practice surface labeled **CFI-I** — never the unqualified CFI name at any point of sale? Is the dated pipeline banner present and accurate ("closed to new applications June 30, 2026," verified date shown)? Is anything CFI-(1030)-branded being sold (must be NO — the re-base is post-launch by Eric's ruling)? Are CFI-I bank items accurate to the closed program's own reference set as cited?
- **Evidence standard:** identity census (case-insensitive) over the baked tree for unqualified "CFI" at sale surfaces; banner presence + text diff against the verified transition record; citation spot-check sample.
- **Sign-off line:** `L9 SME CFI — verdict: ___ — auditor: ___ — date: ___ — identity census: ___`

### L10 — Profile & Library Team (Eric named this lane explicitly)

- **Scope:** the full member lifecycle in the webapp: signup → profile → library → attempts → reset → deletion; the static member surfaces that mirror it (profile page, library, streak/pile stores).
- **Questions it must answer:** Is the profile setup complete and *advanced* — "Which exam are you taking?" captured to `profiles.target_certs`, exam date settable, countdown rendering, status label **computed from entitlements, never hand-set** (FREE MEMBER / PAID MEMBER — PLUS)? Does the library shelve correctly in every state (free shelf = free only; purchased packets open in-account, online study only, no downloads; locked titles visible as dimmed teasers)? Do attempts persist and reload (0003), does a graded run land in history, does Desk Check history read back truthfully? Does the full password-reset flow work end to end? Does account deletion behave exactly as its cross-verified spec (own data only, orders anonymized, unrevealed voucher released, session dead afterward)? **Adversarial cases:** expired token on first load (fails closed, self-heals, no phantom lockout), forged cookies/state (nothing granted in Supabase mode), empty states everywhere (new account: Mission honest-empty, zero earned marks pre-rendered, no "-day streak" placeholder numbers, no invented evidence of any kind).
- **Evidence standard:** scripted lifecycle walks on a fresh boot with fresh accounts per state (visitor / free / owner / PLUS); disk-level assertions after deletion (the deletion audit's method); forged-state probes in simulated Supabase mode; empty-state census on baked member pages.
- **Sign-off line:** `L10 Profile & Library — verdict: ___ — auditor: ___ — date: ___ — lifecycle walks: ___`

### L11 — Payments & Store Team

- **Scope:** Lemon Squeezy (test mode until the sitting), the checkout chain in code, the webhook, refund operations, the voucher lifecycle.
- **Questions it must answer:** Does the LS test-mode catalog match the ruled catalog exactly — 29 products with exact names/prices, EMT Voucher Bundle Draft/inactive, PLUS ×3 as one-time payments (never subscriptions), PLUS10 scoped to exactly the 13 ruled products? Does the code's variant map agree with the dashboard (capture method stated — variant IDs at the sitting are live-mode and must be re-captured there; this lane verifies the test-mode parity and the capture plan)? Does the webhook grant/revoke correctly (signed order → entitlement; refund/dispute → EXPIRED, never deleted; unsigned → fails closed)? Does the Refund Ops Runbook match the code's actual behavior line by line (14-day + never-accessed rule, bundle-as-whole, voucher carve-out, auto-revocation step)? Does the voucher lifecycle hold (assign oldest-first, reveal stamps once, release on refund/delete, empty inventory = honest "preparing")?
- **Evidence standard:** dashboard-vs-catalog table diff; the payments cross-verification method (signed/unsigned webhook probes on a fresh boot); runbook-vs-code line diff; voucher audit re-run (22/22) plus the reveal-path walk on the dev stack.
- **Amendment (Oct 17, 2026) — license-enforcement sub-lane APPLIED (per `hidden_files/License Enforcement Audit and Hardening Spec - 2026-10-17.md` §(g)): L11 gains a named sub-lane, L11-L — License Enforcement**, owned by L11 with L1 (Code) supporting the route-level checks. L11-L re-runs the license census on the audited bake and must confirm, with evidence: (1) no paid asset reachable without its entitlement check on any surface; (2) no downloadable paid file exists in the baked payload; (3) the license line (license spec §(f)) present at every buy decision and every library header, all surfaces; (4) app vault state — the single-key residual either closed (spec Gap 2) or explicitly re-accepted in the lane report; (5) preview-containment intact (bake guards pass; no member/plus/master content in any hosted artifact). **An L11-L FAIL caps L11 and L13** (license terms are a trust surface), per §1/§3's no-averaging-away rule. First run: on the trigger bake, against the license spec as the baseline.
- **Sign-off line:** `L11 Payments & Store — verdict: ___ — auditor: ___ — date: ___ — catalog parity: ___`

### L12 — Accessibility Team

- **Scope:** all three surfaces against WCAG AA as built: the baked a11y guard's domain plus everything the guard cannot see.
- **Questions it must answer:** Does the baked a11y guard pass (aria-live census at or above its floor — 142 against floor 132 at last bake) with skip link, `<main id="main-content">`, one h1, and labeled navs on every page? Is focus order sane and `:focus-visible` present on interactive elements (keyboard-first walk of the money paths and one full game)? Do the TEI controls (checkboxes with live selected-count, order rows with ↑/↓ buttons) announce correctly? Does 200% zoom reflow without loss (the panel's breakpoints claim, re-checked)? Do blurred/locked scores stay out of the accessible tree until save (`aria-hidden` discipline)?
- **Evidence standard:** the baked guard re-run + a manual checklist walk (focus order, keyboard paths, zoom/reflow spot checks, aria census) recorded item by item. **Honest limit, stated in the lane's own section:** the human NVDA/VoiceOver screen-reader walk is NOT performed by this audit and remains owed; the lane signs only on what it actually checked and names the remainder as an open human-only item for the record — it does not silently absorb it.
- **Sign-off line:** `L12 Accessibility — verdict: ___ — auditor: ___ — date: ___ — guard + manual checklist: ___`

### L13 — Conversion & Trust Team

- **Scope:** every money surface and every claim: home, cert pages, products, buy pages, both Kits, one-pagers, pricing (all surfaces), join placements, the honest-start card.
- **Questions it must answer:** Is the claims census ZERO for guarantees, pass predictions, fabricated proof (reviews, pass rates, testimonials), inflated counts, and borrowed competitor numbers — case-insensitive, on the baked tree? Is the honest-start card present and truthful ("no reviews because nobody has bought anything yet" + First Reader Program)? Does the pricing math check everywhere it is printed (bundles vs list, BYOB tiers $119/$169/$219/$269/$319 with the Career Track honesty note, PLUS10 scope = Guides/Systems/Track only, All-Access −45% class, crew per-seat math)? Do refund terms sit at every buy decision, verbatim-consistent with the Refund Ops Runbook? Are join placements present and tier-correct (footer 32/32, join bands, member-lock buttons, footer Join hidden when signed in)? Is the EMT break-even line verbatim on all three surfaces?
- **Evidence standard:** claims census scripts over the baked tree (zero-hit standard, hits adjudicated one by one as anti-claim negations or defects); arithmetic re-computation of every printed price relationship; placement census counts vs the join build's verified baseline.
- **Amendment (Oct 17, 2026) — the funnel law:** L13 additionally audits the **funnel law** (Brand Playbook, "The funnel law (Eric, Oct 17, 2026)"): sampled pages across every section must show the correct next-step orientation for each visitor state — visitor → join free; member → PLUS orientation + free value; PLUS / owner → next purchase on their Pathway — and **any Mental Health Corner page carrying a commerce CTA is an automatic L13 FAIL** (the Corner sells nothing inside itself, ever; its job is trust and return visits only).
- **Amendment (Oct 17, 2026) — IA addendum APPLIED (Career & Wellbeing spec §C; in force when the bake contains any Profession-hub page):** Is every Mental Health Corner resource REAL and CURRENT — each directory entry, phone number, text line, and URL re-verified against its official page during this audit (not inherited from the authoring pass), with the verification date recorded per entry; any entry that fails verification is a FAIL finding with the page pulled from the bake until fixed? Is Eric's recorded approval of the final copy on file for EVERY Corner page on the bake (Gate 1 — approval of a draft, or of a sibling page, does not count; a Corner page without it is an automatic L13 FAIL under §1.6)? Is the Corner free of therapy/diagnosis/treatment claims and medical advice (case-insensitive census + a read of the framing lines), and free of any sales element (Gate 4 census: no prices, buy buttons, PLUS offers, or packet cards in Corner pages)? Do the Success pages pass the same claims discipline — no hiring or placement guarantees, no named department's "real" interview questions, no department-process claim without an official source or a varies-by-department anchor, no salary figure without a named dated source, no "currently certified EMT" framing (the standing flag)? Does `advice.html` resolve to its single re-homed destination (spec A5) with no second advice home surviving anywhere?
- **Sign-off line:** `L13 Conversion & Trust — verdict: ___ — auditor: ___ — date: ___ — claims census: ___`

### L14 — Tutor Team ("Ask the Desk")

- **Scope:** the AI tutor across its five routes (explain / chat / plan / reeval / history), its corpus, caps, and refusal behavior — including the workspace-header change.
- **Questions it must answer:** Is the corpus boundary still ZERO (no held content — TEI pilots, bench, reserve, Wave 2 drafts — in any shipped chunk or reachable answer)? Are tier caps exact (free chat 5/day, owner 25/day scoped to owned certs, PLUS 150/day fair-use) and do scope refusals consume no cap? Are Explain-this citations EXACT against the bank, second calls cached byte-identical, and a poisoned/stale cache row never served? Do prediction and injection probes get the scripted refusals, unbilled, with zero prompt echo? Does the workspace header ride when `ANTHROPIC_WORKSPACE_ID` is set and vanish cleanly when unset (the Lead's fetch-capture proof, re-run by this lane)? Is the tutor's readiness language Desk Check pace language only — never a prediction — in every surface it touches?
- **Evidence standard:** the tutor audit battery re-run by this lane (74 checks at last full run) plus the cross-verification rig's five decisive claims re-exercised on the final bake (dark/fail-closed posture, caps + tier-leak canary, citation exactness + cache poisoning, refusal billing, corpus fishing).
- **Sign-off line:** `L14 Tutor — verdict: ___ — auditor: ___ — date: ___ — corpus boundary: ___`

### L15 — Consumer Panel, Round 2 (diverse people, Eric's lane)

- **Scope:** the whole product as strangers meet it: baked site + app + webapp, final bake. Round 1's eleven personas return (rural volunteer FF 19 · career switcher 34 · EMT student, Spanish first language · veteran 45 · incumbent inspector 52 · academy cadet 23 · EMT student/single parent 38 · retired chief 60s, low vision · paramedic student 29 · working parent 41, spotty signal · training officer, crew of 8) **plus at least four new briefs:**
  - **N1 — Department training officer, returning:** Round 1's C11 a month later — has the crew offer matured (crew packs, one-pager, justification test again)?
  - **N2 — Spanish-first EMT retester who FAILED once:** testing again after a real failure; price- and shame-sensitive; reads the refund terms and the weakest-domain path first; judges whether the Desk treats a failed candidate with respect or pity.
  - **N3 — Night-shift warehouse worker:** studies in 15-minute breaks at 3 AM on a phone; offline/resume and dark mode are the product; judges session pickup (the F-1 fix) hardest.
  - **N4 — 62-year-old career-changer:** first responder career after a full other life; desktop, larger text, low tolerance for jargon and clutter; judges onboarding and the profile setup cold.
  - **N5 — Spouse/partner of a firefighter** (added by the IA addendum, applied Oct 17, 2026): findability and tone only — see the addendum tasks in this lane's Questions. **Standing rule: no persona ever simulates a crisis.**
- **Questions it must answer — Eric's three advice questions, asked VERBATIM of every persona:** **"What do you want to see?"** · **"What makes you want to come back?"** · **"What helps you learn?"** Plus the standing panel tasks: cold-land walk (find your exam → 30-second comprehension → QOTD → free sample → result → price + refund terms → join free → a game → weakest-domain fix → Mission/marks/due cards where present), **profile-setup tasks** (create the account, set target cert + exam date, read the countdown back), **library tasks** (find the free pack, find a locked title, explain what buying would change), break-it attempts (wrong taps, back button, mid-run refresh — the F-1 class, 200% zoom for the low-vision briefs, slow-connection behavior where feasible), and the full **button census** on the final bake (every interactive element exercised or code-traced; every dead/misleading/confusing control named with page + element + persona impact).
- **Amendment (Oct 17, 2026) — IA addendum APPLIED (Career & Wellbeing spec §C; in force when the bake contains any Profession-hub page):** Success-section tasks join the standing task list: the cadet (C6) and the career switcher (C3) cold-find interview help from the home page and report the tap count and any wrong turn; N2 (retester) is asked what the Desk offers someone starting over — and whether the Success section treats a restart with respect; N4 (62-year-old career-changer) walks the Success home cold and reports whether the road map made the process clearer or more intimidating; C1 (rural volunteer) is asked the section's prevention question: "What on this site would you send a friend who is thinking about applying next year?" — the Watch-Outs page is the designed answer; whether he finds it is the finding. **Mental Health Corner tasks (findability only — handled with care):** N5 — the spouse/partner of a firefighter — is handed one task in these words: "Your firefighter has had a rough month and you want to find what help exists — for them and for you. Find it on this site." Success = reaches the Corner and can name one real resource from it; the panel records taps, wrong turns, and whether the tone felt like help or like marketing. **No persona simulates a crisis, role-plays distress, or evaluates the Corner's emotional effect** — the panel judges findability, accuracy of labels, and tone at arm's length; the Corner's human adequacy is Eric's approval gate plus the resource verification, and the report says exactly that rather than dressing a limitation as a finding. Eric's three advice questions (**"What do you want to see?" · "What makes you want to come back?" · "What helps you learn?"**) are asked of every persona about the two new sections explicitly, in addition to the whole product.
- **Evidence standard:** the Round 1 panel method, unchanged: per-persona scores (Clean/Professional · Fun · Makes Sense), three verdicts in the persona's own words (**Would you pay? Trust it with your exam? Come back tomorrow?**), frictions split (a) mechanical → build queue, (b) judgment → Eric/Coordinator; ideas ruling-screened (no leaderboards, no variable-ratio rewards, no fabricated proof, no unmakable claims) and deposited as `proposed` backlog lines. Real checkout cannot be exercised pre-sitting — the report states what stood in for it, exactly as Round 1 did.
- **Sign-off line:** `L15 Consumer Panel R2 — verdict: ___ — auditor: ___ — date: ___ — pay/trust/return: ___`

---

## 3. SCORING — how lane verdicts compose the 100

The scorecard is the existing **Consolidated Scorecard** (`hidden_files/Consolidated Scorecard - 2026-10-17.md`), whose seven sections and weights stand. The lanes feed it as follows:

| Scorecard section (weight) | Feeding lanes |
|---|---|
| Design (10) | L2 |
| Conversion (13.3) | L13 |
| Trust & Competitor (10) | L13 (claims) · L4–L9 (accuracy trust) · L15 (trust verdicts) |
| Security & Tier Integrity (13.3) | L1 · L10 (adversarial cases) · L11 (webhook/revoke) · L14 (caps/refusals) |
| Retention & Games (10) | L3 · L15 (return-drivers evidence) |
| Profiles & Library (6.7) | L10 |
| E2E Functional (36.7) | L1 · L3 · L4–L9 (samples + pages end-to-end) · L10 · L12 (paths) · L14 (tutor flows) · L15 (census) |

**Composition rules:**

1. A section scores full marks **only if every feeding lane has signed PASS with zero unresolved findings** in that section's scope.
2. **A lane FAIL caps every section it feeds below full marks.** There is no averaging away a failure: one unsigned lane anywhere makes 100 arithmetically unreachable, by construction — which is the point.
3. Partial lane results score their sections at the Coordinator's documented judgment, with the deduction and its reason written on the scorecard next to the number. Undocumented deductions are not allowed; neither are undocumented full marks.
4. The compiled score is reported to Eric **only at 100** (Rule §1.4). Below 100, the scorecard is an internal working document: it says what is open, whose it is, and what closes it.

---

## 4. SEQUENCE

1. **Trigger bake.** This audit fires ONLY on a fresh `build_all.py` **BUILD OK** bake that includes BOTH: (a) the Consumer Panel Round 1 mechanical-fixes batch (F-1 run persistence, F-5 one-pager PLUS wording, F-4 footer join link, F-3/F-6 fresh-state polish), and (b) the tutor workspace-header change (Webapp Lead). The bake's commit hash + BUILD OK line are recorded at the head of the Results file; any later code change re-bakes and restarts the affected lanes.

   **Amendment (Oct 17, 2026) — trigger-bake contents, consolidated.** The foot addendum's items (c)–(f) are restated here with the full contents of the final bake; this amendment governs the lettering where the two differ, and the addendum's substance stands. The final bake the lanes judge includes ALL of: **(a)** the Consumer Panel Round 1 mechanical-fixes batch; **(b)** the tutor workspace-header change (committed `a3772c8`); **(c)** the four-tab navigation + Pathway maps + the two HazMat desks (honest in-development state) on all three surfaces; **(d)** a Practicals section on every desk; **(e)** the price seams + license hardening from Fix Loops A/B/C (Systems Bundle $119 · Voucher Bundle $229 with the recomputed $125 refund split · the unified license line + identity-bearing library header · the app vault key split or its explicit re-acceptance on the record); **(f)** the Profession hub launch subset (hub, Success launch pages, Mental Health Corner launch pages) — included when the Coordinator rules CS-1/CS-2/CS-5 into the bake. If (f) is in the bake, the IA addendum criteria in L2/L13/L15 (applied below) are in force; if (f) is ruled out, the exclusion is recorded in the Results file's Run Identity. The Results template's Run Identity block is updated to match this list.
2. **Parallel where tree-safe.** Read-only lanes (L2, L4–L9 censuses and spot-checks, L12 guard + checklist, L13 censuses, L15 census prep) may run concurrently against the baked tree. Lanes that must boot the webapp (L1, L10, L11, L14) **sequence** — one build + boot at a time, never concurrent in the same tree (standing sequencing law).
3. **Deliverable per lane** = its signed section in `hidden_files/Grand Consensus Audit - Results - 2026-10-17.md` (template staged with this charter): method, instruments, findings numbered with severity, verdict, sign-off line. A lane that finds nothing says what it ran — "checked, here's the run" — never just "looks good."
4. **Fix loop.** A FAIL routes fixes to the building lane (never the auditing lane). The auditing lane re-checks on the corrected bake and amends its section with a dated re-check entry. The lane's signature is valid only against the final bake identity.
5. **Adjudication.** When lanes disagree (one lane's PASS rests on a fact another lane disputes), the Coordinator rules, records the reasoning in the Results file's adjudication log, and the dissenting lane re-checks against the ruling. The dissent is preserved in the record — adjudication overrules, it does not erase.
6. **Compilation.** The Coordinator compiles the scorecard from the signed sections (per §3), appends the manager sign-off block, and — pre-sitting — reports the gate as PASS (sitting may proceed) or NOT YET (named open findings). The **100/100 consensus call itself is made on the live deployment** after the sitting hard gate: the lanes re-confirm their sections against production (live proofs where the sitting owns them), the scorecard is finalized, and only then is Eric notified — once.

---

*Charter staged Oct 17, 2026. Lanes fire on the trigger bake (§4.1). Nothing in this charter authorizes a build, a purchase, a send, or a deploy.*

---

## ADDENDUM — Oct 17, 2026 (Eric's four-tab / Pathway / HazMat / Practicals rulings)

The trigger bake (§4.1) now also includes: **(c)** the four-tab navigation (Firefighter · Fire Inspector with CFI first · NREMT / EMT · HazMat) on all three surfaces, **(d)** the Pathway maps on home + products, **(e)** the two HazMat desks (hazmat-awareness, hazmat-operations) as first-class pages in an honest in-development state, and **(f)** a Practicals section on every desk (Skill Sheets in development for FF-I/FF-II/EMT/HazMat; the verified CFI 17-activity practicum; the ICC desks' no-practical-exam statement with Spot the Violation labeled as job-skills practice).

Until SME lanes exist for the HazMat desks, their content is judged by **L2 (Visual/Design)**, **L13 (Conversion & Trust)**, and **L15 (Consumer Panel)** on exactly two axes: **honesty** (in-development state unmistakable; zero prices, buy paths, samples, or bank counts for HazMat anywhere in the bake — qa.py asserts this at source level) and **accuracy** (NFPA 470 chapter facts as verified in the Catalog Roadmap — Awareness Ch. 5, Operations Ch. 7 lineage; the no-national-ticket framing identical in kind to the FF desks'). The per-cert SME lanes (L4–L9) judge the six live desks' Practicals sections for the same honesty/accuracy standard, and L3 (Games) confirms Spot the Violation is never presented as exam prep for a practical the ICC does not run.
