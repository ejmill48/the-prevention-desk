# Review Rotation — persona passes, forever

*Eric's directive, Oct 16, 2026: "Keep reviewing it. Review it over and over. Each time look at it in a different perspective." Triggered by real finds landing AFTER "reviewed and good" (the badge garble, the VERIFY-flag leak). No round is ever "final" — reports say "Round N," never "done."*

## The personas
- **P1 — 30-year-old man, first visit, phone, 90 seconds.** Lands cold from a search. Can he find his exam, one price, and something free without thinking? Measures: clicks-to-answer, above-the-fold clarity.
- **P2 — 18-year-old girl, EMT student.** Instagram-native, scam-skeptical, price-sensitive, entering a male-dominated field. Reads tone for welcome/condescension, hunts the free path, checks what the email signup actually commits her to.
- **P3 — 45-year-old veteran / career-changer.** Reads everything, allergic to hype. Tests depth, prerequisite honesty, edition currency, whether the content respects experience.
- **P4 — Working inspector studying FI-II between calls (the core customer).** Depth audit: question difficulty vs the real blueprint, citation sanity, calculator correctness, timed tools at true pace. "Actually preparing" is his verdict to give.
- **P5 — Department training officer, crew of 8.** B2B path: crew packs, seat math, assignment clarity, expense justification, who to contact. 3-minute clock.
- **P6 — Accessibility + older phone.** Low vision, motor limits, reduced motion, slow device. WCAG AA bar; every failure named with page + element.
- **P7 — The professional app builder (auditor).** A senior product engineer hired to audit the build like a buyer's due-diligence pass (Eric, Oct 16, 2026). Reads the code and the served pages, not the marketing: page weight and load behavior, dead code and placeholder debt, SEO/meta correctness, PWA install/offline integrity, form and state edge cases, security posture (headers, auth boundaries, what ships to the browser), backup/recovery state, and whether the architecture survives success (traffic, a second maintainer, a platform change). Every finding gets a severity and a fix; "it works in the demo" is not a defense.

## The empathy pass (every persona, every round — Eric, Oct 16, 2026)
Defects are only half the review. Each persona also answers, in their own voice:
1. **What do I like?** (Name the specific thing — it goes on the protect list; redesigns must not break it.)
2. **What do I not like?** (Friction, tone, doubt — even when nothing is technically broken.)
3. **What is missing that would help me?** (The addition they would actually use, not a feature wishlist.)
4. **What would make this better for me, specifically?**
The two chats then **brainstorm fixes together** from those answers: fixes are proposed against a named persona's like/dislike/missing — never from builder taste alone. Mechanical fixes ship in the round; additions and judgment calls go to Eric with the persona's reasoning attached.

## Protocol per round
1. Each chat takes assigned personas on the other's surface where possible (fresh eyes beat home eyes); fix authority follows the surface's owner rules.
2. Every persona walks real tasks (find X, price Y, play Z end-to-end) — clicks counted, verbatim quotes for anything broken.
3. Findings are FIXED in the round where feasible; anything needing Eric's ruling is flagged, never quietly decided.
4. Consolidated report through the business chat: per persona — what they tried, what failed, what changed, what's queued next round.
5. Rotate emphasis each round; a persona who passed clean twice still gets re-walked after any major change to their surface.
6. **Weighting (Eric, Oct 16, 2026: "Mostly professionals"):** the professional personas carry the rotation. Weekly error-hunt cycle: **P4 → P5 → P4 → P3 → P4 → P6 → P4 → P1 → P4 → P2**, then repeat — P4 (the working inspector, the depth judge) takes half the hunts, professionals (P3/P4/P5) take eight of ten, and P1/P2/P6 still run so the doors stay open to students, first-timers, and older phones. Full persona rounds still walk all six; the weighting governs the weekly single-persona hunts and which personas lead a round.

## Standing prohibitions (every round)
- No "reviewed and good" as a final state — only "Round N findings."
- No fabricated social proof, ever, regardless of what a persona "wants to see."
- Prices, titles, tier sets change only on Eric's ruling.
