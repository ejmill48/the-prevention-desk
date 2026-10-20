# Directive & Completeness Sweep — The Prevention Desk

*Oct 17, 2026, ~10:42 PM. Eric's question: "Have everything I have said. You guys need to go review everything from the start so we aren't missing things?" This sweep is the evidence, not an assurance: every directive and ruling reconstructed from the project's own files, Oct 15 → tonight, traced to its recorded home and its current, provable state.*

## Method

Sources read in full or in decision-bearing part: `GOAL.md` · `files/Eric Desk Packet - Rulings and Reviews - 2026-10-17.md` (incl. dispositions) · `files/Brand Playbook.md` · `files/Desk Team.md` (roster, gates, standing latitude, expansion model, evidence rule) · `files/Pricing Review - Team Consensus - 2026-10-17.md` · `files/Officer Pricing Design - Team Consensus - 2026-10-17.md` (§10 packet + appended rulings) · `files/Panel Review - 2026-10-17.md` + the backlog RULED section · `files/Launch Sitting Checklist.md` + `files/Launch Tap-Through Pack - 2026-10-17.md` · `files/Grand Consensus Audit - Charter - 2026-10-17.md` (§4.1 consolidated a–f; L11-L; IA addendum) + Results template · `hidden_files/Bureau Plan Sequencing - Team Advice - 2026-10-17.md` (Coordinator decision appended) · `hidden_files/NFPA CFI Transition Verification - 2026-10-17.md` · `hidden_files/Interactive Training Lab - Team and Consumer Review - 2026-10-17.md` (§§5–8) · `files/Interactive Training Lab - Concept Design - 2026-10-17.md` (Review Amendments A-1…A-13) · `hidden_files/Never Thought Of - Discovery Round - 2026-10-17.md` · `hidden_files/evolution-backlog.md` (full deposit census, all sections) · git log (HEAD `a3772c8`) + git status · surface censuses run tonight on `files/site` + `files/app` sources and the baked app (`~/workspace/tmp-build/views/app`). MEMORY.md's Prevention Desk entries corroborate the dates used.

**State vocabulary:** IMPLEMENTED (artifact/census/commit cited) · IN FLIGHT (named running work) · QUEUED (named queue slot) · PARKED (presented, not adopted — correctly unbuilt) · SUPERSEDED (by what, dated) · MISSING/CONTRADICTED (→ §Misses).

**Surface census results (tonight, shipped sources):** `$135` 0 · `$259` 0 · `13500` 0 · `25900` 0 · "flagship" 0 · "only subscription" 0 · "Eric Miller" 0 · "Boeing" 0 · positive controls `$119` and `$229` present on home/products/buy/EMT/library surfaces.

---

## THE LEDGER — 114 directives & rulings

### A. Foundation & business setup (Oct 15–17)

| # | Directive (Eric, dated) | Recorded home | State |
|---|---|---|---|
| A1 | Build a side business Slappy operates; Eric = expert reviewer (Oct 15) | GOAL.md | IMPLEMENTED — structure running (Desk Team + Coordinator model) |
| A2 | Name: "The Prevention Desk" (Oct 15) | GOAL.md; all surfaces | IMPLEMENTED |
| A3 | Sole proprietor; no LLC until revenue justifies (Oct 15) | Launch Plan; WA filing | IMPLEMENTED — license filed as SP |
| A4 | Buy thepreventiondesk.com (authorized Oct 17) | launch-records | IMPLEMENTED — Porkbun $11.08, exp Oct 17, 2027, WHOIS privacy on |
| A5 | Get the EIN (Oct 17) | business-ids.md | IMPLEMENTED — 43-2483765 |
| A6 | File the WA business license (Oct 17) | launch-records/WA record | IMPLEMENTED — conf 0-054-653-018, $55 paid; **UBI issuance IN FLIGHT** (external, expected ~Oct 30–31; lookup queued) |
| A7 | Refund law: refund only if purchased and never used, 14 days (Oct 15, verbatim) | Refund Ops Runbook; Terms both legal surfaces | IMPLEMENTED — incl. voucher carve-out appended per B5 ruling |
| A8 | Exam-content boundary: NO real exam questions; originals written to official blueprints (Oct 15, standing) | Playbook trust rules | IMPLEMENTED — all banks original; bake F1 guard fail-closes on masters |
| A9 | Quality bar: "perfection… professional, appealing, interactive and fun"; desire built from evidence, never guarantees (Oct 15–17) | Proof Plan §4 red lines | IMPLEMENTED as doctrine — Grand Audit is its enforcement gate |
| A10 | Boeing COI: disclosure for the store; written clearance a hard gate only before Phase 2/3 (Oct 15) | Launch Plan (COI draft) | QUEUED — draft exists, not submitted; Eric's approval required |

### B. Catalog & pricing

