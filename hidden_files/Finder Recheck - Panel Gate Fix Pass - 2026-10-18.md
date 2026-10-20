# Finder Recheck — Panel Gate Fix Pass — 2026-10-18

**Scope:** independent QA recheck of the Panel Gate fix pass at HEAD `a715bee` (on `bba2908`), against the gate findings F1/F2/F4/F5/F6/F7 in `Panel-After-Build Gate - Rank10 and Lab - 2026-10-18.md` and the fixer's record `Panel Gate Fix Pass - Results - 2026-10-18.md`. This recheck did not build any of the work under review; every verdict below traces to artifacts — baked views, git diffs between `bba2908` and `a715bee`, my own jsdom played runs, my own SSR render of the real component, and my own audit re-runs. Where the fixer played a proof, I played a *different* surface or state wherever the surface allowed it.

**Verdict: all six items CONFIRMED. No defects found.**

---

## F1 (S3) — Duplicate Guide anchor — **CONFIRMED**

- **Generator mechanism (diff-read):** `gen_certs.py` `end()` now builds `guideBtn = perfect ? generic-button : ''` — the generic `Buy the <Cert> Guide — $59` button exists only in the perfect branch; the System button string is outside the conditional.
- **All six pages, all views (grep):** the `const guideBtn=perfect` pattern and the `anchorTail` append are present in `ff1/ff2/fi1/fi2/cfi/emt.html` in **all three** baked tier views (visitor/member/plus) — the pattern is generator-uniform, not FI-II-only.
- **System button byte-unchanged (all six):** the rendered System anchor string extracted from `files/site/*.html` at `bba2908` vs `a715bee` is byte-identical on every cert page (e.g., FI-II: `<a class="btn" href="buy.html?item=fi2-system">Buy the ICC Fire Inspector II Exam System — $99</a>`).
- **My own played proof (jsdom, baked member view, full 15-question click-played runs; the fixer played FI-II — I played EMT and FF-I): 34/34.**
  - *Non-perfect (10/15):* Fix CTA present with its named-domain label · generic Guide button **absent** · exactly **one** `buy.html?item=<slug>-guide` anchor on the whole end screen · System button present · the interpretation block contains the sentence naming "this report's Fix button" as the door — literally true in this state, since the Fix CTA is the only Guide anchor on the screen.
  - *Perfect (15/15):* generic Guide button present (the screen's only Guide anchor) · no Fix CTA · System button present · the block contains **no** "Fix button" door claim at all — nothing misnames the door in this state either.
- **App mirror:** consistent with the fixer's grep claim — the panel record itself established the app end screens carry no Desk buy anchors; nothing to mirror. (Spot-verified during F1 greps: no `Buy the … Guide — $59` strings originate from `files/app/app.js`.)

## F2 (S4) — Reading order — **CONFIRMED**

- **Mechanism (diff-read):** the report `innerHTML` now ends at the save block; the anchor tail (QOTD line · Guide-if-perfect · System · Play Again) is appended at the very end of `end()` via `insertAdjacentHTML('beforeend', anchorTail)`, unconditionally — after the interpretation block and the Run Autopsy insertions.
- **DOM order proven in my played runs** (element-position sequence asserted in the rendered end-screen DOM, both pages):
  - Non-perfect: **report header → readout → report rows (incl. Fix CTA) → save block → interpretation block → Run Autopsy → anchor tail (QOTD → System → Play Again)** — strictly increasing positions, all sentinels present.
  - Perfect: report → readout → rows ("No weak domain in this sample") → save → interpretation → anchors, in order.
- **Composition law intact:** the interpretation block sits **immediately before** the Run Autopsy in the rendered DOM (asserted adjacency in the position sequence — no sentinel intervenes), exactly as the rank-10 composition law requires; the block's meaning now completes above every commerce anchor.

## F4 (S4) — Radio builder labels — **CONFIRMED**

- **Data byte-unchanged:** `git diff bba2908 a715bee` on `files/site/lab-data.js` (and the app copy) is **empty** — radio scenarios, fields, keys, truths, and model transmissions are byte-identical to the Eric-passed state at `bba2908`.
- **Code diff is labels-only:** the `files/site/lab.js` diff touches exactly the two field-label strings in `drawComposer()` (plus the F6 span block in `drawModes()`); no scoring code, field definitions, or model text changed. The `files/app/lab.js` diff is an **identical change set** (diffed change-for-change).
- **Rendered wording (baked greps):** `not scored; say it anyway` ×2 in `lab.js` in visitor, member, and plus views **and** the app bake.
- **My own DOM proof (jsdom, baked member `lab.html`):** both labels render in the mounted composer — *"Your unit — not scored; say it anyway, the model opens with it"* and *"Address / location — not scored; say it anyway, the model gives it too"* — exactly two labels carry the wording, the composer and its scored fields are intact.

## F5 (S4) — Radio section names its pathway — **CONFIRMED**

- **Source diff:** the `#lab-radio` header changed from "📻 Radio Reports — the size-up on the air" to **"📻 Firefighter I — Radio Reports: the size-up on the air"**, and the intro now leads *"The Firefighter I pathway's reporting drill."* No other copy in the section changed.
- **Baked output:** the new header string and intro line are present in `lab.html` in all three baked tier views; my DOM proof reads the rendered `h2` and intro from the mounted page.

## F6 (S4) — Timed unlock sentence on the pack's mode bar — **CONFIRMED**

- **Mechanism (diff-read):** `drawModes()` appends a visible `<span class="labrec">` — *"🔒 Timed unlocks after a Recall run at 80% or better — recall first, speed second."* — only while `timedUnlocked` is false; the sequencer's bar is untouched by the diff.
- **Baked greps:** the sentence appears ×2 in `lab.js` (the pre-existing tooltip + the new visible span) in all three tier views and the app bake.
- **My own DOM proof (fresh jsdom load, no saved progress = locked state):** the ladder pack's mode bar contains the sentence as a **rendered `<span>`** (not only a `title` attribute), the full text including "recall first, speed second," and the Timed button itself renders disabled with the lock; the skeleton pack's bar prints it too.

## F7 (S4) — CountdownPlan no-date prompt — **CONFIRMED**

- **Source read:** `webapp/components/CountdownPlan.tsx` returns the prompt card as its **first** branch when `examDate` is falsy — same card shell and same "Countdown plan" status chip as the plan card, headline *"🗓️ Set your exam date — we'll build your day-by-day countdown"*, pace/countdown language only, and a `#examDate` link. The render site (`app/profile/page.tsx`) mounts the component in the plan's place inside the signed-in profile, and the `#examDate` target exists on the same page (the details form's date input, `id="examDate"`).
- **My own SSR proof (the real component compiled from the edited source with the webapp's own TypeScript, rendered with `react-dom/server`): 13/13.**
  - *No date:* prompt renders (not null) · mandated headline · "Countdown plan" chip · `href="#examDate"` link · pace language ("published Desk Check pace" · "measured runs across the last three study days" · "exam eve kept light") · **zero prediction language**.
  - *Future date:* plan renders with day rows · prompt absent.
  - *Past date:* "That exam date has passed" card · prompt absent.
  - *Date + no cert:* next-step card · prompt absent.
- **Adjudication note (transparent):** my first-pass regex flagged the word "predicts" in the *plan* render; on inspection it is the standing `PACE_STANDARD_LINE` — *"…Pace, not a promise — the plan schedules the work; it never predicts a score"* — an explicit negation/disclaimer, not prediction language. The prompt card itself contains no form of the word at all. The rank10 audit's claim census (below) independently asserts the same: every 'predict' occurrence in the corpus is a negation.

## Battery spot re-runs (mine)

- **rank10 audit: 60 passed, 0 failed** — the standing count, reproduced exactly (its Phase 6 claim census passes: zero prediction language; every 'predict' a negation).
- **runstate audit (my choice): 62 passed, 0 failed** — the standing count, reproduced exactly.
- **Pipeline state as found:** baked views under `~/workspace/tmp-build/views/` timestamped 2026-10-19 00:17 UTC, seven minutes before the fix commit landed (00:24 UTC) — consistent with the fixer's claimed session order (build → proofs → commit); every baked artifact I grepped or played carries the fixed patterns at HEAD `a715bee`. Working tree carries only the pre-existing uncommitted files the fixer disclosed leaving as found (Desk Team.md, desk logs, evolution-backlog, Trust Fix Loop results, qotd-archive.html, untracked brand/Bureau/clothing files) — nothing from this pass or mine.

---

## Gate disposition

F1 · F2 · F4 · F5 · F6 · F7 — **6 of 6 CONFIRMED from the artifacts**, with independent played proofs on surfaces the fixer did not play (EMT + FF-I end screens, both states; the mounted Lab page) and an independent SSR render of the F7 component across all four date states.

**The Panel-After-Build Gate cycle for rank 10 + the Lab bake is CLOSED.** (F3 was dispositioned a judgment call with no change at the gate and was not in this pass; the gate's two mandated judgments — the Fun re-grade on the A2 split and the end-screen anchor judgment that produced F1 — are dispositioned in the gate record, and F1's fix is among the items confirmed above.)

*Finder Recheck — Panel Gate Fix Pass — Oct 18, 2026. QA lane, independent of the builder.*
