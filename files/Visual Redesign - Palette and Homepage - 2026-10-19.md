# Visual Redesign — Palette and Homepage — 2026-10-19

**Eric's orders (Oct 19, 2026, 7:54–7:57 AM PDT):** "What happened to research. Audit. Verify. Make it visually appealing. I am not liking the cream background. We need better colors. Something that attracts the eyes. Talk to marketing about it. Is everything in the right spot that will draw them in? Clean it up." · Homepage ruling same morning: four compact track **buttons** at the top (FIREFIGHTER · EMT · HAZMAT · FIRE INSPECTOR → track pages); the homepage tells the Station story — who we are, the mission, everything we offer with doors (Kids Corner · training/games · new-to-career · profile/career record · resume help · application help · "Walk in ready. Training never stops."). · MoneySource bar (5:50 AM): awesome **and** revenue-producing; every surface judged on both.

**This pass is DESIGN + RESEARCH ONLY.** No main-tree files were edited. The three renders were built in an isolated copy (`hidden_files/redesign-work/`), captured the packet way (headless Chromium, file://, 390×844 CSS px, DSF 2, full-page). The build dispatches after Eric taps a palette, informed also by the Chat Reconciliation Audit. Companion tiles file: `files/Visual Redesign - Palette Tiles - 2026-10-19.html` (850,445 bytes, private file only — F3: the bake is never hosted).

**Vocabulary — Station/House collision RESOLVED (Eric, 7:57 AM):** the homepage/building frame is **the Station** (a fire station) — "The home page is suppose to be called back to the station. Like fire station." All framing in this record, the tiles, and the placement plan uses Station vocabulary, and the ruled Station line stands on the page: *"This is the Station — the Desk's home page. Every run rolls out from here, and every page brings you back."* The one surviving "House" string is Eric's adopted section name **N-8 "What's in the House"** — left exactly as adopted; only Eric changes it. No other "house" building frame is introduced anywhere.

---

## 1. Marketing research — the competitive field, visually (Sales & Marketing lead)

Evidence grades: **[T]** = text/structure verified from the live page or store listing in this pass · **[D]** = design-system/brand documentation published about the brand · **[R]** = from the Desk's own records. Browser text fetches do not carry CSS; hex values below are from published design documentation or the brand's own guidelines, and are labeled as such — none are presented as machine-extracted from a competitor's stylesheet.

| Brand | Ground / system | What draws the eye | Reads premium or cheap | Grade |
|---|---|---|---|---|
| **Pocket Prep** | White app/web canvas, deep-navy + bright-blue product system; the *product itself* is the hero — dashboard and score UI up front [T][D] | "Exam prep built to help you pass" + "375k active members" proof line; bright-colored graphs and numbers showing *your* weak spots improving (designer case study) [T][D] | Premium: proof-of-progress visuals instead of decoration; study modes (Quick 10, timed, weakest subject) shown as product, not promises | [T][D] |
| **MasterClass** (outside niche) | Near-black canvas `#000–#0B0B0B`; lifted dark surfaces `#141414–#1C1C1C`; **one** crimson accent (~`#E0164F` in the page breakdown; brand red published `#E32652`) reserved *exclusively* for primary CTAs; secondary text `#A6A6A6` [D] | Cinematic photography, condensed uppercase display type, tone-depth instead of borders; "never introduce a second strong hue" | The premium benchmark: restraint *is* the signal — one accent, spent only on action | [D] |
| **Duolingo** (outside niche) | White "Snow" canvas; Feather Green `#58CC02` is CTA fill, headline color, and a full footer flood; Sky `#1CB0F6` secondary; ink "Eel" `#4B4B4B`; flat solids, **no gradients**; 16px radii; depth from a thick bottom-border "chunky lip," never shadows [D — brand's own guidelines + design-system extraction] | One saturated brand color spent everywhere it matters; playful multi-hue secondary palette kept inside illustrations and color blocks | Premium-playful: fun without chaos because the system is tiny and disciplined | [D] |
| **Khan Academy** (outside niche) | White ground, deep-blue ink, blue/green duo accents; plain, data-forward course surfaces [D] | Trust and catalog clarity; nothing decorative competes with the lesson | Premium-institutional; the anti-flash pole | [D] |
| **Limmer Education / Limmer Creative** | Utilitarian catalog system; instructor authority and testimonials carry persuasion; very large product catalog (EMT PASS, AEMT PASS, Paramedic PASS, Review Plus, remediation) [T] | Product-finder and catalog depth; named-instructor credibility | Functional, not visual: reads as a warehouse — credible, zero eye-draw. The cautionary middle. | [T] |
| **MedicTests** | Claim-heavy merchandising surface: pass-rate claims, question counts, adaptive-simulator claims, gamification/badges/leaderboards, AI tutor [T] | Numbers and badges — energy spent on claims, not on a color system | Reads cheap where claims outrun design discipline; its own surfaces have conflicted on bank size before (claims are claims) | [T] |
| **Fire Cert Academy** | Technical/professional positioning: timed/untimed randomized practice from the actual codebooks, code references with explanations, weak-area analytics, attempt history, team plans, free sample [T] | The codebook credibility itself; feature proof over imagery | Premium-professional, visually quiet — the closest niche analog to Khan's pole | [T] |
| **The Firefighter Medic** | Career-journey architecture: "From EMT School to the Chief's Exam — An App for Every Step"; six path cards with icons and CTAs (EMT School · NREMT/Medic · Fire Academy · Interview Prep · CEU · Promotional) [T] | The path cards *are* the homepage — pick your step, one tap | Clean and direct; proof that a path-button homepage works in this exact niche | [T] |
| **BGR** | Print/workbook-led; sells study guides through retail channels (e.g., its 2024 Fire Inspector II 67 Exam guide at $184.95 via B&N Books) [T] | Dense text listings; no product experience to speak of | The cheap end of the field: content exists, presentation is a bookstore shelf | [T] |
| **Guardian's remains** | Site closing Oct 31, 2026; its successor-chatter and store presence are winding down (GOLD-8 record) [R] | — | The vacancy itself is the finding: the incumbent's audience is homeless in 12 days; the Desk's front door is what they land on | [R] |

### The pattern across winners (the finding Eric asked research for)

1. **Winners pick ONE ground and commit.** Cinematic near-black (MasterClass) or pure white (Pocket Prep, Duolingo, Khan). **Nobody premium uses warm cream/beige as the canvas** — cream reads "template / PDF / default theme" at first glance. Eric's rejection of Paper `#F7F4EE` is exactly what the field evidence predicts.
2. **One dominant accent, reserved for action.** MasterClass spends crimson only on CTAs; Duolingo spends green on CTAs, headlines, and one flood moment. Accent discipline is what makes a color *mean* "tap here" — the Desk's affordance law (ember reserved for real links/buttons) is the same law, already ours.
3. **Proof and product sit where decoration used to.** Pocket Prep's hero is its dashboard; The Firefighter Medic's hero is its path cards. The eye is drawn by *the thing itself*, correctly placed — placement is the visual strategy, not an afterthought.
4. **Depth comes from tone and rhythm, not borders everywhere** — lifted surfaces on dark (MasterClass), chunky lips on light (Duolingo), alternating bands. A page of identical white cards on cream has no rhythm; that is the current homepage's actual defect, more than any single hex.

Brand assets held across all three directions (Eric's adopted assets): the ember/ink family, the heat gradient as a *band* treatment only, the B-system mark (unchanged in every render), and the standing per-track accent identities (FF Steel `#3E5C7A` · EMT Teal `#0E7C7B` · HazMat Violet `#6C4AB0` · Inspector Ember `#B3271E`, with FI/FF sub-accents unchanged on their own desks).

---

## 2. Three palette directions (Design + Sales & Marketing, jointly)

Each direction is a complete system — ground, surface, ink, accent use, per-track behavior, dark-section rhythm — proven on the **real homepage rebuilt to Eric's ruling** (same structure, same words, three skins). Full-page renders are in the tiles file. Computed WCAG contrast for every text-bearing pair is tabled per direction; the standing laws were applied as pass/fail gates: text never on the amber/flame end of the heat gradient; WCAG AA minimums (≥4.5:1 normal text); ember/red only on real links and buttons; static cards carry no false lift.

### Direction A — "Station House" (dark ground, ember light)
*(Label note, Oct 19, 2026 — Mistakes Cleanup Ledger M-20: this label predates Eric's FIRE STATION stamp (8:16 AM, Oct 19, 2026). Direction A is banked as the future dark mode; if it is ever built, it ships as the Fire Station dark direction — "House" is not a frame word. Eric ruled Direction C on Oct 19, 2026.)*

*The apparatus bay at night. MasterClass's play, in Desk colors.*

| Token | Hex | Use |
|---|---|---|
| Ground | `#14161A` | page ground |
| Surface | `#1F232A` | cards, mission band |
| Bar | `#101216` | header/footer |
| Ink | `#F4F2EC` | headings, primary text on dark |
| Body | `#C9CDD4` | body copy on dark |
| Muted | `#AEB4BE` | secondary copy |
| Line | `#333943` | hairlines |
| Ember | `#B3271E` | CTA fills (white text), header rule |
| Link / accent text | `#F0765B` | links and the H1 accent line on dark (brightened flame — text sits on the dark ground, never on a flame fill) |
| Track edges | FF `#7FA3C4` · EMT `#2FA8A6` · HAZ `#9B7FE0` · INSP `#E4572E` | top edge of each track button (brightened for dark ground; edges are not text) |
| Dark band | `#0C0D10` | games band — darkest point of the page |

**Rhythm:** the whole page is the dark section; rhythm comes from surface lift (`#14161A → #1F232A → #0C0D10`) and one ember header rule. **Per-track behavior:** accents appear as light — a colored top edge on a dark button — and carry onto each track's pages as that desk's light.
**Contrast (computed):** body 11.36 · headings 16.18 · muted 8.69 · link 6.42 · muted-on-surface 7.56 · white-on-ember CTA 6.51 · dark-band text 17.36 — **all PASS AA.**

### Direction B — "Clean Clinical" (white / steel — no cream)

*The Pocket Prep / Duolingo pattern: bright, fast, zero decoration.*

| Token | Hex | Use |
|---|---|---|
| Ground | `#FFFFFF` | page ground |
| Mist band | `#F2F5F8` | alternating section bands (mission) |
| Surface | `#FFFFFF` | cards on the mist band |
| Ink | `#1C2733` | headings |
| Body | `#3D4C5C` | body copy |
| Muted | `#51616F` | secondary copy |
| Line | `#D7DFE8` | card borders |
| Ember | `#B3271E` | CTA fills (white text), INSP lip |
| Link | `#8C1D15` | text links (ember dark) |
| Track lips | FF `#3E5C7A` · EMT `#0E7C7B` · HAZ `#6C4AB0` · INSP `#B3271E` | chunky 4px bottom lip on each white track button |
| Dark band | `#22262A` | the single games band — the page's one dark moment |

**Rhythm:** white ↔ mist alternation with exactly one ink-dark band (games) as the exclamation point; depth from Duolingo's chunky-lip trick (CTA shadow-lip in ember dark), not blur shadows. **Per-track behavior:** track color lives in the lip — visible, playful, never behind text.
**Contrast (computed):** body 8.80 · headings 15.14 · muted 6.38 · link 9.12 · muted-on-mist 5.83 · band copy 8.04 · white-on-ember 6.51 — **all PASS AA.**

### Direction C — "Signal Colors" (steel ground, track-color buttons, dark bookends) — **RECOMMENDED**

*The direction the research nominates: Duolingo's disciplined multi-hue, spent at the exact spot Eric ruled the eye goes first.*

| Token | Hex | Use |
|---|---|---|
| Ground | `#E8ECF0` | cool steel-gray page ground (no cream) |
| Surface | `#FFFFFF` | door cards, mission band |
| Ink band | `#22262A` | header, hero band, games band, footer — the bookends |
| Ink | `#20262D` | headings on light |
| Body | `#3E4854` | body copy |
| Muted | `#4E5A66` | secondary copy |
| Line | `#C9D2DB` | hairlines |
| Ember | `#B3271E` | CTA fills (white text), INSP button |
| Link | `#8C1D15` | text links on light; `#F0765B` on the dark bookends |
| Track buttons (full fills, white labels) | FF `#3E5C7A` · EMT `#0E7C7B` · HAZ `#6C4AB0` · INSP `#B3271E` | the four ruled buttons *are* the color event of the page |

**Rhythm:** dark bookends (ink header + hero, ink games band mid-page, ink footer) frame a light steel middle; the four signal buttons are the single saturated moment above the fold. **Per-track behavior:** each track's color is promoted from accent to identity — the same fill follows the visitor onto that track's desk header, so the button they tapped and the room they land in match.
**Contrast (computed):** body 7.83 · headings 12.85 · muted 5.94 · link 7.68 · muted-on-white 7.05 · white-on-ember 6.51 · white on FF steel 6.96 · white on EMT teal 5.01 · white on HAZ violet 6.47 · hero body on ink 9.55 · hero accent `#F0765B` on ink 5.40 — **all PASS AA.** (Track sub-labels are full white, not alpha-blended, specifically to hold the teal pair at 5.01.)

### Panel vote and dissent (recorded, not averaged away)

Panel: Design Manager · Sales & Marketing Manager · Conversion seat · Customer & Community Manager · QA Manager (contrast/affordance evidence).

- **Design → C.** "The color does the eye-draw work Eric asked for, and it does it at his ruled spot. A's dark is the strongest brand statement but makes every study page a night page; C keeps the bookend drama and a readable middle."
- **Sales & Marketing → C.** "The four buttons are the screenshot — in an ad, a social post, a chief's forwarded link, C is the only direction that reads in a thumbnail. B is clean and forgettable; A is beautiful and reads 'gaming' to half our buyers."
- **Conversion → C.** "Hook First is literal here: the most saturated objects on the page are the four ruled next-clicks, and the funnel colors repeat on the desks they open. B second — its lip is charming but quieter than the CTA, which inverts the hierarchy."
- **Customer & Community → B (dissent).** "Our buyers include career-changers in their 40s and chiefs printing pages for a bulletin board. B is the trust surface they already know how to read. C is a close second; A will lose the print-and-glare crowd."
- **QA → B (dissent).** "All three pass AA as computed — that is not the discriminator. B has the widest margins and the fewest dark-surface failure modes across 59 pages, two other home surfaces, and an app. C passes everywhere it was measured, with the teal pair thinnest at 5.01; if C is picked, the build battery re-measures every pair on the real pages, not the proof."

**First-choice tally: C 3 — B 2 — A 0. Recommendation: Direction C — Signal Colors.**
A is not discarded: the panel banks it as the app's future dark-mode direction (its tokens are fully specified above), so Eric's tap spends nothing twice. If Eric taps B instead, the build is equally mechanical — both losing directions' tokens stay in this record.

---

## 3. Placement plan — the Station homepage, rebuilt to Eric's ruling

Conversion seat, under the Placement Doctrine (six Articles are law). Order below is the order rendered in all three tiles; eye-path reasoning per section. Eric's ruling fixes the top; the Doctrine sequences the rest: Hook First → Nothing Buried → Eye-Path Order → Depth Is Earned.

| # | Section | Eye-path / doctrine reasoning |
|---|---|---|
| 0 | **Brand bar** — B-mark, THE PREVENTION DESK, T2 tagline, Join free (ember) | Who, in the first fixation. The only ember above the tracks is the join button — the funnel's first ask is visible but not loud. |
| 1 | **The four track buttons** — FIREFIGHTER · EMT · HAZMAT · FIRE INSPECTOR, compact 2×2, plain track names, sub-line naming the certs inside | Eric's ruling + Article 1 (Hook First): the returning visitor's next click is the first content on the page; the new visitor's eye lands on four concrete identities, not a catalog. Each button is one tap to its track page — flagships at depth 1. |
| 2 | **Station hero** — H1 "Pass the exam. Work the code." · the Station line · lede (who it's for, who's behind it, why it works) · free-sample CTA + products ghost + "Free, no card" note | The story answers land immediately under the hook, while attention is highest. The sample CTA is the second ember moment — free before paid, directing never pressuring. |
| 3 | **Credential strip** — 18+ years · NFPA CFI · 14 years teaching · 100% original | Proof at the exact point of first doubt (Article 3: eye-path order follows the visitor's questions, not our org chart). |
| 4 | **Mission** — M1 in Eric's words, verbatim, + the welcome line | Why it matters, in his words, before any ask beyond free. In direction C this is the first white band after the dark hero — a deliberate tonal "exhale" that makes the mission the calm center of the page. |
| 5 | **Who we are** — professionals frame + About door | Who's behind it, expanded for the visitor who needs the people before the products. |
| 6 | **Everything at the Station** — the everything-we-offer outline: 10 named doors (Daily Size-Up · First-Due Samples · Guides & Exam Systems · Play & Practice · Training Lab · Flashcards · Run the Numbers · Ask the Desk · Practicals · Get the App) | Article 2 (Nothing Buried): a mention is not a door — every named flagship gets a named door here, each one tap from the homepage, each landing one tap from use (≤2 taps total, census below). This section replaces the old catalog-first grid Eric rejected. |
| 7 | **Games band** — "Get bored with reading books? Try our fun way of learning." + Play & Practice and Lab doors | The fun highlight gets the page's dark band in every direction — the tonal exclamation point sits on the differentiator (interactive learning), not on pricing. |
| 8 | **New to the career** — The Profession · The Road In · Set Yourself Up for Success | The new-to-career visitor Eric named gets a labeled room, not a scavenger hunt. |
| 9 | **Your career, on the record** — Make a profile (track career + certifications) · Resume help · Application help | Eric's three named doors, grouped as one career story: record → resume → application. |
| 10 | **For the whole family** — Kids Corner door (The Fire Prevention Division of The Prevention Desk) | One door, full Division name at first mention, free-shelf framing. |
| 11 | **What's in the House** (N-8, Eric's adopted name, unchanged) — free basics · Desk List · PLUS Bay rows + membership door | What members get, as an outline with a door — not a sales block. |
| 12 | **Pricing, plainly** — $59 / $99 / PLUS $39·$65·$89 / All-Access $499, one-time, no subscription + Products door | MoneySource honesty: prices printed on the homepage, decimal-exact, after value and before the close. Directing, never pressuring. |
| 13 | **Quiet row** — Mental Health Corner door (dashed, quiet, "Nothing sold, nothing asked") · Officers & Departments door | The Corner is present on the homepage as its charter requires — quiet, commerce-free, never styled as a CTA. Departments gets its own door beside it, per Eric's ruling. |
| 14 | **Close** — "Walk in ready. Training never stops." + Join free + free sample | Eric's closing line is the last thing read; the two free doors are the last things offered. |
| 15 | **Footer** — brand, T1 at the trust-close ("Built by professionals. Backed by the code."), HereToHelp@, legal, "Back to the Station" | One Story bookkeeping; the Station loop closes — every page brings you back here. |

> **Correction (Oct 19, 2026, per Eric's ruling the same day):** row 15 originally listed "PO Box" as a site-footer element. Eric ruled NO — PO Box 12333, Everett appears in email/marketing footers ONLY, never in website/app footers. The site footer carries no postal address (consistent with the Oct 16, 2026 CAN-SPAM correction in the Launch Sitting Checklist). The build lane must not wire any postal address into the footer. Authoritative address map: `hidden_files/launch-records/business-ids.md`.

**First-viewport check (390×844, as rendered):** brand bar + all four track buttons + H1 + Station line + lede + both hero CTAs land in the first viewport in all three skins. The six Home Base answers survive: **Who** — brand bar + H1 · **What** — H1 + lede · **Who's behind it** — lede's professionals line, strip at first scroll · **Why it matters** — Station line + mission at §4 · **Why join** — free sample + "Free, no card" + Desk List row · **Next click** — the four track buttons themselves. ✓

**Door census (Article 2 audit):** every flagship named in Eric's ruling is ≤2 taps from the homepage — tracks 1 tap; Daily Size-Up, samples, games, Lab, flashcards, calculators, tutor (Ask the Desk), Practicals, app, Profession, Road In, profile, resume help, application help, Kids Corner, Corner, Departments each 1 tap to their door page. Kids Corner's target page remains gated behind Eric's kids-copy pass (BCJ slotting); the door is ruled here so the build wires the real route the day the page lands — until then the build lane must not ship a door to a 404 (hold the door with the page, per the no-dead-links trust floor).

**What moved vs. the current homepage, and why:** the catalog-style "Pick your track" cert grid (which opened on Firefighter II cards with prices — Eric's 7:54 AM catch) is gone from the homepage; buying lives at §12 and the Products page, directing through free proof first. The Daily Size-Up and Today's Mission move from homepage furniture into the member home and the §6 door — the visitor homepage is the Station story, per the ruling; member surfaces keep their ruled order untouched by this plan.

---

## 4. Scope note — a palette tap is an estate-wide act

The palette lives in shared CSS, so Eric's tap re-skins **everything**, not just this page:

- **Static site (59 pages):** `files/site/styles.css` tokens drive every page; the per-track accents already keyed in the Design System carry direction-specific behavior (C promotes them to desk-header fills; A brightens them for dark ground; B confines them to lips/edges). Cert pages, buy pages, and the Corner inherit the system — the Corner keeps its charter-clean presentation (no commerce styling) under any direction.
- **The other two home surfaces:** app home and webapp home take the same tokens and the same §3 order (One Story Every Surface) — the app home additionally inherits direction A's tokens if A is banked as its dark mode.
- **App + webapp chrome:** manifest `theme_color`/`background_color` (currently ember on Paper `#F7F4EE`), theme-color metas, and the Play feature-graphic ground must be re-struck or consciously held at the build — under A and C the Paper background value cannot survive as-is.
- **Brand surfaces that do NOT change:** the B-system mark, the heat gradient as a band treatment, merch/print brand files, and T1/T2/M1 copy. A palette tap is not a rebrand. (Mark correction, Oct 19, 2026: the B system was retired the evening of Oct 19; the current mark is C4 Shield + Bay Door, simplified cut below 48px. Any "B-system unchanged / Bc compact / B-primary" line in this file is pre-retirement history; store/app icons are re-cut from C4 at rollout/packaging.)
- **Build mechanics for the later lane:** swap the token block (`--paper` ground family → the tapped direction's ground/surface/band tokens; `--ink`/`--slate` → ink/body/muted), apply the direction's track-behavior rule and dark-band rhythm, rebuild all three surfaces from the same tokens, re-run the contrast battery on real pages (every pair tabled above, re-measured — QA's C-condition), re-shoot the packet frames. The §3 order is implemented once in the static homepage and mirrored; no section copy changes beyond what Eric ruled — M1, the Station line, the welcome line, and N-8 print verbatim.

**Method & limits, honestly:** competitor hexes come from published design documentation and brand guidelines, not from extracting live CSS (browser text fetches carry no stylesheets) — graded per row in §1. The three renders are design proofs of the ruled homepage in an isolated copy; interactive states, the member home, and interior pages were not re-rendered in this pass — the build lane proves those. Contrast figures are computed (WCAG relative-luminance formula) from the specified tokens, and QA's re-measurement condition stands for whichever direction Eric taps.