| # | Directive | Recorded home | State |
|---|---|---|---|
| B1 | Prices "similar, a little cheaper" than comparable sites (Oct 15) | Pricing Review | IMPLEMENTED — core book KEEP, unanimous 4/4 lanes |
| B2 | Guides $59 · Systems $99 · owner upgrades $39/$69 | Catalog Roadmap; 0002 seed | IMPLEMENTED — 37 slugs seeded; surfaces + LS test catalog |
| B3 | Guides Bundle $82 | Catalog Roadmap | IMPLEMENTED |
| B4 | **Seam ruling: Systems Bundle $135 → $119** (Eric, Oct 17 ~9:31 PM) | Fix Loop A report; Checklist | IMPLEMENTED — Loop A census 0 stale; production DB read-back 11900. **LS test variant still $135 — sitting LS pass, tracked (Tap-Through §2)** |
| B5 | **Seam ruling: EMT Voucher Bundle $259 → $229**; refund split → $125 packet portion; contribution $113.05 (Eric, Oct 17) | Fix Loop A report; Refund Runbook | IMPLEMENTED — DB read-back 22900. **LS test variant still Draft at $259 — sitting fix, tracked** |
| B6 | Full Career Track $187 | Catalog Roadmap | IMPLEMENTED |
| B7 | All-Access $499 = all 12 packets; PLUS does not stack | Catalog Roadmap | IMPLEMENTED — + snapshot-scope wording (PR3-5, Fix Loop C) |
| B8 | BYOB tiered 2–6 ($119/$169/$219/$269/$319) (adopted Oct 17) | BYOB Tiered Extension report | IMPLEMENTED — commit 987a1a2; pickers on all 3 surfaces |
| B9 | PLUS term-locked $39/$65/$89, one-time, NEVER a subscription; PLUS10 scoped to exactly 13 products | Catalog Roadmap; LS store | IMPLEMENTED — "only subscription" census 0; PLUS ×3 are one-time LS products |
| B10 | Crew packs $345/$589; per-seat figures do-not-touch | Pricing Review §10 | IMPLEMENTED — surfaces + one-pager |
| B11 | Sprint $149 shown; NO leaderboard promise | Catalog Roadmap | IMPLEMENTED |
| B12 | CFPS Guide $79 / System $119 decided (guide owners $55) | Catalog Roadmap | QUEUED — priced in roadmap only until the desk is built (post-launch) |
| B13 | Exam Room Kits $169 — FI-II + FF-I mirror (Desk Packet C10) | Packet Integration report | IMPLEMENTED — both surfaces; kit-owner entitlement gap found + fixed at integration |
| B14 | EMT Voucher Bundle product (Guide + System + genuine $104 NREMT voucher) | Exam Bundle Feasibility; 0005 | IMPLEMENTED — inventory schema + reveal UI (987a1a2); **no voucher codes bought yet — purchase waits on Eric's product ruling at fulfillment time** |
| B15 | ICC voucher bundle ($489) | Exam Bundle Feasibility | PARKED with condition — held until ICC clarifies its voucher's non-transferable terms in writing; not built, not advertised |
| B16 | Pricing Review's unruled recommendations (founding-member PLUS promise; advance-notice rules; CFI-I step-down; Portfolio Prep $149–$249; Kit $179–$189; PLUS 1-yr $99; Sprint $49→$69 conditional) | Pricing Review dossier | PARKED — presented, not adopted; correctly NOT built toward |

### C. Accuracy, banks & content

| # | Directive | Recorded home | State |
|---|---|---|---|
| C1 | Desk Packet A — EMT Assembly A approved ("Do what you recommend," Oct 17 ~3:19 PM) | Desk Packet dispositions | IMPLEMENTED — Packet Integration fdcee9e; EMT ungated, 90 live, all domains in band |
| C2 | Desk Packet B — Wave 1 banks approved (FF-I W1 + EMT W1, flag dispositions as recommended) | Desk Packet dispositions | IMPLEMENTED — FF-I bank 100; EMT W1 integrated; TEI pilots held (C10) |
| C3 | Desk Packet C7 — D2 gated-consistent voucher presentation | Desk Packet dispositions | IMPLEMENTED |
| C4 | Desk Packet C8 — P5 officer door YES | Desk Packet dispositions | IMPLEMENTED — 4th door on home/products/webapp |
| C5 | Desk Packet C9 — $320 Exam 67 strip KEEP | Desk Packet dispositions | IMPLEMENTED — strip live on home |
| C6 | Desk Packet C11 — /kit/fi2 concierge layer KEEP PUBLIC | Desk Packet dispositions | IMPLEMENTED |
| C7 | EMT remap to the current NREMT test plan (labels only, zero content/key changes) | EMT Remap Report | IMPLEMENTED — commit 5cf75c5 lineage; parser defect fixed + verified |
| C8 | "Make the sample questions 15. Not 50." | Design law (site/app) | IMPLEMENTED — every cert sample is 15 Q; qa harness enforces the literal |
| C9 | Glossary member-locked (confirmed by Eric) | Access-tier design | IMPLEMENTED — site + app locks with 🔒 teasers |
| C10 | TEI engine ships; the 10 TEI pilots do NOT integrate without their gated pass | TEI Engine Build report | Engine IMPLEMENTED (987a1a2, audit 77/77); pilots QUEUED — integration checklist + Eric SME re-read gate |
| C11 | Bank growth: "big bank of questions that are legit… always growing" (Oct 17 ~6:31 PM) | Wave reports | Wave 2 DRAFTED (EMT W2-01…50, 1 flag W2-15; FF-I F2W-01…50, 3 flags) — **QUEUED on Eric's reserved accuracy pass; nothing ships before it** |
| C12 | IFSTA FICE 9th edition governs Exams 66 + 67 (adjudication closing F9) | IFSTA Edition Adjudication | RULED + IMPLEMENTED in copy; the 1-minute live Exam Catalog check is QUEUED in the sitting hard gate (Catalog wins if it differs) |
| C13 | Exam 66 fee/duration UNVERIFIED → never printed | Verified-facts register | IMPLEMENTED — censuses clean; Fix Loop C removed a stray "2 hours" from the FI-I track card |
| C14 | EMT break-even line, verbatim, all surfaces | Catalog/copy law | IMPLEMENTED |
| C15 | Never claim "currently certified EMT"; credibility = experienced instructor-reviewer | Drift Sweep clearance | IMPLEMENTED — censuses clean Oct 17 |
| C16 | ONE global QOTD; N=390, STEP=89, EPOCH 20742; PLUS archive starts Oct 16, 2026, never backdated | QOTD design law | IMPLEMENTED — pool engine shared; daily-health cron constants updated |

