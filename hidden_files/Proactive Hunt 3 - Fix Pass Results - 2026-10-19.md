# Proactive Hunt 3 — Fix Pass Results — 2026-10-19

Fix pass for the thirteen findings of `Proactive Hunt 3 - 2026-10-19.md`
(H3-01…H3-13). Per Eric's correction rule, every finding is cured at its
source and self-proven here; **closure waits on the independent recheck
(separate dispatch)** — this record claims "fixed, pending recheck,"
never "closed."

**Baseline:** HEAD at pass start `d134c2d`; HEAD moved during the pass
(another lane committed `7c122b7`); this pass stages by explicit path
only. Baselines taken before editing: Codie span md5s (site/index.html,
site/fi1.html, app/index.html `a4789a16…` · webapp landing `c9d3eeed…` ·
webapp cert page `22740b39…` · email file `fd453dce…`) and tmp-build ↔
build-tooling mirror cmp (all five files in sync).

**Note on the hunt record itself:** the committed hunt record file is
truncated on disk (ends mid-Territory-2); H3-01…H3-03 evidence is in the
file, H3-04…H3-13 evidence was re-derived against the tree during this
pass (each derivation is stated under its finding below).

---

## H3-01 (S2) — the app's Question of the Day is now the Desk's question. FIXED, pending recheck.

**Cure.** The hardcoded 5-question rotation is deleted as a source, not
replaced:
- `files/app/data.js`: the `const QOTD=[…]` literal is gone; a tombstone
  comment names the retirement (Oct 19, 2026) and the canonical sources.
- `files/app/app.js` `renderQOTD`: the false "same rotation as the
  website" comment is gone. The card renders `pdQotdToday()` (canonical
  engine) or a day-checked `PD_QOTD_WINDOW` entry; when neither exists
  it renders the honest degrade in the static engine's own words:
  "Today's question is on the website — this device could not load it
  offline." No third source, no stale day.
- `files/app/vault.js` `refreshToday`: the `QOTD_POOL` early-return that
  froze the first-rendered question for the whole visit is deleted. The
  function now repaints whenever the canonical pick exists (baked today
  or unlocked pool), fetches only when it doesn't, and keeps the
  answered-card repaint guard. Header comment's rotation mention cured.
