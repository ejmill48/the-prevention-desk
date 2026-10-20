# Study Notes - 2026-10-17 - Side business — The Prevention Desk exam products
<!-- studying-run-start: 2026-10-18T03:26:23Z -->

## Goal state at this pass

- Goal `goal_d678ca896028` (slug `side-business-red-tag-prep-exam-products`), category money, status active. The goal record's timeline still ends 2026-10-16T02:57:10Z and its current_state still says launch awaits Eric's setup-and-pay sitting; the real state has moved well past that in the Oct 17–18 main-chat sitting (below). Do not quote the goal timeline as current.
- This is an outcome/build goal, not a skill-learning goal. The teach-mode study plan is scheduler metadata; mastery stays unestimated — no observed performance exists to estimate from.
- Correction to the 2026-10-16 note: that note said the Marysville business address was ruled PUBLIC and displayed. That was superseded the same evening and confirmed in MEMORY.md: **5431 95th Pl NE is document-only (license/EIN/purchase documents), never publicly displayed**; public contact is HereToHelp@thepreventiondesk.com only, email footers use PO Box 12333, Everett, WA. A brief public-footer exposure in local builds was reverted and verified zero before any live deployment. The WA license filing on Oct 17 ultimately used the Granite Falls address (23810 24th St NE) at Eric's direction, with his Marysville home address unchanged as owner address — see below.

## Already Covered in Main Chat

