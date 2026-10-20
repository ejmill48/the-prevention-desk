# Audit Fix Sweep — Results — 2026-10-18

**Mandate:** close the Grand Consensus Audit's bake-resident findings in severity order, every fix
verified by the check that caught it. **Not in scope (untouched):** the 24 timed-citation drafts +
36 teasers (Eric's gates — no content, no display framing), TEI integration, Wave 2 integrations,
voucher inventory, Lemon Squeezy anything.
**Git:** HEAD 8f46638 → **1508e35** (4 sweep commits: 2c5ea8d tooling · ad9f4bf static+app ·
6f27878 webapp · 1508e35 audit records). Working tree clean.
**Pipeline:** `python3 ~/workspace/tmp-build/build_all.py` — **BUILD OK**: generators → site qa
ALL CHECKS PASSED (52 pages) → app tests **116/116** → bake (tier scrub fail-closed, passed) →
F3 vault + guard (**418 canaries clean**) → F1 guard → baked a11y (**aria-live 144**, floor 132) →
ZIPs fresh. **Webapp:** `next build` ✓ (63/63 pages), `eslint` clean, audits: TEI **77/77** ·
tutor **74/74** · voucher **22/22** · deletion **39/39** · retention **ALL GREEN**.

---

## 1 · L3-01 (S1) — tier bakes carried PLUS datasets in plaintext — FIXED + PROVEN

**Mechanism (F-08 pattern):** new `tier_scrub.py` (tmp-build + synced to
`hidden_files/build-tooling/`, cmp-verified), wired into `build_all.py`'s `bake()` per tier,
fail-closed: every dataset pattern must match exactly once and a post-scrub census must read 0,
or the build stops. (The fail-closed design proved itself on the first run: a wiring bug —
`open(_p,'w')` truncating before the read argument evaluated — stopped the build instantly
instead of shipping empty pages; wiring fixed, second pass green.)
**Tier invariant:** a tier's bytes carry only datasets at/below its tier — mirroring the app
vault's envelope split (TBANK sits in the MEMBER envelope, so member keeps TBANK for the
Member Sprint; visitor/member lose PLUS data; visitor also loses member data).

Scrubbed in **visitor + member**: CW/CW2 crosswords (inert `{"size":0,…}` stubs — the builders
run at load), RQ Racer set (`[]`), the WSBANK word-search IIFE (removed whole — it builds at
load), PLUS QOTD archive answers (`.live` contents emptied, wrapper kept so the lock note
renders), timed-bank.js → stub (visitor only). Scrubbed in **visitor only**: VQ, MQ, TQ
(per-key `{qs:[]}` stub), FC_DECKS (`{}`).

