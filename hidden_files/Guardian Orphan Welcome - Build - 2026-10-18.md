# Guardian Orphan Welcome — Build — 2026-10-18

**Item:** Next Cycle Build List rank 7 — COMP2-5, market half (T1, TIME-BOXED). Tree at dispatch: HEAD 663a794, pipeline FULL GREEN.
**Shape sources (records win):** rank 7 ("a factual note on the EMT surface for students whose prep product closed mid-cycle — free diagnostic + First Reader door; facts only, no disparagement, no outcome claims") · Competitor Learning Round 2 rows 5–6 (COMP2-5: conduct half ADOPT as ops policy; orphan-welcome ADAPT) · `Guardian Test Prep Status Check - 2026-10-17.md` (announced facts vs. unknowns). The conduct half — Guardian's wind-down pattern as the Desk's own sunset standard — was already adopted as policy; **no build** for it, per the records.

## What was built

A dated, two-state welcome note on the EMT surface, all three surfaces per the sync rule:

- **Static site** — `gen_certs.py` gains `GUARDIAN_NOTE` + an `__ORPHANNOTE__` slot after the EMT page hero (`ORPHAN_NOTE = {'emt': ...}`; other desks get ''). Renders as a teal-accent card (EMT #0E7C7B) headed "🚑 Your prep is closing. This desk is open." Present on `emt.html` only; the other five cert pages regenerate **byte-identical** to before (a first cut added a stray blank line to all six — caught on git diff, template fixed, re-verified).
- **Webapp** — `components/GuardianWelcomeNote.tsx`, slug-gated to `emt`, placed on `/cert/[slug]` directly under the hero/path-note (the CfiPipelineNote placement family). Client component on the codebase's `useSyncExternalStore` clock pattern (QotdWidget shape): server snapshot = pre-close state (the prerender is true the day it ships), client snapshot swaps at the threshold, and the subscription fires once at midnight so an open page swaps itself. First lint pass rejected a setState-in-effect draft — rewritten to the house pattern; build + lint + `tsc --noEmit` all green.
- **App** — `files/app/demo.html`: the note card rides the `#diagnostic` section directly above the deck picker, hidden until the EMT diagnostic is picked (`diagStart` hook; hides again on any other pick, and `?diag=emt` / picker entry both reach it). Copy adapted only where the app's own mechanics differ (report saves to the on-device library).
- **First Reader door anchor** — the honest-start / First Reader card now carries `id="first-readers"` on all three products surfaces (`files/site/products.html`, `files/app/pricing.html`, `webapp/app/products/page.tsx`), so the note's third door lands on the card itself.

**Doors (funnel law, no pressure):** the note's own exits are exactly COMP2-5's ruled pair plus the member step — (1) the free 15-question EMT diagnostic, (2) a free account (no card), (3) the First Reader Program. PLUS and packet cards are the host EMT page's own sections, directly below the note on every surface; the note adds no sales copy of its own.

## Date states — the copy cannot go false on Nov 1

Both states ship in the markup. Pre-close (default / no-JS / prerender): "Guardian Test Prep has announced it is closing: its site closes for good on **October 31, 2026**, and it stopped billing its monthly subscribers back on September 30… your exam date does not move just because your prep did." Post-close (from **Nov 1, 2026, local**): "Guardian Test Prep closed for good on **October 31, 2026**. It announced the closing ahead of time, and stopped billing its monthly subscribers back on September 30… you lost your prep home mid-cycle…" The heading swaps with it ("is closing" → "closed"). Everything else is tense-neutral and identical in both states. Static/app swap via a small inline script on the visitor's clock; webapp via the external-store snapshot above.

## Claims audit (every claim in the copy, against the record)

| Copy claim | Basis |
|---|---|
| Guardian Test Prep is closing; site closes for good Oct 31, 2026 | Their homepage announcement, verified Oct 17, 2026 (Status Check) |
| Monthly billing stopped September 30, 2026 | Announced by the company |
| They "told their students there was nothing they needed to do" | Announced (annual/lifetime: contact by email, nothing for the student to do); also COMP2-5's own characterization |
| "Credit where it is due…" paragraph | The Desk's stated opinion of their conduct — praise, not a claim about us; no endorsement by Guardian is stated or implied |
| "We are not affiliated… nothing about your account there moves here — we cannot see it, import it, or recover it, and we never hold their data" | True by construction (no integration exists); stated twice, incl. the footer line |
| "Your own notes, and the hours you have already put in, still count" | The student's own work product only — no claim that Guardian content/progress exports (the Status Check lists export/migration as NOT stated by the company; the copy claims no path) |
| Desk Check described as "your score by domain and your weakest domain, named plainly" | Mechanics of the existing diagnostic report — no outcome claim, no pass language |
| Footer: "Facts taken from Guardian Test Prep's own closing announcement, checked Oct 18, 2026" | This build's re-read of the Oct 17 verified record |

**Never-claims honored:** no affiliation · no endorsement · no "official" anything · no disparagement (the note speaks well of them) · no refund terms for their customers (not mentioned) · no claim about their students' outcomes · no Guardian customer data exists or is implied · no pass guarantees.

## Hygiene rider (RC-1 follow-through) — DONE with mutation proofs

- `files/app/checks.js` (Run Autopsy check): added the hard-failing anchor assertion RC-1's return loop flagged as "a separate one-line hardening if the finder wants it" — every anchor the check inspects (the fix-links map it is handed **and** every href in the rendered artifact) must name a live demo.html section (`tbox` / `racer` / `missdeck`); any other fragment throws `dead anchor in inspected autopsy links: <href>`. The comment avoids the literal dead token so the baked census stays at 0 occurrences.
- Companion structural check in `files/app/tests/run-tests.mjs`: demo.html must still carry the three live ids, and every `demo.html#…` reference in demo.html + profile.html must resolve to one of them. A second new structural check pins the Guardian note itself (both date states, no-affiliation line, First Reader door, EMT reveal hook, pricing anchor).
- **Mutation 1:** fixture `links.deck` href reverted to the dead spelling → Run Autopsy check **FAIL** ("dead anchor in inspected autopsy links: demo.html#missdesk"), 127/128 → reverted → green.
- **Mutation 2:** first `demo.html#missdeck` in profile.html re-spelled dead → structural check **FAIL** ("profile.html links a dead demo anchor"), 127/128 → reverted → green.

## Played proofs (33 checks, all passing)

- **Static baked emt.html (jsdom, date-simulated):** Oct 18, 2026 → pre-state visible, post hidden; Nov 2, 2026 → post visible, pre hidden; doors exactly `#sampleplay`, `profile.html`, `products.html#first-readers` in both states; no-affiliation line present. Other five cert pages: zero note. (rig: `guardian_proofs.mjs` §§1–2, 4)
- **App baked demo.html (established interceptor + webcrypto rig):** 12/12 — keyed boot ready; note hidden before any pick; EMT pick reveals it; Oct 18 shows pre-state, Nov 2 shows post-state; First Reader door present; FF-I pick hides it again. (`guardian_proofs2.mjs`; the bare-jsdom variant in proofs.mjs §3 is marked superseded in-file — it cannot boot the vault-encrypted scripts.)
- **Webapp:** the production build's prerendered `/cert/emt` HTML carries the note in the pre-close state with all three doors (`/practice/emt`, `/signup`, `/products#first-readers`); `/cert/ff1` carries none. The client swap itself rides the QotdWidget-proven store pattern; its live flip is exercised on the static + app surfaces, which share the design.

## Verification battery (final tree)

- Pipeline `build_all.py`: **BUILD OK** (generators → qa ALL CHECKS PASSED → app tests **129/129** (127 + anchor-set structural + Guardian structural; the anchor assertion rides inside the Run Autopsy check) → bake F1/F3 guards → baked a11y 154 pages, aria-live 141 ≥ floor 132 → ZIPs).
- Webapp: `npm run build` green · `npm run lint` clean · `npx tsc --noEmit` exit 0.
- Byte discipline: non-EMT cert pages identical to HEAD; `gen_certs.py` synced to `hidden_files/build-tooling/` with cmp verification.

## Gates + scope notes

- ⚠️ **Eric's exact-wording approval gates publish** (rank 7's own gate: a public claim about a named competitor's closure). The note is prepared in-tree; nothing is deployed (the whole Desk is pre-launch), so the approval rides the launch sitting like the other claims passes. Wording is flagged here and in the backlog deposit so it cannot slip out unapproved.
- **Out of scope, deliberately:** Guardian also served AEMT/Paramedic students; the Desk has no product at those levels, so the note lives only on the EMT desk and speaks only to EMT prep. No separate SEO landing page (records scope the item to a note on the EMT surface; the generic switcher path after Oct 31 is P3-a, a different item). No social post (social is parked until launch). The sunset-standard conduct half remains policy-on-file, not code.

---

## Addendum — wording approval (Oct 18, 2026, ~2:04–2:05 PM PDT)

The gate noted above ("Eric's exact-wording approval gates publish") is **discharged**. Eric was presented the exact wording and delegated the decision ("Your decision." / "Whatever is best"); the manager **approved the note as written** under that explicit delegation. The note publishes at launch in its current form — pre-close text by default, self-swapping to past tense from Nov 1, 2026 local — with no further wording pass required. Nothing deploys before the launch sitting, per the sitting sequence. (Landed into this record Oct 18, 2026 by the Provenance Fix Loop closing rider, on the manager's instruction; the Guardian note itself is byte-identical and untouched.)
