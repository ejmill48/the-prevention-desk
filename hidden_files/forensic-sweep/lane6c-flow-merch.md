# FORENSIC SWEEP — LANE 6C: FASHION / MERCH READING + "STUDENT" SHIRT DIGESTION

**The Prevention Desk · Audit only · Oct 19, 2026 · Lane 6C (coordinator consolidates)**
**Standard applied, verbatim (Eric):** *"Make sure the designs make sense. Professional. Clean. Something someone is going to want to represent."*
**Fences observed:** no fixes, no commits, no deploys, no vendor contact. Eric's §7 decisions (11 design approvals, sample spend ~$106.08 + tax, sticker, cap) are **OPEN and remain his** — this lane audits and digests; it decides nothing.

**Repo state note:** briefed HEAD was `95a486d`; actual HEAD at audit time was `6c98924` ("Gated soft launch… site-wide password gate on the preview alias"), one commit ahead. That commit explains the live behavior in §1. Working tree had unrelated pre-existing modifications; this lane touched nothing in the tree except this deliverable.

**Evidence base:** `files/Merch Approval Packet - 2026-10-18.md` · `files/Merch Line Expansion - 2026-10-18.md` · `files/Brand Extensions Slate - 2026-10-18.md` · `files/Clothing Vendor Research - 2026-10-18.md` · `files/Clothing Panel and Market Research - 2026-10-18.md` · `hidden_files/Audience Panel - Shirt Designs - 2026-10-18.md` · all 11 design sheets + all 20 production SVGs under `files/brand/merch/` · `files/brand/Brand Kit.md` · `files/Design System.md` · `files/Visual Redesign - Palette and Homepage - 2026-10-19.md` (Signal Colors) · `hidden_files/evolution-backlog.md` (BX deposits) · full-text sweep of `files/site/*.html`, `files/app/*.html`, `webapp/app/**`, `webapp/components/**`, social pack, launch/marketing/email docs · live fetch of `https://the-prevention-desk.vercel.app/merch` (curl; browser fetch confirmed the same 401 and was not retried).

**Severity key:** S1 = trademark/law violation in the line · S2 = a design or price that breaks a ruled law · S3 = wording/color friction · S4 = nit.
**Counts: S1 = 0 · S2 = 2 · S3 = 10 · S4 = 5 · Total = 17 findings.** Plus the STUDENT idea deposit + 3 further ideas (IDEAS section, IDEA-6C-1…6C-4).

---

## §0 — RULED-LAW COMPLIANCE LEDGER (verified, not assumed)

