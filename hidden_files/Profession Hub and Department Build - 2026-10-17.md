# Profession Hub and Department Build — 2026-10-17

**Status: BUILT, pipeline-green, NOT committed** (per brief; tree still carries Loops A+B+C uncommitted on HEAD a3772c8).
**Proofs (final tree):** `build_all.py` **BUILD OK** (run twice; second run after a copy-only fix so bake = sources) · app tests **96/96** · webapp `npm run build` green (all 10 Profession routes prerendered) + `npm run lint` clean · F3 vault guard clean (418 canaries) · baked a11y guard passed, **aria-live 142** (floor 132) · qa.py source + baked crawls **0 broken** · tooling re-synced (gen_certs.py, buy_gen.py, gen_qotd.py, qa.py — cmp-verified into `hidden_files/build-tooling/`).

## Deviations — read first

1. **Sample Tailboard Talk scenario is paraphrased, not verbatim.** First pipeline run stopped at the F3 vault guard: the shipped Spot-the-Violation scenario text is keyed (member-envelope) content, and quoting it verbatim in departments.html put plaintext keyed content in the baked app. The guard was NOT waived. The scenario and its citation line were re-worded — same facts (restaurant, dinner service, fryer station, broken tamper seal, gauge in the red; NFPA 10 / IFC §906), zero new SME facts, no keyed plaintext. The re-frame requirement is met; the wording is new.
2. **Class Pass price withheld from print.** P-1 rules Class Pass ($29/head, min 10, EMT Guide) but it is NOT built. The department page carries a roadmap-honest mention ("In build… not orderable yet; Desk List hears when it opens") with **no price and no buy path**, per the Desk's no-price-until-built discipline (the HazMat precedent). Flagged for the Coordinator: if Eric wants the ruled figure printed as roadmap pricing, it is a one-line add.
3. **Interviews "member-saveable" rubric ships without a save claim.** No save-to-library mechanic exists for Success pages on the static surface, so the page makes no save claim; the 12-prompt set + rubric are fully usable standalone (print/browser). In-range note: 12 prompts = the bottom of the IA's 12–15 range, deliberately — quality over count for the flagship.
4. **Support Systems (W4) omitted entirely** — hub, indexes, and chips list only pages that exist (brief default). W1's peer-support/EAP pointer therefore routes to the Resource Directory instead of a "W4 explains" line.
5. **officers.html built (static); webapp /officers not built.** The Officer design names the app departments page as the officer hub's face and does not spec a webapp officers route; the static framing page carries the compressed front room + doors. Recorded as a parity gap for the Coordinator to rule on, not silently.
6. **X6 census exception is a non-page.** 144/145 baked HTML files carry X6; the one without is `views/index.html`, the bake's internal tier-picker (marked `_PREVIEW_ONLY_DO_NOT_HOST`, never hosted). Customer pages: **144/144**.
7. **qa.py's advice.html guard was retargeted** (see Part 1): the old "free tips library" content guard cannot coexist with the ruled redirect; the guard now asserts the redirect itself. Tooling change re-synced.
8. **App Help Now carries standard app chrome** (app bar, header, footer, bottom nav — the same chrome every app page carries). The Corner banner ruling is applied in full to content: no commerce CTAs, no PLUS, no buy content anywhere in the page; the static Corner pages omit the apppromo banner entirely (census below).
9. **Training Resources directory = 10 entries** (design said ~12): two asserted entries failed verification at authoring and were cut (log below); the count difference is the verification rule working, not a shortfall.
10. **S6 Watch-Outs money block is self-contained.** The IA folds money into the unbuilt S5 (Backgrounds); with S5 not built, the block carries its own brief substance per X1 pointer discipline rather than pointing at a nonexistent page.

## ⚠️ Corner APPROVAL-PENDING list (Eric's reserved approval — nothing here is final)

Every page below is **DRAFT — APPROVAL-PENDING**. No page represents itself as approved anywhere; per the Grand Audit charter, unapproved Corner pages are an automatic L13 FAIL until Eric signs.

