# Taste-Cutoff Pattern Build — Results — 2026-10-18

**Spec:** Eric (Oct 18, 2026) + Trust Law 1 (Show Before You Ask); deposit in
`hidden_files/evolution-backlog.md` (TASTE-CUTOFF PATTERN, line 611).
**Pattern:** (1) the visitor taste plays WHOLE — never interrupted mid-item;
(2) the visitor's OWN artifact renders FIRST; (3) THEN the invitation, byte-exact:
**"Like it? Sign up to become a member and join the team."** — as the signup CTA,
linking to the surface's existing signup route. No new claims, no prices in the
invitation block, no urgency language. Visitor-tier end screens only; member/PLUS
end screens' funnel behavior untouched; no scoring, keys, banks, or prices touched.

Base HEAD: `668b6b8`.

---

## STEP 1 — INVENTORY (recorded before any change)

### STATIC SITE (`files/site/` sources → visitor/member/plus bakes)

**S1. Cert 15-Q sample end screen — VISITOR, APPLY.**
`gen_certs.py sp_section()` → fi1/fi2/cfi/ff1/ff2/emt pages, `#sampleplay`,
engine `{S}end()`. Visitor-playable in every tier (the 15-Q sample data ships to
visitors by design). Visitor state = no saved diagnostic (`pd_diag_<slug>` absent).
Current end screen, DOM order:
1. Report header — "📊 Your diagnostic report — the Desk Check verdict" ·
   "Sample complete: X of 15." · verdict · readout (ring + instructor line)
2. Report rows — strongest domain visible; every other domain score BLURRED;
   weakest named with blurred score; note "The full per-domain report — every
   score, and where to study next — saves to your library with a free account.";
   Fix CTA (Guide, $59) when the run is not perfect
3. Save block — "💾 Save my full diagnostic report to my library — free" button +
   "Free account, no card. Saves the report and the pack."
4. Score-interpretation block (PDMiss.interpretationHTML)
5. Run Autopsy (PDMiss.autopsyHTML — domain-level until the report is saved)
6. Anchor tail — QOTD line · Guide button (perfect runs only) · Exam System $99
   button · "↻ Play it again"
No standardized invitation exists; the signup asks are the save button
(mid-artifact) and the blurred-report note. Saved state = the surface's member
state (full report; no invitation will render there).