| Ruled law | Verdict | Evidence |
|---|---|---|
| Our brand marks only — never NFPA/ICC/NREMT/Blue Card logos or certification marks; no Sparky/Pedro | **PASS — zero violations in any produced art** | Text inventory of all 20 SVGs in `files/brand/merch/*/*.svg`: the only words that exist in production art are `THE PREVENTION DESK`, `BUILT BY PROFESSIONALS. / BACKED BY THE CODE.`, `ACADEMY`, `EMT`, `FIREFIGHTER`, `FIRE / INSPECTOR`, `FIND IT FAST. KNOW WHY. / WALK IN READY.`, `CLASS 00-0` + roster placeholders, `I PASSED.` No third-party mark, no Star of Life, no "certified," no mascot anywhere. Every design sheet carries a signed marks check to the same effect. |
| Memorial/tribute = PERMANENT KILL (BX-17 in the deposit numbering) | **PASS — nothing in the line touches it** | Grep of the full merch corpus for memorial/tribute/LODD/fallen/thin-red-line: hits exist **only** as kills and market-context warnings (Slate §2.7 + §7 deposit; Expansion §0 standing kills; Clothing Panel §7 Fight 2, §8 kill #2). No design, variant, colorway, or package references tribute, the fallen, or flag art. (Numbering traceability defect in the kill's citation: finding 6C-F03.) |
| Post-pass shirt = offer-only at the pass moment, never pre-sold | **PASS** | All 4 post-pass sheets print the binding mechanic verbatim ("never listed, never an add-on, never discounted, never sold to anyone who hasn't just passed" + the 7-item never-sell-to list). **No customer surface lists, teases, or prices any post-pass edition** — because no merch surface exists at all (§1). |
| Driver/Operator + HazMat branded items held until their product shelves exist | **PASS in production; documentary leak on the Inspector/CFI edge (6C-F10)** | `files/brand/merch/` contains exactly 11 folders: core-1, core-3, ac-1, ac-2, emt-1, ff-1, ins-1, post-pass ×4. **No D/O folder, no HazMat folder, no D/O/HazMat SVG, no violet `#6C4AB0` / green `#4C7A34` hex anywhere in produced art.** D/O (DO-1/DO-2) and HazMat (HZ-1) exist only as graded HOLD rows in Expansion §1.5/§1.6, with no sheets and no art — as ruled. |
| Wear only the track you are in or verifiably entering | **PASS as documented law; no enforcement surface exists yet** | Converged rule recorded at Expansion §5.2 (in-track + verifiably-pursuing-next; Desk Core is the designed cross-track exception; gift rule = recipient's own track or core). It binds marketing copy in the abstract — there is no listing copy anywhere to violate it (§1). Its softest edge is wording, not marketing: see 6C-F11/F12 and the STUDENT digestion (IDEA-6C-1). |
| Track words carry Cool / lockup carries Proud | **PASS** | Packet §6 signature table grades CORE-1 "Respectable — by design / Not the claim [hip]" and the track words Cool/Yes; Trend Lane dissent on CORE-1 is printed, not smoothed (Packet §6, dissent 1). |
| Prices as ruled + "a discount is funded by the box, not the margin" | **PASS in the package math; FAIL on one price's identity (6C-F01, S2)** | All package math recomputed by this lane and confirmed to the cent (§9). The crewneck's price is two different numbers wearing one name. |
| Slate order (tab kits first, apparel second; merch post-launch) | **PASS** | No merch promise, door, or price appears in the Launch Plan, Launch Sitting Checklist, Marketing Plan, Go-Live outline, Email Welcome Sequence, or Social Launch Pack (full-text sweep, zero hits). Packet §7 closing line restates the order. |

---

## §1 — SECTION: MERCH SURFACE (what a customer can see today)

**Evidence.** (a) Live: `GET https://the-prevention-desk.vercel.app/merch` → **HTTP 401**, body is the site-wide hard-gate password card (3,228 bytes, `noindex, nofollow`, ember-top card, "The Prevention Desk" wordmark) — byte-for-byte the same gate served at `/`. There is no merch content behind or in front of the gate that this lane could reach; the gate is doing exactly what HEAD `6c98924` says it does. (b) Repo: **no `/merch` route or page exists on any surface** — no `files/site/merch.html`, no `files/app/` merch page, no `webapp/app/merch/` route; `merch` is absent from `files/site/sitemap.xml` and `webapp/app/sitemap.ts`. (c) Word-boundary sweep for `merch|shirt|hoodie|crewneck|apparel|rep set|track set` across all site HTML, app HTML, and webapp TSX: **0 true hits** (only false positives: "merchant of record," "mercantile"). No merch door, section, banner, footer link, or package add-on module (Slate Routes A/B) exists anywhere a customer can stand. This absence is **correct today** — the line is ruled post-launch and unapproved at Eric's §7 gate — and is recorded as a surface fact, not a defect, except for 6C-F04 below.

- **(a) TOP THING:** The line is, to a customer, completely invisible — and that invisibility is *compliant*: zero doors, zero prices, zero post-pass pre-selling, zero promises in any launch/marketing/email/social document. The §7 gate is genuinely upstream of every surface.
- **(b) WHY-IS-THIS-HERE ITEM:** The Oct 19 placement plan's door census (`Visual Redesign… §3`, "Everything at the Station — 10 named doors" + the Article-2 census) enumerates every flagship door on the rebuilt homepage and **merch is not among them, not even as a held/future door** — while far-future items (Kids Corner) get an explicit "hold the door with the page" instruction. Merch has no equivalent instruction anywhere.

> **6C-F04 — S3 — No route, sitemap slot, or door is reserved for merch in any surface plan.** Evidence: no `/merch` file/route in `files/site/`, `files/app/`, or `webapp/app/`; absent from both sitemaps; absent from the Oct 19 homepage door census. Consequence: the day the gate lifts and the line is approved, `/merch` 404s and the Placement Doctrine's "Nothing Buried — flagships get a named door within two taps" has no merch door to point at; the build lane will improvise placement under time pressure. *Proposed cure (not implemented): add one line to the placement/build record reserving the `/merch` route + a held door, to activate only on Eric's §7 approval + slate order.*

---

## §2 — SECTION: CORE FAMILY (CORE-1 Lockup · CORE-2 Quiet Mark · CORE-3 Triad Back)

**Designs as documented.** CORE-1 (`files/brand/merch/core-1-lockup/design-sheet.md` + SVGs): B-primary mark + `THE PREVENTION DESK` + `BUILT BY PROFESSIONALS. / BACKED BY THE CODE.`, front chest, 3.00″ below collar seam, 10.19″ × 6.60″, BC3001 Black/White, Gildan 18500 Black, Gildan 18000 Black/White. This is the cured form of the composition three audience seats independently sent back ("A badge with no words is a logo looking for a meaning" — Alvarez; Dan; Sofia; Audience Panel, Desk Core roll-up). CORE-3: T2 triad on the upper back only, 3.50″ below back seam — never a standalone front, per the panel's placement ruling and Sofia's group-chat test. CORE-2: Bc alone, small left-chest — graded SUPPORT in Expansion §1.7, **not produced** (no folder, no sheet, no art).

Against Eric's standard: CORE-1 is the line's cleanest pass — it *makes sense* (mark + name + promise, nothing speculative), is *professional/clean* (three elements, strict hierarchy), and is *represent-worthy* by the chief's photograph test. Its admitted non-claim (hip) is the line law working, not failing.

- **(a) TOP THING:** CORE-1 is the only design in the packet whose composition was changed by evidence before production — words-free mark rejected ×3 seats → full lockup produced — and it is graded hardest and signed on those terms (Packet §1, §6).
- **(b) WHY-IS-THIS-HERE ITEM:** CORE-2 *Quiet Mark* — a SUPPORT-graded design that the Packet (§6, "Not produced, by law or by verdict") lists beside killed/held items, with **no production trigger named for it anywhere** (unlike FF-2's named-seat trigger or EMT-2's sales trigger). It also quietly reintroduces, at left-chest size, the exact words-free-mark composition the seats rejected at chest size — defensible for an embroidery/minimalist form, but no document says why small-and-quiet is exempt from the seats' objection. See 6C-F09.

> **6C-F15 (part) — S4 — CORE-1 hoodie pocket clearance is asserted, not yet proven.** Sheet: print bottom ≈9.6″ below seam vs Gildan 18500 pouch-pocket top ≈11″ on size M — "verify against the physical sample, sample ④." Correctly gated by the sample; recorded so the coordinator's §7 summary does not present placement as settled. *Cure: none needed beyond the existing sample ④ check; keep the word "verify" attached until Eric's wear verdict.*

> **6C-F16 (part) — see §9/§11 for the two-print cost gap affecting the CORE-1 + CORE-3 garment (6C-F13).**

---

## §3 — SECTION: ACADEMY FAMILY (AC-1 Academy · AC-2 Class Edition · AC-3 Recruit)

**Designs as documented.** AC-1: Bc + `ACADEMY`, FF-I amber `#E39B2D` rule, 10.54″ × 4.90″, BC3001 Black/White/**Mustard**, 18500 Black. Panel's line lead (Relate/Show-off 10/10 REC; Audience Panel: leads the whole line). AC-2: AC-1 front unchanged + back template (`CLASS 00-0` + roster, buyer-supplied only, placeholders printed *as* placeholders), channel-bound to officer door / class self-order, never a shelf item. AC-3 `RECRUIT`: SUPPORT in Expansion §1.3, not produced.

Against Eric's standard: AC-1 passes all seven Expansion tests including the ten-foot rule — the word *is* the read (Marcus: a stranger gets "fire academy student" instantly — remembered in IDEA-6C-1). AC-2's roster back is the one explicit exception to the billboard-back kill, and the exception is principled: the back *is* the identity there.

- **(a) TOP THING:** AC-1 is the strongest design in the line by every seat and stream, and the only one whose buyers exist now — it leads the line for a documented reason, not by assertion.
- **(b) WHY-IS-THIS-HERE ITEM:** The **Mustard colorway's status** — listed as an ordinary retail colorway in AC-1's garment table while its own art file is labeled "sample/fidelity variant **only**." See 6C-F05. Runner-up: AC-3 (see 6C-F09).

> **6C-F05 — S3 — Mustard: retail colorway or sample-only experiment? The documents say both.** Evidence: `ac-1-academy/design-sheet.md` garment table lists BC3001 colorways "Black · White · **Mustard**" with the note "Mustard is sample ②"; the same sheet's art table labels `ac-1-front-on-mustard-sample` "**sample/fidelity variant only** (word + rule in Ink, per contrast law)." Packet §4 frames sample ②'s purpose as settling whether the variant *dies* if amber DTG shifts ("the variant dies and the design doesn't notice" — Fashion Experts on the sheet). No document states whether Mustard lists for sale if the sample passes. *Cure: one line at Eric's §7 gate — Mustard = sample-only, or Mustard = retail colorway conditional on sample ②.*

> **6C-F07 — S3 — AC-2 roster text is the line's second-lowest-contrast text, and no sheet flags it.** Evidence: `ac-2-back-template-on-ink.svg` sets `[ CLASS ROSTER … ]` / `[ MEMBER NAME ]` in Slate `#5A6570` on the Ink ground — **computed contrast 2.56:1** (WCAG relative-luminance, this lane) for the names that are the design's entire purpose, at a 0.28″ minimum cap height (sheet's own floor). The class photograph is AC-2's stated recruiting mechanism (Chen/Alvarez seats); slate-on-charcoal names are the element least likely to survive a photograph or a ten-foot read. The sheet's marks check signs "Contrast law held" with no exception noted — contrast this with the post-pass-inspector sheet, which at least records its legibility note honestly. *Cure: at template approval, require a measured contrast pair for the roster slot (e.g., Paper roster under the amber rule) or an explicit Eric-seen proof at photograph distance.*

> **6C-F14 — S4 — AC-2's folder contains production-format placeholder art.** Evidence: `ac-2-back-template-on-ink-300dpi.png/.svg` print `CLASS 00-0` and literal `[ MEMBER NAME ]` lines at 300 DPI; the sheet correctly calls the proof "never a production file," but the filenames carry no `PROOF` marker (the mockups elsewhere are face-labeled "APPROVAL PROOF — not a listing photo"; the print files are not). If this folder is ever handed to a vendor as-is, placeholder shirts print. *Cure: rename/ watermark the template print files as PROOF at build; no design change.*

---

## §4 — SECTION: EMT FAMILY (EMT-1 Teal Wordmark · EMT-2 The Trace)

**Designs as documented.** EMT-1: Bc + `EMT` in track teal `#0E7C7B`, 2.20″ cap height, **one art file only** (light grounds), Gildan 18000 crewneck Sport Grey/White (**hero form**, sample ⑤) + BC3001 White tee (sample ③). No Star of Life — upheld from the wearer's chair (Priya: "I wear the star on my uniform"). EMT-2 *The Trace* (ECG line under the word): HOLD in Expansion §1.2, "HOLD hardened" in Packet §6, "**stays dead**" in EMT-1's sheet — three statuses, see 6C-F09.

Against Eric's standard: EMT-1 is the restraint exemplar — one word, our teal, nothing else; "Cool in my world is quiet" (Priya). The deliberate refusal of a dark-ground variant (teal on black fails the ten-foot read) is the standard applied *against* catalog breadth, correctly.

- **(a) TOP THING:** EMT-1's one-file discipline — the line refuses to ship a version its own audience can't read, and the crewneck-as-hero is a panel discovery (EMT Buy 8 crewneck vs 4 hoodie) that the packet honors by making the crewneck sample ⑤ and a Track-Set variant a build condition.
- **(b) WHY-IS-THIS-HERE ITEM:** The hero form's ground — **Sport Grey** — is the one garment ground in the launch set whose print contrast is nowhere measured (see 6C-F06), while the sheet asserts the single light-ground file is "ground-independent on light garments." White and heather grey are not the same ground.

> **6C-F06 — S3 — EMT teal on Sport Grey (the hero form) has no measured contrast pair.** Evidence: `emt-1-teal-wordmark/design-sheet.md` — one file serves White tee + Sport Grey crewneck; teal `#0E7C7B` on white computes to **5.01:1** (this lane; matches the Signal Colors teal pair in the Visual Redesign doc). On a heather-grey ground (illustrative `#C7C7C7`; Gildan Sport Grey is a heather blend, exact hex not in the record) the same teal computes to **≈2.97:1** — below even the 3:1 large-text floor, for a 2.20″-cap-height word that must pass a ten
...[truncated 18649 chars]-foot read. The sheet records no grey-ground measurement; sample ⑤ is currently the *only* gate, and it judges print fidelity on Eric's body, not a measured pair. *Cure: record a measured teal-on-Sport-Grey pair on the sheet before listing; if it fails at size, the crewneck hero moves to White or the teal darkens for the grey ground.*

---

## §5 — SECTION: FIREFIGHTER FAMILY (FF-1 Track Word · FF-2 Every Rung · FF-3 First Due — killed)

**Designs as documented.** FF-1: Bc + `FIREFIGHTER` athletic block, rule in FF-I amber `#E39B2D` or FF-II steel `#3E5C7A` — **complete 4-file variant matrix** (ink/paper × amber/slate), BC3001 Black/White + 18000 Black/Sport Grey. FF-2 *Every Rung* (T6 "Every rung. One desk." back): SUPPORT, not produced, held for a named seat's confirmation (Packet §6). FF-3 *First Due*: **KILLED** in Expansion §1.1 with the reason on the record (borrows a working crew's earned assignment) — a model kill.

Against Eric's standard: FF-1 passes Dan's test verbatim — "That's a shirt. Not a billboard, not a costume — a shirt." It is also the design the per-track rep law binds hardest, and the sheet says so.

- **(a) TOP THING:** FF-1's variant completeness and its kill discipline side by side — the family shows both halves of the standard: produce the clean word, kill the borrowed-credibility word (FF-3) in the same table.
- **(b) WHY-IS-THIS-HERE ITEM:** Level encoding by **rule color alone** — the only thing distinguishing an FF-I shirt from an FF-II shirt (and a FI-I from a FI-II, §6) is the accent rule's hue, and no buyer-facing legend exists anywhere (there is no surface at all, §1). See 6C-F11.

> **6C-F11 — S3 — Track level is encoded only in accent-rule color, with no legend and two near-neighbor warm pairs.** Evidence: FF-1 sheet ("Two accent colorways = the two levels… they are levels, not options"); INS-1 sheet (flame `#E4572E` = FI-I, ember `#B3271E` = FI-II — both red-family, the pair least distinguishable at distance or in a photograph). A buyer can order the wrong level's shirt without ever seeing the mapping stated, and a bystander cannot read level off the garment — which quietly undercuts the "wear the track/level you are in" precision the line law intends. *Cure: at listing build, state the level↔color mapping on the product page and order confirmation; no garment change required.*

---

## §6 — SECTION: INSPECTOR FAMILY (INS-1 Fire Inspector · INS-2 Code Check · INS-3 CFI pipeline form)

**Designs as documented.** INS-1: Bc + stacked `FIRE / INSPECTOR`, ember (FI-II, lead) / flame (FI-I) rule, BC3001 Black (primary)/White + 18500 Black. Three art files only (see 6C-F12). The unoccupied-shelf finding stands behind it (no prevention-identity apparel in the market scan; Alvarez: "looks like it belongs at a code hearing"). INS-2 *Code Check*: SUPPORT, not produced. INS-3: HOLD as its own edition; **no CFI garment produced**; no blue `#2563EB` file exists.

Against Eric's standard: INS-1 is professional-cool done right — formal stack, credential-*like* typography that the sheet itself describes with unusual honesty: "reading like a credential line without claiming one." That sentence is the design's whole risk and its whole defense, in one line.

- **(a) TOP THING:** INS-1 takes an unoccupied identity shelf with the most formal composition in the line — the design most likely to be worn at conferences and code hearings, i.e., in front of approvers.
- **(b) WHY-IS-THIS-HERE ITEM:** INS-3's blue-colorway permission (6C-F10) — a held desk's accent is allowed to ship as a colorway while D/O and HazMat accents are held for the identical stated reason.

> **6C-F10 — S3 — The CFI-blue colorway permission leaks the held-line rule on one desk only.** Evidence: Expansion §1.4 INS-3 — "The blue colorway of INS-1 can ship with the inspector wave (the color is an accent, not a claim)"; INS-1 sheet concurs ("The blue INS-1 colorway may ship with the inspector wave"). Contrast Expansion §1.5/§1.6 + Clothing Panel §8 kill #4, where a HazMat-accent shirt today "would advertise a shelf that isn't there — the exact failure the honesty kill exists for." The distinguishing fact is real (the CFI desk exists as CFI-I pipeline prep; the HazMat/D/O shelves do not list), but no document states that distinction *at the point of the permission*, so the record reads as one rule for two desks and an exception for a third. Exposure is documentary only — no blue art exists. *Cure: at §7, either strike the blue-colorway sentence or add the one-line distinction (CFI-I pipeline is a live, labeled shelf) beside it.*

> **6C-F12 — S4 — INS-1's variant matrix is missing its fourth file.** Evidence: `files/brand/merch/ins-1-fire-inspector/` holds ink-ember, ink-flame, paper-ember — **no paper-flame**. FF-1, the sibling design, holds all four. A FI-I buyer choosing the White tee silently gets the FI-II ember rule or nothing; the sheet lists the three files without noting the gap or its reason. *Cure: produce paper-flame or note the deliberate omission on the sheet.*

---

## §7 — SECTION: POST-PASS FAMILY (×4 editions)

**Designs as documented.** Academy / EMT / Firefighter / Fire Inspector editions: each track's chest + `I PASSED.` letterspaced in the track accent, one extra file per track, held as offer files. Mechanic printed bindingly on every sheet (offer-only, full price, never to recent failers / pre-test buyers / bulk / through the TO / as a pre-pass gift). Panel evidence is unanimous for the mechanic and unanimous against a shelf version (Clothing Panel §1.5: Buy 9 at the moment, **3 cold**; Audience Panel roll-up: "a shelf version is unanimously rejected").

Against Eric's standard: at the moment, these are the proudest objects in the line — and the only designs whose *timing* is the design. Verified: **no surface anywhere pre-sells, lists, or prices them** (§1).

- **(a) TOP THING:** The never-sell-to list survived intact from seven seats through four design sheets with no softening — the discipline is in the production files themselves, not just in a policy doc a future listing could ignore.
- **(b) WHY-IS-THIS-HERE ITEM:** The Academy edition's verb. An academy pass moment is a **graduation**, and the file knows it — it flags the question for Eric (§7.2) yet still sets `I PASSED.` in production art for all four editions in the meantime. See 6C-F08; the Inspector edition's contrast failure is 6C-F02 (§11).

> **6C-F08 — S3 — Post-pass Academy: "I PASSED." set in art for a graduation moment.** Evidence: `post-pass-academy/design-sheet.md` — "On the Academy track the pass moment is graduation… this file sets the line as 'I PASSED.' for system consistency; if he wants the Academy edition to speak graduation instead, the swap is one text slot at his approval." Packet §7.2 carries the same question to Eric. Correctly gated — but the produced PNG/SVG already commit the wording, so a "graduation" ruling means re-producing the file, and an unexamined §7 approval approves the mismatch by default. *Cure: at §7, Eric rules the Academy line explicitly (item 2 already asks); do not let it ride inside the four-edition bundle approval.*

---

## §8 — SECTION: HELD LINES + BEYOND-APPAREL (D/O · HazMat · N-1…N-10 · BX riders)

**As documented.** D/O (DO-1 *Driver/Operator* LEAD-quality, DO-2 *At the Panel*) and HazMat (HZ-1) are designed-in-words and HOLD in Expansion §1.5/§1.6 / backlog BX-19 — **no sheets, no art, no colorways produced** (§0 ledger). Beyond apparel (Expansion §3): cap N-1 TRIAL (Bc embroidery), beanie N-2 TRIAL, bottle N-3 TRIAL, quarter-zip job-shirt N-4 PARK (gated, duty-adjacency conditions stated), tote/phone/lanyard PARK, duty-functional **N-8 KILL**, pet **N-9 KILL**, novelty kitchen **N-10 KILL**. Packet §4 riders: sticker sheet (C-seal art — the seal's lawful surface) rides only at trivial cost in the same flow; cap sample is a flagged, unpriced option, explicitly **not** in the $106.08.

Against Eric's standard: this is the section where the line's restraint is most visible — the two most "obvious" fire-service merch categories (duty-adjacent gear, novelty/pet) are killed by name, and the proudest station garment (quarter-zip) is parked behind the strictest gate in the expansion.

- **(a) TOP THING:** N-8's category kill — "we sell identity and study goods" — stated once for the whole duty-functional class, closing the POD end-run around BX-2/BX-3. It is the line's bright border and it is unambiguous.
- **(b) WHY-IS-THIS-HERE ITEM:** **N-3, the stainless water bottle (TRIAL)** — the only TRIAL in Expansion §3 with no sample path, no gate mention in the Packet (the cap and sticker both get §4 riders; the bottle gets none), and no owner step. It sits in trial limbo: approved enough to be a verdict, absent everywhere a decision is actually asked. Runner-up: N-2 beanie is TRIAL and backlog BX-22 but likewise invisible in the Packet.

> **6C-F17 — S4 — TRIAL-verdict items without a gate path (N-2 beanie, N-3 bottle).** Evidence: Expansion §3 verdicts vs Packet §4/§7 (riders and decisions cover sticker + cap only). Risk is low and slow: a future build lane reading Expansion alone could treat TRIAL as authorization to design/list. *Cure: one line in the Packet's §7 "nothing else is asked" list naming N-2/N-3 as not-asked, or a backlog note tying both to a named future gate.*

---

## §9 — SECTION: PRICING / PACKAGES

**Recomputed by this lane (all confirmed):** Packet+Tee $24.99 vs standalone $26.99 = $2.00 courtesy costing exactly **$1.90** of margin after the un-charged LS fee slice (Expansion §2 Shape 1, both plan tiers ✓). Track Set $66.99 vs $73.98 sum = $6.99 courtesy, ≈$3.69 true give-back, ≈$3.30 funded by one parcel + one transaction ✓. Rep Set $69.99 vs $80.97 = $10.98 headline costing ≈**$2.03** — logistics fund ≈$8.95 ✓. Crewneck Track-Set variant $57.99 vs $63.98 sum (tee $26.99 + crewneck $36.99) = $5.99 courtesy ✓. Packet+Hoodie courtesy: correctly **killed on paper** ($4.75 margin, no logistics savings — fails the funding principle and the friction law at once). Sample pick: 3 × $16.87 + $30.98 + $24.49 = **$106.08 + tax** ✓ (Packet §4; the "≈$108" of record is that pre-tax subtotal, and the Packet now says so explicitly). Vendor math (tee $26.99 / hoodie $46.99 nets at Free and Growth) re-verified against Clothing Vendor Research §2.1 ✓. The funding principle — *a package discount is funded by the box (one parcel, one transaction), not by the margin* — holds in every surviving shape. **No price prints on any customer surface** (§1), so no ruled price is currently mis-stated to a buyer.

- **(a) TOP THING:** The Rep Set — the line's biggest headline discount ($10.98) is its cheapest (≈$2.03) because the box funds it. That inversion is the package system's proof of concept, and it is documented with its arithmetic showing.
- **(b) WHY-IS-THIS-HERE ITEM:** **$57.99 wearing the name "crewneck."** See 6C-F01 — the section's one S2.

> **6C-F01 — S2 — The crewneck has two prices, and the wrong one travels.** Evidence: standalone crewneck is **modeled $36.99** in every audience-facing source — Clothing Panel §1/§2/§4 ("crewneck modeled $36.99"; "the EMT audience's standalone sweet spot; validated by the $33.50 market comp"), Audience Panel header prices, Packet §2 ("the crewneck is her outright first purchase in the entire line at ~$36.99 modeled"). **$57.99** is a different object: the **tee + crewneck Track-Set variant** (Packet §5 row 2b; Expansion §5.3). Yet (i) Packet §2 prints "$36.99 modeled" without the word *standalone*, (ii) Packet §5's table never prints any standalone garment price at all (tee/hoodie/crewneck standalones appear only inside sums), and (iii) shorthand references to the ruled prices — including this sweep's own brief, which lists "crewneck $57.99" — already read $57.99 as *the crewneck price*. If a listing is ever built from the shorthand, the EMT hero form prices $21 over its panel-validated sweet spot, the EMT segment's first purchase becomes its hardest, and the error will look ruled. That is a price positioned to break the ruled pricing law. *Cure: Eric's §7 packet gets one labeled price table — standalone tee $26.99 · standalone hoodie $46.99 · standalone crewneck $36.99 (modeled, to be confirmed at re-pull) · packet+tee $24.99 · Track Set $66.99 · Track-Set crewneck variant $57.99 · Rep Set $69.99 — and every other document cites prices by those labels.*

> **6C-F13 — S3 — The two-print CORE garment (CORE-1 front + CORE-3 back) is uncosted.** Evidence: every margin table in the record is benchmarked on "**one front DTG print**" (Vendor Research §1 header; §2.1 models). CORE-3's sheet creates a two-print garment and states "its package math rides the Track Set / Rep Set shapes, never a courtesy of its own" — but no document prices the two-print core tee/hoodie **standalone**, and no document carries a second-print-area cost line. If the core shirt sells at the $26.99 hero price with a back print added, the margin the whole pricing section certifies is not the margin that garment earns. *Cure: at build re-pull, cost the second print area explicitly and either price the two-print core garment or rule CORE-3 as set-only.*

> **6C-F15 (part) — S4 — Vendor-doc sample arithmetic is superseded but unamended.** Clothing Vendor Research §4.9 estimates the sample order from a "~$26 crewneck" line; Packet §4 itemizes the same crewneck at ≈$24.49 and the total at $106.08 + tax. Both reach "≈$108," by different breakdowns. Harmless today (Packet governs, re-pull rule stands), confusing at order day if the wrong doc is open. *Cure: a one-line superseded-by note in Vendor §4.9 pointing at Packet §4.*

---

## §10 — SECTION: WORDING (every word that prints on a garment)

**Complete garment-text inventory (from the 20 production SVGs, §0):** brand name + T1 trust-close (CORE-1) · T2 triad (CORE-3, back only) · `ACADEMY` · `CLASS 00-0` + supplied roster (AC-2) · `EMT` · `FIREFIGHTER` · `FIRE INSPECTOR` · `I PASSED.` ×4. **Absent, verified:** no "certified/certification," no exam-prep/study-hard text (Clothing Panel §8 kills #5/#7), no humor line anywhere (Alvarez tripwire: "The day one of these has a joke on it, every shirt in the line becomes a joke" — adopted as a kill trigger, Packet §6), no slogan front other than the lockup itself (CORE-3's triad was *moved to the back* to survive Sofia's group-chat test), no third-party wordmark styled as its owner's.

Against Eric's standard: the wording is the line's most disciplined surface. Every phrase is either the track word (identity), the brand's own ruled lines (T1/T2), the class's own words (AC-2), or the buyer's own achievement in the buyer's own words (post-pass).

- **(a) TOP THING:** Identity beats brand, in the panel's own ranking (Clothing Panel §3) — the track word does the relating, the Desk mark rides as maker. The garments say the *wearer's* thing first and the *seller's* thing second; that ordering is why they pass "represent."
- **(b) WHY-IS-THIS-HERE ITEM:** The word **"slate"** — see 6C-F09(b). It names two different colors in the documents a build/order lane will read side by side.

> **6C-F09 — S3 — Status and name drift across the design record (three sub-items, one root: the record was written in waves and never reconciled).**
> (a) **EMT-2 The Trace:** HOLD (Expansion §1.2) → "HOLD hardened" (Packet §6) → "**stays dead**" (EMT-1 design sheet, Trend Lane verdict). A future lane can cite any of the three; only one can be the status.
> (b) **"Slate":** Expansion and the FF-1 sheet call the FF-II accent "slate" at `#3E5C7A`; the Design System calls that hex **Steel** and reserves **Slate** for `#5A6570` (also the AC-2 roster color). At order/build, "slate" is an ambiguous instruction across two live hexes.
> (c) **SUPPORT designs in limbo:** CORE-2, INS-2, AC-3 are SUPPORT in Expansion but appear in Packet §6's "Not produced, **by law or by verdict**" list — a list whose heading implies a kill neither document records; and Expansion §1.3 says AC-2 "can carry either front" (AC-1 or AC-3/Recruit) while AC-2's sheet fixes the front as "the AC-1 front file, unchanged."
> *Cure: one reconciliation pass over the four merch documents (status line per direction + Steel/Slate naming) before the build lane opens them; no design changes implied.*

> **6C-F03 — S3 — The permanent kill's citation number collides with itself.** Evidence: Brand Extensions Slate §3 trial table numbers memorial/tribute **BX-15**, stickers BX-8a, coins BX-8b, cohort sets BX-13, family BX-14 — while the **same document's §7 deposit list** (and `hidden_files/evolution-backlog.md` L488–505, and this sweep's brief) number memorial **BX-17**, stickers BX-15, coins BX-8, cohort BX-14, family BX-16. Expansion §0 additionally cites "BX-17" for the *thin-red-line honor-symbol law*, a related-but-distinct kill from memorial merchandise. Nothing in the line violates the kill (§0) — but the kill that must "never be re-litigated item by item" is the one whose reference number points at two different rows depending on which page of its own slate you open. *Cure: a footnote in Slate §3 mapping its trial-table numbers to the deposit/backlog numbers (BX-15→BX-17 memorial; BX-8a→BX-15 stickers), so every future citation lands on the permanent kill.*

---

## §11 — SECTION: COLORS (garments + print vs the Signal Colors family)

**Governing family.** Signal Colors (Visual Redesign, Direction C, recommended Oct 19): steel ground `#E8ECF0`, Ink `#20262D/#22262A`, Ember `#B3271E`, track fills FF Steel `#3E5C7A` · EMT Teal `#0E7C7B` · HazMat Violet `#6C4AB0` · Inspector Ember `#B3271E` — and its §4 scope note states merch/print brand files **do not change** under a palette tap; the Design System (Oct 19 note) confirms Paper survives as a print/garment ink name. So merch is judged against the **brand/track palette**, which Signal Colors inherits unchanged.

**Print colors — PASS, completely.** Every hex in all 20 production SVGs is a palette hex: Ember `#B3271E`, Ink `#22262A`, Paper `#F7F4EE`, Amber `#E39B2D`, Steel `#3E5C7A`, Teal `#0E7C7B`, Flame `#E4572E`, Slate `#5A6570` (roster only). **Zero off-palette print colors. Zero HazMat violet/green. Zero CFI blue.** Track identity colors match the Signal Colors track fills exactly on FF/EMT/Inspector.

**Garment grounds:** Black (= Ink family), White, Sport Grey (heather neutral), Mustard (AC-1 only). Black/White/Grey are neutral carriers, not color statements. Mustard is the sole chromatic ground — an amber-family garment under an amber-rule design, with the print switched to Ink on that ground per the contrast law.

- **(a) TOP THING:** Print-color discipline is total — the produced line could be re-skinned by any Signal Colors build without touching a single merch file, because both systems draw on the identical track hexes.
- **(b) WHY-IS-THIS-HERE ITEM:** Mustard as a *garment* (see 6C-F05): the only place in the launch set where the garment itself, not the print, carries a track color — and it does so in a vendor dye ("Mustard") that is **not** the track hex (`#E39B2D`) and will not match the amber a candidate sees on screen, in the app, or on a classmate's black tee. If Mustard lists, the line's color story ("same fill follows the visitor") frays at exactly its lead design.

> **6C-F02 — S2 — Post-pass Inspector: the signed contrast check overclaims; the pass line fails the contrast law as screens apply it.** Evidence: `post-pass-inspector-front-on-ink.svg` sets `I PASSED.` in Ember `#B3271E` on the Ink ground — **computed contrast 2.34:1** (this lane, WCAG relative-luminance), below the 3:1 floor for large text and far below the ten-foot rule (Expansion §0 standard #7) for a 0.40″ letterspaced line whose *entire function* is to be read at the pass moment. The design sheet is honest in its prose ("ember on Ink is the line's lowest-contrast pairing… reads at conversational distance") and the Fashion Experts' dissent is preserved in Packet §6 — **but the same sheet's signed marks check states "Contrast law held" with no exception**, and Expansion §4 rules "Contrast law binds print as it binds screens." For comparison, the other three pass lines compute clean: amber-on-ink 6.52:1, teal-on-white 5.01:1. One of four editions breaks the law its sheet signs off. *Cure: at §7, Eric sees the Inspector edition's proof first (the dissent already asks this); production options are a Paper pass line under the ember rule, or the edition sampled before any offer runs — design call is his.*

> **6C-F16 — S4 — Decorative low-contrast accents (not text) noted for completeness.** FF-II steel rule on Ink computes 2.19:1 and the AC-2 amber rule is its ground's only warm element — rules are graphic accents, not text, and no law in the record sets a floor for them; recorded so the contrast findings above are not read as covering them. *Cure: none proposed.*

---

## §12 — SUPPORTING SECTION: VENDOR / RESEARCH RECORD

**As documented.** Printful primary (own facilities, one SOP, manual/API store fits the LS-webhook → agent-places-order pattern, seller-protective defect policy), Printify Premium **backup pinned to one vetted US provider** (never auto-routed), Gelato named third with its holiday failure pattern on the record, CustomCat watchlist, Apliiq premium-only (its cost stack "cannot hold the $24–29 add-on price"). All figures carry the Oct 18 research date + the mandatory live re-pull rule; several are flagged UNVERIFIED in the source itself.

- **(a) TOP THING:** The recommendation buys *consistency* for a stated price — Printify Premium beats Printful Growth by ~$0.80/tee / ~$1.70/hoodie, the doc prices that gap openly and keeps the cheaper vendor warm as a mirrored backup. That is vendor research written like an audit, not a blog roundup.
- **(b) WHY-IS-THIS-HERE ITEM:** Gelato retained as "named third" despite a documented pattern (labels created, parcels never shipped; holiday orders unprinted past cutoff; hard 30-day claim refusals) that the same document calls unacceptable at this brand's quality bar. If both primaries fail, the fallback is the vendor the evidence already convicted — there is no fourth name.

> **6C-F17 (part) / S4 — no finding numbered separately.** Recorded as the vendor section's why-item only: the fallback chain's third link contradicts its own evidence standard. *Cure (for the build lane, not now): name the trigger conditions under which Gelato may be used at all, or replace the third slot with the CustomCat sample trial the doc already proposes.*

**Two-find completion for this section: (a) stated ✓ (b) stated ✓.**

---

# IDEAS (not findings)

*Backlog format. Nothing below is a defect, a ruling, or a recommendation the team may act on. Owners are proposed custodians if Eric opens the item.*

---

### IDEA-6C-1 — THE "STUDENT" WORD ON EMT / FIRE TRACK SHIRTS — **DEPOSIT FOR ERIC'S §7 GATE — NOT DECIDED**

**Deposit address:** Eric, at the §7 merch gate, alongside (not inside) the 11 design approvals. **Status: `proposed` · Owner if opened: Merch Manager (custodian) · Design (any variant work) · QA (evidence gate). Effort if ever built: S (one added text slot per track file) — the cost is not the work; the cost is the precedent.**

**The idea, stated neutrally.** Eric floated (Oct 19, 2026): should the EMT and Firefighter track shirts carry the word **STUDENT** — e.g., `EMT STUDENT`, `FIREFIGHTER STUDENT`, or `STUDENT` as a subordinate line under the track word — so the shirt names the wearer's actual standing while they are in the process, rather than the standing they are working toward?

**Current state of the record (verified by this lane):** the word `STUDENT` appears **nowhere** in any production art, design sheet, or package. The idea has zero implementation. Nothing in this digestion changes any file, price, or §7 item unless Eric rules it there.

#### What the panel record already says (indirect — no seat was ever asked this question)

1. **The track word already communicates student status in context.** Marcus (academy-bound recruit, Audience Panel): on AC-1, "a stranger gets '**fire academy student**' instantly and asks which department." Sofia (college fire-science): on the track tee, "strangers get '**fire student**' immediately." Neither shirt says STUDENT; both strangers heard it anyway.
2. **The pursuit framing is why the aspirational seats pass the shirts.** Jayden (16): AC-1 passes because "**It says the pursuit, not the job. I'm not claiming anything I haven't done.**" His take-it-off trigger is the dress-up read: "If a real firefighter ever thought I was playing dress-up in it, I'd never wear it again."
3. **Study-status wording on garments is a ruled kill in its neighboring form.** Clothing Panel §8 kill #7 + §3: nobody wears their homework — "Exam Prep / Test Prep / Study Hard" garment text is killed; C5: "**I wear my craft, not my homework**"; Sofia's take-it-off: "the second it reads 'exam prep' I'm out. **I wear my program, not my homework.**"
4. **Working pros explicitly do not wear study identity.** Clothing Panel panel method (PRO drivers): "Working pros wear *department and craft* identity — **not *study* identity**." C5 on Academy: "I don't wear my student years; I wear my department." Expansion §1.1 on FF-2: proud-to-wear is high precisely because it "says *trajectory*, **not *student***."
5. **The EMT audience's documented delight runs the other direction.** C3's Round-1 delight was being treated as a **professional-in-formation** ("the citations let me check the book myself"); the EMT line is repeatedly described as a *student-identity* shirt (Expansion §1.2, Clothing Panel §6.4's market gap) that achieves that identity **with the credential word alone** — the panel's word for what the shirt does is "professional-in-formation," not "student."
6. **The claim-safety logic is already written, without the word.** Clothing Panel §8 kill #5: "'Certified'-claim wording… **the track word names the pursuit, never the credential.**" The line's existing answer to "isn't FIREFIGHTER a claim?" is a doctrine, not a qualifier word.
7. **The counter-evidence is also on file.** Dan (working firefighter, Expansion §5.2): "If I see a guy in a FIREFIGHTER shirt who's never been hired, I don't think less of the guy. **I think less of whoever sold it to him.**" The wear-law boundary (§5.2 roll-up) exists because of this seat. And the market stream (Clothing Panel §6.4) names the EMT shelf's gap as "clean, professional, ***student-identity*** designs" — the word "student" is how the *market* describes the opportunity, even though no panel seat asked for it on the garment.

#### Pros (strongest form)

- **Claim-safety you can see.** STUDENT is the only addition that makes a pre-credential shirt *unambiguously* a pursuit shirt to a stranger, a chief in a photograph, and a working crew — it answers Dan's and Jayden's dress-up objection on the garment itself instead of in a doctrine document nobody at the station has read. Strongest on **EMT**, where the track word is a licensed/credentialed title in a way "Academy" is not, and on **Fire Inspector**, a working job title.
- **It operationalizes the wear law.** "In the track or verifiably entering it" is currently enforced by marketing restraint alone. A STUDENT variant gives the in-process buyer a shirt that is *theirs by rule*, and gives gift-buyers (the market's documented engine, Clothing Panel §6.2) a version they can buy without dressing the recipient in a credential — gift-safe by print, not by policy.
- **Search and shelf clarity.** Buyers and gift-buyers shop by status ("EMT student shirt" is a real query shape; the market gap in §6.4 is named in exactly those words). The plain track word wins the wearer's heart; the status word may win the *buyer's* search.
- **Honesty as brand.** A prep brand that prints the qualifier is making its founding promise (no borrowed standing) visible on its loudest surface. Alvarez's photograph test arguably gets *easier*: nobody in the photo is misread.

#### Cons (strongest form)

- **It demotes the wearer in the wearer's own peer room.** The panel's proud-to-wear engine is *becoming*: Academy/EMT/Firefighter name the destination season; STUDENT names the institutional status the wearer is working to leave (the exact reason AC-3 `RECRUIT` only SUPPORTs AC-1 — Expansion §1.3: "'Recruit' names a rank the wearer is working to leave"). A qualifier that is accurate can still be the word that makes the shirt stay in the drawer at the station, the CE class, the family barbecue — the rooms where the advertising and the pride both happen.
- **It collides with the nearest ruled precedent.** STUDENT is status-of-study wording on a garment. Kill #7 killed its siblings ("exam prep," "study hard") on the testimony of the exact audiences (C5, Sofia) this variant would be sold to. Adopting STUDENT without new seat evidence means overruling the panel's clearest wording verdict with no panel ever having been asked.
- **It mislabels part of its own lawful market.** The wear law includes *working* buyers in the same track (Priya, a working EMT, is EMT-1 crewneck's outright first buyer; working firefighters buy FF-1). A STUDENT-default track shirt tells those buyers the lead design is not for them, and creates a two-tier line (STUDENT / plain) in which the plain shirt becomes the "real one" — re-creating, inside our own catalog, the hierarchy the qualifier was meant to dissolve.
- **It taxes the system.** The chest system is Bc + one word at a ruled measure. `EMT STUDENT` / `FIREFIGHTER STUDENT` either shrinks the track word below its floor (the failure INS-1's stack exists to avoid), stacks a second line (changing the design Eric is being asked to approve), or moves STUDENT to a subordinate slot whose small size fails the ten-foot purpose it was added for. There is no free placement.
- **Planned-obsolescence optics.** A STUDENT shirt is a shirt with an expiration date, sold to the line's most price-disciplined audience (C7), by a brand whose EMT seat (N2, the retester) punishes anything that reads as the brand profiting from her in-between state. The graduation upsell ("now buy the real one") writes itself — and reads itself, in the group chat, without our help.

#### Interaction with the two governing laws

- **Wear law ("in or verifiably entering"):** STUDENT *supports* the law's honesty and *narrows* its market. It makes eligibility visible and gift-giving safe, but the law as converged (Expansion §5.2) deliberately counts **pursuit-with-evidence as a standing, not a costume** (Sofia: enrollment counts) — the current shirts already encode that ruling. Adding STUDENT re-litigates it toward "pursuit is a lesser standing that must be labeled," which is a *different law*, and should be recognized as such if Eric adopts it.
- **Proud-to-represent standard:** the test is whether someone wants to be seen as the kind of person who wears it. Every seat quote on file answers that for the destination word (Academy, EMT, the craft) and **no seat answers it for the status word** — the one direct analogue, AC-3 `RECRUIT`, scored as a supporting alternate, not a lead, for exactly this reason. STUDENT's proud-case is unproven; its risk case is documented.

#### The strongest objection each way (one line each, for the gate)

- **For:** *Without it, the brand's only defense against "you sold a credential shirt to someone who never earned it" is a policy page — Dan's verdict lands on the seller, and the seller is us.*
- **Against:** *Every audience that would wear it has already told us, in their own words, that they wear the craft and the season — not the status — and the one time the record tested a status word (RECRUIT) it demoted the design from lead to alternate.*

#### Options Eric could rule at §7 (none pre-selected)

1. **No STUDENT anywhere** — status quo; the doctrine (track word = pursuit, never credential) carries the claim-safety load, as the panels assumed.
2. **STUDENT as a subordinate line, EMT only** — the credential-title track gets the qualifier; Fire/Academy do not (Academy already reads as student; Firefighter is a job, not a license).
3. **STUDENT as an optional variant on EMT + FF track tees** — buyer chooses plain or STUDENT at the same price; the line sells both standings without defaulting either.
4. **STUDENT nowhere on chests, but as the class-channel word** — e.g., available inside AC-2's class-edition system, where the institution itself names the standing and the class supplies the words.
5. **Defer pending evidence** — seat the question in the next audience panel round (the five roles below are this lane's simulation of that round, not a substitute for it) and rule with the sample verdict in hand.

#### VOTE — recorded as positions, dissent preserved (simulated seats, one line each — internal QA only, never publishable as customer voice)

| Seat | Position | One line of reasoning |
|---|---|---|
| **Merch Manager** | **NO** (as a default on any track) | The one-word chest system and the sample/gate queue are built and priced around it; STUDENT adds a variant per track to solve a problem the wear-law doctrine already solves on paper. |
| **Design** | **NO** | There is no placement that survives the system: stacked it shrinks the track word below its floor, subordinated it is too small to do its stated job at ten feet — a qualifier you can't read is decoration. |
| **Sales & Marketing** | **YES — EMT first, as a variant (Option 3)** *(dissent)* | The market gap is literally named "student-identity designs," gift-buyers shop by status, and a same-price variant costs the plain shirt nothing — let the buyer, not the doctrine, pick the word. |
| **Customer & Community** | **NO** | In the rooms that matter the word reads as "not yet real": it hands the dress-up verdict to the wearer's peers, and our retester community will read a status-priced shelf as the brand selling their in-between. |
| **QA** | **NO** (on current evidence) | No seat was ever asked; the nearest ruled evidence (kill #7, AC-3's demotion) points one way, and a garment-word change reopens marks, contrast, and sample gates — QA cannot clear what has never been tested. |

**Tally: NO 4 — YES 1 (Sales & Marketing, variant-only, EMT-first). Dissent preserved in full above; the YES is conditional (optional variant, never a default, never a price difference) and does not concur with any chest redesign.**

**Deposit line for the backlog (coordinator to land):** `IDEA-6C-1 — "STUDENT" word on EMT/Fire track shirts. Eric-floated Oct 19, 2026; digested Lane 6C (forensic sweep) with panel record + 5-seat vote (NO 4 / YES-variant 1, dissent preserved). Verdict: NOT DECIDED — Eric's §7 gate. Owner: Merch Manager (custodian). Status: proposed. Gate: no design, sample, or listing work of any kind until Eric rules an option (1–5) at §7.`

---

### IDEA-6C-2 — Reserve the merch door before the gate lifts
**Deposit:** Add `/merch` to the placement/build record as a *held* route + held homepage door (the Kids Corner treatment: hold the door with the page), activating only on §7 approval + slate order. **Owner:** Platform & Ops + Merch Manager. **Status:** `proposed`. *(Companion to finding 6C-F04; the idea is the reservation mechanism, the finding is its absence.)*

### IDEA-6C-3 — Level-legend insert card for track packages
**Deposit:** A small printed card in Track Set / Rep Set boxes naming the level↔rule-color mapping (amber = I, steel/ember = II) and the wear-law sentence — turns the color code (6C-F11) from trivia into a taught system, and puts the per-track rep law in the buyer's hands at the unboxing. **Owner:** Design (card) · Merch Manager. **Status:** `proposed`.

### IDEA-6C-4 — Mustard as a sample-gated limited colorway
**Deposit:** If sample ②'s amber fidelity passes Eric's wear verdict, Mustard returns to §7 not as a standing colorway but as a named, limited academy-season drop — the chromatic ground earns its off-palette place by scarcity and season, or it stays sample-only. **Owner:** Merch Manager · Trend/Influencer Lane. **Status:** `proposed`. *(Frames, without deciding, the question 6C-F05 leaves open.)*

---

## Sign-off — Lane 6C

**Two-find completion confirmation:** every section above names (a) its TOP THING and (b) its WHY-IS-THIS-HERE ITEM, explicitly — §1 surface ✓ · §2 Core ✓ · §3 Academy ✓ · §4 EMT ✓ · §5 Firefighter ✓ · §6 Inspector ✓ · §7 Post-pass ✓ · §8 Held/beyond-apparel ✓ · §9 Pricing/packages ✓ · §10 Wording ✓ · §11 Colors ✓ · §12 Vendor ✓. No section's why-item is "none."

**Totals: S1 = 0 · S2 = 2 (6C-F01 crewneck price identity; 6C-F02 post-pass Inspector contrast sign-off) · S3 = 10 · S4 = 5.**

**What this lane did not do:** no fixes, no commits, no deploys, no vendor contact, no §7 decision taken or pre-taken. The STUDENT question is deposited, digested, and voted — **NOT DECIDED** — at Eric's gate, where it belongs.

*— Lane 6C, forensic sweep, Oct 19, 2026.*