| Page | Surfaces | Copy status |
|---|---|---|
| Mental Health Corner home (W1) | static `wellbeing.html` · webapp `/profession/wellbeing` | DRAFT — pending Eric's approval |
| Help Now (W2) | static `help-now.html` · webapp `/profession/wellbeing/help-now` · **app `help-now.html` (native, offline)** | DRAFT — pending Eric's approval (all three carry identical resource content) |
| Resource Directory (W6) | static `mh-resources.html` · webapp `/profession/wellbeing/resources` | DRAFT — pending Eric's approval |

Framing line runs verbatim on W1 + W2 (all surfaces); the short form closes every Corner page. Zero commerce inside the Corner on every surface (census in Proofs).

---

## Part 1 — The Profession hub (launch subset)

**Chrome:** "🧭 The Profession" joined the utility tab row on **all surfaces** in the ruled order (Products · The Profession · QOTD · Get the App · My Profile): 40/40 static source pages + gen_certs TABS + buy_gen TABS (regeneration-proof), webapp layout tabs, app entry via home card row + library shelf (app bottom nav stays ≤5 per IA). Primary-nav "Inspector Advice" → "Inspector Careers" everywhere (40/40 + both generators). **X6 live on every page of every surface**: static footers (both footer forms, incl. the compact profile/flashcards/study-plan form), app footers (adapted link → native `help-now.html`), gen_qotd app template, webapp layout footer (→ `/profession/wellbeing`) + a "The Profession" foot-link. Tap budget verified on the baked tree: Success home = 1 tap from home (X5 band card) ≤2 ✓ · Corner = 1 tap from anywhere (X6) ✓ · Help Now ≤2 ✓.

**Page inventory vs the IA launch subset — complete, no gaps:**

| IA page | Static | Webapp | Notes |
|---|---|---|---|
| P0 Hub | `profession.html` | `/profession` | Principle line, both door cards (page lists in miniature, built pages only), Pathway strip, honest-scope line ("preparation and support, not placement and not counseling"), funnel orientation by tier state, requests block |
| S1 Success home | `success.html` | `/profession/success` | 9-stage strip + varies-by-department honesty line, "Where are you?" self-sort, built-pages-only index, X4 Pathway cross-strip, Desk List join as the section conversion |
| S2 The Road In | `hiring-road.html` | `/profession/success/hiring-road` | Lists/waves/NTN-FireTEAM (generic pattern), each stage's real function, the long middle (list expiration, usable waiting), veterans' preference as varies-by-jurisdiction |
| S3 Interviews (flagship) | `interviews.html` | `/profession/success/interviews` | Blocks 1–5 + 7; question families + original worked example; **12 original practice prompts + self-scoring rubric**; no real department questions, no insider claims (stated on the page) |
| S4 Resume & Packet | `resume.html` | `/profession/success/resume` | Certifications-first structure, annotated fictional example, three-paragraph cover letters, packet checklist, paperwork disqualifiers; standing line: the background investigation reads it too |
| S6 Watch-Outs | `watch-outs.html` | `/profession/success/watch-outs` | Social media (read-aloud test), driving, money, drugs/alcohol (federal/state marijuana split, neutral, no legal advice), tattoos/appearance, application traps, unknowing references — every block varies-anchored |
| S10 Inspector Careers | `inspector-career.html` | `/profession/success/inspector-career` | Absorbs advice.html: two roads in, ladder with gating certs pointing at desks, Exam 67's FI-I prerequisite stated accurately, CFI-I closure (June 30, 2026) routed honestly, day job, surviving advice material (climb in order / keep the credential / study the code) |
| W1 Corner home | `wellbeing.html` | `/profession/wellbeing` | APPROVAL-PENDING (above) |
| W2 Help Now | `help-now.html` | `/profession/wellbeing/help-now` | APPROVAL-PENDING; app-native twin below |
| W6 Directory | `mh-resources.html` | `/profession/wellbeing/resources` | APPROVAL-PENDING; 12 verified entries |