**Census on the baked views (Lane 3's own fragments):**

| dataset fragment | visitor | member | plus |
|---|---|---|---|
| CW grid row / CW2 head / RQ set / WSBANK | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | 1 / 1 / 1 / 1 |
| VQ / MQ / TQ (member sets) | 0 / 0 / 0 | 1 / 1 / 1 | 1 / 1 / 1 |
| FC_DECKS (flashcards.html) | 0 | 1 | 1 |
| TBANK stem (timed-bank.js) | 0 | 1 | 1 |
| archive `<b>Answer:` | 0 | 0 | 2 |

PLUS view intact: baked plus `timed-bank.js` is **byte-identical** to source (md5 match); all
datasets present. App bake: F3 guard clean (418 canaries), app archive answers 0 in plaintext.

**Play proof (jsdom, per tier, real clicks — ALL PASSED):** visitor games.html loads with zero
page errors and lock treatment present (14 lock elements) · member: Mini-Exam starts, Track
Game (tqStart F2) starts, Member Sprint starts from TBANK (4 option buttons rendered) · plus:
Word Search renders (8 words), crossword grids render, Lookup Racer starts on the real set,
Exam Sim starts.

## 2 · L3-02 (S3) — baked QOTD served exactly one day — FIXED (with one recorded deviation)

`qotd_pool.public_js_source()` now carries a **windowed day→item map (bake day −7…+30,
38 items)** computed from the canonical pool; `pdQotdFor` resolves pool → window → today →
undefined. Each windowed item is one the Desk itself publishes free, with its key, on its own
day — bounded exposure, same discipline as the one-day item; the full 390 keyed pool still
never ships (F-08). **Verified on the baked visitor engine:** 38 window keys; day +5 serves
its item; day +45 correctly undefined; day −7 serves; day +31/−8 undefined (unit run).
**Deviation, flagged for the Coordinator's re-check:** the window applies to the **static tier
bakes only**. The app bake keeps the F3-approved today-only shape (`include_window=False`),
because the F3 guard — a signed-off security remedy — hard-stops the build when pool stems
appear as plaintext in the app payload, and the app *has* the envelope discipline (the vault)
that the static tiers lack. Weakening the guard to fit the window was rejected. The app's
signed-in path serves every day from the decrypted pool; its signed-out QOTD is today's item
or the honest offline note, as before.

## 3 · Honesty / terms set — all FIXED + verified on the baked/SSR output

- **L8-1 (S2)** — `gen_certs.py accuracy_block()` gained an fi2 branch (on the CFI-branch
  precedent): the claim now scopes to the Exam System bank ("fully cited + verified") and
  states the timed bank's final-verification-pass state plainly. Citations themselves
  untouched (Eric's gate). Baked fi2.html verified: scoped text present, generic claim gone.
- **L8-4 (S2)** — static Kit disclosures now mirror the webapp's dormant-truth "Link
  disclosure" text verbatim in substance (fi2 plural / ff1 singular, each with its own
  non-affiliate tail). **Correction to the sweep plan:** the kit pages are NOT hand-maintained
  — `buy_gen.py` regenerates them; the fix lives in buy_gen.py (first hand-edit was correctly
  overwritten by the pipeline, which is how this surfaced). Both kits swept per adjudication
  A-3. Verified on baked output.
- **L11-2 = L13-006 (S2)** — both legal twins corrected identically in substance: the
  "cancelling simply stops the next renewal" sentence is replaced with "PLUS is a one-time
  purchase — there is no auto-renewal and no renewal to cancel; access simply runs to the
  end of the paid term." Verified: baked legal.html + live-boot SSR of /legal.
- **L13-005 (S3)** — success.html's member line reworded from the implied pass outcome to
  Desk Check pace language ("timed practice, weak-spot reports, and a pace you can check
  yourself against, all the way to exam day"). Verified baked.
- **L11L-1 (S2)** — the §(f) line ("**Licensed to you alone.** Your purchase is for one
  person's study — it lands in your account library for online study only. No downloads, no
  sharing, no shared logins. (Crew packs: one seat per person, as labeled.)") added at every
  named buy decision that lacked it: **home** (buy section), **cert pages** (buy section),
  **both Kits** (closing buy block), **profile PLUS upsell**. It already stood at /products,
  /legal, /one-pager, and library headers. Verified by live-boot SSR census on /, /cert/fi1,
  /kit/fi2, /kit/ff1, /products (profile's upsell renders behind auth; verified at source +
  typecheck/build).

## 4 · S3 register — dispositions (Results-file numbering)

| # | Finding | Disposition |
|---|---|---|
| 9 | L3-01 teasers in unscrubbed F2 bake | **EXCLUDED per scope** — teaser content/display untouched (Eric's gate). Note only. |
| 10 | L5-02 EMT sample/diagnostic 0/15 pediatric | **EXCLUDED** — Wave 2 re-draw owns samples. |
| 11 | **L3-02** one-day QOTD bake | **FIXED** — §2 above. |
| 12 | L11-1 voucher-bundle LS variant $259/Draft | **EXCLUDED** — sitting/LS step. Teed up there. |
| 13 | **L5-04** EMT Practicals "2026 update" | **FIXED** — both surfaces (gen_certs PRACTICALS + webapp Practicals.tsx) now read: the change is **July 1, 2024** (AEMT/Paramedic portfolio move); EMT verification "did not change… runs through approved programs, as the Registry has said it will continue to do." Verified baked + SSR; false string absent everywhere. |
| 14 | **L8-3** fi2-timed-012 pinpoint | **FIXED** — citation text only: "Group E — IBC §308.5.1." → **§305.2** in `timed-bank.js` (canonical source); key untouched (a=2/E). Pipeline propagated it: webapp `fi2-timed.json` item fi2-timed-012 now cites "2021 IBC §305.2", answerIndex still 2. fi2-022 and the sample-pack master hit NOT touched (not charged). |
| 15 | **L8-5** FI-II count conflation | **FIXED** — composition printed where the desk is described whole: fi2.html "How the Desk helps" and timed-test.html now state the desk's real shape — Exam System bank 50 + timed bank 50 = **100 FI-II questions in all**. `certs.ts bankSize: 50` deliberately KEPT: its consumers (system page, products blurb) describe the Exam System, whose bank IS 50 — verified against `lib/questions.ts` (`timedBank()` is the separate Exam Sim bank). Changing it would have printed a new falsehood. |
| 16 | **L9-1** certs.ts CFI pairing | **FIXED** — `qotdLabel: "NFPA CFI-I · NFPA 1030"` → **"NFPA CFI-I · NFPA 1031"**. The field has no current UI consumer in the webapp (verified by grep); the correction stands at the data layer, matching the static bake. |
| 17 | **L7-1** FI-I FICE 9th-ed. prose | **FIXED** — gen_certs fi1: facts chip "2021 IFC / IBC + IFSTA", "The exam" card names IFSTA FICE **9th edition**, Book-your-exam line lists all three printed references. Webapp certs.ts: IFSTA entry completed with "(9th ed.)" on FI-I **and** FI-II (identical string/fact — fixing one twin only would have been incoherent). Verified baked + SSR. |
| 18 | **L2-02** --flame-text 4.49998:1 | **FIXED** — token darkened to **#C1411E** in all three stylesheets (site/app/webapp) + the app's hardcoded `.tutor-tag` now uses `var(--flame-text)`. Recomputed with L2's own method: **4.73:1 on Paper** (AA pass with margin); white-on-token improves to 5.20:1. Verified in baked CSS. |
| 19 | **L2-03** hero-glow worst case | **FIXED** — glow alpha **.38 → .20** identically in all three stylesheets. Recomputed at the glow centre (base ≈ #B3271F): lede #FFE9D6 **4.63:1** (needs 4.5), accent #FFC46B **3.46:1** (needs 3.0, large) — both pass with margin; all real text positions were already passing and improve. Verified in baked CSS. |
| 20 | **L12-02** TEI order aria-live | **FIXED** — the order branch's `quiz-meta` status line in QuizEngine.tsx now carries `aria-live="polite"`, matching the multi-select branch (one attribute, as the lane prescribed). Webapp builds; TEI audit 77/77. |
| 21 | CP-6 / **L15-03** seat-assignment explainer | **FIXED** — explainer (roster → one name + one title per seat → own account → re-assign/re-title until activation → locked at activation → activation confirmation) added to static officers.html (Bureau bridge paragraph), webapp /officers Crew Readiness card, and short form on both one-pagers. The app departments page already carried the full mechanics (re-verified in the bake — no change needed there). Verified baked + SSR. |
| 22 | **L15-05** QuizEngine mid-run persistence | **VERIFIED — ABSENT; fix scoped, owner: Webapp Lead.** Code inspection is conclusive: QuizEngine.tsx/quizrun.ts contain no run-state save/restore (no pd_run keys, no resume path); the engine persists only RESULTS (pd_diag_/pd_lib_). No false promise is printed anywhere (nothing claims resume in the webapp). The fix is a state-management feature in the grading surface — not folded into this sweep; scoped as its own build item with the F-1 jsdom/boot proof standard. |
| 23 | **L15-06** Spanish support | **WAVED with reason** — CP-3 (bilingual glossary layer) is a chartered wave item with real resourcing, not an S fix; a token gesture would be worse than the honest absence. Judgment item for Eric/Coordinator; nothing built, nothing promised on any surface. |
| 24 | **L15-04** For Families door | **WAVED with reason** — the Corner copy is Eric-approved verbatim (any change re-opens his gate) and W5 is wave-2 by design, honestly unlinked. Not a copy defect this sweep may touch. |
| 25 | **L15-07–09** panel S4s | §5 below. |
| 26 | **L15-10** Fun flat 7.4 | **Judgment — no direct fix.** Recorded; its named drivers (MN-2, GEN2-1) survived trials and sit in the post-launch queue. |

Record-only S3-adjacent notes (verified, no action): **L1-1** (/api/grade 403-vs-401 label —
substance correct), **L3-03** (pause disclosure Exam-Sim-only matches every printed rule),
**L3-04** (site game runs restart clean — no promise broken), **L13-010** (signed-in footer-Join
hiding not exercisable on baked exports — live re-check item for the sitting).

## 5 · S4 register — dispositions

**Fixed:**
- **L7-2** — fi1 About: CFI-II prerequisite sentence now past-tense with the June 30, 2026
  closure (gen_certs). Verified baked.
- **L9-3** — teaser_registry.json: teaser-cfi-06 `citation` "NFPA 13" → **"NFPA 13R"** (both
  copies — tmp-build + build-tooling, cmp-identical). DISCLOSED as required: this is a
  registry-metadata correction only — the extractor had grabbed the note's contrast mention
  ("full NFPA 13 is the general standard"); the shipped item keys 13R and its own note says
  so. Teaser content and display framing untouched.
- **L6-02** — ff2 facts gain the "50-question bank" chip, mirroring ff1's "100-question bank".
  Verified baked.
- **L2-04** — picker.html h1 span: gradient-clipped text (amber-end 2.13:1) → solid #8C1D15.
- **L12-03** — QuizEngine diagnostics: the weakest-domain name stays open BY DESIGN (the
  diagnostic gate) while its blurred score is aria-hidden; AT users now hear the gate —
  a visually-hidden "(score hidden until you save the report)" note was added to that row
  (new `.vh` utility in globals.css). Label and value are aligned; the design intent stands.
- **L11-3(a)** — Refund Ops Runbook Step 2: "license/download activity" replaced with our
  own evidence (order record + `orders`/`entitlements`/`attempts`), with the reason printed:
  the Desk has no license keys or downloads. **(b) recorded only** (theoretical edge).
- **L13-007** — break-even prefix variants: the ruled line now reads character-verbatim as
  rendered text on all surfaces — static index.html, app pricing.html, **and webapp home**
  (the same seam found there during the sweep; "🚑 EMT students:" + "The subscription math: …").
- **L13-009** — crew per-seat prints normalized to the ruled two-decimal form on every
  surface: site products/officers/one-pager, app departments (×2) + app index, webapp
  products/officers/one-pager/home. $69.00 / $58.90 everywhere; the **$69 owner-upgrade
  product price never touched**.
- **L15-07** — static profile demo "Sign in" `href="#"` → `href="#note-signin"` (the note it
  reveals). One-token semantic fix; the lane's containment note is recorded, but the baked
  ZIPs circulate, so the cheap fix was taken.
- **L15-08** — BYOB running total **VERIFIED PRESENT**: ByobPicker's `.byob-bar`
  (role="status") renders "Selected: N · List: $X · Your price: $Y · You save: $Z" from the
  first pick (visible at 0 picks, live-updating). C7's ask is met on the webapp picker; the
  static buy page carries fixed tier cards whose price IS the total. No fix needed.
- **L15-09** — the horizontal-scroll chip row the lane code-traced **does not exist in
  current CSS** (both `.tabs` rules already `flex-wrap:wrap`). The hunt found the real gap:
  **files/app/styles.css had NO base `.tabs` rule at all** — the site's wrapping flex rule
  (+ `.tab` base/hover) was added, so Success sub-nav chips wrap in the app like everywhere
  else. Verified in the baked app stylesheet.

**Left, with reasons (per the lanes' own adjudications):**
- **L2-05** — Corner crisis resources stated in full on two pages: Eric-approved copy;
  redundancy in crisis information is defensible; restructuring re-opens his gate.
- **L2-06** — print brand footer via @page margin boxes renders only in Firefox; cosmetic,
  print-only; page content itself prints fully.
- **L13-008** — app library "What we guarantee is accuracy": the lane itself adjudicated it
  NOT a pass guarantee and consistent with the accuracy fix-it commitment. Accepted on record.
- **L4-03** — FF-I sample key skew (A5/B1/C5/D4): small-sample noise; the next sample draw /
  Wave 2 owns samples.

## 6 · Process — AUDIT-ARTIFACT-1

**DELETED** `~/workspace/tmp-build/webapp-mirror/` (2.2 MB, the stale Oct 17 01:20 one-off
export). Chosen over regeneration per adjudication A-1: the webapp's evidence is its source +
fresh sequential boots (this sweep booted it for the SSR census). **L15-01 is therefore
CLOSED.** Mirror-scoped lane items (L13-001…004, L2-01, L4-02, L5-03, L12-01, L15-01's
remainder) re-check if a mirror is ever regenerated, and at the live re-confirmation.

## 7 · Verification summary (the check that caught each fix, re-run)

- **L3 census** (Lane 3's fragments, baked views): §1 table — visitor 0 across all named
  datasets, member PLUS 0 / member sets intact, PLUS fully intact (+ md5 byte-identity).
- **L3 play probes** (jsdom, per-tier clicks): ALL PASSED (§1).
- **L3-02 engine proof**: unit run + baked-file run (38 keys, in-window serves, out-of-window
  undefined). Hosted path unchanged.
- **Text censuses on baked output**: 26/26 PASS (fi2 accuracy + composition, fi1 IFSTA ×3 +
  CFI-II tense, ff2 chip, EMT date ×2, legal, success, verbatim break-even, both kit
  disclosures, timed-bank §§, CP-6, per-seat ×3, profile fragment).
- **Webapp live-boot SSR census**: 17/18 PASS — the one "fail" is expected absence:
  `qotdLabel` has no UI consumer (data-layer fix, grep-verified). All §(f), legal, officers,
  one-pager, products, kit, cert, EMT checks render the corrected text.
- **Contrast (L2's method, recomputed)**: flame token 4.73:1 on Paper; glow-centre lede
  4.63:1 / accent 3.46:1 — all above AA with margin.
- **Pipelines**: build_all BUILD OK (qa, 116 app tests, F1/F3 guards, baked a11y 144);
  webapp build + lint clean; audits 77/74/22/39 + retention ALL GREEN; import_banks
  propagated §305.2 into fi2-timed.json with the key unchanged.
- **Hygiene**: pre-commit diff grep for key/secret patterns — clean (only demo form labels).

## 8 · Remaining opens, with owners

| Item | Owner / gate |
|---|---|
| 30 timed citations (24 drafted, 6 honestly null) — L8-2 | **Eric's accuracy pass** (untouched here, incl. display framing) |
| 36 cert-page teasers (NEW-3) — accuracy pass | **Eric's gate** (registry metadata typo L9-3 corrected + disclosed; no content/display change) |
| L15-02 TEI absence | Chartered TEI integration wave (judgment item; blocks L15 signature by design) |
| L15-05 webapp mid-run persistence — verified absent, fix scoped | **Webapp Lead** build queue (own item, F-1 proof standard) |
| L15-06 Spanish support (CP-3) | Judgment — Eric/Coordinator (chartered wave, resourcing call) |
| L15-04 For Families door (W5) | Wave 2 by design; Corner copy changes re-open Eric's gate |
| L15-10 Fun flat | Judgment record; drivers MN-2/GEN2-1 in the trial-backed queue |
| L2-05, L2-06, L13-008, L4-03 | Left with reasons (§5) — re-check at live re-confirmation |
| L13-010 footer-Join signed-in behavior | Live re-check item (sitting) |
| L11-1 voucher LS variant ($259/Draft → $229) | Sitting step (LS) |
| NVDA/VoiceOver human walk | Human-only; still owed before a 100/100 call |
| L3-02 app-shape deviation (§2) | **Coordinator re-check requested** — window withheld from the app payload on F3-guard precedence |

**Sweep verdict:** every bake-resident finding in scope is fixed and re-verified by its own
lane's method, waved with a recorded reason, or verified-and-scoped with a named owner.
Nothing in Eric's reserved gates was touched. The corrected bake is ready for the lanes'
re-check; the 100/100 call remains, as ruled, a live-deployment judgment.

---

## COORDINATOR RE-CHECK — L3-02 APP-SHAPE DEVIATION: ACCEPTED (Oct 18, 2026, ~12:38 AM PDT)

The deviation is accepted and closed. The app's today-only QOTD shape is the stricter posture, it is enforced by the signed-off F3 guard, and the app possesses the vault envelope the static tiers lack — uniformity is not a security property, and weakening a signed guard to achieve it was correctly rejected by the sweep. The static tiers' windowed map (38 items, −7…+30) is the bounded exposure their offline/archive behavior requires, and it carries no keys (F-08). L3-02 is closed on both shapes as designed. — Slappy, Coordinator/Manager
