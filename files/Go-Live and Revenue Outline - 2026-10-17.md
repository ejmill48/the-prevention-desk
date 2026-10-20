# Go-Live and Revenue Outline — The Prevention Desk
**Written Oct 17, 2026 (Coordinator), at Eric's direction.** This is the working outline: what stands between today and a live, money-making Desk, in order. Detail lives in the linked files; this doc is the map.

Eric's bar for the launch, in his words (Oct 17): *"This site is meant to make money. Advertise it. People won't pay for a half ass site. It needs perfection and to be professional, appealing, interactive and fun."* Every gate below exists to meet that bar before a stranger is asked for money.

---

## Part 1 — Get it live (the sitting, already approved and running)

Execution detail: `Launch Tap-Through Pack - 2026-10-17.md` (paste-ready) and `Launch Sitting Checklist.md` (the gates). Eric's total hands-on time ≈ 25 minutes; everything else is Slappy + the Desk Team.

1. **WA business license** — ✅ FILED + PAID Oct 17, 2026 (My DOR, confirmation 0-054-653-018, $55 ACH). UBI pending DOR processing (~10 business days; look up ≈ Oct 30–31, 2026). Nothing owed by Eric on this step.
2. **Lemon Squeezy** — Eric creates account + KYC (~12 min of taps) → Slappy creates the 29 variants from the pack's table — 28 live at launch (the EMT Voucher Bundle variant is created but stays inactive until the store goes live; its EMT gate opened Oct 17, 2026 with Assembly A), PLUS ×3 as one-time products, the PLUS10 discount code scoped to the 13 in-scope products, webhook + secret.
3. **Supabase** — Eric creates the project (~3 min) → migrations 0001 → 0002 → 0003 → 0004 → 0005 → 0006 → entitlements order_id unique index → 8 env vars set (map in the pack).
4. **Deploy to Vercel** — Slappy deploys; Pro plan ($20/mo, Eric's tap) before the first order (Hobby is non-commercial).
5. **GO-LIVE HARD GATE — the launch stops if any check fails:** Supabase mode active in production; /api/dev/register refuses (409); forged entitlement cookie grants nothing; /api/grade 403s re-proven on the production URL; npm audit run from a reachable network (blocked from the build VM by policy — runs from Eric's network or post-deploy); host rate limits on /api/grade + auth.
6. **Test-order sweep** — Lemon Squeezy test mode: one order per family (guide, system, upgrade, bundles, Career Track, All-Access, PLUS ×3), webhook 200 + granted, entitlement on profile, paid page opens; a PLUS member's second purchase proving the 10% is actually CHARGED; one refund proving entitlement revocation.
7. **DNS + go live** — Eric sets a fresh Porkbun password via the secure form (~2 min) → parking records deleted, Vercel records added → thepreventiondesk.com resolves to the real Desk. HereToHelp@ starts on Porkbun free forwarding. Analytics activated.
8. **Live readiness pass** — Desk Team re-runs the full battery on the production deployment (the pre-launch round passed locally, commit c705379, cross-verified). Then Slappy's full browser click-through QA on the live host. S9 ruling applied: DRAFT masters excluded from the deploy.
9. **After the domain is live:** Google Play listing — the ONLY store submission (Eric's rulings, Oct 17): TWA wrap of the PWA, $25 developer account (Eric's tap), after the Security F3 remedy is built and cross-verified; as a personal (sole-proprietor) account it needs a closed test of ≥12 testers for 14 consecutive days before the production application, so realistic Play go-live is ~3–4 weeks after the domain. **Apple App Store is DEFERRED:** decided at the first monthly review on 30 days of traffic data; iPhone is covered by the PWA install path meanwhile. Facebook Page creation folds into a login sitting — social is parked until the site is live, per Eric.

**Quality gates that must hold at go-live (the "no half-ass" list):** pipeline BUILD OK with the full qa suite; ⚠️ VERIFY leak count 0 on every surface; answer-position balance within guard; one h1 + skip link + main on every page; dark mode AA on all three stylesheets; refund line under every checkout button; no "200 questions," no singular tagline, no personal name, no street address anywhere customer-facing (census-verified).

## Part 2 — Make it the best (quality, interactivity, fun — continuous)

- **Persona Review Rotation** (standing directive): P1–P7 rotate; reports are "Round N findings," never "reviewed and good." Next round targets the NEW material: Desk Check first impressions (P2 EMT student), the FF-I sample report (academy candidate), the accuracy block (P4 inspector), readability on an older phone (P6).
- **Monday Keeper** (cron, first run Oct 19): one specialist lane deep per week — Designer → Code → Accessibility → Conversion → SME — re-checking the previous round's fixes first, plus source watch, integrity sweep, backups with a monthly restore drill.
- **Interactivity roadmap:** TEI question-type engine (pilots already drafted in EMT Wave 1: 4 ordering + 6 multi-select) → CAT-style adaptive trainer (Phase 2 spec) → daily Spot-the-Violation scene rotation → Lookup Racer personal bests → "why it matters on the job" line per rationale (approved workstream, FI-II first).
- **Content waves (Eric ruled Oct 17):** EMT bank 50 → 150 → 300 → 600 → 1,000+; FF-I 50 → 100 (drafted) → 300 → 600 → 1,000. Every wave behind Eric's accuracy pass; every printed number exactly true (claims calendar in the Proof Plan).
- **Proof builds:** Desk Check (DONE on webapp; static+app in build), published sample weak-spot report, accuracy-proof block ("Checked against the current standard" — EMT remap line gated on Eric's Assembly A approval), First Reader Program activation at launch, public corrections log.
- **Exam-scheduling links (Eric, Oct 17 — building now):** a "Book your exam" block on every cert page with the official route, verified fees only, and the honest academy/state explanation for FF-I/II.
- **Exam + materials bundles (Eric, Oct 17 — feasibility memo in flight):** whether an exam "ticket" can legitimately be bundled (ICC/NFPA/NREMT voucher research) and the flagship Complete Kit design. Nothing advertised that can't be delivered.

## Part 3 — Start making money (the revenue plan)

**Funnel (already built):** free 15-Q sample diagnostic on every cert page → weakest domain named openly (Desk Check) → free Desk List account saves the report → Study Guide $59 / Exam System $99 → owner ladder ($39 / $69) → bundles ($82 / $119) → Career Track $187 → All-Access $499 → PLUS terms ($39 / $65 / $89) for the games + archive + 10% scoped discount → crew packs ($345 / $589) for departments.

**Launch week sequence:**
1. Store opens; free samples are the lead magnets (already playable pre-account).
2. Sample → signup → welcome sequence (Day 0 delivery, Day 2 lookup skill, Day 4 ICC-vs-NFPA, Day 6 guide offer, Day 10 checklist) — sends only after Eric approves the final drafts.
3. First Reader Program: first buyers per packet recruited for labeled, permissioned reviews (FTC-clean; kill rule if permissions don't materialize — the wall is never padded).
4. Sales ledger starts day one; webhook delivery + orders table watched daily in week one.

**Advertising (Eric: "Advertise it." Spend still requires his campaign approval per the standing rule):**
- Social launch pack is BUILT (Facebook Page first — @preventiondesk — then Instagram, TikTok, YouTube, LinkedIn; 14-day calendar + posts ready). Creation waits for the live site.
- Draft ad starters exist: Ad 1 = free-pack lead magnet, suggested test $10/day × 7 days with a $3/lead kill rule — Eric decides the campaign before a dollar moves.
- Channels ranked by intent: Facebook (fire-service groups + local academy communities), YouTube (search intent: "NREMT EMT prep," "fire inspector exam"), TikTok/Reels (Spot-the-Violation is natively short-form), Google Search on exam names once the store proves conversion.
- Instructor channel (highest leverage, no ad spend): EMT Class Pass pilots (~$29/head direction, gated on the remap) put the Desk inside classrooms; Bureau Plan (annual department plan, ruled post-launch) is the recurring-revenue build.

**Money math (modeled, not promised):** Lemon Squeezy keeps $94.50 of every $100. First revenue modeled 4–8 weeks after launch; $400–$1,200/mo by month 6; $1,000–$2,500/mo by month 12. The levers that move it: EMT bank waves (biggest market — NREMT runs ~133–140k EMT cognitive exams a year), the instructor channel, crew/Bureau department money, and the Career Track as the switcher door's default offer.

**Learn and evolve (standing):** every round's findings are fixed or deposited in `hidden_files/evolution-backlog.md` for Eric's ruling; mistakes become guards (the ⚠️-leak guard, the status-badge guard, the 350-census rule: numbers are checked, not assumed); Day-30 and Day-90 reviews per the Launch Plan measure the funnel against this outline and re-rank the work.

## What Eric still owes (short list)
1. ~~SAW sign-up → license files~~ DONE Oct 17 (filed + paid, conf 0-054-653-018). 2. Lemon Squeezy KYC taps. 3. Supabase + Vercel account taps. 4. Porkbun fresh password at the DNS step. 5. Desk-session reviews: EMT Assembly A + 9 drafts + bench picks; FF-I Wave 1 (50 Q, 4 flags); EMT Wave 1 (50 Q, 6 flags). 6. Welcome-sequence final draft approval before anything sends. 7. Ad campaign approval before any spend.
