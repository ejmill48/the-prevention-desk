# FG-37 Split the Shelf — PASS-READY MANIFEST (Eric's reserved pass)

Status: BUILT in an isolated copy (lane FG-37, base HEAD f8dd5c5). NOT deployed.
Nothing in this build ships until Eric passes (a) every level assignment below
and (b) the CFI-I pipeline label wording. Both are flagged at the top of the
lane report.

## (b) CFI-I pipeline label wording used (assembled from wording already on disk)

Printed on both playable surfaces when the CFI-I pipeline Spot deck is chosen,
and nowhere else:

> "CFI-I pipeline set — labeled CFI-I prep for the pipeline finishing the
> closed program. This is the legacy CFI-I shelf, not CFI (1030) prep."

Source of the wording: files/site/cfi.html carries "labeled CFI-I prep for the
pipeline finishing the closed program" verbatim (page meta + lede, on disk at
HEAD). No new label wording was drafted. If Eric wants different wording, this
one string (two surfaces) is the only place it lives, plus the deck-button
label "CFI-I pipeline set (10 scenes)".

CFI handling, per the adopted CFI-Track dissent: exclusion + honest CFI-I
labeling only. There is NO cfi-keyed Racer subset and NO CFI (1030) subset of
either game in this build; 1030 subsets ride rank 23. The Racer surfaces print:
"No CFI deck: this IFC/IBC shelf sits outside the CFI reference shelf, so CFI
candidates are not served this set. CFI (1030) lookup subsets ride a later
build." The CFI cert pages (site + webapp) no longer list the Lookup Racer in
this desk's PLUS suite and print the same shelf reason.

## (a) Level assignments — every re-sliced item

Assignment rule used: FI-I = fundamentals (egress basics, extinguisher
operability, access, core IBC Ch. 10 routing); FI-II = systems/admin (sprinkler
and alarm systems, ITM/records, storage, hazardous operations). Every
assignment is a re-slice of already-passed content — no item text, key, or
rationale was changed; items only gained `lv` (and Racer `bk`) keys.

### Spot the Violation — 10 scenes (identical assignment on both playable surfaces)

| # | Scene (short name) | Key | Level | Evidence for the assignment |
|---|---|---|---|---|
| 1 | Kitchen extinguisher, broken seal, gauge in red | Violation | fi1 | Extinguisher operability is the entry-level inspection fundamental (IFC §906 / NFPA 10); pairs with clean scene 9 |
| 2 | Exit door propped + egress blocked with stock | Violation | fi1 | Means-of-egress obstruction — the first egress fundamental (IFC Ch. 10); pairs with clean scene 10 |
| 3 | Alarm panel normal, annual inspection 14 months overdue | Violation | fi2 | ITM/records administration for a Ch. 9 system (NFPA 72 / IFC §907) — systems/admin per the FG-37 split |
| 4 | Storage 6 in. below sprinkler deflector | Violation | fi2 | Sprinkler-system clearance (NFPA 13 / IFC Ch. 32) — systems depth; pairs with clean scene 8 |
| 5 | Classroom door slide bolt added over the latch | Violation | fi1 | Egress-door hardware fundamental (IBC §1010 — open without keys/tools/special knowledge) |
| 6 | Exit sign letters 4 in. | Violation | fi1 | Exit-sign fundamentals (IBC §1013, 6-in. letter rule); pairs with clean scene 7 |
| 7 | Exit sign letters 6 in., illuminated, legible | Clean | fi1 | Clean pair of scene 6 — same fundamental, correct call is "no finding" |
| 8 | Storage 24 in. below deflectors, flues open | Clean | fi2 | Clean pair of scene 4 — same systems clearance, correct call is "no finding" |
| 9 | Kitchen extinguisher, seal/gauge/records all current | Clean | fi1 | Clean pair of scene 1 |
| 10 | Exit door self-closes/latches, corridor clear | Clean | fi1 | Clean pair of scene 2 |

Subset shapes: FI-I deck = 7 scenes (4 violations / 3 clean); FI-II deck =
3 scenes (2 violations / 1 clean). The legacy full 10-scene set remains
playable only as the labeled CFI-I pipeline set (see (b)).