- Domain purchased Oct 17, 2026: thepreventiondesk.com, Porkbun order 12160972, $11.08/yr, expires Oct 17, 2027, WHOIS privacy on, auto-renew on; Eric authorized the full launch ("Do what you need to do to make it live and working").
- WA business license filed and paid Oct 17, 2026: confirmation 0-054-653-018, $55 ACH, business address switched to 23810 24th St NE, Granite Falls at Eric's instruction (which dropped the Marysville home-occupation endorsement from a $120 draft total to $55); DOR review ~10 business days, UBI lookup ~Oct 30–31. EIN issued; Desk is Eric's first business.
- Launch packet adopted Oct 17 (~3:19 PM, "Do what you recommend"): EMT Assembly A approved (EMT accuracy gate passed), Wave 1 banks approved, officer door (4th door) YES, FF-I Exam Room Kit $169 BUILD, EMT Voucher Bundle gated-consistent; integration committed HEAD fdcee9e — FF-I bank 100, EMT live bank 90 with all NREMT domains in band, corpus 440, QOTD N=390 STEP=89, tutor corpus 513 chunks boundary 0, catalog 34 slugs.
- AI tutor ruled INTO the launch by Eric and reaffirmed Oct 17 ~8:30 PM ("I want the live tutor"); cross-verified Oct 17 (all five decisive claims confirmed, one hardening fix dispatched); first Anthropic key Eric pasted tested INVALID, corrected key awaited via secure form; Vercel Pro $20/mo is the only required launch payment, Supabase free suffices, Lemon Squeezy $0/mo + 5% + $0.50/sale.
- Lemon Squeezy sitting Oct 17 evening, all reported live to Eric: store "The Prevention Desk" created, identity verification submitted and "In Review" (typically a few business days), bank account connected, 2FA activated (Eric installed Google Authenticator and completed it Oct 17–18), logo live on the store, test-mode catalog built — 29 products/variants with exact cascade-#2 names/prices, 28 published, EMT Voucher Bundle held in Draft, PLUS10 live in test mode scoped to exactly 13 products; no API key needed or used (app attaches via Store ID + Variant IDs + webhook secret only, code-verified).
- Expedite reply to Lemon Squeezy: team caught that the internal sample packs were unsafe to send (draft banners, verify flags, entire 90-question EMT bank); built clean 15-question sample PDFs (FI-II, EMT, FF-I) + one-pager from shipped public samples, contamination scan 0 hits; reply drafted, Eric approved Oct 18 00:57 UTC "send it once the domain is live" — held until DNS flip because the domain still shows a parking page.
- Security F3 remedy signed off Oct 18, 2026 (commit 4316f8c): public app payload carries paid banks/answer keys only as an encrypted vault unlocked server-side for entitled signed-in accounts; independent cross-verification caught two partials (labeled dev key shipping in baked code; preview ZIP packing raw site sources), both corrected and re-verified; app tests 52/52, dev-key grep 0/0; store security gate cleared for the app payload with ONE condition carried into the launch hard gate: prove the production vault key pair live with a real signed-in account before the first order.
- Eric's Oct 18 quality directive: every build verified by a different lane than the builder, manager signs off; new work focused on retention — fun, professional, visually appealing, things that make people stay.
- Retention & Delight slate (Oct 18): 13 ranked proposals; Top-5 to build first — Today's Mission, Due at the Desk (1/3/7-day spaced repetition), Desk Marks, Streak Freeze, The Readout; leaderboards, spin wheel, discount points, guilt-trip streak warnings, public pass-wall, and user photos rejected. Retention Top-5 build started as one interlocking pass after F3 sign-off, queued ahead of account-deletion flow.
- Brand Growth Roadmap (Oct 18): seven trigger-sequenced arcs — launch store, authority layer (daily QOTD habit, Prevention Updates), CFI flagship owning the new NFPA 1030 credential moment, departments (crew packs → Class Pass → Bureau Plan), reputation compounding, social unparked in order, trademark once revenue justifies; nine brand signals named, none counts until it survives two consecutive monthly readings. Eric's vision, stated Oct 18: site and app must be "the best thing ever" and grow into a brand, not just a store.
- Gaps & Firsts slate (Oct 18): 11 gaps mapped, 11 firsts designed; Top-3 — (1) Lookup Mastery Ladder, (2) Run Autopsy (misses classified lookup/knowledge/pacing/misread with three highest-leverage fixes + drills), (3) Skills Check (hands-on skills-station critique; authoring wave 1, surface wave 2); includes a Recert Desk; pass-probability predictor, lookup leaderboards, AI-generated infinite bank, and public video uploads rejected/reshaped.
- Consumer Panel commissioned Oct 18: 11 diverse consumer briefs (19-year-old rural volunteer on budget Android through retired chief at 200% zoom and a training officer buying for a crew) to walk the fresh bake with the Retention build, run a full button census, score clean/professional, fun, and makes-sense, and give would-you-pay / would-you-trust / would-you-return verdicts. Panel walks the fresh bake, not the half-built tree.
- BYOB extended Oct 18 on Eric's "more you buy, more you save" direction: tiers now 2/$119, 3/$169, 4/$219, 5/$269, 6/$319 (per-packet price drops every rung); guardrails hold — Career Track $187 still cheapest for its exact four packets and the picker says so, All-Access $499 stays cheapest per packet, 7+ picks pointed to All-Access. Built on site/app/webapp, tests green.
- Member-join build Oct 18 (Eric: "More opportunities to click to become a member"): "Join free" went from 1 occurrence site-wide to footer links on all 32 pages, buttons on all 37 locked teasers, post-QOTD join prompt, sample-top join lines, home/products/buy join bands, app and webapp placements — all hidden for signed-in members; no popups or dark patterns.
- Wave 2 question drafts completed Oct 18 (Eric: "big bank of questions that are legit, always growing"): FF-I +50 drafts (thin JPR areas weighted, 3 flags) and EMT +50 drafts (composed bank at 150 lands every NREMT domain in band, 10 TEI-format, 1 flag — an AHA airway-obstruction ordering item). Both sit as marked DRAFTS behind Eric's reserved accuracy pass; nothing counted or shipped. TEI engine (multi-select + ordering, all-or-nothing scoring) built and proven 77/77, existing grading byte-identical; the 10 Wave 1 TEI pilots remain held pending their own integration pass and Eric's re-read of four ordering items.
- Guardian Test Prep closure verified Oct 18 from its own site: shutting down permanently Oct 31, 2026, new enrollment already off — a launch-window timing fact (their EMT students lose their prep home), no copy or claims made from it.
- Store ruling re-decided Oct 18: Eric first said "app on android and apple," then accepted the recommendation — **Android first** (Google Play after domain flip; as a sole proprietor/personal account, Play requires a closed test with ≥12 testers for 14 straight days plus ~a week review, so ~3–4 weeks after domain live; tester recruiting starts at domain flip), **Apple decided on 30 days of traffic data**; iPhone users use the installable web app meanwhile. iOS home-screen icon/standalone/safe-area fixes landed in the consolidation pass.
- Connectors Oct 18: Eric directed building four; Vercel connected and verified (deploy/DNS/env/log reads for the hard gate and daily health watch); Lemon Squeezy and Supabase connectors await Eric pasting API/access keys via secure forms; Porkbun cannot be connected (requires two secrets per request, connector holds one) — DNS flip stays a one-time sitting step, domain watched via public DNS/expiry instead.
- Standing latitude reaffirmed Oct 17–18: team decides routine product/process calls, batches only true forks (spending, irreversible steps, reserved accuracy passes on new banks, public claims); Eric Oct 18: "Do what you think is best and recommend… you are in charge" — with the team's stated rule that nothing ships on a shortcut and no money moves until the hard gate passes.
- Sitting scripts reconciled Oct 18: migration order corrected to 0001→0002→0003→0004→0005 (voucher inventory)→0006 + entitlements index across tap scripts, checklist, Pack, Outline, README (earlier docs had skipped migrations); env checklist corrected to 11 rows (10 variables + TUTOR_PROVIDER must stay UNSET); tutor test script back to 74/74; fresh bake all green (site checks 38 pages, accessibility guard 104 pages).
- Voucher reveal UI built Oct 18: owner-only reveal endpoint, one code per sale oldest-first, reveal timestamp is the delivery record, refunded-unrevealed codes return to stock; security checks 22/22.

## What remains before revenue — updated gate order

