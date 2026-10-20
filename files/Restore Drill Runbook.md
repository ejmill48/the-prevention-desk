# Restore Drill Runbook — The Prevention Desk

**Purpose:** recover the production Supabase database (project `pxxcdevkijadvrewuqur`, us-east-1) after data loss, corruption, or a bad migration — and prove the recovery worked before traffic returns.
**Status:** REHEARSED on the dev project (`imautqjkwvabsmsvovqa`) on Oct 18, 2026 — logical path end-to-end (backup → restore → verify → cleanup). Record: `hidden_files/Ops Repairs - Flake and Restore Rehearsal - 2026-10-18.md`.
**Owner:** DevOps (acting: Code Pro) · **Approver for a production restore: Eric** (a restore is destructive and irreversible — see Abort rules).

---

## 0. What exists today (verified Oct 18, 2026, via the Management API)

| Fact | Production | Dev |
|---|---|---|
| Postgres | 17.11 | 17.11 |
| WAL-G (physical backup machinery) | enabled | enabled |
| **PITR (point-in-time recovery)** | **OFF** (plan tier) | **OFF** |
| **Physical backups on file** | **NONE (`backups: []`)** | **NONE (`backups: []`)** |
| App schema | 12 public tables, RLS on all 12, products = 37 | public schema currently EMPTY (see §6) |

**Consequences — read before any drill or incident:**
1. There is **no point-in-time recovery** on this plan. Recovery granularity is "the last backup," never "five minutes before the accident."
2. There is **no physical backup to restore from right now**. Until the backups list is non-empty, the ONLY recovery asset is a logical export we take ourselves (§3) plus the migration files (`webapp/supabase/migrations/0001–0010`), which can rebuild the schema from nothing.
3. A dashboard physical restore (when a backup exists) is **whole-project and destructive**: it overwrites the live database with the backup's state. There is no restore-to-scratch on this tier (the account is at its 2-project free-plan maximum; a third project cannot be created for a side-by-side restore).

## 1. Preconditions (check ALL before touching anything)

- [ ] Eric has approved a production restore in this incident (or the sitting-week drill window is open).
- [ ] `GET /v1/projects/pxxcdevkijadvrewuqur/database/backups` re-read **in this session** — record what it shows TODAY; do not trust this runbook's snapshot.
- [ ] A logical export (§3) of the CURRENT (even if damaged) state is taken first, whenever the database is reachable — a failed restore must never destroy the evidence or the least-bad copy.
- [ ] Migrations 0001–0010 are present in the tree (`webapp/supabase/migrations/`).
- [ ] The app is taken offline or the incident commander has accepted writes-during-restore (default: **offline** — a restore racing live writes loses them silently).
- [ ] You know which path you are on: **Path A** (physical, §2) or **Path B** (logical, §3). Path A requires a non-empty backups list.

## 2. Path A — physical backup restore (dashboard / Management API)

Use when: a physical backup exists AND the whole database should return to that backup's moment.

1. Dashboard → project `pxxcdevkijadvrewuqur` → Database → Backups → choose the backup → Restore. (API equivalent: `POST /v1/projects/{ref}/database/backups/restore` with the backup id.)
2. The project restarts and is unavailable during the restore. **There is no progress signal worth polling more than every few minutes; do not re-trigger.**
3. When the project reports ACTIVE_HEALTHY, run the full verification set (§4) — a restore that "completed" is not a restore that worked.
4. Expected loss: everything written after the backup. State that loss plainly in the incident record (orders, attempts, entitlements) before Eric decides on re-opening.

## 3. Path B — logical export / import (the rehearsed path)

Use when: no physical backup exists, or only part of the data is damaged, or a surgical table-level recovery is safer than a whole-project overwrite. This is the path rehearsed on dev on Oct 18, 2026 (backup 0.67 s / restore 0.66 s at rehearsal data volume — times scale with data; production's seeded catalog is small, member data grows it).

**Export (creates the recovery asset):**
1. Full-schema dump with a real client when available: `pg_dump` against the project's direct connection string (dashboard → Settings → Database → Connection string), `--schema=public --no-owner`, saved OUTSIDE the repo with the date in the filename. (The build VM has no `pg_dump` installed as of Oct 18, 2026 — install postgresql-client or run the dump from any machine with the connection string; the password is Eric's to enter, never stored in files.)
2. No-client fallback (what the rehearsal exercised): per-table structure+data copy plus a manifest, via SQL — for each public table: `CREATE TABLE backup_<date>.<t> (LIKE public.<t> INCLUDING ALL); INSERT INTO backup_<date>.<t> SELECT * FROM public.<t>;` and capture the security manifest (RLS flags + policy definitions + function definitions — `pg_policies`, `pg_class.relrowsecurity`, `pg_get_functiondef`). **The manifest is not optional: `LIKE INCLUDING ALL` does NOT carry RLS enablement or policies.** A backup without its manifest restores a database whose data is present and whose protections are silently OFF.