**S2. QOTD answered state — VISITOR, STANDARDIZE COPY.**
`qotd_pool.py pdRenderQOTD` → `qotd-pool.js`; surfaces: qotd.html, index.html
(#homeqotd), every cert page (#cqbody). Current behavior already conforms in
ORDER: on answer, `.qn` (Correct/Not quite + explanation + citation — the
artifact) and `.qstreak` render first, then — visitors only, gated on body tier
classes — a `.qjoin` paragraph is appended: "New question every day — join free
to keep your streak and save your results. [Join free → profile.html]".
The copy is not Eric's standard line → replaced with the verbatim invitation.
THIN-ARTIFACT FLAG (for the panel): a one-question taste — the artifact is one
explanation + the streak line. By design (the daily single rep), flagged as
instructed, not padded.

**S3. sample-pack.html — not an end screen.** Links only, to the cert pages'
#sampleplay. No engine, no run, nothing to change.

**Inventoried, NOT visitor end screens — no change:**
- Cert-page game (cg, gen_certs.py): wrapped `data-lock="member"` — "Members
  play it right here." Member end screen ("Done! You scored X of 6. …").
  Untouched (member funnel). Its artifact is a bare score line — member-tier,
  out of this pass's scope.
- games.html: the six TQ track sprints, Spot the Violation (VQ), Mini-Exam (MQ)
  are MEMBER datasets — stubbed out of the visitor bake by tier_scrub; a visitor
  sees locknote chrome and no end screen exists for them. Lookup Racer,
  crosswords, word search are PLUS. All untouched.
  ⚠️ **Deposit-vs-build note for the manager/panel:** the backlog deposit calls
  the six track games "visitor tastes," but as built they are member-tier (free
  account) on every surface. The visitor-playable tastes as built are the 15-Q
  samples + QOTD. This pass changes no tiers — recorded so the wording gap is
  visible, not silently papered over.
- flashcards.html (member decks, visitor-stubbed), timed-test.html (Member
  Sprint + PLUS Sim), lab.html (member/PLUS packs), HazMat ERG drill +
  practicals (PR-1 — excluded by instruction).

### APP (`files/app/`)

**A1. Sample diagnostic end — VISITOR, APPLY.**
demo.html `diagFinish()` — the app's free taste (DIAG data, all certs).
Visitor state = no saved diagnostic for the cert. DOM order in the report card:
1. "Desk Check report · {cert}" · "X / 15 · pct%" · verdict · strongest domain
2. Readout head (ring + instructor line)
3. Gate block (#diag-full): weakest named; domain names with "🔒 scores
   locked"; "The full per-domain scores unlock when you save the report — free
   account, no card."; "💾 Save my full diagnostic report to my library — free"
   button; "Join free" button → https://thepreventiondesk.com/signup + library
   explainer text
4. #diag-interp (score interpretation)
5. #diag-autopsy (Run Autopsy — domain-level until saved)
6. Fine print — "A 15-question sample diagnostic — a snapshot, not a
   prediction. Pace, not a promise."
No standardized invitation; the signup asks sit mid-artifact in the gate block.
Artifact is NOT thin — the full report family, scores locked pre-save under the
same contract as static.

**A2. App QOTD answered state — VISITOR, APPLY.**
index.html #qotd via app.js `renderQOTD()`. On answer: `.qn` (Correct/Not
quite + explanation + Source check chip) + `.qstreak` (streak + freeze line).
NO invitation exists at any tier. → append the same `.qjoin` element the static
renderer uses, gated on the visitor body tier (vault.js swaps tier-visitor →
tier-member/tier-plus), copy standardized. THIN-ARTIFACT FLAG: same as S2.

**Not visitor end screens in the app — no change:** demo.html's timed test /
Exam Sim end (tend/simReviewHTML), Mini-Exam (mend), Lookup Racer (rshow),
Spot the Violation (vshow), flashcards (fcFinish) — all member/PLUS-locked
sections. tutor.html is the member tutor; no visitor end screen.

### WEBAPP (`webapp/`)

**W1. Free sample result — VISITOR, APPLY.**
QuizEngine (mode="sample", client-graded) on /practice/[cert], all 6 certs.
Visitor state = signed out (`ready && !user`) + report unsaved. DOM order:
1. .diag-report — "📊 Your Desk Check — diagnostic report" · readout head
   (ring + "Sample complete: X of 15." + verdict + instructor line)
2. Strongest domain; other scores blurred; weakest named, blurred; "…saves to
   your library with a free account."; Save button ("💾 Save my full diagnostic
   report to my library — free" + "Free account, no card…"); Fix CTA (Guide,
   priced)
3. **"Join free" button → /signup + "Playing as a visitor — a free Desk List
   account keeps this report, your sample packs, and your Desk Check history
   in your library."** ← a signup CTA sitting mid-artifact, before the
   interpretation block, the autopsy, and the review
4. "Come back tomorrow — the Desk posts one Question of the Day…" paragraph
5. ScoreInterpretation block
6. RunAutopsy (when the run has misses)
7. Review list — all 15 questions: your answer, correct answer, why, citation
8. "Run it again" button
→ the mid-artifact Join-free block comes out; the standardized invitation is
appended as the result's final element, gated to sample mode + signed-out.
Signed-in (member) sample results render no invitation.

**W2. Webapp QOTD answered state — VISITOR, APPLY.**
QotdWidget (via QotdSection) on the homepage. On pick: feedback (Correct/Not
quite + explanation), citation, streak + freeze lines. NO invitation exists for
signed-out users. → the standardized invitation renders after the feedback
block, only once answered, only when signed out. THIN-ARTIFACT FLAG: same
as S2/A2.

**Named in the task, found NOT to be end screens — no change:**
- `SampleReport.tsx` / `SampleAutopsy.tsx` — published PROOF figures (a real
  recorded internal review run, labeled on the artifact) printed on cert and
  products pages. No visitor run ends there; the visitor's own equivalents are
  W1's report + RunAutopsy inside the QuizEngine result.
- `TutorDemo.tsx` — a static, labeled recording (content section) closing with
  an editorial signup link. No run, no artifact, no end screen.
- QuizEngine system/sim results — member/PLUS end screens; untouched.

---

## STEP 2 — APPLY (as built)