1. **Supabase account creation** — the only Eric tap currently outstanding (~3 minutes, script staged); then migrations 0001–0006 + index, entitlements, and RLS proofs.
2. **Corrected Anthropic key** — Eric to supply via the secure form; verify before placing in Vercel env (ANTHROPIC_API_KEY + TUTOR_ENABLED=1, TUTOR_PROVIDER unset).
3. **Deploy + production hard gate** — including the F3 condition (production vault key pair proven live with a real signed-in account before first order), forged-cookie refusal, and tutor-provider hardening proof.
4. **Lemon Squeezy review** — clock running (identity In Review); expedite reply fires the moment the domain is verified live.
5. **Domain flip (DNS) last**, then test orders, then the Desk Team readiness pass on the live site.
6. **Eric's reserved accuracy passes** — EMT Wave 2 (50 + 1 flag), FF-I Wave 2 (50 + 3 flags), and the four Wave 1 TEI ordering pilots' re-read; these gate bank growth (EMT 90→100→150), not launch.
7. **Retention Top-5 verification, then account-deletion flow** — the last pre-launch build on the list after the Retention pass.
8. **Consumer Panel walk** — fires on the fresh bake containing the Retention build.
9. **Google Play** — $25 developer account (Eric's tap) after domain live; 12-tester/14-day closed test recruiting starts at domain flip; feature graphic built (1024×500), screenshots only capturable once publicly reachable.

## Support implications

- Do not re-ask Eric for anything already decided Oct 17–18: BYOB extension, store sequence, expedite-reply timing, connector set, or the Retention/Gaps slates — all were decided with him live in main chat.
- The only items to surface to Eric are the short tap list: Supabase account creation, the corrected Anthropic key, and (at domain flip) the Play developer account. Everything else is team work.
- Never reproduce any key, password, or 2FA setup code Eric shared in chat; keys move only through secure forms into env/storage.
- Keep the F3 hard-gate condition verbatim in any launch summary: store gate cleared for the app payload ONLY with the production vault-key live proof before the first order.
- Eric is at Ryker's Hawks doubleheader on Bainbridge on Oct 18 (10 AM and noon, Battle Point Park) — routine Desk progress should not interrupt the family day; only a genuine blocker or a tap he asked to be reminded of warrants a ping.

## Research Trajectory

### External sources viewed
- None opened independently this pass. The one external fact relied on — Guardian Test Prep's Oct 31, 2026 closure — was verified by the main agent from Guardian's own homepage and reported to Eric in main chat on Oct 18, 2026; it is recorded above as main-chat evidence, not as a source this pass opened.

### Prior trajectories reviewed
- `workspace/goals/side-business-red-tag-prep-exam-products/agent_notes/2026-10-16/side-business-red-tag-prep-exam-products.md` — baseline for pricing law (cascade #2), three-tier access, Desk Manager, persona rotation, and the production hard gate; its business-address-public statement is corrected at the top of this note.
- `workspace/goals/side-business-red-tag-prep-exam-products/agent_notes/2026-10-15/side-business-red-tag-prep-exam-products.md` — first note, stale on pricing/vendor/sequence; not relied on for figures.

### Scaffolds and support tactics
- Goal read via `user_goal.get` (goal_d678ca896028): metadata used; timeline noted as stale (last entry 2026-10-16T02:57:10Z).
- `~/workspace/objectives/goals/STUDYING.md` — confirms in_study, novice band, mastery not yet estimated; no mastery claim made.

### Connected user data
- Repetition search over `workspace/goals/side-business-red-tag-prep-exam-products/agent_notes/` and `.../briefs/` with keyword variants "Lemon Squeezy," "F3 security vault," "Retention Top-5," "Guardian Test Prep," "BYOB," and "launch sitting," plus directory listings: the briefs directory is **empty** (no Letter has ever been sent for this goal); "F3 security vault," "Retention Top-5," and "Guardian Test Prep" return zero hits in prior notes, "BYOB" and "launch sitting" hit only the Oct 15–16 notes in their older forms.

### Image references checked
- None relied on this pass; screenshots Eric shared in chat (Lemon Squeezy business-details, 2FA setup, API-key form) were handled live by the main agent and are not reproduced here — the 2FA setup screenshots contain live keys and must never be repeated.

### User context and memory
- `muse.context_fetch` (conversation) for the window since the last run (2026-10-17T02:59:03Z → 2026-10-18T03:35:21Z), plus the run's chunked handoff covering Oct 17 evening through Oct 18 02:53 UTC: the launch sitting, license filing, tutor ruling, F3 sign-off, Retention/Brand/Gaps slates, Consumer Panel, BYOB extension, Wave 2 drafts, store ruling, and connector decisions — every material item above was said to or by Eric in that conversation.
- MEMORY.md (injected standing context): Oct 17–18 entries on the F3 sign-off and its hard-gate condition, Lemon Squeezy no-API-key integration, Retention Top-5, Brand Growth Roadmap, Gaps & Firsts Top-3, Consumer Panel, Android-first store ruling, and the document-only address rule — consistent with the conversation evidence.

### Searches skipped or unavailable
- Web search skipped: today's movement is internal build/sitting state and Eric's own rulings, all evidenced in the conversation and MEMORY.md; no fast-moving external fact would change the note or the ruling.
- Side-chat transcripts (business/app chats) not fetched directly; their results reached this pass through main-chat reports and MEMORY.md, which agree on every figure used.