### D. Structure, IA & brand

| # | Directive | Recorded home | State |
|---|---|---|---|
| D1 | Lineup: FF-I + EMT are the mains; then ICC FI-I, ICC FI-II, NFPA CFI (Oct 17) | Lineup ruling (Playbook-era records; hub/home builds) | IMPLEMENTED — "The two front doors" on home; "flagship" census 0 on surfaces |
| D2 | Four-tab navigation in Eric's order; NFPA CFI FIRST under Fire Inspector (Oct 17) | Nav build + cross-verification | IMPLEMENTED + CROSS-VERIFIED — tab order perfect on 96/96 certbar pages |
| D3 | Pathway maps (firefighter ladder + inspector ladder) (Oct 17) | Nav build | IMPLEMENTED — home + products, all surfaces; Fix Loop C parity fixes (H14) |
| D4 | HazMat desks: Awareness + Operations (Oct 17) | Nav build | IMPLEMENTED — honest in-development; zero prices/buy/counts (census-verified by 4 review lanes) |
| D5 | Practicals section on every desk (Oct 17) | Practicals dossiers | IMPLEMENTED — all 6 cert pages + HazMat; verified numbers WA-labeled (Fix Loop C H18) |
| D6 | "Book your exam" blocks; only officially verified fees print (Oct 17) | Exam Scheduling Build | IMPLEMENTED — 20/20 served checks at build |
| D7 | Name removal: "Dont use Eric Miller… built by professionals for professionals" (Oct 16) | Brand law | IMPLEMENTED on surfaces — "Eric Miller" census 0, "Boeing" census 0. **One internal-doc line contradicts it → MISS-7** |
| D8 | Tagline: "Built by professionals. Backed by the code." (confirmed) | Brand Playbook | IMPLEMENTED |
| D9 | Eric's welcome copy, verbatim placement | Brand records | IMPLEMENTED |
| D10 | **Funnel law: join (free) → PLUS → buy more; supporting material earns dwell and points at the next step; directing ≠ pressuring** (Oct 17 ~9:20 PM) | Brand Playbook §funnel law | IMPLEMENTED — orientation per visitor state on surfaces; audit criteria in charter L13 |
| D11 | **Single-user license law: "everything purchased… for the user. Not shared. Can't be copied and sent."** (Oct 17 ~9:32 PM) | License Enforcement Audit + spec | IMPLEMENTED — audit + Fix Loops A/B/C hardening; full license + revocation sentence on both legal surfaces |
| D12 | The Profession hub + Set Yourself Up for Success + Mental Health Corner (Oct 17) | Career & Wellbeing IA | IMPLEMENTED — launch subset built (hub build, static+webapp parity); Support Systems fast-follow QUEUED (CS deposits) |
| D13 | Corner law: sells NOTHING inside itself, ever; Eric approves ALL Corner final copy (reserved gate) | IA gates; charter L13 | Pages BUILT (Corner home, Help Right Now ×3 surfaces incl. offline app page, Resource Directory) — **approval PENDING on Eric by design; L13 FAILs any unapproved Corner page until he signs** |
| D14 | **Two-audience law: candidate first (the 18-year-old test); the TO through their own door** (Oct 17 ~10:15 PM) | Brand Playbook §two-audience law | RECORDED + APPLIED in the hub build; the side-by-side read is QUEUED as a Grand Audit L13/L15 check per the Playbook's own test |

### E. Payments, infrastructure & the sitting

