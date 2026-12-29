import { CERTS } from "./certs";
import { cleanCitation } from "./citation";
import {
  pointerKey,
  type CollectionDetail,
  type CollectionItemRecord,
  type CollectionItemView,
  type CollectionPointer,
  type CollectionRecord,
  type CollectionSummary,
  type CrewMemberRecord,
  type CrewRecord,
  type CrewView,
  type QuestionPointerMeta,
  type ResolvedPointer,
} from "./collections";
import type { ServerAccess } from "./entitlements.server";
import { activeEntitlements } from "./entitlements";
import { supabaseConfigured } from "./auth.supabase";
import { LAB_CARDS, labAllowed } from "./lab-lookup";
import { buildLibraryCatalog, itemAccess, LIBRARY_KEYS, type LibraryItem } from "./library";
import { productBySlug } from "./products";
import { isSimQuestion, questionById, sampleFor } from "./questions";
import { noteScreenBlocks } from "./note-screen.server";
import { recordOpsError } from "./observability.server";
import { DevFileStore } from "./store.server";
import { newId } from "./store";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import type { CertSlug, SessionUser } from "./types";

/**
 * SERVER-ONLY — crew-shared collections (FORK-3, ruled Oct 21, 2026;
 * migration 0022). The seam behind /api/member/collections.
 *
 * The ruling's guardrails, enforced HERE, on the server, every read:
 *
 *  1. POINTERS + NOTES ONLY. A collection row stores a pointer
 *     (item_type + item_ref) and a member-authored note. No function
 *     in this module reads content into a collection response: the
 *     library resolver returns LibraryItem metadata (which carries no
 *     content by construction), the Lab resolver returns LabCard
 *     metadata (the same card the locked Lab page shows), and the
 *     question resolver returns a metadata-only DTO (id, cert,
 *     domain, subsection, cleaned citation). PublicQuestion/toPublic
 *     is NEVER used here — stem/options/explanation are content.
 *
 *  2. PER-READER RESOLUTION. Every pointer is resolved through the
 *     READER's own getServerAccess() result at read time. Entitled →
 *     the item's normal doors (the door leads to the gated surface,
 *     which serves content under its own gate). Not entitled → the
 *     pointer + its metadata + the notes, doors withheld, and NO
 *     content bytes for that item anywhere in the payload.
 *
 *  3. ONE CREW ONLY. A collection is readable only by CURRENT members
 *     of its crew. Membership is read from the store on every call —
 *     never cached — so removing a crew_members row revokes access
 *     immediately. A non-member cannot even learn a collection
 *     exists: reads answer "not found", lists omit it entirely.
 *
 *  4. PERMISSIONS, exactly as ruled and no more: any crew member may
 *     view a crew collection and add pointers+notes; a member edits
 *     or clears ONLY their own notes and removes ONLY pointers they
 *     added; the creator alone renames or deletes the collection.
 *
 * Failure posture mirrors lib/memberdata.server.ts: reads degrade to
 * empty/null, writes REPORT failure so a route can answer 502 and the
 * UI never claims a save the store didn't keep. Nothing here throws
 * into a route.
 */

function noAdmin(what: string): void {
  console.error(`[collections] SUPABASE_SERVICE_ROLE_KEY unset — ${what} unavailable.`);
}

/** S-8 visibility (Remediation package, Oct 22, 2026): every error
 *  this module used to swallow — a Supabase error answered with
 *  [] / null / {status:"failed"}, a bare catch, the noAdmin posture
 *  above — is ALSO recorded through the shared observability seam
 *  (lib/observability.server.ts → ops_errors) so a silent degrade is
 *  a durable, queryable record, not just a console line. Recording
 *  is fire-and-forget and can never change a return value:
 *  recordOpsError never throws, and its promise is voided here so a
 *  slow or failing ops store adds no latency to a member's read.
 *  Detail carries the error message only — never row content, never
 *  a member-authored note. */
function noteOpsError(operation: string, detail: string, userId: string | null = null): void {
  void recordOpsError({ scope: "collections", operation, detail, userId }).catch(() => undefined);
}

