# V1 Carriage — Revival Composition, Re-Frozen Set (args ae842f25…)

**This branch is a verification carriage.** It exists so an independent
verifier (Slippy) can read the exact composed bytes of the revival
composition's re-frozen set first-hand via GitHub, and check them
hash-by-hash against the V1 manifest. **It is NOT a merge candidate and
NOT a deploy source.** `main` is untouched by it. Nothing on this branch
should be merged, deployed, or treated as the estate's working tree.

## What it carries

- The **sixteen changed logicals** of the revival composition at their
  **composed bytes**, under `webapp/` at their estate paths.
- The branch's record, under `files/`:
  - `Revival Set - V1 Manifest for the Re-Frozen Set (ae842f25) - 2026-11-05.md`
    — the manifest of record (supersedes the Nov 5 pre-freeze manifest whole).
  - `Revival Composition - Freeze Report v2 (Re-Freeze with the Section 5 Conform) - 2026-11-05.md`
    — the freeze report of record.
- This file, naming the provenance.

## Provenance

- **Custody source:** the composition's own custody — the materialized
  payload tree `~/workspace/tmp-build/revival-comp/payload-tree-v2/`
  (the tree the revival's proof builds ran on and PLI's byte-check read).
  Every file below was committed from that custody, byte-for-byte, not
  from any working tree.
- **Governing args:** sha256
  `ae842f25b0047fde7982d62605414d1d1bd5cc536ff5e3e4168d1dd0ed941289`
  · 277,550 B · 2,463 entries, composed on the sixth composition's fired
  args (`bff9d0aa…`; production `dpl_9keSpZ6udJ6g63Y4UFQkmBwxL5W5`).
- **Why custody bytes rather than a working-tree commit:** no branch or
  commit anywhere carried this set's bytes — the set was built Nov 4–5
  in a working tree and composed in payload space. Row 12,
  `app/cert/[slug]/page.tsx`, is a payload-space lift (the sixth's landed
  bytes + the one §5 X-4 hunk) whose composed bytes exist in **no tree**:
  the working tree's [slug] carries Intros 3+4's unserved doors, which do
  NOT ride this set. Committing the working tree would have carried the
  wrong bytes for that file and unverifiable bytes for the rest. The
  carriage therefore commits the custody's bytes, and this file names
  that plainly.

## The sixteen files (repo path · composed sha256, per the manifest)

| # | Repo path | Composed sha256 |
|---|---|---|
| 1 | `webapp/app/kit/ff1/page.tsx` | `cdfbe0c09a1c04fec16dfe032225396c3c0ca3948f1182d501ed35b16d5f94e6` |
| 2 | `webapp/lib/products.ts` | `6b2ace28bd66e3c148396e2625cebeb24a751a03a7af7029df4103d4101c6128` |
| 3 | `webapp/lib/includes-lines.ts` | `88e6cfe1d26cdc418ded06d9d5367c61027dbddd8d0326cdbcdbbb6732d801d7` |
| 4 | `webapp/app/pricing/page.tsx` | `d57d81f6c006a4d84497491cfbc9012a9665a3af6c4d9c2d54f080a02d1377fc` |
| 5 | `webapp/app/one-pager/page.tsx` | `8db49b78170a973f0fc9ce2fcc0735b56bb7ce38bca507a1e860de763b513cd7` |
| 6 | `webapp/app/page.tsx` | `be0deb2589ea5b46ad615b543eb57a69dcd1fead2efe0bd98de45cb7a88291ce` |
| 7 | `webapp/app/bureau/training-officer/page.tsx` | `80887ce660d66e8613ab4d506fcc98d34c920bead6542ed325e3ac6324002367` |
| 8 | `webapp/components/DispatchChatBox.tsx` | `74ca73ab0c959bdd6f5809e7284298d0380e1a5ce396a14958e06a783ec6cd72` |
| 9 | `webapp/components/TutorExplain.tsx` | `1e11cb6aa1e8249d50c637edd8a911737c2029158652393648e7904c46ccbbee` |
| 10 | `webapp/components/TutorCoach.tsx` | `af91aea6ddcef66592c30ac4b4ecfe79582a45720fc02a1d8697b4a891e200c0` |
| 11 | `webapp/components/QuizEngine.tsx` | `7140a1ef2964d79035017d22076215e0d2262096546512b2d7a21e0914f3d4ce` |
| 12 | `webapp/app/cert/[slug]/page.tsx` | `43cfa564e2bf10d2c6f67b8a9dde808ac39c29d72565a966884b2f45b8226bf8` |
| 13 | `webapp/app/cert/driver-operator/page.tsx` | `6e44e92ee9e387678f919fb8347f4e0989bc1f1ec0cc440334b8b5167ab76433` |
| 14 | `webapp/app/cert/fire-officer-1/page.tsx` | `d22aff6b1b08baf8fe7124760680ef467a1fe99113accc2e731335b23840d3c2` |
| 15 | `webapp/app/cert/hazmat-awareness/page.tsx` | `d0005cee7a8fdf549f10cf47aff81adae09faebddc0c1fb8a5732c7d4a56ffae` |
| 16 | `webapp/app/cert/hazmat-operations/page.tsx` | `c6403a90d80e0736f29da66683e9a821d6d3f2cb732eab7f7032b51834581405` |

Four of the sixteen (rows 3, 7, 8, 14) do not exist on `main` at all —
`main` (the Nov 4 bank sync) predates the builds that created them; the
carriage creates them at their estate paths. The other twelve replace
`main`'s older bytes on this branch only.

## Verification

Hash each file above (sha256 of its bytes) and compare against this
table and the manifest. The return is clean or divergent, per file.
V1 stands BLOCKED, not passed, until that return lands.

## C11 supplement (added by a later commit on this branch)

The manifest's two **verify-only identity lines** (C11: `app/kit/fi2/page.tsx`
and `lib/library.ts`, not in the delta) name values taken against the
composition's **payload base (production)**. Slippy's V1 return showed
this branch — sitting on `main` — could not reproduce them, because
`main`'s copies are a **different base**: fi2 at `e92bbd5b…` ·
library.ts at `e62b31c9…`. The reconciliation proved the claimed values
against the custody bytes exactly, and the manifest now carries an
**ERRATUM** section naming the base precisely (see the manifest under
`files/`, "ERRATUM — the C11 identity lines' base, named exactly").

So the payload-base bytes themselves ride this branch at a named
supplement path — as evidence for those two lines, **not** as estate
files and not a silent replacement of the branch's `webapp/` copies
(which remain `main`'s bytes for these two files):

| Supplement path | Payload-base sha256 | Bytes |
|---|---|---|
| `c11-supplement/app/kit/fi2/page.tsx` | `c2d92bfe119515b384d9462eb64464c785abac134288b44b6bb483b3c9c4e3e8` | 19,247 |
| `c11-supplement/lib/library.ts` | `a90b51f00c4e50251786d76310210f81401c7d3ae1948fed963cfbfd3a255166` | 30,515 |

Source: `~/workspace/tmp-build/revival-comp/v1-c11-supplement/`, staged
from the composition's custody (payload tree v2), hashes re-verified at
staging. Hash these two files against this table and the erratum to
close C11 first-hand.
