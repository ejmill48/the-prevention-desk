# Root `.gitignore` audit

Snapshot audit of the repository tree against the root `.gitignore`. Matching
was checked against both tracked paths and files/directories currently present;
file contents were not inspected. A pattern with no current match can still
apply if such a path is added later.

## Pattern-by-pattern results

Each active root rule is quoted exactly as written. None currently matches a
path in the repository tree.

| `.gitignore` pattern | Current match |
| --- | --- |
| `webapp/node_modules/` | None |
| `webapp/.next/` | None |
| `webapp/.devdb.json` | None |
| `webapp/out/` | None |
| `**/.env` | None |
| `**/.env.*` | None |
| `!**/.env.example` | No current `.env.example` path to unignore |
| `hidden_files/sitting-rehearsal-2026-10-21/rotation/rehearsal-keys.env` | None |
| `.DS_Store` | None |
| `*.log` | None |
| `files/paid-masters/` | None |
| `hidden_files/launch-records/` | None |
| `webapp/hidden_files/` | None |

## Findings

- **Tracked build output:** 59 tracked files are under
  `webapp/scripts/tutor-gate/.build/`, including
  `webapp/scripts/tutor-gate/.build/lib/tutor/cache.js` and
  `webapp/scripts/tutor-gate/.build/package.json`. The repository's
  `webapp/LINT-POSTURE.md:3` and `:274` describe `.build` trees as generated output
  and says they are never hand-edited. No root pattern covers `.build`, so
  these tracked build artifacts are not excluded by the root `.gitignore`.
- **Local environment files and caches:** No current `.env*` paths or tracked
  `.env`/`.env.*` files were found. No current dependency, Next.js output,
  database, log, or OS/editor-noise paths matched the corresponding root
  patterns.
- **Possible source-file exclusions:** The broad directory rules
  `files/paid-masters/`, `hidden_files/launch-records/`, and
  `webapp/hidden_files/` would ignore every descendant regardless of file
  type, including authored source placed there. `**/.env.*` applies to any
  basename beginning `.env.`, not only environment-value files; it could catch
  a source-like file with that name (the `.env.example` exception is narrower).
  `*.log` applies at any directory depth and could also match a source-like
  file using the `.log` extension. These are potential future collisions; no
  current source paths are matched by the root rules.
- **Nested ignore rule:** `webapp/next-env.d.ts` is tracked and matches
  `next-env.d.ts` in `webapp/.gitignore:41`, not a rule in the root file.