**Not built (wave 2, per brief):** backgrounds (S5), physical-readiness (S7), ride-alongs (S8), life-setup (S9), job-and-mind (W3), support-systems (W4), families (W5), helping-a-brother (W7), support-plan (W8). No "coming soon" entries anywhere; sub-nav chips link only built pages. Breadcrumbs (`The Profession › Section › Page`) + "Start here" strips on all section sub-pages (X2). Success pages carry no prices and no packet styling (R5) — guides/worksheets register. Static home gained the X5 Profession band below the front doors + Pathway sections; static sitemap.xml gained all 11 new URLs; webapp sitemap.ts gained all 10 routes.

**advice.html → permanent redirect**: meta refresh + canonical + visible link to `inspector-career.html`, keeping the baked-guard structure (exactly 1 skip link / 1 `<main id="main-content">` / 1 h1). The qa.py guard that asserted advice.html's old tips library was retargeted to assert the redirect (the tips live on cert pages + the app library, both still guarded). Deviation 7 refers.

**App:** native `help-now.html` (W2 content identical, in SW CORE precache, fully offline — the page says so), Profession card row on app home (Profession → web hub · Departments → native · Help Now → native), Profession shelf in the app library.

## Part 2 — Department page (app `pitch.html` → `departments.html`)

Rebuilt, not patched; `pitch.html` deleted. Bottom-nav label now 🏢 "Depts" (aria "Departments" via header nav), header nav "Investors" → "Departments", footer "Investor Pitch" → "For Departments" — swept across all 8 app pages + the gen_qotd template; SW CORE swapped; README rows rewritten; site `app.html`'s investor-pitch section rewritten to point at the departments page. **Census: "pitch"/"Investor" customer-facing = 0; vendor-economics content on customer surfaces = 0** (the old pitch's Lemon Squeezy numbers died with it; the only remaining "Lemon Squeezy"/"merchant of record" strings in the tree are code comments in the webapp's API routes and BuyButton — internal, not customer copy).

**Coordinator ruling application record (all five §9 flags ADOPTED + Eric addendum):**
1. ✅ Built as the officer hub's **front room in §6 order**: Why departments buy → Crew Readiness in full → Department Purchasing in full → Training Resources starter directory → Officer Development preview → Officer's Own Ladder → requests (officer variant).
2. ✅ **IBS-2 monitoring field list printed beside the bridge-report description**: shows — seat/title, activation, measured runs completed, last activity, Desk Check verdict, weakest domain; never — tutor conversations/content, personal purchases; plus no rankings, no time-on-page; members told in writing at seat setup.
3. ✅ **Procurement block**: invoice / purchase order / W-9 / tax documentation **available on request** via HereToHelp@ — availability phrasing only, no documents posted, only items producible at the sitting.
4. ✅ **Training Resources starter directory carried in this build** — 10 verified entries with a Desk guidance note each (log below).
5. ✅ **Officer-variant requests channel**: "Request training material — a drill topic, a resource, a desk," evolution-backlog/weekly-review copy.
- ✅ **Sample Tailboard Talk** in the Officer Development preview, re-framed from shipped Spot-the-Violation scenario #1 (see Deviation 1 for the F3 paraphrase): header · point (3 lines) · scenario · 3 discussion questions · citation line · "check your SOPs on extinguisher inspection assignments" · officer-depth block (2 lines) · exactly ONE purchase pointer, after the value.
- ✅ **Eric addendum**: Communication Support is in the preview lineup (briefing a drill, running a tailboard talk, setting the standard with a crew, after-drill feedback conversations, ready-to-use templates — in-development state, no new SME content) and the motto **"Get your Firefighter out training for the job"** is the preview's line (also the page's lede closer). All other formats (Company Drills, LODD Lesson — carrying no buy pointer anywhere near it, Officer Skill-Sheet Checklists) show honest in-development states only.
- ✅ **Bureau §5 promise set held exactly**: crew math ($345/$69 · $589/$58.90), team-run setup with activation confirmation, bridge report as dated snapshot, founding-department framing in the memo's substance, refund terms at the decision point, one-pager link. NO dashboard/date/annual-price promises; Bureau = in development; Desk List join for departments present.

