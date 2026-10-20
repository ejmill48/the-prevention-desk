# Profile Enrichment Exploration — 2026-10-18

**Eric's idea, verbatim (Oct 18, 2026, ~10:06 PM):** "Idea: my profile. Upload a picture. About me. Goals. Resume. ( we can review it and help) things like that."

**Eric's refinement, verbatim (Oct 18, 2026, ~10:07 PM):** "Professional about me page. That tells their story. Certs. Resume. Applications."

**What the refinement changed in this exploration:** E2 is not a casual bio box — it is a **professional About-Me page** that tells the member's story (career arc, where they started, where they're headed). The **Cert Wallet** (seeded in the original brief as a lane-originated adjacent) is **Eric-seeded and first-class**, voted as its own element (E6). A new element, **E7 Applications**, is evaluated under both readings — tracker and document storage. And the word *professional* raises one question this packet must price without adopting: whether any shareable form of the page could ever make sense (§10 — priced, deferred, gate named; no public form adopted).

**Process:** Eric's Idea Pipeline Law — originate → team discussion → **vote per element, dissent preserved** → manager → Coordinator. Six lanes sat: **Design** (Design Manager's lane) · **Sales & Marketing** (Sales & Marketing Manager's lane) · **QA & Trust** (QA Manager's independent lane — holds veto on privacy/claim grounds) · **Platform & Ops** (Platform & Ops Manager, also Release Manager) · **Material Review / SME** (Material Review Manager's lane, with the Certification Managers' input on credential substance) · **Customer & Community** (Customer & Community Manager's lane). Exploration only — **no code written, no surface touched.**

**Context:** P1 profile consolidation is already ADOPTED for the first post-launch wave (`/profile` becomes the member home; library first block; purchase-history Phase A rides it — see *Profile Library and Achievements Exploration - 2026-10-18*). This packet designs the **enrichment layer** that rides with or after P1. Nothing here touches the sitting, the hard gate, or the launch queue.

---

## §0 — ESCALATION PACKET (the chain's top)

**Headline:** Eric's refinement names the thing correctly — this is not profile decoration, it is a **professional record**: the member's story, credentials, career goals, papers, and applications, held privately on the page that is already becoming their member home. Most of it is buildable from machinery that already exists. Two elements (photo, resume vault) are the business's **first-ever file-ingestion surface** and are sized and gated as such. One element (human resume review) is honestly **unstaffable today** and is deferred with triggers rather than promised. One question (a shareable page) is **priced and deferred to Eric's own gate** — the default, private-only, holds without discussion.

| Element | Votes (6 lanes) | Verdict | Slots |
|---|---|---|---|
| **E1** Profile picture | ADOPT 2 · ADAPT 4 · REJECT 0 | **ADAPTED** — private-only, EXIF-stripped, first-ingestion discipline | Ingestion build (Wave P3), after P1 |
| **E2** Professional About-Me (their story) | ADOPT 2 · ADAPT 4 · REJECT 0 | **ADAPTED** — structured story prompts, not a free-text bio box | Professional Record wave (P2), right after P1 |
| **E3** Goals | ADOPT 2 · ADAPT 4 · REJECT 0 | **ADAPTED** — structured, member-declared, under ED-10 separation | Wave P2 (with E2) |
| **E6** Cert Wallet *(Eric-seeded, first-class)* | ADOPT 4 · ADAPT 2 · REJECT 0 | **ADOPTED, conditions binding** — self-reported forever until a separate verification gate | Wave P2 |
| **E7(a)** Application tracker | ADOPT 3 · ADAPT 3 · REJECT 0 | **ADOPTED as adapted** — private career log, real process vocabulary | Wave P2 |
| **E7(b)** Application document storage | ADAPT 1 · DEFER 5 | **DEFERRED** — rides E4's vault build as document kinds | Wave P3 (inside E4) |
| **E4** Resume vault | ADOPT 1 · ADAPT 5 · REJECT 0 | **ADAPTED** — the member's own papers, held, never parsed in v1 | Wave P3 (with E1) |
| **E5(c)** Resume self-check (structured rubric) | ADOPT 5 · ADAPT 1 | **ADOPTED** — builds FIRST of the three review models | Content build; Eric's material pass; post-launch |
| **E5(b)** AI-assisted resume review | ADAPT 4 · DEFER 2 | **ADAPTED, sequenced second** — gated on (c)'s demand evidence + Eric's rubric pass | After E5(c) |
| **E5(a)** Human SME resume review | REJECT-as-now-model 2 · DEFER 4 | **DEFERRED with triggers** — unstaffable at today's scarcest resource | Revisit: first revenue + a second named SME + demand evidence |
| **Shareable form of the page** | DEFER 6 · ADOPT 0 | **DEFERRED to Eric's separate gate** — priced in §10, not adopted in any form | Never without his ruling |
| **Originated adjacents** (§11) | per item | References shelf **REJECTED** · public portfolio **REJECTED** · story→essay guide deposited · exam-day checklist deposited · tracker notes/watching folded into E7(a) | As noted |

**Law conflicts named:**
- **Nothing in this packet proposes a public or social surface.** The A6 social-area rejection stands untouched (un-park needs all four: first revenue + a real cohort asking + named moderation capacity + Eric un-parks). A share link is a public surface; §10 prices it and defers it to Eric's own gate. No lane adopted any public form, and QA & Trust records that its veto would have been exercised against one.
- **Every upload element carries deletion + export duties or it does not ship** (brief's hard constraint, adopted as a per-element vote condition). Storage objects do not cascade from `auth.users` the way rows do — E1/E4's deletion proof must read the **bucket listing**, not the API response (the V-2 lesson: evidence off the stored state, never off response counters).
- **Goal data inherits ED-10's separation law in full:** profile-level declared data is private, is **never read by any entitlement gate** (`getServerAccess`, tier scrubbing, content gates), is never in the Bridge whitelist, never visible to any officer or department, and joins the member's own export. E3, E6, and E7 data all ride under the same structural exclusion as `interest_slugs[]`.
- **No prediction, ever.** Goal surfaces use Desk Check language only — pace facts and arithmetic on the member's own dates, never "on track to pass," never a readiness estimate (the Vision digestion rejected readiness estimates/pass prediction outright; the tutor is proven to refuse prediction bait and this packet holds the same line on the profile).
- **Desk Marks stay non-currency and evidence-only** (Eric's ruling, Oct 18 ~9:44 PM). Nothing in the enrichment layer is earned, redeemed, or rewarded. Member-*declared* states (a goal marked reached, a cert logged in the wallet) are visually and verbally separated from Desk-*measured* evidence everywhere they appear — declared is never dressed as measured.
- **The Corner is untouched** — no enrichment element reads from, renders into, or infers anything about Mental Health Corner use. ED-10's structural exclusion extends to every field in this packet.

**Eric's decisions in this packet:** none required for the waves to slot as recommended — with three named exceptions that stay his by law: **(1)** the shareable-form question, if he ever wants it opened (§10; the default holds silently until then); **(2)** the resume rubric (E5) passes through his **material accuracy pass** like all Desk material, when its build turn comes — a queue item, not a new decision shape; **(3)** E5(a) human review's revisit triggers include his call on SME capacity. Everything else is Coordinator sequencing.

---

## §1 — CENSUS: what already exists that this builds on (verified from the trees, Oct 18, 2026)

- **Profiles already carry identity + intent.** Migration 0003: `profiles.display_name` (editable on `/profile` today), `target_certs[]` ("working on now"), `exam_date`; the profile head renders a **computed status label** (PLUS Member / Paid Member / Free Member — a membership fact, not a rank). E2/E3 extend this row; they do not create a second profile system.
- **The Cert Wallet's foundation already ships at launch.** Migration 0009's `member_dates` stores **certifications held + renewal dates the member enters about themselves**, and its header already writes the wallet's labeling law: *"The Desk never asserts these dates — they are member-supplied data, labeled as such everywhere they print, and no CE or completion claim ever attaches to them."* They feed the Training Calendar and the profile's ≤30-day flags ("My dates"). What E6 adds is structure and identity (issuer, credential number, issued date, a known-credentials pick-list) and a home on the professional record — the dates layer and the self-reported posture are already law and already built.
- **There is no file storage anywhere in the business.** A full search of the webapp finds **zero** Supabase Storage usage, zero upload routes, zero file ingestion of any kind. E1 and E4 are not "another feature" — they are the Desk's **first ingestion surface**, with everything that implies (validation, EXIF, malware posture, storage RLS, deletion wiring). Platform & Ops sizes them accordingly (§8, §3) and the sequencing (§12) builds the ingestion pipeline **once**, carrying both.
- **Export and deletion machinery exists and is proven.** TDOC-9's own-data export (`/api/member/export`) and the account-deletion cascade (rows purge via `ON DELETE CASCADE` from `auth.users`; deletion battery 39/39 on disk state) are the two duties every new element must join. Row data (E2/E3/E6/E7) joins both trivially. Storage objects (E1/E4) join neither automatically — that gap is the engineering heart of Wave P3.
- **The Profession hub and Hiring Road already exist** (static `profession.html` + `hiring-road.html`; webapp `/profession`, `/profession/success/hiring-road`). E5(c) and E7 are the hub's *working tools* arriving to meet its advice — the hub teaches the road; the professional record is where the member walks it on paper.
- **GF-10, the Recert Desk, is already proposed** (evolution backlog; test-first lineage in the Opportunity Round): *"The Desk tracks and reminds; it never certifies points."* The Cert Wallet holds the credential and its expiry; GF-10 holds points math for holders. The wallet's expiring-soon state is the lawful door between them — neither duplicates the other.
- **P1's page order is the plug-in contract.** The consolidated `/profile` runs: identity/status → countdown → library → purchases → diagnostics → service record (marks) → dates → export → account; the Navigation & Quiet Conversion design adds: one chrome door ("My Profile"), library as first block, purchase history as a record with **no buy buttons**. The enrichment layer plugs in as one named section — **"Your professional record"** (About-Me story · Cert Wallet · Applications) — placed **after the service record**, absorbing the standalone "My dates" block (the wallet *is* the dates home; two dates blocks on one page is the split this whole program exists to kill). The identity head gains the photo (E1). The Continue rail may surface three *facts* from this layer — nearest cert expiry, next application step, goal date — arithmetic on the member's own entries, no judgment attached.
- **Surfaces:** the webapp is the account of record and the enrichment layer's home. The app reads/writes through the same `/api/member` family where an account channel exists. The static profile is device-local architecture — it gains **nothing** in v1, named here as an asymmetry rather than papered over (Platform & Ops, §12).

---

## §2 — THE LAW ON THE TABLE (cited, not paraphrased into softness)

| Law / ruling | Source | What it binds here |
|---|---|---|
| Profiles are private; no public/social surface without Eric's un-park (all four A6 triggers) | Ideas Digestion A6 (REJECT); Eric's parked community decision | Every element private-only; §10's share question deferred to Eric's gate, adopted by no one |
| Declared profile data: never an access input, never in Bridge, never visible to officers/departments, included in own export | ED-10 (Supplement Digestion §6.2–6.3) | E3 goals, E6 wallet, E7 tracker — same structural exclusion as `interest_slugs[]` |
| Desk Check language: pace, never prediction; readiness estimates and pass prediction rejected | Vision Digestion (REJECT rows); tutor refusal proofs | E3 copy; E5 output language; no "on track to pass" anywhere |
| Every claim about a student prints its evidence; declared ≠ measured | Trust Law 2; P1/P2 marks discipline | Member-declared states labeled as declared, styled apart from Desk Marks |
| A model never wears a uniform it didn't earn | Trust Law 3 | E5: no title/rank advice the member hasn't earned; E6: wallet cards must not mimic issued credential cards |
| No AI debrief; AI speaks only where grounded and labeled | Trust Dissection NOT-do list; tutor grounding discipline (TDOC-1 harness) | E5(b): labeled AI, grounded in the published rubric + the member's own document only, no outcome promises |
| Marks are competence marks, never currency | Eric's ruling Oct 18 ~9:44 PM; MDOC R-5 | No enrichment element is earned, redeemed, or rewarded |
| The Desk tracks and reminds; it never certifies points | GF-10 (evolution backlog) | E6 wallet posture, printed on the block |
| Upload elements carry deletion + export duties or do not ship | This brief's hard constraint; TDOC-9; deletion battery discipline (V-2: prove from stored state) | E1/E4 vote conditions, §12 ship gates |
| Corner structurally excluded from inference and mechanics | Corner charter; ED-10 | No enrichment field reads, renders, or infers Corner anything |

---

## §3 — E1: PROFILE PICTURE

**The element:** a member uploads their own photo; it renders in the identity head of their private profile (and the app profile where the account channel reaches). Nobody else ever sees it — there is no public profile surface, no member directory, no community surface for it to leak into.

**Lane discussion:**
- **Design (ADAPT):** the photo sits in the identity head beside the name and status label, with an **initials-disc fallback** rendered identically in shape so a member without a photo never sees a lesser page. Cropping is a simple square-with-preview; no filters, no frames, no badge overlays (a photo wearing a Desk frame starts to look issued — Trust Law 3 hygiene). Upload is never a required or nagged step: no empty-state pressure, no completeness meter. *A profile-completeness percentage is a social-platform mechanic and it does not belong on a professional record.*
- **QA & Trust (ADAPT, conditions binding):** private-only is what makes this shippable at all — the moment the photo is visible to anyone else, the Desk acquires moderation, reporting, and impersonation duties it has deliberately never taken on (A6's cost structure). Conditions: **EXIF stripped server-side on ingest, always** (a photo's GPS block is the member's home or station location — location leakage is the one real harm this element can do); **SVG banned outright** (script-bearing); the surface prints *"Only you see this"* beside the control; the photo is **never** used in any testimonial, marketing, or review surface (the reviews law — a member's face is never social proof); deletion proof reads the bucket listing.
- **Platform & Ops (ADAPT):** sizes this **M, not S** — it is the first ingestion build: private bucket, per-user object paths, server-mediated signed access only (the `member_dates` posture: RLS on, no public policies, everything through the `/api/member` seam); ingest pipeline validates magic bytes against an image allow-list (JPEG/PNG/WebP), caps size (5 MB), re-encodes and strips metadata rather than trusting the uploaded file; account-deletion wiring must delete the object explicitly (Storage does not cascade) and the export gains the member's photo via the asset-manifest pattern priced in §8. Ships in the ingestion build with E4 (§12) so the pipeline is built once.
- **Sales & Marketing (ADAPT):** personalization is attachment — a member who has put their face on their desk comes back to their desk. Zero funnel risk in private form. The lane records, and accepts, the QA condition that closes its only ask: the photo never becomes a share or proof asset.
- **Material Review / SME (ADOPT):** no material stake; one professional note — members will upload photos in department gear with insignia. It is their photo of themselves on a private page; no Desk claim attaches and no guidance content is needed. The Desk does not police a member's own picture of their own service.
- **Customer & Community (ADOPT):** "Can I put my picture on it?" is among the most-asked account questions on any member product. The honest answer becomes yes — in the one form that costs the member nothing in exposure.

**Votes — E1: ADOPT 2 (Customer & Community, Material Review/SME) · ADAPT 4 (Design, QA & Trust, Platform & Ops, Sales & Marketing) · REJECT 0 → ADAPTED**, on the ADAPT lanes' binding conditions: EXIF strip, SVG ban, private-only printed on the surface, deletion proof from the bucket listing, never a proof or marketing asset.

---

## §4 — E2: THE PROFESSIONAL ABOUT-ME PAGE (their story)

**The element, as Eric reframed it:** not a bio box — a **professional About-Me page that tells their story**: where they started, where they are, where they're headed. Design + SME judged what "tells their story" needs, and the lanes converged: **structured prompts beat free text**, decisively, for a professional record. A blank bio box produces either paralysis or a social-profile ramble; prompts produce a career arc — and prompts bound the privacy surface (nobody is invited to paste their whole life into a study product).

**The form the lanes converged on (ADAPT shape):** four prompted fields, each short (≤280 characters), plain text, no links, no HTML:
1. **Where I started** — *"How did you get into the fire service?"* (explorer post, a volunteer hall, an EMT course, a career change at 30 — the true first step)
2. **Where I am now** — *"Your role today, in your words."*
3. **Where I'm headed** — *"The next door you're walking toward."* (pre-fills a draft of E3's goal statement — member-initiated, visible, editable; the story and the goal are the same sentence told twice, and the page may say so)
4. **Why this work** — *"Why the fire service — the reason that's actually true."*

Plus two pick-list snapshot lines (years in service band · career/volunteer/combination) — facts a professional page carries, chosen from lists rather than typed, so the page reads as a record and not a feed.

**Lane discussion:**
- **Material Review / SME (ADAPT, owns the prompt wording):** the prompts *teach* — a candidate who answers these four questions has rehearsed the spine of every panel interview opener ("tell us about yourself") without knowing they were practicing. That is the Profession hub's whole method arriving on the profile. Condition: prompt wording goes through the material pass like any Desk teaching copy; the pick-lists use real service vocabulary (no "entry-level rockstar" anything).
- **Design (ADAPT):** the story block reads as a headed record section — prompts shown as quiet labels, answers in the member's words. No character-count gamification, no "tell us more!" nudges. The block sits in "Your professional record" (§1 placement) and never competes with the library for the page's head — the working material outranks the biography in the member's own home, per Nothing Buried read both ways.
- **QA & Trust (ADAPT):** the surface prints the use-posture in one line: *"This is yours. The Desk doesn't rank, recommend, or judge from it."* — and the product must keep that literally true (no field in this block is read by recommendations, nudges, or the Learning Loop; statements are never aggregate-mined; the block joins export and deletion as ordinary row data). Plain-text-only with standard output escaping is the whole security posture a private, never-displayed-to-others text field needs; no moderation load exists because no audience exists.
- **Sales & Marketing (ADAPT):** the story page deepens the "join the team" identity the brand already sells — a member with a story on the Desk is a member of something, not a login. The lane accepts the no-use promise as the feature itself: *a story page that secretly fed marketing would be a trust bomb with a long fuse; the printed promise is worth more than the data.*
- **Platform & Ops (ADOPT):** the cheapest element in the packet — columns/JSONB on the profile row, cascade + export free, no migration risk worth the name. Sizes **S**. The lane's one scheduling note is preserved as dissent on slotting in §12 (it argues against riding P1 itself).
- **Customer & Community (ADOPT):** members already write this story badly in a dozen application essays a year; the page gives it one good home, written once, in prompts that respect the writer.

**Votes — E2: ADOPT 2 (Platform & Ops, Customer & Community) · ADAPT 4 (Design, SME, QA & Trust, Sales & Marketing) · REJECT 0 → ADAPTED**, in the structured-prompt form above. Free-text bio box: considered and set aside by the same vote — the lanes would re-open only if members demonstrably refuse prompts, which is a post-launch evidence question, not a design guess.

---

## §5 — E3: GOALS

**The element:** a member states a goal on their record — *"pass FI-II by March," "get hired," "make Captain"* — beside machinery that already exists: `target_certs[]` (working on now), `exam_date`, the CountdownPlan, ED-10's `interest_slugs[]` (curious about, rank 12A). The lanes' first job was refusing duplication: a goal is **not** a second target list. What E3 genuinely adds: **(a)** non-exam goals the Desk's machinery has never held (get hired · promote · maintain/recert) — the Profession hub's outcomes, in the member's record; **(b)** the goal **in the member's own words**, tied to their story (E2 field 3); **(c)** a **member-controlled goal state** (working on it · reached it · changed my mind) — declared by the member, always, because the Desk has no honest way to know a member passed, was hired, or promoted except the member saying so.

**The form (ADAPT shape):** structured — goal type (pass a certification · get hired · promote · maintain my certifications) + optional linked cert + optional target date + one-line statement in their words (≤140 characters). All fields optional except type. A reached goal renders in the professional record as a **declared** line — *"Goal reached — Fire Inspector II, March 2027 · declared by you"* — in the record's own styling, **never** in the Desk Marks strip, never with a shield, never counted.

**Hard laws applied (from the brief, voted as binding conditions):**
- Goal data is **never read by any entitlement gate** — the ED-10 structural exclusion, extended by name to every field in this packet. Declaring "get hired" unlocks nothing, recommends nothing by itself, and is invisible to Bridge and departments.
- **No prediction, in any tense.** The goal surface may print arithmetic on the member's own entries (*"Your date is 6 weeks out"* — a fact about a date) and Desk Check pace facts from real evidence (the CountdownPlan's published pace, which already exists). It may never print "on track," "behind," a probability, or a readiness judgment. The census discipline that guards tutor copy guards this block.
- **Learning use:** aggregate counts of goal *types* only (how many members hold a hiring goal) — the Learning Loop may know the shape of ambition on the Desk; it never reads statements.

**Lane positions:** Design (ADAPT — one goal held at a time in v1; a goal list becomes a guilt inventory, and this page does not do guilt) · SME (ADAPT — the four types map to real Desk pathways or the element is a wish list; they do) · QA & Trust (ADAPT — the declared/measured separation and no-prediction census are the vote) · Sales & Marketing (ADAPT — a declared *reached* goal is a pass-moment cousin; referral delivery there inherits the standing P3 feed ruling — timing, never currency — no new mechanic is created here) · Platform & Ops (ADOPT — row data; the never-read rule is enforced by the same census that will guard ED-10's field) · Customer & Community (ADOPT — the signup target picker already asks crudely what this asks properly: *what are you here to do?*).

**Votes — E3: ADOPT 2 · ADAPT 4 · REJECT 0 → ADAPTED**, one active goal in v1, structured, member-declared states, ED-10 separation printed on the block.

---

## §6 — E6: THE CERT WALLET *(Eric-seeded, first-class)*

**The element:** the member's certifications, on their professional page — credential, issuing body, credential number, issued and expiry dates — **private, labeled self-reported**, with expiry states and reminders. Eric seeded this himself in the refinement ("Certs."); the lanes voted it as a first-class element, and the census (§1) found its foundation already built: `member_dates` carries certs-held + renewal dates under the exact labeling law this element needs.

**What the wallet adds over `member_dates`:** structure. A pick-list of known credentials (Material Review owns the list — **NFPA CFI (1030) and legacy CFI-I/CFI-II are different credentials and the list must never blur them**; ICC FI-I/FI-II; NFPA CFRI and CFPS as those desks open; IFSAC FF-I/FF-II; NREMT EMT; state EMT licensure; HazMat Awareness/Operations; plus an honest "other" free-text row) · issuing body · credential number (optional) · issued date · expiry date. Expiry states are computed from the member's own dates — current · expiring within 90 days · lapsed — printed as facts with the block's standing line: **"Self-reported — the Desk hasn't verified these. The Desk tracks and reminds; it never certifies."** Reminders ride the existing date machinery (in-product flags first; email reminders only when the email line is proven at the sitting *and* the member opts in — named as a later step, not smuggled into this vote).

**The verification question, answered plainly:** **no verification path is adopted.** A registry-verification machine (NREMT/ICC/NFPA lookups) is ED-7 Verification Center territory — a system of its own, with its own gate. If it ever builds, the wallet is where its results would land; until then, nothing about the wallet's formatting may *imply* verification. QA & Trust's binding condition, adopted: **wallet cards must not mimic issued credential cards** — no seals, no credential-card layout, no badge styling. A wallet that renders like an official credential is a forgery aesthetic, and the Desk will not ship one. The block reads as what it is: the member's own log of their credentials.

**The exclusion that matters most:** wallet data is **never in the Bridge whitelist, never visible to any department or officer, never an entitlement input.** A department seeing a member's self-reported certs in a format that smells Desk-verified is the nightmare case this element exists inside of avoiding; the exclusion is structural, in the same code posture as ED-10's, not a display filter.

**Fit:** the wallet's expiring-soon state is the door into GF-10's Recert Desk when it builds (credential here, points math there) and into the EMT recert desk's honest posture (the Desk is not CAPCE-accredited and never sells CE credit — the wallet tracks dates; it grants nothing). For holders — the recert audience, the Desk's longest-lived members — this is the "maintain" pillar made tangible: the reason a CFI keeps an account for a decade.

**Votes — E6: ADOPT 4 (SME, Design, Sales & Marketing, Customer & Community) · ADAPT 2 (QA & Trust — labeling + no-mimicry conditions; Platform & Ops — additive extension of `member_dates`, email reminders deferred as above) · REJECT 0 → ADOPTED, conditions binding.** SME's adoption line, recorded: *"Departments think in credentials. This is the professional record's spine — the one block on the page a chief would recognize as a training file."*

---

## §7 — E7: APPLICATIONS

### (a) The application tracker — ADOPTED as adapted

**The element:** a private career log — department · position · applied date · status · next step — riding the professional record. The Profession hub and Hiring Road teach the process (written exam → CPAT → panel → chief's interview → conditional offer → medical/psych); until now the member walked that road with the log in a notebook or a spreadsheet. The tracker is the road's own ledger, in the room where their story (E2), credentials (E6), and goal (E3: *get hired*) already live. This is the mission's **"advance"** pillar with a desk drawer.

**The form:** one row per application; status from the **real process vocabulary** (SME owns the pick-list: applied · written test · CPAT/physical · panel interview · chief's interview · conditional offer · medical/psych · hired · not selected · withdrew · **watching** — for departments not yet applied to, with a private notes field folded in from the originated adjacents, §11). Free-text next-step line ("Panel prep — Thursday"). Dates are the member's. **Copy discipline (QA & Trust, binding):** "not selected" is a state, not a verdict — the row closes neutrally, and at most once, gently, points at Hiring Road's next-step material. The team's culture law is the copy law here: *we fall down, we help each other up and keep going* — a tracker that shames is a tracker that gets abandoned.

**Privacy posture:** an application log is among the most sensitive data on the page — a member applying *out of* a current department must never be visible to that department. Bridge exclusion is absolute and structural; no learning use of contents, ever (feature-adoption counts only — the Desk may know the tracker is used, never what it says).

**Votes — E7(a): ADOPT 3 (Customer & Community, SME, Platform & Ops) · ADAPT 3 (Design — a plain log table, not cards; this is a ledger, not a gallery · QA & Trust — conditions above · Sales & Marketing — below) · REJECT 0 → ADOPTED as adapted.**

> **Sales & Marketing (ADAPT, preserved):** "This element has zero direct funnel value and we vote for it anyway, on the record: tracker users are pre-revenue candidates, and the tracker must be a **free member** feature, not a PLUS gate. Gating a candidate's own career log behind a subscription-shaped wall — on a term product that prints 'never a subscription' — would tax the exact goodwill the Profession hub exists to earn. It's a loyalty surface, not a SKU. The return is a member who is still here, with their story and their wallet, on the day they pass and the day they're hired — which are the Desk's two best days too."

### (b) Application document storage — DEFERRED into the vault build

Cover letters, application packets, certificate copies: real value, zero new engineering — **if** E4's vault exists. As a standalone it would be a second ingestion build, which Platform & Ops will not run twice. **Votes: ADAPT 1 (Platform & Ops — build it once, inside E4, as document *kinds*: resume · cover letter · certificate copy · other — certificate copies tie naturally to wallet rows) · DEFER 5 → DEFERRED into Wave P3**, where it lands as a field on the vault, not a feature of its own.

---

## §8 — E4: THE RESUME VAULT

**The element:** the member uploads and stores their own resume — their file, their desk — privately, beside the story it should match and the applications it serves.

**Engineering (Platform & Ops, ADAPT — the conditions are the design):**
- **Formats:** PDF + DOCX (+ paste-as-text as a no-file alternative, which E5 also uses). Validation by magic bytes, not extension; size cap 10 MB; count cap (v1: one active resume + up to 4 supporting documents, the E7(b) kinds).
- **Malware posture, stated honestly:** no scanning infrastructure exists in the business today, and Supabase Storage does not scan. The v1 posture is documents-only formats, private bucket, server-mediated access via short-lived signed URLs, downloads served as attachments with `nosniff` — the file is never rendered inline, never executed, never shown to another user. A scanning service is a named future cost if the vault's volume ever justifies it; the record does not pretend the gap away.
- **PII posture:** a resume is the densest PII file a member owns (name, address, phone, work history). It is stored as the member's private object, **never parsed, never extracted, never read by any product system in v1** — parsing is a different promise with a different consent, and it is not made here. If E5(b) ever builds, it touches the file only at the member's explicit per-review request (§9).
- **Duties:** per-file delete by the member · account deletion deletes the objects (wired explicitly; **proof reads the bucket listing**) · export parity via an **asset manifest** — the TDOC-9 export lists the member's files with time-boxed signed download URLs (Platform sizes manifest = S, zip assembly = M; v1 takes the manifest).
- **Abuse surface:** no share links in v1 (sharing a resume outward is the §10 question in miniature and inherits its deferral); caps keep the bucket a desk drawer, not free file hosting.

**Lane positions:** Customer & Community (ADOPT — *"members' resumes live in email drafts and lost laptops; 'your desk holds your papers' is a real service, and it's the tracker's other half"*) · SME (ADAPT — a vault alone is a drawer; its value unlocks when E5(c)'s self-check gives the member something to check the drawer's contents against — sequence them) · Design (ADAPT — one resume slot, clearly *the* resume, with the documents shelf beneath; replace-in-place, no version maze) · QA & Trust (ADAPT — duties and no-parse posture above; the surface prints *"Your file. Only you can open it. We don't read it."* — and v1 keeps that literally true) · Sales & Marketing (ADAPT — member-free, like the tracker; retention plumbing, not a SKU).

**Votes — E4: ADOPT 1 · ADAPT 5 · REJECT 0 → ADAPTED**, sequenced into the single ingestion build with E1 (§12).

---

## §9 — E5: RESUME REVIEW & HELP — "(we can review it and help)"

Eric's parenthetical is a **service** idea, and the lanes priced it as one. First, the substance — because every model below is only as good as the rubric it serves.

### The rubric (Material Review / SME — what a fire-service resume review actually checks)

1. **Credentials, presented like evidence:** certifications listed with issuing body, credential number, and expiry — current first; nothing expired presented as current; nothing claimed that the member can't document. (The wallet cross-check: story, wallet, and resume tell the same facts, or the resume is wrong.)
2. **Experience in department language:** roles actually held, apparatus and call types, district size and volume where honest — quantified without inflation.
3. **Education & training:** degrees, academies, course hours — the certificates a member actually holds (vault synergy: the papers are *right there*).
4. **Built for the real reader:** HR-portal screening plus a chief's ninety-second skim — one to two pages, reverse-chronological, parsing-safe formatting. **No photo on the resume** (US public-sector norm — E1's photo lives on the Desk profile and is never advised onto the page a department reads).
5. **Titles actually earned:** "Acting Captain" only if served; no borrowed rank, no borrowed uniform — Trust Law 3 applied to a person's own paper.
6. **The story match:** the resume and the candidate's spoken story (E2) are the same story. Panels forgive a thin resume; they do not forgive two different candidates.

### The three models, priced honestly

**(a) Human SME review — DEFERRED with triggers.** Quality ceiling: the highest of the three — a working inspector/instructor reading as a hiring panel reads. Cost truth: **30–45 minutes per resume of the scarcest hours in the business.** Eric's reserved pass queue already gates every bank, skill sheet, the GF-2 taxonomy, and the Kitchen Fire test; a review queue either starves that queue or becomes a turnaround promise the Desk breaks in public. Priced as a product it would need $49–99 and a hard volume cap to be honest — and it still bottlenecks on one named human. **Votes: REJECT-as-the-now-model 2 (QA & Trust — *"a review queue we cannot staff is a broken promise with a price tag; claim risk is the whole objection"* · SME — *"my hours are the bank's hours, and the bank is the business"*) · DEFER 4 → DEFERRED**, revisit triggers named: **first revenue + a second named SME reviewer whose hours are not the accuracy pipeline's + demand evidence from (c)'s usage.** The two REJECT lanes' rider is preserved with the deferral: *if the triggers can't be met, this is a kill wearing a deferral's clothes, and the record should say so when the triggers are reviewed.*

**(b) AI-assisted review — ADAPTED, second in sequence.** The tutor's proven discipline, pointed at the member's own document: the review is **grounded in the published rubric (§9) and the member's own resume text — nothing else**; every finding quotes the resume back as its evidence ("your experience section lists no dates for the engine-company role — rubric item 1"); it is **labeled AI** on the surface and on the output; it makes **no hiring-outcome statement of any kind** ("this will get you interviews" is banned language, census-guarded); the file is read **only at the member's explicit per-review request** (upload or paste), with the provider/retention posture stated in plain words before the first run. Cost: cents per review at Haiku-class routing under the existing Anthropic spend discipline; placement as a PLUS coach-adjacent feature or capped member feature — Coordinator's pricing call at build, not this packet's. Honest ceiling, printed on the surface: *rubric compliance, excellent; judgment about whether experience reads strong, mediocre — the rubric at scale, not a chief's eye.* **Votes: ADAPT 4 (QA & Trust, SME — the rubric is Eric-passed material and the AI never freelances criteria · Design · Platform & Ops) · DEFER 2 (Sales & Marketing + Customer & Community — sequence dissent preserved below) → ADAPTED, gated on (c)'s demand evidence + Eric's pass on the rubric.**

> **Sales & Marketing + Customer & Community (DEFER, preserved):** "Build the AI second, and let the self-check's usage be the demand evidence. Members may distrust an AI reading their career document before they've trusted the Desk's rubric in their own hands — and an AI build on unproven demand is spend-first reasoning this team has rejected everywhere else. The rubric earns the trust; the AI inherits it."

**(c) Structured self-check — ADOPTED, builds first.** The member runs their own resume against the published rubric themselves: each rubric item presented as *what panels look for* + a good/weak example pair (SME-authored, **synthetic candidates only** — never a real member's resume, never real-person material) + a private self-rating (have it · partial · missing) saved to their record, ending in the member's own fix-list, in their words. It lives on the Profession hub / Hiring Road (where the advice already lives) and in the professional record. **Quality logic:** it teaches the standard instead of merely grading against it — the Desk's entire model (a place to fail and learn) applied to the member's paper. **Privacy logic:** the strongest of the three models by construction — the resume never leaves the member's hands; there is nothing to breach. **Cost:** one SME-authored content build through Eric's material pass (rubric + examples ≈ one material batch); zero per-use cost thereafter. **Price: free for members** — Hiring Road is free Profession-hub content and its working tool inherits the hub's posture. **Votes: ADOPT 5 · ADAPT 1 (QA & Trust — synthetic-examples condition) → ADOPTED.**

**The ED-6 question — would a training officer call this worth it?** Answered per model, on the record: the **self-check, yes** — TOs hand candidates exactly this advice informally and would point at a printed, rubric-true version; the **AI review, yes as the rubric's delivery mechanism** — worth what the rubric is worth, at scale, and the rubric is the asset; the **human review, yes and unaffordable** — worth the most and priced out by the scarcest resource, which is why its triggers are written down instead of its brochure.

**E5 sequence (the recommendation): (c) → (b) → (a)-on-triggers.** The rubric is written once, passes Eric's material gate once, and serves all three.

---

## §10 — THE SHAREABLE-FORM QUESTION (priced, not adopted)

Eric's word *professional* raises it honestly: a professional page feels like a page one might show an employer. The lanes priced what a shareable form would actually cost, and the answer is why the default holds:

- **A share link is a public surface.** It inherits the A6 cost structure the Desk has already refused once: indexing and scraping exposure, an abuse/reporting surface, and moderation ownership that must be *named* before it exists.
- **The wallet's label would not travel.** "Self-reported — unverified" protects the member and the Desk on the member's own page. On a screenshot in a chief's inbox, the framing is gone and the Desk's brand sits beside credentials it never verified — the precise confusion Trust Law 2 exists to prevent, exported beyond the Desk's control.
- **The audience cannot be un-shared.** Revocable, expiring, member-selected, noindex — a disciplined form exists on paper (the lanes sketched it: member-generated link, chosen fields only, unverified framing printed on the artifact itself, no Desk endorsement language anywhere). Even that form requires **Eric's explicit un-park as a separate gate**, a named abuse owner, and a permanence decision about exported artifacts — none of which any lane may grant.

**Votes: DEFER 6 · ADOPT 0 → DEFERRED to Eric's separate gate.** Triggers, mirroring A6's discipline: Eric raises it himself + a real cohort asking with evidence + a verification story (ED-7) or a permanently-unverified framing he approves + a named moderation/abuse owner. Until then the page is private-only, and this packet adopts no public form of any element — including no share-a-badge-style export of the professional record (the P2 share rejection's logic, applied whole).

---

## §11 — ORIGINATED ADJACENTS (the rest of "things like that")

Each lane brought siblings in the same spirit; weak ones were killed on record.

1. **References shelf** *(Customer & Community)* — a private list of the member's professional references. **REJECTED (REJECT 4 · DEFER 2).** The Desk holds the *member's* data under the member's own consent; a reference's phone number is a **third party's** PII stored without that party's relationship to the Desk. Your references live in your contacts; the Desk holds your record, not other people's data.
2. **Public portfolio / showcase page** *(raised by the packet itself, to kill it in the open)* — **REJECTED 6–0.** §10 governs; recorded here so the kill is explicit and no future lane mistakes silence for an opening.
3. **"Your story, in their format"** *(SME)* — a Hiring Road guide that turns the member's E2 answers into application-essay and "tell us about yourself" material, worked privately against their own page. No new machinery — a printed guide beside the member's own words. **ADAPTED 5–1 → deposited** as a Profession-hub content item, post-launch, behind the material pass queue. (Sales & Marketing's dissent-in-part: it would rather see it bundled as PLUS value; the hub's free posture carries, and the dissent is recorded.)
4. **Exam-day document checklist** *(Design)* — papers-to-bring, tied to `exam_date`. **DEFERRED 6–0 → deposited** to the Test Day surface's backlog (PR-1's Test Day already owns exam-day content; a second home for it on the profile is the split discipline forbids).
5. **Tracker notes + "watching" status** *(Sales & Marketing)* — **ADOPTED 6–0, folded into E7(a)** (§7): private notes per application row, and pre-application "watching" rows for departments a member is tracking before they apply.

---

## §12 — BUILD SHAPE & SEQUENCING (the record the build passes will work from)

**Wave P2 — the Professional Record** (immediately after P1; one additive migration; one profile section; no ingestion):
E2 story prompts · E3 goals · E6 wallet (additive extension of `member_dates`: issuer, credential number, issued date, structured pick-list) · E7(a) tracker (+ notes/watching). "My dates" folds into the wallet. **Ship gate:** a PS-13-style first-click re-test on the enlarged profile — tasks in member words: *"Find when your cert expires"* · *"Log an application"* · *"Find your goal"* — filed by task, same thresholds as P1's gate. E2/E3 are cheap enough to ride P1 itself; the Coordinator may fold them in if P1's scope absorbs them cleanly — Platform & Ops' dissent is recorded: *"P1's virtue is a frozen spec with set rechecks; every rider re-opens them. P2 exists as a wave precisely so P1 doesn't have to."* The lanes' recommendation: keep P1 frozen; P2 follows immediately.

**Wave P3 — Ingestion** (one build, one pipeline, two elements):
E1 photo + E4 vault (+ E7(b) document kinds inside the vault). Bucket + policies, ingest validation (magic bytes, caps, EXIF strip, re-encode), signed-URL access, explicit deletion wiring, export asset manifest. **Ship gates:** the deletion battery extended to storage with proof read from the bucket listing · an upload-abuse battery (wrong-type, oversize, polyglot, SVG) · finder recheck. Building ingestion once is the wave's whole argument — E1 alone or E4 alone would each pay the full first-ingestion cost.

**E5 track (parallel, content-led):** the rubric + self-check (E5(c)) as a material batch through Eric's pass queue — honestly queued behind the banks and sheets that already wait there — any time after Wave P2. E5(b) after (c)'s usage evidence + the rubric pass. E5(a) on its triggers only.

**Deposited:** story→essay guide (Profession hub) · exam-day checklist (Test Day backlog) · email cert-reminders (behind proven email stack + opt-in) · shareable form (Eric's gate, §10).
**Killed on record:** references shelf · public portfolio · free-text bio box (as E2's form) · profile-completeness mechanics.

**Sizes, honestly:** E2 **S** · E3 **S** · E6 **S–M** · E7(a) **S** · E1 **M** · E4 **M** (less if P3's pipeline lands with it, as sequenced) · E5(c) **S–M** content · E5(b) **M** · E5(a) unstaffable, not unsized — 30–45 SME minutes per unit, forever, is the size.

**All enrichment elements are member (account) features, free at every tier.** PLUS gates content; it does not gate a member's own record, their own photo, or their own papers. Storage caps are uniform in v1 (per-member cost is cents; a tiered drawer is a paywall on identity, and no lane would sign one).

**Closing note from the lanes, for the packet:** Eric asked for a profile and then corrected himself in the direction of the truth — what he actually described is a **professional record**: the story, the credentials, the goal, the papers, the applications, kept in one room the member owns. Two-thirds of that room is already framed in machinery the Desk has built and law it has already written. What this exploration adds is the story told in prompts instead of a blank box, a wallet that never pretends to be a credential, a tracker that treats "not selected" as a state instead of a shame, a vault the Desk holds but does not read, and a review service sequenced so the rubric earns trust before any machine — or any scarce human hour — is spent on it. Training never stops; neither does a career. The record of both belongs to the member, in one place, labeled honestly as theirs.

