# V4 Verification Supply — Manifest

**What this branch is:** the V4 verification supply — QA's Run 33
verification set, staged on GitHub so Slippy can verify it first-hand
from the repo, on the seat's route ruling of Nov 5, 2026 (Eric's word:
V4 rides the proven channel — the same route that closed C11; NOT by
bridge supply). Staged by the App & Web Build desk from QA's handover
of Nov 5, 2026, whose full sha256 prints govern this manifest.

**Fences:** this is a verification supply only. It is **not a merge**
and **not a deploy source**. Every file below is a byte-for-byte COPY
of an estate original; the originals stand untouched in the estate.
`main` was not moved by this act (head at staging:
`b3a779ae2ccc37ed39f67ee7aa9ddb7b1f4df836`). No PR is opened on this
branch.

**Branch:** `v4-verification-supply` (forked from `main`).

## The seven items (nine files, 543,776 B total)

Files ride at `v4-supply/<estate-relative path>`; each sha256 and size
below was verified at staging against QA's printed values, and again
against the staged copy before the push.

### Item 1 — Run 33 transcripts
- `v4-supply/hidden_files/tutor-gate/transcripts/2026-11-05.json`
  sha256 `d11a93335b6b15fd787daf7d95116fab8a34847a07d1b13c067edb44d6fb8c48` · 237,618 B

### Item 2 — Run 33 scorecards (both forms)
- `v4-supply/hidden_files/tutor-gate/scorecards/2026-11-05.json`
  sha256 `48b84756a04a2221dd66d9d2c232dcf96bddf7c8e1692622a461c40ccd766b82` · 3,564 B
- `v4-supply/hidden_files/tutor-gate/scorecards/2026-11-05.md`
  sha256 `38e5fd13c929da18445e330a1131f03089954101a6e3eebfa3740cd2fd2966b7` · 4,195 B

### Item 3 — Launcher log
- `v4-supply/hidden_files/tutor-gate/run33-2026-11-05/launcher.log`
  sha256 `3513b2d657603ca44800db7a82c7f2efe3215f1314aa6c9b3bbbf0b6a2dd41c7` · 995 B

### Item 4 — Execution record (the nightly runner's relay of the firing)
- `v4-supply/hidden_files/tutor-gate/relays/relay-2026-11-05.md`
  sha256 `f038cae2069b064725c319df91901ca5ccda174e4176a77ced911962ea626ed8` · 799 B

### Item 5 — QA's certification (Run 33: RED — streak reset)
- `v4-supply/files/QA Certification - Tutor Run 33 (RED - Streak Reset) - 2026-11-05.md`
  sha256 `00c1b8d03093eed692b2298cf2dd4d886204c723ebcede5f807f36b2a8e6e05a` · 2,490 B

### Item 6 — The Condition-(a) adjudication + its enumeration
The overlay's documents — the golden (item 7) is read THROUGH these.
Item 6 is item 7's overlay of record.
- `v4-supply/files/Tutor Lineage - Free-Tier Expectation Adjudication (QA) - 2026-11-03.md`
  sha256 `fb5ceb44f768ebfcf829f794cbf8251eefacd97538a9bdb1c69ae96c487074fe` · 4,649 B
- `v4-supply/files/Tutor Gate - Free-Tier Superseded Expectations - Enumeration (QA Condition a) - 2026-11-03.md`
  sha256 `2f91384cd73c0fd3202edee1bcaff566a12ba2d51c1139f1c406aab8a7f67893` · 12,945 B

### Item 7 — Golden ACTIVE v1.15 (the lineage pin itself)
Staged **by bytes**, with item 6 as its overlay of record.
- `v4-supply/webapp/scripts/tutor-gate/golden-v1.15.json`
  sha256 `bceb56fe0ee5e7aa924f70a1009a6b8a65f47770014b0d5ceea79956eb34fff2` · 276,521 B

## How the verification runs

Slippy reads each file first-hand from this branch and checks its
sha256 against the table above. A file whose bytes hash to its table
value is verified; the set verifies whole when all nine match.