**Import (restore from the export):**
1. Rebuild the schema from the migration files if the target is empty; otherwise restore into the existing schema table by table.
2. Load data (reverse of export), then **re-apply functions, RLS enablement, and policies from the manifest** — functions BEFORE the policies that call them (e.g., the questions policy calls `is_plus` / `has_product`).
3. If restoring into a non-`public` schema (side-by-side verification), re-apply the platform grants (`anon`/`authenticated` schema usage) — new schemas do not inherit them (rehearsal finding).
4. Run the full verification set (§4), including the functional RLS probe.

## 4. Verification queries (run ALL; every line must match)

```sql
-- (a) Table census: expect 12 public tables.
select count(*) from pg_tables where schemaname = 'public';

-- (b) RLS: expect rls = true for every row (12 rows).
select c.relname, c.relrowsecurity as rls
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' order by c.relname;

-- (c) Policy census: compare against the pre-incident manifest (or, cold,
--     against a fresh dev rehearsal). Any missing policy = STOP.
select tablename, count(*) from pg_policies
where schemaname = 'public' group by tablename order by tablename;

-- (d) Catalog: expect products = 37 and this checksum on the seeded catalog
--     (checksum valid while the seed is migration 0002's; recompute after
--     any catalog change and update this runbook).
select count(*) as products,
       md5(string_agg(md5(to_jsonb(p)::text), ',' order by slug)) as products_md5
from public.products p;
-- products_md5 recorded Oct 18, 2026 (dev rehearsal, real 0002 seed):
--   13ffe18a6853fb1d0bdc5b4c4e18d76b

-- (e) Functional RLS probe (run as the anon role): the catalog is public,
--     entitlements must be invisible.
set role anon;
select (select count(*) from public.products)    as catalog_readable,  -- expect 37
       (select count(*) from public.entitlements) as entitlements_seen; -- expect 0
reset role;
```

Plus the app-level checks from the launch hard gate (login, a known member's library/entitlements read back correctly) before traffic returns.

## 5. Rollback / abort rules

- **Before** the restore starts: abort is free — stop, re-plan.
- **After a Path A restore starts:** there is no undo inside the platform. The pre-restore logical export (§1, §3) is the only way back; if it was skipped, say so in the incident record in those words.
- **Path B restores** into a scratch schema first whenever the damage allows it; promotion to `public` happens only after §4 passes on the scratch copy.
- If §4 fails on a restored production: keep the app OFFLINE, keep the restored state untouched for forensics, and return to Eric with the failing lines — do not improvise a second restore over the first.

## 6. Production-day differences (what the rehearsal could NOT prove)

1. **Dev's public schema is empty.** The rehearsal built its source from the real migration DDL (0001 + 0002: 7 tables, 37 seeded products, 8 policies, 2 functions) inside scratch schemas because dev carries no app tables to back up. Table-level proof covers migrations 0001–0002 only; the remaining tables (0003–0010: attempts, tutor, vouchers, TEI, flags, run state, library, grade marks — 12 public tables in production) follow the identical procedure but were not individually exercised.
2. **Excluded from the scratch rehearsal:** the `handle_new_user` trigger on `auth.users` (hooking dev's live auth was out of bounds) and all `auth` schema data (users). On production-day, auth data rides the physical backup / platform export only — the logical path in §3 covers `public`; a recovery that loses `auth.users` loses the accounts the public rows point at. Treat auth as its own line in any real incident.
3. **Data volume:** rehearsal data was 37 products + 25 synthetic rows; backup/restore were sub-second. Production with real members will be slower — the procedure is identical, the patience required is larger. Measure and record actuals during the sitting-week drill.
4. **FK-heavy tables** (entitlements/orders/attempts reference profiles → auth.users) could not be content-verified in rehearsal (dev auth is empty); their row-count and checksum verification runs for the first time on production-day's drill — on the pre-restore export, not on live data experiments.
5. **The sitting-week drill itself:** run §3's export + a scratch-schema restore + §4 against PRODUCTION as the source (read-only export; scratch target dropped afterward). That drill — not this rehearsal — is the TDOC-5 evidence for the launch hard gate.
