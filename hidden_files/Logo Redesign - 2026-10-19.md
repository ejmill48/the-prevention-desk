# Logo Redesign — 2026-10-19

**Trigger (Eric's ruling, Oct 19, 2026, ~5:32 PM PDT, on seeing the live gate page):**
"We need to change the logo. It looks like a penis."
The shield-with-flame mark (Bc compact on the gate page) reads anatomically at a glance.
Eric is right; there is no defending the mark. The mark is retired as the brand's face
pending his pick from the candidate sheet. This record carries: Phase 0 interim +
deployment, the full surface census, the Phase 1 candidates, the Phase 2 cold-read
transcripts + panel votes, and the coordinator's recommendation.

**New standing rule born of this ruling — THE COLD-READ TEST:** every future mark or
major brand graphic gets a 2-second first-impression test with fresh seats who have
not seen the design discussion ("what do you see?"). Any anatomical, religious,
corporate-chain, or otherwise wrong read kills the candidate outright.

---

## PHASE 0 — INTERIM (complete, live)

Commit **`c03cfb0`** (explicit paths only: `webapp/proxy.ts`, `webapp/app/favicon.ico`).
Deployment **`dpl_EKqZqvS8gatEdBTtsi8q19oSi6nq`** — READY, production target,
alias-bound to the-prevention-desk.vercel.app; built from the lane3 snapshot with
exactly two files changed (all 315 manifest entries sha-verified against snapshot
bytes; the other 313 were byte-identical). Gate env untouched; prior deployments
(dpl_DFNY8GawDSq5rkZkzUi8k2rUgNA6 and earlier) remain READY as rollback.

Changes:
- **Gate holding page (`webapp/proxy.ts`):** the shield/flame `MARK_SVG` is removed.
  The page now carries a text-only **wordmark lockup**: "THE PREVENTION DESK" in
  Archivo 800, ink `#20262d`, letterspaced, over a 56px ember `#B3271E` rule —
  Signal Colors, `color-scheme: light` pinned as before. Gate logic, cookie,
  kill switch, exemptions: untouched.
- **Public favicon (`webapp/app/favicon.ico`):** the proxy matcher exempts
  favicon.ico, so the old Bc icon was the one brand asset served to the open
  internet. Replaced with an interim typographic favicon: ember rounded square,
  paper "PD" in Archivo 800 (ICO at 16/32/48).

**Live verification (Oct 19, 2026, ~5:36 PM PDT, curl against the real domain):**
- `https://thepreventiondesk.com/` → **401**, gate page contains **zero `<svg`**,
  no shield path signature (`M120 10 C157` absent), no flame fill (`#F7F4EE` absent),
  wordmark + lockup rule present.
- Holding line **byte-exact**: "Still in training &mdash; the Station opens soon."
  Tester line **byte-exact**: "If you were invited to test the site, enter the
  password you were given."
- `https://www.thepreventiondesk.com/` → 401, body byte-identical to apex.
- Wrong password POST `/api/gate` → **303 → /?e=1, no `pd_gate` cookie set.**
- `/favicon.ico` live bytes sha256 == the new interim favicon.
- `/.well-known/assetlinks.json` → 200 (exemption intact).
- (A headless-shell screenshot of the live URL rendered blank — a 401-body quirk of
  the shell; the byte-level proof above is the verification of record.)

**Scope note:** the gate page + favicon are the only *unauthenticated* public
surfaces. Everything else carrying the mark sits behind the gate (testers only)
and waits for Eric's pick — the rollout to those surfaces is a separate, single
pass once he chooses (see census).

---

## SURFACE CENSUS — every surface/asset carrying the shield/flame motif

### A. Brand masters — `files/brand/` (source of truth for all renders)
| Asset | Motif | Notes |
|---|---|---|
| logo-primary.svg/.png | shield + flame over open book (B-primary) | hero mark |
| logo-mark.svg/.png | shield + flame over open book | |
| logo-mark-simple.svg/.png | shield + flame (simple) | |
| logo-mark-mono.svg/.png | shield + flame, one-color | |
| logo-compact.svg/.png | **shield + flame + base lobes (Bc)** | the gate-page offender; header compact |
| logo-compact-mono-ink.svg/.png, logo-compact-mono-paper.svg/.png | Bc, one-color pair | |
| logo-seal.svg/.png | seal (C) built on the mark | |
| logo-horizontal.svg/.png, logo-horizontal-reversed.svg/.png | lockups incl. mark | |
| logo-mono-ink.svg/.png, logo-mono-paper.svg/.png | one-color pair (primary) | |
| favicon-16.png, favicon-32.png, favicon-48.png | Bc renders | **favicon-32 is the sitting's LS favicon-slot asset — must be re-cut from the chosen mark** |
| feature-graphic-1024x500.png | Play feature graphic, lockup carries Bc | re-render at rollout |
| redesign-2026-10-18/ (A/Ac/B/Bc × 16/32/32big/dark/mark/1c PNGs) | all shield-family renders (A-mark verified visually: shield+flame+book) | archive |
| Brand Kit.md | documents the marks | update at rollout |

### B. Live preview deployment (this deploy's snapshot)
| Surface | State |
|---|---|
| Gate holding page (proxy.ts) | **FIXED — wordmark lockup (Phase 0)** |
| webapp/app/favicon.ico | **FIXED — interim PD favicon (Phase 0)** |
| public/og-image.png (+ public/app/og-image.png) | B-primary social card; gated (401) — waits for pick |
| public/app/favicon.png | app-bake favicon (Bc render) — gated; waits for pick |

### C. Behind-gate product surfaces (wait for the chosen mark)
| Surface | Extent |
|---|---|
| Webapp headers | `webapp/components/Logo.tsx` (B-primary) + `LogoCompact.tsx` (Bc) — header brand on all webapp routes. (StationChip is the station glyph — NOT this motif; it is the seed of candidate C1.) |
| Static site `files/site/` | **all 66 HTML pages** carry the shield inline (generator header mark); `files/site/favicon.png` (800×800 Bc render); generator sources in `~/workspace/tmp-build/` embed it |
| App `files/app/` | shield inline in 20 files (19 HTML incl. index/library/profile/help/wellbeing + app.js); icon set: favicon.png, icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png, logo-mark.png (precached by sw.js) |

### D. External / stores
| Surface | State |
|---|---|
| Lemon Squeezy store | avatar is the default Gravatar (`has_custom_avatar: false`) — **no mark uploaded**; store name is text only. The sitting's favicon slot takes the chosen mark's 32×32. |
| Google Play | not yet packaged; feature graphic (A) + app icons (C) re-cut from the chosen mark at packaging |

### E. Merch — FLAG ONLY (§7 is Eric's; nothing touched)
17 SVG masters contain the shield signature, each with a 300dpi print PNG and
mockup JPGs: core-1-lockup (2), ac-1-academy (3), emt-1 (1), ff-1 (4), ins-1 (3),
post-pass-academy (1), post-pass-emt (1), post-pass-ff (1), post-pass-inspector (1).
(core-3-triad-back and ac-2-class-edition SVGs checked: they do NOT contain the
shield signature.) The Core-1 lockup design is built around the retired mark —
**the §7 packet's CORE-1 sheet needs Eric's direction once he picks.**

### F. Social pack — `files/social/`
profile-1080.png (avatar = B-primary mark, verified visually), cover-facebook-1640x924.png,
banner-youtube-2560x1440.png, launch-post-1080x1350.png — all built on the current
mark; re-render from the chosen mark at rollout. Nothing posted yet.

---

## PHASE 1 — CANDIDATES

Six marks, authored as SVG masters in `files/brand/redesign-2026-10-19/`
(color + one-color `-mono` variant each). Constraints applied: legible at 16px ·
works one-color · embroidery-safe geometry (no hairlines) · no NFPA/ICC/official
insignia, no Maltese cross · Signal Colors (ember `#B3271E` / ink `#22262A` /
paper `#F7F4EE`) · sized to coexist with the header system.

| # | Candidate | Direction |
|---|---|---|
| C1 | **The Station** (`c1-station.svg`) | Station house silhouette, arched bay door, round window — extends the Station chip Eric approved in the Cadet/Header build |
| C2 | **Ember Shard** (`c2-ember-shard.svg`) | Geometric flame — hard angles only, asymmetric, paper shard cut |
| C3 | **PD Monogram** (`c3-pd-monogram.svg`) | Typographic: Archivo 800 "PD" (P ink, D ember) over an ember rule |
| C4 | **Shield + Bay Door** (`c4-shield-baydoor.svg`) | Shield retained (continuity), flame replaced by an arched bay door + window |
| C5 | **The Lantern** (`c5-lantern.svg`) | Watch/prevention lantern, geometric, diamond glow window |
| C6 | **The Bay Door** (`c6-bay-door.svg`) | The Station's arched bay door as the whole mark — frame + panel slats |

## PHASE 2 — COLD-READ TEST (complete)

Method: six FRESH seats, none given any design discussion, brand name, or context.
Each saw six unlabeled renders (letters A–F) one at a time and answered: (1) first
thing it looks like (1–3 words) · (2) one sentence · (3) any body-part / religious /
famous-brand / embarrassing read? Letter map (not shown to seats):
**A = C4 Shield+Bay Door · B = C1 Station · C = C6 Bay Door · D = C2 Ember Shard ·
E = C5 Lantern · F = C3 PD Monogram.**

### Transcripts (verbatim, condensed to the three answers per seat)

**A — C4 Shield + Bay Door:** S1 "Red shield doorway — shield/badge shape with a
white arched door in the middle" · S2 "Red shield badge — a shield with a white
arched doorway in the middle" · S3 "Red shield — a shield crest with a white arched
doorway or vent inside it" · S4 "Red shield doorway" · S5 "Red shield badge — shield /
crest with an arched doorway in the middle" · S6 "Red shield badge — a shield or
crest with a white arched doorway in the middle." Q3: **No ×6.**
→ **6/6 intended read. SURVIVES.**

**B — C1 The Station:** S1 "Red barn house — simple barn or house icon with a white
arched doorway" · S2 "Red barn house — barn or house silhouette with a white arched
door" · S3 "Red barn house — simple barn or house icon with a round window and an
arched door" · S4 "Red barn house — barn or house icon with an arched door and a
round window" · S5 "Red barn house — barn / house silhouette with an arched doorway" ·
S6 "Red barn house — simple house or barn shape with an arched door." Q3: **No ×6.**
→ **6/6 read a house/barn with the door; nobody said "fire station."** Right object
family, rural tint. Not a kill-category read — **SURVIVES, with this read printed on
Eric's sheet so he sees it with open eyes.**

**C — C6 The Bay Door:** S1 "Arched red ladder — an arched window frame or a ladder
inside an arch" · S2 "Arched red ladder — an arched window frame or a ladder with
horizontal rungs" · S3 "Arched ladder — an arched window frame or doorway with ladder
rungs across it" · S4 "Arched ladder window — an arched window frame or a ladder with
horizontal rungs" · S5 "Arched ladder window — an arched window frame / ladder with
horizontal rungs" · S6 "Arched red ladder — an arched window frame with ladder rungs
across it." Q3: No ×6.
→ **KILLED — unanimous wrong read.** Six of six fresh viewers identified a different
object than the mark's entire concept; not one saw a door. Recorded under the
cold-read rule ("otherwise wrong read kills outright").

**D — C2 Ember Shard:** S1 "Red flame shape — stylized flame or fire icon with a
white diamond in the center" · S2 "Red flame — a fire flame with a white flame shape
inside it" · S3 "Red flame — stylized flame or fire symbol with a white diamond in
the middle" · S4 "Red flame — a stylized flame, a fire symbol" · S5 "Red flame —
flame shape with a white diamond in the center" · S6 "Red flame — a stylized flame
or fire teardrop." Q3: **No ×6** — critically, **zero anatomical reads**: the
hard-angled geometry does not reproduce the retired mark's problem.
→ **6/6 intended read. SURVIVES.**

**E — C5 The Lantern:** S1 "Red lantern — old-fashioned lantern/lamp with a handle on
top and a diamond in the window" · S2 "Red lantern — old camping or railroad lantern" ·
S3 "Red lantern — old lantern or oil lamp with a handle on top and a diamond in its
window" · S4 "Red lantern — old-fashioned lantern with a diamond in its center panel" ·
S5 "Red lantern — old-fashioned lantern / lamp with a handle on top" · S6 "Red
lantern — camping lantern or old oil lantern with a diamond in its window."
Q3: **No ×6.** → **6/6 intended read. SURVIVES.**

**F — C3 PD Monogram:** S1 "Letters PD — plain initials/monogram logo" · S2 "Letters
PD — plain initial letters as a text logo" **+ Q3: "Yes — 'PD' as shorthand for
Police Department"** · S3 "Letters PD — black P and a red D over a red underline" ·
S4 "Letters PD — initials/monogram logo" · S5 "Letters PD — plain initial letters, a
P in black and a D in red, underlined" · S6 "Letters PD — plain initials in a text
logo, underlined in red." Q3: No ×5, **Yes ×1 (police)**.
→ **KILLED — wrong-organization read.** One fresh seat spontaneously read the mark
as Police Department, and the collision is structural, not idiosyncratic: PD is the
universal public-safety abbreviation for police, and this brand sells to the fire
service. At favicon/app-icon sizes the monogram stands alone, so the full-name
lockup cannot rescue it. Recorded under the cold-read rule.

### Cold-read summary
| Candidate | Read | Verdict |
|---|---|---|
| C4 Shield + Bay Door | shield + doorway, 6/6 | SURVIVES |
| C1 The Station | barn/house + door, 6/6 | SURVIVES (barn read disclosed) |
| C2 Ember Shard | flame, 6/6, zero wrong reads | SURVIVES |
| C5 The Lantern | lantern, 6/6 | SURVIVES |
| C6 The Bay Door | ladder/window, 6/6 | **KILLED** |
| C3 PD Monogram | letters; 1× Police Department | **KILLED** |

## PANEL VOTE (survivors) — complete

Four seats (Design · Brand · Sales & Marketing · Customer), each scoring
Fit / Distinctiveness / 16px / Merch / Trust on 1–10. **Every seat ranked the
Shield + Bay Door 1st and named it their single pick — unanimous.**

| Candidate | Design | Brand | Sales | Customer | Rank spread |
|---|---|---|---|---|---|
| **C4 Shield + Bay Door** | 40 (1st) | 40 (1st) | 38 (1st) | 38 (1st) | **1st ×4** |
| C2 Ember Shard | 32 (2nd) | 32 (3rd) | 37 (2nd) | 39 (2nd) | 2nd ×3, 3rd ×1 |
| C5 The Lantern | 25 (3rd) | 30 (2nd) | 27 (4th) | 27 (3rd) | 2nd–4th |
| C1 The Station | 25 (4th) | 28 (4th) | 31 (3rd) | 27 (4th) | 3rd–4th |

**Dissents and conditions, preserved:**
- **Design:** the Bay-Door-alone kill was correct, and "B [the Station] should not
  have survived the first-impression round at all — a mark that 6/6 people read as
  a barn/house is not a runner-up, it's eliminated." Condition on the pick: **a
  simplified 16px/favicon variant (shield + arch, slats and window removed)** is
  required before lock. Also warns against D: "you'll trade ownable
  prevention/inspector/EMT trust for the category's most generic suppression symbol."
- **Brand:** A wins on trust/practicality, not ownability — "E [the Lantern] is the
  braver, more distinctive idea"; recommends **retaining the lantern as a secondary
  brand motif** (community / tutor / editorial). A's equity depends on system
  discipline: "always keep the bay door inside it, never degrade to a plain shield."
- **Sales:** A "wins on closing trust, not on standout" — concerned it blends into
  insurer/security/department shields in real search and app results, because the
  door detail is invisible at 16–32px; requires **testing A locked up with the full
  wordmark in a real search thumbnail** before final lock.
- **Customer:** A "wins by being safe… you are trading real distinctiveness and merch
  cool for credibility. D beats A handily on wearability with the firefighter/EMT
  crowd." Would wear A; trusts A with money most ("looks like it belongs on a
  certificate"); on the Station: "It's a barn. It's a Monopoly house."

## COORDINATOR'S RECOMMENDATION

**Adopt C4 — the Shield + Bay Door** (`files/brand/redesign-2026-10-19/c4-shield-baydoor.svg`),
with the panel's two conditions adopted as production requirements:
(1) cut a simplified small-size variant (shield + arch only) for favicon/16px duty;
(2) the mark always travels with the full "The Prevention Desk" wordmark at
discovery surfaces. It is the only candidate that read perfectly cold (6/6), was
picked by all four seats, serves all three audiences (FF / EMT / Inspector) at once,
keeps continuity with the shield equity the brand already has, and is the most
merch- and embroidery-native shape in the set. The Ember Shard is the credible
runner-up if Eric wants energy over authority; the Lantern is worth keeping in the
drawer as a secondary motif per the Brand seat.

**Deliverable for Eric:** `files/Logo Candidate Sheet - 2026-10-19.html`
(single file, 93,665 bytes, phone-verified render) — survivors at large + 32px +
16px + one-color, cold-read results, seat scores, the two kills with reasons, the
recommendation, and every material dissent.

**STOP POINT (held):** no rollout of any candidate onto any surface until Eric
picks. Phase 0's interim wordmark + PD favicon hold. On his pick, one rollout pass
covers census sections B–F (headers ×3 surfaces, icons, OG card, social renders,
brand masters, favicon set incl. the LS 32×32 slot), and the §7 merch packet's
CORE-1 sheet returns to Eric for direction.

---

# LOGO ROLLOUT — C4 ONTO EVERY SURFACE (Oct 19, 2026, evening)

*Rollout coordinator's record, appended the same day. Eric's pick (C4 — Shield + Bay Door) and the panel's two adoption conditions governed: (1) the simplified favicon cut = shield + arch, no slats; (2) C4 always paired with the full wordmark at discovery sizes. State at the end of this record: **READY-TO-DEPLOY** — the consolidated redeploy carries it; nothing in this rollout deployed alone; gate env untouched.*

## 1. Final master set (files/brand/)
All masters re-cut from the adopted candidate geometry (`redesign-2026-10-19/c4-shield-baydoor.svg`): ember shield `#B3271E`, paper window + bay door, three ember door slats. SVG + PNG (800px) each unless noted:
- **Full cut:** `logo-primary` (alias `logo-mark`), `logo-mono-ink`, `logo-mono-paper`, `logo-mark-mono` (alias of mono-ink).
- **Simplified small-size cut** (shield + bolded arch only — no window, no slats; optical sizing: glyph scaled ×1.11 in its box, door taller/narrower than the full cut's): `logo-compact` (alias `logo-mark-simple`), `logo-compact-mono-ink`, `logo-compact-mono-paper`.
- **Lockups:** `logo-horizontal` + `logo-horizontal-reversed` (1400px PNG), **`logo-stacked` + `logo-stacked-reversed` (NEW)** — mark over wordmark over tagline, for square placements.
- **Seal:** `logo-seal` rebuilt — the ember ring now carries C4 (the retired flame-over-book roundel is gone from the master; it survives only in the archive).
- **Favicons:** `favicon-16/32/48.png` — all three are the simplified cut. **favicon-32 is the Lemon Squeezy slot asset** (sitting checklist carries the line, §4 below).
- **Cards:** OG card re-composed with C4 (`files/site/og-image.png` = `files/app/og-image.png` = `webapp/public/og-image.png`, 1200×630); Play feature graphic re-cut (`feature-graphic-1024x500.png`).

## 2. The simplified cut — cold-read (the standing test, applied to the new variant)
Round 1 (3 fresh seats, 2-second rule, pixel-true renders on the gate's steel ground): **FAILED at both sizes.** 16px — "red tooth — yes, anatomical: a molar tooth" / "red doorway" / "red blob". 32px — "red shield with a white door" / "location pin" / "red tooth — a molar with a filling". Two anatomical reads = kill under the rule, no discretion exercised. The cut went back to design the same hour.
Revision (v2): glyph scaled up in its tile (×1.11), door made taller and narrower (apex y84, base y204) so the pale shape reads as a doorway, not a filling. Round 2 (3 NEW fresh seats, same protocol): Round 2 (3 NEW fresh seats, same protocol, v2 renders): **PASSED — zero killer reads at either size.** 16px: "red doorway" / "blurry red blob" / "pixel game block (Minecraft/Lego)"; Q3 No ×3 — no anatomical, religious, or corporate read from any seat. 32px: "red shield with a white door" / "red location pin" / "shield with tombstone/doorway"; Q3 No ×3. Disclosed residues (recorded, not hidden): 16px legibility is soft (1 of 3 seats read the object crisply; the other two read an unidentifiable red block — illegibility, not a wrong object); at 32px one seat read the silhouette as a location pin and one read the arch interior as a tombstone shape — both seats answered Q3 No. The v2 cut is the cut that ships: glyph scaled ×1.11 in its tile, door apex y84 / base y204, geometry identical across the brand masters, LogoCompact, the generator LOGO_C strings, and every favicon/icon render.

## 3. Per-surface rollout
- **Gate page** (`webapp/proxy.ts`): interim text-only lockup → C4 lockup (full-cut mark at 64px over the unchanged wordmark + ember rule). **Holding copy byte-unchanged** (git diff on proxy.ts shows only the lockup lines added; both verbatim lines confirmed present). Rendered capture verified locally (gate 401, mark + wordmark + both lines + form).
- **Webapp components:** `Logo.tsx` = full C4; `LogoCompact.tsx` = simplified cut; `DeskMarks.tsx` ShieldMark interior flame → bay-door arch (earned-state logic untouched).
- **Static site:** every HTML page in the current tree (66 at the redesign census; **75 at recheck** — concurrent lanes added game pages mid-rollout and the transform covered them all) + `retention.js` via one scripted transform driven from the masters (52px header blocks → full C4 ×93 estate-wide incl. app; 40px blocks → simplified cut ×69) AND the generator sources updated so regeneration cannot revert it: `tmp-build/gen_certs.py`, `buy_gen.py`, `build_pack.py`, `gen_qotd.py` (LOGO/LOGO_C strings; synced copies in `hidden_files/build-tooling/`). Transform incident, owned: the first pass flattened the string-concatenated earned/unearned shield logic in `app.js`/`retention.js`; caught on inspection, both templates hand-restored with the door interior and the earned logic intact; `node --check` clean on both; app tests 142/142 after the repair.
- **Site assets:** `favicon.png` (800, simplified), `icon-192/512` (simplified), `og-image.png` (new card).
- **App:** every HTML file in the current tree (20 at census; **22 at recheck**, same concurrent-lane growth) + `app.js` transformed as above; `favicon.png` (800, simplified), `icon-192/512` (simplified), `icon-maskable-512` + `apple-touch-icon` (paper ground, simplified, same padding proportions as the retired art), `logo-mark.png` (800, full cut), `og-image.png` (new card). The deploy snapshot's app-bake favicon + OG card refresh from these sources at the consolidated redeploy.
- **Webapp favicon:** `webapp/app/favicon.ico` re-cut — ICO 16/32/48, all simplified cut (replaces the interim typographic PD placeholder). The ICO's frames are the brand favicon PNGs embedded byte-identical (PNG-payload frames; the recheck caught a first build whose frames were a downscale of the 800px render — same glyph, different pixels — and it was rebuilt). Note on sets: the static site's icon set has always been favicon.png + icon-192/512 + OG (its manifest references no maskable icon); the full six-piece set (maskable, apple-touch, logo-mark) lives in the app only — both sets are complete and re-cut, matching the redesign census.
- **Social pack** (`files/social/images/`, re-cut in place, same layouts/copy): `profile-1080.png` (C4 full on paper), `cover-facebook-1640x924.png` + `banner-youtube-2560x1440.png` (C4 lockup on ink), `launch-post-1080x1350.png` (C4 full). **Nothing was posted; nothing posts without Eric's separate approval.** One flag: the two banners carry the older subline "BUILT BY AN INSPECTOR. BACKED BY THE CODE." — preserved verbatim in the re-cut because the rollout changes the mark, not approved copy; the standing trust-close line is the plural "Built by professionals." — Eric/Brand call whether the banners' subline updates before any posting.
- **Brand docs:** `files/brand/Brand Kit.md` "The mark" section and `files/Brand Playbook.md` brand-system section now name **C4 primary** with the simplified cut, the wordmark-pairing rule, and the never-a-plain-shield rule; the B system is recorded as retired (archive + this record). History was not rewritten — the redesign sections above stand.

## 4. Sitting checklist line (also added to files/Launch Sitting Checklist.md, step 4)
"**LS STORE BRAND ASSETS — at the flip (Logo Rollout, added Oct 19, 2026):** upload the store avatar `files/brand/logo-primary.png` (C4 full mark) and set the LS favicon slot (32×32) to `files/brand/favicon-32.png` — **that asset is the C4 simplified cut (shield + arch, no slats)**, per the logo panel's adoption conditions. Both assets are final in the brand folder; no design work remains at the sitting. Nothing is uploaded before the sitting — the store carries no mark until this step."

## 5. NOT touched (by design)
- **Merch masters — §7 is Eric's.** The 17 SVGs in `files/brand/merch/` still carry the retired mark (incl. CORE-1, which is built around it). Untouched by this rollout; they wait for Eric's §7 direction, now including the CORE-1 post-logo call.
- **LS store avatar/favicon:** no mark uploaded (store still shows its default); both land at the launch sitting per §4.

## 6. Proof
- Pipeline (`build_all.py`): every generation step green with the C4 generators; stops at site QA on **exactly the same 5 buy.html #item-* anchors as the pre-rollout baseline run** (#item-ff1-guide, #item-fi1-guide, #item-emt-guide, #item-guides-bundle, #item-plus — the IA/Doors lane's open item, owned by the consolidated-redeploy prep; zero new problems, zero logo involvement).
- App tests: **142/142**. Webapp: `next build` green; eslint clean on every file this rollout touched (full-project eslint still exits 1 on 16 pre-existing errors in other lanes' files — a Fix-the-Work harness scratch dir + TgFixWork.tsx; none in rollout files).
- Rendered captures (coordinator): gate page (C4 lockup, holding copy intact), static header (simplified cut at phone width), app header (full C4 lockup).
- **Independent recheck (different agent, read-only, rendered captures included):** Claim 1 retired motif = 0 in scope — **CONFIRMED** (unscoped census: signatures survive only in `files/brand/merch/` + `hidden_files/` records — the flagged/legitimate locations). Claim 2 C4 on every surface — **CONFIRMED** (100% presence; counts grew to 75 site / 22 app pages; proxy.ts diff = exactly 2 insertions, 0 deletions, holding lines byte-exact). Claim 3 assets — **PARTIALLY REFUTED, both points resolved**: (a) ICO frames initially differed pixel-wise from the brand favicons (render-pipeline difference) → ICO rebuilt with byte-identical frames, verified by parse-back; (b) the brief over-claimed site icon files that never existed in `files/site` (maskable/apple-touch/logo-mark are app-only at HEAD and at census) — no asset is missing. OG cards identical ×3 (md5 `83205a0c…`), social sizes exact — confirmed. Claim 4 rendered captures — **CONFIRMED** (gate 401 with C4 + both holding lines; headers ×3 surfaces show C4; favicon at 32px renders shield + solid paper arch, no slats; the recheck built an unmodified webapp copy outside the tree because `webapp/.next` held dev artifacts at recheck time — the consolidated redeploy rebuilds production regardless). Claim 5 docs + scope — **CONFIRMED** (Kit + Playbook name C4 primary; checklist line present; `git status` on merch = clean; all 14 masters + feature graphic verified).
- Commits (explicit paths only): `d8f9077` webapp (gate lockup, Logo/LogoCompact, favicon.ico, OG) · `c0740f7` brand masters + docs + social + tooling copies · `a26619a` static site + app surfaces (84 files). The C4 changes inside `files/app/app.js`, `files/site/retention.js`, and `webapp/components/DeskMarks.tsx` were committed by the Desk Marks lane's own commits (their staged class-rename work shared those files; verified in HEAD: v2 door present ×3, files clean). Four hub-lane in-flight files (`files/site/profile.html`, `files/app/profile.html`, `files/app/library.html`, `files/site/hiring-road.html`) carry their C4 swaps in the worktree for that lane's commit — the recheck's census ran on the worktree, where presence is 100%. **End state: READY-TO-DEPLOY.**
