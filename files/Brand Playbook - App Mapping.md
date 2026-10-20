# Brand Playbook — App Mapping (app chat, Oct 16, 2026)

*Maps each playbook move to the app surfaces (files/app). Analysis only — no build until Eric approves the playbook. Parked decisions are marked ⛔ and not built toward.*

## 1. CODE CHECK — the signature chip
**Already lives:** `.citechip` ("CODE CHECK") on QOTD feedback (app.js), every misses-review entry, and flashcard backs for the bank/track decks (demo.html) — verified live Oct 16.
**Missing:**
- Lookup Racer per-answer feedback: RACER items carry section answers in data, but feedback renders as plain text — chip belongs there (it's the purest "check the code" moment in the app).
- Spot the Violation verdicts: findings resolve with the citation in prose; chip treatment would unify.
- Timed-run in-question feedback: the Sprint/Sim/Mini widgets mark right/wrong silently; the teaching moment is deferred to the misses review. Adding a one-line cited note after each answer changes exam-sim realism (the Sim shouldn't teach mid-run) — recommendation: chip feedback in Sprint/Mini only, Sim stays exam-true, misses review carries the Sim's teaching. Mirrors the pause-honesty split.
**Effort:** small — two renderers (racer, violation) + one widget branch.
**⚠️ Honesty flag:** the chip must appear ONLY where a real section citation backs the line. Key Numbers flashcard backs are fact strings with no citation segment and correctly render without the chip today. "Every rationale carries the chip" is the standard; a chip without a citation behind it would break the brand it advertises.

## 2. Tab & Find — the Lookup System
**Already lives:** Lookup Racer (timed lookup sprints, demo), the Tab & Highlight Setup Guide card (app Library → Desk List), the 60-second-lookup framing in Library updates.
**Missing:** the NAME. Nothing in the app calls this a system — "Tab & Find" appears nowhere; the pieces sit as unrelated features. Packaging = a demo section header ("🔎 Tab & Find — the Lookup System"), the Racer introduced as its drill, the Library tab guide labeled as its setup module.
**Effort:** copy/branding pass in demo.html + library.html, small. No new mechanics needed for the preview; the tabbing map itself is Study Guide content (paid), app side is the free drill + the name.
**⚠️ Honesty flag:** "find it in 90 seconds" works as a drill target ("our sprint pace"), never as an outcome promise. Keep it as training language only.

## 3. The published readiness standard
**Already lives:** PDReadiness computes the verdict from measured runs (last-3 average, weakest domain) and the home anchor card + demo dashboard display it; paused Sims are excluded by rule.
**Missing:** the standard is computed but not STATED. Nowhere does the app publish the cut logic ("ready = last three timed runs at 75%+ with every domain at 60%+, measured runs only"). Publishing it is one card in the demo progress section (and a line in the app FAQ) — the numbers already exist in app.js, so the published text can match the engine exactly.
**Effort:** one static card + FAQ line, small.
**⚠️ Honesty flag:** one source of truth — the site's published standard (playbook Months 2–3) and the app's engine thresholds must be the same numbers, or the brand's accuracy claim eats itself. Also keep "pace, not a promise" attached to the standard wherever it prints.

## 4. Spot the Violation
**Already lives:** the demo game (scenario findings, cited verdicts) + site games page.
**Missing in app:** nothing structural. The playbook's "photo/scenario" format is scenario-TEXT in the app today.
**⚠️ Honesty flag:** do not market a photo format until photos exist — the honest source is Eric's own inspection photos (his asset to supply, Phase-later). Text scenarios are the current truth; copy already says "scenario" plainly. No build.

## 5. Content pillars, app side
- **Find it fast** → Racer + Tab & Find naming (item 2). ✓ seeded.
- **Spot the violation** → demo game. ✓ seeded.
- **Why the other answers are wrong** → PARTIAL. Misses review teaches the right answer + citation; true distractor-by-distractor autopsies ("why each wrong option fails") exist only where a question's note happens to cover it. This is a content-depth property of the paid banks, not a UI build — flag for the Study Guide/System content passes, not the app roadmap.
- **The prevention career ladder** → seeded in pieces: "Full Ladder" product, Upgrade Deals, library FAQ ("Which exam should I take first?", "ICC or NFPA?"). Missing as a visible artifact: no single ladder visual in the app. A simple ladder card (FF-I → EMT → FF-II → FI-I → FI-II → CFI in Eric's cert order, with "which cert when" one-liners) *(Order-status note, Oct 19, 2026 — Mistakes Cleanup Ledger M-17: that sequence is the build's grid CERT_ORDER; Eric's ruled order is the four-tab lineup (CFI first inside Fire Inspector), and the grid order remains his reserved call — `hidden_files/Homepage Organization Audit - 2026-10-18.md` §7.)* on the Library or Pricing page would make pillar 4 visible. Effort: one static card. ⛔ Sequencing note: the ladder's ENTRY rung presentation touches parked decision 3 (FI-I-first front door) — the card can list in cert order without re-fronting the catalog; anything beyond that waits for Eric.

## 6. Promise triad — "Find it fast. Know why. Walk in ready."
**Already lives:** nowhere in the app yet. The home hero carries the tagline ("Pass the exam. Work the code." / "Built by professionals. Backed by the code.") — the triad is a different line and shouldn't compete above the fold (proposal A's one-promise discipline).
**Best app home for it:** the demo page header — each promise maps to a module on that page (Find it fast → Tab & Find/Racer; Know why → CODE CHECK explanations; Walk in ready → readiness dashboard), turning the triad into a table of contents for the practice surface. Secondary: the pricing after-you-pay strip as a kicker line.
**Effort:** copy only, small — but it's positioning copy, so it lands only with Eric's playbook approval.

## Parked decisions — dependencies marked, nothing built
1. ⛔ Lifetime anchor ($97–$147): would touch pricing.html shelves + buy flow. Not mapped further.
2. ⛔ Scoped fail guarantee: would touch pricing/refund copy + readiness standard wording (item 3's threshold becomes guarantee-bearing — extra reason the published numbers must match the engine). Not built.
3. ⛔ FI-I-first front door: app home + pricing lead with FI-II today. Item 5's ladder card is neutral; any re-sequencing of the front door waits for Eric.

## Summary for the build loop
Ready-to-build on Eric's approval, in order: (1) chip extension to Racer + Violation feedback and Sprint/Mini in-run notes; (2) Tab & Find naming pass; (3) published readiness standard card (thresholds synced with the site text); (4) triad on the demo header; (5) ladder card. Everything else is content depth (distractor autopsies, photos) or parked.
