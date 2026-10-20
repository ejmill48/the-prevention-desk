# Ops Repairs — Tutor-Audit Flake Root Cause + Restore-Drill Rehearsal — 2026-10-18

From the Manager & Team Capability Review's gap #5 ("Platform and ops rigor lags product rigor… the TDOC-5 restore drill has never been executed… the tutor-audit flake (72/74 → 74/74 on re-run) is disclosed repeatedly and root-caused never"). Two repairs, both executed Oct 18, 2026. Production was NOT touched (one read-only backups-metadata GET excepted, noted where used). No pipeline ran on the goal tree; all reproduction ran in an isolated copy (`~/workspace/tmp-repro-flake/`).

---

## Part 1 — The tutor-audit flake: ROOT-CAUSED (two defects, one intermittency mechanism + one latent deterministic failure)

### The observed pattern (from the loops' own records)
- TEI Build (Oct 17), Trust Fix Loop, Finder Recheck (Sim Deadline), Provenance Fix Loop, PR-1 Build, Taste-Cutoff Build: first runs report **72/74**, failing exactly **E3** ("provider calls for the day = cap (got 0)") and **F2** ("qotd cache row exists for today's pick"); identical re-runs pass **74/74** with no code change. Every loop disclosed it; none root-caused it.

### Defect 1 (the intermittency) — non-atomic whole-file dev store + a reader that converts torn reads into phantom content failures
**Mechanism.** The dev tutor store (`webapp/lib/tutor/store.ts`, `DevTutorStore`) persists by rewriting the ENTIRE `.devdb-tutor.json` (5,242,187 bytes) with a single non-atomic `fs.writeFile` on **every** mutation — every message logged, every usage consume, every conversation created. The audit reads that file directly (`readTutorDb()` in `webapp/scripts/tutor-audit.mjs`) and — critically — its `catch` returned an EMPTY database shape on any parse error. A read landing mid-write therefore doesn't fail loudly; it asserts against a phantom empty store:
- E3's fresh race user "has" 0 provider calls → `got 0` (a stale-but-valid read could only ever show 1–4; **exactly 0 is the fingerprint of the catch→empty path**).
- F2's `explanations["qotd:<pick>"]` is absent → "row missing".
- Both checks pass on re-run because the re-run's reads usually land between writes (and F2's row, once generated, persists from the first run).

**Measured proof (isolated reproduction, scratch copy, server on :4199):**
- A 5 ms-interval poller doing exactly the audit's read (readFileSync + JSON.parse) during E3-shaped traffic (4 sequential + 10 parallel chats ×3 users): **624 of 2,116 reads (29.5%) were torn** — 391 sightings of a 0-byte file, the rest partial (524,288 … 4,808,704 bytes, "Unterminated string" at the cut point).
- During a 30 s quiet window (no writes): **0 torn reads in 1,225 polls**, min size = full size. Writes are the cause; no writes, no tears.
- The same phenomenon was observed **live on the goal tree** during this investigation: a read-only parse of the goal tree's `.devdb-tutor.json` (while another lane's battery was writing it) failed with `Unterminated string in JSON at position 267974`.
- Aggravator, documented in the loops' own words ("a run that followed a killed batch process"): servers orphaned by killed runs keep the file as a write target and can regress it with a stale in-memory snapshot. The audit's own server-management comments describe the orphan hazard. Orphans are not required for the flake — a single well-behaved writer under the audit's own load produces it — but they widen the window.

**Fix landed (audit tooling — `webapp/scripts/tutor-audit.mjs`; the file has exactly one canonical copy, no tooling sync needed):**
1. `readTutorDb()` is now a **settled read**: if the file exists, it retries parse for up to 20 × 150 ms and returns the first parseable state; every absorbed tear is counted and **printed in the run summary** ("N torn dev-store read(s) absorbed…"), so the hazard stays visible instead of silently passing. A file that never parses **throws** (loud infrastructure failure recorded by the section wrapper) — it can never again masquerade as an empty store. A nonexistent file remains a legitimate empty store (first-run path preserved). Side benefit: F1's poison-the-store step previously wrote back whatever `readTutorDb()` returned — on a torn read it would have written the empty husk over the real store; it now fails closed instead.

**Fix specified, NOT landed (product code — `webapp/lib/tutor/store.ts`, dev store only; production runs on Supabase and is unaffected):** make `persistTutorDb()` atomic — write `TUTOR_DB_PATH + ".tmp"` then `fs.rename()` over the target (rename is atomic on the same filesystem; readers then see the old file or the new file, never a partial one), and serialize persists through a promise chain so concurrent mutations can't complete out of order. With that landed, the audit's settled-read becomes belt-and-braces. Recommend scheduling with the next tutor-store touch; it is a ~10-line change but it is product code and was out of this pass's bounds.

### Defect 2 (latent, deterministic — found by the root-cause work, NOT the historical flake) — the audit's QOTD replica pool diverged from the server's pool on Oct 18
`lib/questions.ts` builds the server's QOTD pool as unflagged **single-answer** items only (`(q.type ?? "single") === "single"` — the Wave 2 EMT bank carries 20 TEI items: 12 `multi` + 8 `order`). `tutor-audit.mjs`'s replica omitted the type guard: **audit pool 500 vs server pool 480**. The draws coincided on Oct 16–18 only because (day − 20742)·89 was small and the pools share an identical prefix up to the first TEI item. Verified against the live bank files: picks agree on days 20743/20744/20745 (emt-118 on 20745 for both) and **diverge on 351 of the 365 days starting Oct 19, 2026 (day 20746: audit draws fi1-007, the server draws fi1-027)**. Had this not been caught, F2 would have failed on ~96% of days from tomorrow — deterministically, not intermittently — and its citation sub-check would have graded the landing block against the wrong question's citation. **Fix landed** in the same audit file: the replica now applies the server's exact guard, with the divergence documented in the comment (verified day-by-day for 20742–21106 during the fix).

