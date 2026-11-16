-- 0070 — Fire & Rescue character records (Stage 2, Nov 10, 2026).
-- STAGED Nov 10, 2026 — NOT APPLIED. Applies at the Launch Sitting
-- with the staged set, under the sitting's own read-back discipline
-- (migration state is proven by live read-back, never by file
-- headers).
--
-- Record of record: files/Fire and Rescue STAGE 2 - Character
-- Service + City Hub Ring 1 - BUILD LANDING RECORD (App) -
-- 2026-11-10.md. The character service (lib/fr-character.ts +
-- lib/fr-character.server.ts) persists one character record per
-- member: the record (name · age band · presentation descriptors ·
-- voice set · starting background · uniform state · career chapter
-- · §16-keyed training state) rides as jsonb, sanitized by the pure
-- module before every write — the table stores only what the
-- sanitizer seats. No rendered-body field exists in the record
-- shape (GDD §14).
--
-- Posture (the estate's staged pattern): RLS enabled with NO
-- policies — service-role access only, exactly as the career
-- record's staged tables stand. Owner keying is by the session
-- user's id, resolved server-side; a payload never names an owner.

create table if not exists public.fire_rescue_characters (
  owner_id text primary key,
  record jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.fire_rescue_characters enable row level security;
-- No policies: service-role only.
