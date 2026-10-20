# AI Tutor for The Prevention Desk — Concept & Recommendation
Eric's idea, Oct 17, 2026: build AI into the website to watch, re-evaluate, and help users.

## Short answer
Yes, buildable on the current stack (Next.js + Supabase + Vercel). It would NOT be
Slappy/Muse itself embedded — it is an AI assistant powered by a large-language-model
API, given (a) a locked tutor persona and rules, (b) ONLY our own approved content to
answer from, and (c) read access to the signed-in user's own practice results.

## What it would actually do (Eric's three verbs)
1. **Watch** — sees the user's practice history already stored in their library:
   per-domain scores, attempts, streaks, Desk Check runs, saved worksheets.
2. **Re-evaluate** — after each run, updates the readiness picture (the existing
   PDReadiness logic: per-domain mastery, last-3 average, 5-state verdict) and
   says in plain words what changed and what is now the weakest point.
3. **Help** — explains missed questions using the question's own CODE CHECK
   rationale (why the right answer is right, why each other answer is wrong),
   answers "where is that in the code?" from the guide text, and turns the
   weakest domain into a concrete next-drill plan.

## The trust guardrails (non-negotiable for this brand)
- **Grounded answers only (retrieval over our content).** The tutor answers from
  the question banks, rationales, guides, and glossary we ship. If the answer is
  not in our material, it says so — it does not improvise a code section.
- **Citations shown.** Code answers carry the section reference from our material.
- **No predictions, no guarantees.** It reports pace ("On pass pace" / "Close —
  one domain is dragging"), never "you will pass." Same Desk Check law as the site.
- **No real exam content.** Same boundary as everything else: blueprint-level
  teaching, never actual exam questions.
- **Not an AHJ.** It teaches for exams; it does not issue compliance rulings for a
  real building/inspection. A one-line disclaimer rides on code-advice answers.
- **Privacy:** it only ever sees the signed-in user's own results (Supabase RLS,
  same as grading today). Conversations logged for quality sampling; Eric/SME
  spot-audits a sample weekly — the accuracy bar is the brand.
- **Cost caps:** per-user daily message limits; cheaper model for explanations,
  stronger model only for study-plan synthesis.

## Cost shape (estimates, verify at build)
- LLM API usage is per-token; a short grounded explanation typically runs a
  fraction of a cent to ~1–2 cents. At early volumes (tens of active students),
  expect single-digit dollars/month. Cost scales with usage, so caps + PLUS
  gating keep it from ever running away.
- Build effort: Phase 1 is days, not weeks (API route + chat panel + grounding
  over content we already have structured). Phase 2 (full adaptive loop) is a
  larger build behind real usage data.

## Phasing (recommendation)
- **Phase 1 — "Explain this" tutor (first).** An AI button on practice/sample
  results: explains the missed question from its own rationale, names the code
  section, suggests the matching drill. Narrow, grounded, cheap, auditable.
  Gate: PLUS feature (free members get a small taste on the free sample).
  This is also a conversion asset: it makes PLUS visibly smarter.
- **Phase 2 — Study coach chat.** Free-form chat in the library: "quiz me on
  Chapter 9," "make tonight's 20-minute plan from my Desk Check," progress
  re-evaluation after every run, weekly check-in summary.
- **Phase 3 — Adaptive practice.** Tutor assembles practice sets weighted to the
  user's weakest domains (uses the TEI engine work already queued).

## What it is NOT
- Not a site manager — that job is already the Desk Manager (watchers/Keeper/
  gates), which stays behind the scenes and never talks to customers.
- Not a replacement for the banks/guides — it is a teaching layer ON TOP of
  content Eric has accuracy-reviewed. Unreviewed content never enters its
  grounding set (EMT Assembly A / wave drafts stay out until Eric approves them).

## Launch-timing recommendation — SUPERSEDED by Eric's ruling (Oct 17, 2026, ~1:13 PM)
The recommendation was post-launch Phase 1. **Eric ruled: "Put it in the launch —
I accept the delay."** Consequences, accepted knowingly:
- The tutor is IN launch scope; the 100-point go-live audit expands to cover it
  (grounding, refusal behavior, cost caps, PLUS gating, privacy).
- Launch-scope definition: Phase 1 (Explain-this on results) + a grounded
  "Ask the Desk" chat in the library that watches the student's own results and
  re-evaluates readiness in Desk Check language. Phase 2 free-form coaching
  depth and Phase 3 adaptive sets remain post-launch growth.
- The sitting gains one Eric tap: an LLM provider account + API key + billing
  (the API key is a credential — entered by Eric via the secure flow, stored as
  a server env var, never in chat or in the browser).
- Static site/app surfaces get only honest pointers to the tutor in the webapp
  (an LLM cannot run securely from a static page — keys would be exposed).

## Eric's decisions — status
1. In launch scope: **RULED YES, delay accepted** (Oct 17, 2026).
2. Tiering: Eric asked Slappy to decide ("Decide how to use it. Free? Members?
   Paid members?" Oct 17, 2026) — **DECIDED, see the tiering section below.**
3. Name: working candidate "Ask the Desk" — fits the brand, makes no person claims.

## Tiering — DECIDED Oct 17, 2026 (Slappy's call, at Eric's direction)
Key economics: an Explain-this answer is the same for every student who missed
that question, so it is generated ONCE, cached, and served to everyone after at
~zero marginal cost. The personalized chat is the real per-use cost, so the chat
is what the tiers ration. Line for the site: **"Free members get a taste.
Owners get a tutor for their exam. PLUS gets the full coach."**

- **Visitors — no live AI.** A recorded demo conversation shows what it does,
  and the daily Question of the Day carries one tutor explanation generated
  once each morning and cached for all visitors. Zero abuse surface, zero
  per-visitor cost.
- **Free members (Desk List) — the taste.** Explain-this on every question in
  their free samples and member runs (cached = unlimited), plus Ask the Desk
  chat capped at **5 messages/day** — enough to feel it work, a clear reason
  to upgrade.
- **Packet owners (paid, non-PLUS) — a tutor for their exam.** Explain-this
  across their owned packets, chat at **25 messages/day** scoped to the certs
  they own, and readiness re-evaluation (Desk Check coaching) for owned certs.
- **PLUS — the full coach.** Chat at **150 messages/day** fair-use (effectively
  unlimited for real study; the cap exists to stop abuse/runaway cost),
  study-plan synthesis from their Desk Check, re-evaluation after every run,
  saved chat history. PLUS raises the coaching; the tutor's teaching depth
  still follows what the student owns (guide-depth grounding = owned packets;
  PLUS alone grounds on sample/member content across all desks).