function errDetail(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/* ------------------------------------------------------------------ */
/* Pointer validation + per-reader resolution                          */
/* ------------------------------------------------------------------ */

/** Allowlist verdict: does this pointer name a real Desk item?
 *  The favorites discipline (sanitizeFavoriteKey) extended to the
 *  three pointer families. Storage never trusts a pointer that
 *  wasn't validated here at add time. */
export function validatePointer(p: CollectionPointer): boolean {
  if (p.itemType === "library") return LIBRARY_KEYS.has(p.itemRef);
  if (p.itemType === "lab") return LAB_CARDS.some((c) => c.id === p.itemRef);
  const q = questionById(p.itemRef);
  // Inc224: a held-from-seating item (ff2-099) takes no collection
  // pointer — pointers name seated items only.
  return q !== null && cleanCitation(q.citation) !== null;
}

/** The metadata-only question DTO. Reads ONLY id/cert/domain/
 *  subsection/citation off the bank record — the stem, options, and
 *  explanation fields are never touched, so they cannot leak into a
 *  collection payload by accident. */
export function questionPointerMeta(questionId: string): QuestionPointerMeta | null {
  const q = questionById(questionId);
  if (!q || !cleanCitation(q.citation)) return null;
  return {
    id: q.id,
    cert: q.cert,
    domain: q.domain,
    subsection: q.subsection,
    citation: cleanCitation(q.citation),
  };
}

const CATALOG_BY_KEY: Map<string, LibraryItem> = new Map(
  buildLibraryCatalog().map((i) => [i.key, i]),
);

/* FIX PASS F-3 — boundary sentences. The panel's central complaint
 * was one generic "doesn't cover it yet" for mechanically different
 * boundaries: "yet" implies the reader's own seat will grow into
 * coverage, which is false for a different exam's material and for
 * the Sim's PLUS gate. These helpers compose the TRUE boundary from
 * the same verdicts resolvePointer already computes — which book /
 * tier / system would open the item, and whether the reader's seat
 * covers a different exam instead. "Yet" is used only for PLUS,
 * the one boundary a member can actually change onto. */

const PLUS_BOUNDARY = "This one opens with PLUS — your account doesn't include PLUS yet.";

/** A cert the reader's account DOES open a system for, other than
 *  `except` — used to name the "different exam" boundary truthfully.
 *  (canSystem is PLUS-true for every cert, but boundary text is only
 *  composed for readers who failed the item's own gate, and the
 *  product/question gates below are only reached in shapes where
 *  this reads correctly: a PLUS holder who fails a product gate
 *  takes the product branch, never this one.) */
function otherHeldSystem(access: ServerAccess, except: CertSlug | null): CertSlug | null {
  for (const cert of Object.keys(CERTS) as CertSlug[]) {
    if (cert !== except && access.canSystem(cert)) return cert;
  }
  return null;
}

function differentExamBoundary(access: ServerAccess, cert: CertSlug): string | null {
  const other = otherHeldSystem(access, cert);
  if (!other) return null;
  return `This is ${CERTS[cert].short} material — your seat covers ${CERTS[other].short}, a different exam, and this one isn't in your account.`;
}

/** Resolve one stored pointer FOR THIS READER. Pure over the access
 *  seam's verdicts — the same predicates the gated surfaces use
 *  (itemAccess for catalog items, labAllowed for Lab activities,
 *  canSystem/canSim for questions). */
export function resolvePointer(p: CollectionPointer, access: ServerAccess): ResolvedPointer {
  const key = pointerKey(p);
  const fallback: ResolvedPointer = {
    pointer: p,
    key,
    title: key,
    detail: "This pointer no longer names a Desk item.",
    questionMeta: null,
    hasAccess: false,
    via: null,
    accessShape: null,
    tierLabel: null,
    boundary: null,
    sampleDoor: null,
    doors: [],
    catalogHref: "/library",
  };

  if (p.itemType === "library") {
    const item = CATALOG_BY_KEY.get(p.itemRef);
    if (!item) return fallback;
    const owned = new Set(activeEntitlements(access.entitlements).map((e) => e.productSlug));
    const acc = itemAccess(item, owned, access.isPlus, access.entitlements);
    let boundary: string | null = null;
    if (!acc.has) {
      if (item.access === "plus") {
        boundary = PLUS_BOUNDARY;
      } else if (item.access === "product") {
        const opener = item.productSlug
          ? (productBySlug(item.productSlug)?.name ?? item.title)
          : item.title;
        boundary =
          (item.cert && !access.canSystem(item.cert)
            ? differentExamBoundary(access, item.cert)
            : null) ?? `Your account doesn't include this one — it opens with ${opener}.`;
      }
    }
    return {
      pointer: p,
      key,
      title: item.title,
      detail: `${item.type}${item.cert ? ` · ${CERTS[item.cert].short}` : ""}`,
      questionMeta: null,
      hasAccess: acc.has,
      via: acc.via,
      accessShape: item.access,
      tierLabel: null,
      boundary,
      sampleDoor: null,
      doors: acc.has ? item.doors : [],
      catalogHref: item.catalogHref,
    };
  }

  if (p.itemType === "lab") {
    const card = LAB_CARDS.find((c) => c.id === p.itemRef);
    if (!card) return fallback;
    const has = labAllowed(card, access);
    let boundary: string | null = null;
    if (!has) {
      if (card.tier === "plus") {
        boundary = PLUS_BOUNDARY;
      } else if (
        card.pathway === "ff1" ||
        card.pathway === "ff2" ||
        card.pathway === "emt" ||
        card.pathway === "fi1" ||
        card.pathway === "fi2" ||
        card.pathway === "cfi"
      ) {
        const cert = card.pathway as CertSlug;
        boundary =
          differentExamBoundary(access, cert) ??
          `Your account doesn't cover the ${CERTS[cert].short} Exam System, which is what opens this activity.`;
      } else {
        boundary = "Your account doesn't cover this activity.";
      }
    }
    return {
      pointer: p,
      key,
      title: card.title,
      detail: "Training Lab activity",
      questionMeta: null,
      hasAccess: has,
      via: null,
      accessShape: null,
      tierLabel: null,
      boundary,
      sampleDoor: null,
      doors: has ? [{ href: `/lab/${card.id}`, label: "Open in the Training Lab →" }] : [],
      catalogHref: "/lab",
    };
  }

  // question
  const meta = questionPointerMeta(p.itemRef);
  if (!meta) return fallback;
  const sim = isSimQuestion(p.itemRef);
  const has = sim ? access.canSim() : access.canSystem(meta.cert);
  let boundary: string | null = null;
  let sampleDoor: ResolvedPointer["sampleDoor"] = null;
  if (!has) {
    if (sim) {
      // FORK-3-D's case, named plainly (panel F-3): the Sim's gate
      // is PLUS / All-Access, NOT the cert's Exam System — a seat
      // for this very exam does not cover it, and the sentence
      // must say so instead of implying the seat is at fault.
      boundary = `This is a timed Sim question — the Sim opens with PLUS or All-Access, not with an Exam System seat, so a ${CERTS[meta.cert].short} seat doesn't cover it.`;
      sampleDoor = {
        href: `/practice/${meta.cert}/sim/taste`,
        label: "Try the free Sim taste →",
      };
    } else {
      boundary =
        differentExamBoundary(access, meta.cert) ??
        `Your account doesn't cover the ${CERTS[meta.cert].short} Exam System.`;
      sampleDoor = {
        href: `/practice/${meta.cert}`,
        label: `Play the free ${sampleFor(meta.cert).length}-question sample →`,
      };
    }
  }
  return {
    pointer: p,
    key,
    title: `${CERTS[meta.cert].short} question ${meta.id}`,
    detail: [meta.domain, meta.subsection].filter(Boolean).join(" · ") || null,
    questionMeta: meta,
    hasAccess: has,
    via: null,
    accessShape: null,
    tierLabel: sim ? "Timed Sim — PLUS" : null,
    boundary,
    sampleDoor,
    doors: has
      ? [
          sim
            ? { href: "/practice/fi2/sim", label: "Open the Timed Run →" }
            : {
                href: `/practice/${meta.cert}/system`,
                label: `Open the ${CERTS[meta.cert].short} Exam System →`,
              },
        ]
      : [],
    catalogHref: `/cert/${meta.cert}`,
  };
}

/* ------------------------------------------------------------------ */
/* Row access — one internal shape over Postgres / the dev file store  */
/* ------------------------------------------------------------------ */

interface CrewRow {
  id: string;
  source_order_id: string;
  buyer_user_id: string | null;
  product_slug: string;
  created_at: string;
}
interface CrewMemberRow {
  crew_id: string;
  user_id: string;
  entitlement_id: string | null;
  role: string;
  joined_at: string;
}
interface CollectionRow {
  id: string;
  crew_id: string;
  created_by: string;
  title: string;
  created_at: string;
  updated_at: string;
}
interface CollectionItemRow {
  id: string;
  collection_id: string;
  item_type: string;
  item_ref: string;
  note: string | null;
  added_by: string;
  sort: number;
  created_at: string;
  updated_at: string;
}

const crewFromRow = (r: CrewRow): CrewRecord => ({
  id: r.id,
  sourceOrderId: r.source_order_id,
  buyerUserId: r.buyer_user_id,
  productSlug: r.product_slug,
  createdAt: r.created_at,
});
const memberFromRow = (r: CrewMemberRow): CrewMemberRecord => ({
  crewId: r.crew_id,
  userId: r.user_id,
  entitlementId: r.entitlement_id,
  role: r.role === "buyer" ? "buyer" : "member",
  joinedAt: r.joined_at,
});
const collectionFromRow = (r: CollectionRow): CollectionRecord => ({
  id: r.id,
  crewId: r.crew_id,
  createdBy: r.created_by,
  title: r.title,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});
const itemFromRow = (r: CollectionItemRow): CollectionItemRecord => ({
  id: r.id,
  collectionId: r.collection_id,
  itemType: r.item_type === "lab" || r.item_type === "question" ? r.item_type : "library",
  itemRef: r.item_ref,
  note: r.note,
  addedBy: r.added_by,
  sort: r.sort,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const supabaseMode = () => supabaseConfigured();

async function dbCrewsForUser(userId: string): Promise<CrewRecord[]> {
  if (!supabaseMode()) {
    const store = new DevFileStore();
    const mine = (await store.listCrewMembers()).filter((m) => m.userId === userId);
    const crews = await store.listCrews();
    return crews.filter((c) => mine.some((m) => m.crewId === c.id));
  }
  if (!supabaseAdminConfigured()) {
    noteOpsError("dbCrewsForUser", "SUPABASE_SERVICE_ROLE_KEY unset — crew list unavailable.", userId);
    return noAdmin("crew list"), [];
  }
  const admin = supabaseAdmin();
  const mem = await admin.from("crew_members").select("crew_id").eq("user_id", userId);
  if (mem.error) {
    noteOpsError("dbCrewsForUser", `crew_members lookup failed: ${mem.error.message}`, userId);
    return [];
  }
  const ids = ((mem.data ?? []) as { crew_id: string }[]).map((r) => r.crew_id);
  if (ids.length === 0) return [];
  const { data, error } = await admin.from("crews").select("*").in("id", ids);
  if (error) {
    noteOpsError("dbCrewsForUser", `crews lookup failed: ${error.message}`, userId);
    return [];
  }
  return ((data ?? []) as CrewRow[]).map(crewFromRow);
}

async function dbCrew(crewId: string): Promise<CrewRecord | null> {
  if (!supabaseMode()) return new DevFileStore().getCrew(crewId);
  if (!supabaseAdminConfigured()) {
    noteOpsError("dbCrew", "SUPABASE_SERVICE_ROLE_KEY unset — crew read unavailable.");
    return noAdmin("crew read"), null;
  }
  const { data, error } = await supabaseAdmin()
    .from("crews")
    .select("*")
    .eq("id", crewId)
    .maybeSingle();
  if (error) {
    noteOpsError("dbCrew", `crew read failed: ${error.message}`);
    return null;
  }
  if (!data) return null;
  return crewFromRow(data as CrewRow);
}

async function dbMembers(crewId: string): Promise<CrewMemberRecord[]> {
  if (!supabaseMode()) return new DevFileStore().listCrewMembers(crewId);
  if (!supabaseAdminConfigured()) {
    noteOpsError("dbMembers", "SUPABASE_SERVICE_ROLE_KEY unset — crew members unavailable.");
    return noAdmin("crew members"), [];
  }
  const { data, error } = await supabaseAdmin()
    .from("crew_members")
    .select("*")
    .eq("crew_id", crewId)
    .order("joined_at", { ascending: true });
  if (error) {
    noteOpsError("dbMembers", `crew members read failed: ${error.message}`);
    return [];
  }
  return ((data ?? []) as CrewMemberRow[]).map(memberFromRow);
}

/** THE membership check — read fresh from the store on every call. */
async function dbIsMember(crewId: string, userId: string): Promise<boolean> {
  const members = await dbMembers(crewId);
  return members.some((m) => m.userId === userId);
}

async function dbCollections(crewId: string): Promise<CollectionRecord[]> {
  if (!supabaseMode()) return new DevFileStore().listCollections(crewId);
  if (!supabaseAdminConfigured()) {
    noteOpsError("dbCollections", "SUPABASE_SERVICE_ROLE_KEY unset — collections unavailable.");
    return noAdmin("collections"), [];
  }
  const { data, error } = await supabaseAdmin()
    .from("collections")
    .select("*")
    .eq("crew_id", crewId)
    .order("created_at", { ascending: true });
  if (error) {
    noteOpsError("dbCollections", `collections read failed: ${error.message}`);
    return [];
  }
  return ((data ?? []) as CollectionRow[]).map(collectionFromRow);
}

async function dbCollection(id: string): Promise<CollectionRecord | null> {
  if (!supabaseMode()) return new DevFileStore().getCollection(id);
  if (!supabaseAdminConfigured()) {
    noteOpsError("dbCollection", "SUPABASE_SERVICE_ROLE_KEY unset — collection read unavailable.");
    return noAdmin("collection read"), null;
  }
  const { data, error } = await supabaseAdmin()
    .from("collections")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    noteOpsError("dbCollection", `collection read failed: ${error.message}`);
    return null;
  }
  if (!data) return null;
  return collectionFromRow(data as CollectionRow);
}

async function dbItems(collectionId: string): Promise<CollectionItemRecord[]> {
  if (!supabaseMode()) return new DevFileStore().listCollectionItems(collectionId);
  if (!supabaseAdminConfigured()) {
    noteOpsError("dbItems", "SUPABASE_SERVICE_ROLE_KEY unset — collection items unavailable.");
    return noAdmin("collection items"), [];
  }
  const { data, error } = await supabaseAdmin()
    .from("collection_items")
    .select("*")
    .eq("collection_id", collectionId)
    .order("sort", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    noteOpsError("dbItems", `collection items read failed: ${error.message}`);
    return [];
  }
  return ((data ?? []) as CollectionItemRow[]).map(itemFromRow);
}

async function dbItem(id: string): Promise<CollectionItemRecord | null> {
  if (!supabaseMode()) return new DevFileStore().getCollectionItem(id);
  if (!supabaseAdminConfigured()) {
    noteOpsError("dbItem", "SUPABASE_SERVICE_ROLE_KEY unset — collection item read unavailable.");
    return noAdmin("collection item read"), null;
  }
  const { data, error } = await supabaseAdmin()
    .from("collection_items")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    noteOpsError("dbItem", `collection item read failed: ${error.message}`);
    return null;
  }
  if (!data) return null;
  return itemFromRow(data as CollectionItemRow);
}

/** Display names for author/member attribution: the profile's display
 *  name when set, else the account email (crew members already know
 *  each other from the roster — this is attribution, not discovery). */
async function dbNames(userIds: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return out;
  if (!supabaseMode()) {
    const store = new DevFileStore();
    for (const id of ids) {
      const profile = await store.getProfile(id);
      if (profile) out.set(id, profile.displayName.trim() || profile.email);
    }
    return out;
  }
  if (!supabaseAdminConfigured()) {
    noteOpsError("dbNames", "SUPABASE_SERVICE_ROLE_KEY unset — profile names unavailable.");
    return noAdmin("profile names"), out;
  }
  const { data, error } = await supabaseAdmin()
    .from("profiles")
    .select("id, display_name, email")
    .in("id", ids);
  if (error) {
    noteOpsError("dbNames", `profile names read failed: ${error.message}`);
    return out;
  }
  for (const r of (data ?? []) as { id: string; display_name?: string; email?: string }[]) {
    out.set(r.id, (r.display_name ?? "").trim() || r.email || r.id);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Views                                                               */
/* ------------------------------------------------------------------ */

async function crewView(crew: CrewRecord, reader: SessionUser): Promise<CrewView> {
  const members = await dbMembers(crew.id);
  const names = await dbNames(members.map((m) => m.userId));
  return {
    id: crew.id,
    productSlug: crew.productSlug,
    sourceOrderId: crew.sourceOrderId,
    members: members.map((m) => ({
      userId: m.userId,
      name: names.get(m.userId) ?? m.userId,
      role: m.role,
      isYou: m.userId === reader.id,
    })),
  };
}

function summaryOf(
  c: CollectionRecord,
  itemCount: number,
  reader: SessionUser,
  names: Map<string, string>,
): CollectionSummary {
  return {
    id: c.id,
    crewId: c.crewId,
    title: c.title,
    createdBy: c.createdBy,
    creatorName: names.get(c.createdBy) ?? c.createdBy,
    isCreator: c.createdBy === reader.id,
    itemCount,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}

/* ------------------------------------------------------------------ */
/* Reads                                                               */
/* ------------------------------------------------------------------ */

export interface MyCollections {
  crews: CrewView[];
  collections: CollectionSummary[];
}

/** Everything the shelf shows: the reader's crews (with rosters) and
 *  every collection inside them. Crews the reader is not a CURRENT
 *  member of contribute nothing — not a title, not a count. */
export async function listMyCollections(user: SessionUser): Promise<MyCollections> {
  const crews = await dbCrewsForUser(user.id);
  const crewViews: CrewView[] = [];
  const collections: CollectionSummary[] = [];
  for (const crew of crews) {
    crewViews.push(await crewView(crew, user));
    const cols = await dbCollections(crew.id);
    const names = await dbNames(cols.map((c) => c.createdBy));
    for (const c of cols) {
      const items = await dbItems(c.id);
      collections.push(summaryOf(c, items.length, user, names));
    }
  }
  return { crews: crewViews, collections };
}

/** One collection, resolved for this reader. Null when the collection
 *  doesn't exist OR the reader is not a current member of its crew —
 *  the two are indistinguishable by design (existence is withheld). */
export async function getCollectionDetail(
  user: SessionUser,
  access: ServerAccess,
  collectionId: string,
): Promise<CollectionDetail | null> {
  const collection = await dbCollection(collectionId);
  if (!collection) return null;
  if (!(await dbIsMember(collection.crewId, user.id))) return null;
  const crew = await dbCrew(collection.crewId);
  if (!crew) return null;
  const view = await crewView(crew, user);
  const items = await dbItems(collection.id);
  const names = await dbNames([
    collection.createdBy,
    ...items.map((i) => i.addedBy),
  ]);
  const itemViews: CollectionItemView[] = items.map((item) => ({
    id: item.id,
    resolved: resolvePointer({ itemType: item.itemType, itemRef: item.itemRef }, access),
    note: item.note,
    addedBy: item.addedBy,
    addedByName: names.get(item.addedBy) ?? item.addedBy,
    isMine: item.addedBy === user.id,
    createdAt: item.createdAt,
  }));
  return {
    ...summaryOf(collection, items.length, user, names),
    crew: view,
    items: itemViews,
  };
}

/** FIX PASS F-1 — may this user work with this collection at all?
 *  The same existence-withholding verdict as getCollectionDetail
 *  (no collection, or not a current member of its crew → false),
 *  without resolving the collection's items. The question-search
 *  route gates on this so search is a crew member's tool, never a
 *  window into the banks for anyone else. */
export async function collectionVisibleTo(
  user: SessionUser,
  collectionId: string,
): Promise<boolean> {
  const collection = await dbCollection(collectionId);
  if (!collection) return false;
  return dbIsMember(collection.crewId, user.id);
}

/* ------------------------------------------------------------------ */
/* Writes                                                              */
/* ------------------------------------------------------------------ */

export type WriteResult<T> =
  | { status: "ok"; value: T }
  | { status: "not_found" }
  | { status: "forbidden" }
  | { status: "invalid" }
  | { status: "note_blocked" }
  | { status: "failed" };

export async function createCollection(
  user: SessionUser,
  crewId: string,
  title: string,
): Promise<WriteResult<CollectionRecord>> {
  const crew = await dbCrew(crewId);
  if (!crew) return { status: "not_found" };
  if (!(await dbIsMember(crewId, user.id))) return { status: "not_found" };
  const now = new Date().toISOString();
  const record: CollectionRecord = {
    id: newId("col"),
    crewId,
    createdBy: user.id,
    title,
    createdAt: now,
    updatedAt: now,
  };
  try {
    if (!supabaseMode()) {
      await new DevFileStore().createCollection(record);
      return { status: "ok", value: record };
    }
    if (!supabaseAdminConfigured()) {
      noteOpsError("createCollection", "SUPABASE_SERVICE_ROLE_KEY unset — collection create unavailable.", user.id);
      return noAdmin("collection create"), { status: "failed" };
    }
    const { data, error } = await supabaseAdmin()
      .from("collections")
      .insert({ crew_id: crewId, created_by: user.id, title })
      .select("*")
      .single();
    if (error) {
      noteOpsError("createCollection", `collection insert failed: ${error.message}`, user.id);
      return { status: "failed" };
    }
    if (!data) {
      noteOpsError("createCollection", "collection insert returned no row.", user.id);
      return { status: "failed" };
    }
    return { status: "ok", value: collectionFromRow(data as CollectionRow) };
  } catch (e) {
    noteOpsError("createCollection", `collection create threw: ${errDetail(e)}`, user.id);
    return { status: "failed" };
  }
}

export async function renameCollection(
  user: SessionUser,
  collectionId: string,
  title: string,
): Promise<WriteResult<CollectionRecord>> {
  const collection = await dbCollection(collectionId);
  if (!collection) return { status: "not_found" };
  if (!(await dbIsMember(collection.crewId, user.id))) return { status: "not_found" };
  if (collection.createdBy !== user.id) return { status: "forbidden" };
  try {
    if (!supabaseMode()) {
      const updated = await new DevFileStore().updateCollection(collectionId, { title });
      return updated ? { status: "ok", value: updated } : { status: "failed" };
    }
    if (!supabaseAdminConfigured()) {
      noteOpsError("renameCollection", "SUPABASE_SERVICE_ROLE_KEY unset — collection rename unavailable.", user.id);
      return noAdmin("collection rename"), { status: "failed" };
    }
    const { data, error } = await supabaseAdmin()
      .from("collections")
      .update({ title, updated_at: new Date().toISOString() })
      .eq("id", collectionId)
      .select("*")
      .single();
    if (error) {
      noteOpsError("renameCollection", `collection rename failed: ${error.message}`, user.id);
      return { status: "failed" };
    }
    if (!data) {
      noteOpsError("renameCollection", "collection rename returned no row.", user.id);
      return { status: "failed" };
    }
    return { status: "ok", value: collectionFromRow(data as CollectionRow) };
  } catch (e) {
    noteOpsError("renameCollection", `collection rename threw: ${errDetail(e)}`, user.id);
    return { status: "failed" };
  }
}

export async function deleteCollection(
  user: SessionUser,
  collectionId: string,
): Promise<WriteResult<true>> {
  const collection = await dbCollection(collectionId);
  if (!collection) return { status: "not_found" };
  if (!(await dbIsMember(collection.crewId, user.id))) return { status: "not_found" };
  if (collection.createdBy !== user.id) return { status: "forbidden" };
  try {
    if (!supabaseMode()) {
      const removed = await new DevFileStore().deleteCollection(collectionId);
      return removed ? { status: "ok", value: true } : { status: "failed" };
    }
    if (!supabaseAdminConfigured()) {
      noteOpsError("deleteCollection", "SUPABASE_SERVICE_ROLE_KEY unset — collection delete unavailable.", user.id);
      return noAdmin("collection delete"), { status: "failed" };
    }
    const { error } = await supabaseAdmin().from("collections").delete().eq("id", collectionId);
    if (error) {
      noteOpsError("deleteCollection", `collection delete failed: ${error.message}`, user.id);
      return { status: "failed" };
    }
    return { status: "ok", value: true };
  } catch (e) {
    noteOpsError("deleteCollection", `collection delete threw: ${errDetail(e)}`, user.id);
    return { status: "failed" };
  }
}

/** Add a pointer (idempotent, like favorites: re-adding a pointer the
 *  collection already holds returns the existing entry unchanged —
 *  its note and author are never overwritten by a second add). */
export async function addCollectionItem(
  user: SessionUser,
  collectionId: string,
  pointer: CollectionPointer,
  note: string | null,
): Promise<WriteResult<{ item: CollectionItemRecord; created: boolean }>> {
  const collection = await dbCollection(collectionId);
  if (!collection) return { status: "not_found" };
  if (!(await dbIsMember(collection.crewId, user.id))) return { status: "not_found" };
  // FORK-3-A screen at save: a note carrying bank text never enters
  // the store — the whole save is refused, nothing is written.
  if (noteScreenBlocks(note)) return { status: "note_blocked" };
  if (!validatePointer(pointer)) return { status: "invalid" };
  const existing = (await dbItems(collectionId)).find(
    (i) => i.itemType === pointer.itemType && i.itemRef === pointer.itemRef,
  );
  if (existing) return { status: "ok", value: { item: existing, created: false } };
  const now = new Date().toISOString();
  const items = await dbItems(collectionId);
  const record: CollectionItemRecord = {
    id: newId("citem"),
    collectionId,
    itemType: pointer.itemType,
    itemRef: pointer.itemRef,
    note,
    addedBy: user.id,
    sort: items.length,
    createdAt: now,
    updatedAt: now,
  };
  try {
    if (!supabaseMode()) {
      await new DevFileStore().addCollectionItem(record);
      return { status: "ok", value: { item: record, created: true } };
    }
    if (!supabaseAdminConfigured()) {
      noteOpsError("addCollectionItem", "SUPABASE_SERVICE_ROLE_KEY unset — collection item add unavailable.", user.id);
      return noAdmin("collection item add"), { status: "failed" };
    }
    const { data, error } = await supabaseAdmin()
      .from("collection_items")
      .insert({
        collection_id: collectionId,
        item_type: pointer.itemType,
        item_ref: pointer.itemRef,
        note,
        added_by: user.id,
        sort: record.sort,
      })
      .select("*")
      .single();
    if (error) {
      noteOpsError("addCollectionItem", `collection item insert failed: ${error.message}`, user.id);
      return { status: "failed" };
    }
    if (!data) {
      noteOpsError("addCollectionItem", "collection item insert returned no row.", user.id);
      return { status: "failed" };
    }
    return { status: "ok", value: { item: itemFromRow(data as CollectionItemRow), created: true } };
  } catch (e) {
    noteOpsError("addCollectionItem", `collection item add threw: ${errDetail(e)}`, user.id);
    return { status: "failed" };
  }
}

/** Edit or clear a note. The note's one author is the member who added
 *  the pointer entry (migration 0022's note shape); anyone else in the
 *  crew gets "forbidden", anyone outside it gets "not_found". */
export async function updateItemNote(
  user: SessionUser,
  collectionId: string,
  itemId: string,
  note: string | null,
): Promise<WriteResult<CollectionItemRecord>> {
  const collection = await dbCollection(collectionId);
  if (!collection) return { status: "not_found" };
  if (!(await dbIsMember(collection.crewId, user.id))) return { status: "not_found" };
  const item = await dbItem(itemId);
  if (!item || item.collectionId !== collectionId) return { status: "not_found" };
  if (item.addedBy !== user.id) return { status: "forbidden" };
  // FORK-3-A screen at save (after the author check, so the screen
  // never leaks behavior to anyone who couldn't save anyway).
  if (noteScreenBlocks(note)) return { status: "note_blocked" };
  try {
    if (!supabaseMode()) {
      const updated = await new DevFileStore().updateCollectionItem(itemId, { note });
      return updated ? { status: "ok", value: updated } : { status: "failed" };
    }
    if (!supabaseAdminConfigured()) {
      noteOpsError("updateItemNote", "SUPABASE_SERVICE_ROLE_KEY unset — collection note edit unavailable.", user.id);
      return noAdmin("collection note edit"), { status: "failed" };
    }
    const { data, error } = await supabaseAdmin()
      .from("collection_items")
      .update({ note, updated_at: new Date().toISOString() })
      .eq("id", itemId)
      .select("*")
      .single();
    if (error) {
      noteOpsError("updateItemNote", `collection note edit failed: ${error.message}`, user.id);
      return { status: "failed" };
    }
    if (!data) {
      noteOpsError("updateItemNote", "collection note edit returned no row.", user.id);
      return { status: "failed" };
    }
    return { status: "ok", value: itemFromRow(data as CollectionItemRow) };
  } catch (e) {
    noteOpsError("updateItemNote", `collection note edit threw: ${errDetail(e)}`, user.id);
    return { status: "failed" };
  }
}

/** Remove a pointer entry — only the member who added it. */
export async function removeCollectionItem(
  user: SessionUser,
  collectionId: string,
  itemId: string,
): Promise<WriteResult<true>> {
  const collection = await dbCollection(collectionId);
  if (!collection) return { status: "not_found" };
  if (!(await dbIsMember(collection.crewId, user.id))) return { status: "not_found" };
  const item = await dbItem(itemId);
  if (!item || item.collectionId !== collectionId) return { status: "not_found" };
  if (item.addedBy !== user.id) return { status: "forbidden" };
  try {
    if (!supabaseMode()) {
      const removed = await new DevFileStore().removeCollectionItem(itemId);
      return removed ? { status: "ok", value: true } : { status: "failed" };
    }
    if (!supabaseAdminConfigured()) {
      noteOpsError("removeCollectionItem", "SUPABASE_SERVICE_ROLE_KEY unset — collection item remove unavailable.", user.id);
      return noAdmin("collection item remove"), { status: "failed" };
    }
    const { error } = await supabaseAdmin().from("collection_items").delete().eq("id", itemId);
    if (error) {
      noteOpsError("removeCollectionItem", `collection item remove failed: ${error.message}`, user.id);
      return { status: "failed" };
    }
    return { status: "ok", value: true };
  } catch (e) {
    noteOpsError("removeCollectionItem", `collection item remove threw: ${errDetail(e)}`, user.id);
    return { status: "failed" };
  }
}

/* ------------------------------------------------------------------ */
/* Seat activation — the population hook for crews + membership        */
/* ------------------------------------------------------------------ */

export interface CrewSeatActivation {
  /** The Crew purchase's ledger order_ref (the seat grants' order_id,
   *  e.g. "PD-CREW-0001") — the crew's identity. */
  sourceOrderId: string;
  /** The pack purchased: "crew-5" | "crew-10" (or a quoted slug). */
  productSlug: string;
  /** The buyer (holds the pack; role "buyer", no seat entitlement). */
  buyer: SessionUser;
  /** The seat holder whose account the seat was granted into. */
  member: SessionUser;
  /** The seat's entitlement row id (the runbook's source='admin'
   *  grant), when the grant produced one. */
  entitlementId?: string | null;
}

/**
 * THE POPULATION HOOK (runbook integration point). The Bureau Bridge
 * runbook's seat-activation step already grants each seat as an
 * ordinary entitlement (source='admin', order_id = order_ref) into
 * the seat holder's own account — THAT GRANT IS UNCHANGED, and this
 * helper grants nothing. Called at the same moment, it materializes
 * the crew the purchase belongs to (keyed by the order_ref) and the
 * membership rows for the buyer and this seat holder, so the crew
 * becomes queryable for collections. Idempotent per (crew, member):
 * activating a second seat on the same order joins the same crew.
 *
 * There is deliberately no route and no UI for this — seat assignment
 * stays the manual, team-run act the runbook documents. A full
 * seat-assignment flow is out of this build's scope.
 */
export async function activateCrewSeat(input: CrewSeatActivation): Promise<CrewRecord | null> {
  try {
    if (!supabaseMode()) {
      const store = new DevFileStore();
      let crew = await store.getCrewByOrderId(input.sourceOrderId);
      if (!crew) {
        crew = await store.createCrew({
          id: newId("crew"),
          sourceOrderId: input.sourceOrderId,
          buyerUserId: input.buyer.id,
          productSlug: input.productSlug,
          createdAt: new Date().toISOString(),
        });
      }
      const now = new Date().toISOString();
      await store.addCrewMember({
        crewId: crew.id,
        userId: input.buyer.id,
        entitlementId: null,
        role: "buyer",
        joinedAt: now,
      });
      await store.addCrewMember({
        crewId: crew.id,
        userId: input.member.id,
        entitlementId: input.entitlementId ?? null,
        role: "member",
        joinedAt: now,
      });
      return crew;
    }
    if (!supabaseAdminConfigured()) {
      noteOpsError("activateCrewSeat", "SUPABASE_SERVICE_ROLE_KEY unset — crew activation unavailable.", input.member.id);
      return noAdmin("crew activation"), null;
    }
    const admin = supabaseAdmin();
    const existing = await admin
      .from("crews")
      .select("*")
      .eq("source_order_id", input.sourceOrderId)
      .maybeSingle();
    if (existing.error) {
      noteOpsError("activateCrewSeat", `crew lookup by order failed: ${existing.error.message}`, input.member.id);
    }
    let crew: CrewRecord;
    if (existing.data) {
      crew = crewFromRow(existing.data as CrewRow);
    } else {
      const ins = await admin
        .from("crews")
        .insert({
          source_order_id: input.sourceOrderId,
          buyer_user_id: input.buyer.id,
          product_slug: input.productSlug,
        })
        .select("*")
        .single();
      if (ins.error || !ins.data) {
        noteOpsError(
          "activateCrewSeat",
          `crew insert failed: ${ins.error ? ins.error.message : "insert returned no row"}`,
          input.member.id,
        );
        return null;
      }
      crew = crewFromRow(ins.data as CrewRow);
    }
    const upsert = async (userId: string, role: string, entitlementId: string | null) => {
      const { error } = await admin.from("crew_members").upsert(
        { crew_id: crew.id, user_id: userId, entitlement_id: entitlementId, role },
        { onConflict: "crew_id,user_id" },
      );
      if (error) {
        noteOpsError("activateCrewSeat", `crew member upsert (${role}) failed: ${error.message}`, userId);
      }
    };
    await upsert(input.buyer.id, "buyer", null);
    await upsert(input.member.id, "member", input.entitlementId ?? null);
    return crew;
  } catch (e) {
    console.error(
      `[collections] crew activation failed for ${input.sourceOrderId}: ${e instanceof Error ? e.message : String(e)}`,
    );
    noteOpsError("activateCrewSeat", `crew activation threw: ${errDetail(e)}`, input.member.id);
    return null;
  }
}

/** Remove one membership (ops/runbook act — e.g. a seat revocation).
 *  The member's personal entitlements are NOT touched (the seat-
 *  assignment page's rule); only their crew membership — and with it,
 *  all access to the crew's collections — ends, effective on the very
 *  next read, because membership is checked at read time. */
export async function removeCrewMember(crewId: string, userId: string): Promise<boolean> {
  try {
    if (!supabaseMode()) return new DevFileStore().removeCrewMember(crewId, userId);
    if (!supabaseAdminConfigured()) {
      noteOpsError("removeCrewMember", "SUPABASE_SERVICE_ROLE_KEY unset — crew member remove unavailable.", userId);
      return noAdmin("crew member remove"), false;
    }
    const { error } = await supabaseAdmin()
      .from("crew_members")
      .delete()
      .eq("crew_id", crewId)
      .eq("user_id", userId);
    if (error) {
      noteOpsError("removeCrewMember", `crew member remove failed: ${error.message}`, userId);
    }
    return !error;
  } catch (e) {
    noteOpsError("removeCrewMember", `crew member remove threw: ${errDetail(e)}`, userId);
    return false;
  }
}