- `files/app/tutor.js`: see H3-03 (same pass).
- `files/app/checks.js`: QOTD removed from the three demo-set checks
  (the rotation is nobody's demo set; QOTD is the canonical pool pick).
- `vault_bake.mjs` (tmp-build + mirror, cmp-verified): the redact probe
  that ASSERTED the rotation (`QOTD !== 5` = refuse) now asserts its
  ABSENCE (`typeof QOTD === "undefined" ? 0 : …`, refuse if ≠ 0) and
  refuses the bake unless the canonical engine served a question for
  the bake day (`todayStem` non-null).

**Tests (new, `files/app/tests/run-tests.mjs` H3 section).** Same-day
same-question agreement across the app engine, the site engine, and an
independent formula at seven simulated days · bake-day render shape
(canonical question on the card, rotation stem absent) · unlocked-pool
render shape · stale-bake render shape (honest degrade, no stem) ·
rotation-absence report over data.js. The sandbox loader now extracts
`QOTD` under a `typeof` guard so the suite survives the deletion.

**Proof.** App suite **141/141**. Mutation run (new tests + checks
against a HEAD worktree, pre-fix sources): the rotation-absence and
honest-degrade tests **fail** there, as does the H3-02 flip test — the
tests bite the defect they were written for. Baked app ZIP census:
`const QOTD` absent, tombstone present, `PD_QOTD_TODAY` present,
rotation stems **0**. Exact rotation stems = **0** across app sources
(the test file carries them only as a blocklist fixture; two rationale
lines in legitimate dataset items share a substring with one stem —
they are explanations, not the rotation).

## H3-02 (S3) — one clock law for the streak, all three surfaces. FIXED, pending recheck.

**Cure.** The streak day is now the UTC epoch day — the question's day —
everywhere:
- App (`files/app/app.js`): `PDDesk.utcDay()` added (the Desk-day of an
  instant = `floor(ms/86400000)`, formatted by the existing UTC-pinned
  `dayStr`). `PDStreak.touch()` advances on `utcDay()`; the stored
  `last` is now the UTC day key itself (the `toDateString()` round-trip
  is deleted — its comment's contract, "verbatim … never re-derived
  from local getters," is kept and now actually true of the value).
  Legacy stored values (`Date#toDateString` strings) are normalized by
  the new `PDStreak.dayKey()` at read time, so an existing streak
  survives the change. `files/app/index.html`'s mission check compares
  through `dayKey()`/`utcDay()` (its other local-day uses serve the
  drill/flashcard features — out of this finding's scope, untouched).
- Static (`tmp-build/qotd_pool.py` → both `qotd-pool.js` copies,
  regenerated): `pdStreakTouch` advances on
  `pdDayStr(floor(Date.now()/86400000))`; `pdRenderQOTD`'s answered /
  yesterday checks key to the same UTC day (yesterday = day − 1).
  `pdLocalDay` remains defined but no streak path calls it.
- Webapp (`components/QotdWidget.tsx`): `dayStr` now formats the UTC
  epoch day (`floor(ms/86400000)` → ISO date) instead of the
  device-local `en-CA` date. `lib/retention.ts` already parsed these
  keys as UTC — producer and consumer now agree; the flip-instant
  expression was equivalence-checked against `pdDayStr(20747)`.

**Proof.** New app test simulates the flip in `TZ=America/Los_Angeles`
through the real `PDStreak.touch` at the three hunt instants (Oct 20
01:30 UTC → started/1 · Oct 20 15:00 UTC → already/1 · Oct 21 00:31 UTC
→ continued/2) — **passes post-fix, fails pre-fix** (mutation run).
Static engine simulated directly at the same instants: stores
`last: 2026-10-20`, streak 1 → 1 → 2. The RD-4 battery's seeds still use
legacy `toDateString` values deliberately (they now prove the `dayKey`
migration); its stored-`last` assertions pin the new ISO-UTC contract.

## H3-03 (S3) — tutor offline fallback can no longer serve a stale day. FIXED, pending recheck.

**Cure.** `files/app/tutor.js` `todayItem()`: both unguarded branches
deleted — the `PD_QOTD_TODAY` last-resort (no day check) and the
rotation branch. A baked item is returned only when its `.day` equals
today; otherwise the tutor gets `null` and says so honestly
(`renderQotd`'s null path: it never invents a question).

## H3-04 (S3) — FF-II's AccuracyProof names its edition basis. FIXED, pending recheck.

**Derivation (from the bank's provenance, nothing invented).** The FF-II
bank's own header reads "Exam basis: NFPA 1010 (2024), Chapter 7"; its
items cite NFPA 1010 §7.1/§7.2/§7.3; `gen_certs.py`'s facts for ff2
already print "NFPA 1010 (2024) · Chapter 7 JPRs …". The one thing
missing was the evidence line itself.

**Cure.** `tmp-build/gen_certs.py` (+ mirror): `ACCURACY_EVIDENCE['ff2']`
= "This bank is written to NFPA 1010 (2024), Chapter 7 — the Firefighter
II job performance requirements." `webapp/components/AccuracyProof.tsx`:
a `"ff2"` evidence kind carrying the identical line, wired into
`evidenceForCert`. **Deviation from the hunt's "mirror the FI-I
treatment":** the FI-I *card variant* (edition-named headline + Delta
Brief pointer) exists because Exam 66 lists in two code years — a
candidate-facing fork FF-II doesn't have (and its 2024 listing is
unverified, ET-1). FF-II is cured at the evidence-line level on both
surfaces, which is what the finding's text requires ("names its
edition"); the headline stays the shared generic form. No competitor
sentence was added — ff1's is FF-I-specific and unverified for FF-II.

**Proof.** Regenerated `files/site/ff2.html` carries the line (×1);
webapp prerender `cert/ff2.html` carries it (×1).

## H3-05 (S4) — stale EMT evidence gate removed (webapp). FIXED, pending recheck.

**Cure.** `AccuracyProof.tsx`: the header's "EMT's evidence line is
GATED … until Eric approves EMT Assembly A" block is replaced with the
gate-event record (Assembly A adopted with the full Desk Packet,
Oct 17, 2026; the static twin carried the line live from that date; the
gate comment was the only stale artifact). The EMT line itself is now
wired: `evidenceForCert("emt") → "emt"`, text = Proof Plan §3C verbatim
(the same string `gen_certs.py` renders statically). Checked and left:
`webapp/lib/types.ts`'s "emt-line" comment documents the product
launch-gate *mechanism* (a different gate — products, not the evidence
line); `webapp/lib/products.ts` already recorded the Assembly A gate as
opened. Post-fix census: no "until Eric approves" gate text remains in
webapp sources.

**Proof.** Webapp prerender `cert/emt.html` carries the EMT evidence
line (×1); build + lint green.

## H3-06 (S4) — AHA citation pinned to (2025) on emt.html. FIXED, pending recheck.

**Cure.** `tmp-build/autopsy_sample.py` (+ mirror): the EMT autopsy
entry's citation is now "AHA Guidelines (2025) — Acute coronary
syndromes." — the bank's own pinned form (verified in the EMT bank's
sample items). Historical records that quote the old string (the
verify-packet `.src/data.json`, the Review Checklist) are dated
artifacts and were left as written.

**Proof.** Regenerated `files/site/emt.html`: pinned form ×2 (sample
item + autopsy), unpinned form ×0.

## H3-07 (S3) + H3-08 (S4) + H3-10 (S4) — Email 2. FIXED, pending recheck.

`files/Email Welcome Sequence.md`:
- H3-07: the PLUS line now reads "the 50-question Exam Sim — Fire
  Inspector II, at real Exam 67 pace —" (the UO-1 scoping form).
- H3-08: the bundle lines name their titles — "both Guides together
  (Fire Inspector I + Fire Inspector II)" · "both Exam Systems (Fire
  Inspector I + Fire Inspector II)".
- H3-10: `[SAMPLE PACK DOWNLOAD LINK]` is gone; the placeholder is now
  `[SAMPLE PACK ACCOUNT LIBRARY LINK]` with the delivery law stated
  (samples live in the account library, studied online, nothing to
  download).
Post-fix census on the file: unscoped "the 50-question Exam Sim,"
pattern = 0; download-link placeholder = 0. Codie span md5 unchanged
(`fd453dce…`).

## H3-09 (S2) — Welcome Email 4's credential framing is current. FIXED, pending recheck.

**Cure (fact-only, minimal diff, voice preserved).** Email 4's framing
paragraph now presents CFI-I as **closed to new applicants June 30,
2026** and names the successor — "the NFPA Certified Fire Inspector
(CFI), built on NFPA 1030" — with existing holders' keep-and-recertify
status stated; the ladder line now runs "**ICC Fire Inspector I → ICC
Fire Inspector II · NFPA Certified Fire Inspector (CFI) → CFPS or
plan-review credentials**". This matches the explainer the email links
(`nfpa-cfi.html`, which already teaches the 2026 transition). No other
email copy was touched; **the sequence as a whole still awaits Eric's
final approval — this cure changes facts inside the draft, nothing
about its approval state.**

## H3-11 (S3) + H3-12 (S4) + H3-13 (S4) — Android Readiness Pack. FIXED, pending recheck.

`files/Android Readiness Pack - 2026-10-18.md`:
- H3-11: §2.2's features line now reads "A timed Exam Sim that behaves
  like the real thing — 50 questions, Fire Inspector II, at real Exam
  67 pace…"; the short description's PLUS sentence carries the same
  scope. Post-fix census: "Timed Exam Sims" = 0; unscoped PLUS/Sim
  pattern = 0.
- H3-12: Flag F-4 rewritten to its cured state (closed Oct 18, 2026,
  `5664855`: the web deletion path is live on both Legal twins, static
  `legal.html` + webapp `/legal`, byte-identical, finder-verified; the
  pack's old "zero mentions of deletion" sentence is quoted only as
  history). G-8's row, §2.6's deletion bullet, and §2.1's privacy-row
  note are cured to match. Remaining truth preserved: the sitting's
  production deletion proof is still a hard-gate item.
- H3-13: §2.6's "No upload surface exists anywhere in the app" row now
  carries a dated scope note (true through Profile Wave P2; Profile P3
  Ingestion adds the first upload surface post-launch; the row must be
  re-drafted the same cycle — Keeper re-check hook named).

---

## Proof summary (all solo, sequential)

- Pipeline `python3 tmp-build/build_all.py`: **BUILD OK** (qa incl.
  retired-claim census · app suite · F1/F3 guards · baked a11y 168
  pages / 147 regions). Regen touched only `emt.html`, `ff2.html`, and
  the two `qotd-pool.js` copies among generated sources.
- App suite: **141/141** (incl. the five new H3 reports; mutation
  evidence above).
- Solo batteries at standing counts: tutor **74/74** · runstate
  **89/89** · tierfix **38/38** · profile-library **76/76**.
- Webapp: `npm run build` green · `npm run lint` clean.
- Codie census: all six spans **byte-identical** to pre-pass baselines.
- Tooling mirrors: `qotd_pool.py`, `vault_bake.mjs`, `gen_certs.py`,
  `autopsy_sample.py` edited in tmp-build and mirrored to
  `hidden_files/build-tooling/`, cmp-verified in sync.

## Deviations & scope notes

1. H3-04 cured at the evidence-line level, not by cloning FI-I's
   two-edition card variant (reasoning under H3-04).
2. H3-02's app cure also normalizes legacy stored streak values at read
   time (`dayKey`) — without it, the key change would have reset every
   existing user's streak display for a day. The RD-4 battery proves
   the migration against its original legacy seeds.
3. Non-QOTD users of device-local days (PDMiss due-days, flashcard
   schedules, marks timestamps) were deliberately left untouched: they
   are separate features with their own mirrored semantics on both
   app/static, outside H3-02's streak scope.
4. Nothing Eric-reserved was touched: no prices, no Corner copy, no
   public claims beyond the findings' own fact cures. The welcome
   sequence remains a draft awaiting his approval (see H3-09).