**Pricing rulings application record (Eric, Oct 17 ~10:31 PM — "Adopt all four as recommended"):**
- **P-4 ✅ printed in Department Purchasing (quote promise card)**: acknowledgment within 1 business day · written itemized quote within 2 business days (5 for All-Titles/PO paperwork) · quoted price held 30 days · quoted Exam System seats never worse than $58.90/seat.
- **P-3 ✅** the procurement block carries the dossier's one sentence verbatim: "A purchase order reserves the roster; seats activate on cleared payment."
- **P-2 ✅** Guide crew figures ($279/$499) appear **nowhere** — app tests assert their absence from departments.html; the page keeps only the unpriced ask-line ("Guide crew pricing is quoted per roster — ask, and the quote promise above applies").
- **P-1 ✅** Class Pass = roadmap-honest mention in Department Purchasing ("In build… not orderable yet"), no buy path — and no price printed (Deviation 2).

**Static officers.html** (framing page, §6-permitted): rooms named, crew/purchasing doors to `products.html#crew`, starter shelf (4 directory doors), Officer Development honest states ("The Drill Library opens with the first post-launch wave"), Bureau founding framing, officer requests variant, one-line cross-links to Inspector Careers + the Corner (§8 one-way-and-sparse).

## Part 3 — Requests channel

"Want to see something added?" blocks live on: the **department page** (officer variant, Part 2), **static `products.html`** (before `</main>`, after the crew section), **webapp `/products`** (card before JoinFreeBand), and the **Profession hub** (static + webapp). One-tap route everywhere: `mailto:HereToHelp@thepreventiondesk.com` with prefilled subject ("Request: new material" / officer variant "Request: training material") + contact-page alternative on static. Copy is honest on every surface: requests enter the team's evolution backlog, reviewed weekly.

## Part 4 — Riders

- **(a) H11 ✅** "each rung is the prerequisite foundation for the next" killed at both sites (`webapp/app/page.tsx`, `webapp/app/products/page.tsx`) and replaced with accurate eligibility framing: FI-II requires FI-I certification; the CFI (NFPA 1030) is a separate credential, sit-able on a high-school diploma. Census "prerequisite foundation" = **0** (sources, webapp, baked).
- **(b) G-9 ✅** stale roadmap cards corrected at `files/site/products.html` and `files/app/pricing.html`: Firefighter II = LIVE (Guide/System on the page), HazMat = its own tab with Awareness/Operations desks in development (no prices until review passes), Company Officer/ARFF remain future. Census: the old card text is gone from both surfaces.
- **(c) Footer positioning line ✅** "Exam prep for fire inspectors and prevention professionals." → "Exam prep for firefighters, EMTs, and fire inspectors." — swept across all site + app sources (31 site files + 7 app files + gen_qotd template) and both generator FOOTER constants (gen_certs.py, buy_gen.py); gen_flashcards/gen_studyplan inherit it from profile.html at generation. Census for the old line = **0** everywhere including baked output and `tmp-build/*.py`.

## Proofs & censuses (final bake)

- `build_all.py` **BUILD OK** — generators, source QA, app tests, bake (3 tiers + app), F1/F2/F3 guards, baked QA, ZIPs. F3: 418 canaries clean (114 member + 304 plus); vault warnings are the known dev-key bake state (production keys = sitting hard gate, unchanged).
- App tests **96/96** (94 post-Loop-C → +departments content test, +clickable crew cards test, +Help Now precache/purity test; pitch test replaced 1-for-1; index + vault-wiring lists extended).
- Webapp `npm run build` ✅ (routes `/profession`, `/profession/success{,/hiring-road,/interviews,/resume,/watch-outs,/inspector-career}`, `/profession/wellbeing{,/help-now,/resources}` all prerender) · `npm run lint` ✅ clean.
- **Corner commerce census = 0**: baked `wellbeing.html` / `help-now.html` / `mh-resources.html` in all three tiers + baked app `help-now.html` — apppromo banner 0, buy links 0, the word PLUS 0. Webapp Corner pages carry no commerce components (source-verified; layout chrome only).
- **X6 census**: 144/144 customer pages (Deviation 6). **Vendor economics = 0** customer-facing. **"pitch"/"Investor" = 0** customer-facing. **Crawl = 0 broken** (qa source + baked).
- Structural spot-checks: all 12 new static files carry exactly 1 `<main id="main-content">`, 1 h1, 1 skip link; Corner trio carries 0 apppromo in source and bake; nested-anchor defect found and fixed in the hub Corner door card (post-fix re-bake = final BUILD OK above).

