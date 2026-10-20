# Panel Gate Fix Pass — Results — 2026-10-18

**Scope:** the six manager-dispositioned findings from `Panel-After-Build Gate - Rank10 and Lab - 2026-10-18.md` (F1/F2/F4/F5/F6/F7). F3 was dispositioned a judgment call (no change) and is not in this pass. Tree entered at HEAD `bba2908`.

---

## F1 (S3) — Duplicate Guide anchor retired on non-perfect sample end screens

**Change** (`~/workspace/tmp-build/gen_certs.py`, the six cert pages' sample `end()`; synced copy in `hidden_files/build-tooling/`): the generic `Buy the <Cert> Guide — $59` button is now `guideBtn`, rendered **only when the run is perfect**. On non-perfect runs the report's Fix CTA (`buy.html?item=<slug>-guide`, named-domain label) is the screen's only Guide door. On perfect runs there is no Fix CTA, so the generic button stays as the door. The System button (`-system`, $99) is byte-untouched in every state.

**Wording-truth audit** (the requirement that the interpretation block's door language stay true in every render state): the block (`PDMiss.interpretationHTML`, kind `sample`) names a door only in its non-perfect branch — *"The door for it on this screen is the <Cert> Study Guide — this report's Fix button"* — and that is now literally true: in that state the Fix button is the only Guide anchor on the screen. The perfect branch prints no door claim at all (it says "stack measured runs"), so nothing on a perfect screen misnames the generic button that carries the door there. Played proof below confirms both states from the rendered DOM, not from the template.

**App mirror — verified absent, nothing to mirror:** `files/app/app.js` contains no Desk buy anchors anywhere (`Buy the` / `Guide — $59` / `System — $99` greps: zero hits); the app end screens carry only the autopsy's internal fix links. The panel's claim is confirmed from source, not assumed.

**Played proof (jsdom, baked member-view `fi2.html`, real `missdeck.js`/`retention.js` loaded, full 15-question runs played by clicks): 16/16.**
- Perfect (15/15): end screen renders · generic Guide button PRESENT · no Fix CTA · System present · interpretation block present · block contains no "Fix button" door claim · render order block < Guide button < System button.
- Mixed (10/15): Fix CTA PRESENT with the named-domain label · generic Guide button ABSENT · exactly **one** `buy.html?item=fi2-guide` anchor on the whole end screen · System button present · block names "this report's Fix button" as the door.

## F2 (S4) — Interpretation block moved directly under the report rows

**Change** (same generator): the anchor tail (QOTD line · Guide button when perfect · System button · Play Again) no longer sits inside the report `innerHTML`; it is appended at the end of `end()` via `insertAdjacentHTML('beforeend', anchorTail)`, after the interpretation block and the Run Autopsy are inserted. New render order on every graded sample end screen: **report header → readout → report rows (incl. Fix CTA) → save block → interpretation block → Run Autopsy → anchor tail**. The rank-10 composition law holds (block immediately before the Autopsy); the block's meaning now completes before any commerce renders.

**Judgment call (flagged):** the save block stays attached to the report unit, above the block. The panel's own screen description groups "the Desk Check report with the Fix CTA, the save block" as the report, and the anchor stack it named is the QOTD/Buy/Play-Again tail — that tail is what moved below. The block's save-gate narration ("unlocks when you save the report") also reads directly under the save affordance it refers to.

**Harness note:** `end()` now calls `insertAdjacentHTML` unconditionally (previously only inside the PDMiss guard), so qa.py's mock element learned the standard method (`beforeend` appends) in both harnesses — a test-infra addition, no assertion weakened. qa.py's perfect-run runtime test still asserts the generic Guide button + System link on the FI-II end screen — correct under F1, since that harness plays a perfect run.

**Played proof:** the same 16/16 jsdom runs assert the order from the rendered DOM (Fix CTA above block · block immediately before autopsy · autopsy above the anchor stack · anchors last).

## F4 (S4) — Radio Reports: unit/address labeled unscored on the builder

**Change** (`files/site/lab.js` `drawComposer()`, mirrored byte-identically into the app port `files/app/lab.js`): the two collected-but-unscored fields now carry the honesty label in their field labels —
- *"Your unit — not scored; say it anyway, the model opens with it"*
- *"Address / location — not scored; say it anyway, the model gives it too"*

Scoring, fields, keys, and model transmissions are untouched (Eric passed this content as drafted; this is labeling only). Both model transmissions do in fact open with unit + address ("Dispatch, Engine 12 on scene at 412 Alder Street…"), so "the model does" is a verifiable claim, and the composer note already on the builder ("The structured fields are what the Desk can check") now has its per-field counterpart.

**Proof:** baked greps — `not scored; say it anyway` ×2 in `lab.js` in visitor/member/plus views **and** the app bake. Played (jsdom on baked member `lab.html`, composer mounted): both labels read in the rendered DOM; the five scored fields still offered (11/11 Lab proof set, shared with F5/F6).

## F5 (S4) — Radio Reports section names its pathway

**Change** (`files/site/lab.html`, `#lab-radio`): header now **"📻 Firefighter I — Radio Reports: the size-up on the air"** and the intro leads *"The Firefighter I pathway's reporting drill."* — matching how every other Lab section names its family (Firefighter / EMT / Driver/Operator). No other copy touched.

**Proof:** header string present in `lab.html` in all three baked tier views; played jsdom check reads the `h2` and intro from the rendered section (in the 11/11 set).

## F6 (S4) — Label packs: the Timed unlock condition prints on the pack's mode bar

**Change** (`files/site/lab.js` `drawModes()`, mirrored into `files/app/lab.js`): while a pack's Timed mode is locked, the mode bar now carries a visible span — *"🔒 Timed unlocks after a Recall run at 80% or better — recall first, speed second."* — the same sentence the button's tooltip already carried, matching the hero's rule ("Timed only unlocks when your Recall earns it"). It renders only in the locked state; once Recall earns the unlock the note disappears (the mode speaks for itself). The sequencer's bar is untouched — it already explains its own lock, which is what the panel contrasted it against.

**Proof:** baked greps — the condition string ×2 in `lab.js` (tooltip + visible span) in all three tier views and the app bake. Played (jsdom, ladder pack mounted on the baked member page): the mode bar's rendered text contains the condition, it is a rendered `<span>` (not only a `title` attribute), and the Timed button itself shows disabled + 🔒 (in the 11/11 set).

## F7 (S4) — CountdownPlan discoverability: the no-date prompt card

**Change** (`webapp/components/CountdownPlan.tsx`): with **no `examDate`**, the component now renders a prompt card in exactly the place the plan card renders (same card shell, same "Countdown plan" status chip): **"🗓️ Set your exam date — we'll build your day-by-day countdown"**, body in pace/countdown language only (rotation at the published Desk Check pace · measured runs in the last three study days · exam eve light · every day dated and counted down), and a link **"Set your exam date in your details →"** to `#examDate` — the details form's date input on the same page. When a date exists, today's behavior is unchanged in every branch (plan · past-date card · no-cert card) and no prompt shows. The signed-in render is gated by the profile page's own `ready`/`user` checks, so the prompt can only appear for a signed-in member. Copy carries zero prediction/readiness claims — checked by regex in the proof (no will-pass/guarantee/score-prediction language).

**Proof (SSR, the real component compiled from the edited source with the webapp's own TypeScript, rendered with `react-dom/server`): 11/11.**
- No date: prompt renders (not null) · mandated wording · `#examDate` link · pace language present · zero prediction claims.
- Future date: plan renders with day rows · no prompt.
- Past date: "That exam date has passed" card · no prompt.
- Date + no cert: next-step card · no prompt.
Webapp `next build` + `eslint` both green with the change in the tree.

---

## Pipeline + battery (all after the changes)

- **Pipeline** `python3 ~/workspace/tmp-build/build_all.py` — **BUILD OK** (generators → qa.py incl. the fi2 runtime harness → app tests → tier bake → baked a11y guard: 154 pages, aria-live floor held → ZIPs). The two F3 vault key warnings are the standing pre-sitting dev-key state, unchanged.
- **App tests:** **129 passed, 0 failed** (also re-run directly for this record).
- **Webapp:** `next build` green · `eslint` clean.
- **Standing battery, at standing counts:** tei **106** · tutor **74** · voucher **22** · deletion **39** · runstate **62** · tierfix **38** · profile-library **76** · rank10 **60** · retention ALL GREEN · missdeck ALL GREEN · trustfix ALL GREEN.

## Files changed

- `~/workspace/tmp-build/gen_certs.py` (+ synced `hidden_files/build-tooling/gen_certs.py`) — F1/F2 generator composition.
- `~/workspace/tmp-build/qa.py` (+ synced copy) — harness mock gains `insertAdjacentHTML`; no assertion changed or weakened.
- `files/site/lab.js`, `files/app/lab.js` — F4 labels, F6 mode-bar condition (identical edits in both).
- `files/site/lab.html` — F5 header/intro.
- `files/site/{ff1,ff2,fi1,fi2,cfi,emt}.html` — regenerated by the pipeline from the edited generator (diff verified: only the end-screen composition changed).
- `webapp/components/CountdownPlan.tsx` — F7 prompt card + doc comment.

Pre-existing uncommitted files in the tree (Desk Team.md, desk logs, evolution-backlog, Trust Fix Loop results, qotd-archive.html, untracked brand/Bureau/clothing files) were left exactly as found — none are part of this commit.

**HEAD after this pass:** see the commit naming Panel Gate F1/F2/F4/F5/F6/F7 on top of `bba2908`.
