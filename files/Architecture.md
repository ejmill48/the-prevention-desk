# The Prevention Desk — Application Architecture

**Status:** pre-launch — gated soft launch live on the real domain behind a password gate (Oct 19, 2026); production sitting pending. (Original status line, Oct 15, 2026: "Phase 1 in progress" — superseded; corrected Oct 19, 2026, overnight review rotation.) **Owner:** Slappy builds/operates; Eric approves gates.
**Design language:** see `Design System.md` (heat gradient, track colors) — ported 1:1 into theme tokens.

## What we're building
One application that is both the storefront and the school:
- **Public site** (SEO, server-rendered): home, per-certification desks, products, QOTD, articles — the current static pages, rebuilt as components.
- **The app** (authenticated): study guides, exam engine, games, flashcards, progress, PLUS content — with *server-enforced* access, replacing the static preview's visual-only tier dimming.

## Stack (boring, managed, $0 until revenue)
| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16** (App Router, TypeScript) | Marketing pages + app + API in one repo; deploys anywhere |
| Hosting | **Vercel** free tier | Zero-ops deploys from git |
| Database + Auth | **Supabase** (Postgres, Row-Level Security) free tier | Accounts, entitlements, attempts — enforced in the database, not the UI |
| Payments | **Lemon Squeezy** (merchant of record) | Products and one-time term products in one system (PLUS is sold as one-time term products — never subscriptions; Eric closed subscriptions Oct 18, 2026); they remit sales tax; webhooks grant entitlements. 5% + $0.50/sale. Supersedes the Gumroad launch plan estate-wide (Eric, Oct 16, 2026) — the Desk needs entitlement webhooks Gumroad handles poorly. Eric confirms at the payments gate. |
| Email | **Resend** free tier (or LS built-ins at launch) | Welcome sequence + transactional mail |
| Content | Banks as data (`webapp/data/questions/*.json`), imported from the markdown masters | One source of truth; admin console edits later |

**Scaffold note:** Next 16 has breaking changes vs older Next — its bundled docs in `webapp/node_modules/next/dist/docs/` govern all code written here (per the scaffold's AGENTS.md rule).

## Data model (core)
- `profiles` (user, display name) · `products` (packets, bundles, PLUS terms, prices)
- `entitlements` (user × product, source order id, valid-from/to) — written ONLY by payment webhooks or admin
- `questions` (cert, domain, subsection, stem, options, answer, explanation, citation, **flagged**, **reviewStatus**) — the ⚠️ VERIFY workflow becomes data: Eric's review queue is a filtered view, not a markdown hunt
- `attempts` + `attempt_answers` (mode, timing, per-domain scores) — graded **server-side**; paid-bank answers are never shipped to the browser
- `qotd` derived daily per cert from verified questions · `progress` rollups per user/cert/domain

## Accounts & profiles (Eric's spec, Oct 15, 2026)
- Signup = email + password. Passwords are **hashed by Supabase Auth** — never stored readable, never visible to us; this app never touches a raw password.
- A `profiles` row is auto-created at signup. **Editable by the member:** display name and **target certifications** (multi-select — "certifications I'm looking to achieve"). Email changes go through Auth, not the profile form.
- **Status label is automatic, never hand-set:** FREE MEMBER (any account) vs **PAID MEMBER** (an unexpired PLUS entitlement or packet ownership), computed from `entitlements`. The profile page shows the label, PLUS term + expiry, owned packets, and progress.
- **Free members see an upgrade card on their profile** (the three PLUS terms, linking to checkout). Paid members see their benefits instead.
- Enforcement is at the database (RLS policies in `webapp/supabase/migrations/0001_init.sql`) *and* the API (paid answers never leave the server). A free account cannot open paid content by any route — link, refresh, or URL guess.
- Purchases attach to the account: checkout requires sign-in (or account creation at checkout), the payment webhook writes the entitlement, and the profile/library update immediately.

## Access rules (enforced server-side, RLS-backed)
visitor → free samples (15 Q), games, QOTD · free member (Desk List) → + starter library, Member Sprint · owner → their packets · PLUS (term) → practice layer + archives + member prices. Refund policy (unused-only, Eric's decision) encoded in the order flow.

## Build phases & gates
1. **Foundation (now, local — no accounts, no spend):** scaffold ✓ builds clean · banks imported ✓ (500 bank + 50 timed = 550 questions, flags preserved — corrected Oct 19, 2026, per `webapp/data/questions/*.json`) · design tokens + public pages · exam engine (Sprint/Sim, scaled-75) · QOTD.
2. **Accounts & gating — GATE: Eric creates Supabase + Vercel accounts** (his logins, one sitting) → auth (email magic link), entitlements middleware, RLS policies, tier tests.
3. **Payments — GATE: Eric's launch sitting** (EIN/license/domain first) → Lemon Squeezy store, webhook → entitlement sync, refund rules, sales ledger.
4. **Launch hardening:** welcome sequence live, sitemap/OG, analytics, weekly-update cron re-pointed at the new data, domain cutover; the static preview retires.
5. **Admin & depth:** Eric's review console (approve/edit flagged questions in-browser during study time), EMT adaptive (CAT) trainer, crew-pack seats, Sprint cohorts. *(Annotation, Oct 19, 2026, overnight rotation: the EMT adaptive (CAT) trainer in this Phase 5 list is a SPEC ONLY — not built; the shipped EMT System is a fixed-bank untimed practice trainer ("timed" struck Oct 20, 2026 per Checker C-2 — the Exam System is untimed by design and EMT has no timed mode). Do not promote this line to copy — see Catalog Roadmap §3 as corrected.)*

## Costs
$0/mo on free tiers until real traffic; domain ~$15/yr (already planned); LS 5% + $0.50 per sale only when selling. No servers to patch — the whole point, with a one-person review team.

## Risks / honest notes
- Free tiers have limits (Supabase pauses idle free projects — mitigation: the weekly cron pings it; upgrade is ~$25/mo only when revenue justifies).
- Next 16 is new: pin versions, read bundled docs, keep the surface small.
- The static Netlify preview remains the public face until Phase 4 cutover — nothing user-facing changes until the app is better than it. (Corrected Oct 19, 2026: the static Netlify preview is no longer the public face; the gated Vercel webapp on the real domain is.)