## Verification log — Mental Health resources (all verified Oct 17, 2026, from official pages)

| Resource | Official source | Printed as |
|---|---|---|
| 988 Suicide & Crisis Lifeline | 988lifeline.org | Call or text 988 · chat 988lifeline.org · free, confidential, 24/7 |
| Crisis Text Line | crisistextline.org (about/FAQ + Where We Are pages) | Text HOME to 741741 · free, 24/7, confidential, EN/ES |
| CTL international | crisistextline.org (Where We Are) | UK: SHOUT → 85258 · Canada: CONNECT → 686868 · Ireland: HOME → 50808 |
| Veterans Crisis Line | veteranscrisisline.net | 988 then press 1 · text 838255 · chat · no VA enrollment required |
| SAMHSA National Helpline | samhsa.gov/find-help/helplines/national-helpline | 1-800-662-HELP (4357) · TTY 1-800-487-4889 · free, confidential, 24/7, EN/ES |
| Fire/EMS Helpline (NVFC Share the Load) | nvfc.org/help | 1-888-731-FIRE (3473) · free, confidential, 24/7, fire/EMS + families |
| Safe Call Now | safecallnow.us/about (live domain is **.us**, not .org) | (206) 459-3020 · confidential, 24/7/365, staffed by current/former first responders |
| IAFF Behavioral Health | iaff.org/behavioral-health | Directory link |
| IAFF Center of Excellence | iaffrecoverycenter.com | Confidential screening 855-999-9845 · IAFF members |
| Code Green Campaign | codegreencampaign.org/about-us | Advocacy/education org — **no hotline printed (none verified; a third-party article's hotline claim was CUT)** |
| First Responder Center for Excellence | firstrespondercenter.org/about-us | NFFF affiliate; behavioral health one of five program areas |
| ResponderStrong | responderstrong.org | All Clear Foundation initiative, since 2016, responders + families |
| National Fallen Firefighters Foundation | firehero.org | Directory link |

## Verification log — Training Resources (all verified Oct 17, 2026, from official pages)

| Entry | Official source | Note basis |
|---|---|---|
| National Fire Academy | usfa.fema.gov/nfa/ · catalog apps.usfa.fema.gov | Free training — resident (Emmitsburg), online, in-state |
| NFA R0445 + R815 | NFA course-criteria / VIP listings (usfa.fema.gov) | R0445 Training Program Management · R815 (field N815) Challenges for Local Training Officers |
| NFA Managing Officer Program | usfa.fema.gov/nfa/programs/managing-officer/ | Multiyear; application window posted on the program page (no date printed) |
| USFA Coffee Break Training | USFA series via UNT web archive of usfa.fema.gov/nfa/coffee-break | One-page bulletins since Nov 25, 2005; printed as the long-running series/archive (no current-cadence claim) |
| NIOSH FFFIPP | cdc.gov/niosh/fire/ + CDC Science Bulletin | Free public reports; leading recommendation areas training/SOPs/incident command (CDC's own summary of 282 investigations, 2006–2014) |
| NFFF Everyone Goes Home® Resource Kit | everyonegoeshome.com + NFFF release | Video modules + 12 drills with presentations/instructor guides, free to departments |
| IAFC Officer Development Handbook + Company Officer Leadership | iafc.org (handbook resource page; Building the Leader Within) | Handbook maps competencies across four officer levels; IAFC's under-revision note carried on the page; COL = three phases |
| IFSTA ResourceOne | ifsta.org + moodle.ifsta.org | Free LMS for instructors; curriculum packages tied to adopted IFSTA manuals |
| NFPA Fire Prevention Week toolkits | firepreventionweek.org (NFPA toolkit existence corroborated via NFPA's own toolkit description) | Lesson plans, tip sheets, templates for prevention/public-ed staff |
| WA State Fire Training Academy (WSP) | wsp.wa.gov/fire-training-academy | Open enrollment incl. Fire Officer I/II, Fire Control, Driver/Operator; IFSAC Candidate Application; SFMO certification program |

**Cuts (verification rule — unverifiable = cut):** TRADE (no official page verified in this pass) · NFFF "Taking Care of Our Own" detail claims (not verified from firehero.org in this pass — the verified EGH Resource Kit is listed instead) · Code Green Campaign hotline (third-party claim only — listed as an advocacy org with no number).

## Files touched (summary)

- **New static (11):** profession, success, hiring-road, interviews, resume, watch-outs, inspector-career, wellbeing, help-now, mh-resources, officers (.html) · **advice.html** rewritten as the redirect · **sitemap.xml** +11 URLs · **index.html** X5 band · **products.html** requests block + G-9 card · **app.html** departments section · chrome sweep across all 40 site pages.
- **Generators/tooling:** gen_certs.py, buy_gen.py (tabs/nav/footer/X6), gen_qotd.py (app template departments + X6), qa.py (_APP_NAV swap + advice guard retarget) — all re-synced to `hidden_files/build-tooling/`, cmp-verified.
- **Webapp:** layout.tsx (Profession tab, X6 footer line, foot-link), 10 new routes under `app/profession/`, products requests card, H11 fixes ×2, sitemap.ts +10 routes.
- **App:** departments.html (new, replaces pitch.html — deleted), help-now.html (new), sw.js CORE, index card row, library Profession shelf, pricing G-9 card, README rows, tests rewritten/extended (96/96).
- **Not committed**, per brief. The hosted-app artifact refresh + logical commits remain queued behind this build, as does the Grand Consensus Audit on this bake.

---

## CORNER COPY — ERIC APPROVAL ON FILE (Oct 17, 2026, ~10:44 PM PDT)

Eric approved the Mental Health Corner copy **as written** (Corner home wellbeing.html · Help Now help-now.html — incl. the app-native offline page · Resource Directory mh-resources.html, and their webapp mirrors /profession/wellbeing, /profession/wellbeing/help-now, /profession/wellbeing/resources), presented to him in full substance in the business chat (crisis lines, framing, disclaimers, directory entries with the two verification cuts noted) and approved via his explicit tap: "Approve the Corner copy as written." The Grand Audit charter's L13 Corner gate (Eric-approval-on-file for every Corner page) is SATISFIED for these pages as of this record. Any future copy change to a Corner page re-opens the gate for that page.

## ADDENDUM — "We're here" line inside the Corner (Eric ruling, Oct 17, 2026, ~10:46 PM PDT)

Eric ruled (explicit option tap, after the Coordinator's safety framing): add the bounded "we're here" line INSIDE the Corner too. Approved text, presented to Eric verbatim in the business chat with this record:

"And one more door, for the weight that isn't a crisis: if it's the process — the exam, the wait, the money, the pressure of carrying this — you can write to us at HereToHelp@thepreventiondesk.com. People from this work read it and answer. It is not a crisis line and it isn't monitored around the clock — if you are in crisis, call or text 988 first, always."

Placement law: inside the Corner home's and Help Now's "not a crisis, but not okay" area — AFTER and subordinate to the crisis routes, never above them, never styled as a crisis route. Surfaces: static + webapp Corner home and Help Now; app native Help Now carries it at the bottom, after all crisis content. The rest of the approved Corner copy is unchanged; with this amendment recorded as approved text, the L13 approval-on-file gate remains satisfied. Implementation rides the Tutor-in-App build as a copy rider. The general "We're here" presence (contact page + Profession voice) rides the same build.