The invitation block everywhere (one addition to the standard markup —
the sentence in bold, then the surface's existing join control):

`<p class="taste-invite"><b>Like it? Sign up to become a member and join the team.</b> <a class="btn" href="{signup route}">Join free</a></p>`

(QOTD surfaces keep their pre-existing `.qjoin` element + `gbtn` styling;
its copy was standardized to the same sentence + Join free control.)

### S1 — static cert samples (6 certs) — APPLIED
`gen_certs.py`, `{S}end()`: after the anchor tail, in the visitor state only
(`if(!saved)`), the invitation appends as the mount's **final element** —
report → interpretation → autopsy → anchor tail → invitation. The
saved/member state never renders it, and re-rendering on Save (the member
act) removes it automatically. Signup route: `profile.html` (the static
surface's existing join route). `.taste-invite` rule added to
`files/site/styles.css` (light + dark variants).

### S2 — static QOTD — COPY STANDARDIZED
`qotd_pool.py`: the `.qjoin` sentence "New question every day — join free to
keep your streak and save your results." → **"Like it? Sign up to become a
member and join the team."** Order already conformed (artifact `.qn` +
`.qstreak` first, visitor-only `.qjoin` after) — unchanged. One edit covers
both shipped variants (`js_source()` for the site, `public_js_source()` for
the app file); the module's internal asserts pass. **Build note, stated
plainly:** a first replace attempt against this file's escaped JS strings
broke its syntax; the damaged line was restored byte-identical from the
synced tooling copy and the fix re-applied as a plain-text splice inside
the sentence span only, then verified by importing the module and
inspecting both emitters.

### A1 — app sample diagnostic — APPLIED
`files/app/demo.html`, `diagFinish()`: the invitation (`#diag-invite`) is
the report card's **final element**, after the fine print, rendered only in
the visitor (unsaved) state; the diag-save handler removes it the moment
the report is saved. Signup route: `https://thepreventiondesk.com/signup`
(the card's existing Join free destination).

### A2 — app QOTD — APPLIED
`files/app/app.js`, `renderQOTD()`: after the artifact renders, the `.qjoin`
element (same markup as static) appends for visitors only — gated on the
body tier classes vault.js maintains (tier-member/tier-plus suppress it,
with a CSS backstop hide added in `files/app/styles.css`).

### W1 — webapp free sample — APPLIED
`webapp/components/QuizEngine.tsx`: (1) the mid-artifact "Join free /
Playing as a visitor…" block is **removed** from the diag-report; (2) the
invitation is appended as the result's **final element**, after the review
list and "Run it again", gated `result.mode === "sample" && ready && !user`.
Signup route: `/signup`. Signed-in sample results render no invitation;
system/sim (member/PLUS) results untouched.

### W2 — webapp QOTD — APPLIED
`webapp/components/QotdWidget.tsx`: the invitation renders inside the
answered feedback block, as its last element (after verdict, explanation,
citation, streak/freeze lines), only when answered and signed out
(`ready && !user`). `.taste-invite` rule added to `webapp/app/globals.css`.

### THIN-ARTIFACT FLAGS (for the panel — flagged, not padded)
- **S2 / A2 / W2 (QOTD, all three surfaces):** the taste is one question;
  the artifact is one explanation + citation + the streak line. Thin by
  design — the daily single rep. The invitation follows it per the pattern.
- S1 / A1 / W1 artifacts are NOT thin (full Desk Check report family:
  score, verdict, domain split, interpretation, run autopsy, review list
  on webapp). No readout content was invented anywhere in this pass.

### PROOFS — played rig `~/workspace/tmp-build/rig/taste_cutoff_proofs.mjs`
**44 passed, 0 failed.**
- S1 (baked visitor/fi1.html, jsdom): full 15-Q run — NO invitation element
  at any mid-run point; end screen: invitation present, sentence byte-exact
  (the `<b>` text equals the sentence character-for-character), report
  precedes it, autopsy precedes it, it is the final element after the
  anchor tail; after clicking Save: invitation ABSENT + full-report
  confirmation shown. 12/12.
- S2 (baked visitor/qotd.html): artifact renders, `.qjoin` appended after,
  byte-exact, artifact precedes invitation. S2b (baked member/qotd.html):
  NO invitation element. 5/5.
- A1 (baked app/demo.html): full 15-Q diagnostic — no invitation mid-run;
  end card: invitation present, byte-exact, autopsy precedes it, it is the
  card's final element; after Save: invitation REMOVED + full report. 9/9.
- A2 (baked app/index.html): visitor tier at boot; after answering,
  invitation appended, byte-exact, artifact precedes it. 5/5.
- W (live `next start`, 13/13): SSR of /practice/fi1 serves the sample
  shell and carries NO invitation (client-gated — it must never render for
  a possibly-signed-in user) and no retired visitor copy; homepage SSR
  serves the QOTD widget with NO invitation; production chunks ship the
  byte-exact sentence + the `taste-invite` class; source structure —
  QuizEngine invitation sits after the review list and after "Run it
  again", gated to sample mode + signed out, retired block gone;
  QotdWidget invitation sits inside the answered feedback block, gated
  signed-out.
  **Proof-basis note, stated plainly:** the webapp leg is SSR + chunk +
  source-structure, NOT a played click-through. The Next 16 production
  client runtime cannot hydrate under jsdom (probed directly: its
  bootstrap dies on a `document.currentScript` invariant; 0 React-marked
  elements after 20 s; clicks never register), and this VM's Chromium
  refuses loopback — the codebase's standing substitute is exactly these
  SSR-level proofs (the basis of every webapp audit in the battery). The
  rig itself shims only jsdom environment gaps (in-memory storage for
  file:// origins, a no-op scrollIntoView) — no product code was altered
  for the rig.

### CENSUS — the sentence, everywhere it exists
- **Generators:** gen_certs.py (S1) · qotd_pool.py (S2). Nothing else.
- **Static sources:** the 6 generated cert pages (fi1/fi2/cfi/ff1/ff2/emt)
  + site qotd-pool.js. **App sources:** demo.html (A1) · app.js (A2) ·
  app qotd-pool.js (ships but is not the app's QOTD renderer — app.js is;
  both carry the standardized copy).
- **Bakes:** the sentence's JS string ships in the 6 cert pages +
  qotd-pool.js in the visitor, member, and plus bakes, and in the app
  bake's demo.html/app.js/qotd-pool.js. That is the pre-existing shipping
  contract (the sample engine ships in every tier); the RENDER gates are
  what keep it visitor-only, and they are the played-proven part: cert
  samples render it only in the unsaved state (S1 saved-state check),
  QOTD only under the visitor tier (S2b member-bake check), the app
  diagnostic only pre-save (A1 save check). Member/PLUS-only engines
  (games.html, timed-test.html, lab.html, flashcards.html, practicals,
  ERG drill) contain it NOWHERE — 0 files.
- **Webapp:** source in exactly 2 components (QuizEngine, QotdWidget);
  production chunks: 3 chunk files carry the sentence (1 hit each — the
  two components across route bundles), each with the `taste-invite`
  class. SSR HTML of both surfaces carries it NOWHERE (client-gated).

### PIPELINE + BATTERY
- `build_all.py` — **BUILD OK** (generators + qa green; 166 baked pages;
  baked a11y guard passed, 148 regions vs floor 132; app tests in-pipeline
  129/129; ZIPs refreshed).
- `webapp`: `npm run build` GREEN · `npm run lint` GREEN.
- Battery, all at standing counts: runstate 62/62 · tierfix 38/38 ·
  profile-library 76/76 · rank10 60/60 · retention ALL GREEN · missdeck
  GREEN · trustfix PASS · voucher 22/22 · account-deletion 39/39 ·
  tutor 74/74 · tei 106/106.
  **Adjudication, stated plainly:** two first-pass readings were my own
  invocation error, not regressions — I overlapped a TEI re-run with the
  battery loop's tail, and the audits swap fixture banks on disk mid-run
  (TEI read 105/106; the bank on disk verified directly: 150 records,
  exactly 20 TEI items, git-unmodified). The tutor's first read of 72/74
  is its documented recurring flake. Both cleared to full counts on solo
  sequential re-runs with no code change. **Never run webapp audits
  concurrently.**

### NOT TOUCHED (per instructions)
Member/PLUS end screens' funnel behavior · scoring, keys, banks, prices ·
the PR-1 HazMat locknote work · the Corner · tiers (see the Step 1
deposit-vs-build note: the six track games remain member-tier as built;
the deposit's "visitor tastes" wording vs the build's tiers is flagged
for the manager/panel, not silently resolved here).