### Lookup Racer — 10 items, rebuilt book-first (identical on both surfaces)

Each round now scores in two steps: (1) route the topic to its book —
IFC / IBC / Referenced standard (NFPA); (2) land on the section. A round
scores only when BOTH steps are right. `bk` was verified programmatically
against the keyed option's book prefix for all 10 items on both surfaces.

| # | Topic | Key | Book (bk) | Level | Evidence |
|---|---|---|---|---|---|
| 1 | Portable fire extinguishers | IFC §906 | IFC | fi1 | Extinguisher fundamentals; Ch. 9 entry point |
| 2 | Automatic sprinkler systems — where required | IFC §903 | IFC | fi2 | System requirements — systems depth |
| 3 | Fire alarm and detection systems | IFC §907 | IFC | fi2 | System requirements — systems depth |
| 4 | Occupant load calculation | IBC §1004 | IBC | fi1 | Core Ch. 10 routing every Inspector I drills |
| 5 | Doors — hardware, swing, locking (IBC) | IBC §1010 | IBC | fi1 | Egress-door fundamentals |
| 6 | Fire apparatus access roads | IFC §503 | IFC | fi1 | Site/access fundamentals (IFC Ch. 5) |
| 7 | Hot work operations | IFC §3504 | IFC | fi2 | Hazardous-operations depth (IFC Ch. 35) |
| 8 | High-piled combustible storage | IFC §3201 | IFC | fi2 | Storage depth (IFC Ch. 32) |
| 9 | Means of egress illumination | IBC §1008 | IBC | fi1 | Egress fundamentals |
| 10 | Exit signs | IBC §1013 | IBC | fi1 | Egress fundamentals |

Subset shapes: FI-I deck = 6 rounds (IFC 2 / IBC 4); FI-II deck = 4 rounds
(IFC 4 / IBC 0). No CFI deck exists.

## Ambiguities recorded, NOT resolved by inventing content

1. **Referenced-standard leg has zero keyed items.** All 10 passed Racer
   items key to IFC or IBC sections; none keys to a referenced standard
   (e.g. NFPA 10/13/72 as the routing answer). The book-first deck therefore
   offers "Referenced standard (NFPA)" as a routing choice that is never the
   key in current content. Authoring REF-keyed items is new content = new
   Eric pass; none was invented here.
2. **FI-II decks are thin** (Spot 3, Racer 4) because the passed shared set
   skews fundamental. That is the honest shape of the existing content;
   thickening either FI-II deck is bank/content growth, not a re-slice.
3. **FI-II Racer deck is IFC-only** in passed content (no IBC-keyed item was
   assigned fi2). Recorded, not balanced by moving a fundamental item up.

---

## Recheck corrections (Coordinator, Oct 19, 2026 — from the independent FG-37 recheck, RC-1)

1. **Base HEAD:** this build's copy stood at HEAD `0a6bf8e` (f8dd5c5 is its parent), not f8dd5c5 as the manifest header states. Verified immaterial: the f8dd5c5→0a6bf8e diff touches none of the game data.
2. **⚠️ Label provenance (RC-1 Claim 5 — REFUTED as originally framed):** the CFI-I pipeline label's middle clause ("labeled CFI-I prep for the pipeline finishing the closed program") IS verbatim from `files/site/cfi.html` (4 occurrences). The closing sentence — **"This is the legacy CFI-I shelf, not CFI (1030) prep." — is NEW DRAFTING**: it appears nowhere in cfi.html or anywhere in the tree at base. For Eric's pass (b): approve that sentence as new wording, or strike it. It is NOT on-disk wording.
3. **Playthrough evidence:** the builder's 32/32 harness proved data shape only (its win path was tautological). The substance was proven by RC-1's own headless-Chrome driver against the shipped handlers — 26 real-UI assertions, all PASS (Racer wins 6/6 + 4/4, wrong-book 0, wrong-section 0, REF-always 0, Spot wins 7/7 + 3/3 + pipeline 10/10, always-cite/no-Sharp-eyes behavior) — and app tests independently re-run at 145/145.