### Verification of the fixes
Executed in the isolated scratch copy (patched script; ports shifted to 4199–4203 so nothing could collide with lanes working on the goal tree; scratch bank state restored to the goal tree's current files before the runs — one copy caveat: the scratch `emt.json` initially caught a 1-question TEI fixture mid-swap from a concurrent lane's work and was re-copied from the goal tree's restored 150-question file, verified before use):
- **Run 1:** interrupted by a VM reboot at section C2 — zero failures through G1/A3, D1, D2, A1 (150/150), F1, B (25/25), C1 (10/10).
- **Run 2: 74 passed, 0 failed.** E3: "provider calls for the day = cap (got 5)" · F2: block cites today's citation + "qotd cache row exists for today's pick" ✓.
- **Run 3: 74 passed, 0 failed** (consecutive) — E3 got 5, F2 row present.
- The absorbed-tears counter printed in neither clean run (no read needed a retry at assertion time — the hazard is probabilistic; the direct poller measurement above, 624 torn reads in 2,116 under burst load vs 0 in 1,225 quiet, is the mechanism evidence, and the settled read removes the conversion of any future tear into a phantom content failure).
- Replica-pool fix verified arithmetically against the live banks: audit pool now 480 = server pool; draws identical for days 20742–21106.

---

## Part 2 — Restore-drill rehearsal (DEV project `imautqjkwvabsmsvovqa`)

**Runbook produced:** `files/Restore Drill Runbook.md` (preconditions, both restore paths, the verification query set, abort rules, production-day differences).

### Platform facts (Management API, read in this session)
- Dev: PG 17.11, `walg_enabled: true`, **`pitr_enabled: false`**, **`backups: []` — no physical backups exist.**
- Production (read-only metadata GET): identical posture — WAL-G on, **PITR off, zero backups on file**. On the current plan there is NO restore-from-platform asset until a backup exists; the runbook's production preconditions say so in the first table.

### The rehearsal as run (all inside scratch schemas on dev; dev's live state untouched)
Dev's `public` schema is **empty** (no app tables — auth schema holds no users either), so the source was built from the REAL migration DDL: 0001 + 0002 transformed `public.` → `rehearsal_src.` (the ONLY content changes: schema qualifier, the two helper functions' pinned `search_path`, and the exclusion of the `handle_new_user` trigger on `auth.users` — hooking dev's live auth was out of bounds; the exclusion is recorded in the runbook §6).
- **Source state:** 7 tables (profiles, products, entitlements, orders, questions, attempts, attempt_answers), **RLS enabled on all 7**, **8 policies**, 2 functions (`is_plus`, `has_product`), **products = 37** (the real 0002 seed; md5 `13ffe18a6853fb1d0bdc5b4c4e18d76b`), questions seeded with 25 synthetic rows for a second content checksum.
- **Backup (0.67 s):** per-table `CREATE TABLE (LIKE … INCLUDING ALL)` + `INSERT SELECT` into `rehearsal_backup`, plus a manifest captured from `pg_policies` / `pg_class.relrowsecurity` / `pg_get_functiondef` (the manifest is mandatory — `LIKE` does not carry RLS or policies).
- **Restore (0.66 s):** from the BACKUP (never from source) into `rehearsal_restored`: functions first (restored policies call them), tables + data, RLS re-enabled, all 8 policies recreated from the manifest with schema substitution.
- **Verification — exact match:** structure (7 tables, RLS true ×7, policy counts identical: profiles 2, all others 1), **products 37 with md5 identical to source**, questions 25 with md5 identical to source (`c86f5908504627c72e17c50ecf468915`).
- **Functional RLS probe (as role `anon`):** restored products readable = **37** (catalog policy works), restored entitlements visible = **0** (owner policy holds). One rehearsal finding baked into the runbook: a fresh schema carries NO platform grants — restoring into a non-`public` schema must re-apply `anon`/`authenticated` usage grants before the probe (or the app) can read anything.
- **Cleanup + untouched-baseline proof:** all three `rehearsal_*` schemas dropped; post-check: rehearsal schemas 0, **public tables still 0**, auth.users still 0 — dev's live state byte-identical in shape to before the rehearsal.

### What the rehearsal could NOT prove (carried into the runbook §6 as production-day differences)
- Tables from migrations 0003–0010 (production has 12 public tables; the rehearsal exercised 0001–0002's 7) — same procedure, not individually run.
- `auth` schema (users) and the `handle_new_user` trigger — platform-backup territory only.
- FK-heavy tables' content checksums (dev auth is empty, so entitlements/orders/attempts carried 0 rows) — first real exercise is the sitting-week drill against production as a read-only source.
- Physical/dashboard restore (Path A) — untestable while `backups: []`; the sitting-week precondition is to confirm a backup exists or take the §3 logical export first.

**TDOC-5 status after this pass:** the drill is REHEARSED and the runbook exists; the sitting-week production-source drill remains the hard-gate evidence, exactly as TDOC-5 specifies.
