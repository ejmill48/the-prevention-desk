-- The Prevention Desk — 0022: crew-shared collections (FORK-3, ruled
-- by Eric Oct 21, 2026, 10:20 PDT — BUILD crew-shared collections,
-- pointers + notes only).
--
--
-- What the ruling requires, and how this schema encodes it:
--
-- 1) A Crew must exist as data. Today a Crew is only two product
--    slugs (crew-5 / crew-10, 0002) plus a manual seat-assignment
--    runbook: seats are ordinary entitlement rows (source='admin',
--    order_id = the ledger order_ref, e.g. PD-CREW-0001) granted into
--    each seat holder's own account. `crews` + `crew_members`
--    materialize that purchase's membership so "the members of one
--    Crew purchase" becomes a server query. Rows are populated at
--    the seat-activation grant moment by the server helper in
--    lib/collections.server.ts (activateCrewSeat) — the runbook's
--    grant step gains the crew/membership write; there is no
--    self-serve seat flow.
--
-- 2) A shared collection contains ONLY (a) pointers to Desk content
--    items and (b) member-authored notes. NEVER content: there is no
--    column anywhere in this migration that can hold question text,
--    an excerpt, or a copied passage. `collection_items` stores the
--    pointer (item_type + item_ref), the note, who added it, and
--    ordering — nothing else. Pointer validity is enforced by API
--    allowlist validation (the sanitizeFavoriteKey discipline of
--    0009), because a CHECK constraint cannot know the catalog.
--
-- 3) Sharing exists ONLY inside one crew. `collections.crew_id` is
--    NOT NULL on purpose: a nullable crew_id would silently create
--    private / cross-crew collections, and private notebooks (F-B)
--    are a separate, unruled fork. This build does not decide F-B by
--    accident — a private collection cannot be represented here.
--
-- Access posture, identical to member_favorites / exam_run_state
-- (0008/0009): RLS enabled with NO policies; every read/write goes
-- through the /api/member/collections routes with the service role.
-- Those routes take identity from getServerAccess()
-- (lib/entitlements.server.ts), check CURRENT crew membership on
-- every read (membership is never cached — removing a crew_members
-- row revokes collection access immediately), and resolve every
-- pointer through the READER's own entitlements at read time. A
-- reader who doesn't own the pointed item receives the pointer,
-- its pointer-safe metadata, and its notes — and zero content bytes.
--
-- Deletion: crew_members.user_id, collections.created_by, and
-- collection_items.added_by cascade from profiles, so account
-- deletion (lib/account.server.ts, whose auth delete cascades
-- profiles) removes the member's memberships, their collections
-- (and, via collection_id cascade, those collections' items), and
-- items they added to teammates' collections. crews.buyer_user_id
-- is SET NULL instead: the buyer leaving must not dissolve the crew
-- the other seat holders belong to. Deleting a crew (an ops act)
-- cascades its memberships and collections.

create table public.crews (
  id              uuid primary key default gen_random_uuid(),
  -- The Crew purchase this crew came from: the ledger order_ref the
  -- seat grants carry as entitlements.order_id (e.g. PD-CREW-0001).
  source_order_id text not null unique,
  buyer_user_id   uuid references public.profiles (id) on delete set null,
  product_slug    text not null references public.products (slug),
  created_at      timestamptz not null default now()
);

alter table public.crews enable row level security;

create table public.crew_members (
  crew_id        uuid not null references public.crews (id) on delete cascade,
  user_id        uuid not null references public.profiles (id) on delete cascade,
  -- The seat grant row this membership rides on (the runbook's
  -- source='admin' entitlement for the seat's {cert}-system slug).
  -- Null only for the buyer, who holds the pack, not a seat.
  entitlement_id uuid references public.entitlements (id) on delete set null,
  role           text not null default 'member' check (role in ('buyer', 'member')),
  joined_at      timestamptz not null default now(),
  primary key (crew_id, user_id)
);

alter table public.crew_members enable row level security;

create index crew_members_user_idx on public.crew_members (user_id);

create table public.collections (
  id         uuid primary key default gen_random_uuid(),
  -- REQUIRED — see header note 3. A collection belongs to exactly
  -- one crew; there is no private or cross-crew shape in this table.
  crew_id    uuid not null references public.crews (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  -- The 80-char cap sanitizeCollectionTitle() enforces in the app,
  -- stated in the schema too (parity with the note CHECK below —
  -- fix pass, while this migration is still unapplied).
  title      text not null check (char_length(title) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.collections enable row level security;

create index collections_crew_idx on public.collections (crew_id, created_at);

create table public.collection_items (
  id            uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections (id) on delete cascade,
  -- The pointer. item_type is the resolver family; item_ref is that
  -- family's stable id (a library catalog key for 'library', a Lab
  -- activity id for 'lab', a bank question id for 'question').
  -- Practicals are deliberately absent: no per-sheet route exists.
  item_type     text not null check (item_type in ('library', 'lab', 'question')),
  item_ref      text not null,
  -- The member-authored note. NOTE SHAPE (builder's decision, within
  -- the ruling): the note belongs to the pointer entry and has
  -- exactly one author — the member who added the pointer
  -- (added_by). Only that author may edit or clear it. Per-member
  -- annotation layers on a shared pointer are NOT modeled here.
  note          text check (note is null or char_length(note) <= 1000),
  added_by      uuid not null references public.profiles (id) on delete cascade,
  sort          integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (collection_id, item_type, item_ref)
);

alter table public.collection_items enable row level security;

create index collection_items_collection_idx
  on public.collection_items (collection_id, sort, created_at);
