# Implementation Report 195 — Row 3 bank seating propagation (FF-II + FI-II)

Dec 26, 2026. Isolated tree only. CLOSURE_ACTIVE · DEV_ONLY_UNVERIFIED ·
SME 0/152 isolated · scoredSimulationEligible:false · practice unscored ·
$0 · no deploy/merge/push/pricing/public claim. Talk to Dispatch dark.
ERG quarantine fenced, untouched.

## Authority

- Row 3 ruled C/B/B — Eric Miller, Dec 24 2026 20:24 PST, Gmail
  `1a2ab71b736ccb9c`: FF-II/FI-II bank-of-record = both labeled layers;
  FF2-M3/FI2-M4 seating = Inc14 rotating window; FF2-Q38 no hold.
- Eric Dec 26 2026 14:53 PST: "All of them. Do whats recommended" —
  FF-II packet D1–D6 + FI-II packet D1–D6 recommended executed:
  confirm + authorize propagation; ff2-099 hold; ff2-111 serve in both
  academies; layered both; 2021 carriers; both 037s carried flagged
  PLI-check-owed; rotating window; academy grain; legacy reviewStatus
  suppressed; citation-year normalization PLI after seating.
- Spec: `~/workspace/row3-propagation-spec-dec26/` (19,242 B, Catalog
  `14q3FCvE0muDyH-991gbhN0SFZeaxuTnY`), executed as specced §4–§7,
  §6-A hold variant. Search excluded; remediation labeled.

## What seated (per layer, never summed on any face)

- FF-II recovered (unchanged): 70 questions / 10 checks / 65 flashcards
  / 17 scenarios. Original layer: 150 envelopes, **149 seated**,
  **1 held** (`origpool:ff2-099`, empty citation, UNTRUSTED_CITATION,
  PLI citation owed; envelope/custody unchanged).
- FI-II recovered (unchanged): 76 questions / 10 checks / 65 flashcards
  / 14 scenarios / 18 exercises. Original layer: 191 envelopes,
  **191 seated** (2021 carriers incl. `fi2-037` + `fi2-timed-037`
  flagged PLI validity NOT VERIFIED).
- Envelopes 150 + 191 = 341; seated originals 340 + 1 held.
- Window: ff2 11/face × 14 faces, fi2 11/face × 18 faces; every
  servable original seats ≥once (journey J-orig.15).
- Face label exact: `Original bank — layered layer of record (Row 3)
  · academy-level binding` on lesson faces and remediation.
- FF2-Q38: serves exactly once, recovered layer, no hold, not
  duplicated (J-orig.18). Join Guard FF2-M3/FI2-M4 titles/module/track
  asserted from canonical registry: zero failures (J-orig.19).

## Changes

- `webapp/scripts/build-original-pool-layer.mjs` — per-track
  `layered-both` + rulingReference + heldFromSeating; ruled pending
  lines retired, unruled lines kept; stem-variant alsoIn tolerance.
  Payload `item` bytes verbatim (proven envelope-by-envelope vs
  pre-increment pins `0acb11c8…` / `52f7fbe0…`).
- Regenerated `original-ff2.json` 270,745 B
  `d0e82d233d1ca11c6942408873cc62d6b1c4246683769832c636a9acf2b7d1b5`;
  `original-fi2.json` 340,762 B
  `80296e86102b1595f6103b49432ca2eae42318ac3b53c365b80da4a27835fd47`;
  `original-manifest.json` 6,345 B
  `a3f156973420bd7ebb15ef9467988c6c894ccfe1668790188fbaf1505f51758f`.
- `webapp/lib/canonical.ts` — heldFromSeating exclusion in
  servableOriginalItems; gate logic otherwise unchanged;
  reviewStatus never on PracticeItem.
- `webapp/lib/practice-item-label.ts` — Row 3 label.
- `webapp/app/academies/remediation/page.tsx` +
  `webapp/components/RemediationPanel.tsx` — layer/attributionGrain
  carried through the field pick and rendered for original items
  (closes the unlabeled-catalog leak, spec §4.5).
- `webapp/lib/learner-search-index.ts` — comment only; search stays
  recovered-only by ruling.
- `webapp/scripts/journey-academies-harness.mjs` — J-orig rewritten
  gate-open (same-or-more checks, none deleted; shadow null-ruling
  rollback proof retained), key-fidelity derives original keys,
  remediation census 887 → 1,227, remediation prerender budget
  560,000 → 1,400,000 B (measured 907,741 B; ruled catalog growth,
  recorded here, not silent).

## Verification (worktree at f683252 + this increment)

- Journey: 1,235 passed / 0 failed (baseline 1,229/0), with build
  present so prerender checks measured.
- Build: `npm run build` exit 0, 558 pages, ingestion boundary
  BOUNDARIES HOLD.
- TypeScript: `npx tsc --noEmit` exit 0 (post-build types).
- ESLint touched files: 0 findings. Whole-tree count recorded in
  increment logs.
- Ingestion gate on seated package (149 ff2 + 191 fi2 payloads):
  ACCEPT, zero UNTRUSTED_CITATION rejects.
- Canonical route census: 152/152 bound. One route-check failure in
  the scratch worktree only (10r1 bundle staged outside the tree is
  absent at the worktree path) — re-verify at landing in the main
  isolated tree; not a bank-seating defect.
- Delivery leak probe: static scan clean (8,144 files); served leg
  blocked EADDRINUSE 3120 (other lanes' servers) — retry at landing.
  Gate-posture probe likewise blocked; retry at landing.
- Browser/device/screen-reader: NOT TESTED in this lane (no live
  browser; prerender HTML evidence only: FF2-M3-L01 + FI2-M4-L01 carry
  origpool items + Row 3 label; remediation carries 340 unique
  origpool ids with serialized layer).

## NOT VERIFIED / holds standing

Key/citation correctness of the 341 NOT VERIFIED (PLI/SME track).
ff2-099 held pending PLI citation. fi2 037 validity PLI-owed.
ff2-111 = do-071 dedupe still open (serves in ff2; D/O outside ruled
sequence). Legacy `lib/exam-sets.ts` ff2-099 inclusion pre-existing,
untouched, flagged. Slappy2 acceptance owed (spec §9 rows R1–R11).
Rollback: revert this one commit; manifest returns candidate/null.

## Landing verification (main isolated tree, after Inc194)

Cherry-picked onto Inc194 (`4522b4a`, lint estate 69 → 0) clean, no
conflicts. Main tree: build exit 0 (558/558), journey 1,240/0,
tsc exit 0, ESLint whole-tree 0 errors / 0 warnings (estate 0
preserved), canonical route ALL CHECKS PASSED, census 152/152.
Leak/gate served legs still blocked by other lanes' servers on
3120–3123 at landing; static leak scan clean. Retry owed when ports
free — named, not waived.