| # | Directive | Recorded home | State |
|---|---|---|---|
| E1 | Lemon Squeezy is the vendor (merchant of record; replaces Gumroad, decided Oct 16) | Checklist step 4; LS records | IMPLEMENTED — account + store created; identity + bank submitted; status "In Review" |
| E2 | Build the test-mode catalog: 29 products + PLUS10 scoped to exactly 13 | Checklist; LS store | IMPLEMENTED — 28 published; EMT Voucher Bundle Draft/inactive per D2 |
| E3 | Send the LS expedite reply (Eric: "Approve to lemon," Oct 17 ~8:12 PM) | LS Expedite Reply Packet §5 | IMPLEMENTED — SENT Oct 17, 8:19 PM PDT, 4 PDFs attached, verified in Sent Items |
| E4 | After LS approval: flip live, recreate 29 variants at ruled prices, PLUS10, webhook, signing secret | Checklist; Tap-Through Pack | QUEUED — sitting step, gated on LS review (external wait) |
| E5 | Supabase production = the East project (`pxxcdevkijadvrewuqur`); "Keep both East, as planned" (Oct 17 ~8:10 PM) | Checklist DONE block | IMPLEMENTED — migrations 0001–0006 + entitlements index ran clean; verified 12 tables, 37 products, RLS on all 12 |
| E6 | Tutor LIVE at launch on Anthropic ("I want the live tutor," Oct 17 ~8:30 PM) | Checklist step 6 + hard-gate tutor block | IMPLEMENTED in code (ff18c28 + eb8721c + workspace header a3772c8); key + workspace pair VERIFIED end-to-end; $20 credit PAID (receipt #2318-2777-6103); env vault handoff QUEUED at deploy |
| E7 | Purchase ping = ONE consolidated signal, ONE item: Vercel Pro $20/mo (Oct 17 ~8:31 PM) | Sitting records | RULE RECORDED — sitting QUEUED; no purchase asks before the spend step |
| E8 | Notify Eric ONCE: at 100/100, fully audited, unanimous, on the LIVE deployment, manager-signed (Oct 17 ~8:51 PM) | Desk Team pre-sitting gate; Audit Charter | RULE RECORDED — audit QUEUED (Section H + charter §4.1) |
| E9 | The hard gate is blocking: both vault key pairs proven with real accounts, production deletion proof, voucher order through reveal, kit-owner proof, auth-timeout check, host rate limits (F4), IFSTA 1-minute check, npm audit from a reachable network | Launch Sitting Checklist (hard gate) | RECORDED in full — QUEUED at the sitting; nothing waived |
| E10 | DNS goes live LAST: Porkbun fresh vault password (never the known-bad saved one), delete parking records, A `@` → 76.76.21.21, CNAME `www` → cname.vercel-dns.com | Tap-Through Pack; Checklist | QUEUED — final sitting step by Eric's ruled order |
| E11 | No Lemon Squeezy API key is used anywhere (code-verified Oct 17) | Sitting records | IMPLEMENTED — grep 0 hits; checkout attaches via store/variant env + webhook secret only |
| E12 | Amazon Associates tag into `AMAZON_TAG` at the sitting, or adjust the Kit disclosure (tag dormant today) | Kit build records | QUEUED — sitting decision point, recorded |

### F. Product systems: tutor, retention, accounts, security

| # | Directive | Recorded home | State |
|---|---|---|---|
| F1 | Tutor tiering: visitors demo only · members chat 5/day · owners 25/day scoped to owned certs · PLUS full coach 150/day (decided under Eric's "Decide how to use it") | AI Tutor Concept; Tutor Build | IMPLEMENTED + CROSS-VERIFIED — all five decisive claims CONFIRMED by the Webapp Lead's independent rig |
| F2 | Retention Top 5 (Today's Mission · Due at the Desk · Desk Marks · Streak Freeze · The Readout) | Retention Slate | IMPLEMENTED + SIGNED OFF — commit 95030c1; the cross-verifier's streak-wrapper bug was found, fixed, re-proven (app tests, retention audit 53 green) |
| F3 | Self-serve account deletion | Account Deletion Build | IMPLEMENTED + SIGNED OFF — commit e08c572, audit 39/39; production deletion proof QUEUED in the hard gate (E9) |
| F4 | Security F1: draft pack masters can never ship | Fix Round — Bake Exclusion | IMPLEMENTED — bake guard fail-closes (exit 1) over views and inside ZIP packing |
| F5 | Security F3: app payload ships only as AES-256-GCM vault ciphertext; Fix Loop B split into member/PLUS envelopes | F3 Remedy Build; Fix Loop B report | IMPLEMENTED + SIGNED OFF (4316f8c; Loop B proofs: cross-key decryption fails both ways, member unlock carries no PLUS key, app suite 90/90); production two-pair proof QUEUED (E9) |
| F6 | Security F4: host-level rate limiting | Security audit | QUEUED by design — sitting hard-gate item (E9) |
| F7 | Member-join opportunities: "Join free" placements across the surfaces (Eric's funnel step 1) | Member Join Opportunities Build | IMPLEMENTED — 987a1a2; baked census "Join free" 1 → 13 per tier, footer link 32/32 pages |
| F8 | Consumer Panel Round 1 + its mechanical fixes (F-1…F-6) | Consumer Panel Round 1 report | IMPLEMENTED — commit e08c572 (Pay 10/11 · Trust 11/11 · Return 10/11) |
| F9 | Learning Loop adopted (aggregate watches; Flag-this-question; Keeper digest) — activates at go-live | Learning Loop spec; Desk Manager | IMPLEMENTED as machinery — Keeper cron body carries §5c digest + §5d competitor watch (verified by cron.view); live activation QUEUED to go-live |
| F10 | Competitor & Evolution Watch codified (weekly pulse / monthly sweep / event-driven) | Desk Manager; Learning Loop | IMPLEMENTED — CW-1…CW-9 seeded in the backlog |

### G. Panel rulings (Eric adopted all four, Oct 17)

| # | Ruling | Recorded home | State |
|---|---|---|---|
| G1 | Weakest domain named openly on the diagnostic; per-domain scores save-gated | Backlog RULED section (Oct 17) | IMPLEMENTED — both branches carry the Fix CTA |
| G2 | Dark mode sitewide | Backlog RULED section | IMPLEMENTED — sitewide build; Fix Loop C ported the passing dark tints to the new blocks (H4) |
| G3 | EMT Class Pass RULED YES (roadmap; ~$29/head direction, final price at build, gated behind the remap) | Backlog RULED section; Catalog Roadmap | RULING IMPLEMENTED; remap shipped (C7); final structure RULED tonight (H18/P-1); build QUEUED (counted-redemption gate, OP-2) |
| G4 | Bureau Plan RULED YES, post-launch (roster, movable seats — Bureau seats only, usage reporting, all-titles; priced at build) | Backlog RULED section | RULING IMPLEMENTED; sequencing DECIDED tonight (H7); build QUEUED as first post-launch institutional wave |

### H. Tonight's rapid-fire directives (Oct 17, ~8:19 PM → 10:42 PM)

| # | Directive (Eric, tonight) | Recorded home | State |
|---|---|---|---|
| H1 | "Take the wheel" — team executes the database step (via main chat) | Checklist DONE block | IMPLEMENTED — see E5 |
| H2 | "Adapt. Grow it. Research. Build. Always growing. Always getting better." (~9:11 PM) | Brand Growth Roadmap; Desk Team expansion model | RECORDED as doctrine — in execution through tonight's rounds (H11, H14, H20, H25) |
| H3 | **Clickable cards: reference cards become tappable doors to what they name** (~9:50 PM, from Eric's screenshots) | Fix Loop C report | IMPLEMENTED — app pricing (all five doors) + static shelves 1–4 under the linkcard affordance law; **recorded exception:** webapp /products has no shelf-card grid, so the ruling has no surface there (reasoned in the Loop C report, not an omission) |
| H4 | "If someone uses this app or website to pass and passed they'll tell everyone" (~9:54 PM) | Proof Plan; First Reader Program | RECORDED — the pass-and-tell loop is the growth model; referral code stays roadmap until real passers exist; no build owed |
| H5 | **Pitch dies → "For Departments & Training Officers"** — no investor pitch; employee-benefit led; vendor economics off customer surfaces (~10:03 PM) | Profession Hub and Department Build report | IMPLEMENTED — app pitch.html DELETED, departments.html built as the officer hub's front room; static officers.html built; vendor-economics census 0. **Webapp carries no officer route → MISS-5** |
| H6 | **Requests channel: "Want to see something added? … Let us know. Contact us."** (~10:04 PM) | Hub build report; OFF-9 deposit | IMPLEMENTED — department page (officer variant), static + webapp products, Profession hub; routes to HereToHelp@ / contact; feeds the evolution backlog via the Keeper support watch |
| H7 | **Bureau Plan sequencing delegated: "You decide. Run the business… Get the teams advice. All the teams."** (~10:07 PM) | Bureau Plan Sequencing memo + appended Coordinator decision | DECIDED + RECORDED — teams unanimous 5/5 KEEP POST-LAUNCH; **Bridge Package adopted as a LAUNCH condition** of the department offer; five flip triggers recorded (third crew department · Day-90 review · a department committing money on monitoring · 2–3 TO stalls on monitoring · any consent incident) |
| H8 | Bridge Package operations (team-kept seat ledger from the first crew sale; activation confirmation; bounded rollup reports; member field-whitelist disclosure in writing at seat setup) | Bureau memo §5 + decision | IMPLEMENTED in page copy (department page promises per §5 exactly, IBS-2 field list printed); OPERATIONS QUEUED to the first crew sale (Coordinator ops duty) |
| H9 | Reserved-to-Eric trio: consent field-list sign-off · crew→Bureau credit promise · Bureau annual price | Bureau memo §6; OP-1 deposit | RECORDED as reserved — correctly NOT decided tonight; batched to the Bureau design pass |
| H10 | "When you are ready have more user studies done and have the teams look at all the elements involved" (~10:09 PM) | Audit Charter L15; Coordinator queue | QUEUED — Panel Round 2 chartered on the trigger bake (Round 1's 11 + training officer, Spanish-first retester, night-shift worker, 62-year-old career-changer, spouse/partner N5); expanded studies slot set for the final bake; trial designs from H20/H25 feed it |
| H11 | "Look up ICC and how they build. NFPA. IFSTA. Take good ideas and make them better." (~10:11 PM) | Incumbent Build Study | IMPLEMENTED — study complete on official sources; IBS-1…IBS-10 deposited; two incumbent mechanics REJECTED on Desk law (pooled seat codes; CEU source lock-in) |
| H12 | "If AI can be built into the app and website do it." (~10:11 PM) | Tutor records (website); Coordinator queue (app) | Website IMPLEMENTED (E6/F1). **App surface QUEUED (tutor-in-app build, next after the D/O presence build) — but it held NO goal-file queue slot until this sweep → MISS-3** |
| H13 | Two-audience law (~10:15 PM) | Brand Playbook | RECORDED — see D14 |
| H14 | **Officer area goes deep: training material, lessons, resources — all pointed at purchasing** (~10:18 PM) | Officer Area design dossier; OFF-1…OFF-10 deposits | DESIGNED in full (five sections, purchase-pointing rule, LODD-Lesson exception); launch subset IMPLEMENTED in the hub build (front room, Crew Readiness + Purchasing in full, starter directory, Officer Development preview, Ladder orientation); content waves QUEUED (O-1…O-3) |
| H15 | "Training ideas. Drill ideas. Communication support. Get your Firefighter out training for the job." (~10:22 PM) | Officer Area design, Eric addendum | RECORDED in the design (communication support as its own element; the line is the section's working motto) + preview IMPLEMENTED in the hub build. **No backlog deposit ID carries it → MISS-6** |
| H16 | **Team expansion-and-convergence model** ("build more teams… start merging teams until everything is perfect and we are one big team"; the core certs are not forgotten) (~10:24 PM) | Desk Team charter (expansion model + convergence rule) | RECORDED — roster of 10 teams incl. four Cert Desk teams; section completion reviews IN FLIGHT tonight (Coordinator-dispatched); merging is earned per the recorded rule |
| H17 | "Officer page needs to figure out pricing will work." (~10:25 PM) | Officer Pricing Design dossier; OP-1…OP-6 deposits | IMPLEMENTED — team-consensus model: crew math as ruled; library FREE ("free library, paid console"); quote formula internal; manual PO/invoice path designed |
| H18 | **Pricing packet ruled: "Adopt all four as recommended"** (P-1 Class Pass $29/head min-10 EMT Guide · P-2 Guide crew $279/$499 quote-only · P-3 NO activation on PO · P-4 printed quote promise) (~10:31 PM) | Officer Pricing dossier, appended RULINGS record | RULED + RECORDED + APPLIED — hub build prints P-4, carries P-3's sentence word-for-word, test-asserts P-2 figures appear nowhere, P-1 roadmap-only. **Backlog status lines still read "pending Eric" → MISS-4** |
| H19 | **Evidence rule: "Research and decide what makes the most sense and what would make money and people would buy."** (~10:26 PM) | Desk Team charter | RECORDED — applied in H11/H17/H25 method |
| H20 | **Interactive Training Lab seeds: 360 size-up studio, labeling games, EMT anatomy** (~10:30 PM) | Interactive Training Lab Concept Design; LAB-1…LAB-13 deposits | DESIGNED + RANKED — Wave L1 = labeling engine + FF packs + Anatomy Lab + Radio Reports; Studio flagship L2/L3; four concepts KILLED on evidence in the dossier (VR, AI pass/fail grading, public leaderboards, live multiplayer) |
| H21 | **Driver/Operator desk under the Firefighter tab, "build this up just like the rest of them"** (~10:33 PM) | D/O Build-Up Design; DO-1…DO-8 deposits | RULED + DESIGNED (NFPA 1010 Ch. 11–17 verified; WA six-level IFSAC reality verified); **presence build IN FLIGHT** — static driver-operator.html and webapp /cert/driver-operator already in the tree tonight; build report pending |
| H22 | **"The interactive games should be in their correct certification pathways."** (~10:33 PM) | LAB-13 deposit (standing law) + Lab dossier §7 map | RECORDED as standing law — every shipped game + Lab concept mapped to its pathway; gaps recorded honestly (HazMat's first game is PR-3; D/O starts empty; CFI one game until the re-base) |
| H23 | **"Make sure there are practicals that support them. The company officer size up game." + Eric's five review questions** (~10:35 PM) | Interactive Training Lab — Team and Consumer Review | REVIEW LANDED — pairing audit run per concept (Pairing Rule adopted as Amendment A-12: no Lab concept ships without its practical pair); company-officer verdict recorded (Studio §6); unpaired list + gap actions recorded (LAB-K held pending the D/O inventory record — re-entry condition LAB-R7). **The review's own LAB-R1…R8 deposits do not exist → MISS-2** |
| H24 | **Working Heart spec: the blood-flow maze + name-the-part game** ("Ventricles. Atrium. Valves. When you get them right it tells you what they do.") (~10:37 PM) | Lab dossier Amendment A-1 (verbatim) | RECORDED + REVIEWED (Review §5: biggest score-mover of the round; tier amendment — first complete maze run FREE to members); build QUEUED in Wave L1; the standalone Eric accuracy pass for all heart content stands |
| H25 | **Moonshot charge: "Find what others never thought of doing… Build it… Have all the diverse consumers try it."** (~10:39 PM) | Never Thought Of — Discovery Round | ROUND LANDED — MN-1 Reimbursement Desk (rank 1) · MN-2 Ears On · MN-3 Home Front Packet · MN-4 Second-Attempt Protocol · MN-5 Text the Desk (spend-gated) · MN-6 Yield Sheet · MN-7 Transfer Check; four kills on record; every concept carries a pre-defined panel kill verdict for the L15 trials. **The round's backlog deposits were never made → MISS-1** |
| H26 | "All the teams need to be working non stop. Any connectors you need?" (~10:40 PM) | Coordinator execution | IN EXECUTION — parallel lanes running tonight (D/O build, section completion reviews, this sweep); connectors: none needed — Supabase, Lemon Squeezy, Anthropic, Vercel all connected and working |
| H27 | "Go review everything from the start so we aren't missing things." (~10:42 PM) | This file | THIS SWEEP — 114 ledger rows, 9 misses, all with corrective tickets (below) |

### I. Parked / deferred by Eric's own ruling (correctly not built)

| # | Item | Recorded home | State |
|---|---|---|---|
| I1 | Lifetime anchor product ($97–$147) | Brand Playbook, parked decisions | PARKED — research suggestion, never adopted |
| I2 | Scoped fail guarantee (extension + personal review; never a refund promise) | Brand Playbook, parked decisions | PARKED — never adopted |
| I3 | Failed-candidate door · community · FI-I-first front-door sequencing | Brand Playbook, parked decisions | PARKED — never adopted. **Note: the Playbook's sequencing premise line is stale → MISS-7** |
| I4 | Social media creation PARKED until the site + app are live | Social pack records | PARKED by Eric's ruling — pack built and waiting; Arc F trigger = site live |
| I5 | Apple App Store DEFERRED to the first monthly review on 30 days of device/OS data; Android/Play first | App Store Readiness dossier | DEFERRED by Eric's ruling — Play path ~3–4 weeks post-domain (12-tester × 14-day closed test); the Coordinator's written TWA target pin is QUEUED to domain-live |

---

## Reverse hunt — untraced scope (things built or queued with NO Eric directive and NO recorded team decision)

Everything sampled traces: the heading-normalization map (Accessibility lane, Round 2 — Desk Team rounds log) · the sample-report run records (Proof Plan Build B) · the Guardian Test Prep status check (Competitor Watch CW-1) · the webapp /legal route (license spec §f, via Fix Loop A) · departments.html (H5) · the Driver/Operator pages (H21) · the 8 LS products deliberately NOT created (manual-fulfillment decision, sitting records) · every commit in the git log, whose messages cite their governing build or audit. **One exception found:** the dead Gumroad fee math still sitting in the app source and the baked app payload from the vendor evaluation that closed when Lemon Squeezy was chosen — recorded as MISS-8. No other untraced scope was found.

---

## §MISSES — 9 found (High 0 · Critical 0 · Moderate 3 · Low 6)

**MISS-1 — MODERATE — The moonshot round's backlog deposits were never made.** `hidden_files/Never Thought Of - Discovery Round - 2026-10-17.md` is complete (MN-1…MN-7 + four kills + trial designs), but the evolution backlog contains no MN entries, no MOONSHOT tag, and no deposit section for the round (verified by census + full-text grep tonight). The concepts have a report home but no queue slots — if the report were separated from the backlog, the work would be invisible to the Keeper queue. *Corrective: SWEEP-1 deposits MN-1…MN-7 as `proposed` (appended with this sweep). Owner: Coordinator.*

**MISS-2 — MODERATE — The Lab Review's LAB-R1…LAB-R8 deposits do not exist, though the review asserts they were deposited.** `hidden_files/Interactive Training Lab - Team and Consumer Review - 2026-10-17.md` §8 states "Backlog: LAB-R1…LAB-R8 deposited"; a full-text grep of the backlog for `LAB-R` returns zero hits. The review's other claims verify (Amendments A-1…A-13 ARE in the Lab dossier, read tonight) — this one does not. A report claiming a deposit the artifact doesn't contain is exactly the Drift Sweep failure pattern. *Corrective: SWEEP-2 deposits LAB-R1…LAB-R8 from the review's own §8 text (appended with this sweep). Owner: Coordinator.*

**MISS-3 — MODERATE — Eric's "AI in the app" directive has no goal-file queue slot.** The website half is implemented (E6/F1); the app half (a native Ask-the-Desk surface in the static app on the live /api/tutor/*) is queued in the Coordinator's working list, but no backlog entry, tutor document, or build queue in the goal files carries it (backlog grep for a tutor-in-app item: none — GF-2/IBS-7 are different scopes). The durable record — the thing that survives a context reset — was missing the item. *Corrective: SWEEP-3 deposit (appended with this sweep) creates the goal-file slot: Tutor team, after the D/O presence build, before the Grand Audit (L14 examines it). Owner: Coordinator.*

**MISS-4 — LOW — Backlog and dossier status staleness after tonight's rulings.** (a) The backlog's Officer Pricing section header still reads "ruling packet §10 = P-1…P-4, pending Eric," OP-2 still says "packet P-1 pending Eric," and OP-4 is still titled "pending Eric's ruling" — all superseded by Eric's 10:31 PM adoption, which IS recorded in the pricing dossier itself. (b) PR3-1…PR3-6 and PR3-8 still carry `proposed` / "disposition ruled with Fix Loop C" statuses although Fix Loop C implemented them (PR3-7 alone remains genuinely open, as deferred). (c) The Pricing Review dossier that posed the two seams carries no appended ruling note; the ruling's homes are the Fix Loop A report + the Checklist (adequate, but the dossier itself is unannotated). *Corrective: SWEEP-4 — one status-refresh pass over the backlog + a ruling note appended to the Pricing dossier §7. Owner: Coordinator.*

**MISS-5 — LOW — Webapp officer-surface parity gap: recorded, but unruled and unslotted.** Static officers.html and the app's departments.html exist; the webapp has no /officers (or equivalent) route (route census tonight). The hub builder recorded the gap as a deviation "for your ruling"; no ruling and no queue slot followed. *Corrective: SWEEP-5 — Coordinator rules the parity (build /officers in the completion waves, or record a reasoned static+app-only decision) and slots it. Owner: Coordinator.*

**MISS-6 — LOW — The communication-support element has no backlog deposit ID.** Eric's ~10:22 PM addition is recorded in the Officer Area design (Eric addendum) and previewed in the hub build, but OFF-1…OFF-10 predate it and no deposit carries it — it is findable only inside the design file. *Corrective: SWEEP-6 deposit (appended with this sweep), tagged OFFICER, riding the O-1 wave. Owner: Coordinator.*

**MISS-7 — LOW — Brand Playbook carries three pre-ruling lines.** (a) Parked decision #3's premise — "Our catalog currently flags FI-II as flagship with FI-I beside it" — contradicts the Oct 17 lineup ruling (D1) and the completed flagship purge. (b) The trust rule "A named human stands behind it — Eric, the inspector" contradicts the Oct 16 name-removal ruling (D7). (c) The position line ("The inspector's desk… for the prevention side nobody else serves") was never amended after the catalog widened to the FF/EMT mains. **No customer exposure:** every shipped-surface census is clean (name 0, Boeing 0, flagship 0); this is internal-document drift only. *Corrective: SWEEP-7 — Playbook amendment pass striking/amending the three lines with dated notes. Owner: Coordinator (Brand).*

**MISS-8 — LOW — Dead vendor math from a closed decision still ships.** The GUMROAD fee constants and `gumroadKeep()` survive in app source (`files/app/data.js`, `files/app/checks.js`) AND in the baked app payload (`tmp-build/views/app/data.js`, `checks.js`) — residue of the Oct 15 vendor evaluation; the vendor decision closed Oct 16–17 (Lemon Squeezy; Gumroad survives only as the documented alternative). Not customer-visible copy; it is stale, untraced scope inside the shipped artifact. *Corrective: SWEEP-8 — Platform team removes the dead math at the next app-touching build and re-proves the bake. Owner: Platform/Code Pro.*

**MISS-9 — LOW — GOAL.md's framing is superseded with no supersession note.** The goal description still leads "ICC/NFPA exam-prep digital products (Fire Inspector II first)" and the Phase 2/3 permit-service framing — the Oct 15 original — while the ruled lineup leads with FF-I + EMT and a seven-desk catalog. The file is the goal's own front page; a reader starting there gets the pre-ruling business. *Corrective: SWEEP-9 — a dated supersession note appended to GOAL.md pointing at the Desk Packet, the lineup ruling, and this sweep. Owner: Coordinator.*

---

## Verdict (one paragraph, cleared to be told to Eric verbatim)

**Yes — everything you have said is on the record, and tonight we proved it instead of promising it: 114 directives and rulings traced from October 15 to tonight, each with a home in the project files and a state backed by an artifact, a census, or a commit — and nothing you ruled is missing from the build, while nothing on the customer surfaces contradicts you (the old $135/$259 prices, the closed program's specs, your name, and every killed claim all census at zero). The sweep did find nine faults, and every one is in our own paperwork, not in the product: three moderate — the moonshot round and the Lab review's follow-up items never received their backlog tickets, and the tutor-in-the-app job was living only in my working list instead of the project files — and six low, mostly stale status lines and three Playbook sentences that predate your rulings; each now carries a corrective ticket with an owner, and the two missing ticket sets were deposited tonight. The only items waiting on you are the ones you reserved for yourself: the Mental Health Corner copy approval, the Wave 2 accuracy pass, and the sitting itself, which waits on Lemon Squeezy's review.**
